/* Admin panel: controls organizers */
if (session.get('admin') !== 'admin') location.replace('index.html'); else {
const S = { active: badge('Active','green'), pending: badge('Pending','orange'), blocked: badge('Blocked','red') };
const cnt = (l, o) => db[l].filter(x => x.org === o).length;
const btns = o => `<div class="btn-row">${o.status === 'pending' ? act('activate', o.id, 'Approve', 'btn-primary') : ''}${o.status === 'blocked' ? act('activate', o.id, 'Unblock') : act('block', o.id, 'Block', 'btn-danger')}${act('limit', o.id, 'Set limit')}</div>`;
const list = os => table(['Organizer','Owner','Status','Players','Tournaments','Active limit',''], os.map(o => [`<strong>${esc(o.name)}</strong>`, esc(o.owner), S[o.status], cnt('members', o.id), cnt('tours', o.id), o.maxT, btns(o)]));
startPanel({
  role: 'admin', label: 'Admin', userName: () => 'Admin',
  nav: [['dashboard','Dashboard','home'],['organizers','Organizers','users'],['tournaments','Tournaments','cup']],
  views: {
    dashboard: () => { const p = db.orgs.filter(o => o.status === 'pending'); return head('Admin dashboard', 'All organizers on the platform', '<button class="btn btn-secondary" data-act="reset">Reset demo data</button>') + `<div class="stats-grid">${stat('Active organizers', db.orgs.filter(o => o.status === 'active').length)}${stat('Waiting for approval', p.length)}${stat('Players', db.players.length)}${stat('Live tournaments', db.tours.filter(t => t.status === 'live').length)}</div><h2 class="card-title gap">New organizer requests</h2>` + (p.length ? list(p) : empty('No new requests.')); },
    organizers: () => head('Organizers', 'Approve, block or set limits') + list(db.orgs),
    tournaments: () => head('Tournaments', 'Across all organizers') + (db.tours.length ? table(['Tournament','Organizer','Mode','Start','Status'], db.tours.map(t => [esc(t.name), esc(byId('orgs', t.org).name), esc(t.mode), fmt(t.start), badge(...T_STATUS[t.status])])) : empty('No tournaments yet.'))
  },
  actions: {
    activate(id) { byId('orgs', id).status = 'active'; refresh('Organizer is active'); },
    block(id) { const o = byId('orgs', id); dialog(`Block ${esc(o.name)}?`, '<p class="muted gap">They lose access to their panel, and players stop seeing their tournaments. You can unblock them later.</p>', 'Block', () => { o.status = 'blocked'; refresh('Organizer blocked'); }); },
    limit(id) { const o = byId('orgs', id); dialog(`Limit for ${esc(o.name)}`, `<div class="form-group"><label class="form-label" for="l">Active tournaments allowed</label><input id="l" name="n" type="number" min="0" max="999" class="form-input" required value="${o.maxT}"></div>`, 'Save limit', f => { o.maxT = +f.n; refresh('Limit saved'); }); },
    reset() { dialog('Reset demo data?', '<p class="muted gap">Everything you added in this browser will be deleted.</p>', 'Reset', () => { resetDemo(); refresh('Demo data reset'); }); }
  }
});
}
