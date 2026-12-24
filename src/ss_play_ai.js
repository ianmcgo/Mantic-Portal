const sspWorth = t => t.k === "merc" ? 3 + (t.wd / sspMaxH(t)) * 2 : t.k === "boss" ? 4 : t.k === "dep" ? 0.8 : 1 + (SS_BY[t.uid].c || 1) * 0.35;
const sspEv = (u, t, kind, o) => { const N = sspNums(u, t, kind, o), a = N.a + (o && o.re ? 0.5 : 0), k = Math.floor(a), f = a - k, A = sspOdds(k, N.d, N.need), B = f ? sspOdds(k + 1, N.d, N.need) : A; return {ev: A.ev * (1 - f) + B.ev * f, any: A.any * (1 - f) + B.any * f, kill: A.kill * (1 - f) + B.kill * f, N}; };
const sspVal = (t, e) => { const w = sspWorth(t), left = sspMaxH(t) - t.wd; return Math.min(e.ev, left) * w * 0.32 + e.kill * w * 0.9; };
const sspREr = u => u.uid === "ranger" || u.uid === "devil" ? 1 : 0;
function sspActsAt(u, x, y, eng, L0) {
  const out = [], F = L0 || sspFoes(u).filter(t => t.k !== "dep" || u.side), big = u.big;
  F.forEach(t => {
    const near = sspCells(u, x, y).some(p => sspCells(t).some(q => sspAdjC(p[0], p[1], q[0], q[1])));
    if (near) { const ad = u.k === "merc" && sspHas(u, "adrenaline") && (t.k === "boss" || t.wd === 0 && t.s.df > 1); const e = sspEv(u, t, "hit", {x, y, ad}); out.push({v: sspVal(t, e) + (u.uid === "wrath" ? 0.2 : 0), c: {k: "hit", t: t.id, ad: ad ? 1 : 0}, e}); }
    if (eng) return;
    sspWps(u).forEach(w => {
      if (w.r === "Template") return;
      const [mx, my] = sspMid(t);
      if (Math.hypot(mx - x - 0.5, my - y - 0.5) > (w.r === "Long" ? 10.5 : 6.5)) return;
      const q = sspShot(u, w, t, {x, y});
      if (!q) return;
      const ap = sspHas(u, "ap") && t.k === "boss", e = sspEv(u, t, "shoot", {cov: q.cov, x, y, re: sspREr(u)});
      out.push({v: sspVal(t, e) + (/Life/.test(w.n) && sspMercs().some(m => m.wd) ? 0.4 : 0), c: {k: "shoot", w: w.i, t: t.id, ap: ap ? 1 : 0}, e});
    });
  });
  if (!eng && (u.w || []).some(w => w[1] === "Template") && !big) {
    const b = sspFlameBest(u, null, {x, y});
    if (b) { let v = 0; b.H.forEach(h => { const t = h[0] === "c" ? null : sspU(h); if (!t || t.k === "dep") return; const e = sspEv(u, t, "shoot", {x, y, re: 1}); v += (t.side === u.side ? -1.6 : 1) * sspVal(t, e); }); const t = b.H.find(h => h[0] !== "c" && sspU(h).side !== u.side); if (v > 0 && t) out.push({v, c: {k: "shoot", w: 0, t}, e: null}); }
  }
  return out;
}
function sspDanger(u, x, y) {
  let d = 0;
  sspFoes(u).forEach(e => {
    if (e.k === "dep" && e.uid !== "sentry") return;
    const m = sspMid(e), r = Math.hypot(m[0] - x - 0.5, m[1] - y - 0.5);
    if (sspWps(e).some(w => w.r !== "Template") && r < 10) { const s = sspSee(x, y, e.x, e.y, [u.id, e.id]); if (s) d += sspOdds(e.s.sh, u.s.df + (s === 1 ? 1 : 0), 1).ev; }
    else if (r < 2 && e.s.as) d += sspOdds(e.s.as, u.s.df, 1).ev * 0.7;
  });
  return d;
}

function sspRegion() {
  const g = SSP.g, B = g.B, Z = new Set();
  sspMercs().forEach(m => { const z = sspZoneOf(m.x, m.y); if (z >= 0) Z.add(z); else { const d = sspDoorAt(m.x, m.y); if (d) d.z.forEach(q => { if (g.rev[q]) Z.add(q); }); } });
  let ch = true;
  while (ch) { ch = false; B.doors.forEach(d => { if (d.open && d.z.some(z => Z.has(z)) && d.z.some(z => !Z.has(z))) { d.z.forEach(z => Z.add(z)); ch = true; } }); }
  return Z;
}
function sspGoal() {
  return sspMemo("goal", () => {
    const g = SSP.g, B = g.B, R = sspRegion(), near = C => { const L = []; C.forEach(([x, y]) => SSP_N8.forEach(([a, b]) => { const p = x + a, q = y + b; if (sspIn(p, q) && B.c[sspKey(p, q)] === 1 && sspShown(sspZoneOf(p, q)) && [0, 1, 2, 3].some(f => sspNextTo({x: p, y: q, f}, [x, y], f))) L.push([p, q]); })); return L; };
    const terms = z => B.sc.filter(s => s.k === "term" && !s.dead && (z == null ? R.has(sspZoneOf(s.c[0][0], s.c[0][1])) : sspZoneOf(s.c[0][0], s.c[0][1]) === z)), hub = B.zone[sspKey(6, 4)];
    let tz = null, fin = null;
    if (g.mis === "a" || g.mis === "b") {
      const X = sspDoor("X");
      tz = X.z[0];
      if (R.has(tz)) fin = g.mis === "a" ? (X.lk > 0 ? {k: "hack", d: "X", S: terms(), cmd: s => ({k: "term", t: s.id, o: "lock", d: "X"})} : {k: "door", C: X.c, cmd: () => ({k: "door", d: "X"})}) : X.open ? {k: "go", C: X.c} : {k: "wait", C: near(X.c)};
    } else if (g.mis === "1") {
      if (!g.plan) { tz = hub; if (R.has(hub)) fin = {k: "hack", S: terms(hub), cmd: s => ({k: "term", t: s.id, o: "plan"})}; if (fin && !fin.S.length) fin = {k: "wait", C: []}; }
      else { tz = B.zone[sspKey(5, 12)]; if (R.has(tz)) { const w = sspPiece("cW"); fin = w ? {k: "wreck", C: w.c, id: "cW"} : {k: "go", C: B.shaft}; } }
    } else {
      const b = g.units.find(u => u.k === "boss" && !u.dead);
      tz = b ? sspZoneOf(b.x, b.y) : 0; if (tz < 0) tz = [...R][0];
      if (R.has(tz)) fin = {k: "hunt", C: near(sspCells(b)), id: b.id};
    }
    if (!fin) {
      const D = new Map([...R].map(z => [z, {c: 0, d: null}])), Q = [...R];
      for (;;) { Q.sort((a, b) => D.get(a).c - D.get(b).c); const z = Q.shift(); if (z == null) break; B.doors.forEach(d => { if (d.exit || !d.z.includes(z)) return; d.z.forEach(q => { const c = D.get(z).c + 2 + (d.open ? 0 : d.lk * 2.5); if (q !== z && (!D.has(q) || D.get(q).c > c)) { D.set(q, {c, d: D.get(z).d || d}); Q.push(q); } }); }); }
      const d = (D.get(tz) || {}).d;
      if (!d) return {k: "wait", C: []};
      const T = terms();
      if (d.lk <= 0) fin = {k: "door", C: d.c, d: d.id, cmd: () => ({k: "door", d: d.id})};
      else if (T.length && !(g.sysl && T.length < 1)) fin = {k: "hack", d: d.id, S: T, door: d, cmd: s => ({k: "term", t: s.id, o: "lock", d: d.id})};
      else fin = {k: "wreck", C: d.c, id: "d" + d.id};
    }
    if (fin.k === "hack") { fin.at = fin.S.map(s => ({s, C: near(s.c)})); fin.D = sspFlow(fin.at.flatMap(z => z.C), 0); const dd = fin.door || (fin.d && sspDoor(fin.d)); fin.D2 = dd ? sspFlow(near(dd.c), 0) : fin.D; const L = sspMercs(), v = m => m.s.tc * 1.6 - (fin.D.get(sspKey(m.x, m.y)) || 40) * 0.16 - (sspInj(m) ? 0.5 : 0); fin.who = L.sort((a, b) => v(b) - v(a))[0]; fin.who = fin.who && fin.who.id; }
    else fin.D = sspFlow(fin.k === "door" || fin.k === "wreck" ? near(fin.C) : fin.C, 0);
    return fin;
  });
}
function sspMercBest(u, G) {
  const g = SSP.g, K = sspCan(u), eng = K.eng, M = K.move ? sspMoveOpts(u) : new Map(), here = {x: u.x, y: u.y, c: 0, stay: 1}, L = [here].concat([...M.values()].filter(n => n.c)), out = [], hurt = sspInj(u) ? 1.3 : 1, onlyMe = g.H0 === 1 || g.outN, hacker = G.k === "hack" && G.who === u.id, D = G.k === "hack" && !hacker ? G.D2 : G.D, fs = eng && M.size ? sspThreat(u).reduce((s, e) => s + (e.s.as ? sspOdds(e.s.as, u.s.df, 1).ev : 0), 0) : 0, free = !K.A || !K.A.acted;
  const F = sspFoes(u), busy = F.length;
  L.forEach(n => {
    const k = sspKey(n.x, n.y), dist = D && D.has(k) ? D.get(k) : D && D.size ? 30 : 0, inArc = n.stay ? eng : F.some(e => sspArc(e, n.x, n.y));
    let v = -dist * (hacker || G.k === "go" ? 0.5 : G.k === "hack" ? 0.12 : 0.3) - sspDanger(u, n.x, n.y) * 0.5 * hurt - (n.stay ? 0 : fs * 0.8 * hurt);
    if (G.k === "hack" && !hacker && dist < 2) v -= 0.3;
    const last = K.A && K.A.moved, A = K.act && free ? sspActsAt(u, n.x, n.y, inArc, F) : [];
    let b = {v: 0, c: null};
    A.forEach(a => { if (a.v > b.v) b = a; });
    if (K.act && !inArc) {
      const at = C => [0, 1, 2, 3].some(f => C.some(p => sspNextTo({x: n.x, y: n.y, f}, p, f)));
      if (G.k === "hack" && !g.emp && !g.sysl) { const q = G.at.find(z => at(z.s.c)); if (q) { const a = u.s.tc, z = sspOdds(a, SSP_MAPS[g.mis].fire, 1); const val = z.any * (g.mis === "a" ? 6 : 4.5) + z.ev * 0.5; if (val > b.v) b = {v: val, c: G.cmd(q.s)}; } }
      if (G.k === "door" && at(G.C)) { const crowd = F.length, val = g.mis === "a" ? 30 : crowd ? 1.6 - crowd * 0.3 : 3.5; if (val > b.v) b = {v: val, c: G.cmd()}; }
      if (G.k === "wreck") { const t = sspTarget(G.id); if (t) { if (at(t.c) && 2.6 * sspOdds(Math.max(1, u.s.as - (sspInj(u) ? 1 : 0)), t.d, 1).any + 1 > b.v) b = {v: 2.6 * sspOdds(u.s.as, t.d, 1).any + 1, c: {k: "hit", t: G.id}}; sspWps(u).forEach(w => { if (w.r !== "Template" && !w.nolos && sspShot(u, w, t, {x: n.x, y: n.y})) { const z = 2.6 * sspOdds(u.s.sh, t.d, 1).any + 1; if (z > b.v) b = {v: z, c: {k: "shoot", w: w.i, t: G.id}}; } }); } }
      if (!b.c && !busy) { const s = g.B.sc.find(z => !z.dead && !z.off && !z.srch && SSP_SC[z.k].loot && sspShown(sspZoneOf(z.c[0][0], z.c[0][1])) && at(z.c)); if (s) b = {v: 0.7, c: {k: "loot", t: s.id}}; }
      if (g.siren && G.k !== "go") { const s = g.B.sc.find(z => z.k === "term" && !z.dead && at(z.c)); if (s && u.s.tc >= 3) { const z = sspOdds(u.s.tc, SSP_MAPS[g.mis].fire, 2).kill * 2.4; if (z > b.v) b = {v: z, c: {k: "term", t: s.id, o: "disarm"}}; } }
    }
    if (G.k === "go" && dist === 0 && !n.stay) v += 8;
    if (G.k === "go") v -= dist * 0.2;
    out.push({v: v + b.v, n, c: b.c, last});
  });
  return out.sort((a, b) => b.v - a.v);
}
function sspTurnAway(u, x, y) {
  const F = sspFoes(u).filter(e => e.k !== "dep");
  let b = u.f, bv = -1e9;
  sspFaces(u).forEach(f => { let v = 0; F.forEach(e => { const d = Math.hypot(e.x - x, e.y - y), z = sspDot(f, e.x - x, e.y - y); v += (z >= 0 ? 1 : -1) / (1 + d); }); if (v > bv + 1e-6) { bv = v; b = f; } });
  return F.length ? b : null;
}
function sspMercCmd(cand) {
  const g = SSP.g, G = sspGoal();
  if (g.act) {
    const u = sspU(g.act.id), K = sspCan(u), P = g.act.plan;
    if (g.act.feat && g.act.feat.k === "devil") { const b = sspBombAt(u); return b && b.v > 0 && K.act && !K.eng ? {k: "nade", id: u.id, x: b.x, y: b.y} : {k: "end", id: u.id}; }
    if (P && K.act) { g.act.plan = null; if (P.k !== "none") return {...P, id: u.id}; }
    if (sspHas(u, "medipack") && u.wd >= 2) return {k: "medi", id: u.id, t: u.id};
    if (!K.move && !K.act) return {k: "end", id: u.id};
    const L = sspMercBest(u, G), b = L[0];
    if (!b) return {k: "end", id: u.id};
    if (!b.n.stay && K.move) { g.act.plan = b.c || {k: "none"}; return {k: "move", id: u.id, x: b.n.x, y: b.n.y, f: sspTurnAway(u, b.n.x, b.n.y)}; }
    if (b.c && K.act) return {...b.c, id: u.id};
    const f = sspTurnAway(u, u.x, u.y);
    if (f != null && f !== u.f && !g.act.acted && !g.act.fd) { g.act.fd = 1; return {k: "face", id: u.id, f}; }
    return {k: "end", id: u.id};
  }
  const all = cand.map(id => { const u = sspU(id), L = sspMercBest(u, G); const err = sspRnd() < g.err[0]; const b = err ? L[Math.min(L.length - 1, 1 + sspR(4))] : L[0]; const st = L.find(z => z.n.stay) || {v: 0}; return {u, b, v: b.v - st.v + (b.c ? 0.5 : 0) + (b.c && ["door", "term"].includes(b.c.k) ? 1 : 0)}; }).sort((a, b) => b.v - a.v);
  const f = sspFeatPick(cand);
  if (f) return f;
  const {u, b} = all[0];
  if (sspHas(u, "medipack") && u.wd >= 2) return {k: "medi", id: u.id, t: u.id};
  if (!b.n.stay) { sspOpenAct(u); g.act.plan = b.c || {k: "none"}; return {k: "move", id: u.id, x: b.n.x, y: b.n.y, f: sspTurnAway(u, b.n.x, b.n.y)}; }
  return b.c ? {...b.c, id: u.id} : {k: "end", id: u.id};
}
function sspBombAt(u) {
  const g = SSP.g; let best = null;
  for (let y = 0; y < g.B.H; y++) for (let x = 0; x < g.B.W; x++) {
    if (sspRg(u.x, u.y, x, y) > SSP_SHORT || !sspThrowOK(u, x, y)) continue;
    const C = sspBlastCells(x, y, 2); let v = 0;
    g.units.forEach(t => { if (!sspLive(t) || t.k === "dep" || !sspCells(t).some(p => C.some(q => q[0] === p[0] && q[1] === p[1]))) return; const z = sspVal(t, sspEv(u, t, "shoot", {a: 4})); v += t.side ? z : -2 * z; });
    if (!best || v > best.v) best = {v, x, y};
  }
  return best;
}
function sspFeatPick(cand) {
  const g = SSP.g;
  for (const id of cand) {
    const u = sspU(id);
    if (u.feat) continue;
    const E = sspThreat(u).length, F = sspFoes(u).filter(t => t.k !== "dep");
    if (!F.length) continue;
    if (u.uid === "dulinsky" && !E) { const n = F.filter(t => sspWps(u).some(w => { const q = sspShot(u, w, t); return q && !q.cov; })); if (n.length > 1 || n.some(t => t.k === "boss")) return {k: "feat", id}; }
    if (u.uid === "devil" && !E) { const b = sspBombAt(u); if (b && b.v > 2.6) return {k: "feat", id}; }
    if (u.uid === "alyse" && F.filter(t => sspRg(u.x, u.y, t.x, t.y) <= SSP_SHORT).length > 2) return {k: "feat", id};
    if (u.uid === "ogan" && F.filter(t => sspRg(u.x, u.y, t.x, t.y) <= SSP_SHORT).length > 3) return {k: "feat", id};
    if (u.uid === "wrath" && F.some(t => t.k === "min" && [...sspField(u, 2, {brk: E > 0}).values()].some(n => sspCells(t).some(q => sspAdjC(n.x, n.y, q[0], q[1]))) && F.some(v => v !== t && Math.hypot(v.x - t.x, v.y - t.y) < 4))) return {k: "feat", id};
  }
  return null;
}
function sspWrathCmd(u) {
  const K = sspCan(u), F = sspFoes(u).filter(t => t.k !== "dep");
  let b = null;
  [{x: u.x, y: u.y, c: 0}].concat(K.move ? [...sspMoveOpts(u).values()].filter(n => n.c) : []).forEach(n => F.forEach(t => { if (sspCells(t).some(q => sspAdjC(n.x, n.y, q[0], q[1]))) { const v = sspVal(t, sspEv(u, t, "hit", {x: n.x, y: n.y})) - n.c * 0.05; if (!b || v > b.v) b = {v, n, t}; } }));
  if (!b) return {k: "end", id: u.id};
  return b.n.c ? {k: "move", id: u.id, x: b.n.x, y: b.n.y, f: sspFaceTo(b.n.x, b.n.y, b.t)} : {k: "hit", id: u.id, t: b.t.id};
}

function sspFoeBest(u, noact) {
  const g = SSP.g, K = sspCan(u), M = K.move ? sspMoveOpts(u) : new Map(), F = sspFoes(u), L = (u.x == null ? [] : [{x: u.x, y: u.y, c: 0, stay: 1}]).concat([...M.values()].filter(n => n.c || u.wait)), m = sspNearest(u), D = m && sspFlow([[m.x, m.y]], 1), out = [], fs = K.eng && M.size ? sspThreat(u).reduce((s, e) => s + sspOdds(e.s.as || 1, u.s.df, 1).ev, 0) : 0, rng = sspWps(u).length > 0;
  L.forEach(n => {
    const k = sspKey(n.x, n.y), dist = D && D.has(k) ? D.get(k) : 30, eng = n.stay ? K.eng : F.some(e => e.k !== "dep" && sspCells(u, n.x, n.y).some(p => sspArc(e, p[0], p[1])));
    let b = {v: 0, c: null};
    if (!noact && K.act) sspActsAt(u, n.x, n.y, eng, F).forEach(a => { if (a.v > b.v) b = a; });
    out.push({v: b.v - dist * (rng ? 0.05 : 0.14) - (n.stay ? 0 : fs * 0.25) - (rng ? sspDanger(u, n.x, n.y) * 0.12 : 0), n, c: b.c, a: b.v});
  });
  return out.sort((a, b) => b.v - a.v);
}
function sspBestStrike(ids) { let b = 0; (ids ? ids.map(sspU) : SSP.g.units.filter(u => u.k === "min" && sspReady(u))).forEach(u => { const q = sspFoeBest(u)[0]; if (q && q.a > b) b = q.a; }); return b; }
function sspBookMin(u) {
  const g = SSP.g, K = sspCan(u), F = sspFoes(u).filter(t => t.k === "merc"), m = sspNearest(u);
  const act = () => {
    if (!K.act || u.x == null) return null;
    const H = F.filter(t => sspAdj(u, t) && sspFaces(u).some(f => sspArcU(u, t, f)));
    if (!K.eng) { const S = []; sspWps(u).forEach(w => F.forEach(t => { const q = sspShot(u, w, t); if (q) S.push({t, w, q}); })); if (S.length) { S.sort((a, b) => a.q.cov - b.q.cov || a.q.d - b.q.d); return {k: "shoot", id: u.id, w: S[0].w.i, t: S[0].t.id}; } }
    if (H.length) return {k: "hit", id: u.id, t: H.sort((a, b) => b.wd - a.wd)[0].id};
    return null;
  };
  const a = act();
  if (a) return a;
  if (!K.move || !m || (K.A && K.A.moved)) return {k: "end", id: u.id};
  const M = [...sspMoveOpts(u).values()].filter(n => n.c || u.wait), D = sspFlow([[m.x, m.y]], 1), d = n => D.has(sspKey(n.x, n.y)) ? D.get(sspKey(n.x, n.y)) : 60;
  if (!M.length) return {k: "end", id: u.id};
  const cur = u.x == null ? 99 : d(u);
  let T = [];
  if (sspWps(u).length) T = M.filter(n => d(n) <= cur && sspWps(u).some(w => F.some(t => sspShot(u, w, t, {x: n.x, y: n.y})))).sort((a, b) => a.c - b.c);
  const n = T[0] || M.sort((a, b) => d(a) - d(b) || a.c - b.c)[0];
  if (d(n) >= cur) return {k: "end", id: u.id};
  return {k: "move", id: u.id, x: n.x, y: n.y, f: sspFaceTo(n.x, n.y, m)};
}
function sspBossCmd(u) {
  const g = SSP.g, K = sspCan(u);
  if (g.act && g.act.plan) { const p = g.act.plan; g.act.plan = null; if (K.act && p.k !== "none") return {...p, id: u.id}; }
  if (!K.move && !K.act) return {k: "end", id: u.id};
  const L = sspFoeBest(u), b = L[0];
  if (!b) return {k: "end", id: u.id};
  if (!b.n.stay && K.move && !(K.A && K.A.moved)) { sspOpenAct(u); g.act.plan = b.c || {k: "none"}; const t = b.c && sspU(b.c.t) || sspNearest(u); return {k: "move", id: u.id, x: b.n.x, y: b.n.y, f: sspFaceTo(b.n.x, b.n.y, t)}; }
  if (K.act && !K.eng && (!b.c || b.a < 0.5)) {
    if (u.uid === "graves") { const n = g.units.filter(v => v.uid === "guard" && sspReady(v)); if (n.length && sspBestStrike(n.map(v => v.id)) > 0.4) return {k: "boss", id: u.id, b: "order", t: n.sort((a, c) => (sspFoeBest(c)[0] || {a: 0}).a - (sspFoeBest(a)[0] || {a: 0}).a)[0].id}; if (sspLeft("guard") > 0 && sspRePoint()) return {k: "boss", id: u.id, b: "guard"}; }
    if (u.uid === "koyner") { const T = g.units.filter(v => v.side && sspLive(v) && sspOn(v) && (v === u || sspAdj(u, v))); if (u.wd >= 2) return {k: "boss", id: u.id, b: "aid", t: u.id}; const s = T.find(v => v.k === "min" && v.uid !== "victim"); if (s && sspLeft("victim") > 0) return {k: "boss", id: u.id, b: "serum", t: s.id}; }
    if (u.uid === "monarch") return {k: "boss", id: u.id, b: "watch"};
  }
  if (b.c && K.act) return {...b.c, id: u.id};
  return {k: "end", id: u.id};
}
function sspFoeCmd(cand) {
  const g = SSP.g, noact = g.actO && g.actO.noact;
  let u = g.act ? sspU(g.act.id) : null;
  if (u && u.k === "boss") return sspBossCmd(u);
  if (!u && sspU(cand[0]).k === "boss") return sspBossCmd(sspU(cand[0]));
  if (!g.smart) {
    u = u || sspU(cand[0]);
    if (noact) { if (g.act && g.act.moved) return {k: "end", id: u.id}; const q = cand.map(id => ({id, b: sspFoeBest(sspU(id), 1)[0]})).filter(z => z.b && (!z.b.n.stay)).sort((a, b) => b.b.v - a.b.v)[0]; return q ? {k: "move", id: q.id, x: q.b.n.x, y: q.b.n.y, f: sspFaceTo(q.b.n.x, q.b.n.y, sspNearest(sspU(q.id)))} : {k: "end", id: cand[0]}; }
    const c = sspBookMin(u);
    if (c.k !== "end" && c.k !== "move" && g.dif === "e" && sspRnd() < g.err[1]) { sspLog(`${sspNm(u)} hesitates.`, 1); return {k: "end", id: u.id}; }
    return c;
  }
  if (g.act) {
    const K = sspCan(u), P = g.act.plan;
    if (P) { g.act.plan = null; if (K.act && P.k !== "none") return {...P, id: u.id}; }
    if (noact && g.act.moved) return {k: "end", id: u.id};
    const b = sspFoeBest(u, noact)[0];
    if (b && b.c && K.act && b.n.stay) return {...b.c, id: u.id};
    return {k: "end", id: u.id};
  }
  const A = cand.map(id => { const v = sspU(id), L = sspFoeBest(v, noact), st = L.find(z => z.n.stay), err = sspRnd() < g.err[1], b = err ? L[Math.min(L.length - 1, sspR(4))] : L[0]; return b ? {id, b, v: b.a * 2 + (st ? b.v - st.v : 0.6)} : null; }).filter(Boolean).sort((a, b) => b.v - a.v);
  if (!A.length) return {k: "end", id: cand[0]};
  const {id, b} = A[0]; u = sspU(id);
  if (!b.n.stay) { sspOpenAct(u); g.act.plan = b.c || {k: "none"}; const t = (b.c && sspU(b.c.t)) || sspNearest(u); return {k: "move", id, x: b.n.x, y: b.n.y, f: t ? sspFaceTo(b.n.x, b.n.y, t) : null}; }
  return b.c ? {...b.c, id} : {k: "end", id};
}
function sspAICard(L) {
  const g = SSP.g, v = c => ({gang: () => Math.max(...sspMercs().map(t => sspEns().filter(e => sspOn(e) && sspArcU(e, t)).length)) > 1 ? 3 : 1, target: () => 2, bribe: () => 3, compel: () => 1.5, storm: () => 2, dress: () => 1, stealthy: () => 0.8, reorg: () => 1.2, patrol: () => 1.4, surprise: () => 2, sysl: () => sspGoal().k === "hack" ? 2 : 0, pass: () => sspGoal().k === "door" ? 2.2 : 0}[c] || (() => 0))();
  const b = L.map(c => ({c, v: v(c)})).sort((a, b) => b.v - a.v)[0];
  return b && b.v >= 1 ? b.c : null;
}
function sspAIPick(y) {
  const g = SSP.g, n = g.act ? g.act.id : "";
  g.aiN = g.aiK === n + g.round + g.tn + (g.nx ? g.nx.k + "" + g.nx.used.length + g.nx.bon.length + g.nx.st : "") ? (g.aiN || 0) + 1 : 0;
  g.aiK = n + g.round + g.tn + (g.nx ? g.nx.k + "" + g.nx.used.length + g.nx.bon.length + g.nx.st : "");
  if (g.aiN > 14) { g.aiN = 0; return {k: "end", id: n || y.cand[0]}; }
  if (y.side) return sspFoeCmd(y.cand);
  if (g.act && g.act.feat && g.act.feat.k === "wrath") return sspWrathCmd(sspU(n));
  if (g.act && g.act.feat && g.act.feat.k === "dulinsky") { const u = sspU(n), b = sspActsAt(u, u.x, u.y, 0).filter(a => a.c.k === "shoot").sort((a, b) => b.v - a.v)[0]; return b ? {...b.c, id: n} : {k: "end", id: n}; }
  return sspMercCmd(y.cand);
}
