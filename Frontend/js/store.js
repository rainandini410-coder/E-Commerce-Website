/**
 * js/store.js
 * Central state store — single source of truth
 * Persists cart, user, wishlist to localStorage
 * In production: syncs with Spring Boot backend via REST API + JWT
 */

const store = (() => {

  /* ---- Initial State ---- */
  let state = {
    cart:     JSON.parse(localStorage.getItem('luxe_cart') || '[]'),
    user:     JSON.parse(localStorage.getItem('luxe_user') || 'null'),
    wishlist: new Set(JSON.parse(localStorage.getItem('luxe_wish') || '[]')),
    orders:   JSON.parse(localStorage.getItem('luxe_orders') || JSON.stringify([
      { id: 'LX-2025-00142', date: 'Apr 22, 2025', status: 'Delivered', items: [1, 9],  total: 25498 },
      { id: 'LX-2025-00138', date: 'Apr 18, 2025', status: 'Shipped',   items: [4, 5],  total: 8498  },
      { id: 'LX-2025-00131', date: 'Apr 10, 2025', status: 'Processing',items: [7, 10], total: 1698  },
    ])),
  };

  /* ---- Registered Users (mock DB) ---- */
  let users = JSON.parse(localStorage.getItem('luxe_users') || JSON.stringify([
    { email: 'admin@luxe.com', password: 'admin123', name: 'Admin User',  role: 'admin' },
    { email: 'user@luxe.com',  password: 'user123',  name: 'Nandini Rai', role: 'user'  },
  ]));

  /* ---- Persist ---- */
  function save() {
    localStorage.setItem('luxe_cart',   JSON.stringify(state.cart));
    localStorage.setItem('luxe_wish',   JSON.stringify([...state.wishlist]));
    localStorage.setItem('luxe_orders', JSON.stringify(state.orders));
    if (state.user) localStorage.setItem('luxe_user', JSON.stringify(state.user));
    else            localStorage.removeItem('luxe_user');
    localStorage.setItem('luxe_users',  JSON.stringify(users));
  }

  /* ---- Getters ---- */
  function getCart()     { return state.cart; }
  function getUser()     { return state.user; }
  function getWishlist() { return state.wishlist; }
  function getOrders()   { return state.orders; }
  function getUsers()    { return users; }

  /* ---- Cart ---- */
  function addToCart(productId) {
    const item = state.cart.find(i => i.id === productId);
    if (item) item.qty++;
    else state.cart.push({ id: productId, qty: 1 });
    save();
  }
  function removeFromCart(productId) {
    state.cart = state.cart.filter(i => i.id !== productId);
    save();
  }
  function changeQty(productId, delta) {
    const item = state.cart.find(i => i.id === productId);
    if (!item) return;
    item.qty = Math.max(1, item.qty + delta);
    save();
  }
  function clearCart() {
    state.cart = [];
    save();
  }
  function cartTotal() {
    return state.cart.reduce((sum, item) => {
      const p = PRODUCTS_DB.find(x => x.id === item.id);
      return sum + (p ? p.price * item.qty : 0);
    }, 0);
  }
  function cartCount() {
    return state.cart.reduce((sum, item) => sum + item.qty, 0);
  }

  /* ---- Wishlist ---- */
  function toggleWishlist(productId) {
    if (state.wishlist.has(productId)) state.wishlist.delete(productId);
    else state.wishlist.add(productId);
    save();
    return state.wishlist.has(productId);
  }

  /* ---- User ---- */
  function setUser(user) {
    state.user = user;
    save();
  }
  function logout() {
    state.user = null;
    save();
  }
  function registerUser(userData) {
    users.push(userData);
    save();
  }
  function findUser(email, password) {
    return users.find(u => u.email === email && u.password === password) || null;
  }
  function emailExists(email) {
    return users.some(u => u.email === email);
  }

  /* ---- Orders ---- */
  function addOrder(order) {
    state.orders.unshift(order);
    save();
  }

  return {
    getCart, getUser, getWishlist, getOrders, getUsers,
    addToCart, removeFromCart, changeQty, clearCart, cartTotal, cartCount,
    toggleWishlist,
    setUser, logout, registerUser, findUser, emailExists,
    addOrder,
    save,
  };

})();