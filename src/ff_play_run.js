const fqZone = s => s ? [0, 12] : [FQ.g.H - 12, FQ.g.H];
const fqUS = u => !fqOn(u) || u.tr ? 0 : (u.type === "Troop" || u.type === "Specialist") && u.n0 > 1 && fqCnt(u) === 1 ? 0 : u.us;
const fqCenter = (x, y, r) => Math.hypot(x - FQ.g.W / 2, y - FQ.g.H / 2) + (r || 0) <= 6.05;
const fqClaims = u => fqVis(u) && !fqVeh(u) && !fqK(u, "Beast");
const fqTouchO = (u, o) => !u.in && Math.hypot(u.x - o.x, u.y - o.y) <= 3 + u.r + 0.79 && u.M.some(m => !m.d && Math.hypot(m.x - o.x, m.y - o.y) <= u.r + 0.89);
function fqHold(o) {
  const v = [0, 0], any = [0, 0], used = FQ.g.units;
  used.forEach(u => { if (!fqClaims(u) || !fqTouchO(u, o)) return; const n = FQ.g.obj.filter(q => fqTouchO(u, q)); if (n[0] !== o) return; v[u.side] += fqUS(u); any[u.side]++; });
  return v[0] > v[1] ? 0 : v[1] > v[0] ? 1 : -1;
}
function fqScore() {
  const g = FQ.g;
  if (g.mis === 2) { const v = [0, 0]; g.units.forEach(u => { if (!fqVis(u) || fqFlyV(u)) return; const B = fqFrom(u); if (B ? B.i === 0 : fqLive(u).every(m => fqCenter(m.x, m.y))) v[u.side] += fqUS(u); }); return v; }
  if (g.mis === 3 || g.mis === 5) return g.vp.slice();
  return [g.lost[1], g.lost[0]];
}
function fqLog(t, side) { const g = FQ.g; if (FQ.fast) return; g.log.push({r: g.round, s: side == null ? -1 : side, t: pcNar(g, t)}); if (g.log.length > 400) g.log.splice(0, g.log.length - 400); }
function fqNote(t, side, i) { if (FQ.fast) return; FQ.notes.push({t: pcNar(FQ.g, t), s: side, i: i || "", at: Date.now()}); }
function fqSave() { if (FQ.nosave || !FQ.g) return; try { localStorage.setItem(FQ_LS, JSON.stringify(FQ.g)); } catch (e) {} }
function fqLoadSaved() { try { const g = JSON.parse(localStorage.getItem(FQ_LS) || "null"); return g && g.v === 1 && g.units && g.T ? g : null; } catch (e) { return null; } }
const fqPace = ms => ({k: "wait", ms});
function fqNew(pl, ol, o) {
  const mis = +o.mis || 1, seed = o.seed != null ? o.seed : crypto.getRandomValues(new Uint32Array(1))[0], lim = +o.lim || 1000, W = lim >= 1500 ? 72 : 48, D = SK_DIF[o.dif] || SK_DIF.n;
  FQ.masks.clear();
  FQ.g = {v: 1, rs: seed >>> 0, mis, lim, names: [pl.name, ol.name], fac: [pl.faction, ol.faction], units: fqMake(pl, 0).concat(fqMake(ol, 1)), T: fqTerrain(o.ter || "c", mis, W, seed), W, H: 48, obj: [], phase: "roll", round: 0, maxR: 5, side: 0, init: 0, log: [], vp: [0, 0], cp: [0, 0], act: null, ta: 0, tn: 0, fin: null, aura: [], over: null, pnp: o.pnp || null, dif: o.dif || "n", err: [0, D[1]], ai: [1, D[3]], eSeed: seed, n: 0, lost: [0, 0], ev: 0, held: 0};
  Object.assign(FQ, {view: null, meas: null, sel: null, mode: null, to: null, tgt: null, rq: [], notes: [], fx: null, ask: null, gen: null, tog: [], way: null, plan: null});
  fqDirty();
  return FQ.g;
}

const FQ_CD = [["Black", [0, 0, 1, 1, 1, 2]], ["Orange", [0, 1, 1, 1, 2, 2]], ["Green", [1, 1, 2, 2, 2, 3]]];
const fqCd = (c, i) => ({kind: "cmd", color: c, face: i, v: (FQ_CD.find(q => q[0] === c) || FQ_CD[0])[1][i], hit: (FQ_CD.find(q => q[0] === c) || FQ_CD[0])[1][i] > 0});
function* fqOff(title) {
  const g = FQ.g;
  for (;;) {
    const R = [0, 1].map(s => { const D = []; fqSide(s).filter(u => u.type === "Command").forEach(u => (u.K.Tactician || ["Black"]).forEach(c => D.push(c.trim()))); return (D.length ? D : ["Black"]).map(c => ({c, i: fqRoll(6) - 1})); }), v = R.map(L => fqSum(L.map(d => fqCd(d.c, d.i).v)));
    fqQ(`${title}: you ${v[0]}, AI ${v[1]}`, () => R[0].map(d => fqCd(d.c, d.i)).concat(R[1].map(d => fqCd(d.c, d.i))), {res: `You ${v[0]}, AI ${v[1]}`});
    yield* fqDice(title, "The Command Dice of the Command units");
    if (v[0] !== v[1]) return v[0] > v[1] ? 0 : 1;
  }
}

function fqDepOK(u, x, y, o) {
  const g = FQ.g, Z = fqZone(u.side);
  if (y - u.r < Z[0] - 0.02 || y + u.r > Z[1] + 0.02) return "Units start within 12\" of their own table edge.";
  const P = fqForm(u, x, y, u.side ? Math.PI / 2 : -Math.PI / 2, {gap: 0.5});
  if (!P) return "There is no room for the whole unit there.";
  return P.every(p => p[1] - u.r >= Z[0] - 0.02 && p[1] + u.r <= Z[1] + 0.02) ? "" : "The whole unit must fit inside your zone.";
}
const fqResOK = u => fqK(u, "Aerial Deployment") || fqK(u, "Subterranean Deployment");
const fqDepNext = s => fqSide(s).filter(u => u.x == null && !u.res);
const fqRange = u => fqMemo("Q" + u.id, () => { let a = 0, b = 0; fqGuns(u).forEach(q => { const p = q.n * q.w.d * (1 + q.w.ap * 0.4); a += p; b += p * q.w.r; }); return a ? b / a : 0; });
const fqMelV = u => u.AS ? fqSum(fqMelW(u).map(q => q.n * q.w.d * (9 - u.AS) / 8 * (1 + q.w.ap * 0.4))) : 0;
const fqGunV = u => u.SH ? fqSum(fqGuns(u).map(q => q.n * q.w.d * (9 - u.SH) / 8 * (1 + q.w.ap * 0.4))) : 0;
function fqAutoDep(u) {
  const g = FQ.g, s = u.side, Z = fqZone(s), f = s ? 1 : -1, L = [], rg = fqRange(u), front = fqMelV(u) > fqGunV(u) || rg < 20, goal = fqGoals(s);
  if (!fqVeh(u) && !fqK(u, "Bulky") && !s === false) {
    const c = fqPlay(s).find(v => v.K.Capacity && u.type !== "Command" && fqCapOf(v) >= fqRoomOf(u) + fqSum(fqInside(v.id).map(fqRoomOf)) && !fqInside(v.id).length);
    if (c && fqRnd() < 0.7) return {id: u.id, tr: c.id};
  }
  for (let i = 0; i < 70; i++) {
    const x = 3 + fqRnd() * (g.W - 6), dp = front ? 1.2 + u.r + fqRnd() * 2.5 : 3 + fqRnd() * 6, y = s ? Z[1] - dp : Z[0] + dp;
    let v = fqRnd() * 2 - g.units.filter(q => q.side === s && fqOn(q) && Math.abs(q.x - x) < 7).length * 1.1;
    v += Math.max(-9, ...goal.map(o => -Math.abs(o[0] - x) * 0.12));
    if (rg > 20) v += g.T.some(t => FQ_TER[t.k].h >= 4 && Math.abs(t.x + t.w / 2 - x) < t.w / 2 && Math.abs(t.y + t.h / 2 - y) < 9) ? -1 : 0.5;
    if (g.T.some(t => FQ_TER[t.k].t === "dif" && fqIn(t, x, y))) v += front ? -1.5 : 1.2;
    v += Math.min(...fqFoes({side: s}).map(e => Math.abs(e.x - x)), 14) * (u.type === "Command" ? 0.05 : -0.05);
    L.push([x, y, v]);
  }
  L.sort((a, b) => b[2] - a[2]);
  for (const [x, y] of L) if (!fqDepOK(u, x, y)) return {id: u.id, x, y};
  for (let d = 11; d > 0.4; d -= 0.8) for (let x = u.r + 0.2; x < g.W - u.r; x += 0.8) { const y = s ? Z[0] + d : Z[1] - d; if (!fqDepOK(u, x, y)) return {id: u.id, x, y}; }
  return null;
}
function fqDepPlace(c) {
  const u = fqU(c.id);
  if (c.res) { u.res = 1; return; }
  if (c.tr) { fqSetIn(u, fqU(c.tr)); u.inR = 0; return; }
  const a = u.side ? Math.PI / 2 : -Math.PI / 2, P = fqForm(u, c.x, c.y, a, {gap: 0.5});
  if (P) fqPut(u, P, a);
}
function* fqDepSide(s, keep) {
  const g = FQ.g;
  while (fqDepNext(s).length > 0) {
    const L = fqDepNext(s), hold = keep && L.length <= keep;
    if (fqAI(s)) {
      if (hold && g.ai[s]) return;
      const w = u => (u.K.Capacity ? -400 : 0) + (u.type === "Command" ? 300 : 0) + fqRange(u) * 4 - u.r * 60, u = L.slice().sort((a, b) => w(a) - w(b))[0];
      if (fqK(u, "Subterranean Deployment") && fqRnd() < 0.6) { u.res = 1; continue; }
      const c = fqAutoDep(u);
      if (c) fqDepPlace(c); else { u.dead = 1; u.M.forEach(m => { m.d = 1; }); fqLog(`${fqNm(u)} has no room to deploy.`, s); }
      yield fqPace(160);
      continue;
    }
    const c = yield {k: "dep", side: s, hold: hold ? L.length : 0};
    if (c.hold) return;
    if (c.all) { fqDepNext(s).forEach(u => { const q = fqAutoDep(u); if (q) fqDepPlace(q); else u.dead = 1; }); return; }
    fqDepPlace(c);
  }
}
function* fqDeploy() {
  const g = FQ.g, a = g.init, b = 1 - a, n = s => fqDepNext(s).length;
  g.dstep = g.dstep || 1;
  if (g.dstep === 1) { yield* fqDepSide(a, Math.max(0, g.units.filter(u => u.side === a).length - g.units.filter(u => u.side === b).length)); g.dstep = 2; fqSave(); }
  if (g.dstep === 2) { yield* fqDepSide(b, 0); g.dstep = 3; fqSave(); }
  if (n(a)) yield* fqDepSide(a, 0);
  let s = a;
  const S = [0, 1].map(k => fqPlay(k).filter(u => fqK(u, "Scout") && !u.tr));
  while (S[0].length || S[1].length) {
    if (S[s].length) { const u = S[s].shift(); yield* fqFree(u, u.sp[1], `Scout: ${fqNm(u)} can move before the first Round.`, 1); }
    s = 1 - s;
  }
}
function* fqFree(u, max, q, sc) {
  if (!fqOn(u) || u.tr) return false;
  const c = yield {k: "ask", side: u.side, unit: u.id, move: max, q, opts: [{t: "Stay here", v: null}], ai: () => fqAIFree(u, max)};
  if (!c) return false;
  yield* fqStep(u, c.x, c.y, c.a != null ? c.a : Math.atan2(c.y - u.y, c.x - u.x), max, "adv");
  return true;
}
function* fqStep(u, x, y, a, bud, mode) {
  const F = fqField(u, bud, mode), q = fqNearForm(u, x, y, a, {}, F, bud);
  if (!q) return false;
  const from = u.in || u.tr;
  FQ.way = FQ.fast ? null : {id: u.id, P: fqPath(F, q.x, q.y), at: Date.now()};
  fqPut(u, q.P, a);
  if (from) u.outR = FQ.g.round;
  yield fqPace(520);
  return true;
}

function* fqPower() {
  const g = FQ.g;
  for (const s of [g.init, 1 - g.init]) {
    const L = fqPlay(s), D = ["Black", "Black", "Black"];
    L.forEach(u => (u.K.Tactician || []).forEach(c => D.push(c.trim())));
    const R = D.map(c => ({c, i: fqRoll(6) - 1})), F = c => (FQ_CD.find(q => q[0] === c) || FQ_CD[0])[1], val = () => fqSum(R.map(d => F(d.c)[d.i])), show = Q => () => Q.map(d => fqCd(d.c, d.i));
    fqQ(`${s ? "The AI rolls" : "You roll"} for Command Points`, show(R.map(d => ({...d}))), {res: `${val()} points`, who: s});
    const cm = L.filter(u => u.type === "Command").length, av = c => fqSum(F(c)) / 6, gap = d => av(d.c) - F(d.c)[d.i], low = R.filter(d => gap(d) > 0).sort((a, b) => gap(b) - gap(a)).slice(0, cm);
    if (low.length) {
      yield* fqDice(`Command Points for Round ${g.round}`, "");
      if (yield {k: "ask", side: s, q: `You rolled ${val()} Command Points. Your Command unit${cm > 1 ? "s" : ""} may re-roll ${cm > 1 ? `up to ${cm} dice` : "1 die"}.`, opts: [{t: `🎲 Re-roll the ${low.length > 1 ? `${low.length} lowest dice` : "lowest die"}`, v: 1, cls: "primary"}, {t: "Keep it", v: 0}], ai: 1}) { low.forEach(d => { d.i = fqRoll(6) - 1; }); fqQ(`${s ? "The AI re-rolls" : "You re-roll"} ${low.length} ${low.length > 1 ? "dice" : "die"}`, show(low.map(d => ({...d}))), {who: s, res: `${val()} points in all`}); }
    }
    g.cp[s] = val();
    fqLog(`${s ? "The AI has" : "You have"} ${g.cp[s]} Command Points this Round.`, s);
    yield* fqDice(`Command Points for Round ${g.round}`, `${s ? "AI" : "You"}: ${g.cp[s]}`);
  }
}
const FQ_EV = [null, ["Unstable ground", "Every unit takes a Nerve test or is Pinned."], ["Cracked earth", "Nobody can Sprint this Round."], ["Rumbling ground", "Shoot actions are at an extra -1 this Round."], ["Eruptions", "Every unit takes 1 point of damage, or 2 in a building."]];
function* fqRoundStart() {
  const g = FQ.g;
  g.round++; g.phase = "start"; g.act = null; g.ta = 0; g.fin = null; g.ev = 0; g.aura = [];
  g.units.forEach(u => { u.done = 0; u.rx = {}; u.ta = 0; });
  fqDirty();
  fqLog(`Round ${g.round}`, null); fqNote(`Round ${g.round}`, 0, "⚔");
  if (g.mis === 4) {
    const v = fqRoll(8), e = Math.ceil(v / 2);
    fqQ("Seismic Shift", () => [fqD8(v, 0)], {res: FQ_EV[e][0]});
    yield* fqDice(FQ_EV[e][0], FQ_EV[e][1]);
    g.ev = e;
    fqLog(`${FQ_EV[e][0]}. ${FQ_EV[e][1]}`, null);
    if (e === 1) { for (const u of g.units.filter(fqVis)) if (!fqK(u, "Construct") && !fqNerve(u, "unstable ground")) fqPin(u); yield* fqDice("Unstable ground", "Units that fail are Pinned"); }
    if (e === 4) g.units.filter(fqVis).forEach(u => fqHurt(u, u.in ? 2 : 1, {as: 1}));
    fqDirty();
  }
  yield* fqPower();
  g.side = g.init; g.phase = "play";
}
const fqUndone = s => FQ.g.units.filter(u => u.side === s && !u.dead && !u.done && (u.x != null || (u.res && FQ.g.round >= 2)));
const fqSpd = (u, m) => { const f = fqFx(u); return m === "spr" ? u.sp[1] + (f.sp || 0) + (f.spr || 0) : Math.max(u.sp[0], fqK(u, "Invigorated") ? 9 : 0) + (f.sp || 0); };
const fqActOf = u => FQ.g.act && FQ.g.act.id === u.id ? FQ.g.act : {id: u.id, n: u.pin ? 1 : 0, used: [], lg: 0, pin0: u.pin ? 1 : 0, vir: 1};
function fqCan(u) {
  const g = FQ.g, A = fqActOf(u), K = {A}, f = fqFx(u);
  if (u.dead || (u.done && A.vir) || (g.act && g.act.id !== u.id)) return K;
  if (u.x == null) { K.land = A.n < 2 && !A.used.includes("land"); return K; }
  const us = k => A.used.includes(k), left = A.lg ? 0 : 2 - A.n, fresh = !A.lg && !A.n && !A.used.length;
  if (A.seq) {
    const k = A.seq[A.si];
    if (k === "adv") K.adv = true;
    if (k === "shoot") K.shoot = true;
    if (k === "blaze") K.blaze = true;
    if (k === "dirt") K.dirt = fqDirtOK(u) && !u.dirt;
    K.skip = !!k;
    K.cmd = !A.cmd && u.cmd.some(c => FQ_CMD[c.n]);
    return K;
  }
  if (u.tr) { K.out = 1; K.adv = left > 0 && !A.used.length && u.inR !== g.round; K.spr = fresh && g.ev !== 2 && u.inR !== g.round; K.chg = K.spr && !fqFlyV(fqU(u.tr)); K.cmd = !A.cmd && u.cmd.some(c => FQ_CMD[c.n]); return K; }
  const stuck = u.in && u.inR === g.round;
  K.adv = left > 0 && !us("adv") && !(f.ptn && us("chg")) && !stuck;
  K.spr = fresh && g.ev !== 2 && !stuck;
  K.chg = !stuck && g.ev !== 2 && (fresh || (f.ptn && left > 0 && !us("adv") && !us("chg")) || (A.vir && u.pin && fqK(u, "Unflinching")));
  K.shoot = left > 0 && !us("sh") && fqGuns(u).length > 0;
  K.long = K.shoot && fresh;
  K.blaze = K.shoot && fqGuns(u).some(q => q.w.K["Blaze Away"]);
  K.dirt = left > 0 && !us("dirt") && fqDirtOK(u) && !u.dirt;
  if (g.mis === 5 && left > 0 && !us("search") && fqLabAt(u)) K.search = 1;
  K.medic = left > 0 && !us("medic") && u.K.Medic != null && !/self/i.test(u.K.Medic) && fqMedT(u).length > 0;
  K.smoke = u.smk && !u.os.smoke;
  K.ord = !A.used.length && !A.n && !A.ord && !A.pin0 && !u.pin ? 1 : 0;
  K.cmd = !A.cmd && u.cmd.some(c => FQ_CMD[c.n]);
  K.split = A.left && A.left.length ? 1 : 0;
  return K;
}
const fqLabAt = u => ["Walker", "Vehicle", "Fly", "Beast", "Bulky"].some(k => fqK(u, k)) || u.in ? null : FQ.g.T.find(t => t.k === "lab" && u.M.some(m => !m.d && fqRectD(t, m.x, m.y) <= u.r + 0.12)) || null;
const fqMedT = u => fqPals(u).concat(u).filter(v => (v.type === "Troop" || v.type === "Specialist") && !v.tr && !fqK(v, "Construct") && fqHPs(v) < v.n0 * v.hp && fqDist(u, v) <= (/12/.test(u.K.Medic) ? 12 : 6) && (!/Black Wing/.test(u.K.Medic) || (v.K.des || []).includes("Black Wing")));
function fqOrders(u) {
  const g = FQ.g, L = FQ_ORD[u.fac] || [], K = fqCan(u);
  if (!K.ord || u.x == null) return [];
  if (!fqK(u, "Advanced Training") && !fqPlay(u.side).some(v => v.type === "Command" && (v === u || fqDist(v, u) <= 12))) return [];
  const out = [];
  L.forEach((d, i) => { if (d.ok && !d.ok(u)) return; if (u.tr && !d.a) return; if (d.a && !u.AS) return; if ((d.s || d.bz) && !fqGuns(u).length) return; if (d.c <= g.cp[u.side]) out.push({i, b: 0, c: d.c, d}); if (d.b && d.c + d.b <= g.cp[u.side]) out.push({i, b: 1, c: d.c + d.b, d}); });
  return out;
}
function fqCmds(u) {
  const g = FQ.g;
  if (!fqCan(u).cmd || (u.pin && !g.act)) return [];
  return u.cmd.map((c, i) => ({...c, i, d: FQ_CMD[c.n]})).filter(c => c.d && c.c <= g.cp[u.side] && !(c.d.fx && g.aura.some(a => a.id === u.id && a.n === c.n)) && fqCmdN(u, c) > 0);
}
function fqCmdL(u, c) {
  const d = c.d || FQ_CMD[c.n], r = c.r || 12;
  return fqPlay(u.side).filter(v => (v === u || fqDist(u, v) <= r) && !v.tr && (!d.re || d.re.test(v.n)) && (!d.trp || v.type === "Troop") && (!d.ok || d.ok(v)) && !((d.move || d.fire) && (v.pin || v.in)) && !(d.fire === 2 && !fqGuns(v).some(q => q.w.K["Blaze Away"])));
}
function fqCmdN(u, c) {
  const d = c.d;
  if (d.dread) return fqFoes(u).filter(t => !t.pin && !fqK(t, "Construct") && !fqVeh(t) && fqDist(u, t) <= d.dread).length;
  if (d.mark) return fqFoes(u).filter(t => fqLos(u, t)).length;
  return fqCmdL(u, c).length;
}
function fqTake(k, long) { const A = FQ.g.act; A.used.push(k); if (A.seq) { A.si++; if (A.si >= A.seq.length) A.lg = 1; } else if (long) A.lg = 1; else A.n++; fqDirty(); }
function fqRegen(u) { const L = []; if (fqK(u, "Regeneration") || (u.x != null && fqAur(u, "Regeneration") && (u.K.des || []).includes("Expendable"))) L.push(fqNum(u.K.Regeneration) > 1 ? fqNum(u.K.Regeneration) : 5); const f = fqFx(u).regen; if (f) L.push(f); return L.length ? Math.min(...L) : 0; }
function* fqOpen1(u, keep) {
  const g = FQ.g;
  if (g.act && g.act.id === u.id) return;
  if (g.act) yield* fqClose1();
  if (g.ta === 1) { g.cp[u.side]--; fqLog(`${u.side ? "The AI buys" : "You buy"} an Extra Activation (1 Command Point).`, u.side); }
  g.act = {id: u.id, n: 0, used: [], lg: 0, pin0: u.pin ? 1 : 0, sx: u.x, sy: u.y};
  if (u.dirt) u.dirt = 0;
  fqDirty();
  if (u.x == null) return;
  const one = (t, n) => { const v = fqRoll(8), ok = q => q >= n; fqQ(`${fqNm(u)}: ${t}, ${n}+`, fqDs([v], u.side, ok), {pr: [u.id, null]}); return ok(v); };
  const rg = fqRegen(u);
  if (rg && fqHPs(u) < u.n0 * u.hp && one("Regeneration", rg)) fqHeal(u, 1, 1);
  if (u.pin && fqK(u, "Headstrong") && !keep && one("Headstrong", 5)) { u.pin = 0; g.act.pin0 = 0; fqLog(`${fqNm(u)} shakes off the Pin Marker.`, u.side); }
  if (u.pin && !keep) { u.pin = 0; g.act.n = 1; fqLog(`${fqNm(u)} uses a short action to remove its Pin Marker.`, u.side); fqNote(`${fqNm(u)} unpinned`, u.side, "▲"); }
  fqDirty();
  yield* fqDice(fqNm(u), "");
}
function* fqClose1() {
  const g = FQ.g, A = g.act;
  if (!A) return;
  const u = fqU(A.id);
  if (u && !u.dead) {
    if (A.inv) { const v = fqRoll(8); fqQ(`${fqNm(u)}: Invigorated, takes 1 damage on 5+`, fqDs([v], 1 - u.side, q => q >= 5), {pr: [u.id, null]}); yield* fqDice("Invigorated", ""); if (v >= 5) fqHurt(u, 1, {as: 1}); }
    u.done = 1;
  }
  g.act = null; g.ta++;
  fqDirty();
}
function fqMore(u) {
  const K = fqCan(u);
  return !!(K.adv || K.spr || K.shoot || K.blaze || K.dirt || K.search || K.medic || K.land || K.skip || K.split || (K.cmd && fqCmds(u).length));
}
function* fqExec(c) {
  const g = FQ.g, u = fqU(c.id), s = u.side;
  yield* fqOpen1(u, c.unfl);
  if (u.dead) return;
  const A = g.act, K = fqCan(u);
  if (c.k === "act") return;
  if (c.k === "end") { yield* fqClose1(); return; }
  if (c.k === "skip") { A.si++; if (A.si >= A.seq.length) A.lg = 1; fqDirty(); return; }
  if (c.k === "order") {
    const d = FQ_ORD[u.fac][c.i], cost = d.c + (c.b ? d.b : 0);
    if (!K.ord || g.cp[s] < cost) return;
    g.cp[s] -= cost; A.ord = {i: c.i, b: c.b || 0};
    if (d.seq) { A.seq = d.seq; A.si = 0; }
    fqLog(`${fqNm(u)}: ${d.n}${c.b ? ", Boosted" : ""} (${cost} Command Point${cost > 1 ? "s" : ""}).`, s); fqNote(d.n, s, "★");
    fqDirty();
    if (d.now) d.now(u, c.b);
    fqDirty();
    yield fqPace(500);
    return;
  }
  if (c.k === "cmd") { yield* fqCmdDo(u, c); return; }
  if (c.k === "dirt") { if (!K.dirt) return; u.dirt = 1; fqTake("dirt"); fqLog(`${fqNm(u)}: Hit the Dirt.`, s); fqNote(`${fqNm(u)}: Hit the Dirt`, s, "▼"); yield fqPace(350); return; }
  if (c.k === "smoke") { if (K.smoke) { fqSmoke(u, c.dir); u.os.smoke = 1; } yield fqPace(400); return; }
  if (c.k === "land") {
    const P = fqLandOK(u, c.x, c.y) ? null : fqForm(u, c.x, c.y, 0, {});
    if (P) { fqPut(u, P, s ? Math.PI / 2 : -Math.PI / 2); u.res = 0; A.used.push("adv", "land"); A.n = 1; A.landed = 1; fqLog(`${fqNm(u)} arrives from Reserve.`, s); fqNote(`${fqNm(u)} arrives`, s, "⤓"); }
    fqDirty(); yield fqPace(600); return;
  }
  if (c.k === "move") {
    if (!K[c.mode]) return;
    const b = fqSpd(u, c.mode), d0 = Math.hypot(c.x - u.x, c.y - u.y);
    let ok;
    if (c.in) {
      const B = c.in[0] === "b" ? fqBox(c.in) : fqU(c.in), q = fqGoIn(u, B, b, c.mode);
      if (!q) return;
      FQ.way = FQ.fast ? null : {id: u.id, P: fqPath(fqField(u, b, c.mode), q.x, q.y), at: Date.now()};
      if (u.in || u.tr) u.outR = g.round;
      fqSetIn(u, B); ok = true;
      fqLog(`${fqNm(u)} goes into ${B.k ? "a building" : fqNm(B)}.`, s);
      yield fqPace(520);
    } else ok = yield* fqStep(u, c.x, c.y, c.a != null ? c.a : Math.atan2(c.y - u.y, c.x - u.x), b, c.mode);
    if (!ok) return;
    if (c.mode === "adv" && d0 > u.sp[0] + (fqFx(u).sp || 0) + 0.3 && fqK(u, "Invigorated")) A.inv = 1;
    fqTake(c.mode, c.mode === "spr");
    if (!c.in) fqLog(`${fqNm(u)} ${c.mode === "spr" ? "Sprints" : "Advances"}.`, s);
    return;
  }
  if (c.k === "shoot") { yield* fqShootDo(u, c); return; }
  if (c.k === "blaze") { yield* fqBlazeDo(u, c); return; }
  if (c.k === "assault") { yield* fqAssaultDo(u, fqU(c.t), c); return; }
  if (c.k === "medic") {
    const t = fqU(c.t), v = fqRoll(8);
    if (!K.medic || !t) return;
    fqTake("medic");
    fqQ(`${fqNm(u)}: Medic, 1 Health Point back on 5+`, fqDs([v], s, q => q >= 5), {pr: [u.id, t.id]});
    yield* fqDice("Medic", v >= 5 ? "It works" : "No luck");
    if (v >= 5) fqHeal(t, 1, 1);
    return;
  }
  if (c.k === "search") { yield* fqSearch(u); }
}
function fqLandOK(u, x, y) {
  const g = FQ.g;
  if (g.T.some(t => FQ_TER[t.k].t !== "smk" && fqRectD(t, x, y) < u.r)) return "It must arrive on open ground.";
  const P = fqForm(u, x, y, 0, {});
  if (!P) return "There is no room there.";
  if (P.some(p => fqFoes(u).some(v => v.M.some(m => !m.d && Math.hypot(m.x - p[0], m.y - p[1]) - v.r - u.r <= 6)))) return "It must arrive more than 6\" from every enemy.";
  return "";
}
function fqSmoke(u, t) {
  const g = FQ.g, E = t ? fqU(t) : fqFoes(u).sort((a, b) => fqDist(u, a) - fqDist(u, b))[0], a = E ? Math.atan2(E.y - u.y, E.x - u.x) : u.a, hor = Math.abs(Math.sin(a)) > 0.7, w = hor ? 6 : 3, h = hor ? 3 : 6, x = u.x + Math.cos(a) * 4, y = u.y + Math.sin(a) * 4;
  g.T.push({k: "smoke", x: +(x - w / 2).toFixed(2), y: +(y - h / 2).toFixed(2), w, h, i: 900 + g.T.length});
  fqLog(`${fqNm(u)} fires smoke.`, u.side); fqNote("Smoke", u.side, "☁");
  fqDirty();
}
const fqSay = S => S.L.map(q => q.n).join(", ");
function* fqShootDo(u, c) {
  const g = FQ.g, A = g.act, K = fqCan(u), t = fqU(c.t), sp = c.split;
  if (!fqVis(t) || !(sp ? K.split : K.shoot)) return;
  const S = fqShots(u, t, {long: c.long && K.long, ws: c.ws && c.ws.length ? c.ws : null, only: sp ? A.left : null});
  if (!S) return;
  u.a = Math.atan2(t.y - u.y, t.x - u.x);
  if (sp) A.left = null; else fqTake("sh", c.long && K.long);
  fqLog(`${fqNm(u)} shoots ${fqNm(t)} with ${fqSay(S)}.`, u.side);
  if (!FQ.fast) FQ.shot = {a: [u.x, u.y], b: [t.x, t.y], s: u.side, at: Date.now()};
  const R = fqAttack(u, t, S.L, {});
  if (!sp && fqK(u, "Targeting Systems")) { const f = S.L.map(q => q.g.k); const L = fqGuns(u).filter(q => !f.includes(q.k) && !S.L.some(z => fqTwin(z.g, q))).map(q => q.k); if (L.length && fqFoes(u).some(v => fqShots(u, v, {only: L, long: c.long}))) A.left = L; }
  yield* fqDice(`${fqNm(u)} shoots ${fqNm(t)}`, `${R.h} hit${R.h === 1 ? "" : "s"}, ${R.d} damage`);
  yield* fqAfterHit(u, t, R);
  if (R.smk) fqSmoke(u, t.id);
  yield* fqDice(fqNm(t), "");
  yield fqPace(250);
}
function* fqBlazeDo(u, c) {
  const g = FQ.g, A = g.act, t = fqU(c.t), S = fqVis(t) && fqCan(u).blaze ? fqShots(u, t, {blz: 1}) : null;
  if (!S) return;
  fqTake(A.seq ? "bz" : "sh");
  yield* fqBlaze1(u, t, S);
  const f = fqFx(u);
  if (f.epc && !u.dead) {
    const T = fqFoes(u).filter(v => (v === t || fqDist(t, v) <= 9) && fqShots(u, v, {blz: 1}));
    if (T.length) { const id = yield* fqPick(u, T, "Every Penny Counts: Blaze Away again at which enemy?", v => { const q = fqShots(u, v, {blz: 1}); return fqGain(v, q.e.d, {pin: q.e.any}); }); if (id) { const v = fqU(id), Z = fqShots(u, v, {blz: 1}); if (Z) yield* fqBlaze1(u, v, Z); } }
  }
  if (f.cf) {
    const P = fqPals(u).filter(v => !v.pin && !v.tr && !v.in && fqDist(u, v) <= 6);
    if (P.length) { const id = yield* fqPick(u, P, "Covering Fire: which friend Advances now?", v => { const q = fqAIFree(v, v.sp[0]); return q ? q.v || 0.1 : 0; }); if (id) yield* fqFree(fqU(id), fqU(id).sp[0], `Covering Fire: ${fqNm(fqU(id))} can Advance.`); }
  }
}
function* fqPick(u, L, q, val) {
  return yield {k: "ask", side: u.side, unit: u.id, foes: L.map(t => t.id), q, opts: L.slice(0, 9).map(t => ({t: fqNm(t), v: t.id})).concat([{t: "Nobody", v: null}]), ai: () => { let b = null, z = 0.05; L.forEach(t => { const v = val(t); if (v > z) { z = v; b = t.id; } }); return b; }};
}
function* fqBlaze1(u, t, S) {
  u.a = Math.atan2(t.y - u.y, t.x - u.x);
  fqLog(`${fqNm(u)} Blazes Away at ${fqNm(t)}.`, u.side);
  if (!FQ.fast) FQ.shot = {a: [u.x, u.y], b: [t.x, t.y], s: u.side, at: Date.now()};
  const R = fqAttack(u, t, S.L, {blz: 1});
  yield* fqDice(`${fqNm(u)} Blazes Away at ${fqNm(t)}`, R.h ? `${R.h} hit${R.h > 1 ? "s" : ""}, ${R.d} damage` : "No hits");
  yield* fqAfterHit(u, t, R);
  yield fqPace(250);
}
function* fqCmdDo(u, c) {
  const g = FQ.g, A = g.act, o = u.cmd[c.i], d = o && FQ_CMD[o.n], s = u.side;
  if (!d || A.cmd || g.cp[s] < o.c || u.pin) return;
  g.cp[s] -= o.c; A.cmd = 1;
  fqLog(`${fqNm(u)}: ${o.n} (${o.c} Command Point${o.c > 1 ? "s" : ""}).`, s); fqNote(o.n, s, "★");
  const L = fqCmdL(u, {...o, d}).sort((a, b) => b.pts - a.pts);
  if (d.fx) g.aura.push({id: u.id, s, n: o.n, r: o.r || 12});
  fqDirty();
  if (d.rx) L.forEach(v => Object.assign(v.rx, d.rx));
  if (d.each) L.slice(0, d.max || 99).forEach(v => { d.each(v); });
  fqDirty();
  yield fqPace(500);
  if (d.move) for (const v of L) if (fqOn(v) && !v.pin && !fqFlyV(v)) yield* fqFree(v, d.move, `${o.n}: ${fqNm(v)} can move ${d.move}".`);
  if (d.fire) for (const v of L) {
    if (!fqOn(v)) continue;
    const ob = d.fire === 2 ? {blz: 1} : {}, T = fqFoes(v).filter(t => fqShots(v, t, ob));
    if (!T.length) continue;
    const id = yield* fqPick(v, T, `${o.n}: ${fqNm(v)} fires at which enemy?`, t => { const q = fqShots(v, t, ob); return fqGain(t, q.e.d, {pin: d.fire === 2 ? q.e.any : q.e.pin}); });
    if (id) { const t = fqU(id), S = fqShots(v, t, ob); if (S && d.fire === 2) yield* fqBlaze1(v, t, S); else if (S) { fqLog(`${fqNm(v)} shoots ${fqNm(t)}.`, s); const R = fqAttack(v, t, S.L, {}); yield* fqDice(`${fqNm(v)} shoots ${fqNm(t)}`, `${R.d} damage`); yield* fqAfterHit(v, t, R); } if (d.fire === 1) break; }
  }
  if (d.dread) { for (const t of fqFoes(u).filter(t => !t.pin && !fqVeh(t) && !fqK(t, "Construct") && fqDist(u, t) <= d.dread)) if (!fqNerve(t, "Aura of Dread")) fqPin(t); yield* fqDice("Aura of Dread", "Units that fail are Pinned"); }
  if (d.mark) { const T = fqFoes(u).filter(t => fqLos(u, t)), id = yield* fqPick(u, T, "Target Acquired: mark which enemy?", t => fqWorth(t) + fqPals(u).filter(v => !v.done && fqWpn(v, /Genling|TAG/) && fqShots(v, t, {})).length * 3); if (id) { fqU(id).ta = s + 1; fqLog(`${fqNm(fqU(id))} is marked.`, s); } }
  fqDirty();
}
function* fqSearch(u) {
  const g = FQ.g, s = u.side, v = fqRoll(8), e = Math.ceil(v / 2);
  if (!fqCan(u).search) return;
  fqTake("search");
  fqQ(`${fqNm(u)} searches the building`, () => [fqD8(v, s)], {pr: [u.id, null], res: ["Specimens!", "Med packs", "Research files", "Vital research"][e - 1]});
  yield* fqDice("Search", ["Specimens! Two Leapers attack", "Med packs", "1 Victory Point", "2 Victory Points"][e - 1]);
  if (e >= 3) { g.vp[s] += e - 2; fqLog(`${fqNm(u)} finds research worth ${e - 2} Victory Point${e > 3 ? "s" : ""}.`, s); fqNote(`+${e - 2} Victory Point${e > 3 ? "s" : ""}`, s, "🏅"); return; }
  if (e === 2) { if (!fqK(u, "Construct")) fqHeal(u, Math.ceil(fqRoll(8) / 2), 1); fqLog(`${fqNm(u)} finds med packs.`, s); return; }
  const L = fqLeaper(1 - s), S = [fqSpec(L, u, L.C[0].w[0], 2, {ch: 1, first: 1})], R = fqAttack(L, u, S, {ch: 1});
  yield* fqDice("Specimens attack", `${R.d} damage`);
  fqHurt(u, R.d, {as: 1});
  if (!u.dead) { g.vp[s]++; fqLog(`${fqNm(u)} survives the specimens and scores 1 Victory Point.`, s); fqNote("+1 Victory Point", s, "🏅"); }
}
function fqLeaper(side) {
  const all = Object.keys(FF_UNITS).flatMap(f => ffCat(f).map(b => ({b, f}))), h = all.find(q => /2A.*Leaper|Leaper.*2A/.test(q.b.name)) || all.find(q => /Leaper/.test(q.b.name)), u = h && fqMakeUnit({cid: h.b.id, fac: h.f, sel: {}}, side, "leap");
  if (u && u.C[0]) { const w = u.C[0].w.filter(q => q.as); if (w.length) { u.C[0].w = w; u.lb = "Specimens"; return u; } }
  return {id: "leap", side, lb: "Specimens", n: "Specimens", K: {}, rx: {}, AS: 4, pin: 0, hp: 2, x: null, fac: "", C: [{w: [{n: "Claws", as: 1, d: 3, ap: 1, K: {}, kt: ""}]}], M: [{c: 0}, {c: 0}], os: {}};
}

function* fqAssaultDo(u, t, c) {
  const g = FQ.g, A = g.act, K = fqCan(u), f = fqFx(u), sp = c.mode === "spr", unfl = c.unfl && u.pin, max = fqSpd(u, c.mode);
  if (!fqVis(t) || A.landed || !(sp ? K.chg || unfl : K.adv)) return;
  let R = fqReach(u, t, max, c.mode);
  if (!R) return;
  const ch = sp ? 1 : 0, pre = [0, 0];
  if (A.seq || (sp && !f.ptn) || unfl) fqTake("chg", !A.seq); else fqTake(sp ? "chg" : "adv");
  fqLog(`${fqNm(u)} ${ch ? "Charges" : "Assaults"} ${fqNm(t)}.`, u.side); fqNote(`${fqNm(u)} ${ch ? "Charges" : "Assaults"}`, u.side, "⚔");
  if (ch && (fqK(u, "Terrifying") || f.terr) && !fqVeh(t)) fqPin(t, {as: 1});
  let ctr = 0, hz = R.hz && !f.nohz ? 1 : 0;
  const O = fqReacts(t, u);
  if (O.length) {
    const r = yield {k: "ask", side: t.side, unit: t.id, foes: [u.id], q: `${fqNm(u)} ${ch ? "Charges" : "Assaults"} your ${fqNm(t)}. React?`, opts: O.map((o, i) => ({t: o.t, v: o.k, cls: i ? "" : "primary"})).concat([{t: "No reaction", v: null}]), ai: () => fqAIReact(t, u, O, {ch, hz})};
    if (r) {
      t.done = 1; fqDirty();
      if (r === "sup" || r === "con") {
        const S = fqShots(t, u, r === "sup" ? {blz: 1, clear: 1, re: 1} : {clear: 1, ctl: 1, re: 1});
        fqLog(`${fqNm(t)} answers with ${r === "sup" ? "Suppressive" : "Controlled"} Fire.`, t.side);
        const Q = fqAttack(t, u, S.L, r === "sup" ? {blz: 1} : {ctl: 1});
        yield* fqDice(`${fqNm(t)}: ${r === "sup" ? "Suppressive" : "Controlled"} Fire`, `${Q.d} damage`);
        pre[1] = fqHurt(u, Q.d, {snip: Q.snip});
        if (!u.dead) { if (!fqVeh(u) && Q.pin && Q.h) fqPin(u, {as: 1}); else if (fqVeh(u) && (fqFly(u) ? Q.aa : Q.at)) fqPin(u); }
        if (u.dead) return;
      } else if (r === "eva") {
        const ok = fqNerve(t, "Evade");
        yield* fqDice(`${fqNm(t)} tries to Evade`, ok ? "It steps away" : "It stays put");
        if (ok) { const q = fqAwayTo(t, u, t.sp[0]); if (q) { fqPut(t, q.P); yield fqPace(500); } fqLog(`${fqNm(t)} Evades.`, t.side); }
      } else { ctr = 1; fqLog(`${fqNm(t)} Counter Charges.`, t.side); }
      R = fqReach(u, t, max, c.mode);
      if (!R) {
        fqLog(`${fqNm(u)} cannot reach any more.`, u.side); fqNote("The Assault fails", u.side, "✖");
        const F = fqField(u, u.sp[0], "adv"), q = fqToward(u, t.x, t.y, F, u.sp[0]);
        if (q) { if (u.in || u.tr) u.outR = g.round; fqPut(u, q.P, q.a); }
        A.lg = 1; A.dead = 1;
        yield fqPace(500);
        return;
      }
      hz = R.hz && !f.nohz ? 1 : 0;
    }
  }
  if (u.in || u.tr) u.outR = g.round;
  fqPut(u, R.P, R.a);
  yield fqPace(450);
  const w = yield* fqFight(u, t, {ch, hz, ctr, pre});
  if (u.dead) return;
  if (w !== 0) { A.lg = 1; A.dead = 1; return; }
  if (f.tfb && !c.again) {
    const T = fqFoes(u).filter(v => fqReach(u, v, 3, "spr"));
    if (T.length) {
      const id = yield* fqPick(u, T, "Thirst for Blood: attack another enemy at once?", v => { const e = fqAsEv(u, v, {ch: f.tfb === 2 ? 1 : 0, hz: 1}); return e.v; });
      if (id) { const v = fqU(id), q = fqReach(u, v, 3, "spr"); fqPut(u, q.P, q.a); fqLog(`${fqNm(u)} attacks ${fqNm(v)} as well.`, u.side); yield fqPace(400); const z = yield* fqFight(u, v, {ch: f.tfb === 2 ? 1 : 0, hz: 1, nomod: 1, pre: [0, 0]}); if (z !== 0) { A.lg = 1; A.dead = 1; return; } }
    }
  }
}
function fqReacts(t, u) {
  if (t.done || t.pin || t.dead) return [];
  const O = [], S = fqK(t, "Suppressive Fire") && !fqVeh(u) && !fqK(u, "Construct") && fqShots(t, u, {blz: 1, clear: 1, re: 1}), C = fqK(t, "Controlled Fire") && fqShots(t, u, {clear: 1, ctl: 1, re: 1});
  if (fqReac(t, "Counter Charge") && t.AS) O.push({k: "ctr", t: "⚔ Counter Charge: strike at the same time, and the attacker loses +1"});
  if (C) O.push({k: "con", t: `🎯 Controlled Fire: about ${C.e.d.toFixed(1)} damage`});
  if (S) O.push({k: "sup", t: `🔥 Suppressive Fire: ${Math.round(S.e.any * 100)}% to pin the attacker`});
  if (fqReac(t, "Evade") && !t.in) O.push({k: "eva", t: `💨 Evade: ${Math.round(fqNerveP(t) * 100)}% to step away`});
  return O;
}
const fqReac = (u, n) => fqK(u, n);
function fqToward(u, x, y, F, bud) {
  let best = null, a = Math.atan2(y - u.y, x - u.x);
  const D = Math.hypot(x - u.x, y - u.y);
  for (let d = Math.min(bud, D); d > 0.4; d -= 0.6) for (const w of [0, 0.3, -0.3, 0.7, -0.7]) {
    const p = u.x + Math.cos(a + w) * d, q = u.y + Math.sin(a + w) * d;
    if (fqCostAt(F, p, q) > bud + 0.01) continue;
    const P = fqForm(u, p, q, a, {});
    if (P) return {x: p, y: q, a, P};
  }
  return best;
}
function fqAwayTo(t, u, d) {
  const g = FQ.g, B = fqFrom(t), a0 = Math.atan2(t.y - u.y, t.x - u.x) || 0, fl = fqFly(t), W = B ? [0, 0.6, -0.6, 1.2, -1.2, 1.8, -1.8, 2.5, -2.5, 3.1] : [0, 0.12, -0.12, 0.28, -0.28, 0.45, -0.45, 0.62, -0.62];
  for (let q = d; q > 0.25; q -= 0.5) for (const w of W) {
    const a = a0 + w, c = Math.cos(a), s = Math.sin(a);
    let ex = 0;
    if (B) { const k = Math.min(Math.abs(c) > 1e-6 ? B.w / 2 / Math.abs(c) : 1e9, Math.abs(s) > 1e-6 ? B.h / 2 / Math.abs(s) : 1e9); ex = k + t.r; }
    const x = t.x + c * (q + ex), y = t.y + s * (q + ex);
    if (!fl && g.T.some(T => T !== B && ["bld", "blk"].includes(FQ_TER[T.k].t) && fqClip(T, t.x, t.y, x, y))) continue;
    const P = fqForm(t, x, y, a + Math.PI, {gap: 0.05});
    if (P) return {x, y, a: a + Math.PI, P};
  }
  return null;
}
function fqAsEv(u, t, o) {
  const A = fqMel(u, t, {ch: o.ch && !o.ctr, hz: o.hz, nomod: o.nomod}), a = A ? Math.min(A.e.d, fqHPs(t)) : 0;
  let k = 1;
  if (o.ch && !o.ctr) k = Math.max(0, 1 - a / Math.max(1, fqHPs(t)));
  const B = fqMel(t, u, {}), b = B ? B.e.d * k : 0;
  let v = fqGain(t, a) - fqGain(u, b) * 0.9;
  const df = a - b - (o.pre || 0), win = 1 / (1 + Math.exp(-df * 1.5));
  v += (win - 0.35) * (2 + fqWorth(t) * 0.12) - (1 - win) * (1 + fqWorth(u) * 0.1);
  return {a, b, win, v};
}
function* fqFight(u, t, o) {
  const g = FQ.g, D = o.pre.slice();
  const hit = function* (a, b, k, wait) {
    const S = fqMel(a, b, {ch: k ? 0 : o.ch && !o.ctr ? 1 : 0, hz: o.hz, nomod: k ? 0 : o.nomod});
    if (!S) return null;
    const R = fqAttack(a, b, S.L, {as: 1});
    yield* fqDice(`${fqNm(a)} ${k ? "strikes back at" : "attacks"} ${fqNm(b)}`, `${R.d} damage`);
    return R;
  };
  const land = function* (a, b, R, k) { if (!R) return; const d = yield* fqAfterHit(a, b, R, {as: 1}); D[k] += d; if (a.leech && d) fqHeal(a, Math.min(2, d)); };
  if (o.ch && !o.ctr) {
    yield* land(u, t, yield* hit(u, t, 0), 0);
    if (!t.dead) yield* land(t, u, yield* hit(t, u, 1), 1);
  } else if (o.ctr && !o.ch) {
    yield* land(t, u, yield* hit(t, u, 1), 1);
    if (!u.dead) yield* land(u, t, yield* hit(u, t, 0), 0);
  } else {
    const a = yield* hit(u, t, 0), b = yield* hit(t, u, 1);
    yield* land(u, t, a, 0);
    const uu = u; yield* land(t, uu, b, 1);
  }
  if (u.dead && t.dead) return -1;
  const w = t.dead ? 0 : u.dead ? 1 : D[0] > D[1] ? 0 : D[1] > D[0] ? 1 : 2, AT = q => fqMelW(q).some(z => z.w.K["Anti-Tank"]) || fqVeh(q);
  const B = fqFrom(t);
  const gone = function* (x, y, d, att) {
    x.dirt = 0;
    if (!fqVeh(x) || att || w === 2) x.done = 1;
    if (!fqK(x, "Construct")) { x.pin = 1; }
    const q = fqAwayTo(x, y, d);
    if (q) { fqPut(x, q.P, q.a); fqLog(`${fqNm(x)} falls back ${d}".`, x.side); }
    else if (fqVeh(x) && !AT(y)) { x.done = 1; }
    else { fqKill(x, "it is trapped"); }
    fqDirty();
    yield fqPace(500);
  };
  fqLog(w === 2 ? `The Assault is a draw, ${D[0]} to ${D[1]}.` : `${fqNm(w ? t : u)} wins the Assault, ${Math.max(...D)} to ${Math.min(...D)}.`, w === 2 ? null : w ? t.side : u.side);
  fqNote(w === 2 ? "Assault drawn" : `${fqNm(w ? t : u)} wins`, w === 2 ? 0 : w ? t.side : u.side, "⚔");
  if (w === 2) {
    if (!B) yield* gone(t, u, 3); else { t.done = 1; t.dirt = 0; if (!fqK(t, "Construct")) t.pin = 1; fqDirty(); }
    if (!u.dead && !t.dead) yield* gone(u, t, 3, 1); else if (!u.dead) { u.done = 1; if (!fqK(u, "Construct")) u.pin = 1; }
    return 2;
  }
  const W = w ? t : u, L = w ? u : t;
  if (!L.dead) yield* gone(L, W, 6, w === 1);
  if (!W.dead) {
    if (W.pin) { W.pin = 0; fqDirty(); }
    if (w === 0 && B && fqCanEnter(W, B)) { if (yield {k: "ask", side: W.side, unit: W.id, q: `${fqNm(W)} took the building. Move in?`, opts: [{t: "Move in", v: 1, cls: "primary"}, {t: "Stay outside", v: 0}], ai: () => fqGunV(W) > 0 || g.mis === 2 ? 1 : 0}) { fqSetIn(W, B); fqLog(`${fqNm(W)} moves into the building.`, W.side); return w; } }
    if (!W.in && !fqFlyV(W)) yield* fqFree(W, 3, `${fqNm(W)} won. It can move up to 3".`);
  }
  return w;
}

function* fqPlayLoop() {
  const g = FQ.g;
  for (;;) {
    if (fqWiped()) return;
    const s = g.side;
    if (!g.act && !fqUndone(s).length) {
      if (g.fin == null) g.fin = s;
      if (!fqUndone(1 - s).length) return;
      g.ta = 0; g.side = 1 - s; continue;
    }
    const c = yield {k: "turn", side: s};
    if (!c) continue;
    if (c.k === "next") { if (g.ta && !g.act) fqPass(); continue; }
    yield* fqExec(c);
    yield* fqDice("", "");
    if (g.act) { const u = fqU(g.act.id); if (!u || u.dead || g.act.dead || (!fqAI(s) && !fqMore(u) && !fqMustFly(u)) || (fqAI(s) && !fqMore(u))) yield* fqClose1(); }
    if (!g.act && g.ta) {
      const can = g.ta === 1 && g.cp[s] > 0 && fqUndone(s).length && fqUndone(1 - s).length;
      if (!can) fqPass();
    }
    fqSave();
  }
}
const fqMustFly = u => fqFlyV(u) && FQ.g.act && FQ.g.act.id === u.id && !FQ.g.act.dead && Math.hypot(u.x - FQ.g.act.sx, u.y - FQ.g.act.sy) < 5.99 && (fqCan(u).adv || fqCan(u).spr);
function fqPass() { const g = FQ.g; g.tn++; g.ta = 0; g.side = 1 - g.side; fqDirty(); }
const fqWiped = () => !fqSide(0).length || !fqSide(1).length;
function* fqEndPhase() {
  const g = FQ.g, f = g.fin == null ? g.init : g.fin;
  g.phase = "end";
  if (g.act) yield* fqClose1();
  for (const s of [f, 1 - f]) {
    for (;;) {
      const P = fqSide(s).filter(u => u.pin && fqOn(u));
      if (!P.length || g.cp[s] < 1) break;
      const id = yield {k: "ask", side: s, q: `End Phase: remove a Pin Marker for 1 Command Point? You have ${g.cp[s]}.`, foes: P.map(u => u.id), opts: P.slice(0, 9).map(u => ({t: `Unpin ${fqNm(u)}`, v: u.id})).concat([{t: "No more", v: null}]), ai: () => P.sort((a, b) => b.pts - a.pts)[0].id};
      if (!id) break;
      g.cp[s]--; fqU(id).pin = 0; fqLog(`${fqNm(fqU(id))} loses its Pin Marker (1 Command Point).`, s); fqDirty();
    }
    for (const u of fqPlay(s)) if (u.type !== "Command" && fqCnt(u) * 2 < u.n0) {
      const ok = fqNerve(u, "Broken unit");
      yield* fqDice(`${fqNm(u)} is Broken`, ok ? "It holds on" : "It runs");
      if (!ok) fqKill(u, "it lost its nerve");
    }
    fqPlay(s).forEach(u => {
      if (fqK(u, "Shield Generator") && u.K.Shield) { const m = fqNum(u.K.Shield) - u.shl; if (m > 0) { const V = fqRollN(m), ok = v => v >= 5; fqQ(`${fqNm(u)}: Shield Generator, 5+`, fqDs(V, s, ok), {pr: [u.id, null]}); u.shl += V.filter(ok).length; } }
    });
    yield* fqDice("Shield Generators", "");
  }
  if (g.round >= 3) for (const u of g.units.filter(q => q.res && !q.dead)) { const q = fqAILand(u); if (q) { fqPut(u, fqForm(u, q.x, q.y, 0, {})); u.res = 0; fqLog(`${fqNm(u)} arrives from Reserve.`, u.side); } else fqKill(u, "it found no room to arrive"); }
  const S = g.T.filter(t => t.k === "smoke");
  if (S.length) { const V = S.map(() => fqRoll(8)); fqQ("Smoke clears on 5+", fqDs(V, 0, v => v >= 5)); yield* fqDice("Smoke", ""); g.T = g.T.filter(t => t.k !== "smoke" || V[S.indexOf(t)] < 5); }
  fqDirty();
  if (g.mis === 3) { const H = g.obj.map(fqHold); [0, 1].forEach(s => { const n = H.filter(h => h === s).length; g.vp[s] += n; if (n) { fqLog(`${s ? "The AI scores" : "You score"} ${n} for objectives.`, s); fqNote(`+${n} Victory Point${n > 1 ? "s" : ""}`, s, "🏅"); } }); }
  g.init = f;
  return g.round >= g.maxR || fqWiped();
}
function fqFinish() {
  const g = FQ.g, v = fqScore(), W = [0, 1].map(s => !fqSide(s).length);
  let w = v[0] === v[1] ? -1 : v[0] > v[1] ? 0 : 1;
  if ((g.mis === 1 || g.mis === 4) && Math.abs(v[0] - v[1]) < g.lim * 0.1) w = -1;
  if (W[0] !== W[1]) w = W[0] ? 1 : 0;
  g.over = {v, w, lost: g.lost.slice()}; g.phase = "over"; g.act = null;
  fqLog(w < 0 ? `The game is a draw, ${v[0]} to ${v[1]}.` : `${w ? "The AI wins" : "You win"}, ${v[0]} to ${v[1]}.`, w < 0 ? null : w);
}
function fqSetObj() {
  const g = FQ.g, n = Math.ceil(fqRoll(8) / 2) + 2, O = [];
  for (let i = 0; i < 900 && O.length < n; i++) {
    const s = O.length % 2, x = 4 + fqRnd() * (g.W - 8), y = s ? 25 + fqRnd() * 10 : 13 + fqRnd() * 10, mid = O.length === n - 1 && n % 2;
    const X = mid ? g.W / 2 + fqRnd() * 12 - 6 : O.length % 2 ? g.W - O[O.length - 1].x : x, Y = mid ? 24 + fqRnd() * 4 - 2 : O.length % 2 ? 48 - O[O.length - 1].y : y;
    if (g.T.some(t => ["bld", "blk", "obs"].includes(FQ_TER[t.k].t) && fqRectD(t, X, Y) < 1.6) || O.some(o => Math.hypot(o.x - X, o.y - Y) < 6)) { if (O.length % 2 && !mid && i % 40 === 39) O.pop(); continue; }
    O.push({x: +X.toFixed(2), y: +Y.toFixed(2)});
  }
  g.obj = O;
}
function* fqMain() {
  const g = FQ.g;
  if (g.phase === "roll") {
    if (g.mis === 3 && !g.obj.length) { fqSetObj(); fqLog(`${g.obj.length} objectives are on the table.`, null); }
    const w = yield* fqOff("Recon Roll");
    g.init = yield {k: "ask", side: w, q: "You won the Recon Roll. The side with the Initiative deploys first and takes the first Turn.", opts: [{t: "I take the Initiative", v: w, cls: "primary"}, {t: "The AI has it", v: 1 - w}], ai: () => fqRnd() < 0.7 ? w : 1 - w};
    fqLog(`${g.init ? "The AI has" : "You have"} the Initiative.`, g.init);
    g.phase = "deploy"; fqDirty();
  }
  if (g.phase === "deploy") { yield* fqDeploy(); g.phase = "next"; fqSave(); }
  for (;;) {
    if (g.phase === "over") return;
    if (g.phase === "next" || g.phase === "start") { if (g.phase === "start") g.round--; yield* fqRoundStart(); fqSave(); }
    if (g.phase === "play") yield* fqPlayLoop();
    if (yield* fqEndPhase()) { fqFinish(); return; }
    g.phase = "next";
    fqSave();
  }
}

function fqRun(v) {
  pcClockStop(FQ.g);
  for (;;) {
    if (!FQ.gen) return;
    if (FQ.budget && Date.now() > FQ.budget) { FQ.pend = {v}; return; }
    const r = FQ.gen.next(v);
    v = undefined;
    if (r.done) { FQ.gen = null; FQ.ask = null; fqSave(); fqRender(); return; }
    const y = r.value;
    if (y.k === "ask") {
      if (fqAI(y.side)) { v = typeof y.ai === "function" ? y.ai() : y.ai; continue; }
      Object.assign(FQ, {ask: y, to: null, tgt: null, mode: null}); if (y.unit) FQ.sel = y.unit; fqSeat(y.side, y); fqRender(); return;
    }
    if (y.k === "turn") {
      if (fqAI(FQ.g.side)) {
        if (FQ.fast) { v = fqAIPick(); continue; }
        clearTimeout(FQ.timer); fqRender();
        FQ.timer = setTimeout(() => { if (FQ.gen) fqRun(fqAIPick()); }, 30); return;
      }
      fqSeat(FQ.g.side, y);
      Object.assign(FQ, {ask: y, more: 0, mode: null, to: null, tgt: null, opt: null, tog: []}); if (FQ.g.act) FQ.sel = FQ.g.act.id; else if (FQ.sel && !fqMay(fqU(FQ.sel))) { FQ.sel = null; fqZoomOff(); } fqSave(); fqRender(); return;
    }
    if (y.k === "dep") { fqSeat(y.side, y); FQ.ask = y; FQ.to = null; const q = fqDepNext(fqMe()); if (!q.includes(fqU(FQ.sel))) FQ.sel = q[0] ? q[0].id : null; fqSave(); fqRender(); return; }
    if (y.k === "wait") {
      if (FQ.fast) continue;
      fqRender(); clearTimeout(FQ.timer); FQ.timer = setTimeout(() => fqRun(), y.ms); return;
    }
    if (y.k === "dice") {
      const rq = FQ.rq.slice(); FQ.rq = [];
      if (FQ.fast || !rq.length) continue;
      if (!FQ.show) { fqRender(); clearTimeout(FQ.timer); FQ.timer = setTimeout(() => fqRun(), 450); return; }
      fqRender();
      let gone = false;
      const go = () => { if (gone) return; gone = true; FQ.fx = null; fqRun(); }, n = FQ.g.n;
      const pics = pcSides(rq, id => { const u = FQ.g.units.find(q => q.id === id); return u && {img: u.img, side: u.side, lbl: u.lb, nm: u.n, cls: "pc-t"}; });
      if (!pcDice(() => rq.map((q, i) => ({label: q.lab, dice: q.mk(), who: q.who, res: q.res, pics: pics[i]})).filter(q => q.dice.length), `<b>${esc(y.title || "Dice")}</b><small>${esc(y.sub || "")}</small>`, null, () => { if (FQ.g && FQ.g.n === n) go(); }, "ew")) { clearTimeout(FQ.timer); FQ.timer = setTimeout(go, 450); }
      return;
    }
  }
}
const fqMay = u => !!u && !u.dead && u.side === fqMe() && FQ.g.side === fqMe() && (FQ.g.act ? FQ.g.act.id === u.id : fqUndone(fqMe()).includes(u));
function fqSeat(s, y) {
  const g = FQ.g, turn = y.k === "turn";
  pcSeat(g, s, {why: turn ? "Your Turn." : y.k === "dep" ? "Deploy your side." : "You have a choice to make.", key: turn ? `${g.round}|${g.tn || 0}` : null, ask: y.k === "dep" ? "dep" : null, act: g.act, up: n => fqTimeUp(y, n)});
}
function fqTimeUp(y, n) {
  const g = FQ.g;
  if (FQ.ask !== y) return;
  FQ.sel = null; fqZoomOff();
  if (y.k === "dep") { fqAnswer({all: 1}); return; }
  if (y.k !== "turn") { fqAnswer(typeof y.ai === "function" ? y.ai() : y.ai); return; }
  const u = g.act ? fqU(g.act.id) : fqUndone(g.side)[0];
  fqAnswer(n > 3 ? fqAIPick() : !g.act && g.ta ? {k: "next"} : {k: "end", id: u.id});
}
function fqAnswer(v) { if (!FQ.ask) return; Object.assign(FQ, {ask: null, mode: null, to: null, tgt: null, tog: [], opt: null}); fqRun(v); }
function fqPump(ms) { FQ.budget = Date.now() + ms; const p = FQ.pend; FQ.pend = null; fqRun(p ? p.v : undefined); FQ.budget = 0; return !!FQ.gen; }
function fqGo() { clearTimeout(FQ.timer); FQ.gen = fqMain(); FQ.pend = null; fqRun(); }
