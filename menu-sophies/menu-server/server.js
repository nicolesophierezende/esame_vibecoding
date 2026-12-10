/* =========================================================================
   Sophie's – backend
   - Serves the frontend (../menu-web)
   - Staff login (scrypt-hashed passwords, session tokens)
   - Tablets linked to a table by the manager (device tokens)
   - Orders tied to the tablet's table, routed to BAR / KITCHEN
   - Cashier closes one bill (tab) per table
   - Waiter calls from the tablets, shown on every staff screen
   - Website (../menu-site, served at /online/): customer accounts,
     take-away orders, orders from the table, reservations with pre-order
   - Live updates to staff screens via Server-Sent Events
   Node.js >= 18; SQLite storage via better-sqlite3.
   ========================================================================= */
'use strict';

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { openDatabase } = require('./database');

const PORT = Number(process.env.PORT) || 3000;
const TABLE_COUNT = Number(process.env.TABLE_COUNT) || 20;
const WEB_ROOT = path.resolve(__dirname, '../menu-web');
const SITE_ROOT = path.resolve(__dirname, '../menu-site'); // served at /online/
const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const SQLITE_FILE = path.join(DATA_DIR, 'sophies.sqlite');
const STAFF_FILE = path.join(DATA_DIR, 'staff.json');
const CUSTOMERS_FILE = path.join(DATA_DIR, 'customers.json');
const CERT_DIR = path.join(__dirname, 'certs');
const PAY_METHODS = ['cash', 'card', 'satispay'];
const CUSTOMER_TTL = 30 * 24 * 3600 * 1000;

// ---------------------------------------------------------------------------
// Menu (same file the frontend uses) – prices are always computed here
// ---------------------------------------------------------------------------
const { MENU_ITEMS: MENU_SEED, RESTAURANT } = new Function(
  fs.readFileSync(path.join(WEB_ROOT, 'data.js'), 'utf8') + '; return { MENU_ITEMS, RESTAURANT };'
)();

// ---------------------------------------------------------------------------
// Storage
// ---------------------------------------------------------------------------
fs.mkdirSync(DATA_DIR, { recursive: true });

function loadJSON(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
}
function writeJSONAtomic(file, value) {
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2));
  fs.renameSync(tmp, file);
}

const db = Object.assign(
  { seq: 100, tickets: [], tabs: {}, paid: [], devices: {}, calls: [], online: [], custSessions: {} },
  loadJSON(DB_FILE, {})
);
const database = openDatabase({
  filename: SQLITE_FILE,
  menuItems: MENU_SEED,
  legacyCustomers: loadJSON(CUSTOMERS_FILE, []),
  legacySessions: db.custSessions
});
database.pruneCustomerSessions(Date.now() - CUSTOMER_TTL);
delete db.custSessions;
const MENU_ITEMS = database.listMenuItems();
const MENU = new Map(MENU_ITEMS.map((i) => [i.id, i]));
let saveTimer = null;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => writeJSONAtomic(DB_FILE, db), 150);
}

// prune old history so the file stays small
function prune() {
  const dayAgo = Date.now() - 24 * 3600 * 1000;
  db.tickets = db.tickets.filter((tk) => tk.status !== 'ready' || tk.readyAt > dayAgo);
  db.paid = db.paid.filter((p) => p.paidAt > dayAgo);
  // website orders: reservations nobody showed up for expire 6 h after the booked time;
  // finished entries are kept 2 days so customers still see them in "My orders"
  const now = Date.now();
  db.online.forEach((e) => {
    if (e.kind === 'reservation' && e.status === 'pending' && e.reservedAt < now - 6 * 3600 * 1000) e.status = 'expired';
  });
  db.online = db.online.filter((e) => ['pending', 'sent'].includes(e.status) || (e.closedAt || e.createdAt) > now - 2 * 24 * 3600 * 1000);
}

// ---------------------------------------------------------------------------
// Staff accounts (scrypt)
// ---------------------------------------------------------------------------
function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}
function checkPassword(password, acc) {
  const { hash } = hashPassword(password, acc.salt);
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(acc.hash, 'hex'));
}

let staff = loadJSON(STAFF_FILE, null);
if (!staff) {
  const defaults = [
    ['bar', 'bar2026', 'bar'],
    ['cucina', 'cucina2026', 'kitchen'],
    ['cassa', 'cassa2026', 'cashier'],
    ['gerente', 'gerente2026', 'manager']
  ];
  staff = defaults.map(([username, password, role]) => ({ username, role, ...hashPassword(password) }));
  writeJSONAtomic(STAFF_FILE, staff);
  console.warn('\n⚠  Created default staff accounts (bar, cucina, cassa, gerente) with demo passwords.');
  console.warn('   Change them with:  node set-password.js <username> <new-password> [role]\n');
}

// ---------------------------------------------------------------------------
// Customer accounts and sessions are stored in SQLite; passwords remain scrypt-hashed.
// ---------------------------------------------------------------------------
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const sessions = new Map(); // token -> { username, role, createdAt }
const SESSION_TTL = 16 * 3600 * 1000;
const newToken = () => crypto.randomBytes(24).toString('hex');

// basic brute-force protection: 8 failed logins per IP per 5 minutes
const failedLogins = new Map();
function tooManyFailures(ip) {
  const rec = failedLogins.get(ip);
  return rec && rec.count >= 8 && Date.now() - rec.first < 5 * 60 * 1000;
}
function recordFailure(ip) {
  const rec = failedLogins.get(ip);
  if (!rec || Date.now() - rec.first > 5 * 60 * 1000) failedLogins.set(ip, { count: 1, first: Date.now() });
  else rec.count++;
}

// ---------------------------------------------------------------------------
// Domain helpers
// ---------------------------------------------------------------------------
function normalizeTable(raw) {
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 1 || n > TABLE_COUNT) return null;
  return String(n).padStart(2, '0');
}

function unitPrice(item, selections) {
  let p = item.price;
  (item.options || []).forEach((g) => {
    const c = g.choices.find((ch) => ch.id === selections[g.id]);
    if (c && c.price) p += c.price;
  });
  return Math.round(p * 100) / 100;
}

// validate a line coming from a tablet; never trust the client's price
function cleanLine(raw) {
  const item = MENU.get(raw && raw.id);
  if (!item) throw httpError(400, 'unknown_item');
  const qty = Number(raw.qty);
  if (!Number.isInteger(qty) || qty < 1 || qty > 50) throw httpError(400, 'bad_qty');

  const selections = {};
  for (const g of item.options || []) {
    const choice = raw.selections && raw.selections[g.id];
    if (!g.choices.some((c) => c.id === choice)) throw httpError(400, 'missing_option');
    selections[g.id] = choice;
  }

  const maxNote = item.quickNotes.en.length;
  const noteIdx = [...new Set((Array.isArray(raw.noteIdx) ? raw.noteIdx : []).map(Number))]
    .filter((i) => Number.isInteger(i) && i >= 0 && i < maxNote)
    .sort((a, b) => a - b);
  const noteText = String(raw.noteText || '').trim().slice(0, 140);

  return {
    id: item.id,
    qty,
    selections,
    noteIdx,
    noteText,
    price: unitPrice(item, selections),
    station: item.station,
    category: item.category
  };
}

const ticketById = (id) => db.tickets.find((tk) => tk.id === id);

function tabView(tab) {
  if (!tab) return null;
  return {
    ...tab,
    orders: tab.orders.map((o) => ({
      ...o,
      items: o.items.map((i) => ({ ...i, status: (ticketById(i.ticketId) || {}).status || 'preparing' }))
    })),
    total: Math.round(tab.orders.reduce((s, o) => s + o.total, 0) * 100) / 100,
    payments: tab.payments || [],
    paidTotal: round2((tab.payments || []).reduce((s, p) => s + p.amount, 0)),
    remaining: round2(tab.orders.reduce((s, o) => s + o.items.reduce((x, i) => x + i.price * (i.qty - (i.paidQty || 0)), 0), 0))
  };
}
const round2 = (n) => Math.round(n * 100) / 100;

// Creates the BAR / KITCHEN tickets for an order and returns the order record.
// base: { table, kind?, online? } is copied on every ticket (shown on the staff screens).
function makeOrder(lines, base) {
  const code = ++db.seq;
  const now = Date.now();
  const bar = lines.filter((l) => l.station === 'bar');
  const kitchen = lines.filter((l) => l.station === 'kitchen');
  const common = { createdAt: now, status: 'preparing', ...base };
  if (bar.length) db.tickets.unshift({ id: `BAR-${code}`, station: 'bar', items: bar, ...common });
  if (kitchen.length) db.tickets.unshift({ id: `KIT-${code}`, station: 'kitchen', items: kitchen, ...common });
  const order = {
    id: `ORD-${code}`,
    createdAt: now,
    items: lines.map((l) => ({ ...l, ticketId: l.station === 'bar' ? `BAR-${code}` : `KIT-${code}` })),
    total: Math.round(lines.reduce((s, l) => s + l.price * l.qty, 0) * 100) / 100
  };
  if (base.online) order.customer = base.online.name;
  return {
    order,
    barCount: bar.reduce((s, l) => s + l.qty, 0),
    kitchenCount: kitchen.reduce((s, l) => s + l.qty, 0)
  };
}

// adds an order to a table's bill (opens the bill if needed)
function addToTab(table, order) {
  let tab = db.tabs[table];
  if (tab && tab.paymentRequest) tab.paymentRequest = null; // ordering again re-opens the tab
  if (!tab) tab = db.tabs[table] = { table, openedAt: Date.now(), orders: [], paymentRequest: null };
  tab.orders.push(order);
}

function cleanLines(raw) {
  if (!Array.isArray(raw) || !raw.length || raw.length > 60) throw httpError(400, 'empty_order');
  return raw.map(cleanLine);
}
const linesTotal = (lines) => Math.round(lines.reduce((s, l) => s + l.price * l.qty, 0) * 100) / 100;
// a ticket that no longer exists was finished and cleaned up → ready
const ticketStatus = (id) => (ticketById(id) || { status: 'ready' }).status;

// ---- time helpers (server local time) ----
const pad2 = (n) => String(n).padStart(2, '0');
function toMinutes(hhmm) {
  const m = /^(\d{2}):(\d{2})$/.exec(String(hhmm || ''));
  if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}
// valid slot inside opening hours (e.g. 19:30 with 15-minute slots)
function slotMinutes(hhmm) {
  const m = toMinutes(hhmm);
  if (m === null || m < toMinutes(RESTAURANT.open) || m > toMinutes(RESTAURANT.close) || m % RESTAURANT.slotMinutes) throw httpError(400, 'bad_time');
  return m;
}
function timestampOn(dateStr, minutes) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || ''));
  if (!m) throw httpError(400, 'bad_date');
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Math.floor(minutes / 60), minutes % 60);
  if (d.getMonth() !== Number(m[2]) - 1) throw httpError(400, 'bad_date'); // e.g. 31 February
  return d.getTime();
}
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; };

// ---- website orders as seen by the customer and by the cashier ----
function onlineView(e) {
  const items = e.order ? e.order.items.map((i) => ({ ...i, status: ticketStatus(i.ticketId) })) : e.lines;
  return {
    id: e.id, kind: e.kind, status: e.status, name: e.name, createdAt: e.createdAt,
    table: e.table || null, pickupAt: e.pickupAt || null, payMethod: e.payMethod || null,
    reservedAt: e.reservedAt || null, people: e.people || null, total: e.total, items,
    ready: !!e.order && items.every((i) => i.status === 'ready')
  };
}

// ---------------------------------------------------------------------------
// Live updates (SSE)
// ---------------------------------------------------------------------------
const streams = new Set(); // { res, role }

function snapshotFor(role) {
  const out = { role, serverTime: Date.now(), tickets: [], tabs: [], paid: [], calls: db.calls };
  if (role === 'bar' || role === 'manager') out.tickets.push(...db.tickets.filter((t) => t.station === 'bar'));
  if (role === 'kitchen' || role === 'manager') out.tickets.push(...db.tickets.filter((t) => t.station === 'kitchen'));
  if (role === 'cashier' || role === 'manager') {
    out.tabs = Object.values(db.tabs).map(tabView);
    out.paid = db.paid.slice(0, 60);
    out.takeaways = db.online.filter((e) => e.kind === 'takeaway' && e.status === 'sent').map(onlineView);
    out.reservations = db.online.filter((e) => e.kind === 'reservation' && e.status === 'pending').map(onlineView);
  }
  return out;
}

function broadcast() {
  for (const s of streams) s.res.write(`event: state\ndata: ${JSON.stringify(snapshotFor(s.role))}\n\n`);
}
setInterval(() => { for (const s of streams) s.res.write(': ping\n\n'); }, 25000);

function changed() {
  prune();
  save();
  broadcast();
}

// ---------------------------------------------------------------------------
// HTTP plumbing
// ---------------------------------------------------------------------------
function httpError(status, code, extra = {}) {
  const e = new Error(code);
  e.status = status;
  e.code = code;
  e.extra = extra;
  return e;
}

function sendJSON(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > 100 * 1024) { reject(httpError(413, 'too_large')); req.destroy(); }
      else chunks.push(c);
    });
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); } catch { reject(httpError(400, 'bad_json')); }
    });
    req.on('error', reject);
  });
}

function staffFrom(req, url) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : url.searchParams.get('token');
  const s = token && sessions.get(token);
  if (!s) return null;
  if (Date.now() - s.createdAt > SESSION_TTL) { sessions.delete(token); return null; }
  return { ...s, token };
}
function requireStaff(req, url, roles) {
  const s = staffFrom(req, url);
  if (!s) throw httpError(401, 'not_logged_in');
  if (roles && !roles.includes(s.role) && s.role !== 'manager') throw httpError(403, 'forbidden');
  return s;
}
// the tablet must have been linked to a table by the manager
function requireDevice(req) {
  const token = req.headers['x-device-token'];
  const dev = token && db.devices[token];
  if (!dev) throw httpError(401, 'device_not_linked');
  return dev;
}

function customerFrom(req) {
  const token = req.headers['x-customer-token'];
  const s = token && database.getCustomerSession(token);
  if (!s) return null;
  if (Date.now() - s.createdAt > CUSTOMER_TTL) { database.deleteCustomerSession(token); return null; }
  return { id: s.customerId, name: s.name, email: s.email, test: !!s.test, token };
}
function requireCustomer(req) {
  const c = customerFrom(req);
  if (!c) throw httpError(401, 'not_logged_in');
  return c;
}
function openCustomerSession(c) {
  const token = newToken();
  database.saveCustomerSession(token, {
    customerId: c.id, name: c.name, email: c.email, test: !!c.test, createdAt: Date.now()
  });
  return { token, name: c.name, email: c.email, test: !!c.test };
}
// an online order of this customer, or 404
function ownEntry(cust, id) {
  const e = db.online.find((x) => x.id === id && x.customerId === cust.id);
  if (!e) throw httpError(404, 'not_found');
  return e;
}

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif',
  '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8'
};

function serveStatic(req, res, url) {
  let rel = decodeURIComponent(url.pathname);
  if (rel === '/online') { res.writeHead(301, { Location: '/online/' }); return res.end(); }
  if (rel.endsWith('/')) rel += 'index.html';
  let root = WEB_ROOT;
  if (rel.startsWith('/online/')) { root = SITE_ROOT; rel = rel.slice('/online'.length); }
  const file = path.resolve(root, '.' + rel);
  if (!file.startsWith(root + path.sep)) { res.writeHead(403); return res.end(); }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    fs.createReadStream(file).pipe(res);
  });
}

// ---------------------------------------------------------------------------
// API routes
// ---------------------------------------------------------------------------
async function handleApi(req, res, url) {
  const route = `${req.method} ${url.pathname}`;
  let m;

  if (route === 'GET /api/menu') {
    return sendJSON(res, 200, { items: database.listMenuItems() });
  }

  // ---- staff session ----
  if (route === 'POST /api/login') {
    const ip = req.socket.remoteAddress;
    if (tooManyFailures(ip)) throw httpError(429, 'too_many_attempts');
    const { username, password } = await readBody(req);
    const acc = staff.find((a) => a.username === String(username || '').trim().toLowerCase());
    if (!acc || !checkPassword(String(password || ''), acc)) { recordFailure(ip); throw httpError(401, 'bad_credentials'); }
    const token = newToken();
    sessions.set(token, { username: acc.username, role: acc.role, createdAt: Date.now() });
    return sendJSON(res, 200, { token, username: acc.username, role: acc.role });
  }
  if (route === 'POST /api/logout') {
    const s = staffFrom(req, url);
    if (s) sessions.delete(s.token);
    return sendJSON(res, 200, { ok: true });
  }
  if (route === 'GET /api/me') {
    const s = requireStaff(req, url);
    return sendJSON(res, 200, { username: s.username, role: s.role });
  }

  // ---- table tablets (only the manager can link a tablet to a table) ----
  if (route === 'POST /api/devices') {
    requireStaff(req, url, ['manager']);
    const { table } = await readBody(req);
    const t = normalizeTable(table);
    if (!t) throw httpError(400, 'bad_table');
    const token = newToken();
    db.devices[token] = { table: t, linkedAt: Date.now() };
    save();
    return sendJSON(res, 200, { deviceToken: token, table: t });
  }
  if (route === 'GET /api/device') {
    const dev = requireDevice(req);
    return sendJSON(res, 200, { table: dev.table });
  }
  if (route === 'DELETE /api/device') {
    const token = req.headers['x-device-token'];
    if (token) delete db.devices[token];
    save();
    return sendJSON(res, 200, { ok: true });
  }

  // ---- orders (from a linked tablet → its table's tab) ----
  if (route === 'POST /api/orders') {
    const { table } = requireDevice(req);
    const body = await readBody(req);
    const lines = cleanLines(body.lines);
    const { order, barCount, kitchenCount } = makeOrder(lines, { table });
    addToTab(table, order);
    changed();
    return sendJSON(res, 201, { orderId: order.id, table, total: order.total, barCount, kitchenCount });
  }

  // ---- table bill (customer tablet) ----
  if (route === 'GET /api/tab') {
    const { table } = requireDevice(req);
    return sendJSON(res, 200, { table, tab: tabView(db.tabs[table]) });
  }
  if (route === 'POST /api/tab/request-bill') {
    const { table } = requireDevice(req);
    const tab = db.tabs[table];
    if (!tab) throw httpError(404, 'tab_empty');
    const { method } = await readBody(req);
    if (!PAY_METHODS.includes(method)) throw httpError(400, 'bad_method');
    tab.paymentRequest = { method, at: Date.now() };
    changed();
    return sendJSON(res, 200, { tab: tabView(tab) });
  }

  // ---- cashier: pay a table's bill, all at once or split by items ----
  // body: { method, units?: [{ orderId, idx, qty }] } – no units = everything still to pay
  if ((m = url.pathname.match(/^\/api\/tabs\/([^/]+)\/pay$/)) && req.method === 'POST') {
    const s = requireStaff(req, url, ['cashier']);
    const table = normalizeTable(decodeURIComponent(m[1]));
    const tab = table && db.tabs[table];
    if (!tab) throw httpError(404, 'tab_empty');
    const body = await readBody(req);
    const method = body.method;
    if (!PAY_METHODS.includes(method)) throw httpError(400, 'bad_method');
    const want = new Map(); // "orderId|idx" -> qty
    if (Array.isArray(body.units) && body.units.length) {
      if (body.units.length > 300) throw httpError(400, 'bad_units');
      body.units.forEach((u) => {
        const key = `${u && u.orderId}|${u && u.idx}`;
        const q = Math.floor(Number(u && u.qty));
        if (!(q >= 1)) throw httpError(400, 'bad_units');
        want.set(key, (want.get(key) || 0) + q);
      });
    } else {
      tab.orders.forEach((o) => o.items.forEach((i, idx) => { const left = i.qty - (i.paidQty || 0); if (left > 0) want.set(`${o.id}|${idx}`, left); }));
    }
    const picks = [...want].map(([key, qty]) => {
      const [orderId, idx] = key.split('|');
      const order = tab.orders.find((o) => o.id === orderId);
      const item = order && order.items[Number(idx)];
      if (!item || qty > item.qty - (item.paidQty || 0)) throw httpError(409, 'already_paid');
      return { orderId, idx: Number(idx), qty, item };
    });
    if (!picks.length) throw httpError(400, 'nothing_to_pay');
    picks.forEach((p) => { p.item.paidQty = (p.item.paidQty || 0) + p.qty; });
    const amount = round2(picks.reduce((x, p) => x + p.item.price * p.qty, 0));
    tab.payments = tab.payments || [];
    tab.payments.push({ id: `PAY-${++db.seq}`, method, amount, at: Date.now(), by: s.username, units: picks.map(({ orderId, idx, qty }) => ({ orderId, idx, qty })) });
    const closed = tab.orders.every((o) => o.items.every((i) => (i.paidQty || 0) >= i.qty));
    if (closed) {
      const view = tabView(tab);
      const methods = [...new Set(tab.payments.map((p) => p.method))];
      db.paid.unshift({
        table, total: view.total, method: methods.length === 1 ? methods[0] : 'split', paidAt: Date.now(), by: s.username,
        payments: tab.payments.map(({ method: pm, amount: am, at, by }) => ({ method: pm, amount: am, at, by })),
        orders: view.orders
      });
      delete db.tabs[table]; // table is free for the next customers
      db.online.forEach((e) => {
        if (e.table === table && e.status === 'sent' && e.kind !== 'takeaway') { e.status = 'paid'; e.closedAt = Date.now(); }
      });
    }
    changed();
    return sendJSON(res, 200, { ok: true, amount, closed });
  }

  // ---- cashier: undo a partial payment (wrong tap) while the table is still open ----
  if ((m = url.pathname.match(/^\/api\/tabs\/([^/]+)\/payments\/([^/]+)\/undo$/)) && req.method === 'POST') {
    requireStaff(req, url, ['cashier']);
    const table = normalizeTable(decodeURIComponent(m[1]));
    const tab = table && db.tabs[table];
    const pay = tab && (tab.payments || []).find((p) => p.id === decodeURIComponent(m[2]));
    if (!pay) throw httpError(404, 'not_found');
    pay.units.forEach((u) => {
      const order = tab.orders.find((o) => o.id === u.orderId);
      const item = order && order.items[u.idx];
      if (item) item.paidQty = Math.max(0, (item.paidQty || 0) - u.qty);
    });
    tab.payments = tab.payments.filter((p) => p !== pay);
    changed();
    return sendJSON(res, 200, { ok: true });
  }

  // ---- cashier: take-away order paid at pick-up ----
  if ((m = url.pathname.match(/^\/api\/takeaways\/([^/]+)\/pay$/)) && req.method === 'POST') {
    const s = requireStaff(req, url, ['cashier']);
    const e = db.online.find((x) => x.id === decodeURIComponent(m[1]) && x.kind === 'takeaway' && x.status === 'sent');
    if (!e) throw httpError(404, 'not_found');
    const body = await readBody(req);
    const method = body.method || e.payMethod;
    if (!PAY_METHODS.includes(method)) throw httpError(400, 'bad_method');
    e.status = 'paid';
    e.closedAt = Date.now();
    db.paid.unshift({ kind: 'takeaway', table: null, name: e.name, total: e.total, method, paidAt: e.closedAt, by: s.username, orders: [e.order] });
    changed();
    return sendJSON(res, 200, { ok: true });
  }

  // =========================================================================
  // WEBSITE – customer accounts and online orders
  // =========================================================================
  if (route === 'POST /api/customer/register') {
    const ip = req.socket.remoteAddress;
    if (tooManyFailures(ip)) throw httpError(429, 'too_many_attempts');
    const body = await readBody(req);
    const name = String(body.name || '').trim().replace(/\s+/g, ' ').slice(0, 60);
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    if (!name) throw httpError(400, 'bad_name');
    if (!EMAIL_RE.test(email) || email.length > 120) throw httpError(400, 'bad_email');
    if (password.length < 6) throw httpError(400, 'weak_password');
    if (database.findCustomerByEmail(email)) throw httpError(409, 'email_taken');
    const c = { id: 'C' + crypto.randomBytes(6).toString('hex'), name, email, createdAt: Date.now(), ...hashPassword(password) };
    if (!database.createCustomer(c)) throw httpError(409, 'email_taken');
    return sendJSON(res, 201, openCustomerSession(c));
  }
  if (route === 'POST /api/customer/login') {
    const ip = req.socket.remoteAddress;
    if (tooManyFailures(ip)) throw httpError(429, 'too_many_attempts');
    const body = await readBody(req);
    const login = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const c = database.findCustomerByEmail(login);
    if (c && checkPassword(password, c)) return sendJSON(res, 200, openCustomerSession(c));
    // TEST ONLY: the manager account (e.g. gerente / gerente2026) can log in as a test customer
    const mgr = staff.find((a) => a.username === login && a.role === 'manager');
    if (mgr && checkPassword(password, mgr)) {
      return sendJSON(res, 200, openCustomerSession({ id: `staff:${mgr.username}`, name: `${mgr.username[0].toUpperCase()}${mgr.username.slice(1)} (test)`, email: mgr.username, test: true }));
    }
    recordFailure(ip);
    throw httpError(401, 'bad_credentials');
  }
  if (route === 'POST /api/customer/logout') {
    const c = customerFrom(req);
    if (c) database.deleteCustomerSession(c.token);
    return sendJSON(res, 200, { ok: true });
  }
  if (route === 'GET /api/customer/me') {
    const c = requireCustomer(req);
    return sendJSON(res, 200, { name: c.name, email: c.email, test: c.test });
  }
  if (route === 'GET /api/customer/orders') {
    const c = requireCustomer(req);
    const list = db.online.filter((e) => e.customerId === c.id && e.status !== 'cancelled').map(onlineView);
    return sendJSON(res, 200, { orders: list, serverTime: Date.now() });
  }

  // new online order: { type: 'takeaway' | 'table' | 'reservation', lines, ... }
  if (route === 'POST /api/customer/orders') {
    const c = requireCustomer(req);
    const body = await readBody(req);
    const lines = cleanLines(body.lines);
    const now = Date.now();
    const entryBase = { customerId: c.id, name: c.name, email: c.email, createdAt: now };
    let entry;

    if (body.type === 'takeaway') {
      // pick-up today at a slot at least (lead time - 5 min) from now; payment made at the cashier
      const pickupAt = timestampOn(todayStr(), slotMinutes(body.pickupTime));
      if (pickupAt < now + (RESTAURANT.takeawayLeadMinutes - 5) * 60000) throw httpError(400, 'time_passed');
      if (!PAY_METHODS.includes(body.payMethod)) throw httpError(400, 'bad_method');
      const { order } = makeOrder(lines, { table: null, kind: 'takeaway', online: { name: c.name, pickupAt, payMethod: body.payMethod } });
      entry = { id: order.id, kind: 'takeaway', status: 'sent', pickupAt, payMethod: body.payMethod, order, total: order.total, ...entryBase };
    } else if (body.type === 'table') {
      // the customer is sitting at the table: goes straight to bar/kitchen and onto the table's bill
      const table = normalizeTable(body.table);
      if (!table) throw httpError(400, 'bad_table');
      const { order } = makeOrder(lines, { table, kind: 'table', online: { name: c.name } });
      addToTab(table, order);
      entry = { id: order.id, kind: 'table', status: 'sent', table, order, total: order.total, ...entryBase };
    } else if (body.type === 'reservation') {
      // booked for later: the order waits until the customer sends the table number
      const reservedAt = timestampOn(body.date, slotMinutes(body.time));
      if (reservedAt < now - 5 * 60000) throw httpError(400, 'time_passed');
      if (reservedAt > now + RESTAURANT.reservationDaysAhead * 24 * 3600 * 1000) throw httpError(400, 'bad_date');
      const people = Number(body.people);
      if (!Number.isInteger(people) || people < 1 || people > RESTAURANT.maxPeople) throw httpError(400, 'bad_people');
      entry = { id: `RES-${++db.seq}`, kind: 'reservation', status: 'pending', reservedAt, people, lines, total: linesTotal(lines), ...entryBase };
    } else {
      throw httpError(400, 'bad_type');
    }
    db.online.unshift(entry);
    changed();
    return sendJSON(res, 201, { order: onlineView(entry) });
  }

  // reservation: the customer is now at the table → send the pre-order to bar/kitchen
  if ((m = url.pathname.match(/^\/api\/customer\/reservations\/([^/]+)\/send$/)) && req.method === 'POST') {
    const c = requireCustomer(req);
    const e = ownEntry(c, decodeURIComponent(m[1]));
    if (e.kind !== 'reservation' || e.status !== 'pending') throw httpError(409, 'not_pending');
    const table = normalizeTable((await readBody(req)).table);
    if (!table) throw httpError(400, 'bad_table');
    const { order } = makeOrder(e.lines, { table, kind: 'table', online: { name: e.name, people: e.people, reservedAt: e.reservedAt } });
    addToTab(table, order);
    Object.assign(e, { status: 'sent', table, order, total: order.total, sentAt: Date.now() });
    delete e.lines;
    changed();
    return sendJSON(res, 200, { order: onlineView(e) });
  }
  if ((m = url.pathname.match(/^\/api\/customer\/reservations\/([^/]+)\/cancel$/)) && req.method === 'POST') {
    const c = requireCustomer(req);
    const e = ownEntry(c, decodeURIComponent(m[1]));
    if (e.kind !== 'reservation' || e.status !== 'pending') throw httpError(409, 'not_pending');
    e.status = 'cancelled';
    e.closedAt = Date.now();
    changed();
    return sendJSON(res, 200, { ok: true });
  }

  // ---- call the waiter (from a linked tablet) – shown on every staff screen ----
  if (route === 'POST /api/call-waiter') {
    const { table } = requireDevice(req);
    let call = db.calls.find((c) => c.table === table);
    if (call) call.at = Date.now(); // already waiting: refresh the time instead of duplicating
    else db.calls.push((call = { id: `CALL-${++db.seq}`, table, at: Date.now() }));
    changed();
    return sendJSON(res, 200, { ok: true, table });
  }
  if ((m = url.pathname.match(/^\/api\/calls\/([^/]+)\/done$/)) && req.method === 'POST') {
    requireStaff(req, url);
    const id = decodeURIComponent(m[1]);
    db.calls = db.calls.filter((c) => c.id !== id);
    changed();
    return sendJSON(res, 200, { ok: true });
  }

  // ---- bar / kitchen: ticket ready ----
  if ((m = url.pathname.match(/^\/api\/tickets\/([^/]+)\/ready$/)) && req.method === 'POST') {
    const s = requireStaff(req, url, ['bar', 'kitchen']);
    const tk = ticketById(decodeURIComponent(m[1]));
    if (!tk) throw httpError(404, 'not_found');
    if (s.role !== 'manager' && s.role !== tk.station) throw httpError(403, 'forbidden');
    tk.status = 'ready';
    tk.readyAt = Date.now();
    changed();
    return sendJSON(res, 200, { ok: true });
  }

  // ---- live stream for staff screens ----
  if (route === 'GET /api/events') {
    const s = requireStaff(req, url);
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
    res.write(`event: state\ndata: ${JSON.stringify(snapshotFor(s.role))}\n\n`);
    const stream = { res, role: s.role };
    streams.add(stream);
    req.on('close', () => streams.delete(stream));
    return;
  }

  throw httpError(404, 'not_found');
}

async function handler(req, res) {
  const url = new URL(req.url, 'http://local');
  try {
    if (url.pathname.startsWith('/api/')) await handleApi(req, res, url);
    else if (req.method === 'GET' || req.method === 'HEAD') serveStatic(req, res, url);
    else sendJSON(res, 405, { error: 'method_not_allowed' });
  } catch (e) {
    if (!e.status) console.error(e);
    if (!res.headersSent) sendJSON(res, e.status || 500, { error: e.code || 'server_error', ...(e.extra || {}) });
  }
}

// ---------------------------------------------------------------------------
// Start (HTTPS if certs exist)
// ---------------------------------------------------------------------------
const keyFile = path.join(CERT_DIR, 'key.pem');
const certFile = path.join(CERT_DIR, 'cert.pem');
const useHttps = fs.existsSync(keyFile) && fs.existsSync(certFile);
const server = useHttps
  ? https.createServer({ key: fs.readFileSync(keyFile), cert: fs.readFileSync(certFile) }, handler)
  : http.createServer(handler);

server.listen(PORT, () => {
  const proto = useHttps ? 'https' : 'http';
  const ips = Object.values(require('os').networkInterfaces()).flat().filter((i) => i && i.family === 'IPv4' && !i.internal).map((i) => i.address);
  console.log(`Sophie's server running (${proto.toUpperCase()})`);
  console.log(`  Menu:   ${proto}://localhost:${PORT}/`);
  console.log(`  Staff:  ${proto}://localhost:${PORT}/staff.html`);
  console.log(`  Site:   ${proto}://localhost:${PORT}/online/`);
  ips.forEach((ip) => console.log(`  LAN:    ${proto}://${ip}:${PORT}/`));
});

function shutdown() {
  clearTimeout(saveTimer);
  writeJSONAtomic(DB_FILE, db);
  database.close();
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
