function bpLine(s) {
  const g = BP.g, L = bpSide(s).filter(u => u.loc === "b"), by = r => L.filter(u => u.role === r).sort((a, b) => b.c - a.c), pick = [], sg = bpSgn(s);
  [["Striker", 2], ["Jack", 2], ["Guard", 2]].forEach(([r, n]) => pick.push(...by(r).slice(0, n)));
  L.filter(u => !pick.includes(u)).sort((a, b) => b.c - a.c).forEach(u => { if (pick.length < 6) pick.push(u); });
  const spots = {Guard: [[-2, 1], [2, 1], [0, 1], [-1, 1.5], [1, 1.5], [-3, 1.5]], Jack: [[-4, 1], [4, 1], [0, 2], [-2, 3], [2, 3], [3, 1.5]], Striker: [[-1, 2.5], [1, 2.5], [0, 4], [-3, 3.5], [3, 3.5], [-1, 4.5]]};
  pick.slice(0, 6).forEach(u => { const q = spots[u.role].map(([c, r]) => bpAt(c * sg, r * sg)).find(h => h >= 0 && bpClear(h)); if (q != null) { bpPut(u, q); u.f = sg > 0 ? 3 : 0; } });
  bpDirty();
}
function bpDepOK(u, h) { const c = BP_C[h]; return c.r * bpSgn(u.side) >= 1 && bpClear(h); }

const bpLeft = u => { const g = BP.g, max = bpTeamT(u.side) === "rebs" ? 1 : 2; return Math.min(g.tok, Math.max(0, max - u.tk) + (bpCapOK(u) ? 1 : 0)) + (bpCards(u).length ? 1 : 0); };
function bpShot(u, h, mv) { const q = bpStrikeAt(u, h, mv); return q && q.n > 0 ? q : null; }
function bpWorth(pts, s) { const g = BP.g, lead = s ? -g.score : g.score; return lead + pts >= 7 ? pts + 4 : lead < 0 && lead + pts >= 0 ? pts + 0.4 : pts; }
function bpNext(u, h) {
  return bpMemo(`N${u.id}|${h}`, () => {
    const s = u.side, R = {v1: 0, v2: 0};
    if (!bpHand(u)) return R;
    const out = bpThreat(u, h), ev = out ? bpGe(bpEvN(u, h), u.s[1], 1) : 1;
    bpZones(s).forEach(z => z.L.forEach(c => {
      if (c !== h && !bpClear(c) && BP.g.occ[c] !== u.id) return;
      const d = bpD(h, c), q = bpShot(u, c, d > 0);
      if (!q) return;
      const w = bpWorth(q.pts, s), v = q.p * w - (1 - q.p) * 0.6;
      if (d <= u.m) R.v1 = Math.max(R.v1, v * (d ? ev : 1));
      else if (d <= u.m + 1) R.v1 = Math.max(R.v1, v * ev * bpGe(bpDaN(u, h), u.s[2], 1) * 0.95);
      if (d <= u.m * 2) R.v2 = Math.max(R.v2, (bpShot(u, c, 0).p * w - 0.2) * ev * 0.9);
      else if (d <= u.m * 3 - 1) R.v2 = Math.max(R.v2, v * ev * 0.75);
    }));
    return R;
  });
}
function bpHold(u, h) {
  return bpMemo(`K${u.id}|${h}`, () => {
    let safe = 1;
    BP.g.units.forEach(v => { if (v.side === u.side || !bpUp(v)) return; const d = bpD(v.h, h); if (d <= v.m + 1) safe *= d <= 2 ? 0.7 : 0.82; });
    const n = bpNext(u, h), z = Math.min(...bpZones(u.side).map(q => bpD(h, q.k)));
    return 0.7 * (0.25 + Math.max(0.2, safe) * (0.45 * Math.max(n.v1, 0.7 * n.v2) + 0.3) - z * 0.012);
  });
}
function bpAfter(u, h, left) { const n = bpNext(u, h), H = bpHold(u, h); return Math.max(H, left >= 1 ? n.v1 : 0, left >= 2 ? n.v2 : 0); }
function bpPos(u, h) {
  const g = BP.g, s = u.side, car = g.ball.u && bpU(g.ball.u);
  let v = 0;
  if (car && car.side !== s && bpOn(car)) { const d = bpD(h, car.h); v += d === 1 ? 0.22 : 0.16 - d * 0.012; const z = BP_ZN.filter(q => q.s === bpSgn(s)); z.forEach(q => { if (bpD(car.h, q.k) <= car.m + 4 && BP_C[h].z === q.i + 1) v += 0.03 * q.p; }); }
  else if (car && bpOn(car)) {
    if (bpHand(u)) { const q = bpNext(u, h); v += 0.1 * Math.max(q.v1, 0.6 * q.v2); if (bpD(h, car.h) <= 6 && bpLos(car.h, null, h, [u.id])) v += 0.05; }
    else BP.g.units.forEach(e => { if (e.side !== s && bpUp(e) && bpD(h, e.h) === 1) v += 0.05; });
  } else { const b = g.ball.h != null ? g.ball.h : BP_LOGO[2]; v += 0.14 - bpD(h, b) * 0.012; }
  v += 0.03 * bpThreat(u, h) * (u.role === "Striker" ? 2 : 1);
  if (BP_EA[-bpSgn(s)].includes(h)) v -= 1;
  if (BP_EA[bpSgn(s)].includes(h) && bpSide(s).some(q => q.loc !== "p" && q.loc !== "x")) v -= 0.12;
  return v;
}
function bpFaceAt(u, h) {
  const g = BP.g, s = u.side, car = g.ball.u && bpU(g.ball.u), z = BP_C[h].z && BP_ZN[BP_C[h].z - 1];
  if (bpHas(u) && z && z.s === -bpSgn(s) && h !== z.k) return bpDirTo(h, z.k);
  if (car && car !== u && bpOn(car) && (car.side !== s || bpHand(u)) && car.h !== h) return bpDirTo(h, car.h);
  if (g.ball.h != null && g.ball.h !== h) return bpDirTo(h, g.ball.h);
  const E = bpPitch(1 - s).filter(v => v.h !== h).sort((a, b) => bpD(a.h, h) - bpD(b.h, h))[0];
  return E ? bpDirTo(h, E.h) : bpSgn(s) > 0 ? 3 : 0;
}
function bpBallPlan(s, out) {
  const g = BP.g, car = g.ball.u && bpU(g.ball.u);
  if (car && car.side === s && bpUp(car)) {
    const L = bpLeft(car), K = bpKinds(car), fr = !!g.fr, hold = bpHold(car, car.h);
    if (K.includes("throw")) {
      const R = bpReach(car, 0), seen = [[car.h, {p: 1}]].concat([...R].filter(([h]) => h !== car.h && BP_C[h].z));
      seen.forEach(([h, w]) => { const q = bpShot(car, h, h !== car.h || !bpFront(h, car.f, BP_ZN[(BP_C[h].z || 1) - 1].k)); if (!q) return; const W = bpWorth(q.pts, s); out.push({v: w.p * (q.p * W - (1 - q.p) * 0.6) - (1 - w.p) * 0.8, end: 1, need: 1, c: {k: "throw", id: car.id, h, zone: q.z.i}}); });
      const left2 = fr ? 9 : g.tok - 1;
      bpPitch(s).forEach(v => {
        if (v === car || !bpHand(v) || v.pr) return;
        const l2 = Math.min(bpLeft(v), Math.max(0, left2)), af = bpAfter(v, v.h, l2);
        let b = null;
        [[car.h, {p: 1}]].concat([...R].filter(([h, w]) => w.p > 0.95 && h !== car.h)).forEach(([h, w]) => { const q = bpPassAt(car, h, v, h !== car.h || !bpFront(h, car.f, v.h)); if (q && (!b || q.p * w.p > b.p)) b = {p: q.p * w.p, h}; });
        if (b) out.push({v: b.p * af - (1 - b.p) * 0.7 - 0.02, need: 1 + (af > bpHold(v, v.h) ? 1 : 0), c: {k: "throw", id: car.id, h: b.h, t: v.id}});
      });
    }
    if (K.includes("run")) {
      const go = (R, sp) => { let b = null; R.forEach((w, h) => { if (h === car.h) return; const v = w.p * bpAfter(car, h, fr ? L : L - 1) - (1 - w.p) * 0.8 - 0.01 - w.st * 0.001; if (!b || v > b.v) b = {v, h, w}; }); if (b) out.push({v: b.v, ref: hold, need: L - 1 >= 1 ? 2 : 1, c: {k: "run", id: car.id, h: b.h, sp, f: sp ? null : bpFaceAt(car, b.h)}}); };
      go(bpReach(car, 0), 0); go(bpReach(car, 1), 1);
    }
    return hold;
  }
  if (g.ball.h != null) {
    bpSide(s).forEach(u => {
      if (!bpHand(u) || !bpKinds(u).includes("run")) return;
      for (const sp of [0, 1]) {
        const w = bpReach(u, sp).get(g.ball.h);
        if (!w) continue;
        const pk = bpGe(bpPkN(u, g.ball.h, sp) + (g.cd[s] ? 1 : 0), u.s[3], 1), L = bpLeft(u) - 1, two = bpGe(bpPkN(u, g.ball.h, sp), u.s[3], 2);
        const af = Math.max(bpAfter(u, g.ball.h, L), 0.45), p = w.p * pk;
        out.push({v: p * af + w.p * two * 0.25 * bpNext(u, g.ball.h).v1 - (1 - p) * 0.35 - sp * 0.01, need: L >= 1 ? 2 : 1, c: {k: "run", id: u.id, h: g.ball.h, sp, f: sp ? null : bpFaceAt({...u, id: "x"}, g.ball.h)}});
      }
    });
    return 0;
  }
  return 0;
}
function bpAiHits(s, out) {
  const g = BP.g, car = g.ball.u && bpU(g.ball.u), mine = car && car.side === s ? car : null;
  bpSide(s).forEach(u => {
    const K = bpKinds(u);
    if (!K.includes("slam") && !K.includes("steal")) return;
    if (bpHas(u)) return;
    bpPitch(1 - s).forEach(t => {
      if (u.h != null && bpD(u.h, t.h) > u.m + 2) return;
      const has = bpHas(t), w = Math.min(2.2, 0.5 + t.c / 160);
      if (K.includes("slam")) {
        const b = bpBestHit(u, t, "slam", 0);
        if (b && b.w.p > 0.55) {
          const hp = bpHurtP(u, b.w.h, t, b.F), foul = t.pr || b.snk, tw = mine && (bpThr(t, mine.h) || bpD(t.h, mine.h) <= 2) ? 0.35 : 0, R = b.F.R;
          if (!(foul && bpA(u, "Honourable"))) out.push({v: b.w.p * (hp * 0.62 * w + (t.pr ? 0 : R.d * (has ? 1 : 0.13) + R.w * (tw + (has ? 0.12 : 0.03))) - R.l * 0.05 - (t.pr ? 0 : R.ld * 0.4 * (0.5 + u.c / 160))) - (1 - b.w.p) * 0.35 - (foul ? 0.3 : 0), c: {k: "slam", id: u.id, t: t.id, h: b.w.h}});
        }
      }
      if (K.includes("steal") && has && !t.pr) {
        const b = bpBestHit(u, t, "steal", 0);
        if (b && b.w.p > 0.4) { const R = b.F.R, L = bpLeft(u) - 1; out.push({v: b.w.p * (R.w * 0.55 + R.d * (0.5 + 0.8 * bpAfter({...u}, b.w.h, L)) - R.ld * 0.1) - (1 - b.w.p) * 0.3, c: {k: "steal", id: u.id, t: t.id, h: b.w.h}}); }
      }
    });
  });
}
function bpAiMove(s, out) {
  const g = BP.g, n = bpPitch(s).length;
  bpSide(s).forEach(u => {
    const K = bpKinds(u);
    if (K.includes("stand")) { const p = bpGe(bpBase(u, u.h) + bpRB(u, 1) + bpThreat(u, u.h) + (bpA(u, "Won't Stay Down") ? 1 : 0), u.s[1], 1); out.push({v: p * 0.3, c: {k: "stand", id: u.id}}); return; }
    if (!K.includes("run") || bpHas(u)) return;
    if (u.loc === "b") {
      if (n >= 6 || bpHas(u)) return;
      let b = null;
      for (const sp of [0, 1]) bpReach(u, sp).forEach((w, h) => { if (w.p < 0.99 || h === g.ball.h || BP_EA[bpSgn(s)].includes(h)) return; const v = bpPos(u, h) + 0.3 - sp * 0.02; if (!b || v > b.v) b = {v, h, sp}; });
      if (b) out.push({v: Math.max(0.12, b.v), c: {k: "run", id: u.id, h: b.h, sp: b.sp, f: b.sp ? null : bpFaceAt(u, b.h)}});
      return;
    }
    if (u.tk > 0) return;
    const here = bpPos(u, u.h);
    let b = null;
    bpReach(u, 0).forEach((w, h) => { if (w.p < 0.99 || h === g.ball.h) return; const v = bpPos(u, h) - here - 0.02; if (!b || v > b.v) b = {v, h}; });
    if (b && b.v > 0.02) out.push({v: b.v, c: {k: "run", id: u.id, h: b.h, f: bpFaceAt(u, b.h)}});
  });
}
function bpAiCard(s) {
  const g = BP.g, H = g.hand[s];
  for (let i = 0; i < H.length; i++) {
    const c = H[i];
    if (c === "die" || c === "fan" || c === "tok") return {k: "play", i};
    if (c === "heal") { const t = bpSide(s).filter(u => "123".includes(u.loc)).sort((a, b) => b.loc - a.loc || b.c - a.c)[0]; if (t) return {k: "play", i, t: t.id}; }
    if (c === "jinx" && !g.jinx) { const t = g.ball.u && bpU(g.ball.u).side !== s ? bpU(g.ball.u) : null; if (t) return {k: "play", i, t: t.id}; }
  }
  return null;
}
function bpSlack(s) { const e = BP.g.err[s]; return e > 0 && bpRnd() < e; }
function bpAiPick(s) {
  const g = BP.g, t0 = [], ball = [], other = [];
  if (g.fr) {
    const u = bpU(g.fr.id), K = bpKinds(u), L = [];
    if (bpHas(u)) { const h = bpBallPlan(s, L); const b = L.filter(q => q.c.id === u.id && K.includes(q.c.k)).sort((a, c) => c.v - a.v)[0]; return b && b.v > h + 0.02 ? b.c : {k: "skip"}; }
    bpAiHits(s, L); bpAiMove(s, L);
    const b = L.filter(q => q.c.id === u.id && K.includes(q.c.k)).sort((a, c) => c.v - a.v)[0];
    return b && b.v > 0.03 ? b.c : {k: "skip"};
  }
  if (g.end) return {k: "skip"};
  const cp = bpAiCard(s);
  if (cp) return cp;
  const hold = bpBallPlan(s, ball);
  bpAiHits(s, other); bpAiMove(s, other);
  const mis = bpSlack(s), srt = (a, b) => b.v - a.v;
  ball.sort(srt); other.sort(srt);
  let B = ball.find(q => q.v > hold + 0.03 && q.v > 0.02), O = other[0];
  if (mis) { const A = ball.concat(other).filter(q => q.v > -0.7); return A.length ? A[Math.floor(bpRnd() * A.length)].c : {k: "end"}; }
  const can = g.tok, res = B ? B.need : 0, big = O && B && O.v > B.v && O.v > 0.35;
  if (B && (can <= res || !O || O.v < 0.06) && !big) return B.c;
  if (O && O.v > 0.04) return O.c;
  if (B) return B.c;
  if (g.tok > 0 && g.drawn < bpDrawMax(s) && g.hand[s].length < 5) return {k: "draw"};
  if (O && O.v > 0.01) return O.c;
  return {k: "end"};
}
function bpAiCd(u, o) {
  const g = BP.g, have = g.cd[u.side];
  if (!o.pf || !have || bpSlack(u.side)) return 0;
  let k = 0;
  while (k < Math.min(2, have) && (o.pf(o.n + k + 1) - o.pf(o.n + k)) * (o.imp || 0.3) > (bpTeamT(u.side) === "kolossals" ? 0.03 : 0.12)) k++;
  return k;
}
function bpAiRr(e, pr, lk, hand) {
  const imp = (e.imp || 0.3) * pr;
  if (lk && imp > 0.05) return "lucky";
  if (!hand.length || bpSlack(e.u.side) || imp < (hand.length > 3 ? 0.18 : 0.25)) return null;
  return ["up", "steal", "run", "slam", "heal", "throw", "anyG", "anyS", "anyJ", "any", "jinx", "die", "tok", "fan"].find(c => hand.includes(c));
}
function bpAiCatch(v, c) { const g = BP.g, p = bpGe(c + Math.min(1, g.cd[v.side]), v.s[3], 1); return v.side === g.side && !g.end ? (p > 0.3 ? 1 : 0) : 1; }
const bpAway = (s, h) => Math.min(...BP_ZN.filter(z => z.s === bpSgn(s)).map(z => bpD(h, z.k)));
function bpAiPush(w, l, L) { return L.slice().sort((a, b) => bpAway(w.side, b) - bpAway(w.side, a) + (bpThreat(l, a) - bpThreat(l, b)) * 0.4)[0]; }
function bpAiFollow(w, l) { return bpHas(l) && !bpHas(w) ? 1 : 0; }
function bpAiSlip(t, L) { const sc = h => bpHas(t) ? bpAfter(t, h, 1) + bpThreat(t, h) * 0.2 : bpPos(t, h) + (h === BP.g.ball.h && bpHand(t) && !t.pr ? 0.4 : 0); const b = L.slice().sort((a, c) => sc(c) - sc(a))[0]; return sc(b) > sc(t.h) + 0.01 ? b : null; }
function bpAiRI(u, O) { if (bpSlack(u.side)) return null; const b = O[0], t = bpU(b.t), n = bpHas(t) ? bpNext(t, t.h).v1 : 0; return b.v * (bpHas(t) ? 0.55 + Math.min(0.8, n) : 0.3) > 0.28 ? b : null; }
function bpAiRef(L) { const g = BP.g, E = bpPitch(0).concat(bpPitch(1)).filter(u => u.side !== g.side); if (!E.length) return null; return L.slice().sort((a, b) => E.reduce((s, u) => s + bpD(a, u.h), 0) - E.reduce((s, u) => s + bpD(b, u.h), 0))[0]; }
