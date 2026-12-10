/* =========================================================================
   Alla Brasiliana – shared helpers (customer tablet + staff screens)
   Exposes window.AB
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
    wine: '<path d="M8 22h8"/><path d="M7 10h10"/><path d="M12 15v7"/><path d="M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5Z"/>',
    utensils: '<path d="m16 2-2.3 2.3a3 3 0 0 0 0 4.2l1.8 1.8a3 3 0 0 0 4.2 0L22 8"/><path d="M15 15 3.3 3.3a4.2 4.2 0 0 0 0 6l7.3 7.3c.7.7 2 .7 2.8 0L15 15Zm0 0 7 7"/><path d="m2.1 21.8 6.4-6.3"/><path d="m19 5-7 7"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    iceCream: '<path d="m7 11 4.08 10.35a1 1 0 0 0 1.84 0L17 11"/><path d="M17 7A5 5 0 0 0 7 7"/><path d="M17 7a2 2 0 0 1 0 4H7a2 2 0 0 1 0-4"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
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
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    qr: '<rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/>',
    printer: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
    tablet: '<rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>'
  };
  const icon = (name) =>
    `<span class="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ''}</svg></span>`;

  const CATEGORIES = [
    { id: 'drinks', icon: 'wine', station: 'bar' },
    { id: 'entradas', icon: 'flame', station: 'kitchen' },
    { id: 'plates', icon: 'utensils', station: 'kitchen' },
    { id: 'desserts', icon: 'iceCream', station: 'kitchen' }
  ];
  const PAY_METHODS = [
    { id: 'cash', icon: 'cash', key: 'payCash' },
    { id: 'card', icon: 'card', key: 'payCard' },
    { id: 'satispay', icon: 'phone', key: 'paySatispay' }
  ];

  // ---- preferences shared by every page ----
  const prefs = Object.assign({ theme: 'dark', lang: 'it' }, JSON.parse(localStorage.getItem('ab-prefs') || '{}'));
  const savePrefs = () => localStorage.setItem('ab-prefs', JSON.stringify(prefs));
  const t = () => TRANSLATIONS[prefs.lang];

  const $ = (sel, root = document) => root.querySelector(sel);
  const fmt = (v) => `€ ${Number(v).toFixed(2).replace('.', ',')}`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hhmm = (ms) => { const d = new Date(ms); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const minsAgo = (ms) => { const m = Math.floor((Date.now() - ms) / 60000); return m < 1 ? t().justNow : `${m} ${t().minutesAgo}`; };
  const getItem = (id) => MENU_ITEMS.find((i) => i.id === id);
  const itemName = (id) => (getItem(id) ? getItem(id).name[prefs.lang] : id);
  const catIcon = (catId) => (CATEGORIES.find((c) => c.id === catId) || {}).icon || 'utensils';
  const payLabel = (id) => t()[(PAY_METHODS.find((p) => p.id === id) || {}).key] || id;
  const payIcon = (id) => (PAY_METHODS.find((p) => p.id === id) || {}).icon || 'wallet';

  function unitPrice(item, selections = {}, noteIdx = []) {
    let p = item.price;
    (item.options || []).forEach((g) => {
      const c = g.choices.find((ch) => ch.id === selections[g.id]);
      if (c && c.price) p += c.price;
    });
    noteIdx.forEach((i) => { p += (item.noteSurcharges && item.noteSurcharges[i]) || 0; });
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
    const chips = (line.noteIdx || []).map((i) => item.quickNotes[prefs.lang][i]);
    if (line.noteText) chips.push(line.noteText);
    return chips.join(', ');
  }

  // same rule as the server: "AB-017", "ab17", "ab 17", "AB-OO2" (letter O), "17", "…?card=AB-017" → "AB-017"
  function normalizeCard(raw, max = 999) {
    const s = String(raw || '').toUpperCase().trim();
    const all = [...s.matchAll(/AB[\s_-]*([0-9OQDIL]{1,4})(?![0-9A-Z])/g)];
    const digits = all.length ? all[all.length - 1][1] : (s.match(/^[0-9OQDIL]{1,4}$/) || [])[0];
    if (!digits) return null;
    const n = Number(digits.replace(/[OQD]/g, '0').replace(/[IL]/g, '1'));
    if (n < 1 || n > max) return null;
    return `AB-${String(n).padStart(3, '0')}`;
  }

  // ---- API ----
  async function api(path, { method = 'GET', body, token, device } = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    if (device) headers['X-Device-Token'] = device;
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

  // human message for an API error
  function errorText(e) {
    switch (e.code) {
      case 'card_in_use': return `${t().cardInUse} ${e.data.table}.`;
      case 'invalid_card': return t().invalidCard;
      case 'card_empty': return t().cardEmpty;
      case 'bad_credentials': return t().loginError;
      case 'too_many_attempts': return t().tooManyAttempts;
      case 'forbidden': return t().setupNotAllowed;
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

  // ---------------------------------------------------------------------------
  // QR SCANNER  →  AB.scanCard({ subtitle }) resolves with "AB-017" or null
  // Uses the camera (BarcodeDetector if available, else jsQR). Manual entry
  // also works with USB/Bluetooth scanners that type the code.
  // ---------------------------------------------------------------------------
  function scanCard({ subtitle = '' } = {}) {
    return new Promise((resolve) => {
      const overlay = document.createElement('div');
      overlay.className = 'overlay center scan-overlay';
      overlay.innerHTML = `
        <div class="modal scan-modal" role="dialog" aria-modal="true">
          <div class="modal-head">
            <h3>${icon('qr')}${esc(t().scanTitle)}</h3>
            <button class="icon-btn" data-scan="cancel" type="button">${icon('x')}</button>
          </div>
          <div class="scan-body">
            <p class="scan-sub">${esc(subtitle)}</p>
            <div class="scan-view">
              <video playsinline muted></video>
              <div class="scan-frame"><span></span><span></span><span></span><span></span></div>
              <div class="scan-msg" hidden></div>
            </div>
            <form class="scan-manual" autocomplete="off">
              <label class="field-label" for="scanInput">${esc(t().scanManual)}</label>
              <div class="scan-row">
                <input id="scanInput" class="scan-input" placeholder="AB-017" autocapitalize="characters" />
                <button class="btn btn-primary" type="submit">${esc(t().scanConfirm)}</button>
              </div>
              <div class="scan-error" hidden>${esc(t().invalidCard)}</div>
            </form>
          </div>
        </div>`;
      document.body.appendChild(overlay);

      const video = overlay.querySelector('video');
      const msg = overlay.querySelector('.scan-msg');
      const input = overlay.querySelector('#scanInput');
      const errorEl = overlay.querySelector('.scan-error');
      let stream = null;
      let done = false;
      let raf = 0;
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      const detector = 'BarcodeDetector' in window ? new window.BarcodeDetector({ formats: ['qr_code'] }) : null;

      function finish(value) {
        if (done) return;
        done = true;
        cancelAnimationFrame(raf);
        if (stream) stream.getTracks().forEach((tr) => tr.stop());
        overlay.remove();
        document.removeEventListener('keydown', onKey);
        resolve(value);
      }
      function tryValue(raw) {
        const id = normalizeCard(raw);
        if (id) {
          if (navigator.vibrate) navigator.vibrate(60);
          finish(id);
          return true;
        }
        return false;
      }
      function showCameraError() {
        overlay.querySelector('.scan-view').classList.add('no-camera');
        msg.hidden = false;
        msg.textContent = t().cameraUnavailable;
        setTimeout(() => input.focus(), 50);
      }

      async function tick() {
        if (done) return;
        if (video.readyState >= 2 && video.videoWidth) {
          try {
            if (detector) {
              const codes = await detector.detect(video);
              if (codes.length && tryValue(codes[0].rawValue)) return;
            } else if (window.jsQR) {
              const w = 480;
              const h = Math.round((video.videoHeight / video.videoWidth) * w);
              canvas.width = w;
              canvas.height = h;
              ctx.drawImage(video, 0, 0, w, h);
              const code = window.jsQR(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: 'dontInvert' });
              if (code && tryValue(code.data)) return;
            }
          } catch { /* keep scanning */ }
        }
        raf = requestAnimationFrame(tick);
      }

      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices
          .getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false })
          .then((s) => {
            if (done) { s.getTracks().forEach((tr) => tr.stop()); return; }
            stream = s;
            video.srcObject = s;
            video.play().catch(() => {});
            tick();
          })
          .catch(showCameraError);
      } else {
        showCameraError(); // e.g. plain http on another device
      }

      overlay.querySelector('.scan-manual').addEventListener('submit', (e) => {
        e.preventDefault();
        if (!tryValue(input.value)) errorEl.hidden = false;
      });
      input.addEventListener('input', () => (errorEl.hidden = true));
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay || e.target.closest('[data-scan="cancel"]')) finish(null);
      });
      const onKey = (e) => { if (e.key === 'Escape') finish(null); };
      document.addEventListener('keydown', onKey);
    });
  }

  window.AB = {
    ICONS, icon, CATEGORIES, PAY_METHODS, prefs, savePrefs, t, $, fmt, esc, hhmm, minsAgo,
    getItem, itemName, catIcon, payLabel, payIcon, unitPrice, optionsText, notesText, normalizeCard,
    api, errorText, toast, scanCard
  };
})();
