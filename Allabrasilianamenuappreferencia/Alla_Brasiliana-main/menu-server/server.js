/* =========================================================================
   Alla Brasiliana – backend
   - Serves the frontend (../menu-web)
   - Staff login (scrypt-hashed passwords, session tokens)
   - Tablets optionally linked to a table by a manager (device tokens)
   - Orders tied to a QR card id (+ table if linked), routed to BAR / KITCHEN
   - Cashier pays per card
   - Live updates to staff screens via Server-Sent Events
   No external dependencies: Node.js >= 18.
   ========================================================================= */
'use strict';

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT) || 3000;
const CARD_COUNT = Number(process.env.CARD_COUNT) || 99; // valid cards: AB-001 … AB-099
const TABLE_COUNT = Number(process.env.TABLE_COUNT) || 20;
const WEB_ROOT = path.resolve(__dirname, '../menu-web');
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const STAFF_FILE = path.join(DATA_DIR, 'staff.json');
const CERT_DIR = path.join(__dirname, 'certs');

// ---------------------------------------------------------------------------
// Menu (same file the frontend uses) – prices are always computed here
// ---------------------------------------------------------------------------
const { MENU_ITEMS } = new Function(
  fs.readFileSync(path.join(WEB_ROOT, 'data.js'), 'utf8') + '; return { MENU_ITEMS };'
)();
const MENU = new Map(MENU_ITEMS.map((i) => [i.id, i]));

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
  { seq: 100, tickets: [], cards: {}, paid: [], devices: {} },
  loadJSON(DB_FILE, {})
);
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
}

// ---------------------------------------------------------------------------
// Staff accounts (scrypt)
// ---------------------------------------------------------------------------
const ROLES = ['bar', 'kitchen', 'cashier', 'manager'];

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
// accepts "AB-017", "ab17", "ab 17", "AB-OO2" (letter O typed instead of zero), "17", "…?card=AB-017"
function normalizeCard(raw) {
  const s = String(raw || '').toUpperCase().trim();
  const all = [...s.matchAll(/AB[\s_-]*([0-9OQDIL]{1,4})(?![0-9A-Z])/g)];
  const digits = all.length ? all[all.length - 1][1] : (s.match(/^[0-9OQDIL]{1,4}$/) || [])[0];
  if (!digits) return null;
  const n = Number(digits.replace(/[OQD]/g, '0').replace(/[IL]/g, '1'));
  if (n < 1 || n > CARD_COUNT) return null;
  return `AB-${String(n).padStart(3, '0')}`;
}

function normalizeTable(raw) {
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 1 || n > TABLE_COUNT) return null;
  return String(n).padStart(2, '0');
}

function unitPrice(item, selections, noteIdx) {
  let p = item.price;
  (item.options || []).forEach((g) => {
    const c = g.choices.find((ch) => ch.id === selections[g.id]);
    if (c && c.price) p += c.price;
  });
  noteIdx.forEach((i) => { p += (item.noteSurcharges && item.noteSurcharges[i]) || 0; });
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
  let noteIdx = [...new Set((Array.isArray(raw.noteIdx) ? raw.noteIdx : []).map(Number))]
    .filter((i) => Number.isInteger(i) && i >= 0 && i < maxNote)
    .sort((a, b) => a - b);
  // only one note per exclusive group (e.g. rare / well done)
  for (const group of item.exclusiveNotes || []) {
    const picked = noteIdx.filter((i) => group.includes(i));
    if (picked.length > 1) noteIdx = noteIdx.filter((i) => !group.includes(i) || i === picked[picked.length - 1]);
  }
  const noteText = String(raw.noteText || '').trim().slice(0, 140);

  return {
    id: item.id,
    qty,
    selections,
    noteIdx,
    noteText,
    price: unitPrice(item, selections, noteIdx),
    station: item.station,
    category: item.category
  };
}

const ticketById = (id) => db.tickets.find((tk) => tk.id === id);

function cardView(card) {
  if (!card) return null;
  return {
    ...card,
    orders: card.orders.map((o) => ({
      ...o,
      items: o.items.map((i) => ({ ...i, status: (ticketById(i.ticketId) || {}).status || 'preparing' }))
    })),
    total: card.orders.reduce((s, o) => s + o.total, 0)
  };
}

// ---------------------------------------------------------------------------
// Live updates (SSE)
// ---------------------------------------------------------------------------
const streams = new Set(); // { res, role }

function snapshotFor(role) {
  const out = { role, serverTime: Date.now(), tickets: [], cards: [], paid: [] };
  if (role === 'bar' || role === 'manager') out.tickets.push(...db.tickets.filter((t) => t.station === 'bar'));
  if (role === 'kitchen' || role === 'manager') out.tickets.push(...db.tickets.filter((t) => t.station === 'kitchen'));
  if (role === 'cashier' || role === 'manager') {
    out.cards = Object.values(db.cards).map(cardView);
    out.paid = db.paid.slice(0, 60);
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
// a tablet may optionally be linked to a table (from the staff area); unlinked tablets still order with a card
function deviceFrom(req) {
  const token = req.headers['x-device-token'];
  return (token && db.devices[token]) || null;
}
// a card already used at another table can't be used from this tablet
function checkCardTable(card, dev) {
  if (card && dev && card.table && card.table !== dev.table) throw httpError(409, 'card_in_use', { table: card.table });
}

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif',
  '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8'
};

function serveStatic(req, res, url) {
  let rel = decodeURIComponent(url.pathname);
  if (rel.endsWith('/')) rel += 'index.html';
  const file = path.resolve(WEB_ROOT, '.' + rel);
  if (!file.startsWith(WEB_ROOT + path.sep)) { res.writeHead(403); return res.end(); }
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

  // ---- table tablets ----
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
    const dev = deviceFrom(req);
    if (!dev) throw httpError(401, 'device_not_linked');
    return sendJSON(res, 200, { table: dev.table, cardCount: CARD_COUNT });
  }
  if (route === 'DELETE /api/device') {
    const token = req.headers['x-device-token'];
    if (token) delete db.devices[token];
    save();
    return sendJSON(res, 200, { ok: true });
  }

  // ---- orders (from a tablet, tied to a QR card; table only if the tablet is linked) ----
  if (route === 'POST /api/orders') {
    const dev = deviceFrom(req);
    const table = dev ? dev.table : null;
    const body = await readBody(req);
    const cardId = normalizeCard(body.cardId);
    if (!cardId) throw httpError(400, 'invalid_card');
    if (!Array.isArray(body.lines) || !body.lines.length || body.lines.length > 60) throw httpError(400, 'empty_order');
    const lines = body.lines.map(cleanLine);

    let card = db.cards[cardId];
    checkCardTable(card, dev);
    if (card && card.paymentRequest) card.paymentRequest = null; // ordering again re-opens the tab
    if (card && !card.table && table) card.table = table;
    if (!card) card = db.cards[cardId] = { cardId, table, openedAt: Date.now(), orders: [], paymentRequest: null };

    const code = ++db.seq;
    const now = Date.now();
    const bar = lines.filter((l) => l.station === 'bar');
    const kitchen = lines.filter((l) => l.station === 'kitchen');
    const base = { table, cardId, createdAt: now, status: 'preparing' };
    if (bar.length) db.tickets.unshift({ id: `BAR-${code}`, station: 'bar', items: bar, ...base });
    if (kitchen.length) db.tickets.unshift({ id: `KIT-${code}`, station: 'kitchen', items: kitchen, ...base });

    const order = {
      id: `ORD-${code}`,
      createdAt: now,
      items: lines.map((l) => ({ ...l, ticketId: l.station === 'bar' ? `BAR-${code}` : `KIT-${code}` })),
      total: Math.round(lines.reduce((s, l) => s + l.price * l.qty, 0) * 100) / 100
    };
    card.orders.push(order);
    changed();
    return sendJSON(res, 201, {
      orderId: order.id, cardId, table, total: order.total,
      barCount: bar.reduce((s, l) => s + l.qty, 0), kitchenCount: kitchen.reduce((s, l) => s + l.qty, 0)
    });
  }

  // ---- card bill (customer tablet or staff) ----
  if ((m = url.pathname.match(/^\/api\/cards\/([^/]+)$/)) && req.method === 'GET') {
    const cardId = normalizeCard(decodeURIComponent(m[1]));
    if (!cardId) throw httpError(400, 'invalid_card');
    const s = staffFrom(req, url);
    if (s) {
      if (!['cashier', 'manager'].includes(s.role)) throw httpError(403, 'forbidden');
    } else {
      checkCardTable(db.cards[cardId], deviceFrom(req));
    }
    return sendJSON(res, 200, { cardId, card: cardView(db.cards[cardId]) });
  }

  if ((m = url.pathname.match(/^\/api\/cards\/([^/]+)\/request-bill$/)) && req.method === 'POST') {
    const cardId = normalizeCard(decodeURIComponent(m[1]));
    const card = cardId && db.cards[cardId];
    if (!card) throw httpError(404, 'card_empty');
    checkCardTable(card, deviceFrom(req));
    const { method } = await readBody(req);
    if (!['cash', 'card', 'satispay'].includes(method)) throw httpError(400, 'bad_method');
    card.paymentRequest = { method, at: Date.now() };
    changed();
    return sendJSON(res, 200, { card: cardView(card) });
  }

  // ---- cashier: pay a card ----
  if ((m = url.pathname.match(/^\/api\/cards\/([^/]+)\/pay$/)) && req.method === 'POST') {
    const s = requireStaff(req, url, ['cashier']);
    const cardId = normalizeCard(decodeURIComponent(m[1]));
    const card = cardId && db.cards[cardId];
    if (!card) throw httpError(404, 'card_empty');
    const { method } = await readBody(req);
    if (!['cash', 'card', 'satispay'].includes(method)) throw httpError(400, 'bad_method');
    const view = cardView(card);
    db.paid.unshift({ cardId, table: card.table, total: view.total, method, paidAt: Date.now(), by: s.username, orders: view.orders });
    delete db.cards[cardId]; // card can be handed to the next customer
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
// Start (HTTPS if certs exist – needed for the camera on other devices)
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
  console.log(`Alla Brasiliana server running (${proto.toUpperCase()})`);
  console.log(`  Menu:   ${proto}://localhost:${PORT}/`);
  console.log(`  Staff:  ${proto}://localhost:${PORT}/staff.html`);
  console.log(`  Cards:  ${proto}://localhost:${PORT}/cards.html`);
  ips.forEach((ip) => console.log(`  LAN:    ${proto}://${ip}:${PORT}/`));
  if (!useHttps) console.log('  (camera scanning on other tablets needs HTTPS – run ./make-cert.sh, then restart)');
});

function shutdown() {
  clearTimeout(saveTimer);
  writeJSONAtomic(DB_FILE, db);
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
