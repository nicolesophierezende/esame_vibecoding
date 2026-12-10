/* Printable QR cards: each card encodes its id (e.g. "AB-017"). */
(function () {
  'use strict';
  const { t, $, esc, icon } = AB;
  const from = $('#from');
  const to = $('#to');

  function qrSvg(text) {
    const qr = qrcode(0, 'M'); // auto size, medium error correction
    qr.addData(text);
    qr.make();
    return qr.createSvgTag({ cellSize: 5, margin: 2, scalable: true });
  }

  function render() {
    document.querySelectorAll('[data-t]').forEach((el) => (el.textContent = t()[el.dataset.t]));
    $('#printBtn').innerHTML = `${icon('printer')} ${esc(t().cardsPrint)}`;
    let a = Math.max(1, Math.min(999, Number(from.value) || 1));
    let b = Math.max(1, Math.min(999, Number(to.value) || a));
    if (b < a) [a, b] = [b, a];
    b = Math.min(b, a + 199); // max 200 cards per print
    const cards = [];
    for (let n = a; n <= b; n++) {
      const id = `AB-${String(n).padStart(3, '0')}`;
      cards.push(`<div class="qr-card">
        <div class="qr-card-top">
          <img src="images/logoallabrasiliana.jpeg" alt="">
          <div><strong>Alla Brasiliana</strong><small>${esc(t().brandSubtitle)}</small></div>
        </div>
        <div class="qr-code">${qrSvg(id)}</div>
        <div class="qr-id">${id}</div>
        <div class="qr-hint">${esc(t().cardsHint)}</div>
        <div class="qr-stripe"></div>
      </div>`);
    }
    $('#sheet').innerHTML = cards.join('');
  }

  from.addEventListener('input', render);
  to.addEventListener('input', render);
  $('#printBtn').addEventListener('click', () => window.print());
  render();
})();
