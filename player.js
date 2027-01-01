/* Player panel: sees only tournaments of organizers they have joined */
const ME = session.get('player');
if (!byId('players', ME)) location.replace('index.html'); else {
const me = () => byId('players', ME);
const mine = () => db.members.filter(m => m.player === ME && m.status === 'active' && byId('orgs', m.org)?.status === 'active').map(m => byId('orgs', m.org));
const tours = () => db.tours.filter(t => mine().some(o => o.id === t.org)).sort((a, b) => a.start.localeCompare(b.start));
const reg = id => db.regs.find(r => r.tour === id && r.player === ME);
const joinBtn = `<button class="btn btn-primary" data-act="joinOrg">Join an organizer</button>`;
const card = t => { const r = reg(t.id), n = db.regs.filter(x => x.tour === t.id && x.status === 'approved').length; let b = '';
  if (r?.status === 'approved' && t.status !== 'done') b = t.released ? `<div class="room">Room ID: <b>${esc(t.room)}</b><br>Password: <b>${esc(t.pass) || 'None'}</b></div>` : `<div class="room">You are in. Room details will appear here.</div>`;
  else if (r?.status === 'pending') b = badge('Waiting for approval','orange'); else if (r?.status === 'rejected') b = badge('Not approved','red');
  else if (t.status === 'open') b = n >= t.slots ? badge('Full','red') : act('register', t.id, 'Register', 'btn-primary');
  return `<div class="card tcard"><div class="thead"><h3>${esc(t.name)}</h3>${badge(...T_STATUS[t.status])}</div><p class="tmeta">${esc(byId('orgs', t.org).name)}<br>${esc(t.game)}, ${esc(t.mode)}, ${esc(t.map)}<br>${fmt(t.start)}</p><p class="tmeta num">${n} of ${t.slots} slots filled</p><div>${b}</div></div>`; };
startPanel({
  role: 'player', label: 'Player', userName: () => me().name,
  nav: [['tournaments','Tournaments','cup'],['matches','My matches','home'],['results','Results','chart'],['organizers','Organizers','users']],
  views: {
    tournaments: () => { const ts = tours().filter(t => t.status !== 'done'); return head('Tournaments', 'From the organizers you have joined', joinBtn) + (ts.length ? `<div class="tgrid">${ts.map(card).join('')}</div>` : empty('Nothing here yet. Join an organizer with their code.')); },
    matches: () => { const ts = tours().filter(t => t.status !== 'done' && reg(t.id)); return head('My matches', 'Tournaments you have registered for') + (ts.length ? `<div class="tgrid">${ts.map(card).join('')}</div>` : empty('You have not registered for a tournament yet.')); },
    results: () => { const ts = tours().filter(t => t.status === 'done' && reg(t.id)?.status === 'approved'); return head('Results', 'Your finished matches') + (ts.length ? table(['Tournament','Organizer','Rank','Kills','Points'], ts.map(t => { const r = reg(t.id), o = byId('orgs', t.org); return [esc(t.name), esc(o.name), r.rank || '-', r.kills, `<strong>${pointsOf(o, r)}</strong>`]; })) : empty('Results appear here after your matches finish.')); },
    organizers: () => head('Organizers', 'Organizers you play with', joinBtn) + (mine().length ? `<div class="tgrid">${mine().map(o => `<div class="card tcard"><h3>${esc(o.name)}</h3><p class="tmeta">${esc(o.about) || 'No description yet.'}</p></div>`).join('')}</div>` : empty('You have not joined an organizer yet.'))
  },
  actions: {
    joinOrg() { dialog('Join an organizer', `<div class="form-group"><label class="form-label" for="c">Join code</label><input id="c" name="code" class="form-input code" required maxlength="10" autocomplete="off"></div>`, 'Join', f => {
      const o = db.orgs.find(o => o.code === f.code.trim().toUpperCase() && o.status === 'active'); if (!o) { toast('No organizer found with this code'); return false; }
      const m = db.members.find(m => m.org === o.id && m.player === ME); if (m) { toast(m.status === 'blocked' ? 'This organizer has blocked you' : 'You have already joined'); return false; }
      db.members.push({ org: o.id, player: ME, status: 'active' }); refresh('Joined ' + o.name); }); },
    register(id) { const t = tours().find(t => t.id === id); if (!t || t.status !== 'open' || reg(id)) return; const o = byId('orgs', t.org);
      const go = team => { const full = db.regs.filter(r => r.tour === id && r.status === 'approved').length >= t.slots; if (full) return toast('All slots are full'); db.regs.push({ id: uid(), tour: id, player: ME, team, status: o.autoApprove ? 'approved' : 'pending', kills: 0, rank: 0 }); refresh(o.autoApprove ? 'You are in' : 'Sent to the organizer'); };
      if (t.mode === 'Solo') return go(''); dialog('Register your team', `<div class="form-group"><label class="form-label" for="tn">Team name</label><input id="tn" name="team" class="form-input" required maxlength="30"></div>`, 'Register', f => go(f.team.trim())); }
  }
});
}
