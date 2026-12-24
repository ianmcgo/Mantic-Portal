const DGP_V = {"skeleton-warrior": 1, "skeleton-archer": 1.4, "dwarf-revenant": 2.4, "armoured-zombie": 1.7, grund: 1};
function dgpWorth(t) {
  const l = dgpLeft(t);
  if (t.team) return l === 1 ? 5 : 1;
  if (t.key) return l === 1 ? (t.it.heal ? 4 : 30) : [0, 0, 5, 3.4, 2.7, 2.4][l];
  return l === 1 ? 5 : [0, 0, 1.9, 1.5, 1.3, 1.2][l];
}
function dgpVal(a, t, S) {
  const P = dgpOdds(S.a, S.d, S.ar);
  if (t.inv) return 0;
  if (t.h) return dgpAny(P) * dgpWorth(t);
  const v = DGP_V[t.uid] || 1;
  return t.dmg === "tough" ? P[3] * v : P[2] * v * 0.65 + P[3] * v;
}
const dgpHealV = v => v.key ? [0, 9, 4, 2, 1, 0.5][Math.max(1, dgpLeft(v))] : [0, 3, 1.8, 0.9, 0.5, 0.3][Math.max(1, dgpLeft(v))];
function dgpNoise(k) { const g = DGP.g; let h = (g.seed ^ Math.imul(g.n + 1, 2654435761) ^ Math.imul(k + 7, 40503)) >>> 0; h = Math.imul(h ^ h >>> 15, 2246822519) >>> 0; return ((h ^ h >>> 13) >>> 0) / 4294967296 - 0.5; }

function dgpThreat(u, at) {
  const g = DGP.g, L = [], me = {...u, ...at}, F = dgpField(at.x, at.y), D = DGP_D[at.f];
  let rear = false;
  for (let k = -1; k < 2; k++) { const x = at.x - D[0] + (D[0] ? 0 : k), y = at.y - D[1] + (D[1] ? 0 : k), b = dgpAt(x, y); if (dgpFloor(x, y) && (!b || b.team !== u.team || b.id === u.id)) rear = true; }
  dgpFoes(u).forEach(e => {
    const d = F[dgpK(e.x, e.y)], shot = e.sh && d <= 12;
    if (d > e.mv + 1 && !shot) return;
    const pin = d > 1 && dgpEng(e).some(x => x.id !== u.id), n = e.ab.includes("Mob Rule") && dgpLive(1).filter(x => x.ab.includes("Mob Rule")).length > 1 ? e.cd + 1 : e.cd;
    L.push([e, shot && d > 1 ? e.sh : n, pin ? 0.4 : 1, shot && d > 1]);
  });
  const pen = (dgpInj(me) ? 1 : 0) + (rear ? 1 : 0) + (L.length > 1 ? 1 : 0);
  return L.map(([e, n, w, s]) => { const C = dgpCut(u.cd, s ? (dgpInj(me) ? 1 : 0) : pen, u.ar); return dgpAny(dgpOdds(n, C.n, C.ar)) * w; }).sort((a, b) => b - a).reduce((s, p, i) => s + p * (i < 2 ? 1 : 0.35), 0);
}
function dgpCtx() {
  const key = "CTX", had = DGP.memo.get(key);
  if (had) return had;
  const g = DGP.g, W = g.units.find(u => !u.dead && (u.spl || []).includes("ward")), at = W || dgpLive(0)[0], P = g.pillars.filter(p => !dgpHid(p) && p.str > 0);
  const near = L => L.map(p => [p, dgpField(p.x, p.y)[dgpK(at.x, at.y)]]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  const D = near(g.doors.filter(d => !d.open && DGP_NEED.includes(d.room)));
  const C = {W, P: near(P), D, G: near(P)[0] || D[0] || null};
  DGP.memo.set(key, C);
  return C;
}
function dgpPosHero(u, at) {
  const g = DGP.g, C = dgpCtx(), d = o => dgpField(o.x, o.y)[dgpK(at.x, at.y)], lazy = g.lvl ? 1 : 0.35;
  let v = 0;
  if (u === C.W) {
    if (C.G) { const p = C.P.length > 0, q = Math.max(0, d(C.G) - (p ? 1 : 2)); v -= 0.42 * Math.min(q, 14) + (p ? 0 : 0.02 * Math.min(14, q)); }
    v -= dgpThreat(u, at) * dgpWorth(u) * 0.55 * lazy;
    return v;
  }
  if (C.W) { const w = dgpDist(C.W, at); v -= 0.16 * Math.max(0, w - 3); }
  if (C.D.length) v -= 0.17 * Math.min(...C.D.slice(0, 2).map(x => Math.max(0, d(x) - 1)), 14);
  else if (C.G) v -= 0.1 * Math.max(0, d(C.G) - 2);
  if (C.G && C.P.length && d(C.G) <= 1 && u !== C.W && dgpFreeBy(C.G, u) < 2) v -= 1.5;
  dgpFoes(u).forEach(e => { if (dgpFront({...u, ...at}, e.x, e.y)) v += C.W && dgpDist(e, C.W) < 6 ? 0.35 : 0.12; });
  return v - dgpThreat(u, at) * dgpWorth(u) * (u.key ? 0.45 : 0.22) * lazy;
}
function dgpFreeBy(p, u) { let n = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (a || b) { const v = dgpAt(p.x + a, p.y + b); if (dgpFloor(p.x + a, p.y + b) && (!v || v.key)) n++; } return n; }
function dgpPosFoe(u, at) {
  const C = dgpCtx(), me = {...u, ...at}, H = dgpLive(0);
  let v = 0;
  const K = H.filter(h => h.key);
  v -= 0.13 * Math.min(...(K.length ? K : H).map(h => dgpDist(h, at)), 30);
  H.forEach(h => { if (dgpFront(me, h.x, h.y)) v += h.key ? 0.55 : 0.2; if (dgpFront(h, at.x, at.y)) v -= 0.06; });
  if (C.G && C.W && C.P.length) { const d = Math.max(Math.abs(C.G.x - at.x), Math.abs(C.G.y - at.y)); if (d <= 1) v += 0.45; }
  if (u.sh) { v += 0.05 * Math.min(3, dgpDist(H[0], at)); if (H.some(h => dgpFront(h, at.x, at.y))) v -= 0.4; }
  return v;
}
function dgpPlan(u, only) {
  const g = DGP.g, K = dgpCan(u), R = K.move ? dgpReach(u) : [{x: u.x, y: u.y, c: 0, p: null}], C = dgpCtx(), hero = !u.team, F = dgpFoes(u), sB = K.A.battle, pos = hero ? dgpPosHero : dgpPosFoe;
  const stay = pos(u, {x: u.x, y: u.y, f: u.f});
  let brk = 0, best = null, n = 0;
  if (K.move && R.brk) dgpEng(u).forEach(e => { const S = dgpSpec(e, u, {}); brk += u.h ? dgpAny(dgpOdds(S.a, S.d, S.ar)) * dgpWorth(u) : dgpVal(e, u, S); });
  const put = (v, mv, a, av) => { const w = v + dgpNoise(u.id.charCodeAt(1) * 991 + n++) * g.err * 2.2; if (!best || w > best.w) best = {w, v, av, id: u.id, mv, a}; };
  R.forEach(q => {
    const cost = q.p && R.brk ? brk * (hero ? 1 : 0.7) : 0;
    for (let f = 0; f < 4; f++) {
      if (!K.move && f !== u.f) continue;
      const at = {x: q.x, y: q.y, f}, me = {...u, ...at}, mv = q.p || f !== u.f ? at : null, b = pos(u, at) - stay - cost - q.c * 0.004;
      if (!only) put(b, mv, null, 0);
      if (K.act) {
        F.forEach(t => {
          if (!dgpFront(me, t.x, t.y)) return;
          const S = dgpSpec(u, t, {at, battle: sB});
          let v = dgpVal(u, t, S);
          if (hero && C.W && (dgpFront(t, C.W.x, C.W.y) || dgpDist(t, C.W) < 4)) v *= 1.5;
          put(b + v, mv, {k: "fight", t: t.id}, v);
          if (u.ab.includes("Slam")) { const L = dgpSlamTo(me, t); if (L.length) { const w = C.W && dgpFront(t, C.W.x, C.W.y) ? 1.1 : C.G && dgpDist(C.G, t) <= 1 && C.P.length ? 0.9 : 0.1; put(b + w, mv, {k: "slam", t: t.id, ...L.slice().sort((x, y) => (C.W ? dgpDist(C.W, y) - dgpDist(C.W, x) : 0))[0]}, w); } }
        });
        if (hero) {
          g.doors.forEach((d, i) => { if (d.open || !dgpFront(me, d.x, d.y)) return; const p = dgpAny(dgpOdds(dgpSpec(u, d, {door: 1, at, battle: sB}).a, d.cd, d.ar)), v = p * (DGP_NEED.includes(d.room) ? (C.P.length > 1 ? 1.2 : 3) * (d === C.D[0] ? 1.15 : 1) : 0.25); put(b + v, mv, {k: "fight", d: i}, v); });
          g.chests.forEach((d, i) => { if (d.open || dgpHid(d) || !dgpFront(me, d.x, d.y)) return; const v = 0.9 * dgpAny(dgpOdds(dgpSpec(u, d, {door: 1, at}).a, d.cd, d.ar)); put(b + v, mv, {k: "fight", c: i}, v); });
        }
      }
      if (u.sh && (K.act || K.A.hail > 0)) F.forEach(t => { const c = dgpShotOK(u, t, at); if (!c) return; const v = dgpVal(u, t, dgpSpec(u, t, {shoot: 1, cover: c === 1, at})); put(b + v, mv, {k: "shoot", t: t.id}, v); });
      K.cast.forEach(s => {
        if (s === "ward" && dgpAny) g.pillars.forEach((p, i) => { if (!dgpHid(p) && p.str > 0 && dgpAdj(at, p)) put(b + 6, mv, {k: "cast", s, p: i}, 6); });
        else if (s === "burn") F.forEach(t => { if (dgpEdge(at, t) <= DGP_RULE.short) { const v = dgpVal(u, t, dgpSpec(u, t, {magic: 4})); put(b + v, mv, {k: "cast", s, t: t.id}, v); } });
        else dgpHurtF(u).forEach(t => { const me2 = t === u ? at : t; if (s === "trans" ? t === u || !dgpAdj(at, t) || dgpLeft(u) < 3 : t !== u && dgpEdge(at, me2) > DGP_RULE.short) return; const v = dgpHealV(t) * 0.9 - (s === "trans" ? dgpHealV({...u, wd: u.wd + 1}) + 0.2 : 0); if (v > 0) put(b + v, mv, {k: "cast", s, t: t.id}, v); });
      });
    }
  });
  if (K.feat) {
    const T = dgpFeatT(u); let v = 0;
    if (u.feat === "bless" || u.feat === "aura") v = T.reduce((s, t) => s + dgpHealV(t), 0) - 1.6;
    else if (u.feat === "pass") v = T.length > 1 ? 0.5 * T.length + (dgpLeft(u) < 3 ? 1 : 0) - 0.4 : 0;
    else if (u.feat === "whirl") v = T.length > 1 ? T.reduce((s, t) => s + (t.uid ? dgpVal(u, t, dgpSpec(u, t, {flat: 4})) : 1), 0) - 0.3 : 0;
    else if (u.feat === "hail") v = T.length ? 3 * Math.max(...T.map(t => dgpVal(u, t, dgpSpec(u, t, {shoot: 1})))) - 1 : 0;
    else if (u.feat === "focus") v = u.sp.burn > 0 && T.length ? Math.max(...T.map(t => dgpVal(u, t, dgpSpec(u, t, {magic: 4})))) - 0.8 : 0;
    if (v > 0 && (!best || v > best.w)) best = {w: v, v, av: v, id: u.id, feat: 1};
  }
  return best;
}
const dgpCmd = p => p.feat ? {id: p.id, feat: 1} : {id: p.id, mv: p.mv, a: p.a, end: 1};
function dgpAIPick(team) {
  const g = DGP.g;
  return team ? dgpAIFoe(g) : dgpAIHero(g);
}
function dgpAIHero(g) {
  const L = dgpLive(0).filter(dgpMay), C = dgpCtx();
  if (!L.length) return {k: "none"};
  if (g.act && g.act.hail > 0) { const p = dgpPlan(L[0], 1); return p ? {id: p.id, a: p.a} : {id: L[0].id, end: 1}; }
  const plans = L.map(u => { const p = dgpPlan(u); let o = p.av; if (p.a && p.a.k === "cast" && p.a.s === "ward") o += 5; else if (u === C.W) o -= 2.5; else if (u.key) o -= 0.6; return {p, o, u}; }).sort((a, b) => b.o - a.o);
  const {p, u} = plans[0];
  if (u.it.battle && !(g.act && g.act.battle) && p.a && p.a.k === "fight" && p.av > (p.a.d != null ? 1.4 : 1)) return {id: u.id, it: "battle"};
  if (u.it.haste && u === C.W && !u.haste && C.G && dgpDist(C.G, u) > dgpMv(u) + 1) return {id: u.id, it: "haste"};
  if (u !== C.W && C.W && dgpAdj(u, C.W)) for (const i of ["heal", "haste"]) if (u.it[i] && !C.W.it[i]) return {id: u.id, it: i, to: C.W.id};
  return dgpCmd(p);
}
function dgpRaiseBest() {
  const g = DGP.g;
  if (!dgpRaiseOK()) return null;
  let b = null;
  dgpPiles().forEach(p => ["skeleton-warrior", "skeleton-archer"].forEach(t => {
    if (dgpRaiseLeft(t) <= 0) return;
    const S = dsUnit(t), H = dgpLive(0), near = Math.min(...H.map(h => dgpDist(h, p))), hit = H.filter(h => dgpFront(h, p.x, p.y));
    for (let f = 0; f < 4; f++) {
      const u = {id: "x", uid: t, team: 1, x: p.x, y: p.y, f, sh: S.sh || 0, ab: [], cd: S.cd, ar: S.ar, h: null};
      let die = 1; hit.forEach(h => { const q = dgpSpec(h, {...u, wd: 0}, {}); const P = dgpOdds(q.a, q.d, q.ar); die *= P[0] + P[1]; });
      const v = 0.75 + dgpPosFoe(u, u) * 0.6 + (near > 11 ? -0.5 : 0) - (1 - die) * 0.8 + (t === "skeleton-archer" ? (near > 3 ? 0.25 : -0.2) : 0);
      if (!b || v > b.v) b = {k: "raise", x: p.x, y: p.y, t, f, v};
    }
  }));
  return b;
}
function dgpFoePlans(used) { return dgpLive(1).filter(u => !dgpPinned(u) && !(used || []).includes(u.id)).map(u => dgpPlan(u)).filter(Boolean).sort((a, b) => b.v - a.v); }
function dgpAIFoe(g) {
  if (g.phase === "int") { const L = dgpLive(1).filter(dgpMay).map(u => dgpPlan(u)).sort((a, b) => b.w - a.w); return L[0] && L[0].v > 0.05 ? dgpCmd(L[0]) : {k: "endturn"}; }
  if (g.act) return dgpCmd(dgpPlan(dgpU(g.act.id)));
  const M = g.cmds > 0 ? dgpLive(1).filter(dgpMay).map(u => dgpPlan(u)).filter(p => p.v > 0.02).sort((a, b) => b.w - a.w) : [], R = dgpRaiseBest();
  if (!g.card) {
    let b = null;
    g.hand.forEach((c, i) => {
      if (!dgpCardOK(c)) return;
      let v = 0;
      if (c.k === "ex" || c.k === "dbl") { const n = c.k === "ex" ? c.n : 2, V = M.map(p => p.v).concat(R ? dgpPiles().slice(0, 3).map(() => Math.max(0, R.v)) : []).sort((x, y) => y - x); v = V.slice(g.cmds, g.cmds + n).reduce((s, x) => s + x, 0); }
      if (c.k === "rd") v = R || dgpPiles().length ? 0.55 * Math.min(c.n, dgpPiles().length, dgpRaiseLeft("skeleton-warrior") + dgpRaiseLeft("skeleton-archer")) * (R && R.v < 0 ? 0.3 : 1) : 0;
      if (c.k === "dm") v = dgpLive(1).filter(u => u.k === "minion" && !dgpEng(u).length && !dgpPinned(u)).reduce((s, u) => { const p = dgpDanse(u); return s + (p && p.t ? p.v : 0); }, 0);
      if (v > 0.5 && (!b || v > b.v)) b = {k: "card", i, v};
    });
    if (b) return b;
  }
  if (R && (g.rc > 0 || !M.length || R.v > M[0].v)) return R;
  if (M.length) return dgpCmd(M[0]);
  return {k: "endturn"};
}
function dgpAIInt(I) {
  const g = DGP.g, L = dgpFoePlans(), low = I.length > 2 ? 0.45 : I.length > 1 ? 0.75 : 1;
  let b = null;
  I.forEach(([c, i]) => { const v = L.slice(0, c.n).reduce((s, p) => s + Math.max(0, p.av + 0.4 * (p.v - p.av)), 0) - 0.25 * (c.n - 1); if (v > low && (!b || v > b.v)) b = {i, v}; });
  return b ? b.i : -1;
}
