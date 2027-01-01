function sspMake(uid, side, id) {
  const p = SS_BY[uid], s = p.s, k = p.t === "deploy" ? "dep" : p.t === "minion" ? "min" : p.t, sh = {dulinsky: "Dulinsky", wrath: "Wrath", devil: "The Devil", curby: "Curby", ogan: "Ogan", alyse: "Alyse", tech: "Technician", guard: "Guard", marine: "Marine", victim: "Victim", ranger: "Ranger", graves: "Graves", koyner: "Koyner", monarch: "Monarch", x02a: "X-02-A", sentry: "Sentry Gun", forcefield: "Force Field"}[uid];
  const u = {id, uid, side, k, n: p.n, sh, lb: sh, img: p.img || "", x: null, y: null, f: 1, s: {mv: s[0], sh: s[1], as: s[2], df: s[3], tc: k === "merc" ? s[4] : 0}, wd: 0, sd: 0, w: p.w || (uid === "sentry" ? [["Sentry Gun", "Long"]] : []), gear: [], sk: []};
  if (p.h) u.hp = {b: p.h[0], g: p.h[1], r: p.h[2]}; else u.H = uid === "forcefield" ? 1 : s[4];
  if (uid === "forcefield") { u.hp = {b: 3, g: 1, r: 0}; u.H = 0; }
  if (p.large) u.big = 1;
  if (uid === "x02a" || k === "dep") u.all = 1;
  if (uid === "curby" || uid === "ranger" || uid === "monarch") u.nv = 1;
  if (uid === "curby") u.grav = 1;
  if (uid === "ogan") u.kit = {sentry: 2, forcefield: 2};
  return u;
}
function sspLab(u) { const g = SSP.g; if (u.k !== "min" && u.k !== "dep") return; g.cn[u.uid] = (g.cn[u.uid] || 0) + 1; u.lb = `${u.sh} ${g.cn[u.uid]}`; }
const SSP_PALT = {dulinsky: "yellow", wrath: "red", devil: "black", curby: "blue", ogan: "green", alyse: "white"};
function sspNew(crew, o) {
  const M = SSP_MAPS[o.mis], seed = o.seed != null ? o.seed : crypto.getRandomValues(new Uint32Array(1))[0], dif = SK_DIF[o.dif] || SK_DIF.n;
  const g = SSP.g = {v: 1, rs: seed >>> 0, seed, mis: o.mis, me: +o.me || 0, pnp: o.pnp || null, dif: o.dif || "n", err: +o.me ? [dif[1], 0.2] : [0.2, dif[1]], smart: o.dif !== "e" || +o.me === 1 || o.pnp ? 1 : 0, act0: M.act + (+o.me || o.pnp ? 1 : ((M.more || [0, 1, 2])[["e", "n", "h"].indexOf(o.dif)] || 0)), B: sspBoard(o.mis), rev: {}, units: [], re: [], cas: [], dark: [], deck: [], disc: [], hand: [], rem: [], loot: [], log: [], round: 0, phase: "start", tn: 0, act: null, over: null, xp: {}, lost: 0, off: 0, cn: {}, n: 0, plan: M.plan ? 0 : 1, names: [crew.name, "The Nexus"], used: {}, left: 0, kills: 0};
  sspDirty();
  crew.units.forEach((m, i) => { const u = sspMake(m.u, 0, "m" + i); u.gear = (m.g || []).slice(); u.sk = (m.k || []).slice(); if (u.sk.includes("+1 Shoot")) u.s.sh++; g.units.push(u); g.xp[u.id] = 0; });
  g.B.en.forEach((e, i) => { const uid = e[0] === "BOSS" ? o.boss || "graves" : e[0], u = sspMake(uid, 1, "e" + i); Object.assign(u, {x: e[1], y: e[2], f: e[3]}); if (!u.big && e[0] === "BOSS") u.x++; sspLab(u); g.units.push(u); });
  if (M.boss) { const b = g.units.find(u => u.k === "boss"); g.bossN = b.n; }
  g.B.re.forEach((p, i) => g.re.push({id: "r" + i, x: p[0], y: p[1], on: 1}));
  g.B.sc.forEach(s => { if (s.k === "table" || (M.noloot && s.k !== "term")) s.srch = 1; });
  if (M.shaft) g.B.sc.push({id: "cW", k: "wall", c: g.B.shaft.filter(p => p[0] === Math.min(...g.B.shaft.map(q => q[0]))), off: 1});
  const S = g.B.start;
  g.starts = [];
  const F = sspFlow([S], 1), L = [...F.entries()].sort((a, b) => a[1] - b[1]);
  g.rev[g.B.zone[sspKey(S[0], S[1])]] = 1;
  sspDirty();
  g.units.filter(u => u.side === 0).forEach(u => { for (const [k] of L) { const x = k % g.B.W, y = (k - x) / g.B.W; if (!sspOcc().has(k) && !g.re.some(r => r.x === x && r.y === y)) { u.x = x; u.y = y; u.f = o.mis === "1" ? 0 : 1; g.starts.push([x, y]); sspDirty(); break; } } });
  g.H0 = g.units.filter(u => u.side === 0).length;
  g.need = Math.min(M.ko, g.H0); g.outN = Math.min(M.out || 0, g.H0);
  sspDecks(M);
  SSP_LOOT.forEach(([id, n]) => { for (let i = 0; i < n; i++) g.loot.push(id); });
  sspShuf(g.loot);
  Object.assign(SSP, {view: null, az: 0, meas: null, sel: null, mode: null, to: null, tgt: null, opt: null, rq: [], notes: [], fx: null, ask: null, gen: null});
  sspLog(M.intro, null);
  return g;
}
const sspCard = c => c[0] === "o" ? {id: c, n: "Order", r: +c.slice(3), l: +c[1], t: "No special ability. Its Reinforcement value is what counts.", ord: 1} : (k => ({id: c, n: k[0], l: k[1], r: k[2], t: k[3], ty: k[4] || ""}))(SSP_CARDS[c]);
function sspDecks(M) {
  const g = SSP.g, D = M.deck;
  if (D.s) g.deck = SSP_ORD[1].map(r => "o1-" + r).concat(D.s);
  else {
    [1, 2, 3].forEach(l => { if (D["o" + l]) g.deck.push(...sspShuf(SSP_ORD[l].map(r => `o${l}-${r}`)).slice(0, D["o" + l])); });
    [1, 2].forEach(l => { if (D["s" + l]) g.deck.push(...sspShuf(SSP_SPEC[l].slice()).slice(0, D["s" + l])); });
  }
  if (g.mis === "s") { g.deck.push("bribe", "dint"); if (g.units.some(u => u.uid === "x02a")) g.deck.push("compel", "storm", "compel", "storm"); if (g.units.some(u => u.uid === "koyner")) g.deck.push("escaped"); }
  sspShuf(g.deck);
  if (D.end === 1) g.deck.unshift("incoming");
  if (g.smart) while (g.hand.length < 3) { const c = g.deck.pop(); if (SSP_CARDS[c] && SSP_CARDS[c][4] === "ev") g.deck.unshift(c); else g.hand.push(c); }
}
function sspLog(t, side) { const g = SSP.g; if (SSP.fast && !PNP.rep) return; g.log.push({r: g.round, s: side == null ? -1 : side === g.me ? 0 : 1, t}); if (g.log.length > 400) g.log.splice(0, g.log.length - 400); }
function sspNote(t, side, i) { if (SSP.fast) return; SSP.notes.push({t, s: side === SSP.g.me ? 0 : 1, i: i || "", at: Date.now()}); }
function sspSave() { if (SSP.nosave || !SSP.g) return; try { localStorage.setItem(SSP_LS, JSON.stringify(SSP.g)); } catch (e) {} }
function sspLoadSaved() { try { const g = JSON.parse(localStorage.getItem(SSP_LS) || "null"); return g && g.v === 1 && g.units && g.B ? g : null; } catch (e) { return null; } }
function sspQ(lab, mk, o) { if (!SSP.fast) { SSP.g.n++; SSP.rq.push({lab, mk, ...(o || {})}); } }
function* sspDice(title, sub) { yield {k: "dice", title, sub}; }
const sspPace = ms => ({k: "wait", ms});

const sspTurns = () => { const g = SSP.g, T = SSP_MAPS[g.mis].turn; return Math.max(Math.min(2, T), T - g.lost); };
function sspWin(w, why) { const g = SSP.g; if (g.over) return; g.over = {w, why}; g.phase = "over"; g.act = null; sspLog(`${sspYou(w)} win${!pcP(g) && (w === g.me || !w) ? "" : "s"}. ${why}`, w); }
function sspCheck() {
  const g = SSP.g, M = SSP_MAPS[g.mis];
  if (g.over) return true;
  const live = g.units.filter(u => u.k === "merc" && !u.dead).length;
  if (g.lost >= g.need || !live || (g.outN && live < g.outN)) sspWin(1, g.H0 === 1 ? `${sspNm(g.units.find(u => u.k === "merc"))} is crippled.` : `${g.lost} Mercenaries are crippled.`);
  else if (g.outN && g.off >= g.outN) sspWin(0, g.mis === "1" ? `${g.off} Mercenaries reach the lift shaft.` : `${g.off} Mercenaries leave through door X.`);
  else if (M.boss && !g.units.some(u => u.k === "boss" && !u.dead)) sspWin(0, `${g.bossN} is crippled.`);
  return !!g.over;
}
function* sspKill(t, by) {
  const g = SSP.g;
  t.dead = 1;
  if (t.k === "merc") {
    g.lost++; g.cas.push({id: "k" + t.id, u: t.id, x: t.x, y: t.y, gear: t.gear.slice()}); t.gear = []; t.cx = t.x; t.cy = t.y;
    if (g.act && g.act.id === t.id) g.act.end = 1;
    if (t.uid === "curby" && g.emp) sspEmpOff("Curby is crippled");
    if (g.burst === t.id) g.burst = null;
  } else if (t.side) g.kills++;
  sspLog(`${sspNm(t)} is ${t.k === "dep" ? "destroyed" : "crippled"}.`, 1 - t.side); sspNote(`${sspNm(t)} ${t.k === "dep" ? "destroyed" : "crippled"}`, t.side, "💀");
  sspDirty();
  sspCheck();
}
function* sspHurt(t, n, o) {
  const g = SSP.g, by = o && o.by;
  if (!n || t.dead) return 0;
  let m = n;
  if (o && o.shoot && !g.emp) { const s = Math.min(m, Math.max(0, sspShM(t) - (t.sd || 0))); if (s) { t.sd = (t.sd || 0) + s; m -= s; sspLog(`${sspNm(t)}'s shield takes ${s}.`, t.side); } }
  if (!m) { sspDirty(); return 0; }
  const was = sspInj(t), real = Math.min(m, sspMaxH(t) - t.wd);
  t.wd += real;
  if (by && by.k === "merc" && t.side) g.xp[by.id] = (g.xp[by.id] || 0) + real * (t.k === "boss" ? 2 : 1);
  sspNote(`${sspNm(t)} -${real}`, t.side, "✖");
  sspDirty();
  if (t.wd >= sspMaxH(t)) yield* sspKill(t, by);
  else if (!was && sspInj(t)) sspLog(`${sspNm(t)} is injured and rolls 1 die less.`, t.side);
  return real;
}
function* sspRoll(u, t, a, d, o) {
  const A = ssRollN(a, sspRnd), D = ssRollN(d, sspRnd), sw = [];
  if (o.crit) { const n = A.filter(v => v === 5).length; if (n) { A.push(...ssRollN(n, sspRnd)); sw.push(`${o.crit} +${n}`); } }
  if (o.ap) { A.forEach((v, i) => { if (SS_FACES[v] === 1) A[i] = 3; }); sw.push("small blasts become big"); }
  if (o.prec) { const i = A.findIndex(v => SS_FACES[v] === 1); if (i >= 0) { A[i] = 3; sw.push("1 small becomes big"); } }
  const re = (L, k, nm) => { const i = sspReroll(A, D, k); if (i < 0) return; const w = L[i]; L[i] = sspR(6); sw.push(`${nm}: ${SS_FNAME[SS_FACES[w]]} re-rolled into ${SS_FNAME[SS_FACES[L[i]]]}`); };
  if (o.re) re(A, "a", o.re);
  if (o.jian) re(D, "d-", o.jian);
  if (o.dre) re(D, "d", o.dre);
  const S = ssSplit(A, D), n = S.left.length, un = u || {side: 1 - t.side, lb: "The trap"}, w = un.side === SSP.g.me ? 0 : 1;
  sspQ(`${o.lab || un.lb + " attacks"}: ${a} ${a === 1 ? "die" : "dice"}${sw.length ? ` (${sw.join(", ")})` : ""}`, () => A.map((v, i) => ssDie("ssA", v, !S.live[i])), {who: w, res: `${A.filter(v => SS_FACES[v]).length} blast${A.filter(v => SS_FACES[v]).length === 1 ? "" : "s"}`, pr: [u && u.id, t.id && !t.sc && !t.dr ? t.id : null]});
  sspQ(`${t.lb} defends: ${d} ${d === 1 ? "die" : "dice"}`, () => D.map(v => ssDie("ssD", v)), {who: 1 - w, res: n ? `${n} blast${n === 1 ? " gets" : "s get"} through` : "Everything is blocked", pr: [u && u.id, t.id && !t.sc && !t.dr ? t.id : null]});
  o.crits = A.filter((v, i) => v === 5).length;
  sspLog(`${o.lab || un.lb + " attacks"} ${t.lb}: ${a} against ${d} dice, ${n ? n + (n === 1 ? " blast gets" : " blasts get") + " through" : "blocked"}.`, un.side);
  return n;
}
function* sspWreck(t, u) {
  const g = SSP.g;
  if (t.dr) { sspLog(`Door ${t.door.id} is destroyed.`, 0); yield* sspOpenDoor(t.door, u, 1); return; }
  const s = g.B.sc.find(q => q.id === t.id);
  s.dead = 1; sspDirty();
  sspLog(`${SSP_SC[s.k].n} destroyed.`, 0); sspNote(`${SSP_SC[s.k].n} destroyed`, 0, "💥");
  if (s.k === "wall") { sspSay("wall"); }
}
function sspSay(k) { const M = SSP_MAPS[SSP.g.mis]; if (M.say && M.say[k] && !SSP.g.used["say" + k]) { SSP.g.used["say" + k] = 1; sspLog(M.say[k], null); if (!SSP.fast && !SSP.auto) SSP.story = M.say[k]; } }
function sspField4(u, t) {
  const g = SSP.g, a = sspMid(u), b = sspMid(t);
  return g.units.find(f => f.uid === "forcefield" && sspOn(f) && f !== t && f.side !== u.side && (() => { const r = [f.x - 2, f.y - 2, f.x + 3, f.y + 3], inn = a[0] > r[0] && a[0] < r[2] && a[1] > r[1] && a[1] < r[3]; return !inn && sspCross(a[0], a[1], b[0], b[1], r); })());
}
function* sspShootAt(u, w, t, o) {
  o = o || {};
  const g = SSP.g;
  let q = null;
  if (o.shot) q = o.shot; else q = sspShot(u, w, t);
  if (!q) return 0;
  if (!u.all && q.f !== u.f) { u.f = q.f; sspDirty(); }
  let tt = t, ff = null;
  if (!t.sc && !t.dr && !w.nolos && (ff = sspField4(u, t))) { tt = ff; sspLog("The Force Field takes the shot.", ff.side); }
  SSP.fx = {id: u.id, t: tt.id, s: sspRel(u)};
  const N = sspNums(u, tt, "shoot", {cov: q.cov && !o.nocov && !ff && !(sspSk(u, "Expert Shot") && tt.k === "min" && q.d <= SSP_SHORT), a: o.a});
  const dmg = yield* sspRoll(u, tt, N.a, N.d, {lab: `${sspNm(u)} fires the ${w.n}${q.pot ? " round the corner" : ""}`, re: u.uid === "ranger" ? "Re-roll" : "", ap: o.ap, crit: o.prec ? "Precision Shot" : "", dre: tt.uid === "graves" ? "Bionic Arm" : ""});
  u.adr = 0;
  yield* sspDice(`${sspNm(u)} shoots at ${tt.lb}`, tt.sc || tt.dr ? (dmg ? "Destroyed" : "It holds") : `${dmg} damage`);
  if (tt.sc || tt.dr) { if (dmg) yield* sspWreck(tt, u); return dmg; }
  const real = yield* sspHurt(tt, dmg, {shoot: 1, by: u});
  if (o.hob && dmg && !tt.dead) { tt.hob = 1; sspLog(`Hobbling Shot: ${sspNm(tt)} loses its move or its Action next turn.`, u.side); }
  if (/Life-Drain/.test(w.n) && dmg && u.k === "merc") yield* sspDrain(u);
  return dmg;
}
function* sspDrain(u) {
  const L = sspMercs().filter(m => m.wd && sspRg(u.x, u.y, m.x, m.y) <= SSP_SHORT);
  if (!L.length) return;
  const v = L.length === 1 ? L[0].id : yield {k: "ask", side: 0, units: L.map(m => m.id), q: "Life-Drain: who heals 1 point?", opts: L.map(m => ({t: `${m.lb} (${m.wd} damage)`, v: m.id})), ai: () => L.slice().sort((a, b) => sspInj(b) - sspInj(a) || b.wd - a.wd)[0].id};
  sspU(v).wd--; sspLog(`${sspNm(sspU(v))} heals 1 point.`, 0); sspNote(`${sspNm(sspU(v))} +1`, 0, "✚"); sspDirty();
}
function* sspHitAt(u, t, o) {
  o = o || {};
  const thing = t.sc || t.dr;
  if (!u.all && !o.keep) { const f = sspFaces(u).find(q => sspTC(t).some(p => sspArc(u, p[0], p[1], q)) || (thing && sspTC(t).some(p => sspNextTo(u, p, q)))); if (f != null && f !== u.f) { u.f = f; sspDirty(); } }
  const N = sspNums(u, t, "hit", {ad: o.ad, a: o.a, spark: o.spark, flat: o.flat}), X = {lab: `${sspNm(u)} ${o.free ? "makes a free strike" : o.spark ? "discharges" : "assaults"}`, jian: u.uid === "wrath" && !thing ? "Jian Blade" : "", crit: sspSk(u, "Critical Hit!") ? "Critical Hit!" : "", prec: u.uid === "koyner", dre: t.uid === "graves" ? "Bionic Arm" : ""};
  SSP.fx = {id: u.id, t: t.id, s: sspRel(u), cc: 1};
  let dmg = yield* sspRoll(u, t, N.a, N.d, X);
  u.adr = 0;
  if (dmg && sspSk(t, "Nimble") && !t.dead) {
    const v = ssRollN(1, sspRnd)[0];
    sspQ(`${sspNm(t)}: Nimble, a shield dodges`, () => [ssDie("ssD", v)], {pr: [t.id, null], who: t.side === SSP.g.me ? 0 : 1, res: SS_FACES[v] ? "Dodged" : "Hit"});
    const F = sspField(t, 1), E = sspFoes(t), L = [...F.values()].filter(n => n.c === 1).sort((a, b) => E.filter(e => sspArc(e, a.x, a.y)).length - E.filter(e => sspArc(e, b.x, b.y)).length);
    if (SS_FACES[v] && L.length) { dmg = 0; t.x = L[0].x; t.y = L[0].y; sspDirty(); sspLog(`${sspNm(t)} is Nimble and slips aside.`, t.side); }
  }
  yield* sspDice(`${sspNm(u)} ${o.free ? "strikes" : "assaults"} ${t.lb}`, thing ? (dmg ? "Destroyed" : "It holds") : `${dmg} damage`);
  if (thing) { if (dmg) yield* sspWreck(t, u); return dmg; }
  yield* sspHurt(t, dmg, {by: u});
  if (u.uid === "alyse" && dmg && !t.dead && t.k === "min") { t.stun = SSP.g.round + 1; sspLog(`${sspNm(t)} is stunned until the next round.`, 0); }
  if (u.uid === "koyner" && dmg && X.crits && !t.dead && t.k === "merc") { t.anae = SSP.g.round + 1; sspLog(`Anaesthetics: ${sspNm(t)} cannot act in the next Mercenary Phase.`, 1); }
  return dmg;
}
function sspNextTo(u, p, f) {
  const B = SSP.g.B, dx = p[0] - u.x, dy = p[1] - u.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) !== 1 || sspDot(f == null ? u.f : f, dx, dy) < 0) return false;
  const k = sspKey(p[0], p[1]);
  if (B.c[k] === 2) { const d = sspDoorAt(p[0], p[1]), z = sspZoneOf(u.x, u.y); if (d.open) return sspAdjC(u.x, u.y, p[0], p[1]); return z >= 0 && d.z.includes(z) && (d.ax === "h" ? dx !== 0 : dy !== 0) && (!dx || !dy || d.c.some(c => c[0] === (d.ax === "h" ? p[0] : u.x) && c[1] === (d.ax === "h" ? u.y : p[1])) || (d.ax === "h" ? sspWallOK(u.x, u.y, u.x, p[1]) : sspWallOK(u.x, u.y, p[0], u.y))); }
  return sspAdjC(u.x, u.y, p[0], p[1]);
}
const sspReach1 = (u, C) => sspFaces(u).some(f => C.some(p => sspNextTo(u, p, f)));
function sspFaceC(u, C) { const f = sspFaces(u).find(q => C.some(p => sspNextTo(u, p, q))); if (f != null && f !== u.f && !u.all) { u.f = f; sspDirty(); } }

function* sspOpenDoor(d, u, broke) {
  const g = SSP.g, M = SSP_MAPS[g.mis];
  if (d.exit && u && u.side === 0 && !broke && d.lk <= 0 && g.mis === "a") { d.open = 1; sspDirty(); sspSay("X"); sspWin(0, "Door X is open."); return; }
  d.open = 1; d.lk = 0;
  sspDirty();
  if (!broke) { sspLog(`${u ? sspNm(u) + " opens" : "Somebody opens"} door ${d.id}.`, u ? u.side : null); sspNote(`Door ${d.id} opens`, u ? u.side : 1, "🚪"); }
  const nw = d.z.filter(z => !g.rev[z]);
  nw.forEach(z => { g.rev[z] = 1; });
  sspDirty();
  if (nw.length) {
    const L = g.units.filter(e => e.side && sspOn(e) && nw.includes(sspZoneOf(e.x, e.y)));
    sspSay(d.id);
    sspLog(`A new zone is revealed${L.length ? `: ${L.map(sspNm).join(", ")}` : ""}.`, null);
    if (M.alarm === d.id) { g.siren = 2; sspLog("Warning Siren: Reinforcement values are 2 higher until a terminal disarms the alarm (Complexity 2).", 1); sspNote("Alarm!", 1, "🚨"); }
    if (M.xopen && d.id === "D") { g.xAt = g.round + M.xopen; sspLog(`Captain Dulinsky needs time: door X opens at the start of round ${g.xAt}.`, 0); }
  }
  yield sspPace(500);
}
function sspEmpOff(why) { const g = SSP.g; g.emp = 0; g.dark = g.dark.filter(d => !d[2]); sspLog(`${why}. The EMP ends.`, 0); sspDirty(); }

function* sspWalk(u, W, f, o) {
  const g = SSP.g;
  let n = 0;
  for (let i = 1; i < W.length && !u.dead && !g.over; i++) {
    const [x, y] = W[i], px = u.x, py = u.y;
    if (!u.big) { const dx = x - px, dy = y - py; if (sspDot(u.f, dx, dy) <= 0) u.f = Math.abs(dx) >= Math.abs(dy) && dx ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0; }
    u.x = x; u.y = y; n++;
    sspDirty();
    if (!(o && o.quiet)) yield sspPace(170);
    if (u.side && !(o && o.calm)) yield* sspSentries(u);
    if (u.side === 0 && u.k === "merc" && !u.dead) yield* sspWatch(u, W.length - 1 - i);
  }
  if (!u.dead && f != null && !u.all) { u.f = f; sspDirty(); }
  return n;
}
function* sspSentries(t) {
  for (const s of SSP.g.units.filter(v => v.uid === "sentry" && sspOn(v) && v.side !== t.side)) {
    if (t.dead || SSP.g.emp) return;
    const w = sspWps(s)[0], q = w && sspShot(s, w, t);
    if (q) yield* sspShootAt(s, w, t, {shot: q});
  }
}
function* sspWatch(t, left) {
  const m = SSP.g.units.find(v => v.uid === "monarch" && v.ow && sspLive(v) && sspSeenZ(v));
  if (!m || SSP.g.emp) return;
  const w = sspWps(m)[0], q = w && sspShot(m, w, t);
  if (!q || sspThreat(m).length) return;
  if (!(yield {k: "ask", side: 1, q: `Overwatch: Monarch can shoot ${sspNm(t)} now.`, opts: [{t: "Shoot", v: 1, cls: "primary"}, {t: "Wait", v: 0}], ai: () => !q.cov || !left ? 1 : 0})) return;
  m.ow = 0; sspLog("Monarch interrupts from Overwatch.", 1);
  yield* sspShootAt(m, w, t, {shot: q, prec: 1});
}
function sspCan(u) {
  const g = SSP.g, A = g.act && g.act.id === u.id ? g.act : null, eng = sspThreat(u).length, one = A && A.move1, flex = sspSk(u, "Flexibility") || u.uid === "monarch";
  const mv = A ? A.mv : sspMvOf(u), acted = A ? A.acted : 0, noA = one || (A && A.noact), F = A && A.feat;
  const move = mv > 0 && (!acted || (flex && !A.moved) || (F && F.k === "wrath")) && !(u.hob && acted);
  const act = !noA && (!acted || (F && F.n > 0)) && !(u.hob && A && A.moved);
  return {A, mv, move, act: act && !(F && !["dulinsky", "wrath", "devil"].includes(F.k)), eng, brk: move && eng > 0 && !(A && A.moved && !flex && 0), F};
}
const sspMvOf = u => Math.max(0, u.s.mv + (u.bar ? 2 : 0));
function sspOpenAct(u) {
  const g = SSP.g;
  if (g.act && g.act.id === u.id) return g.act;
  const kind = g.phase === "nexus" || g.phase === "int" ? "n" : "m", o = g.actO || {};
  g.act = {id: u.id, mv: sspMvOf(u), acted: 0, moved: 0, kind, ...o};
  if (o.move1) g.act.mv = Math.min(o.move1, g.act.mv);
  if (u.wait) { }
  return g.act;
}
function sspMoveOpts(u) {
  const K = sspCan(u);
  if (!K.move) return new Map();
  if (u.wait) { const r = SSP.g.re.find(q => q.id === u.wait); if (!r || !r.on || !sspFit(u, r.x, r.y)) return new Map(); const F = sspFree1(r.x, r.y, u) ? new Map([[sspKey(r.x, r.y), {x: r.x, y: r.y, c: 0, d: 4, p: null, stop: 1}]]) : sspField(u, K.mv - 1, {x: r.x, y: r.y}); return F; }
  return sspField(u, K.mv, {brk: K.eng > 0});
}
const sspFree1 = (x, y, u) => SSP.g.units.some(e => e.side !== u.side && sspLive(e) && e.k !== "dep" && sspArc(e, x, y));
function* sspExec(c) {
  const g = SSP.g, u = sspU(c.id);
  if (!u || u.dead || u.off) return;
  const A = sspOpenAct(u), K = sspCan(u);
  if (c.k === "end") { A.end = 1; return; }
  if (c.k === "move") {
    const F = sspMoveOpts(u), n = F.get(sspKey(c.x, c.y));
    if (!n || (!n.c && !u.wait)) return;
    if (u.wait) { const r = g.re.find(q => q.id === u.wait); u.wait = null; u.x = r.x; u.y = r.y; A.mv--; sspDirty(); yield* sspSentries(u); }
    else if (K.eng) {
      const E = sspThreat(u).filter(e => e.k !== "dep");
      sspLog(`${sspNm(u)} breaks away.`, u.side);
      for (const e of E) if (!u.dead && !e.dead) yield* sspHitAt(e, u, {free: 1, keep: 1});
      if (u.dead || g.over) return;
      if (sspSk(u, "Nimble") && (u.x !== n.p && 0)) return;
    }
    if (u.dead) return;
    const W = sspWay(n);
    if (W[0][0] !== u.x || W[0][1] !== u.y) return;
    SSP.way = {id: u.id, P: W.map(p => [p[0] + (u.big ? 1 : 0.5), p[1] + (u.big ? 1 : 0.5)])};
    const dk = !sspNight(u) && W[W.length - 1][2] < 4;
    yield* sspWalk(u, W, c.f);
    A.moved = 1; A.mv -= n.c;
    if (dk || (!u.dead && sspThreat(u).length)) A.mv = 0;
    if (!u.dead) sspLog(`${sspNm(u)} moves ${n.c}.`, u.side);
    if (!u.dead && u.side === 0) yield* sspExit(u);
    if (A.move1) A.end = 1;
    yield sspPace(120);
    return;
  }
  if (c.k === "face") { if (!A.acted && sspFaces(u).includes(c.f)) { u.f = c.f; sspDirty(); } return; }
  if (c.k === "leave") { if (A.mv > 0 || K.move) { A.mv = Math.max(A.mv, 1); yield* sspExit(u); } return; }
  if (c.k === "medi") { const t = sspU(c.t); if (sspHas(u, "medipack") && t && t.wd && (t === u || sspAdj(u, t))) { sspDrop(u, "medipack"); t.wd--; sspDirty(); sspLog(`Medi-Pack: ${sspNm(t)} heals 1 point.`, u.side); sspNote(`${sspNm(t)} +1`, u.side, "✚"); } return; }
  if (c.k === "bar") { if (sspHas(u, "bar") && !A.acted) { sspDrop(u, "bar"); u.bar = 1; A.mv += 2; sspDirty(); sspLog(`${sspNm(u)} eats an Energy Bar: 2 more Move this round.`, u.side); } return; }
  if (c.k === "feat") { yield* sspFeat(u, c); return; }
  if (!K.act) return;
  const wasF = A.feat, acts = () => { A.acted = 1; if (A.feat && A.feat.n > 0) A.feat.n--; if (!(A.feat && A.feat.k === "wrath") && !(sspSk(u, "Flexibility") || u.uid === "monarch")) A.mv = 0; };
  if (c.k === "hit") {
    const t = sspTarget(c.t);
    if (!t) return;
    const ok = t.sc || t.dr ? !K.eng && u.side === 0 && sspReach1(u, sspTC(t)) : sspFaces(u).some(f => sspArcU(u, t, f)) && t.side !== u.side;
    if (!ok || (A.feat && A.feat.k === "dulinsky")) return;
    if (c.ad && sspHas(u, "adrenaline")) { sspDrop(u, "adrenaline"); sspLog("Adrenaline Shot: 2 more dice.", u.side); } else c.ad = 0;
    acts();
    if (u.uid === "x02a") { for (const v of g.units.filter(z => z !== u && sspLive(z) && sspAdj(u, z))) if (!v.dead && !u.dead && !g.over) yield* sspHitAt(u, v, {}); }
    else yield* sspHitAt(u, t, {ad: c.ad});
    if (A.feat && A.feat.k === "wrath") { if (t.dead && !t.sc && !t.dr) { A.feat.n = 1; A.mv = 2; A.acted = 0; sspLog("Dance of Death: Wrath goes on.", u.side); } else A.end = 1; }
  }
  if (c.k === "shoot") {
    const w = sspWps(u).find(q => q.i === c.w) || sspWps(u)[0], t = sspTarget(c.t);
    if (!w || K.eng || (A.feat && A.feat.k !== "dulinsky")) return;
    if (w.r === "Template") {
      const b = sspFlameBest(u, c.t);
      if (!b) return;
      acts();
      const f = [0, 1, 2, 3].find(q => sspDot(q, Math.cos(b.a), Math.sin(b.a)) > 0.7) ; if (f != null) u.f = f;
      sspDirty(); SSP.cone = {P: sspConeAt(u.x, u.y, b.a), s: sspRel(u)};
      sspLog(`${sspNm(u)} fires the ${w.n}.`, u.side);
      for (const h of b.H) { const v = sspTarget(h); if (!v || v.dead || g.over || u.dead) continue; const N = sspNums(u, v, "shoot", {}); const n = yield* sspRoll(u, v, N.a, N.d, {lab: "The flames hit", re: "Master of Flame", ap: c.ap}); yield* sspDice(`${w.n}: ${v.lb}`, v.sc ? (n ? "Destroyed" : "It holds") : `${n} damage`); if (v.sc) { if (n) yield* sspWreck(v, u); } else yield* sspHurt(v, n, {shoot: 1, by: u}); }
      if (c.ap && sspHas(u, "ap")) sspDrop(u, "ap");
      SSP.cone = null;
    } else {
      const q = t && sspShot(u, w, t);
      if (!q) return;
      const ap = c.ap && sspHas(u, "ap");
      if (ap) sspDrop(u, "ap");
      acts();
      yield* sspShootAt(u, w, t, {shot: q, ap, hob: u.uid === "monarch" && c.h === "hob", prec: u.uid === "monarch" && (!c.h || c.h === "prec"), nocov: u.uid === "monarch" && c.h === "track"});
    }
  }
  if (c.k === "nade" && !K.eng) {
    const pb = A.feat && A.feat.k === "devil";
    if (!pb && !sspHas(u, "grenade")) return;
    if (!sspThrowOK(u, c.x, c.y)) return;
    acts(); if (!pb) sspDrop(u, "grenade"); else A.end = 1;
    yield* sspBlast(u, c.x, c.y, pb ? 2 : 1, pb ? 4 : 3, pb ? "Propane Bomb" : "Frag Grenade");
  }
  if (A.feat && !["hit", "shoot", "nade"].includes(c.k)) return;
  if (c.k === "spark" && u.uid === "curby") {
    const L = g.units.filter(v => v !== u && sspLive(v) && sspAdj(u, v));
    if (!L.length) return;
    acts();
    for (const v of L) if (!v.dead && !g.over) yield* sspHitAt(u, v, {spark: 1, keep: 1});
  }
  if (!K.eng) {
    if (c.k === "door") {
      const d = sspDoor(c.d);
      if (!d || !sspReach1(u, d.c)) return;
      if (d.open) { if (d.c.some(p => sspOcc().has(sspKey(p[0], p[1]))) || d.exit) return; acts(); sspFaceC(u, d.c); d.open = 0; sspDirty(); sspLog(`${sspNm(u)} closes door ${d.id}.`, u.side); return; }
      if (d.lk > 0 || (u.side && d.z.some(z => !g.rev[z]))) return;
      acts(); sspFaceC(u, d.c);
      yield* sspOpenDoor(d, u);
    }
    if (c.k === "term") yield* sspHack(u, c, acts);
    if (c.k === "loot") yield* sspSearch(u, c, acts);
    if (c.k === "give") { const t = sspU(c.t); if (t && t.k === "merc" && !t.dead && sspAdj(u, t) && sspHas(u, c.g)) { acts(); sspDrop(u, c.g); t.gear.push(c.g); sspDirty(); sspLog(`${sspNm(u)} gives ${sspGearN(c.g)} to ${sspNm(t)}.`, 0); } }
    if (c.k === "pick") { const q = g.cas.find(z => z.x === u.x && z.y === u.y && z.gear.length); if (q) { acts(); u.gear.push(...q.gear); sspLog(`${sspNm(u)} picks up ${q.gear.map(sspGearN).join(", ")}.`, 0); q.gear = []; sspDirty(); } }
    if (c.k === "defib") {
      const q = g.cas.find(z => z.id === c.t);
      if (q && sspHas(u, "defib") && !u.dfb && sspReach1(u, [[q.x, q.y]]) && !sspOcc().has(sspKey(q.x, q.y))) {
        acts(); u.dfb = 1;
        const v = sspU(q.u), R = ssRollN(v.wd, sspRnd), h = R.filter(z => SS_FACES[z]).length;
        sspQ("Defibrillator: each shield removes 1 damage", () => R.map(z => ssDie("ssD", z)), {pr: [u.id, v.id], who: sspRel(u), res: h ? `${h} removed` : "No luck"});
        yield* sspDice("Defibrillator", h ? `${sspNm(v)} is back` : "No reaction");
        if (h) { v.wd -= h; v.dead = 0; v.done = 1; v.x = q.x; v.y = q.y; v.gear = q.gear; g.cas = g.cas.filter(z => z !== q); sspLog(`${sspNm(v)} is revived.`, 0); sspDirty(); } else sspLog(`The Defibrillator does not revive ${sspNm(v)}.`, 0);
      }
    }
    if (c.k === "place" && u.kit && u.kit[c.w] > 0 && sspAdjC(u.x, u.y, c.x, c.y) && !sspOcc().has(sspKey(c.x, c.y)) && !g.re.some(r => r.x === c.x && r.y === c.y)) {
      acts(); u.kit[c.w]--;
      const v = sspMake(c.w, 0, c.w[0] + "p" + g.round + g.units.length); v.x = c.x; v.y = c.y; v.at = g.round; sspLab(v); g.units.push(v); sspDirty();
      sspLog(`${sspNm(u)} sets up a ${v.sh}.`, 0); sspNote(v.sh, 0, "⚙");
    }
    if (c.k === "retr" && u.kit) { const v = sspU(c.t); if (v && v.k === "dep" && sspAdj(u, v)) { acts(); u.kit[v.uid]++; g.units = g.units.filter(z => z !== v); sspDirty(); sspLog(`${sspNm(u)} packs up a ${v.sh}.`, 0); } }
    if (c.k === "boss") yield* sspBossAct(u, c, acts);
  }
}
function* sspExit(u) {
  const g = SSP.g, k = sspKey(u.x, u.y), d = sspDoorAt(u.x, u.y);
  if (g.mis === "1" && g.B.shaft.some(p => p[0] === u.x && p[1] === u.y)) { u.off = 1; g.off++; }
  else if (d && d.exit && g.act && g.act.mv > 0) { u.off = 1; g.off++; }
  if (!u.off) return;
  u.x = u.y = null; if (g.act) g.act.end = 1;
  sspDirty(); sspLog(`${sspNm(u)} is through. ${g.off} of ${g.outN}.`, 0); sspNote(`${sspNm(u)} is through`, 0, "★");
  sspCheck();
}
function sspThrowOK(u, x, y) { return sspIn(x, y) && SSP.g.B.c[sspKey(x, y)] && sspShown(Math.max(0, sspZoneOf(x, y) < 0 ? sspZoneOf(u.x, u.y) : sspZoneOf(x, y))) && sspRg(u.x, u.y, x, y) <= SSP_SHORT && sspSee(u.x, u.y, x, y, [u.id].concat((z => z ? [z.u ? z.u.id : z.s.id] : [])(sspOcc().get(sspKey(x, y))))) > 0 && !(x === u.x && y === u.y); }
function sspBlastCells(x, y, r) { const L = new Map([[sspKey(x, y), 0]]), Q = [[x, y]]; for (const [a, b] of Q) { const c = L.get(sspKey(a, b)); if (c < r) SSP_N8.forEach(([i, j]) => { const k = sspKey(a + i, b + j); if (sspAdjC(a, b, a + i, b + j) && !L.has(k)) { L.set(k, c + 1); Q.push([a + i, b + j]); } }); } return Q; }
function* sspBlast(u, x, y, r, a, nm) {
  const g = SSP.g, C = sspBlastCells(x, y, r), L = g.units.filter(v => sspLive(v) && sspCells(v).some(p => C.some(q => q[0] === p[0] && q[1] === p[1])));
  sspLog(`${sspNm(u)} throws a ${nm}.`, u.side); SSP.boom = {C, s: sspRel(u)};
  for (const v of L) { if (v.dead || g.over) continue; const N = sspNums(u, v, "shoot", {a, nodark: 1}); const n = yield* sspRoll(u, v, N.a, N.d, {lab: `The ${nm} hits`, dre: v.uid === "graves" ? "Bionic Arm" : ""}); yield* sspDice(`${nm}: ${v.lb}`, `${n} damage`); yield* sspHurt(v, n, {shoot: 1, by: u}); }
  SSP.boom = null;
}
function* sspTech(u, lab) {
  const M = SSP_MAPS[SSP.g.mis], A = ssRollN(u.s.tc, sspRnd), D = ssRollN(M.fire, sspRnd);
  let sw = "";
  if (sspHas(u, "decoder")) { const i = sspReroll(A, D, "a"); if (i >= 0) { A[i] = sspR(6); sw = " (Decoder re-roll)"; } }
  const S = ssSplit(A, D);
  sspQ(`${lab}: ${u.s.tc} Tech ${u.s.tc === 1 ? "die" : "dice"}${sw}`, () => A.map((v, i) => ssDie("ssA", v, !S.live[i])), {who: sspRel(u), pr: [u.id, null]});
  sspQ(`Firewall Strength ${M.fire}`, () => D.map(v => ssDie("ssD", v)), {who: 1 - sspRel(u), pr: [u.id, null], res: `${S.left.length} success${S.left.length === 1 ? "" : "es"}`});
  return S.left.length;
}
function sspTermOpts(u) {
  const g = SSP.g, M = SSP_MAPS[g.mis], L = [];
  g.B.doors.forEach(d => { if (!d.open && d.lk > 0 && d.lk < 9 && sspDoorOn(d)) L.push({t: `Unlock door ${d.id} (lock ${d.lk})`, o: "lock", d: d.id, c: d.lk}); });
  if (M.plan && !g.plan) L.push({t: "Access the floorplan (1)", o: "plan", c: 1});
  if (g.siren) L.push({t: `Disarm the alarm (${g.siren === 4 ? 3 : 2})`, o: "disarm", c: g.siren === 4 ? 3 : 2});
  if (M.opt.includes("lockdown")) g.re.forEach((r, i) => { if (r.on && sspShown(sspZoneOf(r.x, r.y))) L.push({t: `Lockdown: Reinforcement Point ${i + 1} (3)`, o: "lockdown", d: r.id, c: 3}); });
  return L;
}
function* sspHack(u, c, acts) {
  const g = SSP.g, M = SSP_MAPS[g.mis], s = sspPiece(c.t);
  if (!s || s.k !== "term" || g.sysl || g.emp || !sspReach1(u, s.c)) return;
  const q = sspTermOpts(u).find(z => z.o === c.o && (!z.d || z.d === c.d)), hub = c.o !== "plan" || (g.B.zone[sspKey(s.c[0][0], s.c[0][1])] === g.B.zone[sspKey(6, 4)]);
  if (!q || !hub) return;
  acts(); sspFaceC(u, s.c);
  const n = yield* sspTech(u, q.t.replace(/ \(.*\)$/, "")), ok = c.o === "lock" ? n > 0 : n >= q.c;
  yield* sspDice("Terminal", ok ? "Access granted" : "Access denied");
  if (c.o === "lock") { const d = sspDoor(c.d), k = Math.min(n, d.lk); if (k) { d.lk -= k; g.xp[u.id] += k; } sspLog(k ? `${sspNm(u)} takes ${k} off the lock of door ${d.id}${d.lk ? `, ${d.lk} left` : ". It is unlocked"}.` : `${sspNm(u)} cannot get into the lock of door ${d.id}.`, 0); if (k && !d.lk) sspNote(`Door ${d.id} unlocked`, 0, "🔓"); }
  else if (!ok) sspLog(`${sspNm(u)} fails at the terminal, ${n} of ${q.c}.`, 0);
  else {
    g.xp[u.id] += q.c;
    if (c.o === "disarm") { g.siren = 0; sspLog("The alarm is disarmed.", 0); sspNote("Alarm off", 0, "🔕"); }
    if (c.o === "lockdown") { const r = g.re.find(z => z.id === c.d); r.on = 0; sspLog(`Reinforcement Point ${g.re.indexOf(r) + 1} is shut until the End Phase.`, 0); sspNote("Point shut", 0, "⛔"); }
    if (c.o === "plan") { g.plan = 1; const z = g.B.zone[sspKey(5, 12)]; g.B.shaft.forEach(p => { g.B.zone[sspKey(p[0], p[1])] = z; }); g.B.sc.find(z2 => z2.id === "cW").off = 0; sspDirty(); sspSay("plan"); sspNote("Floorplan found", 0, "🗺"); }
  }
  sspDirty();
}
function* sspSearch(u, c, acts) {
  const g = SSP.g, s = g.B.sc.find(z => z.id === c.t && !z.dead);
  if (!s || s.srch || s.k === "term" || s.k === "wall" || !sspReach1(u, s.c)) return;
  acts(); sspFaceC(u, s.c); s.srch = 1;
  if (SSP_MAPS[g.mis].blue != null && s.id === "c" + SSP_MAPS[g.mis].blue) { u.gear.push("blueprint"); sspLog(`${sspNm(u)} finds the Blueprint of the Upper Levels.`, 0); sspNote("Blueprint found", 0, "📜"); return; }
  const v = ssRollN(1, sspRnd)[0];
  let n = [0, 1, 1, 2][SS_FACES[v]];
  sspQ(`${sspNm(u)} searches the ${SSP_SC[s.k].n.toLowerCase()}`, () => [ssDie("ssA", v)], {who: sspRel(u), pr: [u.id, null], res: n ? `${n} Loot card${n > 1 ? "s" : ""}` : "Nothing"});
  yield* sspDice("Search", n ? `${n} Loot card${n > 1 ? "s" : ""}` : "Nothing found");
  const tr = n && (g.smart ? g.hand.includes("booby") : g.trap);
  if (tr && (yield {k: "ask", side: 1, q: `${sspNm(u)} is about to draw Loot. Play Booby Trap?`, opts: [{t: "Spring the trap", v: 1, cls: "primary"}, {t: "No", v: 0}], ai: 1})) {
    if (g.smart) { g.hand.splice(g.hand.indexOf("booby"), 1); g.disc.push("booby"); g.played = 1; } else g.trap = 0;
    n--; sspLog(`Booby Trap! ${sspNm(u)} is attacked.`, 1); sspNote("Booby Trap", 1, "💥");
    const d = yield* sspRoll(null, u, 3, Math.max(1, u.s.df - (sspInj(u) ? 1 : 0)), {lab: "Booby Trap"});
    yield* sspDice("Booby Trap", `${d} damage`); yield* sspHurt(u, d, {});
    if (u.dead) return;
  }
  const got = [];
  while (n-- > 0 && g.loot.length) { const k = g.loot.pop(); u.gear.push(k); got.push(sspGearN(k)); }
  sspLog(got.length ? `${sspNm(u)} finds ${got.join(" and ")}.` : `${sspNm(u)} finds nothing.`, 0);
  if (got.length) sspNote(got.join(", "), 0, "🎒");
  sspDirty();
}
function* sspFeat(u, c) {
  const g = SSP.g, A = g.act;
  if (u.feat || A.moved || A.acted || A.feat || u.k !== "merc" || A.kind !== "m") return;
  if (u.uid === "dulinsky" && sspThreat(u).length) return;
  u.feat = 1; A.feat = {k: u.uid, n: u.uid === "dulinsky" ? 3 : 1};
  const F = SS_BY[u.uid].f;
  sspLog(`${sspNm(u)} uses the Feat ${F[0]}.`, 0); sspNote(F[0], 0, "★");
  if (u.uid === "dulinsky") A.mv = 0;
  if (u.uid === "wrath") A.mv = 2;
  if (u.uid === "ogan") { g.burst = u.id; A.end = 1; }
  if (u.uid === "alyse") {
    A.end = 1; const w = sspWps(u)[0];
    for (const t of sspFoes(u).filter(v => sspRg(u.x, u.y, v.x, v.y) <= SSP_SHORT)) if (!t.dead && !g.over) yield* sspShootAt(u, w, t, {shot: {f: u.f, from: [u.x, u.y], cov: 0, d: 1}});
  }
  if (u.uid === "curby") {
    A.end = 1; g.emp = 1; g.siren = 0; g.sysl = 0;
    const P = yield {k: "ask", side: 0, spots: 4, rng: SSP_LONG, unit: u.id, q: "EMP: tap up to 4 squares within long range for the Darkness counters.", opts: [{t: "Done", v: null}], ai: () => { const L = []; sspFoes(u).sort((a, b) => sspRg(u.x, u.y, a.x, a.y) - sspRg(u.x, u.y, b.x, b.y)).forEach(e => { if (L.length < 4 && sspRg(u.x, u.y, e.x, e.y) <= SSP_LONG && !L.some(p => Math.max(Math.abs(p[0] - e.x), Math.abs(p[1] - e.y)) < 5)) L.push([e.x, e.y]); }); return L; }};
    (P || []).slice(0, 4).forEach(p => { if (sspRg(u.x, u.y, p[0], p[1]) <= SSP_LONG) g.dark.push([p[0], p[1], 1]); });
    sspLog("EMP: alarms, shields, laser weapons and terminals are dead until Curby reboots.", 0); sspDirty();
  }
  sspDirty();
}
function* sspBossAct(u, c, acts) {
  const g = SSP.g, t = c.t && sspU(c.t);
  if (u.uid === "graves") {
    if (c.b === "guard") { const r = sspRePoint(); if (!r) return; acts(); sspArrive("guard", r); sspLog("Head of Security: Graves calls another guard.", 1); }
    if (c.b === "order" && t && t.uid === "guard" && sspReady(t)) { acts(); g.act.end = 1; g.next = {id: t.id, b: 1}; sspLog(`Head of Security: Graves orders ${sspNm(t)} to act.`, 1); }
  }
  if (u.uid === "koyner" && t && (t === u || sspAdj(u, t)) && t.side) {
    if (c.b === "aid" && t.wd) { acts(); const v = ssRollN(1, sspRnd)[0], h = [0, 0, 1, 2][SS_FACES[v]]; sspQ("First Aid: big heals 1, critical heals 2", () => [ssDie("ssD", v)], {who: sspRel(u), pr: [u.id, t.id], res: h ? `${h} healed` : "Nothing"}); yield* sspDice("First Aid", h ? `${h} healed` : "No effect"); t.wd = Math.max(0, t.wd - h); sspDirty(); sspLog(`First Aid on ${sspNm(t)}: ${h} healed.`, 1); }
    if (c.b === "adr" && t.k === "min") { acts(); t.adr = 1; sspLog(`Adrenaline Shot: ${sspNm(t)} attacks with 1 more die.`, 1); }
    if (c.b === "serum" && t.k === "min" && t.uid !== "victim" && g.units.filter(v => v.uid === "victim" && !v.dead).length < 4) { acts(); const v = sspMake("victim", 1, "v" + g.units.length); Object.assign(v, {x: t.x, y: t.y, f: t.f}); t.dead = 1; sspLab(v); g.units.push(v); sspDirty(); sspLog(`Fast-acting Serum: ${sspNm(t)} becomes a Plague Victim.`, 1); }
  }
  if (u.uid === "monarch" && c.b === "watch") { acts(); u.ow = 1; sspLog("Monarch goes on Overwatch.", 1); }
}
function sspArrive(uid, r) { const g = SSP.g, u = sspMake(uid, 1, "n" + g.units.length); u.wait = r.id; sspLab(u); g.units.push(u); sspDirty(); return u; }
const sspMaxN = {tech: 4, guard: 6, marine: 6, ranger: 4, victim: 4};
const sspLeft = uid => sspMaxN[uid] - SSP.g.units.filter(u => u.uid === uid && u.side && !u.dead).length;
const sspREs = () => SSP.g.re.filter(r => r.on && sspShown(sspZoneOf(r.x, r.y)));
function sspRePoint(t) {
  const g = SSP.g, L = sspREs();
  if (!L.length) return null;
  t = t || sspMercs()[0];
  const D = sspFlow([[t.x, t.y]], 1), v = r => (sspOcc().has(sspKey(r.x, r.y)) ? 100 : 0) + g.units.filter(u => u.wait === r.id && !u.dead).length * 4 + (D.has(sspKey(r.x, r.y)) ? D.get(sspKey(r.x, r.y)) : 60);
  return L.sort((a, b) => v(a) - v(b))[0];
}
const sspReady = u => u.side === 1 && !u.dead && u.k !== "dep" && !(u.stun >= SSP.g.round) && (u.wait ? (r => r && r.on && sspFit(u, r.x, r.y))(SSP.g.re.find(q => q.id === u.wait)) : sspLive(u) && sspOn(u) && sspSeenZ(u)) && !(SSP.g.burst && u.x != null && (b => sspOn(b) && sspRg(b.x, b.y, u.x, u.y) <= SSP_SHORT)(sspU(SSP.g.burst)));

function* sspTurn(cand, o) {
  const g = SSP.g, side = g.phase === "nexus" || g.phase === "int" ? 1 : 0;
  g.actO = o || null;
  for (;;) {
    if (g.over) return null;
    const c = yield {k: "turn", side, cand};
    if (g.over) return null;
    if (!c) { if (!g.act) return null; g.act.end = 1; } else {
      if (g.act ? c.id !== g.act.id : !cand.includes(c.id)) continue;
      if (c.k === "end" && !g.act) { sspOpenAct(sspU(c.id)); g.act.end = 1; }
      else yield* sspExec(c);
      yield* sspDice("", "");
    }
    SSP.fx = null;
    if (g.over || !g.act) return null;
    const u = sspU(g.act.id), K = sspCan(u);
    if (u.dead || u.off || g.act.end || (!K.move && !K.act) || (g.act.acted && !K.move && !(g.act.feat && g.act.feat.n > 0))) {
      const id = g.act.id, ac = g.act.acted; g.act = null; u.hob = 0; u.adr = 0; SSP.way = null; sspDirty();
      if (u.side && ac && !u.dead && !g.over) { yield* sspSentries(u); yield* sspDice("", ""); }
      sspSave();
      return id;
    }
    sspSave();
  }
}
function* sspMercPhase() {
  const g = SSP.g;
  while (!g.over && (g.act || g.tn < sspTurns())) {
    let L = sspMercs();
    if (!L.length) return;
    if (!g.act) {
      if (g.tn && g.iAt !== g.tn) { g.iAt = g.tn; yield* sspInterrupt(); if (g.over) return; L = sspMercs(); }
      if (!L.some(u => !u.done)) L.forEach(u => { u.done = 0; });
      const lame = L.find(u => !u.done && (u.anae === g.round || u.bribe));
      if (lame) { lame.done = 1; if (lame.bribe) { lame.bribe = 0; g.tn++; sspLog(`${sspNm(lame)} was bribed and does nothing this turn.`, 1); } else { sspLog(`${sspNm(lame)} is out cold this phase.`, 1); if (!L.some(u => !u.done && u.anae !== g.round)) { g.tn++; } } sspDirty(); continue; }
    }
    if (g.emp) {
      const c = L.find(u => u.uid === "curby");
      if (!g.act && g.ebt !== g.tn + g.round * 10 && c) {
        g.ebt = g.tn + g.round * 10;
        const R = ssRollN(c.s.tc, sspRnd), ok = R.includes(5);
        sspQ("Curby tries to reboot: a critical is needed", () => R.map(v => ssDie("ssA", v, v !== 5)), {who: g.me ? 1 : 0, pr: [c.id, null], res: ok ? "Rebooted" : "Still down"});
        yield* sspDice("Reboot", ok ? "Curby is back" : "Still down");
        if (ok) sspEmpOff("Curby reboots"); else if (!L.some(u => u !== c && !u.done)) { L.forEach(u => { u.done = 0; }); if (L.length === 1) { g.tn++; continue; } }
      }
    }
    const cand = g.act ? [g.act.id] : L.filter(u => !u.done && !(g.emp && u.uid === "curby")).map(u => u.id);
    if (!cand.length) { L.forEach(u => { u.done = 0; }); if (g.emp && L.length === 1) g.tn++; continue; }
    const id = yield* sspTurn(cand);
    if (id) { const u = sspU(id); u.done = 1; g.tn++; g.lastM = id; sspDirty(); if (!SSP.auto && sspMe() === 0) SSP.sel = null; }
  }
}
function* sspSentryTurn() {
  for (const s of SSP.g.units.filter(v => v.uid === "sentry" && sspOn(v) && v.at < SSP.g.round)) {
    const w = sspWps(s)[0]; if (!w) continue;
    const T = sspFoes(s).map(t => ({t, q: sspShot(s, w, t)})).filter(z => z.q).sort((a, b) => a.q.cov - b.q.cov || a.q.d - b.q.d)[0];
    if (T) { yield* sspShootAt(s, w, T.t, {shot: T.q}); if (SSP.g.over) return; }
  }
}
function* sspInterrupt() {
  const g = SSP.g;
  if (!g.smart) { if (!g.pint) return; const n = g.pint; g.pint = 0; sspLog("The Nexus interrupts.", 1); yield* sspBonus(n); return; }
  if (g.lastI === g.tn) return;
  const L = g.hand.filter(c => c === "interrupt" || c === "dint");
  if (!L.length || !g.units.some(sspReady)) return;
  const c = yield {k: "ask", side: 1, q: "Interrupt before the next Mercenary turn?", opts: L.map(k => ({t: `Play ${SSP_CARDS[k][0]}`, v: k, cls: "primary"})).concat([{t: "Not now", v: null}]), ai: () => sspBestStrike() > 0.9 ? L[0] : null};
  if (!c) return;
  g.hand.splice(g.hand.indexOf(c), 1); g.disc.push(c); g.lastI = g.tn + 1; g.played = 1;
  sspLog(`The Nexus plays ${SSP_CARDS[c][0]}.`, 1); sspNote(SSP_CARDS[c][0], 1, "⚡");
  yield* sspBonus(c === "dint" ? 2 : 1);
}
function* sspBonus(n) {
  const g = SSP.g, p = g.phase;
  g.phase = "int";
  for (let i = 0; i < n && !g.over; i++) { const L = g.units.filter(u => sspReady(u) && u.k === "min").map(u => u.id); if (!L.length) break; yield* sspTurn(L); }
  if (!g.over) g.phase = p;
}

const SSP_TGT = ["far", "hurt", "arc", "shot", "one"];
function sspPickT(c) {
  const L = sspMercs(), g = SSP.g, k = c && c.ord === undefined && c.id ? pcHash(c.id + g.deck.length) : sspR(100), t = SSP_TGT[k % 5], S = g.B.start, D = sspFlow([S], 1);
  const v = {far: u => D.get(sspKey(u.x, u.y)) || 0, hurt: u => u.wd, arc: u => sspThreat(u).length, shot: u => sspFoes(u).filter(e => sspWps(e).some(w => sspShot(e, w, u))).length, one: () => 0}[t];
  if (!L.length) return null;
  if (t === "one") return L[k % L.length];
  const m = Math.max(...L.map(v)), T = L.filter(u => v(u) === m);
  return m === 0 && t !== "far" ? L.find(u => u.id === g.lastM) || T[0] : T[k % T.length];
}
function sspDraw() {
  const g = SSP.g;
  if (!g.deck.length) { g.deck = sspShuf(g.disc.splice(0)); if (!g.deck.length) return null; sspLog("The Nexus deck is shuffled.", 1); }
  return g.deck.pop();
}
function sspEvent(c) {
  const g = SSP.g;
  sspLog(`Event: ${SSP_CARDS[c][0]}. ${SSP_CARDS[c][3].replace("Event. ", "")}`, 1); sspNote(SSP_CARDS[c][0], 1, "🚨");
  if (c === "siren") g.siren = 2;
  if (c === "incoming") g.inc = 1;
  if (c === "escaped") { const r = sspREs()[0]; if (r) for (let i = 0; i < 2 && sspLeft("victim") > 0; i++) { const P = [...sspFlow([[r.x, r.y]], 1).keys()].find(k => !sspOcc().has(k)); if (P == null) break; const u = sspMake("victim", 1, "v" + g.units.length); u.x = P % g.B.W; u.y = (P - u.x) / g.B.W; u.f = 3; sspLab(u); g.units.push(u); sspDirty(); } }
}
function sspCanCard(c, T) {
  const g = SSP.g, F = g.units.filter(u => u.side && sspLive(u) && u.k !== "dep" && sspOn(u) && sspSeenZ(u) && sspReady(u));
  const gang = t => F.filter(e => sspArcU(e, t)), shots = t => F.filter(e => !sspThreat(e).length && sspWps(e).some(w => sspShot(e, w, t, {f: e.f})));
  const M = T ? [T] : sspMercs();
  return {patrol: () => g.starts.filter(p => !g.re.some(r => r.x === p[0] && r.y === p[1]) && !sspOcc().has(sspKey(p[0], p[1]))).length ? 1 : 0, gang: () => M.filter(t => gang(t).length).length, stealthy: () => g.units.some(u => u.k === "min" && sspReady(u)) ? 1 : 0, dress: () => F.filter(u => u.k === "min" && u.wd && !sspThreat(u).length).length, target: () => M.filter(t => shots(t).length).length, sysl: () => 1, surprise: () => g.re.filter(r => !r.on).length, pass: () => g.B.doors.filter(d => !d.open && d.lk === 0 && sspDoorOn(d)).length, reorg: () => F.length, bribe: () => M.length, compel: () => M.length, storm: () => M.length}[c] || (() => 0);
}
function* sspPlay(c, T) {
  const g = SSP.g, C = SSP_CARDS[c], F = () => g.units.filter(u => u.side && sspOn(u) && sspReady(u)), mercs = () => T ? [T] : sspMercs();
  const pickM = function* (ok, val, q) { const L = mercs().filter(ok); if (L.length < 2) return L[0]; const v = yield {k: "ask", side: 1, units: L.map(u => u.id), foes: L.map(u => u.id), q, opts: L.map(u => ({t: sspNm(u), v: u.id})), ai: () => L.slice().sort((a, b) => val(b) - val(a))[0].id}; return sspU(v); };
  sspLog(`The Nexus plays ${C[0]}. ${C[3]}`, 1); sspNote(C[0], 1, "🂠");
  const gang = t => F().filter(e => sspArcU(e, t)), shots = t => F().filter(e => !sspThreat(e).length && sspWps(e).some(w => sspShot(e, w, t, {f: e.f})));
  if (c === "patrol") { const p = g.starts.find(q => !g.re.some(r => r.x === q[0] && r.y === q[1]) && !sspOcc().has(sspKey(q[0], q[1]))); if (p) { g.re.push({id: "r" + g.re.length, x: p[0], y: p[1], on: 1}); sspDirty(); } }
  if (c === "gang") { const t = yield* pickM(m => gang(m).length, m => gang(m).length, "Gang Up on whom?"); if (t) for (const e of gang(t)) if (!t.dead && !g.over) yield* sspHitAt(e, t, {keep: 1}); }
  if (c === "target") { const t = yield* pickM(m => shots(m).length, m => shots(m).length, "Target Acquired: shoot whom?"); if (t) for (const e of shots(t)) if (!t.dead && !g.over) { const w = sspWps(e).find(z => sspShot(e, z, t, {f: e.f})); if (w) yield* sspShootAt(e, w, t, {shot: sspShot(e, w, t, {f: e.f})}); } }
  if (c === "stealthy") { const L = g.units.filter(u => u.k === "min" && sspReady(u)).map(u => u.id); if (L.length) yield* sspTurn(L, {noact: 1}); }
  if (c === "dress") { const L = F().filter(u => u.k === "min" && u.wd && !sspThreat(u).length); if (L.length) { L.sort((a, b) => b.wd - a.wd)[0].wd--; sspDirty(); } }
  if (c === "sysl") g.sysl = g.round + 1;
  if (c === "surprise") { const r = g.re.find(z => !z.on); if (r) { r.on = 1; sspDirty(); } }
  if (c === "pass") { const L = g.B.doors.filter(d => !d.open && d.lk === 0 && sspDoorOn(d)); if (L.length) { const v = L.length === 1 ? L[0].id : yield {k: "ask", side: 1, q: "Lock which door?", opts: L.map(d => ({t: `Door ${d.id}`, v: d.id})), ai: () => L[sspR(L.length)].id}; sspDoor(v).lk = 1; sspDirty(); sspLog(`Door ${v} is locked again.`, 1); } }
  if (c === "reorg") for (const u of F().filter(z => z.k === "min")) if (!u.dead && !g.over && sspReady(u) && !sspThreat(u).length) { const m = sspStep1(u); if (m) { yield* sspWalk(u, [[u.x, u.y], [m.x, m.y]], m.f, {}); } }
  if (c === "bribe") { const t = yield* pickM(() => 1, m => sspWorth(m), "Bribe whom?"); if (t) { t.bribe = 1; sspLog(`${sspNm(t)} is bribed.`, 1); } }
  if (c === "compel") { const t = yield* pickM(() => 1, m => m.wd + sspThreat(m).length, "Compel whom?"); if (t) { const n = sspWorst(t); if (n) { sspLog(`${sspNm(t)} is forced to move.`, 1); for (const e of sspThreat(t)) if (!t.dead) yield* sspHitAt(e, t, {free: 1, keep: 1}); if (!t.dead) yield* sspWalk(t, sspWay(n), null, {calm: 1}); } } }
  if (c === "storm") { const t = yield* pickM(() => 1, m => m.wd * 2 - m.s.df, "Mind Storm on whom?"); if (t) { const d = yield* sspRoll(null, t, 2, t.s.df, {lab: "Mind Storm"}); yield* sspDice("Mind Storm", `${d} damage`); yield* sspHurt(t, d, {shoot: 1}); } }
  yield* sspDice("", "");
}
function sspStep1(u) { const m = sspNearest(u); if (!m) return null; const D = sspFlow([[m.x, m.y]], 1), F = [...sspField(u, 1).values()].filter(n => n.c === 1 && D.has(sspKey(n.x, n.y))).sort((a, b) => D.get(sspKey(a.x, a.y)) - D.get(sspKey(b.x, b.y)))[0]; return F && D.get(sspKey(F.x, F.y)) < (D.get(sspKey(u.x, u.y)) || 99) ? {x: F.x, y: F.y, f: sspFaceTo(F.x, F.y, m)} : null; }
function sspNearest(u) { const x = u.x == null ? SSP.g.re.find(r => r.id === u.wait).x : u.x, y = u.y == null ? SSP.g.re.find(r => r.id === u.wait).y : u.y, D = sspFlow([[x, y]], 1); return sspMercs().map(m => ({m, d: D.has(sspKey(m.x, m.y)) ? D.get(sspKey(m.x, m.y)) : 50 + Math.hypot(m.x - x, m.y - y)})).sort((a, b) => a.d - b.d).map(z => z.m)[0]; }
function sspFaceTo(x, y, t) { const [a, b] = sspMid(t), dx = a - x - 0.5, dy = b - y - 0.5; return Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0; }
function sspWorst(t) { const E = sspFoes(t), v = n => E.filter(e => sspArc(e, n.x, n.y)).length * 3 + E.filter(e => sspWps(e).some(w => w.r !== "Template" && Math.hypot(e.x - n.x, e.y - n.y) < 7)).length; return [...sspField(t, 2, {brk: sspThreat(t).length > 0}).values()].filter(n => n.c).sort((a, b) => v(b) - v(a))[0]; }

function sspReinf(v, T) {
  const g = SSP.g, L = SSP_MAPS[g.mis].re.slice().sort((a, b) => SS_BY[b].c - SS_BY[a].c), out = [];
  if (g.siren) v += g.siren;
  if (g.inc) v += 2;
  let go = true;
  while (v > 0 && go) { go = false; for (const uid of L) if (SS_BY[uid].c <= v && sspLeft(uid) > 0) { const r = sspRePoint(T); if (!r) return out; out.push(sspNm(sspArrive(uid, r))); v -= SS_BY[uid].c; go = true; } }
  return out;
}
function* sspNexusPhase() {
  const g = SSP.g, M = SSP_MAPS[g.mis];
  if (!g.nx) { g.nx = {st: 1, left: g.act0 + (g.inc ? 1 : 0), used: [], bon: [], boss: 0, k: 0, c1: null}; if (g.sysl && g.sysl <= g.round) g.sysl = 0; g.phase = "nexus"; sspNote("Nexus Phase", 1, "☣"); }
  const X = g.nx, sm = g.smart;
  if (X.st === 1) {
    if (!sm) {
      let c = sspDraw();
      while (c && SSP_CARDS[c] && SSP_CARDS[c][4] === "ev") { sspEvent(c); c = sspDraw(); }
      if (c) {
        g.disc.push(c); const C = sspCard(c), T = sspPickT(C);
        X.t = T && T.id;
        if (C.ty === "int") { g.pint = c === "dint" ? 2 : 1; sspLog(`The Nexus prepares ${C.n}.`, 1); }
        else if (C.ty === "loot") { g.trap = 1; sspLog("The Nexus prepares something.", 1); }
        else if (!C.ord && sspCanCard(c, T)()) { X.st = 2; yield* sspPlay(c, T); if (g.over) return; }
      }
    } else {
      for (;;) {
        const L = [...new Set(g.hand)].filter(c => !sspCard(c).ord && sspCanCard(c)() > 0);
        if (!L.length) break;
        const c = yield {k: "ask", side: 1, cards: 1, q: "Use a special ability? You may play any number.", opts: L.map(k => ({t: `${SSP_CARDS[k][0]}: ${SSP_CARDS[k][3]}`, v: k})).concat([{t: "Go on to activations", v: null, cls: "primary"}]), ai: () => sspAICard(L)};
        if (!c) break;
        g.hand.splice(g.hand.indexOf(c), 1); g.disc.push(c); g.played = 1;
        yield* sspPlay(c); if (g.over) return;
        sspSave();
      }
    }
    X.st = 2; sspSave();
  }
  if (X.st === 2) {
    for (;;) {
      if (g.over) return;
      if (g.next) { const n = g.next; g.next = null; if (sspReady(sspU(n.id)) && !X.bon.includes(n.id)) { X.bon.push(n.id); yield* sspTurn([n.id]); if (g.over) return; } }
      const B = g.units.filter(u => u.k === "boss" && sspReady(u) && !X.used.includes(u.id)).map(u => u.id);
      if (B.length && !g.act) { if (sspU(B[0]).ow) sspU(B[0]).ow = 0; yield* sspTurn(B); X.used.push(B[0]); sspSave(); continue; }
      const L = g.units.filter(u => u.k === "min" && sspReady(u) && !X.used.includes(u.id)).map(u => u.id);
      if (g.act && sspU(g.act.id).k === "boss") { yield* sspTurn([g.act.id]); X.used.push(B[0] || ""); continue; }
      if ((!X.left || !L.length) && !g.act) break;
      let cand = L;
      if (!sm && !g.act) { const T = sspU(X.t) && !sspU(X.t).dead && sspOn(sspU(X.t)) ? sspU(X.t) : sspMercs()[0], D = sspFlow([[T.x, T.y]], 1), d = id => { const u = sspU(id), r = u.wait ? g.re.find(q => q.id === u.wait) : u; return (D.has(sspKey(r.x, r.y)) ? D.get(sspKey(r.x, r.y)) : 40) + (u.wait ? 0.5 : 0); }; const S = L.slice().sort((a, b) => d(a) - d(b)); cand = [X.k % 2 ? S[S.length - 1] : S[0]]; }
      const id = yield* sspTurn(g.act ? [g.act.id] : cand);
      if (g.over) return;
      if (!id) { if (sm) { X.left = 0; break; } X.used.push(cand[0]); continue; }
      X.used.push(id); X.left--; X.k++; sspSave();
    }
    X.st = 3; sspSave();
  }
  if (X.st === 3) {
    if (!sm) {
      let c = sspDraw();
      while (c && SSP_CARDS[c] && SSP_CARDS[c][4] === "ev") { sspEvent(c); c = sspDraw(); }
      if (c) { g.disc.push(c); const out = sspReinf(sspCard(c).r, sspU(X.t) && sspOn(sspU(X.t)) ? sspU(X.t) : null); sspLog(out.length ? `Reinforcements wait outside: ${out.join(", ")}.` : "No reinforcements this round.", 1); if (out.length) sspNote(`+ ${out.join(", ")}`, 1, "➕"); }
      if (X.left && g.units.some(u => u.k === "min" && sspReady(u) && !X.used.includes(u.id))) { X.left = 1; X.st = 4; const L = g.units.filter(u => u.k === "min" && sspReady(u) && !X.used.includes(u.id)).map(u => u.id); yield* sspTurn([L[0]]); if (g.over) return; }
    } else if (g.hand.length && sspREs().length) {
      const L = [...new Set(g.hand)].map(sspCard), ad = (g.siren || 0) + (g.inc ? 2 : 0), c = yield {k: "ask", side: 1, cards: 1, q: "Reinforce: discard one card for its value?", opts: L.filter(C => C.r + ad > 0).map(C => ({t: `${C.n}: ${C.r + ad} point${C.r + ad === 1 ? "" : "s"}`, v: C.id})).concat([{t: "No reinforcements", v: null, cls: "primary"}]), ai: () => { const n = g.units.filter(u => u.side && !u.dead && (u.wait || sspSeenZ(u))).length; return n > 9 ? null : (L.slice().sort((a, b) => b.r - a.r).find(C => C.r + ad > 0) || {id: null}).id; }};
      if (c) { g.hand.splice(g.hand.indexOf(c), 1); g.disc.push(c); g.played = 1; const out = sspReinf(sspCard(c).r); sspLog(`Reinforcements wait outside: ${out.join(", ") || "none"}.`, 1); if (out.length) sspNote(`+ ${out.join(", ")}`, 1, "➕"); }
    }
    X.st = 4; sspSave();
  }
  if (X.st === 4 && sm) {
    while (!g.over) {
      const R = g.units.filter(u => u.k === "min" && sspReady(u) && !X.bon.includes(u.id)).map(u => u.id);
      if (!R.length) break;
      if (!g.act) {
        if (!g.hand.length) break;
        const L = [...new Set(g.hand)].map(sspCard), c = yield {k: "ask", side: 1, cards: 1, q: "Discard a card for a bonus activation? You then draw back to 2 cards, not 3.", opts: L.map(C => ({t: `Discard ${C.n}${C.ord ? ` (${C.r})` : ""}`, v: C.id})).concat([{t: "End the Nexus Phase", v: null, cls: "primary"}]), ai: () => sspBestStrike(R) > 0.75 ? L.slice().sort((a, b) => sspKeep(a) - sspKeep(b))[0].id : null};
        if (!c) break;
        g.hand.splice(g.hand.indexOf(c), 1); g.disc.push(c); g.played = 1; X.bn = 1;
      }
      const id = yield* sspTurn(g.act ? [g.act.id] : R);
      if (!id) break;
      X.bon.push(id); sspSave();
    }
  }
  if (g.over) return;
  if (sm) {
    if (!g.played && g.hand.length) { const L = [...new Set(g.hand)].map(sspCard), c = yield {k: "ask", side: 1, cards: 1, q: "No card was played this round: discard one.", opts: L.map(C => ({t: `${C.n}${C.ord ? ` (${C.r})` : ""}`, v: C.id})), ai: () => L.slice().sort((a, b) => sspKeep(a) - sspKeep(b))[0].id}; g.hand.splice(g.hand.indexOf(c), 1); g.disc.push(c); }
    const to = X.bn ? 2 : 3;
    for (let k = 0; k < 20 && g.hand.length < to; k++) { const c = sspDraw(); if (!c) break; if (SSP_CARDS[c] && SSP_CARDS[c][4] === "ev") sspEvent(c); else g.hand.push(c); }
    g.played = 0;
  }
  g.nx = null;
}
const sspKeep = C => C.ord ? C.r * 0.8 : C.ty === "int" ? 5 : C.r + 1.5;
function* sspMain() {
  const g = SSP.g;
  for (;;) {
    if (g.over) return;
    if (g.phase === "start") {
      g.round++; g.tn = 0; g.iAt = 0; g.lastI = -1; g.phase = "merc"; sspDirty();
      sspLog(`Round ${g.round}`, null); sspNote(`Round ${g.round}`, 0, "★");
      if (g.xAt === g.round) { const d = sspDoor("X"); d.lk = 0; d.open = 1; sspDirty(); sspSay("X"); sspNote("Door X opens", 0, "🚪"); }
      yield* sspSentryTurn(); yield* sspDice("", "");
      if (g.over) return;
      sspSave();
    }
    if (g.phase === "merc" || g.phase === "int") { g.phase = "merc"; yield* sspMercPhase(); if (g.over) return; g.phase = "nexus"; g.act = null; sspSave(); }
    if (g.phase === "nexus") { yield* sspNexusPhase(); if (g.over) return; }
    g.re.forEach(r => { r.on = 1; }); g.burst = null;
    g.units.forEach(u => { if (u.sd > 0) u.sd--; u.done = 0; u.bar = 0; });
    g.phase = "start"; sspDirty(); sspSave();
    if (SSP.auto && g.round >= 60) { sspWin(1, "Time runs out."); return; }
  }
}
function sspRun(v) {
  pcClockStop(SSP.g);
  for (;;) {
    if (!SSP.gen) return;
    if (SSP.budget && Date.now() > SSP.budget) { SSP.pend = {v}; return; }
    const r = SSP.gen.next(v);
    v = undefined;
    if (r.done) { SSP.gen = null; SSP.ask = null; sspSave(); sspRender(); return; }
    const y = r.value;
    if (y.k === "ask") {
      if (sspAI(y.side)) { v = typeof y.ai === "function" ? y.ai() : y.ai; if (v === undefined) v = null; continue; }
      Object.assign(SSP, {ask: y, to: null, tgt: null, mode: null, spots: []}); sspSeat(y); if (y.unit) SSP.sel = y.unit; sspRender(); return;
    }
    if (y.k === "turn") {
      if (sspAI(y.side)) {
        if (SSP.fast) { v = sspAIPick(y); continue; }
        clearTimeout(SSP.timer); sspRender();
        SSP.timer = setTimeout(() => { if (SSP.gen) sspRun(sspAIPick(y)); }, 30); return;
      }
      Object.assign(SSP, {ask: y, more: 0, mode: null, to: null, tgt: null, opt: null, ab: []});
      const g = SSP.g;
      sspSeat(y);
      if (g.act) SSP.sel = g.act.id; else if (y.cand.length === 1) SSP.sel = y.cand[0]; else if (!y.cand.includes(SSP.sel)) SSP.sel = null;
      if (!SSP.sel) sspZoomOff(); else sspAutoZoom(sspU(SSP.sel));
      sspSave(); sspRender(); return;
    }
    if (y.k === "wait") { if (SSP.fast) continue; sspRender(); clearTimeout(SSP.timer); SSP.timer = setTimeout(() => sspRun(), y.ms); return; }
    if (y.k === "dice") {
      const rq = SSP.rq.slice(); SSP.rq = [];
      if (SSP.fast || !rq.length) continue;
      sspRender();
      if (!SSP.show) { clearTimeout(SSP.timer); SSP.timer = setTimeout(() => sspRun(), 450); return; }
      let gone = false;
      const n = SSP.g.n, go = () => { if (gone) return; gone = true; SSP.fx = null; sspRun(); };
      const pics = pcSides(rq, id => { const u = sspU(id); return u && {img: u.img, side: sspRel(u), lbl: u.lb, nm: u.n, cls: "pc-t"}; });
      if (!pcDice(() => rq.map((q, i) => ({label: q.lab, dice: q.mk(), who: q.who, res: q.res, pics: pics[i]})).filter(q => q.dice.length), `<b>${esc(y.title || "Dice")}</b><small>${esc(y.sub || "")}</small>`, null, () => { if (SSP.g && SSP.g.n === n) go(); }, "ss")) { clearTimeout(SSP.timer); SSP.timer = setTimeout(go, 450); }
      return;
    }
  }
}
function sspSeat(y) {
  const g = SSP.g, tn = y.k === "turn", X = g.nx, on = g.phase === "nexus" || g.phase === "int" ? 1 : 0;
  pcSeat(g, y.side === g.me ? 0 : 1, {why: tn ? y.side ? "The Nexus acts." : "A Mercenary turn." : "You have a choice to make.", key: tn ? `${g.round}|${g.phase}|${g.tn}|${X ? `${X.st}/${X.used.length}/${X.bon.length}` : ""}` : null, act: y.side === on && g.act, hide: y.side ? 1 : 0, up: n => sspTimeUp(y, n)});
}
function sspPick(y) { const g = SSP.g, a = JSON.stringify(g.act), v = sspAIPick(y); if (pcNetG(g)) g.act = JSON.parse(a); return v; }
function sspTimeUp(y, n) {
  if (SSP.ask !== y) return;
  const g = SSP.g;
  Object.assign(SSP, {menu: null, story: null, sel: null}); sspZoomOff();
  if (y.k === "ask") { const v = typeof y.ai === "function" ? y.ai() : y.ai; sspAnswer(v === undefined ? null : v); return; }
  sspAnswer(n > 4 ? sspPick(y) : g.act ? {k: "end", id: g.act.id} : y.side ? null : {k: "end", id: y.cand[0]});
}
function sspAnswer(v) { if (!SSP.ask) return; v = pcNetOut(SSP, v); Object.assign(SSP, {ask: null, mode: null, to: null, tgt: null, opt: null, ab: []}); sspRun(v); }
function sspPump(ms) { SSP.budget = Date.now() + ms; const p = SSP.pend; SSP.pend = null; sspRun(p ? p.v : undefined); SSP.budget = 0; return !!SSP.gen; }
function sspGo() { clearTimeout(SSP.timer); SSP.gen = sspMain(); SSP.pend = null; sspRun(); }
