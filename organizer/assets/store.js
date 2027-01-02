/* DEMO sample data. When the real backend is added, replace this file; access rules must then be enforced on the server.
   Every record except orgs carries `org`, so each organizer sees only its own data. */
const APP_NAME = 'Battly';
const uid = () => Math.random().toString(36).slice(2, 9);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const PLACE_TOKENS = '12,9,8,7,6,5,4,3,2,1';

const starterGames = org => {
  const ff = { id: 'g1', org, name: 'Free Fire', on: true };
  const m = (name, size, roles = []) => ({ id: 'm' + size, org, game: ff.id, name, size, roles, image: `assets/samples/${name.toLowerCase()}.svg`, killOn: true, placeOn: true, rules: 'Join the room 10 minutes before the start time.\nHackers and emulator players will be removed.\nThe organizer\'s decision is final.', on: true });
  return { games: [ff], modes: [m('Solo', 1), m('Duo', 2, ['Leader', 'Rusher']), m('Squad', 4, ['Leader', 'Captain', 'Support', 'Rusher'])] };
};
function seed() {
  const at = h => { const d = new Date(Date.now() + h * 36e5); d.setMinutes(0, 0, 0); return d.toISOString(); };
  const org = 'o1', s = starterGames(org), [solo, duo] = s.modes, g = s.games[0].id;
  const users = Array.from({ length: 8 }, (_, i) => ({ id: 'u' + (i + 1), org, name: 'Demo User ' + (i + 1), username: 'demouser' + (i + 1), email: `user${i + 1}@example.com`, ign: 'DEMO_IGN_' + (i + 1), uid: '10000000' + (i + 1), playTokens: [110, 50, 20, 0, 75, 0, 10, 0][i], on: i !== 7 }));
  const hosts = [1, 2, 3].map(n => ({ id: 'h' + n, org, name: 'Demo Host ' + n, email: `host${n}@example.com`, games: n === 2 ? ['g1'] : [], modes: [['m1', 'm2'], [], ['m1']][n - 1], // games = full access, modes = only these
    on: n !== 3 }));
  // records of money and tokens; unit: 'inr' or 'tokens'
  const x = (n, user, type, tour, amount, unit, h, status) => ({ id: 'x' + n, no: 5000 + n, org, user, type, tour, amount, unit, at: at(h), status });
  const txns = [x(1, 'u1', 'play', '', 100, 'tokens', -96, 'done'), x(2, 'u2', 'play', '', 50, 'tokens', -90, 'done'), x(3, 'u2', 'earned', 't3', 19, 'tokens', -46, 'done'), x(4, 'u1', 'earned', 't3', 18, 'tokens', -46, 'done'),
    x(5, 'u4', 'earned', 't3', 12, 'tokens', -46, 'done'), x(6, 'u5', 'fee', 't1', 50, 'inr', -6, 'failed'), x(7, 'u1', 'fee', 't1', 50, 'inr', -5, 'done'), x(8, 'u3', 'fee', 't1', 50, 'inr', -2, 'pending'), x(9, 'u1', 'redeem', '', 5, 'tokens', -20, 'done'), x(10, 'u2', 'redeem', '', 4, 'tokens', -28, 'done'), x(11, 'u1', 'referral', '', 10, 'tokens', -46, 'done')];
  // users ask to redeem earned tokens; the organizer approves or rejects
  // method 'upi' carries the user's UPI ID; 'play' gets a Google Play code from the organizer on approval
  const r = (n, user, method, tokens, h, status, decided, code = '', ref = '') => ({ id: 'r' + n, no: 7000 + n, org, user, method, upi: method === 'upi' ? `demo${user}@upi` : '', code, ref, reason: status === 'rejected' ? 'You do not have enough tokens' : '', tokens, at: at(h), status, decidedAt: decided ? at(decided) : '' });
  const redemptions = [r(1, 'u1', 'play', 5, -24, 'approved', -20, 'DEMO-0000-0000-0001'), r(2, 'u4', 'upi', 50, -22, 'rejected', -19), r(5, 'u2', 'upi', 4, -30, 'approved', -28, '', '000000000001'), r(3, 'u2', 'upi', 10, -4, 'pending'), r(4, 'u1', 'play', 10, -1, 'pending')];
  // tokens and `when` are copied from Settings when the new user joins, so later changes never alter old referrals
  const rf = (n, by, user, h, status, paid) => ({ id: 'rf' + n, no: 8000 + n, org, by, user, tokens: 10, when: 'complete', at: at(h), status, paidAt: paid ? at(paid) : '' });
  const referrals = [rf(1, 'u1', 'u2', -92, 'done', -46), rf(2, 'u1', 'u7', -30, 'pending'), rf(3, 'u3', 'u5', -8, 'pending')];
  const settings = [{ id: 's1', org, referOn: true, referTokens: 10, referWhen: 'complete', signupOn: true, joinOn: true, maintenanceOn: false, redeemOn: true, upiOn: true, playOn: true, tokenValue: 1, minTokens: 5,
    supportEmail: 'support@example.com', whatsapp: '', instagram: '', youtube: '', discord: '', telegram: '' }];
  const banners = [1, 2].map(n => ({ id: 'b' + n, org, image: `assets/samples/banner${n}.svg`, title: 'Sample banner ' + n, link: n === 1 ? 'https://example.com/' : '', on: n === 1 }));
  const highlights = [1, 2].map(n => ({ id: 'hl' + n, org, image: `assets/samples/highlight${n}.svg`, title: 'Sample highlight ' + n, link: 'https://example.com/video' + n, at: at(-30 * n), on: n === 1 }));
  const announcements = [{ id: 'a1', org, title: 'Weekend Duo Cup is open', message: 'Registration is open. Join before the slots are full.', at: at(-5), on: true }, { id: 'a2', org, title: 'Results are out', message: 'Season Opener results are now on the results page.', at: at(-45), on: false }];
  const faqs = [{ id: 'f1', org, question: 'How do I join a tournament?', answer: 'Open an upcoming tournament and tap Register.', on: true }, { id: 'f2', org, question: 'When will I get the room ID?', answer: 'The room ID and key appear in your tournament before the match starts.', on: true }];
  const pages = [['about', 'About us'], ['terms', 'Terms of service'], ['privacy', 'Privacy policy']].map(([slug, title], i) => ({ id: 'pg' + (i + 1), org, title, slug, content: `## ${title}\nThis is **sample text**. Replace it with your own.\n\n- First point\n- Second point`, at: at(-60), on: i === 0 }));
  const t = (id, name, mode, h, status, room = '', key = '') => ({ id, org, name, game: g, mode: mode.id, map: 'Bermuda', slots: 48 / mode.size, start: at(h), status, room, key, stream: '', fee: 0, killTokens: 1, placeTokens: PLACE_TOKENS });
  let n = 0;
  const e = (tour, team, users, rank = 0, kills = 0) => ({ id: 'e' + ++n, org, tour, team, users, rank, kills });
  return { orgs: [{ id: org, name: 'Demo Org', owner: 'Demo Organizer', email: 'organizer@example.com', logo: '' }], ...s, users, hosts, txns, redemptions, referrals, settings, banners, highlights, announcements, faqs, pages,
    tours: [t('t1', 'Weekend Duo Cup', duo, 20, 'open'), t('t2', 'Solo Rush', solo, 1, 'live', '55512345', '4821'), t('t3', 'Season Opener', solo, -48, 'done', '55498761', '7305'), t('t4', 'Night Squad Cup', s.modes[2], -72, 'cancelled')],
    entries: [e('t1', 'Team One', ['u1', 'u2']), e('t2', '', ['u1']), e('t2', '', ['u3']), e('t3', '', ['u2'], 1, 7), e('t3', '', ['u1'], 2, 9), e('t3', '', ['u4'], 3, 4)] };
}
/* Nothing is saved in the browser: every page starts from the same sample data.
   Saving will be added only when the owner asks for it. */
let db = seed(), changed = false;
const SAMPLE_IDS = new Set(Object.values(db).flat().map(x => x.id));
const save = () => { changed = true; };
try { // remove what older demo versions had saved
  ['tsaas-demo-v1', 'tsaas-demo-v2'].forEach(k => localStorage.removeItem(k));
  ['tsaas-organizer', 'tsaas-player', 'tsaas-admin', 'tsaas-flash'].forEach(k => sessionStorage.removeItem(k));
} catch (e) {}

/* Readable tournament ID (1001, 1002...). Never reused, even after a delete. */
function nextNo() { db.lastNo = (db.lastNo || 1000) + 1; return db.lastNo; }
db.tours.filter(t => !t.no).sort((a, b) => a.start.localeCompare(b.start)).forEach(t => { t.no = nextNo(); });

db.tours[1].stream = 'https://example.com/live'; // sample stream link
db.tours[0].fee = 50; // sample paid tournament
const feeText = t => t.fee ? `₹${t.fee.toLocaleString('en-IN')} per ${byId('modes', t.mode).size > 1 ? 'team' : 'player'}` : 'Free';
db.modes.find(m => m.id === 'm4').killOn = false; // sample of a mode with kill tokens switched off
db.tours.filter(t => t.mode === 'm4').forEach(t => { t.killTokens = 0; });
const byId = (list, id) => db[list].find(x => x.id === id);
const fmt = iso => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const T_STATUS = { open: ['Upcoming', 'blue'], live: ['Ongoing', 'green'], done: ['Completed', 'orange'], cancelled: ['Cancelled', 'red'] };
const X_STATUS = { pending: ['Pending', 'orange'], done: ['Completed', 'green'], failed: ['Failed', 'red'] };
const X_TYPE = { fee: 'Registration fee', earned: 'Tokens earned', play: 'Play tokens added', redeem: 'Tokens redeemed', referral: 'Referral reward' };
const F_STATUS = { pending: ['Pending', 'orange'], done: ['Rewarded', 'green'] };
const REFER_WHEN = { signup: 'New user signs up and verifies OTP', join: 'New user joins their first tournament', complete: 'New user completes their first tournament', paid: 'New user completes their first paid tournament' };
const R_METHOD = { upi: 'UPI', play: 'Google Play Code' };
const R_STATUS = { pending: ['Pending', 'orange'], approved: ['Approved', 'green'], rejected: ['Rejected', 'red'] };
const badge = (t, c) => `<span class="badge badge-${c}">${t}</span>`;
