/**
 * js/cart.js
 * Cart sidebar — open, close, render, quantity controls
 * In production: POST /api/cart  (JWT protected)
 */

const cart = (() => {

  function open() {
    document.getElementById('cart-overlay').classList.add('open');
    document.getElementById('cart-sidebar').classList.add('open');
    render();
  }

  function close() {
    document.getElementById('cart-overlay').classList.remove('open');
    document.getElementById('cart-sidebar').classList.remove('open');
  }

  function updateBadge() {
    document.getElementById('cart-badge').textContent = store.cartCount();
  }

  /* ---- Main render ---- */
  function render() {
    const container = document.getElementById('cart-items-container');
    const footer    = document.getElementById('cart-footer');
    const cartItems = store.getCart();

    if (!cartItems.length) {
      container.innerHTML = `
        <div class="cart-empty">
          <span class="ce-icon">🛒</span>
          <p style="font-weight:600;margin-bottom:4px;">Your cart is empty</p>
          <p style="font-size:13px;">Add some products to get started</p>
        </div>`;
      footer.innerHTML = '';
      return;
    }

    container.innerHTML = cartItems.map(item => {
      const p = PRODUCTS_DB.find(x => x.id === item.id);
      if (!p) return '';
      return `
        <div class="cart-item">
          <div class="ci-img">${p.emoji}</div>
          <div class="ci-info">
            <div class="ci-name">${p.name}</div>
            <div class="ci-cat">${p.cat}</div>
            <div class="ci-controls">
              <button class="qty-btn" onclick="cart.changeQty(${p.id}, -1)">−</button>
              <span class="qty-val">${item.qty}</span>
              <button class="qty-btn" onclick="cart.changeQty(${p.id}, 1)">+</button>
              <span class="ci-price">${utils.currency(p.price * item.qty)}</span>
              <button class="ci-remove" onclick="cart.removeItem(${p.id})" title="Remove">🗑</button>
            </div>
          </div>
        </div>`;
    }).join('');

    const total    = store.cartTotal();
    const delivery = total >= 999 ? 0 : 99;

    footer.innerHTML = `
      <div class="cart-summary-row">
        <span>Subtotal</span>
        <span>${utils.currency(total)}</span>
      </div>
      <div class="cart-summary-row">
        <span>Delivery</span>
        <span>${delivery === 0 ? '<span style="color:var(--green)">FREE</span>' : utils.currency(delivery)}</span>
      </div>
      <div class="cart-total-row">
        <span>Total</span>
        <span class="cart-total-val">${utils.currency(total + delivery)}</span>
      </div>
      <button class="btn-checkout" onclick="cart.goCheckout()">Proceed to Checkout →</button>
      <p style="text-align:center;font-size:11px;color:var(--text3);margin-top:8px;">
        🔒 Secure checkout · SSL encrypted
      </p>`;
  }

  /* ---- Actions ---- */
  function addItem(productId) {
    store.addToCart(productId);
    updateBadge();
    render();
  }

  function removeItem(productId) {
    store.removeFromCart(productId);
    updateBadge();
    render();
  }

  function changeQty(productId, delta) {
    store.changeQty(productId, delta);
    updateBadge();
    render();
  }

  function goCheckout() {
    if (!store.getUser()) {
      close();
      auth.openLogin();
      utils.toast('Please sign in to checkout', 'error');
      return;
    }
    if (!store.getCart().length) {
      utils.toast('Your cart is empty', 'error');
      return;
    }
    close();
    router.go('checkout');
  }

  return { open, close, render, updateBadge, addItem, removeItem, changeQty, goCheckout };

})();