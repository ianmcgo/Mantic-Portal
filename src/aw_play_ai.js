const awpWorth = u => (u.hp / u.mh) * (6 + u.pts / 10) + 4;
function awpEval(s) {
  const g = AWP.g, H = awpHu(), W = awpWk().filter(w => !w.prone), sg = u => u.side === s ? 1 : -1, cn = [awpCnt(0), awpCnt(1)];
  let v = 12 * (cn[s] - cn[1 - s]) + (cn[s] - cn[1 - s]) * g.threat * 0.35;
  H.forEach(u => {
    const k = sg(u), held = g.ct.filter(c => c.by === u.id).length;
    let x = awpWorth(u) - (u.bit ? 3 : 0) - (u.out ? 1 : 0) + u.eq.length * 0.4 - (awpPanics(u) ? 0.7 : 0);
    const near = W.filter(w => awpKZ(w, u)).length;
    if (near) { const D = awpDef(u), a = awpAtk(u), o = awpOdds(awpWkDice(near), u.prone || !a ? D : awpDist(a).P.length > awpDist(D).P.length ? a : D, 0), kill = Math.min(1, o.dmg / u.hp); x -= Math.min(o.dmg, u.hp) / u.mh * (6 + u.pts / 10) * 1.3 + o.hs * 2 + kill * (4 + held * 7); }
    W.forEach(w => { const d = awpD(w, u); if (d >= 3 && d < 7) x -= 0.12; });
    const E = awpEng(u).filter(e => e.side < 2);
    if (E.length) { const o = awpOdds(awpAtk(u) || "", E.map(e => awpAtk(e) || awpDef(e)).join(""), 0); x += Math.min(o.dmg, E[0].hp) * (1.5 + g.ct.filter(c => c.by === E[0].id).length * 2 / E[0].hp); }
    v += k * x;
  });
  const C = g.ct.filter(c => !c.by);
  [s, 1 - s].forEach(p => {
    const P = [], U = H.filter(u => u.side === p && !awpEng(u).length);
    U.forEach(u => C.forEach(c => P.push([awpD(u, c), u.id, c.id])));
    P.sort((a, b) => a[0] - b[0]);
    const a = new Set(), b = new Set();
    P.forEach(([d, u, c]) => { if (a.has(u) || b.has(c)) return; a.add(u); b.add(c); v += (p === s ? 1 : -0.5) * 7 * Math.exp(-Math.max(0, d - 0.9) / 7); });
  });
  return v;
}
let awpSimN = 0;
function awpDrain(gen) { let v; for (let i = 0; i < 400; i++) { const r = gen.next(v); if (r.done) return; const y = r.value; v = y.k === "ask" || y.k === "walk" || y.k === "enter" ? typeof y.ai === "function" ? y.ai() : y.ai : undefined; } }
function awpClone(G) { const {log, ...r} = G, g = JSON.parse(JSON.stringify(r)); g.log = []; return g; }
function awpTry(c, then) {
  const G = AWP.g, f = AWP.fast, q = AWP.rq;
  AWP.g = awpClone(G); AWP.fast = true; AWP.rq = []; AWP.g.rs = (G.rs ^ Math.imul(++awpSimN, 0x9E3779B1)) >>> 0;
  try { awpDrain(awpAct(c)); return then(); } finally { AWP.g = G; AWP.fast = f; AWP.rq = q; }
}
function awpCands(u, second) {
  const g = AWP.g, K = awpCan(u), s = u.side, L = [{k: "end"}], add = (k, o) => L.push({k, ...(o || {})});
  if (K.panic) return [{k: "panic", id: u.id}];
  if (K.search) add("search");
  if (K.alarm) add("alarm");
  if (K.stand) add("stand");
  if (K.reload) add("reload");
  if (K.calm) add("calm"); else if (K.nerve) add("nerve");
  if (K.shoot) g.units.filter(t => !t.dead && awpFoe(u, t) && awpD(u, t) <= 11).map(t => ({t, S: awpShotOK(u, t)})).filter(x => x.S && !(x.S.mel && awpFightOf(x.t).some(v => v.side === s))).map(x => ({t: x.t, v: awpOdds(x.S.a, x.S.d, 0).hit * (x.t.side < 2 ? 3 + g.ct.filter(c => c.by === x.t.id).length * 2 : awpKZ(x.t, u) ? 2.5 : 1)})).sort((a, b) => b.v - a.v).slice(0, second ? 2 : 3).forEach(x => add("shoot", {t: x.t.id}));
  if (K.swap && K.swap.length) K.swap.slice(0, 2).forEach(x => { const q = awpIt(x.q), v = awpU(x.to); if ((x.q === "ammo" && v.out) || (q.m && !awpWpn(v) && u.eq.filter(i => awpIt(i).m).length > 1)) add("swap", {t: x.to, q: x.q}); });
  if (K.move) {
    const mv = K.move, F = awpField(u, mv), pt = (x, y) => { if (awpFree(x, y, [u.id]) && awpCost(F, x, y) <= mv) add("move", {x, y}); };
    const C = g.ct.filter(c => !c.by).sort((a, b) => awpD(u, a) - awpD(u, b)).slice(0, second ? 2 : 4);
    C.forEach(c => { const p = awpGoCt(u, c, mv); if (p) add("move", {x: p.x, y: p.y}); });
    if (C.length && !L.some(x => x.k === "move")) {
      const D = awpField(u, 16), c = C.map(q => ({q, p: awpGoCt(u, q, 16)})).filter(x => x.p).sort((a, b) => a.p.c - b.p.c)[0];
      if (c) { const P = awpPath(D, c.p.x, c.p.y); for (const lim of mv > 4 ? [3.9, 7.9] : [3.9]) { let d = 0, b = null; for (let i = 1; i < P.length; i++) { d += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d > lim) break; b = P[i]; } if (b) pt(b[0], b[1]); } }
    }
    awpHu(1 - s).filter(e => awpD(u, e) < mv + 1.5).forEach(e => { if (awpAtk(u) && awpGoTo(u, e, mv)) add("move", {t: e.id}); });
    const T = [];
    for (let i = 0; i < 16; i++) for (const r of mv > 4 ? [3.8, 7.6] : [3.8]) { const a = i * Math.PI / 8, x = u.x + Math.cos(a) * r, y = u.y + Math.sin(a) * r; if (!awpFree(x, y, [u.id]) || awpCost(F, x, y) > mv) continue; T.push([x, y, Math.min(9, ...awpWk().filter(w => !w.prone).map(w => Math.hypot(w.x - x, w.y - y))) - (r > 4 ? 1 : 0)]); }
    T.sort((a, b) => b[2] - a[2]).slice(0, second ? 1 : 2).forEach(p => add("move", {x: p[0], y: p[1]}));
  }
  return L.map(c => ({...c, id: u.id}));
}
function awpPlanVal(c, s, n) {
  let t = 0;
  for (let i = 0; i < n; i++) t += awpTry(c, () => {
    const g = AWP.g;
    let b = awpEval(s);
    if (g.act && c.k !== "end") { const u = awpU(g.act.id); for (const d of awpCands(u, 1)) if (d.k !== "end") b = Math.max(b, awpTry(d, () => awpEval(s)) - 0.05); }
    return b;
  });
  return t / n;
}
function awpAIPick() {
  const g = AWP.g, s = g.side, U = g.act ? [awpU(g.act.id)] : awpReady(s), base = awpEval(s), rnd = AWP.fast ? awpRnd : null, n = AWP.fast ? 1 : g.dif === "e" ? 1 : g.dif === "n" ? 2 : 4, R = [];
  if (!U.length) return {k: "skip"};
  U.forEach(u => awpCands(u).forEach(c => R.push({c, v: c.k === "panic" ? base + 0.2 : awpPlanVal(c, s, c.k === "end" ? 1 : n)})));
  R.sort((a, b) => b.v - a.v);
  const e = AWP.fast ? g.err[s] : g.err[1], roll = rnd ? rnd() : pcErrH(`${g.eSeed}|${g.round}|${g.n}|pick`);
  if (roll < e && R.length > 1) return R[Math.min(R.length - 1, 1 + Math.floor(roll / e * Math.min(7, R.length - 1)))].c;
  return R[0].c;
}
const awpSoft = u => 1 + AWP.g.ct.filter(c => c.by === u.id).length * 0.8 + (1 - u.hp / u.mh) + 6 / (4 + u.pts / 5);
function awpAIWalk(s, L) {
  const G = AWP.g, foe = awpHu(1 - s), own = awpHu(s), f = AWP.fast;
  let best = null;
  const pr = (L2, w) => L2.reduce((a, u) => { const d = awpD(w, u); return a + awpSoft(u) * (d <= 1.05 ? 6 : d < 3 ? 5 : d < 9 ? 3 - d / 4 : 0.3); }, 0);
  AWP.fast = true;
  L.forEach(w => {
    const x = w.x, y = w.y, v0 = pr(foe, w) - pr(own, w);
    foe.forEach(t => { if (awpD(w, t) > 14 && best) return; awpShamble(w, t.x, t.y, 6); const v = pr(foe, w) - pr(own, w) - v0; w.x = x; w.y = y; if (!best || v > best.v) best = {v, id: w.id, x: t.x, y: t.y}; });
  });
  AWP.fast = f;
  return best || {id: L[0].id, x: G.W / 2, y: G.W / 2};
}
function awpAIEnter(s) {
  const g = AWP.g, L = [], foe = awpHu(1 - s), own = awpHu(s);
  for (let k = 0.5; k <= g.W - 0.5; k += 0.5) [[k, 0.5], [k, g.W - 0.5], [0.5, k], [g.W - 0.5, k]].forEach(([x, y]) => { if (!awpEdgeOK(x, y)) return; const d = M => Math.min(20, ...M.map(u => Math.hypot(u.x - x, u.y - y))); L.push({x, y, v: g.scn === 1 ? awpRnd() : d(own) - d(foe) * 1.5 + awpRnd()}); });
  return L.sort((a, b) => b.v - a.v)[0] || null;
}
function awpPickNear(s, R) { const A = R.map(r => ({id: r.w.id, d: r.d, h: awpNearHu(r.w)})), F = A.filter(a => a.h && a.h.side !== s); return (F.length ? F.sort((a, b) => a.d - b.d) : A.sort((a, b) => b.d - a.d))[0].id; }
function awpAICar(s, L) { const v = t => awpHu().reduce((a, u) => a + (u.side === s ? -1 : 1) * 10 / (2 + awpD(u, t)), 0); return L.slice().sort((a, b) => v(b) - v(a))[0].i; }
function awpAIGun(u, E) {
  const q = awpGun(u), t = E.map(v => ({v, h: awpOdds(u.S + q.s, awpDef(v), 0)})).sort((a, b) => b.h.dmg - a.h.dmg)[0], a = awpMelVal([u], E, 1, 1), foes = awpNear10(u.x, u.y).length;
  if (t.v.side < 2) return t.h.dmg > 1.2 && t.h.dmg > awpOdds(awpAtk(u), awpAtk(E[0]) || awpDef(E[0]), 0).dmg * 0.7 ? t.v.id : 0;
  if (t.v.prone && E.length > 1) return 0;
  return a < 0.4 && t.h.hit > 0.55 && (E.length > 1 || foes < 3) ? t.v.id : 0;
}
