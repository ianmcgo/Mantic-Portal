const k4pH = k => pcErrH(`${P4.g.eSeed}:${P4.g.turn}:${P4.g.side}:${k}`);
const k4pErr = () => P4.g.side && !pcP(P4.g) ? P4.g.err : 0.2;
function k4pPRout(v, e, af, by) {
  if (e < 0.05 || (k4pSpirit(v) && v.dmg + e <= k4pNeB(v))) return 0;
  const sd = Math.sqrt(e * 0.7), m = k4pNe(v) - v.dmg - k4pNvMod(v, af, by) + (k4pGlory(v) ? 1.5 : 0);
  let p = 0;
  [[-1.2, 0.22], [0, 0.56], [1.2, 0.22]].forEach(([k, w]) => { p += w * kpCDF(Math.round(m - Math.max(0, e + k * sd))); });
  return k4pInspired(v) || k4pMind(v) ? p * p : p;
}
const k4pHits = (u, t, face, o) => k4pExp(k4pStrike(u, t, face, o || {}));
function k4pBack(u) { return k4pLinks(u).reduce((s, l) => s + k4pHits(l.v, u, l.f) / Math.max(1, k4pLinks(l.v).length), 0); }
function k4pChVal(u, c, help) {
  const t = k4pUnit(c.t), co = k4pLinks(t).map(l => ({u: l.v, e: k4pHits(l.v, t, l.f, {ch: l.v.ch, hin: l.v.hin})})), e = k4pHits(u, t, c.face, {ch: true, hin: !!c.hin}), pre = co.reduce((s, x) => s + x.e, 0), by = co.map(x => x.u).concat(u);
  const p = k4pPRout(t, e + pre + help, "combat", by), p0 = pre ? k4pPRout(t, pre, "combat", by) : 0, n = co.length + 1, hit = (1 - p) * k4pHits(t, u, "front") / n;
  const back = k4pPRout(u, hit, "combat", [t]) + Math.min(0.4, hit / k4pNeB(u) * 0.5), ok = c.rnd ? Math.max(0.1, 1 - (c.rnd - 0.5) / (k4pChR(u).max - k4pChR(u).min)) : 1;
  return ok * ((p - p0) * t.pts + Math.min(1, e / Math.max(4, k4pNe(t) - t.dmg)) * t.pts * 0.45 + (k4pBusy(t) ? 0 : t.guns.length || t.mag.length ? t.pts * 0.1 : 0) - back * u.pts * 0.75 - u.pts * 0.03);
}
function k4pThreat(u, x, y, a) {
  const t = Object.assign({}, u, {x, y, a});
  let e = 0, n = 0;
  k4pFoes(u).forEach(f => {
    if (!f.sp || k4pEng(f) || f.wav || !parseInt(f.me) || k4pBusy(f)) return;
    const L = kpLead(f), d = Math.hypot(L[0] - x, L[1] - y) - Math.min(u.w, u.d) / 2, q = kpLocal(f, [x, y]);
    if (d > k4pChR(f).max || !(k4pInd(f) || q[1] - f.d / 2 >= Math.max(0, Math.abs(q[0]) - f.w / 2) - 2.2)) return;
    e += k4pHits(f, t, k4pFaceOf(t, L), {ch: true}) * (n ? 0.6 : 1); n++;
  });
  return n ? [k4pPRout(u, e, "combat", []), e] : [0, 0];
}
function k4pVal(u, x, y, a, o) {
  const g = P4.g, foes = k4pFoes(u), role = k4pRole(u), t = Object.assign({}, u, {x, y, a}), tac = !!g.side && !pcP(g) ? SK_DIF[g.dif][3] : 1;
  if (!foes.length) return 0;
  let s = 0, best = 0;
  if (["foot", "fast"].includes(role) && parseInt(u.me)) foes.forEach(f => {
    const L = kpLead(t), d = Math.max(0, Math.hypot(f.x - L[0], f.y - L[1]) - Math.min(f.w, f.d) / 2), brg = Math.abs(kpNorm(kpDir(f.x - x, f.y - y) - a));
    const m = Math.min(1.1, k4pHits(u, f, k4pFaceOf(f, L), {ch: true}) / Math.max(2, k4pNe(f) - f.dmg) + 0.25), v = f.pts * m / (1 + d / 14) * (brg < 50 ? 1 : brg < 95 ? 0.75 : 0.5) * (d <= u.sp * 2 && brg < 55 ? 1.25 : 1);
    best = Math.max(best, v); s += v * 0.06;
  });
  s += best * 1.1;
  if (role === "shoot" || role === "eng" || (role === "hero" && (u.guns.length || u.mag.length))) {
    const old = [u.x, u.y, u.a];
    Object.assign(u, {x, y, a});
    const b = o === "dbl" ? 0 : k4pShots(u, o).concat(k4pSpells(u, o)).reduce((m, q) => Math.max(m, k4pShotVal(u, q)), 0);
    [u.x, u.y, u.a] = old;
    s += b * 2;
    if (role !== "hero") s -= Math.abs(Math.min(...foes.map(f => Math.hypot(f.x - x, f.y - y))) - 19) * 0.6;
    if (!b) { const f = foes.slice().sort((p, q) => Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y))[0]; s -= Math.abs(kpNorm(kpDir(f.x - x, f.y - y) - a)) * 0.05; }
  }
  const pals = k4pPals(u);
  if (role === "hero") {
    pals.filter(v => !v.hero && !k4pEng(v)).forEach(v => { const d = Math.hypot(v.x - x, v.y - y); s += d < 7 ? v.pts * 0.05 : -Math.min(20, d - 7) * v.pts * 0.0012; });
    if (parseInt(u.me) && !u.guns.length && !u.mag.length) foes.forEach(f => { const d = Math.hypot(f.x - x, f.y - y); s += f.pts * 0.15 / (1 + d / 12) * (Math.abs(kpNorm(kpDir(f.x - x, f.y - y) - a)) < 50 ? 1.2 : 1); });
  }
  if (tac) s -= k4pThreat(u, x, y, a)[0] * u.pts * (role === "foot" || role === "fast" ? 0.62 - 0.22 * g.turn / g.maxTurn : 1);
  const e = Math.min(x, y, g.W - x, g.H - y), F = apFwd(a);
  if (e < 3) s -= (3 - e) * 2;
  if (role !== "hero") pals.forEach(v => { if (v.hero) return; const ah = (v.x - x) * F[0] + (v.y - y) * F[1], lt = Math.abs((v.x - x) * F[1] - (v.y - y) * F[0]); if (ah > 0 && ah < 9 && lt < (v.w + u.w) / 2 - 0.4) s -= 5; });
  const fr = kpRectC(x, y, a, u.w / 2, u.d / 2 + 5, 0);
  g.ter.forEach(q => { const k = k4pTk(q); if (k !== "hill" && k !== "road" && !k4pFly(u) && apOverlap(fr, q.p)) s -= k === "blocking" ? 4 : k === "obstacle" ? 0.7 : k4pPath(u) ? 0 : 1.2; });
  return s;
}
function k4pAIUnit(u, only) {
  const foes = k4pFoes(u), slip = k4pH(u.id + "e") < k4pErr() ? 9 : 0.6, w = k4pInd(u) ? 180 : 90, O = k4pOrders(u).filter(o => !only || only.includes(o)), C = [];
  let best = null, n = 0;
  const near = foes.slice().sort((p, q) => Math.hypot(p.x - u.x, p.y - u.y) - Math.hypot(q.x - u.x, q.y - u.y)).slice(0, 2), sham = k4pSham(u);
  const add = (o, legs) => { if (!O.includes(o) && !(only && o === "halt")) return; n++; const r = k4pTry(u, legs, o); if (r.why) return; const s = k4pVal(u, r.x, r.y, r.a, o) + k4pH(u.id + n) * slip; if (!best || s > best.s) best = {s, o, legs}; };
  add("halt", []);
  near.forEach(f => add("face", [{a: kpDir(f.x - u.x, f.y - u.y)}]));
  if (O.includes("back")) add("back", [{d: -k4pMax(u, "back")}]);
  ["adv", "dbl"].forEach(o => {
    if (!O.includes(o)) return;
    for (let i = -6; i <= 6; i++) for (const k of i % 2 ? [1] : [0.5, 1]) {
      const V = apFwd(u.a + w * i / 6), px = u.x + V[0] * k4pMax(u, o) * k, py = u.y + V[1] * k4pMax(u, o) * k;
      add(o, k4pTo(u, o, px, py, null));
      if (near[0] && (o === "adv" && !sham || o === "dbl" && k4pSt(u, "marc"))) add(o, k4pTo(u, o, px, py, kpDir(near[0].x - px, near[0].y - py)));
    }
  });
  if (!best || !k4pDo(u, best.o, best.legs)) u.ord = "halt";
}
function k4pAIBusy(u) {
  const L = k4pLinks(u), by = l => k4pLinks(l.v).map(x => x.v), gain = Math.max(...L.map(l => k4pPRout(l.v, k4pHits(u, l.v, l.vf) + k4pLinks(l.v).filter(x => x.v !== u).reduce((s, x) => s + k4pHits(x.v, l.v, x.f), 0), "combat", by(l)))), e = k4pBack(u), lose = k4pPRout(u, e, "combat", L.map(l => l.v)), w = k4pWdPos(u), r = k4pReform(u), ok = w && (w.free || 1 - kpCDF(Math.max(3, k4pNe(u) - u.dmg - k4pNvMod(u, "withdraw", []))));
  const tac = !P4.g.side || pcP(P4.g) ? 1 : SK_DIF[P4.g.dif][3], oth = k4pFoes(u).some(f => !k4pBusy(f) && !f.wav && f.sp && kpDist(f, u) <= k4pChR(f).max + 8);
  if (tac && w && lose > 0.55 && gain < 0.2 && ok > 0.7 && !oth && k4pH(u.id + "w") > k4pErr()) { k4pDoWithdraw(u); return; }
  if (r && (r.wrap || L.some(l => l.f !== "front"))) { k4pDoReform(u, r); return; }
  u.ord = "halt"; k4pPrep(u);
  k4pLog(`${k4pNm(u)} halts and fights on.`, u.side);
  k4pAfter(u);
}
function k4pAIMove() {
  const g = P4.g;
  if (g.phase !== "move") return;
  const L = g.units.filter(u => u.side === g.side && kpIn(u) && !u.ord), on = (t) => k4pShow(() => k4pLater(k4pAIMove, 600), t);
  if (k4pAICmd()) { on("Command Order"); return; }
  if (!L.length) { P4.fx = null; k4pToShoot(); return; }
  const ft = L.find(u => u.feint), eng = L.find(u => k4pBusy(u));
  if (eng) { P4.sel = eng.id; k4pAIBusy(eng); on("Movement Phase"); return; }
  const C = [];
  L.forEach(u => k4pCharges(u).forEach(c => C.push({u, c, e: k4pHits(u, k4pUnit(c.t), c.face, {ch: true, hin: !!c.hin})})));
  C.forEach(x => { const on = {}; C.forEach(y => { if (y.u === x.u || y.c.t !== x.c.t) return; (on[y.c.face] = on[y.c.face] || []).push(y.e); }); let h = 0; Object.keys(on).forEach(f => { h += on[f].sort((a, b) => b - a).slice(0, f === x.c.face ? 1 : 2).reduce((a, b) => a + b, 0); }); x.v = k4pChVal(x.u, x.c, h * 0.6) + k4pH(x.u.id + x.c.t) * (k4pH(x.u.id + "c") < k4pErr() ? 0.3 : 0.03) * x.u.pts - (["shoot", "eng"].includes(k4pRole(x.u)) ? x.u.pts * 0.15 : 0); });
  const b = C.sort((x, y) => y.v - x.v)[0];
  if (b && b.v > b.u.pts * 0.02 && !ft) { P4.sel = b.u.id; k4pDoCharge(b.u, b.c); on("Charge!"); return; }
  const near = u => Math.min(...k4pFoes(u).map(v => Math.hypot(u.x - v.x, u.y - v.y)).concat(999)) + (u.hero ? 100 : 0), u = ft || L.sort((p, q) => near(p) - near(q))[0];
  P4.sel = u.id;
  k4pAIUnit(u);
  on("Movement Phase");
}
function k4pLure(u, s, v) {
  if (!u.R.includes("Beguilement") || k4pBusy(u) || u.wav) return 0;
  const p = (7 - s.need) / 6, need = Math.max(1, Math.ceil(kpDist(u, v))), face = k4pFaceOf(v, kpLead(u));
  let q = 0, c = Math.pow(1 - p, s.n);
  for (let k = 0; k <= s.n; k++) { if (k >= need) q += c; c *= (s.n - k) / (k + 1) * p / (1 - p); }
  return q < 0.05 || !k4pFit(u, v, face) ? 0 : q * k4pChVal(u, {t: v.id, face, hin: ""}, 0);
}
function k4pShotVal(u, s) {
  const v = k4pUnit(s.v), w = v.pts;
  if (s.leech) return k4pShotVal(u, {...s, leech: null}) - s.leech.reduce((a, [id, k]) => { const q = k4pUnit(id); return a + k * q.pts / k4pNeB(q) * (k4pBusy(q) ? 0.9 : 0.45); }, 0);
  if (s.eat) { const t = [u].concat(k4pPals(u).filter(x => x !== v && kpDist(u, x) <= 6)).sort((a, b) => b.dmg - a.dmg)[0], tot = k4pNeB(v), e = s.e; return v.dmg + e * 1.5 > tot * 0.6 ? 0 : Math.min(e, t.dmg) * t.pts / k4pNeB(t) * 0.9 - e * w / tot * (k4pBusy(v) ? 1.3 : 0.7); }
  if (s.k === "cute") return k4pBusy(v) ? 0.87 * K4P_CMD.mawpups.ai(v) * 1.6 : 0;
  const tow = n => k4pTow(v, n) ? w * 0.12 : 0;
  if (s.k === "gun" || s.dm) {
    const m = k4pNe(v) - v.dmg - Math.max(k4pNvMod(v, "ranged", [], s.sh ? 1 : 0), 0), p = k4pBusy(v) ? 0 : kpCDF(Math.round(m - s.e));
    return Math.min(1, s.e / Math.max(4, k4pNe(v) - v.dmg)) * w * 0.6 + p * w * (v.dmg + s.e > k4pNeB(v) ? 1 : 0.3) * (v.wav ? 0.4 : 1) + (s.fb ? s.e * 2 : 0) + (s.pull ? tow(s.e) || -0.5 : 0);
  }
  const any = 1 - Math.pow(1 - (7 - s.need) / 6, s.n), busy = k4pBusy(v), h = s.hits, hit = busy ? k4pLinks(v) : [];
  return ({
    "Life Awakening": () => s.foe.map(k4pUnit).reduce((q, w) => q + h * (7 - Math.max(2, parseInt(w.de) - 2)) / 6 / k4pNeB(w) * w.pts * 0.7, 0) + any * s.pal.map(k4pUnit).reduce((q, w) => q + w.pts / (k4pBusy(w) ? 25 : 45), 0),
    "Heal": () => Math.min(h, v.dmg) * w / 22, "Celestial Restoration": () => Math.min(h, v.dmg) * w / 22, "Martyr's Prayer": () => Math.min(h, v.dmg) * (w / 22 - u.pts / 30),
    "Bane Chant": () => busy ? any * w * (u.R.includes("Eye of the Abyss") ? 0.22 : 0.16) : 0, "Host Shadowbeast": () => busy ? h * 9 : h * 1.5, "Barkskin": () => h * (busy ? w / 25 : w / 45), "Bastion": () => any * w * (busy || v.dmg ? 0.09 : 0.03),
    "Weakness": () => any * w * (busy ? 0.14 : 0.04), "Steppe Storm": () => (busy || v.guns.length) && !k4pSt(v, "strm") ? any * w * (busy ? 0.09 : 0.06) : 0, "Hex": () => v.mag.length ? any * w * 0.15 : 0, "Mind Fog": () => v.wav ? 0 : any * kpCDF(Math.max(3, Math.round(k4pNe(v) - v.dmg - 2))) * w * 0.35,
    "The Dark Pit": () => any * s.L.map(k4pUnit).reduce((a, x) => a + x.pts * (k4pBusy(x) || x.dmg ? 0.08 : 0.045), 0), "Whispers of Wickedness": () => v.cmd || k4pSt(v, "whis") || !k4pOrds(v.side).length || !k4pPals(v).some(c => c.cmd && kpDist(c, v) <= 20) ? 0 : any * w * 0.05,
    "Scorched Earth": () => v.sp && !v.wav ? any * w * 0.06 : 0, "Veil of Shadows": () => any * 6,
    "Wind Blast": () => k4pFoes(v).some(f => k4pInArc(v, [f.x, f.y]) && kpDist(f, v) < v.sp * 2 && kpDist(f, v) + h > v.sp * 2) ? any * w * 0.15 : 0, "Enthral": () => 0.5 + tow(h) + k4pLure(u, s, v), "Slime them!": () => v.wav || k4pSt(v, "slim") ? 0 : Math.min(h, v.sp - 3, 3) * w * 0.05 + (k4pFly(v) ? any * w * 0.03 : 0),
    "Surge": () => k4pFoes(v).some(f => k4pInArc(v, [f.x, f.y]) && Math.abs(kpLocal(v, [f.x, f.y])[0]) < (v.w + f.w) / 2 - 0.5 && kpDist(v, f) <= h) ? w * 0.4 : Math.min(h, 6) * 0.3
  })[s.n0]() + (s.sy || s.scg ? k4pShotVal(u, {...s, dm: 1}) : 0) || 0;
}
function k4pAIShoot() {
  const g = P4.g;
  if (g.phase !== "shoot") return;
  let best = null;
  k4pShooters().forEach(u => k4pShots(u).concat(k4pSpells(u)).forEach(s => { const v = k4pShotVal(u, s) * (1 + (k4pH(u.id + s.v) - 0.5) * (k4pH(u.id + "s") < k4pErr() ? 1.4 : 0.1)); if (v > 0.4 && (!best || v > best.v)) best = {u, s, v}; }));
  if (!best) { k4pEndShoot(); return; }
  P4.sel = best.u.id;
  k4pDoShot(best.u, best.s);
  k4pShow(() => k4pLater(k4pAIShoot, 550), `${k4pNm(best.u)}`, "Ranged Phase");
}
function k4pSplit(u, n) {
  const L = k4pLinks(u), A = {};
  L.forEach(l => { A[l.v.id] = 0; });
  if (L.length === 1) { A[L[0].v.id] = n; return A; }
  const val = (l, k) => { const S = k4pStrike(u, l.v, l.vf, {n: k, ch: u.ch, hin: u.hin}), e = k4pExp(S), oth = k4pLinks(l.v).filter(x => x.v !== u && !x.v.fought).reduce((s, x) => s + k4pHits(x.v, l.v, x.f, {ch: x.v.ch, hin: x.v.hin}) * 0.5, 0); return (k4pPRout(l.v, e + oth, "combat", [u]) + e * 0.02) * l.v.pts; };
  const st = Math.max(1, Math.round(n / 8));
  let best = null;
  L.forEach((l, i) => L.forEach((m, j) => { if (i === j) return; for (let k = 0; k <= n; k += st) { const v = val(l, k) + val(m, n - k); if (!best || v > best.v) best = {v, l, m, k}; } }));
  A[best.l.v.id] = best.k; A[best.m.v.id] += n - best.k;
  return A;
}
function k4pAIPickFight(F) { return F.sort((a, b) => b.own.length - a.own.length || b.foes.reduce((s, x) => s + x.pts, 0) - a.foes.reduce((s, x) => s + x.pts, 0))[0]; }
function k4pAIRegroup(u) {
  const foes = k4pFoes(u), at = (d, V, a) => k4pVal(u, u.x + V[0] * d, u.y + V[1] * d, a, "halt");
  let b = {v: at(0, [0, 0], u.a), h: "hold", a: u.a};
  foes.forEach(f => { const a = kpDir(f.x - u.x, f.y - u.y); if (k4pStand(u, u.x, u.y, a, 0)) return; const v = at(0, [0, 0], a); if (v > b.v) b = {v, h: "hold", a}; });
  const F = apFwd(u.a), R = apRt(u.a);
  [["fwd", 3.5, F], ["back", 2, [-F[0], -F[1]]], ["right", 2, R], ["left", 2, [-R[0], -R[1]]]].forEach(([h, d, V]) => { const v = at(d, V, u.a) - 1; if (v > b.v) b = {v, h}; });
  k4pRegroup(u, b.h, b.a);
}
