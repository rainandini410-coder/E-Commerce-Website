/**
 * js/orders.js
 * My Orders page — list, status, tracking
 * In production: GET /api/orders  (JWT protected)
 */

const orders = (() => {

  function render() {
    const user      = store.getUser();
    const orderList = store.getOrders();

    if (!user) {
      document.getElementById('app').innerHTML = `
        <div class="page-wrap">
          <div class="orders-wrap">
            <div class="auth-required">
              <div class="ar-icon">🔐</div>
              <h2 class="ar-title">Sign in to view orders</h2>
              <p class="ar-sub">Your order history will appear here after signing in.</p>
              <button class="btn-primary" onclick="auth.openLogin()">Sign In</button>
            </div>
          </div>
        </div>`;
      return;
    }

    if (!orderList.length) {
      document.getElementById('app').innerHTML = `
        <div class="page-wrap">
          <div class="orders-wrap">
            <div class="auth-required">
              <div class="ar-icon">📦</div>
              <h2 class="ar-title">No orders yet</h2>
              <p class="ar-sub">Your orders will appear here after your first purchase.</p>
              <button class="btn-primary" onclick="router.go('home')">Start Shopping</button>
            </div>
          </div>
        </div>`;
      return;
    }

    const html = `
      <div class="page-wrap">
        <div class="orders-wrap">
          <h1 class="orders-title">My Orders</h1>
          <p class="orders-sub">Track and manage all your purchases.</p>
          ${orderList.map(o => orderCardHTML(o)).join('')}
        </div>
      </div>`;

    document.getElementById('app').innerHTML = html;
  }

  function orderCardHTML(o) {
    const prods = o.items
      .map(id => PRODUCTS_DB.find(p => p.id === id))
      .filter(Boolean);

    const statusClass = {
      Delivered:  'status-delivered',
      Shipped:    'status-shipped',
      Processing: 'status-processing',
    }[o.status] || '';

    const statusIcon = {
      Delivered:  '✅',
      Shipped:    '🚚',
      Processing: '⏳',
    }[o.status] || '📦';

    return `
      <div class="order-card">
        <div class="order-card-header">
          <div>
            <div class="order-id">${o.id}</div>
            <div class="order-date">${o.date}</div>
          </div>
          <span class="order-status ${statusClass}">${statusIcon} ${o.status}</span>
        </div>
        <div class="order-card-body">
          <div class="order-items-mini">
            ${prods.map(p => `<div class="oim" title="${p.name}">${p.emoji}</div>`).join('')}
          </div>
          <div class="order-meta">
            <span class="order-count">${prods.length} item${prods.length !== 1 ? 's' : ''}</span>
            <span class="order-total">${utils.currency(o.total)}</span>
            <button class="track-btn" onclick="orders.track('${o.id}', '${o.status}')">
              Track Package →
            </button>
          </div>
        </div>
      </div>`;
  }

  function track(id, status) {
    utils.toast(`${id} — Status: ${status}`, 'success');
  }

  return { render, track };

})();