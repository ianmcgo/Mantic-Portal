const vpMemo = (k, f) => { const h = VP.memo.get(k); if (h !== undefined) return h; const v = f(); VP.memo.set(k, v); return v; };
function vpRaw(a, t) {
  return vpMemo(`R${a.id}|${t.id}`, () => {
    let m = 0, s = 0, r = 0;
    if (a.md) m = vpGain(vpEv(vpMelSpec(a, t, {ch: 1, noout: 1}), t, {mel: 1}), t);
    if (!t.wag || a.side !== t.side) {
      a.W.forEach(w => { const v = vpGain(vpEv(vpShotSpec(a, w, t, {los: 1}), t), t) * (w.reload ? 0.8 : 1); if (v > s) { s = v; r = w.r; } });
      a.S.forEach(q => { const x = {...q, ...(VP_SPX[q.n] || {})}; if (x.d && !x.fx) { const v = vpGain(vpEv(vpShotSpec(a, vpSpec1(a, x, 0), t, {los: 1}), t), t); if (v > s) { s = v; r = x.r; } } });
    }
    return {m, s, r};
  });
}
const vpBr = s => ({e: 0, n: 1, h: 2})[VP.g.dfs ? VP.g.dfs[s] : VP.g.dif] ?? 1;
const vpDone1 = f => f.done && VP.g.phase === "play" ? 0.55 : 1;
function vpPos(u, x, y, a) {
  const g = VP.g, R = g.round || 1, left = Math.max(0, g.maxR - R), foes = vpFoes(u), sp = vpSp(u) || 4;
  let v = 0, near = 99;
  if (g.scn === 1) {
    let best = 0, sum = 0;
    if (!vpA(u, "Worthless")) for (let i = 0; i < g.obj.length; i++) {
      const o = g.obj[i], d = Math.max(0, Math.hypot(o.x - x, o.y - y) - u.r - 0.8), O = vpMemo(`O${i}|${u.id}`, () => {
        let p = 0, f = 0, pc = 0;
        g.units.forEach(w => { if (w === u || !vpOn(w) || w.wag) return; const q = vpRectD(o.x, o.y, w); if (w.side === u.side) { if (q < 0.9 && !w.kd) p += vpEng(w).length ? 0.5 : 1; else if (q < 6) pc += 0.4; } else if (q < 0.9 && !w.kd) f++; });
        return {p, f, pc};
      });
      const val = o.v * (3 + 1.9 * R) * (left ? 1 : 1.35), share = O.p >= 1 ? (O.p >= 2 ? 0.1 : 0.22) : 1 / (1 + O.pc * 0.45), hold = d < 0.05 ? (O.f ? 0.55 : 1) : 0;
      const w = hold ? val * share * hold : val * share * 0.62 * Math.max(0, 1 - d / Math.max(3, sp * 2 * (left + 0.5))) ;
      if (w > best) best = w;
      sum += w * 0.08;
    }
    v += best + sum;
  } else {
    const W = g.units.filter(w => w.wag && !w.dead);
    if (u.side === g.att) { let b = 0; W.forEach(w => { const d = vpRectD(x, y, w); b = Math.max(b, 16 * Math.max(0, 1 - d / Math.max(4, sp * 2 * (left + 1)))); }); v += b; }
    else { let b = 0; W.forEach(w => { const d = vpRectD(x, y, w); b = Math.max(b, 6 * Math.max(0, 1 - d / 9)); }); v += b; }
  }
  const T = [];
  let opp = 0, os = 0;
  for (const f of foes) {
    const d = Math.max(0, Math.hypot(f.x - x, f.y - y) - f.r - u.r), q = vpRaw(f, u), me = vpRaw(u, f);
    if (d < near) near = d;
    const rch = (vpSp(f) || f.sp) * 2;
    if (!f.kd && d < rch) T.push(q.m * vpDone1(f) * (f.fat ? 0.5 : 1));
    if (q.s && d < q.r + f.sp * 0.6) T.push(q.s * 0.7 * vpDone1(f));
    if (me.m && d < sp * 2 * 0.95) opp = Math.max(opp, me.m);
    if (me.s && d < me.r + sp * 0.8) os = Math.max(os, me.s * (d < me.r ? 1 : 0.7));
  }
  T.sort((p, q) => q - p);
  const end = left ? 1 : 0.35;
  v -= ((T[0] || 0) * 0.42 + (T[1] || 0) * 0.28 + (T[2] || 0) * 0.14) * end;
  v += (opp * 0.4 + os * 0.45) * (left ? 1 : 0.2);
  if (near < 99) v -= near * 0.06;
  if (vpInTer(x, y, "dif") && !vpPathf(u)) v -= 0.5;
  if (vpBr(u.side) > 1) { const n = vpMemo(`N${u.id}`, () => vpPals(u)); let c = 0; for (const p of n) if (Math.abs(p.x - x) < 5 && Math.abs(p.y - y) < 5) c++; v += Math.min(3, c) * 0.35; }
  return v;
}
function vpRisk(u, t, k) { if (t.wag || !t.md || (t.fat && t.done)) return 0; return vpGain(vpEv(vpMelSpec(t, u, {ret: 1}), u, {mel: 1}), u) * Math.max(0, 1 - k) * 0.85; }
function vpTogAI(u, L, cost, ev, base, spare) {
  let best = {ab: [], add: 0, v: base}, p = VP.g.pw[u.side] - spare;
  if (vpBr(u.side) < 1) return best;
  const tryIt = (ab, add) => { const c = vpCost2(u, ab, cost) + add; if (c > p) return; const v = ev(ab, add) - c * 1.7; if (v > best.v + 0.3) best = {ab, add, v}; };
  tryIt([], 1);
  L.forEach(n => { tryIt([n], 0); if (n !== "Frenzy") tryIt([n], 1); });
  if (L.length > 1) L.forEach((n, i) => L.slice(i + 1).forEach(m => tryIt([n, m], 0)));
  return best;
}
function vpPlans(u) {
  const g = VP.g, K = vpCan(u), A = K.A, P = [], add = (v, cmd, x) => P.push({v, cmd: {id: u.id, ...cmd}, ...x}), here = vpOn(u) ? vpPos(u, u.x, u.y, u.a) : 0, sp = vpSp(u), fo = K.fo, tax = fo ? 2.3 : 0, two = K.sh && !A.n && !A.fs && !A.her, foes = vpFoesW(u);
  add(here, {k: "end"});
  if (u.kd) { if (K.stand) add(here + 3 + vpWorth(u) * 0.12 - tax, {k: "stand"}); return P; }
  if (K.eng || (K.melee && K.touch.some(t => t.wag || t.kd))) {
    if (K.melee) K.touch.forEach(t => { const S = vpMelSpec(u, t, {}), e = vpEv(S, t, {mel: 1}); add(here + vpGain(e, t) * 1.15 - vpRisk(u, t, e.k + e.d) * (t.done ? 0.6 : 1) - tax + (two ? 0.4 : 0), {k: "melee", t: t.id}, {atk: 1}); });
    if (K.brk) {
      const E = vpEng(u); let hurt = 0;
      E.forEach(e => { if (!vpRear(u, e)) hurt += vpGain(vpEv(vpMelSpec(e, u, {brk: 1}), u, {mel: 1}), u); });
      const F = vpField(u, sp * 2, E.map(e => e.id)); let b = null, bv = -1e9;
      for (let i = 0; i < 16; i++) for (const q of [1, 0.6]) { const x = u.x + Math.cos(i * Math.PI / 8) * sp * 2 * q, y = u.y + Math.sin(i * Math.PI / 8) * sp * 2 * q; if (x < 0.6 || y < 0.6 || x > 35.4 || y > 35.4 || vpCostAt(F, x, y) > sp * 2) continue; const a = u.a, v = vpPos(u, x, y, a); if (v > bv && vpFits(u, x, y, a)) { bv = v; b = {x, y, a}; } }
      if (b) add(bv - hurt * 1.1 - 1.5, {k: "break", ...b});
    }
    if (K.brace && K.eng) add(here + 0.4, {k: "brace"});
    if (K.eng) return P;
  }
  const spots = K.walk ? vpSpread(u, sp, 9) : [], far = K.run ? vpSpread(u, sp * K.runR, 9) : [];
  spots.forEach(p => add(p.v - tax, {k: "walk", x: p.x, y: p.y, a: p.a}));
  far.forEach(p => add(p.v, {k: "run", x: p.x, y: p.y, a: p.a}));
  if (K.run) foes.forEach(t => {
    if (vpHyp(u, t) > sp * K.runR + 4) return;
    const s = vpGoTo(u, t, sp * K.runR); if (!s) return;
    const los = vpLos(u, t, null, null, Math.atan2(t.y - u.y, t.x - u.x)), rear = vpRear(u, t);
    if (!los) { if (!t.wag) add(vpPos(u, s.x, s.y, s.a) * 0.6 - 1, {k: "charge", t: t.id}); return; }
    const e = vpEv(vpMelSpec(u, t, {ch: 1, hz: s.hz, rear}), t, {mel: 1}), kd = e.k + e.d, o = {x: u.x, y: u.y};
    let pos = vpPos(u, s.x, s.y, s.a);
    if (!t.wag) pos += Math.max(0, vpRaw(t, u).m) * 0.3 * kd;
    const tie = t.wag ? 0 : (1 - kd) * (t.done ? 0.5 : 1.6) + (vpRaw(t, u).s > 2 ? 1.5 : 0);
    add(pos + vpGain(e, t) * 1.18 - vpRisk(u, t, kd) + tie, {k: "charge", t: t.id}, {atk: 1});
  });
  if (K.shoot) {
    const G = vpGuns(u).filter(w => !w.ab || g.pw[u.side] > w.cost);
    G.forEach(w => {
      const long = w.reload || w.long, T = foes.filter(t => vpHyp(u, t) < w.r + sp + 3 && (vpEng(t).length === 0 || t.wag)), pc = (w.cost || 0) * 1.6;
      const val = (t, x, y, a, half) => vpGain(vpEv(vpShotSpec(u, w, t, {x, y, los: vpLos(u, t, x, y, a), half}), t), t) * (w.pull ? 0.7 : 1);
      T.forEach(t => {
        const a = Math.atan2(t.y - u.y, t.x - u.x), ok = vpShotOK(u, w, t, {a: vpFront(u, t, u.x, u.y, u.a) ? u.a : a});
        if (!ok) return;
        if (long && K.lo) add(here + val(t, u.x, u.y, u.a) - pc, {k: "shoot", w: w.i, t: t.id}, {atk: 1});
        if (!w.long && vpFront(u, t, u.x, u.y, u.a) && vpShotOK(u, w, t)) { const re = two && !w.reload ? Math.max(0, Math.max(0, ...spots.map(p => p.v)) - here) * 0.9 : 0; add(here + val(t, u.x, u.y, u.a, w.reload ? 1 : 0) + re - tax - pc, {k: "shoot", w: w.i, t: t.id, half: w.reload ? 1 : 0}, {atk: 1}); }
      });
      if (two && K.walk && !w.long && T.length) spots.concat(vpAim(u, w, T, sp)).slice(0, 14).forEach(p => {
        let b = 0; T.forEach(t => { const a = Math.atan2(t.y - p.y, t.x - p.x); if (vpShotOK(u, w, t, {x: p.x, y: p.y, a})) { const v = val(t, p.x, p.y, a, w.reload ? 1 : 0); if (v > b) { b = v; p.b = a; } } });
        if (b && vpFits(u, p.x, p.y, p.b)) add(p.v + b * 0.97 - pc, {k: "walk", x: p.x, y: p.y, a: p.b});
      });
    });
  }
  if (K.cast) u.S.forEach(s0q => {
    const s = vpSpell(u, s0q.n);
    if (!vpSpOK(s.n) || (A.sp || []).filter(n => n === s.n).length >= (A.cack ? 2 : 1)) return;
    const can = l => l ? K.lo : K.sh || (fo && !A.u.includes("cast"));
    for (const b of s.b ? [0, 1] : [0]) {
      if (b && !vpCanPay(u.side, vpBCost(s))) continue;
      const lg = vpSpLong(s, b), c = {k: "cast", s: s.n, b}, pay = (b ? vpBCost(s) : 0) * 1.5 + tax;
      if (!can(lg)) continue;
      if (s.self) {
        const v = s.self === "shield" ? vpThreat(u) * 0.12 - 0.4 : s.self === "raise" ? 4 : s.self === "god" ? vpMine(u, 6, v => v !== u && v.fat).length * 1.5 - 3 : s.self === "wave" ? vpTheirs(u, 3).length * 1.2 - 2.5 : 0;
        if (v > 0 && !u.eff.stealth) add(here + v - pay, c, {atk: 1});
        continue;
      }
      if (s.heal || s.pal) { vpSpT(u, s, b).forEach(t => add(here + (s.heal ? Math.min(t.wd, 3 * (b ? 0.5 : 0.375)) * vpWorth(t) / t.wn * 0.7 : t.done ? 0.3 : 1.2) - pay, {...c, t: t.id}, {atk: 1})); continue; }
      const w = s.d ? vpSpec1(u, s, b) : null, val = (t, x, y, a) => {
        if (s.n === "Riptide") return vpSum(vpEng(t).map(e => vpRaw(e, t).m * 0.8)) + 1;
        if (!s.d) return vpWorth(t) / t.wn * 0.6;
        const S = vpShotSpec(u, w, t, {x, y, los: vpLos(u, t, x, y, a) || 1}), e = vpEv(S, t, {nowd: s.fx ? 1 : 0});
        if (s.fx === "kd") return t.kd ? 0 : e.any * (2 + vpWorth(t) * 0.12) * (t.done ? 0.5 : 1);
        if (s.fx === "fat") return t.fat ? 0 : e.any * (1.6 + vpWorth(t) * 0.09) * (t.done ? 0.8 : 1);
        if (s.fx === "push") return e.any * 1.1 + (g.obj.some(o => vpRectD(o.x, o.y, t) < 0.9) ? e.any * 7 : 0);
        let v = vpGain(e, t);
        if (w.area) VP.g.units.forEach(q => { if (q !== t && vpOn(q) && !q.wag && vpRectD(t.x, t.y, q) < 2 + t.r) v += (q.side === u.side ? -1 : 1) * vpRaw(u, q).s * 0.4; });
        return v;
      };
      const T = foes.filter(t => vpHyp(u, t) < s.r + sp + 3);
      T.forEach(t => {
        const a = Math.atan2(t.y - u.y, t.x - u.x), free = lg || b || vpA(u, "All-seeing");
        if (vpSpT(u, s, b, [], {a: free && !vpFront(u, t, u.x, u.y, u.a) ? a : u.a}).includes(t)) { const re = two && !lg ? Math.max(0, Math.max(0, ...spots.map(p => p.v)) - here) * 0.9 : 0; add(here + val(t, u.x, u.y, u.a) + re - pay, {...c, t: t.id}, {atk: 1}); }
      });
      if (two && K.walk && !lg && T.length) spots.concat(vpAim(u, s, T, sp)).slice(0, 14).forEach(p => {
        let bb = 0, ba = 0; T.forEach(t => { const a = Math.atan2(t.y - p.y, t.x - p.x); if (vpSpT(u, s, b, [], {x: p.x, y: p.y, a}).includes(t)) { const v = val(t, p.x, p.y, a); if (v > bb) { bb = v; ba = a; } } });
        if (bb && vpFits(u, p.x, p.y, ba)) add(p.v + bb * 0.97 - pay, {k: "walk", x: p.x, y: p.y, a: ba});
      });
    }
  });
  if (K.brace) add(here + 0.15 + vpThreat(u) * 0.07 - tax, {k: "brace"});
  return P;
}
function vpAim(u, w, T, sp) {
  const F = vpField(u, sp), L = [];
  T.slice().sort((a, b) => vpRaw(u, b).s - vpRaw(u, a).s).slice(0, 3).forEach(t => {
    const b = Math.atan2(u.y - t.y, u.x - t.x), d = Math.min(w.r - 0.3 + t.r + u.r, vpHyp(u, t));
    for (const o of [0, 0.35, -0.35]) { const x = t.x + Math.cos(b + o) * d, y = t.y + Math.sin(b + o) * d; if (x < 0.6 || y < 0.6 || x > 35.4 || y > 35.4 || vpCostAt(F, x, y) > sp) continue; const a = b + o + Math.PI; if (vpFits(u, x, y, a)) L.push({x, y, a, v: vpPos(u, x, y, a)}); }
  });
  return L;
}
function vpGrpPlans(s) {
  const g = VP.g, out = [];
  if (g.act || g.ta || g.pw[s] < 1 || vpBr(s) < 1) return out;
  vpUndone(s).filter(vpGrpFit).forEach(L => {
    const kinds = vpGrpKinds(L).filter(k => (VP_GK[k].as || k) === "assault");
    if (!kinds.length) return;
    const k = kinds.includes("tide") ? "tide" : kinds.find(x => x !== "assault") || "assault", M = vpGrpM(L, k);
    vpFoesW(L).forEach(t => {
      if (vpHyp(L, t) > vpSp(L) * 2 + 4 || !(vpTouch(L, t) || vpGoTo(L, t, vpSp(L) * 2))) return;
      const Q = M.filter(v => vpTouch(v, t) || vpGoTo(v, t, vpSp(v) * 2)).map(v => ({v, r: vpRaw(v, t).m})).sort((a, b) => b.r - a.r).slice(0, 2);
      if (!Q.length) return;
      const R = [L].concat(Q.map(q => q.v)); let miss = 1, solo = 0, risk = 0, w = 0;
      R.forEach((v, i) => { const S = vpMelSpec(v, t, {ch: 1}); if (!vpOut(v, t, {})) S.n++; if (v.mob) S.arm = Math.min(8, S.arm + R.length); const e = vpEv(S, t, {mel: 1}); miss *= 1 - e.k - e.d * 0.6; w += e.w; if (!i) risk = vpRisk(v, t, e.k + e.d); solo = Math.max(solo, vpGain(e, t)); });
      const gain = (t.wag ? Math.min(w, t.wn - t.wd) * VP_VPV : (1 - miss) * vpWorth(t)) * 1.05, base = vpSum(R.map(v => vpPos(v, v.x, v.y, v.a))) * 0.25;
      out.push({v: gain - risk * 1.4 - 3.4 - (R.length - 1) * 1.1, cmd: {k: "group", g: k, ids: R.map(v => v.id), t: t.id}, atk: 1, base, u: L});
    });
  });
  return out;
}
function vpRnE(k) { const g = VP.g; return pcErrH(`${g.eSeed}|${g.round}|${g.n}|${g.side}|${g.act ? g.act.id + g.act.u.length : ""}|${k}`); }
function vpSlip(all) {
  const best = all[0], L = all.filter((p, i) => i && (p.u !== best.u || p.cmd.k !== best.cmd.k || p.cmd.t !== best.cmd.t) && p.g < best.g - 0.8);
  if (!L.length) return all[Math.min(all.length - 1, 1 + Math.floor(vpRnE("p") * 8))];
  return L[Math.floor(vpRnE("p") * Math.min(L.length, 30))];
}
function vpSee(s) {
  const g = VP.g;
  let v = 0;
  g.units.forEach(u => {
    if (u.wag) return;
    const k = u.side === s ? 1 : -1;
    if (u.dead) { v -= k * vpWorth(u); return; }
    if (u.x == null) return;
    v -= k * vpWorth(u) * (0.4 * u.wd / u.wn + (u.kd ? 0.16 : 0) + (u.fat ? 0.05 : 0));
    v += k * vpPos(u, u.x, u.y, u.a) * 0.4;
  });
  if (g.scn === 2) v += (g.att === s ? 1 : -1) * g.vp[g.att] * 6;
  if (g.over) v += g.over.w === s ? 60 : g.over.w < 0 ? 0 : -60;
  return v + g.pw[s] * 0.7 - g.pw[1 - s] * 0.7;
}
function vpLookPick(all, s) {
  const seen = new Set(), C = [], cap = VP.g.act ? 4 : 7, t0 = performance.now();
  for (const p of all) { const k = `${p.u && p.u.id}|${p.cmd.k}|${p.cmd.t || ""}`; if (seen.has(k)) continue; seen.add(k); C.push({p, v: 0, n: 0, cmd: p.cmd.k === "group" ? p.cmd : vpArm(p.cmd, p.u)}); if (C.length >= cap) break; }
  if (C.length < 2) return all[0];
  const keep = {g: VP.g, memo: VP.memo, rq: VP.rq, auto: VP.auto, fast: VP.fast, nosave: VP.nosave, fx: VP.fx, way: VP.way}, src = JSON.stringify({...VP.g, log: []}), sd = Math.floor(vpRnE("s") * 1e9);
  Object.assign(VP, {look: 1, auto: true, fast: true, nosave: true});
  try {
    for (let i = 0; i < 6 && (i < 2 || performance.now() - t0 < 700); i++) for (const c of C) {
      const g = VP.g = JSON.parse(src), tn = g.tn || 0, rd = g.round;
      g.rs = (sd + i * 7907) >>> 0; g.err = [0.1, 0.1]; g.dfs = ["n", "n"];
      VP.memo = new Map(); VP.rq = [];
      const G = vpMain();
      let v, first = 1;
      for (let k = 0; k < 500; k++) {
        const r = G.next(v); v = undefined;
        if (r.done) break;
        const y = r.value;
        if (y.k === "ask") v = typeof y.ai === "function" ? y.ai() : y.ai;
        else if (y.k === "turn") { if (first) { first = 0; v = c.cmd; } else if (!g.act && ((g.tn || 0) - tn >= 2 || g.round !== rd)) break; else v = vpAIPick(); }
      }
      c.v += vpSee(s); c.n++;
    }
  } catch (e) { C.forEach(c => { c.n = 0; }); } finally { Object.assign(VP, keep, {look: 0}); }
  if (!C[0].n) return all[0];
  const b0 = C[0].p.g;
  return C.reduce((a, b) => b.v / b.n + (b.p.g - b0) * 0.5 > a.v / a.n + (a.p.g - b0) * 0.5 ? b : a).p;
}
function vpAIPick() {
  const g = VP.g, s = g.side, err = g.err[s] || 0;
  let all = [];
  if (g.act) {
    const u = vpU(g.act.id);
    if (g.act.grp && g.act.grp.k === "def") return {id: u.id, k: "brace"};
    all = vpPlans(u).map(p => ({...p, u, g: p.v}));
  } else {
    const L = vpUndone(s);
    if (L.length) {
      L.forEach(u => {
        const P = vpPlans(u), here = vpPos(u, u.x, u.y, u.a), thr = Math.max(0, vpThreat(u)) * 0.12;
        P.forEach(p => { const t = p.cmd.t && vpU(p.cmd.t); all.push({...p, u, g: p.v - here + (p.cmd.k !== "end" ? thr : 0) + (p.atk && t && t.side !== s && !t.done ? vpWorth(t) * 0.05 : 0) - (p.atk ? 0 : vpWorth(u) * 0.02)}); });
      });
      vpGrpPlans(s).forEach(p => all.push({...p, g: p.v}));
      if (g.ta) { const b = all.filter(p => p.cmd.k !== "group").sort((a, c) => c.g - a.g)[0]; if (!b || vpBr(s) < 1 || b.g < (g.pw[s] > 2 ? 3.5 : 6)) return {k: "next"}; }
    } else {
      if (g.ta) return {k: "next"};
      vpHeroes(s).forEach(u => { const here = vpPos(u, u.x, u.y, u.a); vpPlans(u).forEach(p => { if (p.cmd.k !== "end") all.push({...p, u, g: p.v - here - 2.6}); }); });
      all = all.filter(p => p.g > 0.8);
      if (!all.length) return {k: "finish"};
    }
  }
  if (!all.length) return g.act ? {id: g.act.id, k: "end"} : g.ta ? {k: "next"} : {k: "finish"};
  all.sort((a, b) => b.g - a.g);
  let p = all[0];
  if (vpRnE("e") < err && all.length > 1) p = vpSlip(all);
  else if (vpBr(s) > 1 && !VP.look && !VP.nolook) p = vpLookPick(all, s);
  const u = p.u;
  if (p.cmd.k !== "group" && vpBr(s) && (!g.act || !g.act.grp) && !(u.done && !g.act) && !g.ta) {
    const q = vpAbs1(u).map(x => { let t = null, v; if (x.T) { v = -9; x.T.forEach(k => { const w = x.d.ai(u, k); if (w > v) { v = w; t = k.id; } }); } else v = x.d.ai(u); return {x, t, v: v - (x.c > g.pw[s] - 1 ? 0.4 : 0)}; }).filter(q => q.v > 0.5).sort((a, b) => b.v - a.v)[0];
    if (q && !(q.x.d.long && p.g > q.v) && !(q.x.d.short && vpCan(u).fo)) return {id: u.id, k: "ab", n: q.x.n, t: q.t};
  }
  return vpArm(p.cmd, u);
}
function vpArm(c, u) {
  const t = c.t ? vpU(c.t) : null, g = VP.g, spare = vpUndone(u.side).length > 3 ? 1 : 0;
  if (!t) return c;
  if (c.k === "melee" || c.k === "charge") {
    const s = c.k === "charge" ? vpGoTo(u, t, vpSp(u) * 2) : null, o = s ? {ch: 1, hz: s.hz, rear: vpRear(u, t)} : {}, ev = (ab, add) => vpGain(vpEv(vpMelSpec(u, t, {...o, ab, add}), t, {mel: 1}), t) - (ab.includes("Wild Attack") ? 2 : 0) + (ab.includes("Defensive Slam") ? vpRisk(u, t, 0.4) : 0);
    const b = vpTogAI(u, vpMTog(u, t).filter(n => n !== "Head Swing"), VP_TC, ev, ev([], 0), spare);
    return {...c, ab: b.ab, add: b.add};
  }
  if (c.k === "shoot") {
    const w = vpGun(u, c.w), ev = (ab, add) => vpGain(vpEv(vpShotSpec(u, w, t, {ab, add, half: c.half}), t), t) + (ab.includes("Gun Smoke") ? vpThreat(u) * 0.1 : 0);
    const b = vpTogAI(u, vpRTog(u, w).filter(n => n !== "Go Long" && n !== "Leaping Firebolt"), VP_TC, ev, ev([], 0), spare);
    return {...c, ab: b.ab, add: b.add};
  }
  if (c.k === "cast") {
    const s = vpSpell(u, c.s);
    if (!s.d) return c;
    const w = vpSpec1(u, s, c.b), k = s.fx ? x => x.any * 6 : x => vpGain(x, t), ev = (ab, add) => k(vpEv(vpShotSpec(u, w, t, {ab, add}), t, {nowd: s.fx ? 1 : 0}));
    const b = vpTogAI(u, vpSTog(u, s).filter(n => n === "Famulus" || n === "Kthorlaq's Hand"), {...VP_TC, Famulus: 2}, ev, ev([], 0), spare);
    return {...c, ab: b.ab, add: b.add};
  }
  return c;
}
