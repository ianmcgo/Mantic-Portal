const bpWait = ms => ({k: "wait", ms});
const bpDie = (d, side) => pcDie("d6", d.v, side ? "A" : "S", d.ok);
function bpQ(lab, D, side, o) { if (!BP.fast) { const L = D.map(d => ({...d})); BP.rq.push({lab, mk: () => L.map(d => bpDie(d, side)), who: side, ...(o || {})}); } }
function bpPlain(lab, v, o) { if (!BP.fast) BP.rq.push({lab, mk: () => [].concat(v).map(x => pcDie("d6", x, "W")), who: -1, ...(o || {})}); }
const bpSucc = R => Math.max(0, R.d.filter(d => d.ok).length - (R.kz ? R.d.filter(d => d.v === 1).length : 0));
function bpAdd(R, n, lab, side, pr) {
  let k = n, first = true;
  while (k > 0) {
    const W = [];
    for (let i = 0; i < k; i++) { const v = bpD6(); W.push({v, ok: v >= R.need, x: v === 6 ? 1 : 0, rr: 0}); }
    R.d.push(...W);
    k = W.filter(d => d.v === 6 && R.need <= 6).length;
    bpQ(first ? lab : `${lab}: extra ${W.length > 1 ? "dice" : "die"} for ${W.length > 1 ? "sixes" : "a six"}`, W, side, {pr, res: k ? null : `${bpSucc(R)} success${bpSucc(R) === 1 ? "" : "es"} in all`});
    first = false;
  }
}
const bpPlus = (n, w) => `${n} ${n === 1 ? w : w === "die" ? "dice" : w + "s"}`;
function* bpDice(title, sub) { yield {k: "dice", title, sub}; }
function* bpCdAsk(u, o) {
  const g = BP.g, s = u.side, have = g.cd[s];
  let k = o.cd || 0;
  if (o.cd == null && have > 0) {
    const M = Math.min(3, have);
    k = yield {k: "ask", side: s, u: u.id, q: `${bpNm(u)}: ${o.lab}, ${bpPlus(Math.max(0, o.n), "die")} on ${o.need}+${o.why ? ` ${o.why}` : ""}`, opts: Array.from({length: M + 1}, (_, i) => ({t: i ? `+${i} Coaching ${i > 1 ? "Dice" : "Die"}${o.pf ? ` (${bpPct(o.pf(o.n + i))})` : ""}` : `Roll${o.pf ? ` (${bpPct(o.pf(o.n))})` : ""}`, v: i, cls: i ? "" : "primary"})), ai: () => bpAiCd(u, o)};
  }
  k = Math.max(0, Math.min(have, k || 0));
  if (k) { g.cd[s] -= k; bpLog(`${bpEndName(s)} add${s ? "s" : ""} ${bpPlus(k, "Coaching Die").replace("Dies", "Dice")}.`, s); bpDirty(); }
  return k;
}
function* bpReroll(E) {
  const g = BP.g;
  for (const s of [g.side, 1 - g.side]) for (const e of E) {
    if (e.u.side !== s) continue;
    for (let i = 0; i < 4; i++) {
      const R = e.R, cur = e.lvl(bpSucc(R)), P = R.d.filter(d => !d.rr && (!d.ok || (R.kz && d.v === 1))).sort((a, b) => a.v - b.v), hand = g.hand[s], lk = bpA(e.u, "Lucky") && e.u.lk !== g.rush;
      if (!P.length || (!hand.length && !lk)) break;
      const st = [1, 2].find(k => e.lvl(bpSucc(R) + k) > cur);
      if (!st) break;
      const pr = bpGe(1, R.need, st), kinds = [...new Set(hand)];
      const a = yield {k: "ask", side: s, u: e.u.id, q: `${bpNm(e.u)}: ${e.lab}, ${bpPlus(bpSucc(R), "success").replace("successs", "successes")}. Re-roll one die? (${bpPct(pr)} to help)`, opts: [{t: "Keep the roll", v: null, cls: "primary"}].concat(lk ? [{t: "Use Lucky", v: "lucky"}] : [], kinds.map(c => ({t: `Discard ${BP_CARDS[c].n}`, v: c}))), ai: () => bpAiRr(e, pr, lk, hand)};
      if (!a) break;
      if (a === "lucky") e.u.lk = g.rush; else { g.hand[s].splice(g.hand[s].indexOf(a), 1); g.disc.push(a); bpLog(`${bpEndName(s)} discard${s ? "s" : ""} ${BP_CARDS[a].n} to re-roll a die.`, s); }
      const d = P[0]; R.d.splice(R.d.indexOf(d), 1);
      const at = R.d.length; bpAdd(R, 1, `${bpNm(e.u)}: re-roll`, s, e.pr);
      for (let j = at; j < R.d.length; j++) R.d[j].rr = 1;
      yield* bpDice(`${bpNm(e.u)}: ${e.lab}`, "Re-roll");
    }
  }
}
function* bpTest(u, o) {
  const lvl = o.lvl || (k => (s => s >= 2 * k ? 2 : s >= k ? 1 : 0))(o.k), pr = [u.id, o.vs || null];
  if (o.n <= 0 && !BP.g.cd[u.side]) { bpLog(`${bpNm(u)}: ${o.lab}, no dice left to roll.`, u.side); return 0; }
  const k = o.n <= 0 && o.cd == null && BP.g.cd[u.side] <= -o.n ? 0 : yield* bpCdAsk(u, o), n = o.n + k;
  if (n <= 0) { bpLog(`${bpNm(u)}: ${o.lab}, no dice left to roll.`, u.side); return 0; }
  const R = {d: [], need: o.need, kz: bpA(u, "Klutz")};
  bpAdd(R, n, `${o.lab}: ${bpPlus(n, "die")} on ${o.need}+${o.k ? `, needs ${o.k}` : ""}`, u.side, pr);
  yield* bpDice(`${bpNm(u)}: ${o.lab}`, "");
  yield* bpReroll([{u, R, lab: o.lab, lvl, pr, imp: o.imp}]);
  const s = bpSucc(R);
  bpLog(`${bpNm(u)}: ${o.lab}, ${s} success${s === 1 ? "" : "es"}${o.k ? ` (needed ${o.k})` : ""}.`, u.side);
  if (o.k && s >= 2 * o.k) yield* bpFav(u);
  return s;
}
function* bpFav(u) { if (bpA(u, "Fan Favourite") && u.ff !== BP.g.rush) { u.ff = BP.g.rush; yield* bpFan(u.side, "Fan Favourite"); } }
function* bpOpp(a, ao, b, bo, title) {
  const pr = [a.id, b.id], L = [[a, ao], [b, bo]].map(([u, o]) => ({u, o, R: {d: [], need: o.need, kz: bpA(u, "Klutz")}}));
  for (const e of [...L].sort((p, q) => (p.u.side === BP.g.side ? 0 : 1) - (q.u.side === BP.g.side ? 0 : 1))) e.n = Math.max(0, e.o.n + (yield* bpCdAsk(e.u, e.o)));
  L.forEach(e => { if (e.n) bpAdd(e.R, e.n, `${bpNm(e.u)}, ${e.o.lab}: ${bpPlus(e.n, "die")} on ${e.o.need}+`, e.u.side, pr); });
  yield* bpDice(title, "");
  const lv = (x, y) => x > y ? (x >= 2 * y ? 2 : 1) : x === y ? 0 : (y >= 2 * x ? -2 : -1);
  yield* bpReroll([{u: a, R: L[0].R, lab: ao.lab, pr, imp: ao.imp, lvl: s => lv(s, bpSucc(L[1].R))}, {u: b, R: L[1].R, lab: bo.lab, pr, imp: bo.imp, lvl: s => lv(s, bpSucc(L[0].R))}]);
  const x = bpSucc(L[0].R), y = bpSucc(L[1].R), w = x > y ? a : y > x ? b : null;
  bpLog(`${title}: ${bpNm(a)} ${x}, ${bpNm(b)} ${y}.`, a.side);
  if (w && Math.max(x, y) >= 3 && Math.max(x, y) >= 3 * Math.min(x, y)) yield* bpFan(w.side, `${bpNm(w)} tripled the roll`);
  if (w && lv(Math.max(x, y), Math.min(x, y)) === 2) yield* bpFav(w);
  return [x, y];
}
function* bpFan(s, why) {
  const g = BP.g, c = bpTop();
  if (!c) return;
  g.fans[s].push(c);
  const n = g.fans[s].reduce((a, x) => a + BP_CARDS[x].ch, 0);
  bpLog(`Fan Check for ${s ? "the AI" : "you"} (${why}): ${bpPlus(BP_CARDS[c].ch, "cheer")}, ${n} showing.`, s);
  if (n < 3) { bpNote(`Fan Check: ${n} of 3 cheers`, s, "📣"); return; }
  g.disc.push(...g.fans[s]); g.fans[s] = [];
  bpNote("The crowd goes wild!", s, "📣");
  const v = yield {k: "ask", side: s, q: "The crowd goes wild! Take a Coaching Die or a card?", opts: [{t: "🎲 Coaching Die", v: "d", cls: "primary"}, {t: "🂠 DreadBall Card", v: "c"}], ai: () => g.cd[s] < 2 || bpTeamT(s) === "kolossals" ? "d" : "c"};
  if (v === "d") g.cd[s]++; else bpDraw(s);
  bpDirty();
  bpLog(`${bpEndName(s)} gain${s ? "s" : ""} a ${v === "d" ? "Coaching Die" : "card"}.`, s);
}
function bpDraw(s) { const c = bpTop(); if (c) { BP.g.hand[s].push(c); if (pcP(BP.g)) bpNote(`${pcPN(BP.g, s)} draws a card`, s, "🂠"); else if (!s) bpNote(`You draw ${BP_CARDS[c].n}`, 0, "🂠"); } bpDirty(); return c; }

function* bpAlert(u) {
  for (const v of BP.g.units) if (v.side !== u.side && bpUp(v) && bpA(v, "Alert") && bpD(v.h, u.h) === 1 && !bpThr(v, u.h)) { v.f = bpDirTo(v.h, u.h); bpDirty(); }
}
function* bpGoHex(u, h, f, ms) {
  if (BP.way && BP.way.id === u.id) BP.way.P.push(h); else BP.way = {id: u.id, P: u.h == null ? [h] : [u.h, h]};
  bpPut(u, h);
  if (f != null) u.f = f;
  yield* bpAlert(u);
  yield bpWait(ms || (u.side ? 170 : 110));
}
function* bpLose(side, v) { const g = BP.g; if (side === g.side && !(v && v.side === side)) { g.end = "ball"; } }
function* bpFallAt(u, why) {
  const g = BP.g, had = bpHas(u);
  u.pr = 1; bpDirty();
  bpLog(`${bpNm(u)} falls over${why ? ` (${why})` : ""}.`, u.side); bpNote(`${bpNm(u)} falls over`, u.side, "💥");
  yield bpWait(350);
  if (had) yield* bpDrop(u);
  else if (g.ball.h === u.h) yield* bpScatter(u.h);
}
function* bpDrop(u) {
  const g = BP.g, h = u.h, s = u.side;
  g.ball = {h, u: null}; bpDirty();
  const v = yield* bpScatter(h);
  yield* bpLose(s, v);
}
function* bpPickup(u, sp) {
  const g = BP.g;
  if (!bpHand(u) || u.pr) { bpLog(`${bpNm(u)} kicks the ball away.`, u.side); yield* bpScatter(u.h); return 0; }
  const n = bpPkN(u, u.h, sp), s = yield* bpTest(u, {lab: "Pick Up", n, need: u.s[3], k: 1, pf: q => bpGe(q, u.s[3], 1), imp: 0.8});
  if (s >= 1) { g.ball = {h: null, u: u.id}; bpDirty(); bpNote(`${bpNm(u)} has the ball`, u.side, "⚾"); u.pk = 1; return s >= 2 ? 2 : 1; }
  bpNote(`${bpNm(u)} fumbles the ball`, u.side, "✖");
  const v = yield* bpScatter(u.h);
  yield* bpLose(u.side, v);
  return 0;
}
function bpBounce(i, d) {
  const q = BP_C[i], nx = q.c + BP_DIR[d][0], nr = q.r + BP_DIR[d][1], lg = Math.abs(nx) > 5, en = Math.abs(nr) > 11 - Math.min(5, Math.abs(nx)) / 2;
  let e = (d + 3) % 6;
  if (lg && !en) e = (6 - d) % 6;
  else if (en && !lg && nx) e = ((nx * nr > 0 ? 4 : 2) - d + 12) % 6;
  return BP_N[i][e] >= 0 ? e : (d + 3) % 6;
}
function* bpScatter(from, o) {
  const g = BP.g;
  o = o || {};
  let at = from, D = o.dir, N = o.dist;
  for (let i = 0; i < 14; i++) {
    let d = D, n = N;
    if (d == null) { const a = bpD6(), b = bpD6(); d = a - 1; n = b; bpPlain(`Scatter: direction, then distance`, [a, b], {res: `${["right", "down right", "down left", "left", "up left", "up right"][d]}, ${bpPlus(b, "hex").replace("hexs", "hexes")}`}); yield* bpDice("The ball scatters", ""); }
    D = null;
    g.ball = {h: at, u: null}; bpDirty();
    const org = at;
    let hit = null, ref = false;
    BP.bw = [at];
    for (let k = 0; k < n; k++) {
      let j = BP_N[at][d];
      if (j < 0) { d = bpBounce(at, d); j = BP_N[at][d]; if (j < 0) break; }
      at = j; g.ball.h = at; BP.bw.push(at); bpDirty();
      if (!BP.fast) yield bpWait(90);
      if (g.ref === at) { ref = true; break; }
      const v = bpIn(at);
      if (v && !v.pr) { hit = v; break; }
    }
    if (ref) { bpLog("The ball hits the Ref and scatters again."); continue; }
    if (hit) {
      const v = hit, can = bpHand(v) && bpFront(v.h, v.f, org) && org !== v.h, c = can ? bpCatchN(v) : 0, cd = g.cd[v.side];
      if (can && c + cd > 0) {
        const w = yield {k: "ask", side: v.side, u: v.id, q: `The ball flies at ${bpNm(v)}. Catch it? (${c > 0 ? `${bpPct(bpGe(c, v.s[3], 1))} with ${bpPlus(c, "die")}` : g.cd[v.side] ? "0 dice, unless you add Coaching Dice" : "0 dice, it would fail"})`, opts: [{t: "Catch", v: 1, cls: "primary"}, {t: `Let it go${g.fans[v.side].length ? " (lose 2 fan cards)" : ""}`, v: 0}], ai: () => bpAiCatch(v, c)};
        if (w) {
          const s = yield* bpTest(v, {lab: "Catch", n: c, need: v.s[3], k: 1, pf: q => bpGe(q, v.s[3], 1), imp: 0.8});
          if (s >= 1) {
            g.ball = {h: null, u: v.id}; bpDirty(); BP.bw = null;
            bpNote(`${bpNm(v)} catches the loose ball`, v.side, "⚾");
            yield* bpFan(v.side, `${bpNm(v)} caught a scattering ball`);
            if (s >= 2) yield* bpFreeAct(v, ["run", "throw"], o.keep);
            const u2 = g.ball.u && bpU(g.ball.u);
            return u2 || v;
          }
          if (v.side === g.side) g.end = "ball";
          continue;
        }
        g.disc.push(...g.fans[v.side].splice(-2));
      }
      bpLog(`The ball bounces off ${bpNm(v)}.`, v.side);
      continue;
    }
    if (at === BP_EN[1] || at === BP_EN[-1] || (bpIn(at) && bpIn(at).pr)) { bpLog(bpIn(at) ? "The ball lands on a prone Player and scatters again." : "The ball lands on an Entry Hex and scatters again."); continue; }
    break;
  }
  BP.bw = null; bpDirty();
  return null;
}
function* bpBallHit(t, n, need, u, h, o) {
  const g = BP.g, th = t.h, rear = t.pr || !bpFront(t.h, t.f, h), tn = bpDodgeN(t, t.h, {by: u ? u.id : null, rear, ball: 1});
  const A = {d: [], need, kz: u && bpA(u, "Klutz")};
  let x, y;
  if (u) [x, y] = yield* bpOpp(u, {lab: o.lab, n, need, pf: q => bpVs(q, need, tn, t.s[1]).w, imp: 0.3}, t, {lab: "Dodge", n: tn, need: t.s[1], imp: 0.4}, `${bpNm(u)} throws at ${bpNm(t)}`);
  else {
    const k = Math.max(0, tn + (yield* bpCdAsk(t, {lab: "Dodge the ball", n: tn, need: t.s[1], imp: 0.3, pf: q => 1 - bpVs(n, need, q, t.s[1]).w}))), B = {d: [], need: t.s[1], kz: bpA(t, "Klutz")};
    bpAdd(A, n, `The ball hits ${bpNm(t)}: ${bpPlus(n, "die")} on ${need}+`, -1, [null, t.id]);
    if (k) bpAdd(B, k, `${bpNm(t)}, Dodge: ${bpPlus(k, "die")} on ${t.s[1]}+`, t.side, [null, t.id]);
    yield* bpDice(`The ball flies at ${bpNm(t)}`, "");
    x = bpSucc(A); y = bpSucc(B);
    bpLog(`The ball flies at ${bpNm(t)}: ${x} against ${y}.`, t.side);
  }
  if (x > y) {
    const dbl = x >= 2 * y;
    if (dbl && u && o.foul) yield* bpFan(u.side, o.lab);
    g.ball = o.noball ? g.ball : {h: null, u: null};
    if (!t.pr) yield* bpShove(u || {side: 1 - t.side, id: null, a: [], ghost: 1}, t, bpDirTo(h === t.h ? BP_N[t.h].find(q => q >= 0) : h, t.h), dbl, {noFollow: 1});
    if (dbl) yield* bpHurt(t, x - y, u, !rear);
  } else if (y > x && y >= 2 * x) yield* bpSlip(t, u);
  if (!o.noball) { const v = yield* bpScatter(th); return v; }
  return null;
}
function* bpSlip(t, by, steal) {
  if (!bpOn(t)) return;
  if (!t.pr && bpA(t, "Acrobatic")) { yield* bpFreeAct(t, ["run"]); return; }
  const L = BP_N[t.h].filter(h => h >= 0 && bpClear(h) && h !== BP_EN[1] && h !== BP_EN[-1]);
  if (L.length) {
    const h = yield {k: "ask", side: t.side, u: t.id, cells: L, q: `${bpNm(t)} slips away: move one hex?`, opts: [{t: "Stay here", v: null}], ai: () => bpAiSlip(t, L)};
    if (h != null) { yield* bpGoHex(t, h, null, 250); if (!t.pr && bpUp(by) && bpD(t.h, by.h) <= 2) t.f = bpDirTo(t.h, by.h); bpDirty(); if (BP.g.ball.h === t.h) yield* bpPickup(t, 0); }
  }
  if (steal && bpUp(t) && bpA(t, "Can't Catch Me Now")) yield* bpFreeAct(t, ["run", "throw"]);
}
function* bpShove(w, l, dir, dbl, o) {
  const g = BP.g, had = bpHas(l), from = l.h, L = [dir + 5, dir, dir + 1].map(d => BP_N[l.h][d % 6]).filter(h => h >= 0 && bpClear(h)), down = dbl && !bpA(l, "Steady");
  if (w.id && !w.pr && bpOn(w)) w.f = dir;
  let pile = false;
  if (L.length && w.id && bpA(w, "Pile-Driver") && !o.dodge && !bpA(l, "Steady")) pile = yield {k: "ask", side: w.side, u: w.id, q: `Pile-Driver: put ${bpNm(l)} on the floor here${dbl ? " (its Armour Check is at -1)" : ""}, or push it back?`, opts: [{t: "Pile-Driver", v: true, cls: "primary"}, {t: "Push it back", v: false}], ai: () => true};
  if (L.length && !pile) {
    const h = L.length === 1 ? L[0] : yield {k: "ask", side: w.side, u: l.id, cells: L, q: `Where is ${bpNm(l)} pushed?`, opts: [], ai: () => bpAiPush(w, l, L)};
    yield* bpGoHex(l, h, bpDirTo(h, from), 260);
    if (down) l.pr = 1;
    bpDirty();
    if (w.id && !o.noFollow && bpUp(w) && bpClear(from) && !w.far) {
      const f = yield {k: "ask", side: w.side, u: w.id, q: `${bpNm(w)}: follow into the empty hex?`, opts: [{t: "Follow", v: 1}, {t: "Stay", v: 0, cls: "primary"}], ai: () => bpAiFollow(w, l, from)};
      if (f) yield* bpGoHex(w, from, bpDirTo(from, l.h), 200);
    }
    if (g.ball.h === w.h && bpUp(w)) yield* bpPickup(w, 0);
  } else { if (!bpA(l, "Steady")) l.pr = 1; bpDirty(); }
  if (l.pr) bpNote(`${bpNm(l)} is down`, l.side, "💥");
  if (had && l.pr && bpHas(l)) yield* bpDrop(l);
  else if (g.ball.h === l.h) { if (l.pr || !bpHand(l)) yield* bpScatter(l.h); else yield* bpPickup(l, 0); }
  return pile;
}
function* bpHurt(t, dmg, by, front, x) {
  const g = BP.g;
  if (!bpOn(t)) return;
  const n = bpArmN(t, by, front) + (x || 0), s = yield* bpTest(t, {lab: `Armour Check against ${dmg} damage`, n, need: t.s[4], lvl: q => Math.min(dmg, q), vs: by && by.id, pf: q => bpGe(q, t.s[4], dmg), imp: 0.4});
  let r = dmg - s;
  if (r <= 0) { bpLog(`${bpNm(t)} is shaken but fine.`, t.side); return; }
  if (by && bpA(by, "Toxic") && !bpA(t, "Toxic Immunity")) r++;
  if (r >= 3 && by && by.id) yield* bpFan(by.side, `${r} damage at once`);
  if (r < 4 && bpA(t, "Quick Recovery")) r = 1;
  g.hurt[t.side]++;
  bpNote(r >= 4 ? `${bpNm(t)} is out of the match!` : `${bpNm(t)} is injured`, t.side, "💀");
  bpLog(r >= 4 ? `${bpNm(t)} takes ${r} damage and is out of the match.` : `${bpNm(t)} takes ${r} damage and goes to section ${r} of the Sin Bin.`, t.side);
  yield* bpSend(t, r >= 4 ? "x" : String(r));
}
function* bpSend(t, loc) {
  const g = BP.g, had = bpHas(t), h = t.h;
  bpOff(t, loc);
  yield bpWait(350);
  if (had) { g.ball = {h, u: null}; bpDirty(); const v = yield* bpScatter(h); yield* bpLose(t.side, v); }
}
function* bpSlam(u, t, o) {
  const F = bpFight(u, u.h, t, {k: o.k, mv: o.mv, ill: o.ill}), g = BP.g, s0 = u.s[o.k === "slam" ? 0 : 1], can = bpCanBack(t, u.h, o.k, F.far), dn = bpDodgeN(t, t.h, {by: u.id, rear: F.rear}), bn = bpBackN(t, u, u.h), rear = F.rear, wasPr = t.pr;
  BP.fx = {id: u.id, t: t.id, s: u.side, cc: 1};
  let back = false;
  if (can) back = yield {k: "ask", side: t.side, u: t.id, q: `${bpNm(u)} goes for ${bpNm(t)} with ${bpPlus(Math.max(0, F.n), "die")} on ${s0}+. How do you answer?`, opts: [{t: `Slam back: ${Math.max(0, bn)} on ${t.s[0]}+`, v: true, cls: F.back ? "primary" : ""}, {t: `Dodge: ${Math.max(0, dn)} on ${t.s[1]}+`, v: false, cls: F.back ? "" : "primary"}], ai: () => F.back};
  const nB = back ? bn : dn, stB = t.s[back ? 0 : 1], imp = bpHas(t) || bpHas(u) ? 0.8 : 0.35, name = o.k === "steal" ? "Steal" : t.pr ? "Stomp" : "Slam";
  const [x, y] = yield* bpOpp(u, {lab: name, n: F.n, need: s0, cd: o.cd, pf: q => bpVs(q, s0, nB, stB).w, imp}, t, {lab: back ? "Slam back" : "Dodge", n: nB, need: stB, pf: q => 1 - bpVs(F.n, s0, q, stB).w, imp}, `${bpNm(u)}: ${name} on ${bpNm(t)}`);
  BP.fx = null;
  const dir = F.far ? bpFarDir(u, t) : bpDirTo(u.h, t.h);
  if (x === y) { if (!F.far) { u.f = dir; if (!t.pr) t.f = (dir + 3) % 6; } bpDirty(); bpNote("A draw", u.side, "="); return {r: 0}; }
  if (x > y) {
    const dbl = x >= 2 * y;
    u.f = bpDirTo(u.h, t.h); bpDirty();
    if (o.k === "steal") {
      g.ball = {h: null, u: null};
      if (dbl) { g.ball.u = u.id; bpDirty(); bpNote(`${bpNm(u)} steals the ball`, u.side, "⚾"); bpLog(`${bpNm(u)} takes the ball from ${bpNm(t)}.`, u.side); yield* bpLose(t.side, null); }
      else { bpNote("The ball is knocked loose", u.side, "✖"); const v = yield* bpScatter(t.h); yield* bpLose(t.side, v); }
      return {r: dbl ? 2 : 1};
    }
    const shv = bpA(u, "Shove") && !t.pr, real = dbl && !shv;
    if (o.foulFan && dbl) yield* bpFan(u.side, name === "Stomp" ? "a Stomp" : "a Sucker Punch");
    let pile = false;
    u.far = F.far ? 1 : 0;
    if (!t.pr) pile = yield* bpShove(u, t, dir, real, {});
    delete u.far;
    if (real) yield* bpHurt(t, x - y, u, !rear && !wasPr, pile ? -1 : 0);
    if (!dbl && bpA(u, "Pummel") && !o.pum && bpUp(u) && bpUp(t) && bpThr(u, t.h) && !g.end) { const w = yield {k: "ask", side: u.side, u: u.id, q: `Pummel: Slam ${bpNm(t)} again for free?`, opts: [{t: "Pummel", v: 1, cls: "primary"}, {t: "Stop", v: 0}], ai: () => 1}; if (w) yield* bpSlam(u, t, {k: "slam", pum: 1}); }
    return {r: dbl ? 2 : 1};
  }
  const dbl = y >= 2 * x;
  if (!F.far) u.f = dir;
  bpDirty();
  if (back) {
    const shv = bpA(t, "Shove"), real = dbl && !shv;
    yield* bpShove(t, u, F.far ? (bpDirTo(t.h, u.h)) : (dir + 3) % 6, real, {});
    if (real) yield* bpHurt(u, y - x, t, true);
    return {r: dbl ? -2 : -1};
  }
  if (!t.pr && bpOn(t) && bpD(t.h, u.h) === 1) t.f = bpDirTo(t.h, u.h);
  bpDirty();
  if (dbl) yield* bpSlip(t, u, o.k === "steal");
  return {r: dbl ? -2 : -1};
}
function bpFarDir(u, t) { const m = BP_N[u.h].find(n => n >= 0 && bpD(n, t.h) === 1 && (!BP.g.occ[n] || bpIn(n).pr)); return bpDirTo(m == null ? u.h : m, t.h); }

function* bpSpot(u, name) {
  const g = BP.g, s = u.side;
  if (!bpOn(u)) return true;
  const near = bpD(u.h, g.ref) <= 7, n = 3 + (near ? 1 : 0), D = bpPitch(s).filter(v => v !== u && !v.pr && bpD(v.h, g.ref) <= 7 && !g.units.some(q => q.side !== s && bpThr(q, v.h)));
  const dn = D.length ? D.length + (D.some(v => v.role === "Guard") ? 1 : 0) + (bpPitch(s).filter(v => bpA(v, "It Wasn't Me")).length >= 4 ? 1 : 0) : 0;
  bpLog(`${bpEndName(1 - s)} call${s ? "" : "s"} Foul: ${name} by ${bpNm(u)}.`, 1 - s);
  bpNote(`Foul: ${name}!`, 1 - s, "🟨");
  const k = dn ? yield* bpCdAsk(u, {lab: "Distract the Ref", n: dn, need: 4, imp: 0.3, pf: q => bpVs(q, 4, n, 4).w}) : 0;
  const A = {d: [], need: 4}, B = {d: [], need: 4};
  bpAdd(A, n, `The Ref tries to spot the ${name}: ${n} dice on 4+`, 1 - s, [null, u.id]);
  if (dn + k) bpAdd(B, dn + k, `Distract the Ref: ${bpPlus(dn + k, "die")} on 4+`, s, [null, u.id]);
  yield* bpDice(`Foul: ${name}`, "");
  const x = bpSucc(A), y = bpSucc(B);
  bpLog(`Spot the Foul ${x}, Distract ${y}.`, 1 - s);
  if (y > x) { bpNote("The Ref saw nothing", s, "🙈"); return false; }
  bpNote(`${bpNm(u)} is sent off`, s, "🟥");
  if (x === y) { bpLog(`${bpNm(u)} is sent to the Subs' Bench.`, s); yield* bpSend(u, "b"); }
  else {
    const r = x - y;
    bpLog(r >= 4 ? `${bpNm(u)} is sent off for the rest of the match.` : `${bpNm(u)} is sent to section ${r} of the Sin Bin.`, s);
    yield* bpSend(u, r >= 4 ? "x" : String(r));
    if (x >= 2 * y && D.length) { const v = D.filter(bpOn).sort((a, b) => (bpHas(b) ? 1 : 0) - (bpHas(a) ? 1 : 0) || b.c - a.c)[0]; if (v) { bpLog(`${bpNm(v)} is benched for distracting the Ref.`, s); yield* bpSend(v, "b"); } }
  }
  return true;
}

function* bpMoveTo(u, h, f, sp) {
  const g = BP.g, R = bpReach(u, sp), w = R.get(h);
  if (h === u.h && !w) { if (f != null) { u.f = f; bpDirty(); } return "ok"; }
  if (!w) return "no";
  if (w.tp) { bpPut(u, h); if (f != null) u.f = f; bpLog(`${bpNm(u)} teleports.`, u.side); yield bpWait(300); return g.ball.h === h ? ((yield* bpPickup(u, 0)) ? "pick" : "lost") : "ok"; }
  const P = bpWay(w), M = sp ? u.m * (bpA(u, "Rolling") ? 3 : 2) : u.m;
  let ev = 0, da = 0, pre = P[0];
  if (u.loc !== "p") { u.pr = 0; yield* bpGoHex(u, P[0].h, P[0].d); bpLog(`${bpNm(u)} comes on from the Subs' Bench.`, u.side); }
  for (let i = 1; i < P.length; i++) {
    const n = P[i], turn = n.h === pre.h, dash = Math.max(0, n.st - Math.max(M, pre.st)), L = g.units.filter(q => q.side !== u.side && bpThr(q, u.h)), jump = !turn && bpD(pre.h, n.h) === 2 && !bpGhost(u);
    if (!turn && !bpClear(n.h) && n.h !== u.h) return "stop";
    if (!turn && (jump || (L.length && !bpGhost(u)))) {
      ev++;
      const rs = L.find(q => !bpA(q, "Honourable") && !bpA(q, "Pacifist")), hold = rs && g.restr[rs.side] && (rs.side === 0 || bpHas(u)) && bpD(rs.h, g.ref) > 7 - (rs.side ? 0 : 99), e = bpEvN(u, u.h) - (hold ? 1 : 0);
      if (hold) { bpLog(`${bpNm(rs)} holds on to ${bpNm(u)}.`, rs.side); bpNote("Restrained!", rs.side, "✋"); }
      const s = yield* bpTest(u, {lab: jump ? "Jump" : "Evade", n: e, need: u.s[1], k: ev, pf: q => bpGe(q, u.s[1], ev), imp: bpHas(u) ? 0.8 : 0.3, vs: L[0] && L[0].id});
      if (s < ev) {
        if (!hold) yield* bpGoHex(u, n.h, n.d);
        else yield* bpFan(rs.side, "a Restrain");
        yield* bpFallAt(u, jump ? "failed Jump" : "failed Evade");
        if (hold) yield* bpSpot(rs, "Restrain");
        return "fall";
      }
      if (hold) yield* bpSpot(rs, "Restrain");
      if (s >= 3 * ev && bpA(u, "Strong Tail") || s >= 2 * ev && bpA(u, "Martial Artist")) { const q = L.find(v => bpUp(v) && !bpA(v, "Steady")); if (q) yield* bpFallAt(q, "tripped"); }
    }
    for (let k = 0; k < dash; k++) {
      da++;
      const s = yield* bpTest(u, {lab: "Dash", n: bpDaN(u, u.h), need: u.s[2], k: da, pf: q => bpGe(q, u.s[2], da), imp: bpHas(u) ? 0.8 : 0.3});
      if (s < da) { if (!turn) yield* bpGoHex(u, n.h, n.d); yield* bpFallAt(u, "failed Dash"); return "fall"; }
    }
    if (turn) { u.f = n.d; bpDirty(); } else yield* bpGoHex(u, n.h, n.d);
    pre = n;
    if (!turn && g.ball.h === n.h) {
      if (ev >= 3) yield* bpFan(u.side, "three Evades"); if (da >= 3) yield* bpFan(u.side, "three Dashes");
      const r = yield* bpPickup(u, sp);
      if (!r) { if (bpHand(u) || g.end || i === P.length - 1) return bpHand(u) ? "lost" : "ok"; continue; }
      if (f != null) u.f = f; bpDirty();
      if (r === 2) yield* bpFreeAct(u, ["run", "throw"]);
      return "pick";
    }
  }
  if (ev >= 3) yield* bpFan(u.side, "three Evades");
  if (da >= 3) yield* bpFan(u.side, "three Dashes");
  if (f != null && (!sp || f === u.f)) u.f = f;
  bpDirty();
  return "ok";
}
function* bpDoThrow(u, c, mv) {
  const g = BP.g;
  if (c.zone != null) {
    const z = BP_ZN[c.zone], q = bpStrikeAt(u, u.h, mv);
    if (!q || q.z !== z) { bpLog(`${bpNm(u)} has no clear line to the Strike Hex.`, u.side); return; }
    const d = bpDirTo(u.h, z.k); u.f = d; bpDirty();
    BP.fx = {id: u.id, h: z.k, s: u.side};
    const s = yield* bpTest(u, {lab: `Strike for ${q.pts}`, n: q.n, need: u.s[3], k: 1, cd: c.cd, pf: k => bpGe(k, u.s[3], 1), imp: 1});
    BP.fx = null;
    g.ball = {h: null, u: null}; bpDirty();
    if (s >= 1) {
      g.pts[u.side] += q.pts; g.score += u.side ? -q.pts : q.pts;
      bpLog(`STRIKE! ${bpNm(u)} scores ${q.pts}. The score is ${bpScoreT()}.`, u.side); bpNote(`STRIKE! ${bpPlus(q.pts, "point")}`, u.side, "🏆");
      yield bpWait(900);
      if (q.pts !== z.p) yield* bpFan(u.side, "a bonus point");
      if (s >= 2) yield* bpFan(u.side, "a doubled Strike");
      if (bpA(u, "Show Off")) yield* bpFan(u.side, "Show Off");
      if (Math.abs(g.score) >= 7) { g.win = g.score > 0 ? 0 : 1; g.end = "win"; return; }
      if (u.side === g.side) g.end = "strike"; else yield* bpLaunch();
      return;
    }
    bpNote("The Strike misses", u.side, "✖");
    const t = bpIn(z.k);
    let v = null;
    if (t && !t.pr) v = yield* bpBallHit(t, Math.max(1, q.n), u.s[3], u, u.h, {lab: "Stray ball"});
    else v = yield* bpScatter(z.k);
    yield* bpLose(u.side, v);
    return;
  }
  const t = bpU(c.t);
  if (!bpOn(t)) return;
  if (t.side !== u.side) {
    const n = bpThrowN(u, u.h, t.h, {mv, shoot: c.shoot, vs: t.id});
    u.f = bpDirTo(u.h, t.h); bpDirty();
    BP.fx = {id: u.id, h: t.h, t: t.id, s: u.side};
    if (!c.shoot) g.ball = {h: null, u: null};
    const v = yield* bpBallHit(t, n, u.s[3], u, u.h, {lab: c.shoot ? "Shoot" : "DodgeBall", foul: 1, noball: c.shoot});
    BP.fx = null;
    if (!c.shoot) yield* bpLose(u.side, v);
    yield* bpSpot(u, c.shoot ? "illegal weapon" : "DodgeBall");
    return;
  }
  const q = bpPassAt(u, u.h, t, mv);
  if (!q) { bpLog(`${bpNm(u)} has no clear pass.`, u.side); return; }
  u.f = bpDirTo(u.h, t.h); bpDirty();
  BP.fx = {id: u.id, h: t.h, t: t.id, s: u.side};
  const from = u.h, s = yield* bpTest(u, {lab: `Pass to ${bpNm(t)}`, n: q.n, need: u.s[3], lvl: x => Math.min(3, x), cd: c.cd, pf: k => k <= 0 ? bpGe(q.c, t.s[3], 1) : bpPmf(k, u.s[3]).reduce((a, p, i) => a + p * bpGe(i + q.c, t.s[3], 1), 0), imp: 0.6, vs: t.id});
  g.ball = {h: t.h, u: null}; bpDirty();
  const r = yield* bpTest(t, {lab: "Catch", n: s + q.c, need: t.s[3], k: 1, pf: k => bpGe(k, t.s[3], 1), imp: 1});
  BP.fx = null;
  if (r >= 1) {
    g.ball = {h: null, u: t.id}; bpDirty(); bpNote(`${bpNm(t)} makes the catch`, u.side, "⚾");
    if (q.d === 9 && g.lng !== g.rush) { g.lng = g.rush; yield* bpFan(u.side, "a 9-hex pass"); }
    if (r >= 2) yield* bpFreeAct(t, ["run", "throw"]);
    return;
  }
  bpNote("Dropped!", u.side, "✖");
  const v = yield* bpScatter(t.h);
  yield* bpLose(u.side, v);
}
const bpScoreT = () => { const s = BP.g.score; return s ? `${pcNar(BP.g, s > 0 ? "you" : "the AI")} by ${Math.abs(s)}` : "level"; };

function* bpFreeAct(u, k) {
  const g = BP.g;
  if (!bpUp(u) || g.end === "win" || (g.end && u.side === g.side && g.end !== "ball")) return;
  const old = g.fr;
  g.fr = {id: u.id, k}; bpDirty();
  if (!bpKinds(u).length) { g.fr = old; bpDirty(); return; }
  bpLog(`${bpNm(u)} earns a free Action.`, u.side); bpNote("Free Action", u.side, "✦");
  const c = yield {k: "turn", side: u.side, fr: 1};
  if (c && c.k !== "skip" && c.k !== "end") yield* bpDo(u, c, true);
  g.fr = old; bpDirty();
}
function* bpInterfere(u) {
  const g = BP.g, s = 1 - u.side;
  if (u.side !== g.side || g.rid || g.end || g.fr) return false;
  const hold = g.hand[s].map((c, i) => [c, i]).filter(([c]) => !BP_CARDS[c].sp && !BP_CARDS[c].a);
  if (!hold.length) return false;
  const T = [u].concat(g.ball.u ? [bpU(g.ball.u)] : []).filter((t, i, L) => bpOn(t) && t.side === g.side && L.indexOf(t) === i), O = [];
  g.units.forEach(j => {
    if (j.side !== s || j.pr || j.cd || (j.loc !== "p" && j.loc !== "b")) return;
    const ext = bpA(j, "Extended Interference"), card = hold.find(([c]) => ext || bpA(j, "Adaptable") || !BP_CARDS[c].r || BP_CARDS[c].r === "Jack");
    if (j.role !== "Jack" || !card) return;
    const H = j.loc === "b" ? (bpClear(bpEntry(s)) && !g.sd ? [bpEntry(s)] : []) : [j.h].concat(BP_N[j.h].filter(h => h >= 0 && bpClear(h) && h !== g.ball.h));
    T.forEach(t => ["slam", "steal"].forEach(k => {
      if (k === "slam" ? !bpHits(j) : !bpHand(j) || !bpHas(t) || t.pr) return;
      let b = null;
      H.forEach(h => { if (bpD(h, t.h) !== 1) return; const mv = h !== j.h, ev = mv && j.loc === "p" && g.units.some(q => q.side !== s && bpThr(q, j.h)), p = ev ? bpGe(bpEvN(j, j.h), j.s[1], 1) : 1, F = bpFight(j, h, t, {k, mv: mv && !(j.loc === "p" && bpD(j.h, t.h) === 1)}), v = p * F.R.w; if (!b || v > b.v) b = {v, h, F}; });
      if (b && b.v > 0.12) O.push({j: j.id, t: t.id, k, h: b.h, v: b.v, card: card[1]});
    }));
  });
  if (!O.length) return false;
  O.sort((a, b) => b.v - a.v);
  const c = yield {k: "ask", side: s, u: u.id, q: `Run Interference on ${bpNm(u)}? It uses an Any Action card.`, opts: [{t: "No", v: null, cls: "primary"}].concat(O.slice(0, 4).map(o => ({t: `${bpNm(bpU(o.j))}: ${o.k === "slam" ? "Slam" : "Steal from"} ${bpNm(bpU(o.t))} (${bpPct(o.v)})`, v: o}))), ai: () => bpAiRI(u, O)};
  if (!c) return false;
  const j = bpU(c.j), t = bpU(c.t), card = g.hand[s].splice(c.card, 1)[0], adj = j.loc === "p" && bpD(j.h, t.h) === 1, had = g.ball.u;
  g.disc.push(card); g.rid = 1; j.cd++;
  bpLog(`${bpNm(j)} Runs Interference with ${BP_CARDS[card].n}.`, s); bpNote("Run Interference!", s, "⚡");
  let mv = false;
  if (c.h !== j.h) {
    const L = j.loc === "p" ? g.units.filter(q => q.side !== s && bpThr(q, j.h)) : [];
    if (L.length) { const x = yield* bpTest(j, {lab: "Evade", n: bpEvN(j, j.h), need: j.s[1], k: 1, pf: q => bpGe(q, j.s[1], 1), imp: 0.4}); if (x < 1) { yield* bpGoHex(j, c.h, null); yield* bpFallAt(j, "failed Evade"); return !!g.end; } }
    yield* bpGoHex(j, c.h, bpDirTo(c.h, t.h), 260); mv = !adj;
  }
  const h0 = u.h, r = yield* bpSlam(j, t, {k: c.k, mv});
  return !!(g.end || !bpUp(u) || (t === u && c.k === "slam" && r.r > 0) || (had === u.id && !bpHas(u)) || u.h !== h0);
}
function* bpDo(u, c, free) {
  const g = BP.g, s = u.side, fouls = [], pk = u.pk;
  g.rid = 0; u.pk = 0;
  const adj = t => bpOn(u) && bpD(u.h, t.h) <= (bpA(u, "Reach") ? 2 : 1);
  if (c.k === "run") {
    const bench = u.loc !== "p", r = yield* bpMoveTo(u, c.h, c.f, c.sp);
    if (r === "ok" && c.off && u.h === bpEntry(s)) { const had = bpHas(u), h = u.h; bpOff(u, "b"); bpLog(`${bpNm(u)} leaves the pitch.`, s); if (had) { g.ball = {h, u: null}; yield* bpScatter(h); yield* bpLose(s, null); } }
    else if (!bench && r !== "fall" && bpHas(u)) yield* bpInterfere(u);
  } else if (c.k === "stand") {
    const n = bpBase(u, u.h) + bpRB(u, 1) + bpThreat(u, u.h) + (bpA(u, "Won't Stay Down") ? 1 : 0), q = bpA(u, "Backflip") ? 2 : yield* bpTest(u, {lab: "Stand Up", n, need: u.s[1], k: 1, cd: c.cd, pf: k => bpGe(k, u.s[1], 1), imp: 0.2});
    if (q >= 1) { u.pr = 0; if (c.f != null) u.f = c.f; else u.f = bpFaceAt(u, u.h); bpDirty(); bpLog(`${bpNm(u)} stands up.`, s); yield bpWait(250); if (q >= 2 && !free) yield* bpFreeAct(u, ["run", "throw", "slam", "steal"]); }
    else bpNote(`${bpNm(u)} stays down`, s, "✖");
  } else if (c.k === "form") {
    const q = yield* bpTest(u, {lab: `Transform to ${c.to}`, n: bpBase(u, u.h), need: 4, k: 1, cd: c.cd, pf: k => bpGe(k, 4, 1), imp: 0.2}), F = u.form && u.form[c.to];
    if (q >= 1 && F) { Object.assign(u, {role: c.to, m: F.m, s: F.s.slice(), img: F.img}); if (bpHas(u) && !bpHand(u)) yield* bpDrop(u); bpDirty(); bpLog(`${bpNm(u)} is now a ${c.to}.`, s); if (q >= 2 && !free) yield* bpFreeAct(u, ["run", "throw", "slam", "steal"]); }
  } else if (c.k === "slam" || c.k === "steal") {
    const t = bpU(c.t), was = u.h, a0 = adj(t), sneak = c.k === "slam" && bpSucker(u, c.h, t);
    if (c.h != null && c.h !== u.h) { const r = yield* bpMoveTo(u, c.h, bpDirTo(c.h, t.h), 0); if (r !== "ok") return; }
    if (!bpUp(u) || !bpOn(t)) return;
    if (bpHas(t) || bpHas(u)) { if (yield* bpInterfere(u)) return; }
    if (!bpUp(u) || !bpOn(t) || !adj(t) || (c.k === "steal" && (!bpHas(t) || t.pr))) return;
    u.f = bpDirTo(u.h, t.h); bpDirty();
    if (c.k === "slam") { if (t.pr) fouls.push("Stomp"); if (sneak) fouls.push("Sucker Punch"); if (c.ill) fouls.push("illegal weapon"); }
    yield* bpSlam(u, t, {k: c.k, mv: !a0 && u.h !== was, ill: c.ill, cd: c.cd, foulFan: t.pr || sneak});
  } else if (c.k === "throw") {
    const was = u.h, f0 = u.f;
    if (c.h != null && c.h !== u.h) { const r = yield* bpMoveTo(u, c.h, null, 0); if (r !== "ok" && !(r === "pick" && bpHas(u))) return; }
    if (!bpUp(u) || (!bpHas(u) && !c.shoot)) return;
    if (yield* bpInterfere(u)) return;
    if (!bpUp(u) || (!bpHas(u) && !c.shoot)) return;
    const to = c.zone != null ? BP_ZN[c.zone].k : bpOn(bpU(c.t)) ? bpU(c.t).h : null;
    if (to == null || to === u.h) return;
    yield* bpDoThrow(u, c, u.h !== was || !bpFront(u.h, f0, to));
  }
  for (const n of fouls) if (yield* bpSpot(u, n)) break;
  if (pk && !u.pk) delete u.pk;
}
function* bpExec(c) {
  const g = BP.g, s = g.side, u = c.id && bpU(c.id);
  BP.way = null; BP.fx = null;
  if (c.k === "draw") { if (g.tok > 0 && g.drawn < bpDrawMax(s)) { g.tok--; g.drawn++; bpDraw(s); bpLog(`${bpEndName(s)} draw${s ? "s" : ""} a card for one token.`, s); } return; }
  if (c.k === "play") {
    const k = g.hand[s][c.i], C = BP_CARDS[k];
    if (!C || !C.sp) return;
    g.hand[s].splice(c.i, 1); g.disc.push(k); bpDirty();
    bpLog(`${bpEndName(s)} play${s ? "s" : ""} ${C.n}.`, s); bpNote(C.n, s, "🂠");
    if (k === "die") g.cd[s]++; if (k === "tok") g.tok++; if (k === "fan") yield* bpFan(s, C.n);
    if (k === "jinx") g.jinx = c.t; if (k === "heal") { const t = bpU(c.t); if (t && "123".includes(t.loc)) { t.loc = "b"; bpLog(`${bpNm(t)} is back on the Subs' Bench.`, s); } }
    bpDirty(); yield bpWait(400); return;
  }
  const kk = c.shoot ? "shoot" : c.k;
  if (!u || u.side !== s || !bpKinds(u).includes(kk)) return;
  if (c.shoot) g.sht = 1;
  const tokOK = bpTokOK(u, c.k), use = c.card != null && bpCards(u, kk).includes(c.card) ? c.card : tokOK ? null : bpCards(u, kk)[0];
  if (use == null && !tokOK) return;
  if (use != null) {
    const k = g.hand[s].splice(use, 1)[0]; g.disc.push(k); u.cd++;
    bpLog(`${bpEndName(s)} play${s ? "s" : ""} ${BP_CARDS[k].n} on ${bpNm(u)}.`, s); bpNote(BP_CARDS[k].n, s, "🂠"); bpDirty();
    if (bpA(u, "Linked")) { const L = bpPitch(s).filter(v => v !== u && !v.pr && bpA(v, "Linked")); if (L.length) { const id = yield {k: "ask", side: s, q: "Linked: another Player may make a free Run first.", opts: [{t: "No", v: null, cls: "primary"}].concat(L.map(v => ({t: bpNm(v), v: v.id}))), ai: () => null}; if (id) { yield* bpFreeAct(bpU(id), ["run"]); BP.sel = u.id; } } }
  } else if (g.ra && c.k === "run" && bpA(u, "Runaround") && g.ra !== u.id) g.ra = null;
  else {
    if (u.tk === 2 && bpTeamT(s) !== "rebs") { g.capU = 1; bpLog("The Captain calls for one more Action.", s); }
    g.tok--; u.tk++;
    g.ra = c.k === "run" && bpA(u, "Runaround") ? u.id : null;
  }
  if (!g.acts.includes(u.race)) g.acts.push(u.race);
  bpDirty();
  yield* bpDo(u, c);
  if (g.end === "win") return;
  for (const v of bpPitch(s)) if (BP_EA[-bpSgn(s)].includes(v.h) && !v.pk) { g.stall = (yield* bpSpot(v, "Stall")) ? 0 : 1; }
  bpSide(s).forEach(v => { delete v.pk; });
  while (bpPitch(s).length > 6) {
    const L = bpPitch(s).sort((a, b) => bpD(a.h, bpEntry(s)) - bpD(b.h, bpEntry(s)));
    if (!(yield* bpSpot(L[0], "Sneak"))) { g.snk = 1; break; }
  }
}

function* bpLaunch() {
  const g = BP.g, s = g.side, sg = bpSgn(s), a = bpD6(), from = sg > 0 ? 4 : -4;
  g.ball = {h: null, u: null};
  bpPlain("Launch the ball", a, {res: a === 6 ? "Off the far wall" : `Logo ${a} of 5`});
  yield* bpDice("A new ball is launched", "");
  bpLog(a === 6 ? "The ball is launched and bounces off the far wall." : `The ball is launched to logo ${a}.`);
  const path = [], C = Array.from({length: 11}, (_, i) => (5 - i) * (sg > 0 ? 1 : -1));
  C.forEach(c => { if (c % 2) path.push([bpAt(c, 0.5), bpAt(c, -0.5)]); else path.push([bpAt(c, 0)]); });
  const end = a === 6 ? path.length : 1 + (a - 1) * 2;
  let seen = 0;
  for (let i = 0; i < Math.min(path.length, end + 1); i++) {
    const q = path[i], t = q.map(bpIn).find(v => v && !v.pr);
    if (q.length === 1) seen++;
    g.ball.h = t ? t.h : q[0]; bpDirty();
    if (!BP.fast) yield bpWait(70);
    if (q.includes(g.ref)) { bpLog("The ball hits the Ref."); yield* bpScatter(g.ref, {keep: 1}); return; }
    if (t) { yield* bpBallHit(t, Math.max(2, 7 - Math.max(1, seen)), 4, null, i ? path[i - 1][0] : t.h, {lab: "Launched ball"}); return; }
  }
  if (a < 6) return;
  const w = path[path.length - 1], b = bpD6(), d = bpD6(), tow = b <= 3;
  bpPlain("Ricochet: direction, then distance", [b, d], {res: `${tow === (sg > 0) ? "right" : "left"} half, ${d} hex${d === 1 ? "" : "es"}`});
  yield* bpDice("The ball bounces back", "");
  const st = w.find(h => BP_C[h].r * sg * (tow ? 1 : -1) > 0), dir = sg > 0 ? (tow ? 1 : 2) : (tow ? 4 : 5);
  g.ball.h = st; bpDirty();
  yield* bpScatter(st, {dir, dist: d, keep: 1});
}
const bpRefL = n => { const g = BP.g, S = new Map([[g.ref, 0]]), Q = [g.ref]; while (Q.length) { const h = Q.shift(), k = S.get(h); if (k >= n) continue; BP_N[h].forEach(j => { if (j >= 0 && !S.has(j) && !g.occ[j]) { S.set(j, k + 1); Q.push(j); } }); } return [...S.keys()].filter(h => (BP_C[h].t === "" || BP_C[h].t === "r" || h === g.ref) && g.ball.h !== h && !BP_EA[1].includes(h) && !BP_EA[-1].includes(h) || h === g.ref); };
function* bpEndRush() {
  const g = BP.g, s = g.side;
  if (g.stall) yield* bpFan(s, "a Stall nobody saw");
  if (g.snk && bpPitch(s).length > 6) yield* bpFan(s, "a Sneak nobody saw");
  bpSide(s).forEach(u => { if ("123".includes(u.loc)) u.loc = u.loc === "1" ? "b" : String(+u.loc - 1); });
  g.units.forEach(u => { u.tk = 0; u.cd = 0; });
  if (bpTeamT(s) === "rebs") { const n = g.acts.length >= 5 ? 2 : g.acts.length >= 3 ? 1 : 0; for (let i = 0; i < n; i++) bpDraw(s); if (n) bpLog(`Anarchic Rebellion: ${s ? "the AI draws" : "you draw"} ${bpPlus(n, "card")}.`, s); }
  const c = bpTop();
  g.disc.push(c);
  const L = bpRefL(BP_CARDS[c].ref);
  bpDirty();
  const h = yield {k: "ask", side: s, cells: L.filter(x => x !== g.ref), ref: 1, q: `Move the Ref up to ${BP_CARDS[c].ref} hexes`, opts: [{t: "Leave the Ref here", v: null, cls: "primary"}], ai: () => bpAiRef(L)};
  if (h != null && L.includes(h)) { g.ref = h; bpDirty(); yield bpWait(250); }
  g.jinx = null; g.inr = 0; g.end = null; g.fr = null;
  if (g.sd) { if (g.home !== s && g.score) g.win = g.score > 0 ? 0 : 1; }
}
function bpFinish(w, txt) { const g = BP.g; g.over = {w, txt: txt || ""}; g.phase = "over"; bpLog(txt || (w < 0 ? "The match is a draw." : `${bpEndName(w)} win${w ? "s" : ""} the match.`), w); }
const bpHands = s => BP.g.units.some(u => u.side === s && u.loc === "p" && bpHand(u));
function* bpMain() {
  const g = BP.g;
  if (g.phase === "setup") {
    for (; g.n < 2; g.n++) {
      const s = g.n ? 1 - g.home : g.home;
      if (!bpPitch(s).length) bpLine(s);
      if (!bpAI(s)) yield {k: "dep", side: s};
      bpLog(`${bpEndName(s)} (${g.n ? "Visiting" : "Home"}) set${s ? "s" : ""} up with ${bpPitch(s).length} Players.`, s);
      yield bpWait(400);
    }
    g.phase = "play";
  }
  while (g.phase === "play") {
    if (!g.inr) {
      if (g.win != null) { bpFinish(g.win, Math.abs(g.score) >= 7 ? `Landslide! ${bpEndName(g.win)} win${g.win ? "s" : ""}.` : ""); break; }
      if (g.rush >= 14) {
        if (g.score) { bpFinish(g.score > 0 ? 0 : 1); break; }
        if (g.sd) { bpFinish(-1); break; }
        g.sd = 1; g.rush = 0; bpLog("The score is level: Sudden Death. Nobody else may come on."); bpNote("Sudden Death!", 0, "☠");
      }
      if (g.sd) { const a = bpHands(0), b = bpHands(1); if (a !== b) { bpFinish(a ? 0 : 1, `Only ${a ? "you have" : "the AI has"} a Player left who can throw.`); break; } }
      g.rush++; g.side = g.rush % 2 ? g.home : 1 - g.home;
      Object.assign(g, {inr: 1, tok: 5, drawn: 0, end: null, capU: 0, ra: null, acts: [], stall: 0, snk: 0, sht: 0, fr: null, rid: 0, tick: (g.tick || 0) + 1});
      g.units.forEach(u => { u.tk = 0; u.cd = 0; });
      if (bpTeamT(g.side) === "kolossals") g.cd[g.side] = Math.max(0, bpPitch(g.side).length - 6);
      BP.sel = null; BP.way = null; bpDirty();
      bpLog(`Rush ${g.rush}: ${g.side ? "the AI" : "you"}.`, g.side);
      yield bpWait(500);
      if (g.ball.h == null && !g.ball.u) yield* bpLaunch();
    }
    while (!g.end) {
      const s = g.side, act = bpSide(s).some(u => bpKinds(u).length), sp = g.hand[s].some(c => ["tok"].includes(c));
      if (!act && !sp && !(g.tok > 0 && g.drawn < bpDrawMax(s))) break;
      const c = yield {k: "turn", side: s};
      if (!c || c.k === "end") break;
      yield* bpExec(c);
      g.fr = null; bpDirty();
    }
    if (g.end === "win") { bpFinish(g.win, `Landslide! ${bpEndName(g.win)} win${g.win ? "s" : ""}.`); break; }
    if (g.end === "ball") bpLog(`${bpEndName(g.side)} lost the ball, so the Rush ends.`, g.side);
    yield* bpEndRush();
  }
  bpSave();
}

function bpRun(v) {
  pcClockStop(BP.g);
  for (;;) {
    if (!BP.gen) return;
    if (BP.budget && Date.now() > BP.budget) { BP.pend = {v}; return; }
    const r = BP.gen.next(v);
    v = undefined;
    if (r.done) { BP.gen = null; BP.ask = null; if (!BP.fast) { bpSave(); bpRender(); } return; }
    const y = r.value;
    if (y.k === "ask") {
      if (bpAI(y.side)) { v = y.ai(); continue; }
      Object.assign(BP, {ask: y, to: null, tgt: null, mode: null}); bpSeat(y); bpRender(); return;
    }
    if (y.k === "turn") {
      if (bpAI(y.side)) {
        if (BP.fast) { v = bpAiPick(y.side); continue; }
        clearTimeout(BP.timer); bpRender();
        BP.timer = setTimeout(() => { if (BP.gen) bpRun(bpAiPick(y.side)); }, 40); return;
      }
      Object.assign(BP, {ask: y, more: 0, mode: null, to: null, tgt: null, opt: null, cdn: 0, card: null, ill: 0, sp: 0});
      bpSeat(y);
      if (y.fr) BP.sel = BP.g.fr.id; else { if (BP.sel && !(bpU(BP.sel) && bpU(BP.sel).side === bpMe() && bpKinds(bpU(BP.sel)).length)) { BP.sel = null; bpZoomOff(); } bpSave(); }
      bpRender(); return;
    }
    if (y.k === "dep") { Object.assign(BP, {ask: y, to: null}); bpSeat(y); bpSave(); bpRender(); return; }
    if (y.k === "wait") {
      if (BP.fast) continue;
      bpRender(); clearTimeout(BP.timer); BP.timer = setTimeout(() => bpRun(), y.ms); return;
    }
    if (y.k === "dice") {
      const rq = BP.rq.slice(); BP.rq = [];
      if (BP.fast || !rq.length) continue;
      bpRender();
      if (!BP.show) { clearTimeout(BP.timer); BP.timer = setTimeout(() => bpRun(), 500); return; }
      let gone = false;
      const G = BP.g, go = () => { if (gone || BP.g !== G) return; gone = true; bpRun(); };
      const pics = pcSides(rq, id => { const u = BP.g.units.find(q => q.id === id); return u && {img: u.img, side: u.side, lbl: u.lb, nm: u.n, cls: "pc-t"}; });
      if (!pcDice(() => rq.map((q, i) => ({label: q.lab, dice: q.mk(), who: q.who, res: q.res, pics: pics[i]})).filter(q => q.dice.length), `<b>${esc(y.title || "Dice")}</b><small>${esc(y.sub || "")}</small>`, null, go, "db")) { clearTimeout(BP.timer); BP.timer = setTimeout(go, 500); }
      return;
    }
  }
}
function bpSeat(y) {
  const g = BP.g, s = y.side, H = g.hand[s].length, tn = y.k === "turn", hide = tn ? H > 0 : y.k === "ask" && y.opts.some(o => /^Discard /.test(o.t));
  if (pcP(g) && g.pnp.seat !== s) BP.hv = 0;
  if (hide) BP.hv = 1;
  pcSeat(g, s, {why: tn ? y.fr ? "A free Action for one of your Players." : "Your Rush." : y.k === "dep" ? "Set up your line-up." : "You have a choice to make.", key: tn && s === g.side ? g.tick || 0 : null, ask: y.k === "dep" ? "dep" : null, act: s === g.side, hide, up: () => bpTimeUp(y)});
}
function bpTimeUp(y) {
  if (BP.ask !== y) return;
  BP.menu = null; BP.sel = null; bpZoomOff();
  if (y.k === "dep") { if (!bpPitch(y.side).length) bpLine(y.side); bpAnswer(1); }
  else bpAnswer(y.k === "ask" ? y.ai() : {k: y.fr ? "skip" : "end"});
}
function bpAnswer(v) { if (!BP.ask) return; v = pcNetOut(BP, v); Object.assign(BP, {ask: null, mode: null, to: null, tgt: null, opt: null, more: 0}); bpRun(v); }
function bpPump(ms) { BP.budget = Date.now() + ms; const p = BP.pend; BP.pend = null; bpRun(p ? p.v : undefined); BP.budget = 0; return !!BP.gen; }
function bpGo() { clearTimeout(BP.timer); BP.gen = bpMain(); BP.pend = null; bpRun(); }
