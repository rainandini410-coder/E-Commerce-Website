/**
 * js/products.js
 * Product listing, filtering, search, and detail view
 * In production: GET /api/products, GET /api/products/:id
 */

const products = (() => {

  let currentCat   = 'All';
  let currentQuery = '';

  /* ---- Filter logic ---- */
  function filtered() {
    return PRODUCTS_DB.filter(p => {
      const catMatch   = currentCat === 'All' || p.cat === currentCat;
      const queryMatch = !currentQuery ||
        p.name.toLowerCase().includes(currentQuery.toLowerCase()) ||
        p.cat.toLowerCase().includes(currentQuery.toLowerCase()) ||
        p.tags.some(t => t.toLowerCase().includes(currentQuery.toLowerCase()));
      return catMatch && queryMatch;
    });
  }

  /* ---- Categories ---- */
  function categories() {
    return ['All', ...new Set(PRODUCTS_DB.map(p => p.cat))];
  }

  /* ---- Search handler ---- */
  function search(query) {
    currentQuery = query;
    renderGrid();
  }

  /* ---- Filter by category ---- */
  function filterCat(cat) {
    currentCat = cat;
    renderGrid();
  }

  /* ---- Render home page ---- */
  function renderHome() {
    return `
      <!-- Hero -->
      <div class="hero">
        <div class="hero-grid"></div>
        <div class="hero-content">
          <div class="hero-tag">✦ New Collection 2025</div>
          <h1 class="hero-title">Shop the<br><span>Finest</span><br>Selection.</h1>
          <p class="hero-sub">Premium products curated for the discerning buyer. Free shipping on orders above ₹999.</p>
          <div class="hero-btns">
            <button class="btn-primary" onclick="document.getElementById('shop-section').scrollIntoView({behavior:'smooth'})">
              Shop Now →
            </button>
            <button class="btn-outline" onclick="router.go('orders')">Track Orders</button>
          </div>
          <div class="hero-stats">
            <div><div class="stat-num">2.4K+</div><div class="stat-label">Products</div></div>
            <div><div class="stat-num">50K+</div><div class="stat-label">Customers</div></div>
            <div><div class="stat-num">4.9★</div><div class="stat-label">Rating</div></div>
          </div>
        </div>
      </div>

      <!-- Products Section -->
      <div class="section" id="shop-section">
        <div class="section-header">
          <h2 class="section-title">Our Products</h2>
          <span class="section-link" id="products-count"></span>
        </div>
        <div class="cat-pills" id="category-pills"></div>
        <div class="product-grid" id="product-grid"></div>
      </div>

      <!-- Footer -->
      <footer class="footer">
        <div class="footer-grid">
          <div>
            <div class="footer-brand">LUXE</div>
            <p class="footer-desc">Premium e-commerce built with JWT Auth, Spring Boot REST APIs & React-ready architecture.</p>
          </div>
          <div>
            <div class="footer-heading">Shop</div>
            <span class="footer-link" onclick="products.filterCat('Electronics')">Electronics</span>
            <span class="footer-link" onclick="products.filterCat('Fashion')">Fashion</span>
            <span class="footer-link" onclick="products.filterCat('Home')">Home & Living</span>
            <span class="footer-link" onclick="products.filterCat('Books')">Books</span>
          </div>
          <div>
            <div class="footer-heading">Account</div>
            <span class="footer-link" onclick="router.go('orders')">My Orders</span>
            <span class="footer-link" onclick="cart.open()">Cart</span>
            <span class="footer-link" onclick="auth.openLogin()">Sign In</span>
          </div>
          <div>
            <div class="footer-heading">Tech Stack</div>
            <span class="footer-link">Spring Boot API</span>
            <span class="footer-link">React.js Frontend</span>
            <span class="footer-link">MySQL Database</span>
            <span class="footer-link">JWT Auth</span>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© 2025 LUXE Store · Nandini Rai's Portfolio Project</span>
          <span class="jwt-badge">JWT Secured</span>
        </div>
      </footer>`;
  }

  /* ---- Render pills + grid (called after filter/search) ---- */
  function renderGrid() {
    const pills   = document.getElementById('category-pills');
    const grid    = document.getElementById('product-grid');
    const counter = document.getElementById('products-count');
    if (!pills || !grid) return;

    pills.innerHTML = categories().map(c => `
      <button class="cat-pill ${c === currentCat ? 'active' : ''}" onclick="products.filterCat('${c}')">
        ${c}
      </button>`).join('');

    const list = filtered();
    counter.textContent = list.length + ' items';

    grid.innerHTML = list.map(p => cardHTML(p)).join('');
  }

  /* ---- Single product card HTML ---- */
  function cardHTML(p) {
    const wished = store.getWishlist().has(p.id);
    return `
      <div class="product-card" onclick="products.openDetail(${p.id})">
        <div class="product-img" style="background:${utils.catBg(p.cat)}">
          ${p.badge ? `<span class="product-badge ${p.badge === 'NEW' ? 'new' : ''}">${p.badge}</span>` : ''}
          <button class="product-wishlist ${wished ? 'active' : ''}"
            onclick="products.toggleWish(event, ${p.id})">♥</button>
          ${p.emoji}
        </div>
        <div class="product-info">
          <div class="product-cat">${p.cat}</div>
          <div class="product-name">${p.name}</div>
          <div class="product-stars">
            ${utils.stars(p.rating)}
            <span>(${p.reviews.toLocaleString()})</span>
          </div>
          <div class="product-footer">
            <div class="product-price">
              ${utils.currency(p.price)}
              ${p.original ? `<del>${utils.currency(p.original)}</del>` : ''}
            </div>
            <button class="add-cart-btn" onclick="products.addToCart(event, ${p.id})">+ Cart</button>
          </div>
        </div>
      </div>`;
  }

  /* ---- Add to cart from grid ---- */
  function addToCart(e, id) {
    e.stopPropagation();
    cart.addItem(id);
    utils.toast('Added to cart ✓', 'success');
  }

  /* ---- Wishlist toggle ---- */
  function toggleWish(e, id) {
    e.stopPropagation();
    const added = store.toggleWishlist(id);
    utils.toast(added ? 'Added to wishlist ♥' : 'Removed from wishlist', added ? 'success' : 'error');
    renderGrid();
  }

  /* ---- Product Detail page ---- */
  function openDetail(id) {
    const p = PRODUCTS_DB.find(x => x.id === id);
    if (!p) return;

    const discount = p.original ? Math.round((1 - p.price / p.original) * 100) : 0;
    const wished   = store.getWishlist().has(p.id);

    const html = `
      <div class="detail-wrap">
        <button class="detail-back" onclick="router.go('home')">← Back to shop</button>
        <div class="detail-grid">

          <!-- Image -->
          <div class="detail-img-box" style="background:${utils.catBg(p.cat)}">${p.emoji}</div>

          <!-- Info -->
          <div>
            <div class="detail-cat">
              ${p.cat}
              ${p.badge ? `· <span style="color:var(--accent)">${p.badge}</span>` : ''}
            </div>
            <h1 class="detail-name">${p.name}</h1>
            <div class="detail-stars">
              ${utils.stars(p.rating)}
              <span style="color:var(--text2);font-size:13px;margin-left:6px;">
                ${p.rating} · ${p.reviews.toLocaleString()} reviews
              </span>
            </div>
            <div class="detail-price">
              ${utils.currency(p.price)}
              ${p.original ? `
                <span style="font-size:16px;color:var(--text3);margin-left:8px;"><del>${utils.currency(p.original)}</del></span>
                <span style="font-size:14px;background:rgba(82,196,113,0.1);color:var(--green);padding:2px 10px;border-radius:4px;margin-left:8px;">${discount}% off</span>
              ` : ''}
            </div>
            <p class="detail-desc">${p.desc}</p>

            <!-- Quantity -->
            <div class="detail-qty-row">
              <span style="font-size:13px;color:var(--text2);">Quantity:</span>
              <div class="qty-box">
                <button onclick="detailQty(-1)">−</button>
                <span id="detail-qty">1</span>
                <button onclick="detailQty(1)">+</button>
              </div>
              <span style="font-size:12px;color:var(--text3);">
                ${p.stock <= 10 ? `<span style="color:var(--red);">Only ${p.stock} left!</span>` : `In stock`}
              </span>
            </div>

            <!-- Actions -->
            <div class="detail-actions">
              <button class="btn-add-large" onclick="products.addToCartDetail(${p.id})">🛒 Add to Cart</button>
              <button class="btn-wishlist-lg ${wished ? 'active' : ''}" id="wish-btn-${p.id}"
                onclick="products.toggleWishDetail(${p.id})">♥</button>
            </div>

            <!-- Tags -->
            <div class="detail-tags">
              ${p.tags.map(t => `<span class="tag">#${t}</span>`).join('')}
            </div>

            <div class="detail-meta">
              🚚 Free delivery on orders above ₹999 &nbsp;·&nbsp; 🔄 30-day returns &nbsp;·&nbsp; 🔒 Secure checkout
            </div>
          </div>
        </div>
      </div>`;

    document.getElementById('app').innerHTML = html;
  }

  /* ---- Detail quantity control ---- */
  window.detailQty = function(delta) {
    const el = document.getElementById('detail-qty');
    el.textContent = Math.max(1, parseInt(el.textContent) + delta);
  };

  function addToCartDetail(id) {
    const qty = parseInt(document.getElementById('detail-qty').textContent);
    for (let i = 0; i < qty; i++) cart.addItem(id);
    utils.toast(`Added ${qty} item${qty > 1 ? 's' : ''} to cart ✓`, 'success');
  }

  function toggleWishDetail(id) {
    const added = store.toggleWishlist(id);
    const btn   = document.getElementById('wish-btn-' + id);
    if (btn) btn.classList.toggle('active', added);
    utils.toast(added ? 'Added to wishlist ♥' : 'Removed from wishlist', added ? 'success' : 'error');
  }

  return {
    renderHome, renderGrid, filterCat, search,
    openDetail, addToCart, addToCartDetail,
    toggleWish, toggleWishDetail,
  };

})();