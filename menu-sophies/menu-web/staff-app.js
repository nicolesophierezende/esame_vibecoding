/* =========================================================================
   Sophie's – Staff screens (Bar / Kitchen / Cashier / Manager)
   Live data from the server via Server-Sent Events.
   ========================================================================= */
(function () {
  'use strict';
  const { icon, PAY_METHODS, TABLE_COUNT, prefs, savePrefs, t, $, fmt, esc, hhmm, dayTime, minsAgo, getItem, catIcon, payLabel, payIcon, optionsText, notesText, api, errorText, toast } = SO;

  const KITCHEN_COURSES = ['starters', 'mains', 'pizzas', 'desserts'];
  const ROLES = {
    bar: { key: 'roleBar', screens: ['bar'] },
    kitchen: { key: 'roleKitchen', screens: ['kitchen'] },
    cashier: { key: 'roleCashier', screens: ['cashier'] },
    manager: { key: 'roleManager', screens: ['bar', 'kitchen', 'cashier'] }
  };
  const SCREEN_LABEL = { bar: 'roleBar', kitchen: 'roleKitchen', cashier: 'roleCashier' };
  const SCREEN_ICON = { bar: 'glass', kitchen: 'chef', cashier: 'wallet' };

  const state = {
    session: JSON.parse(sessionStorage.getItem('sophies-staff') || 'null'), // { token, username, role }
    data: null, // { tickets, tabs, paid }
    screen: null,
    connected: false,
    loginError: '',
    focusTab: null, // table whose bill is opened big by the cashier
    cashierSel: {}, // table -> { 'orderId|idx': how many units of that line are selected }
    knownTickets: null,
    knownCalls: null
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
          <div class="brand-logo login-logo"><img src="images/logo-mark.png" alt="Sophie's"></div>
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
      sessionStorage.setItem('sophies-staff', JSON.stringify(res));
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
    state.knownCalls = null;
    sessionStorage.removeItem('sophies-staff');
    closeSetup();
    closeTabModal();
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
      notifyNewCalls(data.calls || []);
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
  // two high notes = a table is calling the waiter
  function bell() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.22].forEach((delay, i) => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        const start = audioCtx.currentTime + delay;
        o.frequency.value = i ? 1320 : 1046;
        g.gain.setValueAtTime(0.18, start);
        g.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
        o.connect(g).connect(audioCtx.destination);
        o.start(start);
        o.stop(start + 0.35);
      });
    } catch { /* audio not available */ }
  }
  function notifyNewCalls(calls) {
    const keys = new Set(calls.map((c) => `${c.id}@${c.at}`));
    if (state.knownCalls && calls.some((c) => !state.knownCalls.has(`${c.id}@${c.at}`))) bell();
    state.knownCalls = keys;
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
    const d = Object.assign({ tickets: [], tabs: [], paid: [], calls: [], takeaways: [], reservations: [] }, state.data || {});
    const counts = {
      bar: d.tickets.filter((x) => x.station === 'bar' && x.status !== 'ready').length,
      kitchen: d.tickets.filter((x) => x.station === 'kitchen' && x.status !== 'ready').length,
      cashier: d.tabs.length + d.takeaways.length
    };
    const prevBody = $('.staff-body');
    const scroll = prevBody ? prevBody.scrollTop : 0; // keep position on live updates
    $('#staff').innerHTML = `
      <header class="staff-head">
        <div class="brand">
          <div class="brand-logo"><img src="images/logo-mark.png" alt=""></div>
          <div class="brand-text"><strong>${esc(t().staffArea)}</strong><span>${esc(t()[ROLES[role].key])}${t()[ROLES[role].key].toLowerCase() === state.session.username ? '' : ` · ${esc(state.session.username)}`}</span></div>
        </div>
        ${screens.length > 1 ? `<nav class="staff-tabs">
          ${screens.map((s) => `<button type="button" data-action="screen" data-screen="${s}" class="${s === state.screen ? 'on' : ''} ${s}">${icon(SCREEN_ICON[s])}${esc(t()[SCREEN_LABEL[s]])}<span class="tab-count">${counts[s]}</span></button>`).join('')}
        </nav>` : ''}
        <div class="staff-actions">
          ${langSwitch()}
          ${role === 'manager' ? `<button class="action-btn" data-action="setup" type="button">${icon('tablet')}<span>${esc(t().setupTitle)}</span></button>` : ''}
          <button class="action-btn" data-action="logout" type="button">${icon('logout')}<span>${esc(t().logout)}</span></button>
        </div>
      </header>
      ${state.connected ? '' : `<div class="offline-bar">${icon('alert')} ${esc(t().offline)}</div>`}
      ${callsBar(d.calls || [])}
      <div class="staff-body">
        ${state.screen === 'cashier' ? cashierScreen(d) : stationScreen(d, state.screen)}
      </div>`;
    $('.staff-body').scrollTop = scroll;
    if (state.focusTab) renderTabModal();
  }

  // ---- Waiter calls (every role) ----
  function callsBar(calls) {
    if (!calls.length) return '';
    const sorted = [...calls].sort((a, b) => a.at - b.at);
    return `<div class="calls-bar">
      ${sorted.map((c) => `<div class="call-chip">
        ${icon('bell')}
        <div><strong>${esc(t().table)} ${esc(c.table)}</strong><small>${esc(t().callingWaiter)} · ${esc(minsAgo(c.at))}</small></div>
        <button class="btn btn-gold" data-action="call-done" data-call="${c.id}" type="button">${icon('check')} ${esc(t().callOnMyWay)}</button>
      </div>`).join('')}
    </div>`;
  }
  async function callDone(id) {
    try {
      await api(`/api/calls/${encodeURIComponent(id)}/done`, { method: 'POST', token: state.session.token });
    } catch (e) {
      toast(errorText(e), '', 'red');
    }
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

  // who the ticket is for: a table, or a take-away customer
  function ticketWho(tk) {
    if (tk.kind === 'takeaway') {
      return `<div class="ticket-table takeaway">${esc(t().takeawayLabel)}<b>${esc(tk.online.name)}</b></div>`;
    }
    return `<div class="ticket-table">${tableLabel(tk.table)}</div>`;
  }
  function ticketOnlineTag(tk) {
    if (!tk.online) return '';
    if (tk.kind === 'takeaway') return `<span class="online-tag pickup">${icon('bag')} ${esc(t().pickupAt)} ${hhmm(tk.online.pickupAt)}</span>`;
    const people = tk.online.people ? ` · ${tk.online.people} ${esc(t().peopleWord)}` : '';
    return `<span class="online-tag">${esc(t().onlineLabel)} · ${esc(tk.online.name)}${people}</span>`;
  }

  function ticketHTML(tk) {
    const body = tk.station === 'kitchen'
      ? KITCHEN_COURSES.map((course) => {
          const items = tk.items.filter((i) => i.category === course);
          return items.length ? `<div class="course"><h5>${icon(catIcon(course))}${esc(t().categories[course].name)}</h5><ul>${items.map(stationItemHTML).join('')}</ul></div>` : '';
        }).join('')
      : `<ul>${tk.items.map(stationItemHTML).join('')}</ul>`;
    const age = Math.floor((Date.now() - tk.createdAt) / 60000);
    return `<article class="ticket ${tk.station} ${tk.status} ${tk.status !== 'ready' && age >= 15 ? 'late' : ''}">
      <div class="ticket-top">
        ${ticketWho(tk)}
        <div class="ticket-time">${icon('clock')}<div><b>${esc(t().orderedAt)} ${hhmm(tk.createdAt)}</b><small>${esc(minsAgo(tk.createdAt))}</small></div></div>
      </div>
      <div class="ticket-meta"><span class="ticket-id">#${tk.id}</span>${ticketOnlineTag(tk)}</div>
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
        ${icon(isBar ? 'glass' : 'chef')}
        <div><h2>${esc(isBar ? t().barScreenTitle : t().kitchenScreenTitle)}</h2><p>${esc(isBar ? t().barScreenSub : t().kitchenScreenSub)}</p></div>
        <span class="queue-count">${pending.length} ${esc(t().inQueue)}</span>
      </div>
      ${list.length ? `<div class="ticket-grid">${[...pending, ...done].map(ticketHTML).join('')}</div>` : `<p class="kds-empty">${esc(t().noPendingOrders)}</p>`}`;
  }

  // ---- Cashier (one bill per table) ----
  const tabLines = (tab) => tab.orders.flatMap((o) => o.items);

  // plain bill (take-away orders)
  function billTable(tab) {
    return `<table class="bill-table">
      <thead><tr><th>${esc(t().colQty)}</th><th>${esc(t().colItem)}</th><th>${esc(t().colUnit)}</th><th>${esc(t().colTotal)}</th></tr></thead>
      <tbody>${tabLines(tab).map((l) => {
        const opt = optionsText(l.id, l.selections);
        return `<tr><td>${l.qty}×</td><td>${esc(getItem(l.id).name[prefs.lang])}${opt ? `<small>${esc(opt)}</small>` : ''}</td><td>${fmt(l.price)}</td><td><b>${fmt(l.price * l.qty)}</b></td></tr>`;
      }).join('')}</tbody>
    </table>`;
  }

  // ---- split bill: every unit of every line is one row the cashier can select ----
  const lineKey = (orderId, idx) => `${orderId}|${idx}`;
  const selOf = (table) => (state.cashierSel[table] = state.cashierSel[table] || {});

  // selected units still payable: [{ orderId, idx, qty, price }]
  function selectedUnits(tab) {
    const sel = state.cashierSel[tab.table] || {};
    const out = [];
    tab.orders.forEach((o) => o.items.forEach((l, idx) => {
      const n = Math.min(sel[lineKey(o.id, idx)] || 0, l.qty - (l.paidQty || 0));
      if (n > 0) out.push({ orderId: o.id, idx, qty: n, price: l.price });
    }));
    return out;
  }

  function splitTable(tab) {
    const sel = state.cashierSel[tab.table] || {};
    // which method paid each unit (in payment order) → shown on the dark rows
    const paidBy = {};
    (tab.payments || []).forEach((p) => p.units.forEach((u) => {
      const k = lineKey(u.orderId, u.idx);
      paidBy[k] = (paidBy[k] || []).concat(Array(u.qty).fill(p.method));
    }));
    const rows = [];
    tab.orders.forEach((o) => o.items.forEach((l, idx) => {
      const k = lineKey(o.id, idx);
      const paid = l.paidQty || 0;
      const selN = Math.min(sel[k] || 0, l.qty - paid);
      const opt = optionsText(l.id, l.selections);
      const name = `${esc(getItem(l.id).name[prefs.lang])}${opt ? `<small>${esc(opt)}</small>` : ''}`;
      for (let u = 0; u < l.qty; u++) {
        if (u < paid) {
          const m = (paidBy[k] || [])[u];
          rows.push(`<tr class="unit paid"><td><span class="ck">${icon('check')}</span></td><td>${name}<em class="paid-tag">${m ? `${icon(payIcon(m))} ${esc(payLabel(m))}` : esc(t().paidUnit)}</em></td><td>${fmt(l.price)}</td></tr>`);
        } else {
          const on = u - paid < selN;
          rows.push(`<tr class="unit ${on ? 'sel' : ''}" data-action="unit" data-table="${tab.table}" data-key="${esc(k)}" data-on="${on ? 1 : 0}" data-max="${l.qty - paid}">
            <td><span class="ck">${on ? icon('check') : ''}</span></td><td>${name}</td><td><b>${fmt(l.price)}</b></td></tr>`);
        }
      }
    }));
    return `<table class="bill-table split">
      <thead><tr><th></th><th>${esc(t().colItem)}</th><th>${esc(t().colUnit)}</th></tr></thead>
      <tbody>${rows.join('')}</tbody>
    </table>`;
  }

  // amount still to pay (computed here too, in case the server didn't send it)
  const remainingOf = (tab) => (typeof tab.remaining === 'number' ? tab.remaining
    : Math.round(tabLines(tab).reduce((s, l) => s + l.price * (l.qty - (l.paidQty || 0)), 0) * 100) / 100);

  function payBlock(tab) {
    const req = tab.paymentRequest;
    const units = selectedUnits(tab);
    const selCount = units.reduce((s, u) => s + u.qty, 0);
    const selTotal = Math.round(units.reduce((s, u) => s + u.price * u.qty, 0) * 100) / 100;
    const partial = (tab.payments || []).length > 0;
    const label = selCount
      ? t().paySelectedWith.replace('{amount}', fmt(selTotal))
      : (partial ? t().payRestWith : t().payAllWith).replace('{amount}', fmt(remainingOf(tab)));
    return `
      <div class="sel-bar ${selCount ? 'on' : ''}">
        ${selCount
          ? `<span>${icon('check')} ${esc(t().selectedLabel)}: <b>${selCount}</b></span><b class="sel-total">${fmt(selTotal)}</b>
             <button class="link-btn" data-action="sel-clear" data-table="${tab.table}" type="button">${esc(t().clearSelection)}</button>`
          : `<span class="muted">${icon('sliders')} ${esc(t().splitHint)}</span>
             <button class="link-btn" data-action="sel-all" data-table="${tab.table}" type="button">${esc(t().selectAllLeft)}</button>`}
      </div>
      ${partial ? `
        <div class="payments">
          <span class="field-label">${esc(t().paymentsLabel)}</span>
          ${tab.payments.map((p, i) => `<div class="payment-row">
            <span>${i + 1}.</span><span class="pay-chip pay-${p.method}">${icon(payIcon(p.method))}${esc(payLabel(p.method))}</span>
            <span class="muted">${hhmm(p.at)}</span><b>${fmt(p.amount)}</b>
            <button class="link-btn" data-action="undo-pay" data-table="${tab.table}" data-pay="${esc(p.id)}" type="button">${esc(t().undoPayment)}</button>
          </div>`).join('')}
        </div>
        <div class="bill-card-total small"><span>${esc(t().billTotal)}</span><b>${fmt(tab.total)}</b></div>
        <div class="bill-card-total small"><span>${esc(t().alreadyPaid)}</span><b>− ${fmt(tab.paidTotal)}</b></div>` : ''}
      <div class="bill-card-total"><span>${esc(partial ? t().toPay : t().total)}</span><b>${fmt(remainingOf(tab))}</b></div>
      <div class="bill-card-pay">
        ${req ? `<small class="muted">${esc(t().requestedByTable)}: <b>${esc(payLabel(req.method))}</b></small>` : ''}
        <span class="field-label">${esc(label)}</span>
        <div class="pay-methods compact pay-now">${PAY_METHODS.map((p) => `<button type="button" data-action="pay" data-table="${tab.table}" data-method="${p.id}" class="${req && req.method === p.id ? 'on' : ''}">${icon(p.icon)}<span>${esc(t()[p.key])}</span></button>`).join('')}</div>
      </div>`;
  }

  // names of website customers who ordered on this table
  function tabCustomers(tab) {
    const names = [...new Set(tab.orders.map((o) => o.customer).filter(Boolean))];
    return names.length ? ` · ${esc(t().onlineLabel)}: ${names.map(esc).join(', ')}` : '';
  }

  // ---- take-away orders (website) – paid at pick-up ----
  function takeawayTile(e) {
    return `<article class="bill-card takeaway ${e.ready ? 'ready' : ''}">
      <div class="bill-card-head">
        <div class="table-badge">${esc(t().takeawayLabel)}<b>${esc(e.name)}</b></div>
        <span class="tab-status ${e.ready ? 'requested' : ''}">${esc(e.ready ? t().readyForPickup : t().statusPreparing)}</span>
      </div>
      <div class="bill-card-sub">${icon('bag')} <b class="pickup-time">${esc(t().pickupAt)} ${hhmm(e.pickupAt)}</b> · #${esc(e.id)}</div>
      ${billTable({ orders: [{ items: e.items }] })}
      <div class="bill-card-total"><span>${esc(t().total)}</span><b>${fmt(e.total)}</b></div>
      <div class="bill-card-pay">
        <span class="field-label">${esc(t().paidByCustomer)}</span>
        <span class="pay-chip big pay-${e.payMethod}">${icon(payIcon(e.payMethod))}${esc(payLabel(e.payMethod))}</span>
      </div>
      <button class="btn btn-gold btn-block" data-action="pay-takeaway" data-id="${esc(e.id)}" type="button">${icon('check')} ${esc(t().markPaid)} · ${esc(payLabel(e.payMethod))}</button>
    </article>`;
  }

  // ---- reservations with a pre-order, waiting for the customer to sit down ----
  function reservationRow(r) {
    const count = r.items.reduce((s, i) => s + i.qty, 0);
    return `<div class="resv-row">
      <b class="resv-time">${esc(dayTime(r.reservedAt))}</b>
      <span class="resv-name">${esc(r.name)}</span>
      <span>${icon('user')} ${r.people} ${esc(t().peopleWord)}</span>
      <span class="muted">${count} ${esc(t().preorderItems)} · ${fmt(r.total)}</span>
      <span class="tab-status">${esc(t().waitingTable)}</span>
    </div>`;
  }

  function tabTile(tab) {
    const req = tab.paymentRequest;
    return `<article class="bill-card ${req ? 'requested' : ''}">
      <div class="bill-card-head">
        <button class="table-badge" data-action="open-tab" data-table="${tab.table}" type="button">${tableLabel(tab.table)}</button>
        <span class="tab-status ${req ? 'requested' : ''}">${esc(req ? `${t().tabRequested} · ${hhmm(req.at)}` : tab.paidTotal ? `${t().alreadyPaid} ${fmt(tab.paidTotal)}` : t().tabOpen)}</span>
      </div>
      <div class="bill-card-sub">${icon('clock')} ${esc(t().openedAt)} ${hhmm(tab.openedAt)}${tabCustomers(tab)}</div>
      ${splitTable(tab)}
      ${payBlock(tab)}
    </article>`;
  }

  function cashierScreen(d) {
    // bill requests first, then by table number
    const tabs = [...d.tabs].sort((a, b) => (a.paymentRequest ? 0 : 1) - (b.paymentRequest ? 0 : 1) || a.table.localeCompare(b.table));
    return `
      <div class="screen-title cashier">
        ${icon('wallet')}
        <div><h2>${esc(t().cashierScreenTitle)}</h2><p>${esc(t().cashierScreenSub)}</p></div>
        <span class="queue-count">${tabs.length} ${esc(t().openTables)} · ${fmt(tabs.reduce((s, x) => s + remainingOf(x), 0))}</span>
      </div>
      ${d.takeaways.length ? `
        <h3 class="section-title">${icon('bag')} ${esc(t().takeawaySection)} <span>${d.takeaways.length}</span></h3>
        <div class="bill-grid">${[...d.takeaways].sort((a, b) => a.pickupAt - b.pickupAt).map(takeawayTile).join('')}</div>` : ''}
      ${d.takeaways.length || d.reservations.length ? `<h3 class="section-title">${icon('wallet')} ${esc(t().tablesSection)} <span>${tabs.length}</span></h3>` : ''}
      ${tabs.length
        ? `<div class="bill-grid">${tabs.map(tabTile).join('')}</div>`
        : `<p class="kds-empty">${esc(t().noOpenTables)}</p>`}
      ${d.reservations.length ? `
        <h3 class="section-title">${icon('clock')} ${esc(t().reservationsSection)} <span>${d.reservations.length}</span></h3>
        <div class="resv-list">${[...d.reservations].sort((a, b) => a.reservedAt - b.reservedAt).map(reservationRow).join('')}</div>` : ''}
      ${d.paid.length ? `
        <h3 class="paid-title">${icon('checkCircle')} ${esc(t().paidToday)}</h3>
        <div class="paid-list">${d.paid.map((p) => `
          <div class="paid-row"><b>${p.kind === 'takeaway' ? `${esc(t().takeawayLabel)} · ${esc(p.name)}` : `${esc(t().table)} ${esc(p.table)}`}</b><span>${hhmm(p.paidAt)} · ${esc(t().paidBy)} ${esc(p.by)}</span>
            <span class="paid-pays">${(p.payments && p.payments.length ? p.payments : [{ method: p.method, amount: p.total }]).map((x) =>
              `<span class="pay-chip pay-${x.method}">${icon(payIcon(x.method))}${esc(payLabel(x.method))}${p.payments && p.payments.length > 1 ? ` · ${fmt(x.amount)}` : ''}</span>`).join('')}</span>
            <b>${fmt(p.total)}</b></div>`).join('')}
        </div>` : ''}`;
  }

  // big view of one table's bill
  function renderTabModal() {
    const tab = state.data && state.data.tabs.find((x) => x.table === state.focusTab);
    if (!tab) { closeTabModal(); return; }
    $('#tabModal').innerHTML = `
      <div class="modal-head">
        <h3>${icon('receipt')} ${esc(t().billTitle)} <span class="card-pill big">${esc(t().table)} ${esc(tab.table)}</span></h3>
        <button class="icon-btn" data-action="close-tab" type="button">${icon('x')}</button>
      </div>
      <div class="tab-modal-body">
        <div class="tab-modal-meta">
          <div class="ticket-table">${tableLabel(tab.table)}</div>
          <span class="tab-status ${tab.paymentRequest ? 'requested' : ''}">${esc(tab.paymentRequest ? `${t().tabRequested} · ${hhmm(tab.paymentRequest.at)}` : t().tabOpen)}</span>
        </div>
        ${tab.orders.map((o) => `<div class="tab-order-head">${icon('clock')} ${esc(t().orderedAt)} ${hhmm(o.createdAt)} · #${o.id}</div>`).join('')}
        ${splitTable(tab)}
        ${payBlock(tab)}
      </div>`;
    $('#tabOverlay').hidden = false;
  }
  function closeTabModal() {
    state.focusTab = null;
    $('#tabOverlay').hidden = true;
  }

  async function payTakeaway(id) {
    const e = state.data.takeaways.find((x) => x.id === id);
    if (!e) return;
    try {
      await api(`/api/takeaways/${encodeURIComponent(id)}/pay`, { method: 'POST', token: state.session.token, body: { method: e.payMethod } });
      toast(t().paidBadge, `${t().takeawayLabel} · ${e.name} · ${fmt(e.total)} · ${payLabel(e.payMethod)}`);
    } catch (err) {
      toast(errorText(err), '', 'red');
    }
  }

  async function pay(table, method) {
    const tab = state.data.tabs.find((x) => x.table === table);
    if (!tab || !method) return;
    const units = selectedUnits(tab).map(({ orderId, idx, qty }) => ({ orderId, idx, qty }));
    try {
      const res = await api(`/api/tabs/${encodeURIComponent(table)}/pay`, { method: 'POST', token: state.session.token, body: { method, units } });
      delete state.cashierSel[table];
      if (res.closed) {
        toast(t().paidBadge, `${t().table} ${table} · ${fmt(tab.total)}`);
        closeTabModal();
      } else {
        toast(t().partialPaidToast, `${t().table} ${table} · ${fmt(res.amount)} · ${payLabel(method)} · ${t().leftToPay.replace('{amount}', fmt(Math.round((remainingOf(tab) - res.amount) * 100) / 100))}`);
      }
    } catch (e) {
      toast(errorText(e), '', 'red');
      render();
    }
  }

  async function undoPayment(table, payId) {
    try {
      await api(`/api/tabs/${encodeURIComponent(table)}/payments/${encodeURIComponent(payId)}/undo`, { method: 'POST', token: state.session.token });
      toast(t().paymentUndone, `${t().table} ${table}`);
    } catch (e) {
      toast(errorText(e), '', 'red');
    }
  }

  function toggleUnit(el) {
    const sel = selOf(el.dataset.table);
    const k = el.dataset.key;
    const cur = Math.min(sel[k] || 0, Number(el.dataset.max));
    sel[k] = el.dataset.on === '1' ? cur - 1 : Math.min(cur + 1, Number(el.dataset.max));
    refreshCashier();
  }

  function selectAll(table, on) {
    const tab = state.data.tabs.find((x) => x.table === table);
    if (!tab) return;
    if (!on) { delete state.cashierSel[table]; refreshCashier(); return; }
    const sel = selOf(table);
    tab.orders.forEach((o) => o.items.forEach((l, idx) => { sel[lineKey(o.id, idx)] = l.qty - (l.paidQty || 0); }));
    refreshCashier();
  }

  function refreshCashier() {
    render();
    if (state.focusTab) renderTabModal();
  }

  // ---- Tablet setup (manager): link THIS device to a table ----
  // The link is stored in localStorage, shared with the menu page on the same tablet.
  const currentDevice = () => JSON.parse(localStorage.getItem('sophies-device') || 'null');

  function openSetup() {
    const dev = currentDevice();
    const nums = Array.from({ length: TABLE_COUNT }, (_, i) => String(i + 1).padStart(2, '0'));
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
    localStorage.removeItem('sophies-device');
  }

  async function linkTablet(table) {
    try {
      const res = await api('/api/devices', { method: 'POST', token: state.session.token, body: { table } });
      await forgetDevice();
      localStorage.setItem('sophies-device', JSON.stringify({ token: res.deviceToken, table: res.table }));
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
    const el = e.target.closest('button, tr[data-action], #tabOverlay, #setupOverlay');
    if (!el) return;
    if (el.id === 'tabOverlay') { if (e.target === el) closeTabModal(); return; }
    if (el.id === 'setupOverlay') { if (e.target === el) closeSetup(); return; }
    if (el.dataset.lang) {
      prefs.lang = el.dataset.lang;
      savePrefs();
      render();
      if (!$('#setupOverlay').hidden) openSetup();
      return;
    }
    switch (el.dataset.action) {
      case 'logout': logout(); break;
      case 'screen': state.screen = el.dataset.screen; render(); break;
      case 'ready': el.disabled = true; markReady(el.dataset.tid); break;
      case 'call-done': el.disabled = true; callDone(el.dataset.call); break;
      case 'open-tab': state.focusTab = el.dataset.table; renderTabModal(); break;
      case 'close-tab': closeTabModal(); break;
      case 'pay': el.closest('.pay-now').querySelectorAll('button').forEach((b) => { b.disabled = true; }); pay(el.dataset.table, el.dataset.method); break;
      case 'unit': toggleUnit(el); break;
      case 'sel-all': selectAll(el.dataset.table, true); break;
      case 'sel-clear': selectAll(el.dataset.table, false); break;
      case 'undo-pay': el.disabled = true; undoPayment(el.dataset.table, el.dataset.pay); break;
      case 'pay-takeaway': el.disabled = true; payTakeaway(el.dataset.id); break;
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
    if (e.key === 'Escape') { closeTabModal(); closeSetup(); }
  });

  setInterval(() => { if (state.session && state.data) render(); }, 30000); // refresh "x min ago"

  if (state.session) connect();
  else renderLogin();
})();
