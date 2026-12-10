/* =========================================================================
   Alla Brasiliana – Staff screens (Bar / Kitchen / Cashier / Manager)
   Live data from the server via Server-Sent Events.
   ========================================================================= */
(function () {
  'use strict';
  const { icon, PAY_METHODS, prefs, savePrefs, t, $, fmt, esc, hhmm, minsAgo, getItem, catIcon, payLabel, payIcon, optionsText, notesText, api, errorText, toast, scanCard } = AB;

  const KITCHEN_COURSES = ['entradas', 'plates', 'desserts'];
  const ROLES = {
    bar: { key: 'roleBar', screens: ['bar'] },
    kitchen: { key: 'roleKitchen', screens: ['kitchen'] },
    cashier: { key: 'roleCashier', screens: ['cashier'] },
    manager: { key: 'roleManager', screens: ['bar', 'kitchen', 'cashier'] }
  };
  const SCREEN_LABEL = { bar: 'roleBar', kitchen: 'roleKitchen', cashier: 'roleCashier' };
  const SCREEN_ICON = { bar: 'wine', kitchen: 'chef', cashier: 'wallet' };

  const state = {
    session: JSON.parse(sessionStorage.getItem('ab-staff') || 'null'), // { token, username, role }
    data: null, // { tickets, cards, paid }
    screen: null,
    connected: false,
    loginError: '',
    focusCard: null, // card id opened by the cashier (scan or tap)
    cashierPick: {}, // cardId -> method chosen by the cashier
    knownTickets: null
  };
  let source = null;
  const tableLabel = (table) => (table ? `${esc(t().table)} <b>${esc(table)}</b>` : `<b>${esc(t().noTable)}</b>`);

  // ---------------------------------------------------------------------------
  // LOGIN
  // ---------------------------------------------------------------------------
  function langSwitch() {
    return `<div class="lang-switch" role="group">${['it', 'pt', 'en'].map((l) => `<button type="button" data-lang="${l}" class="${prefs.lang === l ? 'active' : ''}">${l.toUpperCase()}</button>`).join('')}</div>`;
  }

  function renderLogin() {
    $('#staff').innerHTML = `
      <div class="login-wrap">
        <form class="login-card" id="loginForm" autocomplete="off">
          <div class="brand-logo login-logo"><img src="images/logoallabrasiliana.jpeg" alt="Alla Brasiliana"></div>
          <h2>${esc(t().staffLoginTitle)}</h2>
          <p>${esc(t().staffLoginSub)}</p>
          <label class="login-field">${icon('user')}<input id="loginUser" placeholder="${esc(t().username)}" autocapitalize="off" required></label>
          <label class="login-field">${icon('lock')}<input id="loginPass" type="password" placeholder="${esc(t().password)}" required></label>
          ${state.loginError ? `<div class="login-error">${esc(state.loginError)}</div>` : ''}
          <button class="btn btn-primary btn-block" type="submit">${esc(t().loginBtn)} ${icon('arrowRight')}</button>
          <a class="btn btn-ghost btn-block" href="index.html">${icon('arrowLeft')} ${esc(t().backToMenu)}</a>
          <div class="login-lang">${langSwitch()}</div>
        </form>
      </div>`;
    setTimeout(() => $('#loginUser') && $('#loginUser').focus(), 30);
  }

  async function login(username, password) {
    try {
      const res = await api('/api/login', { method: 'POST', body: { username, password } });
      state.session = res;
      sessionStorage.setItem('ab-staff', JSON.stringify(res));
      state.loginError = '';
      state.screen = null;
      connect();
    } catch (e) {
      state.loginError = errorText(e);
      renderLogin();
    }
  }

  function logout() {
    if (state.session) api('/api/logout', { method: 'POST', token: state.session.token }).catch(() => {});
    if (source) source.close();
    source = null;
    state.session = null;
    state.data = null;
    state.knownTickets = null;
    sessionStorage.removeItem('ab-staff');
    closeSetup();
    renderLogin();
  }

  // ---------------------------------------------------------------------------
  // LIVE CONNECTION
  // ---------------------------------------------------------------------------
  function connect() {
    if (source) source.close();
    source = new EventSource(`/api/events?token=${encodeURIComponent(state.session.token)}`);
    source.addEventListener('state', (e) => {
      const data = JSON.parse(e.data);
      notifyNewTickets(data.tickets);
      state.data = data;
      state.connected = true;
      render();
    });
    source.onerror = async () => {
      state.connected = false;
      render();
      try {
        await api('/api/me', { token: state.session.token });
      } catch (err) {
        if (err.status === 401) logout(); // session expired / server restarted
      }
    };
    render();
  }

  // short beep when a new ticket arrives on the bar/kitchen screen
  let audioCtx = null;
  function beep() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.15, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
      o.connect(g).connect(audioCtx.destination);
      o.start();
      o.stop(audioCtx.currentTime + 0.4);
    } catch { /* audio not available */ }
  }
  function notifyNewTickets(tickets) {
    const ids = new Set(tickets.map((tk) => tk.id));
    if (state.knownTickets && tickets.some((tk) => !state.knownTickets.has(tk.id) && tk.status !== 'ready')) beep();
    state.knownTickets = ids;
  }

  // ---------------------------------------------------------------------------
  // RENDER
  // ---------------------------------------------------------------------------
  function render() {
    document.documentElement.lang = prefs.lang;
    document.documentElement.dataset.theme = 'dark';
    if (!state.session) return renderLogin();
    const role = state.session.role;
    const screens = ROLES[role].screens;
    if (!screens.includes(state.screen)) state.screen = screens[0];
    const d = state.data || { tickets: [], cards: [], paid: [] };
    const counts = {
      bar: d.tickets.filter((x) => x.station === 'bar' && x.status !== 'ready').length,
      kitchen: d.tickets.filter((x) => x.station === 'kitchen' && x.status !== 'ready').length,
      cashier: d.cards.length
    };
    const prevBody = $('.staff-body');
    const scroll = prevBody ? prevBody.scrollTop : 0; // keep position on live updates
    $('#staff').innerHTML = `
      <header class="staff-head">
        <div class="brand">
          <div class="brand-logo"><img src="images/logoallabrasiliana.jpeg" alt=""></div>
          <div class="brand-text"><strong>${esc(t().staffArea)}</strong><span>${esc(t()[ROLES[role].key])}${t()[ROLES[role].key].toLowerCase() === state.session.username ? '' : ` · ${esc(state.session.username)}`}</span></div>
        </div>
        ${screens.length > 1 ? `<nav class="staff-tabs">
          ${screens.map((s) => `<button type="button" data-action="screen" data-screen="${s}" class="${s === state.screen ? 'on' : ''} ${s}">${icon(SCREEN_ICON[s])}${esc(t()[SCREEN_LABEL[s]])}<span class="tab-count">${counts[s]}</span></button>`).join('')}
        </nav>` : ''}
        <div class="staff-actions">
          ${langSwitch()}
          ${role === 'manager' ? `<button class="action-btn" data-action="setup" type="button">${icon('tablet')}<span>${esc(t().setupTitle)}</span></button>` : ''}
          ${role === 'manager' || role === 'cashier' ? `<a class="action-btn" href="cards.html" target="_blank">${icon('printer')}<span>${esc(t().printCards)}</span></a>` : ''}
          <button class="action-btn" data-action="logout" type="button">${icon('logout')}<span>${esc(t().logout)}</span></button>
        </div>
      </header>
      ${state.connected ? '' : `<div class="offline-bar">${icon('alert')} ${esc(t().offline)}</div>`}
      <div class="staff-body">
        ${state.screen === 'cashier' ? cashierScreen(d) : stationScreen(d, state.screen)}
      </div>`;
    $('.staff-body').scrollTop = scroll;
    if (state.focusCard) renderCardModal();
  }

  // ---- Bar / Kitchen ----
  function stationItemHTML(i) {
    const opt = optionsText(i.id, i.selections);
    const notes = notesText(i);
    return `<li>
      <b class="qty">${i.qty}×</b>
      <div><span class="name">${esc(getItem(i.id).name[prefs.lang])}</span>
        ${opt ? `<span class="ticket-opt">${esc(opt)}</span>` : ''}
        ${notes ? `<span class="ticket-note">⚠ ${esc(notes)}</span>` : ''}
      </div>
    </li>`;
  }

  function ticketHTML(tk) {
    const body = tk.station === 'kitchen'
      ? KITCHEN_COURSES.map((course) => {
          const items = tk.items.filter((i) => i.category === course);
          return items.length ? `<div class="course"><h5>${icon(catIcon(course))}${esc(t().categories[course].name)}</h5><ul>${items.map(stationItemHTML).join('')}</ul></div>` : '';
        }).join('')
      : `<ul>${tk.items.map(stationItemHTML).join('')}</ul>`;
    const age = Math.floor((Date.now() - tk.createdAt) / 60000);
    return `<article class="ticket ${tk.status} ${tk.status !== 'ready' && age >= 15 ? 'late' : ''}">
      <div class="ticket-top">
        <div class="ticket-table">${tableLabel(tk.table)}</div>
        <div class="ticket-time">${icon('clock')}<div><b>${esc(t().orderedAt)} ${hhmm(tk.createdAt)}</b><small>${esc(minsAgo(tk.createdAt))}</small></div></div>
      </div>
      <div class="ticket-meta"><span class="card-pill">${icon('qr')}${esc(tk.cardId)}</span><span class="ticket-id">#${tk.id}</span></div>
      ${body}
      ${tk.status === 'ready'
        ? `<span class="ready-badge">${icon('checkCircle')}${esc(t().completedBadge)}</span>`
        : `<button class="btn btn-primary btn-block" data-action="ready" data-tid="${tk.id}" type="button">${icon('check')} ${esc(t().markReady)}</button>`}
    </article>`;
  }

  function stationScreen(d, station) {
    const list = d.tickets.filter((x) => x.station === station);
    const pending = list.filter((x) => x.status !== 'ready').sort((a, b) => a.createdAt - b.createdAt);
    const done = list.filter((x) => x.status === 'ready').sort((a, b) => (b.readyAt || 0) - (a.readyAt || 0)).slice(0, 12);
    const isBar = station === 'bar';
    return `
      <div class="screen-title ${station}">
        ${icon(isBar ? 'wine' : 'chef')}
        <div><h2>${esc(isBar ? t().barScreenTitle : t().kitchenScreenTitle)}</h2><p>${esc(isBar ? t().barScreenSub : t().kitchenScreenSub)}</p></div>
        <span class="queue-count">${pending.length} ${esc(t().inQueue)}</span>
      </div>
      ${list.length ? `<div class="ticket-grid">${[...pending, ...done].map(ticketHTML).join('')}</div>` : `<p class="kds-empty">${esc(t().noPendingOrders)}</p>`}`;
  }

  // ---- Cashier ----
  function cardLines(card) {
    return card.orders.flatMap((o) => o.items);
  }

  function billTable(card) {
    return `<table class="bill-table">
      <thead><tr><th>${esc(t().colQty)}</th><th>${esc(t().colItem)}</th><th>${esc(t().colUnit)}</th><th>${esc(t().colTotal)}</th></tr></thead>
      <tbody>${cardLines(card).map((l) => {
        const opt = optionsText(l.id, l.selections);
        return `<tr><td>${l.qty}×</td><td>${esc(getItem(l.id).name[prefs.lang])}${opt ? `<small>${esc(opt)}</small>` : ''}</td><td>${fmt(l.price)}</td><td><b>${fmt(l.price * l.qty)}</b></td></tr>`;
      }).join('')}</tbody>
    </table>`;
  }

  function payBlock(card) {
    const req = card.paymentRequest;
    const method = req ? req.method : state.cashierPick[card.cardId];
    return `
      <div class="bill-card-total"><span>${esc(t().total)}</span><b>${fmt(card.total)}</b></div>
      <div class="bill-card-pay">
        <span class="field-label">${esc(t().paymentMethod)}</span>
        ${req
          ? `<span class="pay-chip big pay-${req.method}">${icon(payIcon(req.method))}${esc(payLabel(req.method))}</span>`
          : `<small class="muted">${esc(t().paymentNotChosen)} — ${esc(t().cashierSetMethod)}</small>
             <div class="pay-methods compact">${PAY_METHODS.map((p) => `<button type="button" data-action="cashier-pick" data-card="${card.cardId}" data-method="${p.id}" class="${method === p.id ? 'on' : ''}">${icon(p.icon)}<span>${esc(t()[p.key])}</span></button>`).join('')}</div>`}
      </div>
      <button class="btn btn-gold btn-block" data-action="pay" data-card="${card.cardId}" type="button" ${method ? '' : 'disabled'}>${icon('check')} ${esc(t().markPaid)}${method ? ` · ${esc(payLabel(method))}` : ''}</button>`;
  }

  function cardTile(card) {
    const req = card.paymentRequest;
    return `<article class="bill-card ${req ? 'requested' : ''}" data-card-tile="${card.cardId}">
      <div class="bill-card-head">
        <button class="card-pill big" data-action="open-card" data-card="${card.cardId}" type="button">${icon('qr')}${esc(card.cardId)}</button>
        <span class="tab-status ${req ? 'requested' : ''}">${esc(req ? `${t().tabRequested} · ${hhmm(req.at)}` : t().tabOpen)}</span>
      </div>
      <div class="bill-card-sub">${icon('clock')} ${esc(t().orderedAt)} ${hhmm(card.openedAt)}</div>
      ${billTable(card)}
      ${payBlock(card)}
    </article>`;
  }

  function cashierScreen(d) {
    const byTable = {};
    d.cards.forEach((c) => (byTable[c.table || ''] = byTable[c.table || ''] || []).push(c)); // '' = cards without a table
    const tables = Object.keys(byTable).sort((a, b) => {
      const ra = byTable[a].some((c) => c.paymentRequest) ? 0 : 1;
      const rb = byTable[b].some((c) => c.paymentRequest) ? 0 : 1;
      return ra - rb || (a === '') - (b === '') || a.localeCompare(b);
    });
    return `
      <div class="screen-title cashier">
        ${icon('wallet')}
        <div><h2>${esc(t().cashierScreenTitle)}</h2><p>${esc(t().cashierScreenSub)}</p></div>
        <span class="queue-count">${d.cards.length} ${esc(t().openCards)}</span>
        <button class="btn btn-gold scan-btn" data-action="scan" type="button">${icon('qr')} ${esc(t().scanCardBtn)}</button>
      </div>
      ${tables.length
        ? tables.map((table) => `
          <section class="table-group">
            <h3 class="table-group-head">${tableLabel(table)}
              <span>${byTable[table].length} ${esc(t().openCards)} · ${fmt(byTable[table].reduce((s, c) => s + c.total, 0))}</span></h3>
            <div class="bill-grid">${byTable[table].sort((a, b) => a.cardId.localeCompare(b.cardId)).map(cardTile).join('')}</div>
          </section>`).join('')
        : `<p class="kds-empty">${esc(t().noOpenTables)}</p>`}
      ${d.paid.length ? `
        <h3 class="paid-title">${icon('checkCircle')} ${esc(t().paidToday)}</h3>
        <div class="paid-list">${d.paid.map((p) => `
          <div class="paid-row"><b>${p.table ? `${esc(t().table)} ${esc(p.table)}` : esc(t().noTable)}</b><span class="card-pill">${icon('qr')}${esc(p.cardId)}</span><span>${hhmm(p.paidAt)} · ${esc(t().paidBy)} ${esc(p.by)}</span>
            <span class="pay-chip pay-${p.method}">${icon(payIcon(p.method))}${esc(payLabel(p.method))}</span><b>${fmt(p.total)}</b></div>`).join('')}
        </div>` : ''}`;
  }

  // card opened after scanning (big view for the cashier)
  function renderCardModal() {
    const card = state.data && state.data.cards.find((c) => c.cardId === state.focusCard);
    if (!card) { closeCardModal(); return; }
    $('#cardModal').innerHTML = `
      <div class="modal-head">
        <h3>${icon('qr')} ${esc(t().billOfCard)} <span class="card-pill big">${esc(card.cardId)}</span></h3>
        <button class="icon-btn" data-action="close-card" type="button">${icon('x')}</button>
      </div>
      <div class="card-modal-body">
        <div class="card-modal-meta">
          <div class="ticket-table">${tableLabel(card.table)}</div>
          <span class="tab-status ${card.paymentRequest ? 'requested' : ''}">${esc(card.paymentRequest ? `${t().tabRequested} · ${hhmm(card.paymentRequest.at)}` : t().tabOpen)}</span>
        </div>
        ${card.orders.map((o) => `<div class="card-order-head">${icon('clock')} ${esc(t().orderedAt)} ${hhmm(o.createdAt)} · #${o.id}</div>`).join('')}
        ${billTable(card)}
        ${payBlock(card)}
      </div>`;
    $('#cardOverlay').hidden = false;
  }
  function closeCardModal() {
    state.focusCard = null;
    $('#cardOverlay').hidden = true;
  }

  async function scanForCashier() {
    const cardId = await scanCard({ subtitle: t().scanSubCashier });
    if (!cardId) return;
    const card = state.data && state.data.cards.find((c) => c.cardId === cardId);
    if (!card) { toast(`${t().card} ${cardId}`, t().cardEmpty, 'red'); return; }
    state.focusCard = cardId;
    renderCardModal();
  }

  async function pay(cardId) {
    const card = state.data.cards.find((c) => c.cardId === cardId);
    const method = card && (card.paymentRequest ? card.paymentRequest.method : state.cashierPick[cardId]);
    if (!method) return;
    try {
      await api(`/api/cards/${encodeURIComponent(cardId)}/pay`, { method: 'POST', token: state.session.token, body: { method } });
      delete state.cashierPick[cardId];
      toast(t().paidBadge, `${t().card} ${cardId} · ${fmt(card.total)} · ${payLabel(method)}`);
      closeCardModal();
    } catch (e) {
      toast(errorText(e), '', 'red');
    }
  }

  // ---- Tablet setup (manager): optionally link THIS device to a table ----
  // The link is stored in localStorage, shared with the menu page on the same tablet.
  const currentDevice = () => JSON.parse(localStorage.getItem('ab-device') || 'null');

  function openSetup() {
    const dev = currentDevice();
    const nums = Array.from({ length: 20 }, (_, i) => String(i + 1).padStart(2, '0'));
    $('#setupModal').innerHTML = `
      <div class="modal-head">
        <h3>${icon('tablet')}${esc(t().setupTitle)}</h3>
        <button class="icon-btn" data-action="close-setup" type="button">${icon('x')}</button>
      </div>
      <div class="setup-body">
        <p class="muted">${esc(t().setupSub)}</p>
        <span class="field-label">${esc(t().setupCurrent)}: ${dev ? `${esc(t().table)} ${esc(dev.table)}` : esc(t().noTable)}</span>
        <span class="field-label">${esc(t().setupChooseTable)}</span>
        <div class="table-grid">
          ${nums.map((n) => `<button type="button" data-action="setup-table" data-table="${n}" class="${dev && dev.table === n ? 'active' : ''}">${n}</button>`).join('')}
        </div>
        <button class="btn btn-ghost btn-block" data-action="setup-remove" type="button" ${dev ? '' : 'disabled'}>${icon('x')} ${esc(t().setupRemove)}</button>
      </div>`;
    $('#setupOverlay').hidden = false;
  }
  const closeSetup = () => { $('#setupOverlay').hidden = true; };

  async function forgetDevice() {
    const dev = currentDevice();
    if (dev) await api('/api/device', { method: 'DELETE', device: dev.token }).catch(() => {});
    localStorage.removeItem('ab-device');
  }

  async function linkTablet(table) {
    try {
      const res = await api('/api/devices', { method: 'POST', token: state.session.token, body: { table } });
      await forgetDevice();
      localStorage.setItem('ab-device', JSON.stringify({ token: res.deviceToken, table: res.table }));
      toast(t().setupSave, `${t().table} ${res.table}`);
      closeSetup();
    } catch (e) {
      toast(errorText(e), '', 'red');
    }
  }

  async function unlinkTablet() {
    await forgetDevice();
    toast(t().setupRemoved);
    closeSetup();
  }

  async function markReady(ticketId) {
    try {
      await api(`/api/tickets/${encodeURIComponent(ticketId)}/ready`, { method: 'POST', token: state.session.token });
    } catch (e) {
      toast(errorText(e), '', 'red');
    }
  }

  // ---------------------------------------------------------------------------
  // EVENTS
  // ---------------------------------------------------------------------------
  document.addEventListener('click', (e) => {
    const el = e.target.closest('button, #cardOverlay, #setupOverlay');
    if (!el || el.closest('.scan-overlay')) return;
    if (el.id === 'cardOverlay') { if (e.target === el) closeCardModal(); return; }
    if (el.id === 'setupOverlay') { if (e.target === el) closeSetup(); return; }
    if (el.dataset.lang) {
      prefs.lang = el.dataset.lang;
      savePrefs();
      render();
      return;
    }
    switch (el.dataset.action) {
      case 'logout': logout(); break;
      case 'screen': state.screen = el.dataset.screen; render(); break;
      case 'ready': el.disabled = true; markReady(el.dataset.tid); break;
      case 'scan': scanForCashier(); break;
      case 'open-card': state.focusCard = el.dataset.card; renderCardModal(); break;
      case 'close-card': closeCardModal(); break;
      case 'cashier-pick': state.cashierPick[el.dataset.card] = el.dataset.method; render(); break;
      case 'pay': el.disabled = true; pay(el.dataset.card); break;
      case 'setup': openSetup(); break;
      case 'close-setup': closeSetup(); break;
      case 'setup-table': linkTablet(el.dataset.table); break;
      case 'setup-remove': unlinkTablet(); break;
    }
  });

  document.addEventListener('submit', (e) => {
    if (e.target.id !== 'loginForm') return;
    e.preventDefault();
    login($('#loginUser').value, $('#loginPass').value);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !document.querySelector('.scan-overlay')) { closeCardModal(); closeSetup(); }
  });

  setInterval(() => { if (state.session && state.data) render(); }, 30000); // refresh "x min ago"

  if (state.session) connect();
  else renderLogin();
})();
