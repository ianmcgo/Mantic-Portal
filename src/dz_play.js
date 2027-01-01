const ZP_LS = "ewp_dz_play_v1";
const ZP_TLS = "ewp_dz2_teams_v1";
const ZP_D = __DZ2__;
const ZP_R = {
  ver: "v2.0", errata: "1.2", die: 8, dice: 3, cmd: 3, cap: 4, vp: 12, per: 100, clear: 2, ff: -2, high: 1, eff: 1, scope: 2, holo: 1, tag: 1, smoke: -1,
  mv: 1, pal: 1, inj: 1, big: 1, pin: 1, hv: -1, burnN: 3, burnNeed: 4, burnAp: 1, wallN: 3, wallNeed: 5, fragNeed: 4, esNeed: 6, smokeOut: 5, items: 8, scour: 12
};
const ZP_N = 8, ZP_S = 6, ZP_O = 3, ZP_W = ZP_N * ZP_S + ZP_O * 2, ZP_OFF = 64;
const ZP_SCN = {1: "Patrol", 2: "Scour", 3: "Breakthrough", 4: "Search & Destroy"};
const ZP_SCN_TXT = {
  1: "Hold the four objectives, worth 1 or 2 VP each at the end of every Round while only your models are in the cube. Kills give the VP value of the model, and Intel gives 1 VP.",
  2: "Twelve items lie on the field, with Intel among them. Carry an item off the board through your own deployment zone for 1 VP. Intel gives 2 VP at once. Kills count too.",
  3: "Move models off the board through the enemy deployment zone: each one scores its own VP value. Kills count too.",
  4: "Three objectives: 2 VP in the centre and 1 VP on each side, scored at the end of every Round. Kills count too."
};
const ZP_SEC = {
  1: [["Standard Patrol", "No change."], ["Staking a Claim", "Objectives earn double VP. Kills are worth half, rounded down."], ["Assassination", "Double VP for killing enemy Leaders. Objectives earn nothing."], ["Lie of the Land", "Each of your models that leaves through the enemy deployment zone earns twice its own VP."]],
  2: [["Standard Scour", "No change."], ["Push Through", "Each model that leaves through the enemy deployment zone earns twice its own VP, and 1 VP for each item it carries."], ["Motherload", "Intel is worth 5 VP. Retrieved items are worth nothing."], ["Disrupt", "1 extra VP for killing a model that carries an item found on the field."]],
  3: [["Standard Breakthrough", "No change."], ["Thin the Ranks", "Enemy Specialists are worth double VP."], ["Assassinate", "The enemy Leader is worth double VP."], ["Headhunter", "The largest enemy model is worth double VP."]],
  4: [["Standard Search & Destroy", "No change."], ["Terminate", "The enemy Leader is worth double VP. The 1 VP objectives earn nothing."], ["Take and Hold", "All objectives are worth 2 VP. All kills are worth 1 VP."], ["Eradicate", "Objectives earn nothing. Enemy Leaders and Specialists are worth double VP."]]
};
const ZP_CF = ["M", "D", "A", "S", "F", "O"];
const ZP_FT = {M: "+1 Model", D: "Dice", A: "Move", S: "Shoot", F: "Fight", O: "Splat"};
const zpSym = f => `<span class="dzf zp-sy" style="--body:${ZP.set.body};--ink:${ZP.set.ink}"><i class="zp-m${ZP_CF.indexOf(f)}"></i></span>`;
const ZP_FACE = Object.fromEntries(ZP_CF.map(f => [f, {get 0() { return zpSym(f); }, 1: ZP_FT[f]}]));
const ZP_UPDATES = [["v1.203", "Checked against a summary of the third edition rules. Nothing changed here, because this mode plays version 2. The reader now has the version 3 set-up, items, scoring and keywords"], ["v1.192", "The rules reader now has the version 2 rules, Nexus Psi, its zombies, elite lists and campaigns"], ["v1.190", "First full game: all seven version 2 factions, Mercs, every weapon and item, four missions, Command Dice with every Leader special, Recon effects, secret missions, roaming Stage 3Z zombies, a Strike Team builder, three skill levels and a win-rate simulator"], ["v1.209", "Pass and play: two people on one device, with your own names, a pass the device screen and a turn timer from 30 seconds to 1 day."], ["v1.215", "Online play: two people, each on their own device. One makes an invitation, the other answers with a QR code, link or code. No account and no server."]];
const ZP_PLANNED = ["Third edition rules, once that rulebook is uploaded"];
const ZP_NOTES = [
  "Rules: the second edition rulebook (2016) and the Nexus Psi book, with the entries of FAQ and Errata 1.2 that match a second edition rule. The errata was written for the third edition, so its other entries are left out. The same goes for the third edition rules in the reader.",
  "Your lists from the army builder are third edition and cannot be used here. Pick a ready-made Strike Team or build one below with version 2 points.",
  "The battlefield has no ramps, so Vehicles stay on the ground.",
  "A Size 4 model cannot pass a low barricade. A Vehicle goes around it, others climb over it for 2 cubes. The book leaves this to the players.",
  "A Frag weapon that is not a Grenade or Indirect needs line of sight and is rolled like a Grenade. The book does not say.",
  "The item pool is one of each counter, plus a second Ammo, Frag Grenade, Smoke Grenade, Intel and Booby Trap. The book gives no counts.",
  "An emplaced Sentry Gun takes its one Shoot action as an activation of its own.",
  "A model that is thrown and Pinned in a cube with enemies does not start a Fight.",
  "When a side has no models left on the board the game ends. If it left through a board edge the higher VP total wins.",
  "A rampaging model under enemy control makes one move, Fight or shot."
];
const ZP_MAP = {
  1: {z: [[[0, 0], [1, 0], [2, 0], [3, 0]], [[4, 7], [5, 7], [6, 7], [7, 7]]], o: [[7, 1, 1], [5, 3, 2], [2, 4, 2], [0, 6, 1]]},
  2: {z: [[[0, 0], [1, 0], [2, 0], [3, 0], [0, 1]], [[4, 7], [5, 7], [6, 7], [7, 7], [7, 6]]], o: []},
  3: {z: [[0, 1, 2, 3, 4, 5, 6, 7].map(x => [x, 0]), [0, 1, 2, 3, 4, 5, 6, 7].map(x => [x, 7])], o: []},
  4: {z: [[0, 1, 2, 3, 4, 5, 6, 7].map(x => [x, 0]), [0, 1, 2, 3, 4, 5, 6, 7].map(x => [x, 7])], o: [[3, 3, 2], [1, 4, 1], [5, 4, 1]]}
};
const ZP_TER = {
  n: {b: [[1, 2, 1], [2, 2, 2], [6, 1, 1], [5, 3, 1], [4, 3, 1]], e: [["v", 4, 1, 2], ["h", 3, 1, 1], ["v", 1, 1, 1], ["h", 0, 4, 1], ["v", 2, 4, 1], ["h", 7, 3, 2], ["v", 4, 2, 1]]},
  l: {b: [[2, 2, 1], [5, 1, 1]], e: [["v", 4, 1, 1], ["h", 0, 3, 1], ["v", 7, 3, 1], ["h", 3, 3, 2]]},
  d: {b: [[1, 1, 1], [2, 1, 2], [1, 3, 1], [5, 1, 1], [6, 1, 1], [4, 2, 1], [6, 3, 2], [3, 3, 1]], e: [["v", 4, 1, 2], ["h", 3, 1, 1], ["h", 0, 2, 2], ["v", 3, 2, 1], ["h", 7, 3, 2], ["v", 5, 3, 1], ["h", 2, 4, 1], ["v", 1, 4, 1]]}
};
const ZP_IT = {
  ammo: ["✹", "Ammo", 1], apam: ["✸", "AP Ammo", 1.3], dsh: ["🛡", "Defender Shield", 1.2], es: ["◎", "Energy Shield", 1.4], frag: ["●", "Frag Grenade", 1.2], holo: ["⌖", "Holo-Sight", 1.1], medi: ["✚", "Medi-Pack", 0.9], sentry: ["⛭", "Sentry Gun", 0.3], smoke: ["☁", "Smoke Grenade", 0.4], stun: ["✦", "Stun Grenade", 0.9], mines: ["✴", "Thermal Mines", 1], bike: ["⚙", "Scout Bike", 0.5], jump: ["⏫", "Jump Pack", 0.6], intel: ["ⓘ", "Intel", 0], trap: ["☠", "Booby Trap", 0]
};
const ZP_ITX = Object.assign(Object.fromEntries(Object.entries(ZP_D.it).map(([n, v]) => [v[0].replace(/^es\d$/, "es"), v[2].replace(/^Rolls \d dice/, "Rolls its dice")])), {jump: "Moves over walls and gaps, and is never hurt or Pinned by a fall.", intel: "Turned into VP at once.", trap: "Explodes as Frag (3). Engineers and Scavengers defuse it."});
const ZP_POOL = ["ammo", "ammo", "apam", "trap", "trap", "dsh", "es", "frag", "frag", "holo", "intel", "intel", "jump", "medi", "bike", "sentry", "smoke", "smoke", "stun", "mines"];
const ZP_GR = {frag: {n: "Frag Grenade", r: 3, k: {gr: 1, frag: 3, one: 1}}, smoke: {n: "Smoke Grenade", r: 3, k: {gr: 1, smk: 1, one: 1}}, stun: {n: "Stun Grenade", r: 3, k: {gr: 1, stg: 1, one: 1}}};
const ZP_KN = {rf: "Rapid Fire", hv: "Heavy", kb: "Knockback", bl: "Blast", vol: "Volatile", burn: "It Burns!", sup: "Suppression", scope: "Sniper Scope", slow: "Slow Reload", one: "One-Use", exp: "Experimental", tag: "Tag", stun: "Stun", psy: "Psychic", inv: "Invigorate", tox: "Toxic", gr: "Grenade", smk: "Smoke", stg: "Stun", nl: "Non-Lethal", ws: "Walker Shield", agile: "Agile", beast: "Beast", con: "Construct", eng: "Engineer", fc: "Fire Control", glide: "Glide", horde: "Horde", jp: "Jump Pack", ls: "Life Support", load: "Loader", medic: "Medic", nc: "Non-Combatant", ramp: "Rampage", rem: "Remote", scav: "Scavenger", scout: "Scout", solid: "Solid", tele: "Teleport", tough: "Tough", txs: "Toxic Smokescreen", veh: "Vehicle", vul: "Vulnerable", fly: "Flight", rd: "Recon Drone", holo: "Holo-Sight", emp: "Emplaced", wof: "Weight of Fire", frag: "Frag", ind: "Indirect", fz: "Frenzy", tac: "Tactician", boom: "BOOM!", es: "Energy Shield", sg: "Shield Generator"};
const ZP_KT = {
  rf: "May Fire for Effect: +1 die, but a success only Pins the target.", hv: "Shooting is a long action. The carrier has 1 die less in a Fight.", kb: "A hit pushes the target one cube away.", bl: "No damage. A hit throws everybody in the cube, a miss Pins them.", vol: "When the carrier is damaged or saved by Armour, a 1 on a d8 sets it on fire.", burn: "Attacks everybody in the cube, with no modifiers, and sets them on fire.", sup: "Pins everybody in the target cube, hit or miss.", scope: "+2 dice to shoot.", slow: "Must be reloaded with a Special action after each shot.", one: "Works once per game.", exp: "Roll a d8 for its effect with every shot.", tag: "Special action: mark an enemy. Tag weapons get +1 die against it this Round.", stun: "Marks the target as activated instead of damaging it.", psy: "Needs no line of sight.", inv: "Lets a friend that has activated go again.", tox: "Any damage kills. Not against Constructs or Vehicles.", ws: "+1 Armour.",
  agile: "After a Move or Sprint it may go up or down one level for free.", beast: "Cannot use items.", con: "Never Pinned, immune to Toxic, cannot be healed.", eng: "Defuses Booby Traps and sets up Sentry Guns.", fc: "Shoots with two weapons in one Shoot action.", glide: "Drops any number of levels without harm.", horde: "+1 die in a Fight for each other friend with Horde in the cube.", jp: "Jumps over walls and never falls badly.", ls: "The first time it is Injured but not killed, it heals completely.", load: "Special action: reload a friend's weapon in its cube.", medic: "Special action: heal 1 Damage in its cube.", nc: "Never attacks and only Survives in a Fight.", ramp: "Once damaged, a d8 at each activation: 1-2 the enemy controls it, 7-8 it moves 1 cube for free.", rem: "Only acts with a friendly Engineer within 3 cubes.", scav: "Carries 3 items and defuses Booby Traps.", scout: "A free Sprint before the first Round.", solid: "Never moved by weapons and never Pinned.", tele: "Special action: move up to 2 cubes, through anything.", tough: "Ignores 1 Potential Damage from every attack.", txs: "Once per game: toxic smoke in its cube.", veh: "Cannot climb, carry items or be thrown.", vul: "Any damage kills it.", fly: "Flies over everything.", wof: "Re-rolls that many failed Shoot dice.", frag: "Explodes: that many dice on 4+ against everybody in the cube. Survivors are thrown and Pinned.", ind: "Long action, over walls, but not within 2 cubes. Explodes like Frag.", fz: "Re-rolls that many failed Fight dice.", tac: "Extra Command Dice each Round.", boom: "Explodes when it dies, or as a Special action.", es: "Rolls that many dice, each 6+ stops one Potential Damage.", sg: "An Energy Shield for everybody in the cube.", nl: "Only used to Tag.", emp: "Cannot move. Shoots once per Round, without Command Dice."
};
const ZP = {g: null, gen: null, ask: null, rq: [], notes: [], show: true, view: null, drag: null, dragT: 0, menu: null, sel: null, mode: null, to: null, tgt: null, add: 0, tog: [], setup: {}, saved: null, fx: null, teams: [], edit: null, set: {id: "generic", body: DZ_DICE.generic.body, ink: DZ_DICE.generic.ink, img: DZ_DICE.faces.map(f => f.img)}};
try { ZP.show = localStorage.getItem(ZP_LS + ":dice") !== "0"; } catch (e) {}
try { ZP.teams = JSON.parse(localStorage.getItem(ZP_TLS) || "[]") || []; } catch (e) { ZP.teams = []; }
if (!Array.isArray(ZP.teams)) ZP.teams = [];

const zpCell = (x, y) => x < 0 || y < 0 || x >= ZP_N || y >= ZP_N ? -1 : y * ZP_N + x;
const zpX = c => c % ZP_N, zpY = c => c >> 3;

const zpGrid = c => "ABCDEFGH"[zpX(c)] + (zpY(c) + 1);
const ZP_DIR = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]];
const zpNb = (c, dx, dy) => zpCell(zpX(c) + dx, zpY(c) + dy);
const zpCheb = (a, b) => Math.max(Math.abs(zpX(a) - zpX(b)), Math.abs(zpY(a) - zpY(b)));
const zpUnit = id => ZP.g ? ZP.g.units.find(u => u.id === id) : null;
const zpOn = u => u.c != null;
const zpSide = s => ZP.g.units.filter(u => u.side === s);
const zpFoes = u => ZP.g.units.filter(v => v.side !== u.side && zpOn(v));
const zpPals = u => ZP.g.units.filter(v => v !== u && v.side === u.side && zpOn(v));
const zpAt = (c, s) => ZP.g.units.filter(v => v.c === c && (s == null || v.side === s));
const zpFoeAt = (u, c) => ZP.g.units.filter(v => v.c === c && v.side !== u.side);
const zpAI = s => s > 1 || s === 1 && !pcP(ZP.g) || !!ZP.auto;
const zpMe = () => pcMe(ZP.g);
const zpOp = s => s === 1 ? 0 : 1;
const zpCol = s => s === 2 ? ["#3f7a34", "#ffffff"] : SK_DCOL[s];
const zpWho = (s, you, ai) => s === 2 ? `The zombies ${ai}` : s ? `The AI ${ai}` : `You ${you}`;
function zpRnd() {
  const g = ZP.g;
  g.rs = (g.rs + 0x6D2B79F5) >>> 0;
  let t = g.rs;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const zpRoll = n => Math.floor(zpRnd() * n) + 1;
const zpIt = (u, k) => (u.it || []).find(i => i.k === k);
const zpHas = (u, k) => !!(u.ab[k] || (u.tmp && u.tmp[k]) || (k === "veh" && zpIt(u, "bike")) || (k === "jp" && zpIt(u, "jump")));
const zpNum = (u, k) => (u.ab[k] || 0) + (u.tmp && u.tmp[k] || 0);
const zpAr = u => u.ar + (u.tmp.ar || 0) + (u.ws.some(w => w.K.ws) ? 1 : 0) + (zpIt(u, "dsh") || (u.sz <= 2 && ZP.g.units.some(v => v !== u && v.side === u.side && v.c === u.c && v.c != null && zpIt(v, "dsh"))) ? 1 : 0);
const zpHp = u => u.sz + 1;
const zpFrail = u => zpHas(u, "vul") || (ZP.g.smk || []).some(s => s.tox && s.c === u.c && !zpHas(u, "con") && !zpHas(u, "veh"));
const zpSp = u => { const b = zpIt(u, "bike") ? [1, 5] : u.sp; return u.tmp.spd ? [b[0] + 1, b[1]] : b; };
const zpNm = u => u.lb;
const zpWp = (n, r, k, x) => ({n, r, K: {...k}, ap: k.ap || 0, used: 0, ...(x || {})});
const ZP_FIST = {n: "Close combat", r: 0, K: {}, ap: 0, used: 0};
function zpWs(u) {
  const L = u.ws.slice();
  (u.it || []).forEach(i => { if (ZP_GR[i.k]) L.push(zpWp(ZP_GR[i.k].n, 3, ZP_GR[i.k].k, {it: i.k})); if (i.k === "mines") L.push(zpWp("Thermal Mines", 0, {ap: 3, one: 1}, {it: "mines"})); });
  if (u.tmp.claw) L.push(zpWp("Bio-claws", 0, {ap: 2}));
  return L.map(w => { const K = {...w.K}; if (u.tmp.over && /Noh Rifle/.test(w.n)) { K.rf = 1; K.wof = (K.wof || 0) + 2; } return {...w, K, src: w, ap: w.ap + (w.r === 0 && u.tmp.fap ? 1 : 0)}; });
}
const zpGuns = u => zpHas(u, "nc") ? [] : zpWs(u).map((w, wi) => ({...w, wi})).filter(w => w.r > 0 && !w.K.nl && !w.rl && !w.pd && !(w.K.one && w.used));
function zpCC(u) { const L = zpWs(u).map((w, wi) => ({...w, wi})).filter(w => w.r === 0 && !(w.K.one && w.used)); return L.some(w => !w.K.one) ? L : L.concat([{...ZP_FIST, wi: -1}]); }
const zpCanFight = u => u.f > 0 && !zpHas(u, "nc") && !zpHas(u, "emp");
const zpPinnable = u => !zpHas(u, "con") && !zpHas(u, "solid");

const zpDef = id => ZP_IX[id];
const ZP_IX = {};
Object.values(ZP_D.f).forEach(f => f.u.forEach(u => { ZP_IX[u.id] = u; }));
ZP_D.m.concat(ZP_D.x).forEach(u => { ZP_IX[u.id] = u; });
Object.values(ZP_D.e).forEach(e => e.u.forEach(u => { ZP_IX[u.id] = u; }));
const zpFacOf = l => ZP_D.e[l.fac] ? ZP_D.e[l.fac].f : l.fac;
const zpFacN = l => ZP_D.e[l.fac] ? ZP_D.e[l.fac].n : (ZP_D.f[l.fac] || {n: ""}).n;
const zpWDef = (l, n) => { const f = ZP_D.f[zpFacOf(l)]; return f && f.w.find(w => w.n === n); };
const zpItems = l => (ZP_D.e[l.fac] ? ZP_D.e[l.fac].i : null) || ZP_D.f[zpFacOf(l)].i;
const zpUnits = l => ZP_D.e[l.fac] ? ZP_D.e[l.fac].u.concat([zpDef(ZP_D.e[l.fac].lead)]) : ZP_D.f[l.fac].u.concat(ZP_D.m.filter(m => zpMercOk(m, l.fac)));
function zpMercOk(m, f) { if (m.spl) return m.for === f; const s = m.for || "any"; return s === "any" ? true : s[0] === "-" ? !s.slice(1).split(",").includes(f) : s.split(",").includes(f); }
const zpGrp = (have, g) => have.some(h => h === g || (/\/All$/.test(h) && g.split("/")[0] === h.split("/")[0]));
function zpWOpts(l, d) {
  const o = d.o || [], h = d.hw || [], F = ZP_D.f[zpFacOf(l)].w;
  return F.filter(w => (o.length && w.g.some(g => zpGrp(o, g))) || (h.length && w.g.some(g => zpGrp(h, g)))).map(w => ({...w, hp: h.length > 0 && w.g.some(g => zpGrp(h, g))}));
}
function zpEntry(l, e) {
  const d = zpDef(e[0]);
  if (!d) return null;
  let ws = d.w.map(w => zpWp(w.n, w.r, w.k)), p = d.p, vp = d.vp;
  const hp = !!d.hp;
  (e[1] || []).forEach(n => {
    const w = zpWDef(l, n);
    if (!w) return;
    p += w.p; vp += w.vp;
    const mel = w.w.every(x => x.r <= 0), up = !hp || !w.g.some(g => zpGrp(d.hw || [], g));
    if (!w.keep && up) ws = ws.filter(x => x.add || (mel ? x.r !== 0 : x.r === 0));
    w.w.forEach(x => ws.push(zpWp(x.n, x.r, x.k, {add: 1})));
  });
  const ab = {...d.ab};
  ws.forEach(w => { ["fz", "sg"].forEach(k => { if (w.K[k]) ab[k] = (ab[k] || 0) + w.K[k]; }); });
  let it = null;
  if (e[2]) { const D = ZP_D.it[e[2]], r = zpItems(l).find(i => i[0] === e[2]); if (D) { p += r ? r[1] : 0; it = {k: D[0].replace(/^es\d$/, "es"), n: +((D[0].match(/^es(\d)$/) || [])[1] || 0)}; } }
  return {d, ws, p, vp, ab, it};
}
const zpPts = l => l.l.reduce((a, e) => { const x = zpEntry(l, e); return a + (x ? x.p : 0); }, 0);
const ZP_PRE = Object.entries(ZP_D.f).flatMap(([k, f]) => f.q.map((q, i) => ({id: `pre-${k}${i || ""}`, name: q.n, fac: k, l: q.l})));
const zpLists = () => ZP.teams.filter(l => l && l.l && l.l.length && (ZP_D.f[l.fac] || ZP_D.e[l.fac])).concat(ZP_PRE);

function zpMk(x, side, id) {
  const d = x.d, words = d.n.replace(/[^A-Za-z0-9.’' -]/g, " ").split(/\s+/);
  let sh = d.n;
  if (/^Stage /.test(d.n)) sh = d.n.replace(/^Stage /, "").replace(/ (Specialist|Zombie|General|Hellhound|Burster|Loader)$/, m => m === " Specialist" ? " Sp" : m === " Hellhound" ? " Hound" : m);
  else if (sh.length > 11) sh = words.length > 1 ? (/(Captain|Sergeant|Specialist|Commander|Prime|Huscarl|Bomber|Bike|Strider|Medic|Engineer)$/.test(d.n) ? words[words.length - 1] : words[0].length > 3 && words[0].length < 12 ? words[0] : words[words.length - 1]) : sh.slice(0, 11);
  sh = sh.slice(0, 12);
  const sp = d.sp.slice();
  return {id, side, uid: d.id, nm: d.n + (x.ws.filter(w => w.add).length ? ` with ${[...new Set(x.ws.filter(w => w.add).map(w => w.n))].join(" and ")}` : ""), sh, img: d.img || "", t: d.t, vp: x.vp, p: x.p, sp, s: d.s, f: d.f, sv: d.sv, ar: d.ar, sz: d.sz, ab: x.ab, ws: x.ws.map(w => ({...w, add: 0})), rec: d.rec || 0, spl: d.spl || "", it: x.it ? [{...x.it}] : [], tmp: {}, c: null, dg: 0, pin: false, done: false, k: 0};
}
function zpNameAll(units) {
  [0, 1, 2].forEach(s => {
    const L = units.filter(u => u.side === s), cnt = {};
    L.forEach(u => { cnt[u.sh] = (cnt[u.sh] || 0) + 1; });
    const n = {};
    L.forEach(u => { n[u.sh] = (n[u.sh] || 0) + 1; u.lb = cnt[u.sh] > 1 ? `${u.sh} ${n[u.sh]}` : u.sh; });
  });
}
function zpMake(l, side) {
  const out = [];
  l.l.forEach(e => { const x = zpEntry(l, e); if (x) { out.push(zpMk(x, side, `${side}${out.length}`)); if (x.ab.rd || x.ws.some(w => w.K.rd || w.n === "Recon Drone")) out.push(zpMk({d: zpDef("x:recon-drone"), ws: zpDef("x:recon-drone").w.map(w => zpWp(w.n, w.r, w.k)), p: 0, vp: 0, ab: {...zpDef("x:recon-drone").ab}}, side, `${side}${out.length}`)); } });
  return out;
}
function zpSpawn(def, side, c, o) {
  const g = ZP.g, d = zpDef(def), u = zpMk({d, ws: d.w.map(w => zpWp(w.n, w.r, w.k)), p: 0, vp: 0, ab: {...d.ab}}, side, `${side}x${g.sid = (g.sid || 0) + 1}`);
  const n = g.units.filter(v => v.side === side && v.sh === u.sh).length + 1;
  Object.assign(u, {lb: `${u.sh} ${n}`, c, free: 1}, o || {});
  g.units.push(u);
  return u;
}

function zpNew(pl, ol, o) {
  const scn = +o.scn || 1, M = ZP_MAP[scn], seed = o.seed != null ? o.seed : crypto.getRandomValues(new Uint32Array(1))[0];
  const pts = Math.max(zpPts(pl), zpPts(ol)), size = Math.max(100, Math.ceil(pts / 50 - 0.001) * 50);
  const g = ZP.g = {v: 1, rs: seed >>> 0, scn, names: [pl.name, ol.name], facs: [zpFacOf(pl), zpFacOf(ol)], spl: ["", ""], units: zpMake(pl, 0).concat(zpMake(ol, 1)), n0: [0, 0], H: new Array(64).fill(0), E: {}, phase: "recon", round: 0, side: 0, first: 0, log: [], vp: [0, 0], cd: [[], []], act: null, turns: [0, 0], ta: 0, fin: null, target: Math.round(ZP_R.vp * size / ZP_R.per), over: null, pnp: o.pnp || null, z: M.z.map(L => L.map(p => zpCell(p[0], p[1]))), zi: [1, 0], dif: o.dif || "n", err: [0, (SK_DIF[o.dif] || SK_DIF.n)[1]], ai: [1, (SK_DIF[o.dif] || SK_DIF.n)[3]], eSeed: seed, n: 0, obj: M.o.map(p => ({c: zpCell(p[0], p[1]), v: p[2]})), it: [], spare: [], smk: [], tags: [], wr: [], noise: 0, zom: !!o.zom, rfx: !!o.rfx, sec: null, gone: [0, 0]};
  zpNameAll(g.units);
  [0, 1].forEach(s => { const L = zpSide(s), ld = L.find(u => u.spl); g.n0[s] = L.length; g.spl[s] = ld ? ld.spl : ""; });
  if (o.sec) g.sec = [0, 1].map(() => zpSecRoll());
  zpTerrain(o.ter || "n");
  zpPlaceItems(o.items == null ? (scn === 2 ? ZP_R.scour : ZP_R.items) : +o.items);
  if (g.zom) zpPlaceZ();
  Object.assign(ZP, {view: null, meas: null, sel: null, mode: null, to: null, tgt: null, rq: [], notes: [], fx: null, los: null, ask: null, gen: null, add: 0, tog: []});
  return g;
}
const zpSecRoll = () => (zpRoll(8) - 1) >> 1;
function zpTerrain(ter) {
  const g = ZP.g, zone = g.z[0].concat(g.z[1]), rot = c => 63 - c;
  const T = ter === "r" ? {b: [], e: []} : ZP_TER[ter] || ZP_TER.n;
  if (ter === "r") {
    for (let i = 0; i < 80 && T.b.length < 5; i++) { const x = zpRoll(8) - 1, y = zpRoll(3); if (!T.b.some(b => b[0] === x && b[1] === y)) T.b.push([x, y, zpRoll(8) <= 3 ? 2 : 1]); }
    for (let i = 0; i < 80 && T.e.length < 7; i++) T.e.push([zpRoll(2) === 1 ? "v" : "h", zpRoll(7), zpRoll(3), zpRoll(8) <= 3 ? 2 : 1]);
  }
  T.b.forEach(([x, y, h]) => { const c = zpCell(x, y); if (!zone.includes(c)) { g.H[c] = h; g.H[rot(c)] = h; } });
  const put = (d, x, y, t) => { const [a, b] = zpEdgeCells(d, x, y); if (a >= 0 && b >= 0 && !g.H[a] && !g.H[b]) g.E[`${d}:${x}:${y}`] = t; };
  T.e.forEach(([d, x, y, t]) => { put(d, x, y, t); if (d === "v") put("v", 8 - x, 7 - y, t); else put("h", 7 - x, 8 - y, t); });
}
const zpEdgeCells = (d, x, y) => d === "v" ? [zpCell(x - 1, y), zpCell(x, y)] : [zpCell(x, y - 1), zpCell(x, y)];
function zpEdge(a, b) {
  const g = ZP.g, xa = zpX(a), ya = zpY(a), xb = zpX(b), yb = zpY(b);
  return (xa !== xb ? g.E[`v:${Math.max(xa, xb)}:${ya}`] : g.E[`h:${xa}:${Math.max(ya, yb)}`]) || 0;
}
function zpMirror() {
  const g = ZP.g, m = c => 63 - c, H = g.H.slice(), E = {};
  g.H = H.map((h, i) => H[m(i)]);
  Object.entries(g.E).forEach(([k, t]) => { const [d, x, y] = k.split(":"); E[d === "v" ? `v:${8 - x}:${7 - y}` : `h:${7 - x}:${8 - y}`] = t; });
  g.E = E;
  g.z = g.z.map(L => L.map(m));
  g.obj.concat(g.it).forEach(x => { x.c = m(x.c); });
  g.units.forEach(u => { if (u.c != null) u.c = m(u.c); });
  ZP.los = null; ZP.bg = null;
}
const zpZone = s => ZP.g.z[ZP.g.zi[s]];
const zpEdgeOf = s => zpZone(s).filter(c => { const e = ZP.g.zi[s] ? 7 : 0; return zpY(c) === e; });
function zpExits(u) {
  const g = ZP.g, s = u.side, sc = g.sec && g.sec[s];
  if (s > 1) return [];
  const out = [];
  if (g.scn === 3 || (g.scn === 1 && sc === 3) || (g.scn === 2 && sc === 1)) out.push(...zpEdgeOf(1 - s));
  if (g.scn === 2 && sc !== 2 && (u.it || []).some(i => i.f)) out.push(...zpEdgeOf(s));
  return out;
}

function zpRay(ax, ay, az, bx, by, bz) {
  const g = ZP.g, dx = bx - ax, dy = by - ay, T = [0, 1];
  if (Math.abs(dx) > 1e-9) for (let k = Math.ceil(Math.min(ax, bx)); k <= Math.max(ax, bx); k++) { const t = (k - ax) / dx; if (t > 0 && t < 1) T.push(t); }
  if (Math.abs(dy) > 1e-9) for (let k = Math.ceil(Math.min(ay, by)); k <= Math.max(ay, by); k++) { const t = (k - ay) / dy; if (t > 0 && t < 1) T.push(t); }
  T.sort((p, q) => p - q);
  let pc = -1;
  for (let i = 0; i < T.length - 1; i++) {
    if (T[i + 1] - T[i] < 1e-7) continue;
    const m = (T[i] + T[i + 1]) / 2, c = zpCell(Math.floor(ax + dx * m), Math.floor(ay + dy * m));
    if (c < 0) return false;
    const z0 = az + (bz - az) * T[i], z1 = az + (bz - az) * T[i + 1];
    if (Math.min(z0, z1) < g.H[c] - 1e-6) return false;
    if (pc >= 0 && pc !== c && (zpX(pc) === zpX(c) || zpY(pc) === zpY(c))) {
      const e = zpEdge(pc, c);
      if (e && z0 < (e === 2 ? 1 : 0.45)) return false;
    }
    pc = c;
  }
  return true;
}
const ZP_LEAN = [[0, 0], [0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3], [0.28, 0.28], [-0.28, 0.28], [0.28, -0.28], [-0.28, -0.28]];
function zpLos(a, b) {
  if (a === b) return 2;
  if (!ZP.los) ZP.los = new Int8Array(4096).fill(-1);
  const k = a * 64 + b;
  if (ZP.los[k] >= 0) return ZP.los[k];
  const H = ZP.g.H, ax = zpX(a) + 0.5, ay = zpY(a) + 0.5, bx = zpX(b) + 0.5, by = zpY(b) + 0.5, d = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / d * 0.2, ny = (bx - ax) / d * 0.2;
  const P = [];
  [-1, 0, 1].forEach(s => [0.06, 0.3, 0.52].forEach(z => P.push([bx + nx * s, by + ny * s, H[b] + z])));
  let any = 0, best = 0;
  for (const [lx, ly] of ZP_LEAN) {
    let n = 0;
    for (const p of P) if (zpRay(ax + lx, ay + ly, H[a] + 0.52, p[0], p[1], p[2])) n++;
    if (n) any = 1;
    if (n > best) best = n;
    if (n === P.length) break;
  }
  return ZP.los[k] = best === P.length ? 2 : any;
}
function zpThrough(a, b) {
  const out = [], ax = zpX(a) + 0.5, ay = zpY(a) + 0.5, dx = zpX(b) - zpX(a), dy = zpY(b) - zpY(a), n = Math.max(Math.abs(dx), Math.abs(dy)) * 8;
  for (let i = 0; i <= n; i++) { const c = zpCell(Math.floor(ax + dx * i / n), Math.floor(ay + dy * i / n)); if (!out.includes(c)) out.push(c); }
  return out;
}
function zpSee(a, b) {
  const g = ZP.g, l = zpLos(a, b);
  if (l && g.smk && g.smk.length && a !== b && zpThrough(a, b).some(c => g.smk.some(s => s.c === c))) return 0;
  return l;
}
const zpHaze = (a, b) => { const S = ZP.g.smk; return !!(S && S.length && zpThrough(a, b).some(c => S.some(s => s.c !== c && zpCheb(s.c, c) === 1))); };
const zpRange = (a, b) => Math.max(zpCheb(a, b), Math.abs(ZP.g.H[a] - ZP.g.H[b]));

const zpMv = u => ({fly: zpHas(u, "jp") || zpHas(u, "fly"), gl: zpHas(u, "glide"), veh: zpHas(u, "veh"), big: u.sz > 3});
function zpStep(a, b, m) {
  const H = ZP.g.H, za = H[a], zb = H[b], top = Math.max(za, zb), up = zb - za, dx = zpX(b) - zpX(a), dy = zpY(b) - zpY(a);
  if (m.veh && !m.fly && up) return 0;
  const lev = up > 0 ? up : m.fly || m.gl ? 1 : Math.max(1, -up);
  const wall = (p, q) => { const e = top ? 0 : zpEdge(p, q); return e === 2 || (e === 1 && m.big); };
  if (!dx || !dy) {
    if (wall(a, b)) return m.fly ? 1 : m.veh ? 0 : 2;
    return Math.max(1, lev);
  }
  if (m.fly) return Math.max(1, lev);
  const ok = [zpNb(a, dx, 0), zpNb(a, 0, dy)].some(c => H[c] <= top && !wall(a, c) && !wall(c, b) && !(m.veh && H[c] !== za));
  return ok ? Math.max(1, lev) : 0;
}
function zpFull(u, c) {
  if (u.side === 2) return ZP.g.units.filter(v => v !== u && v.side === 2 && v.c === c).length >= 4;
  return ZP.g.units.reduce((a, v) => a + (v !== u && v.side === u.side && v.c === c ? v.sz : 0), 0) + u.sz > ZP_R.cap;
}
function zpReach(u, sp, from) {
  const D = new Map(), q = [], m = zpMv(u), a = from != null ? from : u.c, F = new Set(ZP.g.units.filter(v => v.side !== u.side && zpOn(v)).map(v => v.c));
  D.set(a, {d: 0, p: null});
  q.push(a);
  while (q.length) {
    let bi = 0;
    for (let i = 1; i < q.length; i++) if (D.get(q[i]).d < D.get(q[bi]).d) bi = i;
    const c = q.splice(bi, 1)[0], e = D.get(c);
    if (c !== u.c && F.has(c)) continue;
    for (const [dx, dy] of ZP_DIR) {
      const b = zpNb(c, dx, dy);
      if (b < 0) continue;
      const s = zpStep(c, b, m);
      if (!s || e.d + s > sp || (b !== u.c && zpFull(u, b))) continue;
      const o = D.get(b);
      if (!o) { D.set(b, {d: e.d + s, p: c}); q.push(b); }
      else if (e.d + s < o.d) { o.d = e.d + s; o.p = c; if (!q.includes(b)) q.push(b); }
    }
  }
  return D;
}
function zpDests(u, kind) {
  const out = new Map(), S = zpSp(u), sp = kind === "sprint" ? S[1] : kind === "fadv" ? 1 : S[0];
  if (u.c == null || zpHas(u, "emp") || sp < 1) return out;
  if (kind === "tele") { for (let c = 0; c < 64; c++) if (c !== u.c && zpRange(u.c, c) <= 2 && !zpFull(u, c)) out.set(c, {d: 1, path: [u.c, c]}); return out; }
  const D = zpReach(u, sp), X = zpExits(u);
  D.forEach((e, c) => { if (c !== u.c) out.set(c, {d: e.d, path: zpPath(D, c)}); });
  if (X.length) { let b = null; X.forEach(c => { const e = D.get(c); if (e && e.d + 1 <= sp && (c === u.c || !zpFoeAt(u, c).length) && (!b || e.d < b.d)) b = {d: e.d, c}; }); if (b) out.set(ZP_OFF, {d: b.d + 1, path: zpPath(D, b.c).concat([ZP_OFF])}); }
  if (kind !== "fadv" && zpHas(u, "agile")) [...out.entries()].forEach(([c, e]) => {
    if (c === ZP_OFF || zpFoeAt(u, c).length) return;
    ZP_DIR.forEach(([dx, dy]) => { const b = zpNb(c, dx, dy); if (b < 0 || b === u.c || out.has(b) || dx * dy || Math.abs(ZP.g.H[b] - ZP.g.H[c]) !== 1 || zpFull(u, b) || zpStep(c, b, zpMv(u)) !== 1) return; out.set(b, {d: e.d, path: e.path.concat([b])}); });
  });
  return out;
}
function zpPath(D, c) { const P = []; for (let k = c; k != null; k = D.get(k).p) P.unshift(k); return P; }

const ZP_DC = new Map();
function zpDist(n, need, rr) {
  n = Math.min(14, Math.max(0, n)); rr = Math.min(n + 2, rr || 0);
  const k = n * 1000 + need * 50 + rr;
  if (ZP_DC.has(k)) return ZP_DC.get(k);
  const o = new Array(15).fill(0);
  if (!n || !need) o[0] = 1;
  else {
    const h = need <= 8 ? 1 / 8 : 0, s = Math.max(0, 9 - need) / 8 - h, q = 1 - s - h, a = zpDist(n - 1, need, rr), b = rr ? zpDist(n - 1, need, rr - 1) : null, c = rr ? zpDist(n, need, rr - 1) : null;
    for (let i = 0; i < 15; i++) {
      let v = i ? s * a[i - 1] + h * o[i - 1] : 0;
      v += q * (rr ? (i ? s * b[i - 1] + h * c[i - 1] : 0) + q * b[i] : a[i]);
      o[i] = v;
    }
  }
  ZP_DC.set(k, o);
  return o;
}
const ZP_DF = new Map();
function zpDiff(A, D) {
  const k = [A.n, A.need, A.rr || 0, D.n, D.need, D.rr || 0].join();
  if (ZP_DF.has(k)) return ZP_DF.get(k);
  const a = zpDist(A.n, A.need, A.rr), d = zpDist(D.n, D.need, D.rr), o = new Array(15).fill(0);
  for (let i = 0; i < 15; i++) for (let j = 0; j < 15; j++) o[Math.max(0, i - j)] += a[i] * d[j];
  ZP_DF.set(k, o);
  return o;
}
function zpShields(t) {
  const L = [];
  if (t.ab.es && !t.esx) L.push(t.ab.es);
  (t.it || []).forEach(i => { if (i.k === "es" && !i.x) L.push(i.n || 2); });
  if (t.c != null) ZP.g.units.forEach(v => { if (v.c === t.c && v.ab.sg && !v.sgx) L.push(v.ab.sg); });
  return L;
}
function zpOutcome(t, P, w, o) {
  o = o || {};
  const arm = Math.max(0, zpAr(t) + (o.ar || 0) - (w.ap || 0) - (o.ap || 0)), left = t.sz - t.dg, tox = w.K && w.K.tox && !zpHas(t, "con") && !zpHas(t, "veh"), one = zpFrail(t) || tox, tough = zpHas(t, "tough") ? 1 : 0;
  let S = [1];
  zpShields(t).forEach(n => { const d = zpDist(n, ZP_R.esNeed, 0), r = new Array(15).fill(0); S.forEach((p, i) => d.forEach((q, j) => { r[Math.min(14, i + j)] += p * q; })); S = r; });
  let kill = 0, inj = 0, any = 0, wd = 0;
  for (let k = 1; k < 15; k++) {
    if (!P[k]) continue;
    any += P[k];
    S.forEach((p, i) => {
      if (!p) return;
      const x = k - i - tough - arm;
      if (x <= 0) return;
      if (one || x > left) kill += P[k] * p; else { inj += P[k] * p; wd += P[k] * p * x; }
    });
  }
  return {kill, inj, any, wd};
}
const zpWorth = t => t.side === 2 ? 0.3 : 0.45 + 0.22 * t.vp + (t.t === "L" ? 0.15 : 0) + (t.sz > 1 ? 0.1 : 0);
const zpRV = (r, t) => (r.kill + r.inj * (t.dg ? 0.28 : 0.38)) * zpWorth(t);

function zpShotSpec(u, w, t, mode, o) {
  o = o || {};
  const c = o.c != null ? o.c : u.c, tc = o.tc != null ? o.tc : t.c, g = ZP.g, H = g.H, eff = mode === "eff", P = [["Shoot", ZP_R.dice]];
  let n = ZP_R.dice, rr = w.K.wof || 0;
  if (w.xw) rr += w.xw;
  if (!w.K.burn) {
    const add = (x, v) => { if (v) { n += v; P.push([x, v]); } };
    if (zpLos(c, tc) === 2) add("Clear Shot", ZP_R.clear);
    if (H[c] > H[tc]) add("High Ground", ZP_R.high);
    if (g.units.some(v => v !== u && v.side === u.side && v.c === tc)) add("Friendly Fire", ZP_R.ff);
    if (eff) add("Firing for Effect", ZP_R.eff);
    if (w.K.scope) add("Sniper Scope", ZP_R.scope);
    else if (zpHas(u, "holo") || zpIt(u, "holo")) add("Holo-Sight", ZP_R.holo);
    if (w.K.tag && g.tags.includes(t.id)) add("Tagged", ZP_R.tag);
    if (!w.K.psy && zpHaze(c, tc)) add("Smoke nearby", ZP_R.smoke);
    if (o.ammo) add(o.ammo === "apam" ? "AP Ammo" : "Ammo", 1);
    if (o.add) add("Command Dice", o.add);
  }
  return {A: {n: Math.max(0, n), need: u.s, rr}, D: {n: ZP_R.dice, need: t.sv}, P, DP: [["Survive", ZP_R.dice]], eff, xap: o.ammo === "apam" ? 1 : 0};
}
function zpFSide(x, y, o, fight) {
  const P = [[fight ? "Fight" : "Survive", ZP_R.dice]], g = ZP.g, c = o.c != null ? o.c : y.c, add = (t, v) => { if (v) P.push([t, v]); };
  const pals = o.wild === x.id ? [] : g.units.filter(v => v !== x && v.side === x.side && v.c === c);
  if (o.moved === x.id) add("Moved in", ZP_R.mv);
  if (pals.length) add("Friend in cube", ZP_R.pal);
  if (y.dg) add("Injured enemy", ZP_R.inj);
  if (x.sz > y.sz) add("Larger", ZP_R.big);
  if (y.pin || o.pinned === y.id) add("Pinned enemy", ZP_R.pin);
  if (fight && zpHas(x, "horde")) add("Horde", pals.filter(v => zpHas(v, "horde")).length);
  if (fight && x.ws.some(w => w.K.hv && !w.pd)) add("Heavy weapon", ZP_R.hv);
  if (o.adds && o.adds[x.id]) add("Command Dice", o.adds[x.id]);
  return {n: Math.max(0, P.reduce((a, p) => a + p[1], 0)), need: fight ? x.f : x.sv, rr: fight ? zpNum(x, "fz") : 0, P};
}
function zpFightSpec(a, d, w, o) {
  o = o || {};
  const A = zpFSide(a, d, o, true), D = zpFSide(d, a, o, !!o.back);
  return {A, D, P: A.P, DP: D.P};
}
const zpArea = w => !!(w.K.gr || w.K.ind || w.K.frag);
const zpLong = w => !!(w.K.hv || w.K.ind);
function zpShotOK(u, w, tc, t, c) {
  const a = c != null ? c : u.c;
  if (a === tc && !w.K.inv) return false;
  const r = zpRange(a, tc);
  if (r > w.r || (w.K.ind && r <= 2)) return false;
  if (t && t.hid && t.hid === ZP.g.round) return false;
  if (w.K.psy || w.K.ind || w.K.gr) return true;
  return a === tc || zpSee(a, tc) > 0;
}
function zpModes(w) {
  const out = [zpLong(w) ? "long" : "n"];
  if (w.K.rf) out.push("eff");
  return out;
}

function zpLog(t, side) { const g = ZP.g; g.log.push({r: g.round, s: side == null ? -1 : side, t: pcNar(g, t)}); if (g.log.length > 400) g.log.splice(0, g.log.length - 400); }
function zpNote(t, side, i) { if (ZP.fast) return; ZP.notes.push({t: pcNar(ZP.g, t), s: side, i: i || "", at: Date.now()}); }
function zpSave() { if (ZP.nosave || !ZP.g) return; try { localStorage.setItem(ZP_LS, JSON.stringify(ZP.g)); } catch (e) {} }
function zpLoadSaved() { try { const g = JSON.parse(localStorage.getItem(ZP_LS) || "null"); return g && g.v === 1 && g.units ? g : null; } catch (e) { return null; } }

const zpD8 = (v, side, ok) => ({kind: "d8", face: R3.geo.d8vals ? R3.geo.d8vals.indexOf(v) : v - 1, v, hit: !!ok, dim: !ok, col: zpCol(side)});
function zpQ(lab, mk, o) { if (!ZP.fast) ZP.rq.push({lab: pcNar(ZP.g, lab), mk, ...(o || {})}); }
function zpRollSet(S) {
  const need = S.need || 99, base = [], re = [], ex = [];
  let rr = S.rr || 0, s = 0;
  for (let i = 0; i < S.n; i++) base.push(zpRoll(8));
  let x = 0, open = 0;
  const eat = L => L.forEach(v => { if (v >= need) { s++; if (v === 8) x++; } else open++; });
  eat(base);
  const redo = () => { const m = Math.min(rr, open); rr -= m; open -= m; if (!m) return; const L = Array.from({length: m}, () => zpRoll(8)); re.push(...L); L.forEach(v => { if (v >= need) { s++; if (v === 8) x++; } }); };
  redo();
  while (x > 0 && ex.length < 30) { const L = Array.from({length: x}, () => zpRoll(8)); x = 0; ex.push(...L); eat(L); redo(); }
  return {base, re, ex, s, open, need};
}
const zpDiceBy = (r, L, side) => L.slice().sort((p, q) => q - p).map(v => zpD8(v, side, v >= r.need));
function zpShowSet(lab, S, r, side, pr) {
  const nd = S.need ? `${S.need}+` : "no successes possible";
  zpQ(`${lab}: ${S.n} dice, ${nd}`, () => zpDiceBy(r, r.base, side), {pr, who: side === 2 ? null : side});
  if (r.re.length) zpQ(`${lab}: re-roll ${r.re.length}, ${nd}`, () => zpDiceBy(r, r.re, side), {pr, who: side === 2 ? null : side});
  if (r.ex.length) zpQ(`${lab}: extra dice for 8s, ${nd}`, () => zpDiceBy(r, r.ex, side), {pr, who: side === 2 ? null : side});
}
function* zpDice(title, sub) { yield {k: "dice", title, sub}; }
function* zpReroll(u, r, x, title) {
  const s = u.side, num = zpSplReady(s) === "numbers" && /Commando/.test(u.nm) && !/Captain|Sergeant/.test(u.nm) ? "numbers" : x === "sv" && zpSplReady(s) === "stalwart" ? "stalwart" : "";
  if (!num || !r.open || s === 2) return 0;
  const v = yield {k: "ask", side: s, at: u.c, q: `${ZP_D.sp[num][0]}: spend a Splat to re-roll ${r.open} failed ${r.open === 1 ? "die" : "dice"} for ${zpNm(u)}?`, opts: [{t: `${ZP_FACE.O[0]} Re-roll`, v: 1, cls: "primary"}, {t: "No", v: 0}], ai: 1};
  if (!v) return 0;
  zpUseSpl(s, num);
  const S = {n: r.open, need: r.need > 8 ? 0 : r.need}, q = zpRollSet(S);
  zpShowSet(`${zpNm(u)}, ${ZP_D.sp[num][0]}`, S, q, s, [u.id]);
  yield* zpDice(title, `${q.s} more ${q.s === 1 ? "success" : "successes"}`);
  r.open = 0;
  return q.s;
}
function* zpDuel(la, A, a, ld, D, d, o) {
  const x = zpRollSet({...A}), y = zpRollSet({...D}), pr = [a ? a.id : null, d ? d.id : null], as = o.as != null ? o.as : a ? a.side : zpOp(d.side), ds = d ? d.side : 1;
  zpShowSet(la, A, x, as, pr);
  zpShowSet(ld, D, y, ds, pr);
  yield* zpDice(o.title, o.sub(x.s, y.s));
  if (d && y.s < x.s) y.s += yield* zpReroll(d, y, o.back ? "f" : "sv", o.title);
  if (a && x.s <= y.s) x.s += yield* zpReroll(a, x, "a", o.title);
  return [x.s, y.s];
}

function zpRun(v) {
  pcClockStop(ZP.g);
  for (;;) {
    if (!ZP.gen) return;
    if (ZP.budget && Date.now() > ZP.budget) { ZP.pend = {v}; return; }
    const r = ZP.gen.next(v);
    v = undefined;
    if (r.done) { ZP.gen = null; ZP.ask = null; zpSave(); zpRender(); return; }
    const y = r.value;
    if (y.k === "ask") {
      if (zpAI(y.side)) { v = typeof y.ai === "function" ? y.ai() : y.ai; continue; }
      ZP.ask = y; ZP.tog = []; zpSeat(y); zpRender(); return;
    }
    if (y.k === "turn") {
      if (zpAI(ZP.g.side)) { v = zpAIPick(); continue; }
      ZP.ask = y; ZP.mode = null; ZP.to = null; ZP.tgt = null; ZP.add = 0; zpSeat(y); zpSave(); zpRender(); return;
    }
    if (y.k === "dep") { ZP.ask = y; zpSeat(y); const n = zpSide(y.side).find(u => !zpOn(u)); ZP.sel = n ? n.id : null; ZP.moveD = false; zpRender(); return; }
    if (y.k === "wait") {
      if (ZP.fast) continue;
      zpRender(); clearTimeout(ZP.timer); ZP.timer = setTimeout(() => zpRun(), y.ms); return;
    }
    if (y.k === "dice") {
      const rq = ZP.rq.slice(); ZP.rq = [];
      if (ZP.fast || !rq.length) continue;
      if (!ZP.show) { zpRender(); clearTimeout(ZP.timer); ZP.timer = setTimeout(() => zpRun(), 420); return; }
      zpRender();
      let gone = false;
      const go = () => { if (gone) return; gone = true; ZP.fx = null; zpRun(); };
      const n = ZP.g.n;
      const pics = pcSides(rq, id => { const u = ZP.g.units.find(v => v.id === id); return u && {img: u.img, side: u.side ? 1 : 0, lbl: u.lb, nm: u.nm, cls: "pc-t"}; });
      if (!pcDice(() => rq.map((q, i) => ({label: q.lab, dice: q.mk(), who: q.who, res: q.res, pics: pics[i]})).filter(q => q.dice.length), `<b>${esc(pcNar(ZP.g, y.title || "Dice"))}</b><small>${esc(pcNar(ZP.g, y.sub || ""))}</small>`, null, () => { if (ZP.g && ZP.g.n === n) go(); }, "dz")) { clearTimeout(ZP.timer); ZP.timer = setTimeout(go, 420); }
      return;
    }
  }
}
function zpSeat(y) {
  const g = ZP.g, s = y.side, tn = y.k === "turn", dep = y.k === "dep";
  ZP.secS = false;
  pcSeat(g, s, {why: tn ? "Your Turn. Activate a model." : dep ? "Deploy your Strike Team." : y.hide ? "Something only you may see." : "You have a choice to make.", key: tn ? `${g.round}.${g.turns}.${g.ta}` : null, ask: dep ? "dep" : null, act: g.phase === "turn" && s === g.side, hide: y.hide, up: () => zpTimeUp(y)});
}
function zpFill(s) { const P = zpSide(s).filter(zpOn).map(x => [x, x.c]); zpAIDeploy(s); P.forEach(([x, c]) => { x.c = c; }); }
function zpTimeUp(y) {
  if (ZP.ask !== y) return;
  const g = ZP.g, s = y.side;
  ZP.menu = null; ZP.drag = null; ZP.sel = null;
  if (y.k === "dep") { zpFill(s); zpAnswer(true); return; }
  if (y.k === "turn") { const u = g.act ? zpUnit(g.act.id) : zpSide(s).find(x => zpOn(x) && !x.done); zpAnswer(!g.act && zpLeft(s) < zpLeft(1 - s) ? {c: "pass"} : {c: "end", id: u.id}); return; }
  const n = (y.opts || []).find(o => /^No\b/.test(o.t));
  zpAnswer(n ? n.v : typeof y.ai === "function" ? y.ai() : y.ai);
}
function zpAnswer(v) { if (!ZP.ask) return; v = pcNetOut(ZP, v); ZP.ask = null; ZP.mode = null; ZP.to = null; ZP.tgt = null; zpRun(v); }
function zpPump(ms) { ZP.budget = Date.now() + ms; const p = ZP.pend; ZP.pend = null; zpRun(p ? p.v : undefined); ZP.budget = 0; return !!ZP.gen; }
function zpGo() { clearTimeout(ZP.timer); ZP.gen = zpMain(); ZP.pend = null; zpRun(); }
const zpPace = (ms) => ({k: "wait", ms});
const zpDie = (s, f) => ZP.g.cd[s].includes(f);
const zpDn = (s, f) => ZP.g.cd[s].filter(x => x === f).length;
function zpSpend(s, f, n) { const L = ZP.g.cd[s]; for (let i = 0; i < (n || 1); i++) { const k = L.indexOf(f); if (k >= 0) L.splice(k, 1); } }
function* zpAddDice(side, q, at, ai, no) {
  const n = side === 2 || no ? 0 : zpDn(side, "D");
  if (!n) return 0;
  const opts = [];
  for (let i = 0; i <= n; i++) opts.push({t: i ? `${ZP_FACE.D[0]} +${i} ${i === 1 ? "die" : "dice"}` : "No extra dice", v: i, cls: i ? "" : "primary"});
  const v = yield {k: "ask", side, q, opts, at, ai: () => ai(n)};
  if (v) { zpSpend(side, "D", v); zpLog(`${side ? "The AI adds" : "You add"} ${v} ${v === 1 ? "die" : "dice"} from Command Dice.`, side); }
  return v;
}
const zpActKey = () => { const g = ZP.g; return g.act ? `${g.act.id}:${g.round}` : `x:${g.round}:${g.turns[0] + g.turns[1]}`; };
function zpSplReady(s) { const g = ZP.g; return s < 2 && g.spl[s] && zpDie(s, "O") && (g.su || [])[s] !== zpActKey() ? g.spl[s] : ""; }
function zpUseSpl(s, k) { const g = ZP.g; zpSpend(s, "O"); g.su = g.su || ["", ""]; g.su[s] = zpActKey(); zpLog(`${s ? "The AI uses" : "You use"} ${ZP_D.sp[k][0]}.`, s); zpNote(ZP_D.sp[k][0], s, "✹"); }
function* zpGuard(t, w, ap, S, val) {
  const s = t.side, k = zpSplReady(s), out = {ar: 0, ap: 0};
  if (k === "bastion") {
    const v = yield {k: "ask", side: s, at: t.c, q: `Bastion: spend a Splat to give ${zpNm(t)} +1 Armour against this attack?`, opts: [{t: `${ZP_FACE.O[0]} +1 Armour`, v: 1, cls: "primary"}, {t: "No", v: 0}], ai: () => val() > 0.18 ? 1 : 0};
    if (v) { zpUseSpl(s, k); out.ar = 1; }
  } else if (k === "starforged" && ap > 0) {
    const n = Math.min(ap, zpDn(s, "O")), opts = [{t: "No", v: 0}];
    for (let i = 1; i <= n; i++) opts.unshift({t: `${ZP_FACE.O[0]} AP -${i}`, v: i, cls: i === 1 ? "primary" : ""});
    const v = yield {k: "ask", side: s, at: t.c, q: `Starforged Armour: lower the AP ${ap} of this attack on ${zpNm(t)}?`, opts, ai: () => zpAr(t) && val() > 0.15 ? Math.min(n, zpAr(t)) : 0};
    if (v) { zpUseSpl(s, k); if (v > 1) zpSpend(s, "O", v - 1); out.ap = -v; }
  }
  return out;
}

function* zpHurt(t, n, o) {
  const g = ZP.g, bits = [];
  if (!zpOn(t) || n <= 0) return;
  let h = n;
  const src = [];
  if (t.ab.es && !t.esx) src.push([t.ab.es, () => { t.esx = 1; }, "Energy Shield"]);
  t.it.forEach(i => { if (i.k === "es" && !i.x) src.push([i.n || 2, () => { i.x = 1; }, "Energy Shield"]); });
  g.units.forEach(v => { if (v.c === t.c && v.ab.sg && !v.sgx) src.push([v.ab.sg, () => { v.sgx = 1; }, "Shield Generator"]); });
  for (const [k, brk, nm] of src) {
    if (h <= 0) break;
    const S = {n: k, need: ZP_R.esNeed}, r = zpRollSet(S), ones = r.base.concat(r.ex).filter(v => v === 1).length, st = Math.min(h, r.s);
    zpShowSet(`${zpNm(t)}, ${nm}`, S, r, t.side, [null, t.id]);
    yield* zpDice(nm, `${r.s} stopped${ones > r.s ? ", and it breaks" : ""}`);
    h -= st;
    if (st) bits.push(`${nm} stops ${st}`);
    if (ones > r.s) { brk(); bits.push(`the ${nm} breaks`); }
  }
  if (h > 0 && zpHas(t, "tough")) { h--; bits.push("Tough ignores 1"); }
  const reach = h > 0, arm = Math.max(0, zpAr(t) + (o.ar || 0) - (o.ap || 0)), b = Math.min(Math.max(0, h), arm);
  if (o.stun) {
    zpLog(`${zpNm(t)} is stunned${bits.length ? ` (${bits.join(", ")})` : ""}.`, zpOp(t.side));
    if (h > 0) { if (!g.act || g.act.id !== t.id) t.done = true; else g.act.ended = true; zpNote(`${zpNm(t)} is stunned`, t.side, "✦"); }
    return;
  }
  if (b) bits.push(`Armour stops ${b}`);
  h -= b;
  const dead = h > 0 && (zpFrail(t) || (o.tox && !zpHas(t, "con") && !zpHas(t, "veh")) || t.dg + h > t.sz);
  zpLog(`${zpNm(t)}: ${n} Potential Damage${bits.length ? `, ${bits.join(", ")}` : ""}. ${h <= 0 ? "No Damage." : dead ? "Dead." : `${h} Damage.`}`, zpOp(t.side));
  if (dead) { yield* zpKill(t, o); return; }
  if (h > 0) {
    t.dg += h;
    zpNote(`${zpNm(t)} is Injured`, t.side, "🩸");
    if (zpHas(t, "ls") && !t.lsx) { t.lsx = 1; t.dg = 0; zpLog(`Life Support heals ${zpNm(t)} completely.`, t.side); }
  } else zpNote(`${zpNm(t)}: no Damage`, t.side, "🛡");
  if (reach) for (const w of t.ws.filter(x => x.K.vol && !x.pd)) {
    const r = zpRoll(8);
    zpQ(`${zpNm(t)}, Volatile: a 1 sets it on fire`, () => [zpD8(r, t.side, r > 1)], {pr: [null, t.id]});
    yield* zpDice("Volatile", r > 1 ? "The fuel is safe" : "The fuel tank ruptures");
    if (r === 1) { w.pd = 1; t.fire = 1; zpLog(`${zpNm(t)}'s ${w.n} ruptures and sets it on fire.`, zpOp(t.side)); }
  }
}
function zpKillVp(t) {
  const g = ZP.g, s = 1 - t.side, x = g.sec ? g.sec[s] : 0;
  let v = t.vp;
  if (t.side === 2) return 0;
  if (g.scn === 1) { if (x === 1) v = Math.floor(v / 2); if (x === 2 && t.t === "L") v *= 2; }
  if (g.scn === 2 && x === 3 && t.it.some(i => i.f)) v++;
  if (g.scn === 3) { if (x === 1 && t.t === "S") v *= 2; if (x === 2 && t.t === "L") v *= 2; if (x === 3 && !g.hh) { const L = zpSide(t.side).filter(q => !q.free).sort((p, q) => q.sz - p.sz || q.p - p.p); if (L[0].sz === t.sz && L[0].p === t.p) { v *= 2; g.hh = 1; } } }
  if (g.scn === 4) { if (x === 2) v = Math.min(1, v); if ((x === 1 && t.t === "L") || (x === 3 && (t.t === "L" || t.t === "S"))) v *= 2; }
  return v;
}
function* zpKill(t, o) {
  const g = ZP.g, by = o.by && o.by.side !== t.side ? o.by : null, c = t.c, s = zpOp(t.side);
  let v = zpKillVp(t);
  if (by && by.side === 2) v = 0;
  if (t.side < 2) g.vp[s] += v;
  if (by) by.k++;
  t.it.forEach(i => { if (i.k !== "jump" && i.k !== "bike" && i.f && !i.x) g.it.push({c, k: i.k, n: i.n, up: 1}); });
  if (t.emp) g.it = g.it.filter(i => !(i.k === "sentry" && i.id === t.id));
  if (zpHas(t, "veh") && !zpIt(t, "bike")) g.wr.push(c);
  Object.assign(t, {c: null, pin: false, fire: 0, it: [], dead: 1, lastC: c});
  if (g.act && g.act.id === t.id) g.act.ended = true;
  zpLog(`${zpNm(t)} is killed${by ? ` by ${zpNm(by)}` : ""}.${t.side < 2 && v ? ` ${s ? "The AI" : "You"} ${s ? "scores" : "score"} ${v} VP.` : ""}`, s);
  zpNote(`${zpNm(t)} is killed`, t.side, "💀");
  if (zpNum(t, "boom")) { zpLog(`BOOM! ${zpNm(t)} explodes.`, s); yield* zpBlastAt(c, zpNum(t, "boom"), {n: "BOOM!", ap: 0, K: {}}, null, t.side); }
  if (t.side < 2 && zpSplReady(s) === "infection" && !g.over && zpSide(s).some(zpOn) && t.t !== "V" && !zpHas(t, "con")) {
    const w = yield {k: "ask", side: s, at: c, q: `Infection: spend a Splat to raise ${zpNm(t)} as a Zombie on your side?`, opts: [{t: `${ZP_FACE.O[0]} Raise a Zombie`, v: 1, cls: "primary"}, {t: "No", v: 0}], ai: 1};
    if (w) { zpUseSpl(s, "infection"); const z = zpSpawn("plague:stage-3z-zombie", s, c, {pin: true, done: true}); if (zpFull(z, c)) { g.units.pop(); zpLog("The cube is full, so no Zombie rises.", s); } }
  }
}
function zpPin(t) {
  if (!zpOn(t) || t.pin) return;
  if (!zpPinnable(t)) { zpLog(`${zpNm(t)} cannot be Pinned.`, t.side); return; }
  t.pin = true;
  const A = ZP.g.act;
  if (A && A.id === t.id) A.ended = true;
  zpLog(`${zpNm(t)} is Pinned.`, zpOp(t.side));
  zpNote(`${zpNm(t)} is Pinned`, t.side, "⬇");
}
function zpFBlock(a, b) {
  if (b < 0) return true;
  const H = ZP.g.H, z = H[a], dx = zpX(b) - zpX(a), dy = zpY(b) - zpY(a);
  if (H[b] > z) return true;
  if (!dx || !dy) return !z && zpEdge(a, b) === 2;
  return ![zpNb(a, dx, 0), zpNb(a, 0, dy)].some(c => H[c] <= z && !(!z && (zpEdge(a, c) === 2 || zpEdge(c, b) === 2)));
}
const zpAway = (a, c) => { const dx = zpX(c) - zpX(a), dy = zpY(c) - zpY(a), ax = Math.abs(dx), ay = Math.abs(dy); return [ax * 2 >= ay ? Math.sign(dx) : 0, ay * 2 >= ax ? Math.sign(dy) : 0]; };
function* zpForced(t, dx, dy, why, pinAfter) {
  const g = ZP.g, a = t.c, b = zpNb(a, dx, dy), s = zpOp(t.side), jp = zpHas(t, "jp") || zpHas(t, "fly"), gl = jp || zpHas(t, "glide");
  if (!zpOn(t)) return;
  if (zpHas(t, "solid") || zpHas(t, "veh") || zpHas(t, "emp")) { zpLog(`${why}: ${zpNm(t)} cannot be moved.`, t.side); if (pinAfter) zpPin(t); return; }
  if (!dx && !dy) { if (pinAfter) zpPin(t); return; }
  if (zpFBlock(a, b)) {
    const [x, y] = yield* zpDuel("The wall", {n: ZP_R.wallN, need: ZP_R.wallNeed}, null, `${zpNm(t)} tries to survive`, {n: ZP_R.dice, need: t.sv}, t, {title: `${zpNm(t)} slams into the wall`, as: s, sub: (p, q) => p > q ? `${p - q} Potential Damage and Pinned` : "Unhurt"});
    zpLog(`${why}: ${zpNm(t)} slams into a wall (${x} against ${y}).`, s);
    if (x > y) { yield* zpHurt(t, x - y, {ap: 0}); zpPin(t); }
    if (pinAfter) zpPin(t);
    return;
  }
  if (zpFull(t, b)) { zpLog(`${why}: the next cube is full, ${zpNm(t)} stays.`, s); if (pinAfter) zpPin(t); return; }
  t.c = b;
  if (g.act && g.act.id !== t.id) g.act.cr = 1;
  zpLog(`${why}: ${zpNm(t)} is moved to ${zpGrid(b)}.`, s);
  yield zpPace(260);
  const f = g.H[a] - g.H[b];
  if (f >= 2 && !gl) {
    const [x, y] = yield* zpDuel(`The fall of ${f} cubes`, {n: ZP_R.wallN + f, need: ZP_R.wallNeed}, null, `${zpNm(t)} tries to survive`, {n: ZP_R.dice, need: t.sv}, t, {title: `${zpNm(t)} falls ${f} cubes`, as: s, sub: (p, q) => p > q ? `${p - q} Potential Damage and Pinned` : "Unhurt but Pinned"});
    zpLog(`${zpNm(t)} falls ${f} cubes (${x} against ${y}).`, s);
    if (x > y) yield* zpHurt(t, x - y, {ap: 0});
    zpPin(t);
  }
  if (pinAfter) zpPin(t);
  if (zpOn(t) && !g.over) yield* zpPick(t);
}
function* zpClash(t) {
  const g = ZP.g;
  if (!zpOn(t) || t.pin || g.over || (g.depth || 0) > 4) return;
  const F = zpFoeAt(t, t.c);
  if (!F.length) return;
  g.depth = (g.depth || 0) + 1;
  const e = yield* zpChoose(t.side, F, `${zpNm(t)} lands among enemies. Who does it fight?`, v => zpFightVal(t, v, {moved: t.id}));
  yield* zpFight(t, e, {moved: t.id});
  g.depth--;
}
function* zpChoose(side, L, q, val) {
  if (L.length < 2) return L[0];
  const id = yield {k: "ask", side, q, at: L[0].c, opts: L.map(v => ({t: esc(zpNm(v)), v: v.id})), ai: () => L.slice().sort((a, b) => val(b) - val(a))[0].id};
  return zpUnit(id);
}
function zpFightVal(a, d, o) {
  let b = -9;
  if (!zpCanFight(a)) return -0.2;
  zpCC(a).forEach(w => { b = Math.max(b, zpFVal(a, d, w, o).v - (w.K.one ? 0.1 : 0)); });
  return b;
}
function zpFVal(a, d, w, o) {
  o = o || {};
  const S = zpFightSpec(a, d, w, o), r = zpOutcome(d, zpDiff(S.A, S.D), w), v0 = zpRV(r, d) + (w.K.kb ? 0.05 * r.any : 0);
  if (o.brk || o.pinned === d.id || d.pin || !zpCanFight(d)) return {v: v0, r, S, back: 0};
  const B = zpBestBack(a, d, w, o), v1 = B ? zpRV(B.r, d) - B.l * 1 : 1e9;
  return v1 < v0 ? {v: v1, r: B.r, S: B.S, back: 1, l: B.l, rb: B.rb} : {v: v0, r, S, back: 0};
}
function zpBestBack(a, d, w, o) {
  let b = null;
  zpCC(d).forEach(q => {
    const S = zpFightSpec(a, d, w, {...o, back: 1}), r = zpOutcome(d, zpDiff(S.A, S.D), w), rb = zpOutcome(a, zpDiff(S.D, S.A), q), l = zpRV(rb, a) - (q.K.one ? 0.1 : 0);
    if (!b || l > b.l) b = {w: q, S, r, rb, l};
  });
  return b;
}
function zpBestCC(a, d, o) { return zpCC(a).map(w => { const q = zpFVal(a, d, w, o); return {w, v: q.v - (w.K.one ? 0.1 : 0), r: q.r}; }).sort((x, y) => y.v - x.v)[0]; }
const zpPct = x => Math.round(x * 100) + "%";
function zpBurnUse(u, w) {
  if (w.wi === -1 || !w.src) return;
  if (w.it) { const i = u.it.findIndex(x => x.k === w.it); if (i >= 0) u.it.splice(i, 1); return; }
  const o = u.ws.find(x => x === w.src);
  if (o) { o.used++; if (o.K.slow && w.r > 0) o.rl = 1; }
}
const zpFmt = P => P.map((p, i) => `${p[0]} ${i && p[1] > 0 ? "+" : ""}${p[1]}`).join(", ");

function* zpFight(a, d, o) {
  const g = ZP.g;
  if (g.over || !zpOn(a) || !zpOn(d) || a.c !== d.c || a.pin) return;
  o = {...o};
  const wasPin = d.pin;
  if (d.pin) { d.pin = false; o.pinned = d.id; zpLog(`${zpNm(d)} stands up to defend itself.`, d.side); }
  if (!zpCanFight(a)) { zpLog(`${zpNm(a)} cannot Fight, so it rolls no successes.`, a.side); if (!zpCanFight(d) || wasPin || o.brk) return; }
  let w = o.w;
  if (!w) {
    const L = zpCC(a);
    if (L.length > 1 && !zpAI(a.side) && zpCanFight(a)) {
      const i = yield {k: "ask", side: a.side, at: a.c, q: `${zpNm(a)} fights ${zpNm(d)} with:`, opts: L.map((x, j) => { const q = zpFVal(a, d, x, o); return {t: `${esc(x.n)} <small>${q.S.A.n} dice, ${zpPct(q.r.kill)} kill</small>`, v: j}; }), ai: 0};
      w = L[i];
    } else w = zpBestCC(a, d, o).w;
  }
  const adds = {};
  o.adds = adds;
  const S0 = zpFightSpec(a, d, w, o);
  let add = o.add || 0;
  if (add) zpSpend(a.side, "D", add);
  else if (!o.asked && zpCanFight(a)) add = yield* zpAddDice(a.side, `${zpNm(a)} fights ${zpNm(d)}: ${S0.A.n} dice, ${S0.A.need}+. Add dice?`, a.c, n => zpAIAdd(S0, d, w, n), zpHas(a, "emp"));
  if (add) adds[a.id] = add;
  let back = false, bw = null;
  if (zpCanFight(d) && !o.brk && !wasPin && !o.stand) {
    const S1 = zpFightSpec(a, d, w, o), B = zpBestBack(a, d, w, o), r1 = zpOutcome(d, zpDiff(S1.A, S1.D), w);
    const v = yield {k: "ask", side: d.side, at: d.c, q: `${zpNm(a)} attacks ${zpNm(d)} with ${w.n} (${S1.A.n} dice, ${S1.A.need || "-"}${S1.A.need ? "+" : ""}). Fight back or just Survive?`, opts: [{t: `⚔ Fight back <small>${B.S.D.n} dice, ${B.S.D.need}+ · ${zpPct(B.r.kill)} die, ${zpPct(B.rb.kill)} kill</small>`, v: 1, cls: "primary"}, {t: `🛡 Survive <small>${S1.D.n} dice, ${S1.D.need}+ · ${zpPct(r1.kill)} die</small>`, v: 0}], ai: () => zpRV(B.r, d) - B.l < zpRV(r1, d) ? 1 : 0};
    back = !!v;
    if (back) {
      const L = zpCC(d);
      bw = B.w;
      if (L.length > 1 && !zpAI(d.side)) { const i = yield {k: "ask", side: d.side, at: d.c, q: `${zpNm(d)} fights back with:`, opts: L.map((x, j) => ({t: `${esc(x.n)}${x.ap ? ` <small>AP${x.ap}</small>` : ""}`, v: j})), ai: 0}; bw = L[i]; }
    }
  }
  o.back = back;
  const S1 = zpFightSpec(a, d, w, o);
  const dd = yield* zpAddDice(d.side, `${zpNm(a)} attacks ${zpNm(d)} (${S1.A.n} dice). Add dice to your ${S1.D.n} ${back ? "Fight" : "Survive"} dice?`, d.c, n => zpAIDef(S1, d, w, n), zpHas(d, "emp"));
  if (dd) adds[d.id] = dd;
  const S = zpFightSpec(a, d, w, o), gd = yield* zpGuard(d, w, w.ap, S, () => { const r = zpOutcome(d, zpDiff(S.A, S.D), w); return r.kill + r.inj * 0.3; });
  if (!zpCanFight(a)) S.A.need = 0;
  if (g.act && (g.act.id === a.id || g.act.id === d.id)) g.act.loud = 1;
  ZP.fx = {a: a.c, b: d.c, s: a.side, cc: 1, id: a.id, t: d.id};
  const [x, y] = yield* zpDuel(`${zpNm(a)}, ${w.n}`, S.A, a, `${zpNm(d)} ${back ? `fights back, ${bw.n}` : "tries to survive"}`, S.D, d, {title: `${zpNm(a)} fights ${zpNm(d)}`, back, sub: (p, q) => p > q ? `${p} against ${q}: ${p - q} Potential Damage on ${zpNm(d)}` : back && q > p ? `${p} against ${q}: ${q - p} Potential Damage on ${zpNm(a)}` : `${p} against ${q}: no effect`});
  zpLog(`${zpNm(a)} attacks ${zpNm(d)} with ${w.n} (${zpFmt(S.P)}), who ${back ? `fights back with ${bw.n}` : "tries to survive"} (${zpFmt(S.DP)}): ${x} against ${y}.`, a.side);
  zpBurnUse(a, w);
  if (bw) zpBurnUse(d, bw);
  if (x > y) {
    yield* zpHurt(d, x - y, {by: a, ap: w.ap + gd.ap, ar: gd.ar, tox: w.K.tox, stun: w.K.stun});
    if (w.K.kb && zpOn(d) && !g.over) yield* zpKnock(a, d, null);
  } else if (back && y > x) {
    yield* zpHurt(a, y - x, {by: d, ap: bw.ap, tox: bw.K.tox, stun: bw.K.stun});
    if (bw.K.kb && zpOn(a) && !g.over) yield* zpKnock(d, a, null);
  } else zpNote("No effect", d.side, "🛡");
  ZP.fx = null;
  yield zpPace(350);
}
function* zpAskDir(side, d, q) {
  const L = ZP_DIR.filter(([dx, dy]) => zpNb(d.c, dx, dy) >= 0);
  const i = yield {k: "ask", side, at: d.c, q, cells: L.map(([dx, dy]) => zpNb(d.c, dx, dy)), ai: () => { const sg = d.side === side ? -1 : 1; return zpNb(d.c, ...L.slice().sort((p, r) => sg * (zpKnockVal(d, r) - zpKnockVal(d, p)))[0]); }};
  return L.find(([dx, dy]) => zpNb(d.c, dx, dy) === i) || L[0];
}
function* zpKnock(a, d, dir) {
  if (zpHas(d, "solid") || zpHas(d, "veh") || zpHas(d, "emp")) return;
  const v = dir || (yield* zpAskDir(a.side, d, `Knockback: push ${zpNm(d)} where?`));
  yield* zpForced(d, v[0], v[1], "Knockback");
  yield* zpClash(d);
}
function zpKnockVal(d, [dx, dy]) {
  const b = zpNb(d.c, dx, dy), H = ZP.g.H;
  if (b < 0 || zpFBlock(d.c, b)) return 1.2;
  if (H[d.c] - H[b] >= 2) return 2;
  return ZP.g.units.filter(v => v.c === b && v.side !== d.side).length * 0.4 + (H[d.c] - H[b]) * 0.3 + pcErrH(`${ZP.g.rs}:${b}`) * 0.1;
}

function* zpShoot(u, w, t, mode, o) {
  o = o || {};
  const g = ZP.g;
  if (g.act && g.act.id === u.id) g.act.loud = 1;
  if (zpSplReady(t.side) === "bodyguard" && /Brood Mother/.test(t.nm) && t.side !== u.side) {
    const near = zpThrough(u.c, t.c), L = zpSide(t.side).filter(v => zpOn(v) && !v.pin && /Crawler|Stalker/.test(v.nm) && near.some(c => c === v.c || (zpCheb(c, v.c) === 1 && v.c !== u.c)));
    if (L.length) {
      const id = yield {k: "ask", side: t.side, at: t.c, q: `Bodyguard: spend a Splat so that another model takes the shot at ${zpNm(t)}?`, opts: L.slice(0, 4).map(v => ({t: `${ZP_FACE.O[0]} ${esc(zpNm(v))}`, v: v.id})).concat([{t: "No", v: 0}]), ai: () => L.slice().sort((p, q) => p.vp - q.vp)[0].id};
      if (id) { zpUseSpl(t.side, "bodyguard"); t = zpUnit(id); zpLog(`${zpNm(t)} steps in and is the target instead.`, t.side); }
    }
  }
  const tc = t.c, K = {...w.K};
  let ap = w.ap;
  if (K.exp) {
    for (let i = 0; i < 9; i++) {
      const r = zpRoll(8), e = r < 3 ? "Blast" : r < 5 ? "Knockback" : r < 7 ? "Weight of Fire (2)" : r === 7 ? "AP3" : "Ominous Hum: BOOM! +1, roll again";
      zpQ("Experimental: roll for the effect", () => [zpD8(r, u.side, true)], {pr: [u.id, t.id]});
      yield* zpDice("Experimental weapon", e);
      zpLog(`${zpNm(u)}'s ${w.n}: ${e}.`, u.side);
      if (r === 8) { u.ab.boom = (u.ab.boom || 0) + 1; continue; }
      if (r < 3) K.bl = 1; else if (r < 5) K.kb = 1; else if (r < 7) K.wof = (K.wof || 0) + 2; else ap += 3;
      break;
    }
  }
  const W = {...w, K, ap}, S = zpShotSpec(u, W, t, mode, o);
  W.ap += S.xap;
  if (o.ammo) { const i = u.it.findIndex(x => x.k === o.ammo); if (i >= 0) u.it.splice(i, 1); }
  if (o.add) zpSpend(u.side, "D", o.add);
  else if (zpAI(u.side) && !zpHas(u, "emp") && !K.burn) { const n = yield* zpAddDice(u.side, "", u.c, m => zpAIAdd(S, t, W, m)); if (n) { S.A.n += n; S.P.push(["Command Dice", n]); } }
  ZP.fx = {a: u.c, b: tc, s: u.side, id: u.id, t: t.id};
  yield zpPace(zpAI(u.side) ? 500 : 120);
  if (K.inv) {
    const S2 = {n: ZP_R.dice, need: u.s}, r = zpRollSet(S2);
    zpShowSet(`${zpNm(u)}, ${w.n}: 2 successes needed`, S2, r, u.side, [u.id, t.id]);
    yield* zpDice(`${zpNm(u)} uses ${w.n} on ${zpNm(t)}`, r.s >= 2 ? "It can activate again" : "No effect");
    zpLog(`${zpNm(u)} uses ${w.n} on ${zpNm(t)}: ${r.s} successes. ${r.s >= 2 ? "It can activate again." : "No effect."}`, u.side);
    if (r.s >= 2) t.done = false;
    zpBurnUse(u, w); ZP.fx = null;
    return;
  }
  if (K.burn) {
    const V = zpAt(tc), S2 = {...S.A};
    const a = zpRollSet(S2), D = V.map(v => ({v, S: {n: ZP_R.dice, need: v.sv}})).map(q => ({...q, r: zpRollSet(q.S)}));
    zpShowSet(`${zpNm(u)}, ${w.n}`, S2, a, u.side, [u.id, t.id]);
    D.forEach(q => zpShowSet(`${zpNm(q.v)} tries to survive`, q.S, q.r, q.v.side, [u.id, q.v.id]));
    yield* zpDice(`${zpNm(u)} fires ${w.n}`, D.map(q => `${zpNm(q.v)}: ${Math.max(0, a.s - q.r.s)}`).join(", "));
    zpLog(`${zpNm(u)} fires ${w.n} at ${zpGrid(tc)}: ${a.s} successes. Everybody there is set on fire.`, u.side);
    zpBurnUse(u, w);
    for (const q of D) { q.v.fire = 1; if (a.s > q.r.s) yield* zpHurt(q.v, a.s - q.r.s, {by: u, ap: W.ap, tox: K.tox}); if (g.over) return; }
    ZP.fx = null;
    return;
  }
  const dd = yield* zpAddDice(t.side, `${zpNm(u)} ${S.eff ? "fires for effect at" : "shoots"} ${zpNm(t)} with ${w.n} (${S.A.n} dice, ${S.A.need}+). Add dice to your ${S.D.n} Survive dice?`, tc, n => zpAIDef(S, t, W, n), zpHas(t, "emp"));
  if (dd) { S.D.n += dd; S.DP.push(["Command Dice", dd]); }
  const gd = S.eff || K.bl ? {ar: 0, ap: 0} : yield* zpGuard(t, W, W.ap, S, () => { const r = zpOutcome(t, zpDiff(S.A, S.D), W); return r.kill + r.inj * 0.3; });
  const [x, y] = yield* zpDuel(`${zpNm(u)}, ${w.n}`, S.A, u, `${zpNm(t)} tries to survive`, S.D, t, {title: `${zpNm(u)} ${S.eff ? "fires for effect at" : "shoots"} ${zpNm(t)}`, sub: (p, q) => p > q ? S.eff ? `${p} against ${q}: Pinned` : K.bl ? `${p} against ${q}: thrown` : `${p} against ${q}: ${p - q} Potential Damage` : `${p} against ${q}: ${K.sup || K.bl ? "missed, but Pinned" : "no effect"}`});
  zpLog(`${zpNm(u)} ${S.eff ? "fires for effect at" : "shoots"} ${zpNm(t)} with ${w.n} (${zpFmt(S.P)}): ${x} against ${y}.`, u.side);
  zpBurnUse(u, w);
  if (S.eff) { if (x > y) zpPin(t); else zpNote(`${zpNm(t)} keeps its nerve`, t.side, "🛡"); }
  else if (K.bl) {
    const V = zpAt(tc);
    if (x > y) {
      for (const v of V) {
        if (!zpOn(v) || v.c !== tc) continue;
        let d;
        if (v === t) { const r = zpRoll(8); d = ZP_DIR[r - 1]; zpQ(`${zpNm(v)} is thrown: roll for direction`, () => [zpD8(r, u.side, true)], {pr: [u.id, v.id]}); yield* zpDice("Blast", `${zpNm(v)} is thrown`); }
        else d = yield* zpAskDir(u.side, v, `Blast: throw ${zpNm(v)} where?`);
        yield* zpForced(v, d[0], d[1], "Blast", true);
      }
    } else V.forEach(zpPin);
  } else {
    if (x > y) yield* zpHurt(t, x - y, {by: u, ap: W.ap + gd.ap, ar: gd.ar, tox: K.tox, stun: K.stun});
    else zpNote(`${zpNm(t)}: missed`, t.side, "💨");
    if (K.kb && x > y && zpOn(t) && !g.over) { const [dx, dy] = zpAway(u.c, tc); yield* zpKnock(u, t, [dx, dy]); }
  }
  if (K.sup) zpAt(tc).forEach(zpPin);
  ZP.fx = null;
}
function* zpExplode(u, w, cell) {
  const g = ZP.g, see = zpFoeAt(u, cell).some(v => zpSee(u.c, v.c) > 0), nd = w.K.ind && !see ? 2 : 1, S = {n: ZP_R.dice, need: u.s};
  let c = cell;
  if (g.act && g.act.id === u.id) g.act.loud = 1;
  ZP.fx = {a: u.c, b: cell, s: u.side, id: u.id, arc: 1};
  yield zpPace(zpAI(u.side) ? 500 : 120);
  const r = zpRollSet(S);
  zpShowSet(`${zpNm(u)}, ${w.n}: ${nd} success${nd > 1 ? "es" : ""} needed`, S, r, u.side, [u.id]);
  yield* zpDice(`${zpNm(u)} ${w.K.gr ? "throws" : "fires"} ${w.n}`, r.s >= nd ? "On target" : "It scatters");
  zpLog(`${zpNm(u)} ${w.K.gr ? "throws" : "fires"} ${w.n} at ${zpGrid(cell)}${nd > 1 ? " without seeing it" : ""}: ${r.s >= nd ? "on target" : "it scatters"}.`, u.side);
  zpBurnUse(u, w);
  if (r.s < nd) {
    const q = zpRoll(8), [dx, dy] = ZP_DIR[q - 1], b = zpNb(cell, dx, dy);
    zpQ("Scatter: roll for direction", () => [zpD8(q, u.side, true)], {pr: [u.id]});
    yield* zpDice("Scatter", b < 0 && w.K.ind ? "It misses the battlefield" : "");
    if (w.K.ind) { if (b < 0) { zpLog(`${w.n} misses the battlefield.`, u.side); ZP.fx = null; return; } c = b; }
    else if (!zpFBlock(cell, b)) c = b;
    else zpLog("It bounces off the wall and stays.", u.side);
  }
  ZP.fx = {a: u.c, b: c, s: u.side, id: u.id, boom: 1};
  if (w.K.smk) { if (!g.smk.some(s => s.c === c)) g.smk.push({c}); zpLog(`Smoke fills ${zpGrid(c)}.`, u.side); yield zpPace(400); ZP.fx = null; return; }
  if (w.K.stg) { zpAt(c).forEach(v => { if (g.act && g.act.id === v.id) g.act.ended = true; else v.done = true; zpLog(`${zpNm(v)} is stunned and counts as activated.`, u.side); }); yield zpPace(400); ZP.fx = null; return; }
  yield* zpBlastAt(c, w.K.frag || w.K.ind, w, u);
  ZP.fx = null;
  yield zpPace(250);
}
function* zpBlastAt(c, n, w, by, side) {
  const g = ZP.g, V = zpAt(c), s = by ? by.side : side != null ? side : 0;
  if (!V.length) { zpNote("Nobody is hit", s, "💥"); yield zpPace(400); return; }
  const S = {n, need: ZP_R.fragNeed}, a = zpRollSet(S), R = V.map(t => { const q = {n: ZP_R.dice, need: t.sv}; return {t, q, d: zpRollSet(q)}; }), id = by ? by.id : null;
  zpShowSet(`${w.n} explodes, Frag (${n})`, S, a, s, [id, V.length === 1 ? V[0].id : null]);
  R.forEach(x => zpShowSet(`${zpNm(x.t)} tries to survive`, x.q, x.d, x.t.side, [id, x.t.id]));
  yield* zpDice(`${w.n} goes off`, R.map(x => `${zpNm(x.t)}: ${Math.max(0, a.s - x.d.s)}`).join(", "));
  for (const x of R) { if (!zpOn(x.t)) continue; const h = a.s - x.d.s; if (h > 0) yield* zpHurt(x.t, h, {by, ap: w.ap || 0}); else zpLog(`${zpNm(x.t)} survives the explosion (${a.s} against ${x.d.s}).`, x.t.side); if (g.over) return; }
  for (const x of R) {
    const t = x.t;
    if (!zpOn(t) || t.c !== c) continue;
    if (zpHas(t, "solid") || zpHas(t, "veh") || zpHas(t, "emp")) { zpPin(t); continue; }
    const r = zpRoll(8);
    zpQ(`${zpNm(t)} is thrown: roll for direction`, () => [zpD8(r, s, true)], {pr: [id, t.id]});
    yield* zpDice(w.n, `${zpNm(t)} is thrown`);
    yield* zpForced(t, ZP_DIR[r - 1][0], ZP_DIR[r - 1][1], w.n, true);
    if (g.over) return;
  }
}

function* zpMove(u, path, kind) {
  const g = ZP.g, from = u.c, vol = !["scout", "recon", "rope", "tele", "zom"].includes(kind);
  if (vol && path.length > 1 && zpFoeAt(u, from).length) {
    const L = zpFoeAt(u, from).filter(v => !v.pin && zpCanFight(v));
    if (L.length) {
      const e = yield* zpChoose(L.some(v => v.side < 2) ? L.find(v => v.side < 2).side : 2, L, `${zpNm(u)} breaks away. Who attacks it?`, v => zpFightVal(v, u, {brk: 1}));
      zpLog(`${zpNm(u)} breaks away: ${zpNm(e)} gets a free Fight.`, e.side);
      yield* zpFight(e, u, {brk: 1});
      if (g.over || !zpOn(u) || u.pin) return;
      if (u.c !== from) { zpLog(`${zpNm(u)} was moved, so its movement ends.`, u.side); return; }
    }
  }
  for (let i = 1; i < path.length; i++) {
    if (path[i] === ZP_OFF) { yield* zpLeave(u); return; }
    u.c = path[i];
    if (g.act && g.act.id === u.id) g.act.cr = 1;
    yield zpPace(210);
    if (i < path.length - 1 && g.it.some(x => x.c === u.c) && !zpFoeAt(u, u.c).length) { yield* zpPick(u); if (g.over || !zpOn(u) || u.pin || (g.act && g.act.id === u.id && g.act.ended)) return; }
  }
  if (u.c !== from) zpLog(`${zpNm(u)} ${{sprint: "sprints", tele: "teleports", scout: "scouts", zom: "shambles"}[kind] || "moves"} to ${zpGrid(u.c)}.`, u.side);
  if (["scout", "recon", "rope"].includes(kind)) return;
  if (g.over) return;
  let F = zpFoeAt(u, u.c);
  if (F.length && (u.c !== from || kind === "tele")) {
    const s = F[0].side;
    if (s < 2 && zpSplReady(s) === "rope") {
      const L = F.filter(v => v.side === s && !v.done && !v.pin && !zpHas(v, "veh") && v.sp[0]);
      if (L.length) {
        const cells = v => [...zpReach(v, 1).keys()].filter(c => c !== v.c && !zpFoeAt(v, c).length), v = L.sort((p, q) => q.vp - p.vp)[0], C = cells(v);
        const c = C.length ? yield {k: "ask", side: s, at: v.c, q: `Rope-a-dope: spend a Splat to move ${zpNm(v)} 1 cube away? Tap a cube.`, cells: C, opts: [{t: "No", v: -1}], ai: () => zpFightVal(u, v, {moved: u.id}) > 0.12 ? C.slice().sort((p, q) => zpPos(v, q) - zpPos(v, p))[0] : -1} : -1;
        if (c >= 0) { zpUseSpl(s, "rope"); v.c = c; zpLog(`${zpNm(v)} slips away to ${zpGrid(c)}.`, s); yield zpPace(300); F = zpFoeAt(u, u.c); }
      }
    }
    if (F.length) {
      const t = u.side === 2 ? F[zpRoll(F.length) - 1] : yield* zpChoose(u.side, F, `Who does ${zpNm(u)} fight?`, v => zpFightVal(u, v, {moved: u.id}));
      yield* zpFight(u, t, {moved: u.id});
      return;
    }
  }
  yield* zpPick(u);
}
function* zpLeave(u) {
  const g = ZP.g, s = u.side, own = zpEdgeOf(s).includes(u.c), sc = g.sec ? g.sec[s] : 0, F = u.it.filter(i => i.f).length;
  let v = 0;
  if (own && g.scn === 2 && F) v = F;
  else if (g.scn === 3) v = u.vp;
  else if (g.scn === 1 && sc === 3) v = u.vp * 2;
  else if (g.scn === 2 && sc === 1) v = u.vp * 2 + F;
  g.vp[s] += v; g.gone[s]++;
  Object.assign(u, {c: null, off: 1, dead: 0});
  if (g.act && g.act.id === u.id) g.act.ended = true;
  zpLog(`${zpNm(u)} leaves the battlefield. ${s ? "The AI scores" : "You score"} ${v} VP.`, s);
  zpNote(`${zpNm(u)} leaves: ${v} VP`, s, "⇥");
  yield zpPace(350);
}

const zpItNm = i => `${ZP_IT[i.k][1]}${i.k === "es" ? ` (${i.n || 2})` : ""}`;
const zpCanCarry = u => u.side < 2 && !zpHas(u, "beast") && !zpHas(u, "emp") && !u.ab.veh;
const zpItCap = u => zpHas(u, "scav") ? 3 : 1;
const zpItVal = (u, i) => { const b = ZP_IT[i.k][2]; if (i.x) return 0; if (["ammo", "apam", "holo"].includes(i.k) && !zpGuns(u).some(w => !w.K.ind && !w.K.burn)) return 0.1; if (i.k === "sentry" && zpHas(u, "eng")) return 1.5; return b; };
function* zpPick(u) {
  const g = ZP.g;
  for (let k = 0; k < 4; k++) {
    const L = zpOn(u) ? g.it.filter(i => i.c === u.c && !(u.pass || []).includes(g.it.indexOf(i))) : [];
    if (!L.length || !zpCanCarry(u) || zpFoeAt(u, u.c).length) return;
    const skip = L.every(i => i.up);
    const n = yield {k: "ask", side: u.side, at: u.c, q: `${zpNm(u)} may pick up an item here.`, opts: L.map((i, j) => ({t: i.up ? `${ZP_IT[i.k][0]} ${zpItNm(i)}` : "? Face-down item", v: j, cls: j ? "" : "primary"})).concat([{t: "Leave it", v: -1}]), ai: () => { if (!skip) return L.findIndex(i => !i.up); const b = L.map((i, j) => [zpItVal(u, i), j]).sort((p, q) => q[0] - p[0])[0], w = u.it.length < zpItCap(u) ? 0.2 : Math.min(...u.it.map(i => zpItVal(u, i))); return b[0] > w + 0.15 ? b[1] : -1; }};
    if (n < 0) return;
    const i = L[n], was = i.up;
    i.up = 1;
    if (!was) { zpLog(`${zpNm(u)} finds ${i.k === "ammo" || i.k === "intel" ? "" : "a "}${zpItNm(i)}.`, u.side); zpNote(zpItNm(i), u.side, ZP_IT[i.k][0]); yield zpPace(300); }
    if (i.k === "trap") {
      g.it.splice(g.it.indexOf(i), 1);
      if (zpHas(u, "eng") || zpHas(u, "scav")) { zpLog(`${zpNm(u)} defuses the Booby Trap.`, u.side); if (g.act && g.act.id === u.id) g.act.ended = true; return; }
      zpLog("Booby Trap! It explodes.", zpOp(u.side));
      const c = u.c;
      ZP.fx = {a: c, b: c, s: 1, boom: 1};
      yield* zpBlastAt(c, 3, {n: "Booby Trap", ap: 0, K: {}}, null, zpOp(u.side));
      ZP.fx = null;
      return;
    }
    if (i.k === "intel") {
      g.it.splice(g.it.indexOf(i), 1);
      const sc = g.sec ? g.sec[u.side] : 0, v = g.scn === 2 ? sc === 2 ? 5 : 2 : 1;
      g.vp[u.side] += v;
      zpLog(`Intel: ${u.side ? "the AI scores" : "you score"} ${v} VP.`, u.side); zpNote(`Intel: ${v} VP`, u.side, "ⓘ");
      continue;
    }
    if (!was && g.spare.length && zpSplReady(u.side) === "lucky") {
      const v = yield {k: "ask", side: u.side, at: u.c, q: `Strike It Lucky: spend a Splat to swap the ${zpItNm(i)} for a random unused item?`, opts: [{t: `${ZP_FACE.O[0]} Swap`, v: 1}, {t: "Keep it", v: 0, cls: "primary"}], ai: () => zpItVal(u, i) < 0.8 ? 1 : 0};
      if (v) { zpUseSpl(u.side, "lucky"); const L2 = g.spare.filter(x => x !== "trap" && x !== "intel"); if (L2.length) { const q = L2[zpRoll(L2.length) - 1]; g.spare.splice(g.spare.indexOf(q), 1); g.spare.push(i.k); i.k = q; i.n = q === "es" ? 2 : 0; zpLog(`${zpNm(u)} now has ${zpItNm(i)}.`, u.side); } }
    }
    let drop = null;
    if (u.it.length >= zpItCap(u)) {
      const A = u.it.concat([i]);
      const j = yield {k: "ask", side: u.side, at: u.c, q: `${zpNm(u)} can carry ${zpItCap(u)}. Which item stays here?`, opts: A.map((x, q) => ({t: `${ZP_IT[x.k][0]} ${zpItNm(x)}`, v: q})), ai: () => A.map((x, q) => [zpItVal(u, x) + (x.f ? 0.1 : 0), q]).sort((p, q) => p[0] - q[0])[0][1]};
      drop = A[j];
      if (drop === i) return;
      u.it.splice(j, 1);
    }
    g.it.splice(g.it.indexOf(i), 1);
    u.it.push({k: i.k, n: i.n, x: i.x, f: 1});
    if (drop) { g.it.push({c: u.c, k: drop.k, n: drop.n, x: drop.x, up: 1}); return; }
  }
}
function zpPlaceItems(n) {
  const g = ZP.g, Z = g.z[0].concat(g.z[1]);
  if (!n) return;
  let P = ZP_POOL.slice();
  for (let i = P.length - 1; i > 0; i--) { const j = zpRoll(i + 1) - 1; [P[i], P[j]] = [P[j], P[i]]; }
  if (g.scn === 2 && !P.slice(0, n).includes("intel")) { const j = P.indexOf("intel"); P[j] = P[0]; P[0] = "intel"; }
  for (let i = 0; i < n && P.length; i++) { const c = zpCell(zpRoll(8) - 1, zpRoll(8) - 1), k = P.shift(); if (Z.includes(c)) continue; g.it.push({c, k, n: k === "es" ? 2 : 0, up: 0}); }
  g.spare = P;
}

function* zpSecond(s) {
  const g = ZP.g, S = g.sec;
  if (!zpAI(s)) { const k = S[s], x = ZP_SEC[g.scn][k]; yield {k: "ask", side: s, hide: pcP(g) ? 1 : 0, q: `Your secret mission: ${x[0]}. ${x[1]} The AI's stays hidden until the end.`, opts: [{t: "Understood", v: 1, cls: "primary"}], ai: 1}; }
}
function* zpRecon() {
  const g = ZP.g;
  yield {k: "ask", side: 0, q: "", opts: [{t: "🎲 Roll the Recon test", v: 1, cls: "primary"}], ai: 1};
  let a, b;
  const ld = [0, 1].map(s => zpSide(s).find(u => u.rec)), A = ld.map(u => ({n: 5, need: u ? u.rec : 8}));
  do {
    const x = zpRollSet({...A[0]}), y = zpRollSet({...A[1]});
    zpShowSet("Recon test, you roll", A[0], x, 0, [ld[0] && ld[0].id, ld[1] && ld[1].id]);
    zpShowSet("Recon test, the AI rolls", A[1], y, 1, [ld[0] && ld[0].id, ld[1] && ld[1].id]);
    a = x.s; b = y.s;
    yield* zpDice("Recon test", a === b ? `${a} each. Roll again` : `You ${a}, AI ${b}`);
    zpLog(`Recon test: you ${a}, AI ${b}.${a === b ? " Roll again." : ""}`, a > b ? 0 : 1);
  } while (a === b);
  g.first = a > b ? 0 : 1;
  g.rn = g.rfx ? Math.abs(a - b) : 0;
  g.phase = "zone";
}
function* zpReconDo() {
  const g = ZP.g, s = g.first;
  if (!g.rn) return;
  const R = Array.from({length: g.rn}, () => zpRoll(8));
  g.rn = 0;
  const T = {1: "Look at 1 item", 2: "Look at 3 items", 3: "Discard an item", 4: "Move 1 model", 5: "Move 2 models", 6: "Move 3 models", 7: "Flank with 1 model", 8: "Choose any"};
  zpQ(`Recon effects: ${s ? "the AI rolls" : "you roll"} ${R.length}`, () => R.map(d => zpD8(d, s, true)), {who: s, res: R.map(d => T[d]).join(", ")});
  yield* zpDice("Recon effects", "");
  for (let r of R) {
    if (r === 8) r = yield {k: "ask", side: s, dock: 1, q: "Choose a Recon effect.", opts: [1, 2, 3, 4, 5, 6, 7].map(k => ({t: T[k], v: k})), ai: 6};
    zpLog(`${s ? "AI" : "Your"} Recon effect: ${T[r]}.`, s);
    const down = () => g.it.filter(i => !i.up);
    if (r < 3) {
      for (let i = 0; i < (r === 1 ? 1 : 3) && down().length; i++) {
        if (zpAI(s)) continue;
        const c = yield {k: "ask", side: s, dock: 1, q: "Tap a face-down item to look at it.", cells: [...new Set(down().map(x => x.c))], opts: [{t: "Done", v: -1}], ai: -1};
        if (c < 0) break;
        const L = down().filter(x => x.c === c);
        yield {k: "ask", side: s, at: c, q: `There: ${L.map(zpItNm).join(", ")}.`, opts: [{t: "OK", v: 1, cls: "primary"}], ai: 1};
      }
    } else if (r === 3) {
      if (!down().length) continue;
      const c = yield {k: "ask", side: s, dock: 1, q: "Tap an item to discard it unseen.", cells: [...new Set(down().map(x => x.c))], opts: [{t: "None", v: -1}], ai: () => { const L = down().sort((p, q) => Math.abs(zpY(p.c) - (zpY(zpZone(0)[0]))) - Math.abs(zpY(q.c) - (zpY(zpZone(0)[0])))); return L[0].c; }};
      if (c >= 0) { g.it.splice(g.it.findIndex(x => x.c === c && !x.up), 1); zpLog(`The item in ${zpGrid(c)} is gone.`, s); }
    } else if (r < 7) {
      const moved = [];
      for (let i = 0; i < r - 3; i++) {
        const L = zpSide(s).filter(u => zpOn(u) && !moved.includes(u.id) && u.sp[0]);
        const can = u => [...zpReach(u, 1).keys()].filter(c => c !== u.c && !zpFoeAt(u, c).length);
        if (!L.length) break;
        const id = yield {k: "ask", side: s, dock: 1, q: `Recon: pick a model to move 1 cube (${i + 1} of ${r - 3}).`, opts: L.map(u => ({t: esc(zpNm(u)), v: u.id})).concat([{t: "Done", v: 0}]), ai: () => { const b = L.map(u => { const C = can(u); return [u.id, C.length ? Math.max(...C.map(c => zpPos(u, c))) - zpPos(u, u.c) : -1]; }).sort((p, q) => q[1] - p[1])[0]; return b[1] > 0 ? b[0] : 0; }};
        if (!id) break;
        const u = zpUnit(id), C = can(u);
        moved.push(id);
        if (!C.length) continue;
        const c = yield {k: "ask", side: s, at: u.c, q: `Move ${zpNm(u)} to which cube?`, cells: C, opts: [{t: "Stay", v: -1}], ai: () => C.slice().sort((p, q) => zpPos(u, q) - zpPos(u, p))[0]};
        if (c >= 0) { yield* zpMove(u, [u.c, c], "recon"); yield* zpPick(u); }
      }
    } else {
      const L = zpSide(s).filter(zpOn);
      if (L.length < 2) continue;
      const id = yield {k: "ask", side: s, dock: 1, q: "Flank: which model comes in from the left or right edge at the end of Round 1?", opts: L.map(u => ({t: esc(zpNm(u)), v: u.id})).concat([{t: "None", v: 0}]), ai: 0};
      if (id) { const u = zpUnit(id); u.c = null; u.flank = 1; zpLog(`${zpNm(u)} leaves to flank.`, s); }
    }
  }
}

const zpBeginNeed = u => !!(u.fire || (u.dg && zpHas(u, "ramp")));
const zpIdle = u => zpHas(u, "rem") && !zpPals(u).some(v => zpHas(v, "eng") && zpRange(u.c, v.c) <= 3);
function zpCan(u) {
  const g = ZP.g, A = g.act && g.act.id === u.id ? g.act : null, sh = A ? A.sh : [], lg = A ? A.lg : false, s = u.side;
  const none = {begin: 0, stand: 0, adv: 0, sprint: 0, shoot: 0, lshoot: 0, aslt: 0, fadv: 0, fshoot: 0, faslt: 0, tele: 0, aux: 0, hold: 0};
  if (g.act && !A) return none;
  if (!zpOn(u) || u.done || (A && A.ended)) return none;
  if (!A && zpBeginNeed(u)) return {...none, begin: 1};
  if (zpIdle(u)) return none;
  if (u.pin) return {...none, stand: sh.length || lg ? 0 : 1};
  const F = zpFoeAt(u, u.c), foe = F.length > 0, hot = F.some(v => !v.pin), emp = zpHas(u, "emp"), mob = A && A.mob;
  const S = k => !lg && sh.length < 2 && !sh.includes(k), L = !lg && !sh.length, fr = f => (!A || !A.fr) && zpDie(s, f) && !emp, G = zpGuns(u), f0 = A && A.foe;
  return {begin: 0, stand: 0, adv: S("adv") && !emp && !mob && zpSp(u)[0] > 0, sprint: L && !foe && !f0 && !emp && !mob && zpSp(u)[1] > 0, shoot: G.length > 0 && !foe && !f0 && (S("shoot") || !!(A && A.ft != null)), lshoot: G.length > 0 && !foe && !f0 && (L || !!(A && A.ft != null && A.lg)), aslt: foe && L && zpCanFight(u), fadv: fr("A") && zpSp(u)[0] > 0, fshoot: G.length > 0 && !foe && fr("S"), faslt: foe && fr("F") && zpCanFight(u), tele: S("aux") && !hot && zpHas(u, "tele"), aux: S("aux") && !hot && !emp};
}
function zpAux(u, C) {
  const g = ZP.g, out = [];
  if (!(C || zpCan(u)).aux) return out;
  const live = v => !zpHas(v, "con") && !zpHas(v, "veh"), P = zpAt(u.c, u.side);
  if (zpHas(u, "medic")) P.filter(v => v.dg && live(v)).forEach(v => out.push({k: "medic", t: v.id, n: `✚ Medic: heal ${zpNm(v)}`}));
  if (zpIt(u, "medi") && !zpFoeAt(u, u.c).length) P.filter(v => v.dg && live(v)).forEach(v => out.push({k: "medi", t: v.id, n: `✚ Medi-Pack: heal ${zpNm(v)}`}));
  u.ws.forEach((w, i) => { if (w.rl) out.push({k: "load", t: u.id, w: i, n: `⟳ Reload ${w.n}`}); });
  if (zpHas(u, "load")) P.filter(v => v !== u).forEach(v => v.ws.forEach((w, i) => { if (w.rl) out.push({k: "load", t: v.id, w: i, n: `⟳ Reload ${zpNm(v)}'s ${w.n}`}); }));
  const tg = zpWs(u).find(w => w.K.tag);
  if (tg) zpFoes(u).filter(t => !g.tags.includes(t.id) && t.c !== u.c && zpRange(u.c, t.c) <= tg.r && zpSee(u.c, t.c) && !(t.hid === g.round)).forEach(t => out.push({k: "tag", t: t.id, n: `◎ Tag ${zpNm(t)}`}));
  if (zpNum(u, "boom")) out.push({k: "boom", n: `💥 Explode, Frag (${zpNum(u, "boom")})`});
  if (zpHas(u, "eng")) {
    P.concat().forEach(v => { if (zpIt(v, "sentry")) out.push({k: "emp", t: v.id, n: "⛭ Set up the Sentry Gun"}); });
    P.filter(v => zpHas(v, "emp")).forEach(v => out.push({k: "pack", t: v.id, n: "⛭ Pack the Sentry Gun"}));
  }
  return out;
}
const zpSmokeOk = u => zpHas(u, "txs") && !u.txsx && zpOn(u) && !u.done;
function zpShots(u, o) {
  o = o || {};
  const g = ZP.g, C = o.can || zpCan(u), A = g.act && g.act.id === u.id ? g.act : null, c = o.c != null ? o.c : u.c, out = [];
  if (!(C.shoot || C.lshoot || C.fshoot) && !o.force) return out;
  const second = A && A.ft != null;
  zpGuns(u).forEach(w => {
    if (second && w.wi === A.ft) return;
    zpModes(w).forEach(m => {
      const long = zpLong(w), ok = o.force || (long ? C.lshoot || C.fshoot : C.shoot || C.fshoot);
      if (!ok) return;
      const free = !o.force && !(long ? C.lshoot : C.shoot);
      (w.K.inv ? zpPals(u).filter(v => v.done) : zpFoes(u)).forEach(t => {
        if (!zpShotOK(u, w, t.c, t, c)) return;
        out.push({w, wi: w.wi, m, t: t.id, cell: t.c, free, area: zpArea(w)});
      });
    });
  });
  return out;
}
function zpShotVal(u, q, o) {
  o = o || {};
  const t = zpUnit(q.t), K = q.w.K, g = ZP.g, at = c => g.units.filter(x => x.c === c), sg = x => x.side === u.side ? -1.3 : x.side === 2 ? 0.6 : 1, cost = (K.one ? 0.12 : 0) + (K.slow ? 0.05 : 0);
  if (K.inv) { const p = zpDist(3, u.s, 0).slice(2).reduce((a, b) => a + b, 0); return {v: p * zpWorth(t) * 0.35, kill: 0, any: p, n: 3, need: u.s}; }
  if (q.area) {
    if (K.smk) return {v: -0.1, kill: 0, any: 0, n: 3, need: u.s};
    const see = zpSee(o.c != null ? o.c : u.c, q.cell) > 0, nd = K.ind && !see ? 2 : 1, p1 = zpDist(3, u.s, 0).slice(nd).reduce((a, b) => a + b, 0), n = K.frag || K.ind;
    let v = 0, kill = 0, any = 0;
    at(q.cell).forEach(x => {
      if (K.stg) { v += sg(x) * p1 * (x.done ? 0 : 0.3 * zpWorth(x)); return; }
      const r = zpOutcome(x, zpDiff({n, need: ZP_R.fragNeed}, {n: ZP_R.dice, need: x.sv}), q.w);
      v += sg(x) * p1 * (zpRV(r, x) + (1 - r.kill) * (x.pin || !zpPinnable(x) ? 0 : 0.14));
      if (x === t) { kill = r.kill * p1; any = r.any * p1; }
    });
    return {v: v - cost, kill, any: K.stg ? p1 : any, n: 3, need: u.s};
  }
  const S = zpShotSpec(u, q.w, t, q.m, o), P = zpDiff(S.A, S.D);
  if (S.eff) { const any = 1 - P[0]; return {v: any * (t.pin || !zpPinnable(t) ? 0 : t.done ? 0.1 : 0.24) * (0.6 + 0.4 * zpWorth(t)), kill: 0, any, n: S.A.n, need: S.A.need, S}; }
  if (K.burn) {
    let v = 0, R = null;
    at(q.cell).forEach(x => { const r = zpOutcome(x, zpDiff(S.A, {n: ZP_R.dice, need: x.sv}), q.w); v += sg(x) * (zpRV(r, x) + (1 - r.kill) * 0.16 * zpWorth(x)); if (x === t) R = r; });
    return {v: v - cost, kill: R ? R.kill : 0, any: R ? R.any : 0, n: S.A.n, need: S.A.need, S};
  }
  const r = zpOutcome(t, P, q.w, {ap: S.xap});
  let v = K.stun ? r.any * 0.25 * (t.done ? 0 : 1) : K.bl ? 0.18 * (t.pin ? 0.3 : 1) : K.exp ? zpRV(r, t) * 0.75 + 0.05 : zpRV(r, t);
  if (K.sup) at(q.cell).forEach(x => { if (!x.pin && zpPinnable(x)) v += sg(x) * (1 - (x === t ? r.kill : 0)) * (x.done ? 0.08 : 0.16); });
  if (K.kb) v += r.any * (1 - r.kill) * 0.06;
  return {v: v - cost, kill: K.bl || K.stun ? 0 : r.kill, any: r.any, n: S.A.n, need: S.A.need, S};
}

function* zpStartAct(u) {
  const g = ZP.g;
  g.act = {id: u.id, sh: [], lg: false, fr: null, ended: false, ft: null, n: 0, foe: zpFoeAt(u, u.c).length > 0 ? 1 : 0};
  ZP.sel = u.id;
  if (u.fire) {
    const S = {n: ZP_R.burnN, need: ZP_R.burnNeed}, s = zpOp(u.side);
    const [x, y] = yield* zpDuel("The flames", S, null, `${zpNm(u)} puts them out`, {n: ZP_R.dice, need: u.sv}, u, {title: `${zpNm(u)} is on fire`, as: s, sub: (p, q) => p > q ? `${p - q} Potential Damage, AP1` : "The fire is out"});
    u.fire = 0;
    zpLog(`${zpNm(u)} fights the flames (${x} against ${y}).`, u.side);
    if (x > y) { yield* zpHurt(u, x - y, {ap: ZP_R.burnAp}); g.act.ended = true; }
  }
  if (!zpOn(u) || g.act.ended) return;
  if (u.dg && zpHas(u, "ramp") && u.side < 2) {
    const r = zpRoll(8), s = u.side;
    zpQ(`${zpNm(u)}, Rampage`, () => [zpD8(r, s, r > 2)], {pr: [u.id]});
    yield* zpDice("Rampage", r < 3 ? "The enemy controls it" : r > 6 ? "A free 1 cube move" : "It stays under control");
    zpLog(`Rampage: ${zpNm(u)} rolls ${r}. ${r < 3 ? "The enemy controls it this Turn." : r > 6 ? "It may move 1 cube for free." : "It stays under control."}`, s);
    if (r < 3) { yield* zpWild(u); if (g.act) g.act.ended = true; }
    else if (r > 6 && !u.pin) g.act.rush = 1;
  }
}
function* zpWild(u) {
  const g = ZP.g, s = 1 - u.side, V = g.units.filter(v => v !== u && zpOn(v)), here = V.filter(v => v.c === u.c), own = v => v.side === u.side;
  if (u.pin) { u.pin = false; zpLog(`${zpNm(u)} stands up.`, u.side); return; }
  const m = zpMv(u), D = zpReach(u, zpSp(u)[0]), opts = [], cells = [], G = zpGuns(u).filter(w => !zpArea(w) && !w.K.inv && !zpLong(w));
  if (zpCanFight(u)) here.filter(own).forEach(v => opts.push({t: `⚔ Fight ${esc(zpNm(v))}`, v: `f${v.id}`, w: zpFightVal(u, {...v}, {wild: u.id})}));
  if (!here.length) G.forEach(w => zpSide(u.side).filter(v => v !== u && zpOn(v) && zpShotOK(u, w, v.c, v)).slice(0, 3).forEach(v => { const S = zpShotSpec(u, w, v, "n"), r = zpOutcome(v, zpDiff(S.A, S.D), w); opts.push({t: `${ZP_FACE.S[0]} ${esc(w.n)} at ${esc(zpNm(v))}`, v: `s${w.wi}:${v.id}`, w: zpRV(r, v)}); }));
  D.forEach((e, c) => { if (c !== u.c && !(zpFull({...u, side: u.side}, c))) cells.push(c); });
  const cv = c => { const F = zpCanFight(u) ? zpAt(c, u.side).filter(v => v !== u) : []; return F.length ? Math.max(...F.map(v => zpFightVal(u, v, {wild: u.id, moved: u.id, c}))) : -zpPos(u, c) * 0.2; };
  const ch = yield {k: "ask", side: s, at: u.c, q: `Rampage: you control ${zpNm(u)}. Move it to a cube, where it fights its own friends, or pick an attack.`, cells, opts: opts.slice(0, 6).concat([{t: "Do nothing", v: "x"}]), ai: () => { let b = {v: "x", w: 0}; opts.forEach(o => { if (o.w > b.w) b = o; }); cells.forEach(c => { const w = cv(c); if (w > b.w) b = {v: c, w}; }); return b.v; }};
  if (ch === "x") return;
  if (typeof ch === "number") {
    u.c = ch; g.act.cr = 1;
    zpLog(`${zpNm(u)} rampages to ${zpGrid(ch)}.`, s);
    yield zpPace(350);
    const F = zpAt(ch).filter(v => v !== u);
    if (F.length && zpCanFight(u)) { const L = F.filter(own).length ? F.filter(own) : F, t = yield* zpChoose(s, L, `Who does ${zpNm(u)} fight?`, v => zpFightVal(u, v, {wild: u.id, moved: u.id})); yield* zpFight(u, t, {wild: u.id, moved: u.id, w: zpBestCC(u, t, {}).w, asked: 1}); }
    return;
  }
  if (ch[0] === "f") { const t = zpUnit(ch.slice(1)); yield* zpFight(u, t, {wild: u.id, w: zpBestCC(u, t, {}).w, asked: 1}); return; }
  const [i, id] = ch.slice(1).split(":"), w = zpGuns(u).find(x => x.wi === +i);
  if (w) yield* zpShoot(u, w, zpUnit(id), "n", {});
}
function zpSplOpts(u) {
  const g = ZP.g, s = 0 + g.side, k = zpSplReady(s), out = [], add = (n, x) => out.push({k, n, ...x});
  if (!k || g.phase !== "turn") return out;
  const A = g.act, fresh = u && !u.done && u.side === s && zpOn(u) && !zpHas(u, "emp") && (!A || (A.id === u.id && !A.sh.length && !A.lg && !A.fr)), act = u && u.side === s && A && A.id === u.id && !A.ended;
  if (k === "mutation" && fresh) add("Mutation: roll for a gift");
  if (k === "overcharge" && fresh && u.ws.some(w => /Noh Rifle/.test(w.n))) add("Overcharge the Noh Rifle");
  if (k === "mobile" && fresh && zpHas(u, "jp") && !zpHas(u, "veh") && !u.pin && !zpFoeAt(u, u.c).length) add("Mobile Infantry: free Sprint", {mode: "mobile"});
  if (k === "knife" && u && (act || fresh) && !zpHas(u, "veh")) { add("Under the Knife: AP2 Claws", {x: 1}); add("Under the Knife: +1 Speed", {x: 2}); add("Under the Knife: Jump Pack and Glide", {x: 3}); }
  if (k === "stubborn" && act && u.dg) add("Too Stubborn To Die");
  if (k === "wheels" && g.cd[1 - s].length) add("Wheels Within Wheels: take an enemy die");
  if (k === "genius" && act && !A.fr && g.cd[1 - s].some(f => "ASF".includes(f))) [...new Set(g.cd[1 - s].filter(f => "ASF".includes(f)))].forEach(f => add(`Tactical Genius: use their ${ZP_FT[f]}`, {x: f}));
  if (k === "target") zpSide(1 - s).filter(t => zpOn(t) && !g.tags.includes(t.id)).sort((a, b) => b.vp - a.vp).slice(0, 4).forEach(t => add(`Target Acquisition: tag ${zpNm(t)}`, {t: t.id}));
  if (k === "rage" && u && u.side === s && zpOn(u) && !u.tmp.fz && zpCanFight(u)) add(`Green Rage for ${zpNm(u)}`, {t: u.id});
  if (k === "surge") { const L = u && u.side === s && u.done && zpOn(u) && !u.pin && !(g.turnDone || []).includes(u.id) ? [u] : []; L.forEach(v => add(`Surge: ${zpNm(v)} moves 1 cube`, {t: v.id, mode: "surge"})); }
  if (k === "short" && act && g.spare.length) add("Always Short: put an item next to it");
  return out;
}
const zpSurgeCells = u => { const D = zpReach(u, 1), out = new Map(); D.forEach((e, c) => { if (c !== u.c) out.set(c, {d: e.d, path: zpPath(D, c)}); }); return out; };
function* zpSpl(c, u) {
  const g = ZP.g, s = g.side, k = c.k;
  if (k === "wheels") {
    const L = g.cd[1 - s], V = {M: 5, S: 4, F: 3, A: 3, D: 3.5, O: g.spl[1 - s] ? 2 : 0};
    const i = yield {k: "ask", side: s, dock: 1, q: "Which enemy Command Die is discarded?", opts: L.map((f, j) => ({t: `${ZP_FACE[f][0]} ${ZP_FT[f]}`, v: j})), ai: () => L.map((f, j) => [V[f], j]).sort((a, b) => b[0] - a[0])[0][1]};
    zpUseSpl(s, k);
    const f = L.splice(i, 1)[0];
    zpLog(`${s ? "You lose" : "The AI loses"} a ${ZP_FT[f]} die.`, s);
    return;
  }
  zpUseSpl(s, k);
  if (k === "target") { g.tags.push(c.t); zpLog(`${zpNm(zpUnit(c.t))} is Tagged.`, s); }
  else if (k === "rage") { const t = zpUnit(c.t); t.tmp.fz = (t.tmp.fz || 0) + 4; zpLog(`${zpNm(t)} has Frenzy (4) this Round.`, s); }
  else if (k === "mutation") {
    const r = zpRoll(8), T = r < 3 ? ["Agile", "agile", 1] : r < 5 ? ["Frenzy (1)", "fz", 1] : r < 7 ? ["+1 AP in Fights", "fap", 1] : ["+1 Armour", "ar", 1];
    zpQ(`${zpNm(u)}, Mutation`, () => [zpD8(r, s, true)], {pr: [u.id]});
    yield* zpDice("Mutation", T[0]);
    u.tmp[T[1]] = (u.tmp[T[1]] || 0) + T[2];
    zpLog(`${zpNm(u)} gains ${T[0]} this Round.`, s);
  } else if (k === "overcharge") { u.tmp.over = 1; }
  else if (k === "knife") { if (c.x === 1) u.tmp.claw = 1; else if (c.x === 2) u.tmp.spd = 1; else { u.tmp.jp = 1; u.tmp.glide = 1; } zpLog(`${zpNm(u)} gains ${c.x === 1 ? "AP2 Claws" : c.x === 2 ? "+1 Move Speed" : "Jump Pack and Glide"} this Round.`, s); }
  else if (k === "stubborn") {
    const S = {n: ZP_R.dice, need: u.sv}, r = zpRollSet(S);
    zpShowSet(`${zpNm(u)}: 3 successes needed`, S, r, s, [u.id]);
    yield* zpDice("Too Stubborn To Die", r.s >= 3 ? "1 Damage removed" : "No effect");
    if (r.s >= 3) u.dg = Math.max(0, u.dg - 1);
    zpLog(`${zpNm(u)}: ${r.s} successes. ${r.s >= 3 ? "1 Damage removed." : "No effect."}`, s);
  } else if (k === "genius") { zpSpend(1 - s, c.x); g.cd[s].push(c.x); zpLog(`${s ? "The AI takes" : "You take"} the enemy's ${ZP_FT[c.x]} die for ${zpNm(u)}.`, s); g.act.loan = c.x; }
  else if (k === "short") {
    const L = ZP_DIR.map(([dx, dy]) => zpNb(u.c, dx, dy)).filter(x => x >= 0 && !zpAt(x).length);
    if (!L.length) return;
    const x = yield {k: "ask", side: s, at: u.c, q: "Always Short: put the item in which empty cube?", cells: L, ai: () => L[zpRoll(L.length) - 1]}, q = g.spare.shift();
    g.it.push({c: x, k: q, n: q === "es" ? 2 : 0, up: 0});
  } else if (k === "mobile" || k === "surge") {
    const t = k === "surge" ? zpUnit(c.t) : u, D = k === "surge" ? zpSurgeCells(t) : zpDests(t, "sprint"), e = D.get(c.to);
    if (k === "mobile") g.act.mob = 1;
    if (e) yield* zpMove(t, k === "surge" ? [t.c, c.to] : e.path, k === "surge" ? "surge" : "sprint");
  }
  yield zpPace(250);
}

function* zpDo(c) {
  const g = ZP.g;
  g.n++;
  if (c.c === "pass") { zpLog(`${g.side ? "The AI passes" : "You pass"}.`, g.side); g.ta = 9; g.passed = true; return; }
  if (c.c === "spl" && !(["mutation", "overcharge", "mobile", "knife"].includes(c.k))) { yield* zpSpl(c, c.id ? zpUnit(c.id) : null); return; }
  if (c.c === "end") { if (!g.act && c.id) { g.act = {id: c.id, sh: [], ended: true}; zpLog(`${zpNm(zpUnit(c.id))} holds.`, g.side); } if (g.act) g.act.ended = true; return; }
  const u = zpUnit(c.id);
  if (!u) return;
  if (!g.act) {
    yield* zpStartAct(u);
    if (zpAI(u.side)) yield zpPace(450);
    if (g.act.ended || !zpOn(u) || g.over || c.c === "begin") return;
  }
  const A = g.act, ws = zpWs(u);
  A.n++;
  if (c.c === "spl") { yield* zpSpl(c, u); return; }
  const use = (k, f) => { if (c.free) { A.fr = k; zpSpend(u.side, f); if (A.loan === f) A.loan = null; zpLog(`Command Die: free ${ZP_FT[f]} for ${zpNm(u)}.`, u.side); } };
  if (c.c === "stand") {
    u.pin = false; A.sh.push("stand");
    zpLog(`${zpNm(u)} stands up.`, u.side);
    const L = zpFoeAt(u, u.c).filter(v => !v.pin && zpCanFight(v));
    if (L.length) { const e = yield* zpChoose(L[0].side, L, `${zpNm(u)} stands up. Who attacks it?`, v => zpFightVal(v, u, {brk: 1})); yield* zpFight(e, u, {stand: 1, brk: 1}); }
    yield zpPace(250);
  } else if (c.c === "adv" || c.c === "sprint") {
    const kind = c.rush ? "fadv" : c.free ? "fadv" : c.c, e = zpDests(u, kind).get(c.to);
    if (!e) { if (zpAI(u.side)) A.ended = true; return; }
    if (c.rush) A.rush = 0; else if (c.free) use("adv", "A"); else if (c.c === "sprint") A.lg = true; else A.sh.push("adv");
    yield* zpMove(u, e.path, kind);
  } else if (c.c === "repos") { A.sh.push("adv"); u.pass = null; zpLog(`${zpNm(u)} moves within its cube.`, u.side); yield* zpPick(u); }
  else if (c.c === "swap") {
    A.sh.push("adv");
    const t = zpUnit(c.t), i = u.it.splice(c.i, 1)[0];
    let back = null;
    if (t.it.length >= zpItCap(t)) back = t.it.shift();
    t.it.push(i); if (back) u.it.push(back);
    zpLog(`${zpNm(u)} gives ${zpItNm(i)} to ${zpNm(t)}${back ? ` for ${zpItNm(back)}` : ""}.`, u.side);
  } else if (c.c === "tele") {
    const e = zpDests(u, "tele").get(c.to);
    if (!e) { if (zpAI(u.side)) A.ended = true; return; }
    A.sh.push("aux");
    yield* zpMove(u, e.path, "tele");
  } else if (c.c === "shoot") {
    const w = {...ws[c.wi], wi: c.wi}, t = c.t ? zpUnit(c.t) : null, long = zpLong(w), again = A.ft != null;
    if (t ? !zpOn(t) : !zpArea(w) || c.cell == null) return;
    if (c.free) use("shoot", "S"); else if (again) A.ft = null; else if (long) A.lg = true; else A.sh.push("shoot");
    if (zpArea(w)) yield* zpExplode(u, w, t ? t.c : c.cell);
    else yield* zpShoot(u, w, t, c.m, {add: c.add || 0, ammo: c.ammo || ""});
    if (!again && !c.free && zpHas(u, "fc") && zpOn(u) && !u.pin && zpGuns(u).some(x => x.wi !== c.wi)) A.ft = c.wi;
  } else if (c.c === "aslt") {
    if (c.free) use("aslt", "F"); else A.lg = true;
    const w = c.wi != null ? zpCC(u).find(x => x.wi === c.wi) : null;
    yield* zpFight(u, zpUnit(c.t), {w, add: c.add || 0, asked: !zpAI(u.side)});
  } else if (c.c === "smoke") {
    A.n--; u.txsx = 1; g.smk.push({c: u.c, tox: 1}); zpLog(`${zpNm(u)} fills ${zpGrid(u.c)} with toxic smoke.`, u.side); yield zpPace(300);
  } else if (c.c === "aux") {
    const t = c.t ? zpUnit(c.t) : null;
    A.sh.push("aux");
    if (c.k === "medic") { t.dg--; zpLog(`${zpNm(u)} treats ${zpNm(t)}: 1 Damage removed.`, u.side); zpNote(`${zpNm(t)} is healed`, t.side, "✚"); }
    if (c.k === "medi") { t.dg = 0; u.it.splice(u.it.findIndex(i => i.k === "medi"), 1); zpLog(`${zpNm(u)} uses a Medi-Pack: ${zpNm(t)} is fully healed.`, u.side); zpNote(`${zpNm(t)} is healed`, t.side, "✚"); }
    if (c.k === "load") { t.ws[c.w].rl = 0; zpLog(`${zpNm(u)} reloads ${t === u ? "its" : `${zpNm(t)}'s`} ${t.ws[c.w].n}.`, u.side); }
    if (c.k === "tag") { g.tags.push(t.id); zpLog(`${zpNm(u)} Tags ${zpNm(t)}.`, u.side); zpNote(`${zpNm(t)} is Tagged`, t.side, "◎"); }
    if (c.k === "boom") { zpLog(`${zpNm(u)} sets itself off.`, u.side); A.loud = 1; yield* zpKill(u, {}); }
    if (c.k === "emp") {
      t.it.splice(t.it.findIndex(i => i.k === "sentry"), 1);
      const s = zpSpawn("x:sentry-gun", u.side, u.c, {done: true, sh: "Sentry", lb: "Sentry Gun"});
      zpLog(`${zpNm(u)} sets up a Sentry Gun in ${zpGrid(s.c)}.`, u.side);
    }
    if (c.k === "pack") { Object.assign(t, {c: null, off: 1}); g.it.push({c: u.c, k: "sentry", up: 1}); zpLog(`${zpNm(u)} packs the Sentry Gun.`, u.side); yield* zpPick(u); }
    yield zpPace(300);
  }
}
function zpAnyLeft(u) {
  const C = zpCan(u), A = ZP.g.act;
  if (C.stand || C.begin || C.adv || C.sprint || C.aslt || C.fadv || C.faslt || C.tele || (A && A.rush)) return true;
  if (zpAux(u, C).length) return true;
  return (C.shoot || C.lshoot || C.fshoot) && zpShots(u).length > 0;
}

function* zpMain() {
  const g = ZP.g;
  while (!g.over) {
    if (g.phase === "recon") yield* zpRecon();
    else if (g.phase === "zone") {
      if (g.sec) { yield* zpSecond(0); yield* zpSecond(1); }
      const v = yield {k: "ask", side: g.first, q: "You won the Recon test. Pick your deployment zone. You also deploy first and have Initiative.", opts: [{t: "The marked zone", v: 0, cls: "primary"}, {t: "The other zone", v: 1}], ai: () => zpRoll(2) - 1};
      if (v) { zpMirror(); g.z.reverse(); }
      if (!ZP.fast || PNP.rep) zpLog(g.first ? "The AI picked its zone." : "You picked your zone.", g.first);
      g.dep = g.first; g.phase = "deploy";
    } else if (g.phase === "deploy") {
      const s = g.dep;
      if (zpAI(s)) { zpAIDeploy(s); zpLog(`${s ? "The AI deploys" : "You deploy"}.`, s); yield zpPace(600); }
      else {
        let c;
        do c = yield {k: "dep", side: s}; while (!c);
        zpLog(`${s ? "The AI deploys" : "You deploy"}.`, s);
      }
      zpSide(s).filter(u => !zpOn(u)).forEach(u => { u.dead = 1; u.nofit = 1; zpLog(`${zpNm(u)} does not fit in the zone and stays out.`, s); });
      if (s === g.first) g.dep = 1 - s; else g.phase = "effects";
      zpSave();
    } else if (g.phase === "effects") { yield* zpReconDo(); g.phase = "scout"; zpSave(); }
    else if (g.phase === "scout") {
      for (const s of [g.first, 1 - g.first]) for (const u of zpSide(s)) {
        if (!zpHas(u, "scout") || u.sc || !zpOn(u)) continue;
        u.sc = 1;
        const D = zpDests(u, "sprint"), L = [...D.keys()].filter(c => c !== ZP_OFF && !g.units.some(v => v !== u && v.c === c) && !D.get(c).path.slice(1).some(p => g.units.some(v => v !== u && v.c === p)));
        if (!L.length) continue;
        const c = yield {k: "ask", side: s, at: u.c, q: `Scout: ${zpNm(u)} may make a free Sprint before the game. Tap a cube, or stay.`, cells: L, opts: [{t: "Stay", v: -1}], ai: () => { const b = L.map(x => [x, zpPos(u, x)]).sort((p, q) => q[1] - p[1])[0]; return b[1] > zpPos(u, u.c) ? b[0] : -1; }};
        if (c >= 0) { yield* zpMove(u, D.get(c).path, "scout"); yield* zpPick(u); }
      }
      g.phase = "round";
    } else if (g.phase === "round") yield* zpRound();
    else if (g.phase === "turn") yield* zpTurnStep();
    else if (g.phase === "end") yield* zpEnd();
    else return;
  }
  g.phase = "over"; g.act = null; ZP.fx = null;
  const o = g.over;
  if (g.sec) [0, 1].forEach(s => zpLog(`${s ? "The AI's" : "Your"} secret mission was ${ZP_SEC[g.scn][g.sec[s]][0]}.`, s));
  zpLog(`Game over. ${o.txt} ${o.w < 0 ? "It is a tie." : o.w ? "The AI wins." : "You win!"}`, o.w);
}
const zpTac = s => Math.max(0, ...zpSide(s).filter(zpOn).map(u => zpNum(u, "tac")));
const zpCap = L => L.map(f => ZP_FT[f]).join(", ");
function* zpRound() {
  const g = ZP.g;
  g.round++;
  zpLog(`Round ${g.round} begins. ${g.first ? "The AI has" : "You have"} Initiative.`);
  g.units.forEach(u => { u.done = false; u.tmp = {}; });
  Object.assign(g, {turns: [0, 0], ta: 0, fin: null, side: g.first, act: null, tags: [], noise: 0, passed: false, mm: 0, turnDone: []});
  const fresh = [0, 1].map(s => Array.from({length: ZP_R.cmd + zpTac(s)}, () => ZP_CF[zpRoll(6) - 1]));
  g.cd = fresh.map(L => L.slice());
  [0, 1].forEach(s => zpQ(s ? "The AI's Command Dice" : "Your Command Dice", () => fresh[s].map(f => zpCmdDie(f, s)), {who: s, res: zpCap(fresh[s])}));
  yield* zpDice(`Round ${g.round}: Command Dice`, "");
  [0, 1].forEach(s => zpLog(`${s ? "AI" : "Your"} Command Dice: ${zpCap(g.cd[s])}.`, s));
  for (const s of [g.first, 1 - g.first]) {
    if (zpSide(s).filter(u => zpOn(u) && !u.free).length * 2 < g.n0[s]) { zpLog(`${s ? "The AI has" : "You have"} lost more than half the Strike Team, so there is no re-roll.`, s); continue; }
    const L = yield {k: "ask", side: s, dock: 1, q: "You may re-roll any number of Command Dice once. Tap the dice to re-roll.", dice: g.cd[s].slice(), max: 9, ok: "🎲 Re-roll", no: "Keep all", ai: () => zpAIReroll(s)};
    if (!L || !L.length) continue;
    const old = L.map(i => g.cd[s][i]), nw = L.map(() => ZP_CF[zpRoll(6) - 1]);
    L.forEach((i, j) => { g.cd[s][i] = nw[j]; });
    zpQ(`${s ? "The AI re-rolls" : "You re-roll"} ${L.length}`, () => nw.map(f => zpCmdDie(f, s)), {who: s, res: zpCap(nw)});
    yield* zpDice("Command re-roll", zpCap(nw));
    zpLog(`${s ? "The AI re-rolls" : "You re-roll"} ${zpCap(old)}: ${zpCap(nw)}.`, s);
  }
  g.phase = "turn";
  zpSave();
}
const zpLeft = s => zpSide(s).filter(u => zpOn(u) && !u.done).length;
const zpAlive = s => zpSide(s).filter(u => (zpOn(u) || u.flank) && !zpHas(u, "emp")).length;
function zpWipe() {
  const g = ZP.g, a = zpAlive(0), b = zpAlive(1);
  if (g.over || (a && b)) return !!g.over;
  if (!a && !b) g.over = {w: g.vp[0] === g.vp[1] ? -1 : g.vp[0] > g.vp[1] ? 0 : 1, txt: "No models are left."};
  else {
    const l = a ? 1 : 0, left = g.gone[l] > 0;
    if (left) g.over = {w: g.vp[0] === g.vp[1] ? -1 : g.vp[0] > g.vp[1] ? 0 : 1, txt: `${l ? "The AI has" : "You have"} no models left on the battlefield. The higher VP total wins.`};
    else g.over = {w: 1 - l, txt: `${l ? "The AI's" : "Your"} Strike Team is wiped out.`};
  }
  return true;
}
function* zpTurnStep() {
  const g = ZP.g, s = g.side;
  if (g.act) {
    const u = zpUnit(g.act.id), A = g.act;
    if (A.ended || !zpAnyLeft(u)) {
      if (zpWipe()) return;
      if (zpOn(u) && !A.hidq && zpSplReady(s) === "shadows" && zpFoes(u).length) {
        A.hidq = 1;
        const v = yield {k: "ask", side: s, at: u.c, q: `Hide in Shadows: spend a Splat so that nobody can shoot ${zpNm(u)} this Round?`, opts: [{t: `${ZP_FACE.O[0]} Hide`, v: 1, cls: "primary"}, {t: "No", v: 0}], ai: () => zpLeft(1 - s) && zpPos(u, u.c, 1) > 0.12 ? 1 : 0};
        if (v) { zpUseSpl(s, "shadows"); u.hid = g.round; }
      }
      if (A.loan && zpDie(s, A.loan)) zpSpend(s, A.loan);
      u.done = true; g.act = null; g.ta++; ZP.sel = null;
      if (g.fin == null && !zpLeft(s)) g.fin = s;
      if (!g.mm && zpDie(s, "M") && zpLeft(s)) {
        const v = yield {k: "ask", side: s, dock: 1, q: "Spend +1 Model to activate a second model now?", opts: [{t: "+1 Activate another", v: 1, cls: "primary"}, {t: "No, end my Turn", v: 0}], ai: 1};
        if (v) { g.mm = 1; zpSpend(s, "M"); zpLog(`${s ? "The AI spends" : "You spend"} +1 Model.`, s); zpSave(); return; }
      }
      if (g.zom) { yield* zpZReact(u, A); if (zpWipe()) return; }
      yield* zpFlip();
      return;
    }
  } else if (!zpLeft(s)) {
    if (!zpLeft(1 - s)) { g.phase = "end"; return; }
    yield* zpFlip();
    return;
  }
  const c = yield {k: "turn", side: s};
  if (!c) return;
  yield* zpDo(c);
  if (g.passed) { g.passed = false; yield* zpFlip(); }
  if (!g.act && zpWipe()) return;
  zpSave();
}
function* zpFlip() {
  const g = ZP.g;
  g.turns[g.side]++; g.ta = 0; g.mm = 0; g.side = 1 - g.side; ZP.sel = null;
  g.turnDone = zpSide(g.side).filter(u => !u.done).map(u => u.id);
  if (!zpLeft(0) && !zpLeft(1)) { g.phase = "end"; return; }
  if (zpLeft(g.side)) yield zpPace(300);
  zpSave();
}
const zpHolder = c => { const S = [...new Set(zpAt(c).map(u => u.side))]; return S.length === 1 && S[0] < 2 ? S[0] : -1; };
function zpObjVp(m, s) {
  const g = ZP.g, x = g.sec ? g.sec[s] : 0;
  if (g.scn === 1) return x === 1 ? m.v * 2 : x === 2 ? 0 : m.v;
  if (g.scn === 4) return x === 1 ? (m.v === 2 ? 2 : 0) : x === 2 ? 2 : x === 3 ? 0 : m.v;
  return 0;
}
function* zpEnd() {
  const g = ZP.g;
  if (g.zom) { yield* zpZRound(); if (g.over) return; }
  g.obj.forEach(m => { const h = zpHolder(m.c), v = h >= 0 ? zpObjVp(m, h) : 0; if (v) { g.vp[h] += v; zpLog(`${h ? "The AI holds" : "You hold"} ${zpGrid(m.c)}: ${v} VP.`, h); } });
  for (const s of [0, 1]) for (const u of zpSide(s).filter(x => x.flank)) {
    const C = []; for (let y = 0; y < 8; y++) [0, 7].forEach(x => { const c = zpCell(x, y); if (!zpAt(c).length && !(zpHas(u, "veh") && g.H[c])) C.push(c); });
    if (!C.length) continue;
    const c = yield {k: "ask", side: s, dock: 1, q: `${zpNm(u)} comes in from the flank. Tap an empty cube on the left or right edge.`, cells: C, ai: () => C.slice().sort((p, q) => zpPos(u, q) - zpPos(u, p))[0]};
    u.c = c; u.flank = 0; zpLog(`${zpNm(u)} arrives in ${zpGrid(c)}.`, s); yield* zpPick(u);
  }
  if (g.smk.length) {
    const R = g.smk.map(() => zpRoll(8));
    zpQ("Smoke clears on 5+", () => R.map(r => zpD8(r, 0, r >= ZP_R.smokeOut)));
    yield* zpDice("Smoke", "");
    g.smk = g.smk.filter((x, i) => R[i] < ZP_R.smokeOut);
  }
  if (zpWipe()) return;
  const T = g.target, a = g.vp[0], b = g.vp[1];
  zpLog(`End of Round ${g.round}: you have ${a} VP, the AI has ${b} VP.`);
  if ((a >= T || b >= T) && a !== b) { g.over = {w: a > b ? 0 : 1, txt: `${a > b ? "You reach" : "The AI reaches"} the target of ${T} VP.`}; return; }
  if (g.first0 == null) g.first0 = g.first;
  if (g.fin != null) g.first = g.fin;
  g.cd = [[], []]; g.phase = "round";
  if (ZP.fast && g.round >= 25) g.over = {w: a === b ? -1 : a > b ? 0 : 1, txt: "Stopped after 25 Rounds."};
}
const zpCmdDie = (f, s) => ({kind: "dzp", face: ZP_CF.indexOf(f), v: f, hit: true, dim: false, col: zpCol(s)});

function zpPlaceZ() {
  const g = ZP.g, Z = g.z[0].concat(g.z[1]), free = c => !Z.includes(c) && zpAt(c).length < 4;
  for (let i = 0; i < 16; i++) {
    let c = zpCell(zpRoll(8) - 1, zpRoll(8) - 1);
    if (i < 8) for (let k = 0; k < 40 && (!free(c) || g.H[c]); k++) c = zpCell(zpRoll(8) - 1, zpRoll(8) - 1);
    if (free(c)) zpSpawn("plague:stage-3z-zombie", 2, c, {sh: "Zombie", lb: `Zombie ${i + 1}`});
  }
}
function zpZStep(z, to) {
  const D = zpReach({...z, side: 2, sp: [1, 1]}, 40, z.c), e = D.get(to);
  let P = null;
  if (e) P = zpPath(D, to);
  else { let b = null; D.forEach((x, c) => { const d = zpCheb(c, to) * 10 + x.d; if (!b || d < b.d) b = {d, c}; }); if (b) P = zpPath(D, b.c); }
  return P && P.length > 1 && zpStep(z.c, P[1], zpMv(z)) <= 1 ? P[1] : P && P.length > 1 ? P[1] : null;
}
function* zpZMove(z, to) {
  if (!zpOn(z) || z.pin || zpFoeAt(z, z.c).length) return;
  const c = zpZStep(z, to);
  if (c == null || zpFull(z, c)) return;
  yield* zpMove(z, [z.c, c], "zom");
}
function* zpZReact(u, A) {
  const g = ZP.g, c = zpOn(u) ? u.c : null;
  if (A.loud) {
    g.noise++;
    if (c == null) return;
    const Z = zpSide(2).filter(z => zpOn(z) && zpRange(z.c, c) <= 4);
    for (const z of Z) { if (!zpOn(u) || g.over) return; yield* zpZMove(z, c); }
  } else if (A.cr) {
    if (c == null) return;
    const Z = zpSide(2).filter(z => zpOn(z) && zpSee(z.c, c) > 0);
    for (const z of Z) { if (!zpOn(u) || g.over) return; yield* zpZMove(z, c); }
  } else if (A.sh && A.sh.length) g.noise++;
}
function* zpZRound() {
  const g = ZP.g, S = {n: 3 + g.noise, need: 4}, r = zpRollSet(S), Z = zpSide(2).filter(zpOn);
  zpShowSet("Noise Test", S, r, 2, []);
  yield* zpDice("Noise Test", `${r.s} successes, ${Z.length} zombies`);
  zpLog(`Noise Test: ${r.s} successes against ${Z.length} zombies.`);
  for (const z of Z) {
    if (g.over) return;
    if (!zpOn(z)) continue;
    const F = zpFoeAt(z, z.c);
    if (z.pin) { z.pin = false; zpLog(`${zpNm(z)} stands up.`, 2); const L = F.filter(v => !v.pin && zpCanFight(v)); if (L.length) yield* zpFight(L.sort((a, b) => zpFightVal(b, z, {brk: 1}) - zpFightVal(a, z, {brk: 1}))[0], z, {stand: 1, brk: 1}); continue; }
    if (F.length) { yield* zpFight(z, F[zpRoll(F.length) - 1], {}); continue; }
    const T = zpFoes(z).sort((a, b) => zpRange(z.c, a.c) - zpRange(z.c, b.c));
    if (T.length) yield* zpZMove(z, T[0].c);
  }
  for (let i = Z.length; i < r.s; i++) {
    let c = -1;
    for (let k = 0; k < 20; k++) { const e = zpRoll(8), p = zpRoll(8) - 1; c = e < 3 ? zpCell(0, p) : e < 5 ? zpCell(p, 0) : e < 7 ? zpCell(7, p) : zpCell(p, 7); if (zpAt(c, 2).length < 4) break; }
    const z = zpSpawn("plague:stage-3z-zombie", 2, c, {sh: "Zombie", lb: `Zombie ${zpSide(2).length + 1}`});
    zpLog(`A new zombie shambles in at ${zpGrid(c)}.`, 2);
    yield zpPace(200);
    const F = zpFoeAt(z, c);
    if (F.length) yield* zpFight(z, F[zpRoll(F.length) - 1], {});
  }
}

function zpAIVal(r, t) { return zpRV(r, t); }
function zpAIAdd(S, t, w, n) {
  if (S.eff) return 0;
  let best = 0;
  const o = {ap: S.xap || 0}, b0 = zpAIVal(zpOutcome(t, zpDiff(S.A, S.D), w, o), t);
  for (let k = 1; k <= n; k++) { const v = zpAIVal(zpOutcome(t, zpDiff({...S.A, n: S.A.n + k}, S.D), w, o), t); if (v - b0 >= 0.055 * k) best = k; }
  return best;
}
function zpAIDef(S, t, w, n) {
  let best = 0;
  const f = k => { const P = zpDiff(S.A, {...S.D, n: S.D.n + k}); return S.eff ? (1 - P[0]) * 0.2 : zpAIVal(zpOutcome(t, P, w, {ap: S.xap || 0}), t); }, b0 = f(0);
  for (let k = 1; k <= n; k++) if (b0 - f(k) >= 0.05 * k) best = k;
  return best;
}
const ZP_SV = {mutation: 2.6, infection: 3, bastion: 3.4, mobile: 3.2, target: 1.5, stalwart: 3.6, bodyguard: 3.2, surge: 3, stubborn: 2, lucky: 1.2, starforged: 2.6, wheels: 3.4, overcharge: 3.2, genius: 3.6, numbers: 3.4, rage: 3.2, short: 0.8, shadows: 3.2, rope: 2.4, knife: 2.8};
function zpAIReroll(s) {
  const L = ZP.g.cd[s], V = {S: 5, D: 3.6, A: 3.5, M: 4, F: 2.6, O: ZP_SV[ZP.g.spl[s]] || 0}, seen = {};
  if (zpFoes({side: s}).some(f => zpAt(f.c, s).length)) V.F = 4;
  return L.map((f, i) => { seen[f] = (seen[f] || 0) + 1; return [V[f] - (seen[f] > 2 ? 1.5 : 0) - (f === "M" && seen[f] > 1 ? 0.6 : 0), i]; }).filter(q => q[0] < 3.05).map(q => q[1]);
}
function zpAIDeploy(s) {
  const g = ZP.g, Z = zpZone(s), foes = zpSide(1 - s).some(zpOn);
  zpSide(s).slice().sort((a, b) => b.sz - a.sz || a.sp[0] - b.sp[0]).forEach(u => {
    const L = Z.filter(c => !zpFull(u, c) && !(zpHas(u, "veh") && g.H[c])).map(c => ({c, v: (foes ? zpPos(u, c) : zpObjVal(u, c)) - zpAt(c, s).length * 0.1 + zpRnd() * 0.15})).sort((a, b) => b.v - a.v);
    if (L.length) u.c = L[0].c;
  });
}
function zpBestShot(u, c, o) {
  let b = null;
  const F = zpFoes(u);
  zpGuns(u).forEach(w => {
    if (w.K.inv || w.K.smk || (zpLong(w) && !(o && o.all))) return;
    F.forEach(t => {
      if (t.c === c || !zpShotOK(u, w, t.c, t, c)) return;
      zpModes(w).forEach(m => {
        const q = {w, wi: w.wi, m, t: t.id, cell: t.c, area: zpArea(w)}, r = zpShotVal(u, q, {c});
        if (!b || r.v > b.v) b = {...q, v: r.v};
      });
    });
  });
  return b;
}
function zpObjVal(u, c) {
  const g = ZP.g, s = u.side, D = x => zpCheb(c, x), veh = zpHas(u, "veh") && !zpHas(u, "jp");
  if (s > 1) return 0;
  let v = 0;
  const foe = zpFoeAt(u, c).length;
  if (g.obj.length) {
    let b = -1;
    g.obj.forEach(m => {
      const w = zpObjVp(m, s);
      if (!w || (veh && g.H[m.c])) return;
      const pals = zpAt(m.c, s).filter(v => v !== u && !v.pin).length, d = D(m.c), en = zpAt(m.c).some(v => v.side !== s) ? 0.55 : 1;
      b = Math.max(b, d ? (pals ? 0.05 : 0.14 * w * en) - 0.045 * d : (pals ? 0.12 : 0.42 * w * (foe ? 0.35 : 1)));
    });
    v += b;
  }
  const X = zpExits(u);
  if (X.length) {
    const d = Math.min(...X.map(D)), it = u.it.filter(i => i.f).length;
    if (g.scn === 2 && zpEdgeOf(s).includes(X[X.length - 1])) v += 0.35 * it - (it ? 0.05 * d : 0);
    else v += 0.16 * Math.max(1, u.vp) * (1 - d / 8);
  }
  if (g.scn === 2 && zpCanCarry(u) && u.it.filter(i => i.f).length < zpItCap(u)) { const L = g.it.filter(i => !i.up || i.k === "intel" || !i.x).map(i => D(i.c)); if (L.length) v -= 0.035 * Math.min(...L); }
  return v;
}
function zpTokVal(u, c) {
  const g = ZP.g;
  if (u.c === c || !g.it.length || !zpCanCarry(u) || zpFoeAt(u, c).length) return 0;
  let v = 0;
  g.it.forEach(i => { if (i.c === c) v = Math.max(v, !i.up ? (g.scn === 2 ? 0.32 : 0.14) : u.it.length < zpItCap(u) ? 0.08 * zpItVal(u, i) + (g.scn === 2 ? 0.2 : 0) : 0); });
  return v;
}
function zpThreat(u, c) {
  const g = ZP.g, T = {...u, c}, F = zpFoes(u).filter(f => f.c !== c);
  let thr = 0;
  F.forEach(f => {
    let b = 0;
    if (!zpFoeAt(f, f.c).length) zpGuns(f).forEach(w => {
      if (w.K.inv || w.K.smk || w.K.stg || !zpShotOK(f, w, c, T, f.c)) return;
      if (zpArea(w)) { const r = zpOutcome(T, zpDiff({n: w.K.frag || w.K.ind, need: ZP_R.fragNeed}, {n: ZP_R.dice, need: u.sv}), w); b = Math.max(b, (zpRV(r, u) + 0.08) * 0.75); return; }
      const S = zpShotSpec(f, w, T, "n", {tc: c}), r = zpOutcome(T, zpDiff(S.A, S.D), w);
      b = Math.max(b, zpRV(r, u) + (w.K.sup ? 0.08 : 0));
    });
    const d = zpCheb(c, f.c), rch = f.side === 2 ? 1 : zpSp(f)[0];
    if (d <= rch && zpCanFight(f) && !(zpHas(f, "veh") && g.H[c])) b = Math.max(b, zpFightVal(f, T, {moved: f.id, c}) * (f.side === 2 ? 0.5 : 0.7));
    thr += Math.max(0, b) * (f.pin ? 0.5 : 1) * (f.done ? 0.5 : 0.85);
  });
  return thr;
}
function zpPos(u, c, only) {
  const g = ZP.g, B = zpBr(u), thr = zpThreat(u, c);
  if (only) return thr;
  let v = 0, opp = 0;
  const F = zpFoes(u).filter(f => f.c !== c), T = {...u, c}, sp = zpSp(u)[0];
  F.forEach(f => {
    const d = zpCheb(c, f.c);
    if (d <= sp && zpCanFight(u) && !(zpHas(u, "veh") && g.H[f.c] !== g.H[c])) opp = Math.max(opp, zpFightVal(u, f, {moved: u.id}) * 0.45);
    if (f.side < 2) v -= d * 0.008;
  });
  if (F.length && !zpGuns(u).length) v -= Math.min(...F.filter(f => f.side < 2 || F.length < 3).map(f => zpCheb(c, f.c)).concat([9])) * 0.03;
  const s = zpBestShot(u, c, {all: 1});
  if (s) opp = Math.max(opp, s.v * 0.5);
  v += B.opp * 2 * opp - B.thr * thr * Math.max(0.4, 1 - g.round * 0.05) + (zpGuns(u).length ? g.H[c] * 0.025 : 0) - zpAt(c, u.side).filter(x => x !== u).length * 0.03;
  v += B.tok * zpTokVal(u, c) + B.obj * zpObjVal(u, c);
  return v;
}
function zpOffVal(u) {
  const g = ZP.g, F = u.it.filter(i => i.f).length, need = g.target - g.vp[u.side], v = g.scn === 2 ? F : g.scn === 1 ? u.vp * 2 : u.vp;
  return v * 0.36 + (v >= need ? 2 : 0) - (g.scn === 2 ? zpWorth(u) * 0.4 * (1 - u.dg / zpHp(u)) : 0) + 0.15;
}
function zpPlans(u) {
  const g = ZP.g, B = zpBr(u), C = zpCan(u), out = [], P = new Map(), pos = c => { if (!P.has(c)) P.set(c, zpPos(u, c)); return P.get(c); };
  const add = (v, cmd, why) => out.push({v, cmd: {id: u.id, ...cmd}, why});
  const A = g.act, here = pos(u.c);
  if (C.begin) { add(here + 0.3 * zpWorth(u), {c: "begin"}); return out; }
  if (C.stand) { const F = zpFoeAt(u, u.c).filter(f => !f.pin && zpCanFight(f)); add(here + 0.35 - (F.length ? Math.max(...F.map(f => zpFightVal(f, u, {brk: 1}))) * 0.5 : 0), {c: "stand"}); add(here, {c: "end"}); return out; }
  add(here, {c: "end"});
  if (A && A.rush) { let b = null; zpDests(u, "fadv").forEach((e, c) => { if (c === ZP_OFF) return; const v = zpFoeAt(u, c).length ? zpMeleeV(u, c) : pos(c); if (!b || v > b.v) b = {v, c}; }); if (b && b.v > here + 0.02) add(b.v + 0.3, {c: "adv", to: b.c, rush: 1}); }
  const L = C.adv || C.sprint ? zpDests(u, "adv") : new Map(), canShoot = C.shoot && (!A || A.ft == null), leftAfter = !A || !A.sh.length;
  const foeHere = zpFoeAt(u, u.c).length, brk = foeHere ? Math.max(0, ...zpFoeAt(u, u.c).map(f => f.pin || !zpCanFight(f) ? 0 : zpFightVal(f, u, {brk: 1}))) : 0;
  const goV = (c, e) => c === ZP_OFF ? here + zpOffVal(u) : 0;
  if (C.adv) L.forEach((e, c) => {
    if (c === ZP_OFF) { add(goV(c) - brk, {c: "adv", to: c}); return; }
    if (zpFoeAt(u, c).length) { add(zpMeleeV(u, c) - brk, {c: "adv", to: c}, "melee"); return; }
    let v = pos(c) - brk;
    if (canShoot && leftAfter && !foeHere) { const s = zpBestShot(u, c); if (s) v += s.v * 0.95 - Math.max(0, s.v * 0.5) * 0.5; }
    add(v, {c: "adv", to: c});
  });
  if (C.sprint) zpDests(u, "sprint").forEach((e, c) => { if (L.has(c)) return; if (c === ZP_OFF) add(goV(c), {c: "sprint", to: c}); else if (zpFoeAt(u, c).length) add(zpMeleeV(u, c), {c: "sprint", to: c}, "melee"); else add(pos(c), {c: "sprint", to: c}); });
  if (C.tele) zpDests(u, "tele").forEach((e, c) => { if (L.has(c)) return; if (zpFoeAt(u, c).length) add(zpMeleeV(u, c), {c: "tele", to: c}, "melee"); else add(pos(c), {c: "tele", to: c}); });
  const S = zpShots(u, {can: C}).map(q => ({q, r: zpShotVal(u, q)})).filter(x => !x.q.w.K.smk).sort((a, b) => b.r.v - a.r.v);
  let bestMove = here;
  if (leftAfter && C.adv && !foeHere) L.forEach((e, c) => { if (c !== ZP_OFF && !zpFoeAt(u, c).length) bestMove = Math.max(bestMove, pos(c)); });
  const amo = x => !x.q.area && x.q.m !== "eff" && !x.q.w.K.burn && !x.q.w.K.inv && !x.q.free ? zpIt(u, "apam") ? "apam" : zpIt(u, "ammo") ? "ammo" : "" : "";
  const cmdOf = (x, free) => ({c: "shoot", wi: x.q.wi, m: x.q.m, t: x.q.t, cell: x.q.cell, free, ammo: amo(x)});
  S.filter(x => !x.q.free).slice(0, 5).forEach(x => add(x.r.v + (zpLong(x.q.w) ? here : bestMove), cmdOf(x, 0), "shoot"));
  if (C.aslt) zpFoeAt(u, u.c).forEach(f => add(zpFightVal(u, f, {}) * 1.05 + here, {c: "aslt", t: f.id}));
  zpAux(u, C).forEach(x => {
    const t = x.t && zpUnit(x.t), k = {medic: () => 0.16 * zpWorth(t), medi: () => 0.16 * t.dg * zpWorth(t), load: () => 0.22, tag: () => zpWs(u).some(w => w.K.tag && !w.K.nl) && S.some(q => q.q.t === t.id) && leftAfter ? 0.09 * zpWorth(t) + S.find(q => q.q.t === t.id).r.v * 0.9 : zpSide(u.side).some(v => v !== u && !v.done && v.ws.some(w => w.K.tag && !w.K.nl)) ? 0.07 : 0.01, emp: () => 0.35, pack: () => -1, boom: () => { let q = -zpWorth(u) * 0.55; g.units.filter(y => y !== u && y.c === u.c).forEach(y => { const r = zpOutcome(y, zpDiff({n: zpNum(u, "boom"), need: 4}, {n: 3, need: y.sv}), {ap: 0, K: {}}); q += (y.side === u.side ? -1.2 : 1) * (zpRV(r, y) + 0.1); }); return q; }}[x.k]();
    add(here + k, {c: "aux", k: x.k, t: x.t, w: x.w});
  });
  if (zpHas(u, "boom") && !foeHere && !zpHas(u, "nc")) L.forEach((e, c) => { if (c !== ZP_OFF && zpFoeAt(u, c).length) { let q = -zpWorth(u) * 0.55; zpFoeAt(u, c).forEach(y => { const r = zpOutcome(y, zpDiff({n: zpNum(u, "boom"), need: 4}, {n: 3, need: y.sv}), {ap: 0, K: {}}); q += zpRV(r, y) + 0.1; }); if (q > 0) add(here + q * 0.8, {c: "adv", to: c}); } });
  const top = Math.max(...out.map(p => p.v));
  if (zpSmokeOk(u) && (A && (A.lg || A.sh.length > 1)) && zpThreat(u, u.c) > 0.3) add(top + 0.02, {c: "smoke"});
  if (C.fshoot) { const x = S[0]; if (x && x.r.v > (g.round > 1 || zpLeft(u.side) < 2 ? 0.08 : 0.12)) add(top + x.r.v - 0.03, cmdOf(x, 1)); }
  if (C.faslt) { const f = zpFoeAt(u, u.c).map(t => ({t, v: zpFightVal(u, t, {})})).sort((a, b) => b.v - a.v)[0]; if (f && f.v > 0.06) add(top + f.v - 0.02, {c: "aslt", t: f.t.id, free: 1}); }
  if (C.fadv && !foeHere) {
    const b0 = Math.max(here + (canShoot && S[0] ? S[0].r.v : 0), here);
    let bb = null;
    zpDests(u, "fadv").forEach((e, c) => {
      let v;
      if (c === ZP_OFF) v = goV(c);
      else if (zpFoeAt(u, c).length) v = zpMeleeV(u, c) + 0.05;
      else { v = pos(c); if (canShoot) { const s = zpBestShot(u, c); if (s) v += s.v; } }
      if (!bb || v > bb.v) bb = {v, c};
    });
    if (bb && bb.v - b0 > 0.08) add(top + (bb.v - b0) - 0.06, {c: "adv", to: bb.c, free: 1});
  }
  zpSplOpts(u).forEach(x => {
    const v = {mutation: () => 0.05, overcharge: () => (S[0] ? 0.15 : 0.01), knife: () => x.x === 1 && L.size && [...L.keys()].some(c => c !== ZP_OFF && zpFoeAt(u, c).length) ? 0.12 : 0, stubborn: () => 0.08, wheels: () => 0.06, genius: () => (x.x === "S" && !foeHere && zpGuns(u).length && S.length && S[0].r.v > 0.12) || (x.x === "F" && foeHere && zpCanFight(u)) ? 0.1 : -1, target: () => { const t = zpUnit(x.t); return zpSide(u.side).some(v => !v.done && v.ws.some(w => w.K.tag) && !zpHas(v, "nc")) ? 0.05 + t.vp * 0.01 : -1; }, rage: () => !u.done && (foeHere || [...L.keys()].some(c => c !== ZP_OFF && zpFoeAt(u, c).length)) ? 0.12 : -1, surge: () => -1, short: () => -1, mobile: () => { let b = null; zpDests(u, "sprint").forEach((e, c) => { if (c === ZP_OFF) return; let q = zpFoeAt(u, c).length ? zpMeleeV(u, c) : pos(c); if (!zpFoeAt(u, c).length) { const s = zpBestShot(u, c, {all: 1}); if (s) q += s.v; } if (!b || q > b.v) b = {v: q, c}; }); x.to = b ? b.c : null; return b ? b.v - top : -1; }}[x.k];
    const q = v ? v() : -1;
    if (q > 0) add(top + q, {c: "spl", k: x.k, x: x.x, t: x.t, to: x.to});
  });
  if (zpSplReady(u.side) === "surge") zpSide(u.side).filter(v => v.done && zpOn(v) && !v.pin && !(g.turnDone || []).includes(v.id)).forEach(v => { const h = zpPos(v, v.c); let b = null; zpSurgeCells(v).forEach((e, c) => { const q = (zpFoeAt(v, c).length ? zpMeleeV(v, c) : zpPos(v, c)) - h; if (!b || q > b.v) b = {v: q, c}; }); if (b && b.v > 0.12) add(top + b.v - 0.05, {c: "spl", k: "surge", t: v.id, to: b.c}); });
  return out;
}
function zpMeleeV(u, c) {
  const F = zpFoeAt(u, c);
  if (!zpCanFight(u)) return -1;
  const best = F.map(f => ({f, v: zpFightVal(u, f, {moved: u.id, c})})).sort((a, b) => b.v - a.v)[0];
  const kill = zpBestCC(u, best.f, {moved: u.id, c}).r.kill;
  const risk = Math.max(0, ...F.map(f => zpCanFight(f) && !f.pin ? zpFightVal(f, {...u, c}, {c}) * (f === best.f ? 1 - kill : 1) * 0.5 : 0));
  return best.v * 1.05 - risk + zpBr(u).obj * zpObjVal(u, c) - zpThreat(u, c) * 0.2;
}
const ZP_BR = [{thr: 0.3, opp: 0.5, obj: 0.8, tok: 0.8}, {thr: 0.45, opp: 0.5, obj: 1.1, tok: 1, look: 4, reps: 3, deep: 2, mix: 0.6}, {thr: 0.45, opp: 0.5, obj: 1.1, tok: 1, look: 3, reps: 1, deep: 1, mix: 0.6}];
const zpBr = u => ZP_BR[ZP.g.ai && u.side < 2 ? ZP.g.ai[u.side] : 1];
function zpWorthNow(g, s) {
  let v = (g.vp[s] - g.vp[1 - s]) * 0.24;
  if (g.over) v += g.over.w === s ? 6 : g.over.w < 0 ? 0 : -6;
  g.units.forEach(u => {
    if (u.side > 1 || !zpOn(u)) return;
    const m = u.side === s ? 1 : -1;
    let x = zpWorth(u) * (1 - 0.45 * u.dg / zpHp(u)) - (u.pin ? 0.14 : 0) + (u.done ? 0 : 0.1) - (u.fire ? 0.12 : 0) + u.it.filter(i => i.f && !i.x).length * 0.06;
    x += 0.8 * zpObjVal(u, u.c);
    v += m * x;
  });
  return v;
}

function zpLook(all, s) {
  const B = zpBr({side: s}), g0 = ZP.g, seen = new Set(), C = [];
  for (const p of all) { const k = JSON.stringify(p.cmd); if (!seen.has(k)) { seen.add(k); C.push(p); } if (C.length >= B.look) break; }
  if (C.length < 2 || C[0].g - C[1].g > 0.6) return C[0].cmd;
  const old = {}, js = JSON.stringify({...g0, log: []});
  ["g", "gen", "pend", "ask", "budget", "sel", "auto", "fast", "nosave", "rq", "notes", "fx", "los"].forEach(k => { old[k] = ZP[k]; });
  let best = {v: -1e9, cmd: C[0].cmd};
  try { C.forEach(p => {
    let t = 0;
    for (let n = 0; n < B.reps; n++) {
      const g = JSON.parse(js), R = pcRng((g0.eSeed + g0.n * 977 + n * 7919) >>> 0), kinds = g.it.filter(x => !x.up).map(x => x.k).concat(g.spare || []);
      g.rs = Math.floor(R() * 4294967295) >>> 0;
      for (let i = kinds.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
      g.it.forEach(x => { if (!x.up) { x.k = kinds.pop(); x.n = x.k === "es" ? 2 : 0; } });
      g.spare = kinds;
      Object.assign(ZP, {g, look: {cmd: p.cmd}, auto: true, fast: true, nosave: true, budget: 0, pend: null, rq: [], notes: [], ask: null});
      const stop = g.turns[0] + g.turns[1] + B.deep, r0 = g.round;
      ZP.gen = zpMain();
      let v, k = 0;
      while (k++ < 4000) {
        const r = ZP.gen.next(v);
        v = undefined;
        if (r.done) break;
        const y = r.value;
        if (y.k === "ask") v = typeof y.ai === "function" ? y.ai() : y.ai;
        else if (y.k === "turn") { if (!ZP.look.cmd && !g.act && (g.round !== r0 || g.turns[0] + g.turns[1] >= stop)) break; v = zpAIPick(); }
        ZP.rq = [];
      }
      t += zpWorthNow(g, s);
    }
    const v = t / B.reps + p.g * B.mix;
    if (v > best.v) best = {v, cmd: p.cmd};
  }); } finally {
    ZP.look = null;
    Object.assign(ZP, old);
  }
  return best.cmd;
}
const zpE = k => pcErrH(`${ZP.g.eSeed}:${ZP.g.round}:${ZP.g.side}:${ZP.g.n}:${k}`);
function zpAIPick() {
  if (ZP.look && ZP.look.cmd) { const c = ZP.look.cmd; ZP.look.cmd = null; return c; }
  const g = ZP.g, s = g.side, U = g.act ? [zpUnit(g.act.id)] : zpSide(s).filter(u => zpOn(u) && !u.done), all = [];
  U.forEach(u => {
    const P = zpPlans(u), base = zpPos(u, u.c), thr = g.act ? 0 : zpThreat(u, u.c) * 0.2;
    P.forEach(p => { if (!g.act && p.cmd.c === "end") p.v -= 0.15; all.push({...p, g: p.v - (g.act ? 0 : base) + thr}); });
  });
  if (!all.length) return {c: "pass"};
  all.sort((a, b) => b.g - a.g);
  let p = all[0];
  if (!ZP.look && zpBr({side: s}).look && all.length > 1 && zpE("e") >= (g.err[s] || 0)) return zpLook(all, s);
  if (zpE("e") < (g.err[s] || 0) && all.length > 1) p = all[Math.min(all.length - 1, 1 + Math.floor(zpE("p") * Math.min(9, all.length - 1)))];
  return p.cmd;
}

const zpBtn = (k, t, d, cls) => `<button class="tbtn${cls ? " " + cls : ""}" data-zp="${k}"${d || ""}>${t}</button>`;
const zpWhy = t => t ? `<span class="sk-fwhy">${t}</span>` : "";
const zpF = n => (+n).toFixed(2);
const zpCx = c => ZP_O + (zpX(c) + 0.5) * ZP_S, zpCy = c => ZP_O + (zpY(c) + 0.5) * ZP_S;
function zpSlots() {
  const M = new Map(), P = new Map();
  ZP.g.units.filter(zpOn).forEach(u => { if (!M.has(u.c)) M.set(u.c, []); M.get(u.c).push(u); });
  M.forEach((L, c) => {
    const x0 = zpCx(c), y0 = zpCy(c) - 0.1;
    if (L.length === 1) { P.set(L[0].id, [x0, y0, 1.85]); return; }
    const rows = [];
    [1, 2, 0].forEach(s => { const Q = L.filter(u => u.side === s); if (!Q.length) return; const one = Q.length < 3, half = Math.ceil(Q.length / 2); if (one) rows.push(Q); else rows.push(Q.slice(0, half), Q.slice(half)); });
    const h = 5.7 / rows.length, w = 5.7 / Math.max(...rows.map(r => r.length)), r = Math.max(0.6, Math.min(1.45, Math.min(w, h) / 2 - 0.12));
    rows.forEach((R, i) => R.forEach((u, j) => P.set(u.id, [x0 + (j - (R.length - 1) / 2) * w, y0 + (i - (rows.length - 1) / 2) * h, r])));
  });
  return P;
}
function zpPaint() {
  const g = ZP.g, sig = g.H.join("") + JSON.stringify(g.E);
  if (ZP.bg && ZP.bgS === sig) return ZP.bg;
  const Q = 24, n = ZP_W * Q, cv = document.createElement("canvas"), x = cv.getContext("2d"), R = pcRng(7), S = ZP_S * Q, O = ZP_O * Q, Z = pcSharp();
  cv.width = cv.height = Math.round(n * Z); x.scale(Z, Z);
  const fr = x.createLinearGradient(0, 0, n, n);
  fr.addColorStop(0, "#31424f"); fr.addColorStop(0.5, "#17222b"); fr.addColorStop(1, "#0a1117");
  x.fillStyle = fr; x.fillRect(0, 0, n, n);
  for (let i = 0; i < 900; i++) { x.fillStyle = R() < 0.5 ? "rgba(255,255,255,.035)" : "rgba(0,0,0,.12)"; x.fillRect(R() * n, R() * n, 10 + R() * 60, 1); }
  x.strokeStyle = "rgba(0,0,0,.55)"; x.lineWidth = 2;
  for (let i = 0; i <= 8; i++) { const a = O + i * S; x.beginPath(); x.moveTo(a, 0); x.lineTo(a, O); x.moveTo(a, n - O); x.lineTo(a, n); x.moveTo(0, a); x.lineTo(O, a); x.moveTo(n - O, a); x.lineTo(n, a); x.stroke(); }
  x.strokeStyle = "#5f7887"; x.lineWidth = 3; x.strokeRect(1.5, 1.5, n - 3, n - 3);
  const gr = x.createLinearGradient(O, O, n - O, n - O);
  gr.addColorStop(0, "#6d6a62"); gr.addColorStop(0.5, "#7a7263"); gr.addColorStop(1, "#4d4c49");
  x.fillStyle = gr; x.fillRect(O, O, S * 8, S * 8);
  x.save(); x.beginPath(); x.rect(O, O, S * 8, S * 8); x.clip();
  const col = ["#8d8577", "#46474a", "#6f5b45", "#9a9486", "#3c3d40", "#7b5a3c"];
  for (let i = 0; i < 460; i++) { x.globalAlpha = 0.05 + R() * 0.12; x.fillStyle = col[Math.floor(R() * 6)]; x.beginPath(); x.ellipse(O + R() * S * 8, O + R() * S * 8, 12 + R() * 80, 8 + R() * 46, R() * 3, 0, 7); x.fill(); }
  for (let k = 0; k < 3; k++) { let a = O, b = O + S * (1.2 + k * 2.7) + R() * S, d = R() - 0.5; x.globalAlpha = 1; x.beginPath(); x.moveTo(a, b); while (a < O + S * 8) { d = Math.max(-0.8, Math.min(0.8, d + R() * 0.5 - 0.25)); a += 24; b += Math.sin(d) * 24; x.lineTo(a, b); } x.lineJoin = x.lineCap = "round"; x.strokeStyle = "rgba(150,122,78,.2)"; x.lineWidth = 58; x.stroke(); x.strokeStyle = "rgba(186,156,104,.22)"; x.lineWidth = 34; x.stroke(); }
  for (let i = 0; i < 9; i++) { const a = O + R() * S * 8, b = O + R() * S * 8, q = 22 + R() * 34, e = x.createRadialGradient(a, b, 0, a, b, q); e.addColorStop(0, "rgba(22,18,12,.6)"); e.addColorStop(0.5, "rgba(34,28,18,.32)"); e.addColorStop(1, "rgba(34,28,18,0)"); x.globalAlpha = 1; x.fillStyle = e; x.beginPath(); x.arc(a, b, q, 0, 7); x.fill(); }
  for (let i = 0; i < 5200; i++) { x.globalAlpha = 0.12 + R() * 0.3; x.fillStyle = R() < 0.5 ? "#26262a" : "#aba594"; const q = 1 + R() * 2.4; x.fillRect(O + R() * S * 8, O + R() * S * 8, q, q); }
  for (let i = 0; i < 150; i++) { const a = O + R() * S * 8, b = O + R() * S * 8, q = 2 + R() * 6; x.globalAlpha = 0.5; x.fillStyle = "#1d1d20"; x.beginPath(); x.ellipse(a + 1.5, b + 2, q, q * 0.7, 0, 0, 7); x.fill(); x.globalAlpha = 0.85; x.fillStyle = R() < 0.5 ? "#8b8a88" : "#6a6763"; x.beginPath(); x.ellipse(a, b, q, q * 0.7, R(), 0, 7); x.fill(); }
  for (let i = 0; i < 210; i++) { const a = O + R() * S * 8, b = O + R() * S * 8; x.globalAlpha = 0.55; x.strokeStyle = R() < 0.6 ? "#4c5540" : "#7a6a4c"; x.lineWidth = 1.4; for (let k = 0; k < 5; k++) { x.beginPath(); x.moveTo(a + k * 2 - 5, b); x.quadraticCurveTo(a + k * 2.6 - 6, b - 6, a + (k - 2) * 4, b - 8 - R() * 6); x.stroke(); } }
  x.restore();
  x.globalAlpha = 1;
  x.strokeStyle = "rgba(235,248,240,.42)"; x.lineWidth = 1.5;
  for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(O + i * S, O); x.lineTo(O + i * S, O + 8 * S); x.moveTo(O, O + i * S); x.lineTo(O + 8 * S, O + i * S); x.stroke(); }
  const H = (a, b) => { const c = zpCell(a, b); return c < 0 ? 0 : g.H[c]; };
  for (let lv = 1; lv <= 3; lv++) {
    x.save(); x.shadowColor = "rgba(0,0,0,.75)"; x.shadowBlur = (16) * Z; x.shadowOffsetX = (7) * Z; x.shadowOffsetY = (9) * Z; x.fillStyle = "#222b33"; x.beginPath();
    for (let c = 0; c < 64; c++) if (g.H[c] >= lv) x.rect(O + zpX(c) * S, O + zpY(c) * S, S, S);
    x.fill(); x.restore();
    for (let c = 0; c < 64; c++) if (g.H[c] === lv) {
      const a = O + zpX(c) * S, b = O + zpY(c) * S, r = pcRng(c * 31 + lv), tw = lv > 1;
      const q = x.createLinearGradient(a, b, a + S, b + S);
      q.addColorStop(0, tw ? "#a9b4bd" : "#96785f"); q.addColorStop(1, tw ? "#7e8b96" : "#6b5242");
      x.fillStyle = q; x.fillRect(a, b, S, S);
      x.save(); x.beginPath(); x.rect(a, b, S, S); x.clip();
      for (let i = 0; i < 26; i++) { x.globalAlpha = 0.08 + r() * 0.14; x.fillStyle = r() < 0.5 ? "#2c363e" : "#dfe7ec"; x.fillRect(a + r() * S, b + r() * S, 4 + r() * 34, 1 + r() * 3); }
      x.globalAlpha = 0.4; x.strokeStyle = "#2b353d"; x.lineWidth = 2;
      if (tw) { x.strokeRect(a + S * 0.17, b + S * 0.17, S * 0.66, S * 0.66); x.beginPath(); [[0.17, 0.17, 0, 0], [0.83, 0.17, 1, 0], [0.17, 0.83, 0, 1], [0.83, 0.83, 1, 1]].forEach(k => { x.moveTo(a + S * k[0], b + S * k[1]); x.lineTo(a + S * k[2], b + S * k[3]); }); x.stroke(); }
      else for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(a + i * S / 6, b); x.lineTo(a + i * S / 6, b + S); x.stroke(); }
      x.restore();
      [[0, -1, a, b, S, 0], [0, 1, a, b + S, S, 0], [-1, 0, a, b, 0, S], [1, 0, a + S, b, 0, S]].forEach(([dx, dy, px, py, w, h]) => {
        if (H(zpX(c) + dx, zpY(c) + dy) === lv) return;
        const lit = dx < 0 || dy < 0, t = 7;
        x.fillStyle = lit ? "#d3dde4" : "#36424b";
        x.fillRect(dx > 0 ? px - t : px, dy > 0 ? py - t : py, w || t, h || t);
        if (tw) { x.save(); x.beginPath(); x.rect(dx > 0 ? px - t * 2.2 : dx < 0 ? px + t : px, dy > 0 ? py - t * 2.2 : dy < 0 ? py + t : py, w || t * 1.2, h || t * 1.2); x.clip(); x.fillStyle = "#d99a1f"; x.fillRect(a, b, S, S); x.strokeStyle = "#1f1a10"; x.lineWidth = 6; for (let i = -S; i < S * 2; i += 17) { x.beginPath(); x.moveTo(a + i, b); x.lineTo(a + i + S, b + S); x.stroke(); } x.restore(); }
      });
      x.fillStyle = "rgba(8,14,20,.82)"; x.font = `700 ${S * 0.17}px Barlow Condensed, sans-serif`; x.textAlign = "right"; x.textBaseline = "bottom"; x.fillText(`LEVEL ${lv + 1}`, a + S - (tw ? S * 0.17 : 18), b + S - (tw ? S * 0.16 : 16));
    }
  }
  for (let c = 0; c < 64; c++) if (g.H[c] > 1) {
    const a = O + zpX(c) * S, b = O + zpY(c) * S;
    [[0.2, 0.2], [0.8, 0.2]].forEach(k => { const u = a + S * k[0], v = b + S * k[1], e = x.createRadialGradient(u, v, 0, u, v, 15); e.addColorStop(0, "rgba(255,232,190,.95)"); e.addColorStop(0.22, "rgba(255,170,80,.7)"); e.addColorStop(1, "rgba(255,150,50,0)"); x.fillStyle = e; x.fillRect(u - 15, v - 15, 30, 30); });
  }
  const li = x.createLinearGradient(O, O, n - O, n - O);
  li.addColorStop(0, "rgba(255,244,200,.2)"); li.addColorStop(0.5, "rgba(255,244,200,0)"); li.addColorStop(1, "rgba(8,20,46,.3)");
  x.fillStyle = li; x.fillRect(O, O, S * 8, S * 8);
  [[14, 0.16], [8, 0.3], [3, 1]].forEach(k => { x.strokeStyle = `rgba(255,176,84,${k[1]})`; x.lineWidth = k[0]; x.strokeRect(O - 3, O - 3, S * 8 + 6, S * 8 + 6); });
  Object.entries(g.E).forEach(([k, t]) => {
    const [d, a, b] = k.split(":"), px = O + a * S, py = O + b * S, L = S * 0.9, m = S * 0.05, th = t === 2 ? 15 : 11, v = d === "v";
    x.save(); x.shadowColor = "rgba(0,0,0,.7)"; x.shadowBlur = (t === 2 ? 14 : 7) * Z; x.shadowOffsetX = (t === 2 ? 8 : 3) * Z; x.shadowOffsetY = (t === 2 ? 10 : 4) * Z;
    x.fillStyle = t === 2 ? "#5a5f66" : "#b88a34"; x.fillRect(v ? px - th / 2 : px + m, v ? py + m : py - th / 2, v ? th : L, v ? L : th); x.restore();
    x.fillStyle = t === 2 ? "#a7adb5" : "#e6c274"; x.fillRect(v ? px - th / 2 : px + m, v ? py + m : py - th / 2, v ? 4 : L, v ? L : 4);
    x.fillStyle = t === 2 ? "#2b2f34" : "#4a3714"; for (let i = 0; i <= 4; i++) x.fillRect(v ? px - th / 2 : px + m + (L - 5) * i / 4, v ? py + m + (L - 5) * i / 4 : py - th / 2, v ? th : 5, v ? 5 : th);
  });
  x.fillStyle = "#ffe6c4"; x.font = `700 ${O * 0.42}px Barlow Condensed, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle";
  for (let i = 0; i < 8; i++) { x.fillText("ABCDEFGH"[i], O + (i + 0.5) * S, n - O * 0.15); x.fillText(String(i + 1), O * 0.15, O + (i + 0.5) * S); }
  ZP.bgS = sig;
  return ZP.bg = cv.toDataURL("image/jpeg", 0.88);
}
function zpTokSvg(u, p, cls) {
  const [x, y, r] = p, id = `zpc${u.id}`, m = zpHp(u), hp = m - u.dg, bw = r * 1.7;
  const hb = `<rect x="${zpF(-bw / 2)}" y="${zpF(r + 0.02)}" width="${zpF(bw)}" height=".42" rx=".12" class="zp-hpb"/><rect x="${zpF(-bw / 2)}" y="${zpF(r + 0.02)}" width="${zpF(bw * Math.max(0, hp) / m)}" height=".42" rx=".12" class="zp-hp${hp >= m ? "" : hp > 1 ? " mid" : " low"}"/>`;
  const st = (u.fire ? "🔥" : "") + (u.pin ? "⬇" : "") + (ZP.g.tags.includes(u.id) ? "◎" : "") + (u.hid === ZP.g.round && u.hid ? "👁" : "") + u.it.map(i => ZP_IT[i.k][0]).join("");
  return `<g class="zp-u s${u.side} ${cls || ""}${ZP.sel === u.id ? " sel" : ""}${u.pin ? " pin" : ""}" transform="translate(${zpF(x)} ${zpF(y)})" data-u="${u.id}"><clipPath id="${id}"><circle r="${zpF(r - 0.1)}"/></clipPath><ellipse cx=".2" cy=".3" rx="${zpF(r + 0.1)}" ry="${zpF(r + 0.1)}" class="zp-shd"/><circle r="${zpF(r)}" class="zp-base"/><circle r="${zpF(r + 0.3)}" class="zp-halo"/>${u.img ? `<g clip-path="url(#${id})"><image href="${esc(u.img)}" x="${zpF(-r * 1.25)}" y="${zpF(-r * 1.12)}" width="${zpF(r * 2.5)}" height="${zpF(r * 3)}" preserveAspectRatio="xMidYMin slice"/></g>` : `<text class="zp-ini" y=".5">${esc(u.lb.slice(0, 2))}</text>`}<circle r="${zpF(r)}" class="zp-ring"/>${hb}${st ? `<g transform="translate(${zpF(r * 0.78)} ${zpF(r * 0.45)})"><g class="zp-z"><circle r=".6" class="zp-stb${u.pin || u.fire ? " p" : ""}"/><text class="zp-stt" y=".3">${[...st].slice(0, 2).join("")}</text></g></g>` : ""}</g>`;
}
function zpLabels(K) {
  const g = ZP.g, B = [], f = 0.82;
  return g.units.filter(u => zpOn(u) && (u.side < 2 || u.id === ZP.sel)).sort((a, b) => (b.id === ZP.sel) - (a.id === ZP.sel)).map(u => {
    const [x, y, r] = ZP.sl.get(u.id), w = u.lb.length * 0.44 * f + 0.75, h = f * 1.3, up = u.side === 1 && r < 1.8, p = pcSpot(B, x, y - r - 0.5, up ? y - r - 1 - h * K : y + r + 0.35, w * K, h * K, ZP_W, ZP_W);
    return `<g class="pc-lb zp-nm s${u.side} ${zpUcls(u)}${u.id === ZP.sel ? " on" : ""}" style="transform:translate(${zpF(p.x)}px,${zpF(p.y)}px) scale(var(--lz,1))"><rect x="${zpF(-w / 2)}" y="${zpF(-h / 2)}" width="${zpF(w)}" height="${zpF(h)}" rx=".28"/><text y="${zpF(f * 0.35)}" font-size="${f}">${esc(u.lb)}</text></g>`;
  }).join("");
}
function zpUcls(u) {
  const g = ZP.g;
  if (g.phase !== "turn") return "";
  if (g.act && g.act.id === u.id) return "act";
  if (u.done) return "done";
  return u.side === zpMe() && g.side === u.side && ZP.ask && ZP.ask.k === "turn" && !g.act ? "todo" : "";
}
function zpSel() { const u = ZP.sel && zpUnit(ZP.sel); return u || null; }
function zpMyTurn() { return !!(ZP.g && ZP.ask && ZP.ask.k === "turn" && ZP.g.side === zpMe() && !ZP.auto); }
const zpGun = u => zpWs(u)[ZP.gun];
function zpSmkCells(u) {
  const w = zpGun(u), M = new Map();
  if (w) for (let c = 0; c < 64; c++) if (zpShotOK(u, w, c, null)) M.set(c, {path: []});
  return M;
}
function zpModeCells() {
  const u = zpSel();
  if (ZP.mode === "surge" && zpMyTurn()) return zpSurgeCells(zpUnit(ZP.spl.t));
  if (!u || !zpMyTurn()) return null;
  if (ZP.mode === "smk") return zpSmkCells(u);
  if (ZP.mode === "mobile") return zpDests(u, "sprint");
  return ["adv", "sprint", "fadv", "tele", "rush"].includes(ZP.mode) ? zpDests(u, ZP.mode === "rush" ? "fadv" : ZP.mode) : null;
}
function zpOverSvg() {
  const g = ZP.g, o = [], u = ZP.mode === "surge" ? zpUnit(ZP.spl.t) : zpSel(), box = (c, cls) => `<rect x="${zpF(zpCx(c) - 2.85)}" y="${zpF(zpCy(c) - 2.85)}" width="5.7" height="5.7" rx=".5" class="${cls}"/>`;
  const D = zpModeCells(), mv = ZP.mode !== "smk";
  if (D) D.forEach((e, c) => { if (c !== ZP_OFF) o.push(box(c, `zp-rch${mv && zpFoeAt(u, c).length ? " foe" : ""}${ZP.to === c ? " on" : ""}`)); });
  if (D && ZP.to != null && D.get(ZP.to)) { const P = [u.c].concat(D.get(ZP.to).path.filter(c => c !== u.c && c !== ZP_OFF)); if (P.length > 1) o.push(`<polyline points="${P.map(c => `${zpF(zpCx(c))},${zpF(zpCy(c))}`).join(" ")}" class="zp-way"/>`); }
  if (ZP.ask && ZP.ask.cells) ZP.ask.cells.forEach(c => o.push(box(c, "zp-rch")));
  if (["recon", "zone", "deploy"].includes(g.phase)) [0, 1].forEach(s => zpZone(s).forEach(c => o.push(`<rect x="${zpF(zpCx(c) - 3)}" y="${zpF(zpCy(c) - 3)}" width="6" height="6" class="zp-zone z${s}"/>`)));
  if (zpMyTurn() && ZP.mode === "shoot" && u) {
    const L = zpShots(u), T = [...new Set(L.map(q => q.t))];
    T.forEach(id => { const b = Math.max(...L.filter(q => q.t === id && q.m !== "eff").map(q => zpShotVal(u, q).any), 0), p = ZP.sl.get(id); o.push(`<circle cx="${zpF(p[0])}" cy="${zpF(p[1])}" r="${zpF(p[2] + 0.4)}" class="zp-tgt${ZP.tgt === id ? " on" : ""}"/><text x="${zpF(p[0])}" y="${zpF(p[1] - p[2] - 0.75)}" class="zp-odd">${zpPct(b)}</text>`); });
  }
  const f = ZP.fx;
  if (f) {
    const p = (f.id && ZP.sl.get(f.id)) || [zpCx(f.a), zpCy(f.a)], q = (f.t && ZP.sl.get(f.t)) || [zpCx(f.b), zpCy(f.b)];
    if (f.boom) o.push(`<circle cx="${zpF(zpCx(f.b))}" cy="${zpF(zpCy(f.b))}" r="2.9" class="zp-boom"/><circle cx="${zpF(zpCx(f.b))}" cy="${zpF(zpCy(f.b))}" r="1.5" class="zp-boom in"/>`);
    else if (f.arc) o.push(`<path d="M${zpF(p[0])},${zpF(p[1])} Q${zpF((p[0] + q[0]) / 2)},${zpF((p[1] + q[1]) / 2 - 6)} ${zpF(q[0])},${zpF(q[1])}" class="zp-fx s${f.s}"/>`);
    else o.push(`<line x1="${zpF(p[0])}" y1="${zpF(p[1])}" x2="${zpF(q[0])}" y2="${zpF(q[1])}" class="zp-fx s${f.s}${f.cc ? " cc" : ""}"/>${f.cc ? "" : `<line x1="${zpF(p[0])}" y1="${zpF(p[1])}" x2="${zpF(q[0])}" y2="${zpF(q[1])}" class="pc-tr s${f.s}"/>`}<circle cx="${zpF(q[0])}" cy="${zpF(q[1])}" r="2" class="pc-hit"/>`);
  }
  return o.join("");
}
function zpMarkSvg() {
  const g = ZP.g, o = [], S = ZP_S, at = c => `translate(${zpF(zpCx(c))} ${zpF(zpCy(c))})`;
  g.obj.forEach(m => { const h = zpHolder(m.c); o.push(`<circle cx="${zpF(zpCx(m.c))}" cy="${zpF(zpCy(m.c))}" r="2.55" class="zp-vpm${h >= 0 ? ` s${h}` : zpAt(m.c).length ? " x" : ""}"/><text x="${zpF(zpCx(m.c) - 2.75)}" y="${zpF(zpCy(m.c) - 1.8)}" class="zp-vpt">${m.v} VP</text>`); });
  if (g.scn === 2 || g.scn === 3 || (g.sec && !pcP(g) && g.sec[0] === 3 && g.scn === 1)) [0, 1].forEach(s => { const E = g.scn === 2 ? zpEdgeOf(s) : zpEdgeOf(1 - s); E.forEach(c => { const top = zpY(c) === 0, x = zpCx(c), y = top ? ZP_O - 0.7 : ZP_W - ZP_O + 0.7; o.push(`<path d="M${zpF(x - 1.1)},${zpF(y + (top ? 0.45 : -0.45))} h2.2 l-1.1,${top ? -0.95 : 0.95} Z" class="zp-exit s${s}"/>`); }); });
  g.wr.forEach(c => o.push(`<g transform="${at(c)}" class="zp-wreck"><path d="M-1.7,.9 L-1.1,-.6 .2,-.2 .8,-1 1.7,.2 1.2,1.1 Z"/><path d="M-.6,.4 L.4,-.9 .9,.7"/></g>`));
  const C = {};
  g.it.forEach(i => { (C[i.c] = C[i.c] || []).push(i); });
  Object.entries(C).forEach(([c, L]) => L.slice(0, 3).forEach((i, j) => o.push(`<g transform="translate(${zpF(zpCx(+c) + S / 2 - 0.95 - j * 1.5)} ${zpF(zpCy(+c) - S / 2 + 0.95)})" class="zp-it${i.up ? " up" : ""}"><path d="M0,-.72 .72,0 0,.72 -.72,0 Z"/><text y=".3">${i.up ? ZP_IT[i.k][0] : "?"}</text></g>`)));
  return o.join("");
}
const zpSmokeSvg = () => ZP.g.smk.map(s => `<g class="zp-fog${s.tox ? " tox" : ""}" transform="translate(${zpF(zpCx(s.c))} ${zpF(zpCy(s.c))})"><rect x="-2.9" y="-2.9" width="5.8" height="5.8" rx="1"/><circle cx="-1.2" cy="-.8" r="1.4"/><circle cx="1.1" cy="-.4" r="1.6"/><circle cx="-.2" cy="1.2" r="1.5"/></g>`).join("");
function zpSvg() {
  const g = ZP.g, W = ZP_W, o = [`<image href="${zpPaint()}" x="0" y="0" width="${W}" height="${W}"/>`, zpMarkSvg()];
  ZP.sl = zpSlots();
  o.push(`<g class="zp-low">${zpOverSvg()}</g>`);
  g.units.filter(zpOn).sort((a, b) => (a.id === ZP.sel) - (b.id === ZP.sel)).forEach(u => o.push(zpTokSvg(u, ZP.sl.get(u.id), zpUcls(u))));
  o.push(zpSmokeSvg());
  const K = pcLz(document.getElementById("zpSvg"), 0.82, 14.5, W);
  o.push(zpLabels(K));
  if (ZP.drag && ZP.drag.pv) o.push(`<circle cx="${zpF(ZP.drag.pv.x)}" cy="${zpF(ZP.drag.pv.y)}" r="1.8" class="zp-ghost"/>`);
  return `<svg id="zpSvg" style="--lz:${K.toFixed(3)}" viewBox="${pcVB(ZP, W, W)}" preserveAspectRatio="${pcPar()}" xmlns="http://www.w3.org/2000/svg">${o.join("")}</svg>`;
}
const zpDiceTog = (L, sel, k) => L.map((f, i) => `<button class="zp-cd${sel.includes(i) ? " on" : ""}" data-zp="${k}" data-i="${i}" aria-pressed="${sel.includes(i)}" title="${ZP_FACE[f][1]}"><b>${ZP_FACE[f][0]}</b><small>${ZP_FACE[f][1]}</small></button>`).join("");
const zpMvN = m => ({adv: "Move", sprint: "Sprint", fadv: "free Move", tele: "Teleport", rush: "Rampage Move", mobile: "free Sprint", surge: "Surge Move"}[m] || "Move");
const zpTgts = u => [...new Set(zpShots(u).map(q => q.t))];
const zpShotT = (u, q) => {
  const K = q.w.K, add = q.area || K.burn ? 0 : ZP.add, r = zpShotVal(u, q, {add, ammo: zpAmmoOk(u, q) ? ZP.ammo : ""}), bits = [`${r.n} dice, ${r.need}+`];
  if (K.inv) bits.push(`${zpPct(r.any)} to ready it again`);
  else if (K.smk) bits.push("smoke");
  else if (K.stg) bits.push(`${zpPct(r.any)} on target`);
  else if (q.m === "eff") bits.push(`${zpPct(r.any)} Pin only`);
  else if (K.bl) bits.push(`${zpPct(r.any)} to throw them`);
  else bits.push(`${zpPct(r.any)} hit, ${zpPct(r.kill)} kill`);
  return bits.join(" · ");
};
const zpAmmoOk = (u, q) => !!ZP.ammo && !!zpIt(u, ZP.ammo) && !q.area && !q.w.K.burn && !q.w.K.inv && q.m !== "eff" && !q.w.it;
function zpFloatSpec() {
  const g = ZP.g, C = {x: ZP_W / 2, y: ZP_W / 2, r: 0}, a = ZP.ask;
  if (g.phase === "over") return {...C, h: zpWhy(`<b>${g.over.w < 0 ? "A tie." : pcWinT(g, g.over.w, "The AI wins.")}</b> ${esc(pcNar(g, g.over.txt))}`) + zpBtn("newgame", "↺ New game", "", "primary") + zpBtn("close", "⏏ Exit")};
  if (!a || ZP.auto) return null;
  if (a.k === "dep") {
    const L = zpSide(zpMe()).filter(u => !zpOn(u) && zpZone(zpMe()).some(c => !zpFull(u, c))), u = zpSel() && zpSel().side === zpMe() ? zpSel() : L[0];
    if (!L.length) return {...C, h: zpWhy("Drag or tap to move your models, then start.") + zpBtn("depdone", "✓ Deployment done", "", "primary")};
    return {...C, h: zpWhy(`Tap a ${zpMe() ? "red" : "blue"} cube to place ${esc(zpNm(u && !zpOn(u) ? u : L[0]))}. ${L.length} left. A cube holds up to Size 4 of your models.`) + zpBtn("depauto", "Place the rest for me")};
  }
  if (a.k === "ask") {
    const at = a.at != null && !a.dock ? {x: zpCx(a.at), y: zpCy(a.at), r: a.cells ? 9 : 3} : g.phase === "recon" || g.phase === "zone" ? C : {dock: 1};
    if (a.dice) return {dock: 1, h: zpWhy(esc(pcPr(g, a.q))) + zpDiceTog(a.dice, ZP.tog, "tog") + zpBtn("togok", `${a.ok}${ZP.tog.length ? ` ${ZP.tog.length}` : ""}`, ZP.tog.length ? "" : " disabled", "primary") + zpBtn("togno", a.no)};
    return {...at, h: zpWhy(esc(pcPr(g, a.q))) + (a.opts || []).map((o, i) => zpBtn("ans", pcPr(g, o.t), ` data-i="${i}"`, o.cls)).join("")};
  }
  if (!zpMyTurn()) return null;
  const u = zpSel(), my = u && u.side === zpMe() && !u.done && zpOn(u) && (!g.act || g.act.id === u.id), ps = !g.act && zpLeft(zpMe()) < zpLeft(1 - zpMe()) ? zpBtn("pass", "Pass") : "", spl = zpSplOpts(u), sb = spl.map((x, i) => zpBtn("spl", `${ZP_FACE.O[0]} ${esc(x.n)}`, ` data-i="${i}" title="${esc(ZP_D.sp[x.k][1])}"`, "zp-free")).join("");
  if (ZP.mode === "surge") { const t = zpUnit(ZP.spl.t), D = zpModeCells(); return {x: zpCx(t.c), y: zpCy(t.c), r: 9, h: zpWhy(D.size ? `Tap a lit cube to move ${esc(zpNm(t))} there.` : "There is nowhere to go.") + (ZP.to != null ? zpBtn("mgo", "✓ Move", "", "primary") : "") + zpBtn("mx", "✕ Back")}; }
  if (!my) return {dock: 1, h: zpWhy("Your Turn. Tap a glowing model to activate it.") + sb + ps};
  const K = zpCan(u), sl = ZP.sl.get(u.id), at = {x: sl[0], y: sl[1], r: sl[2] + 1.6};
  if (ZP.mode === "smk") return {...at, h: zpWhy("Tap a lit cube to throw smoke there. It blocks sight into, out of and through it.") + zpBtn("mx", "✕ Back")};
  if (["adv", "sprint", "fadv", "tele", "rush", "mobile"].includes(ZP.mode)) {
    const D = zpModeCells(), nm = zpMvN(ZP.mode), off = D.has(ZP_OFF) ? zpBtn("moff", "⇥ Leave the battlefield", "", ZP.to === ZP_OFF ? "on" : "") : "";
    if (ZP.to == null || !D.has(ZP.to)) return {...at, h: zpWhy(D.size ? `Tap a lit cube to ${nm.toLowerCase()} there.` : "There is nowhere to go.") + off + zpBtn("mx", "✕ Back")};
    const F = ZP.to === ZP_OFF ? [] : zpFoeAt(u, ZP.to), B = zpFoeAt(u, u.c).filter(v => !v.pin && zpCanFight(v)), bits = [];
    if (B.length && ZP.mode !== "tele") bits.push(`${esc(zpNm(B[0]))} gets a free Fight as you leave.`);
    if (ZP.to === ZP_OFF) bits.push("The model leaves the game and scores for your mission.");
    if (F.length) { const t = F.filter(f => zpCanFight(u)).map(f => ({f, b: zpBestCC(u, f, {moved: u.id, c: ZP.to})})).sort((p, q) => q.b.r.kill - p.b.r.kill)[0]; bits.push(t ? `Starts a Fight with ${F.map(f => esc(zpNm(f))).join(" or ")}: ${zpPct(t.b.r.kill)} to kill ${F.length > 1 ? esc(zpNm(t.f)) + " " : ""}with ${esc(t.b.w.n)}.` : "This model cannot fight there."); }
    const p = ZP.to === ZP_OFF ? at : {x: zpCx(ZP.to), y: zpCy(ZP.to), r: 3};
    return {...p, h: zpWhy(bits.join(" ")) + zpBtn("mgo", ZP.to === ZP_OFF ? "✓ Leave" : `✓ ${nm[0].toUpperCase() + nm.slice(1)}${F.length ? " and fight" : ""}`, "", "primary") + zpBtn("mx", "✕")};
  }
  const n = zpDn(zpMe(), "D"), addB = n ? zpBtn("add", `${ZP_FACE.D[0]} Extra dice: ${ZP.add} of ${n}`, "", ZP.add ? "on" : "") : "";
  if (ZP.mode === "shoot") {
    const L = zpShots(u), free = !K.shoot && !K.lshoot;
    if (!ZP.tgt) return {...at, h: zpWhy(L.length ? `${free ? "Free Shoot: " : ""}Tap a ringed model. The number is the chance to hit.` : "No enemy is in range and in sight.") + zpBtn("mx", "✕ Back")};
    const t = zpUnit(ZP.tgt), tp = ZP.sl.get(t.id), Q = L.filter(q => q.t === t.id), pl = Q.some(q => !q.area && q.m !== "eff" && !q.w.K.burn && !q.w.K.inv);
    const am = pl ? ["ammo", "apam"].filter(k => zpIt(u, k)).map(k => zpBtn("ammo", `${ZP.ammo === k ? "☑" : "☐"} ${ZP_IT[k][1]}`, ` data-k="${k}"`, ZP.ammo === k ? "on" : "")).join("") : "";
    const S0 = Q.find(q => !q.area) ? zpShotSpec(u, Q.find(q => !q.area).w, t, "n").P.slice(1).map(([x, v]) => `${x} ${v > 0 ? "+" : ""}${v}`).join(", ") : "";
    return {x: tp[0], y: tp[1], r: tp[2] + 1.6, col: 1, h: zpWhy(`${esc(zpNm(u))} at ${esc(zpNm(t))}, range ${zpRange(u.c, t.c)}${S0 ? `. ${esc(S0)}` : ""}`) + Q.map(q => zpBtn("fire", `${q.m === "eff" ? "🔥 Fire for Effect" : ZP_FACE.S[0]} ${esc(q.w.n)}${zpLong(q.w) ? " (long)" : ""}${q.free ? " · free" : ""} <small>${zpShotT(u, q)}</small>`, ` data-w="${q.wi}" data-m="${q.m}" data-free="${q.free ? 1 : 0}"`)).join("") + (pl ? addB : "") + am + zpBtn("mt", "✕ Other target")};
  }
  if (ZP.mode === "aslt" || ZP.mode === "faslt") return {...at, col: 1, h: zpFoeAt(u, u.c).map(t => zpCC(u).map(w => { const S = zpFightSpec(u, t, w, {add: ZP.add}), r = zpFVal(u, t, w, {add: ZP.add}).r; return zpBtn("agot", `⚔ ${esc(zpNm(t))} with ${esc(w.n)} <small>${S.A.n} dice, ${S.A.need}+ · ${zpPct(r.any)} hit, ${zpPct(r.kill)} kill</small>`, ` data-t="${t.id}" data-w="${w.wi}"`); }).join("")).join("") + addB + zpBtn("mx", "✕ Back")};
  if (ZP.mode === "aux") return {...at, col: 1, h: zpAux(u, K).map((x, i) => zpBtn("aux", esc(x.n), ` data-i="${i}"`)).join("") + zpBtn("mx", "✕ Back")};
  const b = [], sh = zpShots(u, {can: K}), paid = sh.some(q => !q.free), A = g.act, smk = zpGuns(u).filter(w => w.K.smk);
  if (K.begin) b.push(zpBtn("do", `▶ Activate <small>${u.fire ? "it is on fire: 3 dice, 4+, AP1 against it" : "Rampage roll first"}</small>`, ` data-c="begin"`, "primary"));
  if (K.stand) b.push(zpBtn("do", "⬆ Stand Up", ` data-c="stand"`, "primary"));
  if (A && A.rush) b.push(zpBtn("mode", "💢 Free 1 cube move", ` data-m="rush"`, "zp-free"));
  if (K.adv) b.push(zpBtn("mode", `${ZP_FACE.A[0]} Move ${zpSp(u)[0]}`, ` data-m="adv"`));
  if (K.sprint) b.push(zpBtn("mode", `⏩ Sprint ${zpSp(u)[1]} <small>long</small>`, ` data-m="sprint"`));
  if (K.shoot || (K.lshoot && paid)) b.push(zpBtn("mode", `${ZP_FACE.S[0]} ${A && A.ft != null ? "Fire Control: second weapon" : "Shoot"}`, ` data-m="shoot"${paid ? "" : " disabled title=\"No enemy in range and in sight\""}`));
  if (smk.length && (K.shoot || K.fshoot)) b.push(zpBtn("smk", "☁ Throw smoke", ` data-w="${smk[0].wi}"`));
  if (K.aslt) b.push(zpBtn("mode", "⚔ Fight <small>long</small>", ` data-m="aslt"`));
  if (K.tele) b.push(zpBtn("mode", "✧ Teleport", ` data-m="tele"`));
  if (zpAux(u, K).length) b.push(zpBtn("mode", "✚ Special action", ` data-m="aux"`));
  if (K.fadv) b.push(zpBtn("mode", `${ZP_FACE.A[0]} Free Move`, ` data-m="fadv"`, "zp-free"));
  if (K.fshoot && sh.length && !paid) b.push(zpBtn("mode", `${ZP_FACE.S[0]} Free Shoot`, ` data-m="shoot"`, "zp-free"));
  if (K.faslt) b.push(zpBtn("mode", `${ZP_FACE.F[0]} Free Fight`, ` data-m="faslt"`, "zp-free"));
  if (zpSmokeOk(u) && !K.begin && !u.pin) b.push(zpBtn("do", "☁ Toxic smoke here <small>once</small>", ` data-c="smoke"`, "zp-free"));
  if (K.adv && zpCanCarry(u) && g.it.some(i => i.c === u.c && !i.x) && !zpFoeAt(u, u.c).length) b.push(zpBtn("do", "⤒ Pick up here <small>Move</small>", ` data-c="repos"`));
  if (K.adv && u.it.length && !zpFoeAt(u, u.c).length) zpAt(u.c, u.side).filter(v => v !== u && zpCanCarry(v)).slice(0, 2).forEach(v => b.push(zpBtn("swap", `⇄ Give ${esc(zpItNm(u.it[0]))} to ${esc(zpNm(v))} <small>Move</small>`, ` data-t="${v.id}"`)));
  b.push(sb);
  if (zpIdle(u) && !u.pin) b.push(zpWhy("Remote: no friendly Engineer is within 3 cubes, so it cannot act."));
  b.push(zpBtn("do", A ? "■ End activation" : "■ Hold <small>activate without acting</small>", ` data-c="end"`));
  return {...at, h: b.join("")};
}
function zpFloat() {
  const el = document.getElementById("zp"), svg = document.getElementById("zpSvg"), board = el && el.querySelector(".sk-board");
  if (!board || !svg || ZP.meas) return;
  const f = zpFloatSpec(), m = svg.getScreenCTM();
  if (!f || !m || !f.h) return;
  const d = document.createElement("div");
  d.className = "sk-float" + (f.dock ? " kp-dock" : "") + (f.col ? " zp-col" : "");
  d.innerHTML = f.h;
  board.appendChild(d);
  if (f.dock) { pcPlace(board, svg, d, f.h); return; }
  const br = board.getBoundingClientRect(), w = d.offsetWidth, h = d.offsetHeight, px = m.a * f.x + m.e - br.left;
  let top = m.d * (f.y + f.r) + m.f - br.top + 6;
  if (top + h > board.clientHeight - 4) top = m.d * (f.y - f.r) + m.f - br.top - h - 6;
  let left = px - w / 2;
  if (top < 2) { top = Math.max(2, Math.min(m.d * f.y + m.f - br.top - h / 2, board.clientHeight - h - 4)); left = px + m.a * f.r + 6; if (left + w > board.clientWidth - 4) left = px - m.a * f.r - w - 6; }
  pcPlace(board, svg, d, f.h, left, top);
}
const zpKey = (k, v) => `${ZP_KN[k] || k}${v > 1 || ["tac", "boom", "fz", "sg", "es", "frag", "wof"].includes(k) ? ` (${v})` : ""}`;
const zpWLine = w => `<p class="kp-sp"><b>${esc(w.n)}</b>: ${w.r > 0 ? `R${w.r}` : "Fight"}${w.ap ? `, AP${w.ap}` : ""}${Object.entries(w.K).filter(([k]) => k !== "ap").map(([k, v]) => `, <span title="${esc(ZP_KT[k] || "")}">${esc(zpKey(k, v))}</span>`).join("")}${w.rl ? " <i class=\"zp-est\">needs a reload</i>" : ""}${w.pd ? " <i class=\"zp-est\">broken</i>" : ""}${w.K.one && w.used ? " <i class=\"zp-est\">used</i>" : ""}</p>`;
const ZP_TY = {L: "Leader", T: "Troop", S: "Specialist", V: "Vehicle", C: "Character"};
function zpCardHtml(u) {
  const c = [], g = ZP.g, ab = Object.entries({...u.ab, ...Object.fromEntries(Object.entries(u.tmp).filter(([k]) => !["ar", "spd", "over", "fap"].includes(k)))});
  if (!zpOn(u)) c.push([u.dead ? "Dead" : u.off ? "Left the battlefield" : u.flank ? "Coming in from the flank" : "Not placed yet", u.dead]);
  if (u.dg) c.push([`Injured, ${u.dg} Damage`, 1]);
  if (u.pin) c.push(["Pinned", 1]);
  if (u.fire) c.push(["On fire", 1]);
  if (g.tags.includes(u.id)) c.push(["Tagged", 1]);
  if (u.hid && u.hid === g.round) c.push(["Hidden"]);
  if (u.done) c.push(["Activated"]);
  if (u.k) c.push([`${u.k} kill${u.k === 1 ? "" : "s"}`]);
  return `<div class="sk-lsu">${pcBig(u.img, u.side, "pc-t")}<div><b class="s${u.side}">${esc(u.nm)}</b><small>${u.side === 2 ? "Zombies" : esc(pcOwnT(g, u.side))} · ${ZP_TY[u.t] || "Extra"} · ${zpOn(u) ? `${zpGrid(u.c)}, level ${g.H[u.c] + 1}` : "off the board"}</small></div></div>
    <div class="sk-stats zp-stats">${[["SP", zpSp(u).join("-")], ["SH", u.s ? u.s + "+" : "-"], ["FI", u.f ? u.f + "+" : "-"], ["SV", u.sv + "+"], ["AR", zpAr(u)], ["SZ", u.sz], ["VP", u.vp]].map(([n, v]) => `<div>${n}<b>${esc(v)}</b></div>`).join("")}</div>
    <div class="sk-conds"><span class="sk-cond">Damage ${u.dg}/${zpHp(u)}</span>${c.map(x => `<span class="sk-cond${x[1] ? " bad" : ""}">${esc(x[0])}</span>`).join("")}</div>
    ${ab.length ? `<p class="kp-sp"><b>Abilities:</b> ${ab.map(([k, v]) => `<span title="${esc(ZP_KT[k] || "")}">${esc(zpKey(k, v))}</span>`).join(", ")}</p>` : ""}${zpWs(u).concat(zpCanFight(u) && !zpWs(u).some(w => w.r === 0) ? [ZP_FIST] : []).map(zpWLine).join("")}${u.it.length ? `<p class="kp-sp"><b>Carries:</b> ${u.it.map(i => `<span title="${esc(ZP_ITX[i.k] || "")}">${ZP_IT[i.k][0]} ${esc(zpItNm(i))}</span>`).join(", ")}</p>` : ""}${u.spl ? `<p class="kp-sp"><b>Splat, ${esc(ZP_D.sp[u.spl][0])}:</b> ${esc(ZP_D.sp[u.spl][1])}</p>` : ""}${ab.map(([k, v]) => ZP_KT[k] ? `<p class="kp-sp zp-kt"><b>${esc(ZP_KN[k] || k)}:</b> ${esc(ZP_KT[k])}</p>` : "").join("")}`;
}
function zpRosterHtml() {
  const g = ZP.g, Z = zpSide(2).filter(zpOn);
  return [0, 1].map(s => `<div class="sk-lh">${esc(pcNar(ZP.g, s ? "AI Strike Team" : "Your Strike Team"))} <small>${zpLeft(s)} to act</small></div><div class="sk-lact">${zpSide(s).map(u => `<button class="sk-lu${ZP.sel === u.id ? " on" : ""}${u.done || (!zpOn(u) && g.round) ? " zp-dn" : ""}" data-zp="sel" data-u="${u.id}">${pcPic(u.img, s, "pc-t")}<span><b class="s${s}">${esc(u.lb)}</b><small>${u.dead ? "💀 dead" : u.off ? "left the board" : zpOn(u) ? `Damage ${u.dg}/${zpHp(u)}${u.pin ? " · Pinned" : ""}${u.fire ? " · on fire" : ""}${u.done ? " · done" : ""}` : u.flank ? "flanking" : "not placed yet"}${u.k ? ` · ${u.k} kill${u.k === 1 ? "" : "s"}` : ""}</small></span></button>`).join("")}</div>`).join("") + (g.zom ? `<div class="sk-lh">Zombies <small>${Z.length} on the board, Noise ${g.noise}</small></div>` : "");
}
function zpLeftHtml() {
  const g = ZP.g, u = zpSel();
  return `<aside class="sk-left"><section class="sk-lb sk-lb1"><div class="sk-lh">Selected model</div>${u ? zpCardHtml(u) : `<p class="sk-muted">Tap a model to see its card.</p>`}</section><section class="sk-lb sk-lb2">${zpRosterHtml()}</section><section class="sk-lb sk-lb3"><div class="sk-lh">Battle log</div><ol class="sk-llog">${g.log.slice(-150).reverse().map(l => `<li class="ls${l.s}">${l.r ? `<small>R${l.r}</small> ` : ""}${esc(l.t)}</li>`).join("")}</ol></section></aside>`;
}
const zpPool = s => `<span class="zp-pool s${s}" title="${esc(pcNar(ZP.g, s ? "AI's" : "Your"))} Command Dice">${esc(pcNar(ZP.g, s ? "AI" : "You"))} ${ZP.g.cd[s].map(f => `<b title="${ZP_FACE[f][1]}">${ZP_FACE[f][0]}</b>`).join("") || "<i>no dice</i>"}</span>`;
function zpLegend() {
  const g = ZP.g, k = g.spl[zpMe()], L = [["M", "Activate a second model this Turn, once per Turn."], ["D", "Add 1 die to a Shoot, Fight or Survive test."], ["A", "A free 1 cube Move."], ["S", "A free Shoot, also with a weapon that needs a long action."], ["F", "A free Fight in your cube."], ["O", k ? `${ZP_D.sp[k][0]}: ${ZP_D.sp[k][1]}` : "Your Leader's special. Your Strike Team has none."]];
  const li = (sw, bg, t) => `<li><span class="zp-sw" style="background:${bg}">${sw}</span><span>${t}</span></li>`;
  return `<div class="sk-legmod"><div class="sk-legbox" role="dialog" aria-label="Legend"><div class="sk-leghd"><h4>Legend</h4>${zpBtn("legx", "✕")}</div><div class="sk-legbody"><h5>Command Dice</h5><ul class="zp-leg">${L.map(([f, t]) => `<li><span class="zp-cd on"><b>${ZP_FACE[f][0]}</b></span><span><b>${ZP_FACE[f][1]}</b><br>${esc(t)}</span></li>`).join("")}</ul><p class="sk-muted">A model may use one of Move, Shoot or Fight each activation. Dice you do not spend are lost at the end of the Round.</p>
    <h5>Battlefield</h5><ul class="zp-leg">${li("", "#8a6f58", "Container, level 2. Climbing up costs 1 cube of movement.")}${li("", "#a9b4bd", "Tower, level 3.")}${li("", "#b88a34", "Low barricade: cross it freely. It hides part of a model, so no Clear Shot.")}${li("", "#5a5f66", "Full wall: blocks sight. Climbing over costs 2 cubes.")}${g.obj.length ? li("VP", "#6b5a1c", "An objective with its value. Its ring shows who holds it now. You hold it when only your models are in the cube.") : ""}${g.scn > 1 && g.scn < 4 ? li("▲", "#1f5fbf", "Your exit edge. Red arrows are the AI's.") : ""}${li("☁", "#7c8994", "Smoke: blocks sight through, into and out of the cube.")}</ul>
    <h5>Models</h5><ul class="zp-leg">${li("", "#58d66a", "The bar is the Damage the model can still take. A Size 1 model dies at 2 Damage.")}${li("⬇", "#7a1b12", "Pinned: must Stand Up first.")}${li("🔥", "#7a1b12", "On fire: tested when it activates.")}${li("◎", "#20303f", "Tagged: Tag weapons get +1 die against it.")}${g.zom ? li("Z", "#3f7a34", "Stage 3Z zombies belong to nobody. They walk toward gunfire and toward models they see. Each quiet or loud activation raises the Noise Test at the end of the Round, which brings more of them.") : ""}</ul>
    <h5>Items</h5><ul class="zp-leg">${li("?", "#2f7d4a", "A face-down item. End a Move in its cube with no enemy there to pick it up. Most models carry one.")}${Object.entries(ZP_IT).map(([k2, i]) => li(i[0], "#234", `<b>${i[1]}</b><br>${esc(ZP_ITX[k2] || "")}`)).join("")}</ul></div></div></div>`;
}
function zpMenuHtml() {
  const g = ZP.g, fs = !!document.fullscreenElement, canFs = !!document.documentElement.requestFullscreen, mi = (k, t, c) => `<button class="sk-mi${c ? " " + c : ""}" role="menuitem" data-zp="${k}">${t}</button>`;
  if (ZP.menu === "surr") return `<div class="sk-menu" role="menu"><p class="sk-muted">Surrender this battle? ${esc(pcPr(g, "The AI wins."))}</p>${mi("surryes", "🏳 Yes, surrender", "exit")}${mi("menuback", "Cancel")}</div>`;
  if (ZP.menu === "updates") return `<div class="sk-menu wide" role="menu">${mi("menuback", "‹ Settings")}<h4>Updates</h4><div class="sk-upd"><b>Coming next</b><ul>${ZP_PLANNED.map(t => `<li>${esc(t)}</li>`).join("")}</ul><b>Done</b><ul>${ZP_UPDATES.slice().reverse().map(([v, t]) => `<li><b>${esc(v)}</b> ${esc(t)}</li>`).join("")}</ul></div></div>`;
  if (ZP.menu === "legend") return zpLegend();
  return `<div class="sk-menu" role="menu">${canFs ? mi("fs", fs ? "⤡ Exit full screen" : "⛶ Full screen") : ""}${pcSkipRow(ZP.g)}<label class="sk-mck"><input type="checkbox" id="zpDice" ${ZP.show ? "checked" : ""}><span>3D dice<small>Off: results appear at once in the log</small></span></label>${mi("msave", "💾 Save match")}${mi("mload", "📂 Load match")}<div class="sk-msec">Info</div>${mi("mleg", "🗺 Legend")}${mi("mrules", "📖 Deadzone rules")}${mi("mupd", "🆕 Updates")}${g && g.phase !== "over" && g.round ? mi("msurr", "🏳 Surrender") : ""}${mi("newgame", "↺ New game")}${mi("close", "⏏ Exit to builder", "exit")}</div>`;
}
const ZP_PH = {recon: "Recon test", zone: "Pick a zone", deploy: "Deployment", effects: "Recon effects", scout: "Scouts", round: "Command Dice", turn: "", end: "End of the Round", over: "Game over"};

const zpStore = () => { try { localStorage.setItem(ZP_TLS, JSON.stringify(ZP.teams)); } catch (e) {} };
const ZP_RAR = {c: ["Common", {100: 2, 150: 3, 200: 4, 250: 5, 300: 6}], r: ["Rare", {100: 1, 150: 1, 200: 2, 250: 2, 300: 3}], u: ["Unique", {100: 1, 150: 1, 200: 1, 250: 1, 300: 1}]};
const zpNoItem = d => !!(d.ab.beast || d.ab.veh || d.ab.emp);
function zpIssues(l) {
  const out = [], n = {L: 0, T: 0, S: 0, V: 0, C: 0}, it = {c: 0, r: 0, u: 0}, lim = +l.lim || 100, E = ZP_D.e[l.fac];
  l.l.forEach(e => {
    const d = zpDef(e[0]);
    if (!d) return;
    if (E && d.id === E.lead) n.L++; else n[d.t] = (n[d.t] || 0) + 1;
    const O = zpWOpts(l, d), W = e[1].map(x => O.find(w => w.n === x)).filter(Boolean), up = W.filter(w => !w.hp), rg = up.filter(w => w.w.some(x => x.r > 0)).length;
    if (W.length < e[1].length) out.push(`${d.n} cannot take ${e[1].filter(x => !O.some(w => w.n === x)).join(", ")}.`);
    if (rg > 1 || up.length - rg > 1) out.push(`${d.n} may buy one ranged and one melee weapon.`);
    if (W.length - up.length > (+d.hp || 0)) out.push(`${d.n} has ${+d.hp || 0} hardpoint${+d.hp === 1 ? "" : "s"}.`);
    if (e[2]) { const q = ZP_D.it[e[2]]; if (q) it[q[1]]++; if (zpNoItem(d)) out.push(`${d.n} cannot carry items.`); }
  });
  const p = zpPts(l);
  if (p > lim) out.push(`${p} points is over the limit of ${lim}.`);
  if (n.L !== 1) out.push(E ? `Take ${zpDef(E.lead).n} once, as the Leader.` : `Take exactly 1 Leader (now ${n.L}).`);
  if (n.S > n.T) out.push(`Only 1 Specialist for each Troop (${n.S} and ${n.T}).`);
  if (n.V > Math.floor(n.T / 3)) out.push(`Only 1 Vehicle for every 3 Troops (${n.V} and ${n.T}).`);
  if (n.C > 1) out.push("Only 1 Character.");
  Object.entries(ZP_RAR).forEach(([k, [t, m]]) => { if (it[k] > m[lim]) out.push(`${t} items: at most ${m[lim]} at ${lim} points (now ${it[k]}).`); });
  return [...new Set(out)];
}
function zpEditHtml() {
  const l = ZP.edit, U = zpUnits(l), I = zpItems(l), iss = zpIssues(l), T = ["L", "T", "S", "V", "C"], lead = ZP_D.e[l.fac] && ZP_D.e[l.fac].lead, ty = d => d.id === lead ? "L" : d.t;
  const fac = Object.entries(ZP_D.f).map(([k, f]) => [k, f.n]).concat(Object.entries(ZP_D.e).map(([k, f]) => [k, f.n]));
  const row = (e, i) => {
    const d = zpDef(e[0]), x = zpEntry(l, e), O = zpWOpts(l, d);
    return `<div class="zp-er">${pcPic(d.img || "", 0, "pc-t")}<div class="zp-em"><b>${esc(d.n)}</b> <small>${ZP_TY[ty(d)]} · ${x.p} pts · ${x.vp} VP · ${d.sp.join("-")} · SH ${d.s ? d.s + "+" : "-"} FI ${d.f ? d.f + "+" : "-"} SV ${d.sv}+ AR ${d.ar} SZ ${d.sz}</small><div class="zp-ew">${x.ws.map(w => `<span class="sk-chip">${esc(w.n)}${w.r > 0 ? ` R${w.r}` : ""}${w.ap ? ` AP${w.ap}` : ""}</span>`).join("")}</div><div class="zp-ec">${e[1].map((n, j) => `<button class="tbtn" data-zp="ewx" data-i="${i}" data-j="${j}" aria-label="Remove ${esc(n)}">${esc(n)} ✕</button>`).join("")}${O.length ? `<select data-zpe="w" data-i="${i}" aria-label="Weapon upgrade"><option value="">+ Weapon</option>${O.map(w => `<option value="${esc(w.n)}">${esc(w.n)} (${w.p})${w.hp ? " hardpoint" : ""}</option>`).join("")}</select>` : ""}${zpNoItem(d) ? "" : `<select data-zpe="i" data-i="${i}" aria-label="Item"><option value="">No item</option>${I.map(([n, p]) => `<option value="${esc(n)}" ${e[2] === n ? "selected" : ""}>${esc(n)} (${p})</option>`).join("")}</select>`}</div></div><div class="zp-eb"><button class="tbtn" data-zp="edup" data-i="${i}" title="Copy">⧉</button><button class="tbtn" data-zp="edel" data-i="${i}" title="Remove" aria-label="Remove ${esc(d.n)}">✕</button></div></div>`;
  };
  return `<div class="zp-edit"><h3>Strike Team</h3><div class="sk-pick"><label>Name<input id="zpEn" value="${esc(l.name)}" maxlength="40"></label><label>Faction<select data-zpe="f">${fac.map(([k, n]) => `<option value="${k}" ${k === l.fac ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></label><label>Points limit<select data-zpe="lim">${[100, 150, 200, 250, 300].map(n => `<option ${(+l.lim || 100) === n ? "selected" : ""}>${n}</option>`).join("")}</select></label></div>
    <p><b>${zpPts(l)} of ${+l.lim || 100} points</b>, ${l.l.length} model${l.l.length === 1 ? "" : "s"}</p>${l.l.map(row).join("")}
    <div class="zp-ea"><label>Add a model<select data-zpe="add"><option value="">Choose…</option>${T.map(t => { const L = U.filter(d => ty(d) === t); return L.length ? `<optgroup label="${ZP_TY[t]}s">${L.map(d => `<option value="${esc(d.id)}">${esc(d.n)} (${d.p})</option>`).join("")}</optgroup>` : ""; }).join("")}</select></label></div>
    ${iss.length ? `<div class="sk-warnline">${iss.map(t => `<div>${esc(t)}</div>`).join("")}</div>` : `<p class="zp-okl">✓ This Strike Team is legal.</p>`}
    <p>${zpBtn("esave", "💾 Save and use it", l.l.length ? "" : " disabled", "primary")} ${ZP.teams.some(t => t.id === l.id) ? zpBtn("ekill", "🗑 Delete") : ""} ${zpBtn("eclose", "Cancel")}</p></div>`;
}
function zpSetupHtml() {
  pcNetSet("dz", ZP.setup);
  const ls = zpLists(), S = ZP.setup, sv = ZP.saved, P = pcSetG(S, "dz"), by = id => pcNetPick(ls, id);
  if (!by(S.p)) S.p = by("pre-enforcers") ? "pre-enforcers" : ls[0].id;
  if (!by(S.o)) S.o = (ls.find(l => l.id === "pre-plague" && l.id !== S.p) || ls.find(l => l.id !== S.p)).id;
  const opt = id => { const o = l => `<option value="${esc(l.id)}" ${l.id === id ? "selected" : ""}>${esc(l.name)} · ${esc(zpFacN(l))} · ${zpPts(l)} pts</option>`, mine = ls.filter(l => !String(l.id).startsWith("pre-")); return (mine.length ? `<optgroup label="Your Strike Teams">${mine.map(o).join("")}</optgroup>` : "") + `<optgroup label="Ready-made">${ZP_PRE.map(o).join("")}</optgroup>`; };
  const pl = by(S.p), ol = by(S.o), a = zpPts(pl), b = zpPts(ol), scn = +S.scn || (S.scn === "r" ? "r" : 1), size = Math.max(100, Math.ceil(Math.max(a, b) / 50 - 0.001) * 50), bad = [pl, ol].filter(l => !String(l.id).startsWith("pre-") && zpIssues(l).length);
  const pics = l => l.l.map(e => (zpDef(e[0]) || {}).img), inf = l => `${esc(zpFacN(l))} · ${l.l.map(e => esc((zpDef(e[0]) || {n: ""}).n)).filter(Boolean).join(", ")}`;
  const sel = (id, t, L, v) => `<label>${t}<select id="${id}">${L.map(([k, x]) => `<option value="${k}" ${String(v) === String(k) ? "selected" : ""}>${esc(x)}</option>`).join("")}</select></label>`;
  return `<div class="sk-setup">${pcHero(verName("dz"), pcTitle(S, "dz"), `Lead a Strike Team through the ruins. This mode uses the second edition rulebook with FAQ and Errata ${ZP_D.v.errata}, until the third edition rules are in this app.`)}
    ${sv ? `<div class="sk-resume"><b>Game in progress</b>: ${esc(sv.names[0])} vs ${esc(sv.names[1])}. ${zpBtn("resume", "Resume", "", "primary")} ${zpBtn("discard", "Discard")}</div>` : ""}
    ${pcMode(S, zpRender, "", "dz")}
    ${pcVs(pcArmy(0, pcNar(P, "Your Strike Team"), `<select id="zpP">${opt(S.p)}</select>`, inf(pl), pics(pl), true), pcArmy(1, pcNar(P, "AI Strike Team"), `<select id="zpO">${opt(S.o)}</select>`, inf(ol), pics(ol), true))}
    <div class="sk-pick">${sel("zpScn", "Mission", Object.entries(ZP_SCN).concat([["r", "Random"]]), scn)}${sel("zpTer", "Terrain", [["n", "Standard"], ["l", "Light"], ["d", "Dense"]], S.ter || "n")}${sel("zpIt", "Items on the field", [["", "As the mission says"], [0, "None"], [4, "4"], [8, "8"], [12, "12"]], S.items == null ? "" : S.items)}${P.pnp ? "" : sel("zpDif", "AI skill", Object.entries(SK_DIF).map(([k, d]) => [k, `${d[0]}: ${d[2]}`]), S.dif || "n")}${sel("zpRfx", "Recon effects", [["1", "Yes, winner and loser roll"], ["0", "No"]], S.rfx || "1")}${sel("zpSec", "Secret missions", [["0", "No"], ["1", "Yes, one each"]], S.sec || "0")}${sel("zpZom", "Roaming zombies", [["0", "No"], ["1", "Yes, Nexus Psi rules"]], S.zom || "0")}</div>
    <p class="sk-muted">${esc(ZP_SCN_TXT[scn] || "One of the four missions is picked at random.")} First to ${Math.round(ZP_R.vp * size / ZP_R.per)} VP at the end of a Round.</p>
    ${Math.abs(a - b) > 10 ? `<p class="sk-warnline">These Strike Teams are ${Math.abs(a - b)} points apart (${a} and ${b}).</p>` : ""}${bad.length ? `<p class="sk-warnline">${esc(bad.map(l => l.name).join(" and "))} breaks a list rule. Open it with the button below to see which one. You can still play.</p>` : ""}
    <div class="pc-go">${zpBtn("start", "Set up the battle", "", "primary sk-big")}${zpBtn("edit", String(S.p).startsWith("pre-") ? "✎ Build from this Strike Team" : "✎ Edit your Strike Team")}${zpBtn("enew", "+ New Strike Team")}${zpBtn("mload", "📂 Load a saved match")}${zpBtn("close", "Back to the builder")}</div>
    ${ZP.edit ? zpEditHtml() : ""}${pcSec("dznote", "Rules used and judgement calls", `<ul class="sk-end">${ZP_NOTES.map(t => `<li>${esc(t)}</li>`).join("")}</ul>`)}${P.pnp ? "" : pcSec("dzsim", "Win-rate simulator", zpSimSetup(), !!ZP.sim)}
    ${pcSec("dzupd", "Updates", `<ul class="sk-end">${ZP_UPDATES.slice().reverse().map(([v, t]) => `<li><b>${esc(v)}</b> ${esc(t)}</li>`).join("")}</ul>`)}</div>`;
}
function zpNotesHtml() {
  const L = ZP.notes.filter(n => Date.now() - n.at < 4300).slice(innerHeight < 520 ? -2 : -4);
  ZP.notes = L;
  return L.length ? `<div class="sk-notes">${L.map(n => `<div class="sk-note ${n.i === "💀" ? "d" : "p"} s${n.s}" style="animation-delay:-${Date.now() - n.at}ms"><span class="sk-note-i">${n.i}</span>${esc(n.t)}</div>`).join("")}</div>` : "";
}
function zpMeasPick(p) {
  const c = zpCell(Math.floor((p.x - ZP_O) / ZP_S), Math.floor((p.y - ZP_O) / ZP_S));
  return c < 0 ? null : {x: zpCx(c), y: zpCy(c), c, box: ZP_S, nm: zpGrid(c)};
}
function zpMeasTag(a, b) { const n = zpRange(a.c, b.c); return a.c === b.c ? "Same cube" : `${n} cube${n === 1 ? "" : "s"}`; }
function zpMeasNote(a, b) { const h = ZP.g.H[b.c] - ZP.g.H[a.c]; return h ? ` (${Math.abs(h)} level${Math.abs(h) === 1 ? "" : "s"} ${h > 0 ? "up" : "down"})` : ""; }
function zpRender() {
  const el = document.getElementById("zp");
  if (!el || !el.classList.contains("open") || ZP.nosave) return;
  pcPnpOn(ZP.g, el, ZP); PNP.save = zpSave;
  const g = ZP.g, keep = [".sk-lb1", ".sk-lb2", ".sk-panel"].map(s => { const e = el.querySelector(s); return e ? e.scrollTop : 0; });
  const rot = `<div class="sk-rot"><div><div class="sk-rot-i">📱↻</div><b>Turn your phone sideways</b><p>The game only works in landscape.</p>${zpBtn("close", "⏏ Exit to builder")}</div></div>`;
  const top = g ? `<div class="sk-tbar"><b class="sk-tname">⚔ <i class="s0">${esc(g.names[0])}</i> <span>vs</span> <i class="s1">${esc(g.names[1])}</i></b><span class="sk-tvp"><i class="s0">${g.vp[0]}</i> – <i class="s1">${g.vp[1]}</i> VP, ${g.target} wins</span><span class="sk-tsp"></span>${pcMeasBtn(ZP)}<button class="tbtn${ZP.menu ? " on" : ""}" data-zp="menu" aria-haspopup="menu" aria-expanded="${ZP.menu ? "true" : "false"}">⚙ Settings ▾</button></div>` : "";
  const bot = g ? `<div class="sk-bbar"><span class="sk-bround">${g.phase === "over" ? "Game over" : g.round ? `Round ${g.round}` : "Setup"} · ${esc(ZP_SCN[g.scn])}</span>${ZP_PH[g.phase] ? `<span class="sk-bphase">${ZP_PH[g.phase]}</span>` : ""}${g.phase === "turn" ? `<span class="sk-bturn s${g.side}">${esc(pcNar(g, g.side ? "AI Turn" : "Your Turn"))}</span>` : ""}${g.sec && g.round && pcP(g) ? g.phase === "over" ? "" : `<button class="tbtn" data-zp="secshow" title="Only ${esc(pcPN(g, zpMe()))} should look">🎯 ${ZP.secS ? `${esc(ZP_SEC[g.scn][g.sec[zpMe()]].join(": "))}` : "Secret mission"}</button>` : g.sec && g.round ? `<span class="sk-bphase" title="${esc(ZP_SEC[g.scn][g.sec[0]][1])}">🎯 ${esc(ZP_SEC[g.scn][g.sec[0]][0])}</span>` : ""}<span class="sk-tsp"></span>${g.round ? zpPool(0) + zpPool(1) : ""}<button class="tbtn sk-vreset" data-zp="vreset" ${ZP.view ? "" : "hidden"} title="Show the whole battlefield">⟲ Whole battlefield</button></div>` : "";
  el.innerHTML = `<input type="file" id="zpFile" accept=".json,application/json" hidden>` + (g ? `<div class="sk-game">${top}<div class="sk-body">${zpLeftHtml()}<div class="sk-board">${zpSvg()}${zpNotesHtml()}</div></div>${bot}${ZP.menu ? zpMenuHtml() : ""}</div>` : `<div class="sk-body setup"><div class="sk-panel">${zpSetupHtml()}</div></div>`) + rot;
  zpLeftFit();
  [".sk-lb1", ".sk-lb2", ".sk-panel"].forEach((s, i) => { const e = el.querySelector(s); if (e && keep[i]) e.scrollTop = keep[i]; });
  const svg = el.querySelector("#zpSvg");
  if (svg) {
    svg.addEventListener("click", zpBoardClick);
    pcZoomBind(svg, ZP, {W: ZP_W, H: ZP_W, zoom: zpZoomAt, pick: zpDragPick, dragMove: zpDragMove, dragEnd: zpDragEnd, apply: zpApplyView});
    pcMeas(svg, ZP, {W: ZP_W, H: ZP_W, units: () => [], pick: zpMeasPick, tag: zpMeasTag, note: zpMeasNote, render: zpRender});
    zpFloat();
  }
}
function zpLeftFit() {
  const b = document.querySelector("#zp .sk-game .sk-body");
  if (!b) return;
  const W = b.clientWidth, H = b.clientHeight, small = H < 520;
  b.style.setProperty("--skl", Math.round(Math.max(small ? 170 : 240, Math.min(small ? 280 : 400, pcRoom(W, H)))) + "px");
}
function zpApplyView() {
  if (ZP.vRaf) return;
  ZP.vRaf = requestAnimationFrame(() => {
    ZP.vRaf = 0;
    const svg = document.getElementById("zpSvg");
    if (!svg) return;
    svg.setAttribute("viewBox", pcVB(ZP, ZP_W, ZP_W));
    svg.style.setProperty("--lz", pcLz(svg, 0.82, 14.5, ZP_W));
    document.querySelectorAll("#zp .sk-float").forEach(x => x.remove());
    const r = document.querySelector("#zp .sk-vreset");
    if (r) r.hidden = !ZP.view;
    zpFloat();
  });
}
function zpZoomAt(cx, cy, f) { if (pcZoomAt(ZP, document.getElementById("zpSvg"), ZP_W, ZP_W, cx, cy, f)) zpApplyView(); }
function zpPt(ev) {
  const svg = document.getElementById("zpSvg"), m = svg && svg.getScreenCTM();
  if (!m) return null;
  const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
  const q = p.matrixTransform(m.inverse());
  return {x: q.x, y: q.y, c: zpCell(Math.floor((q.x - ZP_O) / ZP_S), Math.floor((q.y - ZP_O) / ZP_S))};
}
function zpHit(p) {
  let b = null;
  ZP.g.units.filter(zpOn).forEach(u => { const q = ZP.sl.get(u.id); if (!q) return; const d = Math.hypot(p.x - q[0], p.y - q[1]) - q[2]; if (d < 0.35 && (!b || d < b.d)) b = {u, d}; });
  return b && b.u;
}
function zpDragPick(ev) {
  const g = ZP.g, p = zpPt(ev), u = p && zpHit(p);
  if (!u || u.side !== zpMe()) return null;
  if (ZP.ask && ZP.ask.k === "dep") return u;
  return zpMyTurn() && !u.done && !u.pin && (!g.act || g.act.id === u.id) && !zpCan(u).begin ? u : null;
}
function zpDragMove(svg, ev) {
  const D = ZP.drag;
  if (!D.moved && Math.hypot(ev.clientX - D.x, ev.clientY - D.y) < 8) return;
  const p = zpPt(ev), u = zpUnit(D.id), dep = ZP.ask && ZP.ask.k === "dep";
  if (!p) return;
  if (!D.moved) { D.moved = true; D.set = dep ? new Set(zpZone(zpMe())) : null; if (!dep) { const K = zpCan(u), m = (k, f) => K[k] ? zpDests(u, f) : new Map(); D.m = [["adv", m("adv", "adv")], ["fadv", m("fadv", "fadv")], ["sprint", m("sprint", "sprint")]]; } }
  let G = document.getElementById("zpDrag");
  if (!G) { G = document.createElementNS("http://www.w3.org/2000/svg", "g"); G.id = "zpDrag"; svg.appendChild(G); }
  document.querySelectorAll("#zp .sk-float").forEach(x => x.remove());
  const c = p.c, h = c < 0 || dep ? null : D.m.find(q => q[1].has(c)), k = c < 0 ? "" : dep ? (D.set.has(c) && (u.c === c || !zpFull(u, c)) ? "Place" : "") : h ? h[0] : "";
  D.c = k ? c : -1; D.k = k;
  G.innerHTML = `${c >= 0 ? `<rect x="${zpF(zpCx(c) - 2.85)}" y="${zpF(zpCy(c) - 2.85)}" width="5.7" height="5.7" rx=".5" class="zp-rch${k ? " on" : " no"}"/>` : ""}<circle cx="${zpF(p.x)}" cy="${zpF(p.y)}" r="1.8" class="zp-ghost${k ? "" : " no"}"/><text x="${zpF(p.x)}" y="${zpF(p.y - 2.4)}" class="zp-odd">${k ? dep ? k : zpMvN(k) : "Too far"}</text>`;
}
function zpDragEnd(svg, ok) {
  const D = ZP.drag;
  ZP.drag = null;
  if (!D || !D.moved) return;
  ZP.dragT = Date.now();
  const u = zpUnit(D.id);
  if (ok && D.c >= 0 && u) {
    ZP.sel = u.id;
    if (ZP.ask && ZP.ask.k === "dep") u.c = D.c;
    else { ZP.mode = D.k; ZP.to = D.c; }
  }
  zpRender();
}
function zpBoardClick(ev) {
  if (Date.now() - ZP.dragT < 350) return;
  const g = ZP.g, p = zpPt(ev), a = ZP.ask;
  if (!p) return;
  if (ZP.menu) { ZP.menu = null; zpRender(); return; }
  if (a && a.k === "ask" && a.cells && a.cells.includes(p.c)) { zpAnswer(p.c); return; }
  const h = zpHit(p);
  if (a && a.k === "dep") {
    if (h && h.side === zpMe() && !(zpSel() && zpOn(zpSel()) && ZP.moveD)) { ZP.sel = h.id; ZP.moveD = true; zpRender(); return; }
    if (h && h.side !== zpMe()) { ZP.sel = h.id; zpRender(); return; }
    let u = zpSel();
    if (!u || u.side !== zpMe() || (zpOn(u) && !ZP.moveD)) u = zpSide(zpMe()).find(x => !zpOn(x));
    if (u && zpZone(zpMe()).includes(p.c) && !zpFull(u, p.c)) { u.c = p.c; ZP.moveD = false; const n = zpSide(zpMe()).find(x => !zpOn(x)); ZP.sel = n ? n.id : u.id; zpSave(); }
    zpRender(); return;
  }
  if (zpMyTurn()) {
    const u = zpSel(), D = zpModeCells();
    if (D && ZP.mode === "smk" && D.has(p.c)) { zpAnswer({c: "shoot", id: u.id, wi: ZP.gun, cell: p.c, free: zpCan(u).shoot ? 0 : 1}); return; }
    if (D && D.has(p.c)) { if (ZP.to === p.c) { zpAct("mgo", {}); return; } ZP.to = p.c; zpRender(); return; }
    const mine = u && u.side === zpMe() && !u.done && zpOn(u) && (!g.act || g.act.id === u.id);
    if (h && h !== u && mine && (ZP.mode === "shoot" || (h.side !== zpMe() && !ZP.mode)) && zpShots(u).some(q => q.t === h.id)) { ZP.mode = "shoot"; ZP.tgt = h.id; ZP.add = 0; zpRender(); return; }
  }
  if (h) { zpSelect(h.id); return; }
  ZP.sel = g.act && zpMyTurn() ? g.act.id : null; ZP.mode = null; ZP.to = null; ZP.tgt = null;
  zpRender();
}
function zpSelect(id) { ZP.sel = id; ZP.mode = null; ZP.to = null; ZP.tgt = null; ZP.add = 0; ZP.ammo = ""; zpRender(); }
function zpOpen() {
  let el = document.getElementById("zp");
  if (!el) {
    el = document.createElement("div");
    el.id = "zp"; el.className = "sk kp zp";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Deadzone, play against the AI");
    document.body.appendChild(el);
    el.addEventListener("click", zpClick);
    el.addEventListener("change", zpChange);
  }
  ZP.set.img.forEach(dzImg);
  if (!document.getElementById("zpMasks")) { const st = document.createElement("style"); st.id = "zpMasks"; st.textContent = ZP.set.img.map((u, i) => `.zp-m${i}{-webkit-mask-image:url(${u});mask-image:url(${u})}`).join(""); document.head.appendChild(st); }
  if (!ZP.g) { const s = zpLoadSaved(); if (s && s.phase !== "over") ZP.saved = s; }
  el.classList.add("open");
  document.body.classList.add("sk-on");
  try { localStorage.setItem(ZP_LS + ":open", "1"); } catch (e) {}
  if (matchMedia("(pointer:coarse)").matches) pcFull(true);
  if (!ZP.fsL) { ZP.fsL = true; const f = () => { const e = document.getElementById("zp"); if (e && e.classList.contains("open") && ZP.g) zpRender(); }; document.addEventListener("fullscreenchange", f); window.addEventListener("resize", f); }
  zpRender();
  if (ZP.g && !ZP.ask && !ZP.wait && ZP.g.phase !== "over") zpGo();
}
const zpOpts = S => ({dif: S.dif, scn: zpScnPick(S.scn), ter: S.ter, items: S.items === "" ? null : S.items, rfx: (S.rfx || "1") === "1", sec: S.sec === "1", zom: S.zom === "1"});
const zpScnPick = s => s === "r" ? 1 + (crypto.getRandomValues(new Uint8Array(1))[0] & 3) : +s || 1;
const zpSimSetup = () => `<p class="sk-muted">The AI plays both Strike Teams against each other at the skill, mission and terrain picked above, and they swap sides every game. To keep it quick the AI looks less far ahead here than in a real game.</p>
    <div class="sk-pick"><label>Games<select id="zpSimN" ${ZP.sim ? "disabled" : ""}>${[10, 20, 50, 100].map(n => `<option value="${n}" ${(+ZP.setup.simN || 20) === n ? "selected" : ""}>${n}</option>`).join("")}</select></label></div>
    <p>${ZP.sim ? zpBtn("simstop", "■ Stop") : zpBtn("simrun", "▶ Run simulation")}</p><div id="zpSimOut">${zpSimHtml()}</div>`;
function zpSimRun() {
  const ls = zpLists(), S = ZP.setup, pl = ls.find(l => l.id === S.p), ol = pcNetPick(ls, S.o);
  if (!pl || !ol || ZP.sim) return;
  ZP.sim = {n: +S.simN || 20, i: 0, r: [0, 0, 0], pts: [0, 0], k: [0, 0], first: [0, 0], rd: 0, lost: [{}, {}], names: [pl.name, ol.name], pl, ol, set: {...S}, dif: SK_DIF[S.dif] ? S.dif : "n", t0: Date.now()};
  Object.assign(ZP, {simRes: null, g: null, gen: null, pend: null, ask: null, edit: null});
  zpRender();
  Object.assign(ZP, {auto: true, fast: true, nosave: true});
  ZP.sim.tm = setTimeout(zpSimNext, 30);
}
function zpSimNext() {
  const m = ZP.sim;
  if (!m) return;
  if (m.i >= m.n) { zpSimStop(); return; }
  const sw = m.i % 2;
  if (!ZP.gen) {
    const S = m.set, D = SK_DIF[m.dif];
    zpNew(sw ? m.ol : m.pl, sw ? m.pl : m.ol, {...zpOpts(S), dif: m.dif});
    ZP.g.ai = D[3] ? [2, 2] : [0, 0]; ZP.g.err = [D[1], D[1]];
    ZP.gen = zpMain(); ZP.pend = null;
  }
  zpPump(60);
  const g = ZP.g;
  if (!ZP.gen) {
    const w = g.over.w;
    if (w < 0) m.r[2]++; else { m.r[w ^ sw]++; m.first[w === (g.first0 == null ? g.first : g.first0) ? 0 : 1]++; }
    [0, 1].forEach(s => { m.pts[s ^ sw] += g.vp[s]; });
    g.units.forEach(u => { const L = m.lost[u.side ^ sw], k = u.uid + "|" + u.sh; L[k] = (L[k] || 0) + (u.k || 0); });
    m.rd += g.round; m.i++; ZP.g = null;
    zpSimUI();
  }
  m.tm = setTimeout(zpSimNext, 0);
}
function zpSimStop() {
  const m = ZP.sim;
  if (!m) return;
  clearTimeout(m.tm);
  Object.assign(ZP, {auto: false, fast: false, nosave: false, g: null, gen: null, pend: null, ask: null, sim: null, simRes: m});
  zpRender();
}
function zpSimHtml() {
  const m = ZP.sim || ZP.simRes;
  if (!m) return "";
  const n = m.i, pc = x => n ? Math.round(x * 100 / n) : 0, av = x => (Math.round(x * 10 / n) / 10).toString();
  const head = ZP.sim ? `<p><b>Playing game ${Math.min(n + 1, m.n)} of ${m.n}…</b> <small>${Math.round((Date.now() - m.t0) / 1000)}s</small></p>` : `<p><b>${n} game${n === 1 ? "" : "s"} played</b>${n < m.n ? " (stopped early)" : ""} <small>${esc(SK_DIF[m.dif][0])} AI, ${esc(m.set.scn === "r" ? "random scenarios" : ZP_SCN[m.set.scn] || ZP_SCN[1])}</small></p>`;
  if (!n) return head;
  const top = k => Object.entries(m.lost[k]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([t, c]) => `${esc(t.split("|")[1])} (${av(c)})`).join(", ");
  return `${head}<div class="zp-simres"><span><b class="s0">${esc(m.names[0])}</b> won ${m.r[0]} (${pc(m.r[0])}%)</span><span><b class="s1">${esc(m.names[1])}</b> won ${m.r[1]} (${pc(m.r[1])}%)</span><span>Draws ${m.r[2]} (${pc(m.r[2])}%)</span></div><p class="sk-muted">Average score: ${esc(m.names[0])} ${av(m.pts[0])}, ${esc(m.names[1])} ${av(m.pts[1])}, over ${av(m.rd)} Rounds. The side with the first Turn won ${m.first[0]}, the other ${m.first[1]}.</p><p class="sk-muted">Most kills per game for ${esc(m.names[0])}: ${top(0)}. For ${esc(m.names[1])}: ${top(1)}.</p>`;
}
function zpSimUI() { const e = document.getElementById("zpSimOut"); if (e) e.innerHTML = zpSimHtml(); }
function zpClose() {
  pcPnpOn(null);
  zpSimStop();
  clearTimeout(ZP.timer);
  ZP.gen = null; ZP.ask = null;
  if (ZP.g) { const s = zpLoadSaved(); if (s) ZP.g = null; }
  const el = document.getElementById("zp");
  if (el) el.classList.remove("open");
  document.body.classList.remove("sk-on");
  try { localStorage.removeItem(ZP_LS + ":open"); } catch (e) {}
  pcFull(false);
}
function zpResume() {
  if (!ZP.saved) return;
  if (pcNetResume(ZP)) return;
  Object.assign(ZP, {g: ZP.saved, saved: null, view: null, ask: null, rq: [], notes: [], sel: null, mode: null, to: null, tgt: null, fx: null, los: null, bg: null});
  if (ZP.g.act) ZP.sel = ZP.g.act.id;
  if (ZP.g.phase === "over") { zpRender(); return; }
  zpGo();
}
window.addEventListener("load", () => {
  let re = false;
  try { re = localStorage.getItem(ZP_LS + ":open") === "1"; } catch (e) {}
  if (!re || typeof game === "undefined" || game !== "dz") return;
  setTimeout(() => { try { zpOpen(); if (ZP.saved) zpResume(); } catch (e) {} }, 60);
});
function zpStart() {
  const ls = zpLists(), S = ZP.setup, pl = ls.find(l => l.id === S.p), ol = pcNetPick(ls, S.o);
  if (!pl || !ol) return;
  ZP.saved = null; ZP.edit = null;
  zpNew(pl, ol, {...zpOpts(S), pnp: pcPnpNew(S)});
  if (pcNetStart(ZP)) return;
  zpGo();
}
function zpExport() {
  const g = ZP.g, a = document.createElement("a");
  if (!g) return;
  a.href = URL.createObjectURL(new Blob([JSON.stringify({kind: "dz-play", g})], {type: "application/json"}));
  a.download = `deadzone-${g.names.join("-vs-").replace(/[^\w-]+/g, "_").slice(0, 60)}-round${g.round}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function zpImport(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result), g = d && d.kind === "dz-play" ? d.g : null;
      if (!g || g.v !== 1 || !g.units) throw new Error("bad");
      clearTimeout(ZP.timer);
      pcNetDrop(ZP); ZP.saved = g; ZP.menu = null; zpResume(); toast("Match loaded");
    } catch (e) { toast("That file is not a saved Deadzone match"); }
  };
  r.readAsText(file);
}
const zpNewList = fac => ({id: "z" + Date.now().toString(36), name: "New Strike Team", fac, lim: 100, l: ZP_D.e[fac] ? [[ZP_D.e[fac].lead, [], ""]] : []});
function zpChange(ev) {
  const t = ev.target, m = {zpP: "p", zpO: "o", zpScn: "scn", zpTer: "ter", zpIt: "items", zpDif: "dif", zpSimN: "simN", zpRfx: "rfx", zpSec: "sec", zpZom: "zom"}, E = ZP.edit, k = t.dataset.zpe;
  if (ZP.sim) { zpSimStop(); return; }
  if (t.id === "zpFile") { if (t.files && t.files[0]) zpImport(t.files[0]); t.value = ""; return; }
  if (t.id === "zpDice") { ZP.show = t.checked; try { localStorage.setItem(ZP_LS + ":dice", t.checked ? "1" : "0"); } catch (e) {} return; }
  if (t.id === "zpEn" && E) { E.name = t.value.trim() || "Strike Team"; return; }
  if (k && E) {
    if (k === "f") { const n = E.name; ZP.edit = {...zpNewList(t.value), id: E.id, name: n, lim: E.lim}; }
    if (k === "lim") E.lim = +t.value;
    if (k === "add" && t.value) E.l.push([t.value, [], ""]);
    if (k === "w" && t.value) E.l[+t.dataset.i][1].push(t.value);
    if (k === "i") E.l[+t.dataset.i][2] = t.value;
    zpRender(); return;
  }
  if (m[t.id]) { ZP.setup[m[t.id]] = t.value; if (t.id === "zpP") ZP.edit = null; if (t.id !== "zpSimN") zpRender(); }
}
function zpClick(ev) {
  const t = ev.target.closest("[data-zp]"), g = ZP.g;
  if (!t || t.disabled) { if (ZP.menu === "legend" && ev.target.classList.contains("sk-legmod")) { ZP.menu = null; zpRender(); } return; }
  const k = t.dataset.zp, d = t.dataset, E = ZP.edit;
  const A = {
    close: zpClose, start: () => { if (!ZP.sim) zpStart(); }, resume: () => { if (!ZP.sim) zpResume(); }, simrun: zpSimRun, simstop: zpSimStop,
    edit: () => { const l = zpLists().find(x => x.id === ZP.setup.p); if (!l) return; ZP.edit = JSON.parse(JSON.stringify(l)); if (String(l.id).startsWith("pre-")) Object.assign(ZP.edit, {id: "z" + Date.now().toString(36), name: `My ${zpFacN(l)}`, lim: Math.max(100, Math.ceil(zpPts(l) / 50) * 50)}); zpRender(); const e = document.querySelector("#zp .zp-edit"); if (e) e.scrollIntoView({block: "start"}); },
    enew: () => { const l = zpLists().find(x => x.id === ZP.setup.p); ZP.edit = zpNewList(l ? l.fac : "enforcers"); zpRender(); const e = document.querySelector("#zp .zp-edit"); if (e) e.scrollIntoView({block: "start"}); },
    eclose: () => { ZP.edit = null; zpRender(); }, edel: () => { E.l.splice(+d.i, 1); zpRender(); }, edup: () => { E.l.splice(+d.i + 1, 0, JSON.parse(JSON.stringify(E.l[+d.i]))); zpRender(); }, ewx: () => { E.l[+d.i][1].splice(+d.j, 1); zpRender(); },
    esave: () => { const i = ZP.teams.findIndex(x => x.id === E.id); if (i >= 0) ZP.teams[i] = E; else ZP.teams.unshift(E); ZP.setup.p = E.id; ZP.edit = null; zpStore(); zpRender(); toast("Strike Team saved"); },
    ekill: () => { ZP.teams = ZP.teams.filter(x => x.id !== E.id); ZP.edit = null; zpStore(); zpRender(); },
    discard: () => { pcNetDrop(ZP); ZP.saved = null; try { localStorage.removeItem(ZP_LS); } catch (e) {} zpRender(); },
    menu: () => { ZP.menu = ZP.menu ? null : "main"; zpRender(); }, menuback: () => { ZP.menu = "main"; zpRender(); }, mupd: () => { ZP.menu = "updates"; zpRender(); }, mleg: () => { ZP.menu = "legend"; zpRender(); }, legx: () => { ZP.menu = null; zpRender(); },
    msurr: () => { ZP.menu = "surr"; zpRender(); },
    surryes: () => { ZP.menu = null; if (g && g.phase !== "over") { clearTimeout(ZP.timer); ZP.gen = null; ZP.ask = null; const me = zpMe(), q = pcQuitT(g); pcClockStop(g); g.over = {w: 1 - me, txt: q ? `${pcPN(g, me)} surrenders.` : "You surrender."}; g.phase = "over"; zpLog(q || "You surrender. The AI wins.", 1 - me); zpSave(); } zpRender(); },
    fs: () => { ZP.menu = null; pcFull(!document.fullscreenElement); setTimeout(zpRender, 300); },
    msave: () => { ZP.menu = null; zpExport(); zpRender(); }, mload: () => { const f = document.getElementById("zpFile"); if (f) f.click(); },
    mrules: () => { ZP.menu = null; zpRender(); openRules(); },
    newgame: () => { pcNetDrop(ZP); clearTimeout(ZP.timer); Object.assign(ZP, {menu: null, g: null, gen: null, ask: null, sel: null, view: null}); try { localStorage.removeItem(ZP_LS); } catch (e) {} zpRender(); },
    secshow: () => { ZP.secS = !ZP.secS; zpRender(); },
    vreset: () => { ZP.view = null; zpApplyView(); },
    sel: () => { if (ZP.ask && ZP.ask.k === "dep") { ZP.sel = d.u; ZP.moveD = true; zpRender(); } else zpSelect(d.u); }
  };
  if (A[k]) { A[k](); return; }
  zpAct(k, d);
}
function zpAct(k, d) {
  const g = ZP.g, a = ZP.ask, u = zpSel();
  if (!g || !a) return;
  if (k === "ans" && a.k === "ask" && a.opts[+d.i]) { zpAnswer(a.opts[+d.i].v); return; }
  if (k === "tog" && a.dice) { const i = +d.i, j = ZP.tog.indexOf(i); if (j >= 0) ZP.tog.splice(j, 1); else if (ZP.tog.length < a.max) ZP.tog.push(i); else { ZP.tog.shift(); ZP.tog.push(i); } zpRender(); return; }
  if (k === "togok" && a.dice) { zpAnswer(ZP.tog.slice()); return; }
  if (k === "togno" && a.dice) { zpAnswer([]); return; }
  if (k === "depauto" && a.k === "dep") { zpFill(zpMe()); zpRender(); return; }
  if (k === "depdone" && a.k === "dep" && !zpSide(zpMe()).some(x => !zpOn(x) && zpZone(zpMe()).some(c => !zpFull(x, c)))) { ZP.sel = null; ZP.moveD = false; zpAnswer(true); return; }
  if (!zpMyTurn()) return;
  if (k === "pass" && !g.act && zpLeft(zpMe()) < zpLeft(1 - zpMe())) { zpAnswer({c: "pass"}); return; }
  if (k === "mx") { ZP.mode = null; ZP.to = null; ZP.tgt = null; ZP.spl = null; zpRender(); return; }
  if (k === "spl") { const x = zpSplOpts(u)[+d.i]; if (!x) return; if (x.mode) { ZP.mode = x.mode; ZP.spl = x; ZP.to = null; zpRender(); return; } zpAnswer({c: "spl", k: x.k, x: x.x, t: x.t, id: u && u.side === zpMe() ? u.id : null}); return; }
  if (k === "mgo" && ZP.to != null && ZP.mode === "surge") { zpAnswer({c: "spl", k: "surge", t: ZP.spl.t, to: ZP.to}); return; }
  if (!u || u.side !== zpMe() || u.done || (g.act && g.act.id !== u.id)) return;
  if (k === "mode") { ZP.mode = d.m; ZP.to = null; ZP.tgt = null; ZP.add = 0; ZP.ammo = ""; if (d.m === "shoot") { const T = zpTgts(u); if (T.length === 1) ZP.tgt = T[0]; } zpRender(); return; }
  if (k === "smk") { ZP.mode = "smk"; ZP.gun = +d.w; ZP.to = null; zpRender(); return; }
  if (k === "moff") { ZP.to = ZP_OFF; zpRender(); return; }
  if (k === "mt") { ZP.tgt = null; if (zpTgts(u).length < 2) ZP.mode = null; zpRender(); return; }
  if (k === "ammo") { ZP.ammo = ZP.ammo === d.k ? "" : d.k; zpRender(); return; }
  if (k === "add") { ZP.add = (ZP.add + 1) % (zpDn(zpMe(), "D") + 1); zpRender(); return; }
  if (k === "do") { zpAnswer({c: d.c, id: u.id}); return; }
  if (k === "aux") { const x = zpAux(u)[+d.i]; if (x) zpAnswer({c: "aux", id: u.id, k: x.k, t: x.t, w: x.w}); return; }
  if (k === "swap") { zpAnswer({c: "swap", id: u.id, t: d.t, i: 0}); return; }
  if (k === "mgo" && ZP.to != null) { const m = ZP.mode; if (m === "mobile") { zpAnswer({c: "spl", k: "mobile", id: u.id, to: ZP.to}); return; } zpAnswer({c: m === "sprint" || m === "tele" ? m : "adv", id: u.id, to: ZP.to, free: m === "fadv" ? 1 : 0, rush: m === "rush" ? 1 : 0}); return; }
  if (k === "fire" && ZP.tgt) { const t = zpUnit(ZP.tgt), q = zpShots(u).find(x => x.t === t.id && x.wi === +d.w && x.m === d.m); if (q) zpAnswer({c: "shoot", id: u.id, wi: q.wi, m: q.m, t: t.id, cell: t.c, free: q.free ? 1 : 0, add: q.area || q.w.K.burn ? 0 : ZP.add, ammo: zpAmmoOk(u, q) ? ZP.ammo : ""}); return; }
  if (k === "agot") zpAnswer({c: "aslt", id: u.id, t: d.t, wi: +d.w, free: ZP.mode === "faslt" ? 1 : 0, add: ZP.add});
}
pcNetReg("dz", {X: ZP, el: "zp", open: zpOpen, resume: zpResume, render: zpRender, answer: zpAnswer, get: () => pcNetPick(zpLists(), ZP.setup.p), dep: s => zpSide(s).map(u => [u.id, u.c]), undep: (s, d) => zpSide(s).forEach(u => { const q = (d || []).find(x => x[0] === u.id); u.c = q ? q[1] : u.c; })});
