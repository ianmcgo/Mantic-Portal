const AWP_LS = "ewp_aw_play_v1", AWP_Q = 4, AWP_CR = 0.4, AWP_MAXW = 12;
const AWP_SCN = {2: "Surviving on Your Own", 1: "Learning to Survive"};
const AWP = {g: null, gen: null, ask: null, rq: [], notes: [], show: true, view: null, drag: null, dragT: 0, menu: null, sel: null, to: null, tgt: null, opt: null, setup: {}, saved: null, fx: null, ways: [], memo: new Map(), sm: null, sim: null};
try { AWP.show = localStorage.getItem(AWP_LS + ":dice") !== "0"; } catch (e) {}
const AWP_MAPS = {
  1: {W: 10, cars: [], bars: [], sup: [[0.6, 0.6], [5, 0.6], [9.4, 0.6]], wk: [[0.6, 5], [5, 1.5], [9.4, 5]], at: {sandra: [3.85, 9.45], patrick: [6.7, 9.45]}},
  2: {W: 20, cars: [[2.5, 9.08, 4.85, 2.16, 90, "blue"], [6.05, 11.14, 4.23, 2.1, 39, "green"], [11.45, 7.59, 5.5, 2.76, -17.6, "red"], [15.78, 10.73, 4.88, 2.16, 10.5, "white"]], bars: [[3.19, 3.46, 13], [9.53, 3.92, 0], [16.29, 3.46, -16], [3.37, 16.5, 11], [9.68, 16.6, -13], [16.04, 16.6, 0]],
    sup: [[4.51, 6.16], [2.7, 9.2, 0], [6.36, 11.33, 1], [3.34, 12.98], [8.62, 10.31], [11.8, 7.18, 2], [12.57, 12.96], [16.22, 10.48, 3], [18.86, 5.97]], wk: [[3.03, 5.1], [5.46, 6.6], [4.08, 13.62], [9.6, 10.6], [13.19, 13.68], [15.98, 8.6], [18.18, 6.74]], at: {carl: [8.96, 0.56], rick: [12.33, 0.56], derek: [2.16, 19.44], sandra: [10.86, 19.44], patrick: [17.93, 19.44]}}
};
const awpU = id => AWP.g ? AWP.g.units.find(u => u.id === id) : null;
const awpOn = u => !!u && !u.dead;
const awpHu = s => AWP.g.units.filter(u => !u.dead && (s == null ? u.side < 2 : u.side === s));
const awpWk = () => AWP.g.units.filter(u => !u.dead && u.side === 2);
const awpFoe = (a, b) => a.side !== b.side;
const awpD = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const awpTouch = (a, b) => awpD(a, b) <= 1.045;
const awpEng = u => AWP.g.units.filter(v => !v.dead && awpFoe(u, v) && awpTouch(u, v));
const awpKZ = (a, b) => awpD(a, b) < 3;
const awpAI = s => s === 1 && !pcP(AWP.g) || !!AWP.auto;
const awpMe = () => pcMe(AWP.g);
const awpOwn = u => u.side === awpMe();
const awpCap = s => s[0].toUpperCase() + s.slice(1);
const awpWho = (s, a, b) => s ? `the AI ${b || a + "s"}` : `you ${a}`;
const awpHas = (u, id) => u.eq.includes(id);
const awpGun = u => u.eq.map(id => AW_EQ[id]).find(q => q && q.s) || null;
const awpWpn = u => u.eq.map(awpIt).filter(q => q && q.m).sort((a, b) => awVE(b.m) - awVE(a.m))[0] || null;
const awpIt = id => AW_EQ[id] || AW.sup.find(s => s.id === id) || null;
const awVE = s => s.split("").reduce((a, c) => a + AW_PF[c].reduce((p, f) => p + (parseInt(f, 10) || 0), 0) / 6, 0);

function awpRnd() {
  const g = AWP.g;
  g.rs = (g.rs + 0x6D2B79F5) >>> 0;
  let t = g.rs;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const awpR6 = () => Math.floor(awpRnd() * 6) + 1;
const awpDice = s => awRollP(s, awpR6);
function awpBlack() { return awShield(awpDice("K")[0]); }
function awpQ(lab, L, who, pr, res) { if (!AWP.fast && L.length) AWP.rq.push({lab, L: L.slice(), who, pr, res: res == null ? awTot(L) : res}); }
function* awpShow(title, sub) { yield {k: "dice", title, sub}; }
const awpPace = ms => ({k: "wait", ms});
function awpLog(t, s) { const g = AWP.g; if (AWP.fast && !PNP.rep) return; g.log.push({r: g.round, s: s == null ? -1 : s, t: pcNar(g, t)}); if (g.log.length > 400) g.log.splice(0, g.log.length - 400); }
function awpNote(t, s, i) { if (!AWP.fast) AWP.notes.push({t: pcNar(AWP.g, t), s: s == null ? 2 : s, i: i || "", at: Date.now()}); }
function awpSave() { if (AWP.nosave || !AWP.g) return; try { localStorage.setItem(AWP_LS, JSON.stringify(AWP.g)); } catch (e) {} }
function awpLoadSaved() { try { const g = JSON.parse(localStorage.getItem(AWP_LS) || "null"); return g && g.v === 1 && g.units ? g : null; } catch (e) { return null; } }

function awpShuffle(L) { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(awpRnd() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; }
const AWP_DECK = {stick: 3, pads: 3, ammo: 4, lurker: 3, trap: 3};
const awOwnOf = l => l.units.map(m => awChar(m.u)).filter((c, i, L) => c && c.own && L.indexOf(c) === i);
function awpNewEv() { const g = AWP.g; return awpShuffle(AW.ev.filter(e => g.scn === 2 || e.tut).flatMap(e => [e.id, e.id, e.id])); }
function awpNewSup() { const g = AWP.g; return awpShuffle(AW.sup.filter(s => AWP_DECK[s.id] && (g.scn === 2 || s.tut)).flatMap(s => Array(g.scn === 2 ? AWP_DECK[s.id] : 3).fill(s.id))); }

function awpRect(x, y, l, w, a) { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + i * l / 2 * c - j * w / 2 * s, y + i * l / 2 * s + j * w / 2 * c]); }
function awpNew(pl, ol, o) {
  const scn = +o.scn === 1 ? 1 : 2, M = AWP_MAPS[scn], W = M.W, seed = o.seed != null ? o.seed : crypto.getRandomValues(new Uint32Array(1))[0], flip = scn === 2 && pl.units.every(m => M.at[m.u] && M.at[m.u][1] < 10);
  const f = p => flip ? [W - p[0], W - p[1]] : [p[0], p[1]];
  const g = AWP.g = {v: 1, rs: seed >>> 0, eSeed: seed >>> 0, scn, W, names: scn === 1 ? ["Sandra and Patrick", "The Walkers"] : [pl.name, ol.name], units: [], ter: [], ct: [], phase: "start", round: 0, side: 0, ini: 0, threat: scn === 1 ? 4 : 1, log: [], dif: o.dif || "n", err: [0, (SK_DIF[o.dif] || SK_DIF.n)[1]], act: null, over: null, pnp: o.pnp || null, al: [], nw: 0, n: 0, lost: [0, 0], kills: [0, 0]};
  M.cars.forEach((c, i) => { const p = f(c); g.ter.push({k: "car", i, x: p[0], y: p[1], l: c[2], w: c[3], a: c[4] + (flip ? 180 : 0), c: c[5], p: awpRect(p[0], p[1], c[2], c[3], c[4])}); });
  M.bars.forEach(c => { const p = f(c); g.ter.push({k: "bar", x: p[0], y: p[1], l: 3.33, w: 1.12, a: c[2], p: awpRect(p[0], p[1], 3.33, 1.12, c[2])}); });
  M.sup.forEach((c, i) => { const p = f(c); g.ct.push({id: "c" + i, x: p[0], y: p[1], car: c[2] == null ? null : c[2], done: 0, by: null}); });
  M.wk.forEach(c => { const p = f(c); awpAddWalker(p[0], p[1]); });
  (scn === 1 ? [pl] : [pl, ol]).forEach((l, s) => {
    const L = l.units.slice(0, 9), pre = scn === 1 || (L.every(m => M.at[m.u]) && L.every(m => (f(M.at[m.u])[1] > W / 2) === !s));
    L.forEach((m, i) => {
      const c = awChar(m.u), p = pre ? f(M.at[m.u]) : [W * (i + 0.5) / L.length, s ? 0.56 : W - 0.56];
      g.units.push({id: `u${s}${i}`, side: s, u: c.id, n: c.n, lb: c.n.split(" ")[0].slice(0, 9), img: awSrc(c), ty: c.ty, pts: awModelPts(m), M: c.m, S: c.s, D: c.d, nv: c.nv, hp: c.h, mh: c.h, eq: (m.e || []).slice(), ld: awLeader(l) === m && !!c.ld ? c.id : "", x: p[0], y: p[1], prone: 0, bit: 0, out: 0, bers: 0, panic: 0, done: 0, dead: 0});
    });
  });
  const T = {};
  g.units.filter(u => u.side < 2).forEach(u => { T[u.lb] = (T[u.lb] || 0) + 1; if (T[u.lb] > 1 && !g.units.some(v => v !== u && v.lb === u.lb && v.side !== u.side)) u.lb += " " + T[u.lb]; });
  g.oc = awOwnOf(pl).concat(scn === 1 ? [] : awOwnOf(ol));
  g.ev = awpNewEv(); g.sup = awpNewSup();
  Object.assign(AWP, {view: null, az: 0, meas: null, sel: null, to: null, tgt: null, opt: null, rq: [], notes: [], fx: null, ways: [], ask: null, gen: null, bg: null});
  AWP.sm = null; AWP.memo.clear();
  g.first = scn === 1 || (flip && scn === 2) ? 0 : ol.units.every(m => M.at[m.u] && M.at[m.u][1] < 10) ? 1 : -1;
  return g;
}
function awpAddWalker(x, y, prone) {
  const g = AWP.g, i = g.nw++, u = {id: "w" + i, side: 2, n: "Walker", lb: "Walker " + (i + 1), img: AW.walkers[i % AW.walkers.length], x, y, prone: prone ? 1 : 0, dead: 0, mv: 0, eq: [], hp: 1, mh: 1};
  g.units.push(u);
  return u;
}

function awpPD(x, y, P) {
  let inn = false, d = 1e9;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [ax, ay] = P[i], [bx, by] = P[j];
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inn = !inn;
    const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    d = Math.min(d, Math.hypot(ax + dx * t - x, ay + dy * t - y));
  }
  return inn ? 0 : d;
}
function awpTerD(x, y) { let d = 1e9; for (const t of AWP.g.ter) { if (Math.abs(t.x - x) > 5 || Math.abs(t.y - y) > 5) continue; d = Math.min(d, awpPD(x, y, t.p)); } return d; }
const awpIn = (x, y) => x >= 0.49 && y >= 0.49 && x <= AWP.g.W - 0.49 && y <= AWP.g.W - 0.49;
function awpFree(x, y, ig, ct) {
  const g = AWP.g;
  if (!awpIn(x, y) || awpTerD(x, y) < 0.48) return false;
  if (g.units.some(v => !v.dead && !ig.includes(v.id) && Math.hypot(v.x - x, v.y - y) < 0.985)) return false;
  return !ct || !g.ct.some(c => !c.by && c.car == null && Math.hypot(c.x - x, c.y - y) < 0.5 + AWP_CR - 0.02);
}
function awpMask() {
  const g = AWP.g, k = g.scn + "|" + g.ter.map(t => t.x.toFixed(1)).join();
  if (AWP.sm && AWP.smK === k) return AWP.sm;
  const N = g.W * AWP_Q + 1, M = new Uint8Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (!awpIn(i / AWP_Q, j / AWP_Q) || awpTerD(i / AWP_Q, j / AWP_Q) < 0.5) M[j * N + i] = 1;
  AWP.smK = k;
  return AWP.sm = M;
}
const AWP_NB = [[1, 0], [0, 1], [1, 1], [1, -1], [2, 1], [1, 2], [2, -1], [1, -2]].flatMap(([a, b]) => [[a, b], [-a, -b]]).map(([a, b]) => [a, b, Math.hypot(a, b) / AWP_Q]);
function awpField(u, max, o) {
  o = o || {};
  const g = AWP.g, key = `F${u.id}|${u.x.toFixed(2)},${u.y.toFixed(2)}|${max}|${o.wk || ""}|${g.units.map(v => v.dead ? "" : v.x.toFixed(2) + v.y.toFixed(2)).join()}`, had = AWP.memo.get(key);
  if (had) return had;
  const N = g.W * AWP_Q + 1, S = awpMask(), B = new Uint8Array(S), C = new Float32Array(N * N).fill(1e9), Pv = new Int32Array(N * N).fill(-1), bk = [];
  if (!o.wk) g.units.forEach(v => { if (v.dead || v.id === u.id) return; const r = awpFoe(u, v) ? 1.06 : 0.985, i0 = Math.max(0, Math.ceil((v.x - r) * AWP_Q)), i1 = Math.min(N - 1, Math.floor((v.x + r) * AWP_Q)); for (let i = i0; i <= i1; i++) for (let j = Math.max(0, Math.ceil((v.y - r) * AWP_Q)); j <= Math.min(N - 1, Math.floor((v.y + r) * AWP_Q)); j++) if (Math.hypot(i / AWP_Q - v.x, j / AWP_Q - v.y) < r) B[j * N + i] = 1; });
  const put = (k, c, p) => { if (c < C[k] - 1e-6 && c <= max) { C[k] = c; Pv[k] = p; const b = Math.floor(c * 20); (bk[b] = bk[b] || []).push(k); } };
  for (let i = Math.floor(u.x * AWP_Q) - 1; i <= Math.ceil(u.x * AWP_Q) + 1; i++) for (let j = Math.floor(u.y * AWP_Q) - 1; j <= Math.ceil(u.y * AWP_Q) + 1; j++) if (i >= 0 && j >= 0 && i < N && j < N && !B[j * N + i]) { const d = Math.hypot(i / AWP_Q - u.x, j / AWP_Q - u.y); if (d < 0.45) put(j * N + i, d, -1); }
  for (let b = 0; b < bk.length; b++) for (let q = 0; bk[b] && q < bk[b].length; q++) {
    const k = bk[b][q], i = k % N, j = (k - i) / N, c = C[k];
    if (Math.floor(c * 20) !== b) continue;
    for (const [a, e, w] of AWP_NB) { const x = i + a, y = j + e; if (x < 0 || y < 0 || x >= N || y >= N || B[y * N + x]) continue; if (a && e && (B[j * N + i + Math.sign(a)] || B[(j + Math.sign(e)) * N + i])) continue; put(y * N + x, c + w, k); }
  }
  const F = {C, Pv, N, max, x: u.x, y: u.y};
  if (AWP.memo.size > 400) AWP.memo.clear();
  AWP.memo.set(key, F);
  return F;
}
function awpCost(F, x, y) {
  let b = Math.hypot(x - F.x, y - F.y) < 0.45 ? Math.hypot(x - F.x, y - F.y) : 1e9, n = -1;
  for (let i = Math.floor(x * AWP_Q) - 1; i <= Math.ceil(x * AWP_Q) + 1; i++) for (let j = Math.floor(y * AWP_Q) - 1; j <= Math.ceil(y * AWP_Q) + 1; j++) { if (i < 0 || j < 0 || i >= F.N || j >= F.N) continue; const d = Math.hypot(i / AWP_Q - x, j / AWP_Q - y), c = F.C[j * F.N + i] + d; if (d < 0.45 && c < b) { b = c; n = j * F.N + i; } }
  F.last = n;
  return b;
}
function awpPath(F, x, y) {
  awpCost(F, x, y);
  const P = [[x, y]];
  for (let k = F.last; k >= 0; k = F.Pv[k]) P.push([k % F.N / AWP_Q, Math.floor(k / F.N) / AWP_Q]);
  P.push([F.x, F.y]);
  return P.reverse();
}
function awpGoTo(u, t, max) {
  const F = awpField(u, max), L = [];
  for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, x = t.x + Math.cos(a) * 1.0, y = t.y + Math.sin(a) * 1.0; if (!awpFree(x, y, [u.id, t.id])) continue; const c = awpCost(F, x, y); if (c <= max) L.push({x, y, c, o: AWP.g.units.filter(v => !v.dead && v !== t && awpFoe(u, v) && Math.hypot(v.x - x, v.y - y) < 1.045).length}); }
  return L.sort((a, b) => a.o * 9 + a.c - b.o * 9 - b.c)[0] || null;
}
function awpGoCt(u, c, max) {
  const g = AWP.g, F = awpField(u, max), L = [], ok = (x, y) => { if (!awpFree(x, y, [u.id])) return; const k = awpCost(F, x, y); if (k <= max) L.push({x, y, c: k + 1.5 * g.units.filter(v => !v.dead && v.side === 2 && !v.prone && Math.hypot(v.x - x, v.y - y) < 3).length, k}); };
  if (c.car == null) { ok(c.x, c.y); for (let i = 0; i < 12; i++) ok(c.x + Math.cos(i * Math.PI / 6) * 0.86, c.y + Math.sin(i * Math.PI / 6) * 0.86); }
  else { const t = g.ter.find(q => q.k === "car" && q.i === c.car); t.p.forEach((p, i) => { const q = t.p[(i + 1) % 4], l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = (q[1] - p[1]) / l, ny = -(q[0] - p[0]) / l; for (let k = 0.3; k < l; k += 0.5) { const mx = p[0] + (q[0] - p[0]) * k / l, my = p[1] + (q[1] - p[1]) * k / l; ok(mx + nx * 0.52, my + ny * 0.52); } }); }
  return L.sort((a, b) => a.c - b.c)[0] || null;
}
function awpCtOf(u) {
  const g = AWP.g;
  if (awpEng(u).length) return null;
  return g.ct.find(c => !c.by && (c.car == null ? awpD(u, c) <= 0.5 + AWP_CR + 0.06 : awpPD(u.x, u.y, g.ter.find(t => t.k === "car" && t.i === c.car).p) <= 0.58) && !g.units.some(v => !v.dead && awpFoe(u, v) && c.car == null && awpD(v, c) < 0.5 + AWP_CR)) || null;
}
const awpCarAt = u => AWP.g.al.find(i => { const t = AWP.g.ter.find(q => q.k === "car" && q.i === i); return awpPD(u.x, u.y, t.p) <= 0.58; });

function awpShamble(w, tx, ty, max, hit) {
  const g = AWP.g, x0 = w.x, y0 = w.y, d = Math.hypot(tx - x0, ty - y0);
  if (d < 0.05 || w.prone) return 0;
  const S = g.units.filter(v => !v.dead && v.side < 2), mx = Math.min(max, d), ux = (tx - x0) / d, uy = (ty - y0) / d;
  let L = 0, stop = null;
  const go = (x, y) => { const s = S.find(v => Math.hypot(v.x - x, v.y - y) < 1); if (s) { stop = s; return false; } if (!awpIn(x, y) || awpTerD(x, y) < 0.5) { stop = "t"; return false; } return true; };
  while (L < mx) { const n = Math.min(mx, L + 0.1); if (!go(x0 + ux * n, y0 + uy * n)) break; L = n; }
  let P = [[x0, y0], [x0 + ux * L, y0 + uy * L]], x = x0 + ux * L, y = y0 + uy * L;
  if (stop === "t" && L < 0.3 && awpTerD(x0, y0) < 0.62) {
    const F = awpField(w, max + 14, {wk: 1}), ex = Math.max(0.5, Math.min(g.W - 0.5, tx)), ey = Math.max(0.5, Math.min(g.W - 0.5, ty));
    let gx = ex, gy = ey;
    if (awpCost(F, ex, ey) > 1e8) { let bd = 1e9; for (let i = 0; i < 24; i++) for (const r of [0.7, 1.05, 1.6, 2.4, 3.2]) { const a = i * Math.PI / 12, px = ex + Math.cos(a) * r, py = ey + Math.sin(a) * r, c = awpIn(px, py) ? awpCost(F, px, py) : 1e9; if (c < 1e8 && r * 3 + c < bd) { bd = r * 3 + c; gx = px; gy = py; } } if (bd > 1e8) return 0; }
    const Q = awpPath(F, gx, gy);
    let left = max; stop = null; P = [[x0, y0]]; x = x0; y = y0;
    for (let i = 1; i < Q.length && left > 0 && !stop; i++) { const l = Math.hypot(Q[i][0] - x, Q[i][1] - y), k = Math.min(1, left / (l || 1)), nx = x + (Q[i][0] - x) * k, ny = y + (Q[i][1] - y) * k, s = S.find(v => Math.hypot(v.x - nx, v.y - ny) < 1); if (s) { stop = s; break; } x = nx; y = ny; left -= l * k; P.push([x, y]); }
  }
  const s = stop && stop !== "t" ? stop : S.find(v => Math.hypot(v.x - x, v.y - y) < 1.12) || null;
  let end = null;
  if (s) { const a0 = Math.atan2(y - s.y, x - s.x); for (let i = 0; i < 25 && !end; i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 12, px = s.x + Math.cos(a), py = s.y + Math.sin(a); if (awpFree(px, py, [w.id], 1)) end = [px, py]; } }
  if (!end) for (let i = P.length - 1; i > 0 && !end; i--) { const [ax, ay] = P[i - 1], [bx, by] = P[i], l = Math.hypot(bx - ax, by - ay); for (let k = l; k >= 0 && !end; k -= 0.1) { const px = ax + (bx - ax) * k / (l || 1), py = ay + (by - ay) * k / (l || 1); if (awpFree(px, py, [w.id], 1)) end = [px, py]; } }
  if (!end) return 0;
  w.x = end[0]; w.y = end[1];
  if (!AWP.fast) AWP.ways.push({s: 2, P: P.slice(0, -1).concat([end]), hit: hit || 0});
  return Math.hypot(w.x - x0, w.y - y0);
}
const awpElig = w => !w.dead && w.side === 2 && !w.prone && !awpHu().some(u => awpTouch(u, w));
function awpNear10(x, y) { return awpWk().filter(w => awpElig(w) && Math.hypot(w.x - x, w.y - y) < 11).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)); }
function awpThreat(n, why) {
  const g = AWP.g, o = awBand(g.threat);
  g.threat = Math.max(1, Math.min(18, g.threat + n));
  awpLog(`${why ? why + ": " : ""}Threat ${n > 0 ? "up" : "down"} ${Math.abs(n)}, now ${g.threat}.`);
  if (awBand(g.threat) !== o) awpNote(`Threat: ${AW_BANDS[awBand(g.threat)][0]}`, 2, "☣");
}
function* awpNoise(x, y, who) {
  if (!AWP.fast) AWP.fx = {x, y, r: 10, k: "n"};
  const w = awpNear10(x, y)[0];
  if (!w) { awpLog(`${who} makes NOISE. No Walker hears it.`); yield awpPace(350); return; }
  AWP.fast || (AWP.ways = []);
  const d = awpShamble(w, x, y, 6);
  awpLog(`${who} makes NOISE. ${w.lb} moves ${d.toFixed(1)}".`);
  awpNote("NOISE", 2, "🔊");
  yield awpPace(800);
}
function* awpMayhem(x, y, who) {
  awpThreat(1, `${who} makes MAYHEM`);
  if (!AWP.fast) { AWP.fx = {x, y, r: 10, k: "m"}; AWP.ways = []; }
  const L = awpNear10(x, y);
  L.forEach(w => awpShamble(w, x, y, 6));
  awpLog(L.length ? `${L.length} Walker${L.length > 1 ? "s" : ""} move${L.length > 1 ? "" : "s"} towards it.` : "No Walker is in range.");
  awpNote("MAYHEM!", 2, "💥");
  yield awpPace(1000);
}

const awpNerve = u => { const g = AWP.g, L = ["Low", "Medium", "High"], d = u.side < 2 && g.units.find(v => !v.dead && v.side === u.side && v.ld === "derek" && v !== u && awpKZ(u, v)); return d && L.indexOf(d.nv) > L.indexOf(u.nv) ? d.nv : u.nv; };
const awpPanics = u => AWP.g.threat > awNerveMax[awpNerve(u)];
const awpTies = u => u.u === "rick" && AWP.g.units.some(v => !v.dead && v.side === u.side && v.u === "carl" && awpKZ(u, v)) ? "R" : "";
const awpDef = u => u.side === 2 ? AW.walker.d : u.D + awpTies(u);
const awpAtk = u => { if (u.side === 2) return AW.walker.m; if (!u.M) return ""; const w = awpWpn(u); return u.M + (w ? w.m : "") + awpTies(u) + (u.bers ? "R" : ""); };
function awpHurt(u, n, hs, by, why) {
  const g = AWP.g;
  if (u.dead || n <= 0) return;
  if (u.side === 2) {
    if (u.prone || hs) { u.dead = 1; if (by === 0 || by === 1) g.kills[by]++; awpLog(`${u.lb} is removed${hs ? " by a Headshot" : ""}.`, by); awpNote(`${u.lb} is gone`, by == null ? 2 : by, "💀"); }
    else { u.prone = 1; awpLog(`${u.lb} goes down.`, by); awpNote(`${u.lb} is prone`, by == null ? 2 : by, "⬇"); }
    return;
  }
  u.hp = Math.max(0, u.hp - n);
  awpLog(`${u.lb} takes ${n} damage${u.hp ? `, ${u.hp} health left` : ""}.`, by);
  awpNote(`${u.lb} −${n}`, u.side, "🩸");
  if (u.hp) return;
  if (awpHas(u, "hat")) { const L = awpDice("K"), ok = awShield(L[0]); awpQ(`${u.lb}'s Lucky Hat`, L, u.side, [u.id, null], ok ? "Saved, 1 health" : "No luck"); if (ok) { u.hp = 1; awpLog(`The Lucky Hat saves ${u.lb}.`, u.side); return; } }
  u.dead = 1; g.lost[u.side]++;
  awpLog(`${u.lb} dies.${why ? " " + why : ""}`, by); awpNote(`${u.lb} dies`, u.side, "💀");
  const C = g.ct.filter(c => c.by === u.id);
  C.forEach((c, i) => { let p = null; for (let r = 0; r <= 3 && !p; r += 0.3) for (let k = 0; k < (r ? 12 : 1) && !p; k++) { const x = u.x + Math.cos(k * Math.PI / 6 + i) * (r + (C.length > 1 ? 0.45 : 0)), y = u.y + Math.sin(k * Math.PI / 6 + i) * (r + (C.length > 1 ? 0.45 : 0)); if (awpIn(x, y) && awpTerD(x, y) >= AWP_CR && !g.ct.some(q => !q.by && Math.hypot(q.x - x, q.y - y) < 0.7)) p = [x, y]; } Object.assign(c, {by: null, car: null, done: 1, x: p ? p[0] : u.x, y: p ? p[1] : u.y}); });
  if (C.length) awpLog(`${C.length} supply counter${C.length > 1 ? "s drop" : " drops"} where ${u.lb} stood.`);
  if (!hs && awpWk().length < 17) { const w = awpAddWalker(u.x, u.y, 1); w.was = u.lb; awpLog(`${u.lb} comes back as a prone Walker.`); }
}

const awpHit = (a, b, P) => { let t0 = 0, t1 = 1; const seg = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], d = (b.x - a.x) * (q[1] - p[1]) - (b.y - a.y) * (q[0] - p[0]); if (Math.abs(d) < 1e-9) continue; const t = ((p[0] - a.x) * (q[1] - p[1]) - (p[1] - a.y) * (q[0] - p[0])) / d, s = ((p[0] - a.x) * (b.y - a.y) - (p[1] - a.y) * (b.x - a.x)) / d; if (t > 0 && t < 1 && s >= 0 && s <= 1) seg.push(t); } return seg.length > 1; };
function awpLos(a, b) {
  const g = AWP.g, L = {bar: 0, car: 0, ok: true};
  g.ter.forEach(t => { if (awpHit(a, b, t.p)) L[t.k]++; });
  if (b.prone && L.bar + L.car) L.ok = false;
  const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy;
  if (g.units.some(v => { if (v.dead || v.prone || v === a || v.id === b.id) return false; const t = ((v.x - a.x) * dx + (v.y - a.y) * dy) / l2; return t > 0 && t < 1 && Math.hypot(a.x + dx * t - v.x, a.y + dy * t - v.y) < 0.5; })) L.ok = false;
  return L;
}
function awpFightOf(t) { const S = new Set([t]), Q = [t]; while (Q.length) awpEng(Q.pop()).forEach(v => { if (!S.has(v)) { S.add(v); Q.push(v); } }); return [...S]; }
function awpShotOK(u, t) {
  const q = awpGun(u);
  if (!q || u.out || t.dead || !awpFoe(u, t) || awpD(u, t) - 1 > (q.r || 10)) return null;
  const L = awpLos(u, t);
  return L.ok ? {q, L, a: u.S + q.s, d: awpDef(t) + "R".repeat(L.bar) + "W".repeat(L.car), mel: awpEng(t).length > 0} : null;
}
const AWP_OD = new Map();
function awpDist(s) {
  s = s.split("").sort().join("");
  let r = AWP_OD.get(s);
  if (r) return r;
  if (!s) r = {P: [1], H: [0]};
  else { const p = awpDist(s.slice(1)), n = p.P.length + 3, P = new Array(n).fill(0), H = new Array(n).fill(0); AW_PF[s[0]].forEach(f => { const v = parseInt(f, 10) || 0, h = /!/.test(f) ? 1 : 0; p.P.forEach((q, i) => { P[i + v] += q / 6; H[i + v] += (p.H[i] + q * h) / 6; }); }); r = {P, H}; }
  AWP_OD.set(s, r);
  return r;
}
function awpOdds(a, b, draw) {
  const k = a + "/" + b + (draw ? 1 : 0), had = AWP_OD.get(k);
  if (had) return had;
  const A = awpDist(a), B = awpDist(b), r = {win: 0, hit: 0, dmg: 0, hs: 0, any: 0};
  A.P.forEach((p, i) => B.P.forEach((q, j) => { const w = p * q; if (!w) return; if (i > j || (draw && i === j)) r.win += w; if (i > j) { r.hit += w; const h = A.H[i] / p; r.dmg += w * (i - j + h); r.hs += w * Math.min(1, h); } }));
  AWP_OD.set(k, r);
  return r;
}

function* awpFire(u, t, o) {
  const g = AWP.g, S = awpShotOK(u, t) || {q: awpGun(u), L: {bar: 0, car: 0}, a: u.S + awpGun(u).s, d: awpDef(t)};
  o = o || {};
  if (!AWP.fast) AWP.fx = {id: u.id, t: t.id, s: u.side};
  if (!o.mel && awpEng(t).length) {
    const L = awpDice("K"), ok = awShield(L[0]);
    awpQ("Shooting into melee", L, u.side, [u.id, t.id], ok ? "On target" : "The opponent picks");
    if (!ok) {
      const F = awpFightOf(t), s = g.scn === 1 ? 0 : 1 - u.side, val = v => (v.side === s ? -20 : v.side === 2 ? 1 : 10) + (v.side < 2 ? v.pts * 0.2 - v.hp : 0);
      yield* awpShow("Shooting into melee", "The opponent picks who is hit");
      const id = yield {k: "ask", side: s, q: `${u.lb} shoots into the melee and loses the target. Who is hit?`, opts: F.map(v => ({t: v.lb, v: v.id})), hl: F.map(v => v.id), ai: () => F.slice().sort((a, b) => val(b) - val(a))[0].id};
      t = awpU(id) || t; S.d = awpDef(t) + "R".repeat(S.L.bar) + "W".repeat(S.L.car);
      if (!AWP.fast) AWP.fx = {id: u.id, t: t.id, s: u.side};
    }
  }
  const a = awpDice(S.a), b = awpDice(S.d), na = awSum(a), nb = awSum(b), hs = awHsN(a), n = na > nb ? na - nb + (t.side < 2 ? hs : 0) : 0, c = [S.L.bar ? `${S.L.bar} barrier` : "", S.L.car ? `${S.L.car} car` : ""].filter(Boolean).join(" and ");
  awpQ(`${u.lb} shoots`, a, u.side, [u.id, t.id]);
  awpQ(`${t.lb}'s Defense${c ? `, ${c} in the way` : ""}`, b, t.side, [u.id, t.id]);
  awpLog(`${u.lb} shoots ${t.lb} with the ${S.q.n}: ${na} against ${nb}${hs ? `, ${hs} Headshot` : ""}.`, u.side);
  if (n > 0) awpHurt(t, n, hs, u.side); else awpNote("Missed", u.side, "🎯");
  if (hs || awHsN(a)) { const L = awpDice("K"), ok = awShield(L[0]); awpQ("Out of ammo?", L, u.side, [u.id, null], ok ? "Still loaded" : "Out of ammo"); if (!ok) { u.out = 1; awpLog(`${u.lb} is out of ammo.`, u.side); } }
  yield* awpShow(n > 0 ? (t.dead ? `${t.lb} is down for good` : t.side === 2 ? `${t.lb} is knocked down` : `${n} damage to ${t.lb}`) : "No damage", `${na} against ${nb}`);
  yield* awpMayhem(u.x, u.y, `${u.lb}'s ${S.q.n}`);
  if (!AWP.fast) AWP.fx = null;
}
function awpMvTo(u, x, y, P) { if (!AWP.fast && P) AWP.ways = [{s: u.side, P}]; u.x = x; u.y = y; u.prone = 0; }
function awpNearFoe(u) { return AWP.g.units.filter(v => !v.dead && awpFoe(u, v)).sort((a, b) => awpD(u, a) - awpD(u, b))[0] || null; }
function* awpPanicNow(u) {
  const g = AWP.g, L = awpDice("Y"), n = AW_PF.Y[L[0].i];
  awpQ(`${u.lb} Panics`, L, u.side, [u.id, null], n);
  u.panic = 1;
  awpLog(`${u.lb} Panics: ${n}`, u.side); awpNote(`${u.lb}: ${n}`, u.side, "😱");
  yield* awpShow(`${u.lb}: ${n}`, AW_PANIC[n]);
  const A = g.act;
  if (n === "Flee!") {
    const e = awpNearFoe(u), d = e ? awpD(u, e) || 1 : 1, ux = e ? (u.x - e.x) / d : 0, uy = e ? (u.y - e.y) / d : 1;
    let k = 0;
    while (k < 8 && awpFree(u.x + ux * (k + 0.1), u.y + uy * (k + 0.1), [u.id])) { k += 0.1; if (g.units.some(v => !v.dead && awpFoe(u, v) && Math.hypot(v.x - u.x - ux * k, v.y - u.y - uy * k) < 1.045)) break; }
    if (k > 0.05) { awpMvTo(u, u.x + ux * k, u.y + uy * k, [[u.x, u.y], [u.x + ux * k, u.y + uy * k]]); yield* awpNoise(u.x, u.y, u.lb); }
    A.max = 0;
  }
  if (n === "Terrified!") A.max = 1;
  if (n === "Quiet!") { A.max = 1; A.quiet = 1; }
  if (n === "Scream!") { A.max = 1; awpThreat(1, `${u.lb} screams`); yield* awpNoise(u.x, u.y, u.lb); }
  if (n === "Berserk!") { u.bers = 1; awpThreat(1, `${u.lb} goes berserk`); }
}
function awpCan(u) {
  const g = AWP.g, A = g.act && g.act.id === u.id ? g.act : {n: 0, u: [], max: 2, quiet: 0}, K = {A, left: A.max - A.n};
  if (u.dead || u.side > 1 || u.done || K.left <= 0 || awpEng(u).length) return K;
  if (!g.act && awpPanics(u)) { K.panic = 1; return K; }
  const has = k => A.u.includes(k);
  if (u.prone) { K.stand = !has("stand"); return K; }
  K.move = has("move") ? 0 : A.quiet ? 4 : 8;
  K.search = !has("search") && !!awpCtOf(u);
  K.alarm = !has("search") && awpCarAt(u) != null;
  K.shoot = !has("shoot") && !u.panic && !A.quiet && !!awpGun(u) && !u.out;
  K.reload = !has("reload") && !!u.out && u.eq.includes("ammo");
  K.nerve = !has("nerve") && !u.panic && g.threat > 1;
  K.calm = K.nerve && u.ld === "rick";
  K.noise = !has("noise") && !A.quiet;
  K.hide = !has("hide") && awpTerD(u.x, u.y) <= 0.6 && !g.units.some(v => !v.dead && awpFoe(u, v) && awpKZ(u, v));
  K.swap = has("swap") ? [] : awpSwaps(u);
  return K;
}
const awpSlots = {item: 2, head: 1, body: 1, pack: 1};
function awpRoom(u, id) { const q = awpIt(id); return (!q.only || q.only === u.u) && u.eq.map(awpIt).filter(x => x.sl === q.sl).length < awpSlots[q.sl] && (id !== "ammo" || !!awpGun(u)); }
function awpSwaps(u) { const L = []; AWP.g.units.forEach(v => { if (v.dead || v.side !== u.side || v === u || !awpKZ(u, v)) return; [...new Set(u.eq)].forEach(id => { if (awpRoom(v, id)) L.push({to: v.id, q: id}); }); }); return L; }
function* awpDrawSup(u) {
  const g = AWP.g;
  if (!g.sup.length) g.sup = awpNewSup();
  const id = g.sup.pop(), q = awpIt(id);
  awpLog(`${u.lb} finds: ${q.n}.`, u.side); awpNote(q.n, u.side, q.inc ? "⚠" : "🎒");
  if (id === "lurker") {
    awpThreat(1, "Lurker");
    const a = awpDice("RR"), b = awpDice(awpDef(u)), na = awSum(a), nb = awSum(b), hs = awHsN(a);
    awpQ("The Lurker attacks", a, 2, [null, u.id]); awpQ(`${u.lb} defends`, b, u.side, [null, u.id]);
    const n = na > nb ? Math.max(0, na - nb + hs - (awpHas(u, "pads") ? 1 : 0)) : 0;
    if (n) { awpHurt(u, n, hs, 2); if (hs && !u.dead) awpBite(u); }
    yield* awpShow("Lurker!", n ? `${n} damage to ${u.lb}` : `${u.lb} fights it off`);
  } else if (id === "trap") {
    const a = awpDice("WR"), b = awpDice(awpDef(u)), na = awSum(a), nb = awSum(b), hs = awHsN(a), n = na > nb ? na - nb + hs : 0;
    awpQ("The Booby Trap goes off", a, 2, [null, u.id]); awpQ(`${u.lb}'s Defense`, b, u.side, [null, u.id]);
    if (n) awpHurt(u, n, hs, 2);
    yield* awpShow("Booby Trap!", n ? `${n} damage to ${u.lb}` : "No damage");
    yield* awpMayhem(u.x, u.y, "The Booby Trap");
  } else {
    if (awpRoom(u, id)) u.eq.push(id);
    else { const T = g.units.filter(v => !v.dead && v !== u && v.side === u.side && awpKZ(u, v) && awpRoom(v, id))[0], s = q.sl; if (id === "ammo" && u.eq.map(awpIt).filter(x => x.sl === s).length < awpSlots[s]) u.eq.push(id); else if (T) { T.eq.push(id); awpLog(`${T.lb} takes it.`, u.side); } else awpLog(`${u.lb} has no room and leaves it.`, u.side); }
    yield awpPace(600);
  }
}
function awpBite(u) { if (u.bit) return; u.bit = 1; awpLog(`${u.lb} is Bitten.`, 2); awpNote(`${u.lb} is Bitten`, u.side, "🦷"); }
function* awpAct(c) {
  const g = AWP.g, u = awpU(c.id);
  if (!u) return;
  if (!g.act) { g.act = {id: u.id, n: 0, u: [], max: 2, quiet: 0}; if (awpPanics(u)) { yield* awpPanicNow(u); if (g.act.n >= g.act.max || u.dead || awpEng(u).length) awpEndAct(u); return; } }
  const A = g.act, K = awpCan(u);
  if (!AWP.fast) { AWP.fx = null; AWP.ways = []; }
  if (c.k === "end" || c.k === "panic") { awpEndAct(u); return; }
  const t = c.t && awpU(c.t);
  let type = c.k;
  if (c.k === "move" && K.move) {
    const F = awpField(u, K.move), d = t ? awpGoTo(u, t, K.move) : null;
    const x = t ? d && d.x : c.x, y = t ? d && d.y : c.y, cost = t ? d && d.c : awpCost(F, x, y);
    if (x == null || cost > K.move + 0.02 || (!t && !awpFree(x, y, [u.id]))) return;
    const run = c.run || cost > 4.001;
    awpMvTo(u, x, y, awpPath(F, x, y));
    awpLog(`${u.lb} ${run ? "Runs" : "Sneaks"} ${cost.toFixed(1)}"${t ? ` into contact with ${t.lb}` : ""}.`, u.side);
    yield awpPace(500);
    if (run) yield* awpNoise(u.x, u.y, u.lb);
  } else if (c.k === "search" && K.search) {
    const q = awpCtOf(u), done = q.done;
    q.by = u.id; q.done = 1;
    awpLog(`${u.lb} takes a supply counter.`, u.side); awpNote("Supplies", u.side, "📦");
    if (!done) yield* awpDrawSup(u); else yield awpPace(400);
  } else if (c.k === "alarm" && K.alarm) { const i = awpCarAt(u); g.al = g.al.filter(x => x !== i); type = "search"; awpLog(`${u.lb} shuts the alarm off.`, u.side); awpNote("Alarm off", u.side, "🔕"); yield awpPace(400); }
  else if (c.k === "shoot" && K.shoot && t && awpShotOK(u, t)) yield* awpFire(u, t);
  else if (c.k === "reload" && K.reload) { u.out = 0; u.eq.splice(u.eq.indexOf("ammo"), 1); awpLog(`${u.lb} reloads.`, u.side); awpNote("Reloaded", u.side, "🔫"); yield awpPace(400); }
  else if ((c.k === "nerve" && K.nerve) || (c.k === "calm" && K.calm)) {
    const L = awpDice(c.k === "calm" ? "B" : "K"), n = c.k === "calm" ? awSum(L) : awShield(L[0]) ? 1 : 0;
    awpQ(c.k === "calm" ? "Stay Calm!" : `${u.lb} holds their nerve`, L, u.side, [u.id, null], n ? `Threat down ${n}` : "No change");
    if (n) awpThreat(-n, u.lb); else awpLog(`${u.lb} tries to stay calm. No change.`, u.side);
    yield* awpShow(n ? `Threat down to ${g.threat}` : "The Threat stays where it is", "");
    type = "nerve";
  } else if (c.k === "hide" && K.hide) { u.prone = 1; awpLog(`${u.lb} hides.`, u.side); awpNote(`${u.lb} hides`, u.side, "🫥"); yield awpPace(300); }
  else if (c.k === "stand" && K.stand) { u.prone = 0; awpLog(`${u.lb} stands up.`, u.side); yield awpPace(300); }
  else if (c.k === "noise" && K.noise) yield* awpNoise(u.x, u.y, u.lb);
  else if (c.k === "swap" && K.swap.some(s => s.to === c.t && s.q === c.q)) { u.eq.splice(u.eq.indexOf(c.q), 1); t.eq.push(c.q); if (awpGun(t) && c.q === awpGun(t).id) { t.out = u.out; u.out = 0; } awpLog(`${u.lb} gives ${awpIt(c.q).n} to ${t.lb}.`, u.side); yield awpPace(400); }
  else return;
  A.n++; A.u.push(type); g.n++;
  if (A.n >= A.max || u.dead || awpEng(u).length) awpEndAct(u);
}
function awpEndAct(u) { const g = AWP.g; u.done = 1; g.act = null; g.side = g.scn === 1 ? 0 : 1 - u.side; g.n++; }
const awpReady = s => awpHu(s).filter(u => !u.done && !awpEng(u).length);

function* awpActPhase() {
  const g = AWP.g;
  for (;;) {
    if (awpWiped()) return;
    if (!g.act) {
      if (!awpReady(0).length && !awpReady(1).length) return;
      if (!awpReady(g.side).length) g.side = 1 - g.side;
    }
    const c = yield {k: "turn"};
    if (c.k === "skip" && !g.act) { awpReady(g.side).forEach(u => { u.done = 1; }); g.side = g.scn === 1 ? 0 : 1 - g.side; continue; }
    if (!g.act && (!awpU(c.id) || awpU(c.id).side !== g.side || awpU(c.id).done)) continue;
    yield* awpAct(c);
  }
}
const awpWiped = () => { const g = AWP.g, a = awpHu(0).length, b = awpHu(1).length; return !a || (g.scn === 2 && !b); };

function awpNearHu(w, s) { return awpHu(s).sort((a, b) => awpD(w, a) - awpD(w, b))[0] || null; }
function* awpMoveN(N, near) {
  const g = AWP.g, solo = g.scn === 1, left = solo ? [N[0], 0] : N.slice(), enter = [0, 0];
  let s = g.ini;
  while (left[0] || left[1]) {
    if (!left[s]) s = 1 - s;
    const L = awpWk().filter(w => awpElig(w) && !w.mv);
    if (!L.length) { enter[0] += left[0]; enter[1] += left[1]; break; }
    left[s]--;
    let c;
    if (near || solo) {
      const R = L.map(w => ({w, d: awpD(w, awpNearHu(w))})).sort((a, b) => a.d - b.d);
      const id = near && !solo ? yield {k: "ask", side: s, q: `Pick a Walker to move towards its nearest Survivor (${left[s] + 1} left)`, opts: [{t: "Pick for me", v: "", cls: "primary"}], hl: R.map(r => r.w.id), ai: () => awpPickNear(s, R)} : R[0].w.id;
      const w = awpU(id) || awpU(awpPickNear(s, R)), h = awpNearHu(w);
      c = {id: w.id, x: h.x, y: h.y};
    } else c = yield {k: "walk", side: s, n: left[s] + 1, L: L.map(w => w.id), ai: () => awpAIWalk(s, L)};
    if (c.all) { AWP.wkAll = 1; c = awpAIWalk(s, L); }
    const w = awpU(c.id), d = Math.hypot(c.x - w.x, c.y - w.y) || 1;
    AWP.fast || (AWP.ways = []);
    const m = awpShamble(w, w.x + (c.x - w.x) / d * (near || solo ? d : 6), w.y + (c.y - w.y) / d * (near || solo ? d : 6), 6);
    w.mv = 1;
    awpLog(`${awpCap(awpWho(s, "move"))} ${w.lb} ${m.toFixed(1)}".`, solo ? 2 : s);
    yield awpPace(550);
    s = 1 - s;
  }
  AWP.wkAll = 0;
  if (enter[0] + enter[1]) yield* awpEnter(enter[0] + enter[1]);
}
const awpEdgeOK = (x, y) => { const g = AWP.g; return awpFree(x, y, [], 1) && !awpHu().some(u => Math.hypot(u.x - x, u.y - y) < 3); };
function* awpEnter(n) {
  const g = AWP.g;
  let s = g.ini, k = 0;
  while (k < n && awpWk().length < AWP_MAXW) {
    let c = g.scn === 1 ? awpAIEnter(1) : yield {k: "enter", side: s, n: n - k, ai: () => awpAIEnter(s)};
    if (c && c.all) { AWP.enAll = 1; c = awpAIEnter(s); }
    if (!c) break;
    const w = awpAddWalker(c.x, c.y);
    w.mv = 1; k++;
    awpLog(`${w.lb} enters.`, 2);
    yield awpPace(350);
    if (g.scn === 2) s = 1 - s;
  }
  AWP.enAll = 0;
  if (k) awpNote(`${k} Walker${k > 1 ? "s" : ""} enter${k > 1 ? "" : "s"}`, 2, "🧟"); else if (n) awpLog("No more Walker models are left to enter.");
}
function* awpRollN(pool, why) {
  const g = AWP.g, r = [0, 0];
  for (const s of g.scn === 1 ? [0] : [g.ini, 1 - g.ini]) { const L = awpDice(pool); r[s] = awSum(L); awpQ(s ? "The AI's Walkers" : "Your Walkers", L, s, null, String(r[s])); }
  yield* awpShow(why, g.scn === 1 ? `${r[0]} Walkers move` : `You move ${r[0]}, the AI moves ${r[1]}`);
  return r;
}
function* awpEnterN(pool) { const L = awpDice(pool), n = awSum(L); awpQ("Walkers enter", L, 2, null, String(n)); yield* awpShow(`${n} Walker${n === 1 ? "" : "s"} enter${n === 1 ? "s" : ""}`, "On any table edge, outside every Kill Zone"); if (n) yield* awpEnter(n); }
function awpCarC(i) { return AWP.g.ter.find(t => t.k === "car" && t.i === i); }
function* awpEvent() {
  const g = AWP.g;
  if (!g.ev.length) g.ev = awpNewEv();
  const id = g.ev.pop(), E = AW.ev.find(e => e.id === id);
  awpWk().forEach(w => { w.mv = 0; });
  g.card = id;
  awpLog(`Event card: ${E.n}`);
  if (E.up) awpThreat(E.up, E.n);
  const b = awBand(g.threat), T = E.L[E.L.length === 1 ? 0 : E.L.length === 2 ? b < 2 ? 0 : 1 : E.L.length === 3 ? Math.max(0, b - 1) : b];
  yield {k: "card", id, band: T ? T[0] : "", t: T ? T[1] : ""};
  if (id === "quiet") awpThreat(b < 2 ? 1 : 2, E.n);
  if (id === "pand") {
    if (b < 3) yield* awpMoveN(yield* awpRollN(["W", "B", "BB"][b], E.n));
    else { const n = awpWk().filter(awpElig).length; yield* awpMoveN(g.scn === 1 ? [n, 0] : g.ini ? [Math.floor(n / 2), Math.ceil(n / 2)] : [Math.ceil(n / 2), Math.floor(n / 2)]); }
    if (b) yield* awpEnterN([null, "W", "B", "BB"][b]);
  }
  if (id === "roam") { yield* awpMoveN(b < 2 ? [1, 1] : yield* awpRollN(b === 2 ? "B" : "BB", E.n)); if (b === 3) yield* awpEnterN("B"); }
  if (id === "hunger" && b) {
    if (b === 3) { awpWk().forEach(w => { w.prone = 0; }); awpLog("Every prone Walker stands up."); }
    yield* awpMoveN(b === 1 ? [1, 1] : yield* awpRollN("B", E.n), 1);
  }
  if (id === "alarm") {
    const C = g.ter.filter(t => t.k === "car" && !g.al.includes(t.i)), F = C.filter(t => !awpHu().some(u => awpPD(u.x, u.y, t.p) - 0.5 <= 6)), L = F.length ? F : C;
    if (L.length) {
      const s = g.ini, i = yield {k: "ask", side: s, q: "Which car sounds its alarm?", opts: L.map(t => ({t: `The ${t.c} car`, v: t.i})), cars: L.map(t => t.i), ai: () => awpAICar(s, L)};
      g.al.push(i); const t = awpCarC(i);
      yield* awpMayhem(t.x, t.y, `The ${t.c} car`);
    }
  }
}
function* awpEventPhase() {
  const g = AWP.g;
  AWP.fast || (AWP.ways = [], AWP.fx = null);
  for (const i of g.al.slice()) { const t = awpCarC(i); yield* awpMayhem(t.x, t.y, `The ${t.c} car's alarm`); }
  AWP.fast || (AWP.ways = [], AWP.fx = null);
  const L = awpWk().filter(awpElig).map(w => ({w, t: awpNearHu(w)})).filter(q => q.t && awpKZ(q.w, q.t)).sort((a, b) => awpD(a.w, a.t) - awpD(b.w, b.t));
  L.forEach(({w}) => { const t = awpNearHu(w); if (awpKZ(w, t)) awpShamble(w, t.x, t.y, 6, 1); });
  if (L.length) { awpLog(`${L.length} Walker${L.length > 1 ? "s attack" : " attacks"} out of ${L.length > 1 ? "their Kill Zones" : "its Kill Zone"}.`, 2); awpNote("Kill Zones", 2, "🧟"); yield awpPace(1000); }
  yield* awpEvent();
}

function awpFights() {
  const g = AWP.g, F = [], used = new Map();
  awpWk().forEach(w => { const T = awpHu().filter(u => awpTouch(u, w)); if (!T.length) return; T.sort((a, b) => (used.get(a.id) || []).length - (used.get(b.id) || []).length || awpD(a, w) - awpD(b, w)); const k = T[0].id; if (!used.has(k)) used.set(k, []); used.get(k).push(w.id); });
  used.forEach((m, one) => F.push({one, many: m, w: 1}));
  const S = [], H = awpHu().filter(u => awpEng(u).some(v => v.side < 2)), free = new Set(H.map(u => u.id)), N = u => awpEng(u).filter(v => v.side < 2 && free.has(v.id));
  for (;;) { const c = H.filter(u => free.has(u.id)).map(u => ({u, n: N(u)})).sort((a, b) => b.n.length - a.n.length)[0]; if (!c || !c.n.length) break; free.delete(c.u.id); c.n.forEach(v => free.delete(v.id)); S.push({one: c.u.id, many: c.n.map(v => v.id)}); }
  free.forEach(id => { const u = awpU(id), E = awpEng(u).filter(v => v.side < 2).map(v => v.id), a = S.find(f => E.includes(f.one)), b = S.find(f => f.many.some(m => E.includes(m))); if (a) a.many.push(id); else if (b) { const m = b.many.find(x => E.includes(x)); if (b.many.length === 1) { b.many = [b.one]; b.one = m; b.many.push(id); } else { b.many = b.many.filter(x => x !== m); S.push({one: m, many: [id]}); } } });
  return F.concat(S);
}
const awpWkDice = n => "R".repeat(AW_WD[Math.min(5, n)]);
const awpSideOf = L => L[0].side;
function awpPoolOf(L, atk, one) { return L[0].side === 2 ? awpWkDice(L.length) : L.map(u => atk ? awpAtk(u) : awpDef(u)).join(""); }
const awpCanAtk = u => !u.prone && !!awpAtk(u) && !u.fired;
function awpMelVal(A, B, atk, foeAtk) {
  const o = awpOdds(awpPoolOf(A, atk), awpPoolOf(B, foeAtk), A[0].side < 2 && B[0].side === 2), e = awpOdds(awpPoolOf(B, foeAtk), awpPoolOf(A, atk), 0), hp = L => L.reduce((a, u) => a + u.hp, 0), w = u => u.side === 2 ? 2.2 : 2 + u.pts / 12;
  const give = atk ? B[0].side === 2 ? o.hit * Math.min(B.length, 1 + o.dmg / 2) * 1.6 + o.hs * 1.5 : Math.min(o.dmg, hp(B)) * w(B[0]) * 0.8 : 0, take = foeAtk ? Math.min(e.dmg, hp(A)) * w(A[0]) * (e.dmg >= hp(A) ? 1.5 : 1) + (B[0].side === 2 ? e.hs * 2 : 0) : 0;
  return give - take;
}
function* awpPick(L, foe, first) {
  const s = L[0].side;
  if (s === 2) return 1;
  if (!L.every(awpCanAtk)) return 0;
  const fa = foe[0].side === 2 ? 1 : foe.atk != null ? foe.atk : 1, nm = L.map(u => u.lb).join(" and "), fn = foe[0].side === 2 ? `${foe.length} Walker${foe.length > 1 ? "s" : ""}` : foe.map(u => u.lb).join(" and "), stand = foe[0].side === 2 && foe.every(u => u.prone) ? 0 : 1;
  const P = [1, 0].map(k => awpOdds(awpPoolOf(L, k), foe[0].side === 2 && !stand ? AW.walker.d.repeat(foe.length) : awpPoolOf(foe, fa), foe[0].side === 2).win);
  return yield {k: "ask", side: s, mel: 1, q: `${nm} against ${fn}: attack or defend?`, hl: L.concat(foe).map(u => u.id), opts: [{t: `⚔ Attack (${awPoolTxt(awpPoolOf(L, 1))}), win ${Math.round(P[0] * 100)}%`, v: 1, cls: "primary"}, {t: `🛡 Defend (${awPoolTxt(awpPoolOf(L, 0))}), win ${Math.round(P[1] * 100)}%`, v: 0}], ai: () => awpMelVal(L, foe, 1, fa) >= awpMelVal(L, foe, 0, fa) - (awpErrH("mel") ? -1 : 0) ? 1 : 0};
}
function awpErrH(k) { const g = AWP.g; return !AWP.fast && pcErrH(`${g.eSeed}|${g.round}|${g.n}|${k}`) < g.err[1]; }
function awpPush(L, F) {
  const cx = F.reduce((a, u) => a + u.x, 0) / F.length, cy = F.reduce((a, u) => a + u.y, 0) / F.length;
  let ok = true;
  L.filter(u => !u.dead).forEach(u => {
    const e = F.length === 1 ? F[0] : F.slice().sort((a, b) => awpD(u, a) - awpD(u, b))[0], d = Math.hypot(u.x - e.x, u.y - e.y) || 1, a0 = Math.atan2(u.y - e.y, u.x - e.x);
    let p = null;
    for (const da of [0, 0.35, -0.35, 0.7, -0.7]) { const x = u.x + Math.cos(a0 + da), y = u.y + Math.sin(a0 + da); if (awpFree(x, y, [u.id]) && !p) p = [x, y]; }
    if (!p) for (let k = 0.9; k > 0.2 && !p; k -= 0.1) if (awpFree(u.x + Math.cos(a0) * k, u.y + Math.sin(a0) * k, [u.id])) p = [u.x + Math.cos(a0) * k, u.y + Math.sin(a0) * k];
    if (p) { u.x = p[0]; u.y = p[1]; } else ok = false;
  });
  return ok;
}
function awpWinSpot(u, E) {
  for (let r = 0.4; r < 5; r += 0.3) { const C = []; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, x = u.x + Math.cos(a) * r, y = u.y + Math.sin(a) * r; if (awpFree(x, y, [u.id]) && E.every(e => Math.hypot(e.x - x, e.y - y) >= 2) && !AWP.g.units.some(v => !v.dead && awpFoe(u, v) && Math.hypot(v.x - x, v.y - y) < 1.05)) C.push([x, y]); } if (C.length) return C[0]; }
  return null;
}
function* awpFight(f) {
  const g = AWP.g, live = () => { const o = awpU(f.one); return !awpOn(o) ? null : [[o], f.many.map(awpU).filter(u => awpOn(u) && awpTouch(o, u))]; };
  let P = live();
  if (!P || !P[1].length) return;
  if (!AWP.fast) { AWP.ways = []; AWP.fx = {mel: P.flat().map(u => u.id)}; }
  for (const u of P.flat().filter(q => q.u === "sandra" && !q.prone)) {
    const E = awpEng(u), odds = E.length && awpOdds(E[0].side === 2 ? awpWkDice(E.length) : E.map(awpAtk).join(""), awpDef(u), 0);
    const y = yield {k: "ask", side: u.side, q: `${u.lb} is Nimble: try to slip away?`, hl: [u.id], opts: [{t: "Roll the black die", v: 1, cls: "primary"}, {t: "Stay and fight", v: 0}], ai: () => odds && odds.dmg > 0.45 ? 1 : 0};
    if (!y) continue;
    const L = awpDice("K"), ok = awShield(L[0]), sp = ok && awpWinSpot(u, E);
    awpQ(`${u.lb} is Nimble`, L, u.side, [u.id, null], ok ? "Slips away" : "Caught");
    yield* awpShow(ok ? `${u.lb} slips away` : `${u.lb} is caught`, "");
    if (sp) { u.x = sp[0]; u.y = sp[1]; awpLog(`${u.lb} slips out of the melee.`, u.side); yield awpPace(400); }
  }
  P = live(); if (!P || !P[1].length) return;
  for (const s of [g.ini, 1 - g.ini]) for (const u of P.flat().filter(q => q.side === s && !q.prone && !q.fired && !q.dead)) {
    const q = awpGun(u), E = (P[0][0] === u ? P[1] : P[0]).filter(v => !v.dead);
    if (!q || u.out || u.panic || !E.length) continue;
    const c = yield {k: "ask", side: s, q: `${u.lb}: fire first? MAYHEM, then only defends`, hl: E.map(v => v.id), opts: E.map(v => ({t: `🎯 ${v.lb}, ${Math.round(awpOdds(u.S + q.s, awpDef(v), 0).hit * 100)}%`, v: v.id})).concat([{t: "No", v: 0, cls: "primary"}]), ai: () => awpAIGun(u, E)};
    if (!c) continue;
    u.fired = 1;
    yield* awpFire(u, awpU(c), {mel: 1});
  }
  P = live(); if (!P || !P[1].length) return;
  if (P[1][0].side === 2) P[1] = awpWk().filter(w => awpTouch(P[0][0], w) && (f.many.includes(w.id) || !awpHu().some(h => h !== P[0][0] && awpTouch(h, w))));
  const [A, B] = P, fi = A[0].side === g.ini || B[0].side === 2 ? 0 : 1;
  for (const i of [fi, 1 - fi]) { P[i].atk = null; }
  for (const i of [fi, 1 - fi]) P[i].atk = yield* awpPick(P[i], P[1 - i]);
  const pool = L => L[0].side === 2 ? L.every(u => u.prone) ? AW.walker.d.repeat(Math.min(5, L.length)) : awpWkDice(L.length) : awpPoolOf(L, L.atk);
  P.forEach(L => { if (L[0].side === 2) L.atk = L.every(u => u.prone) ? 0 : 1; });
  const R = P.map(L => awpDice(pool(L)));
  P.forEach((L, i) => { if (L.atk) L.forEach(u => { if (u.side < 2 && u.ty === "Bruiser" && (awpWpn(u) || {}).id === "bat") { const x = R[i].find(q => q.c === "R" && !awVal(q)); if (x) { x.i = awpR6() - 1; x.re = 1; awpLog(`${u.lb} re-rolls a red die.`, u.side); } } }); });
  const N = R.map(awSum), nm = L => L[0].side === 2 ? L.length > 1 ? `${L.length} Walkers` : L[0].lb : L.map(u => u.lb).join(" and ");
  P.forEach((L, i) => awpQ(`${nm(L)} ${L.atk ? "attack" : "defend"}${L.length > 1 ? "" : "s"}`, R[i], L[0].side, [P[0][0].id, P[1][0].id]));
  const w = N[0] > N[1] ? 0 : N[1] > N[0] ? 1 : B[0].side === 2 ? 0 : A[0].side === g.ini ? 0 : 1, W = P[w], X = P[1 - w], hs = awHsN(R[w]);
  awpLog(`${nm(A)} against ${nm(B)}: ${N[0]} to ${N[1]}. ${nm(W)} win${W.length > 1 ? "" : "s"}.`, W[0].side);
  let n = W.atk ? Math.abs(N[0] - N[1]) : 0, sub = `${N[w]} against ${N[1 - w]}`;
  const had = X.slice();
  if (n > 0) {
    if (X[0].side === 2) { const L = X.slice().sort((a, b) => a.prone - b.prone), k = Math.min(n, L.length); let h = hs; L.slice(0, k).forEach(u => { const hh = !u.prone && h > 0; if (hh) h--; awpHurt(u, 1, hh, W[0].side); }); }
    else {
      let h = hs, L = X.slice().sort((a, b) => a.hp - b.hp);
      const pay = new Map();
      while ((n > 0 || h > 0) && L.length) { const u = L[0], hh = h > 0 ? 1 : 0; let k = hh; h -= hh; const need = u.hp + (awpHas(u, "pads") ? 1 : 0); const take = L.length === 1 ? n : Math.min(n, Math.max(0, need - k)); k += take; n -= take; pay.set(u, [k, hh]); L.shift(); if (n <= 0) break; }
      pay.forEach(([k, hh], u) => { const d = Math.max(0, k - (awpHas(u, "pads") ? 1 : 0)); if (d) { awpHurt(u, d, hh, W[0].side); if (W[0].side === 2 && hs && !u.dead) awpBite(u); } });
    }
  }
  yield* awpShow(`${nm(W)} win${W.length > 1 ? "" : "s"}`, sub + (W.atk ? "" : ", defending: no damage"));
  if (!awpPush(had, W.filter(u => !u.dead).length ? W : A)) awpPush(W, had);
  yield awpPace(600);
}
function* awpMelee() {
  const g = AWP.g;
  g.units.forEach(u => { u.fired = 0; });
  let F = awpFights();
  if (!F.length) { awpLog("No melee this turn."); return; }
  awpThreat(1, "Melee");
  yield awpPace(500);
  while (F.length && !awpWiped()) {
    let i = 0;
    const lb = f => `${awpU(f.one).lb} against ${f.w ? `${f.many.length} Walker${f.many.length > 1 ? "s" : ""}` : f.many.map(m => awpU(m).lb).join(" and ")}`;
    F = F.filter(f => awpOn(awpU(f.one)) && f.many.some(m => awpOn(awpU(m)) && awpTouch(awpU(f.one), awpU(m))));
    if (!F.length) break;
    if (F.length > 1) { const Q = F; i = yield {k: "ask", side: g.scn === 1 ? 0 : g.ini, q: "Which melee is fought first?", hl: F.flatMap(f => [f.one].concat(f.many)), opts: F.map((f, j) => ({t: lb(f), v: j})), ai: () => 0}; if (!Q[i]) i = 0; }
    const f = F.splice(i, 1)[0];
    yield* awpFight(f);
  }
  if (!AWP.fast) { AWP.fx = null; AWP.ways = []; }
}
const awpCnt = s => { const g = AWP.g; return g.ct.filter(c => c.by && awpU(c.by) && !awpU(c.by).dead && awpU(c.by).side === s).length; };
function awpOver(w, txt) { const g = AWP.g; g.over = {w, txt, v: [awpCnt(0), awpCnt(1)]}; g.phase = "over"; awpLog(txt); }
function* awpEnd() {
  const g = AWP.g, W = awpWk().filter(w => w.prone);
  if (W.length) { const L = awpDice("K".repeat(W.length)); let k = 0; W.forEach((w, i) => { if (awShield(L[i])) { w.prone = 0; k++; } }); awpQ("Prone Walkers", L, 2, null, `${k} stand${k === 1 ? "s" : ""} up`); awpLog(`${k} of ${W.length} prone Walkers stand up.`, 2); }
  awpHu().filter(u => u.bit).forEach(u => { const L = awpDice("K"), ok = awShield(L[0]); awpQ(`${u.lb} is Bitten`, L, u.side, [u.id, null], ok ? "Holds on" : "Loses 1 health"); if (!ok) awpHurt(u, 1, 0, 2, "The bite was fatal."); });
  if (AWP.rq.length) yield* awpShow("End phase", "");
  const a = awpHu(0).length, b = awpHu(1).length;
  if (g.scn === 1) {
    if (a && g.ct.every(c => c.by && awpU(c.by) && !awpU(c.by).dead)) return awpOver(0, "All three supply counters are held.");
    if (!a) return awpOver(1, "Sandra and Patrick are dead.");
    awpThreat(g.threat < 18 ? 1 : 0, "Solo game");
  } else {
    if (!a && !b) return awpOver(-1, "Nobody is left alive.");
    if (!a) return awpOver(1, "Your group is wiped out.");
    if (!b) return awpOver(0, "The AI's group is wiped out.");
    if (g.threat >= 18) { const v = [awpCnt(0), awpCnt(1)]; return awpOver(v[0] > v[1] ? 0 : v[1] > v[0] ? 1 : -1, "The Threat reached its maximum."); }
    g.ini = 1 - g.ini;
  }
}
function* awpMain() {
  const g = AWP.g;
  if (g.phase === "start") {
    if (g.first >= 0) { g.ini = g.first; if (g.scn === 2) awpLog(`${awpCap(awpWho(g.ini, "have", "has"))} Initiative first.`, g.ini); }
    else { let a, b; do { a = awpDice("B"); b = awpDice("B"); awpQ("You", a, 0); awpQ("The AI", b, 1); } while (awSum(a) === awSum(b)); g.ini = awSum(a) > awSum(b) ? 0 : 1; awpLog(`${awpCap(awpWho(g.ini, "win"))} the roll and ${g.ini ? "has" : "have"} Initiative first.`, g.ini); yield* awpShow(g.ini ? "The AI has Initiative" : "You have Initiative", "Rolled a blue die each"); }
    g.phase = "new";
  }
  while (!g.over) {
    if (g.phase === "new") { g.round++; g.units.forEach(u => { u.done = 0; u.panic = 0; u.bers = 0; }); g.act = null; g.side = g.ini; g.phase = "act"; g.card = null; awpNote(`Turn ${g.round}`, 2, "▶"); }
    if (g.phase === "act") yield* awpActPhase();
    if (!awpWiped() && (g.phase === "act" || g.phase === "event")) { g.phase = "event"; yield* awpEventPhase(); }
    if (!awpWiped()) { g.phase = "melee"; yield* awpMelee(); }
    g.phase = "end"; yield* awpEnd();
    if (!g.over) g.phase = "new";
  }
}

function awpRun(v) {
  pcClockStop(AWP.g);
  for (;;) {
    if (!AWP.gen) return;
    if (AWP.budget && Date.now() > AWP.budget) { AWP.pend = {v}; return; }
    const r = AWP.gen.next(v);
    v = undefined;
    if (r.done) { AWP.gen = null; AWP.ask = null; awpZoomOff(); awpSave(); awpRender(); return; }
    const y = r.value;
    if (y.k === "wait" || y.k === "card") {
      if (AWP.fast) continue;
      if (y.k === "card") { AWP.ask = {...y, k: "ask", card: 1, local: 1, q: "", opts: [{t: "OK", v: 0, cls: "primary"}]}; const q = AWP.ask; if (pcP(AWP.g)) pcSeat(AWP.g, pcMe(AWP.g), {up: () => { if (AWP.ask === q) awpAnswer(0); }}); awpRender(); return; }
      awpRender(); clearTimeout(AWP.timer); AWP.timer = setTimeout(() => awpRun(), y.ms); return;
    }
    if (y.k === "dice") {
      const rq = AWP.rq.slice(); AWP.rq = [];
      if (AWP.fast || !rq.length) continue;
      awpRender();
      if (!AWP.show) { clearTimeout(AWP.timer); AWP.timer = setTimeout(() => awpRun(), 450); return; }
      let gone = false;
      const G = AWP.g, go = () => { if (gone) return; gone = true; if (AWP.g === G && AWP.gen) awpRun(); };
      const pics = pcSides(rq.map(q => ({...q, pr: q.pr || [null, null]})), id => { const u = AWP.g.units.find(q => q.id === id); return u && {img: u.img, side: u.side === 2 ? 1 : u.side, lbl: u.lb, nm: u.n, cls: "pc-t"}; });
      if (!pcDice(() => rq.map((q, i) => ({label: q.lab, dice: q.L.map(awDie), who: q.who === 2 ? -1 : q.who == null ? -1 : q.who, res: q.res, pics: pics[i]})), `<b>${esc(y.title || "Dice")}</b><small>${esc(y.sub || "")}</small>`, null, go, "aw")) { clearTimeout(AWP.timer); AWP.timer = setTimeout(go, 450); }
      return;
    }
    if (y.k === "turn") {
      if (awpAI(AWP.g.side)) {
        if (AWP.fast) { v = awpAIPick(); continue; }
        clearTimeout(AWP.timer); awpRender();
        AWP.timer = setTimeout(() => { if (AWP.gen) awpRun(awpAIPick()); }, 60); return;
      }
      Object.assign(AWP, {ask: y, to: null, tgt: null, opt: null, more: 0});
      awpSeat(AWP.g.side, y);
      if (AWP.g.act) AWP.sel = AWP.g.act.id; else if (!awpMayAct(awpU(AWP.sel))) { AWP.sel = null; awpZoomOff(); }
      awpSave(); awpRender(); return;
    }
    if (awpAI(y.side) || (y.k === "walk" && AWP.wkAll) || (y.k === "enter" && AWP.enAll)) { v = typeof y.ai === "function" ? y.ai() : y.ai; continue; }
    Object.assign(AWP, {ask: y, to: null, tgt: null, sel: null}); awpSeat(y.side, y); awpZoomOff(); awpRender(); return;
  }
}
function awpSeat(s, y) {
  const g = AWP.g, turn = y.k === "turn";
  pcSeat(g, s, {why: turn ? "Your activation." : y.k === "enter" ? "Place a Walker." : y.k === "walk" ? "Move a Walker." : "You have a choice to make.", key: turn ? `${g.round}|${g.units.filter(u => u.done || u.dead).length}` : null, act: g.act, up: n => awpTimeUp(y, n)});
}
function awpTimeUp(y, n) {
  const g = AWP.g;
  if (AWP.ask !== y) return;
  if (y.k !== "turn") { awpAnswer(typeof y.ai === "function" ? y.ai() : y.ai); return; }
  const u = g.act ? awpU(g.act.id) : awpReady(g.side)[0];
  awpAnswer(!u || (!g.act && g.scn === 1) ? {k: "skip"} : awpCan(u).panic ? {k: "panic", id: u.id} : n > 3 ? awpAIPick() : {k: "end", id: u.id});
}
function awpAnswer(v) { if (!AWP.ask) return; v = pcNetOut(AWP, v); Object.assign(AWP, {ask: null, to: null, tgt: null, opt: null, more: 0}); awpRun(v); }
function awpPump(ms) { AWP.budget = Date.now() + ms; const p = AWP.pend; AWP.pend = null; awpRun(p ? p.v : undefined); AWP.budget = 0; return !!AWP.gen; }
function awpGo() { clearTimeout(AWP.timer); AWP.wkAll = AWP.enAll = 0; AWP.gen = awpMain(); AWP.pend = null; awpRun(); }
