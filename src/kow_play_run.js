const k4pAI = s => !!P4.auto || (s === 1 && !pcP(P4.g));
const k4pWho = (s, you, it) => s ? `The AI ${it}` : `You ${you}`;
const k4pHer = s => s ? "the AI's" : "your";
function k4pAsk(s, why, up) {
  const g = P4.g;
  if (!P4.auto && !pcNetG(g)) pcSeat(g, s, {why, key: g.turn ? `${g.turn}|${s}` : null, ask: g.turn ? null : `${g.phase}|${g.units.filter(kpIn).length}`, up});
  k4pSave(); k4pRender();
}

function k4pNow() {
  const g = P4.g, p = g.phase;
  if (p === "over") return null;
  return {s: p === "roll" || p === "ready" ? 0 : p === "zone" || p === "pick1" ? g.win1 : p === "deploy" ? g.depSide : g.side, key: g.turn ? `${g.turn}|${g.side}` : null, ask: g.turn ? null : `${p}|${g.units.filter(kpIn).length}`};
}
function k4pNowUp() {
  const g = P4.g, p = g.phase;
  Object.assign(P4, {menu: null, ord: null, undo: null, tg: null, cmd: null, brk: null});
  if (p === "roll") k4pEdgeRoll();
  else if (p === "zone") k4pDeploy(g.win1);
  else if (p === "tunnel") k4pTunEnd(g.side, k4pTunBest(g.side));
  else if (p === "redep") k4pRedEnd(g.side, k4pAI(g.side) ? k4pRedBest(g.side) : []);
  else if (p === "deploy") { const s = g.depSide; P4.place = null; k4pAIPlace(s); k4pDepSwap(s); k4pDepNext(); }
  else if (p === "scout") k4pScoutEnd(k4pScouts(g.side)[0]);
  else if (p === "ready") k4pFirst();
  else if (p === "pick1") k4pGo(g.win1);
  else if (p === "move") k4pToShoot();
  else if (p === "shoot") k4pEndShoot();
  else if (p === "fight") { if (g.cur) k4pFightRun(); else if (g.rg) k4pRegroup(k4pUnit(g.rg[0]), "hold"); else k4pFightGo(k4pAIPickFight(k4pFights())); }
}

function k4pTech(u) {
  if (!u.R.includes("Dubious Tech")) return;
  const r = kpRoll(6);
  k4pQ(`${k4pNm(u)}, Dubious Tech: a 1 explodes`, [pcDie("d6", r, k4pCol(u), r > 1)], null, [u.id]);
  if (r > 1) return;
  const L = P4.g.units.filter(v => kpIn(v) && (v === u || kpDist(u, v) <= 6));
  L.forEach(v => k4pHurt(v, 1));
  k4pLog(`Dubious Tech goes wrong: ${L.map(k4pNm).join(", ")} ${L.length > 1 ? "take" : "takes"} 1 damage${L.length > 1 ? " each" : ""}.`, u.side);
}
function k4pEmbig(u) {
  if (!u.R.includes("Embiggen") || u.emb === P4.g.tc) return;
  const v = k4pPals(u).filter(w => w.tr.includes("Big") && kpDist(u, w) <= 6).sort((a, b) => k4pBusy(b) - k4pBusy(a) || b.dmg / k4pNeB(b) - a.dmg / k4pNeB(a) || b.pts - a.pts)[0];
  if (!v) return;
  u.emb = P4.g.tc;
  k4pSetSt(v, "embg", 1, 1);
  k4pLog(`${k4pNm(v)} has +2 Nerve until the start of its next Turn (Embiggen).`, u.side);
}
function k4pNoArt(v) { const o = {}; Object.keys(v.na).forEach(k => { o[k] = v[k]; v[k] = v.na[k]; }); ["guns", "mag"].forEach(k => { v[k] = v[k].filter(q => !q.tmp); }); v.na = o; }
function k4pSilence(u) {
  const g = P4.g;
  if (!u.R.includes("Arcane Silence") || u.side !== g.side || u.sil === g.tc) return;
  const cost = v => (K4.artefacts.find(a => a.n === v.art) || {p: 0}).p || 0, v = k4pFoes(u).filter(w => w.na && w.art && !k4pSt(w, "sil") && kpDist(u, w) <= 12).sort((a, b) => cost(b) - cost(a) || b.pts - a.pts)[0];
  if (!v) return;
  const n = v.art;
  u.sil = g.tc;
  k4pNoArt(v);
  k4pSetSt(v, "sil", 1, 1);
  k4pLog(`Arcane Silence: ${n} of ${k4pNm(v)} does nothing until the end of its next Turn.`, u.side);
}
function k4pSteal() {
  const g = P4.g;
  g.units.filter(u => u.side === g.side && kpIn(u) && u.R.includes("Spellsteal") && u.ord !== "dbl" && u.ord !== "ch").forEach(u => k4pFoes(u).filter(v => kpDist(u, v) <= 18).forEach(v => v.mag.forEach(m => {
    if (m.self) return;
    const d = Math.min(5, m.d), i = u.mag.findIndex(q => q.stl && q.n === m.n);
    if (i < 0) u.mag.push({n: m.n, d, art: false, lib: false, stl: 1, tmp: g.tc});
    else if (d > u.mag[i].d) u.mag[i].d = d;
  })));
}
function k4pMad() {
  P4.g.units.filter(u => u.side === P4.g.side && kpIn(u) && u.R.includes("Method in Madness")).forEach(u => k4pPals(u).filter(v => v.tr.includes("Voidheart's Company") && kpDist(u, v) <= 12 && v.dmg + 1 <= k4pNeB(v) * 0.7 && v.ord !== "with" && k4pLinks(v).some(l => /^(Infantry|Cavalry|War Engine)/.test(l.v.cls))).forEach(v => {
    k4pHurt(v, 1);
    k4pSetSt(v, "mad", 1, 0);
    k4pLog(`Method in Madness: ${k4pNm(v)} takes 1 damage and has D3 more Attacks against Infantry, Cavalry and War Engines this Turn.`, u.side);
  }));
}
function k4pDoc() {
  P4.g.units.filter(u => u.side === P4.g.side && kpIn(u) && u.R.includes("Docamorragrok")).forEach(u => {
    const v = k4pPals(u).filter(w => kpDist(u, w) <= 6 && k4pNeB(w) < 99).sort((a, b) => k4pBusy(b) - k4pBusy(a) || b.dmg / k4pNeB(b) - a.dmg / k4pNeB(a) || b.pts - a.pts)[0];
    if (!v) return;
    k4pSetSt(v, "doc", 1, 1);
    k4pLog(`${k4pNm(v)} has +2 Nerve until the start of its next Turn (Docamorragrok).`, u.side);
  });
}
function k4pEye() {
  P4.g.units.filter(u => u.side === P4.g.side && kpIn(u) && u.R.includes("Eye in the Sky")).forEach(u => {
    const b = k4pPals(u).filter(v => v.tr.includes("Lobber") && !k4pSt(v, "eye") && k4pCan(v)).map(v => ({v, e: Math.max(0, ...k4pShots(v).map(s => s.e))})).sort((p, q) => q.e - p.e)[0];
    if (!b || !b.e) return;
    k4pSetSt(b.v, "eye", 1, 0);
    k4pLog(`${k4pNm(u)} spots for ${k4pNm(b.v)}, which has Elite this Ranged Phase (Eye in the Sky).`, u.side);
  });
}
function k4pPrep(u) {
  const g = P4.g, me = [u.id];
  k4pEmbig(u);
  if (k4pAI(u.side) && u.R.includes("Demonic Life-force")) k4pLifeAI(u);
  if (u.rgn !== g.tc && u.dmg && !k4pSt(u, "sear") && k4pHas(u, "Regeneration")) {
    const t = Math.max(2, (parseInt(k4pAll(u).find(r => r.n === "Regeneration").v) || 5) - (k4pSt(u, "flesh") ? 1 : 0)), D = Array.from({length: u.dmg}, () => kpRoll(6)), n = D.filter(v => v >= t).length;
    u.rgn = g.tc;
    k4pQ(`${k4pNm(u)} regenerates on ${t}+`, D.map(v => pcDie("d6", v, k4pCol(u), v >= t)), null, me);
    u.dmg -= n;
    k4pLog(`${k4pNm(u)} regenerates ${n} damage.`, u.side);
  }
  if (u.dmg && u.R.includes("Healing Brew") && !u.used.brew) {
    const r = kpRoll(6), n = k4pHeal(u, r > 3 ? 2 : 1);
    u.used.brew = 1;
    k4pQ(`${k4pNm(u)} drinks the Healing Brew`, [pcDie("d6", r, "W")], `${n} damage back`, me);
    k4pLog(`${k4pNm(u)} drinks the Healing Brew and regains ${n} damage.`, u.side);
  }
}
function k4pAfter(u) {
  const g = P4.g;
  if (!kpIn(u)) return;
  k4pCmdLose(u);
  k4pSilence(u);
  if (k4pHas(u, "Cloak of Death")) k4pFoes(u).forEach(v => { if (v.clk === g.tc || kpDist(u, v) > 6) return; v.clk = g.tc; k4pHurt(v, 1); k4pLog(`Cloak of Death: ${k4pNm(v)} takes 1 damage.`, u.side); if (k4pSt(u, "chil")) k4pFrost(v); });
  if (k4pOwn(u).some(r => r.n === "Radiance of Life")) [u].concat(k4pPals(u)).forEach(v => { if (v.rad === g.tc || !v.dmg || k4pSt(v, "sear") || kpDist(u, v) > 6 || !k4pHas(u, "Radiance of Life", "", v)) return; v.rad = g.tc; v.dmg--; k4pLog(`Radiance of Life: ${k4pNm(v)} regains 1 damage.`, u.side); });
}
const k4pLink = (u, t, face) => { P4.g.links.push({a: u.id, b: t.id, fa: "front", fb: face}); };
function k4pThunder(u, t, n) {
  const k = n + k4pVar(u, "Wild Charge", "c").f;
  k4pSetSt(u, "rt", k, 0);
  k4pLog(`Rolling Thunder: ${k4pNm(u)} has ${k4pPl(k, "more Attack")} against ${k4pNm(t)}.`, u.side);
}
function k4pTrap(u, t) {
  if (!k4pSt(t, "trap")) return;
  const n = k4pRollV({f: 0, k: 1, d: 6}, `Bear Traps: damage on ${k4pNm(u)}`, [t.id, u.id]);
  k4pLog(`Bear Traps: ${k4pNm(u)} takes ${k4pHurt(u, n)} damage.`, t.side);
}
function k4pDoCharge(u, c) {
  const t = k4pUnit(c.t);
  k4pTech(u);
  k4pPrep(u);
  if (c.rnd) {
    const n = k4pRollV(Object.assign(k4pChR(u).w, {f: 0}), `${k4pNm(u)}, Wild Charge: needs ${Math.ceil(c.rnd)}`, [u.id, t.id]);
    if (n < c.rnd - 0.001) { u.noCh = true; k4pLog(`${k4pNm(u)} rolls ${n} for Wild Charge and is out of range. It gets another order.`, u.side); return false; }
    if (u.R.includes("Rolling Thunder")) k4pThunder(u, t, n);
  }
  else if (u.R.includes("Rolling Thunder")) k4pThunder(u, t, k4pRollV(Object.assign(k4pChR(u).w, {f: 0}), `${k4pNm(u)}, Rolling Thunder`, [u.id, t.id]));
  if (c.bt) { u.used.boots = 1; k4pLog(`${k4pNm(u)} uses Sir Jesse's Boots of Striding.`, u.side); }
  P4.fx = {id: u.id, x: u.x, y: u.y, to: [c.x, c.y]};
  c.mv.forEach(([id, x, y]) => Object.assign(k4pUnit(id), {x, y}));
  Object.assign(u, {from: [u.x, u.y], x: c.x, y: c.y, a: c.a, ord: "ch", ch: true, hin: !!c.hin});
  k4pLink(u, t, c.face);
  k4pLog(`${k4pNm(u)} charges ${k4pNm(t)} in the ${K4P_FACE[c.face]}${c.hin ? ` (Hindered: ${c.hin})` : ""}.`, u.side);
  k4pTrap(u, t);
  k4pAfter(u);
  return true;
}
function k4pDoReform(u, r) {
  k4pPrep(u);
  const g = P4.g;
  P4.fx = {id: u.id, x: u.x, y: u.y, to: [r.x, r.y]};
  k4pUnlink(u);
  Object.assign(u, {from: null, x: r.x, y: r.y, a: r.a, ord: "reform"});
  r.to.forEach(([id, f]) => k4pLink(u, k4pUnit(id), f));
  const t = k4pUnit(r.to[0][0]);
  if (r.to.length === 1) { const fit = k4pFit(u, t, r.to[0][1]); if (fit && fit.length > 1) fit.forEach(q => Object.assign(q.u, {x: q.x, y: q.y})); }
  k4pLog(`${k4pNm(u)} Reforms${r.wrap ? ` into the ${K4P_FACE[r.to[0][1]]} of ${k4pNm(t)}` : ""}.`, u.side);
  k4pAfter(u);
}
function k4pDoWithdraw(u) {
  const g = P4.g, w = k4pWdPos(u);
  if (!w) return;
  k4pTech(u);
  k4pPrep(u);
  u.ord = "with";
  if (!w.free && k4pNerve(u, "withdraw", []) === 2) return;
  const was = u.wav, run = k4pSt(u, "runa") ? 1 : 0, n = k4pRollV({f: 0, k: 2 + run, d: 6}, `${k4pNm(u)} Withdraws ${2 + run}D6"`, [u.id]), V = apFwd(w.a), P = (x, y) => kpCorners(u, x, y, w.a);
  const wall = Q => k4pOff(Q) || g.ter.some(t => k4pTk(t) === "blocking" && apOverlap(Q, t.p, -0.02)), foe = Q => k4pFoes(u).find(v => !w.foes.includes(v) && !(k4pYield(v) && v.hero) && apPolyD(Q, kpCorners(v)) < 0.02), pal = Q => k4pPals(u).some(v => apOverlap(Q, kpCorners(v), -0.02));
  const x0 = u.x, y0 = u.y;
  k4pUnlink(u);
  let x = w.x, y = w.y, d = 0, end = "", ok = [x, y, 0];
  for (;;) {
    const nx = w.x - V[0] * (d + 0.1), ny = w.y - V[1] * (d + 0.1), Q = P(nx, ny);
    if (d >= n - 0.01 && !pal(P(x, y))) break;
    if (wall(Q)) { end = "wall"; if (pal(P(x, y))) [x, y, d] = ok; break; }
    if (foe(Q)) { if (d >= n - 0.01) { [x, y, d] = ok; end = "wall"; } else end = "foe"; break; }
    d += 0.1; x = nx; y = ny;
    if (!pal(Q)) ok = [x, y, d];
    if (d > n + 0.05 && !end) end = "pal";
  }
  Object.assign(u, {x, y, a: w.a});
  P4.fx = {id: u.id, x: x0, y: y0, to: [x, y]};
  k4pLog(`${k4pNm(u)} Withdraws ${d.toFixed(1)}".`, u.side);
  if (end === "foe") { k4pLog(`${k4pNm(u)} runs into an enemy.`, u.side); k4pRout(u); return; }
  if (foe(P(x, y))) { k4pRout(u); return; }
  if (end) { u.wav = true; k4pLog(`${k4pNm(u)} ${end === "wall" ? "is stopped" : "has to push past friends"} and is Wavering.`, u.side); }
  if (run) { u.wav = true; k4pLog(`${k4pNm(u)} is Wavering (Run Away!).`, u.side); }
  if (k4pHas(u, "Feint") && !u.wav && !was) u.feint = true;
  k4pAfter(u);
}

function k4pSlide(u, V, n, pals) {
  const g = P4.g;
  let m = 0, hit = null, x = u.x, y = u.y;
  while (m < n - 0.001) {
    const s = Math.min(0.1, n - m), nx = x + V[0] * s, ny = y + V[1] * s, Q = kpCorners(u, nx, ny, u.a);
    if (k4pOff(Q) || g.ter.some(t => k4pTk(t) === "blocking" && apOverlap(Q, t.p, -0.02)) || (!pals && k4pPals(u).some(v => apOverlap(Q, kpCorners(v), -0.02) && !apOverlap(kpCorners(u, x, y, u.a), kpCorners(v), -0.02)))) break;
    hit = k4pFoes(u).find(v => !k4pYield(v) && apPolyD(Q, kpCorners(v)) < 0.06);
    if (hit) break;
    x = nx; y = ny; m += s;
  }
  const bad = () => k4pFoes(u).concat(k4pPals(u)).some(v => apOverlap(kpCorners(u, x, y, u.a), kpCorners(v), -0.02));
  while (m > 0.05 && bad()) { x -= V[0] * 0.1; y -= V[1] * 0.1; m -= 0.1; hit = null; }
  P4.fx = {id: u.id, x: u.x, y: u.y, to: [x, y]};
  const S = [kpCorners(u), kpCorners(u, x, y, u.a)];
  Object.assign(u, {x, y});
  return {m, hit, S};
}
function k4pRunInto(u, r) {
  const t = r.hit, g = P4.g, L = kpLead(u), R = apRt(u.a), k = Math.max(-u.w / 2, Math.min(u.w / 2, (t.x - L[0]) * R[0] + (t.y - L[1]) * R[1])), face = k4pFaceOf(t, [L[0] + R[0] * k, L[1] + R[1] * k]), fit = k4pFit(u, t, face);
  if (!fit) return false;
  const hull = kpRectC((r.S[0][0][0] + r.S[1][2][0]) / 2, (r.S[0][0][1] + r.S[1][2][1]) / 2, u.a, u.w / 2, r.m / 2 + u.d / 2, r.m / 2 + u.d / 2);
  fit.forEach(q => Object.assign(q.u, {x: q.x, y: q.y, a: q.a}));
  const hin = (!k4pHas(u, "Strider") && g.ter.some(q => k4pRough(q) && (apOverlap(hull, q.p, -0.02) || apOverlap(kpCorners(u), q.p, -0.02)))) || !!u.mf;
  Object.assign(u, {ch: true, hin});
  k4pLink(u, t, face);
  if (g.shotAt) delete g.shotAt[t.id];
  k4pLog(`${k4pNm(u)} runs into ${k4pNm(t)}: a charge in the ${K4P_FACE[face]}${hin ? " (Hindered)" : ""}.`, u.side);
  k4pTrap(u, t);
  return true;
}

function k4pShotHurt(v, n, S, force) {
  const g = P4.g;
  if (!n && !force) return;
  if (k4pBusy(v)) return;
  const e = g.shotAt[v.id] = g.shotAt[v.id] || {n: 0, sh: ""};
  e.n += n;
  const k = S.hell ? "lo" : "sh";
  if (S.sh && k4pTop(k4pDv(S.sh)) > k4pTop(k4pDv(e[k] || "0"))) e[k] = S.sh;
}
function k4pFire(u, S) {
  const v = k4pUnit(S.v), q = u.guns[S.q], pr = [u.id, v.id], nm = k4pNm(u);
  if (k4pInd(u)) k4pTurnTo(u, v);
  let n = k4pRollV(S.A, `${nm}: number of attacks`, pr);
  if (k4pDev(u)) n = Math.floor(n / 2);
  if (S.half) n = Math.floor(n / 2);
  const h = k4pRollHits(nm, S, n, k4pCol(u), pr), d = k4pHurt(v, k4pRollDmg(nm, S, h.hits, k4pCol(u), pr));
  u.shot = true;
  if (q.once) u.used[q.n] = 1;
  P4.fx = {id: u.id, x: u.x, y: u.y, to: [v.x, v.y], sh: 1};
  k4pShotHurt(v, d, S);
  if (d && S.fb) k4pFrost(v);
  const say = () => k4pLog(`${nm} shoots ${k4pNm(v)} (${q.n}, ${S.d.toFixed(1)}"${S.cov ? ", cover" : ""}): ${k4pPl(n, "dice")} on ${S.need}+, ${k4pPl(h.hits, "hit")}, ${d} damage.`, u.side);
  say();
  if (S.pull && d && v.sp && !k4pBusy(v)) { const r = k4pSlide(v, k4pPushDir(u, v, 1), d); k4pLog(`Harpoon: ${k4pNm(v)} is pulled ${r.m.toFixed(1)}".`, u.side); }
}
const k4pFrost = v => { if (v.sp > 4 && !k4pSt(v, "slim")) { k4pSetSt(v, "frz", 1, 1); k4pLog(`${k4pNm(v)} is Frozen: −1 Speed.`, v.side); } };
function k4pHs(u) {
  const roll = () => { const x = kpRoll(6); k4pQ(`${k4pNm(u)}, Headstrong: 4+`, [pcDie("d6", x, k4pCol(u), x > 3)], null, [u.id]); return x; };
  let r = roll();
  if (r < 4 && u.stub && u.stub === P4.g.tc - 2) { k4pLog(`${k4pNm(u)} re-rolls its Headstrong test (Stubborn as Old Boots).`, u.side); r = roll(); }
  if (r > 3) u.wav = u.wavS = false;
  k4pLog(`${k4pNm(u)} ${r > 3 ? "shakes off Wavering" : "stays Wavering"} (Headstrong, ${r}).`, u.side);
}
function k4pTurnTo(u, v) { const a = kpDir(v.x - u.x, v.y - u.y); if (!k4pStand(u, u.x, u.y, a, 0)) u.a = a; }
function k4pPushDir(u, v, pull) {
  const f = k4pFaceOf(v, kpLead(u)), F = apFwd(v.a), R = apRt(v.a), to = f === "front" ? F : f === "rear" ? [-F[0], -F[1]] : f === "right" ? R : [-R[0], -R[1]];
  return pull ? to : [-to[0], -to[1]];
}
function k4pUtter(u, d) {
  for (let n = Math.min(d, 3 - k4pSt(u, "utter")); n > 0; n--) {
    const w = k4pPals(u).filter(v => v.dmg && v.tr.includes("Decaying Horde") && !k4pSt(v, "sear") && kpDist(u, v) <= 12).sort((a, b) => b.dmg / k4pNeB(b) - a.dmg / k4pNeB(a))[0];
    if (!w) return;
    k4pHeal(w, 1);
    k4pSetSt(u, "utter", k4pSt(u, "utter") + 1, 0);
    k4pLog(`Whispers in the Utterdark: ${k4pNm(w)} regains 1 damage.`, u.side);
  }
}
function k4pCast(u, S) {
  const v = k4pUnit(S.v), D = k4pSpDef(S.n0), pr = [u.id, v.id], nm = `${k4pNm(u)}, ${D.n}`, self = u === v, L = t => k4pLog(t, u.side);
  const mates = S.sy ? k4pFoes(u).filter(w => w !== v && kpDist(v, w) <= 6).map(w => w.id) : [];
  if (k4pInd(u) && !self) k4pTurnTo(u, S.ter != null ? P4.g.ter[S.ter] : v);
  if (S.leech) { S.leech.forEach(([id, k]) => k4pHurt(k4pUnit(id), k)); L(`${k4pNm(u)} draws power for ${D.n}: ${k4pLeechT(S)}.`); }
  const h = k4pRollHits(nm, S, S.n, k4pCol(u), pr), n = h.hits;
  P4.fx = self ? null : {id: u.id, x: u.x, y: u.y, to: [v.x, v.y], sh: 1};
  if (k4pSt(u, "hex") && h.raw) { k4pHurt(u, h.raw * 2); L(`Hexed: ${k4pNm(u)} takes ${h.raw * 2} damage.`); }
  const on = S.ter != null ? k4pTerNm(S) : self ? "itself" : k4pNm(v), head = `${k4pNm(u)} casts ${D.n} (${S.n}) on ${on}${S.via ? ` through ${k4pNm(k4pUnit(S.via))}` : ""}: ${k4pPl(n, "hit")}`;
  if (S.ter != null) {
    const t = P4.g.ter[S.ter];
    P4.fx = {id: u.id, x: u.x, y: u.y, to: [t.x, t.y], sh: 1};
    L(`${head}.`);
    if (n) S.pal.map(k4pUnit).forEach(w => { if (k4pSt(w, "nobk")) return; k4pSetSt(w, "bark", k4pSt(w, "bark") + 1, 1); L(`${k4pNm(w)} gets a Barkskin token.`); });
    if (n) S.foe.map(k4pUnit).forEach(w => { const d = k4pHurt(w, k4pRollDmg(`${nm}, ${k4pNm(w)}`, {dn: k4pNeed(parseInt(w.de) - 2 + (k4pSt(u, "weak") ? 1 : 0)).need}, n, k4pCol(u), [u.id, w.id])); L(`${D.n}: ${k4pNm(w)} takes ${d} damage.`); k4pShotHurt(w, d, S); });
  } else if (S.dm) {
    const d = k4pHurt(v, k4pRollDmg(nm, S, n, k4pCol(u), pr));
    L(`${head}, ${d} damage${S.eat ? " (Eat the Weak)" : ""}.`);
    if (!S.eat) k4pShotHurt(v, d, S);
    if (d && S.fb) k4pFrost(v);
    if (d && D.n === "Lightning Bolt" && !u.mag[S.q].art && u.R.includes("Chain Lightning")) k4pChain(u, v, S, d);
    if (d && D.n === "Fireball" && u.R.includes("Whispers in the Utterdark")) k4pUtter(u, d);
    if (D.n === "Fireball") k4pSear(u, v, d);
    if (D.n === "Drain Life" && d) { const w = [u].concat(k4pPals(u).filter(x => kpDist(u, x) <= 6 && !(S.eat && x === v))).sort((a, b) => !!k4pSt(a, "sear") - !!k4pSt(b, "sear") || b.dmg - a.dmg)[0], k = k4pHeal(w, d); if (k) L(`${k4pNm(w)} regains ${k} damage.`); }
    if (S.eat && k4pDev(v)) { L(`${k4pNm(v)} is Devastated by its own side.`); k4pRout(v); }
    if (D.n === "Wither and Perish" && h.raw) k4pSetSt(v, "weak", 1, 1);
  } else {
    L(`${head}.`);
    if (S.scg && n) k4pSing(u, v, S, n, nm, pr);
    if (n) ({
      "Bane Chant": () => { k4pSetSt(v, "bane", 1, 0); if (u.R.includes("Eye of the Abyss")) k4pSetSt(v, "abys", 1, 0); if (u.R.includes("Refined Magic") && v.tr.includes("Elemental")) k4pSetSt(v, "ref", 1, 0); }, "Barkskin": () => k4pSetSt(v, "bark", k4pSt(v, "bark") + n, 1), "Bastion": () => k4pSetSt(v, "bast", 1, 1),
      "Celestial Restoration": () => k4pHeal(v, n), "Heal": () => { if (k4pHeal(v, n) && u.R.includes("Bloodrage") && v !== u && parseInt(v.me)) { k4pSetSt(v, "rage", 1, 0); L(`Bloodrage: ${k4pNm(v)} has Vicious (Combat) this Turn.`); } }, "Martyr's Prayer": () => { u.dmg += k4pHeal(v, n); },
      "Hex": () => k4pSetSt(v, "hex", 1, 1), "Host Shadowbeast": () => k4pSetSt(v, "host", Math.max(n, k4pSt(v, "host")), 1), "Mind Fog": () => k4pShotHurt(v, 0, S, 1),
      "Scorched Earth": () => k4pSetSt(v, "scor", 1, 1), "Veil of Shadows": () => { k4pSetSt(u, "veil", 1, 1); P4.g.aura = true; }, "Weakness": () => k4pSetSt(v, "weak", 1, 1), "Slime them!": () => { if (v.st) delete v.st.frz; k4pSetSt(v, "slim", k4pSt(v, "slim") + n, 1); L(`${k4pNm(v)} is slimed: −${k4pSt(v, "slim")} Speed and no Fly.`); }, "Steppe Storm": () => k4pSetSt(v, "strm", 1, 1),
      "The Dark Pit": () => k4pPitPut(u, v), "Whispers of Wickedness": () => k4pSetSt(v, "whis", 1, 1),
      "Wind Blast": () => { if (S.sy) k4pSing(u, v, S, n, nm, pr); const r = k4pSlide(v, k4pPushDir(u, v, 0), n); L(`${k4pNm(v)} is pushed ${r.m.toFixed(1)}".`); }, "Enthral": () => { if (S.sy) k4pSing(u, v, S, n, nm, pr); const r = k4pSlide(v, k4pPushDir(u, v, 1), n); L(`${k4pNm(v)} is pulled ${r.m.toFixed(1)}".`); if (r.hit === u && u.R.includes("Beguilement")) k4pBeguile(u, v); },
      "Surge": () => { const r = k4pSlide(v, apFwd(v.a), n); if (u.R.includes("Quake") && v.tr.includes("Elemental")) k4pSetSt(v, "quak", 1, 0); L(`${k4pNm(v)} surges ${r.m.toFixed(1)}".`); if (r.hit && k4pRunInto(v, r) && self && v.R.includes("Primal Scream")) { k4pSetSt(v, "scream", 1, 0); L(`Primal Scream: ${k4pNm(v)} has 3 more Attacks in this Combat Phase.`); } }
    })[D.n]();
  }
  if (S.sy && !u.sym) {
    u.sym = [D.n, mates];
    if (k4pSpells(u).length) { L(`${S.sy}: ${k4pNm(u)} may cast ${D.n} at a second enemy within 6" of the first.`); return; }
  }
  u.sym = null;
  if (u.R.includes("Amulet of the Fireheart") && !u.used.amu && u.mag.length > 1) { u.used.amu = 1; u.amu = D.n; L(`The Amulet of the Fireheart lets ${k4pNm(u)} cast a second, different spell.`); }
  else if (u.two && !u.amu && u.mag.length > 1) { u.amu = D.n; u.twL = !!u.mag[S.q].lib; L(`${k4pNm(u)} is the General and may cast a second, different spell.`); }
  else if (u.R.includes("Void Magic") && !u.amu && u.mag.length > 1) { u.amu = D.n; u.twN = !k4pVmOk(u, v); L(`${k4pNm(u)} may cast a second, different spell${u.twN ? " on itself or a friendly Voidtouched unit" : ""}.`); }
  else u.shot = true;
}
function k4pChain(u, v, S, d0) {
  const L = k4pFoes(u).filter(w => w !== v && !k4pBusy(w) && Math.max(0, kpDist(v, w)) <= 6).map(w => { const a = {...S, v: w.id, dn: k4pNeed((k4pFaceOf(w, kpLead(u)) === "front" ? k4pShield(w, "r", k4pDe(w)) : k4pDe(w)) - 1 + (k4pSt(u, "weak") ? 1 : 0)).need, need: k4pHas(w, "Spellward") ? 5 : 4, half: false, n: d0, avg: d0, leech: null}; a.e = k4pExp(a); return {w, a, s: k4pShotVal(u, a)}; }).sort((a, b) => b.s - a.s)[0];
  if (!L) return;
  const nm = `${k4pNm(u)}, Chain Lightning`, pr = [u.id, L.w.id], h = k4pRollHits(nm, L.a, d0, k4pCol(u), pr), d = k4pHurt(L.w, k4pRollDmg(nm, L.a, h.hits, k4pCol(u), pr));
  k4pLog(`Chain Lightning jumps to ${k4pNm(L.w)}: ${k4pPl(d0, "dice")}, ${k4pPl(h.hits, "hit")}, ${d} damage.`, u.side);
  k4pShotHurt(L.w, d, L.a);
}
function k4pSing(u, v, S, n, nm, pr) {
  const d = k4pHurt(v, k4pRollDmg(nm, S, n, k4pCol(u), pr));
  k4pLog(`${S.sy || "Arcane Scourge"}: ${k4pNm(v)} takes ${d} damage.`, u.side);
  k4pShotHurt(v, d, S);
}
function k4pBeguile(u, v) {
  const g = P4.g, face = k4pFaceOf(v, kpLead(u)), fit = !k4pBusy(u) && k4pFit(u, v, face);
  if (!fit) return;
  fit.forEach(q => Object.assign(q.u, {x: q.x, y: q.y, a: q.a}));
  Object.assign(u, {ch: true, hin: false});
  k4pLink(u, v, face);
  delete g.shotAt[v.id];
  k4pLog(`Beguilement: ${k4pNm(v)} walks into the arms of ${k4pNm(u)}, who counts as charging its ${K4P_FACE[face]}.`, u.side);
}
function k4pCute(u, S) {
  const v = k4pUnit(S.v), D = Array.from({length: 3}, () => kpRoll(6)), n = D.filter(x => x >= S.need).length;
  k4pQ(`${k4pNm(u)}: ${S.n0} ${S.need}+`, D.map(x => pcDie("d6", x, k4pCol(u), x >= S.need)), n ? "It works" : "It fails", [u.id, v.id]);
  u.shot = true;
  P4.fx = {id: u.id, x: u.x, y: u.y, to: [v.x, v.y], sh: 1};
  if (n) { v.cmdT = P4.g.tc; k4pSetSt(v, "mawp", 1, 0); k4pSetSt(v, "cute", 1, 0); }
  k4pLog(`${k4pNm(u)} sends mawpups to ${k4pNm(v)} (They look so cute): ${D.join(", ")} against ${S.need}+, ${n ? "it works" : "it fails"}.`, u.side);
}
const k4pDoShot = (u, S) => S.k === "gun" ? k4pFire(u, S) : S.k === "cute" ? k4pCute(u, S) : k4pCast(u, S);

function k4pTurn(s) {
  const g = P4.g;
  Object.assign(g, {side: s, phase: "move", tc: (g.tc || 0) + 1, shotAt: {}, rg: null, cur: null});
  Object.assign(P4, {ord: null, undo: null, fx: null, sel: null, rolled: false});
  g.pits = (g.pits || []).filter(p => p.side !== s);
  k4pLog(`Round ${g.turn}, ${k4pHer(s)} Turn.`, s);
  g.units.forEach(u => {
    if (u.side !== s || !kpIn(u)) return;
    Object.assign(u, {ord: null, shot: false, ch: false, hin: false, noCh: false, fought: false, amu: null, sym: null, dop: null, twL: false, twN: false, cmdN: 0, cmdL: null, eng0: k4pBusy(u) ? g.tc : 0, guns: u.guns.filter(q => !q.tmp), mag: u.mag.filter(q => !q.tmp), cmdX: null, feint: false, from: null, wavS: !!u.wav, ret: k4pHas(u, "Retaliate!") && k4pLinks(u).length > 1});
    if (u.dmg && !k4pSt(u, "sear") && u.R.includes("Darklord's Onyx Ring") && !u.used.onyx) { u.used.onyx = 1; const D = Array.from({length: u.dmg}, () => kpRoll(6)), n = D.filter(v => v > 3).length; k4pQ(`${k4pNm(u)}, Darklord's Onyx Ring: 4+`, D.map(v => pcDie("d6", v, k4pCol(u), v > 3)), null, [u.id]); u.dmg -= n; k4pLog(`The Onyx Ring heals ${n} damage on ${k4pNm(u)}.`, s); }
    if (u.wav && (k4pHas(u, "Headstrong") || (u.will && u.will === g.tc - 2))) k4pHs(u);
  });
  k4pDoc();
  k4pShow(() => { if (k4pAI(s)) k4pLater(k4pAIMove, 500); else { P4.rolled = false; k4pAsk(s, "It is your Turn.", k4pToShoot); } }, "Start of the Turn");
}
const k4pShooters = () => P4.g.units.filter(u => u.side === P4.g.side && k4pCan(u) && (k4pShots(u).length || k4pSpells(u).length));
function k4pToShoot() {
  const g = P4.g;
  g.units.forEach(u => { if (u.side === g.side && kpIn(u) && !u.ord) { u.ord = "halt"; k4pPrep(u); k4pAfter(u); } });
  Object.assign(P4, {ord: null, undo: null, sel: null, fx: null, cmd: null, brk: null});
  k4pEye();
  k4pMad();
  g.units.filter(u => u.side === g.side && kpIn(u)).forEach(k4pSilence);
  k4pSteal();
  k4pShow(() => {
    g.phase = "shoot";
    const V = g.units.filter(k4pVisCan);
    if (k4pAI(g.side)) V.forEach(c => k4pVisGo(c, k4pVisPick(c)));
    if (!k4pShooters().length && (k4pAI(g.side) || !V.length)) { k4pToFight(); return; }
    if (k4pAI(g.side)) k4pLater(k4pAIShoot, 450); else k4pAsk(g.side, "Your Ranged Phase.", k4pEndShoot);
  }, "Orders");
}
function k4pEndShoot() {
  P4.g.units.filter(k4pVisCan).forEach(c => k4pVisGo(c, k4pVisPick(c)));
  const g = P4.g, L = Object.keys(g.shotAt).map(k4pUnit).filter(u => kpIn(u) && !k4pBusy(u));
  Object.assign(P4, {sel: null, fx: null, shL: null});
  const next = () => {
    const v = L.shift();
    if (!v) { g.shotAt = {}; k4pToFight(); return; }
    const e = g.shotAt[v.id], sh = e.sh ? k4pRollV(k4pDv(e.sh), `Shattering (${e.sh})`, [null, v.id]) : 0, lo = e.lo ? k4pRollV(k4pDv(e.lo), `Hellfire Rounds: Nerve −${e.lo}`, [null, v.id]) : 0, r = k4pNerve(v, "ranged", [], sh, lo);
    k4pShow(next, `${k4pNm(v)}: ${K4P_RES[r]}`, `${v.dmg} damage, Nerve ${v.ne}`);
  };
  next();
}

function k4pFights() {
  const g = P4.g, seen = new Set(), out = [];
  g.units.filter(u => u.side === g.side && kpIn(u) && !u.fought && k4pBusy(u)).forEach(u => {
    if (seen.has(u)) return;
    const Q = [u], C = new Set([u]);
    while (Q.length) k4pLinks(Q.pop()).forEach(l => { if (!C.has(l.v)) { C.add(l.v); Q.push(l.v); } });
    C.forEach(x => seen.add(x));
    const own = [...C].filter(x => x.side === g.side && !x.fought);
    if (own.length) out.push({own, foes: [...C].filter(x => x.side !== g.side)});
  });
  return out;
}
function k4pToFight() {
  const g = P4.g;
  Object.assign(g, {phase: "fight", cur: null, rg: null});
  k4pFightNext();
}
function k4pFightNext() {
  const g = P4.g, F = k4pFights();
  P4.sel = null;
  if (k4pWiped() || !F.length) { k4pEndTurn(); return; }
  if (k4pAI(g.side)) { k4pLater(() => k4pFightGo(k4pAIPickFight(k4pFights())), 500); return; }
  k4pAsk(g.side, "Your Combat Phase.", () => k4pFightGo(k4pAIPickFight(k4pFights())));
}
function k4pFightGo(f) {
  const g = P4.g, n = {}, al = {};
  f.own.forEach(k4pBlessPay);
  f.own.forEach(u => {
    const pr = [u.id, k4pLinks(u)[0].v.id];
    u.dop = k4pDopFor(u, k4pLinks(u));
    if (u.dop) k4pLog(`${k4pNm(u)} copies the Me, Attacks and Crushing Strength of ${k4pNm(k4pUnit(u.dop))}.`, u.side);
    let k = parseInt(u.me) ? k4pRollV(k4pDv(k4pCopy(u, k4pLinks(u)[0].v, u.dop && k4pUnit(u.dop)).att), `${k4pNm(u)}: number of attacks`, pr) + k4pSt(u, "rt") : 0;
    if (k && k4pLinks(u).some(l => k4pSt(l.v, "hook"))) { const q = k4pRollV({f: 0, k: 1, d: u.hero ? 3 : 6}, `Flesh Hooks: Attacks lost by ${k4pNm(u)}`, pr); k = Math.max(1, k - q); k4pLog(`Flesh Hooks: ${k4pNm(u)} loses ${k4pPl(q, "Attack")} and keeps ${k}.`, 1 - u.side); }
    if (k4pDev(u)) k = Math.floor(k / 2);
    if (parseInt(u.me)) k += k4pPlus(u);
    n[u.id] = k; al[u.id] = k4pSplit(u, k);
  });
  g.cur = {own: f.own.map(u => u.id), foes: f.foes.map(u => u.id), n, al};
  k4pShow(() => { if (!k4pAI(g.side) && f.own.some(u => k4pLinks(u).length > 1 && n[u.id])) k4pAsk(g.side, "Split your Attacks.", k4pFightRun); else k4pFightRun(); }, "Number of attacks");
}
function k4pFightRun() {
  const g = P4.g, c = g.cur, own = c.own.map(k4pUnit), foes = c.foes.map(k4pUnit), hurt = {};
  let lost = 0;
  foes.forEach(t => { if (k4pSt(t, "betr")) { t.btr = [g.tc, k4pBetrPick(t)]; k4pLog(`Ultimate Betrayal: ${k4pNm(k4pUnit(t.btr[1]))} fights with the Melee and Crushing Strength of ${k4pNm(t)}.`, t.side); } });
  own.forEach(u => {
    const L = k4pLinks(u), A = c.al[u.id], most = L.slice().sort((a, b) => (A[b.v.id] || 0) - (A[a.v.id] || 0)), X = {}, who = k4pNm(u);
    u.fought = true;
    ["Rampage", "Slayer", "Duellist", "The Defence of the enemy"].forEach(k => { const t = most.find(l => k4pExtra(u, l.v).some(e => e[0] === k)); if (t && c.n[u.id]) { const V = k4pExtra(u, t.v).find(e => e[0] === k)[1]; X[t.v.id] = (X[t.v.id] || 0) + k4pRollV(V, `${who}: ${k} extra attacks`, [u.id, t.v.id]); } });
    L.forEach(l => {
      const t = l.v, m = (A[t.id] || 0) + (X[t.id] || 0), pr = [u.id, t.id];
      const S = k4pStrike(u, t, l.vf, {n: m, noX: 1, ch: u.ch, hin: u.hin, ret: u.ret && most[0] === l});
      if (most[0] === l) { const ht = k4pSt(u, "hate"), tn = k4pSt(u, "ten") && !S.bl ? 1 : 0; if (ht || tn) { S.xr = ht + tn; S.xn = ht ? "Channel Hatred!" : "Tenacity!"; } }
      let d = 0, n = m * S.mul;
      if (S.half) n = Math.floor(n / 2);
      if (n) { const h = k4pRollHits(who, S, n, k4pCol(u), pr); d = k4pRollDmg(who, S, h.hits, k4pCol(u), pr); if (h.raw) { if (u.R.includes("Boom")) u.boom = g.tc; if (u.R.includes("Drain Power")) { k4pSetSt(t, "weak", 1, 1); k4pLog(`${k4pNm(t)} is Weakened (Drain Power).`, u.side); } } k4pLog(`${who} strikes ${k4pNm(t)} in the ${K4P_FACE[l.vf]}: ${k4pPl(n, "dice")} on ${S.need}+${S.hin ? " (Hindered)" : ""}, ${k4pPl(h.hits, "hit")}, ${d} damage on ${S.dn}+.`, u.side);
        if (k4pSt(u, "abys") && most[0] === l && d < k4pNeB(t) - t.dmg && d < k4pExp(S)) { const h2 = k4pRollHits(`${who}, Eye of the Abyss`, S, n, k4pCol(u), pr), d2 = k4pRollDmg(`${who}, Eye of the Abyss`, S, h2.hits, k4pCol(u), pr); k4pLog(`Eye of the Abyss: ${who} discards ${d} damage, rolls again and does ${d2}.`, u.side); d = d2; } }
      if (S.host && most[0] === l) { const H = {need: 3, dn: k4pNeed(S.de - 3).need}, h = k4pRollHits(`${who}, Shadowbeast`, H, S.host, k4pCol(u), pr), e = k4pRollDmg(`${who}, Shadowbeast`, H, h.hits, k4pCol(u), pr); d += e; k4pLog(`The Shadowbeast of ${who} does ${e} damage.`, u.side); }
      if (S.maw && most[0] === l) { const H = {need: 4, dn: k4pNeed(S.de - 1).need}, h = k4pRollHits(`${who}, mawpups`, H, 6, k4pCol(u), pr), e = k4pRollDmg(`${who}, mawpups`, H, h.hits, k4pCol(u), pr); d += e; k4pLog(`The mawpups of ${who} do ${e} damage.`, u.side); }
      d = k4pHurt(t, d);
      if (d) hurt[t.id] = (hurt[t.id] || 0) + d;
      k4pSear(u, t, d);
      if (d && u.R.includes("Thunderstruck") && !k4pSt(t, "thun")) { k4pSetSt(t, "thun", 1, 1); k4pLog(`${k4pNm(t)} is Thunderstruck: -1 to hit in its next Turn.`, u.side); }
      if (d && u.R.includes("Temporal Ruptures")) k4pRupture(u, d);
      const ll = d ? k4pVar(u, "Lifeleech", "c", t) : null;
      if (ll && k4pTop(ll) && u.dmg) { const k = k4pHeal(u, Math.min(d, k4pRollV(ll, `${who}: Lifeleech`, pr))); if (k) k4pLog(`${who} regains ${k} damage (Lifeleech).`, u.side); }
    });
  });
  const res = [];
  foes.forEach(t => {
    if (!hurt[t.id]) return;
    const by = k4pLinks(t).map(l => l.v), stm = u => k4pSt(u, "stamp") && u.ord === "ch", fr = by.filter(u => (k4pYield(t) || stm(u)) && k4pLinks(u).some(l => l.v === t && l.f === "front")), r = k4pNerve(t, "combat", by);
    res.push(`${k4pNm(t)}: ${K4P_RES[r]}`);
    if (r === 2) { lost++; fr.forEach(u => { u.yf = true; if (stm(u)) u.mf = true; }); }
  });
  g.cur = null;
  g.rg = own.filter(u => kpIn(u) && !k4pBusy(u) && !k4pFix(u)).map(u => u.id);
  if (!res.length) k4pLog("The Combat does no damage.", g.side);
  k4pShow(k4pRgNext, res.length ? res.join(", ") : "No damage", lost ? "" : "The units stay Engaged");
}
function k4pRgNext() {
  const g = P4.g;
  g.rg = (g.rg || []).filter(id => kpIn(k4pUnit(id)) && !k4pBusy(k4pUnit(id)));
  if (!g.rg.length || k4pWiped()) { g.rg = null; k4pFightNext(); return; }
  if (k4pAI(g.side)) { k4pLater(() => { k4pAIRegroup(k4pUnit(g.rg[0])); }, 450); return; }
  P4.sel = g.rg[0]; P4.rgA = k4pUnit(g.rg[0]).a;
  k4pAsk(g.side, "Move your units after the Combat.", () => k4pRegroup(k4pUnit(g.rg[0]), "hold"));
}
const k4pRgDo = u => u.hld === P4.g.tc ? "hold" : u.mf ? "fwd" : "";
function k4pRegroup(u, how, a) {
  const g = P4.g, F = apFwd(u.a), R = apRt(u.a);
  g.rg = g.rg.filter(id => id !== u.id);
  how = k4pRgDo(u) || how;
  if (how === "hold") { if (a != null && !k4pStand(u, u.x, u.y, a, 0)) u.a = a; k4pLog(`${k4pNm(u)} holds its ground.`, u.side); P4.fx = null; }
  else {
    const fwd = how === "fwd", r = kpRoll(6), n = fwd ? r : Math.ceil(r / 2), V = fwd ? F : how === "back" ? [-F[0], -F[1]] : how === "right" ? R : [-R[0], -R[1]];
    k4pQ(`${k4pNm(u)}: ${fwd ? 'Forward! D6"' : how === "back" ? 'Fall Back! D3"' : 'Sideways! D3"'}`, [pcDie("d6", r, k4pCol(u))], `${n}"`, [u.id]);
    const m = k4pSlide(u, V, n);
    k4pLog(`${k4pNm(u)} moves ${fwd ? "forward" : how === "back" ? "back" : "sideways"} ${m.m.toFixed(1)}".`, u.side);
    if (fwd && m.hit && u.yf && k4pRunInto(u, m)) u.fought = true;
  }
  u.yf = u.mf = false;
  k4pShow(k4pRgNext, "After the Combat");
}

const k4pWiped = () => [0, 1].some(s => !P4.g.units.some(u => u.side === s && kpIn(u)));
function k4pEndTurn() {
  const g = P4.g, s = g.side;
  g.units.filter(u => kpIn(u) && u.boom === g.tc).forEach(u => { k4pLog(`Boom! ${k4pNm(u)} blows itself up.`, u.side); k4pRout(u); });
  g.units.forEach(u => {
    if (u.st) Object.keys(u.st).forEach(k => { if (u.st[k][0] <= g.tc) { if (k === "sil") k4pNoArt(u); delete u.st[k]; } });
    if (u.side === s && u.wav && u.wavS) { u.wav = false; if (kpIn(u)) k4pLog(`${k4pNm(u)} is no longer Wavering.`, s); }
    Object.assign(u, {ch: false, hin: false, ret: false, yf: false, mf: false, dop: null});
  });
  if (k4pWiped()) { k4pOver("One army has no units left."); return; }
  if (s === g.first) { k4pTurn(1 - s); return; }
  if (g.turn < g.maxTurn) { g.turn++; k4pTurn(g.first); return; }
  if (g.extra) { k4pOver("Round 7 is over."); return; }
  const r = kpRoll(6);
  g.extra = true;
  k4pQ("One more Round on 4+", [pcDie("d6", r, "W", r >= 4)]);
  k4pLog(`End of Round 6: ${k4pWho(s, "roll", "rolls")} ${r}, ${r >= 4 ? "one more Round" : "the game ends"}.`);
  k4pShow(() => { if (r >= 4) { g.maxTurn = 7; g.turn++; k4pTurn(g.first); } else k4pOver(""); }, r >= 4 ? "One more Round" : "The game ends");
}
const k4pScore = () => { const o = [0, 0]; P4.g.units.forEach(u => { if (u.dead) o[1 - u.side] += u.pts; }); return o; };
function k4pOver(t) {
  const g = P4.g, v = k4pScore(), m = g.size * 0.1, d = v[0] - v[1], w = Math.abs(d) >= m ? d > 0 ? 0 : 1 : -1;
  if (t) k4pLog(t);
  g.phase = "over"; g.win = w;
  g.res = `${w < 0 ? "A draw" : k4pWho(w, "win", "wins")}: ${v[0]} against ${v[1]} points of Routed enemies. ${w < 0 ? `A win needs a lead of ${m}.` : ""}`.trim();
  k4pLog(g.res);
  Object.assign(P4, {ord: null, sel: null, undo: null, fx: null});
  k4pSave(); k4pRender();
}

const k4pScouts = s => P4.g.units.filter(u => u.side === s && kpIn(u) && u.R.includes("Scout") && !u.sct && u.sp);
function k4pScoutStart() {
  const g = P4.g, n = [0, 1].map(s => k4pScouts(s).length);
  if (!n[0] && !n[1]) { k4pReady(); return; }
  g.phase = "scout"; g.side = n[0] ? 0 : 1;
  if (!n[0] || !n[1]) { k4pScoutNext(); return; }
  const r = k4pRollOff("Who moves a Scout first?");
  g.side = r.win;
  k4pShow(k4pScoutNext, k4pWho(r.win, "move a Scout first", "moves a Scout first"));
}
function k4pScoutNext() {
  const g = P4.g;
  if (!k4pScouts(g.side).length) g.side = 1 - g.side;
  if (!k4pScouts(g.side).length) { g.units.forEach(u => { u.ord = null; }); k4pReady(); return; }
  if (k4pAI(g.side)) { k4pLater(() => { const u = k4pScouts(g.side)[0]; k4pAIUnit(u, ["adv"]); k4pScoutEnd(u); }, 500); return; }
  k4pAsk(g.side, "Move a Scout.", () => k4pScoutEnd(k4pScouts(g.side)[0]));
}
function k4pScoutEnd(u) { u.sct = true; u.ord = null; P4.ord = P4.sel = null; P4.g.side = 1 - P4.g.side; k4pScoutNext(); }
function k4pReady() { const g = P4.g; k4pBond(); g.phase = "ready"; g.side = 0; P4.place = null; if (P4.auto) k4pFirst(); else k4pAsk(pcMe0(g), "", k4pFirst); }
pcNetReg("k4", {X: P4, el: "k4p", open: k4pOpen, resume: k4pResume, render: k4pRender, get: () => k4pLists().find(l => l.id === P4.setup.p), mir: 1, now: k4pNow, at: "k4p", ok: ["close", "menu", "menuback", "mupd", "fs", "msave", "mrules", "newgame", "vreset", "dice3d"], no: ["k4pdep"], ui: ["fx"], off: () => Object.assign(P4, {place: null, ord: null, undo: null, tg: null, rq: []})});
