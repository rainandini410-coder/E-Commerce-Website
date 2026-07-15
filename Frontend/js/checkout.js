/**
 * js/checkout.js
 * Checkout page — address form, payment gateway, order success
 * In production: POST /api/orders  (JWT protected)
 *                POST /api/payment/initiate  → Razorpay / PayU
 */

const checkout = (() => {

  /* ---- Render checkout page ---- */
  function render() {
    const user  = store.getUser();
    const items = store.getCart();

    if (!user)         { router.go('home'); auth.openLogin(); return; }
    if (!items.length) { router.go('home'); utils.toast('Your cart is empty', 'error'); return; }

    const total    = store.cartTotal();
    const delivery = total >= 999 ? 0 : 99;

    const html = `
      <div class="checkout-wrap">
        <h1 class="checkout-title">Checkout</h1>
        <p class="checkout-sub">Complete your order securely with JWT-authenticated session.</p>

        <div class="checkout-grid">

          <!-- LEFT: Address Form -->
          <div class="checkout-panel">
            <div class="cp-title">📍 Delivery Address</div>
            <div class="form-group">
              <label class="form-label">Full Name</label>
              <input class="form-input" id="co-name" value="${user.name}" placeholder="Full Name"/>
            </div>
            <div class="form-group">
              <label class="form-label">Email</label>
              <input class="form-input" id="co-email" value="${user.email}" placeholder="Email"/>
            </div>
            <div class="form-group">
              <label class="form-label">Phone</label>
              <input class="form-input" id="co-phone" placeholder="+91 XXXXXXXXXX"/>
            </div>
            <div class="form-group">
              <label class="form-label">Address Line 1</label>
              <input class="form-input" id="co-addr" placeholder="House no., Street, Area"/>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">City</label>
                <input class="form-input" id="co-city" placeholder="Agra"/>
              </div>
              <div class="form-group">
                <label class="form-label">PIN Code</label>
                <input class="form-input" id="co-pin" placeholder="282001" maxlength="6"/>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">State</label>
              <select class="form-input" id="co-state">
                <option>Uttar Pradesh</option>
                <option>Delhi</option>
                <option>Maharashtra</option>
                <option>Karnataka</option>
                <option>Tamil Nadu</option>
                <option>Rajasthan</option>
                <option>Gujarat</option>
                <option>West Bengal</option>
              </select>
            </div>
          </div>

          <!-- RIGHT: Order Summary -->
          <div class="checkout-panel">
            <div class="cp-title">🛒 Order Summary</div>

            <div class="order-items">
              ${items.map(item => {
                const p = PRODUCTS_DB.find(x => x.id === item.id);
                if (!p) return '';
                return `
                  <div class="oi-row">
                    <div class="oi-name">
                      <span class="oi-emoji">${p.emoji}</span>
                      <span>${p.name} ×${item.qty}</span>
                    </div>
                    <span style="font-family:'DM Mono',monospace;">${utils.currency(p.price * item.qty)}</span>
                  </div>`;
              }).join('')}
            </div>

            <div class="cart-summary-row" style="margin-top:12px;">
              <span>Subtotal</span><span>${utils.currency(total)}</span>
            </div>
            <div class="cart-summary-row">
              <span>Delivery</span>
              <span>${delivery === 0 ? '<span style="color:var(--green)">FREE</span>' : utils.currency(delivery)}</span>
            </div>
            <div class="summary-total">
              <span>Total</span>
              <span class="summary-total-val">${utils.currency(total + delivery)}</span>
            </div>

            <button class="btn-full" style="margin-top:20px;" onclick="checkout.openPayment()">
              Proceed to Payment →
            </button>
            <p style="text-align:center;font-size:11px;color:var(--text3);margin-top:8px;">
              🔒 Secured by JWT · SSL Encrypted
            </p>
          </div>
        </div>
      </div>`;

    document.getElementById('app').innerHTML = html;
  }

  /* ---- Open payment modal ---- */
  function openPayment() {
    const addr  = document.getElementById('co-addr');
    const phone = document.getElementById('co-phone');
    if (!addr || !addr.value.trim())  { utils.toast('Please enter delivery address', 'error'); return; }
    if (!phone || !phone.value.trim()){ utils.toast('Please enter phone number', 'error'); return; }

    const total    = store.cartTotal();
    const delivery = total >= 999 ? 0 : 99;
    const grandTotal = total + delivery;

    document.getElementById('modal-container').innerHTML = paymentModalHTML(grandTotal);
  }

  function paymentModalHTML(grandTotal) {
    return `
    <div class="modal-overlay open" id="payment-modal" onclick="if(event.target===this)checkout.closePayment()">
      <div class="modal">
        <div class="modal-header">
          <span class="modal-title">Complete Payment</span>
          <button class="close-btn" onclick="checkout.closePayment()">✕</button>
        </div>
        <div class="modal-body">

          <!-- Payment method tabs -->
          <div class="pay-tabs">
            <button class="pay-tab active" id="tab-card" onclick="checkout.switchPayTab('card')">💳 Card</button>
            <button class="pay-tab"        id="tab-upi"  onclick="checkout.switchPayTab('upi')">📱 UPI</button>
            <button class="pay-tab"        id="tab-cod"  onclick="checkout.switchPayTab('cod')">💵 COD</button>
          </div>

          <!-- Card -->
          <div class="pay-content active" id="pay-card">
            <div class="form-group">
              <label class="form-label">Card Number</label>
              <input class="form-input" id="card-num" placeholder="4242 4242 4242 4242" maxlength="19"
                oninput="utils.formatCard(this)"/>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Expiry</label>
                <input class="form-input" placeholder="MM / YY" maxlength="7"
                  oninput="utils.formatExpiry(this)"/>
              </div>
              <div class="form-group">
                <label class="form-label">CVV</label>
                <input class="form-input" type="password" placeholder="•••" maxlength="3"/>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Cardholder Name</label>
              <input class="form-input" placeholder="${store.getUser() ? store.getUser().name : 'Your Name'}"/>
            </div>
          </div>

          <!-- UPI -->
          <div class="pay-content" id="pay-upi">
            <div class="form-group">
              <label class="form-label">UPI ID</label>
              <input class="form-input" placeholder="yourname@upi"/>
              <p class="form-hint">e.g. nandini@okaxis · 9548768216@paytm</p>
            </div>
            <div style="background:var(--surface2);border:1px solid var(--border);border-radius:8px;
              padding:20px;text-align:center;margin-top:8px;">
              <div style="font-size:48px;margin-bottom:8px;">📲</div>
              <p style="font-size:13px;color:var(--text2);">Enter UPI ID or scan QR to pay instantly</p>
            </div>
          </div>

          <!-- COD -->
          <div class="pay-content" id="pay-cod">
            <div style="text-align:center;padding:28px;">
              <div style="font-size:48px;margin-bottom:16px;">💵</div>
              <p style="font-weight:600;margin-bottom:8px;">Cash on Delivery</p>
              <p style="color:var(--text2);font-size:13px;line-height:1.7;">
                Pay when your order arrives.<br>
                Additional <strong>₹49 COD handling fee</strong> applies.
              </p>
            </div>
          </div>

          <!-- Order total preview -->
          <div style="background:var(--surface2);border:1px solid var(--border);border-radius:8px;
            padding:12px 16px;margin:16px 0;display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:13px;color:var(--text2);">Order Total</span>
            <span style="font-family:'DM Mono',monospace;font-weight:700;color:var(--accent);">
              ${utils.currency(grandTotal)}
            </span>
          </div>

          <button class="btn-full" id="pay-btn" onclick="checkout.processPayment()">
            🔒 Pay ${utils.currency(grandTotal)}
          </button>
          <p style="text-align:center;font-size:11px;color:var(--text3);margin-top:8px;">
            Secured by 256-bit SSL · JWT Authenticated Session
          </p>
        </div>
      </div>
    </div>`;
  }

  function switchPayTab(tab) {
    ['card', 'upi', 'cod'].forEach(t => {
      document.getElementById('tab-' + t).classList.toggle('active', t === tab);
      document.getElementById('pay-' + t).classList.toggle('active', t === tab);
    });
  }

  function closePayment() {
    document.getElementById('modal-container').innerHTML = '';
  }

  /* ---- Process payment ---- */
  function processPayment() {
    const btn = document.getElementById('pay-btn');
    btn.textContent = '⏳ Processing...';
    btn.disabled    = true;

    // Simulate payment gateway call (2 second delay)
    setTimeout(() => {
      closePayment();
      placeOrder();
    }, 2000);
  }

  /* ---- Place order after payment ---- */
  function placeOrder() {
    const user     = store.getUser();
    const items    = store.getCart();
    const total    = store.cartTotal();
    const orderId  = utils.orderId();

    store.addOrder({
      id:     orderId,
      date:   utils.todayDate(),
      status: 'Processing',
      items:  items.map(i => i.id),
      total:  total,
    });

    store.clearCart();
    cart.updateBadge();

    // Show success screen
    document.getElementById('app').innerHTML = `
      <div class="page-wrap">
        <div class="order-success">
          <span class="os-icon">🎉</span>
          <h2 class="os-title">Order Placed!</h2>
          <p class="os-sub">Your payment was successful and order is confirmed.</p>
          <p class="os-id">Order ID: ${orderId}</p>
          <p class="os-email">
            Confirmation sent to <strong>${user ? user.email : 'your email'}</strong>
          </p>
          <div class="os-btns">
            <button class="btn-primary" onclick="router.go('orders')">📦 Track Order</button>
            <button class="btn-outline" onclick="router.go('home')">Continue Shopping</button>
          </div>
        </div>
      </div>`;
  }

  return { render, openPayment, switchPayTab, closePayment, processPayment };

})();