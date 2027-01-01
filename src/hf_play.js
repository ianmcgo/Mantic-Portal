const FP_LS = "ewp_hf_play_v1";
const FP_STLS = "ewp_hf_stats_v1";
const FP_ST = __HFSTATS__;
const FP_N = 8, FP_S = 6, FP_O = 3, FP_W = FP_N * FP_S + FP_O * 2;
const FP_SCN = {1: "Slayer", 2: "Oddball", 3: "Capture the Flag", 4: "Strongholds", 5: "Stockpile"};
const FP_SCN_TXT = {1: "Every model that dies gives the other side a kill, whatever killed it. The first Fireteam to reach the kill target wins at once. Killed models respawn.",
  2: "Hold the Oddball: 1 point at the end of each enemy activation, and 1 for each kill with it in an Assault. The carrier cannot shoot, Sprint or use Items. First to 11 points, or most after 6 Rounds.",
  3: "Take the enemy Flag and carry it to a cube beside one of your respawn points. First to 3, or most after 8 Rounds.",
  4: "Three objectives worth 1 to 4 VP. Each Round you score every one where you stand and the enemy does not. Reach double the total on the board, or have the most after 6 Rounds.",
  5: "Carry or throw Power Seeds to your Power Seed Station. A carrier cannot shoot or Sprint. First to 5 Seeds there, or most after 8 Rounds."
};
const FP_FACE = {M: [pcHfSym("M"), "+1 Model"], D: [pcHfSym("D"), "Dice Symbol"], A: [pcHfSym("A"), "Advance"], S: [pcHfSym("S"), "Shoot"], F: [pcHfSym("F"), "Assault"], O: [pcHfSym("O"), "Special Order"]};
const FP_CF = ["M", "D", "A", "S", "F", "O"];
const FP_UPDATES = [
  ["v1.143", "First full game: Slayer with Command Dice, every keyword of the 2024 rulebook, levels, barricades and respawns against a basic AI"],
  ["v1.144", "Items and Weapon Drops: 13 Items, picking up, dropping and using them, weapons from drops, and respawning with a weapon"],
  ["v1.145", "Oddball, Capture the Flag, Strongholds, Stockpile and the Recon test"],
  ["v1.146", "An AI that plays its best ideas ahead before it chooses, Easy, Normal and Hard, and a win-rate simulator"],
  ["v1.147", "New look: bigger and clearer text, new panels, buttons and score bar, and a new setup screen with both sides shown. Dice are now shown one roll at a time, each with its own title, the number needed and the result, on a themed table. Tap to move on, or press Skip to results. A list of every roll follows at the end."],
  ["v1.151", "New arena look: sharper ground with paths and scorch marks, a metal frame with lit edges, lights on the towers and larger level names. Model names sit on blue or red plates that stay readable on a phone, and shots show tracers and impacts."],
  ["v1.153", "Measure button in the top bar: tap two cubes or models to see the Range between them in cubes, counted as the rulebook does, with height"],
  ["v1.154", "On phones the options now sit in the bottom bar instead of over the map, with the Whole arena button beside them. Lists too long for the bar open beside the map or in a spot that covers no units, and can be folded away when nothing else fits."],
  ["v1.156", "Model pictures at the sides, as in Epic Warpath: in both Fireteam lists, and left and right of the dice with the attacker on the left and its target on the right"],
  ["v1.159", "Command Dice now carry the six symbols from the rulebook, on the 3D dice, the buttons and the Legend"],
  ["v1.161", "Terrain can now be your own map from the Map Generator (Halo: Flashpoint home page)"],
  ["v1.209", "Pass and play: two people on one device, with your own names, a pass the device screen and a turn timer from 30 seconds to 1 day."],
  ["v1.215", "Online play: two people, each on their own device. One makes an invitation, the other answers with a QR code, link or code. No account and no server."]
];
const FP_PLANNED = [];
const FP_NOTUSED = ["Concussive", "Spartan Killer", "Counter Intelligence", "Comms Relay", "Reckless", "Honour Guard", "Ablative Armour"];
const FP_PRE = [
  {id: "pre-spartan", name: "Spartan box Fireteam", faction: "unsc", units: [{u: "spartan-mk-vii", lo: 0}, {u: "spartan-deadeye", lo: 0}, {u: "spartan-brawler", lo: 0}, {u: "spartan-zvezda", lo: 0}]},
  {id: "pre-elite", name: "Banished Mercenaries", faction: "banished", units: [{u: "sangheili-enforcer", lo: 0}, {u: "sangheili-mercenary", lo: 0}, {u: "sangheili-mercenary", lo: 2}, {u: "sangheili-mercenary", lo: 3}]},
  {id: "pre-brute", name: "Jiralhanae Hunting Party", faction: "jiralhanae-hunting-party", units: [{u: "jiralhanae-captain", lo: 0}, {u: "jiralhanae-warrior", lo: 0}, {u: "jiralhanae-berserker", lo: 0}, {u: "jiralhanae-sniper", lo: 0}]},
  {id: "pre-odst", name: "ODST Squad", faction: "odst-corps", units: [{u: "odst-captain", lo: 0}, {u: "odst-special-purpose-trooper", lo: 0}, {u: "odst-firebreak", lo: 0}, {u: "odst-air-assault-bullfrog", lo: 0}]},
  {id: "pre-cov", name: "Covenant Patrol", faction: "covenant", units: [{u: "sangheili-major", lo: 0}, {u: "sangheili-minor", lo: 0}, {u: "sangheili-ranger", lo: 0}, {u: "sangheili-honour-guard", lo: 0}]}
];
const FP_MAP = {
  1: {z: [[[0, 0], [1, 0], [2, 0], [3, 0]], [[4, 7], [5, 7], [6, 7], [7, 7]]], r: [[[0, 1, "l"], [7, 2, "r"], [3, 7, "b"]], [[4, 0, "t"], [0, 5, "l"], [7, 6, "r"]]], w: [[5, 2], [1, 3], [6, 4], [2, 5]]},
  2: {z: [[[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [0, 2]], [[7, 7], [6, 7], [5, 7], [7, 6], [6, 6], [7, 5]]], r: [[[3, 0, "t"], [0, 3, "l"]], [[7, 4, "r"], [4, 7, "b"]]], w: [[3, 2], [5, 2], [5, 4], [2, 5]], o: [[3, 4]]},
  3: {z: [[0, 1, 2, 3, 4, 5, 6, 7].map(x => [x, 0]), [0, 1, 2, 3, 4, 5, 6, 7].map(x => [x, 7])], r: [[[0, 2, "l"], [7, 1, "r"]], [[7, 5, "r"], [0, 6, "l"]]], w: [[2, 2], [5, 3], [2, 4], [5, 5]], f: [[3, 1], [4, 6]]},
  4: {z: [[[4, 0], [5, 0], [6, 0], [7, 0], [7, 1], [7, 2], [7, 3]], [[0, 4], [0, 5], [0, 6], [0, 7], [1, 7], [2, 7], [3, 7]]], r: [[[5, 0, "t"], [7, 2, "r"]], [[0, 5, "l"], [2, 7, "b"]]], w: [[3, 2], [2, 3], [6, 5], [5, 6]], o: [[1, 1], [4, 4], [7, 7]]},
  5: {z: [[[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [0, 2], [0, 3]], [[7, 4], [7, 5], [7, 6], [7, 7], [4, 7], [5, 7], [6, 7]]], r: [[[4, 0, "t"], [0, 1, "l"]], [[7, 6, "r"], [3, 7, "b"]]], w: [[4, 2], [2, 3], [5, 4], [3, 5]], s: [[7, 0], [6, 1], [5, 2], [4, 3], [3, 4], [2, 5], [1, 6], [0, 7]], ps: [[0, 4], [7, 3]]}
};
const FP_MAXR = {2: 6, 3: 8, 4: 6, 5: 8};
const FP_BLD = [[1, 1, 2], [2, 1, 1], [1, 2, 1], [2, 2, 1], [5, 4, 2], [4, 5, 1], [5, 5, 1], [4, 6, 2]];
const FP_EDGE = {n: [["v", 6, 1, 2], ["h", 6, 2, 1], ["v", 4, 2, 1], ["h", 4, 3, 1], ["v", 3, 3, 2], ["h", 3, 4, 1], ["v", 7, 4, 1], ["h", 7, 3, 1], ["h", 1, 5, 2], ["v", 2, 6, 1], ["h", 2, 7, 1], ["v", 7, 6, 1], ["h", 0, 3, 1], ["v", 5, 1, 1], ["v", 3, 5, 1]], l: [["v", 6, 1, 1], ["v", 3, 3, 2], ["h", 7, 3, 1], ["h", 1, 5, 1], ["v", 2, 6, 1], ["v", 7, 4, 2]]};
const FP = {g: null, gen: null, ask: null, rq: [], notes: [], show: true, view: null, drag: null, dragT: 0, menu: null, sel: null, mode: null, to: null, tgt: null, add: 0, tog: [], setup: {}, saved: null, fx: null, stats: null, edit: false};
try { FP.show = localStorage.getItem(FP_LS + ":dice") !== "0"; } catch (e) {}
try { FP.stats = JSON.parse(localStorage.getItem(FP_STLS) || "null"); } catch (e) {}
FP.stats = FP.stats && FP.stats.u && FP.stats.w ? FP.stats : {u: {}, w: {}};

let fpItemWound = null, fpDropAll = null, fpRoundHook = null, fpPassHook = null, fpForcedHook = null, fpCmdHook = null, fpRespawnHook = null, fpObjVal = null, fpPlanHook = null, fpPassObj = null, fpDropObj = null, fpRoundObj = null, fpCmdObj = null;

const fpCell = (x, y) => x < 0 || y < 0 || x >= FP_N || y >= FP_N ? -1 : y * FP_N + x;
const fpX = c => c % FP_N, fpY = c => c >> 3;
const fpGrid = c => "ABCDEFGH"[fpX(c)] + (fpY(c) + 1);
const FP_DIR = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]];
const fpNb = (c, dx, dy) => fpCell(fpX(c) + dx, fpY(c) + dy);
const fpCheb = (a, b) => Math.max(Math.abs(fpX(a) - fpX(b)), Math.abs(fpY(a) - fpY(b)));
const fpUnit = id => FP.g ? FP.g.units.find(u => u.id === id) : null;
const fpOn = u => u.c != null;
const fpSide = s => FP.g.units.filter(u => u.side === s);
const fpFoes = u => FP.g.units.filter(v => v.side !== u.side && fpOn(v));
const fpPals = u => FP.g.units.filter(v => v !== u && v.side === u.side && fpOn(v));
const fpAt = (c, s) => FP.g.units.filter(v => v.c === c && (s == null || v.side === s));
const fpFoeAt = (u, c) => fpAt(c, 1 - u.side);
const fpAI = s => s === 1 && !pcP(FP.g) || !!FP.auto;
const fpMe = () => pcMe(FP.g);
const fpEs = u => u.es + (u.os || 0);

function fpRnd() {
  const g = FP.g;
  g.rs = (g.rs + 0x6D2B79F5) >>> 0;
  let t = g.rs;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const fpRoll = n => Math.floor(fpRnd() * n) + 1;

function fpKw(s) {
  const K = {};
  const map = {"ESD": "esd", "Lethal": "leth", "Weight of Fire": "wof", "Smash": "smash", "Frag": "frag", "Implosion": "impl", "Firing Platform": "plat"};
  const flag = {"Optics": "opt", "Grenade": "gren", "Explosive": "expl", "Blast": "blast", "Continuous Fire": "cont", "Rapid Fire": "rapid", "Long": "long", "Lunge": "lunge", "Sniper Scope": "scope", "Suppression": "supp", "Knockback": "knock", "Sticky": "stick", "Support Weapon": "sup"};
  String(s || "").split(",").map(x => x.trim()).filter(Boolean).forEach(k => {
    const m = k.match(/^(.*?)\s*\((\d+)\)$/);
    if (m && map[m[1]]) K[map[m[1]]] = (K[map[m[1]]] || 0) + +m[2];
    else if (k === "One-Use") K.uses = 1;
    else if (k === "Two-Uses") K.uses = 2;
    else if (flag[k]) K[flag[k]] = 1;
  });
  return K;
}
const fpWStat = n => FP.stats.w[n] || FP_ST.weapons[n] || ["CC", 0, "", "e"];
function fpWeapon(n) {
  const s = fpWStat(n), cc = String(s[0]).toUpperCase() === "CC";
  return {n, r: cc ? 0 : +s[0] || 1, cc, ap: +s[1] || 0, k: s[2] || "", K: fpKw(s[2]), est: s[3] === "e", used: 0};
}
function fpUStat(id) {
  const o = FP.stats.u[id];
  return o || FP_ST.units[id] || [[1, 2], 5, 5, 5, 1, 3, 0, "", ["Combat Knife"], "est", "human"];
}
function fpProfile(fid, e) {
  const b = hfBase(fid, e.u);
  if (!b) return null;
  const s = fpUStat(e.u), lo = hfLo(b, e.lo), names = (FP_ST.split[lo.w] || [lo.w]).concat(s[8] || []);
  return {b, s, img: lo.img, w: names.filter(n => FP_ST.weapons[n] || FP.stats.w[n]).map(fpWeapon), src: FP.stats.u[e.u] ? "own" : s[9], lo: lo.w};
}
const fpHas = (u, k) => u.R.includes(k);
const fpNum = (u, k) => u.R.reduce((a, s) => { const m = s.match(/^(.*?)\s*\((\d+)\)$/); return m && m[1] === k ? a + +m[2] : a; }, 0);
const fpLists = () => hfLists.filter(l => l.units && l.units.some(u => hfBase(l.faction, u.u))).concat(FP_PRE);
const fpSize = l => l.units.reduce((a, u) => a + hfSlots(hfBase(l.faction, u.u)), 0);
function fpFlags(l) {
  const nk = new Set(), est = new Set();
  l.units.forEach(e => {
    const p = fpProfile(l.faction, e);
    if (!p) return;
    String(p.s[7]).split(",").map(x => x.trim()).forEach(k => { if (FP_NOTUSED.includes(k)) nk.add(k); });
    if (p.src !== "card" && p.src !== "own") est.add(p.b.name);
    p.w.forEach(w => { if (w.est) est.add(p.b.name); });
  });
  return {nk: [...nk], est: [...est]};
}

function fpMake(l, side) {
  const out = [], cnt = {};
  l.units.forEach(e => {
    const p = fpProfile(l.faction, e);
    if (!p) return;
    const s = p.s, words = p.b.name.replace(/[^A-Za-z0-9 ]/g, " ").split(/\s+/).filter(x => !/^(Spartan|ODST|UNSC|Jiralhanae|Sangheili|Unggoy|Kig|Yar|Captain|Sergeant|Gunnery|Major|Phoenix)$/.test(x) || p.b.name.split(" ").length < 2);
    let sh = (words[words.length - 1] || p.b.name).slice(0, 9);
    if (/^(VII|MK)$/.test(sh)) sh = "MK VII";
    if (/^Major$|^Captain$/.test(p.b.name.split(" ").pop())) sh = p.b.name.split(" ").pop();
    cnt[sh] = (cnt[sh] || 0) + 1;
    out.push({id: `${side}${out.length}`, side, uid: e.u, nm: p.b.name, sh, img: p.img, sp: s[0].slice(), ra: s[1], fi: s[2], sv: s[3], ar: s[4], hp: s[5], esm: s[6], es: s[6], R: String(s[7]).split(",").map(x => x.trim()).filter(Boolean), race: s[10] || "human", ws: p.w, leg: !!p.b.legend, c: null, wd: 0, pin: false, cr: false, done: false, src: p.src, k: 0, items: [], pk: []});
  });
  out.forEach(u => { if (cnt[u.sh] > 1) { const L = out.filter(v => v.sh === u.sh); L.forEach((v, i) => { v.lb = `${v.sh} ${i + 1}`; }); } });
  out.forEach(u => { u.lb = u.lb || u.sh; });
  return out;
}
const fpNm = u => u.lb;
const fpWs = u => u.ws.concat(...(u.pk || []).map(p => p.L), (u.items || []).filter(i => i.w).map(i => i.w), u.carry && u.carry.w ? [u.carry.w] : []);

function fpNew(pl, ol, o) {
  const scn = +o.scn || 1, M = FP_MAP[scn], seed = o.seed != null ? o.seed : crypto.getRandomValues(new Uint32Array(1))[0];
  const g = FP.g = {v: 1, rs: seed >>> 0, scn, names: [pl.name, ol.name], units: fpMake(pl, 0).concat(fpMake(ol, 1)), H: new Array(64).fill(0), E: {}, phase: "roll", round: 0, side: 0, first: 0, log: [], vp: [0, 0], kills: [0, 0], cd: [[], []], keep: [[], []], act: null, turns: [0, 0], ta: 0, fin: null, target: +o.target || 8, over: null, pnp: o.pnp || null, z: M.z.map(L => L.map(p => fpCell(p[0], p[1]))), r: M.r.map(L => L.map(p => ({c: fpCell(p[0], p[1]), s: p[2]}))), zi: [1, 0], dif: o.dif || "n", err: [0, (SK_DIF[o.dif] || SK_DIF.n)[1]], ai: [1, (SK_DIF[o.dif] || SK_DIF.n)[3]], eSeed: seed, n: 0, W: FP_W};
  FP_BLD.filter(b => !(M.f || []).some(f => f[0] === b[0] && f[1] === b[1])).forEach(b => { g.H[fpCell(b[0], b[1])] = b[2]; });
  const own = o.ter === "m" ? hmPlayMap() : null;
  if (own) {
    g.H = own.H; g.E = own.E;
    M.r[0].concat(M.r[1], M.f || []).forEach(p => { g.H[fpCell(p[0], p[1])] = 0; });
  } else fpEdges(o.ter === "m" ? "n" : o.ter || "n");
  fpPlaceObj(M);
  g.rec = !!o.rec;
  g.barR = {};
  fpPlaceItems(o.items == null ? 8 : +o.items, M);
  Object.assign(FP, {view: null, meas: null, sel: null, mode: null, to: null, tgt: null, rq: [], notes: [], fx: null, los: null, ask: null, gen: null, add: 0, tog: []});
  return g;
}
function fpEdges(ter) {
  const g = FP.g, put = ([d, x, y, t]) => { const [a, b] = fpEdgeCells(d, x, y); if (a >= 0 && b >= 0 && !g.H[a] && !g.H[b]) g.E[`${d}:${x}:${y}`] = t; };
  if (ter !== "r") { FP_EDGE[ter === "l" ? "l" : "n"].forEach(put); return; }
  for (let q = 0; q < 4; q++) {
    let n = 0;
    for (let i = 0; i < 60 && n < 4; i++) {
      const d = fpRoll(2) === 1 ? "v" : "h", x = (q % 2) * 4 + fpRoll(4) - 1, y = (q >> 1) * 4 + fpRoll(4) - 1, k = `${d}:${x}:${y}`;
      if (g.E[k]) continue;
      put([d, x, y, fpRoll(8) <= 2 ? 2 : 1]);
      if (g.E[k]) n++;
    }
  }
}
const fpEdgeCells = (d, x, y) => d === "v" ? [fpCell(x - 1, y), fpCell(x, y)] : [fpCell(x, y - 1), fpCell(x, y)];
function fpEdge(a, b) {
  const g = FP.g, xa = fpX(a), ya = fpY(a), xb = fpX(b), yb = fpY(b);
  return (xa !== xb ? g.E[`v:${Math.max(xa, xb)}:${ya}`] : g.E[`h:${xa}:${Math.max(ya, yb)}`]) || 0;
}
function fpMirror() {
  const g = FP.g, m = c => 63 - c, H = g.H.slice(), E = {}, op = {l: "r", r: "l", t: "b", b: "t"};
  g.H = H.map((h, i) => H[m(i)]);
  Object.entries(g.E).forEach(([k, t]) => { const [d, x, y] = k.split(":"); E[d === "v" ? `v:${8 - x}:${7 - y}` : `h:${7 - x}:${8 - y}`] = t; });
  g.E = E;
  g.z = g.z.map(L => L.map(m));
  g.r = g.r.map(L => L.map(r => ({c: m(r.c), s: op[r.s]})));
  g.obj.forEach(x => { x.h = m(x.h); if (x.c != null) x.c = m(x.c); });
  g.vpm.forEach(x => { x.c = m(x.c); });
  g.sta = g.sta.map(m);
  g.it.concat(g.wm, g.lw).forEach(w => { w.c = m(w.c); });
  if (g.flags) g.flags.forEach(f => { f.c = m(f.c); f.h = m(f.h); });
  FP.los = null; FP.bg = null;
}
const fpZone = s => FP.g.z[FP.g.zi[s]];
const fpRes = s => FP.g.r[FP.g.zi[s]];

function fpRay(ax, ay, az, bx, by, bz) {
  const g = FP.g, dx = bx - ax, dy = by - ay, T = [0, 1];
  if (Math.abs(dx) > 1e-9) for (let k = Math.ceil(Math.min(ax, bx)); k <= Math.max(ax, bx); k++) { const t = (k - ax) / dx; if (t > 0 && t < 1) T.push(t); }
  if (Math.abs(dy) > 1e-9) for (let k = Math.ceil(Math.min(ay, by)); k <= Math.max(ay, by); k++) { const t = (k - ay) / dy; if (t > 0 && t < 1) T.push(t); }
  T.sort((p, q) => p - q);
  let pc = -1;
  for (let i = 0; i < T.length - 1; i++) {
    if (T[i + 1] - T[i] < 1e-7) continue;
    const m = (T[i] + T[i + 1]) / 2, c = fpCell(Math.floor(ax + dx * m), Math.floor(ay + dy * m));
    if (c < 0) return false;
    const z0 = az + (bz - az) * T[i], z1 = az + (bz - az) * T[i + 1];
    if (Math.min(z0, z1) < g.H[c] - 1e-6) return false;
    if (pc >= 0 && pc !== c && (fpX(pc) === fpX(c) || fpY(pc) === fpY(c))) {
      const e = fpEdge(pc, c);
      if (e && z0 < (e === 2 ? 1 : 0.45)) return false;
    }
    pc = c;
  }
  return true;
}
const FP_LEAN = [[0, 0], [0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3], [0.28, 0.28], [-0.28, 0.28], [0.28, -0.28], [-0.28, -0.28]];
function fpLos(a, b) {
  if (a === b) return 2;
  if (!FP.los) FP.los = new Int8Array(4096).fill(-1);
  const k = a * 64 + b;
  if (FP.los[k] >= 0) return FP.los[k];
  const H = FP.g.H, ax = fpX(a) + 0.5, ay = fpY(a) + 0.5, bx = fpX(b) + 0.5, by = fpY(b) + 0.5, d = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / d * 0.2, ny = (bx - ax) / d * 0.2;
  const P = [];
  [-1, 0, 1].forEach(s => [0.06, 0.3, 0.52].forEach(z => P.push([bx + nx * s, by + ny * s, H[b] + z])));
  let any = 0, best = 0;
  for (const [lx, ly] of FP_LEAN) {
    let n = 0;
    for (const p of P) if (fpRay(ax + lx, ay + ly, H[a] + 0.52, p[0], p[1], p[2])) n++;
    if (n) any = 1;
    if (n > best) best = n;
    if (n === P.length) break;
  }
  return FP.los[k] = best === P.length ? 2 : any;
}
function fpThrough(a, b) {
  const out = [], ax = fpX(a) + 0.5, ay = fpY(a) + 0.5, dx = fpX(b) - fpX(a), dy = fpY(b) - fpY(a), n = Math.max(Math.abs(dx), Math.abs(dy)) * 8;
  for (let i = 0; i <= n; i++) { const c = fpCell(Math.floor(ax + dx * i / n), Math.floor(ay + dy * i / n)); if (!out.includes(c)) out.push(c); }
  return out;
}
function fpSee(a, b) {
  const g = FP.g, l = fpLos(a, b);
  if (l && g.shr && g.shr.length && fpThrough(a, b).some(c => g.shr.includes(c))) return 0;
  return l;
}
const fpRange = (a, b) => Math.max(fpCheb(a, b), Math.abs(FP.g.H[a] - FP.g.H[b]));

function fpStep(a, b, fly) {
  const H = FP.g.H, za = H[a], zb = H[b], top = Math.max(za, zb), dz = Math.abs(za - zb), dx = fpX(b) - fpX(a), dy = fpY(b) - fpY(a);
  if (!dx || !dy) {
    if (!top && fpEdge(a, b) === 2) return fly ? 1 : 2;
    return Math.max(1, dz);
  }
  if (fly) return Math.max(1, dz);
  const ok = [fpNb(a, dx, 0), fpNb(a, 0, dy)].some(c => H[c] <= top && !(top === 0 && (fpEdge(a, c) === 2 || fpEdge(c, b) === 2)) && !(za === zb && za > 0 && H[c] !== za));
  return ok ? Math.max(1, dz) : 0;
}
const fpFly = u => fpHas(u, "Jump Pack") || fpHas(u, "Flight");
function fpReach(u, sp, from, start) {
  const D = new Map(), q = [], fly = fpFly(u), a = from != null ? from : u.c;
  D.set(a, {d: start || 0, p: null});
  q.push(a);
  while (q.length) {
    let bi = 0;
    for (let i = 1; i < q.length; i++) if (D.get(q[i]).d < D.get(q[bi]).d) bi = i;
    const c = q.splice(bi, 1)[0], e = D.get(c);
    if (c !== u.c && fpFoeAt(u, c).length) continue;
    for (const [dx, dy] of FP_DIR) {
      const b = fpNb(c, dx, dy);
      if (b < 0) continue;
      const s = fpStep(c, b, fly);
      if (!s || e.d + s > sp) continue;
      const o = D.get(b);
      if (!o) { D.set(b, {d: e.d + s, p: c}); q.push(b); }
      else if (e.d + s < o.d) { o.d = e.d + s; o.p = c; if (!q.includes(b)) q.push(b); }
    }
  }
  return D;
}
const fpFull = (u, c) => FP.g.units.filter(v => v !== u && v.side === u.side && v.c === c).length >= 2;
function fpDests(u, kind) {
  const out = new Map(), sp = kind === "sprint" ? fpSp(u)[1] : kind === "fadv" ? 1 : fpSp(u)[0];
  if (u.c == null) {
    fpRes(u.side).forEach(r => {
      if (sp < 1) return;
      const D = fpReach(u, sp, r.c, 1);
      D.forEach((e, c) => { if (fpFull(u, c)) return; const o = out.get(c); if (!o || e.d < o.d) out.set(c, {d: e.d, path: fpPath(D, c), r}); });
    });
    return out;
  }
  const D = fpReach(u, sp);
  D.forEach((e, c) => { if (c !== u.c && !fpFull(u, c)) out.set(c, {d: e.d, path: fpPath(D, c)}); });
  return out;
}
function fpPath(D, c) { const P = []; for (let k = c; k != null; k = D.get(k).p) P.unshift(k); return P; }
function fpSp(u) { const s = fpWs(u).some(w => w.K.sup), A = FP.g.act, h = A && A.id === u.id && A.th ? 1 : 0, b = s ? [Math.min(1, u.sp[0]), 0] : u.sp; return h ? [b[0] + 1, b[1] ? b[1] + 1 : 0] : b; }

const FP_DC = new Map();
function fpConv(a, b) { const o = new Array(15).fill(0); for (let i = 0; i < 15; i++) if (a[i]) for (let j = 0; j < 15; j++) if (b[j]) o[Math.min(14, i + j)] += a[i] * b[j]; return o; }
function fpDist(n, need, hs, rr) {
  n = Math.max(0, n); rr = rr || 0;
  const k = n * 100000 + need * 10000 + hs * 1000 + rr;
  if (FP_DC.has(k)) return FP_DC.get(k);
  const p = Math.max(0, 9 - need) / 8, h = Math.max(0, 9 - Math.max(hs, need)) / 8, die = new Array(15).fill(0), one = new Array(15).fill(0), hit = new Array(15).fill(0);
  die[0] = 1 - p;
  for (let i = 1; i < 15; i++) die[i] = (p - h) * (i === 1 ? 1 : 0) + h * die[i - 1];
  one[0] = 1;
  for (let i = 0; i < 15; i++) hit[i] = p ? (i ? die[i] / p : 0) : 0;
  const pw = [one], hw = [one];
  for (let i = 1; i <= n; i++) { pw.push(fpConv(pw[i - 1], die)); hw.push(fpConv(hw[i - 1], hit)); }
  let out;
  if (!rr) out = pw[n];
  else {
    out = new Array(15).fill(0);
    let c = 1;
    for (let j = 0; j <= n; j++) {
      const pr = c * Math.pow(p, j) * Math.pow(1 - p, n - j);
      if (pr) fpConv(hw[j], pw[Math.min(rr, n - j)]).forEach((v, i) => { out[i] += v * pr; });
      c = c * (n - j) / (j + 1);
    }
  }
  FP_DC.set(k, out);
  return out;
}
const FP_DF = new Map();
function fpDiff(A, D) {
  const k = [A.n, A.need, A.hs, A.rr || 0, D.n, D.need].join();
  if (FP_DF.has(k)) return FP_DF.get(k);
  const a = fpDist(A.n, A.need, A.hs, A.rr), d = fpDist(D.n, D.need, 8, 0), o = new Array(15).fill(0);
  for (let i = 0; i < 15; i++) for (let j = 0; j < 15; j++) o[Math.max(0, i - j)] += a[i] * d[j];
  FP_DF.set(k, o);
  return o;
}
function fpOutcome(t, P, w, xl) {
  const sh0 = fpEs(t) + (!w.cc && FP.g.bar && FP.g.bar[t.c] || 0), sh = Math.max(0, sh0 - (w.K.esd || 0)), ar = Math.max(0, fpAr(t) - w.ap), left = t.hp - t.wd, L = (w.K.leth || 0) + (xl || 0);
  let kill = 0, wd = 0, sd = 0, any = 0;
  for (let k = 1; k < 15; k++) {
    if (!P[k]) continue;
    any += P[k];
    const th = Math.max(0, k - sh - ar), x = th ? th + L : 0;
    if (x >= left) kill += P[k];
    wd += P[k] * Math.min(left, x);
    sd += P[k] * Math.min(sh0, (w.K.esd || 0) + k);
  }
  return {kill, wd, sd, any};
}
const fpAr = u => u.ar + (u.items || []).filter(i => i.k === "shield").length;

function fpShotSpec(u, w, t, mode, o) {
  o = o || {};
  const c = o.c != null ? o.c : u.c, tc = o.tc != null ? o.tc : t.c, g = FP.g, bl = mode === "blaze", H = g.H, L = fpSee(c, tc), P = [], cr = o.cr != null ? o.cr : u.cr;
  let n = bl ? 4 : 3;
  P.push([bl ? "Blaze Away" : "Shoot", n]);
  const add = (t2, v) => { n += v; P.push([t2, v]); }, camo = fpHas(t, "Active Camouflage") && t.es >= t.esm && t.esm > 0;
  if (L === 2 && !camo && !o.snap) add("Clear Shot", fpHas(t, "Stealthy") ? 1 : 2);
  if (H[c] > H[tc] && !camo && !o.snap) add("High Ground", 1);
  if (cr && !bl && !w.K.lunge && !camo) add("Crouched", 1);
  if (!o.snap && g.units.some(v => v !== u && v.side === u.side && v.c === tc)) add("Friendly Fire", -2);
  if (!w.K.lunge) {
    if (w.K.opt && !bl) add("Optics", 1);
    if (mode === "long" && w.K.scope) add("Sniper Scope", 2);
    if (w.K.plat) add("Firing Platform", w.K.plat);
    if (g.mark && g.mark.t === t.id && g.mark.r === g.round && fpHas(u, "Support")) add("Target Acquired", 1);
  }
  if (o.ammo) add("Explosive Ammo", 1);
  if (o.add) add("Command Dice", o.add);
  let hs = (w.K.opt && !bl) || (mode === "long" && w.K.scope) ? 7 : 8;
  if (fpHas(t, "Guarded")) hs = 9;
  const D = [["Survive", 3]];
  let dn = 3;
  if (t.cr && !bl) { dn++; D.push(["Crouched", 1]); }
  const rr = (w.K.wof || 0) + (w.K.cont ? 2 : 0) + (g.act && g.act.hand === t.id && g.act.id === u.id ? 2 : 0);
  return {A: {n: Math.max(0, n), need: w.K.lunge ? u.fi : u.ra, hs, rr}, D: {n: dn, need: t.sv}, P, DP: D, bl};
}
function fpFightSpec(a, d, w, o) {
  o = o || {};
  const c = d.c, fr = FP.g.units.filter(v => v !== a && v.side === a.side && v.c === c), df = FP.g.units.filter(v => v !== d && v.side === d.side && v.c === c), P = [["Fight", 3]], D = [["Survive", 3]];
  let n = 3, dn = 3;
  const add = (t, v) => { n += v; P.push([t, v]); }, ad = (t, v) => { dn += v; D.push([t, v]); };
  if (o.moved) add("Moved in", fpHas(a, "Unstoppable") ? 3 : 2);
  if (fr.length) add("Friend in cube", 1);
  if (d.wd) add("Injured target", 1);
  if (d.pin || o.pinned) add("Pinned target", 1);
  if (fpHas(a, "Imposing")) add("Imposing", 1);
  const h = fpHas(a, "Horde") ? fr.filter(v => fpHas(v, "Horde")).length : 0;
  if (h) add("Horde", h);
  const sm = fpNum(a, "Smash") + (w.K.smash || 0);
  if (sm) add("Smash", sm);
  if (o.add) add("Command Dice", o.add);
  if (df.length) ad("Friend in cube", 1);
  if (a.wd) ad("Injured attacker", 1);
  if (fpHas(d, "Imposing")) ad("Imposing", 1);
  if (fpHas(d, "Horde") && df.some(v => fpHas(v, "Horde"))) ad("Horde", df.filter(v => fpHas(v, "Horde")).length);
  return {A: {n, need: o.need || a.fi, hs: 8, rr: FP.g.act && FP.g.act.hand === d.id && FP.g.act.id === a.id ? 2 : 0}, D: {n: dn, need: d.sv}, P, DP: D};
}
const fpGuns = u => fpWs(u).filter(w => !w.cc && !(w.K.uses && w.used >= w.K.uses));
const fpCC = u => fpWs(u).filter(w => w.cc);
const fpArea = w => !!(w.K.expl || w.K.gren);
function fpInLos(u, w, t, c, tc) {
  const a = c != null ? c : u.c, b = tc != null ? tc : t.c;
  if (t && t.hid) return false;
  if (t && (FP.g.sense || []).includes(u.side)) return true;
  return fpSee(a, b) > 0 || (!!w.K.gren && !w.K.expl);
}
function fpShotOK(u, w, tc, t, c) {
  const a = c != null ? c : u.c;
  return a !== tc && fpRange(a, tc) <= w.r && (t ? fpInLos(u, w, t, a, tc) : fpSee(a, tc) > 0 || !!w.K.gren);
}
function fpModes(w, A) {
  const out = [];
  if (fpArea(w)) { out.push(w.K.long ? "long" : "n"); return out; }
  if (w.K.long) out.push(A && A.adv && A.stable ? "n" : "long"); else out.push("n");
  if (w.K.scope) out.push("long");
  if (w.K.rapid) out.push("blaze");
  return out;
}

function fpLog(t, side) { const g = FP.g; g.log.push({r: g.round, s: side == null ? -1 : side, t: pcNar(g, t)}); if (g.log.length > 400) g.log.splice(0, g.log.length - 400); }
function fpNote(t, side, i) { if (FP.fast) return; FP.notes.push({t: pcNar(FP.g, t), s: side, i: i || "", at: Date.now()}); }
function fpSave() { if (FP.nosave || !FP.g) return; try { localStorage.setItem(FP_LS, JSON.stringify(FP.g)); } catch (e) {} }
function fpLoadSaved() { try { const g = JSON.parse(localStorage.getItem(FP_LS) || "null"); return g && g.v === 1 && g.units ? g : null; } catch (e) { return null; } }

const fpD8 = (v, side, ok) => ({kind: "d8", face: R3.geo.d8vals ? R3.geo.d8vals.indexOf(v) : v - 1, v, hit: !!ok, dim: !ok, col: SK_DCOL[side]});
function fpQ(lab, mk, o) { if (!FP.fast) FP.rq.push({lab: pcNar(FP.g, lab), mk, ...(o || {})}); }
function fpRollSet(S, roll = fpRoll) {
  const need = S.need, hs = S.hs || 8, base = [], re = [], heads = [];
  for (let i = 0; i < S.n; i++) base.push(roll(8));
  const keep = base.filter(v => v >= need);
  const m = Math.min(S.rr || 0, base.length - keep.length);
  for (let i = 0; i < m; i++) re.push(roll(8));
  let pool = keep.concat(re), s = pool.filter(v => v >= need).length, x = pool.filter(v => v >= Math.max(hs, need)).length;
  while (x > 0 && heads.length < 40) { const L = []; for (let i = 0; i < x; i++) L.push(roll(8)); heads.push(...L); s += L.filter(v => v >= need).length; x = L.filter(v => v >= Math.max(hs, need)).length; }
  return {base, re, heads, s, need};
}
function fpTest(lab, A, as, D, ds, dl, pr) {
  const a = fpRollSet(A), d = D ? fpRollSet(D) : null, by = (r, L, side) => L.slice().sort((p, q) => q - p).map(v => fpD8(v, side, v >= r.need));
  fpQ(`${lab}: ${A.n} dice, ${A.need}+`, () => by(a, a.base, as), {pr});
  if (a.re.length) fpQ(`${lab}: re-roll ${a.re.length}, ${A.need}+`, () => by(a, a.re, as), {pr});
  if (a.heads.length) fpQ(`${lab}: extra dice from headshots, ${A.need}+`, () => by(a, a.heads, as), {pr});
  const dn = dl || (ds ? "The AI rolls against it" : "You roll against it");
  if (d) fpQ(`${dn}: ${D.n} dice, ${D.need}+`, () => by(d, d.base, ds), {pr});
  if (d && d.heads.length) fpQ(`${dn}: extra dice from headshots, ${D.need}+`, () => by(d, d.heads, ds), {pr});
  return [a.s, d ? d.s : 0];
}
function* fpDice(title, sub) { yield {k: "dice", title, sub}; }

function fpRun(v) {
  pcClockStop(FP.g);
  for (;;) {
    if (!FP.gen) return;
    if (FP.budget && Date.now() > FP.budget) { FP.pend = {v}; return; }
    const r = FP.gen.next(v);
    v = undefined;
    if (r.done) { FP.gen = null; FP.ask = null; fpSave(); fpRender(); return; }
    const y = r.value;
    if (y.k === "ask") {
      if (fpAI(y.side)) { v = typeof y.ai === "function" ? y.ai() : y.ai; continue; }
      FP.ask = y; FP.tog = []; fpSeat(y); fpRender(); return;
    }
    if (y.k === "turn") {
      if (fpAI(FP.g.side)) { v = fpAIPick(); continue; }
      FP.ask = y; FP.mode = null; FP.to = null; FP.tgt = null; FP.add = 0; fpSeat(y); fpSave(); fpRender(); return;
    }
    if (y.k === "dep") { FP.ask = y; fpSeat(y); const n = fpSide(y.side).find(u => !fpOn(u)); FP.sel = n ? n.id : null; FP.moveD = false; fpRender(); return; }
    if (y.k === "wait") {
      if (FP.fast) continue;
      fpRender(); clearTimeout(FP.timer); FP.timer = setTimeout(() => fpRun(), y.ms); return;
    }
    if (y.k === "dice") {
      const rq = FP.rq.slice(); FP.rq = [];
      if (FP.fast || !rq.length) continue;
      if (!FP.show) { fpRender(); clearTimeout(FP.timer); FP.timer = setTimeout(() => fpRun(), 420); return; }
      fpRender();
      let gone = false;
      const go = () => { if (gone) return; gone = true; FP.fx = null; fpRun(); };
      const n = FP.g.n;
      const pics = pcSides(rq, id => { const u = FP.g.units.find(v => v.id === id); return u && {img: u.img, side: u.side, lbl: u.lb, nm: u.nm, cls: "pc-t"}; });
      if (!pcDice(() => rq.map((q, i) => ({label: q.lab, dice: q.mk(), who: q.who, res: q.res, pics: pics[i]})).filter(q => q.dice.length), `<b>${esc(pcNar(FP.g, y.title || "Dice"))}</b><small>${esc(pcNar(FP.g, y.sub || ""))}</small>`, null, () => { if (FP.g && FP.g.n === n) go(); }, "hf")) { clearTimeout(FP.timer); FP.timer = setTimeout(go, 420); }
      return;
    }
  }
}
function fpSeat(y) {
  const g = FP.g, s = y.side, tn = y.k === "turn", dep = y.k === "dep";
  pcSeat(g, s, {why: tn ? "Your Turn. Activate a model." : dep ? "Deploy your Fireteam." : "You have a choice to make.", key: tn ? `${g.round}.${g.turns}.${g.ta}` : null, ask: dep ? "dep" : null, act: g.phase === "turn" && s === g.side, up: () => fpTimeUp(y)});
}
function fpTimeUp(y) {
  if (FP.ask !== y) return;
  const g = FP.g, s = y.side;
  FP.menu = null; FP.drag = null; FP.sel = null;
  if (y.k === "dep") { if (fpSide(s).some(u => !fpOn(u) && fpZone(s).some(c => !fpFull(u, c)))) fpAIDeploy(s); fpAnswer(true); return; }
  if (y.k === "turn") { const u = g.act ? fpUnit(g.act.id) : fpSide(s).find(x => !x.done); fpAnswer(!g.act && fpLeft(s) < fpLeft(1 - s) ? {c: "pass"} : {c: "end", id: u.id}); return; }
  const n = (y.opts || []).find(o => /^No\b/.test(o.t));
  fpAnswer(n ? n.v : typeof y.ai === "function" ? y.ai() : y.ai);
}
function fpAnswer(v) { if (!FP.ask) return; v = pcNetOut(FP, v); FP.ask = null; FP.mode = null; FP.to = null; FP.tgt = null; fpRun(v); }
function fpPump(ms) { FP.budget = Date.now() + ms; const p = FP.pend; FP.pend = null; fpRun(p ? p.v : undefined); FP.budget = 0; return !!FP.gen; }
function fpGo() { clearTimeout(FP.timer); FP.gen = fpMain(); FP.pend = null; fpRun(); }
const fpPace = (ms) => ({k: "wait", ms});

const fpDie = (s, f) => FP.g.cd[s].includes(f);
const fpDn = (s, f) => FP.g.cd[s].filter(x => x === f).length;
function fpSpend(s, f, n) { const L = FP.g.cd[s]; for (let i = 0; i < (n || 1); i++) { const k = L.indexOf(f); if (k >= 0) L.splice(k, 1); } }
function* fpAddDice(side, q, at, ai) {
  const n = fpDn(side, "D");
  if (!n) return 0;
  const opts = [];
  for (let i = 0; i <= n; i++) opts.push({t: i ? `${FP_FACE.D[0]} +${i} ${i === 1 ? "die" : "dice"}` : "No extra dice", v: i, cls: i ? "" : "primary"});
  const v = yield {k: "ask", side, q, opts, at, ai: () => ai(n)};
  if (v) { fpSpend(side, "D", v); fpLog(`${side ? "The AI adds" : "You add"} ${v} ${v === 1 ? "die" : "dice"} from Command Dice.`, side); }
  return v;
}

function* fpDamage(t, hits, w, o) {
  const g = FP.g, bits = [];
  let h = hits;
  const take = n => { let k = 0; while (n > 0 && !w.cc && !o.fall && g.bar && g.bar[t.c]) { g.bar[t.c]--; n--; k++; if (!g.bar[t.c]) delete g.bar[t.c]; } while (n > 0 && t.os) { t.os--; n--; k++; } while (n > 0 && t.es) { t.es--; n--; k++; } return k; };
  if (w.K.esd && h > 0) { const k = take(w.K.esd); if (k) bits.push(`ESD strips ${k} shield${k === 1 ? "" : "s"}`); }
  const s = take(h);
  h -= s;
  if (s) bits.push(`shields stop ${s}`);
  if (h > 0) {
    const ar = Math.max(0, fpAr(t) - (w.ap || 0)), b = Math.min(ar, h);
    if (b) bits.push(`Armour stops ${b}`);
    h -= b;
  }
  if (h > 0) { const L = (w.K.leth || 0) + (o.leth || 0); if (L) { h += L; bits.push(`Lethal adds ${L}`); } }
  fpLog(`${fpNm(t)} takes ${hits} hit${hits === 1 ? "" : "s"}${bits.length ? `: ${bits.join(", ")}` : ""}. ${h > 0 ? `${h} wound${h === 1 ? "" : "s"}.` : "No wounds."}`, 1 - t.side);
  if (h > 0) yield* fpWound(t, h, o);
  else if (hits) fpNote(`${fpNm(t)}: no wounds`, t.side, "🛡");
}
function* fpWound(t, n, o) {
  if (!fpOn(t)) return;
  t.wd += n;
  if (fpItemWound) fpItemWound(t);
  if (t.wd >= t.hp) { yield* fpKill(t, o || {}); return; }
  fpNote(`${fpNm(t)}: ${n} wound${n === 1 ? "" : "s"}`, t.side, "🩸");
}
function* fpKill(t, o) {
  const g = FP.g, by = o.by && o.by.side !== t.side ? o.by : null, n = by && fpHas(by, "Acrobatic") && g.scn === 1 ? 2 : 1, s = 1 - t.side, c = t.c;
  if (fpDropAll) yield* fpDropAll(t, o);
  Object.assign(t, {c: null, wd: 0, pin: false, cr: false, os: 0, hid: false, lastC: c});
  t.dead = (t.dead || 0) + 1;
  g.kills[s] += n;
  if (by) by.k += n;
  if (g.scn === 1) g.vp[s] += n;
  if (g.scn === 2 && by && o.melee && o.w === "Oddball") { fpScore(s, `${fpNm(by)} kills with the Oddball`); fpFirstTo(s, 11, "points"); }
  if (g.act && g.act.id === t.id) g.act.ended = true;
  fpLog(`${fpNm(t)} is killed${by ? ` by ${fpNm(by)}` : ""}.${n > 1 ? " Acrobatic: counts as 2 kills." : ""}`, s);
  fpNote(`${fpNm(t)} is killed`, t.side, "💀");
  if (g.scn === 1 && g.vp[s] >= g.target && !g.over) g.over = {w: s, txt: `${s ? "The AI reaches" : "You reach"} ${g.target} kills.`};
}
function fpPin(t) {
  if (!fpOn(t) || t.pin) return;
  if (fpHas(t, "Fearless") || fpHas(t, "Stoic")) { fpLog(`${fpNm(t)} cannot be Pinned.`, t.side); return; }
  t.pin = true;
  fpLoose(t, t.c, "is Pinned");
  const A = FP.g.act;
  if (A && A.id === t.id) A.ended = true;
  fpLog(`${fpNm(t)} is Pinned.`, 1 - t.side);
  fpNote(`${fpNm(t)} is Pinned`, t.side, "⬇");
}
function fpFBlock(a, b) {
  if (b < 0) return true;
  const H = FP.g.H, z = H[a], dx = fpX(b) - fpX(a), dy = fpY(b) - fpY(a);
  if (H[b] > z) return true;
  if (!dx || !dy) return !z && fpEdge(a, b) === 2;
  return ![fpNb(a, dx, 0), fpNb(a, 0, dy)].some(c => H[c] <= z && !(!z && (fpEdge(a, c) === 2 || fpEdge(c, b) === 2)));
}
function* fpForced(t, dx, dy, why) {
  const g = FP.g, a = t.c, b = fpNb(a, dx, dy);
  if (fpFBlock(a, b)) {
    const [x, y] = fpTest(`${fpNm(t)} slams into the wall`, {n: 4, need: 4, hs: 8}, 1 - t.side, {n: 3, need: t.sv}, t.side, `${fpNm(t)} resists`, [null, t.id]);
    yield* fpDice(`${fpNm(t)} hits the wall`, x > y ? `${x - y} hit${x - y === 1 ? "" : "s"}` : "Unhurt");
    if (x > y) { fpLog(`${why}: ${fpNm(t)} slams into a wall.`, 1 - t.side); yield* fpDamage(t, x - y, {ap: 0, K: {}, cc: true}, {fall: 1}); fpPin(t); }
    else fpLog(`${why}: ${fpNm(t)} is stopped by a wall, unhurt.`, 1 - t.side);
    return;
  }
  if (fpFull(t, b)) { fpLog(`${why}: the cube is full, ${fpNm(t)} stays.`, 1 - t.side); return; }
  t.c = b; t.cr = false; g.moved = t.id;
  if (fpForcedHook) yield* fpForcedHook(t, a);
  fpLog(`${why}: ${fpNm(t)} is moved to ${fpGrid(b)}.`, 1 - t.side);
  yield fpPace(260);
  const f = g.H[a] - g.H[b];
  if (f >= 2 && !fpFly(t)) {
    const [x, y] = fpTest(`${fpNm(t)} falls ${f} cubes`, {n: f === 2 ? 4 : f === 3 ? 5 : 6, need: 4, hs: 8}, 1 - t.side, {n: 3, need: t.sv}, t.side, `${fpNm(t)} resists`, [null, t.id]);
    yield* fpDice(`${fpNm(t)} falls`, x > y ? `${x - y} hit${x - y === 1 ? "" : "s"}` : "Unhurt but Pinned");
    fpLog(`${fpNm(t)} falls ${f} cubes.`, 1 - t.side);
    if (x > y) yield* fpDamage(t, x - y, {ap: 0, K: {}, cc: true}, {fall: 1});
    fpPin(t);
  }
}
function* fpClash(t) {
  const g = FP.g;
  if (!fpOn(t) || g.over || (g.depth || 0) > 5) return;
  const F = fpFoeAt(t, t.c);
  if (!F.length) return;
  g.depth = (g.depth || 0) + 1;
  if (t.pin) {
    const L = F.filter(v => !v.pin && fpCanFight(v));
    if (L.length) { const e = yield* fpChoose(L[0].side, L, `Who attacks ${fpNm(t)}?`, v => fpFightVal(v, t, {})); yield* fpAssault(e, t, {}); }
  } else if (fpCanFight(t)) {
    const e = yield* fpChoose(t.side, F, `${fpNm(t)} lands among enemies. Who does it fight?`, v => fpFightVal(t, v, {moved: 1}));
    yield* fpAssault(t, e, {moved: 1});
  }
  g.depth--;
}
function* fpChoose(side, L, q, val) {
  if (L.length < 2) return L[0];
  const id = yield {k: "ask", side, q, at: L[0].c, opts: L.map(v => ({t: esc(fpNm(v)), v: v.id})), ai: () => L.slice().sort((a, b) => val(b) - val(a))[0].id};
  return fpUnit(id);
}
const fpCanFight = u => !!fpCC(u).length && !fpWs(u).some(w => w.K.sup) && !u.noFight;
function fpFightVal(a, d, o) {
  let b = 0;
  fpCC(a).forEach(w => { const S = fpFightSpec(a, d, w, o), r = fpOutcome(d, fpDiff(S.A, S.D), w); b = Math.max(b, r.kill * 1.2 + r.wd / d.hp * 0.5 + r.sd * 0.05); });
  return b;
}
function fpBestCC(a, d, o) {
  return fpCC(a).map(w => { const S = fpFightSpec(a, d, w, o), r = fpOutcome(d, fpDiff(S.A, S.D), w); return {w, v: r.kill * 1.2 + r.wd / d.hp * 0.5 + r.sd * 0.05, r}; }).sort((x, y) => y.v - x.v)[0];
}
const fpPct = x => Math.round(x * 100) + "%";

function* fpAssault(a, d, o) {
  const g = FP.g;
  if (g.over || !fpOn(a) || !fpOn(d) || a.c !== d.c || a.pin || !fpCanFight(a)) return;
  const pinned = d.pin;
  if (pinned) { d.pin = false; fpLog(`${fpNm(d)} stands up to fight.`, d.side); }
  a.hid = false;
  let w = o.w;
  if (!w) {
    const L = fpCC(a);
    if (L.length > 1 && !fpAI(a.side)) {
      const i = yield {k: "ask", side: a.side, at: a.c, q: `${fpNm(a)} attacks ${fpNm(d)} with:`, opts: L.map((x, j) => { const S = fpFightSpec(a, d, x, {...o, pinned}), r = fpOutcome(d, fpDiff(S.A, S.D), x); return {t: `${esc(x.n)} <small>${S.A.n} dice, ${fpPct(r.kill)} kill</small>`, v: j}; }), ai: 0};
      w = L[i];
    } else w = fpBestCC(a, d, {...o, pinned}).w;
  }
  const S0 = fpFightSpec(a, d, w, {...o, pinned});
  let add = o.add || 0;
  if (add) fpSpend(a.side, "D", add);
  else if (!o.asked) add = yield* fpAddDice(a.side, `${fpNm(a)} fights ${fpNm(d)}: ${S0.A.n} dice, ${S0.A.need}+. Add dice?`, a.c, n => fpAIAdd(S0, d, w, n));
  const S1 = fpFightSpec(a, d, w, {...o, pinned, add});
  const dd = yield* fpAddDice(d.side, `${fpNm(a)} attacks ${fpNm(d)} (${S1.A.n} dice, ${S1.A.need}+). Add dice to your ${S1.D.n} Survive dice?`, d.c, n => fpAIDef(S1, d, w, n));
  S1.D.n += dd;
  FP.fx = {a: a.c, b: d.c, s: a.side, cc: 1, id: a.id, t: d.id};
  const [x, y] = fpTest(`${fpNm(a)}, ${w.n}`, S1.A, a.side, S1.D, d.side, `${fpNm(d)} fights back`, [a.id, d.id]);
  yield* fpDice(`${fpNm(a)} fights ${fpNm(d)}`, x > y ? `${x} against ${y}: ${x - y} hit${x - y === 1 ? "" : "s"}` : `${x} against ${y}: no hits`);
  fpLog(`${fpNm(a)} attacks ${fpNm(d)} with ${w.n} (${S1.P.map(p => `${p[0]} ${p[1] > 0 && p !== S1.P[0] ? "+" : ""}${p[1]}`).join(", ")}): ${x} against ${y}.`, a.side);
  if (x > y) {
    yield* fpDamage(d, x - y, w, {by: a, melee: 1, w: w.n});
    if (w.K.knock && fpOn(d)) yield* fpKnock(a, d, null);
  } else fpNote(`${fpNm(d)} holds`, d.side, "🛡");
  if (o.nade) yield* fpNadeEnd(a);
  fpSpent(a);
  FP.fx = null;
  yield fpPace(350);
}
function* fpNadeEnd(a) {
  const c = a.c, L = FP.g.units.filter(v => v.c === c);
  if (fpOn(a)) { fpLog(`${fpNm(a)} takes 2 wounds from its own grenade.`, 1 - a.side); yield* fpWound(a, 2, {}); }
  yield* fpThrow(L.filter(fpOn), "Plasma grenade");
}
function* fpThrow(L, why) {
  for (const t of L) if (fpOn(t)) { const r = fpRoll(8); fpQ(`${fpNm(t)} is thrown: roll for direction`, () => [fpD8(r, 1 - t.side, true)], {pr: [null, t.id]}); yield* fpDice(`${why}`, `${fpNm(t)} is thrown`); const [dx, dy] = FP_DIR[r - 1]; yield* fpForced(t, dx, dy, why); fpPin(t); }
  for (const t of L) yield* fpClash(t);
}
function* fpKnock(a, d, dir) {
  let v = dir;
  if (!v) {
    const L = FP_DIR.filter(([dx, dy]) => fpNb(d.c, dx, dy) >= 0);
    const i = yield {k: "ask", side: a.side, at: d.c, q: `Knockback: push ${fpNm(d)} where?`, cells: L.map(([dx, dy]) => fpNb(d.c, dx, dy)), ai: () => fpNb(d.c, ...L.slice().sort((p, q) => fpKnockVal(d, q) - fpKnockVal(d, p))[0])};
    v = L.find(([dx, dy]) => fpNb(d.c, dx, dy) === i) || L[0];
  }
  yield* fpForced(d, v[0], v[1], "Knockback");
  yield* fpClash(d);
}
function fpKnockVal(d, [dx, dy]) {
  const b = fpNb(d.c, dx, dy), H = FP.g.H;
  if (b < 0 || fpFBlock(d.c, b)) return 1.2;
  if (H[d.c] - H[b] >= 2) return 2;
  return FP.g.units.filter(v => v.c === b && v.side !== d.side).length * 0.4 + (H[d.c] - H[b]) * 0.3 + pcErrH(`${FP.g.rs}:${b}`) * 0.1;
}

function* fpEvade(t) {
  const g = FP.g;
  if (g.over || !fpOn(t) || t.pin || !fpHas(t, "Evade") || fpFoeAt(t, t.c).length) return;
  const D = fpDests(t, "fadv"), L = [...D.keys()];
  if (!L.length) return;
  const c = yield {k: "ask", side: t.side, at: t.c, q: `Evade: ${fpNm(t)} may move 1 cube. Tap a cube, or stay.`, cells: L, opts: [{t: "Stay", v: -1}], ai: () => { const s = L.map(x => [x, fpPos(t, x)]).sort((p, q) => q[1] - p[1])[0]; return s[1] > fpPos(t, t.c) + 0.03 ? s[0] : -1; }};
  if (c < 0) return;
  fpLog(`${fpNm(t)} evades to ${fpGrid(c)}.`, t.side);
  yield* fpMove(t, D.get(c).path, "evade");
}
function* fpAfterShot(u, w, t, wasC, o) {
  if (w.K.cont && fpOn(u)) {
    const [s] = fpTest(`${fpNm(u)}, Continuous Fire: 2 successes needed`, {n: 3, need: u.sv, hs: 8}, u.side, null, null, null, [u.id, t.id]);
    yield* fpDice(`${w.n} may overheat`, s >= 2 ? "It holds" : "1 wound");
    if (s < 2) { fpLog(`${w.n} overheats: ${fpNm(u)} takes 1 wound.`, 1 - u.side); yield* fpWound(u, 1, {}); }
  }
}
function* fpShoot(u, w, t, mode, o) {
  o = o || {};
  const g = FP.g, S = fpShotSpec(u, w, t, mode, o), tc = t.c;
  if (o.add) fpSpend(u.side, "D", o.add);
  else if (fpAI(u.side) || o.snap) { const n = yield* fpAddDice(u.side, `${fpNm(u)} shoots ${fpNm(t)}: ${S.A.n} dice, ${S.A.need}+. Add dice?`, u.c, m => fpAIAdd(S, t, w, m)); if (n) { S.A.n += n; S.P.push(["Command Dice", n]); } }
  FP.fx = {a: u.c, b: tc, s: u.side, id: u.id, t: t.id};
  yield fpPace(fpAI(u.side) ? 500 : 120);
  const dd = yield* fpAddDice(t.side, `${fpNm(u)} shoots ${fpNm(t)} with ${w.n} (${S.A.n} dice, ${S.A.need}+). Add dice to your ${S.D.n} Survive dice?`, tc, n => fpAIDef(S, t, w, n));
  S.D.n += dd;
  if (!S.bl && !w.K.lunge) w.used++;
  u.hid = false;
  const [x, y] = fpTest(`${fpNm(u)}, ${w.n}`, S.A, u.side, S.D, t.side, `${fpNm(t)} defends`, [u.id, t.id]);
  yield* fpDice(`${fpNm(u)} ${S.bl ? "blazes away at" : "shoots"} ${fpNm(t)}`, x > y ? S.bl ? `${x} against ${y}: Pinned` : `${x} against ${y}: ${x - y} hit${x - y === 1 ? "" : "s"}` : `${x} against ${y}: no effect`);
  fpLog(`${fpNm(u)} ${S.bl ? "blazes away at" : "shoots"} ${fpNm(t)} with ${w.n} (${S.P.map((p, i) => `${p[0]} ${i && p[1] > 0 ? "+" : ""}${p[1]}`).join(", ")}): ${x} against ${y}.`, u.side);
  g.moved = null;
  if (S.bl) {
    if (x > y) { if (t.os) t.os--; else if (t.es) t.es--; fpPin(t); }
    else fpNote(`${fpNm(t)} keeps its nerve`, t.side, "🛡");
  } else {
    if (w.K.blast) fpBlast(tc);
    if (x > y) yield* fpDamage(t, x - y, w, {by: u, leth: o.ammo ? 1 : 0});
    else fpNote(`${fpNm(t)}: missed`, t.side, "💨");
    if (w.K.supp) g.units.filter(v => v.c === tc).forEach(fpPin);
    if (w.K.knock && x > y && fpOn(t)) {
      const dx = fpX(tc) - fpX(u.c), dy = fpY(tc) - fpY(u.c), ax = Math.abs(dx), ay = Math.abs(dy);
      yield* fpKnock(u, t, u.c === tc ? null : [ax >= ay ? Math.sign(dx) : 0, ay >= ax ? Math.sign(dy) : 0]);
    }
  }
  FP.fx = null;
  if (!o.snap && g.moved !== t.id) yield* fpEvade(t);
  yield* fpAfterShot(u, w, t, tc, o);
  if (!o.snap && !S.bl && fpHas(u, "Support") && fpOn(t) && fpDie(u.side, "O") && fpOrder(u.side) === "acq" && g.units.some(v => v.side === u.side && v !== u && fpHas(v, "Support") && !v.done)) {
    const v = yield {k: "ask", side: u.side, at: u.c, q: `Target Acquired: spend a Special Order die so your Support models get +1 die against ${fpNm(t)} this Round?`, opts: [{t: `${FP_FACE.O[0]} Mark it`, v: 1, cls: "primary"}, {t: "No", v: 0}], ai: 1};
    if (v) { fpSpend(u.side, "O"); g.mark = {t: t.id, r: g.round}; g.act && (g.act.so = true); fpLog(`Target Acquired: ${fpNm(t)} is marked.`, u.side); }
  }
}
function fpBlast(c) {
  const H = FP.g.H;
  FP.g.units.forEach(v => { if (fpOn(v) && v.c !== c && fpCheb(v.c, c) === 1 && Math.abs(H[v.c] - H[c]) <= 1) { if (v.os) v.os--; else if (v.es) v.es--; else return; fpLog(`Blast: ${fpNm(v)} loses 1 shield.`, 1 - v.side); } });
}
function* fpExplode(u, w, cell) {
  const g = FP.g;
  let c = cell;
  w.used++;
  u.hid = false;
  FP.fx = {a: u.c, b: cell, s: u.side, id: u.id, arc: w.K.gren};
  yield fpPace(fpAI(u.side) ? 500 : 120);
  const [s] = fpTest(`${fpNm(u)}, ${w.n}: 1 success to land it`, {n: 3, need: u.ra, hs: 8}, u.side, null, null, null, [u.id]);
  yield* fpDice(`${fpNm(u)} fires ${w.n}`, s ? "On target" : "It scatters");
  fpLog(`${fpNm(u)} fires ${w.n} at ${fpGrid(cell)}: ${s ? "on target" : "it scatters"}.`, u.side);
  if (!s) {
    const r = fpRoll(8), [dx, dy] = FP_DIR[r - 1], b = fpNb(cell, dx, dy);
    fpQ("Scatter: roll for direction", () => [fpD8(r, u.side, true)], {pr: [u.id]});
    yield* fpDice("Scatter", b < 0 && !w.K.gren ? "It misses the arena" : "");
    if (w.K.gren && !w.K.expl) { if (!fpFBlock(cell, b)) c = b; else fpLog("It bounces off the wall and stays.", u.side); }
    else if (b < 0) { fpLog(`${w.n} misses the arena.`, u.side); FP.fx = null; return; }
    else c = b;
  }
  FP.fx = {a: u.c, b: c, s: u.side, id: u.id, boom: 1};
  if (w.K.blast) fpBlast(c);
  if (s >= 2 && w.K.stick) {
    const L = g.units.filter(v => v.c === c && v.side !== u.side && fpEs(v) && fpSee(u.c, c));
    if (L.length) { const t = yield* fpChoose(u.side, L, "Sticky: whose shields are stripped?", v => fpEs(v)); t.es = 0; t.os = 0; fpLog(`Sticky: ${fpNm(t)} loses all shields.`, u.side); }
  }
  const V = g.units.filter(v => v.c === c), n = w.K.frag || w.K.impl || 0;
  if (!V.length) { fpNote("Nobody is hit", u.side, "💥"); yield fpPace(400); FP.fx = null; return; }
  const a = fpRollSet({n, need: 4, hs: 8}), R = V.map(t => ({t, d: fpRollSet({n: 3, need: t.sv, hs: 8})}));
  const one = (lab, nn, need, d, side, pr) => {
    fpQ(`${lab}: ${nn} dice, ${need}+`, () => d.base.map(v => fpD8(v, side, v >= need)), {who: side, pr});
    if (d.heads.length) fpQ(`${lab}: extra dice from headshots, ${need}+`, () => d.heads.map(v => fpD8(v, side, v >= need)), {who: side, pr});
  };
  one(w.K.frag ? "Frag" : "Implosion", n, 4, a, u.side, [u.id, V.length === 1 ? V[0].id : null]);
  R.forEach(q => one(`${fpNm(q.t)} tries to survive`, 3, q.t.sv, q.d, q.t.side, [u.id, q.t.id]));
  yield* fpDice(`${w.n} goes off`, R.map(q => `${fpNm(q.t)}: ${Math.max(0, a.s - q.d.s)} hits`).join(", "));
  for (const q of R) { const h = a.s - q.d.s; if (h > 0) yield* fpDamage(q.t, h, {...w, cc: false}, {by: u}); else fpLog(`${fpNm(q.t)} avoids the blast (${a.s} against ${q.d.s}).`, q.t.side); if (g.over) return; }
  if (w.K.frag) yield* fpThrow(V.filter(fpOn), w.n);
  FP.fx = null;
  yield fpPace(250);
}

function* fpMove(u, path, kind) {
  const g = FP.g, from = u.c, vol = kind !== "scout";
  if (from != null && vol && fpFoeAt(u, from).length && path[path.length - 1] !== from) {
    const L = fpFoeAt(u, from).filter(v => !v.pin && fpCanFight(v));
    if (L.length) {
      const e = yield* fpChoose(1 - u.side, L, `${fpNm(u)} breaks away. Who attacks it?`, v => fpFightVal(v, u, {}));
      fpLog(`${fpNm(u)} breaks away: ${fpNm(e)} gets a free Assault.`, e.side);
      yield* fpAssault(e, u, {});
      if (g.over || !fpOn(u) || u.pin) return;
      if (u.c !== from) { fpLog(`${fpNm(u)} was moved, so its Advance ends.`, u.side); return; }
    }
  }
  if (!(fpHas(u, "Scout") && kind !== "sprint")) u.cr = false;
  if (kind === "sprint") u.hid = false;
  const got = {};
  if (from == null) path = [null].concat(path);
  for (let i = 0; i < path.length; i++) {
    if (path[i] == null) continue;
    u.c = path[i];
    if (i) yield fpPace(210);
    if (fpPassHook && (yield* fpPassHook(u, i, path, kind, got))) break;
  }
  if (from != null && u.c !== from && ["adv", "sprint", "fadv"].includes(kind)) fpLog(`${fpNm(u)} ${kind === "sprint" ? "sprints" : "advances"} to ${fpGrid(u.c)}.`, u.side);
  if (g.over) return;
  const F = fpFoeAt(u, u.c);
  if (F.length && u.c !== from && vol) {
    const t = yield* fpChoose(u.side, F, `Who does ${fpNm(u)} attack?`, v => fpFightVal(u, v, {moved: 1}));
    const G = fpSnapGuns(t);
    if (F.length === 1 && !t.pin && G.length && fpDie(t.side, "O") && fpOrder(t.side) === "snap" && t.race === "spartan") {
      const best = G.map(w => ({w, S: fpShotSpec(t, w, u, "n", {snap: 1})})).map(q => ({...q, r: fpOutcome(u, fpDiff(q.S.A, q.S.D), q.w)})).sort((p, q) => q.r.kill + q.r.wd * 0.2 - p.r.kill - p.r.wd * 0.2);
      const v = yield {k: "ask", side: t.side, at: t.c, q: `Snap Shot: ${fpNm(u)} charges ${fpNm(t)}. Spend a Special Order die to shoot first?`, opts: best.map((q, i) => ({t: `${FP_FACE.O[0]} ${esc(q.w.n)} <small>${q.S.A.n} dice, ${fpPct(q.r.kill)} kill</small>`, v: i, cls: i ? "" : "primary"})).concat([{t: "No", v: -1}]), ai: () => best[0].r.kill > 0.04 || best[0].r.wd > 0.3 || best[0].w.K.knock ? 0 : -1};
      if (v >= 0) {
        fpSpend(t.side, "O");
        fpLog(`Snap Shot by ${fpNm(t)}.`, t.side);
        yield* fpShoot(t, best[v].w, u, "n", {snap: 1});
        if (g.over || !fpOn(u) || u.pin || u.c !== t.c) return;
      }
    }
    if (fpCanFight(u)) yield* fpAssault(u, t, {moved: 1});
  }
}
const fpSnapGuns = t => t.carry ? [] : fpGuns(t).filter(w => !w.K.long && !fpArea(w));
function fpOrder(s) {
  const L = fpSide(s);
  if (L.some(u => u.race === "spartan")) return "snap";
  if (L.some(u => ["hyperius", "tovarus", "jega-rdomnai"].includes(u.uid))) return "hand";
  if (L.some(u => u.race === "grunt")) return "nade";
  if (L.some(u => fpHas(u, "Support"))) return "acq";
  return "";
}
const FP_ORD = {snap: ["Snap Shot", "When an enemy charges a Spartan that is alone against it, the Spartan shoots first."], hand: ["Hand of Atriox", "Jega, Hyperius or Tovarus marks an enemy at the start of its activation and re-rolls up to 2 dice against it. If the enemy survives you lose 1 point."], nade: ["Unggoy Plasma Grenade Assault!", "An Unggoy in a cube with an enemy attacks on 4+ with AP2, Smash and Lethal (1). Everyone in the cube is thrown and Pinned, and the Unggoy takes 2 wounds."], acq: ["Target Acquired", "After a Support model shoots, your Support models get +1 die to shoot the same enemy this Round."], "": ["No published order", "Mantic has not published this Fireteam's Special Order outside its cards, so Special Order results do nothing here."]};

const FP_MV = ["adv", "sprint", "fadv", "grap"], FP_PT = ["shroud", "throw"];
const FP_IT = {
  camo: ["👁", "Active Camouflage", "Enemies cannot see this model until it Sprints, Shoots, fights or dies.", 2],
  wall: ["⛨", "Drop Wall", "Puts an Energy Shield Barrier (2) in this cube. It stops hits from shooting on everybody here.", 2],
  ammo: ["✹", "Explosive Ammo", "+1 die and Lethal (1) on one shot. Not for explosives, grenades or Lunge.", 3],
  fragn: ["●", "Fragmentation Grenade", "R3, AP1, Frag (5), Grenade, One-Use.", 3],
  grap: ["🪝", "Grappleshot", "A free 1 cube Advance, or pull in an Item or weapon from an adjacent cube in sight.", 2],
  shield: ["🛡", "Hardlight Shield", "+1 Armour until this model next takes a wound.", 1],
  health: ["✚", "Health Pack", "The next time this model is wounded but not killed, it heals to full.", 1],
  over: ["◎", "Overshield", "Adds 1 shield, used before the model's own.", 2],
  plas: ["✦", "Plasma Grenade", "R3, AP2, Frag (4), Lethal (1), Grenade, One-Use, Sticky.", 3],
  quant: ["⟲", "Quantum Translocator", "Use before moving. Until this activation ends the model may jump back to this cube.", 2],
  shroud: ["☁", "Shroud Screen", "Blocks sight into, out of and through one cube for the rest of the Round.", 2],
  sensor: ["📡", "Threat Sensor", "This Round your Fireteam can shoot enemies it cannot see.", 2],
  thrust: ["⏫", "Thruster", "+1 Speed for this activation's next Advance or Sprint.", 2]
};
const FP_ITW = {fragn: "Frag Grenade", plas: "Plasma Grenade"};
const FP_ITV = {camo: 0.5, wall: 0.45, ammo: 0.6, fragn: 0.8, grap: 0.4, shield: 0.75, health: 0.85, over: 0.7, plas: 0.9, quant: 0.3, shroud: 0.35, sensor: 0.4, thrust: 0.3};
const FP_WPOOL = ["Energy Sword", "Gravity Hammer", "BR75 Battle Rifle", "CQS48 Bulldog", "Cindershot", "Concussion Rifle", "Covenant Carbine", "Focus Rifle", "Fuel Rod Cannon", "M392 DMR", "M41 SPNKr", "MA40 Assault Rifle", "MLRS-2 Hydra", "Needler", "Plasma Rifle", "Pulse Carbine", "S7 Sniper Rifle", "Shock Rifle", "Stalker Rifle", "VK78 Commando", "Skewer"];
const fpShuf = L => { for (let i = L.length - 1; i > 0; i--) { const j = fpRoll(i + 1) - 1; [L[i], L[j]] = [L[j], L[i]]; } return L; };
const fpMkItem = k => ({k, w: FP_ITW[k] ? fpWeapon(FP_ITW[k]) : null});
const fpPick = (n, used) => ({n, L: (FP_ST.split[n] || [n]).map(x => { const w = fpWeapon(x); w.used = used || 0; return w; })});
const fpItem = (u, k) => (u.items || []).find(i => i.k === k);
const fpItemCap = u => (fpHas(u, "Pack Mule") ? 3 : 2) - (u.flag ? 1 : 0);
const fpPkCap = u => fpHas(u, "Pack Mule") ? 2 : 1;
function fpFix(g) {
  ["it", "spare", "wm", "wsp", "lw"].forEach(k => { g[k] = g[k] || []; });
  g.obj = g.obj || []; g.vpm = g.vpm || []; g.sta = g.sta || [];
  g.rw = g.rw || [[[], [], []], [[], [], []]]; g.bar = g.bar || {}; g.shr = g.shr || [];
  if (!Array.isArray(g.sense)) g.sense = [];
  g.units.forEach(u => { u.pk = Array.isArray(u.pk) ? u.pk : []; u.items = u.items || []; });
}
function fpPlaceItems(n, M) {
  const g = FP.g;
  fpFix(g);
  g.nItems = n;
  if (!n) return;
  g.spare = fpShuf(Object.keys(FP_IT).concat(Object.keys(FP_IT)));
  for (let i = 0; i < n; i++) fpDropItem();
  const N = fpShuf([[1, 2], [3, 4], [5, 6], [7, 8]]);
  g.wm = (M.w || []).map((p, i) => ({c: fpCell(p[0], p[1]), d: N[i], w: null}));
  g.wsp = fpShuf(FP_WPOOL.slice()).slice(0, 10);
}
function fpDropItem() {
  const g = FP.g, Z = g.z[0].concat(g.z[1]);
  if (!g.spare.length) return null;
  let c;
  do c = fpRoll(64) - 1; while (Z.includes(c));
  g.it.push({c, k: g.spare.shift(), up: false});
  return c;
}
function fpBin(k) { const g = FP.g; g.spare.push(k); fpShuf(g.spare); }
function fpUseItem(u, k) { const i = u.items.findIndex(x => x.k === k); if (i >= 0) { u.items.splice(i, 1); fpBin(k); } }
function fpSpent(u) {
  const g = FP.g;
  u.items.filter(i => i.w && i.w.used >= i.w.K.uses).forEach(i => { u.items.splice(u.items.indexOf(i), 1); fpBin(i.k); });
  (u.pk || []).filter(p => p.L.some(w => w.K.uses && w.used >= w.K.uses)).forEach(p => { u.pk.splice(u.pk.indexOf(p), 1); g.wsp.push(p.n); fpShuf(g.wsp); fpLog(`${fpNm(u)}'s ${p.n} is used up.`, u.side); });
}
const fpWeaponsAt = c => FP.g.wm.filter(m => m.c === c && m.w).map(m => ({n: m.w, used: 0, m})).concat(FP.g.lw.filter(w => w.c === c).map(w => ({n: w.n, used: w.used, l: w})));
function fpTakeTok(w) { if (w.m) w.m.w = null; else FP.g.lw.splice(FP.g.lw.indexOf(w.l), 1); }
function fpWVal(u, n) {
  return Math.max(...(FP_ST.split[n] || [n]).map(x => {
    const w = fpWeapon(x), K = w.K, q = w.cc || K.lunge ? u.fi : u.ra;
    let v = (9 - q) / 8 * (0.55 + (w.ap || 0) * 0.14 + (K.leth || 0) * 0.16 + (K.esd || 0) * 0.08 + (K.wof || 0) * 0.07 + (K.opt ? 0.14 : 0) + (K.cont ? 0.1 : 0)) + (w.cc ? 0 : Math.min(6, w.r) * 0.03);
    if (fpArea(w)) v = 0.6 + (K.frag || K.impl || 0) * 0.04 + (K.leth || 0) * 0.1;
    if (K.long) v *= 0.75;
    if (K.sup) v *= 0.3;
    return v * 0.6;
  }));
}
const fpHeldVal = u => Math.max(0, ...fpWs(u).filter(w => !w.K.uses).map(w => fpWVal(u, w.n)));
const fpWTxt = n => (FP_ST.split[n] || [n]).map(x => { const w = fpWeapon(x); return `${w.cc ? "CC" : "R" + w.r}, AP ${w.ap || "-"}${w.k ? ", " + w.k : ""}`; }).join(" / ");
function* fpGotItem(u, tok) {
  const g = FP.g, i = g.it.indexOf(tok), F = FP_IT[tok.k], s = u.side;
  if (i >= 0) g.it.splice(i, 1);
  const was = tok.up;
  tok.up = true;
  const v = yield {k: "ask", side: s, at: u.c, q: `${fpNm(u)} finds ${F[0]} ${F[1]}. ${F[2]}`, opts: [{t: "Keep it", v: "k", cls: "primary"}, {t: "Leave it face up", v: "l"}, {t: "Destroy it", v: "d"}], ai: () => u.items.length < fpItemCap(u) || u.items.some(x => FP_ITV[x.k] < FP_ITV[tok.k]) ? "k" : "l"};
  if (v === "l") { g.it.push({c: u.c, k: tok.k, up: true}); if (!was) fpLog(`${fpNm(u)} finds ${F[1]} and leaves it.`, s); return; }
  if (v === "d") { fpBin(tok.k); fpLog(`${fpNm(u)} destroys ${F[1]}.`, s); return; }
  if (u.items.length >= fpItemCap(u)) {
    const L = u.items.slice(), j = yield {k: "ask", side: s, at: u.c, q: `${fpNm(u)} can carry ${fpItemCap(u)} Items. Which one is dropped here?`, opts: L.map((x, n) => ({t: `${FP_IT[x.k][0]} ${FP_IT[x.k][1]}`, v: n})), ai: () => L.map((x, n) => [FP_ITV[x.k], n]).sort((a, b) => a[0] - b[0])[0][1]};
    const x = u.items.splice(j, 1)[0];
    g.it.push({c: u.c, k: x.k, up: true});
    fpLog(`${fpNm(u)} drops ${FP_IT[x.k][1]}.`, s);
  }
  u.items.push(fpMkItem(tok.k));
  fpLog(`${fpNm(u)} picks up ${F[1]}.`, s);
  fpNote(`${fpNm(u)}: ${F[1]}`, s, F[0]);
}
function* fpGotWeapon(u, w) {
  const g = FP.g, s = u.side;
  if (w.m || w.l) fpTakeTok(w);
  if (u.pk.length >= fpPkCap(u)) {
    let j = 0;
    if (u.pk.length > 1) j = yield {k: "ask", side: s, at: u.c, q: "Which picked-up weapon is dropped here?", opts: u.pk.map((p, i) => ({t: esc(p.n), v: i})), ai: 0};
    const p = u.pk.splice(j, 1)[0];
    g.lw.push({c: u.c, n: p.n, used: p.L[0].used});
    fpLog(`${fpNm(u)} drops ${p.n}.`, s);
  }
  u.pk.push(fpPick(w.n, w.used));
  fpLog(`${fpNm(u)} picks up ${w.n}.`, s);
  fpNote(`${fpNm(u)}: ${w.n}`, s, "🔫");
}
const fpWantW = (u, w) => fpWVal(u, w.n) > fpHeldVal(u) + 0.02;
fpPassHook = function* (u, i, path, kind, got) {
  const g = FP.g, c = u.c;
  if (!["adv", "sprint", "fadv", "crouch"].includes(kind) || fpFoeAt(u, c).length) return fpPassObj ? yield* fpPassObj(u, i, path, kind, got, true) : false;
  if (!got.it) {
    const L = g.it.filter(x => x.c === c);
    if (L.length) {
      const O = [], seen = {};
      L.forEach((x, n) => { const nm = x.up ? `${FP_IT[x.k][0]} ${FP_IT[x.k][1]}` : "a face-down Item"; if (!seen[nm]) { seen[nm] = 1; O.push({t: `Pick up ${nm}`, v: n, cls: O.length ? "" : "primary"}); } });
      const j = yield {k: "ask", side: u.side, at: c, q: `${fpNm(u)} is at ${fpGrid(c)}.`, opts: O.concat([{t: "Leave it", v: -1}]), ai: () => { const b = L.map((x, n) => [x.up ? FP_ITV[x.k] : 0.55, n]).sort((p, q) => q[0] - p[0])[0]; return u.items.length < fpItemCap(u) || !L[b[1]].up || u.items.some(x => FP_ITV[x.k] < b[0]) ? b[1] : -1; }};
      if (j >= 0) { got.it = 1; yield* fpGotItem(u, L[j]); }
    }
  }
  if (!got.w) {
    const W = fpWeaponsAt(c);
    if (W.length) {
      const j = yield {k: "ask", side: u.side, at: c, q: `Weapons at ${fpGrid(c)}: take one?${u.pk.length >= fpPkCap(u) ? ` It replaces ${u.pk.map(p => p.n).join(" or ")}.` : ""}`, opts: W.map((w, n) => ({t: `${esc(w.n)} <small>${esc(fpWTxt(w.n))}</small>`, v: n, cls: n ? "" : "primary"})).concat([{t: "Leave it", v: -1}]), ai: () => { const b = W.map((w, n) => [fpWVal(u, w.n), n]).sort((p, q) => q[0] - p[0])[0]; return fpWantW(u, W[b[1]]) ? b[1] : -1; }};
      if (j >= 0) { got.w = 1; yield* fpGotWeapon(u, W[j]); }
    }
  }
  return fpPassObj ? yield* fpPassObj(u, i, path, kind, got, false) : false;
};
fpDropAll = function* (t, o) {
  const g = FP.g, by = o.melee && o.by && fpOn(o.by) ? o.by : null;
  t.items.forEach(i => g.it.push({c: t.c, k: i.k, up: true}));
  if (t.items.length) fpLog(`${fpNm(t)} leaves ${t.items.map(i => FP_IT[i.k][1]).join(" and ")} behind.`, t.side);
  t.items = [];
  for (const p of t.pk.splice(0)) {
    if (by) {
      const v = yield {k: "ask", side: by.side, at: t.c, q: `${fpNm(t)} had ${p.n} (${fpWTxt(p.n)}). Does ${fpNm(by)} take it?`, opts: [{t: "Take it", v: 1, cls: "primary"}, {t: "Leave it in the cube", v: 0}], ai: () => fpWantW(by, p) ? 1 : 0};
      if (v) yield* fpGotWeapon(by, {n: p.n, used: p.L[0].used}); else g.lw.push({c: t.c, n: p.n, used: p.L[0].used});
    } else {
      const R = fpRes(t.side), n = R.map((r, i) => [fpCheb(r.c, t.c), i]).sort((a, b) => a[0] - b[0])[0][1];
      g.rw[t.side][n].push({n: p.n, used: p.L[0].used});
      fpLog(`${p.n} goes to ${t.side ? "the AI's" : "your"} respawn point at ${fpGrid(R[n].c)}.`, t.side);
    }
  }
  if (fpDropObj) yield* fpDropObj(t, o);
};
fpItemWound = t => {
  if (fpItem(t, "shield")) { fpUseItem(t, "shield"); fpLog(`${fpNm(t)}'s Hardlight Shield breaks.`, 1 - t.side); }
  if (t.wd < t.hp && (fpItem(t, "health") || (fpHas(t, "Life Support") && !t.ls))) {
    if (fpItem(t, "health")) fpUseItem(t, "health"); else t.ls = 1;
    t.wd = 0; fpLog(`Life Support heals ${fpNm(t)} to full.`, t.side); fpNote(`${fpNm(t)} is healed`, t.side, "✚");
  }
};
fpRespawnHook = function* (u, r) {
  const g = FP.g, n = fpRes(u.side).findIndex(x => x.c === r.c && x.s === r.s), L = n >= 0 ? g.rw[u.side][n] : [];
  if (!L.length) return;
  const j = yield {k: "ask", side: u.side, at: r.c, q: `Weapons at this respawn point: does ${fpNm(u)} take one?`, opts: L.map((w, i) => ({t: `${esc(w.n)} <small>${esc(fpWTxt(w.n))}</small>`, v: i})).concat([{t: "None", v: -1}]), ai: () => { const b = L.map((w, i) => [fpWVal(u, w.n), i]).sort((p, q) => q[0] - p[0])[0]; return fpWantW(u, L[b[1]]) ? b[1] : -1; }};
  if (j >= 0) { const w = L.splice(j, 1)[0]; u.pk.push(fpPick(w.n, w.used)); fpLog(`${fpNm(u)} respawns with ${w.n}.`, u.side); }
};
fpRoundHook = function* () {
  const g = FP.g;
  g.sense = [];
  if (g.barR) { Object.keys(g.barR).forEach(c => { if (g.round > g.barR[c]) { delete g.bar[c]; delete g.barR[c]; } }); }
  if (g.nItems && g.round > 1) { const c = fpDropItem(); if (c != null) fpLog(`A new Item lands at ${fpGrid(c)}.`); }
  if (g.wm.length && g.wsp.length) {
    const w = g.wsp.shift(), full = g.wm.every(m => m.w);
    let d, m, i = 0;
    do { d = fpRoll(8); m = g.wm.find(x => x.d.includes(d)); const v = d; fpQ(`${i++ ? "Drop is full, roll again" : "Weapon Drop"}`, () => [fpD8(v, 0, true)]); } while (m.w && !full);
    if (m.w) g.wsp.push(m.w);
    m.w = w;
    fpLog(`Weapon Drop: ${w} at ${fpGrid(m.c)}.`);
    yield* fpDice(`Weapon Drop: ${w}`, `It lands at ${fpGrid(m.c)}. ${fpWTxt(w)}`);
  }
  if (fpRoundObj) yield* fpRoundObj();
};
function fpFreeItems(u) {
  const A = FP.g.act;
  if (!fpOn(u) || u.done || u.pin || (A && (A.id !== u.id || A.ended)) || (u.carry && u.carry.ball)) return [];
  const out = u.items.filter(i => FP_IT[i.k][3] === 2).map(i => i.k), C = fpCan(u);
  const ok = {quant: C.adv || C.sprint, thrust: C.adv || C.sprint, camo: !u.hid, over: !u.os, wall: true, sensor: !FP.g.sense.includes(u.side), shroud: true, grap: true};
  const L = [...new Set(out)].filter(k => ok[k] && !(k === "thrust" && A && A.th));
  if (A && A.qt != null && A.qt !== u.c && !fpFull(u, A.qt)) L.push("back");
  return L;
}
const fpShroudCells = u => [u.c].concat(FP_DIR.map(([x, y]) => fpNb(u.c, x, y)).filter(c => c >= 0 && fpSee(u.c, c)));
function fpGrabs(u) {
  const out = [];
  FP_DIR.map(([x, y]) => fpNb(u.c, x, y)).filter(c => c >= 0 && fpSee(u.c, c)).forEach(c => {
    FP.g.it.filter(x => x.c === c).forEach((x, i) => out.push({c, w: 0, i, t: `${x.up ? FP_IT[x.k][1] : "Item"} from ${fpGrid(c)}`}));
    fpWeaponsAt(c).forEach((x, i) => out.push({c, w: 1, i, t: `${x.n} from ${fpGrid(c)}`}));
  });
  return out;
}
fpCmdHook = function* (c, u, A) {
  const g = FP.g, s = u.side;
  if (c.c === "drop") { const p = u.pk.splice(c.i, 1)[0]; if (p) { g.lw.push({c: u.c, n: p.n, used: p.L[0].used}); fpLog(`${fpNm(u)} drops ${p.n}.`, s); } return; }
  if (c.c !== "item") { if (fpCmdObj) yield* fpCmdObj(c, u, A); return; }
  const k = c.k;
  if (!fpFreeItems(u).includes(k)) { if (fpAI(s)) A.ended = true; return; }
  if (k === "back") {
    const to = A.qt; A.qt = null; u.c = to; u.cr = false;
    fpLog(`${fpNm(u)} translocates back to ${fpGrid(to)}.`, s);
    yield fpPace(300);
    const F = fpFoeAt(u, to);
    if (F.length && fpCanFight(u)) { const t = yield* fpChoose(s, F, `Who does ${fpNm(u)} attack?`, v => fpFightVal(u, v, {moved: 1})); yield* fpAssault(u, t, {moved: 1}); }
    return;
  }
  fpUseItem(u, k);
  fpLog(`${fpNm(u)} uses ${FP_IT[k][1]}.`, s);
  fpNote(`${fpNm(u)}: ${FP_IT[k][1]}`, s, FP_IT[k][0]);
  if (k === "camo") u.hid = true;
  else if (k === "over") u.os = 1;
  else if (k === "wall") g.bar[u.c] = (g.bar[u.c] || 0) + 2;
  else if (k === "sensor") g.sense.push(s);
  else if (k === "thrust") A.th = 1;
  else if (k === "quant") A.qt = u.c;
  else if (k === "shroud") g.shr.push(c.to);
  else if (k === "grap") {
    if (c.grab != null) {
      if (c.w) { const w = fpWeaponsAt(c.grab)[c.i]; if (w) yield* fpGotWeapon(u, w); }
      else { const x = g.it.filter(q => q.c === c.grab)[c.i]; if (x) yield* fpGotItem(u, x); }
    } else { const e = fpDests(u, "fadv").get(c.to); if (e) yield* fpMove(u, e.path, "fadv"); }
  }
  yield fpPace(350);
};
function fpItemSvg() {
  const g = FP.g, o = [], n = {};
  g.shr.forEach(c => o.push(`<g class="fp-fog"><rect x="${fpCx(c) - 3}" y="${fpCy(c) - 3}" width="6" height="6"/><circle cx="${fpCx(c) - 1}" cy="${fpCy(c)}" r="1.7"/><circle cx="${fpCx(c) + 1.1}" cy="${fpCy(c) - 0.5}" r="1.5"/></g>`));
  Object.keys(g.bar).forEach(c => o.push(`<rect x="${fpCx(+c) - 2.75}" y="${fpCy(+c) - 2.75}" width="5.5" height="5.5" rx="1" class="fp-bar"/><text x="${fpCx(+c) + 2.2}" y="${fpCy(+c) + 2.4}" class="fp-odd">⛨${g.bar[c]}</text>`));
  g.wm.forEach(m => { const x = fpCx(m.c) + 1.95, y = fpCy(m.c) - 2.15; o.push(`<g transform="translate(${x} ${y})" class="fp-wm${m.w ? " on" : ""}"><g class="fp-z"><rect x="-.95" y="-.72" width="1.9" height="1.44" rx=".3"/><text y=".3">${m.d.join("-")}</text>${m.w ? `<text class="fp-wn" x=".95" y="1.5">${esc(fpShort(m.w))}</text>` : ""}</g></g>`); });
  g.lw.forEach(w => { const k = "l" + w.c, i = n[k] = (n[k] || 0) + 1; o.push(`<text x="${fpCx(w.c) + 2.9}" y="${fpCy(w.c) - 0.2 + i * 0.75}" class="fp-wn">${esc(fpShort(w.n))}</text>`); });
  g.it.forEach(t => { const i = n[t.c] = (n[t.c] || 0) + 1, x = fpCx(t.c) - 3.1 + Math.min(i, 4) * 0.95, y = fpCy(t.c) - 2.25; o.push(`<g transform="translate(${fpF(x)} ${fpF(y)})" class="fp-it${t.up ? " up" : ""}"><g class="fp-z"><path d="M0,-.68 L.59,-.34 L.59,.34 L0,.68 L-.59,.34 L-.59,-.34 Z"/><text y=".28">${t.up || (t.seen || []).includes(fpMe()) ? FP_IT[t.k][0] : "?"}</text></g></g>`); });
  [0, 1].forEach(s => fpRes(s).forEach((r, i) => { if (g.rw[s][i].length) o.push(`<text x="${fpCx(r.c)}" y="${fpCy(r.c) + 2.5}" class="fp-wn m">${g.rw[s][i].map(w => esc(fpShort(w.n))).join(", ")}</text>`); }));
  return o.join("");
}
const fpShort = n => ({"BR75 Battle Rifle": "BR75", "CQS48 Bulldog": "Bulldog", "Concussion Rifle": "Concussion", "Covenant Carbine": "Carbine", "Fuel Rod Cannon": "Fuel Rod", "M392 DMR": "DMR", "M41 SPNKr": "SPNKr", "MA40 Assault Rifle": "MA40", "MLRS-2 Hydra": "Hydra", "S7 Sniper Rifle": "S7 Sniper", "VK78 Commando": "Commando"}[n] || n);

function fpPlaceObj(M) {
  const g = FP.g, C = p => fpCell(p[0], p[1]);
  g.obj = []; g.vpm = []; g.sta = []; g.maxR = FP_MAXR[g.scn] || 0;
  if (g.scn === 2) g.obj = M.o.map(p => ({k: "ball", c: C(p), h: C(p), by: null}));
  if (g.scn === 3) g.obj = M.f.map((p, i) => ({k: "flag", c: C(p), h: C(p), by: null, s: 1 - i}));
  if (g.scn === 4) { const V = fpShuf([1, 2, 3, 4]); g.vpm = M.o.map((p, i) => ({c: C(p), v: V[i]})); }
  if (g.scn === 5) { g.obj = M.s.map(p => ({k: "seed", c: C(p), h: C(p), by: null})); g.sta = M.ps.map(C); }
}
const FP_ON = {ball: ["💀", "the Oddball"], flag: ["⚑", "the Flag"], seed: ["⬢", "a Power Seed"]};
const fpVpNeed = () => 2 * FP.g.vpm.reduce((a, m) => a + m.v, 0);
const fpHeld = u => FP.g.obj.find(o => o.by === u.id);
const fpThrowCells = u => Array.from({length: 64}, (_, c) => c).filter(c => c !== u.c && fpRange(u.c, c) <= 2);
function fpCanTake(u, o, c) {
  if (o.by || o.c !== c || u.carry || u.flag) return false;
  if (o.k === "flag") return o.s !== u.side;
  return !(o.k === "seed" && c === FP.g.sta[FP.g.zi[u.side]]);
}
function fpScore(s, why) { FP.g.vp[s]++; fpLog(`${why}. ${s ? "The AI scores" : "You score"} 1 point.`, s); fpNote(`${s ? "AI" : "You"} +1`, s, "🏆"); }
function fpFirstTo(s, n, what) { const g = FP.g; if (g.vp[s] >= n && !g.over) g.over = {w: s, txt: `${s ? "The AI reaches" : "You reach"} ${n} ${what}.`}; }
function fpBallPoint(s) {
  const h = FP.g.obj[0].by && fpUnit(FP.g.obj[0].by);
  if (h && h.side !== s) { fpScore(h.side, `${fpNm(h)} holds the Oddball`); fpFirstTo(h.side, 11, "points"); }
}
function fpSeeds() {
  const g = FP.g, old = g.vp.slice();
  if (g.scn !== 5) return;
  g.vp = [0, 1].map(s => g.obj.filter(o => !o.by && o.c === g.sta[g.zi[s]]).length);
  [0, 1].forEach(s => { if (g.vp[s] > old[s]) { fpLog(`${s ? "The AI has" : "You have"} ${g.vp[s]} Power Seed${g.vp[s] === 1 ? "" : "s"} banked.`, s); fpNote(`${s ? "AI" : "You"}: ${g.vp[s]} banked`, s, "⬢"); } fpFirstTo(s, 5, "banked Power Seeds"); });
}
function fpGive(u, o) {
  o.by = u.id; o.c = null;
  if (o.k === "flag") u.flag = 1;
  else if (o.k === "ball") { u.carry = {ball: 1, w: {n: "Oddball", r: 0, cc: true, ap: 2, k: "ESD (1), Lethal (1)", K: {esd: 1, leth: 1}, used: 0}}; u.hid = false; }
  else u.carry = {seed: 1};
  fpLog(`${fpNm(u)} takes ${FP_ON[o.k][1]}.`, u.side);
  fpNote(`${fpNm(u)} has ${FP_ON[o.k][1]}`, u.side, FP_ON[o.k][0]);
  fpSeeds();
}
function fpScatObj(o, c) {
  const g = FP.g, n = fpRoll(8), [dx, dy] = FP_DIR[n - 1], b = fpNb(c, dx, dy);
  fpQ(`${FP_ON[o.k][1][0].toUpperCase() + FP_ON[o.k][1].slice(1)} Scatters: roll for direction`, () => [fpD8(n, 0, true)]);
  if (b < 0) {
    o.c = o.h;
    if (o.k === "seed" && g.obj.some(x => x !== o && x.c === o.h)) { const F = g.obj.map(x => x.h).filter(h => !g.obj.some(x => x.c === h && x !== o)); if (F.length) o.c = F[fpRoll(F.length) - 1]; }
    fpLog(`${FP_ON[o.k][1][0].toUpperCase() + FP_ON[o.k][1].slice(1)} leaves the arena and returns to ${fpGrid(o.c)}.`);
  } else { o.c = fpFBlock(c, b) ? c : b; fpLog(`${FP_ON[o.k][1][0].toUpperCase() + FP_ON[o.k][1].slice(1)} Scatters to ${fpGrid(o.c)}.`); }
  fpSeeds();
}
function fpLoose(t, c, why, dead) {
  const o = fpHeld(t);
  if (!o || (o.k === "flag" && !dead)) return;
  o.by = null; t.carry = null; t.flag = 0;
  fpLog(`${fpNm(t)} ${why} and drops ${FP_ON[o.k][1]}.`, t.side);
  fpScatObj(o, c);
}
fpForcedHook = function* (t, from) { fpLoose(t, from, "is thrown"); };
fpDropObj = function* (t, o) {
  const x = fpHeld(t), by = o.melee && o.by && fpOn(o.by) ? o.by : null;
  if (!x) return;
  if (by && x.k !== "flag" && !by.carry) { x.by = null; t.carry = null; fpGive(by, x); }
  else fpLoose(t, t.c, "dies", true);
};
fpPassObj = function* (u, i, path, kind, got, foe) {
  const g = FP.g, c = u.c;
  if (u.flag && fpRes(u.side).some(r => r.c === c)) {
    const o = fpHeld(u);
    o.by = null; o.c = o.h; u.flag = 0;
    fpScore(u.side, `${fpNm(u)} brings the Flag home`);
    fpFirstTo(u.side, 3, "captures");
    if (g.over) return true;
  }
  if (u.carry && u.carry.seed && c === g.sta[g.zi[u.side]]) { const o = fpHeld(u); o.by = null; o.c = c; u.carry = null; got.ob = 1; fpSeeds(); if (g.over) return true; }
  if (foe || got.ob || !["adv", "sprint", "fadv", "crouch"].includes(kind)) return false;
  const o = g.obj.find(x => fpCanTake(u, x, c));
  if (!o || (kind === "sprint" && o.k !== "flag" && fpFull(u, c))) return false;
  const v = yield {k: "ask", side: u.side, at: c, q: `${fpNm(u)} is at ${fpGrid(c)}.${o.k === "flag" ? "" : " A carrier cannot shoot or Sprint."}`, opts: [{t: `${FP_ON[o.k][0]} Take ${FP_ON[o.k][1]}`, v: 1, cls: "primary"}, {t: "Leave it", v: 0}], ai: 1};
  if (!v) return false;
  got.ob = 1;
  fpGive(u, o);
  return kind === "sprint" && o.k !== "flag";
};
fpCmdObj = function* (c, u, A) {
  const o = fpHeld(u), g = FP.g;
  if (!o || o.k !== "seed") return;
  if (c.c === "put") { o.by = null; o.c = u.c; u.carry = null; fpLog(`${fpNm(u)} puts the Power Seed down.`, u.side); fpSeeds(); return; }
  if (c.c !== "throw") return;
  A.sh.push("throw");
  o.by = null; u.carry = null;
  FP.fx = {a: u.c, b: c.to, s: u.side, id: u.id, arc: 1};
  const [n] = fpTest(`${fpNm(u)} throws the Power Seed: 2 successes needed`, {n: 3, need: u.ra, hs: 8}, u.side, null, null, null, [u.id]);
  yield* fpDice(`${fpNm(u)} throws a Power Seed to ${fpGrid(c.to)}`, n >= 2 ? "It lands there" : "It Scatters");
  fpLog(`${fpNm(u)} throws a Power Seed at ${fpGrid(c.to)}: ${n >= 2 ? "it lands" : "it misses"}.`, u.side);
  if (n >= 2) { o.c = c.to; fpSeeds(); } else { fpScatObj(o, c.to); yield* fpDice("The Power Seed Scatters", ""); }
  FP.fx = null;
};
function fpEndObj() {
  const g = FP.g;
  if (g.scn === 4) {
    g.vpm.forEach(m => {
      const s = [0, 1].filter(k => fpAt(m.c, k).length);
      if (s.length === 1) { g.vp[s[0]] += m.v; fpLog(`${s[0] ? "The AI holds" : "You hold"} ${fpGrid(m.c)} for ${m.v} VP.`, s[0]); fpNote(`${s[0] ? "AI" : "You"} +${m.v} VP`, s[0], "🏆"); }
    });
    const n = fpVpNeed(), a = g.vp[0] >= n, b = g.vp[1] >= n;
    if (a && b) g.over = {w: -1, txt: `Both sides reach ${n} VP.`};
    else if (a || b) fpFirstTo(a ? 0 : 1, n, "VP");
  }
  if (!g.over && g.maxR && g.round >= g.maxR) g.over = {w: g.vp[0] === g.vp[1] ? -1 : g.vp[0] > g.vp[1] ? 0 : 1, txt: `Round ${g.maxR} is over, ${g.vp[0]} to ${g.vp[1]}.`};
}
const FP_RW = {1: "Look at 3 face-down Items", 2: "Place an extra random weapon on a Weapon Drop", 3: "Place an extra Item in a cube of your choice", 4: "Give a model a Fragmentation Grenade", 5: "Two models may each make a 1 cube Advance", 6: "Pin every model in one cube", 7: "Two models may Crouch", 8: "Put an Energy Shield Barrier (2) in one cube for Round 1"};
const fpRL = d => d < 3 ? "L1" : d < 5 ? "L2" : d < 7 ? "L3" : "L4";
const FP_RL = {L1: "Look at 1 face-down Item", L2: "One model may make a 1 cube Advance", L3: "One model may Crouch", L4: "Give a model Explosive Ammo"};
function* fpRecon() {
  const g = FP.g;
  yield {k: "ask", side: 0, q: "", opts: [{t: "🎲 Roll the Recon test (5 dice, 5+)", v: 1, cls: "primary"}], ai: 1};
  let a, b;
  do {
    [a, b] = fpTest("Recon test, you roll", {n: 5, need: 5, hs: 8}, 0, {n: 5, need: 5}, 1, "Recon test, the AI rolls");
    yield* fpDice("Recon test", a === b ? `${a} each. Roll again` : `You ${a}, AI ${b}`);
    fpLog(`Recon test: you ${a}, AI ${b}.${a === b ? " Roll again." : ""}`, a > b ? 0 : 1);
  } while (a === b);
  const w = a > b ? 0 : 1, E = [], n = Math.min(2, Math.abs(a - b));
  while (E.length < n) { const d = fpRoll(8); if (!E.includes(d)) E.push(d); }
  const l = fpRoll(8);
  if (E.length) fpQ(`Recon effects: ${w ? "the AI rolls" : "you roll"} ${E.length}`, () => E.map(d => fpD8(d, w, true)));
  fpQ(`Recon effects: ${w ? "you roll" : "the AI rolls"} 1`, () => [fpD8(l, 1 - w, true)]);
  yield* fpDice("Recon effects", "They happen after deployment");
  g.rfx = E.map(e => ({s: w, e})).concat([{s: 1 - w, e: fpRL(l)}]);
  g.rfx.forEach(x => fpLog(`${x.s ? "AI" : "Your"} Recon effect: ${FP_RW[x.e] || FP_RL[x.e]}.`, x.s));
  g.first = yield {k: "ask", side: w, at: 27, q: "You won the Recon test. Who takes the first Turn? The starting player also deploys first.", opts: [{t: "I start", v: w, cls: "primary"}, {t: "The AI starts", v: 1 - w}], ai: w};
  g.phase = "zone";
}
function* fpReconDo() {
  const g = FP.g, all = Array.from({length: 64}, (_, c) => c), Z = g.z[0].concat(g.z[1]);
  while (g.rfx.length) {
    const {s, e} = g.rfx[0], T = fpSide(s).filter(fpOn), near = c => Math.min(...fpZone(s).map(z => fpCheb(z, c)));
    const unit = function* (q, L, val) { const id = yield {k: "ask", side: s, dock: 1, q, opts: L.map(u => ({t: esc(fpNm(u)), v: u.id})).concat([{t: "None", v: ""}]), ai: () => L.slice().sort((p, r) => val(r) - val(p))[0].id}; return id && fpUnit(id); };
    if (e === 1 || e === "L1") {
      for (let i = 0; i < (e === 1 ? 3 : 1); i++) {
        const L = g.it.filter(x => !x.up && !(x.seen || []).includes(s));
        if (!L.length) break;
        const c = yield {k: "ask", side: s, dock: 1, q: "Recon: tap a face-down Item to look at it.", cells: [...new Set(L.map(x => x.c))], opts: [{t: "Skip", v: -1}], ai: () => L[fpRoll(L.length) - 1].c};
        if (c < 0) break;
        const x = L.find(q => q.c === c);
        x.seen = (x.seen || []).concat(s);
        if (pcP(g)) { fpLog(`${pcPN(g, s)} looks at the Item at ${fpGrid(c)}.`, s); yield {k: "ask", side: s, dock: 1, q: `${fpGrid(c)} holds ${FP_IT[x.k][1]}. Only you see it on the map from now on.`, opts: [{t: "✓ Seen", v: 1, cls: "primary"}], ai: 1}; } else if (!s) { fpNote(`${fpGrid(c)}: ${FP_IT[x.k][1]}`, 0, FP_IT[x.k][0]); fpLog(`You look at ${fpGrid(c)}: ${FP_IT[x.k][1]}.`, 0); } else fpLog(`The AI looks at the Item at ${fpGrid(c)}.`, 1);
      }
    } else if (e === 2 && g.wm.length && g.wsp.length) {
      const w = g.wsp.shift(), c = yield {k: "ask", side: s, dock: 1, q: `Recon: tap a Weapon Drop for ${w}.`, cells: g.wm.map(m => m.c), ai: () => g.wm.map(m => m.c).sort((p, q) => near(p) - near(q))[0]}, m = g.wm.find(x => x.c === c);
      if (m.w) g.wsp.push(m.w);
      m.w = w; fpLog(`${w} is placed at ${fpGrid(c)}.`, s);
    } else if (e === 3 && g.spare.length) {
      const L = all.filter(c => !Z.includes(c)), c = yield {k: "ask", side: s, dock: 1, q: "Recon: tap a cube for an extra Item.", cells: L, ai: () => L.map(x => [near(x) + fpRnd(), x]).sort((p, q) => p[0] - q[0])[0][1]};
      g.it.push({c, k: g.spare.shift(), up: false}); fpLog(`An extra Item is placed at ${fpGrid(c)}.`, s);
    } else if (e === 4 || e === "L4") {
      const k = e === 4 ? "fragn" : "ammo", u = yield* unit(`Recon: who gets ${FP_IT[k][1]}?`, T, v => 9 - v.ra);
      if (u) { u.items.push(fpMkItem(k)); const i = g.spare.indexOf(k); if (i >= 0) g.spare.splice(i, 1); fpLog(`${fpNm(u)} gets ${FP_IT[k][1]}.`, s); }
    } else if (e === 5 || e === "L2") {
      const used = [];
      for (let i = 0; i < (e === 5 ? 2 : 1); i++) {
        const L = T.filter(u => !used.includes(u));
        if (!L.length) break;
        const gain = u => Math.max(-9, ...[...fpDests(u, "fadv").keys()].filter(c => !fpFoeAt(u, c).length).map(c => fpPos(u, c))) - fpPos(u, u.c), u = yield* unit("Recon: which model makes a 1 cube Advance?", L, gain);
        if (!u) break;
        used.push(u);
        const D = fpDests(u, "fadv"), C = [...D.keys()].filter(c => !fpFoeAt(u, c).length);
        const c = yield {k: "ask", side: s, at: u.c, q: `Tap a cube for ${fpNm(u)}, or stay.`, cells: C, opts: [{t: "Stay", v: -1}], ai: () => { const b = C.map(x => [x, fpPos(u, x)]).sort((p, q) => q[1] - p[1])[0]; return b && b[1] > fpPos(u, u.c) ? b[0] : -1; }};
        if (c >= 0) { fpLog(`${fpNm(u)} advances to ${fpGrid(c)}.`, s); yield* fpMove(u, D.get(c).path, "scout"); }
      }
    } else if (e === 6) {
      const L = [...new Set(g.units.filter(fpOn).map(u => u.c))], c = yield {k: "ask", side: s, dock: 1, q: "Recon: tap a cube. Every model in it is Pinned.", cells: L, ai: () => L.map(x => [fpAt(x, 1 - s).length - fpAt(x, s).length, x]).sort((p, q) => q[0] - p[0])[0][1]};
      fpAt(c).forEach(fpPin);
    } else if (e === 7 || e === "L3") {
      for (let i = 0; i < (e === 7 ? 2 : 1); i++) { const L = T.filter(u => !u.cr && !fpHas(u, "Stoic")); if (!L.length) break; const u = yield* unit("Recon: which model Crouches?", L, () => 0); if (!u) break; u.cr = true; fpLog(`${fpNm(u)} crouches.`, s); }
    } else if (e === 8) {
      const c = yield {k: "ask", side: s, dock: 1, q: "Recon: tap a cube for the Energy Shield Barrier.", cells: all, ai: () => T.map(u => [fpAt(u.c, s).length, u.c]).sort((p, q) => q[0] - p[0])[0][1]};
      g.bar[c] = (g.bar[c] || 0) + 2; g.barR[c] = 1; fpLog(`An Energy Shield Barrier is placed at ${fpGrid(c)}.`, s);
    } else fpLog("No Items in play, so this Recon effect does nothing.", s);
    g.rfx.shift();
    fpSave();
    yield fpPace(200);
  }
}
function fpObjSvg() {
  const g = FP.g, o = [], n = {};
  g.sta.forEach((c, i) => { const s = g.zi.indexOf(i); o.push(`<circle cx="${fpCx(c)}" cy="${fpCy(c)}" r="2.6" class="fp-sta s${s}"/><text x="${fpCx(c)}" y="${fpCy(c) + 2.2}" class="fp-wn m">STATION ${g.vp[s]}</text>`); });
  g.vpm.forEach(m => { const S = [0, 1].filter(k => fpAt(m.c, k).length); o.push(`<circle cx="${fpCx(m.c)}" cy="${fpCy(m.c)}" r="2.65" class="fp-vpm${S.length === 1 ? " s" + S[0] : S.length ? " x" : ""}"/><text x="${fpCx(m.c) - 2.85}" y="${fpCy(m.c) + 2.75}" class="fp-vpt">${m.v} VP</text>`); });
  if (g.scn === 3) [0, 1].forEach(s => fpRes(s).forEach(r => o.push(`<rect x="${fpCx(r.c) - 2.9}" y="${fpCy(r.c) - 2.9}" width="5.8" height="5.8" class="fp-goal s${s}"/>`)));
  g.obj.filter(x => !x.by).forEach(x => { const i = n[x.c] = (n[x.c] || 0) + 1; o.push(`<g transform="translate(${fpF(fpCx(x.c) + 2.1 - (i - 1) * 0.8)} ${fpF(fpCy(x.c) + 1.7)})" class="fp-ob ${x.k} ${x.s != null ? "s" + x.s : ""}"><circle r="1.05"/><text y=".5">${FP_ON[x.k][0]}</text></g>`); });
  return o.join("");
}

function fpCan(u) {
  const g = FP.g, A = g.act && g.act.id === u.id ? g.act : null, sh = A ? A.sh : [], lg = A ? A.lg : false, free = A ? A.fr : null, s = u.side, foe = fpOn(u) && fpFoeAt(u, u.c).length > 0;
  const none = {stand: 0, crouch: 0, adv: 0, sprint: 0, shoot: 0, lshoot: 0, aslt: 0, fadv: 0, fshoot: 0, faslt: 0, medic: 0, nade: 0, hand: 0, thr: 0};
  if (g.act && !A) return none;
  if (u.done || (A && A.ended)) return none;
  if (!fpOn(u)) return {...none, adv: 1};
  if (u.pin) return {...none, stand: 1};
  const S = k => !lg && sh.length < 2 && !sh.includes(k), L = !lg && !sh.length, fr = f => !free && fpDie(s, f);
  const guns = !u.carry && fpGuns(u).length > 0, ft = A && A.ft;
  return {stand: 0, crouch: S("crouch") && !u.cr && !fpHas(u, "Stoic"), adv: S("adv"), sprint: L && !foe && fpSp(u)[1] > 0 && !u.carry, shoot: guns && !foe && (S("shoot") || !!ft), lshoot: guns && !foe && L, aslt: foe && L && fpCanFight(u), fadv: fr("A"), fshoot: guns && !foe && fr("S"), faslt: foe && fr("F") && fpCanFight(u), thr: S("throw") && !!(u.carry && u.carry.seed), medic: S("aux") && fpHas(u, "Medic") && fpAt(u.c, s).some(v => v !== u && v.wd), nade: u.race === "grunt" && foe && fpDie(s, "O") && fpOrder(s) === "nade" && !(A && A.so), hand: !A && ["hyperius", "tovarus", "jega-rdomnai"].includes(u.uid) && fpDie(s, "O") && fpFoes(u).length > 0};
}
function fpShots(u, o) {
  o = o || {};
  const g = FP.g, C = o.can || fpCan(u), A = g.act && g.act.id === u.id ? g.act : null, c = o.c != null ? o.c : u.c, out = [], ft = A && A.ft;
  if (!(C.shoot || C.lshoot || C.fshoot) && !o.force) return out;
  fpGuns(u).forEach(w => {
    if (ft && w.n === ft && !C.fshoot) return;
    fpModes(w, {adv: (A && A.sh.includes("adv")) || o.adv, stable: fpHas(u, "Stable")}).forEach(m => {
      const long = m === "long", ok = o.force || (long ? C.lshoot || C.fshoot : C.shoot || C.fshoot);
      if (!ok) return;
      if (fpArea(w) && !o.force) { if (ft) return; }
      const free = !o.force && !(long ? C.lshoot : C.shoot);
      fpFoes(u).forEach(t => {
        if (!fpShotOK(u, w, t.c, t, c)) return;
        out.push({w, wi: fpWs(u).indexOf(w), m, t: t.id, cell: t.c, free, area: fpArea(w)});
      });
    });
  });
  return out;
}
function fpShotVal(u, q, o) {
  const t = fpUnit(q.t), K = q.w.K;
  if (q.area) {
    const n = K.frag || K.impl || 0, p1 = 1 - Math.pow(1 - (9 - u.ra) / 8, 3);
    let v = 0, kill = 0, any = 0;
    FP.g.units.filter(x => x.c === q.cell).forEach(x => {
      const P = fpDiff({n, need: 4, hs: 8}, {n: 3, need: x.sv}), r = fpOutcome(K.stick && x === t ? {...x, es: 0, os: 0} : x, P, q.w), sg = x.side === u.side ? -1.2 : 1;
      v += sg * p1 * (r.kill + r.wd / x.hp * 0.45 + r.sd * 0.05 + (K.frag && !x.pin && !fpHas(x, "Stoic") && !fpHas(x, "Fearless") ? 0.22 : 0));
      if (x === t) { kill = r.kill * p1; any = r.any * p1; }
    });
    if (K.uses) v -= 0.12;
    return {v, kill, any, n: 3, need: u.ra};
  }
  const S = fpShotSpec(u, q.w, t, q.m, o), P = fpDiff(S.A, S.D);
  if (S.bl) { const any = 1 - P[0], im = fpHas(t, "Stoic") || fpHas(t, "Fearless"); return {v: any * ((t.pin || im ? 0 : t.done ? 0.13 : 0.25) + (t.es ? 0.06 : 0)), kill: 0, any, n: S.A.n, need: S.A.need, S}; }
  const r = fpOutcome(t, P, q.w, o && o.ammo ? 1 : 0);
  let v = r.kill * (t.leg ? 1.25 : 1) * (t.carry || t.flag ? 1.5 : 1) + r.wd / t.hp * 0.45 + r.sd * 0.06 + (K.supp && !t.pin ? 0.2 : 0) + (K.knock ? r.any * (1 - r.kill) * 0.08 : 0);
  if (K.uses) v -= 0.2;
  if (K.cont) v -= 0.1;
  return {v, kill: r.kill, any: r.any, wd: r.wd, n: S.A.n, need: S.A.need, S};
}

function fpStartAct(u) {
  const g = FP.g;
  g.act = {id: u.id, sh: [], lg: false, fr: null, ended: false, ft: null, so: false, n: 0};
  FP.sel = u.id;
}
function* fpDo(c) {
  const g = FP.g;
  g.n++;
  if (c.c === "pass") { fpLog(`${g.side ? "The AI passes" : "You pass"}.`, g.side); g.ta = 9; g.passed = true; return; }
  if (c.c === "end") { if (!g.act && c.id) { fpStartAct(fpUnit(c.id)); fpLog(`${fpNm(fpUnit(c.id))} holds.`, g.side); } if (g.act) g.act.ended = true; return; }
  const u = fpUnit(c.id);
  if (!u) return;
  if (!g.act) { fpStartAct(u); if (fpAI(u.side)) { yield fpPace(450); } }
  const A = g.act, ws = fpWs(u);
  A.n++;
  const use = k => { if (c.free) A.fr = k; else if (k === "shoot" && A.ft) A.ft = null; else A.sh.push(k); };
  if (c.c === "stand") {
    u.pin = false; A.sh.push("stand");
    fpLog(`${fpNm(u)} stands up.`, u.side);
    const L = fpFoeAt(u, u.c).filter(v => !v.pin && fpCanFight(v));
    if (L.length) { const e = yield* fpChoose(1 - u.side, L, `${fpNm(u)} stands up. Who attacks it?`, v => fpFightVal(v, u, {pinned: 1})); yield* fpAssault(e, u, {pinned: 1}); }
    yield fpPace(250);
  } else if (c.c === "crouch") {
    A.sh.push("crouch"); u.cr = true;
    if (fpPassHook) yield* fpPassHook(u, 0, [u.c], "crouch", {});
    fpLog(`${fpNm(u)} crouches.`, u.side);
    yield fpPace(250);
  } else if (c.c === "medic") {
    const t = fpUnit(c.t); A.sh.push("aux"); t.wd--; fpLog(`${fpNm(u)} treats ${fpNm(t)}: 1 wound removed.`, u.side); fpNote(`${fpNm(t)} is healed`, t.side, "✚");
    yield fpPace(300);
  } else if (c.c === "hand") {
    fpSpend(u.side, "O"); A.so = true; A.hand = c.t; fpLog(`Hand of Atriox: ${fpNm(u)} marks ${fpNm(fpUnit(c.t))}.`, u.side);
    yield fpPace(300);
  } else if (c.c === "nade") {
    const t = fpUnit(c.t);
    fpSpend(u.side, "O"); A.so = true;
    fpLog(`Unggoy Plasma Grenade Assault! by ${fpNm(u)}.`, u.side);
    yield* fpAssault(u, t, {w: {n: "Plasma Grenade Assault", cc: true, ap: 2, r: 0, k: "", K: {smash: 1, leth: 1}}, need: 4, nade: 1});
  } else if (c.c === "adv" || c.c === "sprint") {
    const kind = c.free ? "fadv" : c.c, D = fpDests(u, kind), e = D.get(c.to);
    if (!e) { if (fpAI(u.side)) A.ended = true; return; }
    if (u.c == null) {
      u.c = null; u.es = u.esm; u.wd = 0; u.ws.forEach(w => { w.used = 0; });
      fpLog(`${fpNm(u)} respawns at ${fpGrid(e.path[0])}.`, u.side);
      if (fpRespawnHook) yield* fpRespawnHook(u, e.r);
    }
    if (c.c === "sprint") A.lg = true; else use("adv");
    if (c.free) { fpSpend(u.side, "A"); fpLog(`Command Die: free Advance for ${fpNm(u)}.`, u.side); }
    if (!c.free) A.th = 0;
    yield* fpMove(u, e.path, kind);
  } else if (c.c === "shoot") {
    const w = ws[c.wi], t = c.t ? fpUnit(c.t) : null, long = c.m === "long";
    if (c.free) { A.fr = "shoot"; fpSpend(u.side, "S"); fpLog(`Command Die: free Shoot for ${fpNm(u)}.`, u.side); }
    else if (long) A.lg = true;
    else use("shoot");
    if (c.ammo) fpUseItem(u, "ammo");
    const first = !c.free && !long && !A.ftu;
    if (fpArea(w)) yield* fpExplode(u, w, c.cell);
    else yield* fpShoot(u, w, t, c.m, {add: c.add || 0, ammo: c.ammo});
    fpSpent(u);
    if (fpHas(u, "Fast Transition") && first && fpOn(u) && !u.pin) { A.ftu = true; A.ft = fpGuns(u).some(x => x.n !== w.n) ? w.n : null; }
  } else if (c.c === "aslt") {
    if (c.free) { A.fr = "aslt"; fpSpend(u.side, "F"); fpLog(`Command Die: free Assault for ${fpNm(u)}.`, u.side); } else A.lg = true;
    yield* fpAssault(u, fpUnit(c.t), {w: c.wi != null ? ws[c.wi] : null, add: c.add || 0, asked: !fpAI(u.side)});
  } else if (fpCmdHook) yield* fpCmdHook(c, u, A);
}
function fpAnyLeft(u) {
  const C = fpCan(u);
  if (fpFreeItems(u).length) return true;
  if (C.stand || C.crouch || C.adv || C.sprint || C.aslt || C.fadv || C.faslt || C.medic || C.nade || C.thr) return true;
  return (C.shoot || C.lshoot || C.fshoot) && fpShots(u).length > 0;
}

function* fpMain() {
  const g = FP.g;
  while (!g.over) {
    if (g.phase === "roll" && g.rec) yield* fpRecon();
    else if (g.phase === "recon") { yield* fpReconDo(); g.phase = "scout"; fpSave(); }
    else if (g.phase === "roll") {
      yield {k: "ask", side: 0, q: "", opts: [{t: "🎲 Roll to see who starts", v: 1, cls: "primary"}], ai: 1};
      let a, b, i = 0;
      do { a = fpRoll(8); b = fpRoll(8); const p = a, q = b; fpQ(`${i++ ? "Tie, roll again" : "Who starts?"} (blue you, red AI)`, () => [fpD8(p, 0, p > q), fpD8(q, 1, q > p)]); } while (a === b);
      g.first = a > b ? 0 : 1;
      fpLog(`Roll to start: you ${a}, AI ${b}. ${g.first ? "The AI takes" : "You take"} the first Turn.`, g.first);
      yield* fpDice(g.first ? "The AI starts" : "You start", "The starting player picks a zone, deploys first and takes the first Turn");
      g.phase = "zone";
    } else if (g.phase === "zone") {
      const v = yield {k: "ask", side: g.first, q: `Pick your deployment zone. Your side is always drawn in ${g.first ? "red" : "blue"}.`, opts: [{t: "The marked zone", v: 0, cls: "primary"}, {t: "The other zone", v: 1}], ai: () => fpRoll(2) - 1};
      if (v) { fpMirror(); g.z.reverse(); g.r.reverse(); g.sta.reverse(); g.obj.forEach(x => { if (x.s != null) x.s = 1 - x.s; }); }
      if (!FP.fast || PNP.rep) fpLog(g.first ? "The AI picked its zone." : "You picked your zone.", g.first);
      g.dep = g.first; g.phase = "deploy";
    } else if (g.phase === "deploy") {
      const s = g.dep;
      if (fpAI(s)) { fpAIDeploy(s); fpLog(`${s ? "The AI deploys" : "You deploy"}.`, s); yield fpPace(600); }
      else {
        let c;
        do {
          c = yield {k: "dep"  , side: s};
        } while (!c);
        fpLog(`${s ? "The AI deploys" : "You deploy"}.`, s);
      }
      if (s === g.first) g.dep = 1 - s; else g.phase = g.rfx && g.rfx.length ? "recon" : "scout";
      fpSave();
    } else if (g.phase === "scout") {
      for (const s of [g.first, 1 - g.first]) for (const u of fpSide(s)) {
        if (!fpHas(u, "Scout") || u.sc || !fpOn(u)) continue;
        u.sc = 1;
        const D = fpDests(u, "fadv"), L = [...D.keys()].filter(c => !fpFoeAt(u, c).length);
        if (!L.length) continue;
        const c = yield {k: "ask", side: s, at: u.c, q: `Scout: ${fpNm(u)} may move 1 cube before the game. Tap a cube, or stay.`, cells: L, opts: [{t: "Stay", v: -1}], ai: () => { const b = L.map(x => [x, fpPos(u, x)]).sort((p, q) => q[1] - p[1])[0]; return b[1] > fpPos(u, u.c) ? b[0] : -1; }};
        if (c >= 0) { fpLog(`${fpNm(u)} scouts to ${fpGrid(c)}.`, s); yield* fpMove(u, D.get(c).path, "scout"); }
      }
      g.phase = "round";
    } else if (g.phase === "round") yield* fpRound();
    else if (g.phase === "turn") yield* fpTurnStep();
    else if (g.phase === "end") yield* fpEnd();
    else return;
  }
  g.phase = "over"; g.act = null; FP.fx = null;
  const o = g.over;
  fpLog(`Game over. ${o.txt} ${o.w < 0 ? "It is a tie." : o.w ? "The AI wins." : "You win!"}`, o.w);
}
function* fpRound() {
  const g = FP.g;
  g.round++;
  fpLog(`Round ${g.round} begins. ${g.first ? "The AI takes" : "You take"} the first Turn.`);
  g.units.forEach(u => { u.done = false; if (g.round > 1 && fpOn(u) && u.es < u.esm) u.es++; });
  Object.assign(g, {turns: [0, 0], ta: 0, fin: null, side: g.first, act: null, sense: [], shr: [], mark: null, passed: false});
  if (fpRoundHook) yield* fpRoundHook();
  const T = [0, 1].map(s => fpSide(s).filter(fpOn).reduce((a, u) => a + fpNum(u, "Tactician"), 0));
  const fresh = [0, 1].map(s => { const n = Math.max(0, 2 + T[s] - g.keep[s].length); return Array.from({length: n}, () => FP_CF[fpRoll(6) - 1]); });
  g.cd = [0, 1].map(s => g.keep[s].concat(fresh[s]));
  g.keep = [[], []];
  const cap = L => L.map(f => FP_FACE[f][1]).join(", ");
  [0, 1].forEach(s => fpQ(s ? "The AI's Command Dice" : "Your Command Dice", () => fresh[s].map(f => fpCmdDie(f, s)), {who: s, res: cap(fresh[s])}));
  yield* fpDice(`Round ${g.round}: Command Dice`, "");
  [0, 1].forEach(s => fpLog(`${s ? "AI" : "Your"} Command Dice: ${cap(g.cd[s])}.`, s));
  for (const s of [g.first, 1 - g.first]) {
    if (!T[s]) continue;
    const L = yield {k: "ask", side: s, q: `Tactician (${T[s]}): pick up to ${T[s]} Command Dice to re-roll.`, dice: g.cd[s].slice(), max: T[s], ok: "🎲 Re-roll", no: "Keep all", ai: () => fpAIReroll(s, T[s])};
    if (!L || !L.length) continue;
    const old = L.map(i => g.cd[s][i]), nw = L.map(() => FP_CF[fpRoll(6) - 1]);
    L.forEach((i, j) => { g.cd[s][i] = nw[j]; });
    fpQ(`${s ? "The AI re-rolls" : "You re-roll"} ${L.length}`, () => nw.map(f => fpCmdDie(f, s)), {who: s, res: cap(nw)});
    yield* fpDice("Tactician re-roll", cap(nw));
    fpLog(`${s ? "The AI re-rolls" : "You re-roll"} ${cap(old)}: ${cap(nw)}.`, s);
  }
  g.phase = "turn";
  fpSave();
}
const fpLeft = s => fpSide(s).filter(u => !u.done).length;
function* fpTurnStep() {
  const g = FP.g, s = g.side;
  if (g.act) {
    const u = fpUnit(g.act.id), A = g.act;
    if (A.ended || !fpAnyLeft(u)) {
      if (A.hand) { const t = fpUnit(A.hand); if (fpOn(t)) { g.vp[s] = Math.max(0, g.vp[s] - 1); fpLog(`${fpNm(t)} survived Hand of Atriox: ${s ? "the AI loses" : "you lose"} 1 point.`, 1 - s); } }
      u.done = true; if (g.scn === 2) fpBallPoint(s); if (g.over) return; g.act = null; g.ta++; FP.sel = null;
      if (g.fin == null && !fpLeft(s)) g.fin = s;
      if (g.ta === 1 && g.turns[s] >= 1 && fpDie(s, "M") && fpLeft(s)) {
        const v = yield {k: "ask", side: s, dock: 1, q: "Spend +1 Model to activate a second model now?", opts: [{t: "+1 Activate another", v: 1, cls: "primary"}, {t: "No, end my Turn", v: 0}], ai: 1};
        if (v) { fpSpend(s, "M"); fpLog(`${s ? "The AI spends" : "You spend"} +1 Model.`, s); fpSave(); return; }
      }
      yield* fpFlip();
      return;
    }
  } else if (!fpLeft(s)) {
    if (!fpLeft(1 - s)) { g.phase = "end"; return; }
    yield* fpFlip();
    return;
  }
  const c = yield {k: "turn", side: s};
  if (!c) return;
  yield* fpDo(c);
  if (g.passed) { g.passed = false; yield* fpFlip(); }
  fpSave();
}
function* fpFlip() {
  const g = FP.g;
  g.turns[g.side]++; g.ta = 0; g.side = 1 - g.side; FP.sel = null;
  if (!fpLeft(0) && !fpLeft(1)) { g.phase = "end"; return; }
  if (fpLeft(g.side)) yield fpPace(300);
  fpSave();
}
function* fpEnd() {
  const g = FP.g;
  fpEndObj();
  if (g.over) return;
  const T = [0, 1].map(s => fpSide(s).filter(fpOn).reduce((a, u) => a + fpNum(u, "Tactician"), 0));
  let nf = g.fin == null ? g.first : g.fin;
  for (let i = 0; i < 12; i++) {
    const s = 1 - nf;
    if (!fpDie(s, "M")) break;
    const v = yield {k: "ask", side: s, dock: 1, q: "The AI goes first next Round. Spend +1 Model to take the first Turn instead?", opts: [{t: "+1 Go first", v: 1, cls: "primary"}, {t: "No", v: 0}], ai: () => pcErrH(`${g.eSeed}:st:${g.round}:${i}`) < 0.75 ? 1 : 0};
    if (!v) break;
    fpSpend(s, "M"); nf = s;
    fpLog(`${s ? "The AI spends" : "You spend"} +1 Model to go first next Round.`, s);
  }
  for (const s of [0, 1]) {
    const L = g.cd[s];
    if (T[s] && L.length) {
      const pick = yield {k: "ask", side: s, dock: 1, q: `Tactician (${T[s]}): keep up to ${T[s]} unused Command Dice for next Round?`, dice: L.slice(), max: T[s], ok: "Keep these", no: "Keep none", ai: () => L.map((f, i) => [f, i]).filter(q => "SADF".includes(q[0]) || (q[0] === "O" && ["snap"].includes(fpOrder(s)))).slice(0, T[s]).map(q => q[1])};
      g.keep[s] = (pick || []).map(i => L[i]);
      if (g.keep[s].length) fpLog(`${s ? "The AI keeps" : "You keep"} ${g.keep[s].map(f => FP_FACE[f][1]).join(", ")}.`, s);
    }
    g.cd[s] = [];
  }
  if (g.first0 == null) g.first0 = g.first;
  g.first = nf; g.phase = "round";
  if (FP.fast && g.round >= 40) g.over = {w: g.vp[0] === g.vp[1] ? -1 : g.vp[0] > g.vp[1] ? 0 : 1, txt: "Stopped after 40 Rounds."};
}
const fpCmdDie = (f, s) => ({kind: "hfc", face: FP_CF.indexOf(f), v: f, hit: true, dim: false, col: SK_DCOL[s]});

function fpAIVal(r, t) { return r.kill + r.wd / t.hp * 0.35; }
function fpAIAdd(S, t, w, n) {
  let best = 0, b0 = fpAIVal(fpOutcome(t, fpDiff(S.A, S.D), w), t);
  for (let k = 1; k <= n; k++) { const v = fpAIVal(fpOutcome(t, fpDiff({...S.A, n: S.A.n + k}, S.D), w), t); if (v - b0 >= 0.085 * k) best = k; }
  return best;
}
function fpAIDef(S, t, w, n) {
  if (S.bl) return 0;
  let best = 0, b0 = fpAIVal(fpOutcome(t, fpDiff(S.A, S.D), w), t);
  for (let k = 1; k <= n; k++) { const v = fpAIVal(fpOutcome(t, fpDiff(S.A, {...S.D, n: S.D.n + k}), w), t); if (b0 - v >= 0.07 * k) best = k; }
  return best;
}
function fpAIReroll(s, n) {
  const o = fpOrder(s), V = {S: 5, D: 4, A: 3.5, M: 3.2, F: 3, O: o === "snap" ? 3.4 : o ? 2.6 : 0};
  return FP.g.cd[s].map((f, i) => [V[f], i]).filter(q => q[0] < 3.1).sort((a, b) => a[0] - b[0]).slice(0, n).map(q => q[1]);
}
function fpAIDeploy(s) {
  const g = FP.g, Z = fpZone(s), foes = g.units.some(v => v.side !== s && fpOn(v));
  fpSide(s).slice().sort((a, b) => a.sp[0] - b.sp[0]).forEach(u => {
    const L = Z.filter(c => !fpFull(u, c)).map(c => ({c, v: (foes ? fpPos(u, c) : 0) - fpAt(c, s).length * 0.25 + g.H[c] * 0.1 - Math.hypot(fpX(c) - 3.5, fpY(c) - 3.5) * 0.05 + fpRnd() * 0.2})).sort((a, b) => b.v - a.v);
    if (L.length) u.c = L[0].c;
  });
}
function fpBestShot(u, c, o) {
  let b = null;
  fpGuns(u).forEach(w => {
    const M = fpModes(w, {adv: 1, stable: fpHas(u, "Stable")}).filter(m => (o && o.all) || m !== "long");
    M.forEach(m => fpFoes(u).forEach(t => {
      if (t.c === c || !fpShotOK(u, w, t.c, t, c)) return;
      const q = {w, m, t: t.id, cell: t.c, area: fpArea(w)}, r = fpShotVal(u, q, {c, cr: o && o.cr});
      if (!b || r.v > b.v) b = {...q, v: r.v};
    }));
  });
  return b;
}
function fpPathObj(u, path) {
  const g = FP.g, P = path.slice(0, -1);
  if (g.scn === 1 || g.scn === 4 || !P.length) return 0;
  if (u.flag) return P.some(c => fpRes(u.side).some(r => r.c === c)) ? 2 : 0;
  if (u.carry && u.carry.seed) return P.includes(g.sta[g.zi[u.side]]) ? 0.8 : 0;
  return !u.carry && P.some(c => !fpFoeAt(u, c).length && g.obj.some(o => fpCanTake(u, o, c))) ? (g.scn === 3 ? 1.1 : 0.5) : 0;
}
fpObjVal = (u, c) => {
  const g = FP.g, s = u.side, D = x => fpCheb(c, x), foe = fpFoeAt(u, c).length;
  if (g.scn === 1) return 0;
  if (g.scn === 4) {
    let b = -1;
    const tot = g.vpm.reduce((a, m) => a + m.v, 0);
    g.vpm.forEach(m => {
      const pals = g.units.filter(v => v !== u && v.side === s && v.c === m.c).length, k = m.v / tot * 1.6;
      b = Math.max(b, D(m.c) ? (pals ? 0 : 0.5 * k) - (pals ? 0.03 : 0.09) * D(m.c) : (pals ? 0.12 : 0.55 + 0.75 * k) * (foe ? 0.6 : 1));
    });
    return b;
  }
  const near = L => L.length ? Math.min(...L.map(D)) : 9;
  if (g.scn === 2) {
    const o = g.obj[0], h = o.by && fpUnit(o.by);
    if (!h) return (c === o.c && !foe ? 0.7 : 0) - 0.06 * D(o.c);
    if (h === u) return Math.min(4, near(fpFoes(u).map(f => f.c))) * 0.05;
    return h.side === s ? -0.015 * D(h.c) : -0.06 * D(h.c) + (c === h.c ? 0.25 : 0);
  }
  if (g.scn === 3) {
    const home = fpRes(s).map(r => r.c);
    if (u.flag) return (home.includes(c) ? 2 : 0) - 0.2 * near(home);
    const mine = g.obj.find(o => o.s === s), his = g.obj.find(o => o.s !== s), thief = mine.by && fpUnit(mine.by), T = fpSide(s), att = T.indexOf(u) < Math.ceil(T.length / 2);
    let v = 0;
    if (thief) v -= 0.09 * D(thief.c);
    else if (!att) v -= 0.02 * D(mine.c);
    if (!his.by) v += (c === his.c && !foe ? 1.3 : 0) - (att ? 0.13 : 0.02) * D(his.c);
    else if (his.by !== u.id) v -= 0.015 * D(fpUnit(his.by).c);
    return v;
  }
  const st = g.sta[g.zi[s]];
  if (u.carry) return (c === st ? 1 : 0) - 0.09 * D(st);
  const L = g.obj.filter(o => !o.by && o.c !== st).map(o => o.c);
  return (L.includes(c) && !foe ? 0.6 : 0) - 0.07 * near(L);
};
function fpTokVal(u, c) {
  const g = FP.g;
  if (u.c === c || (!g.it.length && !g.wm.length && !g.lw.length) || fpFoeAt(u, c).length) return 0;
  const cap = fpItemCap(u);
  let v = 0;
  g.it.forEach(i => { if (i.c === c) v = Math.max(v, u.items.length < cap ? 0.09 : 0.02); });
  const W = fpWeaponsAt(c);
  if (W.length) { const b = Math.max(...W.map(w => fpWVal(u, w.n))) - fpHeldVal(u); if (b > 0) v += Math.min(0.22, b); }
  return v;
}
function fpPos(u, c) {
  const g = FP.g, T = {...u, c, cr: false}, B = fpBr(u);
  let v = 0, thr = 0, opp = 0;
  const F = fpFoes(u).filter(f => f.c !== c);
  F.forEach(f => {
    let b = 0;
    if (fpFoeAt(f, f.c).length === 0 && !f.carry) fpGuns(f).forEach(w => {
      if (!fpShotOK(f, w, c, T, f.c)) return;
      const m = fpArea(w) ? "n" : w.K.long ? "long" : "n";
      if (fpArea(w)) { const n = w.K.frag || w.K.impl || 0, r = fpOutcome(T, fpDiff({n, need: 4, hs: 8}, {n: 3, need: u.sv}), w); b = Math.max(b, (r.kill + r.wd / u.hp * 0.4) * 0.8); return; }
      const S = fpShotSpec(f, w, T, m, {tc: c}), r = fpOutcome(T, fpDiff(S.A, S.D), w);
      b = Math.max(b, r.kill + r.wd / u.hp * 0.4 + r.sd * 0.04);
    });
    const d = fpCheb(c, f.c), rch = f.sp[0] + Math.max(0, Math.abs(g.H[c] - g.H[f.c]) - 1);
    if (d <= rch && fpCanFight(f)) b = Math.max(b, fpFightVal(f, T, {moved: 1}) * 0.6);
    thr += b * (f.done ? 0.45 : 0.75);
    if (d <= u.sp[0] && fpCanFight(u)) opp = Math.max(opp, fpFightVal(u, {...f}, {moved: 1}) * 0.45);
    v -= d * 0.012;
  });
  const s = fpBestShot(u, c, {all: 1});
  if (s) opp = Math.max(opp, s.v * 0.45);
  v += B.opp * opp * (1 + Math.min(1, g.round * 0.06)) - B.thr * thr * (g.scn === 1 ? 0.55 : 0.45) * Math.max(0.35, 1 - g.round * 0.07) + g.H[c] * 0.03 - fpAt(c, u.side).filter(x => x !== u).length * 0.05;
  if (!F.length) v -= Math.hypot(fpX(c) - 3.5, fpY(c) - 3.5) * 0.02;
  v += B.tok * fpTokVal(u, c);
  if (fpObjVal) v += B.obj * fpObjVal(u, c);
  return v;
}
function fpPlans(u) {
  const g = FP.g, B = fpBr(u), C = fpCan(u), out = [], P = new Map(), pos = c => { if (!P.has(c)) P.set(c, fpPos(u, c)); return P.get(c); };
  const add = (v, cmd, why) => out.push({v, cmd: {id: u.id, ...cmd}, why});
  const A = g.act, here = fpOn(u) ? pos(u.c) : 0;
  if (C.stand) { add(0.6, {c: "stand"}); return out; }
  const L = C.adv || C.sprint ? fpDests(u, "adv") : new Map(), canShoot = C.shoot && (!A || !A.ft), leftAfter = !A || !A.sh.length;
  const foeHere = fpOn(u) && fpFoeAt(u, u.c).length;
  const brk = foeHere ? Math.max(0, ...fpFoeAt(u, u.c).map(f => f.pin || !fpCanFight(f) ? 0 : fpFightVal(f, u, {}))) * 0.8 : 0;
  if (fpOn(u) || !L.size) add(here, {c: "end"});
  const melee = c => { const F = fpFoeAt(u, c); if (!fpCanFight(u)) return -1; const b = Math.max(...F.map(f => fpFightVal(u, f, {moved: 1}))), risk = Math.max(...F.map(f => { const k = fpBestCC(u, f, {moved: 1}).r.kill, sn = f.race === "spartan" && F.length === 1 && fpDie(f.side, "O") ? 0.12 : 0; return (fpCanFight(f) && !f.pin ? fpFightVal(f, u, {}) * (1 - k) * 0.55 : 0) + sn; })); return b * 1.05 - risk + (fpObjVal ? fpObjVal(u, c) : 0) - 0.05; };
  if (C.adv) L.forEach((e, c) => {
    if (fpFoeAt(u, c).length) { add(melee(c) - brk, {c: "adv", to: c}, "melee"); return; }
    let v = pos(c) - brk + fpPathObj(u, e.path);
    if (canShoot && leftAfter) { const s = fpBestShot(u, c); if (s) v += s.v * 0.95 - Math.max(0, s.v * 0.45) * 0.6; }
    else if (leftAfter && C.crouch) v += 0.03;
    add(v, {c: "adv", to: c});
  });
  if (C.sprint) fpDests(u, "sprint").forEach((e, c) => { if (L.has(c)) return; if (fpFoeAt(u, c).length) add(melee(c), {c: "sprint", to: c}, "melee"); else add(pos(c) + fpPathObj(u, e.path), {c: "sprint", to: c}); });
  const S = fpShots(u, {can: C}).map(q => ({q, r: fpShotVal(u, q)})).sort((a, b) => b.r.v - a.r.v);
  let bestMove = here;
  if (leftAfter && C.adv) L.forEach((e, c) => { if (!fpFoeAt(u, c).length) bestMove = Math.max(bestMove, pos(c)); });
  const paid = S.filter(x => !x.q.free), cmdOf = (x, free) => ({c: "shoot", wi: x.q.wi, m: x.q.m, t: x.q.t, cell: x.q.cell, free, ammo: fpItem(u, "ammo") && !x.q.area && x.q.m !== "blaze" && !x.q.w.K.lunge ? 1 : 0});
  paid.slice(0, 4).forEach(x => add(x.r.v + (x.q.m === "long" ? here : A && A.ft ? here : bestMove), cmdOf(x, 0), "shoot"));
  if (C.crouch) {
    const thr = (here < 0 ? 0.05 : 0.02) * B.hold;
    add(here + thr + (canShoot && leftAfter && S.length && !S[0].q.area && !S[0].q.w.K.lunge ? S[0].r.v * 1.12 : 0), {c: "crouch"});
  }
  if (C.aslt) fpFoeAt(u, u.c).forEach(f => add(fpFightVal(u, f, {}) * 1.05 + here, {c: "aslt", t: f.id}));
  if (C.medic) { const t = fpAt(u.c, u.side).filter(v => v !== u && v.wd)[0]; add(here + 0.2, {c: "medic", t: t.id}); }
  const top = Math.max(...out.map(p => p.v));
  if (C.nade) fpFoeAt(u, u.c).forEach(f => { const sp = fpFightSpec(u, f, {K: {smash: 1}, n: ""}, {need: 4}), r = fpOutcome(f, fpDiff(sp.A, sp.D), {cc: true, ap: 2, K: {leth: 1}}), v = r.kill * 1.2 + r.wd / f.hp * 0.5 + 0.2 - (u.wd + 2 >= u.hp ? 0.7 : 0.25); if (v > 0.15) add(top + v, {c: "nade", t: f.id}); });
  if (C.fshoot) { const x = S.filter(z => z.q.m !== "blaze" || !z.r.kill).map(z => z)[0]; if (x && x.r.v > (g.round > 1 || fpLeft(u.side) < 2 ? 0.12 : 0.17)) add(top + x.r.v - 0.05, cmdOf(x, 1)); }
  if (C.faslt) { const f = fpFoeAt(u, u.c).map(t => ({t, v: fpFightVal(u, t, {})})).sort((a, b) => b.v - a.v)[0]; if (f && f.v > 0.1) add(top + f.v - 0.03, {c: "aslt", t: f.t.id, free: 1}); }
  if (C.fadv && !foeHere) {
    const b0 = Math.max(here + (canShoot && S[0] ? S[0].r.v : 0), here);
    let bb = null;
    fpDests(u, "fadv").forEach((e, c) => {
      let v;
      if (fpFoeAt(u, c).length) v = melee(c) + 0.1;
      else { v = pos(c); if (canShoot) { const s = fpBestShot(u, c); if (s) v += s.v; } }
      if (!bb || v > bb.v) bb = {v, c};
    });
    if (bb && bb.v - b0 > 0.1) add(top + (bb.v - b0) - 0.08, {c: "adv", to: bb.c, free: 1});
  }
  if (C.hand) { const x = S[0]; if (x && x.r.kill > 0.45) add(top + 0.1, {c: "hand", t: x.q.t}); }
  fpPlanHook(u, C, add, top, here);
  if (C.thr) { const st = FP.g.sta[FP.g.zi[u.side]]; if (fpThrowCells(u).includes(st)) add(here + fpDist(3, u.ra, 8, 0).slice(2).reduce((a, b) => a + b, 0) * 0.95, {c: "throw", to: st}); }
  return out;
}
fpPlanHook = (u, C, add, top, here) => {
  const g = FP.g, A = g.act, I = fpFreeItems(u);
  if (!I.length || u.pin || !fpOn(u)) return;
  const spent = A && (A.lg || A.sh.length > 1), canShoot = C.shoot || C.lshoot || C.fshoot;
  I.forEach(k => {
    if (k === "over" && !u.os) add(top + 0.12, {c: "item", k});
    if (k === "camo" && !u.hid && spent && here < -0.04) add(top + 0.12, {c: "item", k});
    if (k === "wall" && spent && here < -0.06 && !g.bar[u.c]) add(top + 0.11, {c: "item", k});
    if (k === "shroud" && spent && here < -0.1) add(top + 0.1, {c: "item", k, to: u.c});
    if (k === "sensor" && !A && fpLeft(u.side) > 2 && !fpShots(u, {can: C}).length) add(top + 0.05, {c: "item", k});
    if (k === "thrust" && C.adv && A && !A.sh.length) add(top + 0.02, {c: "item", k});
    if (k === "quant" && C.adv && C.shoot && !fpShots(u, {can: C}).length && !fpFoeAt(u, u.c).length) add(top + 0.01, {c: "item", k});
    if (k === "back" && spent && !fpFoeAt(u, A.qt).length) { const v = fpPos(u, A.qt) - here; if (v > 0.04) add(top + v, {c: "item", k}); }
    if (k === "grap" && !fpFoeAt(u, u.c).length) {
      const S = canShoot ? fpBestShot(u, u.c) : null, b0 = here + (S ? S.v : 0);
      let b = null;
      fpDests(u, "fadv").forEach((e, c) => { if (fpFoeAt(u, c).length) return; const s = canShoot ? fpBestShot(u, c) : null, v = fpPos(u, c) + (s ? s.v : 0); if (!b || v > b.v) b = {v, c}; });
      if (b && b.v - b0 > 0.12) add(top + b.v - b0 - 0.05, {c: "item", k, to: b.c});
    }
  });
};
const FP_BR = [{thr: 0.3, opp: 0.5, obj: 0.8, tok: 0.6, hold: 0.5}, {thr: 0.5, opp: 0.5, obj: 1.4, tok: 1, hold: 1, look: 4, reps: 3, deep: 2, mix: 0.5}, {thr: 0.5, opp: 0.5, obj: 1.4, tok: 1, hold: 1, look: 4, reps: 2, deep: 1, mix: 0.5}];
const fpBr = u => FP_BR[FP.g.ai ? FP.g.ai[u.side] : 1];
function fpWorthNow(g, s) {
  const K = {1: 1, 2: 1, 3: 4, 4: 1.1, 5: 2.6}[g.scn];
  let v = (g.vp[s] - g.vp[1 - s]) * K;
  if (g.over) v += g.over.w === s ? 6 : g.over.w < 0 ? 0 : -6;
  g.units.forEach(u => {
    const m = u.side === s ? 1 : -1;
    let x = fpOn(u) ? 0.55 * (1 - u.wd / u.hp) + 0.06 * Math.min(3, u.es + (u.os || 0)) - (u.pin ? 0.12 : 0) + (u.done ? 0 : 0.12) + Math.min(0.3, u.items.length * 0.06 + (u.pk || []).length * 0.08) : 0;
    if (fpOn(u) && g.scn > 1) x += 0.5 * fpObjVal(u, u.c);
    v += m * x;
  });
  return v;
}
function fpLook(all, s) {
  const B = fpBr({side: s}), g0 = FP.g, seen = new Set(), C = [];
  for (const p of all) { const k = JSON.stringify(p.cmd); if (!seen.has(k)) { seen.add(k); C.push(p); } if (C.length >= B.look) break; }
  if (C.length < 2 || C[0].g - C[1].g > 0.8) return C[0].cmd;
  const old = {}, js = JSON.stringify({...g0, log: []});
  ["g", "gen", "pend", "ask", "budget", "sel", "auto", "fast", "nosave", "rq", "notes", "fx", "los"].forEach(k => { old[k] = FP[k]; });
  let best = {v: -1e9, cmd: C[0].cmd};
  try { C.forEach(p => {
    let t = 0;
    for (let n = 0; n < B.reps; n++) {
      const g = JSON.parse(js), R = pcRng((g0.eSeed + g0.n * 977 + n * 7919) >>> 0), kinds = g.it.filter(x => !x.up).map(x => x.k).concat(g.spare || []);
      g.rs = Math.floor(R() * 4294967295) >>> 0;
      kinds.sort(() => R() - 0.5);
      g.it.forEach(x => { if (!x.up) x.k = kinds.pop(); });
      if (g.spare) g.spare = kinds;
      Object.assign(FP, {g, look: {cmd: p.cmd}, auto: true, fast: true, nosave: true, budget: 0, pend: null, rq: [], notes: [], ask: null});
      const stop = g.turns[0] + g.turns[1] + B.deep, r0 = g.round;
      FP.gen = fpMain();
      let v, k = 0;
      while (k++ < 4000) {
        const r = FP.gen.next(v);
        v = undefined;
        if (r.done) break;
        const y = r.value;
        if (y.k === "ask") v = typeof y.ai === "function" ? y.ai() : y.ai;
        else if (y.k === "turn") { if (!FP.look.cmd && !g.act && (g.round !== r0 || g.turns[0] + g.turns[1] >= stop)) break; v = fpAIPick(); }
        FP.rq = [];
      }
      t += fpWorthNow(g, s);
    }
    const v = t / B.reps + p.g * B.mix;
    if (v > best.v) best = {v, cmd: p.cmd};
  }); } finally {
    FP.look = null;
    Object.assign(FP, old);
  }
  return best.cmd;
}
const fpE = k => pcErrH(`${FP.g.eSeed}:${FP.g.round}:${FP.g.side}:${FP.g.n}:${k}`);
function fpAIPick() {
  if (FP.look && FP.look.cmd) { const c = FP.look.cmd; FP.look.cmd = null; return c; }
  const g = FP.g, s = g.side, U = g.act ? [fpUnit(g.act.id)] : fpSide(s).filter(u => !u.done);
  const all = [];
  U.forEach(u => {
    const P = fpPlans(u), base = fpOn(u) ? fpPos(u, u.c) : -0.35, thr = fpOn(u) && !g.act ? Math.max(0, -base) * 0.3 : 0;
    P.forEach(p => all.push({...p, g: p.v - (g.act ? 0 : base) + (g.act ? 0 : thr)}));
  });
  if (!all.length) return {c: "pass"};
  all.sort((a, b) => b.g - a.g);
  let p = all[0];
  if (!FP.look && fpBr({side: s}).look && all.length > 1 && fpE("e") >= (g.err[s] || 0)) return fpLook(all, s);
  if (fpE("e") < (g.err[s] || 0) && all.length > 1) p = all[Math.min(all.length - 1, 1 + Math.floor(fpE("p") * Math.min(9, all.length - 1)))];
  return p.cmd;
}

const fpBtn = (k, t, d, cls) => `<button class="tbtn${cls ? " " + cls : ""}" data-fp="${k}"${d || ""}>${t}</button>`;
const fpWhy = t => t ? `<span class="sk-fwhy">${t}</span>` : "";
const fpF = n => (+n).toFixed(2);
const fpCx = c => FP_O + (fpX(c) + 0.5) * FP_S, fpCy = c => FP_O + (fpY(c) + 0.5) * FP_S;
function fpSlots() {
  const M = new Map();
  FP.g.units.filter(fpOn).forEach(u => { if (!M.has(u.c)) M.set(u.c, []); M.get(u.c).push(u); });
  const P = new Map();
  M.forEach((L, c) => {
    if (L.length === 1) { P.set(L[0].id, [fpCx(c), fpCy(c) - 0.1, 1.85]); return; }
    [0, 1].forEach(s => { const Q = L.filter(u => u.side === s), both = L.some(u => u.side !== s); Q.forEach((u, i) => P.set(u.id, [fpCx(c) + (Q.length === 1 ? (both && L.length === 2 ? (s ? 1.2 : -1.2) : 0) : i ? 1.4 : -1.4), fpCy(c) - 0.1 + (both ? (s ? -1.35 : 1.35) : 0), 1.35])); });
  });
  return P;
}
function fpPaint() {
  const g = FP.g, sig = g.H.join("") + JSON.stringify(g.E);
  if (FP.bg && FP.bgS === sig) return FP.bg;
  const Q = 24, n = FP_W * Q, cv = document.createElement("canvas"), x = cv.getContext("2d"), R = pcRng(7), S = FP_S * Q, O = FP_O * Q, Z = pcSharp();
  cv.width = cv.height = Math.round(n * Z); x.scale(Z, Z);
  const fr = x.createLinearGradient(0, 0, n, n);
  fr.addColorStop(0, "#31424f"); fr.addColorStop(0.5, "#17222b"); fr.addColorStop(1, "#0a1117");
  x.fillStyle = fr; x.fillRect(0, 0, n, n);
  for (let i = 0; i < 900; i++) { x.fillStyle = R() < 0.5 ? "rgba(255,255,255,.035)" : "rgba(0,0,0,.12)"; x.fillRect(R() * n, R() * n, 10 + R() * 60, 1); }
  x.strokeStyle = "rgba(0,0,0,.55)"; x.lineWidth = 2;
  for (let i = 0; i <= 8; i++) { const a = O + i * S; x.beginPath(); x.moveTo(a, 0); x.lineTo(a, O); x.moveTo(a, n - O); x.lineTo(a, n); x.moveTo(0, a); x.lineTo(O, a); x.moveTo(n - O, a); x.lineTo(n, a); x.stroke(); }
  x.strokeStyle = "#5f7887"; x.lineWidth = 3; x.strokeRect(1.5, 1.5, n - 3, n - 3);
  const gr = x.createLinearGradient(O, O, n - O, n - O);
  gr.addColorStop(0, "#7f8a46"); gr.addColorStop(0.5, "#8d8246"); gr.addColorStop(1, "#616b38");
  x.fillStyle = gr; x.fillRect(O, O, S * 8, S * 8);
  x.save(); x.beginPath(); x.rect(O, O, S * 8, S * 8); x.clip();
  const col = ["#8a7a3e", "#4f5c30", "#6b5a34", "#8f8a55", "#49502b", "#77603a"];
  for (let i = 0; i < 460; i++) { x.globalAlpha = 0.05 + R() * 0.12; x.fillStyle = col[Math.floor(R() * 6)]; x.beginPath(); x.ellipse(O + R() * S * 8, O + R() * S * 8, 12 + R() * 80, 8 + R() * 46, R() * 3, 0, 7); x.fill(); }
  for (let k = 0; k < 3; k++) { let a = O, b = O + S * (1.2 + k * 2.7) + R() * S, d = R() - 0.5; x.globalAlpha = 1; x.beginPath(); x.moveTo(a, b); while (a < O + S * 8) { d = Math.max(-0.8, Math.min(0.8, d + R() * 0.5 - 0.25)); a += 24; b += Math.sin(d) * 24; x.lineTo(a, b); } x.lineJoin = x.lineCap = "round"; x.strokeStyle = "rgba(150,122,78,.2)"; x.lineWidth = 58; x.stroke(); x.strokeStyle = "rgba(186,156,104,.22)"; x.lineWidth = 34; x.stroke(); }
  for (let i = 0; i < 9; i++) { const a = O + R() * S * 8, b = O + R() * S * 8, q = 22 + R() * 34, e = x.createRadialGradient(a, b, 0, a, b, q); e.addColorStop(0, "rgba(22,18,12,.6)"); e.addColorStop(0.5, "rgba(34,28,18,.32)"); e.addColorStop(1, "rgba(34,28,18,0)"); x.globalAlpha = 1; x.fillStyle = e; x.beginPath(); x.arc(a, b, q, 0, 7); x.fill(); }
  for (let i = 0; i < 5200; i++) { x.globalAlpha = 0.12 + R() * 0.3; x.fillStyle = R() < 0.5 ? "#3c3a20" : "#b3a668"; const q = 1 + R() * 2.4; x.fillRect(O + R() * S * 8, O + R() * S * 8, q, q); }
  for (let i = 0; i < 150; i++) { const a = O + R() * S * 8, b = O + R() * S * 8, q = 2 + R() * 6; x.globalAlpha = 0.5; x.fillStyle = "#33311c"; x.beginPath(); x.ellipse(a + 1.5, b + 2, q, q * 0.7, 0, 0, 7); x.fill(); x.globalAlpha = 0.85; x.fillStyle = R() < 0.5 ? "#8d8a72" : "#716c50"; x.beginPath(); x.ellipse(a, b, q, q * 0.7, R(), 0, 7); x.fill(); }
  for (let i = 0; i < 210; i++) { const a = O + R() * S * 8, b = O + R() * S * 8; x.globalAlpha = 0.55; x.strokeStyle = R() < 0.6 ? "#4d6a2c" : "#7d8d3a"; x.lineWidth = 1.4; for (let k = 0; k < 5; k++) { x.beginPath(); x.moveTo(a + k * 2 - 5, b); x.quadraticCurveTo(a + k * 2.6 - 6, b - 6, a + (k - 2) * 4, b - 8 - R() * 6); x.stroke(); } }
  x.restore();
  x.globalAlpha = 1;
  x.strokeStyle = "rgba(235,248,240,.42)"; x.lineWidth = 1.5;
  for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(O + i * S, O); x.lineTo(O + i * S, O + 8 * S); x.moveTo(O, O + i * S); x.lineTo(O + 8 * S, O + i * S); x.stroke(); }
  const H = (a, b) => { const c = fpCell(a, b); return c < 0 ? 0 : g.H[c]; };
  for (let lv = 1; lv <= 3; lv++) {
    x.save(); x.shadowColor = "rgba(0,0,0,.75)"; x.shadowBlur = (16) * Z; x.shadowOffsetX = (7) * Z; x.shadowOffsetY = (9) * Z; x.fillStyle = "#222b33"; x.beginPath();
    for (let c = 0; c < 64; c++) if (g.H[c] >= lv) x.rect(O + fpX(c) * S, O + fpY(c) * S, S, S);
    x.fill(); x.restore();
    for (let c = 0; c < 64; c++) if (g.H[c] === lv) {
      const a = O + fpX(c) * S, b = O + fpY(c) * S, r = pcRng(c * 31 + lv), tw = lv > 1;
      const q = x.createLinearGradient(a, b, a + S, b + S);
      q.addColorStop(0, tw ? "#a9b4bd" : "#7f8d97"); q.addColorStop(1, tw ? "#7e8b96" : "#5c6a75");
      x.fillStyle = q; x.fillRect(a, b, S, S);
      x.save(); x.beginPath(); x.rect(a, b, S, S); x.clip();
      for (let i = 0; i < 26; i++) { x.globalAlpha = 0.08 + r() * 0.14; x.fillStyle = r() < 0.5 ? "#2c363e" : "#dfe7ec"; x.fillRect(a + r() * S, b + r() * S, 4 + r() * 34, 1 + r() * 3); }
      x.globalAlpha = 0.4; x.strokeStyle = "#2b353d"; x.lineWidth = 2;
      if (tw) { x.strokeRect(a + S * 0.17, b + S * 0.17, S * 0.66, S * 0.66); x.beginPath(); [[0.17, 0.17, 0, 0], [0.83, 0.17, 1, 0], [0.17, 0.83, 0, 1], [0.83, 0.83, 1, 1]].forEach(k => { x.moveTo(a + S * k[0], b + S * k[1]); x.lineTo(a + S * k[2], b + S * k[3]); }); x.stroke(); }
      else for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(a + i * S / 6, b); x.lineTo(a + i * S / 6, b + S); x.stroke(); }
      x.restore();
      [[0, -1, a, b, S, 0], [0, 1, a, b + S, S, 0], [-1, 0, a, b, 0, S], [1, 0, a + S, b, 0, S]].forEach(([dx, dy, px, py, w, h]) => {
        if (H(fpX(c) + dx, fpY(c) + dy) === lv) return;
        const lit = dx < 0 || dy < 0, t = 7;
        x.fillStyle = lit ? "#d3dde4" : "#36424b";
        x.fillRect(dx > 0 ? px - t : px, dy > 0 ? py - t : py, w || t, h || t);
        if (tw) { x.save(); x.beginPath(); x.rect(dx > 0 ? px - t * 2.2 : dx < 0 ? px + t : px, dy > 0 ? py - t * 2.2 : dy < 0 ? py + t : py, w || t * 1.2, h || t * 1.2); x.clip(); x.fillStyle = "#d99a1f"; x.fillRect(a, b, S, S); x.strokeStyle = "#1f1a10"; x.lineWidth = 6; for (let i = -S; i < S * 2; i += 17) { x.beginPath(); x.moveTo(a + i, b); x.lineTo(a + i + S, b + S); x.stroke(); } x.restore(); }
      });
      x.fillStyle = "rgba(8,14,20,.82)"; x.font = `700 ${S * 0.17}px Barlow Condensed, sans-serif`; x.textAlign = "right"; x.textBaseline = "bottom"; x.fillText(`LEVEL ${lv + 1}`, a + S - (tw ? S * 0.17 : 18), b + S - (tw ? S * 0.16 : 16));
    }
  }
  for (let c = 0; c < 64; c++) if (g.H[c] > 1) {
    const a = O + fpX(c) * S, b = O + fpY(c) * S;
    [[0.2, 0.2], [0.8, 0.2]].forEach(k => { const u = a + S * k[0], v = b + S * k[1], e = x.createRadialGradient(u, v, 0, u, v, 15); e.addColorStop(0, "rgba(170,245,255,.95)"); e.addColorStop(0.22, "rgba(80,215,255,.7)"); e.addColorStop(1, "rgba(60,190,255,0)"); x.fillStyle = e; x.fillRect(u - 15, v - 15, 30, 30); });
  }
  const li = x.createLinearGradient(O, O, n - O, n - O);
  li.addColorStop(0, "rgba(255,244,200,.2)"); li.addColorStop(0.5, "rgba(255,244,200,0)"); li.addColorStop(1, "rgba(8,20,46,.3)");
  x.fillStyle = li; x.fillRect(O, O, S * 8, S * 8);
  [[14, 0.16], [8, 0.3], [3, 1]].forEach(k => { x.strokeStyle = `rgba(110,226,255,${k[1]})`; x.lineWidth = k[0]; x.strokeRect(O - 3, O - 3, S * 8 + 6, S * 8 + 6); });
  Object.entries(g.E).forEach(([k, t]) => {
    const [d, a, b] = k.split(":"), px = O + a * S, py = O + b * S, L = S * 0.9, m = S * 0.05, th = t === 2 ? 15 : 11, v = d === "v";
    x.save(); x.shadowColor = "rgba(0,0,0,.7)"; x.shadowBlur = (t === 2 ? 14 : 7) * Z; x.shadowOffsetX = (t === 2 ? 8 : 3) * Z; x.shadowOffsetY = (t === 2 ? 10 : 4) * Z;
    x.fillStyle = t === 2 ? "#4b6450" : "#b88a34"; x.fillRect(v ? px - th / 2 : px + m, v ? py + m : py - th / 2, v ? th : L, v ? L : th); x.restore();
    x.fillStyle = t === 2 ? "#8fb096" : "#e6c274"; x.fillRect(v ? px - th / 2 : px + m, v ? py + m : py - th / 2, v ? 4 : L, v ? L : 4);
    x.fillStyle = t === 2 ? "#26352a" : "#4a3714"; for (let i = 0; i <= 4; i++) x.fillRect(v ? px - th / 2 : px + m + (L - 5) * i / 4, v ? py + m + (L - 5) * i / 4 : py - th / 2, v ? th : 5, v ? 5 : th);
  });
  x.fillStyle = "#d9f3ff"; x.font = `700 ${O * 0.42}px Barlow Condensed, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle";
  for (let i = 0; i < 8; i++) { x.fillText("ABCDEFGH"[i], O + (i + 0.5) * S, n - O * 0.15); x.fillText(String(i + 1), O * 0.15, O + (i + 0.5) * S); }
  FP.bgS = sig;
  return FP.bg = cv.toDataURL("image/jpeg", 0.88);
}
function fpTokSvg(u, p, cls) {
  const [x, y, r] = p, id = `fpc${u.id}`, n = u.esm + (u.os || 0), hp = u.hp - u.wd, lit = [];
  for (let i = 0; i < n; i++) { const a = (-90 - (n - 1) * 13 + i * 26) * Math.PI / 180; lit.push(`<circle cx="${fpF(Math.cos(a) * (r + 0.42))}" cy="${fpF(Math.sin(a) * (r + 0.42))}" r=".34" class="fp-sh${i < u.es + (u.os || 0) ? " on" : ""}"/>`); }
  const bw = r * 1.7, hb = `<rect x="${fpF(-bw / 2)}" y="${fpF(r + 0.12)}" width="${fpF(bw)}" height=".42" rx=".12" class="fp-hpb"/><rect x="${fpF(-bw / 2)}" y="${fpF(r + 0.12)}" width="${fpF(bw * Math.max(0, hp) / u.hp)}" height=".42" rx=".12" class="fp-hp${hp <= u.hp / 3 ? " low" : hp < u.hp ? " mid" : ""}"/>`;
  const st = (u.pin ? "⬇" : "") + (u.cr ? "⌄" : "") + (u.hid ? "👁" : "") + fpCarryI(u);
  return `<g class="fp-u s${u.side} ${cls || ""}${FP.sel === u.id ? " sel" : ""}${u.pin ? " pin" : ""}" transform="translate(${fpF(x)} ${fpF(y)})" data-u="${u.id}"><clipPath id="${id}"><circle r="${fpF(r - 0.12)}"/></clipPath><ellipse cx=".25" cy=".35" rx="${fpF(r + 0.1)}" ry="${fpF(r + 0.1)}" class="fp-shd"/><circle r="${r}" class="fp-base"/><circle r="${fpF(r + 0.34)}" class="fp-halo"/>${u.img ? `<g clip-path="url(#${id})"><image href="${esc(u.img)}" x="${fpF(-r * 1.25)}" y="${fpF(-r * 1.12)}" width="${fpF(r * 2.5)}" height="${fpF(r * 3)}" preserveAspectRatio="xMidYMin slice"/></g>` : `<text class="fp-ini" y=".5">${esc(u.lb.slice(0, 2))}</text>`}<circle r="${r}" class="fp-ring"/>${lit.join("")}${hb}${st ? `<g transform="translate(${fpF(r * 0.78)} ${fpF(r * 0.45)})"><g class="fp-z"><circle r=".6" class="fp-stb${u.pin ? " p" : ""}"/><text class="fp-stt" y=".3">${[...st].slice(0, 2).join("")}</text></g></g>` : ""}</g>`;
}
function fpLabels(K) {
  const g = FP.g, B = [], f = 0.82;
  return g.units.filter(fpOn).sort((a, b) => (b.id === FP.sel) - (a.id === FP.sel)).map(u => {
    const [x, y, r] = FP.sl.get(u.id), w = u.lb.length * 0.44 * f + 0.75, h = f * 1.3, p = pcSpot(B, x, y - r - 0.5, y + r + 0.35, w * K, h * K, FP_W, FP_W);
    return `<g class="pc-lb fp-nm s${u.side} ${fpUcls(u)}${u.id === FP.sel ? " on" : ""}" style="transform:translate(${fpF(p.x)}px,${fpF(p.y)}px) scale(var(--lz,1))"><rect x="${fpF(-w / 2)}" y="${fpF(-h / 2)}" width="${fpF(w)}" height="${fpF(h)}" rx=".28"/><text y="${fpF(f * 0.35)}" font-size="${f}">${esc(u.lb)}</text></g>`;
  }).join("");
}
const fpCarryI = u => u.flag ? "⚑" : u.carry ? u.carry.ball ? "💀" : "⬢" : "";
function fpUcls(u) {
  const g = FP.g;
  if (g.phase !== "turn") return "";
  if (g.act && g.act.id === u.id) return "act";
  if (u.done) return "done";
  return u.side === fpMe() && g.side === u.side && FP.ask && FP.ask.k === "turn" && !g.act ? "todo" : "";
}
function fpSel() { const u = FP.sel && fpUnit(FP.sel); return u || null; }
function fpMyTurn() { return !!(FP.g && FP.ask && FP.ask.k === "turn" && FP.g.side === fpMe() && !FP.auto); }
function fpModeCells() {
  const u = fpSel();
  if (!u || !fpMyTurn() || !FP_MV.includes(FP.mode)) return FP_PT.includes(FP.mode) && fpSel() && fpMyTurn() ? new Map((FP.mode === "throw" ? fpThrowCells : fpShroudCells)(fpSel()).map(c => [c, {path: []}])) : null;
  return fpDests(u, FP.mode === "grap" ? "fadv" : FP.mode);
}
function fpOverSvg() {
  const g = FP.g, o = [], u = fpSel(), box = (c, cls) => `<rect x="${fpCx(c) - 2.85}" y="${fpCy(c) - 2.85}" width="5.7" height="5.7" rx=".5" class="${cls}"/>`;
  const D = fpModeCells();
  if (D) D.forEach((e, c) => o.push(box(c, `fp-rch${fpFoeAt(u, c).length ? " foe" : ""}${FP.to === c ? " on" : ""}`)));
  if (D && FP.to != null && D.get(FP.to)) { const e = D.get(FP.to), P = (u.c == null ? [] : [u.c]).concat(e.path.filter(c => c !== u.c)); if (P.length > 1) o.push(`<polyline points="${P.map(c => `${fpCx(c)},${fpCy(c)}`).join(" ")}" class="fp-way"/>`); }
  if (FP.ask && FP.ask.cells) FP.ask.cells.forEach(c => o.push(box(c, "fp-rch")));
  if (["zone", "roll", "deploy"].includes(g.phase)) [0, 1].forEach(s => fpZone(s).forEach(c => o.push(`<rect x="${fpCx(c) - 3}" y="${fpCy(c) - 3}" width="6" height="6" class="fp-zone z${s}"/>`)));
  if (fpMyTurn() && FP.mode === "shoot" && u) {
    const L = fpShots(u), T = [...new Set(L.map(q => q.t))];
    T.forEach(id => { const t = fpUnit(id), b = Math.max(...L.filter(q => q.t === id && q.m !== "blaze").map(q => fpShotVal(u, q).any), 0), p = FP.sl.get(id); o.push(`<circle cx="${fpF(p[0])}" cy="${fpF(p[1])}" r="${p[2] + 0.55}" class="fp-tgt${FP.tgt === id ? " on" : ""}"/><text x="${fpF(p[0])}" y="${fpF(p[1] - p[2] - 0.95)}" class="fp-odd">${fpPct(b)}</text>`); });
  }
  const f = FP.fx;
  if (f) {
    const p = (f.id && FP.sl.get(f.id)) || [fpCx(f.a), fpCy(f.a)], q = (f.t && FP.sl.get(f.t)) || [fpCx(f.b), fpCy(f.b)];
    if (f.boom) o.push(`<circle cx="${fpCx(f.b)}" cy="${fpCy(f.b)}" r="2.9" class="fp-boom"/><circle cx="${fpCx(f.b)}" cy="${fpCy(f.b)}" r="1.5" class="fp-boom in"/>`);
    else if (f.arc) o.push(`<path d="M${fpF(p[0])},${fpF(p[1])} Q${fpF((p[0] + q[0]) / 2)},${fpF((p[1] + q[1]) / 2 - 6)} ${fpF(q[0])},${fpF(q[1])}" class="fp-fx s${f.s}"/>`);
    else o.push(`<line x1="${fpF(p[0])}" y1="${fpF(p[1])}" x2="${fpF(q[0])}" y2="${fpF(q[1])}" class="fp-fx s${f.s}${f.cc ? " cc" : ""}"/>${f.cc ? "" : `<line x1="${fpF(p[0])}" y1="${fpF(p[1])}" x2="${fpF(q[0])}" y2="${fpF(q[1])}" class="pc-tr s${f.s}"/>`}<circle cx="${fpF(q[0])}" cy="${fpF(q[1])}" r="2" class="pc-hit"/>`);
  }
  return o.join("");
}
function fpSvg() {
  const g = FP.g, W = FP_W, o = [`<image href="${fpPaint()}" x="0" y="0" width="${W}" height="${W}"/>`];
  [0, 1].forEach(s => fpRes(s).forEach(r => { const x = fpCx(r.c), y = fpCy(r.c), a = {t: 180, b: 0, l: 90, r: -90}[r.s], [px, py] = r.s === "t" ? [x, FP_O - 1.15] : r.s === "b" ? [x, W - FP_O + 1.15] : r.s === "l" ? [FP_O - 1.15, y] : [W - FP_O + 1.15, y]; o.push(`<g transform="translate(${px} ${py})" class="fp-res s${s}"><path d="M0,-1 L1.9,.7 L-1.9,.7 Z" transform="rotate(${a})"/><text y=".42">R</text></g>`); }));
  o.push(fpObjSvg(), fpItemSvg());
  FP.sl = fpSlots();
  const ov = fpOverSvg();
  o.push(`<g class="fp-low">${ov}</g>`);
  g.units.filter(fpOn).sort((a, b) => (a.id === FP.sel) - (b.id === FP.sel)).forEach(u => o.push(fpTokSvg(u, FP.sl.get(u.id), fpUcls(u))));
  const K = pcLz(document.getElementById("fpSvg"), 0.82, 14.5, W);
  o.push(fpLabels(K));
  if (FP.drag && FP.drag.pv) o.push(`<circle cx="${fpF(FP.drag.pv.x)}" cy="${fpF(FP.drag.pv.y)}" r="1.8" class="fp-ghost"/>`);
  return `<svg id="fpSvg" style="--lz:${K.toFixed(3)}" viewBox="${pcVB(FP, W, W)}" preserveAspectRatio="${pcPar()}" xmlns="http://www.w3.org/2000/svg">${o.join("")}</svg>`;
}
const fpDiceTog = (L, sel, k) => L.map((f, i) => `<button class="fp-cd${sel.includes(i) ? " on" : ""}" data-fp="${k}" data-i="${i}" aria-pressed="${sel.includes(i)}" title="${FP_FACE[f][1]}"><b>${FP_FACE[f][0]}</b><small>${FP_FACE[f][1]}</small></button>`).join("");
function fpFloatSpec() {
  const g = FP.g, C = {x: FP_W / 2, y: FP_W / 2, r: 0}, a = FP.ask;
  if (g.phase === "over") return {...C, h: fpWhy(`<b>${g.over.w < 0 ? "A tie." : pcWinT(g, g.over.w, "The AI wins.")}</b> ${esc(pcNar(g, g.over.txt))}`) + fpBtn("newgame", "↺ New game", "", "primary") + fpBtn("close", "⏏ Exit")};
  if (!a || FP.auto) return null;
  if (a.k === "dep") {
    const L = fpSide(fpMe()).filter(u => !fpOn(u) && fpZone(fpMe()).some(c => !fpFull(u, c))), u = fpSel() && fpSel().side === fpMe() ? fpSel() : L[0];
    if (!L.length) return {...C, h: fpWhy("Drag or tap to move your models, then start.") + fpBtn("depdone", "✓ Deployment done", "", "primary")};
    return {...C, h: fpWhy(`Tap a ${fpMe() ? "red" : "blue"} cube to place ${esc(fpNm(u && !fpOn(u) ? u : L[0]))}. ${L.length} left. At most 2 per cube.`)};
  }
  if (a.k === "ask") {
    const at = a.at != null && !a.dock ? {x: fpCx(a.at), y: fpCy(a.at), r: a.cells ? 9 : 3} : g.phase === "roll" || g.phase === "zone" ? C : {dock: 1};
    if (a.dice) return {dock: 1, h: fpWhy(esc(pcPr(g, a.q))) + fpDiceTog(a.dice, FP.tog, "tog") + fpBtn("togok", `${a.ok}${FP.tog.length ? ` ${FP.tog.length}` : ""}`, FP.tog.length ? "" : " disabled", "primary") + fpBtn("togno", a.no)};
    return {...at, h: fpWhy(esc(pcPr(g, a.q))) + (a.opts || []).map((o, i) => fpBtn("ans", pcPr(g, o.t), ` data-i="${i}"`, o.cls)).join("")};
  }
  if (!fpMyTurn()) return null;
  const u = fpSel(), my = u && u.side === fpMe() && !u.done && (!g.act || g.act.id === u.id), ps = !g.act && fpLeft(fpMe()) < fpLeft(1 - fpMe()) ? fpBtn("pass", "Pass") : "";
  if (!my) {
    const out = fpSide(fpMe()).filter(x => !x.done && !fpOn(x));
    return {dock: 1, h: fpWhy("Your Turn. Tap a glowing model to activate it.") + out.map(x => fpBtn("sel", `↩ Respawn ${esc(fpNm(x))}`, ` data-u="${x.id}"`)).join("") + ps};
  }
  const K = fpCan(u), at = fpOn(u) ? {x: FP.sl.get(u.id)[0], y: FP.sl.get(u.id)[1], r: FP.sl.get(u.id)[2] + 1.6} : {dock: 1};
  if (FP.mode === "throw") return {...at, h: fpWhy("Tap a lit cube to throw the Power Seed there. It needs 2 successes on 3 dice, or it Scatters.") + fpBtn("mx", "✕ Back")};
  if (FP.mode === "shroud") return {...at, h: fpWhy("Tap a lit cube for the Shroud Screen. It blocks sight into, out of and through it this Round.") + fpBtn("mx", "✕ Back")};
  if (FP_MV.includes(FP.mode)) {
    const D = fpModeCells(), nm = {adv: fpOn(u) ? "Advance" : "Respawn", sprint: "Sprint", fadv: "free Advance", grap: "Grapple"}[FP.mode], pull = FP.mode === "grap" ? fpGrabs(u).map(q => fpBtn("grab", `🪝 Pull in ${esc(q.t)}`, ` data-c="${q.c}" data-w="${q.w}" data-i="${q.i}"`)).join("") : "";
    if (FP.to == null || !D.has(FP.to)) return {...at, h: pull + fpWhy(D.size ? `Tap a lit cube to ${nm.toLowerCase()} there.` : "There is nowhere to go.") + fpBtn("mx", "✕ Back")};
    const F = fpFoeAt(u, FP.to), B = fpOn(u) && FP.to !== u.c ? fpFoeAt(u, u.c).filter(v => !v.pin) : [], bits = [];
    if (B.length) bits.push(`${esc(fpNm(B[0]))} gets a free Assault as you leave.`);
    if (F.length) { const b = fpCanFight(u) ? fpBestCC(u, F[0], {moved: 1}) : null; bits.push(b ? `Starts an Assault on ${F.map(f => esc(fpNm(f))).join(" or ")}: ${fpPct(b.r.kill)} to kill with ${esc(b.w.n)}.` : "You cannot fight there."); }
    const n = fpDn(fpMe(), "D");
    return {x: fpCx(FP.to), y: fpCy(FP.to), r: 3, h: fpWhy(bits.join(" ")) + fpBtn("mgo", `✓ ${nm[0].toUpperCase() + nm.slice(1)}${F.length ? " and fight" : ""}`, "", "primary") + fpBtn("mx", "✕")};
  }
  if (FP.mode === "shoot") {
    const L = fpShots(u), free = !K.shoot && !K.lshoot, n = fpDn(fpMe(), "D");
    if (!FP.tgt) return {...at, h: fpWhy(L.length ? `${free ? "Free Shoot: " : ""}Tap a ringed enemy. The number is the chance to hit.` : "No enemy is in range and in sight.") + fpBtn("mx", "✕ Back")};
    const t = fpUnit(FP.tgt), tp = FP.sl.get(t.id), Q = L.filter(q => q.t === t.id);
    const am = fpItem(u, "ammo") && Q.some(q => !q.area && q.m !== "blaze" && !q.w.K.lunge), add = (n ? fpBtn("add", `${FP_FACE.D[0]} Extra dice: ${FP.add} of ${n}`, "", FP.add ? "on" : "") : "") + (am ? fpBtn("ammo", `${FP.ammo ? "☑" : "☐"} Explosive Ammo: +1 die, Lethal`, "", FP.ammo ? "on" : "") : "");
    return {x: tp[0], y: tp[1], r: tp[2] + 1.6, col: 1, h: fpWhy(`${esc(fpNm(u))} at ${esc(fpNm(t))}, range ${fpRange(u.c, t.c)}${fpLos(u.c, t.c) === 2 ? ", Clear Shot" : fpSee(u.c, t.c) ? ", partly hidden" : ", out of sight"}`) + Q.map(q => { const r = fpShotVal(u, q, {add: q.area ? 0 : FP.add, ammo: am && FP.ammo && !q.area && q.m !== "blaze" && !q.w.K.lunge ? 1 : 0}); return fpBtn("fire", `${q.m === "blaze" ? "🔥 Blaze Away" : `${FP_FACE.S[0]} ${esc(q.w.n)}`}${q.m === "long" && q.w.K.scope ? " (scoped, long)" : q.m === "long" ? " (long)" : ""}${q.free ? " · free" : ""} <small>${q.area ? `${q.w.K.uses ? `${q.w.K.uses - q.w.used} left, ` : ""}area` : `${r.n} dice, ${r.need}+`} · ${q.m === "blaze" ? `${fpPct(r.any)} pin` : `${fpPct(r.any)} hit, ${fpPct(r.kill)} kill`}</small>`, ` data-w="${q.wi}" data-m="${q.m}" data-free="${q.free ? 1 : 0}"`); }).join("") + add + fpBtn("mt", "✕ Other target")};
  }
  if (FP.mode === "aslt" || FP.mode === "faslt" || FP.mode === "nade" || FP.mode === "medic" || FP.mode === "hand") {
    const L = FP.mode === "medic" ? fpAt(u.c, u.side).filter(v => v !== u && v.wd) : FP.mode === "hand" ? fpFoes(u) : fpFoeAt(u, u.c), n = fpDn(fpMe(), "D");
    return {...at, col: 1, h: (FP.mode === "aslt" || FP.mode === "faslt" ? L.map(t => fpCC(u).map(w => { const S = fpFightSpec(u, t, w, {add: FP.add}), r = fpOutcome(t, fpDiff(S.A, S.D), w); return fpBtn("agot", `⚔ ${esc(fpNm(t))} with ${esc(w.n)} <small>${S.A.n} dice, ${S.A.need}+ · ${fpPct(r.any)} hit, ${fpPct(r.kill)} kill</small>`, ` data-t="${t.id}" data-w="${fpWs(u).indexOf(w)}"`); }).join("")).join("") + (n ? fpBtn("add", `${FP_FACE.D[0]} Extra dice: ${FP.add} of ${n}`, "", FP.add ? "on" : "") : "") : L.map(t => fpBtn("agot", `${FP.mode === "medic" ? "✚" : FP_FACE.O[0]} ${esc(fpNm(t))}`, ` data-t="${t.id}"`)).join("")) + fpBtn("mx", "✕ Back")};
  }
  const b = [], sh = fpOn(u) ? fpShots(u, {can: K}) : [], paid = sh.some(q => !q.free);
  if (K.stand) b.push(fpBtn("do", "⬆ Stand Up", ` data-c="stand"`, "primary"));
  if (K.adv) b.push(fpBtn("mode", fpOn(u) ? `${FP_FACE.A[0]} Advance ${fpSp(u)[0]}` : "↩ Respawn onto the arena", ` data-m="adv"`, fpOn(u) ? "" : "primary"));
  if (K.sprint) b.push(fpBtn("mode", `⏩ Sprint ${fpSp(u)[1]} <small>long</small>`, ` data-m="sprint"`));
  if (K.shoot || (K.lshoot && paid)) b.push(fpBtn("mode", `${FP_FACE.S[0]} ${g.act && g.act.ft ? "Fast Transition shot" : "Shoot"}`, ` data-m="shoot"${paid ? "" : " disabled title=\"No enemy in range and in sight\""}`));
  if (K.aslt) b.push(fpBtn("mode", "⚔ Assault <small>long</small>", ` data-m="aslt"`));
  if (K.crouch) b.push(fpBtn("do", "⌄ Crouch", ` data-c="crouch"`));
  if (K.medic) b.push(fpBtn("mode", "✚ Heal", ` data-m="medic"`));
  if (K.fadv) b.push(fpBtn("mode", `${FP_FACE.A[0]} Free Advance`, ` data-m="fadv"`, "fp-free"));
  if (K.fshoot && sh.length && !paid) b.push(fpBtn("mode", `${FP_FACE.S[0]} Free Shoot`, ` data-m="shoot"`, "fp-free"));
  if (K.faslt) b.push(fpBtn("mode", "⚔ Free Assault", ` data-m="faslt"`, "fp-free"));
  if (K.nade) b.push(fpBtn("mode", `${FP_FACE.O[0]} Grenade Assault`, ` data-m="nade"`, "fp-free"));
  if (K.hand) b.push(fpBtn("mode", `${FP_FACE.O[0]} Hand of Atriox`, ` data-m="hand"`, "fp-free"));
  if (u.carry && u.carry.seed) { if (K.thr) b.push(fpBtn("mode", "⬢ Throw Power Seed", ` data-m="throw"`)); b.push(fpBtn("do", "⤓ Put down", ` data-c="put"`)); }
  if (!u.carry || !u.carry.ball) fpFreeItems(u).forEach(i => b.push(i === "back" ? fpBtn("use", `↩ Translocate to ${fpGrid(g.act.qt)}`, ` data-k="back"`, "fp-free") : fpBtn("use", `${FP_IT[i][0]} ${FP_IT[i][1]}`, ` data-k="${i}" title="${esc(FP_IT[i][2])}"`, "fp-free")));
  if (g.act) (u.pk || []).forEach((q, i) => b.push(fpBtn("drop", `⤓ Drop ${esc(q.n)}`, ` data-i="${i}"`)));
  if (g.act) b.push(fpBtn("do", "■ End activation", ` data-c="end"`));
  return {...at, h: b.join("") || fpWhy("Nothing left to do.")};
}
function fpFloat() {
  const el = document.getElementById("fp"), svg = document.getElementById("fpSvg"), board = el && el.querySelector(".sk-board");
  if (!board || !svg || FP.meas) return;
  const f = fpFloatSpec(), m = svg.getScreenCTM();
  if (!f || !m || !f.h) return;
  const d = document.createElement("div");
  d.className = "sk-float" + (f.dock ? " kp-dock" : "") + (f.col ? " fp-col" : "");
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
const FP_SRC = {card: ["Published card", ""], part: ["Partly estimated", "bad"], est: ["Estimated", "bad"], own: ["Your numbers", ""]};
const fpWLine = w => `<p class="kp-sp"><b>${esc(w.n)}</b>${w.est ? " <i class=\"fp-est\">est.</i>" : ""}: ${w.cc ? "CC" : "R" + w.r}, AP ${w.ap || "-"}${w.k ? `, ${esc(w.k)}` : ""}${w.K.uses ? ` (${w.K.uses - w.used} left)` : ""}</p>`;
let fpCardMore = () => "";
function fpCardHtml(u) {
  const c = [], S = FP_SRC[u.src] || FP_SRC.est;
  if (!fpOn(u)) c.push(FP.g.round ? ["Waiting to respawn", 1] : ["Not placed yet"]);
  if (u.pin) c.push(["Pinned", 1]);
  if (u.cr) c.push(["Crouched"]);
  if (u.done) c.push(["Activated"]);
  if (u.k) c.push([`${u.k} kill${u.k === 1 ? "" : "s"}`]);
  return `<div class="sk-lsu">${pcBig(u.img, u.side, "pc-t")}<div><b class="s${u.side}">${esc(u.nm)}</b><small>${esc(pcOwnT(FP.g, u.side))} · ${fpOn(u) ? `${fpGrid(u.c)}, level ${FP.g.H[u.c] + 1}` : "off the arena"}</small></div></div>
    <div class="sk-stats fp-stats">${[["SP", u.sp.join("-")], ["RA", u.ra + "+"], ["FI", u.fi + "+"], ["SV", u.sv + "+"], ["AR", fpAr(u) || "-"], ["HP", `${Math.max(0, u.hp - u.wd)}/${u.hp}`]].map(([n, v]) => `<div>${n}<b>${esc(v)}</b></div>`).join("")}</div>
    <div class="sk-conds"><span class="sk-cond">Shields ${u.es}/${u.esm}${u.os ? " +1" : ""}</span><span class="sk-cond${S[1] ? " bad" : ""}">${S[0]}</span>${c.map(x => `<span class="sk-cond${x[1] ? " bad" : ""}">${esc(x[0])}</span>`).join("")}</div>
    ${u.R.length ? `<p class="kp-sp"><b>Keywords:</b> ${u.R.map(k => FP_NOTUSED.includes(k) ? `<s title="Not used: Mantic has not published the text">${esc(k)}</s>` : esc(k)).join(", ")}</p>` : ""}${fpWs(u).map(fpWLine).join("")}${u.items.length || (u.pk || []).length ? `<p class="kp-sp"><b>Carries:</b> ${u.items.map(i => esc(FP_IT[i.k][1])).concat((u.pk || []).map(p => `${esc(p.n)} (picked up)`)).join(", ")}</p>` : ""}${fpCardMore(u)}`;
}
function fpRosterHtml() {
  const g = FP.g;
  return [0, 1].map(s => `<div class="sk-lh">${esc(pcNar(FP.g, s ? "AI Fireteam" : "Your Fireteam"))} <small>${fpLeft(s)} to act</small></div><div class="sk-lact">${fpSide(s).map(u => `<button class="sk-lu${FP.sel === u.id ? " on" : ""}${u.done ? " fp-dn" : ""}" data-fp="sel" data-u="${u.id}">${pcPic(u.img, s, "pc-t")}<span><b class="s${s}">${esc(u.lb)}</b><small>${fpOn(u) ? `Health ${u.hp - u.wd}/${u.hp} · shields ${fpEs(u)}${u.pin ? " · Pinned" : ""}` : g.round ? "respawning" : "not placed yet"}${u.done ? " · done" : ""}${u.k ? ` · ${u.k} kills` : ""}</small></span></button>`).join("")}</div>`).join("");
}
function fpLeftHtml() {
  const g = FP.g, u = fpSel();
  return `<aside class="sk-left"><section class="sk-lb sk-lb1"><div class="sk-lh">Selected model</div>${u ? fpCardHtml(u) : `<p class="sk-muted">Tap a model to see its card.</p>`}</section><section class="sk-lb sk-lb2">${fpRosterHtml()}</section><section class="sk-lb sk-lb3"><div class="sk-lh">Battle log</div><ol class="sk-llog">${g.log.slice(-150).reverse().map(l => `<li class="ls${l.s}">${l.r ? `<small>R${l.r}</small> ` : ""}${esc(l.t)}</li>`).join("")}</ol></section></aside>`;
}
const fpPool = s => `<span class="fp-pool s${s}" title="${esc(pcNar(FP.g, s ? "AI's" : "Your"))} Command Dice">${esc(pcNar(FP.g, s ? "AI" : "You"))} ${FP.g.cd[s].map(f => `<b title="${FP_FACE[f][1]}">${FP_FACE[f][0]}</b>`).join("") || "<i>no dice</i>"}</span>`;
function fpLegend() {
  const L = [["M", "Activate a second model (from your 2nd Turn), or take the first Turn next Round."], ["D", "Add 1 die to a Ranged, Fight or Survive test."], ["A", "A free 1 cube Advance."], ["S", "A free Shoot."], ["F", "A free Assault in your cube."], ["O", `${FP_ORD[fpOrder(fpMe())][0]}: ${FP_ORD[fpOrder(fpMe())][1]}`]];
  return `<div class="sk-legmod"><div class="sk-legbox" role="dialog" aria-label="Legend"><div class="sk-leghd"><h4>Legend</h4>${fpBtn("legx", "✕")}</div><div class="sk-legbody"><h5>Command Dice</h5><ul class="fp-leg">${L.map(([f, t]) => `<li><span class="fp-cd on"><b>${FP_FACE[f][0]}</b></span><span><b>${FP_FACE[f][1]}</b><br>${esc(t)}</span></li>`).join("")}</ul><h5>Arena</h5><ul class="fp-leg"><li><span class="fp-sw" style="background:#75828c"></span><span>Container, level 2. Climbing up costs 1 cube.</span></li><li><span class="fp-sw" style="background:#a9b4bd;border-color:#d99a1f"></span><span>Tower, level 3. Climbing up from the ground costs 2 cubes.</span></li><li><span class="fp-sw" style="background:#b88a34"></span><span>Low barricade: cross it freely. It hides part of a model, so no Clear Shot.</span></li><li><span class="fp-sw" style="background:#4b6450"></span><span>Full wall: blocks sight. Climbing over costs 2 cubes.</span></li></ul><h5>Models</h5><ul class="fp-leg"><li><span class="fp-sw" style="background:#58b7ff;border-radius:50%"></span><span>Blue dots are charged shields, the bar is health.</span></li><li><span class="fp-sw" style="background:#333">⬇</span><span>Pinned: must Stand Up first.</span></li><li><span class="fp-sw" style="background:#333">⌄</span><span>Crouched: +1 die to shoot and to survive shooting.</span></li></ul>${fpLegMore()}</div></div></div>`;
}
const fpLegObj = () => {
  const L = {2: ["💀", "The Oddball."], 3: ["⚑", "A Flag. You can only take the enemy's. Bring it to a cube beside one of your respawn points."], 4: ["VP", "An objective with its value. Its ring shows who holds it now."], 5: ["⬢", "A Power Seed. The large ring is a Power Seed Station."]}[FP.g.scn];
  return L ? `<h5>${esc(FP_SCN[FP.g.scn])}</h5><ul class="fp-leg"><li><span class="fp-sw" style="background:#4a2f6b">${L[0]}</span><span>${L[1]}</span></li></ul>` : "";
};
const fpLegMore = () => `<h5>Items</h5><ul class="fp-leg"><li><span class="fp-sw" style="background:#2f7d4a">?</span><span>A face-down Item. Move into, out of or through its cube, or Crouch there, with no enemy in it to pick it up. A model carries 2.</span></li>${Object.values(FP_IT).map(i => `<li><span class="fp-sw" style="background:#234">${i[0]}</span><span><b>${i[1]}</b><br>${esc(i[2])}</span></li>`).join("")}<li><span class="fp-sw" style="background:#c98a1c;font-size:11px">1-2</span><span>Weapon Drop. Each Round a weapon lands on the drop with the rolled d8 number. A model carries 1 extra weapon.</span></li></ul>${fpLegObj()}`;
function fpMenuHtml() {
  const g = FP.g, fs = !!document.fullscreenElement, canFs = !!document.documentElement.requestFullscreen, mi = (k, t, c) => `<button class="sk-mi${c ? " " + c : ""}" role="menuitem" data-fp="${k}">${t}</button>`;
  if (FP.menu === "surr") return `<div class="sk-menu" role="menu"><p class="sk-muted">Surrender this battle? ${esc(pcPr(g, "The AI wins."))}</p>${mi("surryes", "🏳 Yes, surrender", "exit")}${mi("menuback", "Cancel")}</div>`;
  if (FP.menu === "updates") return `<div class="sk-menu wide" role="menu">${mi("menuback", "‹ Settings")}<h4>Updates</h4><div class="sk-upd">${FP_PLANNED.length ? `<b>Coming next</b><ul>${FP_PLANNED.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}<b>Done</b><ul>${FP_UPDATES.slice().reverse().map(([v, t]) => `<li><b>${esc(v)}</b> ${esc(t)}</li>`).join("")}</ul></div></div>`;
  if (FP.menu === "legend") return fpLegend();
  return `<div class="sk-menu" role="menu">${canFs ? mi("fs", fs ? "⤡ Exit full screen" : "⛶ Full screen") : ""}${pcSkipRow(FP.g)}<label class="sk-mck"><input type="checkbox" id="fpDice" ${FP.show ? "checked" : ""}><span>3D dice<small>Off: results appear at once in the log</small></span></label>${mi("msave", "💾 Save match")}${mi("mload", "📂 Load match")}<div class="sk-msec">Info</div>${mi("mleg", "🗺 Legend")}${mi("mrules", "📖 Halo rules (2024)")}${mi("mupd", "🆕 Updates")}${g && g.phase !== "over" && g.round ? mi("msurr", "🏳 Surrender") : ""}${mi("newgame", "↺ New game")}${mi("close", "⏏ Exit to builder", "exit")}</div>`;
}
const FP_PH = {recon: "Recon effects", roll: "Who starts", zone: "Pick a zone", deploy: "Deployment", scout: "Scouts", round: "Command Dice", turn: "", end: "End Phase", over: "Game over"};
function fpSetupHtml() {
  pcNetSet("hf", FP.setup);
  const ls = fpLists(), S = FP.setup, sv = FP.saved, P = pcSetG(S, "hf");
  if (!ls.some(l => l.id === S.p)) { const c = store(true, HF_CUR); S.p = ls.some(l => l.id === c) ? c : ls[0].id; }
  if (S.o !== "net-foe" && !ls.some(l => l.id === S.o)) S.o = (ls.find(l => l.id === "pre-brute" && l.faction !== (ls.find(q => q.id === S.p) || {}).faction) || ls.find(l => l.id !== S.p && l.id.startsWith("pre-") && l.faction !== (ls.find(q => q.id === S.p) || {}).faction) || ls.find(l => l.id !== S.p) || ls[0]).id;
  const opt = id => { const o = l => `<option value="${esc(l.id)}" ${l.id === id ? "selected" : ""}>${esc(l.name)} · ${esc(hfFacName(l.faction))} · ${fpSize(l)}</option>`, mine = ls.filter(l => !String(l.id).startsWith("pre-")); return (mine.length ? `<optgroup label="Your Fireteams">${mine.map(o).join("")}</optgroup>` : "") + `<optgroup label="Ready-made">${FP_PRE.map(o).join("")}</optgroup>`; };
  const pl = ls.find(l => l.id === S.p), ol = pcNetPick(ls, S.o), a = fpFlags(pl), b = fpFlags(ol), nk = [...new Set(a.nk.concat(b.nk))], est = [...new Set(a.est.concat(b.est))], scn = FP_SCN[S.scn] || S.scn === "r" ? S.scn : 1;
  const notes = `${nk.length ? `<p class="sk-warnline">Not used in Play AI, because Mantic has not published the text: ${esc(nk.join(", "))}.</p>` : ""}
    ${[pl, ol].some(l => fpOrder0(l) === "") ? `<p class="sk-warnline">No Special Order is published for ${esc([...new Set([pl, ol].filter(l => fpOrder0(l) === "").map(l => l.name))].join(" and "))}, so its Special Order dice do nothing.</p>` : ""}
    ${est.length ? `<p class="sk-warnline">Estimated numbers: ${esc(est.join(", "))}. Mantic keeps most stat cards behind a sign-in, so these are my best guess. You can type in the real ones with the Stat cards button.</p>` : ""}`.trim();
  const pics = l => l.units.map(e => (fpProfile(l.faction, e) || {}).img), inf = l => `${esc(hfFacName(l.faction))} · ${l.units.map(e => esc((fpProfile(l.faction, e) || {b: {name: ""}}).b.name)).filter(Boolean).join(", ")}`;
  return `<div class="sk-setup">${pcHero(verName("hf"), pcTitle(S, "hf"), "Drop your Fireteam into the arena. This follows the 2024 rulebook in this app, not version 1.5.")}
    ${sv ? `<div class="sk-resume"><b>Game in progress</b>: ${esc(sv.names[0])} vs ${esc(sv.names[1])}. ${fpBtn("resume", "Resume", "", "primary")} ${fpBtn("discard", "Discard")}</div>` : ""}
    ${pcMode(S, fpRender, "", "hf")}
    ${pcVs(pcArmy(0, pcNar(P, "Your Fireteam"), `<select id="fpP">${opt(S.p)}</select>`, inf(pl), pics(pl), true), pcArmy(1, pcNar(P, "AI Fireteam"), `<select id="fpO">${opt(S.o)}</select>`, inf(ol), pics(ol), true))}
    <div class="sk-pick">
      <label>Scenario<select id="fpScn">${Object.entries(FP_SCN).map(([k, t]) => `<option value="${k}" ${String(scn) === k ? "selected" : ""}>${esc(t)}</option>`).join("")}${Object.keys(FP_SCN).length > 1 ? `<option value="r" ${scn === "r" ? "selected" : ""}>Roll a d8</option>` : ""}</select></label>
      ${+scn === 1 ? `<label>Kills to win<select id="fpTg">${[[4, "4, short game"], [8, "8, medium game"], [12, "12, long game"]].map(([k, t]) => `<option value="${k}" ${(+S.target || 8) === k ? "selected" : ""}>${t}</option>`).join("")}</select></label>` : ""}
      <label>Terrain<select id="fpTer">${[["n", "Standard arena"], ["l", "Few"], ["r", "Random"]].concat(hmPlayMap() ? [["m", "My map from the Map Generator"]] : []).map(([k, t]) => `<option value="${k}" ${(S.ter || "n") === k ? "selected" : ""}>${t}</option>`).join("")}</select></label>
      <label>Items and Weapon Drops<select id="fpIt">${[[8, "8 Items and Weapon Drops"], [4, "4 Items, for first games"], [0, "None"]].map(([k, x]) => `<option value="${k}" ${(S.items == null ? 8 : +S.items) === k ? "selected" : ""}>${x}</option>`).join("")}</select></label>
      ${fpSetupMore()}</div>
    <p class="sk-muted">${esc(FP_SCN_TXT[scn] || "The d8 picks Oddball, Capture the Flag, Strongholds or Stockpile.")}</p>
    ${fpSize(pl) !== fpSize(ol) ? `<p class="sk-warnline">These Fireteams are not the same size (${fpSize(pl)} and ${fpSize(ol)}, a Legend counts as 2). The rulebook wants equal sizes.</p>` : ""}
    <div class="pc-go">${fpBtn("start", "Set up the battle", "", "primary sk-big")}${fpBtn("edit", FP.edit ? "Close stat cards" : "✎ Stat cards")}${fpBtn("mload", "📂 Load a saved match")}${fpBtn("close", "Back to the builder")}</div>
    ${FP.edit ? fpEditHtml(pl, ol) : ""}${pcSec("hfnote", "Notes on these Fireteams", notes || `<p class="sk-muted">Nothing to report: every number and rule here is in the game.</p>`)}${P.pnp ? "" : pcSec("hfsim", "Win-rate simulator", fpSimSetup(), !!FP.sim)}
    ${pcSec("hfupd", "Updates", `<ul class="sk-end">${FP_UPDATES.slice().reverse().map(([v, t]) => `<li><b>${esc(v)}</b> ${esc(t)}</li>`).join("")}</ul>`)}</div>`;
}
const fpDifHtml = () => `<label>AI skill<select id="fpDif">${Object.keys(SK_DIF).map(k => `<option value="${k}" ${(FP.setup.dif || "n") === k ? "selected" : ""}>${SK_DIF[k][0]}: ${SK_DIF[k][2]}</option>`).join("")}</select></label>`;
const fpSetupMore = () => `${pcPnpWant(FP.setup) ? "" : fpDifHtml()}<label>Who starts<select id="fpRec">${[["", "Roll-off"], ["1", "Recon test (advanced rules)"]].map(([k, x]) => `<option value="${k}" ${(FP.setup.rec || "") === k ? "selected" : ""}>${x}</option>`).join("")}</select></label>`;
function fpOrder0(l) { const U = l.units.map(e => ({uid: e.u, s: fpUStat(e.u)})); if (U.some(u => u.s[10] === "spartan")) return "snap"; if (U.some(u => ["hyperius", "tovarus", "jega-rdomnai"].includes(u.uid))) return "hand"; if (U.some(u => u.s[10] === "grunt")) return "nade"; return U.some(u => /\bSupport\b/.test(u.s[7])) ? "acq" : ""; }
function fpEditHtml(pl, ol) {
  const U = new Map(), W = new Set();
  [pl, ol].forEach(l => l.units.forEach(e => { const p = fpProfile(l.faction, e); if (p) { U.set(e.u, p); p.w.forEach(w => W.add(w.n)); } }));
  const inp = (k, i, v, w, lab) => `<label class="fp-in" style="width:${w}">${lab}<input data-fped="${esc(k)}" data-i="${i}" value="${esc(v)}" ${/kw/.test(i) ? "" : `inputmode="numeric"`}></label>`;
  return `<div class="fp-edit"><h3>Stat cards for these two Fireteams</h3><p class="sk-muted">Type the numbers from your Mantic cards. They are saved on this device and used from your next game. Write keywords as in the rulebook, such as "ESD (1), Lethal (1)".</p>
    ${[...U].map(([id, p]) => { const s = p.s, S = FP_SRC[p.src] || FP_SRC.est; return `<div class="fp-ed"><b>${esc(p.b.name)}</b> <span class="sk-chip${S[1] ? " bad" : ""}">${S[0]}</span>${FP.stats.u[id] ? fpBtn("edreset", "Reset", ` data-k="u:${esc(id)}"`) : ""}<div>${inp("u:" + id, "sp0", s[0][0], "52px", "Adv")}${inp("u:" + id, "sp1", s[0][1], "52px", "Sprint")}${["RA", "FI", "SV", "AR", "HP", "ES"].map((t, i) => inp("u:" + id, i + 1, s[i + 1], "46px", t)).join("")}${inp("u:" + id, "kw7", s[7], "min(100%,340px)", "Keywords")}</div></div>`; }).join("")}
    <h3>Weapons</h3>${[...W].map(n => { const s = fpWStat(n); return `<div class="fp-ed"><b>${esc(n)}</b> <span class="sk-chip${s[3] === "e" ? " bad" : ""}">${s[3] === "e" ? "Estimated" : s[3] === "o" ? "Your numbers" : "Published"}</span>${FP.stats.w[n] ? fpBtn("edreset", "Reset", ` data-k="w:${esc(n)}"`) : ""}<div>${inp("w:" + n, 0, s[0], "58px", "Range")}${inp("w:" + n, 1, s[1], "46px", "AP")}${inp("w:" + n, "kw2", s[2], "min(100%,420px)", "Keywords")}</div></div>`; }).join("")}</div>`;
}
function fpEditSet(k, i, v) {
  const t = k[0], id = k.slice(2), num = (x, d) => { const n = parseInt(x); return Number.isFinite(n) ? Math.max(0, Math.min(12, n)) : d; };
  if (t === "u") { const s = JSON.parse(JSON.stringify(fpUStat(id))); if (i === "sp0") s[0][0] = num(v, s[0][0]); else if (i === "sp1") s[0][1] = num(v, s[0][1]); else if (i === "kw7") s[7] = v.trim(); else { let n = num(v, s[+i]); if (+i <= 3) n = Math.max(2, Math.min(9, n)); if (+i === 5) n = Math.max(1, n); s[+i] = n; } s[9] = "own"; FP.stats.u[id] = s; }
  else { const s = fpWStat(id).slice(); if (i === "0") s[0] = /cc/i.test(v) ? "CC" : Math.max(1, num(v, 1)); else if (i === "1") s[1] = num(v, 0); else s[2] = v.trim(); s[3] = "o"; FP.stats.w[id] = s; }
  try { localStorage.setItem(FP_STLS, JSON.stringify(FP.stats)); } catch (e) {}
}
function fpNotesHtml() {
  const L = FP.notes.filter(n => Date.now() - n.at < 4300).slice(innerHeight < 520 ? -2 : -4);
  FP.notes = L;
  return L.length ? `<div class="sk-notes">${L.map(n => `<div class="sk-note ${n.i === "💀" ? "d" : "p"} s${n.s}" style="animation-delay:-${Date.now() - n.at}ms"><span class="sk-note-i">${n.i}</span>${esc(n.t)}</div>`).join("")}</div>` : "";
}
const fpVpUnit = () => ({1: `kills, first to ${FP.g.target}`, 2: "points, first to 11", 3: "captures, first to 3", 4: `VP, ${fpVpNeed()} wins`, 5: "Seeds, first to 5"}[FP.g.scn]);
function fpMeasPick(p) {
  const c = fpCell(Math.floor((p.x - FP_O) / FP_S), Math.floor((p.y - FP_O) / FP_S));
  return c < 0 ? null : {x: fpCx(c), y: fpCy(c), c, box: FP_S, nm: fpGrid(c)};
}
function fpMeasTag(a, b) { const n = fpRange(a.c, b.c); return a.c === b.c ? "Same cube" : `${n} cube${n === 1 ? "" : "s"}`; }
function fpMeasNote(a, b) { const h = FP.g.H[b.c] - FP.g.H[a.c]; return h ? ` (${Math.abs(h)} level${Math.abs(h) === 1 ? "" : "s"} ${h > 0 ? "up" : "down"})` : ""; }
function fpRender() {
  const el = document.getElementById("fp");
  if (!el || !el.classList.contains("open") || FP.nosave) return;
  pcPnpOn(FP.g, el, FP); PNP.save = fpSave;
  const g = FP.g, keep = [".sk-lb1", ".sk-lb2", ".sk-panel"].map(s => { const e = el.querySelector(s); return e ? e.scrollTop : 0; });
  const rot = `<div class="sk-rot"><div><div class="sk-rot-i">📱↻</div><b>Turn your phone sideways</b><p>The game only works in landscape.</p>${fpBtn("close", "⏏ Exit to builder")}</div></div>`;
  const top = g ? `<div class="sk-tbar"><b class="sk-tname">⚔ <i class="s0">${esc(g.names[0])}</i> <span>vs</span> <i class="s1">${esc(g.names[1])}</i></b><span class="sk-tvp"><i class="s0">${g.vp[0]}</i> – <i class="s1">${g.vp[1]}</i> ${fpVpUnit()}</span><span class="sk-tsp"></span>${pcMeasBtn(FP)}<button class="tbtn${FP.menu ? " on" : ""}" data-fp="menu" aria-haspopup="menu" aria-expanded="${FP.menu ? "true" : "false"}">⚙ Settings ▾</button></div>` : "";
  const bot = g ? `<div class="sk-bbar"><span class="sk-bround">${g.phase === "over" ? "Game over" : g.round ? `Round ${g.round}${g.maxR ? ` of ${g.maxR}` : ""}` : "Setup"} · ${esc(FP_SCN[g.scn])}</span>${FP_PH[g.phase] ? `<span class="sk-bphase">${FP_PH[g.phase]}</span>` : ""}${g.phase === "turn" ? `<span class="sk-bturn s${g.side}">${esc(pcNar(g, g.side ? "AI Turn" : "Your Turn"))}</span>` : ""}<span class="sk-tsp"></span>${g.round ? fpPool(0) + fpPool(1) : ""}<button class="tbtn sk-vreset" data-fp="vreset" ${FP.view ? "" : "hidden"} title="Show the whole arena">⟲ Whole arena</button></div>` : "";
  el.innerHTML = `<input type="file" id="fpFile" accept=".json,application/json" hidden>` + (g ? `<div class="sk-game">${top}<div class="sk-body">${fpLeftHtml()}<div class="sk-board">${fpSvg()}${fpNotesHtml()}</div></div>${bot}${FP.menu ? fpMenuHtml() : ""}</div>` : `<div class="sk-body setup"><div class="sk-panel">${fpSetupHtml()}</div></div>`) + rot;
  fpLeftFit();
  [".sk-lb1", ".sk-lb2", ".sk-panel"].forEach((s, i) => { const e = el.querySelector(s); if (e && keep[i]) e.scrollTop = keep[i]; });
  const svg = el.querySelector("#fpSvg");
  if (svg) {
    svg.addEventListener("click", fpBoardClick);
    pcZoomBind(svg, FP, {W: FP_W, H: FP_W, zoom: fpZoomAt, pick: fpDragPick, dragMove: fpDragMove, dragEnd: fpDragEnd, apply: fpApplyView});
    pcMeas(svg, FP, {W: FP_W, H: FP_W, units: () => [], pick: fpMeasPick, tag: fpMeasTag, note: fpMeasNote, render: fpRender});
    fpFloat();
  }
}
function fpLeftFit() {
  const b = document.querySelector("#fp .sk-game .sk-body");
  if (!b) return;
  const W = b.clientWidth, H = b.clientHeight, small = H < 520;
  b.style.setProperty("--skl", Math.round(Math.max(small ? 170 : 240, Math.min(small ? 280 : 400, pcRoom(W, H)))) + "px");
}
function fpApplyView() {
  if (FP.vRaf) return;
  FP.vRaf = requestAnimationFrame(() => {
    FP.vRaf = 0;
    const svg = document.getElementById("fpSvg");
    if (!svg) return;
    svg.setAttribute("viewBox", pcVB(FP, FP_W, FP_W));
    svg.style.setProperty("--lz", pcLz(svg, 0.82, 14.5, FP_W));
    document.querySelectorAll("#fp .sk-float").forEach(x => x.remove());
    const r = document.querySelector("#fp .sk-vreset");
    if (r) r.hidden = !FP.view;
    fpFloat();
  });
}
function fpZoomAt(cx, cy, f) { if (pcZoomAt(FP, document.getElementById("fpSvg"), FP_W, FP_W, cx, cy, f)) fpApplyView(); }
function fpPt(ev) {
  const svg = document.getElementById("fpSvg"), m = svg && svg.getScreenCTM();
  if (!m) return null;
  const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
  const q = p.matrixTransform(m.inverse());
  return {x: q.x, y: q.y, c: fpCell(Math.floor((q.x - FP_O) / FP_S), Math.floor((q.y - FP_O) / FP_S))};
}
function fpHit(p) {
  let b = null;
  FP.g.units.filter(fpOn).forEach(u => { const q = FP.sl.get(u.id); if (!q) return; const d = Math.hypot(p.x - q[0], p.y - q[1]) - q[2]; if (d < 0.35 && (!b || d < b.d)) b = {u, d}; });
  return b && b.u;
}
function fpDragPick(ev) {
  const g = FP.g, p = fpPt(ev), u = p && fpHit(p);
  if (!u || u.side !== fpMe()) return null;
  if (FP.ask && FP.ask.k === "dep") return u;
  return fpMyTurn() && !u.done && !u.pin && (!g.act || g.act.id === u.id) ? u : null;
}
function fpDragMove(svg, ev) {
  const D = FP.drag;
  if (!D.moved && Math.hypot(ev.clientX - D.x, ev.clientY - D.y) < 8) return;
  const p = fpPt(ev), u = fpUnit(D.id), dep = FP.ask && FP.ask.k === "dep";
  if (!p) return;
  if (!D.moved) { D.moved = true; D.set = dep ? new Set(fpZone(fpMe())) : null; if (!dep) { const K = fpCan(u); D.a = K.adv ? fpDests(u, "adv") : new Map(); D.s = K.sprint ? fpDests(u, "sprint") : new Map(); D.f = K.fadv ? fpDests(u, "fadv") : new Map(); } }
  let G = document.getElementById("fpDrag");
  if (!G) { G = document.createElementNS("http://www.w3.org/2000/svg", "g"); G.id = "fpDrag"; svg.appendChild(G); }
  document.querySelectorAll("#fp .sk-float").forEach(x => x.remove());
  const c = p.c, k = c < 0 ? "" : dep ? (D.set.has(c) && !fpFull(u, c) ? "Place" : "") : D.a.has(c) ? "Advance" : D.f.has(c) && !D.s.has(c) ? "Free Advance" : D.s.has(c) ? "Sprint" : "";
  D.c = k ? c : -1; D.k = k;
  G.innerHTML = `${c >= 0 ? `<rect x="${fpCx(c) - 2.85}" y="${fpCy(c) - 2.85}" width="5.7" height="5.7" rx=".5" class="fp-rch${k ? " on" : " no"}"/>` : ""}<circle cx="${fpF(p.x)}" cy="${fpF(p.y)}" r="1.8" class="fp-ghost${k ? "" : " no"}"/><text x="${fpF(p.x)}" y="${fpF(p.y - 2.4)}" class="fp-odd">${k || "Too far"}</text>`;
}
function fpDragEnd(svg, ok) {
  const D = FP.drag;
  FP.drag = null;
  if (!D || !D.moved) return;
  FP.dragT = Date.now();
  const u = fpUnit(D.id);
  if (ok && D.c >= 0 && u) {
    FP.sel = u.id;
    if (FP.ask && FP.ask.k === "dep") u.c = D.c;
    else { FP.mode = D.k === "Sprint" ? "sprint" : D.k === "Advance" ? "adv" : "fadv"; FP.to = D.c; }
  }
  fpRender();
}
function fpBoardClick(ev) {
  if (Date.now() - FP.dragT < 350) return;
  const g = FP.g, p = fpPt(ev), a = FP.ask;
  if (!p) return;
  if (FP.menu) { FP.menu = null; fpRender(); return; }
  if (a && a.k === "ask" && a.cells && a.cells.includes(p.c)) { fpAnswer(p.c); return; }
  const h = fpHit(p);
  if (a && a.k === "dep") {
    if (h && h.side === fpMe() && !(fpSel() && fpOn(fpSel()) && FP.moveD)) { FP.sel = h.id; FP.moveD = true; fpRender(); return; }
    if (h && h.side !== fpMe()) { FP.sel = h.id; fpRender(); return; }
    let u = fpSel();
    if (!u || u.side !== fpMe() || (fpOn(u) && !FP.moveD)) u = fpSide(fpMe()).find(x => !fpOn(x));
    if (u && fpZone(fpMe()).includes(p.c) && !fpFull(u, p.c)) { u.c = p.c; FP.moveD = false; const n = fpSide(fpMe()).find(x => !fpOn(x)); FP.sel = n ? n.id : u.id; fpSave(); }
    fpRender(); return;
  }
  if (fpMyTurn()) {
    const u = fpSel(), D = fpModeCells();
    if (D && FP.mode === "throw" && D.has(p.c)) { fpAnswer({c: "throw", id: u.id, to: p.c}); return; }
    if (D && FP.mode === "shroud" && D.has(p.c)) { fpAnswer({c: "item", k: "shroud", id: u.id, to: p.c}); return; }
    if (D && D.has(p.c)) { if (FP.to === p.c) { fpAct("mgo", {}); return; } FP.to = p.c; fpRender(); return; }
    if (h && h.side !== fpMe() && u && u.side === fpMe() && FP.mode === "shoot") { if (fpShots(u).some(q => q.t === h.id)) { FP.tgt = h.id; FP.add = 0; fpRender(); return; } }
    if (h && h.side !== fpMe() && u && u.side === fpMe() && !FP.mode && fpOn(u) && (!g.act || g.act.id === u.id) && !u.done && fpShots(u).some(q => q.t === h.id)) { FP.mode = "shoot"; FP.tgt = h.id; FP.add = 0; fpRender(); return; }
  }
  if (h) { fpSelect(h.id); return; }
  if (g.act && fpMyTurn()) { FP.sel = g.act.id; FP.mode = null; FP.to = null; FP.tgt = null; fpRender(); return; }
  FP.sel = null; FP.mode = null; FP.to = null; FP.tgt = null;
  fpRender();
}
function fpSelect(id) {
  const g = FP.g, u = fpUnit(id);
  FP.sel = id; FP.mode = null; FP.to = null; FP.tgt = null; FP.add = 0;
  if (fpMyTurn() && u && u.side === fpMe() && !u.done && !fpOn(u) && !g.act) FP.mode = "adv";
  fpRender();
}
function fpOpen() {
  let el = document.getElementById("fp");
  if (!el) {
    el = document.createElement("div");
    el.id = "fp"; el.className = "sk kp fp";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Halo: Flashpoint, play against the AI");
    document.body.appendChild(el);
    el.addEventListener("click", fpClick);
    el.addEventListener("change", fpChange);
  }
  if (!FP.g) { const s = fpLoadSaved(); if (s && s.phase !== "over") FP.saved = s; }
  el.classList.add("open");
  document.body.classList.add("sk-on");
  try { localStorage.setItem(FP_LS + ":open", "1"); } catch (e) {}
  if (matchMedia("(pointer:coarse)").matches) pcFull(true);
  if (!FP.fsL) { FP.fsL = true; const f = () => { const e = document.getElementById("fp"); if (e && e.classList.contains("open") && FP.g) fpRender(); }; document.addEventListener("fullscreenchange", f); window.addEventListener("resize", f); }
  fpRender();
  if (FP.g && !FP.ask && !FP.wait && FP.g.phase !== "over") fpGo();
}
const fpSimSetup = () => `<p class="sk-muted">The AI plays both Fireteams against each other at the skill picked above, with the scenario and arena picked above. The Fireteams swap sides every game. To keep it quick the AI looks less far ahead here than in a real game. The 2024 rulebook has no points values, so four models against four can be very one-sided: check a match here first.</p>
    <div class="sk-pick"><label>Games<select id="fpSimN" ${FP.sim ? "disabled" : ""}>${[10, 20, 50, 100].map(n => `<option value="${n}" ${(+FP.setup.simN || 20) === n ? "selected" : ""}>${n}</option>`).join("")}</select></label></div>
    <p>${FP.sim ? fpBtn("simstop", "■ Stop") : fpBtn("simrun", "▶ Run simulation")}</p><div id="fpSimOut">${fpSimHtml()}</div>`;
function fpSimRun() {
  const ls = fpLists(), S = FP.setup, pl = ls.find(l => l.id === S.p), ol = pcNetPick(ls, S.o);
  if (!pl || !ol || FP.sim) return;
  FP.sim = {n: +S.simN || 20, i: 0, r: [0, 0, 0], pts: [0, 0], k: [0, 0], first: [0, 0], rd: 0, lost: [{}, {}], names: [pl.name, ol.name], pl, ol, set: {...S}, dif: SK_DIF[S.dif] ? S.dif : "n", t0: Date.now()};
  Object.assign(FP, {simRes: null, g: null, gen: null, pend: null, ask: null, edit: false});
  fpRender();
  Object.assign(FP, {auto: true, fast: true, nosave: true});
  FP.sim.tm = setTimeout(fpSimNext, 30);
}
function fpSimNext() {
  const m = FP.sim;
  if (!m) return;
  if (m.i >= m.n) { fpSimStop(); return; }
  const sw = m.i % 2;
  if (!FP.gen) {
    const S = m.set, D = SK_DIF[m.dif];
    fpNew(sw ? m.ol : m.pl, sw ? m.pl : m.ol, {dif: m.dif, scn: fpScnPick(S.scn), ter: S.ter, target: S.target, rec: S.rec, items: S.items});
    FP.g.ai = D[3] ? [2, 2] : [0, 0]; FP.g.err = [D[1], D[1]];
    FP.gen = fpMain(); FP.pend = null;
  }
  fpPump(60);
  const g = FP.g;
  if (!FP.gen) {
    const w = g.over.w;
    if (w < 0) m.r[2]++; else { m.r[w ^ sw]++; m.first[w === (g.first0 == null ? g.first : g.first0) ? 0 : 1]++; }
    [0, 1].forEach(s => { m.pts[s ^ sw] += g.vp[s]; });
    g.units.forEach(u => { const L = m.lost[u.side ^ sw], k = u.uid + "|" + u.sh; L[k] = (L[k] || 0) + (u.k || 0); });
    m.rd += g.round; m.i++; FP.g = null;
    fpSimUI();
  }
  m.tm = setTimeout(fpSimNext, 0);
}
function fpSimStop() {
  const m = FP.sim;
  if (!m) return;
  clearTimeout(m.tm);
  Object.assign(FP, {auto: false, fast: false, nosave: false, g: null, gen: null, pend: null, ask: null, sim: null, simRes: m});
  fpRender();
}
function fpSimHtml() {
  const m = FP.sim || FP.simRes;
  if (!m) return "";
  const n = m.i, pc = x => n ? Math.round(x * 100 / n) : 0, av = x => (Math.round(x * 10 / n) / 10).toString();
  const head = FP.sim ? `<p><b>Playing game ${Math.min(n + 1, m.n)} of ${m.n}…</b> <small>${Math.round((Date.now() - m.t0) / 1000)}s</small></p>` : `<p><b>${n} game${n === 1 ? "" : "s"} played</b>${n < m.n ? " (stopped early)" : ""} <small>${esc(SK_DIF[m.dif][0])} AI, ${esc(m.set.scn === "r" ? "random scenarios" : FP_SCN[m.set.scn] || FP_SCN[1])}</small></p>`;
  if (!n) return head;
  const top = k => Object.entries(m.lost[k]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([t, c]) => `${esc(t.split("|")[1])} (${av(c)})`).join(", ");
  return `${head}<div class="fp-simres"><span><b class="s0">${esc(m.names[0])}</b> won ${m.r[0]} (${pc(m.r[0])}%)</span><span><b class="s1">${esc(m.names[1])}</b> won ${m.r[1]} (${pc(m.r[1])}%)</span><span>Draws ${m.r[2]} (${pc(m.r[2])}%)</span></div><p class="sk-muted">Average score: ${esc(m.names[0])} ${av(m.pts[0])}, ${esc(m.names[1])} ${av(m.pts[1])}, over ${av(m.rd)} Rounds. The side with the first Turn won ${m.first[0]}, the other ${m.first[1]}.</p><p class="sk-muted">Most kills per game for ${esc(m.names[0])}: ${top(0)}. For ${esc(m.names[1])}: ${top(1)}.</p>`;
}
function fpSimUI() { const e = document.getElementById("fpSimOut"); if (e) e.innerHTML = fpSimHtml(); }
function fpClose() {
  pcPnpOn(null);
  fpSimStop();
  clearTimeout(FP.timer);
  FP.gen = null; FP.ask = null;
  if (FP.g) { const s = fpLoadSaved(); if (s) FP.g = null; }
  const el = document.getElementById("fp");
  if (el) el.classList.remove("open");
  document.body.classList.remove("sk-on");
  try { localStorage.removeItem(FP_LS + ":open"); } catch (e) {}
  pcFull(false);
}
function fpResume() {
  if (!FP.saved) return;
  if (pcNetResume(FP)) return;
  Object.assign(FP, {g: FP.saved, saved: null, view: null, ask: null, rq: [], notes: [], sel: null, mode: null, to: null, tgt: null, fx: null, los: null, bg: null});
  FP.g.depth = 0;
  fpFix(FP.g);
  if (FP.g.act) FP.sel = FP.g.act.id;
  if (FP.g.phase === "over") { fpRender(); return; }
  fpGo();
}
window.addEventListener("load", () => {
  let re = false;
  try { re = localStorage.getItem(FP_LS + ":open") === "1"; } catch (e) {}
  if (!re || typeof game === "undefined" || game !== "hf") return;
  setTimeout(() => { try { fpOpen(); if (FP.saved) fpResume(); } catch (e) {} }, 60);
});
const fpScnPick = s => s === "r" ? 2 + (crypto.getRandomValues(new Uint8Array(1))[0] & 3) : +s || 1;
function fpStart() {
  const ls = fpLists(), S = FP.setup, pl = ls.find(l => l.id === S.p), ol = pcNetPick(ls, S.o);
  if (!pl || !ol) return;
  FP.saved = null; FP.edit = false;
  fpNew(pl, ol, {pnp: pcPnpNew(S), dif: S.dif, scn: fpScnPick(S.scn), ter: S.ter, target: S.target, rec: S.rec, items: S.items});
  if (pcNetStart(FP)) return;
  fpGo();
}
function fpExport() {
  const g = FP.g, a = document.createElement("a");
  if (!g) return;
  a.href = URL.createObjectURL(new Blob([JSON.stringify({kind: "hf-play", g})], {type: "application/json"}));
  a.download = `halo-${g.names.join("-vs-").replace(/[^\w-]+/g, "_").slice(0, 60)}-round${g.round}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function fpImport(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result), g = d && d.kind === "hf-play" ? d.g : null;
      if (!g || g.v !== 1 || !g.units) throw new Error("bad");
      clearTimeout(FP.timer);
      pcNetDrop(FP); FP.saved = g; FP.menu = null; fpResume(); toast("Match loaded");
    } catch (e) { toast("That file is not a saved Halo match"); }
  };
  r.readAsText(file);
}
function fpChange(ev) {
  const t = ev.target, m = {fpP: "p", fpO: "o", fpScn: "scn", fpTg: "target", fpTer: "ter", fpIt: "items", fpDif: "dif", fpSimN: "simN", fpRec: "rec"};
  if (FP.sim) { fpSimStop(); return; }
  if (t.id === "fpFile") { if (t.files && t.files[0]) fpImport(t.files[0]); t.value = ""; return; }
  if (t.id === "fpDice") { FP.show = t.checked; try { localStorage.setItem(FP_LS + ":dice", t.checked ? "1" : "0"); } catch (e) {} return; }
  if (t.dataset.fped) { fpEditSet(t.dataset.fped, t.dataset.i, t.value); return; }
  if (m[t.id]) { FP.setup[m[t.id]] = t.value; if (t.id !== "fpSimN") fpRender(); }
}
function fpClick(ev) {
  const t = ev.target.closest("[data-fp]"), g = FP.g;
  if (!t || t.disabled) { if (FP.menu === "legend" && ev.target.classList.contains("sk-legmod")) { FP.menu = null; fpRender(); } return; }
  const k = t.dataset.fp;
  const A = {
    close: fpClose, start: () => { if (!FP.sim) fpStart(); }, resume: () => { if (!FP.sim) fpResume(); }, edit: () => { FP.edit = !FP.edit; fpRender(); }, simrun: fpSimRun, simstop: fpSimStop,
    edreset: () => { const q = t.dataset.k; delete FP.stats[q[0]][q.slice(2)]; try { localStorage.setItem(FP_STLS, JSON.stringify(FP.stats)); } catch (e) {} fpRender(); },
    discard: () => { pcNetDrop(FP); FP.saved = null; try { localStorage.removeItem(FP_LS); } catch (e) {} fpRender(); },
    menu: () => { FP.menu = FP.menu ? null : "main"; fpRender(); }, menuback: () => { FP.menu = "main"; fpRender(); }, mupd: () => { FP.menu = "updates"; fpRender(); }, mleg: () => { FP.menu = "legend"; fpRender(); }, legx: () => { FP.menu = null; fpRender(); },
    msurr: () => { FP.menu = "surr"; fpRender(); },
    surryes: () => { FP.menu = null; if (g && g.phase !== "over") { clearTimeout(FP.timer); FP.gen = null; FP.ask = null; const me = fpMe(), q = pcQuitT(g); pcClockStop(g); g.over = {w: 1 - me, txt: q ? `${pcPN(g, me)} surrenders.` : "You surrender."}; g.phase = "over"; fpLog(q || "You surrender. The AI wins.", 1 - me); fpSave(); } fpRender(); },
    fs: () => { FP.menu = null; pcFull(!document.fullscreenElement); setTimeout(fpRender, 300); },
    msave: () => { FP.menu = null; fpExport(); fpRender(); }, mload: () => { const f = document.getElementById("fpFile"); if (f) f.click(); },
    mrules: () => { FP.menu = null; fpRender(); openRules(); },
    newgame: () => { pcNetDrop(FP); clearTimeout(FP.timer); Object.assign(FP, {menu: null, g: null, gen: null, ask: null, sel: null, view: null}); try { localStorage.removeItem(FP_LS); } catch (e) {} fpRender(); },
    vreset: () => { FP.view = null; fpApplyView(); },
    sel: () => { if (FP.ask && FP.ask.k === "dep") { FP.sel = t.dataset.u; FP.moveD = true; fpRender(); } else fpSelect(t.dataset.u); }
  };
  if (A[k]) { A[k](); return; }
  fpAct(k, t.dataset);
}
function fpAct(k, d) {
  const g = FP.g, a = FP.ask, u = fpSel();
  if (!g || !a) { if (fpActHook) fpActHook(k, d); return; }
  if (k === "ans" && a.k === "ask" && a.opts[+d.i]) { fpAnswer(a.opts[+d.i].v); return; }
  if (k === "tog" && a.dice) { const i = +d.i, j = FP.tog.indexOf(i); if (j >= 0) FP.tog.splice(j, 1); else if (FP.tog.length < a.max) FP.tog.push(i); else { FP.tog.shift(); FP.tog.push(i); } fpRender(); return; }
  if (k === "togok" && a.dice) { fpAnswer(FP.tog.slice()); return; }
  if (k === "togno" && a.dice) { fpAnswer([]); return; }
  if (k === "depdone" && a.k === "dep" && !fpSide(fpMe()).some(x => !fpOn(x) && fpZone(fpMe()).some(c => !fpFull(x, c)))) { FP.sel = null; FP.moveD = false; fpAnswer(true); return; }
  if (!fpMyTurn()) return;
  if (k === "pass" && !g.act && fpLeft(fpMe()) < fpLeft(1 - fpMe())) { fpAnswer({c: "pass"}); return; }
  if (!u || u.side !== fpMe()) return;
  const ok = !u.done && (!g.act || g.act.id === u.id);
  if (!ok) return;
  if (k === "mode") { FP.mode = d.m; FP.to = null; FP.tgt = null; FP.add = 0; FP.ammo = false; if (d.m === "shoot") { const T = [...new Set(fpShots(u).map(q => q.t))]; if (T.length === 1) FP.tgt = T[0]; } fpRender(); return; }
  if (k === "mx") { FP.mode = null; FP.to = null; FP.tgt = null; fpRender(); return; }
  if (k === "mt") { FP.tgt = null; if ([...new Set(fpShots(u).map(q => q.t))].length < 2) FP.mode = null; fpRender(); return; }
  if (k === "ammo") { FP.ammo = !FP.ammo; fpRender(); return; }
  if (k === "use") { if (["grap", "shroud"].includes(d.k)) { FP.mode = d.k; FP.to = null; FP.tgt = null; fpRender(); } else fpAnswer({c: "item", k: d.k, id: u.id}); return; }
  if (k === "grab") { fpAnswer({c: "item", k: "grap", id: u.id, grab: +d.c, w: +d.w, i: +d.i}); return; }
  if (k === "drop") { fpAnswer({c: "drop", id: u.id, i: +d.i}); return; }
  if (k === "add") { FP.add = (FP.add + 1) % (fpDn(fpMe(), "D") + 1); fpRender(); return; }
  if (k === "do") { if (d.c === "end" && !g.act) return; fpAnswer({c: d.c, id: u.id}); return; }
  if (k === "mgo" && FP.to != null) { const m = FP.mode; if (m === "grap") { fpAnswer({c: "item", k: "grap", id: u.id, to: FP.to}); return; } fpAnswer({c: m === "sprint" ? "sprint" : "adv", id: u.id, to: FP.to, free: m === "fadv" ? 1 : 0}); return; }
  if (k === "fire" && FP.tgt) { const t = fpUnit(FP.tgt); fpAnswer({c: "shoot", id: u.id, wi: +d.w, m: d.m, t: t.id, cell: t.c, free: +d.free, add: FP.add, ammo: FP.ammo && fpItem(u, "ammo") && d.m !== "blaze" && !fpArea(fpWs(u)[+d.w]) && !fpWs(u)[+d.w].K.lunge ? 1 : 0}); return; }
  if (k === "agot") { const m = FP.mode; fpAnswer(m === "aslt" || m === "faslt" ? {c: "aslt", id: u.id, t: d.t, wi: +d.w, free: m === "faslt" ? 1 : 0, add: FP.add} : {c: m, id: u.id, t: d.t}); return; }
  if (fpActHook) fpActHook(k, d);
}
let fpActHook = null;
pcNetReg("hf", {X: FP, el: "fp", open: fpOpen, resume: fpResume, render: fpRender, answer: fpAnswer, get: () => pcNetPick(fpLists(), FP.setup.p), dep: s => fpSide(s).map(u => [u.id, u.c]), undep: (s, d) => fpSide(s).forEach(u => { const q = (d || []).find(x => x[0] === u.id); u.c = q ? q[1] : u.c; })});
