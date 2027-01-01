const box = document.getElementById('box'), sub = document.getElementById('sub');
document.querySelectorAll('.app-name').forEach(e => e.textContent = APP_NAME);
const go = (role, id) => { session.set(role, id); location.href = role + '.html'; };
const back = '<button type="button" class="back" data-go="home">Back</button>';
const field = (n, l, x = '') => `<div class="form-group"><label class="form-label" for="${n}">${l}</label><input id="${n}" name="${n}" class="form-input" required maxlength="40" ${x}></div>`;
const pages = {
  home() { sub.textContent = 'Choose how you want to continue'; box.innerHTML = `<button class="pick" data-go="organizer"><strong>Organizer</strong><span class="muted">Run tournaments and manage your players</span></button><button class="pick" data-go="player"><strong>Player</strong><span class="muted">Join tournaments and see results</span></button><button class="pick" data-go="admin"><strong>Admin</strong><span class="muted">Control organizers</span></button>`; },
  organizer() { location.href = 'organizer/login.html'; },
  player() { sub.textContent = 'Open a demo player or create one'; box.innerHTML = back + `<div class="form-group"><label class="form-label" for="pl">Player</label><select id="pl" class="form-input">${db.players.map(p => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}</select></div><div class="login-form"><button class="btn btn-primary" data-open>Open player panel</button></div><div class="login-divider"><span>or</span></div><form class="login-form" data-new="player">${field('name','In-game name')}${field('guid','Game UID','inputmode="numeric" pattern="[0-9]{5,15}" title="5 to 15 digits"')}<button class="btn btn-secondary">Create player</button></form>`; },
  admin() { go('admin', 'admin'); }
};
box.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) pages[g.dataset.go](); else if (e.target.closest('[data-open]')) go('player', document.getElementById('pl').value); });
box.addEventListener('submit', e => { e.preventDefault(); const f = e.target, id = uid(), name = f.elements.name.value.trim(); if (!name) return;
  db.players.push({ id, name, uid: f.elements.guid.value }); save(); go('player', id); });
pages.home();
