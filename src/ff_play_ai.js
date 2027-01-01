function fqRnE(tag) { const g = FQ.g; return pcRng(pcHash(`${g.eSeed}|${g.rs}|${tag}|${g.tn}`))(); }
const fqBr = s => FQ.g.ai[s];
function fqGoals(s) {
  const g = FQ.g;
  if (g.mis === 2) return [[g.W / 2, g.H / 2, 1]];
  if (g.mis === 3) return g.obj.map(o => [o.x, o.y, 1]);
  if (g.mis === 5) return g.T.filter(t => t.k === "lab").map(t => [t.x + t.w / 2, t.y + t.h / 2, 1]);
  return [[g.W / 2, g.H / 2, 0.2]];
}
const fqPow = (a, t, d, los, blz) => {
  const b = Math.max(1, Math.ceil(d / 3) * 3);
  return fqMemo(`P${a.id}|${t.id}|${b}|${los}|${blz ? 1 : 0}`, () => {
    if (!los) { const q = fqGuns(a).some(z => z.w.K.Indirect || z.w.K.Psychic); if (!q) return 0; }
    const S = fqShots(a, t, {fd: b - 0.5, fl: los, long: !blz && fqGuns(a).some(z => fqSlowW(a, z.w)), blz});
    return S ? fqGain(t, S.e.d, {pin: blz ? S.e.any : S.e.pin, burn: S.e.burn, dis: S.e.dis}) : 0;
  });
};
const fqMP = (a, t) => fqMemo(`W${a.id}|${t.id}`, () => a.AS && !(fqFlyV(t) && !fqK(a, "Anti-Grav") && !fqFly(a)) && !fqFlyV(a) ? Math.max(0, fqAsEv(a, t, {ch: 1, hz: 0}).v) : 0);
function fqGoalV(u, x, y) {
  const g = FQ.g, s = u.side, late = g.round / g.maxR, us = Math.max(fqUS(u) || (u.tr ? u.us : 0), 0.01);
  if (g.mis === 2) {
    const d = Math.hypot(x - g.W / 2, y - g.H / 2), spread = fqLive(u).length > 4 ? 2 : 1, inn = d + u.r + spread <= 6;
    return us * (inn ? 5 + late * 9 : Math.max(0, 1 - d / 40) * (2 + late * 5));
  }
  if (g.mis === 3) {
    if (!fqClaims({...u, tr: null}) && !u.tr) return 0;
    let b = 0;
    g.obj.forEach(o => {
      const d = Math.max(0, Math.hypot(x - o.x, y - o.y) - 1.6 - u.r), foe = fqMemo("O" + g.obj.indexOf(o) + s, () => { let a = 0, e = 0; g.units.forEach(v => { if (v !== u && fqClaims(v) && fqTouchO(v, o)) { if (v.side === s) a += fqUS(v); else e += fqUS(v); } }); return [a, e]; });
      const mine = fqTouchO(u, o) ? us : 0, own = foe[0] - mine, need = foe[1] >= own ? 1 : 0.25;
      b = Math.max(b, (d < 0.6 ? (own + us > foe[1] ? 7 : 3) : 5.5 * Math.exp(-d / 9)) * need * (us > 0.5 ? 1 : 0.2));
    });
    return b;
  }
  if (g.mis === 5) {
    if (["Walker", "Vehicle", "Fly", "Beast", "Bulky"].some(k => fqK(u, k))) return 0;
    let b = 0;
    g.T.forEach(t => { if (t.k !== "lab") return; const d = Math.max(0, fqRectD(t, x, y) - u.r); b = Math.max(b, d < 0.15 ? 7 : 5.5 * Math.exp(-d / 8)); });
    return b;
  }
  return 0;
}
function fqV(u, x, y, o) {
  o = o || {};
  const g = FQ.g, s = u.side, h = o.here ? 1 : 0, key = `V${u.id}|${x.toFixed(1)}|${y.toFixed(1)}|${o.dirt ? 1 : 0}|${h}`, had = FQ.memo.get(key);
  if (had != null) return had;
  let thr = 0, shot = 0, mel = 0, near = 99;
  const W = fqWorth(u), end = g.round >= g.maxR, T = g.T.find(t => FQ_TER[t.k].t === "dif" && fqIn(t, x, y));
  for (const v of fqFoes(u)) {
    let d = Math.hypot(v.x - x, v.y - y) - u.r - v.r;
    if (d < 0) d = 0;
    near = Math.min(near, d);
    const l = h ? fqLos(u, v) : fqLos(u, v, x, y), lt = l && (o.dirt || (T && FQ_TER[T.k].h >= u.he)) ? 1 : l;
    const ed = Math.max(0, d - v.sp[0] * 0.5);
    thr += (l ? fqPow(v, u, ed, lt) : fqPow(v, u, ed, 1) * 0.35) * (v.done ? 0.55 : 0.8);
    if (v.AS && d <= v.sp[1] + 1) thr += fqMP(v, u) * (v.done ? 0.4 : 0.55) * (d <= v.sp[1] - 2 ? 1 : 0.6);
    shot = Math.max(shot, l ? fqPow(u, v, d, l) : fqPow(u, v, d, 1) * 0.3, fqPow(u, v, 12, 1) * 0.55 * Math.exp(-Math.max(0, d - fqRange(u) * 0.8) / 14));
    const m = fqMP(u, v);
    if (m) mel = Math.max(mel, m * (d <= u.sp[1] ? 0.75 : 0.7 * Math.exp(-(d - u.sp[1]) / 14)));
  }
  let r = fqGoalV(u, x, y) - Math.min(thr, W * 1.1) * 0.5 + (end ? 0 : Math.max(shot * 0.55, mel * 0.6) + Math.min(shot, mel) * 0.15);
  if (u.type === "Command") r -= Math.max(0, 9 - near) * 0.12 * (fqMelV(u) > 4 ? 0.3 : 1);
  if (!end && fqPals(u).some(v => v.type === "Command" && Math.hypot(v.x - x, v.y - y) <= 13)) r += 0.4;
  FQ.memo.set(key, r);
  return r;
}
function fqSpots(u, mode, bud, n) {
  const g = FQ.g, F = fqField(u, bud, mode), L = [], st = bud > 13 ? 5 : bud > 7 ? 4 : 2, off = Math.round(u.x * 2 + u.y) % st, G = fqGoals(u.side), must = fqMustFly(u) || (fqFlyV(u) && !g.act), E = fqFoes(u), ax = g.act ? g.act.sx : u.x, ay = g.act ? g.act.sy : u.y;
  const add = (x, y) => {
    const c = fqCostAt(F, x, y);
    if (c > bud + 1e-6 || c < 0.4) return;
    if (must && Math.hypot(x - ax, y - ay) < 6.05) return;
    let v = fqGoalV(u, x, y), d = 99;
    for (const e of E) d = Math.min(d, Math.hypot(e.x - x, e.y - y));
    const want = fqMelV(u) > fqGunV(u) ? 3 : Math.min(20, fqRange(u) * 0.8);
    v -= Math.abs(d - want) * 0.07;
    if (g.T.some(t => FQ_TER[t.k].t === "dif" && fqIn(t, x, y))) v += 0.8;
    L.push([x, y, v + (pcHash(`${x}|${y}|${g.tn}`) % 100) / 160]);
  };
  for (let j = off; j < F.NY; j += st) for (let i = off; i < F.NX; i += st) if (F.c[j * F.NX + i] <= bud) add(i / FQ_Q, j / FQ_Q);
  G.forEach(q => { for (let a = 0; a < 6; a++) { const r = g.mis === 5 ? 1.3 + u.r + 0.03 : g.mis === 2 ? 2 : u.r + 0.8; add(g.mis === 5 ? q[0] + [r, -r, 0, 0, r, -r][a] : q[0] + Math.cos(a) * r, g.mis === 5 ? q[1] + [0, 0, r, -r, 0.6, 0.6][a] : q[1] + Math.sin(a) * r); } const a = Math.atan2(q[1] - u.y, q[0] - u.x); add(u.x + Math.cos(a) * bud * 0.97, u.y + Math.sin(a) * bud * 0.97); });
  L.sort((a, b) => b[2] - a[2]);
  return L.slice(0, n);
}
const fqFace = (u, x, y) => { const E = fqFoes(u).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; return E ? Math.atan2(E.y - y, E.x - x) : u.a; };
function fqBestAt(u, x, y, here, blz) {
  let b = {v: 0, t: null};
  for (const t of fqFoes(u)) {
    const S = fqMemo(`S${u.id}|${t.id}|${here ? "h" : x.toFixed(1) + "," + y.toFixed(1)}|${blz ? 1 : 0}`, () => { const o = here ? {} : {pos: [x, y]}; if (blz) o.blz = 1; const q = fqShots(u, t, o); return q ? fqGain(t, q.e.d, {pin: blz ? q.e.any : q.e.pin, burn: q.e.burn}) : 0; });
    if (S > b.v) b = {v: S, t: t.id};
  }
  return b;
}
function fqTopPos(L, u, need) {
  L.sort((a, b) => b.v - a.v);
  const out = [];
  for (const p of L) { if (out.length >= need) break; const a = fqFace(u, p.x, p.y); if (fqNearForm(u, p.x, p.y, a, {}, p.F, p.b)) { p.a = a; out.push(p); } }
  return out;
}
function fqPlans(u) {
  const g = FQ.g, K = fqCan(u), A = K.A, P = [], id = u.id, near = g.act ? 12 : 7;
  if (u.x == null) { const q = fqAILand(u); if (q && (K.land || !g.act)) P.push({v: 4, cmd: {id, k: "land", x: q.x, y: q.y}}); P.push({v: 0, cmd: {id, k: "end"}}); return P; }
  const box = u.in || u.tr, V = o => u.tr ? fqGoalV(u, u.x, u.y) * 0.7 - 0.5 : fqV(u, u.x, u.y, {here: 1, ...o}), v0 = V({dirt: u.dirt}), left = A.seq ? 1 : 2 - A.n, nx = A.seq ? A.seq[A.si + 1] : null, vd = K.dirt ? V({dirt: 1}) : -99;
  const mv = [];
  if (K.adv) {
    const b = fqSpd(u, "adv"), F = fqField(u, b, "adv");
    fqSpots(u, "adv", b, near).forEach(([x, y]) => { const w = fqV(u, x, y), sh = (left > 1 || nx === "shoot" || nx === "blaze") && (K.shoot || nx) ? fqBestAt(u, x, y, 0, nx === "blaze").v : 0, d = left > 1 && K.dirt ? Math.max(0, fqV(u, x, y, {dirt: 1}) - w) : 0; mv.push({x, y, v: w + Math.max(sh, d), w, F, b, sh}); });
  }
  const top = fqTopPos(mv, u, 2), bw = mv.length ? Math.max(...mv.slice(0, 6).map(p => p.w)) : -99, mf = fqMustFly(u);
  if (!mf) P.push({v: v0, cmd: {id, k: "end"}});
  if (A.seq && K.skip) P.push({v: v0 - 0.2, cmd: {id, k: "skip"}});
  top.forEach(p => P.push({v: p.v, mv: 1, sh: p.sh, cmd: {id, k: "move", mode: "adv", x: p.x, y: p.y, a: p.a}}));
  if (K.dirt) P.push({v: vd, cmd: {id, k: "dirt"}});
  const rest = left > 1 && !A.seq ? Math.max(v0, vd, K.adv ? bw : -99) : v0;
  if (K.shoot) {
    fqFoes(u).forEach(t => {
      const S = fqShots(u, t, {});
      if (S) P.push({v: fqGain(t, S.e.d, {pin: S.e.pin, burn: S.e.burn, dis: S.e.dis}) + rest, sho: 1, cmd: {id, k: "shoot", t: t.id}});
      if (K.long) { const Q = fqShots(u, t, {long: 1}); if (Q && (!S || Q.e.d > S.e.d + 0.005)) P.push({v: fqGain(t, Q.e.d, {pin: Q.e.pin, burn: Q.e.burn, dis: Q.e.dis}) + v0, sho: 1, cmd: {id, k: "shoot", t: t.id, long: 1}}); }
    });
  }
  if (K.split) fqFoes(u).forEach(t => { const S = fqShots(u, t, {only: A.left, long: A.sl}); if (S) P.push({v: fqGain(t, S.e.d, {pin: S.e.pin}) + Math.max(v0, rest) + 0.1, cmd: {id, k: "shoot", t: t.id, split: 1}}); });
  if (K.blaze) fqFoes(u).forEach(t => { if (t.pin && !A.seq) return; const S = fqShots(u, t, {blz: 1}); if (S) P.push({v: fqGain(t, S.e.d, {pin: S.e.any}) * (t.done ? 0.8 : 1.1) + rest + (fqFx(u).cf || fqFx(u).epc ? 1 : 0), cmd: {id, k: "blaze", t: t.id}}); });
  if (K.spr) {
    const b = fqSpd(u, "spr"), F = fqField(u, b, "spr");
    fqTopPos(fqSpots(u, "spr", b, near).map(([x, y]) => ({x, y, v: fqV(u, x, y), F, b})), u, 1).forEach(p => P.push({v: p.v, mv: 1, cmd: {id, k: "move", mode: "spr", x: p.x, y: p.y, a: p.a}}));
  }
  if (u.AS && !A.landed) fqFoes(u).forEach(t => {
    const go = (mode, unfl) => {
      const m = fqSpd(u, mode);
      if (fqDist(u, t) > m) return;
      const R = fqReach(u, t, m, mode);
      if (!R) return;
      const ch = mode === "spr" ? 1 : 0, f = fqFx(u), rx = fqReacts(t, u), pre = rx.length ? Math.min(3, rx.some(q => q.k === "con") ? fqShots(t, u, fqReOpt(t, "con")).e.d : 0.3) : 0, e = fqAsEv(u, t, {ch, hz: f.nohz ? 0 : R.hz, nl: ch && R.nl, pre});
      P.push({v: e.v - fqGain(u, pre) * 0.7 + Math.max(fqGoalV(u, t.x, t.y), 0) * 0.8 + v0 * 0.15, asl: 1, cmd: {id, k: "assault", t: t.id, mode, unfl: unfl ? 1 : 0}});
    };
    if (K.chg) go("spr", A.vir && u.pin);
    if (K.adv) go("adv");
  });
  if (K.adv && !A.seq && !box) g.T.forEach(B => {
    if (B.k !== "bld" || fqRectD(B, u.x, u.y) > fqSpd(u, "spr") + 1) return;
    [["adv", 1], ["spr", 0]].forEach(([m, k]) => { if (!K[m]) return; const q = fqGoIn(u, B, fqSpd(u, m), m); if (!q) return; const cx = B.x + B.w / 2, cy = B.y + B.h / 2, w = fqGoalV(u, cx, cy) + (fqGunV(u) > fqMelV(u) * 0.7 ? 1.6 : 0.2) + fqV(u, q.x, q.y, {dirt: 1}) * 0.6 - fqGoalV(u, q.x, q.y) * 0.6 + (g.mis === 2 && B.i === 0 ? 4 : 0) + (k && left > 1 && K.shoot ? fqBestAt(u, q.x, q.y).v * 0.9 : 0); P.push({v: w, mv: 1, cmd: {id, k: "move", mode: m, in: B.id}}); });
  });
  if (u.in) P.forEach(p => { if (p.cmd.k === "end" || p.cmd.k === "shoot") p.v += 1 + (g.mis === 2 && u.in === "b0" ? 5 : 0); });
  if (K.search) P.push({v: rest + 6.5 * (fqHPs(u) > 3 ? 1 : 0.7), cmd: {id, k: "search"}});
  if (K.medic) { const t = fqMedT(u).sort((a, b) => fqWorth(b) / b.n0 - fqWorth(a) / a.n0)[0]; P.push({v: rest + 0.5 * fqWorth(t) / t.n0, cmd: {id, k: "medic", t: t.id}}); }
  if (K.smoke && fqBr(u.side)) fqSmk(u).T.forEach(t => { const k = t === u ? 1 : 0.5, d = Math.max(0, fqV(t, t.x, t.y, {here: 1, dirt: 1}) - fqV(t, t.x, t.y, {here: 1, dirt: t.dirt})); if (d > 0.3) P.push({v: v0 + d * k * 1.2, cmd: {id, k: "smoke", t: t.id}}); });
  if (K.ow) { const m = Math.max(0, ...fqFoes(u).filter(t => t.AS && !t.done && fqDist(t, u) <= t.sp[1] + 1).map(t => fqMP(t, u))); P.push({v: v0 + 0.05 + m * 0.35, cmd: {id, k: "ow"}}); }
  return P;
}
function fqAIFree(u, max) {
  const F = fqField(u, max, "adv"), v0 = fqV(u, u.x, u.y, {here: 1}), L = fqTopPos(fqSpots(u, "adv", max, 8).map(([x, y]) => ({x, y, v: fqV(u, x, y), F, b: max})), u, 1);
  return L.length && L[0].v > v0 + 0.15 ? {x: L[0].x, y: L[0].y, a: L[0].a, v: L[0].v - v0} : null;
}
function fqAILand(u) {
  const g = FQ.g;
  let b = null;
  for (let i = 0; i < 60; i++) { const x = 1.5 + fqRnd() * (g.W - 3), y = 1.5 + fqRnd() * (g.H - 3); if (fqLandOK(u, x, y)) continue; const v = fqGoalV(u, x, y) - Math.min(...fqFoes(u).map(e => Math.hypot(e.x - x, e.y - y)), 40) * 0.25; if (!b || v > b.v) b = {x, y, v}; }
  return b;
}
function fqAIReact(t, u, O, o) {
  const base = -fqAsEv(u, t, o).v, lose = t.done ? 0 : fqBestAt(t, t.x, t.y, 1).v * 0.6 + 0.4;
  let b = null, z = base + 0.2;
  O.forEach(q => {
    let v;
    if (q.k === "ctr") v = -fqAsEv(u, t, {...o, ctr: 1}).v;
    else if (q.k === "eva") { const p = fqNerveP(t); v = p * 0.3 + (1 - p) * base; }
    else { const S = fqShots(t, u, fqReOpt(t, q.k)); v = fqGain(u, S.e.d) - fqAsEv(u, t, {...o, pre: S.e.d}).v + (q.k === "sup" ? S.e.any * 1.2 : 0); }
    v -= lose * (q.k === "ctr" ? 0.8 : 1);
    if (v > z) { z = v; b = q.k; }
  });
  if (fqRnE("r" + t.id) < FQ.g.err[t.side] * 0.6) return null;
  return b;
}
function fqAIOrd(u, p) {
  const g = FQ.g, s = u.side, L = fqOrders(u);
  if (!L.length || !fqBr(s)) return null;
  const f0 = fqFx(u), c = p.cmd, t = c.t && fqU(c.t), spare = g.cp[s] - (g.units.filter(v => v.side === s && v.pin && !v.dead).length > 1 ? 1 : 0);
  let b = null, z = 0;
  L.forEach(o => {
    const d = o.d, f = {...d.fx(o.b)};
    let v = 0;
    if (d.s && t && (c.k === "shoot")) { const q = x => { const S = fqShots(u, t, {long: c.long, fx: x}); return S ? fqGain(t, S.e.d, {pin: S.e.pin}) : 0; }; v = q(f) - q(f0); }
    else if (d.s && p.mv && p.sh) v = p.sh * 0.3;
    else if (d.a && c.k === "assault" && t) { const R = c.mode === "spr" ? fqReach(u, t, fqSpd(u, "spr"), "spr") : null, e = x => { const S = fqMel(u, t, {ch: c.mode === "spr" ? 1 : 0, hz: x.nohz ? 0 : R ? R.hz : 1, fx: x}); return S ? fqGain(t, S.e.d) : 0; }; v = (e(f) - e(f0)) * 1.2 + (f.terr && fqReacts(t, u).length ? 2 : 0) + (f.tfb ? 0.4 : 0); if (f.ptn) v = f.nohz ? v : 0.3; }
    else if (d.bz && c.k === "blaze") v = 1.4;
    else if (d.seq && d.seq[1] === "shoot" && (c.k === "shoot" || (p.mv && p.sh))) v = 1.2 + (c.k === "shoot" ? 0.4 : 0.8);
    else if (d.seq && d.seq[1] === "blaze" && p.mv && !p.sh) v = 1.3;
    else if (d.n === "Energise") v = (fqNum(u.K.Shield) - u.shl) * 0.9;
    else if (d.n === "Infection") v = Math.min(2.5, u.n0 * u.hp - fqHPs(u)) * fqWorth(u) / u.n0 / u.hp * 1.3;
    else if (d.n.startsWith("'Tis")) v = c.k === "shoot" || c.k === "move" || c.k === "assault" ? 1 + (o.b ? 0.5 : 0) : 0;
    v -= o.c * (spare > 3 ? 0.55 : 0.85);
    if (v > z) { z = v; b = o; }
  });
  return b ? {id: u.id, k: "order", i: b.i, b: b.b} : null;
}
function fqAICmd(u) {
  const g = FQ.g, s = u.side;
  if (!fqBr(s)) return null;
  let b = null, z = 0;
  fqCmds(u).forEach(c => {
    const d = c.d, L = fqCmdL(u, c), todo = L.filter(v => !v.done || v === u), hot = v => fqFoes(v).some(t => fqDist(v, t) <= Math.max(fqRange(v), v.sp[1]) + 4);
    let v = 0;
    if (d.fx) v = todo.filter(hot).length * (d.fx.nopin ? 0.4 : 0.9);
    else if (d.dread) v = fqFoes(u).filter(t => !t.pin && !fqVeh(t) && !fqK(t, "Construct") && fqDist(u, t) <= d.dread).reduce((a, t) => a + (1 - fqNerveP(t)) * (t.done ? 0.8 : 1.6), 0);
    else if (d.mark) v = fqPals(u).filter(q => !q.done && fqWpn(q, /Genling|TAG/)).length * 0.6;
    else if (d.fire) { const T = L.map(q => fqBestAt(q, q.x, q.y, 1, d.fire === 2).v).sort((a, b) => b - a); v = d.fire === 1 ? T[0] || 0 : fqSum(T); }
    else if (d.move) v = L.length * 0.6;
    else v = Math.min(L.length, d.max || 9) * 0.9;
    v -= c.c * 0.8;
    if (v > z) { z = v; b = {id: u.id, k: "cmd", i: c.i}; }
  });
  return b;
}
function fqSlip(all) { const n = Math.min(all.length, 6), i = 1 + Math.floor(fqRnE("p") * (n - 1)); return all[i] || all[0]; }
function fqAIPick() {
  const g = FQ.g, s = g.side, err = g.err[s] || 0;
  let all = [];
  if (g.act) all = fqPlans(fqU(g.act.id)).map(p => ({...p, u: fqU(g.act.id), g: p.v}));
  else {
    if (g.ta && (g.cp[s] < 1 || (!fqBr(s) && fqRnE("x") < 0.7))) return {k: "next"};
    fqUndone(s).forEach(u => {
      const P = fqPlans(u), v0 = u.x == null || u.tr ? 0 : fqV(u, u.x, u.y, {here: 1, dirt: u.dirt});
      P.forEach(p => { const t = p.cmd.t && fqU(p.cmd.t); all.push({...p, u, g: p.v - v0 + (t && t.side !== s && !t.done ? fqWorth(t) * 0.06 : 0) - (p.cmd.k === "end" ? 1 : 0) - (p.mv && !p.sh ? 0.8 : 0) + (u.pin ? -0.5 : 0)}); });
    });
    if (g.ta) { const b = all.slice().sort((a, c) => c.g - a.g)[0]; if (!b || b.g < (g.cp[s] > 2 ? 3 : 5)) return {k: "next"}; }
  }
  if (!all.length) return g.act ? {id: g.act.id, k: "end"} : {k: "next"};
  all.sort((a, b) => b.g - a.g);
  let p = all[0];
  if (fqRnE("e") < err && all.length > 1) p = fqSlip(all);
  const u = p.u;
  if (u.x != null && !(p.cmd.unfl)) {
    if (!u.pin) { const o = fqAIOrd(u, p); if (o) return o; }
    if (!u.pin && u.cmd.length && !(g.act && g.act.cmd)) { const c = fqAICmd(u); if (c) return c; }
  }
  return p.cmd;
}
function fqSimSide(L, dif) { const g = FQ.g; g.err = dif.map(d => SK_DIF[d][1]); g.ai = dif.map(d => SK_DIF[d][3]); }
