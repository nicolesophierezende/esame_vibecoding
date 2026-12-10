/* =========================================================================
   Alla Brasiliana – customer table tablet
   Needs: data.js, vendor/jsQR.js, common.js (window.AB)
   ========================================================================= */
(function () {
  'use strict';
  const { icon, CATEGORIES, PAY_METHODS, prefs, savePrefs, t, $, fmt, esc, hhmm, getItem, catIcon, payLabel, unitPrice, optionsText, notesText, api, errorText, toast, scanCard } = AB;

  // ---------------------------------------------------------------------------
  // STATE
  // ---------------------------------------------------------------------------
  const state = {
    device: JSON.parse(localStorage.getItem('ab-device') || 'null'), // { token, table } – optional, set from the staff area
    category: 'drinks',
    search: '',
    cart: [], // { cartItemId, id, qty, selections, noteIdx, noteText, price, station, category }
    customizing: null,
    bill: null, // { cardId, card } of the scanned card
    payMethod: null,
    sending: false,
    setupTable: null // table picked in the setup dialog ('01'…'20' or 'none')
  };
  const deviceToken = () => (state.device ? state.device.token : undefined);

  const sameSel = (a = {}, b = {}) => JSON.stringify(a) === JSON.stringify(b);
  const sameIdx = (a = [], b = []) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
  const surchargeTag = (v) => (v ? ` <small class="surcharge">+${fmt(v)}</small>` : '');
  const media = (item) =>
    item.image
      ? `<img src="${item.image}" alt="${esc(item.name[prefs.lang])}" loading="lazy" onerror="this.remove()">`
      : `<div class="placeholder">${icon(catIcon(item.category))}</div>`;

  const makeLine = (id, qty, selections = {}, noteIdx = [], noteText = '') => {
    const item = getItem(id);
    return { cartItemId: `${id}-${Math.random().toString(36).slice(2, 8)}`, id, qty, selections, noteIdx, noteText, price: unitPrice(item, selections, noteIdx), station: item.station, category: item.category };
  };

  // ---------------------------------------------------------------------------
  // STATIC TEXTS
  // ---------------------------------------------------------------------------
  function renderStatic() {
    document.documentElement.lang = prefs.lang;
    document.documentElement.dataset.theme = prefs.theme;
    document.querySelectorAll('[data-t]').forEach((el) => (el.textContent = t()[el.dataset.t]));
    document.querySelectorAll('[data-icon]').forEach((el) => { el.outerHTML = icon(el.dataset.icon); });
    $('#searchInput').placeholder = t().searchPlaceholder;
    $('#tableNumber').textContent = state.device ? state.device.table : '--';
    $('#themeBtn').innerHTML = icon(prefs.theme === 'dark' ? 'sun' : 'moon');
    $('#themeBtn').title = prefs.theme === 'dark' ? t().lightMode : t().darkMode;
    document.querySelectorAll('#langSwitch button').forEach((b) => b.classList.toggle('active', b.dataset.lang === prefs.lang));
  }

  // ---------------------------------------------------------------------------
  // SIDEBAR
  // ---------------------------------------------------------------------------
  function renderSidebar() {
    const searching = state.search.trim() !== '';
    $('#sidebar').innerHTML =
      CATEGORIES.map((c) => {
        const meta = t().categories[c.id];
        const active = !searching && state.category === c.id;
        return `<button class="cat-btn ${active ? 'active' : ''}" data-cat="${c.id}" type="button">
          ${icon(c.icon)}<span>${esc(meta.short)}</span><span class="cat-station">${esc(meta.stationLabel)}</span>
        </button>`;
      }).join('') +
      `<div class="sidebar-bottom">
        <a class="kds-btn" href="staff.html">${icon('lock')}<span>${esc(t().staffArea)}</span></a>
      </div>`;
  }

  // ---------------------------------------------------------------------------
  // HERO + GRID
  // ---------------------------------------------------------------------------
  function filteredItems() {
    const q = state.search.toLowerCase().trim();
    if (!q) return MENU_ITEMS.filter((i) => i.category === state.category);
    return MENU_ITEMS.filter((i) => ['it', 'pt', 'en'].some((l) => i.name[l].toLowerCase().includes(q) || i.description[l].toLowerCase().includes(q)));
  }

  function renderHero(items) {
    const hero = $('#hero');
    if (state.search.trim()) { hero.hidden = true; return; }
    hero.hidden = false;
    const meta = t().categories[state.category];
    const cat = CATEGORIES.find((c) => c.id === state.category);
    const pics = items.filter((i) => i.image).slice(0, 3);
    hero.innerHTML = `
      <div class="hero-bg">${pics.map((p) => `<img src="${p.image}" alt="">`).join('')}</div>
      <div class="hero-stripe"></div>
      <div class="hero-content">
        <span class="hero-meta">${icon(cat.station === 'bar' ? 'wine' : 'chef')} ${esc(meta.stationLabel)} • ${items.length} ${esc(t().optionsCount)}</span>
        <h1>${esc(meta.bannerTitle)}</h1>
        <p>${esc(meta.bannerDesc)}</p>
      </div>`;
  }

  function renderGrid() {
    const items = filteredItems();
    renderHero(items);
    const grid = $('#grid');
    if (!items.length) {
      grid.innerHTML = `<div class="empty"><p>${esc(t().noSearchResults)}</p>
        <button class="btn btn-primary" data-action="reset-search" type="button">${esc(t().resetSearch)}</button></div>`;
      return;
    }
    const title = state.search.trim() ? `“${esc(state.search.trim())}”` : esc(t().categories[state.category].name);
    grid.innerHTML = `
      <div class="section-head"><h2>${title}</h2><span>${items.length} ${esc(t().optionsCount)}</span></div>
      <div class="grid-inner">${items.map(cardHTML).join('')}</div>`;
  }

  function cardHTML(item, idx) {
    const qty = state.cart.filter((c) => c.id === item.id).reduce((s, c) => s + c.qty, 0);
    const isBar = item.station === 'bar';
    return `<article class="card" style="animation-delay:${Math.min(idx, 12) * 25}ms">
      <div class="card-media" data-action="customize" data-id="${item.id}">
        ${media(item)}
        <span class="chip chip-tag">${esc(item.tag[prefs.lang])}</span>
        <span class="chip chip-station ${item.station}">${icon(isBar ? 'wine' : 'chef')}${isBar ? 'Bar' : esc(t().categories.plates.stationLabel)}</span>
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

  // ---------------------------------------------------------------------------
  // CART
  // ---------------------------------------------------------------------------
  const cartCount = () => state.cart.reduce((s, i) => s + i.qty, 0);
  const cartTotal = () => state.cart.reduce((s, i) => s + i.price * i.qty, 0);

  function updateBadge(pop) {
    const b = $('#cartBadge');
    const n = cartCount();
    b.hidden = n === 0;
    b.textContent = n;
    if (pop) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
  }

  function addLine(line) {
    const existing = state.cart.find((l) => l.id === line.id && sameSel(l.selections, line.selections) && sameIdx(l.noteIdx, line.noteIdx) && l.noteText === line.noteText);
    if (existing) existing.qty += line.qty;
    else state.cart.push(line);
    afterCartChange(true);
  }

  function quickAdd(item) {
    if (item.options && item.options.length) { openCustomize(item); return; }
    addLine(makeLine(item.id, 1));
  }

  function changeQty(cartItemId, delta) {
    const line = state.cart.find((c) => c.cartItemId === cartItemId);
    if (!line) return;
    line.qty += delta;
    state.cart = state.cart.filter((c) => c.qty > 0);
    afterCartChange(false);
  }

  function afterCartChange(pop) {
    updateBadge(pop);
    renderGrid();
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
    const body = $('#cartBody');
    const foot = $('#cartFoot');
    if (!state.cart.length) {
      body.innerHTML = `<div class="cart-empty">${icon('bag')}<strong>${esc(t().cartEmpty)}</strong><p>${esc(t().cartEmptySub)}</p></div>`;
      foot.innerHTML = '';
      return;
    }
    const bar = state.cart.filter((i) => i.station === 'bar');
    const kitchen = state.cart.filter((i) => i.station === 'kitchen');
    body.innerHTML =
      (bar.length ? `<div class="route-group bar"><h4>${icon('wine')}${esc(t().barGroupTitle)}</h4>${bar.map(lineHTML).join('')}</div>` : '') +
      (kitchen.length ? `<div class="route-group kitchen"><h4>${icon('chef')}${esc(t().kitchenGroupTitle)}</h4>${kitchen.map(lineHTML).join('')}</div>` : '');
    foot.innerHTML = `
      <div class="total-row"><span>${esc(t().total)}</span><b>${fmt(cartTotal())}</b></div>
      <button class="btn btn-primary btn-block" data-action="send-order" type="button" ${state.sending ? 'disabled' : ''}>${icon('qr')} ${esc(t().sendWithCard)}</button>`;
  }

  // scan the customer's card, then send the order to the server
  async function sendOrder() {
    if (!state.cart.length || state.sending) return;
    const cardId = await scanCard({ subtitle: t().scanSubOrder });
    if (!cardId) return;
    state.sending = true;
    renderCart();
    try {
      const res = await api('/api/orders', {
        method: 'POST',
        device: deviceToken(),
        body: { cardId, lines: state.cart.map(({ id, qty, selections, noteIdx, noteText }) => ({ id, qty, selections, noteIdx, noteText })) }
      });
      const word = (n) => (n === 1 ? t().itemWord : t().itemsWord);
      const parts = [`${t().card} ${res.cardId}`];
      if (res.barCount) parts.push(`${t().orderSentBar}: ${res.barCount} ${word(res.barCount)}`);
      if (res.kitchenCount) parts.push(`${t().orderSentKitchen}: ${res.kitchenCount} ${word(res.kitchenCount)}`);
      toast(t().orderSentTitle, parts.join('  •  '));
      state.cart = [];
      closeOverlay('cartOverlay');
      afterCartChange(false);
    } catch (e) {
      toast(errorText(e), '', 'red');
    } finally {
      state.sending = false;
      if (!$('#cartOverlay').hidden) renderCart();
    }
  }

  // ---------------------------------------------------------------------------
  // CUSTOMIZE MODAL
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
    const notes = item.quickNotes[prefs.lang];
    const complete = optionsComplete(c);
    const unit = unitPrice(item, c.selections, c.noteIdx);
    $('#customizeModal').innerHTML = `
      <div class="modal-media">
        ${media(item)}
        <button class="modal-close" data-close type="button">${icon('x')}</button>
      </div>
      <div class="modal-body">
        <h3>${esc(item.name[prefs.lang])}</h3>
        <p>${esc(item.description[prefs.lang])}</p>
        ${(item.options || []).map((g) => `
          <div class="option-group">
            <div class="option-head">
              <span class="field-label">${esc(g.label[prefs.lang])}</span>
              <span class="req ${c.selections[g.id] ? 'ok' : ''}">${c.selections[g.id] ? icon('check') : esc(t().optionRequired)}</span>
            </div>
            <div class="option-choices">
              ${g.choices.map((ch) => `<button type="button" data-action="pick-option" data-group="${g.id}" data-choice="${ch.id}" class="${c.selections[g.id] === ch.id ? 'on' : ''}">${esc(ch.label[prefs.lang])}${surchargeTag(ch.price)}</button>`).join('')}
            </div>
          </div>`).join('')}
        <label class="field-label" for="noteInput">${esc(t().notesLabel)}</label>
        <div class="quick-notes">
          ${notes.map((n, i) => `<button type="button" data-action="quick-note" data-idx="${i}" class="${c.noteIdx.includes(i) ? 'on' : ''}">${esc(n)}${surchargeTag(item.noteSurcharges && item.noteSurcharges[i])}</button>`).join('')}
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

  function toggleNote(idx) {
    const c = state.customizing;
    const pos = c.noteIdx.indexOf(idx);
    if (pos > -1) c.noteIdx.splice(pos, 1);
    else {
      const group = (c.item.exclusiveNotes || []).find((g) => g.includes(idx));
      if (group) c.noteIdx = c.noteIdx.filter((i) => !group.includes(i));
      c.noteIdx.push(idx);
    }
    renderCustomize();
  }

  function confirmCustom() {
    const c = state.customizing;
    if (!c || !optionsComplete(c)) return;
    addLine(makeLine(c.item.id, c.qty, { ...c.selections }, [...c.noteIdx].sort((a, b) => a - b), c.noteText.trim()));
    closeOverlay('customizeOverlay');
  }

  // ---------------------------------------------------------------------------
  // BILL – per card (scan first)
  // ---------------------------------------------------------------------------
  async function openBill() {
    const cardId = await scanCard({ subtitle: t().scanSubBill });
    if (!cardId) return;
    try {
      const res = await api(`/api/cards/${encodeURIComponent(cardId)}`, { device: deviceToken() });
      state.bill = res;
      state.payMethod = null;
      renderBill();
      openOverlay('billOverlay');
    } catch (e) {
      toast(errorText(e), '', 'red');
    }
  }

  function renderBill() {
    const { cardId, card } = state.bill;
    const orders = card ? card.orders : [];
    const pending = card && card.paymentRequest;
    $('#billModal').innerHTML = `
      <div class="modal-head">
        <h3>${icon('receipt')}${esc(t().cardBillTitle)} <span class="card-pill">${icon('qr')}${esc(cardId)}</span></h3>
        <button class="icon-btn" data-close type="button">${icon('x')}</button>
      </div>
      <div class="bill-body">
        ${orders.length
          ? orders.map((o) => `
            <div class="bill-order">
              <div class="bill-order-head"><span>#${o.id}</span><span>${hhmm(o.createdAt)}</span></div>
              ${o.items.map((i) => {
                const opt = optionsText(i.id, i.selections);
                return `<div class="bill-line">
                  <span>${i.qty}× ${esc(getItem(i.id).name[prefs.lang])}${opt ? ` <small class="opt-text">(${esc(opt)})</small>` : ''}
                    <span class="status ${i.status}">${esc(i.status === 'ready' ? t().statusReady : t().statusPreparing)}</span>
                  </span>
                  <b>${fmt(i.price * i.qty)}</b>
                </div>`;
              }).join('')}
            </div>`).join('')
          : `<p class="empty" style="padding:30px 0">${esc(t().cardEmpty)}</p>`}
      </div>
      <div class="bill-foot">
        <div class="total-row"><span>${esc(t().total)}</span><b>${fmt(card ? card.total : 0)}</b></div>
        ${pending
          ? `<div class="bill-pending">${icon('clock')}<div><strong>${esc(t().billPending)}</strong><small>${esc(t().billRequestedWith)}: ${esc(payLabel(pending.method))}</small></div></div>`
          : orders.length
            ? `<span class="field-label">${esc(t().paymentTitle)}</span>
               <div class="pay-methods">
                 ${PAY_METHODS.map((p) => `<button type="button" data-action="pick-pay" data-method="${p.id}" class="${state.payMethod === p.id ? 'on' : ''}">${icon(p.icon)}<span>${esc(t()[p.key])}</span></button>`).join('')}
               </div>
               <button class="btn btn-gold btn-block" data-action="request-bill" type="button" ${state.payMethod ? '' : 'disabled'}>
                 ${icon('receipt')} ${esc(state.payMethod ? `${t().requestBillBtn} · ${payLabel(state.payMethod)}` : t().choosePayment)}
               </button>`
            : ''}
      </div>`;
  }

  async function requestBill() {
    if (!state.bill || !state.payMethod) return;
    try {
      const res = await api(`/api/cards/${encodeURIComponent(state.bill.cardId)}/request-bill`, {
        method: 'POST', device: deviceToken(), body: { method: state.payMethod }
      });
      toast(t().billRequestedToast, `${t().card} ${state.bill.cardId} · ${fmt(res.card.total)} · ${payLabel(state.payMethod)}`, 'gold');
      state.bill.card = res.card;
      renderBill();
    } catch (e) {
      toast(errorText(e), '', 'red');
    }
  }

  // ---------------------------------------------------------------------------
  // TABLE (optional) – tap the table badge; a manager logs in and picks the table
  // (also possible from the staff area). Never blocks the menu.
  // ---------------------------------------------------------------------------
  const NO_TABLE = 'none';

  function openSetup(error = '', keep = {}) {
    const nums = Array.from({ length: 20 }, (_, i) => String(i + 1).padStart(2, '0'));
    const pick = state.setupTable;
    const current = state.device ? `${t().table} ${state.device.table}` : t().noTable;
    const pickLabel = pick === NO_TABLE ? t().setupRemove : pick ? `${t().table} ${pick}` : '';
    $('#setupModal').innerHTML = `
      <form id="setupForm" autocomplete="off">
        <div class="modal-head">
          <h3>${icon('tablet')}${esc(t().setupTitle)}</h3>
          <button class="icon-btn" data-close type="button">${icon('x')}</button>
        </div>
        <div class="setup-body">
          <p class="muted">${esc(t().setupManagerSub)}</p>
          <span class="field-label">${esc(t().setupCurrent)}: ${esc(current)}</span>
          <label class="login-field">${icon('user')}<input id="setupUser" placeholder="${esc(t().username)}" autocapitalize="off" required></label>
          <label class="login-field">${icon('lock')}<input id="setupPass" type="password" placeholder="${esc(t().password)}" required></label>
          <span class="field-label">${esc(t().setupChooseTable)}</span>
          <div class="table-grid">
            ${nums.map((n) => `<button type="button" data-action="setup-table" data-table="${n}" class="${n === pick ? 'active' : ''}">${n}</button>`).join('')}
          </div>
          <button type="button" class="btn btn-ghost btn-block ${pick === NO_TABLE ? 'active' : ''}" data-action="setup-table" data-table="${NO_TABLE}" ${state.device ? '' : 'disabled'}>${icon('x')} ${esc(t().setupRemove)}</button>
          ${error ? `<div class="login-error">${esc(error)}</div>` : ''}
          <button class="btn btn-primary btn-block" type="submit" ${pick ? '' : 'disabled'}>${icon('check')} ${esc(t().setupConfirm)}${pickLabel ? ` · ${esc(pickLabel)}` : ''}</button>
        </div>
      </form>`;
    if (keep.user) $('#setupUser').value = keep.user;
    if (keep.pass) $('#setupPass').value = keep.pass;
    openOverlay('setupOverlay');
    if (!keep.user) setTimeout(() => $('#setupUser') && $('#setupUser').focus(), 30);
  }

  async function saveTable(user, pass) {
    let token;
    try {
      const login = await api('/api/login', { method: 'POST', body: { username: user, password: pass } });
      token = login.token;
      if (login.role !== 'manager') throw Object.assign(new Error('forbidden'), { code: 'forbidden' });
      const old = state.device;
      if (state.setupTable === NO_TABLE) {
        state.device = null;
        localStorage.removeItem('ab-device');
        toast(t().setupRemoved);
      } else {
        const dev = await api('/api/devices', { method: 'POST', token, body: { table: state.setupTable } });
        state.device = { token: dev.deviceToken, table: dev.table };
        localStorage.setItem('ab-device', JSON.stringify(state.device));
        toast(t().setupSave, `${t().table} ${dev.table}`);
      }
      if (old) api('/api/device', { method: 'DELETE', device: old.token }).catch(() => {}); // drop the previous link
      closeOverlay('setupOverlay');
      renderStatic();
    } catch (e) {
      openSetup(errorText(e), { user: $('#setupUser').value });
    } finally {
      if (token) api('/api/logout', { method: 'POST', token }).catch(() => {}); // the manager session is not kept on the tablet
    }
  }

  async function checkDevice() {
    if (!state.device) return;
    try {
      const res = await api('/api/device', { device: state.device.token });
      state.device.table = res.table;
    } catch (e) {
      if (e.code !== 'device_not_linked') return;
      state.device = null; // link removed on the server: keep working without a table
      localStorage.removeItem('ab-device');
    }
    renderStatic();
  }

  // ---------------------------------------------------------------------------
  // OVERLAYS
  // ---------------------------------------------------------------------------
  function openOverlay(id) { $('#' + id).hidden = false; }
  function closeOverlay(id) {
    const el = $('#' + id);
    el.hidden = true;
    if (id === 'customizeOverlay') state.customizing = null;
    if (id === 'billOverlay') state.bill = null;
  }

  function renderAll() {
    renderStatic();
    renderSidebar();
    renderGrid();
    updateBadge(false);
    if (!$('#cartOverlay').hidden) renderCart();
    if (!$('#customizeOverlay').hidden) renderCustomize();
    if (!$('#billOverlay').hidden && state.bill) renderBill();
  }

  // ---------------------------------------------------------------------------
  // EVENTS
  // ---------------------------------------------------------------------------
  const resetSearch = () => {
    state.search = '';
    $('#searchInput').value = '';
    $('#searchClear').hidden = true;
    renderSidebar();
    renderGrid();
  };

  document.addEventListener('click', (e) => {
    const el = e.target.closest('button, [data-action], .overlay');
    if (!el || el.closest('.scan-overlay')) return;
    if (el.classList.contains('overlay')) { if (e.target === el) closeOverlay(el.id); return; }
    if (el.hasAttribute('data-close')) { closeOverlay(el.closest('.overlay').id); return; }
    if (el.dataset.cat) { state.category = el.dataset.cat; resetSearch(); $('#main').scrollTop = 0; return; }
    if (el.dataset.lang) {
      prefs.lang = el.dataset.lang;
      savePrefs();
      renderAll();
      if (!$('#setupOverlay').hidden) openSetup('', { user: $('#setupUser').value, pass: $('#setupPass').value });
      return;
    }

    switch (el.id) {
      case 'themeBtn': prefs.theme = prefs.theme === 'dark' ? 'light' : 'dark'; savePrefs(); renderStatic(); return;
      case 'waiterBtn': toast(t().waiterCalledTitle, `${t().waiterCalledDesc} ${state.device ? state.device.table : ''}`, 'gold'); return;
      case 'billBtn': openBill(); return;
      case 'cartBtn': renderCart(); openOverlay('cartOverlay'); return;
      case 'tableBtn': state.setupTable = null; openSetup(); return;
      case 'searchClear': resetSearch(); return;
    }

    const c = state.customizing;
    switch (el.dataset.action) {
      case 'quick-add': quickAdd(getItem(el.dataset.id)); break;
      case 'customize': openCustomize(getItem(el.dataset.id)); break;
      case 'qty': changeQty(el.dataset.cid, Number(el.dataset.delta)); break;
      case 'send-order': sendOrder(); break;
      case 'custom-qty': c.qty = Math.max(1, c.qty + Number(el.dataset.delta)); renderCustomize(); break;
      case 'quick-note': toggleNote(Number(el.dataset.idx)); break;
      case 'pick-option': c.selections[el.dataset.group] = el.dataset.choice; renderCustomize(); break;
      case 'confirm-custom': confirmCustom(); break;
      case 'pick-pay': state.payMethod = el.dataset.method; renderBill(); break;
      case 'request-bill': requestBill(); break;
      case 'reset-search': resetSearch(); break;
      case 'setup-table':
        state.setupTable = el.dataset.table;
        openSetup('', { user: $('#setupUser').value, pass: $('#setupPass').value });
        break;
    }
  });

  document.addEventListener('submit', (e) => {
    if (e.target.id !== 'setupForm') return;
    e.preventDefault();
    if (state.setupTable) saveTable($('#setupUser').value, $('#setupPass').value);
  });

  $('#searchInput').addEventListener('input', (e) => {
    state.search = e.target.value;
    $('#searchClear').hidden = !state.search;
    renderSidebar();
    renderGrid();
  });

  document.addEventListener('input', (e) => {
    if (e.target.id === 'noteInput' && state.customizing) state.customizing.noteText = e.target.value;
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || document.querySelector('.scan-overlay')) return;
    ['customizeOverlay', 'cartOverlay', 'billOverlay', 'setupOverlay'].forEach((id) => { if (!$('#' + id).hidden) closeOverlay(id); });
  });

  renderAll();
  checkDevice();
})();
