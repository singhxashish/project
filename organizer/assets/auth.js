/* Shared card for login, signup, OTP and password pages.
   DEMO: nothing is checked or stored. The real backend must check the password, send and verify the code
   (short expiry, few tries), and allow a password reset only after a verified code. */
function authPage({ title, sub, body, foot = '' }) {
  document.title = `${title} - ${APP_NAME}`;
  document.body.innerHTML = `<div class="login-page"><div class="login-container"><div class="login-card">
    <div class="login-header"><div class="login-logo"><div class="logo-icon">${icon('cup')}</div><span>${APP_NAME}</span></div><h1 class="login-title">${title}</h1><p class="login-subtitle">${sub}</p></div>
    ${body}${foot ? `<p class="login-footer auth-foot">${foot}</p>` : ''}
    <p class="muted auth-note">Demo: any email, password or code works. Do not type a real password here.</p>
  </div></div></div><div id="toast" role="status"></div>`;
}
const authLink = (path, label, params) => `<a href="${esc(url(path, params))}">${label}</a>`;
const authForm = (fields, button) => `<form id="form">${fields}<button class="btn btn-primary auth-btn">${button}</button></form>`;
const emailField = () => field('email', 'Email', '', 'type="email" required maxlength="100" autocomplete="email" autocapitalize="none"');
const newPassFields = passField('password', 'New password', 'required minlength="8" placeholder="At least 8 characters"') + passField('again', 'New password again', 'required');
