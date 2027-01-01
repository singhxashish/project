/* DEMO data layer. Everything lives in this browser only.
   When the real backend is added, replace this file; roles must then be enforced on the server. */
const APP_NAME = 'Battly';
const KEY = 'tsaas-demo-v1';
const uid = () => Math.random().toString(36).slice(2, 9);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const newCode = () => Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, 'X');

function seed() {
  const at = h => { const d = new Date(Date.now() + h * 36e5); d.setMinutes(0, 0, 0); return d.toISOString(); };
  const org = (id, name, owner, code, status, maxT) => ({ id, name, owner, code, status, maxT, about: '', autoApprove: false, killPts: 1, places: '12,9,8,7,6,5,4,3,2,1' });
  const players = ['Demo Player 1','Demo Player 2','Demo Player 3','Demo Player 4','Demo Player 5','Demo Player 6'].map((name, i) => ({ id: 'p' + (i + 1), name, uid: '10000000' + (i + 1) }));
  const tour = (id, org, name, mode, h, slots, status, room, pass, released) => ({ id, org, name, game: 'Free Fire', mode, map: 'Bermuda', start: at(h), slots, status, room, pass, released });
  const reg = (id, tour, player, team, status) => ({ id, tour, player, team, status, kills: 0, rank: 0 });
  return {
    orgs: [org('o1','Demo Org Alpha','Organizer A','ALPHA1','active',10), org('o2','Demo Org Bravo','Organizer B','BRAVO2','active',5), org('o3','Demo Org Charlie','Organizer C','CHARL3','pending',3)],
    players,
    members: [['o1','p1'],['o1','p2'],['o1','p3'],['o1','p4'],['o2','p1'],['o2','p5'],['o2','p6']].map(([org, player]) => ({ org, player, status: 'active' })),
    tours: [
      tour('t1','o1','Alpha Weekend Cup','Squad',20,12,'open','','',false),
      tour('t2','o1','Alpha Solo Rush','Solo',1,48,'live','55512345','demo12',true),
      tour('t3','o1','Alpha Season Opener','Squad',-48,12,'done','','',false),
      tour('t4','o2','Bravo Duo Clash','Duo',30,24,'open','','',false)],
    regs: [
      reg('r1','t1','p1','Team One','pending'), reg('r2','t1','p2','Team Two','approved'),
      reg('r3','t2','p1','','approved'), reg('r4','t2','p3','','approved'),
      {...reg('r5','t3','p1','Team One','approved'), kills: 9, rank: 2},
      {...reg('r6','t3','p2','Team Two','approved'), kills: 7, rank: 1},
      {...reg('r7','t3','p4','Team Four','approved'), kills: 4, rank: 3},
      reg('r8','t4','p5','Team Five','pending')]
  };
}
let mem = null;
function load() { try { const s = localStorage.getItem(KEY); if (s) return JSON.parse(s); } catch (e) {} return mem || seed(); }
let db = load();
function save() { mem = db; try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} }
function resetDemo() { db = seed(); save(); }

const session = {
  get(role) { try { return sessionStorage.getItem('tsaas-' + role); } catch (e) { return null; } },
  set(role, id) { try { sessionStorage.setItem('tsaas-' + role, id); } catch (e) {} },
  clear(role) { try { sessionStorage.removeItem('tsaas-' + role); } catch (e) {} }
};
const byId = (list, id) => db[list].find(x => x.id === id);
const pointsOf = (org, r) => (r.rank > 0 ? (+String(org.places).split(',')[r.rank - 1] || 0) : 0) + r.kills * org.killPts;
const fmt = iso => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const T_STATUS = { open: ['Registration open','blue'], live: ['Live','green'], done: ['Finished','orange'] };
const badge = (t, c) => `<span class="badge badge-${c}">${t}</span>`;
