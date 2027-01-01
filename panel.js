/* Shared page shell: navigation, routing, dialog and toast */
const I = {
  home:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  cup:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
  users:'<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 8M18 15a7 7 0 0 1 4 6"/>',
  chart:'<path d="M18 20V10M12 20V4M6 20v-6"/>',
  gear:'<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h8M16 18h4"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="14" cy="18" r="2"/>',
  out:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  sun:'<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/>',
  moon:'<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
  pad:'<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v3M5.5 12.5h3M15.5 11.5h.01M18 13.5h.01"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>', x:'<path d="M18 6 6 18M6 6l12 12"/>'
};
const icon = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${I[n]}</svg>`;
const themeToggle = () => `<div class="theme-toggle"><button class="theme-btn theme-btn-snow" onclick="setTheme('snow')" aria-label="Light mode">${icon('sun')}</button><button class="theme-btn theme-btn-carbon" onclick="setTheme('carbon')" aria-label="Dark mode">${icon('moon')}</button></div>`;
const stat = (label, value) => `<div class="stat-card"><div class="stat-label">${label}</div><div class="stat-value num">${value}</div></div>`;
const empty = (t, b = '') => `<div class="card empty"><p>${t}</p>${b}</div>`;
const head = (h, s, b = '') => `<div class="head-row"><div><h1 class="greeting">${h}</h1><p class="greeting-sub">${s}</p></div><div class="btn-row">${b}</div></div>`;
const table = (cols, rows) => `<div class="card"><div class="table-container"><table><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
const act = (a, id, label, cls = 'btn-secondary') => `<button class="btn btn-sm ${cls}" data-act="${a}" data-id="${esc(id)}">${label}</button>`;

function toast(m) { const t = document.getElementById('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2400); }
function dialog(title, body, submit, onSubmit) {
  const d = document.getElementById('dlg');
  d.innerHTML = `<h2>${title}</h2><form>${body}<div class="btn-row"><button class="btn btn-primary">${submit}</button><button type="button" class="btn btn-secondary" data-close>Cancel</button></div></form>`;
  d.querySelector('[data-close]').onclick = () => d.close();
  d.querySelector('form').onsubmit = e => { e.preventDefault(); if (onSubmit(Object.fromEntries(new FormData(e.target))) !== false) d.close(); };
  d.showModal();
}

/* cfg: {role, label, userName(), nav:[[route,label,icon]], views:{route:fn(arg)}, actions:{name:fn(id,el)}} */
function startPanel(cfg) {
  const links = () => cfg.nav.map(([r, l, i]) => `<a href="#${r}" data-r="${r}">${icon(i)}${l}</a>`).join('');
  const logo = `<a href="#${cfg.nav[0][0]}" class="logo"><div class="logo-icon">${icon('cup')}</div>${APP_NAME}<span class="brand-sub">${cfg.label}</span></a>`;
  document.body.innerHTML = `
  <div class="mobile-menu-overlay"></div>
  <div class="mobile-menu"><div class="mobile-menu-header">${logo}<button class="mobile-menu-close" onclick="closeMobileMenu()" aria-label="Close menu">${icon('x')}</button></div>
    <nav class="mobile-menu-nav">${links()}</nav>
    <div class="mobile-menu-footer"><button class="mobile-logout-btn" data-logout>${icon('out')}Logout</button>${themeToggle()}</div></div>
  <div class="app-container"><div class="demo-bar">Demo version: data is saved only in this browser</div>
    <nav class="top-nav"><div class="nav-container"><div class="nav-left">${logo}
      <div class="nav-menu">${cfg.nav.map(([r, l, i]) => `<div class="nav-item"><a href="#${r}" data-r="${r}" class="nav-link">${icon(i)}${l}</a></div>`).join('')}</div></div>
      <div class="nav-right">${themeToggle()}<div class="user-menu"><div class="user-avatar">${esc(cfg.userName()[0])}</div><span class="user-name">${esc(cfg.userName())}</span></div>
      <button class="btn-logout" data-logout aria-label="Logout">${icon('out')}</button>
      <button class="mobile-menu-btn" onclick="toggleMobileMenu()" aria-label="Open menu">${icon('menu')}</button></div></div></nav>
    <main class="main-content" id="main"></main></div>
  <nav class="tabbar" aria-label="Tabs">${links()}</nav>
  <dialog id="dlg"></dialog><div id="toast" role="status"></div>`;
  const render = () => {
    const [r, arg] = (location.hash.slice(1) || cfg.nav[0][0]).split('/');
    const route = cfg.views[r] ? r : cfg.nav[0][0];
    document.querySelectorAll('[data-r]').forEach(a => a.classList.toggle('active', a.dataset.r === (cfg.parent?.[route] || route)));
    document.getElementById('main').innerHTML = cfg.views[route](arg);
  };
  document.addEventListener('click', e => {
    if (e.target.closest('[data-logout]')) { session.clear(cfg.role); location.href = cfg.exit || 'index.html'; return; }
    if (e.target.closest('.mobile-menu-nav a')) closeMobileMenu();
    const b = e.target.closest('[data-act]');
    if (b && cfg.actions[b.dataset.act]) { cfg.actions[b.dataset.act](b.dataset.id, b); }
  });
  document.addEventListener('submit', e => {
    const f = e.target.closest('form[data-form]');
    if (f) { e.preventDefault(); cfg.actions[f.dataset.form](f.dataset.id, f); }
  });
  addEventListener('hashchange', () => { render(); scrollTo(0, 0); });
  addEventListener('storage', e => { if (e.key === KEY) { db = load(); render(); } });
  window.refresh = m => { save(); render(); if (m) toast(m); };
  render();
}
