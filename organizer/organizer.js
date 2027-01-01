/* Organizer panel: sees and controls only its own players, tournaments and setup */
const ME = session.get('organizer');
if (!byId('orgs', ME)) location.replace('login.html'); else {
const org = () => byId('orgs', ME);
const myTours = () => db.tours.filter(t => t.org === ME).sort((a, b) => b.start.localeCompare(a.start));
const myTour = id => myTours().find(t => t.id === id);
const regsOf = id => db.regs.filter(r => r.tour === id);
const myReg = id => { const r = byId('regs', id); return r && myTour(r.tour) ? r : null; };
const activeCount = () => myTours().filter(t => t.status !== 'done').length;
const pname = id => esc(byId('players', id)?.name);
const S = { pending: badge('Pending','orange'), approved: badge('Approved','green'), rejected: badge('Rejected','red') };
const gate = fn => a => org().status === 'active' ? fn(a) : `<div class="notice"><strong>${org().status === 'pending' ? 'Waiting for admin approval' : 'Your account is blocked'}</strong><p class="muted">${org().status === 'pending' ? 'You can create tournaments once the admin approves your account.' : 'Contact the admin to get it unblocked.'}</p></div>`;
const newBtn = `<button class="btn btn-primary" data-act="newTour">New tournament</button>`;
const card = t => { const n = regsOf(t.id).filter(r => r.status === 'approved').length, p = regsOf(t.id).filter(r => r.status === 'pending').length;
  return `<div class="card tcard"><div class="thead"><h3>${esc(t.name)}</h3>${badge(...T_STATUS[t.status])}</div>
  <p class="tmeta">${esc(t.game)}, ${esc(t.mode)}, ${esc(t.map)}<br>${fmt(t.start)}</p><p class="tmeta num">${n} of ${t.slots} slots filled${p ? `, ${p} waiting` : ''}</p>
  <div class="btn-row"><a class="btn btn-sm btn-primary" href="#tournament/${t.id}">Manage</a></div></div>`; };
const tourForm = (t = {}) => { const o = (v, l) => l.map(x => `<option${x === v ? ' selected' : ''}>${x}</option>`).join('');
  const local = t.start ? new Date(new Date(t.start) - new Date(t.start).getTimezoneOffset() * 6e4).toISOString().slice(0, 16) : '';
  return `<div class="form-group"><label class="form-label" for="f1">Tournament name</label><input id="f1" name="name" class="form-input" required maxlength="60" value="${esc(t.name)}"></div>
  <div class="form-2"><div class="form-group"><label class="form-label" for="f2">Game</label><select id="f2" name="game" class="form-input">${o(t.game, ['Free Fire','BGMI','Other'])}</select></div>
  <div class="form-group"><label class="form-label" for="f3">Mode</label><select id="f3" name="mode" class="form-input">${o(t.mode, ['Solo','Duo','Squad'])}</select></div>
  <div class="form-group"><label class="form-label" for="f4">Map</label><input id="f4" name="map" class="form-input" required maxlength="30" value="${esc(t.map || 'Bermuda')}"></div>
  <div class="form-group"><label class="form-label" for="f5">Slots</label><input id="f5" name="slots" type="number" min="2" max="100" class="form-input" required value="${t.slots || 12}"></div></div>
  <div class="form-group"><label class="form-label" for="f6">Start time</label><input id="f6" name="start" type="datetime-local" class="form-input" required value="${local}"></div>`; };
const clean = f => ({ name: f.name.trim(), game: f.game, mode: f.mode, map: f.map.trim(), slots: +f.slots, start: new Date(f.start).toISOString() });

startPanel({
  role: 'organizer', exit: 'login.html', label: 'Organizer', userName: () => org().name,
  nav: [['dashboard','Dashboard','home'],['tournaments','Tournaments','cup'],['players','Players','users'],['leaderboard','Leaderboard','chart'],['setup','Setup','gear']],
  views: {
    dashboard: gate(() => { const ts = myTours(), pend = db.regs.filter(r => r.status === 'pending' && myTour(r.tour));
      return head(esc(org().name), `Players join you with code <span class="code">${esc(org().code)}</span>`, newBtn) +
      `<div class="stats-grid">${stat('Live now', ts.filter(t => t.status === 'live').length)}${stat('Registration open', ts.filter(t => t.status === 'open').length)}${stat('Players', db.members.filter(m => m.org === ME && m.status === 'active').length)}${stat('Waiting for approval', pend.length)}</div>
      <h2 class="card-title gap">Waiting for your approval</h2>` + (pend.length ? table(['Player','Team','Tournament',''], pend.map(r => [pname(r.player), esc(r.team) || '-', esc(myTour(r.tour).name), `<div class="btn-row">${act('approve', r.id, 'Approve', 'btn-primary')}${act('reject', r.id, 'Reject')}</div>`])) : empty('No pending registrations.')); }),
    tournaments: gate(() => head('Tournaments', `<span class="num">${activeCount()} of ${org().maxT}</span> active tournaments used`, newBtn) + (myTours().length ? `<div class="tgrid">${myTours().map(card).join('')}</div>` : empty('No tournaments yet.', newBtn))),
    tournament: gate(id => { const t = myTour(id); if (!t) return empty('Tournament not found.'); const rs = regsOf(id);
      const next = { open: act('goLive', id, 'Start match', 'btn-primary'), live: act('finish', id, 'Finish match', 'btn-primary'), done: '' }[t.status];
      const scoring = t.status !== 'open';
      return `<a class="back" href="#tournaments">Back to tournaments</a>` + head(esc(t.name), `${esc(t.game)}, ${esc(t.mode)}, ${esc(t.map)}, ${fmt(t.start)}`, next + act('editTour', id, 'Edit') + act('delTour', id, 'Delete', 'btn-danger')) +
      (t.status === 'done' ? '' : `<form class="card gap" data-form="room" data-id="${id}"><h3 class="card-title">Room details</h3><p class="muted gap">${t.released ? 'Approved players can see these details.' : 'Hidden from players until you share them.'}</p>
      <div class="form-2"><div class="form-group"><label class="form-label" for="r1">Room ID</label><input id="r1" name="room" class="form-input" required maxlength="30" value="${esc(t.room)}"></div><div class="form-group"><label class="form-label" for="r2">Room password</label><input id="r2" name="pass" class="form-input" maxlength="30" autocomplete="off" value="${esc(t.pass)}"></div></div>
      <div class="btn-row"><button class="btn btn-primary">${t.released ? 'Update' : 'Share with players'}</button>${t.released ? `<button type="button" class="btn btn-secondary" data-act="hideRoom" data-id="${id}">Hide</button>` : ''}</div></form>`) +
      `<h2 class="card-title gap">Registrations and results</h2>` +
      (rs.length ? table(['Player','Team','Status', ...(scoring ? ['Rank','Kills','Points'] : ['Action'])], rs.map(r => { const ok = r.status === 'approved';
        return [pname(r.player), esc(r.team) || '-', S[r.status], ...(scoring ? (ok ? [`<input class="form-input num-input" type="number" min="0" max="${t.slots}" aria-label="Rank" data-score="rank" data-id="${r.id}" value="${r.rank || ''}">`, `<input class="form-input num-input" type="number" min="0" max="99" aria-label="Kills" data-score="kills" data-id="${r.id}" value="${r.kills}">`, `<span class="num">${pointsOf(org(), r)}</span>`] : ['-','-','-']) : [`<div class="btn-row">${ok ? '' : act('approve', r.id, 'Approve', 'btn-primary')}${r.status === 'rejected' ? '' : act('reject', r.id, 'Reject')}</div>`])]; })) : empty('No registrations yet.')); }),
    players: gate(() => { const ms = db.members.filter(m => m.org === ME);
      return head('Players', `New players join with code <span class="code">${esc(org().code)}</span>`) + (ms.length ? table(['Name','Game UID','Status',''], ms.map(m => [pname(m.player), esc(byId('players', m.player).uid), m.status === 'active' ? badge('Active','green') : badge('Blocked','red'), m.status === 'active' ? act('blockP', m.player, 'Block', 'btn-danger') : act('unblockP', m.player, 'Unblock')])) : empty('No players yet. Share your join code.')); }),
    leaderboard: gate(() => { const sum = {}; myTours().filter(t => t.status === 'done').forEach(t => regsOf(t.id).filter(r => r.status === 'approved').forEach(r => { const s = sum[r.player] ||= { m: 0, k: 0, p: 0 }; s.m++; s.k += r.kills; s.p += pointsOf(org(), r); }));
      const rows = Object.entries(sum).sort((a, b) => b[1].p - a[1].p || b[1].k - a[1].k);
      return head('Leaderboard', 'Total points from all finished matches') + (rows.length ? table(['#','Player','Matches','Kills','Points'], rows.map(([p, s], i) => [i + 1, pname(p), s.m, s.k, `<strong>${s.p}</strong>`])) : empty('The leaderboard appears after your first finished match.')); }),
    setup: gate(() => { const o = org(); return head('Setup', 'These settings apply only to your organization') + `<form class="card" data-form="setup">
      <div class="form-group"><label class="form-label" for="s1">Organization name</label><input id="s1" name="name" class="form-input" required maxlength="40" value="${esc(o.name)}"></div>
      <div class="form-group"><label class="form-label" for="s2">About</label><textarea id="s2" name="about" class="form-input" maxlength="300">${esc(o.about)}</textarea></div>
      <div class="form-2"><div class="form-group"><label class="form-label" for="s3">Points per kill</label><input id="s3" name="killPts" type="number" min="0" max="20" class="form-input" required value="${o.killPts}"></div>
      <div class="form-group"><label class="form-label" for="s4">Rank points (1st, 2nd, 3rd...)</label><input id="s4" name="places" class="form-input" required pattern="[0-9]+(\\s*,\\s*[0-9]+)*" title="Numbers separated by commas" value="${esc(o.places)}"></div></div>
      <div class="settings-row gap"><div class="settings-row-info"><div class="settings-row-label">Auto-approve registrations</div><div class="settings-row-desc">Players get a slot without waiting for you</div></div><label class="toggle"><input type="checkbox" name="autoApprove" aria-label="Auto-approve registrations"${o.autoApprove ? ' checked' : ''}><span class="toggle-slider"></span></label></div>
      <div class="btn-row"><button class="btn btn-primary">Save setup</button><button type="button" class="btn btn-secondary" data-act="newCode">Change join code</button></div></form>`; })
  },
  actions: {
    newTour() { if (activeCount() >= org().maxT) return toast('Your limit is full. Ask the admin to increase it.');
      dialog('New tournament', tourForm(), 'Create tournament', f => { const id = uid(); db.tours.push({ id, org: ME, status: 'open', room: '', pass: '', released: false, ...clean(f) }); save(); location.hash = 'tournament/' + id; toast('Tournament created'); }); },
    editTour(id) { const t = myTour(id); dialog('Edit tournament', tourForm(t), 'Save changes', f => { Object.assign(t, clean(f)); refresh('Changes saved'); }); },
    delTour(id) { dialog('Delete this tournament?', '<p class="muted gap">Its registrations and results will also be deleted. This cannot be undone.</p>', 'Delete', () => { if (!myTour(id)) return; db.tours = db.tours.filter(t => t.id !== id); db.regs = db.regs.filter(r => r.tour !== id); save(); location.hash = 'tournaments'; toast('Tournament deleted'); }); },
    goLive(id) { myTour(id).status = 'live'; refresh('Match started'); },
    finish(id) { myTour(id).status = 'done'; refresh('Match finished. Results are on the leaderboard.'); },
    room(id, f) { const t = myTour(id); t.room = f.room.value.trim(); t.pass = f.pass.value.trim(); t.released = true; refresh('Room details shared'); },
    hideRoom(id) { myTour(id).released = false; refresh('Room details hidden'); },
    approve(id) { const r = myReg(id); if (!r) return; const t = myTour(r.tour); if (regsOf(t.id).filter(x => x.status === 'approved').length >= t.slots) return toast('All slots are full'); r.status = 'approved'; refresh('Approved'); },
    reject(id) { const r = myReg(id); if (r) { r.status = 'rejected'; refresh('Rejected'); } },
    blockP(p) { db.members.find(m => m.org === ME && m.player === p).status = 'blocked'; refresh('Player blocked'); },
    unblockP(p) { db.members.find(m => m.org === ME && m.player === p).status = 'active'; refresh('Player unblocked'); },
    newCode() { dialog('Change join code?', '<p class="muted gap">The old code will stop working. Current players stay with you.</p>', 'Change code', () => { org().code = newCode(); refresh('New code: ' + org().code); }); },
    setup(_, f) { Object.assign(org(), { name: f.name.value.trim() || org().name, about: f.about.value.trim(), killPts: +f.killPts.value, places: f.places.value.replace(/\s/g, ''), autoApprove: f.autoApprove.checked }); document.querySelector('.user-name').textContent = org().name; refresh('Setup saved'); }
  }
});
document.addEventListener('change', e => { const k = e.target.dataset?.score; if (!k) return; const r = myReg(e.target.dataset.id); if (!r) return; r[k] = Math.max(0, Math.floor(+e.target.value || 0)); save(); e.target.closest('tr').lastElementChild.innerHTML = `<span class="num">${pointsOf(org(), r)}</span>`; toast('Result saved'); });
}
