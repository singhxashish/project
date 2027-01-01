/* DEMO data layer. Everything lives in this browser only.
   When the real backend is added, replace this file; access rules must then be enforced on the server.
   Every record except orgs carries `org`, so each organizer sees only its own data. */
const APP_NAME = 'Battly';
const KEY = 'tsaas-demo-v2';
const uid = () => Math.random().toString(36).slice(2, 9);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RANK_PTS = '12,9,8,7,6,5,4,3,2,1';

const starterGames = org => {
  const ff = { id: uid(), org, name: 'Free Fire', on: true };
  const m = (name, size, slots, maps) => ({ id: uid(), org, game: ff.id, name, size, slots, maps, killPts: 1, rankPts: RANK_PTS, on: true });
  return { games: [ff], modes: [m('Solo', 1, 48, 'Bermuda, Purgatory'), m('Duo', 2, 24, 'Bermuda, Purgatory'), m('Squad', 4, 12, 'Bermuda, Purgatory, Kalahari')] };
};
function seed() {
  const at = h => { const d = new Date(Date.now() + h * 36e5); d.setMinutes(0, 0, 0); return d.toISOString(); };
  const org = 'o1', s = starterGames(org), [solo, duo] = s.modes, g = s.games[0].id;
  const users = Array.from({ length: 8 }, (_, i) => ({ id: 'u' + (i + 1), org, name: 'Demo User ' + (i + 1), uid: '10000000' + (i + 1), on: i !== 7 }));
  const t = (id, name, mode, h, status, room = '', pass = '') => ({ id, org, name, game: g, mode: mode.id, map: 'Bermuda', slots: mode.slots, start: at(h), status, room, pass });
  const e = (tour, team, users, rank = 0, kills = 0) => ({ id: uid(), org, tour, team, users, rank, kills });
  return { orgs: [{ id: org, name: 'Demo Org', owner: 'Demo Organizer' }], ...s, users,
    tours: [t('t1', 'Weekend Duo Cup', duo, 20, 'open'), t('t2', 'Solo Rush', solo, 1, 'live', '55512345', 'demo12'), t('t3', 'Season Opener', solo, -48, 'done')],
    entries: [e('t1', 'Team One', ['u1', 'u2']), e('t2', '', ['u1']), e('t2', '', ['u3']), e('t3', '', ['u2'], 1, 7), e('t3', '', ['u1'], 2, 9), e('t3', '', ['u4'], 3, 4)] };
}
let mem = null;
function load() { try { const s = localStorage.getItem(KEY); if (s) return JSON.parse(s); } catch (e) {} return mem || seed(); }
let db = load();
function save() { mem = db; try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} }
/* Readable tournament ID (1001, 1002...). Never reused, even after a delete. */
function nextNo() { db.lastNo = (db.lastNo || 1000) + 1; return db.lastNo; }
db.tours.filter(t => !t.no).sort((a, b) => a.start.localeCompare(b.start)).forEach(t => { t.no = nextNo(); });
save();

const session = {
  get(role) { try { return sessionStorage.getItem('tsaas-' + role); } catch (e) { return null; } },
  set(role, id) { try { sessionStorage.setItem('tsaas-' + role, id); } catch (e) {} },
  clear(role) { try { sessionStorage.removeItem('tsaas-' + role); } catch (e) {} }
};
const byId = (list, id) => db[list].find(x => x.id === id);
const fmt = iso => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const T_STATUS = { open: ['Upcoming', 'blue'], live: ['Ongoing', 'green'], done: ['Completed', 'orange'], cancelled: ['Cancelled', 'red'] };
const badge = (t, c) => `<span class="badge badge-${c}">${t}</span>`;
