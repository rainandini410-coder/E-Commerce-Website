/**
 * js/utils.js
 * Utility helpers — toast, formatters, DOM helpers
 */

const utils = (() => {

  /* ---- Toast ---- */
  let _timer;
  function toast(msg, type = 'success') {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.className = `show ${type}`;
    clearTimeout(_timer);
    _timer = setTimeout(() => { el.className = ''; }, 2800);
  }

  /* ---- Currency ---- */
  function currency(n) {
    return '₹' + Number(n).toLocaleString('en-IN');
  }

  /* ---- Stars ---- */
  function stars(rating) {
    const full  = Math.floor(rating);
    const empty = 5 - full;
    return '★'.repeat(full) + '☆'.repeat(empty);
  }

  /* ---- Category background colour ---- */
  function catBg(cat) {
    const map = {
      Electronics: 'rgba(82,146,224,0.08)',
      Fashion:     'rgba(201,169,110,0.08)',
      Home:        'rgba(82,196,113,0.08)',
      Books:       'rgba(224,82,82,0.08)',
    };
    return map[cat] || 'var(--surface2)';
  }

  /* ---- Card number formatter ---- */
  function formatCard(el) {
    let v = el.value.replace(/\D/g, '').slice(0, 16);
    el.value = v.replace(/(.{4})/g, '$1 ').trim();
  }

  /* ---- Expiry formatter ---- */
  function formatExpiry(el) {
    let v = el.value.replace(/\D/g, '').slice(0, 4);
    if (v.length > 2) v = v.slice(0, 2) + ' / ' + v.slice(2);
    el.value = v;
  }

  /* ---- Generate random order ID ---- */
  function orderId() {
    return 'LX-2025-' + (Math.floor(Math.random() * 90000) + 10000);
  }

  /* ---- Format today's date ---- */
  function todayDate() {
    return new Date().toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric'
    });
  }

  /* ---- Close all modals on ESC ---- */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-overlay.open')
        .forEach(m => m.classList.remove('open'));
      cart.close();
    }
  });

  return { toast, currency, stars, catBg, formatCard, formatExpiry, orderId, todayDate };

})();