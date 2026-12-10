/* =========================================================================
   Sophie's – website (landing page + menu + online orders)
   Needs: ../menu-web/data.js, ../menu-web/common.js (window.SO), site-texts.js
   - Anyone can browse the menu and fill the order
   - Sending an order requires an account (email + password)
   - Take away: pick-up time + payment method → bar / kitchen / cashier
   - At the table: table number → bar / kitchen / table bill
   - Booking: day, time, people → the order waits for the table number
   ========================================================================= */
(function () {
  'use strict';
  const { icon, CATEGORIES, PAY_METHODS, TABLE_COUNT, prefs, savePrefs, t, $, fmt, esc, hhmm, dayTime, getItem, catIcon, payLabel, notesFor, tagText, unitPrice, optionsText, notesText, api, errorText, toast } = SO;

  const fill = (str, vars) => String(str).replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? vars[k] : ''));
  const pad2 = (n) => String(n).padStart(2, '0');
  const toMin = (hhmmStr) => Number(hhmmStr.slice(0, 2)) * 60 + Number(hhmmStr.slice(3, 5));
  const fromMin = (m) => `${pad2(Math.floor(m / 60))}:${pad2(m % 60)}`;
  const dateStr = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const todayStr = () => dateStr(new Date());

  // ---------------------------------------------------------------------------
  // STATE
  // ---------------------------------------------------------------------------
  const state = {
    customer: JSON.parse(localStorage.getItem('sophies-customer') || 'null'), // { token, name, email }
    cart: JSON.parse(sessionStorage.getItem('sophies-site-cart') || '[]'),
    search: '',
    customizing: null,
    orders: [], // the customer's online orders (from the server)
    readySeen: null, // ids already known as ready (to notify only once)
    auth: { tab: 'login', error: '', afterLogin: null },
    checkout: null, // { step, pickupTime, payMethod, table, date, time, people, sending, error }
    sendTable: {} // reservation id -> table typed in "My orders"
  };
  const custToken = () => (state.customer ? state.customer.token : undefined);
  const saveCart = () => sessionStorage.setItem('sophies-site-cart', JSON.stringify(state.cart));

  const sameSel = (a = {}, b = {}) => JSON.stringify(a) === JSON.stringify(b);
  const sameIdx = (a = [], b = []) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
  const media = (item) =>
    item.image
      ? `<img src="${item.image}" alt="${esc(item.name[prefs.lang])}" loading="lazy" onerror="this.remove()">`
      : `<div class="placeholder">${icon(catIcon(item.category))}</div>`;

  // ---------------------------------------------------------------------------
  // STATIC TEXTS + HEADER
  // ---------------------------------------------------------------------------
  function renderStatic() {
    document.documentElement.lang = prefs.lang;
    document.documentElement.dataset.theme = prefs.theme;
    document.querySelectorAll('[data-t]').forEach((el) => (el.textContent = t()[el.dataset.t]));
    document.querySelectorAll('[data-icon]').forEach((el) => { el.outerHTML = icon(el.dataset.icon); });
    $('#searchInput').placeholder = t().searchPlaceholder;
    $('#themeBtn').innerHTML = icon(prefs.theme === 'dark' ? 'sun' : 'moon');
    $('#themeBtn').title = prefs.theme === 'dark' ? t().lightMode : t().darkMode;
    document.querySelectorAll('#langSwitch button').forEach((b) => b.classList.toggle('active', b.dataset.lang === prefs.lang));
    const hours = fill(t().hoursLabel, { open: RESTAURANT.open, close: RESTAURANT.close });
    $('#hoursLabel').innerHTML = `${icon('clock')} ${esc(hours)}`;
    $('#footerHours').textContent = hours;
    renderAccount();
  }

  function renderAccount() {
    const c = state.customer;
    $('#accountBtn').innerHTML = c
      ? `${icon('user')}<span>${esc(c.name.split(' ')[0])}</span>`
      : `${icon('user')}<span>${esc(t().loginNav)}</span>`;
    $('#accountBtn').title = c ? `${c.email} · ${t().logoutNav}` : t().loginNav;
    $('#ordersBtn').hidden = !c;
    const pending = pendingReservations();
    $('#ordersBadge').hidden = !pending.length;
    const banner = $('#pendingBanner');
    if (c && pending.length) {
      banner.hidden = false;
      banner.innerHTML = `<div class="wrap">${icon('alert')}<span>${esc(fill(t().bannerPending, { when: dayTime(pending[0].reservedAt) }))}</span>
        <button class="btn btn-gold" data-action="open-orders" type="button">${esc(t().bannerBtn)}</button></div>`;
    } else {
      banner.hidden = true;
    }
  }
  const pendingReservations = () => state.orders.filter((o) => o.kind === 'reservation' && o.status === 'pending');

  // ---------------------------------------------------------------------------
  // MENU (all categories on one page)
  // ---------------------------------------------------------------------------
  function matches(item) {
    const q = state.search.toLowerCase().trim();
    return !q || ['it', 'pt', 'en'].some((l) => item.name[l].toLowerCase().includes(q) || item.description[l].toLowerCase().includes(q));
  }

  function renderCatNav() {
    $('#catNav').innerHTML = CATEGORIES.map((c) =>
      `<a class="cat-pill" href="online/#cat-${c.id}" data-cat-link="${c.id}">${icon(c.icon)}<span>${esc(t().categories[c.id].name)}</span></a>`).join('');
  }

  function renderMenu() {
    const sections = CATEGORIES.map((c) => {
      const items = MENU_ITEMS.filter((i) => i.category === c.id && matches(i));
      if (!items.length) return '';
      const meta = t().categories[c.id];
      return `<section class="menu-section" id="cat-${c.id}">
        <div class="section-head"><h2>${icon(c.icon)} ${esc(meta.name)}</h2><span>${esc(meta.bannerDesc)}</span></div>
        <div class="grid-inner">${items.map(cardHTML).join('')}</div>
      </section>`;
    }).join('');
    $('#menuSections').innerHTML = sections || `<div class="empty"><p>${esc(t().noSearchResults)}</p>
      <button class="btn btn-primary" data-action="reset-search" type="button">${esc(t().resetSearch)}</button></div>`;
  }

  function cardHTML(item, idx) {
    const qty = state.cart.filter((c) => c.id === item.id).reduce((s, c) => s + c.qty, 0);
    const tag = tagText(item);
    return `<article class="card" style="animation-delay:${Math.min(idx, 12) * 25}ms">
      <div class="card-media" data-action="customize" data-id="${item.id}">
        ${media(item)}
        ${tag ? `<span class="chip chip-tag">${esc(tag)}</span>` : ''}
        ${qty ? `<span class="chip chip-qty">${qty}x</span>` : ''}
      </div>
      <div class="card-body">
        <h3>${esc(item.name[prefs.lang])}</h3>
        <p>${esc(item.description[prefs.lang])}</p>
      </div>
      <div class="card-foot">
        <span class="price">${fmt(item.price)}</span>
        <div class="card-actions">
          <button class="round-btn round-ghost" data-action="customize" data-id="${item.id}" title="${esc(t().customizeTitle)}" type="button">${icon('sliders')}</button>
          <button class="round-btn round-add" data-action="quick-add" data-id="${item.id}" aria-label="${esc(t().addToOrder)}" type="button">${icon('plus')}</button>
        </div>
      </div>
    </article>`;
  }

  // highlight the category currently on screen
  function updateCatNav() {
    let current = CATEGORIES[0].id;
    CATEGORIES.forEach((c) => {
      const el = document.getElementById(`cat-${c.id}`);
      if (el && el.getBoundingClientRect().top < 180) current = c.id;
    });
    document.querySelectorAll('[data-cat-link]').forEach((a) => a.classList.toggle('active', a.dataset.catLink === current));
  }

  // ---------------------------------------------------------------------------
  // CART
  // ---------------------------------------------------------------------------
  const cartCount = () => state.cart.reduce((s, i) => s + i.qty, 0);
  const cartTotal = () => state.cart.reduce((s, i) => s + i.price * i.qty, 0);

  function makeLine(id, qty, selections = {}, noteIdx = [], noteText = '') {
    const item = getItem(id);
    return { cartItemId: `${id}-${Math.random().toString(36).slice(2, 8)}`, id, qty, selections, noteIdx, noteText, price: unitPrice(item, selections) };
  }

  function updateBadge(pop) {
    const b = $('#cartBadge');
    const n = cartCount();
    b.hidden = n === 0;
    b.textContent = n;
    if (pop) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
  }

  function addLine(line) {
    const ex = state.cart.find((l) => l.id === line.id && sameSel(l.selections, line.selections) && sameIdx(l.noteIdx, line.noteIdx) && l.noteText === line.noteText);
    if (ex) ex.qty += line.qty;
    else state.cart.push(line);
    afterCartChange(true);
  }

  function changeQty(cartItemId, delta) {
    const line = state.cart.find((c) => c.cartItemId === cartItemId);
    if (!line) return;
    line.qty += delta;
    state.cart = state.cart.filter((c) => c.qty > 0);
    afterCartChange(false);
  }

  function afterCartChange(pop) {
    saveCart();
    updateBadge(pop);
    renderMenu();
    if (!$('#cartOverlay').hidden) renderCart();
  }

  function lineHTML(line) {
    const item = getItem(line.id);
    const opt = optionsText(line.id, line.selections);
    const notes = notesText(line);
    return `<div class="line-item">
      ${item.image ? `<img src="${item.image}" alt="">` : '<div class="thumb"></div>'}
      <div class="line-info">
        <strong>${esc(item.name[prefs.lang])}</strong>
        ${opt ? `<small class="opt-text">${esc(opt)}</small>` : ''}
        ${notes ? `<em>“${esc(notes)}”</em>` : ''}
        <span>${fmt(line.price * line.qty)}</span>
      </div>
      <div class="stepper">
        <button data-action="qty" data-cid="${line.cartItemId}" data-delta="-1" type="button">${icon('minus')}</button>
        <b>${line.qty}</b>
        <button data-action="qty" data-cid="${line.cartItemId}" data-delta="1" type="button">${icon('plus')}</button>
      </div>
    </div>`;
  }

  function renderCart() {
    if (!state.cart.length) {
      $('#cartBody').innerHTML = `<div class="cart-empty">${icon('bag')}<strong>${esc(t().cartEmpty)}</strong></div>`;
      $('#cartFoot').innerHTML = '';
      return;
    }
    $('#cartBody').innerHTML = state.cart.map(lineHTML).join('');
    $('#cartFoot').innerHTML = `
      <div class="total-row"><span>${esc(t().total)}</span><b>${fmt(cartTotal())}</b></div>
      <button class="btn btn-primary btn-block" data-action="checkout" type="button">
        ${icon(state.customer ? 'arrowRight' : 'lock')} ${esc(state.customer ? t().checkoutBtn : t().loginToOrder)}
      </button>`;
  }

  // ---------------------------------------------------------------------------
  // CUSTOMIZE MODAL (same as the tablet)
  // ---------------------------------------------------------------------------
  function openCustomize(item) {
    state.customizing = { item, qty: 1, selections: {}, noteIdx: [], noteText: '' };
    renderCustomize();
    openOverlay('customizeOverlay');
  }
  const optionsComplete = (c) => (c.item.options || []).every((g) => c.selections[g.id]);

  function renderCustomize() {
    const c = state.customizing;
    if (!c) return;
    const { item } = c;
    const complete = optionsComplete(c);
    const unit = unitPrice(item, c.selections);
    $('#customizeModal').innerHTML = `
      <div class="modal-media">
        ${media(item)}
        <button class="modal-close" data-close type="button">${icon('x')}</button>
      </div>
      <div class="modal-body">
        <div class="modal-title-row"><h3>${esc(item.name[prefs.lang])}</h3><span class="price">${fmt(item.price)}</span></div>
        <p>${esc(item.description[prefs.lang])}</p>
        ${(item.options || []).map((g) => `
          <div class="option-group">
            <div class="option-head">
              <span class="field-label">${esc(g.label[prefs.lang])}</span>
              <span class="req ${c.selections[g.id] ? 'ok' : ''}">${c.selections[g.id] ? icon('check') : esc(t().optionRequired)}</span>
            </div>
            <div class="option-choices">
              ${g.choices.map((ch) => `<button type="button" data-action="pick-option" data-group="${g.id}" data-choice="${ch.id}" class="${c.selections[g.id] === ch.id ? 'on' : ''}">${esc(ch.label[prefs.lang])}</button>`).join('')}
            </div>
          </div>`).join('')}
        <label class="field-label" for="noteInput">${esc(t().notesLabel)}</label>
        <div class="quick-notes">
          ${notesFor(item).map((n, i) => `<button type="button" data-action="quick-note" data-idx="${i}" class="${c.noteIdx.includes(i) ? 'on' : ''}">${esc(n)}</button>`).join('')}
        </div>
        <textarea class="notes" id="noteInput" maxlength="140" placeholder="${esc(t().notesPlaceholder)}">${esc(c.noteText)}</textarea>
        <div class="modal-actions">
          <div class="stepper">
            <button data-action="custom-qty" data-delta="-1" type="button">${icon('minus')}</button>
            <b>${c.qty}</b>
            <button data-action="custom-qty" data-delta="1" type="button">${icon('plus')}</button>
          </div>
          <button class="btn btn-primary" data-action="confirm-custom" type="button" ${complete ? '' : 'disabled'}>
            ${complete ? `${esc(t().confirmAdd)} · ${fmt(unit * c.qty)}` : esc(t().chooseOptions)}
          </button>
        </div>
      </div>`;
  }

  function confirmCustom() {
    const c = state.customizing;
    if (!c || !optionsComplete(c)) return;
    addLine(makeLine(c.item.id, c.qty, { ...c.selections }, [...c.noteIdx].sort((a, b) => a - b), c.noteText.trim()));
    closeOverlay('customizeOverlay');
  }

  // ---------------------------------------------------------------------------
  // ACCOUNT (login / register)
  // ---------------------------------------------------------------------------
  function openAuth(afterLogin = null, tab = 'login') {
    state.auth = { tab, error: '', afterLogin };
    renderAuth();
    openOverlay('authOverlay');
  }

  function renderAuth(keep = {}) {
    const a = state.auth;
    const reg = a.tab === 'register';
    $('#authModal').innerHTML = `
      <form id="authForm" autocomplete="on">
        <div class="modal-head">
          <h3>${icon('user')}${esc(reg ? t().authRegisterTab : t().authLoginTab)}</h3>
          <button class="icon-btn" data-close type="button">${icon('x')}</button>
        </div>
        <div class="setup-body">
          <div class="auth-tabs">
            <button type="button" data-action="auth-tab" data-tab="login" class="${reg ? '' : 'on'}">${esc(t().authLoginTab)}</button>
            <button type="button" data-action="auth-tab" data-tab="register" class="${reg ? 'on' : ''}">${esc(t().authRegisterTab)}</button>
          </div>
          ${a.afterLogin ? `<p class="auth-note">${icon('lock')} ${esc(t().authNeedLogin)}</p>` : ''}
          ${reg ? `<label class="login-field">${icon('user')}<input id="authName" placeholder="${esc(t().fieldName)}" autocomplete="name" maxlength="60" required></label>` : ''}
          <label class="login-field">${icon('mail')}<input id="authEmail" placeholder="${esc(t().fieldEmail)}" autocomplete="${reg ? 'email' : 'username'}" autocapitalize="off" ${reg ? 'type="email"' : ''} required></label>
          <label class="login-field">${icon('lock')}<input id="authPass" type="password" placeholder="${esc(t().fieldPassword)}${reg ? ` (${esc(t().passwordHint)})` : ''}" autocomplete="${reg ? 'new-password' : 'current-password'}" ${reg ? 'minlength="6"' : ''} required></label>
          ${reg ? `<label class="login-field">${icon('lock')}<input id="authPass2" type="password" placeholder="${esc(t().fieldPassword2)}" autocomplete="new-password" minlength="6" required></label>` : ''}
          ${a.error ? `<div class="login-error">${esc(a.error)}</div>` : ''}
          <button class="btn btn-primary btn-block" type="submit">${esc(reg ? t().registerBtn : t().loginBtn)} ${icon('arrowRight')}</button>
        </div>
      </form>`;
    ['authName', 'authEmail'].forEach((id) => { if (keep[id] && $('#' + id)) $('#' + id).value = keep[id]; });
    setTimeout(() => { const f = $(reg ? '#authName' : '#authEmail'); if (f && !f.value) f.focus(); }, 30);
  }

  async function submitAuth() {
    const reg = state.auth.tab === 'register';
    const keep = { authName: reg ? $('#authName').value : '', authEmail: $('#authEmail').value };
    if (reg && $('#authPass').value !== $('#authPass2').value) {
      state.auth.error = t().passwordsDontMatch;
      renderAuth(keep);
      return;
    }
    try {
      const body = { email: $('#authEmail').value, password: $('#authPass').value };
      if (reg) body.name = $('#authName').value;
      const res = await api(reg ? '/api/customer/register' : '/api/customer/login', { method: 'POST', body });
      state.customer = res;
      localStorage.setItem('sophies-customer', JSON.stringify(res));
      const next = state.auth.afterLogin;
      closeOverlay('authOverlay');
      toast(fill(t().welcome, { name: res.name.split(' ')[0] }), t().welcomeSub);
      renderAccount();
      await loadOrders();
      if (next === 'checkout') openCheckout();
      if (!$('#cartOverlay').hidden) renderCart();
    } catch (e) {
      state.auth.error = errorText(e);
      renderAuth(keep);
    }
  }

  function logout() {
    if (state.customer) api('/api/customer/logout', { method: 'POST', customer: custToken() }).catch(() => {});
    forgetCustomer();
    toast(t().loggedOut);
  }
  function forgetCustomer() {
    state.customer = null;
    state.orders = [];
    state.readySeen = null;
    localStorage.removeItem('sophies-customer');
    closeOverlay('ordersOverlay');
    renderAccount();
    if (!$('#cartOverlay').hidden) renderCart();
  }

  // ---------------------------------------------------------------------------
  // CHECKOUT – take away / at the table / booking
  // ---------------------------------------------------------------------------
  function slots(day, leadMinutes) {
    const step = RESTAURANT.slotMinutes;
    let start = toMin(RESTAURANT.open);
    if (day === todayStr()) {
      const now = new Date();
      const earliest = now.getHours() * 60 + now.getMinutes() + leadMinutes;
      start = Math.max(start, Math.ceil(earliest / step) * step);
    }
    const out = [];
    for (let m = start; m <= toMin(RESTAURANT.close); m += step) out.push(fromMin(m));
    return out;
  }

  function openCheckout() {
    if (!state.cart.length) return;
    if (!state.customer) { closeOverlay('cartOverlay'); openAuth('checkout'); return; }
    state.checkout = { step: 'mode', pickupTime: '', payMethod: null, table: '', date: todayStr(), time: '', people: 2, sending: false, error: '' };
    closeOverlay('cartOverlay');
    renderCheckout();
    openOverlay('checkoutOverlay');
  }

  function summaryHTML() {
    return `<div class="co-summary">
      ${state.cart.map((l) => `<div><span>${l.qty}× ${esc(getItem(l.id).name[prefs.lang])}</span><b>${fmt(l.price * l.qty)}</b></div>`).join('')}
      <div class="co-total"><span>${esc(t().total)}</span><b>${fmt(cartTotal())}</b></div>
    </div>`;
  }

  function choice(action, iconName, title, desc) {
    return `<button type="button" class="choice" data-action="${action}">${icon(iconName)}<strong>${esc(title)}</strong><small>${esc(desc)}</small></button>`;
  }

  function renderCheckout() {
    const co = state.checkout;
    if (!co) return;
    const back = co.step !== 'mode' ? `<button class="btn btn-ghost" data-action="co-back" type="button">${icon('arrowLeft')} ${esc(t().back)}</button>` : '';
    let body = '';

    if (co.step === 'mode') {
      body = `<div class="choice-grid">
        ${choice('co-takeaway', 'bag', t().modeTakeaway, t().modeTakeawayDesc)}
        ${choice('co-restaurant', 'utensils', t().modeRestaurant, t().modeRestaurantDesc)}
      </div>`;
    } else if (co.step === 'restaurant') {
      body = `<p class="co-question">${esc(t().atTableQ)}</p>
      <div class="choice-grid">
        ${choice('co-attable', 'check', t().atTableYes, t().atTableYesDesc)}
        ${choice('co-reserve', 'clock', t().atTableNo, t().atTableNoDesc)}
      </div>`;
    } else if (co.step === 'takeaway') {
      const list = slots(todayStr(), RESTAURANT.takeawayLeadMinutes);
      if (co.pickupTime && !list.includes(co.pickupTime)) co.pickupTime = '';
      const ok = co.pickupTime && co.payMethod;
      body = list.length ? `
        <label class="field-label" for="pickupSelect">${esc(t().pickupTime)}</label>
        <select class="co-select" id="pickupSelect" data-field="pickupTime">
          <option value="">--:--</option>
          ${list.map((s) => `<option value="${s}" ${s === co.pickupTime ? 'selected' : ''}>${s}</option>`).join('')}
        </select>
        <span class="field-label">${esc(t().payAtPickup)}</span>
        <div class="pay-methods">
          ${PAY_METHODS.map((p) => `<button type="button" data-action="co-pay" data-method="${p.id}" class="${co.payMethod === p.id ? 'on' : ''}">${icon(p.icon)}<span>${esc(t()[p.key])}</span></button>`).join('')}
        </div>
        ${summaryHTML()}
        <button class="btn btn-primary btn-block" data-action="co-send" type="button" ${ok && !co.sending ? '' : 'disabled'}>${icon('send')} ${esc(t().sendTakeaway)}${co.pickupTime ? ` · ${co.pickupTime}` : ''}</button>`
        : `<p class="co-empty">${icon('clock')} ${esc(t().noSlotsToday)}</p>`;
    } else if (co.step === 'table') {
      const nums = Array.from({ length: TABLE_COUNT }, (_, i) => String(i + 1).padStart(2, '0'));
      body = `<span class="field-label">${esc(t().tableNumber)} · <span class="muted">${esc(t().tableNumberHint)}</span></span>
        <div class="table-grid co-tables">
          ${nums.map((n) => `<button type="button" data-action="co-table" data-table="${n}" class="${co.table === n ? 'active' : ''}">${n}</button>`).join('')}
        </div>
        ${summaryHTML()}
        <button class="btn btn-primary btn-block" data-action="co-send" type="button" ${co.table && !co.sending ? '' : 'disabled'}>${icon('send')} ${esc(t().sendToTable)}${co.table ? ` ${co.table}` : ''}</button>`;
    } else if (co.step === 'reserve') {
      const max = new Date(Date.now() + RESTAURANT.reservationDaysAhead * 24 * 3600 * 1000);
      const list = slots(co.date, 5);
      if (co.time && !list.includes(co.time)) co.time = '';
      const ok = co.date && co.time && co.people >= 1;
      body = `<div class="co-row">
          <label><span class="field-label">${esc(t().resDate)}</span>
            <input class="co-select" type="date" id="resDate" data-field="date" value="${co.date}" min="${todayStr()}" max="${dateStr(max)}"></label>
          <label><span class="field-label">${esc(t().resTime)}</span>
            <select class="co-select" data-field="time">
              <option value="">--:--</option>
              ${list.map((s) => `<option value="${s}" ${s === co.time ? 'selected' : ''}>${s}</option>`).join('')}
            </select></label>
          <div><span class="field-label">${esc(t().resPeople)}</span>
            <div class="stepper co-people">
              <button data-action="co-people" data-delta="-1" type="button">${icon('minus')}</button>
              <b>${co.people}</b>
              <button data-action="co-people" data-delta="1" type="button">${icon('plus')}</button>
            </div></div>
        </div>
        ${list.length ? '' : `<p class="co-empty">${esc(t().noSlotsDay)}</p>`}
        <p class="co-note">${icon('alert')} ${esc(t().reserveNote)}</p>
        ${summaryHTML()}
        <button class="btn btn-primary btn-block" data-action="co-send" type="button" ${ok && !co.sending ? '' : 'disabled'}>${icon('clock')} ${esc(t().reserveBtn)}</button>`;
    }

    const titles = { mode: t().checkoutTitle, restaurant: t().modeRestaurant, takeaway: t().modeTakeaway, table: t().atTableYes, reserve: t().atTableNo };
    $('#checkoutModal').innerHTML = `
      <div class="modal-head">
        <h3>${icon(co.step === 'takeaway' ? 'bag' : co.step === 'mode' ? 'receipt' : 'utensils')}${esc(titles[co.step])}</h3>
        <button class="icon-btn" data-close type="button">${icon('x')}</button>
      </div>
      <div class="setup-body checkout-body">
        ${body}
        ${co.error ? `<div class="login-error">${esc(co.error)}</div>` : ''}
        ${back}
      </div>`;
  }

  const PARENT_STEP = { restaurant: 'mode', takeaway: 'mode', table: 'restaurant', reserve: 'restaurant' };
  const goStep = (step) => { state.checkout.step = step; state.checkout.error = ''; renderCheckout(); };

  async function sendCheckout() {
    const co = state.checkout;
    if (!co || co.sending) return;
    const lines = state.cart.map(({ id, qty, selections, noteIdx, noteText }) => ({ id, qty, selections, noteIdx, noteText }));
    let body;
    if (co.step === 'takeaway') body = { type: 'takeaway', pickupTime: co.pickupTime, payMethod: co.payMethod, lines };
    else if (co.step === 'table') body = { type: 'table', table: co.table, lines };
    else if (co.step === 'reserve') body = { type: 'reservation', date: co.date, time: co.time, people: co.people, lines };
    else return;
    co.sending = true;
    co.error = '';
    renderCheckout();
    try {
      const res = await api('/api/customer/orders', { method: 'POST', customer: custToken(), body });
      const o = res.order;
      state.cart = [];
      afterCartChange(false);
      closeOverlay('checkoutOverlay');
      if (o.kind === 'takeaway') toast(t().takeawaySentTitle, fill(t().takeawaySentSub, { time: hhmm(o.pickupAt), pay: payLabel(o.payMethod) }));
      else if (o.kind === 'table') toast(t().tableSentTitle, fill(t().tableSentSub, { table: o.table }));
      else toast(t().reservedTitle, fill(t().reservedSub, { when: dayTime(o.reservedAt), people: o.people }), 'gold');
      await loadOrders();
      openOrders();
    } catch (e) {
      if (e.code === 'not_logged_in') { closeOverlay('checkoutOverlay'); forgetCustomer(); openAuth('checkout'); return; }
      co.sending = false;
      co.error = errorText(e);
      renderCheckout();
    }
  }

  // ---------------------------------------------------------------------------
  // MY ORDERS (status, and sending a booking's order once at the table)
  // ---------------------------------------------------------------------------
  async function loadOrders() {
    if (!state.customer) return;
    try {
      const res = await api('/api/customer/orders', { customer: custToken() });
      notifyReady(res.orders);
      state.orders = res.orders;
      renderAccount();
      if (!$('#ordersOverlay').hidden) renderOrders();
    } catch (e) {
      if (e.code === 'not_logged_in') forgetCustomer();
    }
  }

  function notifyReady(orders) {
    const ready = orders.filter((o) => o.ready && o.status === 'sent');
    if (state.readySeen) {
      ready.filter((o) => !state.readySeen.has(o.id)).forEach((o) => {
        toast(o.kind === 'takeaway' ? t().readyToastTakeaway : t().readyToastTable, o.kind === 'takeaway' ? `${t().pickupAt} ${hhmm(o.pickupAt)}` : `${t().table} ${o.table}`);
        if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
      });
    }
    state.readySeen = new Set(ready.map((o) => o.id));
  }

  function statusChip(o) {
    if (o.status === 'pending') return `<span class="o-status warn">${icon('alert')} ${esc(t().statusNotSent)}</span>`;
    if (o.status === 'expired') return `<span class="o-status muted-chip">${esc(t().statusExpired)}</span>`;
    if (o.status === 'paid') return `<span class="o-status done">${icon('checkCircle')} ${esc(t().statusDone)}</span>`;
    if (o.ready) return `<span class="o-status ready">${icon('bell')} ${esc(o.kind === 'takeaway' ? t().statusReadyTakeaway : t().statusReadyTable)}</span>`;
    return `<span class="o-status prep">${icon('chef')} ${esc(t().statusPreparing)}</span>`;
  }

  function orderCard(o) {
    const kind = o.kind === 'takeaway' ? t().kindTakeaway : o.kind === 'reservation' && o.status === 'pending' ? t().kindReservation : t().kindTable;
    let info = '';
    if (o.kind === 'takeaway') info = `${esc(t().pickupAt)} <b>${hhmm(o.pickupAt)}</b> · ${esc(t().paidByCustomer)} ${esc(payLabel(o.payMethod))}`;
    else if (o.status === 'pending' || o.status === 'expired') info = `<b>${esc(dayTime(o.reservedAt))}</b> · ${esc(fill(t().forPeople, { people: o.people }))}`;
    else info = `${esc(t().table)} <b>${esc(o.table)}</b>${o.reservedAt ? ` · ${esc(fill(t().forPeople, { people: o.people }))}` : ''}`;
    const nums = Array.from({ length: TABLE_COUNT }, (_, i) => String(i + 1).padStart(2, '0'));
    const pick = state.sendTable[o.id] || '';
    return `<article class="order-card ${o.status === 'pending' ? 'pending' : ''} ${o.ready && o.status === 'sent' ? 'ready' : ''}">
      <div class="order-top"><span class="o-kind">${esc(kind)}</span>${statusChip(o)}</div>
      <div class="order-info">${info}</div>
      <ul class="order-items">${o.items.map((i) => `<li><span>${i.qty}× ${esc(getItem(i.id) ? getItem(i.id).name[prefs.lang] : i.id)}</span>${i.status === 'ready' && o.status === 'sent' ? icon('check') : ''}</li>`).join('')}</ul>
      <div class="order-total"><span>${esc(t().total)}</span><b>${fmt(o.total)}</b></div>
      ${o.status === 'pending' ? `
        <div class="pending-box">
          <p>${icon('alert')} ${esc(t().pendingWarn)}</p>
          <span class="field-label">${esc(t().tableNumber)}</span>
          <div class="table-grid co-tables">${nums.map((n) => `<button type="button" data-action="res-table" data-id="${o.id}" data-table="${n}" class="${pick === n ? 'active' : ''}">${n}</button>`).join('')}</div>
          <button class="btn btn-primary btn-block" data-action="res-send" data-id="${o.id}" type="button" ${pick ? '' : 'disabled'}>${icon('send')} ${esc(t().sendNow)}${pick ? ` · ${esc(t().table)} ${pick}` : ''}</button>
          <button class="btn btn-ghost btn-block" data-action="res-cancel" data-id="${o.id}" type="button">${icon('x')} ${esc(t().cancelReservation)}</button>
        </div>` : ''}
    </article>`;
  }

  function renderOrders() {
    // pending bookings first, then the newest
    const list = [...state.orders].sort((a, b) => (a.status === 'pending' ? 0 : 1) - (b.status === 'pending' ? 0 : 1) || b.createdAt - a.createdAt);
    $('#ordersBody').innerHTML = list.length ? list.map(orderCard).join('') : `<div class="cart-empty">${icon('receipt')}<strong>${esc(t().noOrders)}</strong></div>`;
  }

  function openOrders() {
    renderOrders();
    openOverlay('ordersOverlay');
    loadOrders();
  }

  async function sendReservation(id) {
    const table = state.sendTable[id];
    if (!table) return;
    try {
      const res = await api(`/api/customer/reservations/${encodeURIComponent(id)}/send`, { method: 'POST', customer: custToken(), body: { table } });
      delete state.sendTable[id];
      toast(t().tableSentTitle, fill(t().tableSentSub, { table: res.order.table }));
      await loadOrders();
    } catch (e) {
      toast(errorText(e), '', 'red');
      loadOrders();
    }
  }

  async function cancelReservation(id) {
    try {
      await api(`/api/customer/reservations/${encodeURIComponent(id)}/cancel`, { method: 'POST', customer: custToken() });
      toast(t().cancelledToast);
      await loadOrders();
    } catch (e) {
      toast(errorText(e), '', 'red');
    }
  }

  // ---------------------------------------------------------------------------
  // OVERLAYS + RENDER ALL
  // ---------------------------------------------------------------------------
  const OVERLAYS = ['customizeOverlay', 'authOverlay', 'checkoutOverlay', 'cartOverlay', 'ordersOverlay'];
  function openOverlay(id) { $('#' + id).hidden = false; document.body.classList.add('no-scroll'); }
  function closeOverlay(id) {
    $('#' + id).hidden = true;
    if (id === 'customizeOverlay') state.customizing = null;
    if (id === 'checkoutOverlay') state.checkout = null;
    if (OVERLAYS.every((o) => $('#' + o).hidden)) document.body.classList.remove('no-scroll');
  }

  function renderAll() {
    renderStatic();
    renderCatNav();
    renderMenu();
    updateBadge(false);
    updateCatNav();
    if (!$('#cartOverlay').hidden) renderCart();
    if (!$('#customizeOverlay').hidden) renderCustomize();
    if (!$('#checkoutOverlay').hidden) renderCheckout();
    if (!$('#ordersOverlay').hidden) renderOrders();
    if (!$('#authOverlay').hidden) renderAuth({ authEmail: $('#authEmail').value, authName: $('#authName') ? $('#authName').value : '' });
  }

  // ---------------------------------------------------------------------------
  // EVENTS
  // ---------------------------------------------------------------------------
  function resetSearch() {
    state.search = '';
    $('#searchInput').value = '';
    $('#searchClear').hidden = true;
    renderMenu();
  }

  document.addEventListener('click', (e) => {
    const el = e.target.closest('button, [data-action], .overlay');
    if (!el) return;
    if (el.classList.contains('overlay')) { if (e.target === el) closeOverlay(el.id); return; }
    if (el.hasAttribute('data-close')) { closeOverlay(el.closest('.overlay').id); return; }
    if (el.dataset.lang) { prefs.lang = el.dataset.lang; savePrefs(); renderAll(); return; }

    switch (el.id) {
      case 'themeBtn': prefs.theme = prefs.theme === 'dark' ? 'light' : 'dark'; savePrefs(); renderStatic(); return;
      case 'cartBtn': renderCart(); openOverlay('cartOverlay'); return;
      case 'ordersBtn': openOrders(); return;
      case 'accountBtn': if (state.customer) logout(); else openAuth(); return;
      case 'heroOrderBtn': document.getElementById('menu').scrollIntoView({ behavior: 'smooth' }); return;
      case 'searchClear': resetSearch(); return;
    }

    const c = state.customizing;
    const co = state.checkout;
    switch (el.dataset.action) {
      case 'quick-add': {
        const item = getItem(el.dataset.id);
        if (item.options && item.options.length) openCustomize(item);
        else addLine(makeLine(item.id, 1));
        break;
      }
      case 'customize': openCustomize(getItem(el.dataset.id)); break;
      case 'qty': changeQty(el.dataset.cid, Number(el.dataset.delta)); break;
      case 'custom-qty': c.qty = Math.max(1, c.qty + Number(el.dataset.delta)); renderCustomize(); break;
      case 'quick-note': {
        const i = Number(el.dataset.idx);
        c.noteIdx = c.noteIdx.includes(i) ? c.noteIdx.filter((x) => x !== i) : [...c.noteIdx, i];
        renderCustomize();
        break;
      }
      case 'pick-option': c.selections[el.dataset.group] = el.dataset.choice; renderCustomize(); break;
      case 'confirm-custom': confirmCustom(); break;
      case 'reset-search': resetSearch(); break;
      case 'checkout': openCheckout(); break;
      case 'auth-tab':
        state.auth.tab = el.dataset.tab;
        state.auth.error = '';
        renderAuth({ authEmail: $('#authEmail').value });
        break;
      case 'co-takeaway': goStep('takeaway'); break;
      case 'co-restaurant': goStep('restaurant'); break;
      case 'co-attable': goStep('table'); break;
      case 'co-reserve': goStep('reserve'); break;
      case 'co-back': goStep(PARENT_STEP[co.step]); break;
      case 'co-pay': co.payMethod = el.dataset.method; renderCheckout(); break;
      case 'co-table': co.table = el.dataset.table; renderCheckout(); break;
      case 'co-people': co.people = Math.min(RESTAURANT.maxPeople, Math.max(1, co.people + Number(el.dataset.delta))); renderCheckout(); break;
      case 'co-send': sendCheckout(); break;
      case 'open-orders': openOrders(); break;
      case 'res-table': state.sendTable[el.dataset.id] = el.dataset.table; renderOrders(); break;
      case 'res-send': el.disabled = true; sendReservation(el.dataset.id); break;
      case 'res-cancel': cancelReservation(el.dataset.id); break;
    }
  });

  document.addEventListener('change', (e) => {
    const f = e.target.dataset && e.target.dataset.field;
    if (f && state.checkout) { state.checkout[f] = e.target.value; renderCheckout(); }
  });

  document.addEventListener('submit', (e) => {
    if (e.target.id !== 'authForm') return;
    e.preventDefault();
    submitAuth();
  });

  document.addEventListener('input', (e) => {
    if (e.target.id === 'noteInput' && state.customizing) state.customizing.noteText = e.target.value;
  });

  $('#searchInput').addEventListener('input', (e) => {
    state.search = e.target.value;
    $('#searchClear').hidden = !state.search;
    renderMenu();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    OVERLAYS.forEach((id) => { if (!$('#' + id).hidden) closeOverlay(id); });
  });

  window.addEventListener('scroll', updateCatNav, { passive: true });

  // refresh the order status every 15 s (only while the page is visible)
  setInterval(() => { if (state.customer && !document.hidden) loadOrders(); }, 15000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) loadOrders(); });

  renderAll();
  api('/api/menu')
    .then(({ items }) => {
      MENU_ITEMS.splice(0, MENU_ITEMS.length, ...items);
      renderAll();
    })
    .catch((e) => toast(errorText(e), '', 'red'));
  if (state.customer) {
    api('/api/customer/me', { customer: custToken() })
      .then((me) => { Object.assign(state.customer, me); localStorage.setItem('sophies-customer', JSON.stringify(state.customer)); renderAccount(); loadOrders(); })
      .catch((e) => { if (e.code === 'not_logged_in') forgetCustomer(); });
  }
})();
