/**
 * js/router.js
 * Client-side SPA router — maps routes to render functions
 * In production: integrate with React Router or Spring Boot Thymeleaf views
 */

const router = (() => {

  const routes = {
    home:     () => {
      document.getElementById('app').innerHTML = products.renderHome();
      products.renderGrid();
    },
    detail:   () => { /* openDetail called directly */ },
    checkout: () => checkout.render(),
    orders:   () => orders.render(),
    admin:    () => admin.render(),
  };

  /* ---- Navigate ---- */
  function go(route) {
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Reset search input
    const si = document.getElementById('search-input');
    if (si) si.value = '';

    // Call route handler
    const handler = routes[route];
    if (handler) handler();
    else routes.home();
  }

  /* ---- Bootstrap on load ---- */
  function init() {
    auth.init();
    cart.updateBadge();
    go('home');
  }

  // Start app
  init();

  return { go };

})();