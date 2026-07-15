/**
 * js/auth.js
 * JWT Authentication — login, register, logout
 * Simulates JWT generation/decoding (in production: Spring Boot issues real JWTs)
 * Spring Boot endpoint: POST /api/auth/login  → { token, user }
 * Spring Boot endpoint: POST /api/auth/register → { token, user }
 */

const auth = (() => {

  /* ---- Simulated JWT ---- */
  function generateJWT(user) {
    const header  = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(JSON.stringify({
      sub:  user.email,
      name: user.name,
      role: user.role,
      iat:  Date.now(),
      exp:  Date.now() + 86400000,   // 24h expiry
    }));
    const signature = btoa(user.email + ':' + user.role).slice(0, 16);
    return `${header}.${payload}.${signature}`;
  }

  function decodeJWT(token) {
    try { return JSON.parse(atob(token.split('.')[1])); }
    catch { return null; }
  }

  function isTokenExpired(token) {
    const payload = decodeJWT(token);
    return !payload || payload.exp < Date.now();
  }

  /* ---- Render topbar user area ---- */
  function renderUserArea() {
    const el   = document.getElementById('user-area');
    const user = store.getUser();
    const ob   = document.getElementById('orders-badge');

    if (user) {
      const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
      el.innerHTML = `
        <div class="tb-user-btn" onclick="auth.showUserMenu()">
          <div class="avatar">${initials}</div>
          <span>${user.name.split(' ')[0]}</span>
          ${user.role === 'admin' ? '<span class="admin-chip">ADMIN</span>' : ''}
        </div>`;
      ob.style.display = 'flex';
    } else {
      el.innerHTML = `<button class="tb-user-btn" onclick="auth.openLogin()">Sign In →</button>`;
      ob.style.display = 'none';
    }
  }

  /* ---- Open login modal ---- */
  function openLogin() {
    document.getElementById('modal-container').innerHTML = loginModalHTML();
  }

  function loginModalHTML() {
    return `
    <div class="modal-overlay open" id="login-modal" onclick="if(event.target===this)auth.closeModal()">
      <div class="modal">
        <div class="modal-header">
          <span class="modal-title" id="auth-modal-title">Welcome back</span>
          <button class="close-btn" onclick="auth.closeModal()">✕</button>
        </div>
        <div class="modal-body">
          <div id="auth-alert"></div>

          <!-- Login Form -->
          <div id="login-form">
            <div class="form-group">
              <label class="form-label">Email</label>
              <input class="form-input" type="email" id="login-email" placeholder="you@email.com"/>
            </div>
            <div class="form-group">
              <label class="form-label">Password</label>
              <input class="form-input" type="password" id="login-password" placeholder="••••••••"
                onkeydown="if(event.key==='Enter')auth.doLogin()"/>
            </div>
            <button class="btn-full" onclick="auth.doLogin()">Sign In</button>
            <p class="modal-switch">No account? <a onclick="auth.switchToRegister()">Create one</a></p>
            <div class="divider">or try demo</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <button class="btn-outline" style="padding:9px;font-size:12px;border-radius:8px;"
                onclick="auth.demoLogin('user')">👤 User Demo</button>
              <button class="btn-outline" style="padding:9px;font-size:12px;border-radius:8px;"
                onclick="auth.demoLogin('admin')">🛡️ Admin Demo</button>
            </div>
          </div>

          <!-- Register Form -->
          <div id="register-form" style="display:none;">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">First Name</label>
                <input class="form-input" type="text" id="reg-fname" placeholder="Nandini"/>
              </div>
              <div class="form-group">
                <label class="form-label">Last Name</label>
                <input class="form-input" type="text" id="reg-lname" placeholder="Rai"/>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Email</label>
              <input class="form-input" type="email" id="reg-email" placeholder="you@email.com"/>
            </div>
            <div class="form-group">
              <label class="form-label">Password</label>
              <input class="form-input" type="password" id="reg-password" placeholder="Min. 6 characters"/>
            </div>
            <button class="btn-full" onclick="auth.doRegister()">Create Account</button>
            <p class="modal-switch">Already have one? <a onclick="auth.switchToLogin()">Sign in</a></p>
          </div>
        </div>
      </div>
    </div>`;
  }

  function closeModal() {
    document.getElementById('modal-container').innerHTML = '';
  }

  function switchToRegister() {
    document.getElementById('login-form').style.display    = 'none';
    document.getElementById('register-form').style.display = 'block';
    document.getElementById('auth-modal-title').textContent = 'Create Account';
  }
  function switchToLogin() {
    document.getElementById('register-form').style.display = 'none';
    document.getElementById('login-form').style.display    = 'block';
    document.getElementById('auth-modal-title').textContent = 'Welcome back';
  }

  /* ---- Login ---- */
  function doLogin() {
    const email = document.getElementById('login-email').value.trim();
    const pass  = document.getElementById('login-password').value;
    const user  = store.findUser(email, pass);

    if (!user) { showAlert('Invalid email or password', 'error'); return; }

    const token = generateJWT(user);
    store.setUser({ ...user, token });
    closeModal();
    renderUserArea();
    utils.toast('Welcome back, ' + user.name.split(' ')[0] + '! 👋', 'success');

    if (user.role === 'admin') {
      setTimeout(() => {
        if (confirm('You have admin access. Open Admin Panel?')) router.go('admin');
      }, 400);
    }
  }

  /* ---- Register ---- */
  function doRegister() {
    const fname = document.getElementById('reg-fname').value.trim();
    const lname = document.getElementById('reg-lname').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const pass  = document.getElementById('reg-password').value;

    if (!fname || !email || !pass) { showAlert('Please fill all fields', 'error'); return; }
    if (pass.length < 6)            { showAlert('Password must be at least 6 characters', 'error'); return; }
    if (store.emailExists(email))   { showAlert('Email already registered', 'error'); return; }

    const newUser = { email, password: pass, name: fname + ' ' + lname, role: 'user' };
    store.registerUser(newUser);

    const token = generateJWT(newUser);
    store.setUser({ ...newUser, token });
    closeModal();
    renderUserArea();
    utils.toast('Account created! Welcome, ' + fname + '! 🎉', 'success');
  }

  /* ---- Demo login ---- */
  function demoLogin(role) {
    const creds = {
      user:  { email: 'user@luxe.com',  password: 'user123'  },
      admin: { email: 'admin@luxe.com', password: 'admin123' },
    };
    document.getElementById('login-email').value    = creds[role].email;
    document.getElementById('login-password').value = creds[role].password;
    doLogin();
  }

  /* ---- Logout ---- */
  function logout() {
    store.logout();
    renderUserArea();
    router.go('home');
    utils.toast('Signed out successfully', 'success');
  }

  /* ---- User menu (simple) ---- */
  function showUserMenu() {
    const user = store.getUser();
    if (!user) return;
    if (user.role === 'admin') {
      router.go('admin');
    } else {
      utils.toast('Signed in as ' + user.name, 'success');
    }
  }

  /* ---- Alert inside modal ---- */
  function showAlert(msg, type) {
    const el = document.getElementById('auth-alert');
    if (!el) return;
    el.innerHTML = `<div class="alert ${type}">${msg}</div>`;
    setTimeout(() => { el.innerHTML = ''; }, 3000);
  }

  /* ---- Auto-render on load ---- */
  function init() { renderUserArea(); }

  return {
    init, renderUserArea, openLogin, closeModal,
    switchToRegister, switchToLogin,
    doLogin, doRegister, demoLogin, logout, showUserMenu,
    generateJWT, decodeJWT, isTokenExpired,
  };

})();