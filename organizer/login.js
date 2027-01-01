/* Organizer login. DEMO: no password yet, real login comes with the backend. */
const box = document.getElementById('box'), sub = document.getElementById('sub');
document.querySelectorAll('.app-name').forEach(e => e.textContent = APP_NAME);
const open_ = id => { session.set('organizer', id); location.href = 'index.html'; };
const field = (n, l) => `<div class="form-group"><label class="form-label" for="${n}">${l}</label><input id="${n}" name="${n}" class="form-input" required maxlength="40"></div>`;
const STATUS = { active: 'Active', pending: 'Waiting for approval', blocked: 'Blocked' };
function signIn() {
  sub.textContent = 'Choose your organization';
  box.innerHTML = db.orgs.map(o => `<button class="pick" data-org="${esc(o.id)}"><strong>${esc(o.name)}</strong><span class="muted">${STATUS[o.status]}</span></button>`).join('') + '<p class="login-footer gap">New here? <a href="#new">Create an organization</a></p>';
}
function signUp() {
  sub.textContent = 'The admin approves new organizations';
  box.innerHTML = `<form class="login-form">${field('name', 'Organization name')}${field('owner', 'Your name')}<button class="btn btn-primary">Create organization</button></form><p class="login-footer gap">Already have one? <a href="#">Sign in</a></p>`;
}
const route = () => location.hash === '#new' ? signUp() : signIn();
box.addEventListener('click', e => { const o = e.target.closest('[data-org]'); if (o) open_(o.dataset.org); });
box.addEventListener('submit', e => { e.preventDefault(); const f = e.target.elements, name = f.name.value.trim(), owner = f.owner.value.trim(); if (!name || !owner) return;
  const id = uid(); db.orgs.push({ id, name, owner, code: newCode(), status: 'pending', maxT: 3, about: '', autoApprove: false, killPts: 1, places: '12,9,8,7,6,5,4,3,2,1' }); save(); open_(id); });
addEventListener('hashchange', route); route();
