const BP_LS = "ewp_db_play_v1";
const BP = {g: null, setup: {}, sel: null, ask: null, gen: null, rq: [], notes: [], memo: new Map(), show: (() => { try { return localStorage.getItem(BP_LS + ":dice") !== "0"; } catch (e) { return true; } })()};
const BP_DIR = [[0, 1], [1, 0.5], [1, -0.5], [0, -1], [-1, -0.5], [-1, 0.5]];
const BP_W = 47, BP_H = 21;
const BP_C = [], BP_IX = new Map();
for (let c = -5; c <= 5; c++) for (let r = -11 + Math.abs(c) / 2; r <= 11 - Math.abs(c) / 2; r++) { BP_IX.set(c + "," + r, BP_C.length); BP_C.push({i: BP_C.length, c, r, t: "", z: 0, x: 23.5 + r * 2, y: 10.5 + c * 1.732}); }
const bpAt = (c, r) => { const i = BP_IX.get(c + "," + r); return i == null ? -1 : i; };
const BP_ZN = [];
(() => {
  for (const s of [1, -1]) for (const [c, k, mid, bon, wing] of [[3, 2.5, [3.5, 4.5, 5.5], 6.5, [4, 5]], [-3, 2.5, [3.5, 4.5, 5.5], 6.5, [4, 5]], [0, 6, [7, 8, 9], 10, [7.5, 8.5]]]) {
    const p = c ? 1 : 3, z = {i: BP_ZN.length, s, p, k: bpAt(c, s * k), b: bpAt(c, s * bon), L: []};
    mid.forEach(m => z.L.push(bpAt(c, s * m)));
    wing.forEach(w => z.L.push(bpAt(c - 1, s * w), bpAt(c + 1, s * w)));
    z.L.push(z.b);
    z.L.forEach(i => { BP_C[i].t = "z" + p; BP_C[i].z = z.i + 1; });
    BP_C[z.b].t = "b" + p; BP_C[z.k].t = "k" + p; BP_C[z.k].z = z.i + 1;
    BP_ZN.push(z);
  }
  BP_C.forEach(q => { if (Math.abs(q.r) < 1 && !q.t) q.t = "m"; });
})();
const BP_EN = {1: bpAt(4, 9), "-1": bpAt(-4, -9)};
BP_C[BP_EN[1]].t = BP_C[BP_EN[-1]].t = "e";
const BP_REF = bpAt(-5, -1.5), BP_LOGO = [-4, -2, 0, 2, 4].map(c => bpAt(c, 0));
const BP_N = BP_C.map(q => BP_DIR.map(d => bpAt(q.c + d[0], q.r + d[1])));
const BP_EA = {1: [BP_EN[1], ...BP_N[BP_EN[1]].filter(i => i >= 0)], "-1": [BP_EN[-1], ...BP_N[BP_EN[-1]].filter(i => i >= 0)]};
const BP_DT = BP_C.map(a => BP_C.map(b => { const dq = b.c - a.c, dr = b.r - b.c / 2 - a.r + a.c / 2; return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2; }));
const bpD = (a, b) => BP_DT[a][b];
const bpDirTo = (a, b) => {
  const A = BP_C[a], B = BP_C[b], w = Math.atan2(B.y - A.y, B.x - A.x);
  return (Math.round(w / (Math.PI / 3)) + 6) % 6;
};
const BP_ARC = BP_C.map(a => BP_C.map(b => { let m = 0; for (let d = 0; d < 6; d++) { const w = d * Math.PI / 3; if ((b.x - a.x) * Math.cos(w) + (b.y - a.y) * Math.sin(w) > -1e-6) m |= 1 << d; } return m; }));
const bpFront = (h, f, t) => h === t || !!(BP_ARC[h][t] >> f & 1);
const bpEndName = s => s ? "The AI" : "You";

const BP_CARDS = {
  run: {n: "Fresh Legs", ref: 5, ch: 1, a: ["run"], r: 0, t: "Any Player makes a Run or a Sprint."},
  throw: {n: "Quick Hands", ref: 4, ch: 1, a: ["throw"], r: 0, t: "A Jack or Striker makes a Throw."},
  slam: {n: "Big Hit", ref: 3, ch: 1, a: ["slam"], r: 0, t: "A Guard or Jack makes a Slam."},
  steal: {n: "Light Fingers", ref: 6, ch: 0, a: ["steal"], r: 0, t: "A Jack or Striker makes a Steal."},
  up: {n: "Back on Your Feet", ref: 7, ch: 0, a: ["stand"], r: 0, t: "Any Player tries to Stand Up."},
  anyG: {n: "Guard Play", ref: 2, ch: 1, a: 0, r: "Guard", t: "A Guard makes any Action."},
  anyJ: {n: "Jack Play", ref: 4, ch: 0, a: 0, r: "Jack", t: "A Jack makes any Action. In the other coach's Rush it lets a Jack Run Interference."},
  anyS: {n: "Striker Play", ref: 3, ch: 1, a: 0, r: "Striker", t: "A Striker makes any Action."},
  any: {n: "Star Turn", ref: 2, ch: 2, a: 0, r: 0, t: "Any Player makes any Action. In the other coach's Rush it lets a Jack Run Interference."},
  die: {n: "Half-Time Talk", ref: 5, ch: 0, sp: 1, t: "Take one Coaching Die."},
  heal: {n: "Med-Bot Rush", ref: 6, ch: 0, sp: 1, t: "One of your Players leaves the Sin Bin for the Subs' Bench."},
  tok: {n: "Second Wind", ref: 3, ch: 2, sp: 1, t: "One more Action Token this Rush."},
  jinx: {n: "Bad Night", ref: 4, ch: 2, sp: 1, t: "One opponent takes -1 on every test until this Rush ends."},
  fan: {n: "Wave to the Crowd", ref: 5, ch: 3, sp: 1, t: "Make a Fan Check now."}
};
const BP_DECK = Object.entries({run: 6, throw: 6, slam: 6, steal: 4, up: 3, anyG: 4, anyJ: 6, anyS: 4, any: 4, die: 3, heal: 3, tok: 2, jinx: 2, fan: 1}).flatMap(([k, n]) => Array(n).fill(k));
const BP_AB = new Set("A Safe Pair of Hands;Acrobatic;Adaptable;Alert;Backflip;Backstab;Barricades;Boost;Can't Catch Me Now;Can't Feel a Thing;Deadeye;Defender;Driller;Duck and Weave;Extended Interference;Fan Favourite;Fragile;Gotcha;Grizzled;Harmonics;Honourable;Illegal;It Wasn't Me;Jump;Keeper;Klutz;Linked;Lucky;Martial Artist;Mighty;Pacifist;Peer Pressure;Phaser;Pile-Driver;Power of Crystallis;Pummel;Quick Recovery;Reach;Resources;Rolling;Runaround;Shell;Shove;Show Off;Slice and Dice;Steady;Stench;Strong Tail;Stubborn;Teleport;Threatening;Toxic;Toxic Immunity;Transform;Won't Stay Down".split(";"));
const bpA = (u, n) => u.a.includes(n);

const bpU = id => BP.g.units.find(u => u.id === id);
const bpOn = u => u && u.loc === "p";
const bpUp = u => u && u.loc === "p" && !u.pr;
const bpSide = s => BP.g.units.filter(u => u.side === s);
const bpPitch = s => BP.g.units.filter(u => u.side === s && u.loc === "p");
const bpIn = h => BP.g.occ[h] ? bpU(BP.g.occ[h]) : null;
const bpSgn = s => BP.g.home === s ? 1 : -1;
const bpEntry = s => BP_EN[bpSgn(s)];
const bpZones = s => BP_ZN.filter(z => z.s === -bpSgn(s));
const bpHand = u => u.role !== "Guard" && !bpA(u, "Keeper");
const bpHits = u => u.role !== "Striker" && !bpA(u, "Pacifist");
const bpHas = u => BP.g.ball.u === u.id;
const bpNm = u => u.lb;
const bpClear = h => !BP.g.occ[h] && BP.g.ref !== h;
const bpAI = s => s === 1 && !pcP(BP.g) || !!BP.auto;
const bpMe = () => pcMe(BP.g);
const bpTeamT = s => BP.g.team[s].id;
function bpDirty() { BP.memo.clear(); }
function bpMemo(k, f) { let v = BP.memo.get(k); if (v === undefined) BP.memo.set(k, v = f()); return v; }

function bpRnd() { const g = BP.g; g.rs = (g.rs + 0x6D2B79F5) >>> 0; let t = g.rs; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const bpD6 = () => 1 + Math.floor(bpRnd() * 6);
function bpShuf(L) { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(bpRnd() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; }
function bpLog(t, side) { if (BP.fast && !PNP.rep) return; const g = BP.g; g.log.push({r: g.rush, s: side == null ? -1 : side, t: pcNar(g, t)}); if (g.log.length > 400) g.log.splice(0, g.log.length - 400); }
function bpNote(t, side, i) { if (!BP.fast) BP.notes.push({t: pcNar(BP.g, t), s: side == null ? 0 : side, i: i || "", at: Date.now()}); }
function bpSave() { if (BP.nosave || !BP.g) return; try { localStorage.setItem(BP_LS, JSON.stringify(BP.g)); } catch (e) {} }
function bpLoadSaved() { try { const g = JSON.parse(localStorage.getItem(BP_LS) || "null"); return g && g.v === 1 && g.units ? g : null; } catch (e) { return null; } }

function bpMake(l, side) {
  const out = [], form = {}, t = dbTeam(l.team), cnt = {}, seen = {};
  (t.p || []).forEach(p => { if (!p.q && !p.c) form[p.role] = {m: p.m, s: p.s, a: p.a, img: dbPic(p.g[0])}; });
  l.units.forEach(m => {
    const P = dbPlayer(l, m), L = [{...P, img: P.img}];
    if (m.u === "gemini") (P.alt || []).slice(0, 1).forEach(a => L.push({...P, n: a.n, role: a.role, m: a.m, s: a.s}));
    L.forEach(p => out.push({id: side + "u" + out.length, side, n: p.n, role: p.role, m: p.m, s: p.s.slice(), a: p.a.slice(), c: p.c || 0, img: dbPic(p.img), cap: p.cap ? 1 : 0, star: p.cap || p.mvp ? 1 : 0, race: p.n.replace(/ (Guard|Jack|Striker)$/, ""), alt: p.alt, f: 0, h: null, loc: "b", pr: 0, tk: 0, cd: 0}));
  });
  out.forEach(u => { u.sh = u.star ? u.n : u.n.replace(/\s*\((.*)\)/, "").split(" ").length > 2 ? u.role : u.n; cnt[u.sh] = (cnt[u.sh] || 0) + 1; });
  out.forEach(u => { seen[u.sh] = (seen[u.sh] || 0) + 1; u.lb = cnt[u.sh] > 1 ? `${u.sh} ${seen[u.sh]}` : u.sh; if (u.lb.length > 20) u.lb = u.lb.slice(0, 19) + "…"; if (bpA(u, "Transform")) u.form = u.alt ? Object.fromEntries([{role: u.role, m: u.m, s: u.s}].concat(u.alt).map(a => [a.role, {m: a.m, s: a.s, a: u.a, img: u.img}])) : form; delete u.alt; });
  return out;
}
function bpUnused(l) { const S = new Set(); l.units.forEach(m => dbPlayer(l, m).a.forEach(a => { if (!BP_AB.has(a)) S.add(a); })); return [...S].sort(); }
function bpNew(pl, ol, o) {
  const seed = o.seed != null ? o.seed : crypto.getRandomValues(new Uint32Array(1))[0], D = SK_DIF[o.dif] || SK_DIF.n;
  const x = l => l.x || {}, res = l => l.units.filter(m => dbPlayer(l, m).a.includes("Resources")).length;
  const g = BP.g = {v: 1, rs: seed >>> 0, names: [pl.name, ol.name], team: [pl, ol].map(l => ({id: l.team, cards: (x(l).cards || 0) + res(l)})), units: bpMake(pl, 0).concat(bpMake(ol, 1)), occ: BP_C.map(() => 0), ball: {h: null, u: null}, ref: BP_REF, home: o.home === "v" ? 1 : o.home === "r" ? (seed >> 7) & 1 : 0,
    phase: "setup", side: 0, rush: 0, sd: 0, score: 0, pts: [0, 0], hurt: [0, 0], tok: 0, drawn: 0, hand: [[], []], cd: [x(pl).dice || 0, x(ol).dice || 0], fans: [[], []], deck: [], disc: [], rip: null, log: [], over: null, pnp: o.pnp || null, dif: o.dif || "n", err: [0, D[1]], n: 0, restr: [0, o.pnp ? 0 : 1], jinx: null};
  g.deck = bpShuf(BP_DECK.slice());
  [0, 1].forEach(s => { if (g.team[s].id === "kolossals") g.cd[s] = 0; for (let i = 0; i < g.team[s].cards; i++) g.hand[s].push(bpTop()); });
  Object.assign(BP, {view: null, meas: null, sel: null, mode: null, to: null, tgt: null, rq: [], notes: [], fx: null, ask: null, gen: null, way: null, cdn: 0, card: null, ill: 0});
  bpDirty();
  return g;
}
function bpTop() { const g = BP.g; if (!g.deck.length) { g.deck = bpShuf(g.disc); g.disc = []; } return g.deck.pop(); }
function bpPut(u, h) { const g = BP.g; if (u.h != null && g.occ[u.h] === u.id) g.occ[u.h] = 0; u.h = h; if (h != null) { g.occ[h] = u.id; u.loc = "p"; } bpDirty(); }
function bpOff(u, loc) { bpPut(u, null); u.loc = loc; u.pr = 0; bpDirty(); }

const bpThr = (v, h) => bpUp(v) && v.h !== h && BP_N[v.h].some((n, d) => n === h && bpFdir(v.f, d));
const bpFdir = (f, d) => { const k = (d - f + 6) % 6; return k < 2 || k === 5; };
function bpThreat(u, h, skip, xs) {
  let n = 0;
  BP.g.units.forEach(v => {
    if (v.side === u.side || v.id === u.id || !bpUp(v)) return;
    if (skip && v.id === skip) { if (bpA(v, "Threatening") && bpD(v.h, h) === 1) n++; return; }
    if (bpThr(v, h)) n += bpA(v, "Gotcha") ? 2 : 1;
  });
  if (xs) n = Math.max(0, n - xs);
  return -Math.min(2, n);
}
const bpStink = (u, h) => bpA(u, "Toxic Immunity") ? 0 : BP.g.units.some(v => v.side !== u.side && bpOn(v) && bpA(v, "Stench") && bpD(v.h, h) === 1) ? -1 : 0;
const bpJinx = u => BP.g.jinx === u.id ? -1 : 0;
const bpBase = (u, h) => 3 + bpStink(u, h) + bpJinx(u);
const BP_RB = {Guard: [1, 0, 0, 0, 1], Jack: [0, 0, 1, 0, 0], Striker: [0, 1, 0, 1, 0]};
const bpRB = (u, k) => (BP_RB[u.role] || BP_RB.Jack)[k];
const bpHarm = (u, h) => { if (!bpA(u, "Harmonics")) return 0; let n = 0, m = 3; BP.g.units.forEach(v => { if (v !== u && v.side === u.side && bpUp(v) && bpD(v.h, h) <= 3) { if (bpA(v, "Power of Crystallis")) { n += 2; m = 4; } else if (bpA(v, "Harmonics")) n++; } }); return Math.min(m, n); };

const BP_PM = new Map();
function bpPmf(n, need) {
  n = Math.max(0, Math.min(14, n)); need = Math.max(2, Math.min(7, need));
  const k = n * 10 + need, had = BP_PM.get(k);
  if (had) return had;
  const M = 16, one = Array(M).fill(0), p = need <= 6 ? 1 / 6 : 0, q = Math.max(0, (6 - need) / 6);
  one[0] = need <= 6 ? (need - 1) / 6 : 1;
  for (let i = 1; i < M; i++) one[i] = (i === 1 ? q : 0) + p * one[i - 1];
  let P = Array(M).fill(0); P[0] = 1;
  for (let i = 0; i < n; i++) { const Q = Array(M).fill(0); for (let a = 0; a < M; a++) if (P[a]) for (let b = 0; b < M; b++) Q[Math.min(M - 1, a + b)] += P[a] * one[b]; P = Q; }
  BP_PM.set(k, P);
  return P;
}
const BP_GE = new Map();
function bpGe(n, need, k) { if (k <= 0) return 1; if (n <= 0) return 0; const q = n * 1000 + need * 50 + k; let v = BP_GE.get(q); if (v == null) { v = bpPmf(n, need).reduce((s, p, i) => s + (i >= k ? p : 0), 0); BP_GE.set(q, v); } return v; }
const BP_VS = new Map();
function bpVs(n, a, m, b) {
  n = Math.max(0, n); m = Math.max(0, m);
  const k = `${n},${a},${m},${b}`, had = BP_VS.get(k);
  if (had) return had;
  const A = bpPmf(n, a), B = bpPmf(m, b), R = {w: 0, d: 0, e: 0, l: 0, ld: 0, dm: 0};
  A.forEach((p, i) => { if (p > 1e-9) B.forEach((q, j) => { const x = p * q; if (i > j) { R.w += x; if (i >= 2 * j) { R.d += x; R.dm += x * (i - j); } } else if (i === j) R.e += x; else { R.l += x; if (j >= 2 * i) R.ld += x; } }); });
  R.dm = R.d ? R.dm / R.d : 0;
  BP_VS.set(k, R);
  return R;
}
const bpPct = p => p > 0.995 && p < 1 ? "99%" : Math.round(p * 100) + "%";

const bpEvN = (u, h) => bpBase(u, h) + bpRB(u, 1) + bpThreat(u, h);
const bpDaN = (u, h) => bpBase(u, h) + bpRB(u, 2) + bpThreat(u, h) + (bpA(u, "Boost") ? 1 : 0);
const bpPkN = (u, h, sp) => bpBase(u, h) + bpRB(u, 3) + bpThreat(u, h) - (sp ? 1 : 0);
const bpGhost = u => bpA(u, "Phaser") && !bpHas(u);

function bpReach(u, sp, start) {
  return bpMemo(`R${u.id}|${sp ? 1 : 0}|${start == null ? "" : start}`, () => {
    const g = BP.g, M = sp ? u.m * (bpA(u, "Rolling") ? 3 : 2) : u.m, X = 2, out = new Map(), bench = u.loc !== "p", ghost = bpGhost(u), ent = bpEntry(u.side), bh = g.ball.h;
    if (bench && (!bpClear(ent) || g.sd)) return out;
    if (!bench && u.pr && !bpA(u, "Teleport")) return out;
    const from = start != null ? start : u.h, evP = new Map(), daP = new Map(), hz = h => { let v = evP.get(h); if (v === undefined) evP.set(h, v = bpEvN(u, h)); return v; };
    const tM = new Map(), thr = h => { let v = tM.get(h); if (v === undefined) tM.set(h, v = !ghost && g.units.some(q => q.side !== u.side && bpThr(q, h))); return v; }, dn = h => { let v = daP.get(h); if (v === undefined) daP.set(h, v = bpDaN(u, h)); return v; };
    const best = new Map(), key = (h, d) => sp ? h * 6 + d : h, Q = [];
    const push = (h, d, st, p, ev, da, pv, tn) => {
      if (p < 0.02) return;
      const k = key(h, d), L = best.get(k) || [];
      if (L.some(q => q.st <= st && q.p >= p - 1e-9)) return;
      const n = {h, d, st, p, ev, da, pv, tn: tn || 0};
      best.set(k, L.filter(q => !(q.st >= st && q.p <= p)).concat(n));
      (Q[st] = Q[st] || []).push(n);
    };
    if (bench) { const d = bpSgn(u.side) > 0 ? 3 : 0; push(ent, d, 1, 1, 0, 0, null); } else push(from, u.f, 0, 1, 0, 0, null);
    for (let st = 0; st < M + X; st++) for (const n of Q[st] || []) {
      if (!(best.get(key(n.h, n.d)) || []).includes(n)) continue;
      if (n.st > 0 && n.h === bh) continue;
      const over = st + 1 > M, step = (h, d, evade, cost) => {
        if (st + cost > M + X) return;
        let p = n.p, ev = n.ev, da = n.da;
        if (evade) { ev++; p *= bpGe(hz(n.h), u.s[1], ev); }
        for (let i = Math.max(0, st + cost - Math.max(M, st)); i > 0; i--) { da++; p *= bpGe(dn(n.h), u.s[2], da); }
        push(h, d, st + cost, p, ev, da, n);
      };
      for (let d = 0; d < 6; d++) {
        if (sp && d !== n.d) continue;
        const h = BP_N[n.h][d];
        if (h < 0) continue;
        if (bpClear(h) || h === u.h) step(h, d, thr(n.h) ? 1 : 0, 1);
        else if (ghost || (bpA(u, "Jump") && g.occ[h])) { const j = BP_N[h][d]; if (j >= 0 && bpClear(j)) step(j, d, ghost ? 0 : 2, 2); }
      }
      if (sp) for (const t of [1, 5]) { if (bpA(u, "Rolling") && n.tn) continue; let p = n.p, da = n.da; if (over) { da++; p *= bpGe(dn(n.h), u.s[2], da); } push(n.h, (n.d + t) % 6, st + 1, p, n.ev, da, n, n.tn + 1); }
    }
    best.forEach(L => L.forEach(n => {
      if (n.st === 0 && sp) return;
      const o = out.get(n.h), b = o && (o.p > n.p + 1e-9 || (Math.abs(o.p - n.p) < 1e-9 && o.st <= n.st));
      if (!b) out.set(n.h, n);
    }));
    if (!sp && !bench && bpA(u, "Teleport") && !bpHas(u)) BP_C.forEach(q => { if (bpD(from, q.i) <= 4 && (bpClear(q.i) || q.i === from)) out.set(q.i, {h: q.i, d: u.f, st: 0, p: 1, ev: 0, da: 0, pv: null, tp: 1}); });
    return out;
  });
}
function bpWay(n) { const P = []; while (n) { P.push(n); n = n.pv; } return P.reverse(); }

function bpLos(from, f, to, skip) {
  if (from === to) return false;
  if (f != null && !bpFront(from, f, to)) return false;
  let L = new Set([from]);
  const n = bpD(from, to), g = BP.g;
  for (let k = 1; k < n; k++) {
    const N = new Set();
    L.forEach(h => BP_N[h].forEach(j => { if (j < 0 || bpD(j, to) !== n - k) return; const o = g.occ[j]; if (g.ref === j || (o && !(skip && skip.includes(o)) && !bpU(o).pr)) return; N.add(j); }));
    if (!N.size) return false;
    L = N;
  }
  return true;
}
const bpRng = d => d <= 3 ? 0 : d <= 6 ? -1 : -2;
function bpThrowN(u, h, to, o) {
  const d = bpD(h, to);
  let n = bpBase(u, h) + bpRB(u, 3) + bpRng(d) - (o.mv ? 1 : 0) + bpThreat(u, h, o.vs) + (bpA(u, "Deadeye") ? 1 : 0) + bpHarm(u, h);
  if (o.st) {
    n -= 1 + (bpA(u, "Show Off") ? 1 : 0);
    const z = BP_C[h].z;
    BP.g.units.forEach(v => { if (v.side === u.side || !bpUp(v)) return; const k = bpA(v, "Keeper"), q = bpA(v, "Defender"); if ((k || q) && BP_C[v.h].z === z && bpFront(v.h, v.f, h) && !bpThr(v, h)) n--; });
  }
  if (o.shoot) n++;
  return n;
}
function bpStrikeAt(u, h, mv) {
  const c = BP_C[h], z = c.z && BP_ZN[c.z - 1];
  if (!z || z.s !== -bpSgn(u.side) || h === z.k) return null;
  if (!bpLos(h, null, z.k, [u.id])) return null;
  const n = bpThrowN(u, h, z.k, {mv, st: 1});
  return {z, h, n, p: bpGe(n, u.s[3], 1), pts: z.p + (h === z.b ? 1 : 0)};
}
function bpCatchN(v, by) { return bpRB(v, 3) + bpThreat(v, v.h) + bpStink(v, v.h) + bpJinx(v) + (bpA(v, "A Safe Pair of Hands") ? 1 : 0); }
function bpPassAt(u, h, v, mv) {
  if (!bpUp(v) || !bpHand(v) || v === u) return null;
  const d = bpD(h, v.h);
  if (!d || d > 9 || !bpFront(v.h, v.f, h) || !bpLos(h, null, v.h, [u.id])) return null;
  const n = bpThrowN(u, h, v.h, {mv}), c = bpCatchN(v), P = bpPmf(n, u.s[3]);
  return {h, n, c, d, p: n <= 0 ? bpGe(c, v.s[3], 1) : P.reduce((s, q, i) => s + q * bpGe(i + c, v.s[3], 1), 0)};
}
function bpDodgeN(t, h, o) { return bpBase(t, h) + bpRB(t, 1) + bpThreat(t, h, o.by) - (o.rear ? 1 : 0) - (o.ball ? 2 : 0) + (bpA(t, "Duck and Weave") ? 1 : 0); }
function bpHitN(u, h, t, o) {
  const xs = bpA(u, "Stubborn") ? 1 : 0, rear = t.pr || !bpFront(t.h, t.f, h);
  let n = bpBase(u, h) + bpHarm(u, h) + bpThreat(u, h, t.id, o.k === "slam" ? xs : 0);
  if (o.k === "slam") n += bpRB(u, 0) + (o.mv ? 1 : 0) + (o.ill ? 1 : 0) + (bpA(u, "Shove") ? 2 : 0) + (bpA(u, "Mighty") && t.c < 200 ? 1 : 0) + (bpA(t, "Grizzled") ? -1 : 0) + (bpA(u, "Backstab") && !bpThr(t, h) ? 1 : 0);
  else n += bpRB(u, 1);
  if (rear && !t.pr && (bpA(t, "Martial Artist") || bpA(t, "Strong Tail"))) n--;
  if (bpA(u, "Peer Pressure")) n += BP.g.units.filter(v => v !== u && v.side === u.side && bpA(v, "Peer Pressure") && bpThr(v, t.h)).length;
  return n;
}
function bpBackN(t, u, h) { return bpBase(t, t.h) + bpRB(t, 0) + bpThreat(t, t.h, u.id, bpA(t, "Stubborn") ? 1 : 0) + (bpA(t, "Shove") ? 2 : 0) + (bpA(u, "Grizzled") ? -1 : 0) + (bpA(t, "Mighty") && u.c < 200 ? 1 : 0); }
const bpCanBack = (t, h, k, far) => !t.pr && bpHits(t) && (k !== "steal" || t.role === "Jack") && (far ? bpA(t, "Reach") : BP_N[t.h].some((n, d) => n === h && bpFdir(t.f, d)));
function bpFight(u, h, t, o) {
  const far = bpD(h, t.h) === 2, rear = t.pr || !bpFront(t.h, t.f, h), n = bpHitN(u, h, t, o), st = u.s[o.k === "slam" ? 0 : 1];
  const D = bpVs(n + (o.cd || 0), st, bpDodgeN(t, t.h, {by: u.id, rear}), t.s[1]), can = bpCanBack(t, h, o.k, far), B = can ? bpVs(n + (o.cd || 0), st, bpBackN(t, u, h), t.s[0]) : null;
  const back = B && B.w - B.ld * 0.5 < D.w;
  return {n, st, back, R: back ? B : D, rear, far};
}
function bpArmN(t, u, front) { return bpBase(t, t.h) + bpRB(t, 4) + (bpA(t, "Can't Feel a Thing") ? 1 : 0) + (bpA(t, "Barricades") && front ? 1 : 0) + (bpA(t, "Shell") && !front ? 1 : 0) - (bpA(t, "Fragile") ? 1 : 0) - (u && (bpA(u, "Driller") || bpA(u, "Slice and Dice")) ? 1 : 0) + (u && bpA(t, "Mighty") && u.c < 200 ? 1 : 0); }
function bpHurtP(u, h, t, F) {
  if (F.R.d < 0.01) return 0;
  const A = bpPmf(F.n, F.st), nB = F.back ? bpBackN(t, u, h) : bpDodgeN(t, t.h, {by: u.id, rear: F.rear}), B = bpPmf(nB, t.s[F.back ? 0 : 1]), ar = bpArmN(t, u, !F.rear);
  let s = 0;
  A.forEach((p, i) => { if (p > 1e-4) B.forEach((q, j) => { if (i > j && i >= 2 * j && q > 1e-4) s += p * q * (1 - bpGe(ar, t.s[4], i - j)); }); });
  return s;
}
function bpNearT(u, t, sp) {
  const R = bpReach(u, 0), rch = bpA(u, "Reach"), out = [];
  const add = h => { const d = bpD(h, t.h); if (!d || d > (rch ? 2 : 1)) return; if (d === 2 && !BP_N[h].some(n => n >= 0 && bpD(n, t.h) === 1 && (!BP.g.occ[n] || bpIn(n).pr))) return; const w = R.get(h); if (w && !(w.da > 1) && (h !== BP.g.ball.h || !bpHand(u) || h === u.h)) out.push(w); };
  if (bpOn(u) && !u.pr) { const d = bpD(u.h, t.h); if (d === 1 || (rch && d === 2)) out.push(R.get(u.h) || {h: u.h, st: 0, p: 1, ev: 0, da: 0, pv: null}); }
  R.forEach((w, h) => { if (h !== u.h) add(h); });
  return out;
}
function bpBestHit(u, t, k, ill) {
  return bpMemo(`H${u.id}|${t.id}|${k}|${ill ? 1 : 0}`, () => {
    let b = null;
    const adj0 = u.loc === "p" && bpD(u.h, t.h) === 1;
    bpNearT(u, t).forEach(w => {
      if (k === "slam" && w.h === u.h && !bpFdir(u.f, bpDirTo(u.h, t.h)) && u.m < 1) return;
      const mv = !adj0 && w.h !== u.h, F = bpFight(u, w.h, t, {k, mv, ill}), snk = k === "slam" && bpSucker(u, w.h, t), v = w.p * (F.R.w + F.R.d * 0.6 - F.R.l * 0.25 - F.R.ld * 0.5) - (1 - w.p) * 0.6 - (snk ? 0.35 : 0) - w.st * 0.002;
      if (!b || v > b.v) b = {w, F, v, snk, mv};
    });
    return b;
  });
}
const bpSucker = (u, h, t) => !t.pr && u.loc === "p" && h !== u.h && bpFront(t.h, t.f, u.h) && !bpFront(t.h, t.f, h);

function bpCards(u, k) {
  const g = BP.g, L = [];
  if (u.cd >= (bpTeamT(u.side) === "rebs" ? 3 : 1)) return L;
  g.hand[u.side].forEach((c, i) => { const q = BP_CARDS[c]; if (q.sp || (k === "shoot" && q.a && !q.a.includes("throw")) || (q.r && q.r !== u.role && !bpA(u, "Adaptable")) || (k && k !== "shoot" && q.a && !q.a.includes(k))) return; if (!L.some(x => g.hand[u.side][x] === c)) L.push(i); });
  return L.sort((a, b) => (BP_CARDS[g.hand[u.side][a]].a ? 0 : 1) - (BP_CARDS[g.hand[u.side][b]].a ? 0 : 1));
}
function bpCapOK(u) { const g = BP.g; return u.tk === 2 && bpTeamT(u.side) !== "rebs" && !g.capU && u.h != null && bpPitch(u.side).some(v => v.cap && !v.pr && v !== u && bpD(v.h, u.h) <= 5); }
function bpTokOK(u, k) {
  const g = BP.g, max = bpTeamT(u.side) === "rebs" ? 1 : 2;
  if (g.ra && k === "run" && bpA(u, "Runaround") && g.ra !== u.id) return true;
  return g.tok > 0 && (u.tk < max || bpCapOK(u));
}
function bpKinds(u) {
  const g = BP.g;
  if (g.fr) return g.fr.id === u.id ? (u.pr ? [] : g.fr.k.filter(k => k === "run" || (k === "throw" ? bpHas(u) && bpHand(u) : k === "slam" ? bpHits(u) : k === "steal" ? bpHand(u) && !bpHas(u) : false))) : [];
  const all = u.loc === "b" ? ["run"] : u.loc !== "p" ? [] : u.pr ? ["stand"].concat(bpA(u, "Teleport") ? ["run"] : []) : ["run"].concat(bpHas(u) && bpHand(u) ? ["throw"] : [], bpHits(u) ? ["slam"] : [], bpHand(u) && !bpHas(u) ? ["steal"] : [], bpA(u, "Transform") ? ["form"] : [], bpA(u, "Illegal") && u.role !== "Guard" && !bpHas(u) && !g.sht ? ["shoot"] : []);
  if (u.loc === "b" && (g.sd || !bpClear(bpEntry(u.side)) || g.ball.h === bpEntry(u.side))) return [];
  return all.filter(k => bpTokOK(u, k) || bpCards(u, k).length);
}
const bpDrawMax = s => Math.max(1, BP.g.team[s].cards);
