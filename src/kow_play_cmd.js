const k4pOrds = s => (K4.orders[(P4.g.ords || [])[s]] || []).flatMap(o => o.k === "pathfire" ? [Object.assign({}, o, {n: o.n + ": Speed", k: "pfsp"}), Object.assign({}, o, {n: o.n + ": Pathfinder", k: "pfpa"})] : [o]);
const k4pCmdR = c => Math.max(12, ...k4pOwn(c).filter(r => r.n === "Command Projection").map(r => parseInt(r.v || r.vs) || 15));
const k4pStr1 = c => (/^Strategist \((.+) only\)$/.exec(c.R.find(r => r.startsWith("Strategist (")) || "") || [])[1];
const k4pCmdMax = c => c.R.includes("Strategist") || k4pStr1(c) ? 2 : 1;
const k4pCmdPair = (c, o) => !c.cmdN || !k4pStr1(c) || c.R.includes("Strategist") || [o.n, c.cmdL].includes(k4pStr1(c));
const k4pCmdO = (o, u) => o.eng && u && u.eng0 === P4.g.tc ? Object.assign({}, o, o.eng) : o;
function k4pSameFight(c, u) {
  const S = new Set([c]), Q = [c];
  while (Q.length) k4pLinks(Q.pop()).forEach(l => { if (!S.has(l.v)) { S.add(l.v); Q.push(l.v); } });
  return S.has(u);
}
const k4pSeeds = u => k4pFoes(u).some(f => f.R.includes("Seeds of Distrust") && kpDist(f, u) <= 6);
function k4pCmdLose(u) {
  const g = P4.g, X = u.cmdX;
  if (!X || X.tc !== g.tc || !k4pSeeds(u)) return;
  X.st.forEach(k => { if (u.st) delete u.st[k]; });
  ["guns", "mag"].forEach(k => { u[k] = u[k].filter(q => !q.tmp); });
  if (X.st.includes("anc")) u.ret = false;
  u.cmdX = null;
  k4pLog(`${k4pNm(u)} loses its Command Order ${X.n} (Seeds of Distrust).`, u.side);
}
function k4pBetrGain(u) {
  const d = (f, face, o) => k4pHits(f, u, face, Object.assign({bt: 0}, o)) - k4pHits(f, u, face, Object.assign({bt: 1}, o)), L = k4pLinks(u);
  if (L.length) return Math.max(0, Math.min(...L.map(l => d(l.v, l.f))));
  const T = k4pFoes(u).filter(f => f.sp && !f.wav && !k4pBusy(f) && parseInt(f.me) && kpDist(f, u) <= k4pChR(f).max && k4pInArc(f, [u.x, u.y])).map(f => d(f, k4pFaceOf(u, kpLead(f)), {ch: true}));
  return T.length ? Math.max(0, Math.min(...T)) * 0.7 : 0;
}
const k4pVoM = c => !c.cmd && c.R.includes("Valour of Man");
const k4pCmdOnly = c => k4pVoM(c) ? "will" : !c.cmd && c.R.includes("War Drum") ? "carn" : "";
const k4pCmdN = (c, o) => k4pVoM(c) ? 3 : (c.war ? 3 : 2) + (c.R.includes("Command Specialist") || (o && c.R.includes(`Command Specialist (${o.n})`)) ? 1 : 0);
const k4pBigBy = (u, r) => k4pPals(u).some(v => v.tr.includes("Big") && kpDist(u, v) <= r);
const k4pGobBy = u => k4pLinks(u).some(l => k4pLinks(l.v).some(q => q.v !== u && q.v.tr.includes("Goblin")));
const k4pCmdTn = (c, o, u) => Math.max(2, k4pCmdO(o, u).tn - (k4pVoM(c) ? 1 : 0) - (k4pOwn(c).some(r => r.n === "Command Affinity" && (r.raw.includes(o.n.replace(/(!|: .*)$/, "")) || (u && (r.vs === u.nm || u.tr.includes(r.vs) || (r.raw.includes("same Combat") && k4pSameFight(c, u)))))) ? 1 : 0) - (o.k === "sneaky" && u && k4pBigBy(u, 6) ? 1 : 0) - (o.k === "tribe" && u && k4pGobBy(u) ? 1 : 0) + (u && k4pSt(u, "whis") ? 1 : 0));
const k4pCmdOdds = (c, o, u) => { const q = Math.min(1, (k4pCmdTn(c, o, u) - 1) / 6), n = k4pCmdN(c, o); return 1 - Math.pow(q, n) - (k4pCmdO(o, u).min === 2 ? n * (1 - q) * Math.pow(q, n - 1) : 0); };
const k4pShooty = u => kpIn(u) && !u.wav && u.ord !== "dbl" && u.ord !== "ch" && !k4pBusy(u);
const k4pGunSh = u => u.guns.some(q => q.R.some(r => r.n === "Shattering")) || k4pOwn(u).some(r => r.n === "Shattering");
const k4pTow = (v, n) => v.sp && k4pFoes(v).some(f => !f.hero && parseInt(f.me) && f.pts >= v.pts * 0.8 && !k4pBusy(f) && kpDist(f, v) > k4pChR(f).max && kpDist(f, v) - n <= k4pChR(f).max) ? 1 : 0;
const k4pSurgeGain = u => k4pFoes(u).some(f => k4pInArc(u, [f.x, f.y]) && Math.abs(kpLocal(u, [f.x, f.y])[0]) < (u.w + f.w) / 2 - 0.5 && kpDist(u, f) > 1.5 && kpDist(u, f) <= 7) ? 1 : 0;
const k4pPackOn = u => [...k4pMelee(u)].some(v => v !== u && v.side === u.side);
const K4P_CMD = {
  greenr: {ok: u => parseInt(u.me) && !k4pHas(u, "Sustained Attack", "c"), on: u => k4pSetSt(u, "grn", 1, 0), ai: u => u.ord && u.ord !== "with" && k4pBusy(u) ? 4 + Math.min(8, (parseInt(u.att) || 0) * 0.25) : 0},
  carn: {ok: u => parseInt(u.me), on: (u, n) => k4pSetSt(u, "carn", n + 1, 0), ai: u => K4P_CMD.tonic.ai(u) * 1.3},
  harn: {ok: k4pShooty, on: (u, n) => { u.mag = u.mag.concat({n: "Lightning Bolt", d: n + 2, art: false, lib: false, tmp: P4.g.tc}); }, ai: u => u.ord && k4pShooty(u) && !u.shot && k4pFoes(u).some(v => kpDist(u, v) <= 24 && !k4pBusy(v) && k4pInArc(u, [v.x, v.y]) && k4pSees(u, v)) ? u.guns.length || u.mag.length ? 1 : 7 : 0},
  skull: {ok: u => parseInt(u.me), on: (u, n) => k4pSetSt(u, "skul", Math.min(3, n), 0), ai: u => u.ord && u.ord !== "with" && k4pBusy(u) ? k4pHas(u, "Brutal", "c") ? 2 : 6 : 0},
  upat: {ok: u => !u.ord && !k4pBusy(u) && u.sp && parseInt(u.me), on: (u, n) => k4pSetSt(u, "upat", n, 0), ai: u => K4P_CMD.juice.ai(u) * (k4pHas(u, "Wild Charge", "c") ? 0 : 1)},
  raise: {ok: u => parseInt(u.me), on: (u, n) => k4pSetSt(u, "rais", n + 1, 0), ai: u => K4P_CMD.tonic.ai(u) * 1.3},
  dance: {ok: u => k4pSham(u) && !u.ord && !k4pBusy(u) && u.sp, on: u => k4pSetSt(u, "danc", /^Infantry/.test(u.cls) ? 2 : 1, 0), ai: u => {
    if (u.ord || k4pBusy(u) || u.wav || k4pEng(u)) return 0;
    if (/^Infantry/.test(u.cls) && k4pCharges(u).some(c => c.hin === "terrain" && !c.rnd)) return 8;
    return k4pRole(u) !== "foot" || k4pFoes(u).some(v => kpDist(u, v) <= k4pChR(u).max + 7) ? 0 : 2.5;
  }},
  tenacity: {on: u => k4pSetSt(u, "ten", 1, 0), ai: u => u.ord && k4pBusy(u) ? 2 + u.pts * 0.01 : 0},
  retreat: {ok: u => !u.ord && !k4pBusy(u) && u.sp, on: u => k4pSetSt(u, "retr", 1, 0), ai: () => 0},
  mastiff: {ok: k4pShooty, on: u => { u.guns.push({n: "Mutated Throwing Mastiff", r: 15, att: "8", sh: "4+", R: [], art: true, fix: 1, tmp: P4.g.tc}); }, ai: u => u.ord && k4pShooty(u) && k4pFoes(u).some(v => kpDist(u, v) <= 15 && !k4pBusy(v) && k4pInArc(u, [v.x, v.y])) ? u.guns.length || u.mag.length ? 1 : 12 : 0},
  breath: {on: u => k4pSetSt(u, "breath", 1, 1), ai: u => u.ord && k4pBusy(u) ? 14 * k4pPRout(u, k4pBack(u), "combat", k4pLinks(u).map(l => l.v)) : 0},
  hatred: {ok: u => u.ord !== "ch", on: (u, n) => { k4pSetSt(u, "hate", n * 2, 0); const d = k4pHurt(u, n); k4pLog(`${k4pNm(u)} may re-roll up to ${k4pPl(n * 2, "missed attack")} in Combat and takes ${d} damage.`, u.side); }, ai: u => u.ord && k4pBusy(u) && u.dmg + 3 < k4pNeB(u) * 0.7 ? 6 : 0},
  faster: {ok: u => !u.ord && !k4pBusy(u) && u.sp, on: u => k4pSetSt(u, "fast", 1, 0), ai: u => {
    if (u.ord || k4pBusy(u) || u.wav || !parseInt(u.me)) return 0;
    const m = k4pChR(u).max, near = k4pFoes(u).filter(v => k4pInArc(u, [v.x, v.y])).map(v => kpDist(u, v));
    return near.some(d => d <= m) ? 7 : near.some(d => d <= m + 1) ? 10 : 0;
  }},
  hellfire: {ok: u => k4pShooty(u) && u.guns.length, on: u => k4pSetSt(u, "hell", 1, 0), ai: u => u.ord && k4pShots(u).length ? k4pGunSh(u) ? 9 : 5 : 0},
  dmastiff: {ok: k4pShooty, on: u => { u.guns.push({n: "Throwing Mastiff", r: 12, att: "6", sh: "4+", R: [k4pPr("Piercing (1)")], art: true, fix: 1, tmp: P4.g.tc}); }, ai: u => u.ord && k4pShooty(u) && k4pFoes(u).some(v => kpDist(u, v) <= 12 && !k4pBusy(v) && k4pInArc(u, [v.x, v.y])) ? u.guns.length || u.mag.length ? 1 : 11 : 0},
  ancients: {ok: u => u.ord !== "ch" && k4pLinks(u).length > 1 && !k4pHas(u, "Retaliate!"), on: u => { k4pSetSt(u, "anc", 1, 0); u.ret = true; }, ai: u => u.ord && k4pLinks(u).length > 1 ? 6 : 0},
  sprint: {ok: u => !u.ord && !k4pBusy(u) && u.sp, on: u => k4pSetSt(u, "spr", 1, 0), ai: u => u.ord || k4pBusy(u) || u.wav || k4pRole(u) !== "foot" || k4pFoes(u).some(v => kpDist(u, v) <= k4pChR(u).max + 1) ? 0 : 1.5},
  will: {ok: u => !k4pSt(u, "will"), on: u => {
    const now = u.wav && !u.ord && !k4pHas(u, "Headstrong");
    k4pSetSt(u, "will", 1, 1);
    u.will = P4.g.tc;
    if (now) k4pHs(u);
  }, ai: u => {
    const hs = k4pHas(u, "Headstrong"), foe = k4pBusy(u) || k4pFoes(u).some(v => kpDist(u, v) <= 16);
    return u.wav && !u.ord && !hs ? 8 + u.pts * 0.02 : u.ord && foe ? (k4pInspired(u) ? 0 : 3 + 6 * u.dmg / k4pNeB(u)) + (hs ? 0 : 1) : 0;
  }},
  brace: {ok: u => !k4pBusy(u) && u.ord !== "dbl" && u.ord !== "ch" && !k4pSt(u, "brace"), on: u => k4pSetSt(u, "brace", 1, 1), ai: u => {
    const n = u.ord ? k4pFoes(u).filter(v => kpDist(u, v) <= 20 && k4pFaceOf(u, [v.x, v.y]) === "front").length : 0;
    return n ? 2 + n + u.pts * 0.01 : 0;
  }},
  stubborn: {on: u => { k4pSetSt(u, "stub", 1, 1); u.stub = P4.g.tc; }, ai: u => u.ord && (k4pBusy(u) || k4pFoes(u).some(v => kpDist(u, v) <= 14)) ? 2 + 8 * u.dmg / k4pNeB(u) : 0},
  casket: {ok: u => k4pSham(u) && u.sp && u.ord !== "with" && !k4pBusy(u), on: u => k4pSetSt(u, "cask", 1, 0), ai: u => u.ord && !k4pBusy(u) && k4pPals(u).some(c => c.mag.some((m, i) => m.n === "Surge" && k4pSpellAt(c, i, u))) ? 7 * k4pSurgeGain(u) : 0},
  fleshknit: {ok: u => !u.ord && u.rgn !== P4.g.tc && k4pHas(u, "Regeneration"), on: u => k4pSetSt(u, "flesh", 1, 0), ai: u => u.dmg && !k4pSt(u, "sear") ? u.dmg * u.pts / 110 : 0},
  hellball: {ok: k4pShooty, on: (u, n) => { u.mag.push({n: "Fireball", d: n + 2, art: false, tmp: P4.g.tc}); }, ai: u => u.ord && k4pShooty(u) && !u.shot && k4pFoes(u).some(v => kpDist(u, v) <= 12 && !k4pBusy(v) && k4pInArc(u, [v.x, v.y]) && k4pSees(u, v)) ? k4pShots(u).length ? 2 : u.mag.length ? 0 : 9 : 0},
  bless: {ok: u => u.ord === "ch" && k4pBusy(u), on: (u, n) => { k4pSetSt(u, "bless", n, 0); u.blPay = P4.g.tc; }, ai: u => {
    const l = k4pLinks(u)[0], t = l && l.v, o = {ch: u.ch, hin: u.hin};
    if (!t || k4pSt(u, "bless") || u.dmg + 6 >= k4pNeB(u)) return 0;
    const a = k4pHits(u, t, l.vf, o);
    k4pSetSt(u, "bless", 1, 0);
    const b = k4pHits(u, t, l.vf, o);
    delete u.st.bless;
    return ((k4pPRout(t, b, "combat", [u]) - k4pPRout(t, a, "combat", [u])) * t.pts + (b - a) / Math.max(4, k4pNe(t) - t.dmg) * t.pts * 0.4 - 5 / Math.max(6, k4pNeB(u) - u.dmg) * u.pts * 0.35) * 0.4;
  }},
  betray: {on: u => k4pSetSt(u, "betr", 1, 1), ai: u => u.ord ? k4pBetrGain(u) / Math.max(4, k4pNe(u) - u.dmg) * u.pts * 0.35 : 0},
  triang: {ok: u => k4pShooty(u) && u.guns.length, on: u => k4pSetSt(u, "tri", 1, 0), ai: u => u.ord && k4pShots(u).length && k4pPals(u).some(v => k4pShooty(v) && v.guns.length && k4pShots(v).length) ? 4 : 0},
  blessing: {on: (u, n) => { k4pSetSt(u, "bark", k4pSt(u, "bark") + n, 1); k4pSetSt(u, "nobk", 1, 0); k4pLog(`${k4pNm(u)} gets ${k4pPl(n, "Barkskin token")}.`, u.side); }, ai: u => u.ord && (k4pBusy(u) || k4pFoes(u).some(v => kpDist(u, v) <= 16)) ? 3 + u.pts * 0.01 : 0},
  trails: {ok: u => !k4pHas(u, "Strider"), on: u => k4pSetSt(u, "trail", 1, 0), ai: u => !u.ord && k4pCharges(u).some(c => c.hin === "terrain" && !c.rnd) ? 8 : 0},
  pots: {ok: u => !k4pHas(u, "Ensnare"), on: u => k4pSetSt(u, "pots", 1, 1), ai: u => u.ord && (k4pBusy(u) || k4pFoes(u).some(v => kpDist(u, v) <= k4pChR(v).max)) ? 4 + u.pts * 0.02 : 0},
  stampede: {ok: u => !k4pBusy(u) && !u.ord || u.ord === "ch", on: u => k4pSetSt(u, "stamp", 1, 0), ai: u => {
    if (u.ord !== "ch") return 0;
    const l = k4pLinks(u)[0], V = apFwd(u.a);
    return l && k4pLinks(u).length === 1 && k4pFoes(u).some(f => f !== l.v && (f.x - u.x) * V[0] + (f.y - u.y) * V[1] > 0 && Math.abs(kpLocal(u, [f.x, f.y])[0]) < (u.w + f.w) / 2 && kpDist(l.v, f) < 3) ? 12 * k4pPRout(l.v, k4pHits(u, l.v, l.vf, {ch: true, hin: !!u.hin}), "combat", [u]) : 0;
  }},
  force: {on: (u, n) => k4pSetSt(u, "forc", n + 2, 0), ai: u => u.ord && k4pLinks(u).some(l => /^(Infantry|Cavalry|War Engine)/.test(l.v.cls)) ? 7 : 0},
  shard: {on: (u, n) => k4pSetSt(u, "shard", n, 0), ai: u => u.ord && k4pBusy(u) && u.dmg ? 2 + 2.5 * Math.min(u.dmg, 3) * (k4pBack(u) ? 1 : 0.5) : 0},
  plane: {ok: u => !u.ord && !k4pBusy(u) && u.sp && !k4pFly(u) && !k4pPath(u), on: u => k4pSetSt(u, "plane", 1, 1), ai: u => {
    if (u.ord || k4pBusy(u) || k4pFly(u) || k4pPath(u) || k4pCharges(u).length) return 0;
    const fr = kpRectC(u.x, u.y, u.a, u.w / 2, u.d / 2 + u.sp, 0);
    return P4.g.ter.some(t => k4pTk(t) === "difficult" && apOverlap(fr, t.p)) ? 4 : 0;
  }},
  mawpups: {on: u => k4pSetSt(u, "mawp", 1, 0), ai: u => u.ord && k4pBusy(u) ? 3 + 9 * Math.max(...k4pLinks(u).map(l => { const e = k4pHits(u, l.v, l.vf, {ch: u.ch, hin: u.hin}), b = [u]; return k4pPRout(l.v, e + 1.5, "combat", b) - k4pPRout(l.v, e, "combat", b); })) * 4 : 0},
  gwave: {ok: (u, c) => !u.ord && !k4pBusy(u) && u.sp && (/^(Large )?Infantry/.test(u.cls) || (u.nm === "Fleabag Chariots" && c.nm === "King on Chariot" && c.R.includes("Nimble"))), on: u => k4pSetSt(u, "gwav", 1, 0), ai: u => {
    if (u.ord || k4pBusy(u) || u.wav || k4pInd(u) || u.R.includes("Nimble") || !k4pFoes(u).some(v => kpDist(u, v) <= k4pChR(u).max)) return 0;
    const had = u.st, now = k4pCharges(u).map(c => c.t);
    k4pSetSt(u, "gwav", 1, 0);
    const n = k4pCharges(u).filter(c => !now.includes(c.t)).length;
    delete u.st.gwav;
    if (!had) u.st = had;
    return n ? now.length ? 2 : 9 : 0;
  }},
  runaway: {ok: u => !u.ord && k4pBusy(u) && !!k4pWdPos(u), on: u => k4pSetSt(u, "runa", 1, 0), ai: u => {
    if (u.ord || !k4pBusy(u) || u.wav || k4pHas(u, "Feint")) return 0;
    const L = k4pLinks(u);
    return k4pPRout(u, k4pBack(u), "combat", L.map(l => l.v)) > 0.55 && !L.some(l => k4pPRout(l.v, k4pHits(u, l.v, l.vf), "combat", [u]) >= 0.2) && !k4pFoes(u).some(f => !k4pBusy(f) && !f.wav && f.sp && kpDist(f, u) <= k4pChR(f).max + 8) ? 6 : 0;
  }},
  sneaky: {ok: u => !k4pHas(u, "Stealthy"), on: u => k4pSetSt(u, "snky", 1, 1), ai: u => u.ord && !k4pBusy(u) ? Math.min(5, k4pFoes(u).filter(f => !k4pBusy(f) && f.guns.some(q => q.r + f.sp >= kpDist(u, f))).length * 1.5) * (0.5 + u.pts / 300) : 0},
  talannar: {ok: u => parseInt(u.me) && !k4pHas(u, "Vicious", "c"), on: u => k4pSetSt(u, "tala", 1, 0), ai: u => u.ord && k4pBusy(u) && u.ord !== "with" ? 4 + Math.min(6, (parseInt(u.att) || 0) * 0.2) : 0},
  chilling: {ok: u => !u.ord, on: u => k4pSetSt(u, "chil", 1, 0), ai: u => {
    if (u.ord || k4pHas(u, "Cloak of Death")) return 0;
    const m = k4pBusy(u) || u.wav ? 0 : k4pSp(u) * 0.8, n = k4pFoes(u).filter(f => kpDist(u, f) <= 6 + m);
    return 2.4 * n.length + n.filter(f => f.sp > 4 && !k4pBusy(f)).length;
  }},
  overch: {ok: u => !u.ord, on: (u, n) => { k4pSetSt(u, "ovch", 1, 0); k4pLog(`${k4pNm(u)} takes ${k4pHurt(u, n)} damage (Overcharge!).`, u.side); }, ai: u => u.ord || u.dmg > k4pNeB(u) * 0.5 ? 0 : 2.2 * k4pFoes(u).filter(f => kpDist(u, f) <= 6).length - 2.2},
  hooks: {on: u => k4pSetSt(u, "hook", 1, 1), ai: u => u.ord && k4pBusy(u) && u.ord !== "with" ? 2 + 6 * k4pPRout(u, k4pBack(u), "combat", k4pLinks(u).map(l => l.v)) : 0},
  feardark: {ok: u => !k4pSt(u, "fear"), on: u => k4pSetSt(u, "fear", 1, 1), ai: u => {
    if (!u.ord) return 0;
    const F = k4pFoes(u), d = k4pHas(u, "Dread") ? 0 : F.filter(v => kpDist(u, v) <= 6).length, near = !k4pInspired(u) && F.some(v => kpDist(u, v) <= 12 && k4pAll(v).some(r => r.n === "Inspiring" || r.n === "Very Inspiring"));
    return d * 2 + (near && (k4pBusy(u) || d) ? 3 : 0);
  }},
  thorns: {on: u => k4pSetSt(u, "ent", 1, 1), ai: u => u.ord && k4pBusy(u) ? 9 * k4pPRout(u, k4pBack(u), "combat", k4pLinks(u).map(l => l.v)) : 0},
  nimble: {ok: u => !u.ord && !k4pBusy(u) && u.sp, on: (u, n) => k4pSetSt(u, "spr", n, 0), ai: u => K4P_CMD.sprint.ai(u) * 1.4},
  tribe: {ok: u => parseInt(u.me) && (!k4pBusy(u) || u.ord === "ch") && !k4pHas(u, "Vicious", "c"), on: u => k4pSetSt(u, "tribe", 1, 0), ai: u => u.ord === "ch" && k4pBusy(u) ? 7 + u.pts * 0.01 : 0},
  smoke: {ok: u => !k4pHas(u, "Stealthy", "r"), on: u => k4pSetSt(u, "smok", 1, 1), ai: u => u.ord && !k4pBusy(u) && k4pFoes(u).some(v => (v.guns.length || v.mag.length) && !k4pBusy(v) && kpDist(u, v) <= 30) ? 2 + u.pts * 0.01 : 0},
  explos: {ok: u => k4pShooty(u) && u.guns.length, on: u => k4pSetSt(u, "expl", 1, 0), ai: u => u.ord ? Math.min(8, 2 * Math.max(0, ...k4pShots(u).map(s => s.e))) : 0},
  march: {ok: u => !u.ord && !k4pBusy(u) && u.sp && !u.wav && /^Large Infantry/.test(u.cls), on: u => k4pSetSt(u, "marc", 1, 0), ai: u => u.ord || k4pBusy(u) || u.wav || !u.sp || k4pFoes(u).some(v => kpDist(u, v) <= k4pChR(u).max + 1) ? 0 : 1.4},
  camo: {ok: u => !k4pHas(u, "Stealthy", "r"), on: u => k4pSetSt(u, "camo", 1, 1), ai: u => u.ord && !k4pBusy(u) && k4pFoes(u).some(v => (v.guns.length || v.mag.length) && !k4pBusy(v) && kpDist(u, v) <= 30) ? 2 + u.pts * 0.01 : 0},
  traps: {ok: u => !k4pBusy(u) && (!u.ord || u.ord === "halt") && !u.feint, on: u => { k4pSetSt(u, "trap", 1, 1); if (!u.ord) { u.ord = "halt"; k4pPrep(u); k4pAfter(u); } }, ai: u => u.ord === "halt" && k4pFoes(u).some(v => v.sp && !v.wav && !k4pBusy(v) && parseInt(v.me) && kpDist(u, v) <= k4pChR(v).max) ? 10 : 0},
  cflame: {ok: k4pShooty, on: (u, n) => { u.mag = u.mag.concat({n: "Fireball", d: n + 2, art: false, lib: false, tmp: 1}); }, ai: u => u.ord && k4pShooty(u) && k4pFoes(u).some(v => kpDist(u, v) <= 12 && !k4pBusy(v) && k4pInArc(u, [v.x, v.y]) && k4pSees(u, v)) ? u.guns.length || u.mag.length ? 2 : 9 : 0},
  kshield: {ok: u => parseInt(u.de) < 6 && !k4pSt(u, "ksh"), on: u => k4pSetSt(u, "ksh", 1, 1), ai: u => u.ord && (k4pBusy(u) || k4pFoes(u).some(v => kpDist(u, v) <= 16)) ? 5 + u.pts * 0.015 : 0},
  pfsp: {ok: u => !u.ord && !k4pBusy(u) && u.sp, on: (u, n) => { k4pSetSt(u, "spr", 1, 0); if (n > 1) k4pSetSt(u, "pf", 1, 0); }, ai: u => u.ord || k4pBusy(u) || u.wav || k4pFoes(u).some(v => kpDist(u, v) <= k4pChR(u).max + 1) ? 0 : 1.5},
  pfpa: {ok: u => !u.ord && !k4pBusy(u) && u.sp && !k4pPath(u), on: (u, n) => { k4pSetSt(u, "pf", 1, 0); if (n > 1) k4pSetSt(u, "spr", 1, 0); }, ai: u => u.ord || k4pBusy(u) || u.wav || k4pFly(u) || k4pFoes(u).some(v => kpDist(u, v) <= k4pChR(u).max + 1) ? 0 : P4.g.ter.some(t => k4pTk(t) === "difficult" && Math.hypot(t.x - u.x, t.y - u.y) < 9 && k4pInArc(u, [t.x, t.y])) ? 2.5 : 0},
  repair: {ok: u => u.dmg, on: (u, n) => { const k = k4pHeal(u, n); k4pLog(`${k4pNm(u)} regains ${k} damage.`, u.side); }, ai: u => 3 + 6 * u.dmg / k4pNeB(u)},
  juice: {ok: u => !u.ord && !k4pBusy(u) && u.sp && parseInt(u.me), on: (u, n) => k4pSetSt(u, "juice", n, 0), ai: u => {
    if (u.ord || k4pBusy(u) || u.wav || !parseInt(u.me) || !u.sp || k4pEng(u)) return 0;
    const m = k4pChR(u).max, near = k4pFoes(u).filter(v => k4pInArc(u, [v.x, v.y])).map(v => kpDist(u, v));
    return !near.some(d => d <= m) && near.some(d => d <= m + 1) ? 10 : 0;
  }},
  fuel: {ok: u => parseInt(u.me), on: (u, n) => k4pSetSt(u, "fuel", n, 0), ai: u => u.ord && k4pBusy(u) && u.ord !== "with" ? 6 : 0},
  trawl: {ok: k4pShooty, on: u => { u.mag.push({n: "Enthral", d: 5, art: false, lib: false, tmp: P4.g.tc}); }, ai: u => u.ord && k4pShooty(u) && !u.guns.length && !u.mag.length && k4pFoes(u).some(v => kpDist(u, v) <= 18 && !k4pBusy(v) && k4pInArc(u, [v.x, v.y]) && k4pTow(v, 2)) ? 3 : 0},
  shell: {on: (u, n) => { k4pSetSt(u, "bark", k4pSt(u, "bark") + n, 1); k4pLog(`${k4pNm(u)} gets ${k4pPl(n, "Barkskin token")}.`, u.side); }, ai: u => u.ord && (k4pBusy(u) || k4pFoes(u).some(v => kpDist(u, v) <= 16)) ? 3 + u.pts * 0.01 : 0},
  venom: {ok: u => parseInt(u.me) || u.guns.length, on: u => k4pSetSt(u, "ven", 1, 0), ai: u => {
    if (!u.ord) return 0;
    const L = k4pBusy(u) ? k4pLinks(u).map(l => k4pStrike(u, l.v, l.vf, {ch: u.ch, hin: u.hin})) : k4pShots(u).filter(s => s.k === "gun");
    const b = L.sort((p, q) => q.avg - p.avg)[0];
    return b && b.dn > 4 ? (b.dn - 4) * Math.min(5, b.avg * 0.15) : 0;
  }},
  blood: {ok: u => parseInt(u.me) && !k4pHas(u, "Vicious", "c"), on: u => k4pSetSt(u, "blud", 1, 0), ai: u => u.ord && u.ord !== "with" && k4pLinks(u).some(l => l.v.dmg) ? 5 : 0},
  pack: {ok: u => parseInt(u.me) && k4pBusy(u) && k4pPackOn(u), on: u => k4pSetSt(u, "pack", 1, 0), ai: u => u.ord && u.ord !== "with" && k4pBusy(u) ? 6 : 0},
  hound: {ok: u => parseInt(u.me), on: (u, n) => k4pSetSt(u, "hound", n, 0), ai: u => u.ord && u.ord !== "with" && k4pLinks(u).some(l => /^(Large|Monster)/.test(l.v.cls)) ? 9 : 0},
  sicem: {ok: u => parseInt(u.me) && (!k4pBusy(u) || u.ord === "ch"), on: u => k4pSetSt(u, "sicem", 1, 0), ai: u => u.ord === "ch" && k4pBusy(u) && !u.hin ? 7 + u.pts * 0.01 : 0},
  greater: {ok: u => !u.ord && !k4pBusy(u) && u.sp && !u.wav, on: (u, n) => { k4pSetSt(u, "great", n, 0); k4pLog(`${k4pNm(u)} has +${n} Speed and takes ${k4pHurt(u, n)} damage.`, u.side); }, ai: u => {
    if (u.ord || k4pBusy(u) || u.wav || !parseInt(u.me) || !u.sp || k4pEng(u) || u.dmg > k4pNeB(u) * 0.4) return 0;
    const m = k4pChR(u).max, near = k4pFoes(u).filter(v => k4pInArc(u, [v.x, v.y])).map(v => kpDist(u, v));
    return !near.some(d => d <= m) && near.some(d => d <= m + 2) ? 9 : 0;
  }},
  reflex: {ok: u => /^(Large )?Infantry/.test(u.cls), on: u => k4pSetSt(u, "rflx", 1, 1), ai: u => u.ord && !k4pBusy(u) ? Math.min(3, k4pFoes(u).filter(v => v.guns.length && !k4pBusy(v) && v.guns.some(q => q.r + v.sp >= kpDist(u, v))).length) * (0.5 + u.pts / 400) : 0},
  tide: {ok: u => u.dmg, on: (u, n) => K4P_CMD.repair.on(u, n), ai: u => K4P_CMD.repair.ai(u)},
  tonic: {ok: u => parseInt(u.me), on: (u, n) => k4pSetSt(u, "tonic", n, 0), ai: u => u.ord && k4pBusy(u) && u.ord !== "with" && u.dmg ? 3 + 8 * u.dmg / k4pNeB(u) : 0}
};
function k4pCmdFor(c, o) {
  const K = K4P_CMD[o.k];
  return !K || (o.by && !c.tr.includes(o.by)) ? [] : k4pPals(c).filter(u => !u.cmd && !k4pSeeds(u) && u.cmdT !== P4.g.tc && kpDist(c, u) <= k4pCmdR(c) + 0.001 && (!o.who.length || c.R.includes("Free Command") || o.who.some(t => u.tr.includes(t))) && (!o.inf || /^Infantry/.test(u.cls)) && !(o.no && u.tr.includes(o.no)) && (!K.ok || K.ok(u, c)));
}
const K4P_VIS = {n: "Visions from the Void", t: "This unit has Inspiring until the start of your next Turn.", vis: 1};
const k4pVisCan = c => !!c && kpIn(c) && P4.g.phase === "shoot" && c.side === P4.g.side && c.R.includes("Visions from the Void") && c.visT !== P4.g.tc;
function k4pVisGo(c, u) {
  c.visT = P4.g.tc;
  k4pSetSt(u, "vis", 1, 1);
  k4pLog(`${k4pNm(c)}: Visions from the Void, ${u === c ? "it" : k4pNm(u)} has Inspiring.`, c.side);
}
function k4pVisPick(c) {
  const near = u => Math.min(40, ...k4pFoes(u).map(f => kpDist(u, f))), val = u => u.pts * (k4pInspired(u) ? 0.1 : 1) * (k4pBusy(u) ? 1.6 : 1.2 - near(u) / 40) * (1 + u.dmg / k4pNeB(u));
  return k4pPals(c).sort((a, b) => val(b) - val(a))[0] || c;
}
const k4pCmdCan = c => !!c && (c.cmd || k4pCmdOnly(c)) && kpIn(c) && P4.g.phase === "move" && (c.cmdN || 0) < k4pCmdMax(c);
const k4pCmds = c => k4pVisCan(c) ? [{o: K4P_VIS, L: [c].concat(k4pPals(c))}] : k4pCmdCan(c) ? k4pOrds(c.side).filter(o => (!k4pCmdOnly(c) || o.k === k4pCmdOnly(c)) && k4pCmdPair(c, o)).map(o => ({o, L: k4pCmdFor(c, o)})).filter(x => x.L.length) : [];
function k4pCmdGo(c, o, u) {
  if (o.vis) { k4pVisGo(c, u); return 1; }
  o = k4pCmdO(o, u);
  const tn = k4pCmdTn(c, o, u), D = Array.from({length: k4pCmdN(c, o)}, () => kpRoll(6)), hit = D.filter(v => v >= tn).length, n = hit >= (o.min || 1) ? hit : 0;
  c.cmdN = (c.cmdN || 0) + 1;
  c.cmdL = o.n;
  k4pQ(`${k4pNm(c)}: ${o.n} ${tn}+${o.min ? `, ${o.min} needed` : ""}`, D.map(v => pcDie("d6", v, k4pCol(c), v >= tn)), n ? "It works" : "It fails", [c.id, u.id]);
  k4pLog(`${k4pNm(c)} gives ${k4pNm(u)} the Command Order ${o.n}: ${D.join(", ")} against ${tn}+${o.min ? ` with ${o.min} needed` : ""}, ${n ? "it works" : "it fails"}.`, c.side);
  if (n) { const was = Object.keys(u.st || {}); u.cmdT = P4.g.tc; K4P_CMD[o.k].on(u, n); if (c.R.includes("Clarion's Command") && !k4pHas(u, "Headstrong")) { k4pSetSt(u, "clar", 1, 0); k4pLog(`${k4pNm(u)} has Headstrong until the end of the Turn (Clarion's Command).`, c.side); if (u.wav && !u.ord) k4pHs(u); } if (o.by === "Gastromancy" && c.R.includes("Chef Supreme")) { k4pSetSt(c, "chef", 1, 1); k4pSetSt(u, "chefn", 1, 1); k4pLog(`Chef Supreme: ${k4pNm(u)} has +1 Nerve and ${k4pNm(c)} has Rallying.`, c.side); } u.cmdX = {n: o.n, tc: P4.g.tc, st: Object.keys(u.st || {}).filter(k => !was.includes(k))}; }
  return n;
}
function k4pAICmd() {
  const g = P4.g;
  let b = null;
  g.units.filter(c => c.side === g.side && k4pCmdCan(c)).forEach(c => k4pCmds(c).forEach(({o, L}) => L.forEach(u => { const v = K4P_CMD[o.k].ai(u) * k4pCmdOdds(c, o, u); if (v > 0.8 && (!b || v > b.v)) b = {c, o, u, v}; })));
  if (!b || k4pH(b.c.id + "cmd") < k4pErr() * 0.6) { if (b) b.c.cmdN = 9; return !!b && k4pAICmd(); }
  P4.sel = b.c.id;
  k4pCmdGo(b.c, b.o, b.u);
  return true;
}
function k4pCmdSpec(c) {
  const C = P4.cmd, L = k4pCmds(c), at = {x: c.x, y: c.y, r: kpRad(c)}, x = k4pBtn("cmdx", "✕");
  if (C.o == null) return {...at, h: kpWhy(`${esc(k4pNm(c))} gives a Command Order (${k4pCmdN(c)} dice, within ${k4pCmdR(c)}"):`) + L.map(q => k4pBtn("cmdo", `📣 ${esc(q.o.n)} <small>${k4pCmdTn(c, q.o)}+${q.o.min ? ` ×${q.o.min}` : ""}${k4pCmdN(c, q.o) > k4pCmdN(c) ? `, ${k4pCmdN(c, q.o)} dice` : ""}</small>`, ` data-n="${esc(q.o.n)}"`)).join("") + x};
  const q = L.find(z => z.o.n === C.o);
  if (!q) return {...at, h: kpWhy("No unit can get this order.") + x};
  return {...at, h: kpWhy(`<b>${esc(q.o.n)}</b><br>${esc(q.o.t)}`) + q.L.map(u => k4pBtn("cmdt", `${esc(k4pNm(u))}${!q.o.vis && k4pCmdTn(c, q.o, u) !== k4pCmdTn(c, q.o) ? ` <small>${k4pCmdTn(c, q.o, u)}+${q.o.eng && k4pCmdO(q.o, u).min < 2 ? ", one die is enough" : ""}</small>` : ""}`, ` data-v="${u.id}"`)).join("") + x};
}
const k4pLifeMax = u => 20 - (u.life || 0);
const k4pLifeFor = u => u.R.includes("Demonic Life-force") && !u.ord && u.side === P4.g.side && P4.g.phase === "move" && k4pLifeMax(u) ? k4pPals(u).filter(v => v.dmg && !k4pSt(v, "sear") && kpDist(u, v) <= 9) : [];
function k4pLife(u, v, n) {
  const k = k4pHeal(v, Math.min(n, k4pLifeMax(u)));
  if (!k) return;
  u.life = (u.life || 0) + k;
  u.dmg += k;
  k4pLog(`Demonic Life-force: ${k4pNm(u)} takes ${k} damage and ${k4pNm(v)} regains ${k}.`, u.side);
}
function k4pLifeAI(u) {
  const cap = k4pBusy(u) ? 6 : 10;
  while (u.dmg < cap) {
    const v = k4pLifeFor(u).filter(x => x.dmg / k4pNeB(x) > 0.15).sort((a, b) => b.dmg / k4pNeB(b) * b.pts - a.dmg / k4pNeB(a) * a.pts)[0];
    if (!v) return;
    k4pLife(u, v, Math.min(v.dmg, cap - u.dmg, 4));
  }
}
function k4pRupture(u, d) {
  const g = P4.g;
  if (u.rupT !== g.tc) { u.rupT = g.tc; u.rupN = 0; }
  for (let i = Math.min(d, 3 - u.rupN); i > 0; i--) {
    const v = k4pPals(u).filter(x => x.dmg && !k4pSt(x, "sear") && kpDist(u, x) <= 6 && x.tr.some(t => t === "Upper Circle" || t === "Middle Circle")).sort((a, b) => b.dmg / k4pNeB(b) * b.pts - a.dmg / k4pNeB(a) * a.pts)[0];
    if (!v) return;
    u.rupN++;
    k4pHeal(v, 1);
    k4pLog(`Temporal Ruptures: ${k4pNm(v)} regains 1 damage.`, u.side);
  }
}
const K4P_PIT = 20 / 25.4;
const k4pPitD = (u, x, y) => Math.max(0, apPolyD([[x, y], [x, y], [x, y]], kpCorners(u)) - K4P_PIT);
const k4pPits = v => (P4.g.pits || []).filter(p => p.side !== v.side && k4pPitD(v, p.x, p.y) <= 6);
function k4pPitSpot(u, v) {
  const g = P4.g, near = g.units.filter(w => kpIn(w) && Math.hypot(w.x - u.x, w.y - u.y) < 24 + kpRad(w)), foes = near.filter(w => w.side !== u.side), R = 12 + Math.min(u.w, u.d) / 2 - K4P_PIT;
  let b = null;
  for (let x = Math.ceil(u.x - R); x <= u.x + R; x += 1.5) for (let y = Math.ceil(u.y - R); y <= u.y + R; y += 1.5) {
    if (x < 1 || y < 1 || x > g.W - 1 || y > g.H - 1 || Math.hypot(x - v.x, y - v.y) > 7 + kpRad(v) || k4pPitD(v, x, y) > 6) continue;
    if (k4pPitD(u, x, y) + 2 * K4P_PIT > 12 || near.some(w => Math.hypot(x - w.x, y - w.y) < kpRad(w) + 1 && k4pPitD(w, x, y) < 0.1) || g.ter.some(t => k4pTk(t) === "blocking" && apInPoly([x, y], t.p))) continue;
    const L = foes.filter(w => Math.hypot(x - w.x, y - w.y) < 7 + kpRad(w) && k4pPitD(w, x, y) <= 6), s = L.reduce((a, w) => a + w.pts * (k4pBusy(w) ? 2 : 1), 0);
    if (!b || s > b.s) b = {x, y, s, L: L.map(w => w.id)};
  }
  return b;
}
function k4pPitPut(u, v) {
  const g = P4.g, p = k4pPitSpot(u, v);
  if (!p) { k4pLog("There is no clear place for the Dark Pit.", u.side); return; }
  (g.pits = g.pits || []).push({x: p.x, y: p.y, side: u.side});
  k4pLog(`A Dark Pit opens near ${p.L.map(id => k4pNm(k4pUnit(id))).join(", ")}.`, u.side);
  p.L.map(k4pUnit).forEach(w => { if (w.clk === g.tc) return; w.clk = g.tc; k4pHurt(w, 1); k4pLog(`Cloak of Death: ${k4pNm(w)} takes 1 damage from the Dark Pit.`, u.side); });
}
function k4pSear(u, v, d) {
  if (!d || !u.R.includes("Searing Pain")) return;
  k4pSetSt(v, "sear", 1, 1);
  k4pLog(`${k4pNm(v)} cannot regain damage until the end of its next Turn (Searing Pain).`, u.side);
}
function k4pBlessPay(u) {
  const n = k4pSt(u, "bless");
  if (!n || u.blPay !== P4.g.tc) return;
  u.blPay = null;
  k4pLog(`Blessing of the Dark Gods: ${k4pNm(u)} takes ${k4pHurt(u, k4pRollV({f: 2, k: n, d: 3}, `Blessing of the Dark Gods: ${n}D3+2 damage to ${k4pNm(u)}`, [u.id]))} damage.`, u.side);
}
function k4pBreath(v, by) {
  by.filter(kpIn).forEach(w => {
    const big = v.sz === "Horde" || v.sz === "Legion", n = k4pRollV({f: 0, k: big ? 4 : 2, d: 3}, `The Last Breath: ${big ? 4 : 2}D3 hits on ${k4pNm(w)}`, [v.id, w.id]), d = k4pRollDmg("The Last Breath", {dn: k4pNeed(parseInt(w.de) - 2).need}, n, k4pCol(v), [v.id, w.id]);
    k4pLog(`The Last Breath of ${k4pNm(v)} does ${k4pHurt(w, d)} damage to ${k4pNm(w)}.`, v.side);
  });
}
function k4pBond() {
  P4.g.units.filter(u => kpIn(u) && u.R.includes("Bonded Soul")).forEach(u => {
    const w = k4pPals(u).filter(v => /^(Magmaz|Greater Obsidian Golem)$/.test(v.nm) && kpDist(u, v) <= 6).sort((a, b) => kpDist(u, a) - kpDist(u, b))[0];
    if (!w) return;
    u.bond = w.id;
    k4pLog(`${k4pNm(u)} bonds with ${k4pNm(w)} (Bonded Soul).`, u.side);
  });
}
const k4pBondOf = u => { const w = u.bond && k4pUnit(u.bond); return w && kpIn(w) ? w : null; };
function k4pShift(v, n) {
  const w = k4pBondOf(v), g = P4.g;
  if (!w) return 0;
  if (v.bondR !== g.turn) { v.bondR = g.turn; v.bondN = 0; }
  const k = Math.max(0, Math.min(n, 3 - v.bondN, k4pNeB(w) - 4 - w.dmg));
  if (k) { v.bondN += k; w.dmg += k; k4pLog(`${k4pNm(w)} takes ${k} of the damage for ${k4pNm(v)} (Bonded Soul).`, v.side); }
  return k;
}
const k4pCorrupt = w => k4pFoes(w).some(f => f.R.includes("Corrupting Influence") && (kpDist(f, w) <= 9 || (k4pBondOf(f) && kpDist(k4pBondOf(f), w) <= 9)));
function k4pVia(u, f) {
  const w = k4pBondOf(u);
  if (!w || k4pBusy(w) || kpDist(u, w) > 12) return null;
  const K = ["x", "y", "a", "w", "d", "ht"], o = K.map(k => u[k]), x = w.x;
  K.forEach(k => { u[k] = w[k]; });
  w.x = null;
  let r = null;
  try { r = f(w); } finally { w.x = x; K.forEach((k, i) => { u[k] = o[i]; }); }
  if (r) r.via = w.id;
  return r;
}
