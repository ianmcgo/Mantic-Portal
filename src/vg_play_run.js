const vpEdge = u => VP.g.scn === 2 && u.side !== VP.g.att ? (u.x < 18 ? {d: u.x, a: Math.PI} : {d: 36 - u.x, a: 0}) : VP.g.scn === 2 ? (u.y < 18 ? {d: u.y, a: -Math.PI / 2} : {d: 36 - u.y, a: Math.PI / 2}) : u.side ? {d: u.y, a: -Math.PI / 2} : {d: 36 - u.y, a: Math.PI / 2};
function vpHold(o) {
  const T = VP.g.units.filter(u => vpOn(u) && !u.wag && !u.kd && vpRectD(o.x, o.y, u) <= 0.84);
  const c = s => T.some(u => u.side === s), f = s => T.some(u => u.side === s && !vpA(u, "Worthless") && !vpEng(u).length);
  return f(0) && !c(1) ? 0 : f(1) && !c(0) ? 1 : -1;
}
function vpScore() {
  const g = VP.g;
  if (g.scn === 2) { const v = [0, 0]; v[g.att] = g.vp[g.att]; v[1 - g.att] = Math.floor(g.lost[g.att] / 10); return v; }
  const v = [0, 0];
  g.obj.forEach(o => { const h = vpHold(o); if (h >= 0) v[h] += o.v; });
  return v;
}
const vpWin = () => {};
function vpBroke(s) {
  const g = VP.g, L = g.units.filter(u => u.side === s && !u.wag && !u.sum), on = L.filter(u => !u.dead), f = g.fac[s];
  if (f === "undead" || f === "dust") { const C = L.filter(u => vpIs(u, "Command")); return C.length ? !C.some(u => !u.dead) : on.length * 2 < L.length; }
  if (f === "brotherhood") { const K = L.filter(u => /Knight/.test(u.n) || vpRace(u, "Knight") || vpIs(u, "Spellcaster")); if (K.length) return K.filter(u => u.dead).length * 2 > K.length; }
  if (f === "adwarfs") { const N = L.filter(u => !/Slave(?! Driver)/.test(u.n)); return N.filter(u => !u.dead).length * 2 < N.length; }
  return on.length * 2 < L.length;
}
function* vpOff(title, plus, labs) {
  for (;;) {
    const a = vpRoll(8), b = vpRoll(8), p = plus || [0, 0];
    vpQ(title, () => [vpD8(a, 0), vpD8(b, 1)], {res: `You ${a}${p[0] ? " + 1" : ""}, AI ${b}${p[1] ? " + 1" : ""}`});
    yield* vpDice(title, "");
    if (a + p[0] !== b + p[1]) return a + p[0] > b + p[1] ? 0 : 1;
  }
}

function vpDepOK(u, x, y, a) {
  const g = VP.g, C = vpC(u, x, y, a), s = u.side;
  if (!vpFits(u, x, y, a)) return "There is no room there.";
  if (vpInTer(x, y, "imp")) return "Models cannot stand there.";
  const inn = (y0, y1) => C.every(p => p[1] >= y0 - 0.01 && p[1] <= y1 + 0.01);
  if (g.scn === 2) {
    if (s !== g.att) {
      if (!inn(16, 20)) return "Defenders start on the road.";
      const W = g.units.filter(w => w.wag), left = g.units.filter(v => v.side === s && !v.wag && v.x == null && v !== u).length, need = W.filter(w => !g.units.some(v => v.side === s && !v.wag && v !== u && v.x != null && vpD(v, w) < 0.1) && apPolyD(C, vpC(w)) >= 0.1).length;
      return need > left ? "Every wagon needs a model touching it." : "";
    }
    if (!inn(0, 6) && !inn(30, 36)) return "Attackers start within 6\" of the two long edges.";
    const top = y < 18, n = k => g.units.filter(v => v.side === s && v !== u && v.x != null && (v.y < 18) === k).length, left = g.units.filter(v => v.side === s && v.x == null && v !== u).length;
    const mis = Math.max(0, 2 - n(true) - (top ? 1 : 0)) + Math.max(0, 2 - n(false) - (top ? 0 : 1));
    return mis > left ? "At least 2 models must start on each edge." : "";
  }
  if (inn(g.zone[s][0], g.zone[s][1])) return "";
  if (!u.scout) return "Models start within 4\" of their own table edge.";
  const far = s ? 20 : 16;
  if (s ? C.some(p => p[1] > far) : C.some(p => p[1] < far)) return "Scouts start more than 12\" from the enemy deployment area.";
  if (g.units.some(v => v.side !== s && vpOn(v) && apPolyD(C, vpC(v)) <= 12)) return "Scouts start more than 12\" from enemies.";
  if (g.obj.some(o => vpRectD(o.x, o.y, {...u, x, y, a}) < 4.79)) return "Scouts start at least 4\" from objectives.";
  return "";
}
function vpAutoDep(u) {
  const g = VP.g, s = u.side, f = s ? 1 : -1, L = [], front = !(u.W.length || u.S.length) || u.md > 4;
  if (g.scn === 2) {
    if (s !== g.att) {
      const W = g.units.filter(w => w.wag);
      W.forEach(w => { for (let k = 0; k < 4; k++) for (let o = -1.2; o <= 1.2; o += 0.4) { const an = w.a + k * Math.PI / 2, d = (k % 2 ? w.w : w.l) / 2 + u.l / 2 + 0.04, x = w.x + Math.cos(an) * d - Math.sin(an) * o, y = w.y + Math.sin(an) * d + Math.cos(an) * o; L.push([x, y, an, (g.units.some(v => v.side === s && !v.wag && vpOn(v) && vpD(v, w) < 0.1) ? 0 : 20) - g.units.filter(v => v.side === s && !v.wag && vpOn(v) && Math.hypot(v.x - x, v.y - y) < 5).length + vpRnd()]); } });
      for (let i = 0; i < 60; i++) { const y = vpRnd() < 0.5 ? 17 : 19; L.push([2 + vpRnd() * 32, y, y < 18 ? -Math.PI / 2 : Math.PI / 2, vpRnd() * 4 - g.units.filter(v => v.side === s && vpOn(v) && Math.abs(v.x - 18) < 20).length * 0]); }
    } else for (let i = 0; i < 80; i++) { const top = vpRnd() < 0.5, x = 4 + vpRnd() * 28, y = top ? 5.9 - u.l / 2 - (front ? 0 : 1.8) : 30.1 + u.l / 2 + (front ? 0 : 1.8), n = g.units.filter(v => v.side === s && vpOn(v) && (v.y < 18) === top).length; L.push([x, y, top ? Math.PI / 2 : -Math.PI / 2, -n * 0.5 - Math.min(...g.units.filter(w => w.wag).map(w => Math.abs(w.x - x))) * 0.3 + vpRnd() * 2]); }
  } else {
    const e = s ? 4 : 32, zy = front ? e - f * (u.l / 2 + 0.03) : e - f * (u.l / 2 + 1.7);
    for (let i = 0; i < 90; i++) {
      const x = 1.5 + vpRnd() * 33, near = g.units.filter(v => v.side === s && vpOn(v) && Math.abs(v.x - x) < 3).length;
      let v = -near * 0.8 + vpRnd() * 1.5;
      v += Math.max(...g.obj.map(o => o.v * 1.2 - Math.abs(o.x - x) * 0.35 - Math.abs(o.y - e) * 0.05));
      L.push([x, zy, s ? Math.PI / 2 : -Math.PI / 2, v]);
    }
    if (u.scout) for (let i = 0; i < 160; i++) { const x = 1.5 + vpRnd() * 33, y = s ? 5 + vpRnd() * 14.5 : 31 - vpRnd() * 14.5; L.push([x, y, s ? Math.PI / 2 : -Math.PI / 2, 4 + Math.max(...g.obj.map(o => o.v * 1.4 - Math.hypot(o.x - x, o.y - y) * 0.5)) + vpRnd() - g.units.filter(v => v.side === s && vpOn(v) && Math.hypot(v.x - x, v.y - y) < 4).length]); }
  }
  L.sort((a, b) => b[3] - a[3]);
  for (const [x, y, a] of L) if (!vpDepOK(u, x, y, a)) return {id: u.id, x, y, a};
  if (g.scn === 2 && s !== g.att) for (let y = 16.6; y < 20; y += 0.7) for (let x = 1; x < 35; x += 0.6) if (!vpDepOK(u, x, y, -Math.PI / 2)) return {id: u.id, x, y, a: -Math.PI / 2};
  const Y = g.scn === 2 ? [5, 3, 1, 31, 33, 35] : s ? [3.3, 2, 1, 0.8] : [32.7, 34, 35, 35.2];
  for (const y of Y) for (let x = 1; x < 35.2; x += 0.5) for (const a of [s ? Math.PI / 2 : -Math.PI / 2, 0]) if (!vpDepOK(u, x, y, a)) return {id: u.id, x, y, a};
  return null;
}
function vpDepNext(s) { const L = vpSide(s).filter(u => u.x == null), sc = u => u.scout && VP.g.scn === 1 && VP.g.dstep !== 2; return L.filter(u => !sc(u)); }
function vpDepPlace(c) { const u = vpU(c.id); Object.assign(u, {x: c.x, y: c.y, a: c.a}); vpDirty(); }
function* vpDepTurn(s) {
  const g = VP.g, L = vpDepNext(s);
  if (!L.length) return;
  const w = u => u.pts + (vpIs(u, "Command") ? 30 : 0) + (u.S.length ? 15 : 0);
  if (vpAI(s)) { const u = L.slice().sort((a, b) => w(a) - w(b))[0], c = vpAutoDep(u); if (c) vpDepPlace(c); else { u.dead = 1; vpLog(`${vpNm(u)} has no room to deploy.`, s); } yield vpPace(260); return; }
  for (;;) {
    const c = yield {k: "dep", side: s};
    if (c.all) { vpDepNext(s).forEach(u => { const q = vpAutoDep(u); if (q) vpDepPlace(q); else u.dead = 1; }); return "all"; }
    vpDepPlace(c);
    return;
  }
}
function* vpDeploy() {
  const g = VP.g;
  if (g.scn === 2) {
    for (const s of [1 - g.att, g.att]) while (vpDepNext(s).length) yield* vpDepTurn(s);
    g.dfin = 1 - g.att;
  } else {
    let s = g.first;
    g.dstep = g.dstep || 1;
    for (; g.dstep < 3; g.dstep++) {
      if (g.dstep === 2 && g.dfin != null) s = g.dfin;
      while (vpDepNext(0).length || vpDepNext(1).length) {
        if (vpDepNext(s).length) { yield* vpDepTurn(s); if (!vpDepNext(s).length && g.dfin == null) g.dfin = s; }
        s = 1 - s;
      }
    }
  }
  g.start = [0, 1].map(k => vpSide(k).length);
  const w = yield* vpOff(`First Turn: ${g.dfin ? "the AI" : "you"} finished deploying first, +1`, [g.dfin === 0 ? 1 : 0, g.dfin === 1 ? 1 : 0]);
  const f = yield {k: "ask", side: w, q: "You won the roll. Who takes the first Turn?", opts: [{t: "I go first", v: w, cls: "primary"}, {t: "The AI goes first", v: 1 - w}], ai: () => w};
  g.fin = f;
  vpLog(`${vpCap(vpWho(f, "take", "takes"))} the first Turn.`, f);
}

function* vpPower() {
  const g = VP.g;
  for (const s of [g.fin, 1 - g.fin]) {
    const L = vpSide(s).filter(vpOn), D = ["R", "R", "R"];
    L.forEach(u => {
      if (vpFoes(u).some(v => vpA(v, "Lust for Power") && vpTouch(u, v))) return;
      let P = u.pd.split("").filter(Boolean);
      if (vpA(u, "Will of the Brood") && P.includes("R") && L.some(v => v.n.includes("Birthing Daughter") && v !== u && vpIn(u, v, 6))) P[P.indexOf("R")] = "W";
      if (P.length && vpFoeAura(u, "Power Hex", 6)) { const i = P.includes("B") ? P.indexOf("B") : P.includes("W") ? P.indexOf("W") : 0; P[i] = {B: "W", W: "R", R: ""}[P[i]]; P = P.filter(Boolean); }
      D.push(...P);
    });
    vpFoes({side: s === 0 ? 1 : 0}).length;
    L.filter(u => vpA(u, "Lust for Power")).forEach(u => vpFoes(u).forEach(v => { if (v.pd && vpTouch(u, v)) D.push("R"); }));
    const R = D.map(c => ({c, i: vpRoll(6) - 1})), val = () => R.reduce((a, d) => a + VG_PF[d.c][d.i], 0), show = Q => () => Q.map(d => vgPDie(d.c, d.i));
    vpQ(`${s ? "The AI rolls" : "You roll"} for Power`, show(R.map(d => ({...d}))), {res: `${val()} Power`, who: s});
    const cm = L.filter(u => vpIs(u, "Command")).length, avg = {R: 5 / 6, W: 7 / 6, B: 11 / 6}, low = R.filter(d => VG_PF[d.c][d.i] < avg[d.c]).sort((a, b) => (avg[b.c] - VG_PF[b.c][b.i]) - (avg[a.c] - VG_PF[a.c][a.i])).slice(0, cm);
    if (low.length) {
      yield* vpDice(`Power for Round ${g.round}`, "");
      if (yield {k: "ask", side: s, q: `You rolled ${val()} Power. Your Command model${cm > 1 ? "s" : ""} may re-roll ${cm > 1 ? `up to ${cm} dice` : "1 die"}.`, opts: [{t: `🎲 Re-roll the ${low.length > 1 ? `${low.length} lowest dice` : "lowest die"}`, v: 1, cls: "primary"}, {t: "Keep it", v: 0}], ai: 1}) { low.forEach(d => { d.i = vpRoll(6) - 1; }); vpQ(`${s ? "The AI re-rolls" : "You re-roll"} ${low.length} Power ${low.length > 1 ? "Dice" : "Die"}`, show(low.map(d => ({...d}))), {who: s, res: `${val()} Power in all`}); }
    }
    g.pw[s] = val() + (g.carry ? g.carry[s] : 0);
    vpLog(`${s ? "The AI has" : "You have"} ${g.pw[s]} Power this Round.`, s);
    yield* vpDice(`Power for Round ${g.round}`, `${s ? "AI" : "You"}: ${g.pw[s]}`);
  }
  g.carry = null;
}
function* vpRoundStart() {
  const g = VP.g;
  g.round++; g.phase = "start"; g.stop = [0, 0]; g.act = null; g.ta = 0; g.dark = null; g.nf = null;
  vpDirty();
  vpLog(`Round ${g.round}`, null); vpNote(`Round ${g.round}`, 0, "⚔");
  for (const s of [0, 1]) {
    const b = vpBroke(s) ? 1 : 0;
    if (b && !g.brk[s]) { vpLog(`${s ? "The AI's" : "Your"} Warband is broken. Models that are not Engaged take a Fallback Check when they activate.`, s); vpNote("Warband broken", s, "⚑"); }
    g.brk[s] = b;
  }
  yield* vpPower();
  const l = 1 - g.fin, z = vpSide(l).find(u => vpOn(u) && vpHasAb(u, "Seize the Moment", 2));
  if (z && (yield* vpAskDo(l, `${g.fin ? "The AI takes" : "You take"} the first Turn.`, "Seize the Moment, go first instead (2 Power)", () => VP.g.pw[l] > 4))) { vpUse(z, "Seize the Moment", 2); z.once["Seize the Moment"] = 1; g.fin = l; }
  g.side = g.fin; g.fin0 = g.fin; g.fin = null; g.phase = "play";
}
function* vpEndPhase() {
  const g = VP.g;
  g.phase = "end";
  for (const u of g.units.filter(v => vpOn(v) && vpA(v, "Defensive Toxins"))) for (const t of vpFoes(u).filter(v => vpTouch(u, v))) if (!t.dead) { const w = yield* vpArmour(u, t, 1, {arm: vpArmNeed(t, 2, 1)}, {mel: 1}); yield* vpHurt(t, w, {mel: 1, by: u}); }
  for (const u of g.units.filter(v => vpOn(v) && vpA(v, "Tormentor Flails"))) {
    const T = vpFoes(u).filter(t => vpIn(u, t, 3) && vpLos(u, t)), p = g.pw[u.side];
    if (!T.length || !p) continue;
    const n = yield {k: "ask", side: u.side, dock: 1, q: `Tormentor Flails: ${vpNm(u)} may strike ${T.length} enem${T.length > 1 ? "ies" : "y"} within 3". Dice for each?`, opts: [{t: "None", v: 0}].concat([1, 2, 3, 4].filter(k => k <= p).map(k => ({t: `${k} (${k} Power)`, v: k}))), ai: () => Math.min(4, p)};
    if (n) { vpUse(u, "Tormentor Flails", n); const m = u.md; u.md = n; for (const t of T) if (!t.dead && !u.dead) yield* vpMelee(u, t, {ret: 1, nopre: 1}); u.md = m; }
  }
  yield* vpDice("End Phase", "");
  for (const s of [g.fin || 0, 1 - (g.fin || 0)]) {
    while (g.pw[s] > 0) {
      const L = vpSide(s).filter(u => vpOn(u) && u.fat).sort((a, b) => vpWorth(b) - vpWorth(a));
      if (!L.length) break;
      const v = L.length <= g.pw[s] ? (L.forEach(u => { u.fat = 0; g.pw[s]--; }), vpLog(`${s ? "The AI clears" : "You clear"} all Fatigue.`, s), null) : yield {k: "ask", side: s, units: L.map(u => u.id), q: `End Phase: spend 1 Power (${g.pw[s]} left) to clear Fatigue from a model.`, opts: L.slice(0, 12).map((u, i) => ({t: vpNm(u), v: u.id, cls: i ? "" : "primary"})).concat([{t: "Done", v: null}]), ai: () => L[0].id};
      if (!v) break;
      vpU(v).fat = 0; g.pw[s]--; vpLog(`${vpNm(vpU(v))} loses its Fatigue.`, s);
    }
  }
  const sc = vpScore();
  g.carry = [0, 1].map(s => g.fac[s] === "salamanders" ? Math.min(3, g.pw[s]) : 0);
  g.pw = [0, 0]; g.eff = [{}, {}];
  g.units.forEach(u => { u.done = 0; u.eff = u.pinT ? {pin: 1} : {}; u.pinT = 0; u.used = {}; u.rgn = 0; u.fbk = 0; u.rearOf = null; u.hh = 0; });
  vpDirty();
  if (g.scn === 2) { if (Math.max(...sc) >= 12) return true; }
  if (!vpSide(0).filter(vpOn).length && !vpSide(1).filter(vpOn).length) return true;
  if (g.round >= g.maxR) {
    if (g.maxR === 5) { const r = vpOne(`${g.fin ? "The AI" : "You"} finished first. Sixth Round`, 6, g.fin || 0, [null, null]); yield* vpDice("A sixth Round?", r.ok ? "The game goes on" : "The game ends"); if (r.ok) { g.maxR = 6; vpLog("A sixth Round is played.", null); return false; } }
    return true;
  }
  return false;
}
function vpFinish() {
  const g = VP.g, v = vpScore();
  g.over = {v, w: v[0] === v[1] ? -1 : v[0] > v[1] ? 0 : 1, lost: g.lost.slice()};
  g.phase = "over"; g.vpF = v;
  vpLog(g.over.w < 0 ? `The game is a draw, ${v[0]} to ${v[1]}.` : `${g.over.w ? "The AI wins" : "You win"}, ${v[0]} to ${v[1]}.`, g.over.w < 0 ? null : g.over.w);
}

function* vpMain() {
  const g = VP.g;
  if (g.phase === "roll") {
    if (g.scn === 2) {
      if (g.att == null) g.att = yield* vpOff("Roll for who attacks");
      if (!g.units.some(u => u.wag)) [8.4, 18, 27.6].forEach((x, i) => g.units.push({id: "w" + i, side: 1 - g.att, wag: 1, n: "Wagon", lb: `Wagon ${i + 1}`, sh: "Wagon", h: 3, ar: 4, ne: 9, wn: 6, w: 2, l: 3.2, r: 1, x, y: 18, a: 0, wd: 0, fat: 0, done: 1, kd: 0, br: 0, dead: 0, pts: 0, A: [], k: [], W: [], S: [], c: [], races: [], os: [], eff: {}, used: {}, once: {}, ov: [], md: 0, img: "", pd: "", f: "", uid: "", sp: 0, me: 9, ra: 9, rd: 0}));
      vpLog(`${g.att ? "The AI attacks. You guard the wagons." : "You attack. The AI guards the wagons."}`, g.att);
    } else { g.first = yield* vpOff("Roll to deploy first"); vpLog(`${vpCap(vpWho(g.first, "place", "places"))} the first model.`, g.first); }
    g.phase = "deploy"; vpDirty();
  }
  if (g.phase === "deploy") { yield* vpDeploy(); g.phase = "next"; vpSave(); }
  for (;;) {
    if (g.phase === "over") return;
    if (g.phase === "next" || g.phase === "start") { if (g.phase === "start") g.round--; yield* vpRoundStart(); vpSave(); }
    if (g.phase === "play") yield* vpPlay();
    if (yield* vpEndPhase()) { vpFinish(); return; }
    g.phase = "next";
    vpSave();
  }
}
const vpUndone = s => vpSide(s).filter(u => vpOn(u) && !u.done);
const vpHeroes = s => VP.g.pw[s] > 0 && !(VP.g.dark && VP.g.dark[s]) ? vpSide(s).filter(u => vpOn(u) && u.done && !u.fat && !u.nohero) : [];
function* vpPlay() {
  const g = VP.g;
  for (;;) {
    if (g.stop[0] && g.stop[1]) return;
    const s = g.side;
    if (!g.act && !g.ta && !g.stop[s]) {
      if (g.darkN === s) { g.dark = [0, 0]; g.dark[s] = 1; g.darkN = null; vpLog(`Dark Magic: ${vpWho(s, "cannot", "cannot")} spend Power this Turn.`, s); }
      g.tab = null;
      g.units.forEach(u => { if (u.eff.me7 && u.side !== s) delete u.eff.me7; });
    }
    if (!g.stop[s] && !g.act && !g.ta && !vpUndone(s).length && !vpHeroes(s).length) { g.stop[s] = 1; if (g.fin == null) g.fin = s; vpLog(`${s ? "The AI has" : "You have"} finished this Round.`, s); }
    if (g.stop[s]) { g.side = 1 - s; g.ta = 0; g.dark = null; continue; }
    const c = yield {k: "turn", side: s};
    if (!c) continue;
    if (c.k === "finish") {
      if (!g.act && !g.ta && !vpUndone(s).length) { g.stop[s] = 1; if (g.fin == null) g.fin = s; vpLog(`${s ? "The AI has" : "You have"} finished this Round.`, s); g.side = 1 - s; }
      continue;
    }
    if (c.k === "next") { if (g.ta && !g.act) vpPass(); continue; }
    yield* vpExec(c);
    yield* vpDice("", "");
    if (g.act) { const u = vpU(g.act.id); if (!vpOn(u)) yield* vpClose(); else if (!vpMore(u)) yield* vpClose(); }
    if (!g.act && g.ta) {
      const can = g.ta === 1 && !g.grpT && g.pw[s] > 0 && !(g.dark && g.dark[s]) && vpUndone(s).length;
      if (!can) vpPass();
    }
    vpSave();
  }
}
function vpPass() { const g = VP.g; g.tn = (g.tn || 0) + 1; g.ta = 0; g.grpT = 0; g.dark = null; g.side = 1 - g.side; vpDirty(); }
function vpMore(u) {
  const K = vpCan(u), A = K.A;
  if (A.end || A.tire) return false;
  if (vpAI(u.side)) return true;
  return !!(K.walk || K.run || K.stand || K.melee || K.brace || K.brk || (K.shoot && vpGuns(u).some(w => w.free || !w.long || K.lo)) || K.cast || vpAbs1(u).length);
}
function vpTake(u, k, long) {
  const A = VP.g.act, lim = A.fs || A.her ? 1 : 2;
  A.u.push(k);
  if (long) A.lg = 1;
  else if (!A.lg && A.n < lim) A.n++;
  else A.fa = 1;
}
function* vpOpenAct(u, o) {
  const g = VP.g, her = o && o.her, grp = o && o.grp;
  if (g.act && g.act.id === u.id) return true;
  if (g.act) yield* vpClose();
  if (!her && !grp && g.ta === 1) { g.pw[u.side]--; vpLog(`${s0(u.side)} an extra activation (1 Power).`, u.side); }
  if (her) { g.pw[u.side]--; vpLog(`${vpNm(u)}: Heroic Effort (1 Power).`, u.side); vpNote("Heroic Effort", u.side, "★"); }
  g.act = {id: u.id, u: [], n: 0, lg: 0, fs: u.fat && !her ? 1 : 0, fa: 0, her: her ? 1 : 0, grp: grp || null};
  u.rearOf = vpFoes(u).filter(t => vpRear(u, t)).map(t => t.id);
  vpDirty();
  if (her) return true;
  if (u.br) { u.br = 0; }
  const eng = vpEng(u).length;
  if (vpA(u, "Helping Hand") && !u.hh) { u.hh = 1; if (vpOne(`${vpNm(u)}: Helping Hand`, 7, u.side, [u.id, null]).ok) { g.pw[u.side]++; vpLog("Helping Hand: 1 more Power.", u.side); } }
  if (u.regen && u.wd && !u.rgn) { u.rgn = 1; if (vpOne(`${vpNm(u)}: Regenerate`, u.regen, u.side, [u.id, null]).ok) { u.wd--; vpLog(`${vpNm(u)} regenerates a wound.`, u.side); vpNote(`${vpNm(u)} +1`, u.side, "✚"); } }
  if (u.fat && u.head && !grp) { if (vpOne(`${vpNm(u)}: Headstrong`, vpFacIs(u.side, "dwarfs") && vpRace(u, "Dwarf") ? 5 : 6, u.side, [u.id, null]).ok) { u.fat = 0; g.act.fs = 0; vpLog(`${vpNm(u)} shakes off its Fatigue.`, u.side); } }
  const chill = vpFoeAura(u, "Chilling Presence", 3);
  if ((g.brk[u.side] || chill) && !eng && !u.fbk && !(grp && grp.i)) {
    u.fbk = 1;
    if (!vpUnbreak(u)) {
      const pm = vpFacIs(u.side, "ratkin") && vpRace(u, "Ratkin") ? vpPals(u).filter(v => vpRace(v, "Ratkin") && !v.grunt && !v.ffl && vpIn(u, v, 6)).length : 0;
      if (!(yield* vpNerve(u, pm, "Fallback Check"))) { u.ffl = 1; yield* vpDice("Fallback Check", `${vpNm(u)} falls back`); yield* vpFall(u); return false; }
      yield* vpDice("Fallback Check", "Passed");
    }
  }
  if (vpA(u, "Sick 'em")) {
    const T = vpFoes(u).filter(t => vpD(u, t) <= 7);
    u.mawp = null;
    if (T.length) u.mawp = yield {k: "ask", side: u.side, foes: T.map(t => t.id), q: "Sick 'em: put the Mawpup beside which enemy? It gives 1 more Melee die and Vicious against it.", opts: T.slice(0, 8).map(t => ({t: vpNm(t), v: t.id})).concat([{t: "Nobody", v: null}]), ai: () => T.sort((a, b) => vpRaw(u, b).m - vpRaw(u, a).m)[0].id};
  }
  return true;
}
const s0 = s => s ? "The AI buys" : "You buy";
function* vpFall(u) {
  const g = VP.g, slave = vpFacIs(u.side, "adwarfs") && /Slave(?! Driver)/.test(u.n);
  if (slave) { yield* vpKill(u, null, "the Slave runs away"); g.act.end = 1; return; }
  let b = u.kd ? vpSp(u) : vpSp(u) * 2;
  if (u.kd) { u.kd = 0; vpDirty(); }
  const E = vpEdge(u), F = vpField(u, b);
  let best = null;
  if (E.d > u.l / 2 + 0.3) for (let q = b; q > 0.4 && !best; q -= 0.75) for (const da of [0, 0.25, -0.25, 0.5, -0.5, 0.8, -0.8]) {
    const x = Math.max(u.l / 2 + 0.05, Math.min(36 - u.l / 2 - 0.05, u.x + Math.cos(E.a + da) * q)), y = Math.max(u.l / 2 + 0.05, Math.min(36 - u.l / 2 - 0.05, u.y + Math.sin(E.a + da) * q));
    if (vpCostAt(F, x, y) <= b + 0.02 && vpFits(u, x, y, E.a)) { best = [x, y]; break; }
  }
  if (best) { yield* vpStep(u, best[0], best[1], E.a, F); vpLog(`${vpNm(u)} falls back.`, u.side); vpNote(`${vpNm(u)} falls back`, u.side, "⚑"); yield vpPace(450); }
  if (vpEdge(u).d <= u.l / 2 + 0.3) if (!(yield* vpNerve(u, 0, "at the table edge"))) { yield* vpKill(u, null, "fled the field"); }
  yield* vpDice("Fallback Check", "");
  if (g.act) g.act.end = 1;
}
function* vpClose() {
  const g = VP.g, A = g.act, u = vpU(A.id);
  if (!A) return;
  if (u && !u.dead) {
    if (A.fs && !A.fa) u.fat = 0;
    if (A.fa || A.her || A.tire) vpFat(u);
    if (A.frag && !vpA(u, "Unnatural Immunity") && vpOne(`${vpNm(u)}: Fragstim, a wound on`, 5, u.side, [u.id, null]).ok) yield* vpHurt(u, 1, {});
    u.done = 1; u.rearOf = null; u.nohero = A.her ? 0 : 0;
    if (g.mustN && !u.dead) g.mustN = null;
  }
  g.act = null;
  vpDirty();
  if (A.grp && A.grp.i + 1 < A.grp.ids.length) {
    const G = {...A.grp, i: A.grp.i + 1}, v = vpU(G.ids[G.i]);
    if (vpOn(v) && !v.done) { yield* vpOpenAct(v, {grp: G}); return; }
  }
  if (!A.her || 1) g.ta++;
  if (A.grp) g.grpT = 1;
}

const vpCost2 = (u, L, T) => L.reduce((a, n) => a + vpCostOf(u, n, T[n] == null ? 1 : T[n]), 0);
const vpKt = u => vpFacIs(u.side, "salamanders") && vpRace(u, "Salamander") && !vpA(u, "Shieldbreaker Hammer");
function vpMTog(u, t) { const L = Object.keys(VP_MT).filter(n => vpHasAb(u, n, VP_MT[n]) && !(n === "Head Swing" && t && t.wag)); if (vpKt(u) && vpCanPay(u.side, 1)) L.push("Kthorlaq's Hand"); return L; }
function vpRTog(u, w) {
  const W = {"Leaping Firebolt": /^Firebolt/, "Sharp Shooter": /Bow/, "Poison Blades": /[Bb]lade|Knives|Thrown|Throwing/, "Nature's Inferno": /Elemental Fire/, "Death's Embrace": /Unnatural Fire/, "Gun Smoke": /[Pp]istol/, "Go Long": /Blight/};
  const L = Object.keys(VP_RT).filter(n => vpHasAb(u, n, VP_RT[n]) && W[n].test(w.n));
  if (vpKt(u) && vpCanPay(u.side, 1)) L.push("Kthorlaq's Hand");
  return L;
}
function vpSTog(u, s) {
  const L = Object.keys(VP_ST).filter(n => n !== "Range Boost" ? vpHasAb(u, n, VP_ST[n]) && (n === "Lash" ? s.n === "Lightning Bolt" : n === "Extend Protection" ? s.n === "Shield" : n === "Famulus" ? s.d > 0 : s.long) : s.r && vpHasAb(u, n, vpRB(u)[0]));
  if (vpKt(u) && s.d && vpCanPay(u.side, 1)) L.push("Kthorlaq's Hand");
  return L;
}
const vpRx = (u, ab) => (ab.includes("Leaping Firebolt") || ab.includes("Go Long") ? 3 : 0);
const VP_TC = {...VP_MT, ...VP_RT, "Kthorlaq's Hand": 1};
function vpPayT(u, L) { L.forEach(n => { const c = VP_TC[n]; if (n === "Kthorlaq's Hand") { VP.g.pw[u.side]--; vpLog(`${vpNm(u)}: Kthorlaq's Hand.`, u.side); } else vpUse(u, n, c); }); }

function* vpExec(c) {
  const g = VP.g;
  if (c.k === "group") { yield* vpGroup(c); return; }
  const u = vpU(c.id);
  if (!u || !vpOn(u)) return;
  if (!g.act || g.act.id !== u.id) {
    if (g.act && g.act.grp) return;
    if (u.done ? !(vpHeroes(u.side).includes(u) && !g.ta) : g.ta && g.pw[u.side] < 1) return;
    if (!(yield* vpOpenAct(u, {her: u.done}))) return;
    yield* vpDice(vpNm(u), "");
  }
  const A = g.act, K = vpCan(u), t = c.t ? vpU(c.t) : null, sp = vpSp(u);
  if (c.k === "end") { A.end = 1; return; }
  if (A.fa && c.k !== "ab") return;
  const fa0 = A.fa;
  if (c.k === "stand") {
    if (!K.stand) return;
    vpTake(u, "stand"); u.kd = 0; vpDirty();
    if (!vpFits(u, u.x, u.y, u.a, {eng: 1})) { const q = vpNearFit(u, u.x, u.y, u.a, {eng: 1}); if (q) Object.assign(u, q); }
    vpLog(`${vpNm(u)} stands up.`, u.side); vpNote(`${vpNm(u)} stands up`, u.side, "⬆");
    yield vpPace(250);
  }
  if (c.k === "walk" || c.k === "run") {
    if (!K[c.k]) return;
    const b = c.k === "walk" ? sp : sp * K.runR, F = vpField(u, b);
    if (!vpFits(u, c.x, c.y, c.a, vpNearK(u)) || vpCostAt(F, c.x, c.y) > b + 0.15) return;
    vpTake(u, c.k, c.k === "run" && !A.frag);
    yield* vpStep(u, c.x, c.y, c.a, F);
    vpLog(`${vpNm(u)} ${c.k === "walk" ? "walks" : "runs"}.`, u.side);
    yield vpPace(380);
  }
  if (c.k === "charge" || c.k === "wengage") { yield* vpCharge(u, t, c); }
  if (c.k === "melee") {
    if (!K.melee || !t || !vpTouch(u, t)) return;
    vpTurnTo(u, t); vpTake(u, "melee");
    yield* vpStrike(u, t, c, {});
  }
  if (c.k === "shoot") {
    const w = vpGun(u, c.w);
    if (!w || !t) return;
    const lng = (w.reload || w.long) && !c.half, ab = (c.ab || []).filter(n => vpRTog(u, w).includes(n));
    if (!w.free && (lng ? !K.lo : !K.shoot)) return;
    if (lng) vpFace(u, t.x, t.y);
    if (!vpShotOK(u, w, t, {rx: vpRx(u, ab)})) return;
    if (!w.free) vpTake(u, "shoot", lng);
    if (w.ab) { vpUse(u, w.ab, w.cost); if (w.one) u.once[w.ab] = 1; }
    vpPayT(u, ab);
    if (ab.includes("Gun Smoke")) { u.eff.stealth = 1; u.eff.dodge = 1; }
    if (c.add && vpCanPay(u.side, 1)) g.pw[u.side]--; else c.add = 0;
    if (w.dodgy) { const r = vpOne("Dodgy Grenades, it goes off early on", 7, u.side, [u.id, null]); if (r.ok) { yield* vpHurt(u, yield* vpArmour(null, u, 1, {arm: vpArmNeed(u, 1, 1)}, {}), {}); yield* vpDice("Dodgy Grenades", "It blew up early"); return; } }
    const r = yield* vpShoot(u, w, t, {ab, add: c.add, half: c.half, rx: vpRx(u, ab), nowd: w.pull, same: A.grp && A.grp.k === "shoot" && A.grp.t === t.id, grp: A.grp ? 1 : 0});
    if (w.pull && r.h && !t.dead && !vpIs(t, "Large")) { const x = u.x + Math.cos(u.a) * (u.l / 2 + t.l / 2 + 0.03), y = u.y + Math.sin(u.a) * (u.l / 2 + t.l / 2 + 0.03); if (vpFits(t, x, y, u.a + Math.PI, {eng: 1})) { yield* vpStep(t, x, y, u.a + Math.PI); vpFat(t); vpLog(`${vpNm(t)} is pulled in.`, u.side); } }
    if (w.tire) A.tire = 1;
    if (A.grp && A.grp.k === "shoot" && !A.grp.t) A.grp.t = t.id;
  }
  if (c.k === "cast") {
    const s = vpSpell(u, c.s);
    if (!s || !K.cast || (A.sp || []).filter(n => n === c.s).length >= (A.cack ? 2 : 1)) return;
    const ab = (c.ab || []).filter(n => vpSTog(u, s).includes(n)), lng = vpSpLong(s, c.b, ab);
    if (lng ? !K.lo : !K.sh && !(K.fo && !A.u.includes("cast"))) return;
    if (c.b && !vpCanPay(u.side, vpBCost(s))) return;
    vpTake(u, "cast", lng); (A.sp = A.sp || []).push(c.s);
    if (ab.includes("Kthorlaq's Hand")) g.pw[u.side]--;
    if (c.add && vpCanPay(u.side, 1)) g.pw[u.side]--; else c.add = 0;
    yield* vpCast(u, {...c, ab});
  }
  if (c.k === "brace") {
    if (!K.brace) return;
    if (c.a != null) vpFits(u, u.x, u.y, c.a, {eng: 1}) && (u.a = c.a);
    if (A.grp && A.grp.k === "def") A.end = 1; else vpTake(u, "brace", !u.defend);
    u.br = 1; vpDirty();
    vpLog(`${vpNm(u)} braces.`, u.side); vpNote(`${vpNm(u)} braces`, u.side, "🛡");
    yield vpPace(250);
  }
  if (c.k === "break") {
    if (!K.brk) return;
    const E = vpEng(u), ign = E.map(e => e.id), F = vpField(u, sp * 2, ign);
    vpTake(u, "run", 1);
    let ev = 0;
    vpLog(`${vpNm(u)} breaks away.`, u.side);
    if (vpHasAb(u, "Evade", 1)) ev = yield* vpAskDo(u.side, `${vpNm(u)} breaks away.`, "Evade, no free attacks and it Braces (1 Power)", true);
    if (ev) vpUse(u, "Evade", 1);
    else for (const e of E) if (!u.dead && !u.kd && !vpRear(u, e)) yield* vpMelee(e, u, {brk: 1, nopre: 1});
    yield* vpDice(`${vpNm(u)} breaks away`, "");
    if (!u.dead && !u.kd) { yield* vpStep(u, c.x, c.y, c.a, F); if (ev) u.br = 1; yield vpPace(350); }
  }
  if (c.k === "ab") {
    const d = VP_T[c.n], q = vpAbs1(u).find(x => x.n === c.n);
    if (!q) return;
    const tt = c.t ? vpU(c.t) : null, n = d.num ? Math.max(1, Math.min(g.pw[u.side], c.num || 1)) : 1;
    if (d.long) vpTake(u, "ab", 1);
    if (d.short) vpTake(u, "ab");
    vpUse(u, c.n, d.c * n);
    A["m" + c.n] = 1;
    if (d.turn) { g.tab = c.n; }
    if (d.war && d.fac && !d.many) g.eff[u.side][c.n] = 1;
    if (d.once) u.once[c.n] = 1;
    yield* d.run(u, tt, n);
    vpDirty();
    if (d.ends) A.end = 1;
    yield* vpDice(c.n, "");
  }
  if (A.fa && !fa0 && !u.dead && u.wd && vpHasAb(u, "The Binding", 1) && (yield* vpAskDo(u.side, `${vpNm(u)} took a Fatigue Action.`, "The Binding, recover a wound (1 Power)", true))) { vpUse(u, "The Binding", 1); u.wd--; }
}
const vpNearK = u => ({near: VP.g.units.filter(v => v.kd && !v.dead && v.side !== u.side && vpD(u, v) < 1).map(v => v.id)});
function* vpStrike(u, t, c, o) {
  const A = VP.g.act, ab = (c.ab || []).filter(n => vpMTog(u, t).includes(n));
  vpPayT(u, ab);
  if (c.add && !ab.includes("Frenzy") && vpCanPay(u.side, 1)) VP.g.pw[u.side]--; else c.add = 0;
  if (ab.includes("Wild Attack") && A) A.tire = 1;
  yield* vpFight(u, t, {...o, ab, add: c.add});
}
function* vpFleeQ(u, t) {
  const g = VP.g, s = t.side;
  if (t.wag || t.kd || vpEng(t).length) return false;
  const gob = vpFacIs(s, "goblins") && vpRace(t, "Goblin") && !t.done && !t.fat && vpCanPay(s, 1), esc2 = !gob && vpHasAb(t, "Escape!", 2);
  if (!gob && !esc2) return false;
  const c = gob ? 1 : 2, far = vpSp(t);
  if (!(yield* vpAskDo(s, `${vpNm(u)} wants to Engage ${vpNm(t)}.`, `${gob ? "Flee!" : "Escape!"} Walk ${far}" away and become Fatigued (${c} Power)`, () => { const e = vpEv(vpMelSpec(u, t, {ch: 1}), t, {mel: 1}), sp = vpGoTo(u, t, vpSp(u) * 2); return e.k > 0.45 && sp && sp.cost + far * 0.8 > vpSp(u) * 2; }))) return false;
  if (gob) g.pw[s]--; else vpUse(t, "Escape!", 2);
  yield* vpFlee(t, u, far); vpFat(t); vpDirty();
  yield vpPace(400);
  return true;
}
function* vpCharge(u, t, c) {
  const g = VP.g, A = g.act, K = vpCan(u), run = c.k === "charge", b = vpSp(u) * (run ? K.runR : 1);
  if (!t || (run ? !K.run : !K.walk)) return false;
  let s = vpGoTo(u, t, b);
  if (!s) return false;
  let rear = vpRear(u, t), los = vpLos(u, t, null, null, vpFront(u, t, u.x, u.y, u.a) ? null : Math.atan2(t.y - u.y, t.x - u.x), {ogre: vpA(u, "Through the Legs")}) || (A.grp && A.grp.los);
  if (yield* vpFleeQ(u, t)) {
    s = vpGoTo(u, t, b);
    if (!s) { vpLog(`${vpNm(u)} can no longer reach.`, u.side); vpTake(u, c.k === "charge" ? "run" : "walk", run); const w = Math.atan2(t.y - u.y, t.x - u.x); let q = null; const F = vpField(u, vpSp(u)); for (let d = vpSp(u); d > 0.5 && !q; d -= 0.5) { const x = u.x + Math.cos(w) * d, y = u.y + Math.sin(w) * d; if (vpCostAt(F, x, y) <= vpSp(u) && vpFits(u, x, y, w)) q = [x, y]; } if (q) yield* vpStep(u, q[0], q[1], w, F); A.end = 1; return false; }
    rear = vpRear(u, t);
  }
  vpTake(u, run ? "run" : "walk", run && !A.frag);
  if (!VP.fast) VP.way = {id: u.id, P: [[u.x, u.y], [s.x, s.y]]};
  Object.assign(u, {x: s.x, y: s.y, a: s.a, ov: s.ov ? [t.id] : []});
  g.units.forEach(v => { if (v !== t) v.ov = v.ov.filter(i => i !== u.id); });
  g.n++; vpDirty();
  vpLog(`${vpNm(u)} ${run && los ? "charges" : "engages"} ${t.wag ? "a wagon" : vpNm(t)}.`, u.side);
  yield vpPace(420);
  const o = {ch: run && los ? 1 : 0, hz: s.hz, rear, fury3: A.fury3};
  if (c.hold) return o;
  if (run && los) { A.u.push("melee"); yield* vpStrike(u, t, c, o); }
  return o;
}

const vpGrpC = L => 2 - (vpFacIs(L.side, "salamanders") && vpRace(L, "Salamander") && vpIs(L, "Command") ? 1 : 0);
const VP_GK = {assault: {n: "Group Assault", t: "Up to 3 models Run into the same enemy, then all of them attack"}, shoot: {n: "Group Shoot", t: "Up to 3 models each Walk and Shoot in one Turn"}, def: {n: "Group Defence", t: "Up to 3 models each Walk and then Brace"}, tide: {n: "Green Tide", t: "A Group Assault where every Orc has 1 more Crushing Strength", as: "assault"}, howl: {n: "Alpha Howl!", t: "A Group Assault where every member has Bloodlust", as: "assault"}, wall: {n: "Shield Wall", t: "A Group Assault where those who Retaliate have -2 to hit", as: "assault"}};
const vpGrpFit = u => vpOn(u) && !u.done && !u.fat && !u.kd;
function vpGrpKinds(u) {
  if (!vpGrpFit(u) || VP.g.act || VP.g.ta) return [];
  const p = VP.g.pw[u.side], L = [], ok = c => vpCanPay(u.side, c);
  if (!vpPals(u).some(v => vpGrpFit(v) && vpIn(u, v, 3))) return [];
  if (ok(vpGrpC(u))) L.push("assault", "shoot", "def");
  if (vpFacIs(u.side, "orcs") && ok(2)) L.push("tide");
  if (vpHasAb(u, "Alpha Howl!", 2)) L.push("howl");
  if (vpHasAb(u, "Shield Wall", 2)) L.push("wall");
  return L;
}
const vpGrpM = (u, k) => vpPals(u).filter(v => vpGrpFit(v) && vpIn(u, v, 3) && (k !== "wall" || vpIs(v, "Command") || vpIs(v, "Warrior") || vpIs(v, "Support")));
function vpGrpT(u, ids, t) {
  const T = [t].concat(vpFoesW(t.side === u.side ? t : u).filter(v => v !== t && vpIn(v, t, 3))), out = [];
  ids.forEach(id => { const v = vpU(id); out.push(vpTouch(v, t) ? {id, t: t.id, in: 1} : vpGoTo(v, t, vpSp(v) * 2) ? {id, t: t.id} : (q => q ? {id, t: q.id} : {id, t: null})(T.slice(1).find(q => vpGoTo(v, q, vpSp(v) * 2)))); });
  return out;
}
function* vpGroup(c) {
  const g = VP.g, L = vpU(c.ids[0]), G = VP_GK[c.g], kind = G.as || c.g;
  if (g.act || g.ta || !vpGrpKinds(L).includes(c.g) || c.ids.length < 2) return;
  const ids = [c.ids[0]].concat(c.ids.slice(1, 3).filter(i => vpGrpM(L, c.g).some(v => v.id === i)));
  if (ids.length < 2) return;
  if (c.g === "howl" || c.g === "wall") vpUse(L, G.n, 2); else { g.pw[L.side] -= c.g === "tide" ? 2 : vpGrpC(L); vpLog(`${vpNm(L)} leads a ${G.n}.`, L.side); vpNote(G.n, L.side, "⚑"); }
  if (kind !== "assault") { yield* vpOpenAct(L, {grp: {k: kind, ids, i: 0}}); return; }
  const t = vpU(c.t), los = vpLos(L, t, null, null, Math.atan2(t.y - L.y, t.x - L.x)), M = [];
  if (!(yield* vpOpenAct(L, {grp: {k: "assault", ids: [L.id], i: 0}}))) { ids.slice(1).forEach(i => { vpU(i).done = 1; }); g.grpT = 1; return; }
  for (const id of ids) {
    const v = vpU(id), near = [t].concat(vpFoesW(v).filter(q => q !== t && vpIn(q, t, 3)));
    if (t.dead) break;
    const on = near.find(q => vpTouch(v, q));
    g.act = {id, u: [], n: 0, lg: 0, fs: 0, fa: 0, her: 0, grp: {k: "assault", ids: [id], i: 0, los}};
    v.br = 0;
    if (on) { M.push({v, t: on, o: {rear: vpRear(v, on)}}); continue; }
    for (const q of near) if (vpGoTo(v, q, vpSp(v) * 2)) { const o = yield* vpCharge(v, q, {k: "charge", hold: 1}); if (o) M.push({v, t: q, o}); break; }
  }
  const T0 = new Set();
  for (const m of M) {
    if (m.v.dead || m.v.kd || m.t.dead || !vpTouch(m.v, m.t)) { if (m.t.dead) T0.add(m.v); continue; }
    g.act = {id: m.v.id, u: ["run"], n: 0, lg: 1, fs: 0, fa: 0, her: 0, grp: {k: "assault", ids: [m.v.id], i: 0}};
    const same = M.filter(q => q.t === m.t && !q.v.dead && q.v.mob).length, e = {blood: m.v.eff.blood, cs: m.v.eff.cs};
    if (c.g === "howl") m.v.eff.blood = 1;
    yield* vpStrike(m.v, m.t, {add: vpAI(L.side) && g.pw[L.side] > 1 ? 1 : 0, ab: []}, {...m.o, hold: 1, grp: ids, mob: same > 1 ? same : 0, gcs: c.g === "tide" ? 1 : 0, wall: c.g === "wall" ? 1 : 0});
    m.v.eff.blood = e.blood;
    if (m.t.dead) M.filter(q => q.t === m.t).forEach(q => T0.add(q.v));
  }
  for (const v of T0) if (!v.dead) yield* vpFollow(v);
  ids.forEach(id => { const v = vpU(id); if (!v.dead) v.done = 1; });
  g.act = null; g.ta = 1; g.grpT = 1; vpDirty();
}
