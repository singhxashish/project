/* Shared layout for every organizer page: header, tabs, links, forms, messages */
const SELF = new URL(document.currentScript.src), BASE = new URL('../', SELF), VER = SELF.searchParams.get('v');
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
  eye:'<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',
  pencil:'<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>',
  cancel:'<circle cx="12" cy="12" r="9"/><path d="M15 9l-6 6M9 9l6 6"/>',
  trash:'<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5"/>',
  host:'<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 11l2 2 4-4"/>',
  tick:'<path d="M5 12l5 5 9-10"/>',
  swap:'<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>',
  gift:'<path d="M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9S8 9 7 7s1-4 3-3 2 5 2 5M12 9s4 0 5-2-1-4-3-3-2 5-2 5"/>',
  person:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  cog:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/><circle cx="12" cy="12" r="7"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5L5 20"/>',
  horn:'<path d="M3 10v4h4l9 5V5l-9 5H3zM19.5 9a4 4 0 0 1 0 6M7 14l1 6h3l-1-4.5"/>',
  film:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M10 9l5 3-5 3z"/>',
  share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.6l6.8-4M8.6 13.4l6.8 4"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"/>',
  page:'<path d="M6 2h8l5 5v15H6zM14 2v5h5M9 13h7M9 17h7"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>', x:'<path d="M18 6 6 18M6 6l12 12"/>'
};
const icon = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${I[n]}</svg>`;

const TABS = [['dashboard', 'Dashboard', 'home'], ['users', 'Users', 'users'], ['hosts', 'Hosts', 'host'], ['games', 'Games', 'pad'], ['modes', 'Modes', 'gear'], ['tournaments', 'Tournaments', 'cup'], ['transactions', 'Transactions', 'swap'], ['redemptions', 'Redemptions', 'gift'], ['referrals', 'Referrals', 'share'], ['banners', 'Banners', 'image'], ['highlights', 'Highlights', 'film'], ['announcements', 'Announcements', 'horn'], ['faqs', 'FAQs', 'help'], ['pages', 'Pages', 'page'], ['settings', 'Settings', 'cog'], ['profile', 'Profile', 'person']];

/* ---- links: always carry ?v= so a new version is never served from cache ---- */
function url(path, params = {}) { const u = new URL(path, BASE); Object.entries({ ...params, v: VER }).forEach(([k, v]) => v && u.searchParams.set(k, v)); return u.href; }
const param = n => new URLSearchParams(location.search).get(n);
/* Nothing is saved, so a page for a record made just now would be empty: go to that section's list instead. */
function go(path, params = {}) {
  if (changed) { if (['id', 'game', 'entry'].some(k => params[k] && !SAMPLE_IDS.has(params[k]))) { path = path.split('/')[0] + '/index.html'; params = {}; } params = { ...params, unsaved: 1 }; }
  location.href = url(path, params);
}

/* ---- signed-in organizer: only its own records are reachable ---- */
const ME = 'o1'; // sample organizer until real login exists
const my = l => db[l].filter(x => x.org === ME);
const mine = (l, id) => my(l).find(x => x.id === id);
const drop = (l, id) => { db[l] = db[l].filter(x => !(x.org === ME && x.id === id)); };
const entriesOf = t => my('entries').filter(e => e.tour === t);
// token values live on the tournament; 0 or '' means that kind is off
const tokensOf = (t, e) => (e.rank > 0 ? +t.placeTokens.split(',')[e.rank - 1] || 0 : 0) + e.kills * t.killTokens;
// everything a user has earned in completed tournaments
const userTokens = id => my('entries').filter(e => e.users.includes(id)).reduce((n, e) => { const t = mine('tours', e.tour); return n + (t.status === 'done' ? tokensOf(t, e) : 0); }, 0);
const amountOf = x => x.unit === 'inr' ? `₹${x.amount.toLocaleString('en-IN')}` : `${x.type === 'redeem' ? '-' : '+'}${x.amount.toLocaleString('en-IN')} tokens`;
// earned tokens still free to redeem
const settingsOf = () => my('settings')[0];
const rupees = tokens => '₹' + (tokens * settingsOf().tokenValue).toLocaleString('en-IN', { maximumFractionDigits: 2 });
// a typed web link as a full https link; '' stays '', anything that is not a real link gives null
const webLink = v => { v = v.trim(); if (!v) return ''; if (!/^[a-z][a-z0-9+.-]*:/i.test(v)) v = 'https://' + v; try { const u = new URL(v); return /^https?:$/.test(u.protocol) && u.hostname.includes('.') ? u.href : null; } catch (e) { return null; } };
const freeTokens = id => userTokens(id) - my('redemptions').filter(r => r.user === id && r.status === 'approved').reduce((n, r) => n + r.tokens, 0);
const hasTokens = t => !!(t.killTokens || t.placeTokens);
const namesOf = e => e.users.map(u => esc(mine('users', u).name)).join(', ');

/* ---- small html helpers ---- */
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const themeToggle = () => `<div class="theme-toggle"><button class="theme-btn theme-btn-snow" onclick="setTheme('snow')" aria-label="Light mode">${icon('sun')}</button><button class="theme-btn theme-btn-carbon" onclick="setTheme('carbon')" aria-label="Dark mode">${icon('moon')}</button></div>`;
const link = (path, params, label, cls = 'btn-secondary') => `<a class="btn btn-sm ${cls}" href="${esc(url(path, params))}">${label}</a>`;
const act = (a, label, cls = 'btn-secondary') => `<button type="button" class="btn btn-sm ${cls}" data-act="${a}">${label}</button>`;
const iconLink = (path, params, name, label) => `<a class="icon-btn" href="${esc(url(path, params))}" title="${label}" aria-label="${esc(label)}">${icon(name)}</a>`;
const iconAct = (a, id, name, label) => `<button type="button" class="icon-btn danger" data-act="${a}" data-id="${esc(id)}" title="${label}" aria-label="${label}">${icon(name)}</button>`;
const empty = t => `<div class="card empty"><p>${t}</p></div>`;
const stat = (label, value) => `<div class="stat-card"><div class="stat-label">${label}</div><div class="stat-value num">${value}</div></div>`;
const table = (cols, rows) => `<div class="card list"><div class="table-container"><table><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
const info = rows => `<dl class="card kv gap">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
const filters = items => `<nav class="filters" aria-label="Filter">${items.map(([path, params, label, on]) => `<a href="${esc(url(path, params))}"${on ? ' class="active" aria-current="page"' : ''}>${label}</a>`).join('')}</nav>`;
const search = ph => `<input class="form-input gap" type="search" data-search placeholder="${ph}" aria-label="${ph}"><p class="muted gap" id="none" hidden>No results found.</p>`;
const field = (n, l, v, x = '') => `<div class="form-group"><label class="form-label" for="f-${n}">${l}</label><input id="f-${n}" name="${n}" class="form-input" value="${esc(v)}" ${x}></div>`;
const textarea = (n, l, v, x = '') => `<div class="form-group"><label class="form-label" for="f-${n}">${l}</label><textarea id="f-${n}" name="${n}" class="form-input" rows="7" ${x}>\n${esc(v)}</textarea></div>`;
const options = (list, v) => list.map(([id, l]) => `<option value="${esc(id)}"${id === v ? ' selected' : ''}>${esc(l)}</option>`).join('');
const select = (n, l, list, v) => `<div class="form-group"><label class="form-label" for="f-${n}">${l}</label><select id="f-${n}" name="${n}" class="form-input">${options(list, v)}</select></div>`;
/* password box: plain text input with hidden letters, so the browser does not offer to save it */
const passField = (n, l, x = '') => `<div class="form-group"><label class="form-label" for="f-${n}">${l}</label><div class="pass-row"><input id="f-${n}" name="${n}" class="form-input secret" maxlength="64" autocomplete="off" autocapitalize="none" spellcheck="false" ${x}><button type="button" class="icon-btn" data-show-pass="f-${n}" title="Show password" aria-label="Show password" aria-pressed="false">${icon('eye')}</button></div></div>`;
document.addEventListener('click', e => { const b = e.target.closest('[data-show-pass]'); if (!b) return; const show = !document.getElementById(b.dataset.showPass).classList.toggle('secret'); b.setAttribute('aria-pressed', show); b.title = show ? 'Hide password' : 'Show password'; b.setAttribute('aria-label', b.title); });
const cut = (t, n = 80) => esc(t.length > n ? t.slice(0, n).trimEnd() + '...' : t);
const onDelete = (list, name) => onAct({ del(b) { const x = mine(list, b.dataset.id); confirmDelete(name(x), 'This cannot be undone.', () => { drop(list, x.id); save(); go(list + '/index.html'); }); } });
/* image box: put imageField in the form, then call bindImage(name, current); it returns a function giving the chosen image */
const imageField = (n, l, note) => `<div class="form-group"><span class="form-label" id="${n}-label">${l}</span><div id="${n}-view"></div><input type="file" id="${n}-file" accept="image/jpeg,image/png" hidden>
  <div class="btn-row"><button type="button" class="btn btn-sm btn-secondary" id="${n}-pick" aria-describedby="${n}-label"></button><button type="button" class="btn btn-sm btn-danger" id="${n}-del">Remove</button></div><p class="muted img-note">${note}</p></div>`;
function bindImage(n, image = '') {
  const q = x => document.getElementById(`${n}-${x}`), file = q('file');
  const draw = () => { q('view').innerHTML = image ? picture(image, q('label').textContent) : ''; q('pick').textContent = image ? 'Change image' : 'Choose image'; q('del').hidden = !image; };
  q('pick').onclick = () => file.click(); q('del').onclick = () => { image = ''; draw(); };
  file.onchange = () => { const x = file.files[0]; file.value = ''; if (!x) return;
    if (!['image/jpeg', 'image/png'].includes(x.type)) return toast('Choose a JPG or PNG image');
    if (x.size > 2 * 1024 * 1024) return toast('The image must be 2 MB or smaller');
    if (image.startsWith('blob:')) URL.revokeObjectURL(image); image = URL.createObjectURL(x); draw(); };
  draw(); return () => image;
}
/* page text to html: "## " heading, "- " list, **bold**. Everything is escaped first, so typed html never runs. */
function richText(text) {
  const bold = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  return text.split(/\n{2,}/).map(part => { let html = '', list = [], para = [];
    const flush = () => { if (list.length) html += `<ul>${list.map(x => `<li>${bold(x)}</li>`).join('')}</ul>`; if (para.length) html += `<p>${para.map(bold).join('<br>')}</p>`; list = []; para = []; };
    part.split('\n').forEach(l => { if (/^##\s+/.test(l)) { flush(); html += `<h2>${bold(l.replace(/^##\s+/, ''))}</h2>`; } else if (/^-\s+/.test(l)) { if (para.length) flush(); list.push(l.replace(/^-\s+/, '')); } else if (l.trim()) { if (list.length) flush(); para.push(l); } });
    flush(); return html; }).join('');
}
const switchRow = (id, label, on) => `<div class="switch-row"><span class="form-label" id="${id}-label">${label}</span><label class="toggle"><input type="checkbox" id="${id}" name="${id}" aria-labelledby="${id}-label"${on ? ' checked' : ''}><span class="toggle-slider"></span></label></div>`;
const picture = (src, alt, cls = '') => `<img class="pic ${cls}" src="${esc(src.startsWith('blob:') ? src : url(src))}" alt="${esc(alt)}">`;
const form = (body, submit, cancel) => `<form class="card form-page" id="form">${body}<div class="btn-row"><button class="btn btn-primary">${submit}</button><a class="btn btn-secondary" href="${esc(cancel)}">Cancel</a></div></form>`;
const onForm = fn => { document.getElementById('form').onsubmit = e => { e.preventDefault(); fn(Object.fromEntries(new FormData(e.target)), e.target); }; };
const onAct = map => document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && map[b.dataset.act]) map[b.dataset.act](b); });

function toast(m) { const t = document.getElementById('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600); }
const confirmDelete = (name, note, fn) => confirmBox(`Delete ${esc(name)}?`, note, 'Delete', 'Cancel', fn);
/* organizer's decision on a redemption; `then` opens the next page */
function decideRedemption(r, approve, then) {
  if (r.status !== 'pending') return toast('This request is already decided');
  const u = mine('users', r.user), name = esc(u?.name ?? 'Deleted user'), tokens = plural(r.tokens, 'token');
  if (approve && !u) return toast('This user no longer exists');
  if (approve && freeTokens(r.user) < r.tokens) return toast(`Not enough tokens. ${u.name} has ${freeTokens(r.user)} left.`);
  // what the organizer must enter to approve: UPI payment reference, or the Google Play code
  const proof = r.method === 'upi'
    ? field('proof', 'UPI reference number (UTR)', '', 'required inputmode="numeric" maxlength="12" pattern="[0-9]{12}" title="12 digits" placeholder="12 digits" autocomplete="off"')
    : field('proof', `Google Play code of ${rupees(r.tokens)}`, '', 'required maxlength="24" pattern="[A-Za-z0-9\\-]{16,24}" title="16 to 24 letters and numbers" autocomplete="off" autocapitalize="characters"');
  confirmBox(approve ? `Approve ${tokens}?` : `Reject ${tokens}?`, approve ? `${r.method === 'upi' ? `Pay <strong>${rupees(r.tokens)}</strong> to ${name} on UPI ID <strong>${esc(r.upi)}</strong> first. ` : ''}${tokens} will be taken from ${name}. This cannot be undone.</p>${proof}<p>` : `${name} keeps the tokens. This cannot be undone.</p>${field('reason', 'Reason for rejecting', '', 'required maxlength="200" placeholder="e.g. Wrong UPI ID" autocomplete="off"')}<p>`, approve ? 'Approve' : 'Reject', 'Go back', () => {
    if (approve) {
      const el = document.getElementById('f-proof'), key = r.method === 'upi' ? 'ref' : 'code', v = el.value.trim().toUpperCase();
      el.setCustomValidity(v && my('redemptions').some(x => x !== r && x[key] === v) ? 'Already used for another redemption' : ''); // one payment or code, one request
      el.oninput = () => el.setCustomValidity('');
      if (!el.reportValidity()) return;
      r[key] = v;
    }
    if (!approve) {
      const el = document.getElementById('f-reason'); el.value = el.value.trim();
      if (!el.reportValidity()) return;
      r.reason = el.value;
    }
    r.status = approve ? 'approved' : 'rejected'; r.decidedAt = new Date().toISOString();
    if (approve) db.txns.push({ id: uid(), no: Math.max(...db.txns.map(x => x.no), 5000) + 1, org: ME, user: r.user, type: 'redeem', tour: '', amount: r.tokens, unit: 'tokens', at: r.decidedAt, status: 'done' });
    save(); then();
  }, approve ? 'btn-primary' : 'btn-danger');
}
function confirmBox(title, note, yes, no, fn, cls = 'btn-danger') {
  const d = document.getElementById('dlg');
  d.innerHTML = `<h2>${title}</h2><p class="muted gap">${note}</p><div class="btn-row"><button class="btn ${cls}" data-yes>${yes}</button><button class="btn btn-secondary" data-no>${no}</button></div>`;
  d.querySelector('[data-no]').onclick = () => d.close(); d.querySelector('[data-yes]').onclick = fn; d.showModal();
}

/* ---- own dropdown: the real <select> stays hidden inside and keeps the value ---- */
function customSelect(sel) {
  const box = document.createElement('div'), id = sel.id; box.className = 'cs';
  sel.before(box); sel.hidden = true;
  box.innerHTML = `<button type="button" class="form-input cs-btn" id="${id}-btn" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="${id}-list"><span></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>
    <div class="cs-panel" hidden><input type="text" class="form-input cs-search" placeholder="Search" aria-label="Search options" autocomplete="off" aria-controls="${id}-list"><ul class="cs-list" id="${id}-list" role="listbox"></ul></div>`;
  box.append(sel);
  const btn = box.querySelector('button'), panel = box.querySelector('.cs-panel'), find = box.querySelector('input'), list = box.querySelector('ul');
  const lab = document.querySelector(`label[for="${id}"]`); if (lab) { lab.htmlFor = btn.id; list.setAttribute('aria-label', lab.textContent); } else if (sel.getAttribute('aria-label')) [btn, list].forEach(x => x.setAttribute('aria-label', sel.getAttribute('aria-label')));
  let at = -1;
  const items = () => [...list.children].filter(li => !li.hidden);
  const sync = () => { btn.firstElementChild.textContent = sel.selectedOptions[0]?.text ?? ''; btn.classList.toggle('cs-none', !sel.value); btn.disabled = sel.disabled; };
  const mark = i => { const a = items(); at = Math.max(0, Math.min(i, a.length - 1)); [...list.children].forEach(li => li.classList.remove('on')); const li = a[at]; if (li) { li.classList.add('on'); list.scrollTop = Math.max(Math.min(list.scrollTop, li.offsetTop), li.offsetTop + li.offsetHeight - list.clientHeight); } [btn, find].forEach(x => li ? x.setAttribute('aria-activedescendant', li.id) : x.removeAttribute('aria-activedescendant')); };
  const close = focus => { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); if (focus) btn.focus(); };
  const open = () => {
    list.innerHTML = [...sel.options].map((o, i) => `<li role="option" id="${id}-o${i}" data-i="${i}" aria-selected="${o.selected}">${esc(o.text)}</li>`).join('');
    find.value = ''; find.hidden = sel.options.length <= 8; panel.hidden = false; btn.setAttribute('aria-expanded', 'true');
    const r = btn.getBoundingClientRect();
    panel.classList.toggle('up', innerHeight - r.bottom < panel.offsetHeight + 8 && r.top > panel.offsetHeight + 8);
    mark(sel.selectedIndex); if (!find.hidden) find.focus();
  };
  const pick = li => { if (!li) return; const i = +li.dataset.i, diff = i !== sel.selectedIndex; sel.selectedIndex = i; sync(); close(true); if (diff) sel.dispatchEvent(new Event('change', { bubbles: true })); };
  btn.onclick = () => panel.hidden ? open() : close();
  list.onmousedown = e => e.preventDefault();
  list.onclick = e => pick(e.target.closest('li'));
  find.oninput = () => { const q = find.value.trim().toLowerCase(); [...list.children].forEach(li => { li.hidden = !li.textContent.toLowerCase().includes(q); }); mark(0); };
  box.onkeydown = e => {
    const shut = panel.hidden, k = e.key;
    if (shut) { if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); open(); } return; }
    if (k === 'Escape') close(true); else if (k === 'ArrowDown') mark(at + 1); else if (k === 'ArrowUp') mark(at - 1);
    else if (k === 'Enter' || (k === ' ' && e.target === btn)) pick(items()[at]); else return;
    e.preventDefault();
  };
  box.addEventListener('focusout', e => { if (e.relatedTarget && !box.contains(e.relatedTarget)) close(); });
  document.addEventListener('pointerdown', e => { if (!box.contains(e.target)) close(); });
  new MutationObserver(sync).observe(sel, { childList: true, attributes: true, attributeFilter: ['disabled'] });
  sync();
}

/* ---- draw a page: {tab, title, sub, back:[href,label], buttons, body} ---- */
function page({ tab, title, sub = '', back, buttons = '', body }) {
  const org = byId('orgs', ME), home = esc(url('dashboard.html'));
  const links = cls => TABS.map(([t, l, i]) => `<a href="${esc(url(['dashboard', 'settings', 'profile'].includes(t) ? t + '.html' : t + '/index.html'))}" class="${cls}${t === tab ? ' active' : ''}"${t === tab ? ' aria-current="page"' : ''}>${icon(i)}${l}</a>`);
  const logo = `<a href="${home}" class="logo"><div class="logo-icon">${icon('cup')}</div>${APP_NAME}<span class="brand-sub">Organizer</span></a>`;
  document.title = `${title} - ${APP_NAME}`;
  document.body.innerHTML = `
  <div class="mobile-menu-overlay"></div>
  <div class="mobile-menu"><div class="mobile-menu-header">${logo}<button class="mobile-menu-close" onclick="closeMobileMenu()" aria-label="Close menu">${icon('x')}</button></div>
    <nav class="mobile-menu-nav" aria-label="Menu">${links('').join('')}</nav>
    <div class="mobile-menu-footer"><button class="mobile-logout-btn" data-logout>${icon('out')}Logout</button>${themeToggle()}<p class="muted menu-note">Demo: changes are not saved</p></div></div>
  <div class="app-container">
    <header class="top-nav"><div class="nav-container"><div class="nav-left">${logo}</div>
      <div class="nav-right"><a class="user-menu" href="${esc(url('profile.html'))}" aria-label="Profile: ${esc(org.name)}"><span class="user-avatar">${org.logo ? `<img src="${esc(org.logo)}" alt="">` : esc(org.name[0])}</span><span class="user-name">${esc(org.name)}</span></a>
      <button class="mobile-menu-btn" onclick="toggleMobileMenu()" aria-label="Open menu">${icon('menu')}</button></div></div></header>
    <main class="main-content" id="main">${back ? `<a class="back" href="${esc(back[0])}">&larr; ${back[1]}</a>` : ''}
      <div class="head-row"><div><h1 class="greeting">${title}</h1><p class="greeting-sub">${sub}</p></div><div class="btn-row">${buttons}</div></div>${body}</main></div>
  <dialog id="dlg"></dialog><div id="toast" role="status"></div>`;
  document.querySelectorAll('#main select').forEach(customSelect);
  if (param('unsaved')) { toast('Demo: this change was not saved'); const u = new URL(location); u.searchParams.delete('unsaved'); history.replaceState(null, '', u); }
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMobileMenu(); });
const notFound = (tab, what) => page({ tab, title: `${what} not found`, back: [url(tab + '/index.html'), 'Back to list'], body: empty('It may have been deleted.') });
document.addEventListener('click', e => { if (e.target.closest('[data-logout]')) { location.href = url('login.html'); } });
/* visible words of a row, without dropdown options and buttons */
const rowText = r => { const c = r.cloneNode(true); c.querySelectorAll('.cs, select, button').forEach(x => x.remove()); return c.textContent.toLowerCase(); };
document.addEventListener('input', e => { if (!e.target.matches('[data-search]')) return; const q = e.target.value.trim().toLowerCase(); document.querySelectorAll('#main tbody tr, #main [data-row]').forEach(r => { r.hidden = !rowText(r).includes(q); });
  const none = document.getElementById('none'); if (none) none.hidden = !!document.querySelector('#main tbody tr:not([hidden])'); });
/* tapping anywhere on a list row opens it */
document.addEventListener('click', e => { const a = !e.target.closest('a, button, input') && e.target.closest('.list tr')?.querySelector('a.rowlink'); if (a) a.click(); });
