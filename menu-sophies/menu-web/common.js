/* =========================================================================
   Sophie's – shared helpers (customer tablet + staff screens)
   Exposes window.SO
   ========================================================================= */
(function () {
  'use strict';

  const ICONS = {
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>',
    bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    minus: '<path d="M5 12h14"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    checkCircle: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
    chef: '<path d="M17 21a1 1 0 0 0 1-1v-5.35c0-.457.316-.844.727-1.041a4 4 0 0 0-2.134-7.589 5 5 0 0 0-9.186 0 4 4 0 0 0-2.134 7.588c.411.198.727.585.727 1.041V20a1 1 0 0 0 1 1Z"/><path d="M6 17h12"/>',
    glass: '<path d="M5 2h14l-2 18a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2Z"/><path d="M5.5 8h13"/>',
    salad: '<path d="M7 21h10"/><path d="M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9Z"/><path d="M11.38 12a2.4 2.4 0 0 1-.4-4.77 2.4 2.4 0 0 1 3.2-2.77 2.4 2.4 0 0 1 3.47-.63 2.4 2.4 0 0 1 3.37 3.37 2.4 2.4 0 0 1-1.1 3.7 2.51 2.51 0 0 1 .03 1.1"/><path d="m13 12 4-4"/><path d="M10.9 7.25A3.99 3.99 0 0 0 4 10c0 .73.2 1.41.54 2"/>',
    utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
    pizza: '<path d="m12 14-1 1"/><path d="m13.75 18.25-1.25 1.42"/><path d="M17.775 5.654a15.68 15.68 0 0 0-12.121 12.12"/><path d="M18.8 9.3a1 1 0 0 0 2.1 7.7"/><path d="M21.964 20.732a1 1 0 0 1-1.232 1.232l-18-5a1 1 0 0 1-.695-1.232A19.68 19.68 0 0 1 15.732 2.037a1 1 0 0 1 1.232.695z"/>',
    cake: '<path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"/><path d="M2 21h20"/><path d="M7 8v3"/><path d="M12 8v3"/><path d="M17 8v3"/><path d="M7 4h.01"/><path d="M12 4h.01"/><path d="M17 4h.01"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    arrowLeft: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    sliders: '<path d="M21 4h-7"/><path d="M10 4H3"/><path d="M21 12h-9"/><path d="M8 12H3"/><path d="M21 20h-5"/><path d="M12 20H3"/><path d="M14 2v4"/><path d="M8 10v4"/><path d="M16 18v4"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    cash: '<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
    card: '<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/>',
    phone: '<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>',
    wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    tablet: '<rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>'
  };
  const icon = (name) =>
    `<span class="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ''}</svg></span>`;

  const CATEGORIES = [
    { id: 'drinks', icon: 'glass', station: 'bar' },
    { id: 'starters', icon: 'salad', station: 'kitchen' },
    { id: 'mains', icon: 'utensils', station: 'kitchen' },
    { id: 'pizzas', icon: 'pizza', station: 'kitchen' },
    { id: 'desserts', icon: 'cake', station: 'kitchen' }
  ];
  const PAY_METHODS = [
    { id: 'cash', icon: 'cash', key: 'payCash' },
    { id: 'card', icon: 'card', key: 'payCard' },
    { id: 'satispay', icon: 'phone', key: 'paySatispay' }
  ];
  const TABLE_COUNT = 20;

  // ---- preferences shared by every page ----
  const prefs = Object.assign({ theme: 'light', lang: 'it' }, JSON.parse(localStorage.getItem('sophies-prefs') || '{}'));
  const savePrefs = () => localStorage.setItem('sophies-prefs', JSON.stringify(prefs));
  const t = () => TRANSLATIONS[prefs.lang];

  const $ = (sel, root = document) => root.querySelector(sel);
  const fmt = (v) => `€ ${Number(v).toFixed(2).replace('.', ',')}`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hhmm = (ms) => { const d = new Date(ms); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const LOCALES = { it: 'it-IT', pt: 'pt-BR', en: 'en-GB' };
  // "oggi · 20:30" or "ven 12 dic · 20:30"
  const dayTime = (ms) => {
    const d = new Date(ms);
    const day = d.toDateString() === new Date().toDateString()
      ? t().todayWord
      : d.toLocaleDateString(LOCALES[prefs.lang], { weekday: 'short', day: 'numeric', month: 'short' });
    return `${day} · ${hhmm(ms)}`;
  };
  const minsAgo = (ms) => { const m = Math.floor((Date.now() - ms) / 60000); return m < 1 ? t().justNow : `${m} ${t().minutesAgo}`; };
  const getItem = (id) => MENU_ITEMS.find((i) => i.id === id);
  const itemName = (id) => (getItem(id) ? getItem(id).name[prefs.lang] : id);
  const catIcon = (catId) => (CATEGORIES.find((c) => c.id === catId) || {}).icon || 'utensils';
  const payLabel = (id) => t()[(PAY_METHODS.find((p) => p.id === id) || {}).key] || id;
  const payIcon = (id) => (PAY_METHODS.find((p) => p.id === id) || {}).icon || 'wallet';
  const notesFor = (item) => (item.quickNotes && item.quickNotes[prefs.lang]) || [];
  const tagText = (item) => t().tags[item.tag] || '';

  function unitPrice(item, selections = {}) {
    let p = item.price;
    (item.options || []).forEach((g) => {
      const c = g.choices.find((ch) => ch.id === selections[g.id]);
      if (c && c.price) p += c.price;
    });
    return p;
  }

  function optionsText(itemId, selections) {
    const item = getItem(itemId);
    if (!item || !item.options || !selections) return '';
    return item.options
      .map((g) => { const c = g.choices.find((ch) => ch.id === selections[g.id]); return c ? c.label[prefs.lang] : ''; })
      .filter(Boolean)
      .join(' · ');
  }

  function notesText(line) {
    const item = getItem(line.id);
    const chips = item ? (line.noteIdx || []).map((i) => notesFor(item)[i]).filter(Boolean) : [];
    if (line.noteText) chips.push(line.noteText);
    return chips.join(', ');
  }

  // ---- API ----
  async function api(path, { method = 'GET', body, token, device, customer } = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    if (device) headers['X-Device-Token'] = device;
    if (customer) headers['X-Customer-Token'] = customer; // website customer session
    let res;
    try {
      res = await fetch(path, { method, headers, body: body ? JSON.stringify(body) : undefined });
    } catch {
      const e = new Error('network');
      e.code = 'network';
      throw e;
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const e = new Error(data.error || 'server_error');
      e.code = data.error || 'server_error';
      e.status = res.status;
      e.data = data;
      throw e;
    }
    return data;
  }

  function errorText(e) {
    switch (e.code) {
      case 'device_not_linked': return t().tableNotLinked;
      case 'bad_credentials': return t().loginError;
      case 'too_many_attempts': return t().tooManyAttempts;
      case 'forbidden': return t().setupNotAllowed;
      case 'email_taken': return t().errEmailTaken || t().serverError;
      case 'bad_email': return t().errBadEmail || t().serverError;
      case 'weak_password': return t().errWeakPassword || t().serverError;
      case 'bad_name': return t().errBadName || t().serverError;
      case 'bad_table': return t().errBadTable || t().serverError;
      case 'time_passed': return t().errTimePassed || t().serverError;
      case 'bad_time': case 'bad_date': return t().errBadTime || t().serverError;
      case 'bad_people': return t().errBadPeople || t().serverError;
      case 'not_logged_in': return t().errLoginAgain || t().serverError;
      case 'already_paid': case 'nothing_to_pay': return t().errAlreadyPaid;
      default: return t().serverError;
    }
  }

  // ---- toast ----
  let toastTimer;
  function toast(title, subtitle = '', accent = 'green') {
    let el = $('#toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; document.body.appendChild(el); }
    el.className = `toast ${accent}`;
    el.innerHTML = `${icon(accent === 'gold' ? 'bell' : accent === 'red' ? 'alert' : 'checkCircle')}<div><strong>${esc(title)}</strong>${subtitle ? `<small>${esc(subtitle)}</small>` : ''}</div>`;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (el.hidden = true), 4500);
  }

  window.SO = {
    ICONS, icon, CATEGORIES, PAY_METHODS, TABLE_COUNT, prefs, savePrefs, t, $, fmt, esc, hhmm, dayTime, minsAgo,
    getItem, itemName, catIcon, payLabel, payIcon, notesFor, tagText, unitPrice, optionsText, notesText,
    api, errorText, toast
  };
})();
