function apFl(u) { const b = apB(u); return !!b && b.type === "Flier"; }
function apFlAtt(u) { const n = apSt(u, "Att"); return apCrippled(u) ? Math.ceil(n / 2) : n; }
function apFlHover(u) { return apHas(u, "Hover"); }
function apFlState(u) { const A = apActOf(u); return A && A.fl; }
function apFlLen(u) { return Math.max(apLen(u), apWid(u)); }
function apFlOther(u) { return AP.g.units.filter(v => v !== u && apIn(v)); }
function apFlHits(u, x, y, a) { const P = apCorners(u, x, y, a), R = apRad(u); return apFlOther(u).filter(v => Math.hypot(v.x - x, v.y - y) <= R + apRad(v) + 0.01 && apOverlap(P, apCorners(v))); }
function apFlOff(u, x, y, a) { return apOffTable(apCorners(u, x, y, a)); }
function apFlFree(u, x, y, a, left) {
  for (let d = 0; d <= left + 1e-6; d += 0.25) { const p = apFwdPos(x, y, a, d); if (apFlOff(u, p.x, p.y, a)) return false; if (!apFlHits(u, p.x, p.y, a).length) return true; }
  return false;
}
function apFlSg(u) { return apHas(u, "Nimble") ? 3 : 4; }
function apFlMin(F) { return F.hov ? Math.min(4, F.M) : F.tot > 0 ? 0 : Math.min(4, F.M); }
function apFlWhy(u, F, d, S) {
  S = S || u;
  if (d > F.left + 1e-6) return `Only ${apFlN(F.left)}" of movement is left.`;
  if (F.tot + d < Math.min(4, F.M) - 1e-6) return `It must fly at least ${Math.min(4, F.M)}".`;
  const p = apFwdPos(S.x, S.y, S.a, d);
  if (apFlOff(u, p.x, p.y, S.a)) return "";
  if (apFlFree(u, p.x, p.y, S.a, F.left - d)) return "";
  const h = apFlHits(u, p.x, p.y, S.a)[0];
  return h ? `It cannot end on top of ${h.lbl}.` : "";
}
function apFlN(v) { return Math.abs(v - Math.round(v)) < 0.05 ? String(Math.round(v)) : v.toFixed(1); }
function apFlTargets(u, F, S) {
  S = S || u;
  if (F.att) return [];
  const out = [], R = apRad(u);
  apFlOther(u).forEach(v => {
    if (v.side === u.side || v.kr || v.surr || v.wreck) return;
    const f = apFwd(S.a), dx = v.x - S.x, dy = v.y - S.y, al = dx * f[0] + dy * f[1], ac = Math.abs(dx * f[1] - dy * f[0]), rr = R + apRad(v);
    if (ac > rr || al < -rr || al - rr > F.left) return;
    const V = apCorners(v);
    let on = false, dc = null;
    for (let d = Math.max(0.1, al - rr); d <= F.left + 1e-6; d += 0.1) {
      const p = apFwdPos(S.x, S.y, S.a, d), o = apOverlap(apCorners(u, p.x, p.y, S.a), V);
      if (o) on = true; else if (on) { dc = d; break; }
    }
    if (dc == null) return;
    const need = apFlSg(u) - F.seg, d = dc < need && need <= F.left + 1e-6 ? need : dc, p = apFwdPos(S.x, S.y, S.a, d);
    if (apFlOff(u, p.x, p.y, S.a) || !apFlFree(u, p.x, p.y, S.a, F.left - d)) return;
    out.push({v: v.id, d});
  });
  return out.sort((p, q) => p.d - q.d);
}

function apFlBegin(u) {
  const g = AP.g, A = g.act;
  if (!A.nerve) {
    A.nerve = true;
    if (apCrippled(u)) {
      const r = apRoll(6), ok = r >= 4;
      AP.rq.push({pr: [u.id], lab: `${u.lbl} is crippled: nerve test, 4+ needed`, dice: [pcDie("d6", r, u.side ? "A" : "S", ok)]});
      apLog(g, `${u.lbl} takes a nerve test (crippled flier): rolled ${r}, needed 4+, ${ok ? "passed" : "failed"}.`, u.side);
      if (!ok) { u.dead = g.turn || 1; A.ph = "done"; apLog(g, `${u.lbl} ${u.nm} leaves the battle and counts as destroyed.`, u.side); }
      apShow(() => { if (u.dead) apAfterMove(u); else apFlBegin(u); }, `${u.lbl} nerve test`, "");
      return;
    }
  }
  const m = apSt(u, "M"), M = u.dodge ? Math.ceil(m / 2) : m;
  if (u.dodge) { u.dodge = false; apLog(g, `${u.lbl} dodged an attack: its Movement is halved to ${M}" this activation.`, u.side); }
  A.fl = {M, left: M, seg: 0, tot: 0, att: false, hov: apFlHover(u)};
  apFlReady(u);
}
function apFlReady(u) {
  const g = AP.g, A = g.act, F = A.fl;
  A.ph = "fly";
  AP.turn = 0;
  if (apIsAI(u)) {
    if (!F.plan) F.plan = apFlPlan(u);
    apSave(); apRender();
    apTm(() => apFlAIGo(u), AP.fast ? 0 : 380);
    return;
  }
  if (F.tot > 0 && F.left < 0.05 && F.seg < apFlSg(u) - 1e-6) { apFlEnd(u); return; }
  AP.fd = apFlDef(u, F);
  apSave(); apRender();
}
function apFlDef(u, F) {
  for (let d = Math.floor(F.left); d >= 1; d--) { const p = apFwdPos(u.x, u.y, u.a, d); if (!apFlWhy(u, F, d) && !apFlOff(u, p.x, p.y, u.a)) return d; }
  return Math.max(0, Math.min(Math.floor(F.left), Math.min(4, F.M)));
}
function apFlLegal(u, F) { for (let d = 1; d <= F.left + 1e-6; d++) if (!apFlWhy(u, F, d)) return true; return false; }
function apFlGo(u, d, vid) {
  const g = AP.g, A = g.act, F = A.fl;
  d = Math.max(0, Math.min(F.left, d));
  const p = apFwdPos(u.x, u.y, u.a, d);
  u.x = p.x; u.y = p.y;
  F.left -= d; F.seg += d; F.tot += d;
  apLog(g, `${u.lbl} flies ${apFlN(d)}" straight ahead.`, u.side);
  if (apOffCheck(u)) { A.ph = "done"; apAfterMove(u); return; }
  const v = vid && apUnit(vid);
  if (v && apIn(v) && !F.att) { apFlAttack(u, v); return; }
  apFlReady(u);
}
function apFlTurn(u, d) {
  const g = AP.g, F = g.act.fl, mx = apTurnMax(u);
  d = Math.max(-mx, Math.min(mx, d));
  if (F.seg < apFlSg(u) - 1e-6 || !d) { apFlReady(u); return; }
  const p = apPivot(u, u.x, u.y, u.a, d);
  u.x = p.x; u.y = p.y; u.a = p.a;
  F.seg = 0;
  apLog(g, `${u.lbl} turns ${Math.abs(d)}° ${d > 0 ? "to starboard" : "to port"}.`, u.side);
  if (apOffCheck(u)) { g.act.ph = "done"; apAfterMove(u); return; }
  apFlReady(u);
}
function apFlTurnWhy(u, d) {
  const F = AP.g.act.fl, p = apPivot(u, u.x, u.y, u.a, d);
  if (apFlOff(u, p.x, p.y, p.a) || apFlFree(u, p.x, p.y, p.a, F.left)) return "";
  const h = apFlHits(u, p.x, p.y, p.a)[0];
  return h ? `No room: it would end on top of ${h.lbl}.` : "";
}
function apFlHoverTo(u, a) {
  u.a = ((a % 360) + 360) % 360;
  apLog(AP.g, `${u.lbl} hovers in place${a != null ? " and turns" : ""}.`, u.side);
  apFlEnd(u);
}
function apFlEnd(u) { AP.g.act.ph = "done"; apFlSlide(); apAfterMove(u); }

function apFlSlide() {
  const g = AP.g;
  g.units.filter(u => apIn(u) && apFl(u)).forEach(u => {
    if (!apFlHits(u, u.x, u.y, u.a).length) return;
    for (let r = 0.1; r < 14; r += 0.1) for (let k = 0; k < 32; k++) {
      const t = k / 32 * Math.PI * 2, x = u.x + Math.sin(t) * r, y = u.y - Math.cos(t) * r;
      if (apFlOff(u, x, y, u.a) || apFlHits(u, x, y, u.a).length) continue;
      u.x = x; u.y = y;
      apLog(g, `${u.lbl} moves ${r.toFixed(1)}" aside to make room.`, u.side);
      return;
    }
  });
}

function apFlNeed(v) { const z = apSize(v); return 5 - (z >= 4 ? 1 : 0) + (z === 1 ? 1 : 0); }
function apFlRet(u, v) {
  const P = apCorners(v), L = [v].concat(AP.g.units.filter(w => w !== v && w.side === v.side && !apFl(w) && apActive(w) && !apGd(w) && apPolyD(P, apCorners(w)) <= 3));
  const cs = L.reduce((t, w) => { const c = apFlCS(w); return t + c; }, 0);
  return {L, cs: apGd(v) ? Math.ceil(cs / 2) : cs};
}
function apFlCS(w) { if (w.ash || w.cs0) return 0; const b = apB(w), c = b ? +(b.stats.CS || 0) : 0; return apCrippled(w) ? Math.ceil(c / 2) : c; }
function apFlDice(u, n, need, col) { const R = []; for (let i = 0; i < n; i++) R.push(apRoll(10)); return {R, h: R.filter(r => r === 10 || r >= need).length, dmg: R.reduce((t, r) => t + (r === 10 ? 4 : r >= need ? 2 : 0), 0), dice: R.map(r => pcDie("d10", r, col, r === 10 || r >= need))}; }
function apFlAttack(u, v) {
  const g = AP.g, A = g.act;
  A.fl.att = true;
  g.kAtk = u.side;
  if (apFl(v)) {
    if (apIsAI(v)) { apFlDuel(u, v, apFlAIFight(u, v)); return; }
    A.ph = "fdef"; A.fdv = v.id; AP.sel = v.id;
    apSave(); apRender();
    return;
  }
  const gr = apGd(v), n = gr ? Math.ceil(apFlAtt(u) / 2) : apFlAtt(u), need = apFlNeed(v), z = apSize(v);
  const a = apFlDice(u, n, need, u.side ? "A" : "S"), Rt = apFlRet(u, v);
  AP.rq.push({pr: [u.id, v.id], lab: `${u.lbl} attacks ${v.lbl}: ${n} D10${gr ? " (halved, the target is grappled)" : ""}, ${need}+ hits for 2${z >= 4 ? " (+1 large target)" : z === 1 ? " (−1 tiny target)" : ""}, 10 for 4`, dice: a.dice});
  let b = {dmg: 0, h: 0};
  if (Rt.cs) {
    b = apFlDice(v, Rt.cs, 7, v.side ? "A" : "S");
    AP.rq.push({pr: [v.id, u.id], lab: `${Rt.L.map(w => w.lbl).join(", ")} retaliate${Rt.L.length > 1 ? "" : "s"}: ${Rt.cs} D10 (Crew Strength${gr ? ", halved" : ""}), 7+ hits for 2, 10 for 4`, dice: b.dice});
  }
  apLog(g, `${u.lbl} makes a hit-and-run attack on ${v.lbl} ${v.nm}: ${a.h} hit${a.h === 1 ? "" : "s"}. ${Rt.L.map(w => w.lbl).join(", ")} fire${Rt.L.length > 1 ? "" : "s"} back: ${b.h} hit${b.h === 1 ? "" : "s"}.`, u.side);
  apDamage(v, a.dmg, `attacked by ${u.lbl}`);
  g.kAtk = v.side;
  apDamage(u, b.dmg, `retaliation from ${v.lbl}`);
  apFlAfter(u, `${u.lbl} attacks ${v.lbl}`);
}
function apFlDuel(u, v, fight) {
  const g = AP.g, n = apFlAtt(u), a = apFlDice(u, n, fight ? 5 : 7, u.side ? "A" : "S");
  AP.rq.push({pr: [u.id, v.id], lab: `${u.lbl} attacks ${v.lbl} in the air: ${n} D10, ${fight ? "5+" : "7+ (dodging)"} hits for 2, 10 for 4`, dice: a.dice});
  let b = null;
  if (fight) { b = apFlDice(v, apFlAtt(v), 5, v.side ? "A" : "S"); AP.rq.push({pr: [v.id, u.id], lab: `${v.lbl} fights back: ${b.R.length} D10, 5+ hits for 2, 10 for 4`, dice: b.dice}); }
  else v.dodge = true;
  apLog(g, `${u.lbl} attacks ${v.lbl} ${v.nm} in the air, which ${fight ? "fights" : "dodges (Movement halved in its next activation)"}: ${a.h} hit${a.h === 1 ? "" : "s"}${b ? `, ${b.h} in return` : ""}.`, u.side);
  apDamage(v, a.dmg, `attacked by ${u.lbl}`);
  if (b) { g.kAtk = v.side; apDamage(u, b.dmg, `fight with ${v.lbl}`); }
  apFlAfter(u, `${u.lbl} and ${v.lbl} in the air`);
}
function apFlAfter(u, t) {
  AP.g.act.ph = "fly";
  apShow(() => { if (u.dead) { AP.g.act.ph = "done"; apAfterMove(u); } else apFlReady(u); }, t, "");
}

function apFlEDmg(n, need) { return n * (Math.max(0.1, (11 - need) / 10) * 2 + 0.2); }
function apFlVal(u, v) {
  const w = x => apCost(x) / Math.max(1, apSt(x, "SP"));
  let d, r;
  if (apFl(v)) { d = apFlEDmg(apFlAtt(u), 6); r = apFlEDmg(apFlAtt(v), 5) * 0.7; }
  else { d = apFlEDmg(apGd(v) ? Math.ceil(apFlAtt(u) / 2) : apFlAtt(u), apFlNeed(v)); r = apFlEDmg(apFlRet(u, v).cs, 7); }
  let s = d * w(v) - r * w(u) * 0.8;
  if (v.dmg + d >= apSt(v, "SP")) s += apCost(v) * 0.5;
  else if (!apCrippled(v) && v.dmg + d > apSt(v, "Nv")) s += apCost(v) * 0.12;
  if (u.dmg + r >= apSt(u, "SP")) s -= apCost(u) * 0.5;
  return s + 2;
}
function apFlAIFight(u, v) {
  const n = apFlAtt(u), m = apFlAtt(v), fight = v.dmg + apFlEDmg(n, 5) < apSt(v, "SP") || v.dmg + apFlEDmg(n, 7) >= apSt(v, "SP");
  return fight && (m * 1.4 + 1.5 >= n * 0.5 || u.dmg + apFlEDmg(m, 5) >= apSt(u, "SP"));
}
function apFlPos(u, x, y, a, foes, mn) {
  if (apFlOff(u, x, y, a)) return -80;
  const g = AP.g, P = apFwdPos(x, y, a, mn);
  let best = -6;
  foes.forEach(o => {
    const e = o.v, D = Math.hypot(e.x - x, e.y - y), rb = Math.abs(apRelB(u, x, y, a, e)), M = apSt(u, "M");
    const turn = rb <= 12 ? 1 : rb <= 45 ? 0.7 : rb <= 90 ? 0.4 : 0.15;
    const s = Math.max(-4, o.s) * turn - Math.max(0, D - (M - 3)) * 0.35;
    if (s > best) best = s;
  });
  if (apFlOff(u, P.x, P.y, a)) best -= apFlHover(u) ? 4 : 30;
  return best;
}
function apFlPlan(u) {
  const g = AP.g, F0 = g.act.fl, mx = apTurnMax(u), mn = Math.min(4, F0.M), C = [];
  const foes = g.units.filter(v => v.side !== u.side && !v.kr && !v.capt && apActive(v)).map(v => ({v, s: apFlVal(u, v)}));
  const add = (S, F, ops, val) => { if (apFlHits(u, S.x, S.y, S.a).length) return; C.push({ops, s: val + apFlPos(u, S.x, S.y, S.a, foes, mn)}); };
  const val = id => (foes.find(o => o.v.id === id) || {s: 0}).s;
  const go = (S, F, ops, v0, dep) => {
    const L = [];
    if (F.left > 0.05) {
      apFlTargets(u, F, S).forEach(t => L.push(t));
      const lo = F.tot > 0 ? Math.min(F.left, Math.max(1, apFlSg(u) - F.seg)) : mn;
      [lo, (lo + F.left) / 2, F.left].forEach(d => { d = Math.round(d * 2) / 2; if (d > 0 && d <= F.left && !L.some(q => !q.v && q.d === d) && !apFlWhy(u, F, d, S)) L.push({d}); });
    }
    L.forEach(t => {
      const p = apFwdPos(S.x, S.y, S.a, t.d), N = {x: p.x, y: p.y, a: S.a};
      if (apFlOff(u, N.x, N.y, N.a)) return;
      const Q = Object.assign({}, F, {left: F.left - t.d, seg: F.seg + t.d, tot: F.tot + t.d, att: F.att || !!t.v}), o = ops.concat([{t: "go", d: t.d, v: t.v || null}]), v1 = v0 + (t.v ? val(t.v) : 0);
      add(N, Q, o, v1);
      if (t.v && Q.left >= 0.5 && dep < 3) go(N, Q, o, v1, dep + 1);
      if (Q.seg >= apFlSg(u) - 1e-6 && dep < 3) [-mx, -mx / 2, mx / 2, mx].forEach(d => {
        const q = apPivot(u, N.x, N.y, N.a, d);
        if (apFlOff(u, q.x, q.y, q.a) || !apFlFree(u, q.x, q.y, q.a, Q.left)) return;
        const Z = {x: q.x, y: q.y, a: q.a}, W = Object.assign({}, Q, {seg: 0}), o2 = o.concat([{t: "turn", d}]);
        add(Z, W, o2, v1);
        if (W.left >= 1 && dep < 2) go(Z, W, o2, v1, dep + 1);
      });
    });
  };
  go({x: u.x, y: u.y, a: u.a}, F0, [], 0, 0);
  if (F0.hov) for (let a = 0; a < 360; a += 30) add({x: u.x, y: u.y, a: (u.a + a) % 360}, F0, [{t: "hov", a: (u.a + a) % 360}], -1);
  C.sort((p, q) => q.s - p.s);
  const err = (SK_DIF[g.dif] || SK_DIF.n)[1];
  if (C.length > 3 && pcErrH(`${g.eSeed}|${g.turn}|${u.id}|fly`) < err) return C[1 + Math.floor(pcErrH(`${g.eSeed}|${g.turn}|${u.id}|flyp`) * Math.min(5, C.length - 1))].ops.slice();
  return C[0] ? C[0].ops.slice() : [{t: "go", d: mn, v: null}];
}
function apFlAIGo(u) {
  const g = AP.g, A = g.act;
  if (!A || A.id !== u.id || A.ph !== "fly") return;
  const o = A.fl.plan.shift();
  if (!o) { apFlEnd(u); return; }
  if (o.t === "hov") apFlHoverTo(u, o.a);
  else if (o.t === "turn") apFlTurn(u, o.d);
  else apFlGo(u, o.d, o.v);
}

function apFlFloat(u) {
  const g = AP.g, A = g.act, F = A.fl, at = {x: u.x, y: u.y, r: apFlLen(u) / 2 + 0.3}, lbl = `${esc(u.lbl)} ${esc(u.nm)}`;
  if (A.ph === "fturn") {
    const mx = apTurnMax(u), why = AP.turn ? apFlTurnWhy(u, AP.turn) : "";
    return {...at, h: `<span class="sk-fwhy">${why ? `<b>${esc(why)}</b>` : `${lbl}: turn up to ${mx}°. ${AP.turn ? `${Math.abs(AP.turn)}° to ${AP.turn > 0 ? "starboard" : "port"}` : "Straight on"}`}</span>${apTurnBtns(mx)}<button class="tbtn" data-ap="flback">Cancel</button><button class="tbtn primary" data-ap="flturn" ${!AP.turn || why ? "disabled" : ""}>✓ Turn</button>`};
  }
  if (A.ph === "fhov") {
    return {...at, h: `<span class="sk-fwhy">${lbl} hovers: face any way. This ends its move.</span>${[-90, -15, 15, 90].map(d => `<button class="tbtn" data-ap="flh" data-d="${d}">${d < 0 ? "↺" : "↻"} ${Math.abs(d)}°</button>`).join("")}<button class="tbtn" data-ap="flback">Cancel</button><button class="tbtn primary" data-ap="flhov">✓ Hover here</button>`};
  }
  const d = AP.fd || 0, T = apFlTargets(u, F), stuck = !apFlLegal(u, F), why = stuck ? "" : d ? apFlWhy(u, F, d) : "", p = apFwdPos(u.x, u.y, u.a, d), off = d && apFlOff(u, p.x, p.y, u.a);
  const can = F.left >= 0.95, over = apFlHits(u, u.x, u.y, u.a).length, end = F.tot >= Math.min(4, F.M) - 1e-6 && !over;
  return {...at, h: `<span class="sk-fwhy">${lbl}: ${apFlN(F.left)}" of ${F.M}" left.${F.seg < apFlSg(u) - 1e-6 && F.left > 0.05 ? ` ${apFlN(apFlSg(u) - F.seg)}" more before a turn.` : ""}${why ? ` <b>${esc(why)}</b>` : off ? " <b>Warning: leaves the table.</b>" : ""}</span>${T.map(t => { const v = apUnit(t.v); return `<button class="tbtn primary" data-ap="flatt" data-v="${v.id}">⚔ ${esc(v.lbl)} <small>over it, ${apFlN(t.d)}"${apFl(v) ? "" : ` · ${apFlNeed(v)}+ · ${apFlRet(u, v).cs} dice back`}</small></button>`; }).join("")}${can ? `<button class="tbtn" data-ap="fldm" data-d="-1" ${d <= 1 ? "disabled" : ""}>−1"</button><button class="tbtn" data-ap="fldm" data-d="1" ${d + 1 > F.left + 1e-6 ? "disabled" : ""}>+1"</button><button class="tbtn" data-ap="flgo" ${!d || why ? "disabled" : ""}>✈ Fly ${d}"</button>` : ""}${F.seg >= 4 - 1e-6 ? `<button class="tbtn" data-ap="flt">↻ Turn</button>` : ""}${F.hov && !F.tot ? `<button class="tbtn" data-ap="flhv">⟳ Hover</button>` : ""}${end || (stuck && !F.hov) ? `<button class="tbtn" data-ap="flend">✓ End move</button>` : ""}`};
}
function apFlDefFloat(u, v) {
  const n = apFlAtt(u);
  return {x: v.x, y: v.y, r: apFlLen(v) / 2 + 0.3, h: `<span class="sk-fwhy">${esc(u.lbl)} (${apDiceTxt(n)}) attacks your ${esc(v.lbl)}. Fight: both hit on 5+. Dodge: hit on 7+ only, no strike back, next move halved.</span><button class="tbtn primary" data-ap="fldef" data-f="1">⚔ Fight <small>${apDiceTxt(apFlAtt(v))}</small></button><button class="tbtn" data-ap="fldef">↷ Dodge</button>`};
}
function apFlClick(k, t, u) {
  const g = AP.g, A = g.act, F = A && A.fl;
  if (k === "fldef") { if (A && A.ph === "fdef") { const v = apUnit(A.fdv); A.ph = "fly"; apFlDuel(u, v, !!t.dataset.f); } return true; }
  if (!F || u.side !== apMe() || AP.busy || !["fly", "fturn", "fhov"].includes(A.ph)) return false;
  if (k === "fldm") { AP.fd = Math.max(1, Math.min(Math.floor(F.left + 1e-6), (AP.fd || 0) + +t.dataset.d)); apRender(); return true; }
  if (k === "flgo") { if (AP.fd && !apFlWhy(u, F, AP.fd)) apFlGo(u, AP.fd, null); return true; }
  if (k === "flatt") { const o = apFlTargets(u, F).find(q => q.v === t.dataset.v); if (o) apFlGo(u, o.d, o.v); return true; }
  if (k === "flt") { A.ph = "fturn"; AP.turn = 0; apRender(); return true; }
  if (k === "flturn") { apFlTurn(u, AP.turn || 0); return true; }
  if (k === "flhv") { A.ph = "fhov"; AP.turn = 0; apRender(); return true; }
  if (k === "flh") { AP.turn = (((AP.turn || 0) + +t.dataset.d) % 360 + 540) % 360 - 180; apRender(); return true; }
  if (k === "flhov") { const d = AP.turn || 0; AP.turn = 0; apFlHoverTo(u, u.a + d); return true; }
  if (k === "flback") { A.ph = "fly"; AP.turn = 0; apRender(); return true; }
  if (k === "flend") { apFlEnd(u); return true; }
  return false;
}
function apFlTap(u, p) {
  const F = AP.g.act.fl, f = apFwd(u.a), d = Math.round((p.x - u.x) * f[0] + (p.y - u.y) * f[1]);
  if (d >= 1) AP.fd = Math.min(Math.floor(F.left + 1e-6), d);
}
function apFlPreview(u) {
  const A = AP.g.act, F = A.fl, n = v => v.toFixed(2), o = [];
  if (A.ph === "fdef") { const v = apUnit(A.fdv); return `<line x1="${n(u.x)}" y1="${n(u.y)}" x2="${n(v.x)}" y2="${n(v.y)}" class="ap-shot"/>`; }
  if (A.ph === "fturn") { const p = apPivot(u, u.x, u.y, u.a, AP.turn || 0), e = apFwdPos(p.x, p.y, p.a, F.left); return `<line x1="${n(p.x)}" y1="${n(p.y)}" x2="${n(e.x)}" y2="${n(e.y)}" class="ap-path next"/>` + apShipSvg(u, p.x, p.y, p.a, "ghost"); }
  if (A.ph === "fhov") return apShipSvg(u, u.x, u.y, u.a + (AP.turn || 0), "ghost");
  if (F.left < 0.95) return "";
  const m = apFwdPos(u.x, u.y, u.a, F.left), d = AP.fd || 0, p = apFwdPos(u.x, u.y, u.a, d), bad = !!apFlWhy(u, F, d) || apFlOff(u, p.x, p.y, u.a);
  o.push(`<line x1="${n(u.x)}" y1="${n(u.y)}" x2="${n(m.x)}" y2="${n(m.y)}" class="ap-path next"/><line x1="${n(u.x)}" y1="${n(u.y)}" x2="${n(p.x)}" y2="${n(p.y)}" class="ap-path${bad ? " bad" : ""}"/>`);
  apFlTargets(u, F).forEach(t => { const v = apUnit(t.v); o.push(`<circle cx="${n(v.x)}" cy="${n(v.y)}" r="1.3" class="pc-hit"/>`); });
  o.push(apShipSvg(u, p.x, p.y, u.a, "ghost" + (bad ? " bad" : "")));
  return o.join("");
}
function apFlSvg(u) {
  const b = apB(u), h = apLen(u) / 2, n = v => (v * h).toFixed(3), bal = /balloon|airship|altar|well of souls|wing?git/i.test(b.name), flock = /flock|swarm|flight|riders|parrots/i.test(b.name);
  const wing = (x, y, s) => `<path d="M${n(x)},${n(y - .1 * s)}C${n(x + .5 * s)},${n(y - .75 * s)} ${n(x + 1.1 * s)},${n(y - .6 * s)} ${n(x + 1.5 * s)},${n(y - .05 * s)}C${n(x + 1.15 * s)},${n(y - .12 * s)} ${n(x + 1 * s)},${n(y + .1 * s)} ${n(x + .9 * s)},${n(y + .32 * s)}C${n(x + .6 * s)},${n(y + .1 * s)} ${n(x + .35 * s)},${n(y + .2 * s)} ${n(x)},${n(y + .3 * s)}C${n(x - .35 * s)},${n(y + .2 * s)} ${n(x - .6 * s)},${n(y + .1 * s)} ${n(x - .9 * s)},${n(y + .32 * s)}C${n(x - 1 * s)},${n(y + .1 * s)} ${n(x - 1.15 * s)},${n(y - .12 * s)} ${n(x - 1.5 * s)},${n(y - .05 * s)}C${n(x - 1.1 * s)},${n(y - .6 * s)} ${n(x - .5 * s)},${n(y - .75 * s)} ${n(x)},${n(y - .1 * s)}Z" class="ap-wing"/><path d="M${n(x)},${n(y - .85 * s)}Q${n(x + .26 * s)},${n(y - .35 * s)} ${n(x + .13 * s)},${n(y + .3 * s)}L${n(x)},${n(y + .95 * s)}L${n(x - .13 * s)},${n(y + .3 * s)}Q${n(x - .26 * s)},${n(y - .35 * s)} ${n(x)},${n(y - .85 * s)}Z" class="ap-hull"/>`;
  if (bal) return `<ellipse rx="${n(.72)}" ry="${n(1.02)}" class="ap-hull"/><path d="M0,${n(-1.02)}Q${n(.5)},0 0,${n(1.02)}Q${n(-.5)},0 0,${n(-1.02)}Z" class="ap-wing"/><rect x="${n(-.22)}" y="${n(-.3)}" width="${n(.44)}" height="${n(.6)}" rx=".05" class="ap-deck"/>`;
  return flock ? wing(0, -.5, .52) + wing(-.55, .35, .48) + wing(.55, .35, .48) : wing(0, 0, 1);
}
