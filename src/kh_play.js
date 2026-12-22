const KP_LS = "ewp_kh_play_v1";
const KP_MM = 25.4;
const KP_SCN = {1: "Kill!", 2: "Invade!", 3: "Dominate!", 4: "Pillage!", 5: "Loot!", 6: "Kill and Pillage!", 7: "Hilltop Defence", 8: "Forest Ambush"};
const KP_SCN_OK = [1];
const KP_SCN_TXT = {
  1: "Score the points cost of every enemy unit you rout. Win by at least 10% of the game size, otherwise it is a draw. Six turns each, then a die: on 4+ both sides get one more."
};
const KP_SIDE = ["You", "AI"];
const KP_FILES = {T: 5, R: 5, H: 10, L: 10};
const KP_TER = {
  wood: ["Wood", "difficult", 4], field: ["Crop field", "difficult", 1], rock: ["Rocky ground", "difficult", 1],
  bldg: ["Building", "blocking", 4], wall: ["Low wall", "obstacle", 1], hedge: ["Hedge", "obstacle", 1], hill: ["Hill", "hill", 2]
};
const KP_UPDATES = [
  ["v1.139", "Setup, battlefield with terrain, deployment"]
];
const KP_PLANNED = ["Orders, charges, shooting, melee and Nerve: the first full game", "Smarter AI with Easy, Normal and Hard, and a win-rate simulator", "All eight scenarios and the remaining special rules"];
const KP = {rq: [], notes: [], show: true, g: null, view: null, drag: null, dragT: 0, menu: null, sel: null, setup: {}, saved: null, place: null};
try { KP.show = localStorage.getItem(KP_LS + ":dice") !== "0"; } catch (e) {}

const kpUnit = id => KP.g ? KP.g.units.find(u => u.id === id) : null;
const kpIn = u => u.x != null && !u.dead && !u.off;
const kpRoll = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n + 1; };
const kpLists = () => khLists.filter(l => l.units.some(u => khProfile(l, u)));
const kpNorm = a => (a % 360 + 540) % 360 - 180;
const kpDir = (dx, dy) => (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360;

function kpClean(t) {
  let s = t.trim();
  while (s[0] === "(") s = s.slice(1);
  const o = (s.match(/\(/g) || []).length;
  let c = (s.match(/\)/g) || []).length;
  while (c > o && s.endsWith(")")) { s = s.slice(0, -1); c--; }
  return s.trim();
}
const kpHas = (u, r) => u.R.includes(r);
const kpNum = (u, r) => u.R.reduce((a, s) => { const m = s.match(/^(.*) \(([+-]?\d+)\)$/); return m && m[1] === r ? a + +m[2] : a; }, 0);
const kpInd = u => kpHas(u, "Individual") || kpHas(u, "Skirmisher");
const kpFly = u => kpHas(u, "Fly");
const kpNimble = u => kpHas(u, "Nimble") || kpInd(u) || kpFly(u);
const kpEng = u => u.type === "War Engine";

function kpAtt(s) { const m = String(s).match(/^1?D6\+(\d+)$/); return m ? [+m[1], 1] : [parseInt(s) || 0, 0]; }
function kpGuns(p, R) {
  const all = p.sp.join(", "), ra = parseInt(p.r.ra), out = [];
  const [att, d6] = kpAtt(p.r.att);
  const per = all.match(new RegExp((KH.sizes[p.r.s] || "x") + ": (\\d+) Attacks")), one = all.match(/(\d+) Attacks/);
  const pi = R.reduce((a, s) => { const m = s.match(/^Piercing \(([+-]?\d+)\)$/); return m ? a + +m[1] : a; }, 0);
  const vi = R.includes("Vicious") || R.includes("Vicious (ranged attacks only)"), el = R.includes("Elite");
  if (ra) {
    const W = [[/Repeating Crossbow/i, 18, "Repeating crossbows"], [/Crossbow/i, 24, "Crossbows"], [/Arquebus/i, 24, "Arquebuses"], [/Hand Cannon/i, 18, "Hand cannons"], [/Short ?bow/i, 18, "Short bows"], [/\bBows?\b/i, 24, "Bows"], [/Sling/i, 24, "Slings"], [/Atlatl/i, 18, "Atlatls", 1], [/Pistol/i, 12, "Pistols", 1], [/Thrown Weapon|Throwing Weapon/i, 12, "Thrown weapons", 1]];
    let w = p.type === "War Engine" ? [0, 48, p.b.name] : W.find(x => x[0].test(all)) || [0, 24, "Ranged attack"];
    const rg = all.match(/(\d+)" Range/i), bl = all.match(/Blast \((D\d(?:\+\d)?)\)/);
    out.push({n: w[2], r: rg ? +rg[1] : w[1] + (/Atlatl \(\+6/.test(all) ? 6 : 0), n1: per ? +per[1] : one ? +one[1] : att, d6: per || one ? 0 : d6, ra, pi, vi, el, bl: bl ? bl[1] : "", ind: R.includes("Indirect Fire"), rel: R.includes("Reload!"), nomv: !!w[3], dev: R.includes("Devastating")});
  }
  const base = {n1: 1, d6: 0, ra: 4, pi: 0, vi, el, bl: "", ind: false, rel: false, nomv: false, dev: R.includes("Devastating")};
  R.forEach(s => { const m = s.match(/^Breath Attack \((\d+|Att)\)$/); if (m) out.push(Object.assign({}, base, {n: "Breath attack", r: 12, n1: m[1] === "Att" ? att : +m[1], d6: m[1] === "Att" ? d6 : 0, fix: 1, vi: vi || (p.on || []).some(o => /Noxious/.test(o.t)), nomv: true})); });
  if (R.includes("Light Ballista")) out.push(Object.assign({}, base, {n: "Light ballista", r: 36, n1: 2, ra: 5, pi: 2, bl: "D3"}));
  if (R.includes("Pilum")) out.push(Object.assign({}, base, {n: "Pilum", r: 12, n1: 10, ra: 5, nomv: true, once: 1}));
  if (R.includes("Throwing Axes")) out.push(Object.assign({}, base, {n: "Throwing axes", r: 12, n1: 10, ra: 5, nomv: true, once: 1}));
  const v = p.vet && p.vet.n;
  if (v === "Weighted Throwing Axes") out.push(Object.assign({}, base, {n: "Weighted throwing axes", r: 12, pi: 2, fix: 1, nomv: true}));
  if (v === "Yew Longbow") out.push(Object.assign({}, base, {n: "Yew longbow", r: 24, pi: 1}));
  if (v === "Naptha Grenade") out.push(Object.assign({}, base, {n: "Naptha grenade", r: 12, pi: 2, bl: "D6", nomv: true}));
  return out;
}
function kpSize(p) {
  const big = /50x100mm/.test(p.sp.join(",")), t = p.type.replace(/^Hero \((.*)\)$/, "$1");
  if (/25x50mm/.test(p.sp.join(","))) return [25, 50];
  if (big) return [50, 100];
  return ({"Infantry": [20, 20], "Inf": [20, 20], "Large Infantry": [40, 40], "Large Inf": [40, 40], "Cavalry": [25, 50], "Cav": [25, 50]})[t] || [50, 50];
}
function kpHeight(p) {
  const m = p.sp.join(",").match(/Height (\d)/);
  if (m) return +m[1];
  const t = p.type.replace(/^Hero \((.*)\)$/, "$1");
  return ({"Infantry": 1, "Inf": 1, "Large Infantry": 2, "Large Inf": 2, "Cavalry": 2, "Cav": 2, "Large Cavalry": 3, "Large Cav": 3, "Monster": 4, "Mon": 4})[t] || 1;
}
function kpMk(l, e, side, id) {
  const p = khProfile(l, e), R = p.sp.map(kpClean), lg = /^Large/.test(p.b.type);
  const n = p.r.n || 1, fl = n === 1 ? 1 : lg ? (n >= 12 ? 6 : 3) : KP_FILES[p.r.s], rk = Math.ceil(n / fl), b = kpSize(p);
  const ne = String(p.r.ne).split("/"), at = kpAtt(p.r.att);
  return {id, side, nm: p.b.name, sz: p.r.s === "1" ? "" : KH.sizes[p.r.s], type: p.type, hero: /^Hero/.test(p.type), big: /[RHL]/.test(p.r.s), img: p.b.img || "", ally: p.b.src === "a", src: p.b.src, irr: !!p.b.irr, pts: p.pts, n, fl, rk, mw: b[0] / KP_MM, md: b[1] / KP_MM, w: fl * b[0] / KP_MM, d: rk * b[1] / KP_MM, ht: kpHeight(p), sp: parseInt(p.r.sp) || 0, me: parseInt(p.r.me) || 0, de: parseInt(p.r.de), att: at[0], ad6: at[1], wa: ne[0] === "-" ? null : +ne[0], ro: +ne[1], ne: p.r.ne, R, own: (p.b.rules || []).map(r => r[0]), vet: p.vet ? p.vet.n : "", guns: kpGuns(p, R), x: null, y: null, a: side ? 180 : 0, dmg: 0, used: {}};
}

function kpCorners(u, x, y, a) {
  if (x == null) { x = u.x; y = u.y; a = u.a; }
  return kpRectC(x, y, a, u.w / 2, u.d / 2, u.d / 2);
}
function kpRectC(x, y, a, hw, f, b) {
  const F = apFwd(a), R = apRt(a);
  return [[-hw, f], [hw, f], [hw, -b], [-hw, -b]].map(([s, t]) => [x + R[0] * s + F[0] * t, y + R[1] * s + F[1] * t]);
}
const kpRad = u => Math.hypot(u.w, u.d) / 2;
const kpLead = (u, x, y, a) => { if (x == null) { x = u.x; y = u.y; a = u.a; } const F = apFwd(a); return [x + F[0] * u.d / 2, y + F[1] * u.d / 2]; };
const kpDist = (u, v) => Math.hypot(u.x - v.x, u.y - v.y) - kpRad(u) - kpRad(v) > 14 ? Math.hypot(u.x - v.x, u.y - v.y) - kpRad(u) - kpRad(v) : apPolyD(kpCorners(u), kpCorners(v));
const kpOff = P => P.some(p => p[0] < -0.01 || p[1] < -0.01 || p[0] > KP.g.W + 0.01 || p[1] > KP.g.H + 0.01);
const kpTk = t => KP_TER[t.k][1];

function kpRand(rng, a, b) { return a + rng() * (b - a); }
function kpBlob(rng, x, y, rx, ry, n) {
  const P = [], rot = rng() * Math.PI;
  for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, k = kpRand(rng, 0.86, 1.1), px = Math.cos(t) * rx * k, py = Math.sin(t) * ry * k; P.push([x + px * Math.cos(rot) - py * Math.sin(rot), y + px * Math.sin(rot) + py * Math.cos(rot)]); }
  return apHull(P);
}
function kpTerrain(W, H, seed, den) {
  const rng = pcRng(seed), out = [], k = W * H / 3456 * ({l: 0.6, n: 1, h: 1.45}[den] || 1);
  const want = [["hill", 1], ["wood", 2.4], ["bldg", 0.9], ["field", 1], ["rock", 0.9], ["wall", 1.2], ["hedge", 1]];
  const bag = [];
  want.forEach(([t, n]) => { let c = n * k; while (c > 0) { if (c >= 1 || rng() < c) bag.push(t); c--; } });
  bag.forEach(t => {
    for (let tr = 0; tr < 60; tr++) {
      const x = kpRand(rng, 6, W - 6), y = kpRand(rng, 6, H - 6);
      let P;
      if (t === "bldg") P = kpRectC(x, y, Math.floor(rng() * 12) * 15, kpRand(rng, 2, 2.8), kpRand(rng, 1.5, 2), kpRand(rng, 1.5, 2));
      else if (t === "wall" || t === "hedge") P = kpRectC(x, y, Math.floor(rng() * 4) * 45 + kpRand(rng, -8, 8), kpRand(rng, 3, 4), 0.25, 0.25);
      else if (t === "field") P = kpRectC(x, y, kpRand(rng, 0, 90), kpRand(rng, 3.5, 4.5), kpRand(rng, 2.5, 3.2), kpRand(rng, 2.5, 3.2));
      else if (t === "hill") P = kpBlob(rng, x, y, kpRand(rng, 5.5, 7), kpRand(rng, 4, 5), 16);
      else if (t === "wood") P = kpBlob(rng, x, y, kpRand(rng, 3.5, 4.6), kpRand(rng, 2.7, 3.6), 14);
      else P = kpBlob(rng, x, y, kpRand(rng, 2.6, 3.6), kpRand(rng, 2, 2.6), 9);
      if (P.some(p => p[0] < 1 || p[1] < 1 || p[0] > W - 1 || p[1] > H - 1)) continue;
      if (t === "bldg" && Math.abs(y - H / 2) > H / 2 - 12) continue;
      if (out.some(o => apPolyD(o.p, P) < 5)) continue;
      out.push({k: t, p: P, bb: apBB(P), x, y, s: Math.floor(rng() * 1e6)});
      break;
    }
  });
  return out;
}
const kpBoardW = pts => pts <= 1500 ? 48 : 72 + 36 * Math.floor(Math.max(0, pts - 2000) / 1000);

function kpNew(pl, ol, opt) {
  const size = Math.max(khLimitOf(pl), khLimitOf(ol)), W = kpBoardW(size), H = 48;
  const scn = +opt.scn || 1, dif = SK_DIF[opt.dif] ? opt.dif : "n";
  const mk = (l, side) => l.units.filter(e => khProfile(l, e)).map((e, i) => Object.assign(kpMk(l, e, side, (side ? "e" : "p") + (i + 1)), {lbl: String(i + 1)}));
  const g = {v: 1, W, H, size, scn, dif, names: [pl.name, ol.name], fac: [pl.faction, ol.faction], units: mk(pl, 0).concat(mk(ol, 1)), ter: kpTerrain(W, H, Math.floor(Math.random() * 1e9), opt.ter), phase: "roll", turn: 0, side: 0, maxTurn: 6, log: [], eSeed: Math.floor(Math.random() * 1e9), vp: [0, 0], first: 0};
  KP.g = g; KP.place = null; KP.sel = null; KP.view = null; KP.menu = null; KP.rq = []; KP.ord = null; KP.notes = [];
  kpLog(`${KP_SCN[scn]} ${size} points on a ${W}" × ${H}" table: ${pl.name} against ${ol.name}.`);
  kpSave();
}
function kpLog(t, side) { const g = KP.g; g.log.push({r: g.turn, s: side == null ? -1 : side, t}); if (g.log.length > 500) g.log.splice(0, g.log.length - 500); }
function kpNote(t, side, icon) { if (KP.fast) return; KP.notes.push({t, s: side, i: icon || "", at: Date.now()}); }
function kpSave() { if (KP.nosave) return; try { localStorage.setItem(KP_LS, JSON.stringify(KP.g)); } catch (e) {} }
function kpLoadSaved() { try { const g = JSON.parse(localStorage.getItem(KP_LS) || "null"); return g && g.v === 1 && g.units ? g : null; } catch (e) { return null; } }

function kpQ(lab, dice) { if (!KP.fast) KP.rq.push({lab, dice}); }
function kpShow(cb, title, sub) {
  const rq = KP.rq.slice(); KP.rq = [];
  if (!rq.length || KP.fast || !KP.show || rq.reduce((s, r) => s + r.dice.length, 0) > KHD_MAX3D) { cb(); return; }
  kpSave(); kpRender();
  if (!pcDice(() => rq.map(r => ({label: r.lab, dice: r.dice})), `<b>${esc(title || "Dice")}</b><small>${esc(sub || "")}</small>`, null, cb)) cb();
}
function kpRollOff(what) {
  const w = [];
  let a, b;
  do { a = kpRoll(6); b = kpRoll(6); w.push([a, b]); } while (a === b);
  w.forEach(([p, q], i) => kpQ(`${i ? "Tie, roll again: " : ""}${what} (blue you, red AI)`, [pcDie("d6", p, "S", p > q), pcDie("d6", q, "A", q > p)]));
  return {win: a > b ? 0 : 1, a, b};
}

function kpMirror() {
  const g = KP.g, m = p => [g.W - p[0], g.H - p[1]];
  g.ter.forEach(t => { t.p = t.p.map(m); t.bb = apBB(t.p); [t.x, t.y] = m([t.x, t.y]); });
  (g.obj || []).forEach(o => { [o.x, o.y] = m([o.x, o.y]); });
}
function kpZones(side) { const g = KP.g, H = g.H; return side ? [[0, 0, g.W, H / 2 - 12]] : [[0, H / 2 + 12, g.W, H]]; }
const kpInZone = (P, z) => P.every(p => p[0] >= z[0] - 0.01 && p[0] <= z[2] + 0.01 && p[1] >= z[1] - 0.01 && p[1] <= z[3] + 0.01);

function kpStartRoll() {
  const g = KP.g, r = kpRollOff("Pick a table edge");
  g.rollWin = r.win;
  kpLog(`Roll for table edges: you ${r.a}, AI ${r.b}. ${r.win ? "The AI picks its edge and places first." : "You pick your edge and place first."}`, r.win);
  kpShow(() => { if (r.win) { if (kpRoll(2) === 1) kpMirror(); kpStartDeploy(1); } else { g.phase = "zone"; kpSave(); kpRender(); } }, r.win ? "The AI won the roll" : "You won the roll", "");
}
function kpStartDeploy(first) {
  const g = KP.g;
  g.phase = "deploy"; g.depSide = first; g.depN = [1, 1]; g.depFirst = first;
  kpDeployNext();
}
const kpToDeploy = side => KP.g.units.filter(u => u.side === side && u.x == null && !u.dead);
function kpDeployNext() {
  const g = KP.g;
  if (!kpToDeploy(0).length && !kpToDeploy(1).length) { kpEndDeploy(); return; }
  if (!kpToDeploy(g.depSide).length) g.depSide = 1 - g.depSide;
  if (g.depSide === 1) { kpAIDeploy(); kpDepDone(); return; }
  const L = kpToDeploy(0);
  if (KP.auto) { kpAIDeployFor(0); kpDepDone(); return; }
  if (!KP.place || !L.some(u => u.id === KP.place.id)) KP.place = {id: L[0].id, x: null, y: null, a: 0};
  kpSave(); kpRender();
}
function kpDepDone() {
  const g = KP.g, s = g.depSide;
  g.depN[s]--;
  if (g.depN[s] > 0 && kpToDeploy(s).length) { kpDeployNext(); return; }
  g.depN[s] = 1; g.depSide = 1 - s;
  kpDeployNext();
}
function kpPlaceWhy(u, x, y, a) {
  const g = KP.g, P = kpCorners(u, x, y, a);
  if (!kpZones(u.side).some(z => kpInZone(P, z))) return "Must be wholly in your set-up area";
  return kpRestWhy(u, x, y, a, 1);
}
function kpRestWhy(u, x, y, a, dep) {
  const g = KP.g, P = kpCorners(u, x, y, a), r = kpRad(u);
  if (kpOff(P)) return "Would leave the table";
  for (const t of g.ter) if ((kpTk(t) === "blocking" || (kpTk(t) === "obstacle" && kpEng(u) && !dep)) && apOverlap(P, t.p, -0.01)) return `On top of ${KP_TER[t.k][0].toLowerCase()}`;
  for (const v of g.units) {
    if (v === u || !kpIn(v) || Math.hypot(v.x - x, v.y - y) > r + kpRad(v) + 1.1) continue;
    const d = apPolyD(P, kpCorners(v));
    if (v.side === u.side ? d < 0.04 : d < 0.985) return v.side === u.side ? `Touches ${v.nm}` : `Within 1" of ${v.nm}`;
  }
  return "";
}
function kpPlaceTap(p) {
  const g = KP.g, pl = KP.place;
  if (!pl) return;
  const u = kpUnit(pl.id), Z = kpZones(0).slice().sort((A, B) => Math.abs((A[0] + A[2]) / 2 - p.x) - Math.abs((B[0] + B[2]) / 2 - p.x))[0];
  const P = kpCorners(u, 0, 0, pl.a), bb = apBB(P);
  pl.x = Math.max(Z[0] - bb[0], Math.min(Z[2] - bb[2], p.x));
  pl.y = Math.max(Z[1] - bb[1] + 0.01, Math.min(Z[3] - bb[3], p.y));
  pl.why = kpPlaceWhy(u, pl.x, pl.y, pl.a);
  kpRender();
}
function kpPlaceRot(d) { const pl = KP.place; pl.a = (pl.a + d + 360) % 360; if (pl.x != null) kpPlaceTap(pl); else kpRender(); }
function kpPlaceDone() {
  const pl = KP.place, u = pl && kpUnit(pl.id);
  if (!u || pl.x == null || kpPlaceWhy(u, pl.x, pl.y, pl.a)) return;
  Object.assign(u, {x: pl.x, y: pl.y, a: pl.a});
  kpLog(`You place ${kpNm(u)}.`, 0);
  KP.place = null;
  kpDepDone();
}
const kpNm = u => `${u.lbl} ${u.nm}`;
function kpRole(u) {
  if (kpEng(u)) return "eng";
  if (u.hero && kpInd(u)) return "hero";
  if (u.guns.length && u.guns[0].r >= 18 && u.me >= 5 || (u.guns.length && u.guns[0].r >= 18 && !u.me)) return "shoot";
  if (/Cav/.test(u.type) || u.type === "Monster" || u.sp >= 8) return "cav";
  return "foot";
}
function kpAIDeploy() { kpAIDeployFor(1); }
function kpAIDeployFor(side) {
  const g = KP.g, order = {foot: 0, shoot: 1, eng: 2, cav: 3, hero: 4};
  const u = kpToDeploy(side).sort((a, b) => order[kpRole(a)] - order[kpRole(b)] || b.pts - a.pts)[0];
  const Z = kpZones(side), foes = g.units.filter(v => v.side !== side && kpIn(v)), mine = g.units.filter(v => v.side === side && kpIn(v)), role = kpRole(u);
  let best = null;
  Z.forEach(z => {
    const tall = z[3] - z[1] > z[2] - z[0], tx = g.W / 2, ty = g.H / 2;
    const face = !tall ? (side ? 180 : 0) : (z[0] + z[2]) / 2 < tx ? 90 : (z[0] + z[2]) / 2 > tx + 1 ? 270 : null;
    (face == null ? [90, 270] : [face]).forEach(a => {
      const F = apFwd(a), bb = apBB(kpCorners(u, 0, 0, a)), n = 26, m = 5;
      for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
        const f = i / n, e = j / m;
        const x = tall ? kpMix(z[0] - bb[0], z[2] - bb[2], e) : kpMix(z[0] - bb[0], z[2] - bb[2], f), y = tall ? kpMix(z[1] - bb[1], z[3] - bb[3], f) : kpMix(z[1] - bb[1] + 0.02, z[3] - bb[3] - 0.02, e);
        if (kpPlaceWhy(u, x, y, a)) continue;
        const depth = Math.abs((tx - x) * F[0] + (ty - y) * F[1]), side1 = Math.abs((x - tx) * F[1]) + Math.abs((y - ty) * F[0]);
        let s = 0;
        const span = (tall ? g.H : g.W) / 2;
        if (role === "foot") s -= depth * 0.6 + side1 * 0.35;
        else if (role === "shoot") s -= Math.abs(depth - 14) * 0.5 + side1 * 0.3;
        else if (role === "eng") s -= Math.abs(depth - 20) * 0.6 + side1 * 0.25;
        else if (role === "cav") s -= Math.abs(side1 - span * 0.68) * 0.5 + depth * 0.35;
        else s -= Math.abs(depth - 18) * 0.5;
        mine.forEach(v => { const dd = Math.hypot(v.x - x, v.y - y); if (role === "hero") s += Math.max(0, 7 - dd) * 0.35; else { const gap = apPolyD(kpCorners(u, x, y, a), kpCorners(v)); if (gap < 0.8) s -= 3; const ahead = (v.x - x) * F[0] + (v.y - y) * F[1], lat = Math.abs((v.x - x) * F[1] - (v.y - y) * F[0]); if (ahead > 1 && lat < (v.w + u.w) / 2 - 0.3) s -= role === "eng" || role === "shoot" ? 7 : 5; if (ahead < -1 && lat < (v.w + u.w) / 2 - 0.3) s -= 5; } });
        foes.forEach(v => { const dd = Math.hypot(v.x - x, v.y - y); if (kpRole(v) === "eng" || kpRole(v) === "shoot") { if (role === "cav") s += Math.max(0, 40 - dd) * 0.05; } else if (role === "shoot" || role === "foot") s += Math.max(0, 36 - dd) * 0.05; });
        const front = kpRectC(x, y, a, u.w / 2, u.d / 2 + 9, 0);
        g.ter.forEach(t => { const k = kpTk(t); if (role !== "hero" && apOverlap(front, t.p)) s -= k === "blocking" ? 9 : k === "difficult" ? (kpHas(u, "Pathfinder") ? 0 : 3) : k === "obstacle" ? 1.5 : 0; if (k === "hill" && apOverlap(kpCorners(u, x, y, a), t.p) && (role === "eng" || role === "shoot")) s += 6; });
        s += pcErrH(`${g.eSeed}:dep:${u.id}:${i}:${j}:${a}`) * (g.dif === "e" ? 9 : g.dif === "n" ? 4 : 1.5);
        if (!best || s > best.s) best = {s, x, y, a};
      }
    });
  });
  if (!best) { u.dead = true; u.nodep = true; kpLog(`${kpNm(u)} does not fit in the set-up area and is left out.`, side); return; }
  Object.assign(u, {x: best.x, y: best.y, a: best.a});
  kpLog(`${side ? "The AI places" : "Placed"} ${kpNm(u)}.`, side);
}
const kpMix = (a, b, f) => a + (b - a) * f;
function kpEndDeploy() {
  const g = KP.g;
  KP.place = null;
  g.phase = "ready";
  kpLog("Both armies are set up.");
  kpSave(); kpRender();
}

function kpOpen() {
  let el = document.getElementById("kp");
  if (!el) {
    el = document.createElement("div");
    el.id = "kp";
    el.className = "sk kp";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Kings of War: Historical, play against the AI");
    document.body.appendChild(el);
    el.addEventListener("click", kpClick);
    el.addEventListener("change", kpChange);
  }
  if (!KP.g) { const s = kpLoadSaved(); if (s && s.phase !== "over") KP.saved = s; }
  el.classList.add("open");
  document.body.classList.add("sk-on");
  try { localStorage.setItem(KP_LS + ":open", "1"); } catch (e) {}
  if (matchMedia("(pointer:coarse)").matches) pcFull(true);
  if (!KP.fsL) { KP.fsL = true; const f = () => { const e = document.getElementById("kp"); if (e && e.classList.contains("open") && KP.g) kpRender(); }; document.addEventListener("fullscreenchange", f); window.addEventListener("resize", f); }
  kpRender();
}
function kpClose() {
  clearTimeout(KP.timer);
  const el = document.getElementById("kp");
  if (el) el.classList.remove("open");
  document.body.classList.remove("sk-on");
  try { localStorage.removeItem(KP_LS + ":open"); } catch (e) {}
  pcFull(false);
}
function kpResume() {
  if (!KP.saved) return;
  Object.assign(KP, {g: KP.saved, saved: null, view: null, place: null, ord: null, rq: [], notes: [], sel: null});
  const g = KP.g;
  if (g.phase === "deploy") kpDeployNext();
  else kpRender();
}
window.addEventListener("load", () => {
  let re = false;
  try { re = localStorage.getItem(KP_LS + ":open") === "1"; } catch (e) {}
  if (!re || typeof game === "undefined" || game !== "kh") return;
  setTimeout(() => { try { kpOpen(); if (KP.saved) kpResume(); } catch (e) {} }, 60);
});

function kpApplyView() {
  if (KP.vRaf) return;
  KP.vRaf = requestAnimationFrame(() => {
    KP.vRaf = 0;
    const svg = document.getElementById("kpSvg");
    if (!svg) return;
    svg.setAttribute("viewBox", pcVB(KP, KP.g.W, KP.g.H));
    document.querySelectorAll("#kp .sk-float").forEach(x => x.remove());
    kpFloat();
    const r = document.querySelector("#kp .sk-vreset");
    if (r) r.hidden = !KP.view;
  });
}
function kpZoomAt(cx, cy, f) { if (pcZoomAt(KP, document.getElementById("kpSvg"), KP.g.W, KP.g.H, cx, cy, f)) kpApplyView(); }
function kpPt(ev) {
  const svg = document.getElementById("kpSvg"), m = svg && svg.getScreenCTM();
  if (!m) return {x: 0, y: 0};
  const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
  const p = pt.matrixTransform(m.inverse());
  return {x: p.x, y: p.y};
}
function kpHit(p) {
  const L = KP.g.units.filter(kpIn);
  return L.find(u => apInPoly([p.x, p.y], kpCorners(u))) || L.filter(u => Math.hypot(u.x - p.x, u.y - p.y) < 1.1).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0] || null;
}
function kpDragPick(ev) {
  const pl = KP.place, p = kpPt(ev);
  if (pl && pl.x != null) { const u = kpUnit(pl.id); return apInPoly([p.x, p.y], kpCorners(u, pl.x, pl.y, pl.a)) || Math.hypot(p.x - pl.x, p.y - pl.y) < 1.2 ? u : null; }
  return null;
}
function kpDragMove(svg, ev) {
  const D = KP.drag;
  if (!D) return;
  if (!D.moved && Math.hypot(ev.clientX - D.x, ev.clientY - D.y) < 5) return;
  if (!D.moved) { const p0 = kpPt({clientX: D.x, clientY: D.y}), o = KP.place; D.ox = o.x - p0.x; D.oy = o.y - p0.y; }
  D.moved = true; KP.dragT = Date.now();
  const p = kpPt(ev);
  kpPlaceTap({x: p.x + D.ox, y: p.y + D.oy});
}
function kpDragEnd() { if (KP.drag && KP.drag.moved) KP.dragT = Date.now(); KP.drag = null; }
function kpBoardClick(ev) {
  if (KP.dragT && Date.now() - KP.dragT < 300) return;
  const g = KP.g, p = kpPt(ev);
  if (KP.menu) { KP.menu = null; kpRender(); return; }
  if (KP.place && g.phase === "deploy") { kpPlaceTap(p); return; }
  const h = kpHit(p);
  KP.sel = h ? h.id : null;
  kpRender();
}

const kpF = n => (+n).toFixed(2);
const kpPts = P => P.map(p => kpF(p[0]) + "," + kpF(p[1])).join(" ");
function kpUnitSvg(u, x, y, a, cls) {
  const hw = u.w / 2, hd = u.d / 2, lg = u.mw * 0.86, cav = u.md > u.mw * 1.4;
  let m = "";
  for (let r = 0; r < u.rk; r++) for (let f = 0; f < u.fl; f++) {
    const cx = -hw + (f + 0.5) * u.mw, cy = -hd + (r + 0.5) * u.md;
    m += cav ? `<ellipse cx="${kpF(cx)}" cy="${kpF(cy)}" rx="${kpF(lg * 0.38)}" ry="${kpF(u.md * 0.42)}"/>` : `<circle cx="${kpF(cx)}" cy="${kpF(cy)}" r="${kpF(Math.min(u.mw, u.md) * 0.38)}"/>`;
  }
  const flip = Math.abs(kpNorm(a)) > 91 ? 180 : 0, ghost = /ghost/.test(cls || "");
  const badge = Math.min(0.95, Math.max(0.6, Math.min(u.w, u.d) * 0.42));
  const st = ghost ? "" : (u.wav ? "〰" : "") + (u.dis && !u.wav ? "!" : "") + (u.loot && u.loot.length ? "💰" : "");
  const txt = ghost ? u.lbl : `${u.lbl}${st ? " " + st : ""}`;
  const dm = !ghost && u.dmg ? `<g transform="rotate(${-a}) translate(${kpF(Math.min(1.6, kpRad(u) * 0.8))} ${kpF(-Math.min(1.4, kpRad(u) * 0.7))})"><circle r="0.62" class="kp-dmg"/><text class="kp-dmgt" y="0.27">${u.dmg}</text></g>` : "";
  return `<g class="kp-u s${u.side} ${cls || ""}${KP.sel === u.id && !ghost ? " sel" : ""}" transform="translate(${kpF(x)} ${kpF(y)}) rotate(${kpF(a)})"><rect x="${kpF(-hw)}" y="${kpF(-hd)}" width="${kpF(u.w)}" height="${kpF(u.d)}" class="kp-base"/><g class="kp-m">${m}</g><path d="M${kpF(-hw)},${kpF(-hd)} H${kpF(hw)}" class="kp-front"/><path d="M-0.35,${kpF(-hd)} L0,${kpF(-hd - 0.5)} L0.35,${kpF(-hd)} Z" class="kp-tip"/><g transform="rotate(${flip})"><text class="kp-lbl" y="${kpF(badge * 0.36)}" font-size="${kpF(badge * 1.15)}">${esc(txt)}</text></g>${dm}</g>`;
}
function kpTerSvg(t) {
  const P = kpPts(t.p);
  if (t.k === "wood") { const rng = pcRng(t.s), c = []; for (let i = 0; i < 60 && c.length < 15; i++) { const x = kpMix(t.bb[0], t.bb[2], rng()), y = kpMix(t.bb[1], t.bb[3], rng()); if (apInPoly([x, y], t.p) && !c.some(q => Math.hypot(q[0] - x, q[1] - y) < 1.1)) c.push([x, y, 0.55 + rng() * 0.45]); } return `<polygon points="${P}" class="kp-wood"/>${c.map(q => `<circle cx="${kpF(q[0])}" cy="${kpF(q[1])}" r="${kpF(q[2])}" class="kp-tree"/>`).join("")}`; }
  if (t.k === "rock") { const rng = pcRng(t.s); let o = ""; for (let i = 0; i < 9; i++) { const x = kpMix(t.bb[0], t.bb[2], rng()), y = kpMix(t.bb[1], t.bb[3], rng()); if (apInPoly([x, y], t.p)) o += `<circle cx="${kpF(x)}" cy="${kpF(y)}" r="${kpF(0.25 + rng() * 0.35)}" class="kp-stone"/>`; } return `<polygon points="${P}" class="kp-rock"/>${o}`; }
  if (t.k === "field") return `<polygon points="${P}" class="kp-field"/><polygon points="${P}" fill="url(#kpCrop)"/>`;
  if (t.k === "hill") { const c = t.p.length === 4 ? "" : `<polygon points="${kpPts(t.p.map(p => [t.x + (p[0] - t.x) * 0.62, t.y + (p[1] - t.y) * 0.62]))}" class="kp-hill in"/>`; return `<polygon points="${P}" class="kp-hill"/>${c}`; }
  if (t.k === "bldg") { const [a, b, c, d] = t.p, m1 = [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2], m2 = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2]; return `<polygon points="${P}" class="kp-bldg"/><polygon points="${kpPts([a, b, m2, m1])}" class="kp-roof"/><line x1="${kpF(m1[0])}" y1="${kpF(m1[1])}" x2="${kpF(m2[0])}" y2="${kpF(m2[1])}" class="kp-ridge"/>`; }
  return `<polygon points="${P}" class="kp-${t.k}"/>`;
}
const kpTerOrder = {road: 0, hill: 1, field: 2, rock: 3, wall: 4, hedge: 4, bldg: 5, wood: 6};
function kpSvg() {
  const g = KP.g, W = g.W, H = g.H, o = [`<defs><radialGradient id="kpGrass" cx="50%" cy="45%" r="80%"><stop offset="0" stop-color="#66793f"/><stop offset="0.7" stop-color="#556835"/><stop offset="1" stop-color="#435229"/></radialGradient><pattern id="kpTuft" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M1,1.3 l.15,-.4 l.15,.4 M3.6,3.9 l.15,-.4 l.15,.4 M4.2,1.2 l.1,-.3 M1.6,3.4 l.1,-.3" stroke="rgba(20,30,5,.35)" stroke-width=".07" fill="none"/></pattern><pattern id="kpCrop" width=".8" height=".8" patternUnits="userSpaceOnUse" patternTransform="rotate(20)"><path d="M0,.4 H.8" stroke="rgba(90,65,10,.5)" stroke-width=".16"/></pattern></defs>`];
  o.push(`<rect x="-30" y="-10" width="${W + 60}" height="${H + 20}" class="kp-surr"/><rect width="${W}" height="${H}" fill="url(#kpGrass)"/><rect width="${W}" height="${H}" fill="url(#kpTuft)"/>`);
  g.ter.slice().sort((a, b) => kpTerOrder[a.k] - kpTerOrder[b.k]).forEach(t => o.push(kpTerSvg(t)));
  if (["roll", "zone", "deploy"].includes(g.phase)) [0, 1].forEach(s => kpZones(s).forEach(z => o.push(`<rect x="${z[0]}" y="${z[1]}" width="${z[2] - z[0]}" height="${z[3] - z[1]}" class="kp-zone z${s}"/><text x="${(z[0] + z[2]) / 2}" y="${s ? z[1] + 1.8 : z[3] - 0.8}" class="kp-ztxt">${s ? "AI set-up area" : "Your set-up area"}</text>`)));
  o.push(`<line x1="0" y1="${H / 2}" x2="${W}" y2="${H / 2}" class="kp-mid"/>`);
  g.units.filter(kpIn).forEach(u => o.push(kpUnitSvg(u, u.x, u.y, u.a, "")));
  const pl = KP.place;
  if (pl && pl.x != null) o.push(kpUnitSvg(kpUnit(pl.id), pl.x, pl.y, pl.a, "ghost" + (pl.why ? " bad" : "")));
  o.push(`<rect width="${W}" height="${H}" class="kp-frame"/>`);
  return `<svg id="kpSvg" viewBox="${pcVB(KP, W, H)}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">${o.join("")}</svg>`;
}

const kpBtn = (k, t, d, cls) => `<button class="tbtn${cls ? " " + cls : ""}" data-kp="${k}"${d || ""}>${t}</button>`;
const kpWhy = t => `<span class="sk-fwhy">${t}</span>`;
function kpFloatSpec() {
  const g = KP.g, C = {x: g.W / 2, y: g.H / 2, r: 0};
  if (g.phase === "roll") return {...C, h: kpBtn("rolloff", "🎲 Roll for table edges", "", "primary")};
  if (g.phase === "zone") return {...C, h: kpWhy("You won the roll. Pick your table edge; you place the first unit. Your side is always drawn at the bottom.") + kpBtn("zone", "This edge", ` data-z="s"`, "primary") + kpBtn("zone", "The other edge", ` data-z="n"`)};
  if (g.phase === "deploy" && KP.place) {
    const pl = KP.place, u = kpUnit(pl.id);
    if (pl.x == null) return {...C, h: kpWhy(`Tap inside your set-up area to place ${esc(kpNm(u))}${u.sz ? ` (${u.sz})` : ""}`)};
    return {x: pl.x, y: pl.y, r: kpRad(u) + 0.3, h: `${pl.why ? kpWhy(esc(pl.why)) : ""}${kpBtn("rot", "↺ 15°", ` data-d="-15"`)}${kpBtn("rot", "↻ 15°", ` data-d="15"`)}${kpBtn("place", `✓ Place ${esc(u.lbl)}`, pl.why ? " disabled" : "", "primary")}`};
  }
  if (g.phase === "ready") return {...C, h: kpWhy("Both armies are set up. Turns, orders and fighting arrive with the next version.") + kpBtn("newgame", "↺ New game")};
  return null;
}
function kpFloat() {
  const el = document.getElementById("kp"), svg = document.getElementById("kpSvg"), board = el && el.querySelector(".sk-board");
  if (!board || !svg) return;
  const f = kpFloatSpec(), m = svg.getScreenCTM();
  if (!f || !m) return;
  const br = board.getBoundingClientRect(), d = document.createElement("div");
  d.className = "sk-float";
  d.innerHTML = f.h;
  board.appendChild(d);
  const w = d.offsetWidth, h = d.offsetHeight, px = m.a * f.x + m.e - br.left;
  let top = m.d * (f.y + f.r) + m.f - br.top + 6;
  if (top + h > board.clientHeight - 4) top = m.d * (f.y - f.r) + m.f - br.top - h - 6;
  d.style.left = Math.max(4, Math.min(px - w / 2, board.clientWidth - w - 4)) + "px";
  d.style.top = Math.max(2, Math.min(top, board.clientHeight - h - 4)) + "px";
}

function kpCardHtml(u) {
  const c = [];
  if (u.dead) c.push(["Routed", 1]);
  if (u.wav) c.push(["Wavering: Halt, Change Facing or Back only", 1]);
  if (u.dis || u.wav) c.push(["Disordered: no shooting", 1]);
  if (u.ord) c.push([KP_ORD[u.ord] || u.ord]);
  if (u.loot && u.loot.length) c.push([`💰 Loot ${u.loot.length}`]);
  return `<div class="sk-lsu">${u.img ? `<span class="sk-pic big s${u.side}"><img src="${esc(u.img)}" alt="" onerror="this.remove()"></span>` : ""}<div><b class="s${u.side}">${esc(u.lbl)}</b> ${esc(u.nm)}<small>${u.side ? "AI" : "Yours"} · ${u.sz ? esc(u.sz) + " · " : ""}${esc(u.type)} · ${u.pts} pts</small></div></div>
    <div class="sk-stats sm">${[["Sp", u.sp || "-"], ["Me", u.me ? u.me + "+" : "-"], ["Ra", u.guns.length ? u.guns[0].ra + "+" : "-"], ["De", u.de + "+"], ["Att", u.ad6 ? `D6+${u.att}` : u.att], ["Ne", u.ne]].map(([n, v]) => `<div>${n}<b>${esc(v)}</b></div>`).join("")}</div>
    <div class="sk-conds"><span class="sk-cond${u.dmg ? " bad" : ""}">Damage ${u.dmg}</span><span class="sk-cond">Height ${u.ht}</span>${c.map(x => `<span class="sk-cond${x[1] ? " bad" : ""}">${esc(x[0])}</span>`).join("")}</div>
    ${u.R.length ? `<p class="kp-sp"><b>Special:</b> ${esc(u.R.join(", "))}</p>` : ""}${u.vet ? `<p class="kp-sp"><b>Veteran:</b> ${esc(u.vet)}</p>` : ""}
    ${u.guns.map(q => `<p class="kp-sp"><b>${esc(q.n)}:</b> ${q.r}", ${q.d6 ? "D6+" : ""}${q.n1} ${q.n1 === 1 ? "die" : "dice"}, hits on ${q.ra}+${q.bl ? `, Blast (${q.bl})` : ""}${q.pi ? `, Piercing (${q.pi})` : ""}</p>`).join("")}`;
}
const KP_ORD = {halt: "Halted", face: "Changed facing", adv: "Advanced", back: "Went back", side: "Sidestepped", dbl: "At the Double", ch: "Charged"};
function kpLeftHtml() {
  const g = KP.g, u = KP.sel && kpUnit(KP.sel);
  const a = `<div class="sk-lh">Selected unit</div>${u ? kpCardHtml(u) : `<p class="sk-muted">Tap a unit on the map to see it here.</p>`}`;
  let mid;
  if (["roll", "zone", "deploy"].includes(g.phase)) {
    const L = kpToDeploy(0);
    mid = `<div class="sk-lh">Still to place <small>${L.length}</small></div>${L.length ? `<div class="sk-lact">${L.map(x => `<button class="sk-lu ${KP.place && KP.place.id === x.id ? "on" : ""}" data-kpdep="${x.id}" ${g.phase === "deploy" && g.depSide === 0 ? "" : "disabled"}><span><b>${esc(x.lbl)}</b> ${esc(x.nm)}<small>${x.sz ? esc(x.sz) + " · " : ""}${esc(x.type)}</small></span></button>`).join("")}</div>` : `<p class="sk-muted">All your units are placed.</p>`}`;
  } else mid = kpRosterHtml();
  const c = `<div class="sk-lh">Battle log</div><ol class="sk-llog">${g.log.slice(-150).reverse().map(l => `<li class="ls${l.s}">${l.r ? `<small>T${l.r}</small> ` : ""}${esc(l.t)}</li>`).join("")}</ol>`;
  return `<aside class="sk-left"><section class="sk-lb sk-lb1">${a}</section><section class="sk-lb sk-lb2">${mid}</section><section class="sk-lb sk-lb3">${c}</section></aside>`;
}
function kpRosterHtml() {
  const g = KP.g;
  return [0, 1].map(s => `<div class="sk-lh">${s ? "AI army" : "Your army"} <small>${g.units.filter(x => x.side === s && kpIn(x)).length}</small></div><div class="sk-lact">${g.units.filter(x => x.side === s && kpIn(x)).map(x => `<button class="sk-lu${KP.sel === x.id ? " on" : ""}" data-kpsel="${x.id}"><span><b class="s${s}">${esc(x.lbl)}</b> ${esc(x.nm)}<small>${x.sz ? esc(x.sz) + " · " : ""}Nerve ${esc(x.ne)} · damage ${x.dmg}${x.wav ? " · wavering" : x.dis ? " · disordered" : ""}</small></span></button>`).join("")}</div>`).join("");
}
function kpLeftFit() {
  const b = document.querySelector("#kp .sk-game .sk-body");
  if (!b) return;
  const W = b.clientWidth, H = b.clientHeight, small = H < 520, g = KP.g;
  b.style.setProperty("--skl", Math.round(Math.max(small ? 170 : 240, Math.min(small ? 260 : 380, W - H * (g.W + 1) / (g.H + 1)))) + "px");
}
function kpMenuHtml() {
  const fs = !!document.fullscreenElement, canFs = !!document.documentElement.requestFullscreen, mi = (k, t, c) => `<button class="sk-mi${c ? " " + c : ""}" role="menuitem" data-kp="${k}">${t}</button>`;
  if (KP.menu === "surr") return `<div class="sk-menu" role="menu"><p class="sk-muted">Surrender this battle? The AI wins.</p>${mi("surryes", "🏳 Yes, surrender", "exit")}${mi("menuback", "Cancel")}</div>`;
  if (KP.menu === "updates") return `<div class="sk-menu wide" role="menu">${mi("menuback", "‹ Settings")}<h4>Updates</h4><div class="sk-upd">${KP_PLANNED.length ? `<b>Coming next</b><ul>${KP_PLANNED.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}<b>Done</b><ul>${KP_UPDATES.slice().reverse().map(([v, t]) => `<li><b>${esc(v)}</b> ${esc(t)}</li>`).join("")}</ul></div></div>`;
  return `<div class="sk-menu" role="menu">${canFs ? mi("fs", fs ? "⤡ Exit full screen" : "⛶ Full screen") : ""}<label class="sk-mck"><input type="checkbox" id="kpDice" ${KP.show ? "checked" : ""}><span>3D dice<small>Off: results appear at once in the log</small></span></label>${mi("msave", "💾 Save match")}${mi("mload", "📂 Load match")}<div class="sk-msec">Info</div>${mi("mrules", "📖 Historical rules")}${mi("mupd", "🆕 Updates")}${KP.g && KP.g.phase !== "over" && KP.g.turn ? mi("msurr", "🏳 Surrender") : ""}${mi("newgame", "↺ New game")}${mi("close", "⏏ Exit to builder", "exit")}</div>`;
}
const KP_PH = {roll: "Table edges", zone: "Pick an edge", deploy: "Set-up", ready: "Ready", first: "Who goes first", move: "Move", shoot: "Shoot", melee: "Melee", over: "Game over"};
function kpTurnTxt() {
  const g = KP.g;
  if (g.phase === "deploy") return g.depSide === 0 ? "Your unit to place" : "AI is placing";
  if (g.turn && g.phase !== "over") return g.side ? "AI turn" : "Your turn";
  return "";
}
function kpSetupHtml() {
  const ls = kpLists();
  if (!ls.length) return `<div class="sk-setup"><h2>Historical: play against the AI</h2><p>Build and save an army first. Then come back here to pick it and an opponent.</p><p>${kpBtn("mload", "📂 Load a saved match")} ${kpBtn("close", "Back to the builder")}</p></div>`;
  const S = KP.setup, sv = KP.saved;
  if (!ls.some(l => l.id === S.p)) { const c = store(true, KH_CUR); S.p = ls.some(l => l.id === c) ? c : ls[0].id; }
  if (!ls.some(l => l.id === S.o)) S.o = (ls.find(l => l.id !== S.p) || ls[0]).id;
  const opt = id => ls.map(l => `<option value="${esc(l.id)}" ${l.id === id ? "selected" : ""}>${esc(l.name)} · ${esc(khFacName(l.faction))} · ${khPts(l)} pts</option>`).join("");
  const pl = ls.find(l => l.id === S.p), ol = ls.find(l => l.id === S.o), scn = KP_SCN_OK.includes(+S.scn) ? +S.scn : S.scn === "r" ? "r" : 1;
  const size = Math.max(khLimitOf(pl), khLimitOf(ol)), dif = Math.abs(khPts(pl) - khPts(ol));
  return `<div class="sk-setup"><h2>Historical: play against the AI <small>Early access</small></h2>
    <p class="sk-muted">Pick your army and the AI's army. The game follows the Kings of War: Historical rules in this app.</p>
    ${sv ? `<div class="sk-resume"><b>Game in progress</b>: ${esc(sv.names[0])} vs ${esc(sv.names[1])}. ${kpBtn("resume", "Resume", "", "primary")} ${kpBtn("discard", "Discard")}</div>` : ""}
    <div class="sk-pick"><label>Your army<select id="kpP">${opt(S.p)}</select></label><label>AI opponent's army<select id="kpO">${opt(S.o)}</select></label>
      <label>Scenario<select id="kpScn">${KP_SCN_OK.map(n => `<option value="${n}" ${scn === n ? "selected" : ""}>${n}. ${esc(KP_SCN[n])}</option>`).join("")}${KP_SCN_OK.length > 1 ? `<option value="r" ${scn === "r" ? "selected" : ""}>Roll on the Scenario Charts</option>` : ""}</select></label>
      <label>Terrain<select id="kpTer">${[["l", "Light"], ["n", "Normal"], ["h", "Heavy"]].map(([k, t]) => `<option value="${k}" ${(S.ter || "n") === k ? "selected" : ""}>${t}</option>`).join("")}</select></label>
      ${kpDifHtml()}</div>
    <p class="sk-muted">Table: ${kpBoardW(size)}" × 48" for ${size} points. You can pick the same army for both sides.</p>
    ${dif > size * 0.1 ? `<p class="sk-warnline">These armies are ${dif} points apart, so the fight will not be even.</p>` : ""}
    <p>${kpBtn("start", "Set up the battle", "", "primary sk-big")} ${kpBtn("mload", "📂 Load a saved match")} ${kpBtn("close", "Back to the builder")}</p>
    ${kpSimSetup()}
    <h3>Scenario</h3><p class="sk-muted">${scn === "r" ? "Rolled on the book's two Scenario Charts." : `<b>${scn}. ${esc(KP_SCN[scn])}</b> ${esc(KP_SCN_TXT[scn])}`}</p></div>`;
}
const kpDifHtml = () => "";
const kpSimSetup = () => "";
function kpNotesHtml() {
  const L = KP.notes.filter(n => Date.now() - n.at < 4300).slice(-4);
  KP.notes = L;
  return L.length ? `<div class="sk-notes">${L.map(n => `<div class="sk-note ${n.i === "💀" ? "d" : "p"} s${n.s}" style="animation-delay:-${Date.now() - n.at}ms"><span class="sk-note-i">${n.i}</span>${esc(n.t)}</div>`).join("")}</div>` : "";
}
function kpRender() {
  const el = document.getElementById("kp");
  if (!el || !el.classList.contains("open") || KP.nosave) return;
  const g = KP.g, keep = [".sk-lb1", ".sk-lb2"].map(s => { const e = el.querySelector(s); return e ? e.scrollTop : 0; });
  const rot = `<div class="sk-rot"><div><div class="sk-rot-i">📱↻</div><b>Turn your phone sideways</b><p>Play against the AI only works in landscape.</p>${kpBtn("close", "⏏ Exit to builder")}</div></div>`;
  const top = g ? `<div class="sk-tbar"><b class="sk-tname">⚔ <i class="s0">${esc(g.names[0])}</i> <span>vs</span> <i class="s1">${esc(g.names[1])}</i></b><span class="sk-tvp"><i class="s0">${g.vp[0]}</i> – <i class="s1">${g.vp[1]}</i> ${kpVpUnit()}</span><span class="sk-tsp"></span><button class="tbtn${KP.menu ? " on" : ""}" data-kp="menu" aria-haspopup="menu" aria-expanded="${KP.menu ? "true" : "false"}">⚙ Settings ▾</button></div>` : "";
  const bot = g ? `<div class="sk-bbar"><span class="sk-bround">${g.phase === "over" ? "Game over" : g.turn ? `Turn ${g.turn} of ${g.maxTurn}` : "Setup"} · ${esc(KP_SCN[g.scn])}</span><span class="sk-bphase">${KP_PH[g.phase] || ""}</span><span class="sk-bturn s${g.side}">${kpTurnTxt()}</span><span class="sk-tsp"></span></div>` : "";
  el.innerHTML = `<input type="file" id="kpFile" accept=".json,application/json" hidden>` + (g ? `<div class="sk-game">${top}<div class="sk-body">${kpLeftHtml()}<div class="sk-board">${kpSvg()}${kpNotesHtml()}<button class="tbtn sk-vreset" data-kp="vreset" ${KP.view ? "" : "hidden"} title="Show the whole table">⟲ Whole table</button></div></div>${bot}${KP.menu ? kpMenuHtml() : ""}</div>` : `<div class="sk-body setup"><div class="sk-panel">${kpSetupHtml()}</div></div>`) + rot;
  kpLeftFit();
  [".sk-lb1", ".sk-lb2"].forEach((s, i) => { const e = el.querySelector(s); if (e && keep[i]) e.scrollTop = keep[i]; });
  const svg = el.querySelector("#kpSvg");
  if (svg) {
    svg.addEventListener("click", kpBoardClick);
    pcZoomBind(svg, KP, {W: g.W, H: g.H, zoom: kpZoomAt, pick: kpDragPick, dragMove: kpDragMove, dragEnd: kpDragEnd, apply: kpApplyView});
    kpFloat();
  }
}
const kpVpUnit = () => "pts";

function kpStart() {
  const ls = kpLists(), S = KP.setup, pl = ls.find(l => l.id === S.p), ol = ls.find(l => l.id === S.o);
  if (!pl || !ol) return;
  KP.saved = null;
  kpNew(pl, ol, {dif: S.dif, scn: S.scn || 1, ter: S.ter});
  kpRender();
}
function kpExport() {
  const g = KP.g, a = document.createElement("a");
  if (!g) return;
  a.href = URL.createObjectURL(new Blob([JSON.stringify({kind: "kh-play", g})], {type: "application/json"}));
  a.download = `historical-${g.names.join("-vs-").replace(/[^\w-]+/g, "_").slice(0, 60)}-turn${g.turn}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function kpImport(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result), g = d && d.kind === "kh-play" ? d.g : null;
      if (!g || g.v !== 1 || !g.units) throw new Error("bad");
      clearTimeout(KP.timer);
      KP.saved = g; KP.menu = null; kpResume(); toast("Match loaded");
    } catch (e) { toast("That file is not a saved Historical match"); }
  };
  r.readAsText(file);
}
function kpClick(ev) {
  const t = ev.target.closest("[data-kp],[data-kpdep],[data-kpsel]"), g = KP.g;
  if (!t) return;
  if (t.dataset.kpdep) {
    if (g && g.phase === "deploy" && g.depSide === 0) { const o = KP.place; KP.place = {id: t.dataset.kpdep, x: o ? o.x : null, y: o ? o.y : null, a: o ? o.a : 0}; KP.sel = t.dataset.kpdep; if (KP.place.x != null) kpPlaceTap(KP.place); else kpRender(); }
    return;
  }
  if (t.dataset.kpsel) { kpSelect(t.dataset.kpsel); return; }
  const k = t.dataset.kp;
  const A = {
    close: kpClose, start: kpStart, resume: kpResume, rolloff: kpStartRoll, place: kpPlaceDone,
    discard: () => { KP.saved = null; try { localStorage.removeItem(KP_LS); } catch (e) {} kpRender(); },
    menu: () => { KP.menu = KP.menu ? null : "main"; kpRender(); },
    menuback: () => { KP.menu = "main"; kpRender(); },
    mupd: () => { KP.menu = "updates"; kpRender(); },
    msurr: () => { KP.menu = "surr"; kpRender(); },
    fs: () => { KP.menu = null; pcFull(!document.fullscreenElement); setTimeout(kpRender, 300); },
    msave: () => { KP.menu = null; kpExport(); kpRender(); },
    mload: () => { const f = document.getElementById("kpFile"); if (f) f.click(); },
    mrules: () => { KP.menu = null; kpRender(); openRules(); },
    newgame: () => { clearTimeout(KP.timer); Object.assign(KP, {menu: null, g: null, place: null, ord: null}); try { localStorage.removeItem(KP_LS); } catch (e) {} kpRender(); },
    vreset: () => { KP.view = null; kpApplyView(); },
    zone: () => { if (g.phase !== "zone") return; if (t.dataset.z === "n") kpMirror(); kpLog("You picked your table edge."); kpStartDeploy(0); },
    rot: () => kpPlaceRot(+t.dataset.d)
  };
  if (A[k]) { A[k](); return; }
  kpAct(k, t.dataset);
}
function kpAct() {}
function kpSelect(id) { KP.sel = id; kpRender(); }
function kpChange(ev) {
  const t = ev.target, m = {kpP: "p", kpO: "o", kpScn: "scn", kpTer: "ter", kpDif: "dif"};
  if (t.id === "kpFile") { if (t.files && t.files[0]) kpImport(t.files[0]); t.value = ""; return; }
  if (t.id === "kpDice") { KP.show = t.checked; try { localStorage.setItem(KP_LS + ":dice", t.checked ? "1" : "0"); } catch (e) {} return; }
  if (t.id === "kpSimN") { KP.setup.simN = +t.value; return; }
  if (m[t.id]) { KP.setup[m[t.id]] = t.value; kpRender(); }
}
