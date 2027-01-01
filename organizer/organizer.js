/* Organizer panel: Users, Games, Modes, Tournaments */
const ME = session.get('organizer');
if (!byId('orgs', ME)) location.replace('login.html'); else {
const org = () => byId('orgs', ME);
const my = l => db[l].filter(x => x.org === ME);
const mine = (l, id) => my(l).find(x => x.id === id);
const entriesOf = t => my('entries').filter(e => e.tour === t);
const pts = (m, e) => (e.rank > 0 ? +m.rankPts.split(',')[e.rank - 1] || 0 : 0) + e.kills * m.killPts;
const onOff = x => x.on ? badge('Active', 'green') : badge('Off', 'red');
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const fld = (n, l, v, x = '') => `<div class="form-group"><label class="form-label" for="f-${n}">${l}</label><input id="f-${n}" name="${n}" class="form-input" value="${esc(v)}" ${x}></div>`;
const sel = (n, l, opts, v) => `<div class="form-group"><label class="form-label" for="f-${n}">${l}</label><select id="f-${n}" name="${n}" class="form-input">${opts.map(([id, t]) => `<option value="${esc(id)}"${id === v ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></div>`;
const primary = (a, l) => `<button class="btn btn-primary" data-act="${a}">${l}</button>`;
const search = (ph, n) => n > 5 ? `<input class="form-input gap" type="search" data-search placeholder="${ph}" aria-label="${ph}">` : '';
const confirmDel = (what, note, fn) => dialog(`Delete ${esc(what)}?`, `<p class="muted gap">${note}</p>`, 'Delete', fn);
const drop = (l, id) => { db[l] = db[l].filter(x => !(x.org === ME && x.id === id)); };

/* ---- forms ---- */
function userForm(u) {
  dialog(u ? 'Edit user' : 'Add user', fld('name', 'Name', u?.name, 'required maxlength="40"') + fld('uid', 'Game UID', u?.uid, 'required inputmode="numeric" pattern="[0-9]{5,15}" title="5 to 15 digits"'), u ? 'Save changes' : 'Add user', f => {
    const name = f.name.trim(); if (!name) return false;
    if (my('users').some(x => x.uid === f.uid && x.id !== u?.id)) { toast('A user with this UID already exists'); return false; }
    if (u) Object.assign(u, { name, uid: f.uid }); else db.users.push({ id: uid(), org: ME, name, uid: f.uid, on: true });
    refresh(u ? 'User saved' : 'User added'); });
}
function gameForm(g) {
  dialog(g ? 'Edit game' : 'Add game', fld('name', 'Game name', g?.name, 'required maxlength="40"'), g ? 'Save changes' : 'Add game', f => {
    const name = f.name.trim(); if (!name) return false;
    if (my('games').some(x => x.name.toLowerCase() === name.toLowerCase() && x.id !== g?.id)) { toast('This game already exists'); return false; }
    if (g) g.name = name; else db.games.push({ id: uid(), org: ME, name, on: true });
    refresh(g ? 'Game saved' : 'Game added. Now add its modes.'); });
}
function modeForm(m) {
  if (!my('games').length) return toast('Add a game first');
  dialog(m ? 'Edit mode' : 'Add mode', sel('game', 'Game', my('games').map(g => [g.id, g.name]), m?.game) + fld('name', 'Mode name', m?.name, 'required maxlength="40" placeholder="Solo, Duo, Squad, Clash Squad"') +
    `<div class="form-2">${fld('size', 'Players per team', m?.size ?? 4, 'type="number" required min="1" max="10"')}${fld('slots', 'Teams (slots)', m?.slots ?? 12, 'type="number" required min="2" max="100"')}</div>` +
    fld('maps', 'Maps, separated by commas', m?.maps ?? 'Bermuda', 'required maxlength="200"') +
    `<div class="form-2">${fld('killPts', 'Points per kill', m?.killPts ?? 1, 'type="number" required min="0" max="50"')}${fld('rankPts', 'Rank points (1st, 2nd...)', m?.rankPts ?? RANK_PTS, 'required pattern="[0-9]+(\\s*,\\s*[0-9]+)*" title="Numbers separated by commas"')}</div>`, m ? 'Save changes' : 'Add mode', f => {
    const name = f.name.trim(), maps = f.maps.split(',').map(x => x.trim()).filter(Boolean).join(', '); if (!name || !maps) return false;
    if (m && (f.game !== m.game || +f.size !== m.size) && my('tours').some(t => t.mode === m.id)) { toast('Game and team size cannot change while tournaments use this mode'); return false; }
    const v = { game: f.game, name, size: +f.size, slots: +f.slots, maps, killPts: +f.killPts, rankPts: f.rankPts.replace(/\s/g, '') };
    if (m) Object.assign(m, v); else db.modes.push({ id: uid(), org: ME, on: true, ...v });
    refresh(m ? 'Mode saved' : 'Mode added'); });
}
function tourForm(t) {
  const modes = my('modes').filter(m => m.on && mine('games', m.game)?.on || m.id === t?.mode);
  const games = my('games').filter(g => modes.some(m => m.game === g.id));
  if (!games.length) return toast('Add a game and a mode first');
  const local = t ? new Date(new Date(t.start) - new Date(t.start).getTimezoneOffset() * 6e4).toISOString().slice(0, 16) : '';
  const locked = t && entriesOf(t.id).length; // teams already added: game and mode stay fixed
  const g0 = t?.game ?? games[0].id;
  dialog(t ? 'Edit tournament' : 'Create tournament', fld('name', 'Tournament name', t?.name, 'required maxlength="60"') + `<div class="form-2">${sel('game', 'Game', games.map(g => [g.id, g.name]), g0)}${sel('mode', 'Mode', [], '')}${sel('map', 'Map', [], '')}${fld('slots', 'Teams (slots)', t?.slots, 'type="number" required min="2" max="100"')}</div>` + fld('start', 'Date and time', local, 'type="datetime-local" required') + (locked ? '<p class="muted gap">Game and mode are fixed because teams are already added.</p>' : ''), t ? 'Save changes' : 'Create tournament', f => {
    const name = f.name.trim(); if (!name) return false;
    if (t && +f.slots < entriesOf(t.id).length) { toast('Slots cannot be fewer than the teams already added'); return false; }
    const v = { name, game: G.value, mode: M.value, map: f.map, slots: +f.slots, start: new Date(f.start).toISOString() };
    if (t) { Object.assign(t, v); refresh('Tournament saved'); }
    else { const id = uid(); db.tours.push({ id, org: ME, status: 'open', room: '', pass: '', ...v }); save(); location.hash = 'tournament/' + id; toast('Tournament created'); } });
  const q = n => document.querySelector(`#dlg [name=${n}]`), G = q('game'), M = q('mode'), P = q('map'), S = q('slots');
  const fill = (el, list, v) => { el.innerHTML = list.map(([id, l]) => `<option value="${esc(id)}"${id === v ? ' selected' : ''}>${esc(l)}</option>`).join(''); };
  const onMode = first => { const m = mine('modes', M.value), maps = m.maps.split(', '); if (first && t && !maps.includes(t.map)) maps.unshift(t.map); fill(P, maps.map(x => [x, x]), first && t?.map); if (!(first && t)) S.value = m.slots; };
  const onGame = first => { fill(M, modes.filter(m => m.game === G.value).map(m => [m.id, m.name]), first && t?.mode); onMode(first); };
  G.onchange = () => onGame(); M.onchange = () => onMode(); onGame(true);
  if (locked) G.disabled = M.disabled = true;
}
function entryForm(t, e) {
  const m = mine('modes', t.mode), taken = new Set(entriesOf(t.id).filter(x => x !== e).flatMap(x => x.users));
  if (!e && entriesOf(t.id).length >= t.slots) return toast('All slots are full');
  const free = my('users').filter(u => e?.users.includes(u.id) || u.on && !taken.has(u.id));
  if (!free.length) return toast('No free users. Add one in the Users tab.');
  const opts = [['', 'Choose user'], ...free.map(u => [u.id, `${u.name} (${u.uid})`])];
  dialog(m.size > 1 ? (e ? 'Edit team' : 'Add team') : (e ? 'Change player' : 'Add player'), (m.size > 1 ? fld('team', 'Team name', e?.team, 'required maxlength="30"') : '') + Array.from({ length: m.size }, (_, i) => sel('p' + i, m.size > 1 ? `Player ${i + 1}` : 'Player', opts, e?.users[i] ?? '')).join(''), e ? 'Save changes' : 'Add', f => {
    const us = Array.from({ length: m.size }, (_, i) => f['p' + i]).filter(Boolean);
    if (!us.length) { toast('Choose at least one user'); return false; }
    if (new Set(us).size < us.length) { toast('The same user is chosen twice'); return false; }
    const v = { team: (f.team || '').trim(), users: us };
    if (e) Object.assign(e, v); else db.entries.push({ id: uid(), org: ME, tour: t.id, rank: 0, kills: 0, ...v });
    refresh(e ? 'Saved' : 'Added'); });
}

/* ---- views ---- */
const tCard = t => `<div class="card tcard" data-row><div class="thead"><h3>${esc(t.name)}</h3>${badge(...T_STATUS[t.status])}</div>
  <p class="tmeta">${esc(mine('games', t.game).name)}, ${esc(mine('modes', t.mode).name)}, ${esc(t.map)}<br>${fmt(t.start)}</p><p class="tmeta num">${entriesOf(t.id).length} of ${t.slots} slots filled</p>
  <div class="btn-row"><a class="btn btn-sm btn-primary" href="#tournament/${t.id}">Manage</a>${act('editTour', t.id, 'Edit')}</div></div>`;
startPanel({
  role: 'organizer', exit: 'login.html', label: 'Organizer', userName: () => org().name,
  nav: [['users', 'Users', 'users'], ['games', 'Games', 'pad'], ['modes', 'Modes', 'gear'], ['tournaments', 'Tournaments', 'cup']],
  parent: { tournament: 'tournaments' },
  views: {
    users: () => { const us = my('users'); return head('Users', plural(us.length, 'user'), primary('addUser', 'Add user')) + (us.length ? search('Search by name or UID', us.length) + `<div class="tgrid">${us.map(u => `<div class="card tcard ucard" data-row><div class="thead"><div><h3>${esc(u.name)}</h3><p class="tmeta num">UID ${esc(u.uid)}</p></div>${u.on ? badge('Active', 'green') : badge('Blocked', 'red')}</div><div class="btn-row">${act('editUser', u.id, 'Edit')}${act('togUser', u.id, u.on ? 'Block' : 'Unblock')}${act('delUser', u.id, 'Delete', 'btn-danger')}</div></div>`).join('')}</div>`) : empty('No users yet.')); },
    games: () => { const gs = my('games'); return head('Games', 'Games you run tournaments for', primary('addGame', 'Add game')) + (gs.length ? `<div class="tgrid">${gs.map(g => `<div class="card tcard"><div class="thead"><h3>${esc(g.name)}</h3>${onOff(g)}</div><p class="tmeta">${plural(my('modes').filter(m => m.game === g.id).length, 'mode')}, ${plural(my('tours').filter(t => t.game === g.id).length, 'tournament')}</p><div class="btn-row">${act('editGame', g.id, 'Edit')}${act('togGame', g.id, g.on ? 'Turn off' : 'Turn on')}${act('delGame', g.id, 'Delete', 'btn-danger')}</div></div>`).join('')}</div>` : empty('No games yet.')); },
    modes: () => { const ms = my('modes'); return head('Modes', 'Team size, slots, maps and points for each game', primary('addMode', 'Add mode')) + (ms.length ? my('games').map(g => { const l = ms.filter(m => m.game === g.id); return l.length ? `<h2 class="card-title sec">${esc(g.name)}</h2><div class="tgrid gap">${l.map(m => `<div class="card tcard"><div class="thead"><h3>${esc(m.name)}</h3>${onOff(m)}</div><p class="tmeta">${plural(m.size, 'player')} per team, ${m.slots} slots<br>Maps: ${esc(m.maps)}<br>Kill: ${m.killPts} points<br>Rank: ${esc(m.rankPts.replace(/,/g, ', '))}</p><div class="btn-row">${act('editMode', m.id, 'Edit')}${act('togMode', m.id, m.on ? 'Turn off' : 'Turn on')}${act('delMode', m.id, 'Delete', 'btn-danger')}</div></div>`).join('')}</div>` : ''; }).join('') : empty('No modes yet.')); },
    tournaments: () => { const ts = my('tours').sort((a, b) => b.start.localeCompare(a.start)); return head('Tournaments', plural(ts.length, 'tournament'), primary('addTour', 'Create tournament')) + (ts.length ? search('Search tournaments', ts.length) + [['live', 'Live now'], ['open', 'Upcoming'], ['done', 'Finished']].map(([s, l]) => { const x = ts.filter(t => t.status === s); return x.length ? `<h2 class="card-title sec">${l}</h2><div class="tgrid gap">${x.map(tCard).join('')}</div>` : ''; }).join('') : empty('No tournaments yet.')); },
    tournament: id => { const t = mine('tours', id); if (!t) return empty('Tournament not found.'); const m = mine('modes', t.mode), es = entriesOf(id), team = m.size > 1, score = t.status !== 'open';
      if (t.status === 'done') es.sort((a, b) => pts(m, b) - pts(m, a) || b.kills - a.kills);
      const next = { open: act('live', id, 'Start match', 'btn-primary'), live: act('done', id, 'Finish match', 'btn-primary'), done: '' }[t.status];
      const names = e => e.users.map(u => esc(mine('users', u).name)).join(', ');
      return `<a class="back" href="#tournaments">Back to tournaments</a><div class="sec">${badge(...T_STATUS[t.status])}</div>` + head(esc(t.name), `${esc(mine('games', t.game).name)}, ${esc(m.name)}, ${esc(t.map)}, ${fmt(t.start)}`, next + act('editTour', id, 'Edit') + act('delTour', id, 'Delete', 'btn-danger')) +
      (t.status === 'done' ? '' : `<form class="card gap" data-form="room" data-id="${id}"><h2 class="card-title gap">Room details</h2><div class="form-2">${fld('room', 'Room ID', t.room, 'maxlength="30"')}${fld('pass', 'Room password', t.pass, 'maxlength="30" autocomplete="off"')}</div><div class="btn-row"><button class="btn btn-primary">Save</button>${t.room ? `<button type="button" class="btn btn-secondary" data-act="copyRoom" data-id="${id}">Copy for players</button>` : ''}</div></form>`) +
      `<div class="head-row"><h2 class="card-title">${team ? 'Teams' : 'Players'} <span class="muted num">${es.length} of ${t.slots}</span></h2>${t.status === 'done' ? '' : act('addEntry', id, team ? 'Add team' : 'Add player', 'btn-primary')}</div>` +
      (es.length ? table([...(team ? ['Team'] : []), team ? 'Players' : 'Player', ...(score ? ['Rank', 'Kills', 'Points'] : ['']) ], es.map(e => [...(team ? [`<strong>${esc(e.team)}</strong>`] : []), names(e), ...(score ? [`<input class="form-input num-input" type="number" min="0" max="${t.slots}" aria-label="Rank" data-score="rank" data-id="${e.id}" value="${e.rank || ''}">`, `<input class="form-input num-input" type="number" min="0" max="99" aria-label="Kills" data-score="kills" data-id="${e.id}" value="${e.kills}">`, `<span class="num">${pts(m, e)}</span>`] : [`<div class="btn-row">${act('editEntry', e.id, 'Edit')}${act('delEntry', e.id, 'Remove')}</div>`])])) : empty(team ? 'No teams added yet.' : 'No players added yet.')); }
  },
  actions: {
    addUser: () => userForm(), editUser: id => userForm(mine('users', id)),
    togUser(id) { const u = mine('users', id); u.on = !u.on; refresh(u.on ? 'User unblocked' : 'User blocked'); },
    delUser(id) { if (my('entries').some(e => e.users.includes(id))) return toast('This user is in a tournament. Block them instead.'); confirmDel(mine('users', id).name, 'This cannot be undone.', () => { drop('users', id); refresh('User deleted'); }); },
    addGame: () => gameForm(), editGame: id => gameForm(mine('games', id)),
    togGame(id) { const g = mine('games', id); g.on = !g.on; refresh(g.on ? 'Game is on' : 'Game is off'); },
    delGame(id) { if (my('tours').some(t => t.game === id)) return toast('Tournaments use this game. Turn it off instead.'); confirmDel(mine('games', id).name, 'Its modes will also be deleted. This cannot be undone.', () => { my('modes').filter(m => m.game === id).forEach(m => drop('modes', m.id)); drop('games', id); refresh('Game deleted'); }); },
    addMode: () => modeForm(), editMode: id => modeForm(mine('modes', id)),
    togMode(id) { const m = mine('modes', id); m.on = !m.on; refresh(m.on ? 'Mode is on' : 'Mode is off'); },
    delMode(id) { if (my('tours').some(t => t.mode === id)) return toast('Tournaments use this mode. Turn it off instead.'); confirmDel(mine('modes', id).name, 'This cannot be undone.', () => { drop('modes', id); refresh('Mode deleted'); }); },
    addTour: () => tourForm(), editTour: id => tourForm(mine('tours', id)),
    delTour(id) { confirmDel(mine('tours', id).name, 'Its teams and results will also be deleted. This cannot be undone.', () => { entriesOf(id).forEach(e => drop('entries', e.id)); drop('tours', id); save(); location.hash = 'tournaments'; toast('Tournament deleted'); }); },
    live(id) { if (!entriesOf(id).length) return toast('Add at least one entry first'); mine('tours', id).status = 'live'; refresh('Match started'); },
    done(id) { mine('tours', id).status = 'done'; refresh('Match finished'); },
    room(id, f) { Object.assign(mine('tours', id), { room: f.elements.room.value.trim(), pass: f.elements.pass.value.trim() }); refresh('Room details saved'); },
    copyRoom(id) { const t = mine('tours', id); navigator.clipboard.writeText(`${t.name}\n${fmt(t.start)}\nRoom ID: ${t.room}\nPassword: ${t.pass || 'None'}`).then(() => toast('Copied. Paste it in your group.'), () => toast('Could not copy')); },
    addEntry: id => entryForm(mine('tours', id)),
    editEntry(id) { const e = mine('entries', id); entryForm(mine('tours', e.tour), e); },
    delEntry(id) { drop('entries', id); refresh('Removed'); }
  }
});
document.addEventListener('change', ev => { const k = ev.target.dataset?.score, e = k && mine('entries', ev.target.dataset.id); if (!e) return;
  e[k] = Math.max(0, Math.floor(+ev.target.value || 0)); save(); ev.target.closest('tr').lastElementChild.innerHTML = `<span class="num">${pts(mine('modes', mine('tours', e.tour).mode), e)}</span>`; toast('Result saved'); });
document.addEventListener('input', ev => { if (!ev.target.matches('[data-search]')) return; const q = ev.target.value.trim().toLowerCase();
  document.querySelectorAll('#main tbody tr, #main [data-row]').forEach(r => { r.hidden = !r.textContent.toLowerCase().includes(q); }); });
}
