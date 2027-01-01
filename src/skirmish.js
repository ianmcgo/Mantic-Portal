const SK_LS = "ewp_skirmish_v1";
const SK_W = 72, SK_H = 48, SK_DZ = 9;
const SK_DCOL = [["#1f5fbf", "#ffffff"], ["#b3261e", "#ffffff"]];
const SK_TER = {wood: {h: 4, n: "Woods"}, ruin: {h: 4, n: "Ruins"}, crater: {h: 0, n: "Craters"}, block: {h: 6, n: "Building"}};
const SK_CDIE = {Black: [0, 0, 1, 1, 1, 2], Orange: [0, 1, 1, 1, 2, 2], Green: [1, 1, 2, 2, 2, 3]};
const SK_TOKN = {S: "Sprint", A: "Advance", O: "Overwatch", C: "Combat", C1: "Combat (-1)", H: "Keep hovering", R: "Stay in Reserve"};
const SK_PH0 = {deploy: "Deployment", scout: "Scout moves", tokens: "Orders (Command Phase)", move: "Movement Phase", overwatch: "Overwatch Phase", shoot: "Shooting Phase", fight: "Close Combat Phase", end: "Scoring (End Phase)", over: "Game over"};
const SK_SIDE = ["You", "AI"];
const SK_NONE = {move: "Only units with a Sprint or Advance order move.", overwatch: "Only units with an Overwatch order fire now.", shoot: "Only units with a Combat order that are not in an assault shoot now. Units that Sprinted, or fired on Overwatch, are done for the round.", fight: "Only units in an assault fight now."};
const SK_TOKH = {S: "move up to double speed or assault; the token is removed after the move, so the unit can NOT shoot this round", A: "move, then shoot in the Combat Phase", O: "stay put and shoot in the Overwatch Phase, or at a unit that assaults it; hold fire to keep a Combat token"};
const SK_SCOL = ["#4da3ff", "#ff5a4a"];
const SK_OKKW = /^(Capacity|Orbital Deployment|Subterranean Deployment|Hover Deployment|Drop-troop|Aura|Quick-fix|Corrosive|Cunning|Scout|Anti-Aircraft|Anti-Grav|APC|Heavy Armour|Ignores Cover|Indirect|Pinning|Resilience|Stealthy|Strider|Sustained Attack|Tactician|Targeting Systems|To the Death|Unflinching|Vicious|AP\d)/;
const SK_PARTKW = {"Fly": "fliers get -2 to hit, ignore terrain, can't assault or be assaulted and can't be hit by 15\" or shorter weapons; front arc and minimum move are not checked", "Blast": "templates are counted, not placed: each template covers about 3 small, 2 medium or 1 large base of the target only", "Command Radius": "used for pin tests and Strategic Orders; measured from the edge of the unit's footprint", "Primary Weapon": "each Primary Weapon group picks its own target, but one group at a time: main weapons first, then each Primary Weapon (the rulebook declares every target before any attack)"}
const SK_OKRULE = ["Thunderstomp", "Troop Transport", "Assault Ship", "Homing Beacon", "Armoured Fist", "Alpha Strike", "The Great Tunnel", "The Spawning", "Weapon Master", "Battlemancer", "Command and Conquer", "Rolling Firepower", "Damage Control", "Mind Wipe", "Neurocrine Surge", "Tower of Terror", "Asset Mining"];
const SK_PARTRULE = {"Displacement": "teleporting works; moving the unit into Reserve is not offered"};
const SK = {show: true, meas: null, rq: [], rqSum: null, g: null, sel: null, pv: null, info: null, zoom: false, timer: 0, cache: {}, setup: {p: "", o: ""}, logAll: false};

function skD(n) {
  let v;
  if (SK.dq && SK.dq.length) v = SK.dq.shift();
  else { const a = new Uint32Array(1); crypto.getRandomValues(a); v = a[0] % n + 1; }
  if (SK.rec) SK.rec.push(v);
  return v;
}

function skRun(fn) {
  if (SK.run) return fn();
  SK.run = {snap: JSON.stringify(SK.g), fn, ans: [], rec: [], skip: 0, pre: SK.rq.slice(), ask: null};
  return skRunGo();
}

function skSnap(R) {
  const P = SK.g.pnp;
  SK.g = JSON.parse(R.snap); SK.cache = {};
  if (P) SK.g.pnp = P;
}
function skRunGo() {
  const R = SK.run;
  SK.rec = []; SK.dq = R.rec.slice(); SK.ansI = 0; SK.rqN = 0; SK.rq = R.pre.slice();
  try {
    const out = R.fn();
    SK.run = null; SK.dq = null; SK.rec = null;
    return out;
  } catch (e) {
    if (!e || !e.skAsk) { SK.run = null; SK.dq = null; SK.rec = null; throw e; }
    clearTimeout(SK.timer);
    R.rec = SK.rec.slice(); R.skip = SK.rqN; R.ask = e; R.pre = [];
    const show = SK.rq;
    SK.dq = null; SK.rec = null;
    skSnap(R); SK.busy = false;
    SK.rq = show; SK.rqSum = {t: e.t + "?", s: e.q};
    if (!skPending(e.side, () => skRender(), pcP(SK.g) ? null : e)) { SK.rq = []; SK.rqSum = null; skRender(); }
    return {fired: true, asked: true};
  }
}

function skFOAnswer(yes) {
  const R = SK.run;
  if (!R || !R.ask) return;
  if (R.far) { SK.run = null; pcNetAns(yes); return; }
  R.ans.push(yes); R.ask = null;
  skSnap(R);
  skRunGo();
}
const skD8 = () => skD(8);
const skUid = () => Math.random().toString(36).slice(2, 9);

function skLists() { return (typeof lists !== "undefined" ? lists : []).filter(l => FAC[l.faction] && l.companies && l.companies.some(c => c.units.length)); }

function skListPts(l) {
  let t = 0;
  l.companies.forEach(co => co.units.forEach(e => { const u = UNIT[l.faction + ":" + e.key]; if (u) t += u.p + (e.ct && u.ct ? (u.ct.p || 0) : 0); }));
  return t;
}

function skCT(f, u) {
  if (!u || !u.ct) return null;
  const nm = u.ct.name.toLowerCase();
  const t = f.units.find(x => x.n.toLowerCase() === nm) || f.units.find(x => x.c === "Transport" && (x.n.toLowerCase().startsWith(nm) || nm.startsWith(x.n.toLowerCase().replace(/s$/, ""))));
  if (!t) return null;
  return Object.assign({}, t, {n: u.ct.name, b: 1, c: "Transport", p: u.ct.p || t.p});
}

function skMk(p, side, fid) {
  const q = {n: p.n, t: p.t, st: p.st, c: p.c, b: p.b, ht: p.ht, us: p.us, p: p.p, s: p.s, k: p.k || [], w: p.w || [], r: (p.r || []).map(x => [x[0], ""])};
  const res = ((q.k.find(k => /^Resilience/.test(k)) || "").match(/(\d+)/) || [])[1];
  return {id: skUid(), side, fid, p: q, bases: p.b, max: p.b, x: -50, y: -50, tok: [], pin: false, eng: [], res: res ? +res : 0, lbl: ""};
}

function skArmy(l, side) {
  const f = FAC[l.faction], out = [];
  l.companies.forEach(co => co.units.forEach(e => {
    const p = UNIT[l.faction + ":" + e.key];
    if (!p) return;
    const m = skMk(p, side, l.faction);
    m.hq = p.c === "HQ";
    out.push(m);
    if (e.ct && p.ct) { const t = skCT(f, p); if (t) { const tm = skMk(t, side, l.faction); tm.hq = m.hq; out.push(tm); } }
  }));
  const seen = {};
  out.forEach(u => {
    const w = u.p.n.replace(/['"()]/g, "").split(/[\s-]+/).filter(Boolean);
    let b = (w.length > 1 ? w.slice(0, 3).map(x => x[0]).join("") : w[0].slice(0, 3)).toUpperCase();
    seen[b] = (seen[b] || 0) + 1;
    u.lbl = b + seen[b];
  });
  out.forEach(u => { const b = u.lbl.replace(/\d+$/, ""); if (seen[b] === 1) u.lbl = b; });
  return out;
}

function skWeapons(p) {
  return (p.w || []).map((w, i) => {
    const r = String(w[2]);
    let mn = 0, mx = 0, a = false;
    if (r === "A") a = true;
    else { const m = r.match(/^(\d+)(?:-(\d+))?/); if (m) { if (m[2]) { mn = +m[1]; mx = +m[2]; } else mx = +m[1]; } }
    const k = String(w[4] || "");
    const ap = k.match(/AP(\d)/);
    const bl = k.match(/Blast(?:\s*\((\d+)\))?/);
    return {i, g: w[0] || "", alt: !!w[5], n: w[1], a, mn, mx, d: parseInt(w[3]) || 0, ap: ap ? +ap[1] : 0, blast: bl ? (+bl[1] || 1) : 0,
      sus: /Sustained Attack|Ignores Cover/.test(k) || !!bl, vic: /Vicious/.test(k), ic: /Ignores Cover/.test(k), pin: /Pinning/.test(k),
      ind: /Indirect/.test(k), indOnly: /Indirect \(only\)/.test(k), aa: /Anti-Aircraft/.test(k), ts: /Targeting Systems/.test(k), pw: /Primary Weapon/.test(k), cor: /Corrosive/.test(k), dem: /Demolisher/.test(k), mw: /^Mind Wipe/.test(w[1] || ""), k};
  });
}

function skQ(u) {
  const hv = u.hovR != null && SK.g && u.hovR === SK.g.round, key = hv ? u.id + "h" : u.id;
  let q = SK.cache[key];
  if (q) return q;
  const p = u.p, sp = String(p.s[0]).split("/");
  const st = x => { const m = String(x).match(/(\d+)/); return m ? +m[1] : null; };
  const type = p.t === "Command" ? (p.st || "Infantry") : p.t;
  const sh = p.c === "Super-Heavy" || /super/i.test(type);
  const k = p.k || [];
  const has = n => k.some(x => x.toLowerCase().startsWith(n.toLowerCase()));
  const num = n => { const x = k.find(y => y.toLowerCase().startsWith(n.toLowerCase())); const m = x && x.match(/(\d+)/); return m ? +m[1] : 0; };
  const fly0 = has("Fly"), fly = fly0 && !hv;
  const tac = k.find(x => /^Tactician/.test(x));
  let dice = [];
  if (tac) { const m = tac.match(/\(([^)]*)\)/); dice = m ? m[1].split(",").map(s => s.trim()).filter(c => SK_CDIE[c]) : ["Black"]; }
  q = {type, sh, veh: type === "Vehicle" || sh, vws: type === "Vehicle" || type === "Walker" || sh, inf: type === "Infantry" || type === "Heavy Infantry", cmd: p.t === "Command",
    adv: +sp[0] || 0, spr: +(sp[1] || sp[0]) || 0, SH: st(p.s[1]), AS: st(p.s[2]), AR: st(p.s[3]) || 2, SV: st(p.s[4]),
    ht: fly ? 6 : hv ? 3 : (parseInt(p.ht) || 2), fly0, hov: hv, hovDep: has("Hover Deployment"), cap: num("Capacity"), orb: has("Orbital Deployment") || has("Subterranean Deployment"), drop: has("Drop-troop"), us: String(p.us).split("/").map(x => parseInt(x) || 0), fly, ag: has("Anti-Grav"), str: has("Strider"), apc: has("APC"),
    hvy: has("Heavy Armour"), stl: has("Stealthy"), unf: has("Unflinching"), ttd: has("To the Death"), cr: num("Command Radius"), tac: dice,
    d: sh ? 2.6 : (type === "Vehicle" || type === "Walker") ? 1.6 : 1.0, w: skWeapons(p)};
  q.aura = skAuraParse(k);
  const qf = k.find(x => /^Quick-fix/.test(x));
  q.qf = qf ? ((qf.match(/\(([^)]*)\)/) || [])[1] || "All Types").split(",").map(x => x.trim()) : null;
  q.cun = has("Cunning");
  q.rules = (p.r || []).map(r => r[0]);
  if (hv && q.rules.includes("Alpha Strike")) q.w = q.w.map(w => /Rotary Cannon/i.test(w.n) ? Object.assign({}, w, {d: w.d + 2}) : /HEW Cannon/i.test(w.n) ? Object.assign({}, w, {d: w.d + 1}) : w);
  q.ranged = q.w.some(w => !w.a && w.d > 0) && q.SH != null;
  q.maxR = Math.max(0, ...q.w.filter(w => !w.a).map(w => w.mx));
  return SK.cache[key] = q;
}

function skFormOff(n, d, fm, fa) {
  const sp = d + 0.25, out = [];
  if (n <= 1) return [[0, 0]];
  if (fm === "line" || fm === "col") {
    const ang = (fa || 0) + (fm === "line" ? Math.PI / 2 : 0), cx = Math.cos(ang), cy = Math.sin(ang);
    const per = Math.max(1, Math.min(n, Math.floor((6 + d) / sp) + 1)), rk = Math.ceil(n / per);
    for (let i = 0; i < n; i++) { const row = Math.floor(i / per), m = Math.min(per, n - row * per), k = i % per - (m - 1) / 2, b = (row - (rk - 1) / 2) * sp; out.push([cx * k * sp - cy * b, cy * k * sp + cx * b]); }
    if (skCoh(out.map(o => ({x: o[0], y: o[1], r: d / 2})), 1).ok) return out;
    out.length = 0;
  }
  const pts = [[0, 0]];
  for (let ring = 1; pts.length < n + 6; ring++) for (let s = 0; s < 6; s++) for (let j = 0; j < ring; j++) {
    const a0 = s * Math.PI / 3, a1 = (s + 2) * Math.PI / 3;
    pts.push([(Math.cos(a0) * ring + Math.cos(a1) * j) * sp, (Math.sin(a0) * ring + Math.sin(a1) * j) * sp]);
  }
  const sel = pts.slice(0, n), mx = sel.reduce((a, p) => a + p[0], 0) / n, my = sel.reduce((a, p) => a + p[1], 0) / n;
  return sel.map(p => [p[0] - mx, p[1] - my]);
}
function skBp(u) {
  const n = Math.max(1, u.bases || u.hb || 1);
  if (!u.bp || u.bp.length !== n) u.bp = skFormOff(n, skQ(u).d, u.fm, u.fa);
  return u.bp;
}
function skFormOld(u) { return u.bp0 || skBasesAt(u, u.x, u.y); }
function skFormMoveD(u, nb) { const ob = skFormOld(u); return Math.max(...nb.map((b, i) => ob[i] ? Math.hypot(b.x - ob[i].x, b.y - ob[i].y) : 0)); }
function skDeployZoneOKB(u, nb) {
  const g = SK.g, zs = g.zones[u.side];
  const cnt = zs.map(z => g.units.filter(e => e.side === u.side && e.id !== u.id && skAlive(e) && e.x >= 0 && skZoneIn(z, e.x, e.y)).length), mn = Math.min(...cnt);
  return zs.some((z, i) => cnt[i] === mn && nb.every(b => skWhollyIn(z, b.x, b.y, b.r)));
}
function skFormOK(u) {
  const g = SK.g;
  if (!u || u.side !== skMe() || g.auto || (u.bases || 0) < 2 || skHeld(u) || skBld(u) >= 0 || u.eng.length) return false;
  if (g.phase === "deploy") return g.step !== "zone";
  return g.phase === "move" && g.turn === skMe() && !g.step && skElig(skMe()).includes(u) && (!g.actU || g.actU === u.id);
}
function skFormFace(u) {
  const g = SK.g, x = u.x >= 0 ? u.x : SK_W / 2, y = u.x >= 0 ? u.y : u.side ? 6 : SK_H - 6;
  let best = null, bd = 1e9;
  g.units.forEach(e => { if (e.side !== u.side && skAlive(e) && e.x >= 0) { const d = Math.hypot(e.x - x, e.y - y); if (d < bd) { bd = d; best = e; } } });
  return best ? Math.atan2(best.y - y, best.x - x) : u.side ? Math.PI / 2 : -Math.PI / 2;
}
function skFormBtns(u) {
  if (!skFormOK(u)) return "";
  const f = u.fm || "blob", b = (v, t) => `<button class="tbtn sk-fmb${f === v ? " on" : ""}" data-sk="fm:${v}">${t}</button>`;
  return `<span class="sk-fmbar"><small>Formation</small>${b("blob", "● Group")}${b("line", "━ Line")} ${b("col", "┃ Column")}${b("free", "✥ Free")}${f !== "blob" && f !== "free" ? `<button class="tbtn sk-fmb" data-sk="fm:turn">↻ Turn</button>` : ""}</span>`;
}
function skFreeSet(u, P) {
  const cx = P.reduce((a, p) => a + p.x, 0) / P.length, cy = P.reduce((a, p) => a + p.y, 0) / P.length;
  u.x = cx; u.y = cy; u.bp = P.map(p => [p.x - cx, p.y - cy]); u.fm = "free";
}
function skFreeStart(u) {
  const g = SK.g, dep = g.phase === "deploy";
  if (dep && u.x < 0 && !(SK.pv && SK.pv.x != null)) { toast("Tap your zone first to choose roughly where it goes"); return; }
  const s0 = {x: u.x, y: u.y, bp: u.bp ? u.bp.map(o => o.slice()) : null, fm: u.fm, fa: u.fa, bp0: u.bp0 || null};
  const S = dep ? null : skFormOld(u).map(b => ({x: b.x, y: b.y, r: b.r}));
  if (dep && u.x < 0) { u.x = SK.pv.x; u.y = SK.pv.y; }
  skFreeSet(u, skBasesAt(u, u.x, u.y));
  if (!dep) u.bp0 = S;
  SK.fe = {id: u.id, dep, s0, pb: null}; SK.pv = null; SK.fmP = null;
  skFreeZoom(u);
}
function skFreeZoom(u, off) {
  if (off) { SK.view = SK.feV0 || null; SK.feV0 = undefined; return; }
  if (SK.feV0 === undefined) SK.feV0 = SK.view;
  const q = skQ(u), m = (u.tok.includes("S") ? q.spr : q.adv) || 6, P = skBasesAt(u, u.x, u.y), W0 = SK_W + 1, H0 = SK_H + 1;
  const x0 = Math.min(...P.map(b => b.x)) - m - 2, x1 = Math.max(...P.map(b => b.x)) + m + 2, y0 = Math.min(...P.map(b => b.y)) - m - 2, y1 = Math.max(...P.map(b => b.y)) + m + 2;
  const w = Math.min(W0, Math.max(18, x1 - x0, (y1 - y0) * W0 / H0)), h = w * H0 / W0;
  SK.view = w >= W0 - 0.01 ? null : skClampView({x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - h / 2, w, h});
}
function skFreeCancel() {
  const f = SK.fe, u = f && SK.g && skUnit(f.id);
  SK.fe = null; skFreeZoom(null, true);
  if (!u) return;
  Object.assign(u, {x: f.s0.x, y: f.s0.y, bp: f.s0.bp, fm: f.s0.fm, fa: f.s0.fa, bp0: f.s0.bp0});
}
function skFreeTry(u, P) {
  const f = SK.fe, keep = {x: u.x, y: u.y, bp: u.bp.map(o => o.slice())}, r = P[0].r;
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if (Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y) < 2 * r - 0.02) return "Bases can't overlap";
  skFreeSet(u, P);
  const c = skMoveCheck(u, u.x, u.y, f.dep ? {deploy: true} : {});
  if (!c.ok) { Object.assign(u, keep); return c.why; }
  if (!f.dep && u.bp0 && P.some((p, i) => u.bp0[i] && skPathBlk(u, u.bp0[i].x, u.bp0[i].y, p.x, p.y, r))) { Object.assign(u, keep); return "Blocked by impassable terrain on the way"; }
  return null;
}
function skFreeTap(p) {
  const f = SK.fe, u = skUnit(f.id), P = skBasesAt(u, u.x, u.y);
  const bi = P.findIndex(b => Math.hypot(p.x - b.x, p.y - b.y) <= b.r + 0.15);
  if (bi >= 0) { f.pb = f.pb === bi ? null : bi; skRender(); return; }
  let why;
  if (f.pb != null) { P[f.pb].x = p.x; P[f.pb].y = p.y; why = skFreeTry(u, P); if (!why) f.pb = null; }
  else { const dx = p.x - u.x, dy = p.y - u.y; why = skFreeTry(u, P.map(b => ({x: b.x + dx, y: b.y + dy, r: b.r}))); }
  if (why) toast(why);
  skRender();
}
function skFreeDone() {
  const g = SK.g, f = SK.fe, u = skUnit(f.id), P = skBasesAt(u, u.x, u.y);
  const coh = skCoh(P, skCohL(u));
  if (!coh.ok) { toast(coh.why); return; }
  const c = skMoveCheck(u, u.x, u.y, f.dep ? {deploy: true} : {});
  if (!c.ok) { toast(c.why); return; }
  SK.fe = null; skFreeZoom(null, true);
  if (f.dep) { SK.pv = null; skPlaced(u); return; }
  const id = u.id, tx = u.x, ty = u.y, d = c.d || 0;
  u.x = f.s0.x; u.y = f.s0.y;
  skRun(() => skDoMove(skUnit(id), tx, ty, {d}));
}
function skFreeHtml() {
  const f = SK.fe, u = skUnit(f.id);
  const d = !f.dep && u.bp0 && f.pb != null && u.bp0[f.pb] ? (() => { const b = skBasesAt(u, u.x, u.y)[f.pb], o = u.bp0[f.pb]; return Math.hypot(b.x - o.x, b.y - o.y); })() : null;
  return `<b class="sk-flbl">Free placement${f.pb != null ? `: tap where this base goes${d != null ? ` (it has moved ${d.toFixed(1)}")` : ""}` : ": tap a base to move it, or open ground to shift the whole unit"}</b><button class="tbtn" data-sk="fex">Cancel</button><button class="tbtn primary" data-sk="fego">✓ ${f.dep ? "Place" : "Move"} here</button>`;
}
function skFormSet(u, v) {
  const g = SK.g;
  if (v === "free") { skFreeStart(u); return; }
  if (!SK.fmP || SK.fmP.id !== u.id) SK.fmP = {id: u.id, fm: u.fm, fa: u.fa, bp: u.bp ? u.bp.map(o => o.slice()) : null, bp0: u.x >= 0 ? skBasesAt(u, u.x, u.y) : null};
  if (v === "turn") u.fa = (u.fa || 0) + Math.PI / 4;
  else { if (v !== "blob" && (u.fm || "blob") === "blob") u.fa = skFormFace(u); u.fm = v === "blob" ? null : v; }
  u.bp = skFormOff(u.bases, skQ(u).d, u.fm, u.fa);
  if (g.phase === "move") u.bp0 = SK.fmP.bp0;
  if (g.phase === "deploy" && u.x >= 0) { const c = skMoveCheck(u, u.x, u.y, {deploy: true}); if (!c.ok) { skFormRevert(); toast(`That formation doesn't fit here: ${c.why}`); return; } }
  if (g.phase === "deploy") SK.fmP = null;
}
function skFormRevert() {
  const f = SK.fmP;
  SK.fmP = null;
  const u = f && SK.g && skUnit(f.id);
  if (!u) return;
  u.fm = f.fm; u.fa = f.fa; u.bp = f.bp; u.bp0 = null;
}
function skBaseR(u) { return skQ(u).d / 2; }
function skPileAuto(u, foes, budget, orig, keep, bdiff) {
  const g = SK.g, q = skQ(u), P = orig ? orig.map(o => Object.assign({}, o)) : skBasesAt(u, u.x, u.y), r = skBaseR(u), S = P.map(p => ({x: p.x, y: p.y}));
  const lim = (i, x, y) => bdiff != null && bdiff < budget && skPathDiff(u, S[i].x, S[i].y, x, y) ? bdiff : budget;
  const pathOK = (i, x, y) => !skPathBlk(u, S[i].x, S[i].y, x, y, r) && Math.hypot(x - S[i].x, y - S[i].y) <= lim(i, x, y) + 0.001;
  const E = foes.filter(e => e && skAlive(e) && skBld(e) < 0).flatMap(e => skBasesAt(e, e.x, e.y));
  if (!E.length || P.length < 1) return 0;
  const O = g.units.filter(e => e.id !== u.id && skAlive(e) && e.x >= 0 && !foes.includes(e) && skBld(e) < 0).flatMap(e => skBasesAt(e, e.x, e.y));
  const imp = (x, y) => x < r || y < r || x > SK_W - r || y > SK_H - r || (!q.fly && g.ter.some(t => skTerFor(q, t) === "imp" && skIn(x, y, t)));
  const touch = p => E.some(e => Math.hypot(p.x - e.x, p.y - e.y) - p.r - e.r <= 0.12);
  const placed = [], fixed = P.map(p => keep && touch(p));
  P.forEach((p, i) => { if (fixed[i]) placed.push(p); });
  const free = (x, y, skip) => !imp(x, y) && E.every(e => Math.hypot(x - e.x, y - e.y) - r - e.r >= -0.02) && O.every(e => Math.hypot(x - e.x, y - e.y) - r - e.r >= -0.02) && placed.every(o => o === skip || Math.hypot(x - o.x, y - o.y) - r - o.r >= -0.02);
  const eng = E.map(e => placed.filter(o => Math.hypot(o.x - e.x, o.y - e.y) - o.r - e.r <= 0.12).length);
  const order = P.map((p, i) => i).filter(i => !fixed[i]).sort((i, j) => Math.min(...E.map(e => Math.hypot(P[i].x - e.x, P[i].y - e.y))) - Math.min(...E.map(e => Math.hypot(P[j].x - e.x, P[j].y - e.y))));
  let moved = 0;
  for (const i of order) {
    const p = P[i];
    let best = null, bs = 1e9;
    E.forEach((e, k) => {
      const d0 = r + e.r + 0.02;
      for (let s2 = 0; s2 < 24; s2++) {
        const an = s2 / 24 * Math.PI * 2, x = e.x + Math.cos(an) * d0, y = e.y + Math.sin(an) * d0, d = Math.hypot(x - p.x, y - p.y);
        if (!pathOK(i, x, y) || !free(x, y)) continue;
        const sc = (eng[k] ? 100 * eng[k] : 0) + d;
        if (sc < bs) { bs = sc; best = {x, y, k}; }
      }
    });
    if (!best) {
      const cs = placed.filter(touch);
      cs.forEach(o => { for (const dd of [0.3, 0.7, 1]) for (let s2 = 0; s2 < 16; s2++) { const an = s2 / 16 * Math.PI * 2, x = o.x + Math.cos(an) * (2 * r + dd), y = o.y + Math.sin(an) * (2 * r + dd), d = Math.hypot(x - p.x, y - p.y); if (!pathOK(i, x, y) || !free(x, y)) continue; if (d < bs) { bs = d; best = {x, y, k: -1}; } } });
    }
    if (!best) {
      const tgt = E.reduce((m, e) => Math.hypot(e.x - p.x, e.y - p.y) < Math.hypot(m.x - p.x, m.y - p.y) ? e : m, E[0]), L = Math.hypot(tgt.x - p.x, tgt.y - p.y) || 1;
      for (let st = Math.min(budget, L); st > 0.05; st -= 0.25) { const x = p.x + (tgt.x - p.x) / L * st, y = p.y + (tgt.y - p.y) / L * st; if (pathOK(i, x, y) && free(x, y)) { best = {x, y, k: -1}; break; } }
    }
    if (best) { if (Math.hypot(best.x - p.x, best.y - p.y) > 0.05) moved++; p.x = best.x; p.y = best.y; if (best.k >= 0) eng[best.k]++; }
    placed.push(p);
  }
  const freeC = (x, y, j) => !imp(x, y) && E.every(e => Math.hypot(x - e.x, y - e.y) - r - e.r >= -0.02) && O.every(e => Math.hypot(x - e.x, y - e.y) - r - e.r >= -0.02) && P.every((o, k) => k === j || Math.hypot(x - o.x, y - o.y) - 2 * r >= -0.02);
  skCohFix(u, P, S, lim, freeC, j => touch(P[j]));
  skSetBases(u, P);
  return moved;
}
function skCohL(u) { return skQ(u).fly ? 3 : 1; }
function skCoh(P, link) {
  const n = P.length;
  if (n <= 1) return {ok: true, main: P.map((_, i) => i)};
  const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) - a.r - b.r;
  const comps = [], seen = new Array(n).fill(false);
  for (let i = 0; i < n; i++) {
    if (seen[i]) continue;
    const c = [i], st = [i]; seen[i] = true;
    while (st.length) { const k = st.pop(); for (let j = 0; j < n; j++) if (!seen[j] && gap(P[k], P[j]) <= link + 0.01) { seen[j] = true; c.push(j); st.push(j); } }
    comps.push(c);
  }
  comps.sort((a, b) => b.length - a.length);
  if (comps.length > 1) return {ok: false, why: `Out of coherency: every base must be within ${link}" of another base, in one unbroken chain`, main: comps[0], comps};
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (gap(P[i], P[j]) > 6.01) return {ok: false, why: `Out of coherency: all bases must be within 6" of each other`, main: comps[0], comps, far: [i, j]};
  return {ok: true, main: comps[0]};
}
function skPathBlk(u, x1, y1, x2, y2, r) {
  const g = SK.g, q = skQ(u);
  if (q.fly) return false;
  return g.ter.some(t => skTerFor(q, t) === "imp" && skSegRect(x1, y1, x2, y2, t, r * 0.9));
}
function skPathDiff(u, x1, y1, x2, y2) {
  const g = SK.g, q = skQ(u);
  if (q.fly || q.ag) return false;
  return g.ter.some(t => skTerFor(q, t) === "diff" && (skIn(x1, y1, t, 0) || skIn(x2, y2, t, 0) || skSegRect(x1, y1, x2, y2, t, 0)));
}
function skCohFix(u, P, S, lim, free, seed) {
  const link = skCohL(u), r = P[0].r, gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) - a.r - b.r;
  for (let pass = 0; pass < P.length; pass++) {
    const c = skCoh(P, link);
    if (c.ok) return true;
    let main = c.main;
    if (seed) { const cs = c.comps || [c.main]; main = cs.find(cc => cc.some(i => seed(i))) || c.main; }
    const out = P.map((_, i) => i).filter(i => !main.includes(i)).sort((i, j) => Math.min(...main.map(m => gap(P[i], P[m]))) - Math.min(...main.map(m => gap(P[j], P[m]))));
    const i = out.length ? out[0] : (c.far ? c.far[1] : -1);
    if (i < 0) return false;
    let best = null, bd = 1e9;
    main.filter(m => m !== i).forEach(m => {
      for (const dd of [0.25, link * 0.6, link * 0.95]) for (let k = 0; k < 16; k++) {
        const an = k / 16 * Math.PI * 2, x = P[m].x + Math.cos(an) * (2 * r + dd), y = P[m].y + Math.sin(an) * (2 * r + dd), d = Math.hypot(x - P[i].x, y - P[i].y);
        if (d >= bd || !free(x, y, i)) continue;
        if (main.some(o => o !== i && Math.hypot(x - P[o].x, y - P[o].y) - 2 * r > 6)) continue;
        if (S && (skPathBlk(u, S[i].x, S[i].y, x, y, r) || Math.hypot(x - S[i].x, y - S[i].y) > lim(i, x, y) + 0.01)) continue;
        best = {x, y}; bd = d;
      }
    });
    if (!best) return false;
    P[i].x = best.x; P[i].y = best.y;
  }
  return skCoh(P, link).ok;
}
function skPileOK(u) { return skBld(u) < 0 && !skBAP(u) && u.eng.every(id => { const e = skUnit(id); return !e || skBld(e) < 0; }); }
function skPileAI(u) {
  if (!skAlive(u) || !u.eng.length || !skPileOK(u)) return;
  const n = skPileAuto(u, u.eng.map(skUnit).filter(Boolean), Infinity, null, true);
  if (n) skLog(`${u.lbl} piles in: ${n} base${n > 1 ? "s" : ""} move${n > 1 ? "" : "s"} into contact or support.`, u.side);
}
function skPileFoes(u) { return u.eng.map(skUnit).filter(e => e && skAlive(e) && skBld(e) < 0); }
function skPileSpot(u, i, p) {
  const g = SK.g, q = skQ(u), B = skBasesAt(u, u.x, u.y), r = B[i].r, E = skPileFoes(u).flatMap(e => skBasesAt(e, e.x, e.y));
  const O = g.units.filter(e => e.id !== u.id && skAlive(e) && e.x >= 0 && skBld(e) < 0).flatMap(e => skBasesAt(e, e.x, e.y));
  const M = g.pileM && g.pileM.id === u.id ? g.pileM : null;
  const imp = (x, y) => x < r || y < r || x > SK_W - r || y > SK_H - r || (!q.fly && g.ter.some(t => skTerFor(q, t) === "imp" && skIn(x, y, t)));
  const free = (x, y) => !imp(x, y) && O.every(e => Math.hypot(x - e.x, y - e.y) - r - e.r >= -0.02) && B.every((o, j) => j === i || Math.hypot(x - o.x, y - o.y) - r - o.r >= -0.02);
  const bx = B[i].x, by = B[i].y, ob0 = M ? M.ob.reduce((m, o) => Math.hypot(bx - o.x, by - o.y) < Math.hypot(bx - m.x, by - m.y) ? o : m, M.ob[0]) : null;
  const mx = (x, y) => M && M.bdf != null && skPathDiff(u, ob0.x, ob0.y, x, y) ? Math.min(M.bud, M.bdf) : M ? M.bud : 1e9;
  const far = (x, y) => M ? Math.min(...M.ob.map(o => Math.hypot(x - o.x, y - o.y))) > mx(x, y) + 0.01 : false;
  const blk = (x, y) => skPathBlk(u, bx, by, x, y, r);
  let best = null, bd = 1e9, why = "No room for a base there: tap next to an enemy base";
  E.forEach(e => {
    const a0 = Math.atan2(p.y - e.y, p.x - e.x), d0 = r + e.r + 0.02;
    for (let k = 0; k <= 16; k++) {
      const an = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 24, x = e.x + Math.cos(an) * d0, y = e.y + Math.sin(an) * d0, d = Math.hypot(x - p.x, y - p.y);
      if (d > 1.6 || d >= bd || !free(x, y)) continue;
      if (blk(x, y)) { why = "Blocked by impassable terrain on the way"; continue; }
      if (far(x, y)) { why = `Too far: each base can move up to ${mx(x, y)}" from where the unit started its Sprint${mx(x, y) < M.bud ? " (difficult terrain)" : ""}`; continue; }
      best = {x, y}; bd = d;
    }
  });
  if (best) return Object.assign({ok: true}, best);
  const ct = B.filter((o, j) => j !== i && E.some(e => Math.hypot(o.x - e.x, o.y - e.y) - o.r - e.r <= 0.12));
  if (free(p.x, p.y) && E.every(e => Math.hypot(p.x - e.x, p.y - e.y) - r - e.r >= -0.02) && ct.some(o => Math.hypot(p.x - o.x, p.y - o.y) - r - o.r <= 1.01)) {
    if (blk(p.x, p.y)) return {ok: false, why: "Blocked by impassable terrain on the way"};
    if (far(p.x, p.y)) return {ok: false, why: `Too far: each base can move up to ${mx(p.x, p.y)}" from where the unit started its Sprint${mx(p.x, p.y) < M.bud ? " (difficult terrain)" : ""}`};
    return {ok: true, x: p.x, y: p.y, sup: true};
  }
  return {ok: false, why};
}
function skPileView(off) {
  const g = SK.g;
  if (off) { SK.view = SK.pileV0 || null; SK.pileV0 = undefined; return; }
  const u = skUnit(g.pile[0]);
  if (!u) return;
  if (SK.pileV0 === undefined) SK.pileV0 = SK.view;
  const P = [u, ...skPileFoes(u)].flatMap(e => skBasesAt(e, e.x, e.y)), W0 = SK_W + 1, H0 = SK_H + 1;
  const x0 = Math.min(...P.map(b => b.x - b.r)) - 4, x1 = Math.max(...P.map(b => b.x + b.r)) + 4, y0 = Math.min(...P.map(b => b.y - b.r)) - 4, y1 = Math.max(...P.map(b => b.y + b.r)) + 4;
  const w = Math.min(W0, Math.max(16, x1 - x0, (y1 - y0) * W0 / H0)), h = w * H0 / W0;
  SK.view = w >= W0 - 0.01 ? null : skClampView({x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - h / 2, w, h});
  g.pileS = {id: u.id, x: u.x, y: u.y, bp: skBp(u).map(o => o.slice()), fm: u.fm};
}
function skPileDone() {
  const g = SK.g, u = skUnit(g.pile[0]), M = g.pileM;
  if (u && M && M.id === u.id && skAlive(u)) {
    const t = skUnit(M.t), T = t ? skBasesAt(t, t.x, t.y) : [];
    if (t && skAlive(t) && !skBasesAt(u, u.x, u.y).some(b => T.some(e => Math.hypot(b.x - e.x, b.y - e.y) - b.r - e.r <= 0.12))) { toast(`At least one base must stay in contact with ${t.lbl}`); return; }
  }
  if (u && skAlive(u) && u.bases > 1) {
    const c = skCoh(skBasesAt(u, u.x, u.y), skCohL(u));
    if (!c.ok && SK.cohW !== u.id + ":" + u.x.toFixed(2) + u.y.toFixed(2)) { SK.cohW = u.id + ":" + u.x.toFixed(2) + u.y.toFixed(2); toast(c.why + ". Fix it, or press Done again if no legal spot is left."); skRender(); return; }
  }
  SK.cohW = null;
  if (u && skAlive(u)) skLog(M && M.id === u.id ? `${u.lbl} places its assaulting bases.` : `${u.lbl} piles in.`, u.side);
  g.pile.shift(); SK.pb = null; SK.pv = null; g.pileS = null;
  if (M && (!u || M.id === u.id)) g.pileM = null;
  if (g.pile.length) { skPileView(); skSave(); skRender(); return; }
  (g.pileAI || []).forEach(id => skPileAI(skUnit(id))); g.pileAI = [];
  skPileView(true);
  if ((g.consol || []).length) { g.step = "consol"; skSave(); skRender(); return; }
  skConsolDone();
}
function skPileAutoBtn() {
  const g = SK.g, u = skUnit(g.pile[0]), M = g.pileM && g.pileM.id === u.id ? g.pileM : null;
  if (M) { const t = skUnit(M.t); if (t && skAlive(t)) skPileAuto(u, [t], M.bud, M.ob.slice(0, u.bases).concat(skBasesAt(u, u.x, u.y).slice(M.ob.length)), false, M.bdf); }
  else skPileAuto(u, skPileFoes(u), Infinity, null, true);
  SK.pb = null; skSave(); skRender();
}
function skPileReset() {
  const g = SK.g, s0 = g.pileS, u = s0 && skUnit(s0.id);
  if (!u) return;
  u.x = s0.x; u.y = s0.y; u.bp = s0.bp.map(o => o.slice()); u.fm = s0.fm; SK.pb = null; skRender();
}
function skPileHtml(panel) {
  const g = SK.g, u = skUnit(g.pile[0]);
  if (!u) return "";
  const M = g.pileM && g.pileM.id === u.id, inb = skInB(u), out = inb.filter(v => v < 2).length;
  const t = M ? skUnit(g.pileM.t) : null;
  const msg = M ? `${esc(u.lbl)} has assaulted ${esc(t ? t.lbl : "the enemy")}. Its bases were placed by the rulebook (unengaged enemy bases first). Tap a base, then tap next to an enemy base to move it (it snaps into contact), up to ${g.pileM.bud}" from where it started.` : `Pile in: ${esc(u.lbl)} has ${out} base${out === 1 ? "" : "s"} not touching the enemy (yellow rings). Tap one, then tap next to an enemy base and it snaps into contact. No distance limit. A base with no room can go within 1" of a friendly base in contact (support).`;
  const btn = `<button class="tbtn" data-sk="pileauto">Auto ${M ? "place" : "pile-in"}</button><button class="tbtn" data-sk="pilereset">Undo</button><button class="tbtn primary" data-sk="pilego">✓ Done</button>`;
  return panel ? `<h3>${M ? "Place your assault" : "Pile in"}</h3><p>${msg}</p>${skUnitCard(u)}<p>${btn}</p>` : `<b class="sk-flbl">${M ? "Place your assault" : "Pile in"}: ${SK.pb != null ? "now tap where the base goes" : "tap a base to move"}</b>${btn}`;
}
function skSetBases(u, P) {
  const cx = P.reduce((a, p) => a + p.x, 0) / P.length, cy = P.reduce((a, p) => a + p.y, 0) / P.length;
  u.x = cx; u.y = cy; u.bp = P.map(p => [p.x - cx, p.y - cy]); u.fm = P.length > 1 ? "free" : u.fm; u.bp0 = null;
}
function skBasesAt(u, x, y) { const r = skBaseR(u); return skBp(u).map(o => ({x: x + o[0], y: y + o[1], r})); }
function skR0(u) { const r = skBaseR(u); return r + Math.max(0, ...skBp(u).map(o => Math.hypot(o[0], o[1]))); }
function skExact(u) { return u.fm === "line" || u.fm === "col" || u.fm === "free"; }
function skBBD(A, ax, ay, B, bx, by) {
  const a = skBasesAt(A, ax, ay), b = skBasesAt(B, bx, by);
  let m = 1e9;
  for (const p of a) for (const q of b) { const d = Math.hypot(p.x - q.x, p.y - q.y) - p.r - q.r; if (d < m) m = d; }
  return m;
}
function skPtD(B, x, y, R) { let m = 1e9; for (const q of skBasesAt(B, B.x, B.y)) { const d = Math.hypot(x - q.x, y - q.y) - R - q.r; if (d < m) m = d; } return m; }
function skBaseRemove(u, k, el) {
  if (!u.bp || k <= 0) return;
  const ok = el ? new Set(el.map(j => u.bp[j]).filter(Boolean)) : null;
  for (let i = 0; i < k && u.bp.length > 1; i++) {
    const cx = u.bp.reduce((a, o) => a + o[0], 0) / u.bp.length, cy = u.bp.reduce((a, o) => a + o[1], 0) / u.bp.length;
    let bi = 0, bd = -1;
    const pool = ok && u.bp.some(o => ok.has(o)) ? o => ok.has(o) : () => true;
    const rr = skBaseR(u), lk = skCohL(u), cand = u.bp.map((o, j) => j).filter(j => pool(u.bp[j])).sort((a, b) => Math.hypot(u.bp[b][0] - cx, u.bp[b][1] - cy) - Math.hypot(u.bp[a][0] - cx, u.bp[a][1] - cy));
    bi = cand.find(j => skCoh(u.bp.filter((_, k) => k !== j).map(o => ({x: o[0], y: o[1], r: rr})), lk).ok);
    if (bi == null) bi = cand.length ? cand[0] : 0;
    u.bp.splice(bi, 1);
  }
  if (u.bp.length) { const cx = u.bp.reduce((a, o) => a + o[0], 0) / u.bp.length, cy = u.bp.reduce((a, o) => a + o[1], 0) / u.bp.length; if (u.x >= 0) { u.x += cx; u.y += cy; } u.bp = u.bp.map(o => [o[0] - cx, o[1] - cy]); }
}
function skBld(u) {
  const g = SK.g;
  if (!g || !(u.x >= 0)) return -1;
  const tv = g.terV || 0;
  if (u._bx === u.x && u._by === u.y && u._bv === tv) return u._bi;
  const i = g.ter.findIndex(t => t.t === "block" && skIn(u.x, u.y, t));
  u._bx = u.x; u._by = u.y; u._bv = tv; u._bi = i;
  return i;
}
function skFireArea(u) {
  const g = SK.g, q = skQ(u);
  if (!g || u.x < 0 || skHeld(u) || !q.maxR || q.w.some(w => !w.a && w.mx >= q.maxR && (w.indOnly || (w.ind && u.tok.includes("O"))))) return null;
  const sig = g.units.reduce((s2, e, i) => skAlive(e) && e.x >= 0 ? s2 + (e.x * 31.7 + e.y * 17.3 + e.bases * 7.1 + (e.fa || 0) * 3.3 + (e.fm ? e.fm.length : 0)) * (i + 1) : s2, 0);
  const key = `F|${u.id}|${g.terV || 0}|${sig.toFixed(3)}|${u.tok.join("")}`;
  if (!SK.faC || SK.faC.size > 40) SK.faC = new Map();
  if (SK.faC.has(key)) return SK.faC.get(key);
  const bi = skBld(u), bt = bi >= 0 ? g.ter[bi] : null, R = bt ? 0 : skR(u), ha = skHt(u), mx = q.maxR;
  const src = bt ? [0.08, 0.5, 0.92].flatMap(fx => [0.08, 0.5, 0.92].map(fy => ({x: bt.x + bt.w * fx, y: bt.y + bt.h * fy}))) : skBasesAt(u, u.x, u.y);
  const inR = (x, y) => bt ? skRectD(bt, x, y) <= mx : Math.hypot(x - u.x, y - u.y) - R <= mx;
  const own = (x, y) => bt ? skIn(x, y, bt, 0) : Math.hypot(x - u.x, y - u.y) < R;
  const sa = {id: u.id, x: 0, y: 0}, sb = {id: "P", x: 0, y: 0};
  const vis = (x, y) => { sb.x = x; sb.y = y; for (const p of src) { sa.x = p.x; sa.y = p.y; if (skLine(p.x, p.y, x, y, sa, sb, ha, 2) < 2) return true; } return false; };
  const N = 240, st = 0.4, pts = [];
  let cut = false;
  for (let i = 0; i < N; i++) {
    const am = i / N * Math.PI * 2, cx = Math.cos(am), cy = Math.sin(am);
    let d = 0;
    while (own(u.x + cx * d, u.y + cy * d) && d < 60) d += 0.1;
    const d0 = d;
    let r = d0;
    for (d = d0 + st / 2; ; d += st) {
      const x = u.x + cx * d, y = u.y + cy * d;
      if (!inR(x, y)) { r = Math.max(r, d - st / 2); break; }
      if (x >= 0 && x <= SK_W && y >= 0 && y <= SK_H && !vis(x, y)) { cut = true; r = Math.max(d0, d - st / 2); break; }
      r = d + st / 2;
    }
    pts.push({x: u.x + cx * r, y: u.y + cy * r});
  }
  const path = "M" + pts.map(p => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join("L") + "Z", fill = path, line = path;
  const res = {fill, line, cut};
  SK.faC.set(key, res);
  return res;
}
function skMoveArea(u, mx) {
  const g = SK.g;
  if (!g || u.x < 0 || skHeld(u)) return null;
  const sig = g.units.reduce((s2, e, i) => skAlive(e) && e.x >= 0 ? s2 + (e.x * 31.7 + e.y * 17.3 + e.bases * 7.1 + (e.fa || 0) * 3.3 + (e.fm ? e.fm.length : 0) + (e.eng.length ? 5 : 0)) * (i + 1) : s2, 0);
  const key = `${u.id}|${mx}|${g.round}|${g.terV || 0}|${sig.toFixed(3)}|${u.bldR}|${u.bldOR}|${u.bldOut}`;
  if (!SK.maC || SK.maC.size > 60) SK.maC = new Map();
  if (SK.maC.has(key)) return SK.maC.get(key);
  const bi = skBld(u), t = bi >= 0 ? g.ter[bi] : null, R = bi >= 0 ? skR0(u) : skR(u), N = 180, st = 0.25, out = [];
  const stop = /Too far|Blocked|passes within|Off the table|can't leave|Can't enter and leave/;
  let cut = false;
  for (let i = 0; i < N; i++) {
    const a = i / N * Math.PI * 2, cx = Math.cos(a), cy = Math.sin(a);
    let d0 = 0;
    if (t) { while (d0 < 60 && skIn(u.x + cx * d0, u.y + cy * d0, t, 0)) d0 += st; }
    let reach = d0, ok = false;
    for (let d = d0 + st; d <= d0 + mx + R + 0.01; d += st) {
      const c = skMoveCheck(u, u.x + cx * d, u.y + cy * d, {max: mx, dcap: true});
      if (c.ok) { reach = d; ok = true; continue; }
      if (stop.test(c.why || "") && !(t && skIn(u.x + cx * d, u.y + cy * d, t, R * 0.9 + 0.3) && /Blocked by a building/.test(c.why))) break;
      reach = d;
    }
    const full = d0 + mx;
    if (reach < full - 0.4) cut = true;
    const rr = t && reach <= d0 ? d0 : reach + R;
    out.push({x: u.x + cx * rr, y: u.y + cy * rr});
  }
  out.cut = cut;
  SK.maC.set(key, out);
  return out;
}
function skBldPos(t, n, br) {
  let s = br * 2 + 0.08, cols = Math.max(1, Math.floor((t.w - 0.1) / s)), rows = Math.max(1, Math.floor((t.h - 0.1) / s));
  if (cols * rows < n) { cols = Math.max(1, Math.round(Math.sqrt(n * t.w / t.h))); rows = Math.ceil(n / cols); s = Math.min((t.w - br * 2 - 0.1) / Math.max(1, cols - 1), (t.h - br * 2 - 0.1) / Math.max(1, rows - 1)); }
  const nr = Math.ceil(n / cols), out = [];
  for (let i = 0; i < n; i++) { const r = Math.floor(i / cols), c = i % cols, nc = r === nr - 1 ? n - r * cols : cols; out.push({x: t.x + t.w / 2 + (c - (nc - 1) / 2) * s, y: t.y + t.h / 2 + (r - (nr - 1) / 2) * s, r: br}); }
  return out;
}
function skRRect(t, r) {
  const f = v => v.toFixed(2), x0 = t.x, y0 = t.y, x1 = t.x + t.w, y1 = t.y + t.h;
  if (r <= 0.001) return `M${f(x0)} ${f(y0)}H${f(x1)}V${f(y1)}H${f(x0)}Z`;
  return `M${f(x0)} ${f(y0 - r)}H${f(x1)}A${f(r)} ${f(r)} 0 0 1 ${f(x1 + r)} ${f(y0)}V${f(y1)}A${f(r)} ${f(r)} 0 0 1 ${f(x1)} ${f(y1 + r)}H${f(x0)}A${f(r)} ${f(r)} 0 0 1 ${f(x0 - r)} ${f(y1)}V${f(y0)}A${f(r)} ${f(r)} 0 0 1 ${f(x0)} ${f(y0 - r)}Z`;
}
function skR(u) { const b = skBld(u); if (b >= 0) { const t = SK.g.ter[b]; return Math.hypot(t.w, t.h) / 2; } return skR0(u); }
const skHt = u => skBld(u) >= 0 ? SK_TER.block.h : skQ(u).ht;
const skBCap = t => 3 * Math.max(1, Math.round(t.w * t.h / 4));
const skRectD = (t, x, y) => Math.hypot(Math.max(t.x - x, 0, x - t.x - t.w), Math.max(t.y - y, 0, y - t.y - t.h));
function skDemAL(u) {
  const q = skQ(u);
  if (skRule(u, "Thunderstomp")) return [{n: "Thunderstomp", d: 1, ap: 3}];
  return q.w.filter(w => w.a && w.dem && w.d > 0).map(w => ({n: w.n, d: w.d, ap: w.ap}));
}
function skDemRL(u, bi) {
  const g = SK.g, q = skQ(u), t = g.ter[bi], d = Math.max(0, skRectD(t, u.x, u.y) - skR(u));
  return q.w.filter(w => !w.a && w.dem && w.d > 0 && !w.indOnly && d <= w.mx + 0.001 && d >= w.mn).map(w => ({n: w.n, d: w.d, ap: w.ap, mx: w.mx}));
}
function skBldOcc(bi) { return SK.g.units.find(e => skAlive(e) && skBld(e) === bi) || null; }
function skBldShotCheck(u, bi) {
  const g = SK.g, t = g.ter[bi];
  if (!t || t.t !== "block") return {ok: false, why: "Not a building"};
  if (skBldOcc(bi)) return {ok: false, why: "Occupied: shoot the unit inside instead"};
  if (u.eng.length) return {ok: false, why: "Engaged units can't shoot"};
  if (!skElig(u.side).includes(u)) return {ok: false, why: `${u.lbl} can't shoot in this phase`};
  if (!skQ(u).w.some(w => !w.a && w.dem)) return {ok: false, why: `${u.lbl} has no Demolisher weapon to shoot a building with`};
  const ls = skDemRL(u, bi);
  if (!ls.length) return {ok: false, why: "Out of range of its Demolisher weapons"};
  const cx = t.x + t.w / 2, cy = t.y + t.h / 2;
  if (skLine(u.x, u.y, cx, cy, u, {id: "B", x: cx, y: cy}, skHt(u), SK_TER.block.h) >= 2) return {ok: false, why: "No line of sight to the building"};
  return {ok: true, ls};
}
function skBldAslCheck(u, bi) {
  const g = SK.g, t = g.ter[bi], R = skR0(u);
  if (!u.tok.includes("S")) return {ok: false, why: "Only a unit with a Sprint token can assault a building"};
  if (!skDemAL(u).length) return {ok: false, why: "Only units with assault Demolisher weapons (or Thunderstomp) can assault a building"};
  if (skBldOcc(bi)) return {ok: false, why: "Occupied: assault the unit inside instead"};
  const px = Math.max(t.x, Math.min(u.x, t.x + t.w)), py = Math.max(t.y, Math.min(u.y, t.y + t.h)), L = Math.hypot(u.x - px, u.y - py) || 1;
  const x = px + (u.x - px) / L * (R + 0.1), y = py + (u.y - py) / L * (R + 0.1);
  const c = skMoveCheck(u, x, y);
  return Object.assign({}, c, {x, y, bi});
}
function skBldAtk(u, bi, ls, need, how) {
  const bits = [];
  let ap = -1;
  ls.forEach(l => {
    const hr = skRoll(u.bases * l.d, need, false, true, `${u.p.n} using ${l.n} against the building`, u.side, [u, null]);
    bits.push(`${l.n} ${u.bases * l.d} dice, ${need > 8 ? "8" : need + "+"} [${hr.r.join(" ")}] = ${hr.s} hit${hr.s === 1 ? "" : "s"}`);
    if (hr.s) ap = Math.max(ap, l.ap);
  });
  let col = false;
  if (ap < 0) bits.push("no hits on the building");
  else if (9 - ap > 8) bits.push("Demolisher can't damage the building (AR 9+)");
  else { const dr = skRoll(1, 9 - ap, false, false, `${u.p.n} damaging the building (AR 9+, AP${ap})`, u.side, [u, null]); col = dr.s > 0; bits.push(`Demolisher vs building ${9 - ap}+ [${dr.r.join(" ")}]${col ? ": the building collapses into Ruins" : ": it holds"}`); }
  return {col, txt: `${u.lbl} ${how}: ${bits.join("; ")}`};
}
function skCollapse(bi) {
  const g = SK.g, t = g.ter[bi], occ = skBldOcc(bi);
  t.t = "ruin"; t.h0 = SK_TER.block.h / 2; g.terV = (g.terV || 0) + 1;
  if (!occ) return {occ: null, n: 0};
  const n = occ.bases;
  skRemove(occ, n);
  return {occ, n};
}
function skShootBld(u, bi) {
  const c = skBldShotCheck(u, bi);
  if (!c.ok) return {fired: false, why: c.why};
  const r = skBldAtk(u, bi, c.ls, skQ(u).SH + (u.pin ? 1 : 0), "shoots the empty building");
  if (r.col) skCollapse(bi);
  skLog(r.txt + ".", u.side);
  SK.rqSum = {t: `${u.lbl} shoots a building`, s: r.col ? "The building collapses" : "The building stands"};
  const t = SK.g.ter[bi];
  SK.g.fx = [{k: "shot", x1: u.x, y1: u.y, x2: t.x + t.w / 2, y2: t.y + t.h / 2, s: u.side}];
  skShotDone(u);
  return {fired: true};
}
function skBldAssault(u, bi, c) {
  const g = SK.g, ox = u.x, oy = u.y;
  if (u.eng.length) u.eng = [];
  u.x = c.x; u.y = c.y;
  u.tok = ["C"]; u.mvR = g.round; u.mvS = true; u.mvD = c.d; u.bA = bi; u.bAR = g.round;
  skLog(`${u.lbl} sprints ${c.d.toFixed(1)}" and assaults the empty building. It attacks the building in the ${g.mixed ? "Combat" : "Close Combat"} Phase (+1 to hit).`, u.side);
  g.fx = [{k: "move", x1: ox, y1: oy, x2: u.x, y2: u.y, s: u.side}];
  skAfter(u.side);
}
const skBAP = u => u.bA != null && u.bAR === SK.g.round && skAlive(u);
function skBldFight(u) {
  const g = SK.g, bi = u.bA, t = g.ter[bi];
  u.bA = null; u.tok = [];
  if (!t || t.t !== "block") { skLog(`${u.lbl}: the building it assaulted is already gone.`, u.side); return; }
  if (skBldOcc(bi)) { skLog(`${u.lbl}: the building it assaulted is now occupied, so its attack on the empty building is lost.`, u.side); return; }
  const r = skBldAtk(u, bi, skDemAL(u), skQ(u).AS - 1 + (u.pin ? 1 : 0), "attacks the empty building it assaulted (+1 to hit)");
  if (r.col) skCollapse(bi);
  skLog(r.txt + ".", u.side);
  SK.rqSum = {t: `${u.lbl} attacks a building`, s: r.col ? "The building collapses" : "The building stands"};
  g.fx = [{k: "shot", x1: u.x, y1: u.y, x2: t.x + t.w / 2, y2: t.y + t.h / 2, s: u.side}];
}
function skEnterCheck(u, bi, o = {}) {
  const g = SK.g, q = skQ(u), t = g.ter[bi], cx = t.x + t.w / 2, cy = t.y + t.h / 2, R = skR0(u);
  const base = {ok: false, x: cx, y: cy, enter: bi};
  if (!(q.inf || q.type === "Walker") || q.sh || q.fly) return Object.assign(base, {why: "Only Infantry, Heavy Infantry and Walkers can enter buildings"});
  const occ = g.units.find(e => e.id !== u.id && skAlive(e) && skBld(e) === bi);
  if (occ) return Object.assign(base, {why: `${occ.lbl} already occupies this building${occ.side !== u.side ? " (assault it from outside)" : ""}`});
  if (u.bases > skBCap(t)) return Object.assign(base, {why: `Too many bases: the building holds ${skBCap(t)}`});
  if (skBld(u) >= 0 && u.bldR === g.round) return Object.assign(base, {why: "A unit can't leave a building in the round it entered"});
  if (u.bldOut === bi && u.bldOR === g.round) return Object.assign(base, {why: "Can't enter and leave the same building in one round"});
  const max = o.max != null ? o.max : u.tok.includes("S") ? q.spr : q.adv, d = Math.max(...skBasesAt(u, u.x, u.y).map(b => skRectD(t, b.x, b.y) + b.r));
  if (d > max + 0.01) return Object.assign(base, {why: `Too far: every base must reach the building (${d.toFixed(1)}" of ${max}")`, d, max});
  for (const e of g.units) {
    if (e.id === u.id || !skAlive(e) || e.x < 0 || e.side === u.side) continue;
    if (skFootD({rect: t, x: cx, y: cy}, e) < 0.99) return Object.assign(base, {why: "Within 1\" of an enemy unit"});
  }
  return Object.assign(base, {ok: true, why: "", d, max, diff: false});
}
const skAlive = u => u.bases > 0;
const skUnit = id => SK.g.units.find(u => u.id === id);
const skAI = s => (s === 1 && !pcP(SK.g)) || !!(SK.g && SK.g.auto);
const skMe = () => pcMe(SK.g);
const skHum = s => s === 0 || pcP(SK.g);
const skVal = u => u.p.p * Math.max(0, u.bases) / Math.max(1, u.max);
const skPPB = u => u.p.p / Math.max(1, u.max);
const skTac = (side, f) => ((SK.g && SK.g.ai) || [1, 1])[side] === 1 && !(f && SK.off && SK.off.includes(f)) && !(f === 9 && skErr(side, "so", ""));
const SK_DIF = {e: ["Easy", 0.4, "simple plans, makes mistakes often", 0], n: ["Normal", 0.2, "makes a mistake now and then", 1], h: ["Hard", 0.05, "rarely makes mistakes, never perfect", 1]};
function skDifKey() { const d = SK.setup && SK.setup.dif; return SK_DIF[d] ? d : "n"; }
function skErrH(t) { return pcErrH(t); }
function skErr(side, kind, key) {
  const g = SK.g;
  if (!g || !g.err || !(g.err[side] > 0) || !skAI(side)) return false;
  return skErrH(`${g.eSeed}|${g.round}|${g.phase}|${g.actN}|${side}|${kind}|${key}`) < g.err[side];
}
function skErrPick(side, kind, key, n) { return Math.floor(skErrH(`${SK.g.eSeed}|${SK.g.round}|${SK.g.actN}|pick|${side}|${kind}|${key}`) * n); }
function skOnObj(u) { return skUS(u) > 0 && SK.g.obj.some(o => Math.hypot(u.x - o.x, u.y - o.y) - skR(u) <= 3); }
function skThreat(e) {
  const g = SK.g;
  if (SK.thr && SK.thr.k === g.log.length && SK.thr.v[e.id] != null) return SK.thr.v[e.id];
  if (!SK.thr || SK.thr.k !== g.log.length) SK.thr = {k: g.log.length, v: {}};
  let best = 0;
  if (!e.eng.length) g.units.forEach(u => { if (u.side !== e.side && skAlive(u)) best = Math.max(best, skPlan(e, u, {phase: "shoot"}).ev * skPPB(u), skQ(e).AS != null && Math.hypot(u.x - e.x, u.y - e.y) - skR(u) - skR(e) <= skQ(e).spr ? skMeleeEV(e, u) * skPPB(u) * 0.7 : 0); });
  return SK.thr.v[e.id] = best;
}
function skObjUS() {
  const g = SK.g, res = g.obj.map(() => [0, 0]), at = {};
  g.units.forEach(u => {
    if (!skAlive(u)) return;
    let bi = -1, bd = 1e9;
    g.obj.forEach((o, i) => { const d = Math.hypot(u.x - o.x, u.y - o.y) - skR(u); if (d <= 3 && d < bd) { bd = d; bi = i; } });
    if (bi >= 0) { res[bi][u.side] += skUS(u); at[u.id] = bi; }
  });
  return {res, at};
}
function skSwing(e, ev) {
  const {res, at} = skObjUS(), i = at[e.id];
  if (i == null) return 0;
  const left = Math.max(0, Math.round(e.bases - ev)), q = skQ(e);
  const usAfter = left <= 0 ? 0 : (e.max - left) * 2 >= e.max ? (q.us[1] ?? q.us[0]) : q.us[0];
  const theirs = res[i][e.side], mine = res[i][1 - e.side], after = theirs - skUS(e) + Math.min(skUS(e), usAfter);
  const owner = t => t > mine ? -1 : t < mine ? 1 : 0;
  return (owner(after) - owner(theirs)) / 2;
}
function skShotVal(u, e, p) {
  let v = p.ev * skPPB(e);
  if (p.ev >= e.bases - 0.2) v += skVal(e) * 0.3;
  if (skQ(e).cmd) v *= 1.2;
  if (!skTac(u.side, 1)) return v;
  const frac = Math.min(1, p.ev / Math.max(1, e.bases));
  v += skThreat(e) * frac * 0.6;
  if (skOnObj(e)) v += 12 * frac * skUS(e);
  if (skTac(u.side, 7)) v += skSwing(e, p.ev) * (SK.g.round >= 3 ? 5 : 3) * 6;
  if (e.bases < e.max) v *= 1.1;
  if (p.ev >= e.bases - 0.2) v += skVal(e) * 0.2;
  return v;
}
function skUS(u) {
  const q = skQ(u);
  if (q.fly || q.apc || !skAlive(u)) return 0;
  let v = (u.max - u.bases) * 2 >= u.max ? (q.us[1] ?? q.us[0]) : q.us[0];
  if (u.pin && v >= 2) v = 1;
  return v;
}

function skAuraParse(k) {
  const a = k.find(x => /^Aura\s*[\[(]/.test(x));
  if (!a) return null;
  return a.replace(/^Aura\s*[\[(]\s*/, "").replace(/\s*[\])]\s*$/, "").split(/,(?![^(]*\))/).map(x => x.trim()).filter(Boolean).map(x => {
    const sv = x.match(/^Save\s*\((\d)\+\)/);
    return {k: sv ? "Save" : x.replace(/\s*\(.*$/, ""), sv: sv ? +sv[1] : 0, ao: /Assault only/i.test(x)};
  });
}
function skFootR(A) { if (A.rect) return A.rect; const b = skBld(A); return b >= 0 ? SK.g.ter[b] : null; }
function skFootD(A, B) {
  const ra = skFootR(A), rb = skFootR(B);
  if (!ra && !rb) { const e = Math.hypot(A.x - B.x, A.y - B.y) - skR0(A) - skR0(B); return (skExact(A) || skExact(B)) && e < 40 && A.p && B.p ? skBBD(A, A.x, A.y, B, B.x, B.y) : e; }
  if (ra && !rb) return skExact(B) && B.p ? Math.min(...skBasesAt(B, B.x, B.y).map(q => skRectD(ra, q.x, q.y) - q.r)) : skRectD(ra, B.x, B.y) - skR0(B);
  if (!ra) return skExact(A) && A.p ? Math.min(...skBasesAt(A, A.x, A.y).map(q => skRectD(rb, q.x, q.y) - q.r)) : skRectD(rb, A.x, A.y) - skR0(A);
  return Math.hypot(Math.max(0, rb.x - ra.x - ra.w, ra.x - rb.x - rb.w), Math.max(0, rb.y - ra.y - ra.h, ra.y - rb.y - rb.h));
}
function skGapC(x, y, R, e) { const r = skFootR(e); return r ? skRectD(r, x, y) - R : skExact(e) && e.p ? skPtD(e, x, y, R) : Math.hypot(x - e.x, y - e.y) - R - skR0(e); }
function skGapU(u, x, y, e) { if (!skExact(u) || skFootR(e)) return skGapC(x, y, skR(u), e); const r = skFootR(e); return skBBD(u, x, y, e, e.x, e.y); }
const skGap = skFootD;
function skContactPts(t, R, ox, oy) {
  const r = skFootR(t), out = [];
  if (!r) {
    const base = Math.atan2(oy - t.y, ox - t.x);
    for (let i = 0; i < 36; i++) { const a = base + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 18; out.push({x: t.x + Math.cos(a) * (skR0(t) + R - 0.02), y: t.y + Math.sin(a) * (skR0(t) + R - 0.02)}); }
    return out;
  }
  const o = R + 0.03, add = (x, y, nx, ny) => out.push({x: x + nx * o, y: y + ny * o});
  for (let k = 0.25; k < r.w; k += 0.5) { add(r.x + k, r.y, 0, -1); add(r.x + k, r.y + r.h, 0, 1); }
  for (let k = 0.25; k < r.h; k += 0.5) { add(r.x, r.y + k, -1, 0); add(r.x + r.w, r.y + k, 1, 0); }
  const s2 = Math.SQRT1_2;
  add(r.x, r.y, -s2, -s2); add(r.x + r.w, r.y, s2, -s2); add(r.x, r.y + r.h, -s2, s2); add(r.x + r.w, r.y + r.h, s2, s2);
  return out.sort((a, b) => Math.hypot(a.x - ox, a.y - oy) - Math.hypot(b.x - ox, b.y - oy));
}
const skSecAdj = (u, t) => { const a = skBld(u), b = skBld(t), T = SK.g.ter; return a >= 0 && b >= 0 && a !== b && T[a].sec != null && T[a].sec === T[b].sec && skFootD(u, t) < 0.05; };
function skAuras(u) {
  const g = SK.g, out = [];
  if (!g || u.x < 0 || u.bases <= 0) return out;
  if (SK.auraG !== g) { SK.auraG = g; SK.auraU = g.units.filter(a => skQ(a).aura).map(a => a.id); }
  if (!SK.auraU.length) return out;
  for (const a of g.units) {
    if (a.side !== u.side || !skAlive(a) || a.x < 0 || !SK.auraU.includes(a.id)) continue;
    if (a.id !== u.id && skGap(a, u) > 6) continue;
    skQ(a).aura.forEach(x => out.push(Object.assign({src: a.lbl}, x)));
  }
  return out;
}
const skAuraHas = (u, k, assault) => skAuras(u).some(x => x.k === k && (assault || !x.ao));
function skKw(u, k, assault) {
  const q = skQ(u), own = {Unflinching: q.unf, Stealthy: q.stl, "To the Death": q.ttd}[k];
  return !!own || skAuraHas(u, k, assault);
}
const skRule = (u, n) => skQ(u).rules.includes(n);
function skQFOn(t) {
  const g = SK.g, q = skQ(t);
  if (q.fly || t.eng.length) return null;
  return g.units.find(f => f.side === t.side && skAlive(f) && f.x >= 0 && skQ(f).qf && skQ(f).qf.some(ty => ty === "All Types" || ty.replace(/s$/, "") === q.type) && (f.id === t.id || skGap(f, t) <= 6)) || null;
}
function skTower(us) {
  const g = SK.g;
  if (!us.length) return null;
  return g.units.find(e => e.side !== us[0].side && skAlive(e) && e.x >= 0 && skRule(e, "Tower of Terror") && us.some(u => skGap(e, u) <= 12)) || null;
}
function skPWG(u) {
  const ws = skQ(u).w.filter(w => !w.a && w.d > 0);
  if (!ws.some(w => w.pw)) return null;
  const G = [], main = ws.filter(w => !w.pw).map(w => w.i);
  if (main.length) G.push({n: "main weapons", idx: main});
  ws.filter(w => w.pw).forEach(w => { const n = w.alt ? w.g : w.n, x = G.find(y => y.n === n); if (x) x.idx.push(w.i); else G.push({n, idx: [w.i]}); });
  return G.length > 1 ? G : null;
}
function skPWIdx(u) { const G = skPWG(u); return G && u.pwl ? [].concat(...u.pwl.map(i => G[i].idx)) : null; }
function skPWPick(u, t, o = {}) {
  const G = skPWG(u);
  if (!G || o.reaction) return null;
  const L = u.pwl || G.map((_, i) => i);
  for (const i of L) if (skPlan(u, t, Object.assign({}, o, {only: G[i].idx})).ok) return i;
  return -1;
}
function skPWName(u, t, o) {
  const i = skPWPick(u, t, o), G = skPWG(u);
  if (i == null || i < 0) return "";
  const rest = (u.pwl || G.map((_, j) => j)).filter(j => j !== i);
  return `Primary Weapon: fires its ${G[i].n} now${rest.length ? `; then its ${rest.map(j => G[j].n).join(" and ")} can pick ${rest.length > 1 ? "their own targets" : "its own target"}` : ""}`;
}
const skHeld = u => u.hb > 0;
const skPax = tr => SK.g.units.filter(p => p.in === tr.id && skHeld(p));
const skPaxB = tr => skPax(tr).reduce((a, p) => a + p.hb, 0);
const skHov = u => !!SK.g && u.hovR === SK.g.round;
function skHold(u, how, tr) {
  u.hb = u.bases; u.bases = 0; u.x = -50; u.y = -50; u.eng = [];
  if (how === "in") { u.in = tr.id; u.rsv = false; } else { u.rsv = true; u.in = null; }
}
function skUnhold(u, x, y) { u.bases = u.hb; u.hb = 0; u.in = null; u.rsv = false; u.x = x; u.y = y; }
function skCanCarry(tr, u, start) {
  const qt = skQ(tr), qu = skQ(u), trB = tr.bases || tr.hb || 0;
  if (!qt.cap || tr.side !== u.side || tr.id === u.id || !trB || tr.in) return "Not a transport";
  if (qu.cap) return "Transports can't board other transports";
  const af = skRule(tr, "Armoured Fist") && ["Bike", "Vehicle", "Walker"].includes(qu.type);
  if (!qu.inf && !af) return `${tr.lbl} only carries Infantry or Heavy Infantry`;
  const pax = skPax(tr).filter(p => p.id !== u.id);
  if (pax.length && (af || pax.some(p => !skQ(p).inf))) return `${tr.lbl} is full`;
  if (pax.length >= (skRule(tr, "Troop Transport") ? 2 : 1)) return `${tr.lbl} is full`;
  if (qt.fly0 && !start) return "Units can only board a flier before the battle";
  if (!start && skHov(tr)) return "Units can't board a Hovering unit";
  if (qt.fly0 && !qt.hovDep && !(qu.ag || qu.drop)) return `${tr.lbl} only carries Anti-Grav or Drop-troop units`;
  const used = pax.reduce((a, p) => a + p.hb, 0), b = u.bases || u.hb;
  if (used + b > qt.cap * trB) return `Not enough Capacity (${qt.cap * trB - used} of ${b} bases)`;
  return "";
}
function skPlaceCheck(u, x, y, o = {}) {
  const g = SK.g, q = skQ(u), R = skR(u);
  if (x - R < -0.01 || x + R > SK_W + 0.01 || y - R < -0.01 || y + R > SK_H + 0.01) return {ok: false, why: "Off the table"};
  for (const t of g.ter) { const k = skTerFor(q, t); if ((k === "imp" || k === "over" || (o.all && t.t === "block")) && skIn(x, y, t, R * 0.9 + (o.all ? 1 : 0))) return {ok: false, why: o.all ? "Must be more than 1\" from buildings" : "Can't be placed inside a building"}; }
  for (const e of g.units) {
    if (e.id === u.id || !skAlive(e) || e.x < 0) continue;
    const d = skGapU(u, x, y, e);
    if (o.assault && e.id === o.assault.id) continue;
    if (o.touch) { if (d < 0.05) return {ok: false, why: "Touches a unit"}; continue; }
    if (o.eng && o.eng.includes(e.id)) continue;
    if ((o.all || e.side !== u.side) && d < 0.99) return {ok: false, why: o.all ? "Must be more than 1\" from every unit" : "Within 1\" of an enemy unit"};
    if (d < 0.05) return {ok: false, why: "Overlaps a friendly unit"};
  }
  return {ok: true};
}
function skSpotNear(u, cx, cy, r0) {
  const gh = Object.assign({}, u, {bases: u.bases || u.hb});
  if (skPlaceCheck(gh, cx, cy).ok) return {x: cx, y: cy};
  for (const r of [r0, r0 + 1, r0 + 2.5, r0 + 4]) for (let i = 0; i < 24; i++) {
    const a = i / 24 * Math.PI * 2, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    if (skPlaceCheck(gh, x, y).ok) return {x, y};
  }
  return null;
}
function skFit(u, f) {
  for (let n = u.hb; n >= 1; n--) { const sp = f(Object.assign({}, u, {bases: n, hb: n})); if (sp) return Object.assign({n}, sp); }
  return null;
}
function skFitLose(u, n) {
  const k = u.hb - n;
  if (k > 0) { u.hb = n; SK.g.lost[u.side] += k * skPPB(u); }
  return k;
}
function skEmerg(tr, p) {
  const g = SK.g, sp = skFit(p, gh => skSpotNear(gh, tr.x, tr.y, skR(tr) + skR(gh) + 0.1));
  if (!sp) { g.lost[p.side] += p.hb * skPPB(p); p.hb = 0; p.in = null; skDead(p); return `${p.lbl} is trapped in the wreck and destroyed (no room to place any base)`; }
  const k = skFitLose(p, sp.n);
  skUnhold(p, sp.x, sp.y);
  p.pin = true; p.tok = []; p.embR = g.round;
  return `${p.lbl} makes an emergency disembarkation (pinned, tokens lost)${k ? `; ${k} base${k > 1 ? "s" : ""} can't be placed and ${k > 1 ? "are" : "is"} destroyed` : ""}`;
}
function skOrbSpot(gh, tx, ty) {
  const lim = skR(gh) + 1.2;
  for (let r = 0; r <= lim + 0.001; r += 0.4) for (let i = 0; i < (r ? 16 : 1); i++) {
    const a = i / 16 * Math.PI * 2, x = tx + Math.cos(a) * r, y = ty + Math.sin(a) * r;
    if (skPlaceCheck(Object.assign(gh, {x, y}), x, y).ok) return {x, y};
  }
  return null;
}
function skPaxHit(tr, lost) {
  const g = SK.g, pax = skPax(tr), q = skQ(tr), parts = [];
  if (!pax.length || lost <= 0) return;
  pax.forEach(p => {
    const qp = skQ(p), hits = Math.min(p.hb, lost * q.cap);
    const dr = skRoll(hits, qp.AR, false, false, `${p.p.n} hit inside the destroyed ${tr.p.n}`, 1 - p.side, [null, p]);
    let d = dr.s, txt = `${p.lbl} inside takes ${hits} hit${hits > 1 ? "s" : ""}, ${qp.AR > 8 ? "can't be damaged" : qp.AR + "+ to damage"} [${dr.r.join(" ")}]`;
    const sv = qp.SV;
    if (d && sv) { const sr = skRoll(d, sv, false, false, `${p.p.n} saving inside ${tr.p.n}`, p.side, [null, p]); d -= sr.s; txt += `, saves ${sv}+ [${sr.r.join(" ")}]`; }
    if (d && p.res) { const use = Math.min(p.res, Math.ceil(d / 2)); p.res -= use; d = Math.max(0, d - use * 2); txt += `, ${use} Resilience`; }
    d = Math.min(d, p.hb); p.hb -= d; g.lost[p.side] += d * skPPB(p);
    parts.push(`${txt}: ${d} base${d === 1 ? "" : "s"} lost${p.hb ? "" : ", unit destroyed"}`);
    if (!p.hb) { p.in = null; skDead(p); }
  });
  const cap = q.cap * tr.bases;
  let used = skPaxB(tr);
  if (used > cap) {
    const left = skPax(tr);
    if (q.fly && skAlive(tr)) { parts.push(`the flier can only carry ${cap} bases, so ${used - cap} are lost`); skPaxCut(tr, used - cap); }
    else if (!skAlive(tr)) left.forEach(p => parts.push(skEmerg(tr, p)));
    else if (skAsk(tr.side, {t: "Transport hit", q: `${tr.p.n} can now carry ${cap} bases but holds ${used}. Get everyone out now (emergency disembarkation: pinned, tokens lost)? No: lose ${used - cap} base${used - cap > 1 ? "s" : ""} instead`, cost: 0, yes: "Get out", ai: used - cap > 1})) left.forEach(p => parts.push(skEmerg(tr, p)));
    else { parts.push(`${used - cap} base${used - cap > 1 ? "s that no longer fit are" : " that no longer fits is"} lost`); skPaxCut(tr, used - cap); }
  }
  skLog(`Transport hit (${tr.lbl}): ${parts.join("; ")}.`, tr.side);
}
function skPaxCut(tr, n) {
  const g = SK.g;
  skPax(tr).reverse().forEach(p => { const k = Math.min(n, p.hb); p.hb -= k; n -= k; g.lost[p.side] += k * skPPB(p); if (!p.hb) { p.in = null; skDead(p); } });
}

function skPWOnly(u, t, o) { const i = skPWPick(u, t, o); return i == null ? undefined : i < 0 ? [] : skPWG(u)[i].idx; }

function skSegRect(x1, y1, x2, y2, r, pad) {
  const minx = r.x - pad, maxx = r.x + r.w + pad, miny = r.y - pad, maxy = r.y + r.h + pad;
  let t0 = 0, t1 = 1;
  const dx = x2 - x1, dy = y2 - y1;
  const p = [-dx, dx, -dy, dy], q = [x1 - minx, maxx - x1, y1 - miny, maxy - y1];
  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) { if (q[i] < 0) return null; }
    else {
      const t = q[i] / p[i];
      if (p[i] < 0) { if (t > t1) return null; if (t > t0) t0 = t; }
      else { if (t < t0) return null; if (t < t1) t1 = t; }
    }
  }
  return [t0, t1];
}
const skIn = (x, y, r, pad = 0) => x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad;
function skSegPt(x1, y1, x2, y2, px, py) {
  const dx = x2 - x1, dy = y2 - y1, l = dx * dx + dy * dy;
  let t = l ? ((px - x1) * dx + (py - y1) * dy) / l : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(x1 + t * dx - px, y1 + t * dy - py);
}

function skLine(ax, ay, bx, by, a, b, ha, hb) {
  const g = SK.g, big = Math.max(ha, hb);
  const ign = h => h <= ha - 3 || h <= hb - 3;
  let res = 0, wood = 0;
  const L = Math.hypot(bx - ax, by - ay);
  for (const t of g.ter) {
    const h = t.h0 != null ? t.h0 : SK_TER[t.t].h;
    if (!h) continue;
    if ((t.t === "ruin" || t.t === "block") && (skIn(a.x, a.y, t) || skIn(b.x, b.y, t))) continue;
    const c = skSegRect(ax, ay, bx, by, t, 0);
    if (!c || ign(h)) continue;
    if (t.t === "wood") { wood += (c[1] - c[0]) * L; continue; }
    if (h >= big) return 2;
    res = 1;
  }
  if (wood > 2) return 2;
  if (wood > 0) res = 1;
  for (const u of g.units) {
    if (u.id === a.id || u.id === b.id || !skAlive(u) || skQ(u).fly) continue;
    const h = skHt(u);
    if (ign(h)) continue;
    const hit = skExact(u) && skBld(u) < 0 ? skBasesAt(u, u.x, u.y).some(q => skSegPt(ax, ay, bx, by, q.x, q.y) < q.r + 0.15) : skSegPt(ax, ay, bx, by, u.x, u.y) < skR(u) * 0.85;
    if (hit) { if (h >= big) return 2; res = 1; }
  }
  return res;
}

function skCoverTer(u, x, y) {
  const q = skQ(u);
  if (q.fly) return false;
  return SK.g.ter.some(t => skIn(x, y, t) && (t.t === "block" || t.t === "wood" || (t.t === "ruin" && !q.sh) || (t.t === "crater" && !q.veh)));
}

function skLOS(a, b, pa, pb) {
  const ax = pa ? pa.x : a.x, ay = pa ? pa.y : a.y, bx = pb ? pb.x : b.x, by = pb ? pb.y : b.y;
  const A = pa ? Object.assign({}, a, {x: ax, y: ay}) : a, B = pb ? Object.assign({}, b, {x: bx, y: by}) : b;
  const g = SK.g, sig = g.units.reduce((s2, u, i) => skAlive(u) && u.x >= 0 ? s2 + (u.x * 31.7 + u.y * 17.3 + u.bases * 7.1 + (u.fa || 0) * 3.3 + (u.fm ? u.fm.length : 0)) * (i + 1) : s2, 0) + (g.terV || 0) * 1e5;
  const key = `${a.id}|${b.id}|${ax.toFixed(3)}|${ay.toFixed(3)}|${bx.toFixed(3)}|${by.toFixed(3)}|${a.bases}|${b.bases}|${a.fm || ""}${(a.fa || 0).toFixed(2)}|${b.fm || ""}${(b.fa || 0).toFixed(2)}`;
  if (!SK.losC || SK.losC.sig !== sig) SK.losC = {sig, m: new Map()};
  const hit0 = SK.losC.m.get(key);
  if (hit0) return hit0;
  const res = skBld(A) >= 0 || skBld(B) >= 0 ? skLOS3(a, b, pa, pb) : skLOSB(A, B);
  if (SK.losC.m.size > 4000) SK.losC.m.clear();
  SK.losC.m.set(key, res);
  return res;
}
function skLOSB(A, B) {
  const fd = skFootD(A, B), PA = skBasesAt(A, A.x, A.y), PB = skBasesAt(B, B.x, B.y), ha = skHt(A), hb = skHt(B);
  const covT = PB.map(q => skCoverTer(B, q.x, q.y));
  const st = [], dd = [];
  PA.forEach(p => {
    const rs = [], ds = [];
    PB.forEach(q => {
      const dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy) || 0.001, px = -dy / L * q.r * 0.8, py = dx / L * q.r * 0.8;
      const sa = {id: A.id, x: p.x, y: p.y}, sb = {id: B.id, x: q.x, y: q.y};
      let mn = 2, mx = 0;
      for (const [ox, oy] of [[0, 0], [px, py], [-px, -py]]) { const r = skLine(p.x, p.y, q.x + ox, q.y + oy, sa, sb, ha, hb); mn = Math.min(mn, r); mx = Math.max(mx, r); if (mn === 0 && mx === 2) break; }
      rs.push(mx === 0 ? 0 : mn === 2 ? 2 : 1);
      ds.push(Math.max(0, L - p.r - q.r));
    });
    st.push(rs); dd.push(ds);
  });
  const seen = PB.map((q, j) => st.some(r => r[j] < 2)), nv = seen.filter(Boolean).length;
  const vis = nv === 0 ? 0 : nv === PB.length ? 3 : nv * 4 >= PB.length * 3 ? 2 : 1;
  const pb = {st, dd, covT, nA: PA.length, nB: PB.length};
  return {vis, cover: skCovB(pb, 1e9), d: fd, pb};
}
function skCovB(pb, mx, mn = 0) {
  const el = [];
  for (let i = 0; i < pb.nA; i++) if (pb.st[i].some((v, j) => v < 2 && pb.dd[i][j] <= mx + 0.001 && pb.dd[i][j] >= mn)) el.push(i);
  if (!el.length) return false;
  const cv = el.filter(i => pb.st[i].filter((v, j) => v > 0 || pb.covT[j]).length * 2 > pb.nB).length;
  return cv * 2 > el.length;
}
function skFireB(pb, mx, mn, ind) { let n = 0; for (let i = 0; i < pb.nA; i++) if (pb.st[i].some((v, j) => (ind || v < 2) && pb.dd[i][j] <= mx + 0.001 && pb.dd[i][j] >= mn)) n++; return n; }
function skEligB(pb, mx, mn) { const e = []; for (let j = 0; j < pb.nB; j++) if (pb.st.some((r, i) => r[j] < 2 && pb.dd[i][j] <= mx + 0.001 && pb.dd[i][j] >= mn)) e.push(j); return e; }
function skBlastB(a, t, T, rnd, pb) {
  const g = SK.g, TR = 1.18, PB = skBasesAt(t, t.x, t.y), edge = (x, y) => x - TR <= 0 || x + TR >= SK_W || y - TR <= 0 || y + TR >= SK_H;
  const cov = (x, y) => PB.map((q, j) => Math.hypot(q.x - x, q.y - y) <= TR + q.r ? j : -1).filter(j => j >= 0);
  const cand = PB.map((q, j) => j).filter(j => !pb || pb.st.some(r => r[j] < 2));
  let first = null, fb = -1;
  for (const j of cand) { const q = PB[j]; if (edge(q.x, q.y)) continue; const c = cov(q.x, q.y).length; if (c > fb) { fb = c; first = q; } }
  if (!first) return {n: 0, idx: [], tpl: []};
  const set = new Set(cov(first.x, first.y)), tpl = [{x: first.x, y: first.y}];
  for (let k = 1; k < T; k++) {
    const face = rnd ? skD8() : 1;
    let best = null;
    if (face <= 3) { let bv = -1; for (let s2 = 0; s2 < 12; s2++) { const an = s2 / 12 * Math.PI * 2, x = first.x + Math.cos(an) * TR * 2, y = first.y + Math.sin(an) * TR * 2; if (edge(x, y)) continue; const v = cov(x, y).filter(j => !set.has(j)).length; if (v > bv) { bv = v; best = {x, y}; } } }
    else { const an = Math.floor(Math.random() * 8) / 8 * Math.PI * 2, x = first.x + Math.cos(an) * TR * 2, y = first.y + Math.sin(an) * TR * 2; if (!edge(x, y)) best = {x, y}; }
    if (!best) continue;
    tpl.push(best); cov(best.x, best.y).forEach(j => set.add(j));
  }
  return {n: set.size, idx: [...set], tpl};
}
function skLOS3(a, b, pa, pb) {
  const ax = pa ? pa.x : a.x, ay = pa ? pa.y : a.y, bx = pb ? pb.x : b.x, by = pb ? pb.y : b.y;
  const A = pa ? Object.assign({}, a, {x: ax, y: ay}) : a, B = pb ? Object.assign({}, b, {x: bx, y: by}) : b, fd = skFootD(A, B);
  if (fd <= 0.05) return {vis: 3, cover: skBld(B) >= 0, d: 0};
  const pts = U => { const bi = skBld(U); if (bi < 0) return skBasesAt(U, U.x, U.y); const t = SK.g.ter[bi], e = 0.08, xs = [t.x + e, t.x + t.w / 2, t.x + t.w - e], ys = [t.y + e, t.y + t.h / 2, t.y + t.h - e]; return xs.flatMap(x => ys.map(y => ({x, y}))); };
  const PA = pts(A), PB = pts(B), ha = skHt(A), hb = skHt(B);
  let seen = 0, part = 0;
  PB.forEach(q => {
    let best = 2;
    for (const p of PA) { const r = skLine(p.x, p.y, q.x, q.y, {id: A.id, x: p.x, y: p.y}, {id: B.id, x: q.x, y: q.y}, ha, hb); if (r < best) best = r; if (!best) break; }
    if (best < 2) seen++;
    if (best > 0) part++;
  });
  const n = PB.length, vis = !seen ? 0 : seen === n ? 3 : seen * 4 >= n * 3 ? 2 : 1;
  return {vis, cover: skBld(B) >= 0 || part * 2 > n || skCoverTer(b, bx, by), d: fd};
}

function skTerFor(q, t) {
  if (t.t === "block") return q.fly ? "over" : "imp";
  if (q.fly || q.str) return "open";
  if (t.t === "wood") return q.inf ? "open" : "diff";
  if (t.t === "ruin") return (q.inf || q.type === "Walker") && !q.sh ? "open" : "diff";
  if (t.t === "crater") return (q.type === "Bike" || q.type === "Vehicle") ? "diff" : "open";
  return "open";
}

function skMoveCheck(u, x, y, o = {}) {
  const g = SK.g, q = skQ(u), ob = o.deploy ? -1 : skBld(u);
  if (o.deploy) { const bi = g.ter.findIndex(t => t.t === "block" && skIn(x, y, t)); if (bi >= 0) return skDepBld(u, bi); }
  if (!o.deploy && !o.assault && !q.fly) { const bi = g.ter.findIndex(t => t.t === "block" && skIn(x, y, t)); if (bi >= 0 && bi !== ob) return skEnterCheck(u, bi, o); }
  if (ob >= 0 && g.round === u.bldR && (x !== u.x || y !== u.y)) return {ok: false, why: "A unit can't leave a building in the round it entered"};
  const R = ob >= 0 ? skR0(u) : skR(u), ex = skExact(u) && ob < 0, nb = ex ? skBasesAt(u, x, y) : null;
  const d = ob >= 0 ? Math.max(...skBasesAt(u, x, y).map(b => skRectD(g.ter[ob], b.x, b.y) + b.r)) : ex ? skFormMoveD(u, nb) : Math.hypot(x - u.x, y - u.y);
  if (ex ? nb.some(b => b.x - b.r < -0.01 || b.x + b.r > SK_W + 0.01 || b.y - b.r < -0.01 || b.y + b.r > SK_H + 0.01) : (x - R < -0.01 || x + R > SK_W + 0.01 || y - R < -0.01 || y + R > SK_H + 0.01)) return {ok: false, why: "Off the table"};
  if (o.deploy && !(ex ? skDeployZoneOKB(u, nb) : skDeployZoneOK(u, x, y, R))) return {ok: false, why: g.zones[u.side].length > 1 ? "Deploy wholly inside the zone with fewer of your units (you alternate between your two zones)" : "Deploy wholly inside your zone"};
  let diff = false;
  for (const t of g.ter) {
    const k = skTerFor(q, t);
    if (ex) {
      if ((k === "imp" || k === "over") && nb.some(b => skIn(b.x, b.y, t, b.r * 0.9))) return {ok: false, why: k === "imp" ? "Blocked by a building" : "Can't end over a building"};
      if (k === "imp" && !o.deploy && skFormOld(u).some((b, i) => skSegRect(b.x, b.y, nb[i].x, nb[i].y, t, b.r * 0.9))) return {ok: false, why: "Blocked by a building"};
      if (k === "diff" && !o.deploy && (nb.some(b => skIn(b.x, b.y, t, 0)) || skFormOld(u).some((b, i) => skIn(b.x, b.y, t, 0) || (!q.ag && skSegRect(b.x, b.y, nb[i].x, nb[i].y, t, 0))))) diff = true;
      continue;
    }
    if (k === "imp") { if ((!o.deploy && g.ter[ob] !== t && skSegRect(u.x, u.y, x, y, t, R * 0.9)) || skIn(x, y, t, R * 0.9)) return {ok: false, why: "Blocked by a building"}; }
    else if (k === "over") { if (skIn(x, y, t, R * 0.9)) return {ok: false, why: "Can't end over a building"}; }
    else if (k === "diff" && !o.deploy) {
      const se = skIn(u.x, u.y, t, R * 0.5) || skIn(x, y, t, R * 0.5);
      if (se || (!q.ag && skSegRect(u.x, u.y, x, y, t, R * 0.5))) diff = true;
    }
  }
  const arm = o.deploy || o.max != null ? null : skArmed(u), us = arm === "unnaturalsprinters" ? 3 : 0;
  let max = o.max != null ? o.max : u.olR === g.round ? q.adv : (u.tok.includes("S") ? q.spr : q.adv) + us + (arm === "narcoticfrenzy" && o.assault ? q.adv : 0);
  if ((o.max == null || o.dcap) && diff) max = Math.min(max, q.adv + us);
  if (!o.deploy && d > max + 0.01) return {ok: false, why: `Too far: ${d.toFixed(1)}" of ${max}"${diff ? " (difficult terrain)" : ""}`, d, max, diff};
  const hop = q.fly ? 99 : q.ag ? 4 : q.str ? 3 : -1;
  for (const e of g.units) {
    if (e.id === u.id || !skAlive(e)) continue;
    const ed = skGapU(u, x, y, e);
    if (e.side !== u.side) {
      if (o.assault && o.assault.id === e.id) continue;
      if (o.assault) { if (ed < 0.05) return {ok: false, why: "Overlaps another enemy unit"}; }
      else if (ed < 0.99) return {ok: false, why: "Within 1\" of an enemy unit"};
      if (!o.deploy && !u.eng.includes(e.id) && !(skQ(e).fly || skQ(e).ht <= hop)) {
        const er = skFootR(e);
        if (er ? skSegRect(u.x, u.y, x, y, er, R + 0.95) : skSegPt(u.x, u.y, x, y, e.x, e.y) < R + skR(e) + 0.95) return {ok: false, why: "The move passes within 1\" of an enemy unit"};
      }
    } else if (ed < 0.3) return {ok: false, why: "Too close to a friendly unit"};
  }
  return {ok: true, d, max, diff};
}

function skAssaultSpot(u, t, mx) {
  if (skSecAdj(u, t)) return {x: u.x, y: u.y, c: {ok: true, d: 0, max: 0, diff: false, sec: true}};
  if (skFootR(t)) {
    let best = null, n = 0;
    for (const pt of skContactPts(t, skR0(u), u.x, u.y)) {
      const c = skMoveCheck(u, pt.x, pt.y, mx != null ? {assault: t, max: mx} : {assault: t});
      if (c.ok && (!best || c.d < best.c.d)) best = {x: pt.x, y: pt.y, c};
      if (best && ++n > 12) break;
    }
    return best;
  }
  const R = skR(u) + skR(t), base = Math.atan2(u.y - t.y, u.x - t.x);
  let best = null;
  for (const da of [0, 0.26, -0.26, 0.52, -0.52, 0.79, -0.79, 1.05, -1.05, 1.4, -1.4, 1.75, -1.75]) {
    const a = base + da, x = t.x + Math.cos(a) * (R - 0.02), y = t.y + Math.sin(a) * (R - 0.02);
    const c = skMoveCheck(u, x, y, mx != null ? {assault: t, max: mx} : {assault: t});
    if (c.ok && (!best || c.d < best.c.d)) best = {x, y, c};
  }
  return best;
}

function skCanAssault(u, t) {
  const q = skQ(u), qt = skQ(t);
  if (!u.tok.includes("S")) return "Only a unit with a Sprint token can assault";
  if (u.eng.length) return "Already engaged";
  if (q.fly) return "Fliers can't assault";
  if (qt.fly) return "Fliers can't be assaulted";
  if (q.type === "Vehicle" || /Vehicle/.test(q.type)) { if (skBld(t) >= 0) return "Vehicles can't assault units in buildings"; }
  if (q.apc && t.tok.some(x => x === "S" || x === "A" || x === "O")) return "APCs can't assault a unit that still has an Action token";
  if (q.AS == null && !q.w.some(w => w.a && w.d > 0)) return "This unit has no assault attacks";
  return "";
}

function skP(need, nat8) { if (need > 8) return nat8 ? 1 / 8 : 0; return (9 - Math.max(2, need)) / 8; }

function skClosest(a, pos) {
  let best = null, bd = 1e9;
  for (const e of SK.g.units) {
    if (e.side === a.side || !skAlive(e)) continue;
    if (e.eng.length && !skQ(e).sh) continue;
    const l = skLOS(a, e, pos);
    if (!l.vis) continue;
    if (!skQ(a).w.some(w => !w.a && w.d > 0 && l.d <= w.mx && l.d >= w.mn)) continue;
    if (l.d < bd) { bd = l.d; best = e; }
  }
  return best ? {u: best, d: bd} : null;
}

function skCovered(a, t, w) {
  const qt = skQ(t), tpl = a.bases * w.blast;
  const cov = qt.d <= 1.05 ? 3 : qt.d <= 1.7 ? 2 : 1;
  return Math.min(t.bases, Math.ceil(tpl * cov));
}

function skPlan(a, t, o = {}) {
  const g = SK.g, qa = skQ(a), qt = skQ(t);
  if ((a.side === t.side && !o.bombPt) || !skAlive(t) || !skAlive(a)) return {ok: false, why: "", lines: [], ev: 0};
  if (!qa.ranged) return {ok: false, why: "This unit has no ranged weapons", lines: [], ev: 0};
  if (!o.reaction && a.eng.length) return {ok: false, why: "Engaged units can't shoot", lines: [], ev: 0};
  const tEng = t.eng.length > 0;
  if (tEng && !qt.sh && !o.reaction && !o.bombPt) return {ok: false, why: "Units engaged in an assault can't be shot", lines: [], ev: 0};
  const los = skLOS(a, t, o.pos, o.tpos);
  const dist = Math.max(0, los.d);
  const phase = o.phase || g.phase;
  const canInd = phase === "overwatch" && (a.tok.includes("O") || o.assumeO);
  if (!o.reaction && !o.bombPt && qt.cmd && !qt.sh) {
    const c = skClosest(a, o.pos);
    if (c && c.u.id !== t.id && c.d < dist - 0.01) return {ok: false, why: `A Command unit can only be shot when it is the closest target (${c.u.lbl} is closer)`, lines: [], ev: 0};
  }
  const lines = [];
  let ws = o.bomb ? skWeapons({w: [["", "Bombardment Fire", "999", "1", "AP1, Blast (4), Indirect (only), Pinning", 0]]}) : o.so === "bornoffire" ? skWeapons({w: [["", "Incendiary Grenades", "9", "1", "AP1, Ignores Cover, Pinning", 0]]}) : qa.w;
  if (o.so === "nohcharger") ws = ws.map(w => /Noh/i.test(w.n) && !w.a ? Object.assign({}, w, {ap: w.ap + 1}) : w);
  if (o.so === "highvelocityammo" && qt.vws) ws = ws.map(w => w.a ? w : Object.assign({}, w, {ap: w.ap + 1}));
  if (o.so === "blazeaway") ws = ws.map(w => /Laser Rifle/i.test(w.n) && !w.a ? Object.assign({}, w, {mx: Math.floor(w.mx / 2), d: w.d + 1}) : w);
  const pbm = los.pb ? los.pb : null;
  const tcov = (pbm ? skCovB(pbm, Math.max(0, ...ws.filter(w => !w.a && w.d > 0).map(w => w.mx)), 0) : los.cover) || skSt(t, "hunkerdown") || skSt(t, "inkmist"), tinB = skBld(o.tpos ? Object.assign({}, t, o.tpos) : t) >= 0;
  const htl = skHTL(a, o.pos), dc = skDC(a, t, o);
  const only = o.so === "bornoffire" || o.reaction || o.bomb ? null : o.only !== undefined ? o.only : a.pwl ? skPWIdx(a) : null;
  const rf = !o.reaction && a.rfR === g.round && phase === "shoot", tstl = skKw(t, "Stealthy"), asus = skAuraHas(a, "Sustained Attack"), sv = skSV(t);
  for (const w of ws) {
    if (w.a || w.d <= 0) continue;
    if (only && !only.includes(w.i)) continue;
    if (rf && !/Hailstorm/i.test(w.n)) continue;
    if (o.reaction && (w.blast || w.mn)) continue;
    if (qt.fly && !qa.fly && w.mx <= 15) continue;
    if (dist > w.mx + 0.001 || dist < w.mn) continue;
    let ind = false;
    if (w.indOnly) { if (!canInd) continue; ind = true; }
    else if (w.ind && canInd && (los.vis === 0 || tcov)) ind = true;
    if (!ind && los.vis === 0) continue;
    if (qt.fly && w.blast && ind) continue;
    const nf = pbm ? skFireB(pbm, w.mx, w.mn, ind) : a.bases;
    if (!nf) continue;
    let mod = 0;
    if (tcov && !w.ic && !ind) mod -= 1;
    if (skSt(t, "triclinicshards")) mod += 1;
    if (o.burrow) mod -= 1;
    if (qt.fly && !w.aa) mod -= qt.sh ? 1 : 2;
    if (tstl) mod -= 1;
    if (a.pin) mod -= 1;
    if (!o.reaction && phase !== "overwatch" && a.tok.includes("C1")) mod -= 1;
    if (tEng && qt.sh && !w.blast) mod -= 1;
    if (dc) mod += 1;
    const need = (ind ? 5 : qa.SH - (htl ? 1 : 0)) - mod;
    const nat8 = !(qt.fly && !qa.fly && need > 8 && !w.aa);
    const bc = w.blast && !tinB && pbm ? skBlastB(a, t, nf * w.blast, false, ind ? null : pbm) : null;
    const dice = w.blast ? (tinB ? t.bases : bc ? bc.n : skCovered(a, t, w)) * w.d : nf * w.d;
    if (!dice) continue;
    const dneed = qt.AR - w.ap - (dc ? 1 : 0) + (tinB ? 1 : 0);
    const halve = qt.hvy && w.ap === 0;
    const sus = w.sus || asus;
    const ph = skP(need, nat8) * (sus && (need <= 8 || nat8) ? 8 / 7 : 1);
    let eh = dice * ph;
    if (halve) eh = eh / 2;
    const pd = dneed > 8 ? 0 : skP(dneed, false) * (w.vic ? 8 / 7 : 1);
    const ps = sv ? skP(sv, false) : 0;
    let ev = eh * pd * (1 - ps);
    if (ind && w.blast) ev *= 3 / 8 + 5 / 8 * (skR(t) > 3 ? 0.85 : 0.6);
    lines.push({w, ind, need, nat8, dice, dneed, halve, ev, mod, ap: w.ap, sus, nf, bc});
  }
  const groups = {};
  lines.forEach(l => { if (l.w.alt) (groups[l.w.g] = groups[l.w.g] || []).push(l); });
  const keep = lines.filter(l => !l.w.alt);
  Object.keys(groups).forEach(gn => {
    const ls = groups[gn];
    const pick = o.modes && o.modes[gn] != null ? ls.find(l => l.w.i === o.modes[gn]) || ls[0] : ls.reduce((a2, b) => b.ev > a2.ev ? b : a2);
    pick.modes = ls.map(l => l.w);
    keep.push(pick);
  });
  keep.sort((x, y) => x.w.i - y.w.i);
  let elig = null;
  if (pbm && !tinB) { const es = new Set(); keep.forEach(l => { if (!l.w.blast) (l.ind ? [...Array(pbm.nB).keys()].filter(j => pbm.dd.some(r => r[j] <= l.w.mx + 0.001 && r[j] >= l.w.mn)) : skEligB(pbm, l.w.mx, l.w.mn)).forEach(j => es.add(j)); }); elig = [...es]; }
  const cap = elig ? elig.length : los.vis >= 3 || (tinB && los.vis > 0) ? t.bases : los.vis === 2 ? Math.ceil(t.bases * 0.75) : Math.ceil(t.bases * 0.5);
  const raw = keep.reduce((s, l) => s + l.ev, 0);
  const ev = Math.max(0, raw - 2 * t.res);
  const onlyBlast = keep.length && keep.every(l => l.w.blast);
  const kills = Math.min(onlyBlast ? t.bases : cap, ev);
  if (!keep.length) return {ok: false, why: los.vis === 0 ? "No line of sight" : "Out of range of every weapon", lines: [], ev: 0, los, dist};
  return {ok: true, lines: keep, los, dist, cap, elig, ev: kills, raw, groups, cov: tcov, htl, dc, inB: tinB};
}

function skRoll(n, need, explode, nat8, lab, side, pr) {
  const r = [], vals = [];
  let s = 0, q = n;
  while (q > 0 && r.length < 300) {
    q--;
    const v = skD8();
    const ok = v !== 1 && (v >= need || (v === 8 && nat8));
    r.push(ok ? (v === 8 && explode ? v + "!" : String(v)) : "·" + v);
    vals.push([v, ok]);
    if (ok) { s++; if (v === 8 && explode) q++; }
  }
  if (lab && vals.length && !(SK.run && SK.rqN++ < SK.run.skip)) SK.rq.push({lab: `${lab} on ${need > 8 ? "a natural 8" : need + "+"}`, vals, side, pr: pr ? pr.map(x => x ? x.id : null) : null});
  return {s, r};
}

function skAsk(side, o) {
  const g = SK.g;
  if (g.cp[side] < o.cost) return false;
  if (!skAI(side)) {
    if (!SK.run) return false;
    const i = SK.ansI++;
    if (i >= SK.run.ans.length) throw Object.assign({skAsk: 1, side, cp: g.cp[side]}, o);
    if (!SK.run.ans[i]) return false;
  } else if (!o.ai) return false;
  g.cp[side] -= o.cost;
  return true;
}

function skFO(side, fails, useful, what) {
  if (fails < 1) return false;
  const n = Math.min(2, fails);
  return skAsk(side, {t: "Fight On!", q: `${what}. Re-roll up to ${n} failed ${n > 1 ? "dice" : "die"} for 1 Command Point?`, cost: 1, yes: "Re-roll (1 CP)", n, ai: fails >= 2 && useful});
}

const SK_SOK = n => n.toLowerCase().replace(/[^a-z]/g, "");
const SK_SOARM = ["unnaturalsprinters", "gogogo", "auraofterror", "burrowingattack", "narcoticfrenzy", "nohcharger", "highvelocityammo", "bornoffire", "blazeaway"];
const SK_SOFX = {energise: "Save +1 against this attack", nohcharger: "Noh weapons +1 AP for this shot", vibroshield: "the assaulting unit rolls half its dice to hit against this unit", highvelocityammo: "+1 AP against Vehicles, Walkers and Super-heavies", shockresistantarmour: "the attacker's AP weapons -1 AP", gogogo: "gets a Combat token after its Sprint", unnaturalsprinters: "+3\" to this move", tisbutascratch: "Save 6+, or re-roll failed saves, against this attack", bornoffire: "fires Incendiary Grenades instead (9\", 1 AD, AP1, Ignores Cover, Pinning)", blazeaway: "Laser Rifles half range, +1 Attack Dice", moveitsoldier: "makes an Advance move after shooting", maximiseprofits: "+2 US on a contested objective per CP", quickthinking: "changes its Action token", hunkerdown: "counts as in cover this round", onestepahead: "makes an Advance (1 CP) or Sprint (2 CP) move in the End Phase", triclinicshards: "marks an enemy unit: +1 to hit it this round", bloodinthewater: "doubles the loser's Nerve tests", inkmist: "counts as in cover this round", infection: "Save 6+ this round", auraofterror: "pins the unit it assaults, before Overwatch", tearapart: "+1 AP in this assault", burrowingattack: "if it assaults: no Hindered penalty, Overwatch at it -1 to hit, Sustained Attack in assault this round", overwhelm: "a third activation in a row", narcoticfrenzy: "if it assaults: moves Advance + Sprint, +1 to hit in assault this round, then loses 1 base"};

function skSO(side, k) { const f = FAC[SK.g.fids[side]]; return ((f && f.orders) || []).find(o => SK_SOK(o[0]) === k) || null; }

function skInCR(u) {
  return SK.g.units.some(c => c.side === u.side && skAlive(c) && c.x >= 0 && skQ(c).cmd && (c.id === u.id || skFootD(c, u) <= skQ(c).cr));
}

function skSOCost(side, k, u) {
  const g = SK.g, o = skSO(side, k);
  if (!o) return 0;
  if (!["maximiseprofits", "onestepahead"].includes(k) && g.soAt && g.soAt[side] === g.actN) return 0;
  let c = k === "energise" && u && skQ(u).sh ? 3 : parseInt(o[1]) || 1;
  if (k === "gogogo" && u && g.units.some(m => m.side === side && skAlive(m) && m.x >= 0 && skRule(m, "Command and Conquer") && (m.id === u.id || skGap(m, u) <= skQ(m).cr))) c = Math.min(c, 1);
  if (u && k !== "overwhelm" && !(k === "moveitsoldier" && /Ranger|Veteran/i.test(u.p.n)) && !skInCR(u)) {
    if (g.fids[side] !== "enforcers") return 0;
    c++;
  }
  return c;
}

function skSOAvail(side, k, u) { const c = skSOCost(side, k, u); return c && SK.g.cp[side] >= c ? c : 0; }

function skSOPay(side, k, u, txt, free) {
  const g = SK.g, c = skSOAvail(side, k, u);
  if (!c) return false;
  g.cp[side] -= c;
  if (!free) g.soAt[side] = g.actN;
  skLog(`${skSO(side, k)[0]} (${c} CP${u && !skInCR(u) && g.fids[side] === "enforcers" && k !== "overwhelm" ? ", +1 for Advanced Training outside Command Radius" : ""})${u ? ": " + u.lbl : ""} ${txt || SK_SOFX[k]}.`, side);
  return true;
}

function skSOAsk(side, k, u, q, ai) {
  const c = skSOAvail(side, k, u);
  if (!c || ((skAI(side)) && !skTac(side, 9))) return false;
  if (!skAsk(side, {t: skSO(side, k)[0], q: `${q}. ${SK_SOFX[k][0].toUpperCase() + SK_SOFX[k].slice(1)}. Use it for ${c} Command Point${c > 1 ? "s" : ""}?`, cost: c, yes: `Use it (${c} CP)`, ai})) return false;
  SK.g.soAt[side] = SK.g.actN;
  skLog(`${skSO(side, k)[0]} (${c} CP): ${u ? u.lbl + " " : ""}${SK_SOFX[k]}.`, side);
  return true;
}

const skSt = (u, k) => !!(u.so && u.so[k] === SK.g.round);
function skSetSt(u, k) { (u.so = u.so || {})[k] = SK.g.round; }
function skSV(u) { let s = skQ(u).SV; skAuras(u).forEach(x => { if (x.k === "Save" && (!s || x.sv < s)) s = x.sv; }); return skSt(u, "infection") ? Math.min(s || 9, 6) : s; }
const skArmed = u => SK.g.soArm && SK.g.soArm.id === u.id ? SK.g.soArm.k : null;

function skLog(txt, side) {
  const g = SK.g;
  txt = pcNar(g, txt);
  g.log.push({r: g.round, s: side == null ? -1 : side, t: txt});
  if (g.log.length > 400) g.log.splice(0, g.log.length - 400);
}

function skNerveMod(u) {
  const g = SK.g, gap = skFootD;
  let m = 0;
  const why = [];
  if (g.fids[1 - u.side] === "nameless" && g.units.some(e => e.side !== u.side && skAlive(e) && e.x >= 0 && gap(u, e) <= 12)) { m -= 1; why.push("Unnerving Presence -1"); }
  if (g.fids[u.side] === "veer-myn") { const n = Math.min(2, g.units.filter(f => f.side === u.side && f.id !== u.id && skAlive(f) && f.x >= 0 && gap(u, f) <= 6).length); if (n) { m += n; why.push(`Safety in Numbers +${n}`); } }
  return {m, t: why.join(", ")};
}

function skHTL(a, pos) {
  const g = SK.g, p = pos || a;
  return g.fids[a.side] === "gcps" && skQ(a).type === "Infantry" && g.obj.some(o => Math.hypot(p.x - o.x, p.y - o.y) - skR(a) <= 3);
}

function skDC(a, t, o) {
  const g = SK.g;
  return !o.reaction && g.fids[a.side] === "marauders" && g.kgRun && g.turn === a.side && g.lastT && g.lastT.s === a.side && g.lastT.t === t.id && g.lastT.n === (g.actN || 0) - 1;
}

function skPinOn(u, why) {
  if (!skAlive(u) || u.pin) return "";
  if (skKw(u, "Unflinching")) return " (Unflinching, no pin)";
  if (SK.g.fids[u.side] === "forge-fathers") { const v = skD8(); if (v >= 5) return ` ${u.lbl} shrugs off the pin (Farangir Overcomes: rolled ${v}).`; }
  u.pin = true;
  SK.g.units.forEach(p => { if (p.in === u.id && skHeld(p)) p.pin = true; });
  return " " + u.lbl + " is pinned" + (why ? " (" + why + ")" : "") + ".";
}

function skRemove(u, n, el) {
  const k = Math.min(u.bases, n);
  u.bases -= k;
  if (u.bases > 0) skBaseRemove(u, k, el);
  SK.g.lost[u.side] += k * skPPB(u);
  if (u.qf > u.bases) u.qf = u.bases;
  if (u.bases <= 0) {
    u.bases = 0; u.tok = []; u.pin = false; skDead(u);
    u.eng.forEach(id => { const e = skUnit(id); if (e) e.eng = e.eng.filter(x => x !== u.id); });
    u.eng = [];
    skLog(`${u.p.n} (${u.lbl}) is destroyed.`, u.side);
  }
  if (k && u.p && skQ(u).cap && SK.g.units.some(p => p.in === u.id && skHeld(p))) skPaxHit(u, k);
  return k;
}

function skShoot(a, t, o = {}) {
  const g = SK.g;
  let plan = skPlan(a, t, o);
  if (!plan.ok) return {fired: false, why: plan.why};
  a.shR = g.round;
  if (o.so && !skSOPay(a.side, o.so, a)) { o = Object.assign({}, o, {so: null}); plan = skPlan(a, t, o); if (!plan.ok) return {fired: false, why: plan.why}; }
  const qt = skQ(t);
  const start = t.bases;
  let sv = skSV(t);
  if (o.bomb && !o.bombPt) { g.stU[a.side].bombard = 1; skLog(`${a.lbl} calls in the Bombardment Fire stratagem on ${t.lbl} instead of firing its own weapons (Blast (4), AP1, Indirect only, Pinning).`, a.side); }
  const tbas = skSOAsk(t.side, "tisbutascratch", t, `${a.p.n} is about to shoot ${t.p.n} (about ${plan.ev.toFixed(1)} bases expected)`, plan.ev >= 1);
  let dmg = 0, hitAny = false, pin = false, foHit = false, foDmg = false, corD = false, mwD = false;
  const parts = [], hl = [];
  let blastCap = 0, nonBlast = false, bIdx = null, bTpl = [];
  for (const l of plan.lines) {
    const w = l.w;
    let dice = l.dice, note = "";
    if (w.blast) {
      if (o.bombPt) { dice = o.bombDice * w.d; note = ` ${o.bombDice} base${o.bombDice > 1 ? "s" : ""} under the templates;`; }
      else if (l.bc && !l.ind && !plan.inB) {
        const bb = skBlastB(a, t, l.nf * w.blast, true, plan.los.pb);
        dice = bb.n * w.d; bIdx = (bIdx || []).concat(bb.idx); bTpl = bTpl.concat(bb.tpl);
        note = ` ${bb.tpl.length} template${bb.tpl.length > 1 ? "s" : ""} cover ${bb.n} base${bb.n === 1 ? "" : "s"};`;
        if (!dice) { hl.push({l, hits: 0, txt: `${w.n}:${note} no dice`}); continue; }
      }
      else if (l.ind) {
        let face = skD8();
        if (face > 3 && w.ts) face = skD8();
        if (face > 3) {
          const dist = [3, 3, 4, 5, 6][face - 4];
          if (dist > skR(t) + 1.2) { if (plan.inB) { dice = Math.min(t.bases, a.bases * w.blast) * w.d; note = ` scattered ${dist}", off the building: one base per template touching it;`; } else { dice = Math.ceil(dice / 2); note = ` scattered ${dist}", half the bases covered;`; } }
          else note = ` scattered ${dist}", still on target;`;
        } else note = " on target;";
      }
      blastCap = Math.max(blastCap, Math.ceil(dice / Math.max(1, w.d)));
    } else nonBlast = true;
    let hr = skRoll(dice, l.need, l.sus, l.nat8, `${a.p.n} using ${w.n} to hit ${t.p.n}`, a.side, [a, t]);
    let txt = `${w.n}${l.ind ? " (indirect)" : ""}:${note}${l.nf != null && l.nf < a.bases && !w.blast ? ` ${l.nf} of ${a.bases} bases can fire,` : ""} ${dice} dice, ${l.need > 8 ? "8" : l.need + "+"} to hit [${hr.r.join(" ")}]`;
    let hits = hr.s;
    const fails = hr.r.filter(x => x[0] === "·").length;
    if (!foHit && skFO(a.side, fails, hits < t.bases + t.res * 2, `${a.p.n} using ${w.n} to hit ${t.p.n}: ${fails} of ${dice} dice missed (${hits} hit${hits === 1 ? "" : "s"})`)) {
      foHit = true;
      const rr = skRoll(Math.min(2, fails), l.need, l.sus, l.nat8, `Fight On! re-roll: ${a.p.n} using ${w.n} to hit ${t.p.n}`, a.side, [a, t]);
      hits += rr.s;
      txt += ` Fight On! [${rr.r.join(" ")}]`;
    }
    txt += ` = ${hits} hit${hits === 1 ? "" : "s"}`;
    if (hits) hitAny = true;
    if (hits && w.pin) pin = true;
    hl.push({l, hits, txt});
  }
  const totHits = hl.reduce((x, h) => x + h.hits, 0);
  let shock = false;
  if (totHits && (qt.type === "Vehicle" || qt.type === "Walker") && hl.some(h => h.hits && h.l.ap > 0)) shock = skSOAsk(t.side, "shockresistantarmour", t, `${a.p.n} hit ${t.p.n} ${totHits} time${totHits > 1 ? "s" : ""} and is about to roll to damage`, hl.filter(h => h.l.ap > 0).reduce((x, h) => x + h.hits, 0) >= 2);
  let ener = false;
  if (totHits && sv && sv > 2) ener = skSOAsk(t.side, "energise", t, `${a.p.n} hit ${t.p.n} ${totHits} time${totHits > 1 ? "s" : ""} and is about to roll to damage`, totHits >= 3 || totHits >= t.bases);
  if (ener) sv--;
  if (tbas && !sv) sv = 6;
  const bi = plan.inB ? skBld(t) : -1;
  let gone = false;
  if (bi >= 0) for (const h of hl) {
    if (!h.hits || !h.l.w.dem || gone) continue;
    const need = 9 - h.l.ap;
    if (need > 8) { h.txt += "; Demolisher: can't damage the building (AR 9+)"; continue; }
    const br = skRoll(1, need, false, false, `${a.p.n} using ${h.l.w.n} (Demolisher) against the building ${t.p.n} occupies`, a.side, [a, t]);
    h.txt += `; Demolisher vs building ${need}+ [${br.r.join(" ")}]`;
    if (br.s) { gone = true; h.txt += ": the building collapses"; }
  }
  if (gone) {
    const tr = g.ter[bi];
    tr.t = "ruin"; tr.h0 = SK_TER.block.h / 2; g.terV = (g.terV || 0) + 1;
    hl.forEach(h => parts.push(h.txt));
    const lost = t.bases;
    skRemove(t, lost);
    skLog(`${a.lbl} shoots ${t.lbl} in a building. ${parts.join(". ")}. The building becomes Ruins and all ${lost} base${lost > 1 ? "s" : ""} inside are destroyed (no saves).`, a.side);
    SK.rqSum = {t: `${a.lbl} shoots ${t.lbl}`, s: "The building collapses, unit destroyed"};
    if (!o.reaction) g.lastT = {s: a.side, t: t.id, n: g.actN || 0};
    g.fx = [{k: "shot", x1: a.x, y1: a.y, x2: t.x, y2: t.y, s: a.side}];
    skWipeCheck();
    return {fired: true, removed: lost};
  }
  for (const h of hl) {
    const l = h.l, w = l.w, hits = h.hits;
    let txt = h.txt;
    const ap = shock && l.ap > 0 ? l.ap - 1 : l.ap, dneed = qt.AR - ap - (plan.dc ? 1 : 0) + (plan.inB ? 1 : 0), halve = qt.hvy && ap === 0;
    if (hits && dneed > 8) { txt += `; can't damage AR ${qt.AR}+`; parts.push(txt); continue; }
    const dd = halve ? Math.ceil(hits / 2) : hits;
    if (dd) {
      const dr = skRoll(dd, dneed, w.vic, false, `${a.p.n} using ${w.n} to damage ${t.p.n}`, a.side, [a, t]);
      let ds = dr.s;
      txt += `; ${halve ? "Heavy Armour halves to " + dd + ", " : ""}${dneed}+ to damage [${dr.r.join(" ")}]`;
      const df = dr.r.filter(x => x[0] === "·").length;
      if (!foDmg && skFO(a.side, df, ds < t.bases + t.res * 2, `${a.p.n} using ${w.n} to damage ${t.p.n}: ${df} of ${dd} dice failed (${ds} damage)`)) {
        foDmg = true;
        const rr = skRoll(Math.min(2, df), dneed, w.vic, false, `Fight On! re-roll: ${a.p.n} using ${w.n} to damage ${t.p.n}`, a.side, [a, t]);
        ds += rr.s;
        txt += ` Fight On! [${rr.r.join(" ")}]`;
      }
      txt += ` = ${ds}`;
      dmg += ds;
      if (ds && w.cor) corD = true;
      if (ds && w.mw) mwD = true;
    }
    parts.push(txt);
  }
  let saved = 0;
  if (dmg && sv) {
    const sr = skRoll(dmg, sv, false, false, `${t.p.n} saving against ${a.p.n}`, t.side, [a, t]);
    saved = sr.s;
    let st = `Saves ${sv}+ [${sr.r.join(" ")}]`;
    if (tbas && skSV(t) && dmg > saved) { const rr = skRoll(dmg - saved, sv, false, false, `‘Tis but a Scratch: ${t.p.n} re-rolls failed saves`, t.side, [null, t]); saved += rr.s; st += ` re-rolled [${rr.r.join(" ")}]`; }
    parts.push(`${st} = ${saved} saved`);
  }
  let left = dmg - saved;
  if (left && t.res) { const use = Math.min(t.res, Math.ceil(left / 2)); t.res -= use; left = Math.max(0, left - use * 2); parts.push(`${use} Resilience token${use > 1 ? "s" : ""} spent`); }
  const eli = plan.elig && !plan.inB ? (bIdx ? [...new Set((nonBlast ? plan.elig : []).concat(bIdx))] : plan.lines.some(l => l.w.blast) ? null : plan.elig) : null;
  const cap = eli ? eli.length : nonBlast ? Math.max(plan.cap, blastCap) : t.bases;
  let want = Math.min(left, cap), qfn = 0, qfs = null;
  if (want && (qfs = skQFOn(t))) {
    const m = t.qf || 0, free = t.bases - m;
    if (want <= free) { qfn = want; t.qf = m + want; want = 0; }
    else { const ex = want - free; qfn = free; want = ex; t.qf = Math.max(0, t.bases - ex); }
  }
  const removed = skRemove(t, want, eli);
  let tail = ` ${removed} base${removed === 1 ? "" : "s"} removed${eli && eli.length < start && left > removed ? ` (only ${eli.length} base${eli.length === 1 ? " was" : "s were"} in sight and range${bIdx ? " or under a template" : ""})` : ""}.`;
  if (qfn && skAlive(t)) tail += ` Quick-fix (${qfs.lbl}): ${qfn} more base${qfn > 1 ? "s" : ""} stay${qfn > 1 ? "" : "s"} in play until the End Phase (${t.qf} marked).`;
  if (corD && (removed || qfn) && skAlive(t)) { t.cor = 1; tail += ` Corrosive: ${t.lbl} takes a Corrosive roll in the End Phase.`; }
  if (mwD && left > 0 && skAlive(t) && t.tok.length) { t.tok = []; tail += ` Mind Wipe: ${t.lbl} loses its tokens.`; }
  if (skAlive(t)) {
    if (removed && removed * 2 >= start) tail += skPinOn(t, "lost half");
    else if (pin && hitAny) tail += skPinOn(t, "Pinning");
  }
  if (!o.reaction) g.lastT = {s: a.side, t: t.id, n: g.actN || 0};
  SK.rqSum = {t: `${a.lbl} ${o.reaction ? "fires Overwatch at" : "shoots"} ${t.lbl}`, s: `${removed} base${removed === 1 ? "" : "s"} removed${skAlive(t) ? "" : ", unit destroyed"}`};
  skLog(`${a.lbl} ${o.reaction ? "fires Overwatch at" : "shoots"} ${t.lbl}${plan.inB ? " (in a building: In Cover, +1 Armour)" : plan.cov ? " (in cover)" : ""}${plan.htl ? " (Hold the Line!: SH +1)" : ""}${plan.dc ? " (Deadly Crossfire: +1 to hit and damage)" : ""}. ${parts.join(". ")}.${tail}`, a.side);
  g.fx = [{k: "shot", x1: a.x, y1: a.y, x2: t.x, y2: t.y, s: a.side}].concat(bTpl.map(c => ({k: "tpl", x: c.x, y: c.y})));
  skWipeCheck();
  return {fired: true, removed};
}

function skComponent(u) {
  const seen = new Set([u.id]), out = [u], st = [u];
  while (st.length) {
    const x = st.pop();
    x.eng.forEach(id => { if (!seen.has(id)) { const e = skUnit(id); if (e && skAlive(e)) { seen.add(id); out.push(e); st.push(e); } } });
  }
  return out;
}

function skInB(u) {
  const g = SK.g, P = skBasesAt(u, u.x, u.y), E = u.eng.map(skUnit).filter(e => e && skAlive(e) && skBld(e) < 0).flatMap(e => skBasesAt(e, e.x, e.y));
  const c = P.map(p => E.some(e => Math.hypot(p.x - e.x, p.y - e.y) - p.r - e.r <= 0.12));
  return P.map((p, i) => c[i] ? 2 : P.some((o, j) => c[j] && Math.hypot(p.x - o.x, p.y - o.y) - p.r - o.r <= 1.01) ? 1 : 0);
}
function skFightB(a, t) {
  if (a.eng.includes(t.id) && skBld(a) < 0 && skBld(t) < 0 && !skBAP(a)) { const n = skInB(a).filter(v => v > 0).length; if (n) return n; }
  const da = skQ(a).d, slots = Math.max(1, Math.floor(2 * Math.PI * (skR(t) + da / 2) / da));
  return Math.min(a.bases, slots * 2);
}
function skMeleeLines(a, t, x = {}) {
  const qa = skQ(a), qt = skQ(t);
  if (qa.AS == null) return [];
  const vsApc = qa.inf && qt.apc;
  let mod = 0;
  if (a.tok.includes("C1")) mod -= 1;
  if (a.pin) mod -= 1;
  if (vsApc) mod += 1;
  if (skSt(t, "triclinicshards")) mod += 1;
  if (skSt(a, "narcoticfrenzy")) mod += 1;
  if (a.arrR === SK.g.round) mod -= 1;
  if (qa.type === "Bike" && skBld(t) >= 0) mod -= 1;
  if (a.dsR === SK.g.round) mod += a.asR === SK.g.round ? 1 : -1;
  const bur = skSt(a, "burrowingattack"), vib = a.so && a.so["vib:" + t.id] === SK.g.round, sv = skSV(t);
  const asus = skAuraHas(a, "Sustained Attack", true), avic = skAuraHas(a, "Vicious", true);
  return qa.w.filter(w => w.a && w.d > 0).map(w => {
    const sus = w.sus || bur || asus, vic = w.vic || avic;
    const need = qa.AS - mod, ap = w.ap + (vsApc ? 1 : 0) + (x.tear ? 1 : 0), dneed = qt.AR - ap;
    const ph = skP(need, true) * (sus ? 8 / 7 : 1);
    const pd = dneed > 8 ? 0 : skP(dneed, false) * (vic ? 8 / 7 : 1);
    const ps = sv ? skP(sv, false) : 0;
    const nb = skFightB(a, t), dice = vib ? Math.floor(nb * w.d / 2) : nb * w.d;
    return {w, need, dneed, dice, nb, sus, vic, vib, ev: dice * ph * pd * (1 - ps)};
  });
}
const skMeleeEV = (a, t) => Math.min(t.bases, Math.max(0, skMeleeLines(a, t).reduce((s, l) => s + l.ev, 0) - 2 * t.res));

function skFight(starter) {
  const g = SK.g, comp = skComponent(starter);
  const dmg = {}, parts = [], tg = {}, tear = {}, tbas = {}, ener = {}, corT = {};
  comp.forEach(u => {
    if (!skAlive(u)) return;
    const foes = u.eng.map(skUnit).filter(e => e && skAlive(e));
    if (foes.length) tg[u.id] = foes.reduce((b, e) => (skMeleeEV(u, e) / e.bases > skMeleeEV(u, b) / b.bases ? e : b), foes[0]);
  });
  const vs = comp.filter(u => tg[u.id]).map(u => u.lbl + " → " + tg[u.id].lbl).join(", ");
  [g.init, 1 - g.init].forEach(s => {
    if (skSO(s, "tisbutascratch")) {
      const inc = {};
      comp.forEach(u => { const t = tg[u.id]; if (t && t.side === s) inc[t.id] = (inc[t.id] || 0) + skMeleeEV(u, t); });
      const ids = Object.keys(inc).sort((x, y) => inc[y] - inc[x]);
      for (const id of ids) { const t = skUnit(id); if (skSOAsk(s, "tisbutascratch", t, `${t.p.n} is about to be attacked in the assault (${vs})`, inc[id] >= 1 && id === ids[0])) { tbas[id] = 1; break; } }
    }
    if (skSO(s, "tearapart")) {
      const cand = comp.filter(u => u.side === s && tg[u.id] && skQ(u).inf && skQ(u).AS != null).sort((x, y) => skMeleeEV(y, tg[y.id]) - skMeleeEV(x, tg[x.id]));
      for (const u of cand) if (skSOAsk(s, "tearapart", u, `${u.p.n} is about to attack ${tg[u.id].p.n} in the assault`, u === cand[0])) { tear[u.id] = 1; break; }
    }
  });
  const hitsOn = {}, att = [], colB = [0, 0];
  comp.forEach(u => {
    const t = tg[u.id];
    if (u.atkB == null || !t || !skAlive(u)) return;
    const bi = u.atkB;
    u.atkB = null;
    if (!g.ter[bi] || g.ter[bi].t !== "block" || skBld(t) !== bi) return;
    delete tg[u.id];
    const r = skBldAtk(u, bi, skDemAL(u), skQ(u).AS - 1 + (u.pin ? 1 : 0) + (u.tok.includes("C1") ? 1 : 0), `attacks the building ${t.lbl} occupies (+1 to hit)`);
    parts.push(r.txt);
    if (r.col) { const k = skCollapse(bi); if (k.n) { colB[u.side] += k.n; parts.push(`${t.lbl} is buried: ${k.n} base${k.n > 1 ? "s" : ""} destroyed`); } }
  });
  comp.forEach(u => {
    const t = tg[u.id];
    if (!t || !skAlive(t)) return;
    const ls = skMeleeLines(u, t, {tear: tear[u.id]});
    if (!ls.length) { parts.push(`${u.lbl} has no assault attacks`); return; }
    let foH = false;
    const bits = [];
    ls.forEach(l => {
      const hr = skRoll(l.dice, l.need, l.sus, true, `${u.p.n} using ${l.w.n} to hit ${t.p.n} in the assault`, u.side, [u, t]);
      let hits = hr.s;
      let txt = `${l.w.n} ${l.dice} dice${l.nb < u.bases ? ` (${l.nb} of ${u.bases} bases fit in contact or support)` : ""}${l.vib ? " (Vibroshield: half)" : ""}, ${l.need > 8 ? "8" : l.need + "+"} [${hr.r.join(" ")}]`;
      const fails = hr.r.filter(x => x[0] === "·").length;
      if (!foH && skFO(u.side, fails, hits < t.bases + t.res * 2, `${u.p.n} using ${l.w.n} to hit ${t.p.n} in the assault: ${fails} of ${l.dice} dice missed (${hits} hit${hits === 1 ? "" : "s"})`)) { foH = true; const rr = skRoll(Math.min(2, fails), l.need, l.sus, true, `Fight On! re-roll: ${u.p.n} using ${l.w.n} to hit ${t.p.n}`, u.side, [u, t]); hits += rr.s; txt += ` Fight On! [${rr.r.join(" ")}]`; }
      txt += ` = ${hits} hit${hits === 1 ? "" : "s"}`;
      hitsOn[t.id] = (hitsOn[t.id] || 0) + hits;
      bits.push({l, hits, txt});
    });
    att.push({u, t, bits});
  });
  [g.init, 1 - g.init].forEach(s => {
    if (!skSO(s, "energise")) return;
    const ids = Object.keys(hitsOn).filter(id => hitsOn[id] && skUnit(id).side === s && skSV(skUnit(id)) > 2).sort((x, y) => hitsOn[y] - hitsOn[x]);
    for (const id of ids) { const t = skUnit(id); if (skSOAsk(s, "energise", t, `${t.p.n} was hit ${hitsOn[id]} time${hitsOn[id] > 1 ? "s" : ""} in the assault and is about to be rolled against to damage`, id === ids[0] && (hitsOn[id] >= 3 || hitsOn[id] >= t.bases))) { ener[id] = 1; break; } }
  });
  att.forEach(({u, t, bits}) => {
    let foD = false, tot = 0;
    const out = bits.map(({l, hits, txt}) => {
      if (hits && l.dneed <= 8) {
        const dr = skRoll(hits, l.dneed, l.vic, false, `${u.p.n} using ${l.w.n} to damage ${t.p.n}`, u.side, [u, t]);
        let ds = dr.s;
        txt += `; ${l.dneed}+ [${dr.r.join(" ")}]`;
        const df = dr.r.filter(x => x[0] === "·").length;
        if (!foD && skFO(u.side, df, ds < t.bases + t.res * 2, `${u.p.n} using ${l.w.n} to damage ${t.p.n} in the assault: ${df} of ${hits} dice failed (${ds} damage)`)) { foD = true; const rr = skRoll(Math.min(2, df), l.dneed, l.vic, false, `Fight On! re-roll: ${u.p.n} using ${l.w.n} to damage ${t.p.n}`, u.side, [u, t]); ds += rr.s; txt += ` Fight On! [${rr.r.join(" ")}]`; }
        txt += ` = ${ds}`;
        tot += ds;
        if (ds && l.w.cor) corT[t.id] = 1;
      } else if (hits) txt += `; can't damage AR ${skQ(t).AR}+`;
      return txt;
    });
    dmg[t.id] = (dmg[t.id] || 0) + tot;
    parts.push(`${u.lbl} attacks ${t.lbl}${tear[u.id] ? " (Tear Apart: +1 AP)" : ""}: ${out.join("; ")}`);
  });
  const caused = colB.slice(), lostB = [colB[1], colB[0]];
  Object.keys(dmg).forEach(id => {
    const t = skUnit(id);
    let d = dmg[id], sv = skSV(t);
    if (ener[id] && sv) sv--;
    if (tbas[id] && !sv) sv = 6;
    if (d && sv) {
      const sr = skRoll(d, sv, false, false, `${t.p.n} saving in the assault`, t.side, [null, t]);
      let ok = sr.s, st = `${t.lbl} saves ${sv}+ [${sr.r.join(" ")}]`;
      if (tbas[id] && skSV(t) && d > ok) { const rr = skRoll(d - ok, sv, false, false, `‘Tis but a Scratch: ${t.p.n} re-rolls failed saves`, t.side, [null, t]); ok += rr.s; st += ` re-rolled [${rr.r.join(" ")}]`; }
      d -= ok; parts.push(st);
    }
    if (d && t.res) { const use = Math.min(t.res, Math.ceil(d / 2)); t.res -= use; d = Math.max(0, d - use * 2); parts.push(`${t.lbl} spends ${use} Resilience`); }
    dmg[id] = d;
  });
  Object.keys(dmg).forEach(id => {
    const t = skUnit(id);
    const k = Math.min(t.bases, dmg[id]);
    caused[1 - t.side] += k; lostB[t.side] += k;
    if (k) { parts.push(`${t.lbl} loses ${k} base${k > 1 ? "s" : ""}`); skRemove(t, k); if (corT[id] && skAlive(t)) { t.cor = 1; parts.push(`${t.lbl} must take a Corrosive roll in the End Phase`); } }
  });
  const alive = s => comp.some(u => u.side === s && skAlive(u));
  let loser = -1;
  if (!alive(0) && alive(1)) loser = 0;
  else if (!alive(1) && alive(0)) loser = 1;
  else if (caused[0] < caused[1]) loser = 0;
  else if (caused[1] < caused[0]) loser = 1;
  let res = loser < 0 ? `Draw (${caused[0]}–${caused[1]})` : `${SK_SIDE[1 - loser]} win${1 - loser === 0 ? "" : "s"} the assault ${Math.max(...caused)}–${Math.min(...caused)}`;
  if (loser >= 0 && alive(loser)) {
    const losers = comp.filter(u => u.side === loser && skAlive(u));
    losers.forEach(u => { const p = skPinOn(u, "lost the assault"); if (p) res += "." + p.replace(/\.$/, ""); });
    let tests = Math.abs(caused[0] - caused[1]);
    const win = 1 - loser, wu = comp.find(u => u.side === win && skAlive(u));
    if (tests && wu && skSOAsk(win, "bloodinthewater", wu, `${wu.p.n} won the assault and the losing side must take ${tests} Nerve test${tests > 1 ? "s" : ""}`, true)) { tests *= 2; res += ". Blood in the Water doubles the Nerve tests"; }
    const nerve = parseInt(FAC[g.fids[loser]].nerve) || 5;
    const nms = losers.map(u => { const x = skNerveMod(u); return skBld(u) >= 0 ? {u, m: x.m + 2, t: (x.t ? x.t + ", " : "") + "defending a building +2"} : Object.assign({u}, x); }).sort((x, y) => y.m - x.m);
    let nm = nms[0] || {m: 0, t: ""};
    if (nms.length > 1) nm = {m: nm.m, t: `taken by ${nm.u.lbl}${nm.t ? ": " + nm.t : ""}`};
    const rolls = [], tow = skTower(losers);
    let fails = 0;
    for (let i = 0; i < tests; i++) { let v = skD8(), sh = String(v); if (tow && v + nm.m >= nerve) { v = skD8(); sh += "→" + v; } rolls.push(sh); if (v + nm.m < nerve) fails++; }
    if (tests) {
      res += `. Nerve ${nerve}+${nm.t ? " (" + nm.t + ")" : ""}${tow ? ` (Tower of Terror from ${tow.lbl}: passes re-rolled)` : ""} x${tests} [${rolls.join(" ")}]`;
      let gone = 0;
      for (let i = 0; i < fails; i++) {
        const c = losers.filter(u => skAlive(u) && !skKw(u, "To the Death")).sort((x, y) => skPPB(x) - skPPB(y) || y.bases - x.bases)[0];
        if (!c) break;
        skRemove(c, 1); gone++;
      }
      lostB[loser] += gone;
      if (fails) res += `: ${fails} failed, ${gone} base${gone === 1 ? "" : "s"} removed${gone < fails && losers.some(u => skAlive(u)) ? " (To the Death)" : ""}`;
    }
  }
  [0, 1].forEach(s => {
    const n = lostB[1 - s];
    if (g.fids[s] !== "plague" || !n) return;
    const tgt = comp.filter(u => u.side === s && skAlive(u) && skQ(u).inf);
    if (!tgt.length) return;
    const rolls = [];
    let add = 0;
    for (let i = 0; i < n; i++) { const v = skD8(); rolls.push(v); if (v >= 7) add++; }
    const got = [];
    let nofit = 0;
    const fits = x => { const bi = skBld(x); if (bi >= 0) return x.bases + 1 <= skBCap(g.ter[bi]); return skPlaceCheck(Object.assign({}, x, {bases: x.bases + 1}), x.x, x.y, {eng: x.eng}).ok; };
    for (let i = 0; i < add; i++) { const u = tgt.filter(x => x.bases < x.max && fits(x)).sort((x, y) => (y.max - y.bases) * skPPB(y) - (x.max - x.bases) * skPPB(x))[0]; if (!u) { nofit = add - i; break; } u.bases++; g.lost[s] -= skPPB(u); got.push(u.lbl); }
    res += `. Contagion: ${n} ${n > 1 ? "dice" : "die"} [${rolls.join(" ")}]${got.length ? `, ${got.length} base${got.length > 1 ? "s" : ""} added to ${got.join(", ")}` : ", no bases added"}${nofit ? ` (${nofit} more can't be placed: no room or full strength)` : ""}`;
  });
  SK.rqSum = {t: `Assault: ${comp.filter(u => u.side === starter.side).map(u => u.lbl).join(", ")} vs ${comp.filter(u => u.side !== starter.side).map(u => u.lbl).join(", ")}`, s: res.split(". ")[0]};
  skLog(`Assault: ${parts.join(". ")}. ${res}.`, starter.side);
  const consol = [], pl = [];
  comp.forEach(u => {
    if (!skAlive(u)) return;
    u.eng.slice().forEach(id => {
      const e = skUnit(id);
      if (!e || !skAlive(e)) return;
      const qu = skQ(u), qe = skQ(e);
      if (!qu.veh && !qe.veh) return;
      let mover = qu.veh && !qe.veh ? e : !qu.veh && qe.veh ? u : (u.side === g.init ? u : e);
      if (skBld(mover) >= 0) mover = mover === u ? e : u;
      const other = mover === u ? e : u;
      const dx = mover.x - other.x, dy = mover.y - other.y, L = Math.hypot(dx, dy) || 1;
      const need = skR(mover) + skR(other) + 1.05;
      mover.x = Math.max(skR(mover), Math.min(SK_W - skR(mover), other.x + dx / L * need));
      mover.y = Math.max(skR(mover), Math.min(SK_H - skR(mover), other.y + dy / L * need));
      u.eng = u.eng.filter(x => x !== e.id);
      e.eng = e.eng.filter(x => x !== u.id);
      skLog(`${mover.lbl} separates 1" from ${other.lbl} (vehicles and Super-heavies leave the assault).`, mover.side);
    });
  });
  comp.forEach(u => {
    if (!skAlive(u)) return;
    u.tok = u.tok.filter(x => x !== "C" && x !== "C1");
    if (!g.fought.includes(u.id)) g.fought.push(u.id);
    if (u.eng.length && skPileOK(u)) { if (skInB(u).some(v => v < 2)) pl.push(u); }
    else if (u.eng.length) {
      u.eng.forEach(id => {
        const e = skUnit(id);
        const gap = Math.hypot(u.x - e.x, u.y - e.y) - skR(u) - skR(e);
        if (gap > 0.05 && e.eng.length >= u.eng.length) { const L = Math.hypot(u.x - e.x, u.y - e.y) || 1; u.x = e.x + (u.x - e.x) / L * (skR(u) + skR(e)); u.y = e.y + (u.y - e.y) / L * (skR(u) + skR(e)); }
      });
    } else if (comp.some(e => e.side !== u.side && !skAlive(e))) consol.push(u);
  });
  comp.forEach(u => {
    if (!skAlive(u) || u.eng.length || !skRule(u, "Weapon Master") || !skQ(u).ranged) return;
    const cands = [];
    g.units.forEach(e => { if (e.side === u.side || !skAlive(e)) return; const p = skPlan(u, e, {phase: "shoot"}); if (p.ok) cands.push({e, p, v: skShotVal(u, e, p) + 0.01}); });
    cands.sort((x, y) => y.v - x.v);
    const list = cands.slice(0, 5);
    let pick = null;
    for (let i = 0; i < list.length && !pick; i++) {
      const c = list[i], more = i + 1 < list.length;
      if (skAsk(u.side, {t: "Weapon Master", q: `${u.p.n} is free after the assault and may fire its ranged weapons at one target for free. Fire at ${c.e.p.n} (${c.e.lbl}, about ${c.p.ev.toFixed(1)} bases)?${more ? ` No: offers the next target (${list.length - i - 1} more)` : " No: it does not fire"}`, cost: 0, yes: `Fire at ${c.e.lbl}`, ai: i === 0})) pick = c;
    }
    if (pick) {
      const sum = SK.rqSum;
      skLog(`Weapon Master: ${u.lbl} fires after the assault at ${pick.e.lbl}.`, u.side);
      skShoot(u, pick.e, {phase: "shoot"});
      if (sum) SK.rqSum = sum;
    }
  });
  const mineP = pl.filter(u => !skAI(u.side) && skAlive(u) && u.eng.length).sort((x, y) => (x.side !== g.init) - (y.side !== g.init)), aiP = pl.filter(u => !mineP.includes(u));
  g.pile = mineP.map(u => u.id); g.pileM = null; g.pileAI = [];
  if (mineP.length && g.init === 0) g.pileAI = aiP.map(u => u.id);
  else aiP.forEach(skPileAI);
  g.fx = [{k: "melee", x1: starter.x, y1: starter.y, s: starter.side}];
  skWipeCheck();
  return consol;
}

function skWipeCheck() {
  const g = SK.g;
  [0, 1].forEach(s => {
    if (g.wiped == null && !g.units.some(u => u.side === s && (skAlive(u) || skHeld(u)))) {
      g.wiped = s;
      g.vp[1 - s] += 10;
      skLog(`${s === 0 ? "Your" : "The AI's"} army is wiped out. ${SK_SIDE[1 - s]} gain${s === 1 ? "" : "s"} 10 VP and the round is finished.`, 1 - s);
    }
  });
}

function skTerrain() {
  const kinds = ["wood", "ruin", "crater", "block", ["wood", "ruin", "crater"][skD(3) - 1]];
  const ter = [];
  const okp = r => r.x >= 2 && r.y >= 4 && r.x + r.w <= SK_W - 2 && r.y + r.h <= SK_H / 2 + 6 &&
    !ter.some(o => r.x < o.x + o.w + 2 && r.x + r.w + 2 > o.x && r.y < o.y + o.h + 2 && r.y + r.h + 2 > o.y) &&
    !SK.g.obj.some(ob => skIn(ob.x, ob.y, r, 3.5)) && !(r.t === "block" && !skRectInZone(r) && SK.g.zones.flat().some(z => [[0, 0], [1, 0], [0, 1], [1, 1], [0.5, 0.5], [0.5, 0], [0, 0.5], [1, 0.5], [0.5, 1]].some(([a, b]) => skZoneD(z, r.x + r.w * a, r.y + r.h * b) < 1.5)));
  kinds.forEach(k => {
    for (let tries = 0; tries < (k === "block" ? 400 : 80); tries++) {
      const w = k === "block" ? 4 + skD(3) : k === "crater" ? 3 + skD(3) : 5 + skD(4), h = k === "block" ? 3 + skD(3) : k === "crater" ? 3 + skD(2) : 4 + skD(3);
      const r = {t: k, x: 2 + Math.random() * (SK_W - 4 - w), y: 5 + Math.random() * (SK_H / 2 - 4 - h), w, h};
      const m = {t: k, x: SK_W - r.x - w, y: SK_H - r.y - h, w, h};
      const okm = m.x >= 2 && m.y >= 4 && m.x + w <= SK_W - 2 && m.y + h <= SK_H - 4;
      if (okp(r) && okp(m) && okm && !(r.x < m.x + w + 2 && r.x + w + 2 > m.x && r.y < m.y + h + 2 && r.y + h + 2 > m.y)) { ter.push(r, m); break; }
    }
  });
  if (SK.setup && String(SK.setup.sec) === "1") {
    const out = [];
    ter.forEach((t, i) => {
      if (t.t !== "block" || t.w * t.h < 30) { out.push(t); return; }
      if (t.w >= t.h) out.push(Object.assign({}, t, {w: t.w / 2, sec: i}), Object.assign({}, t, {x: t.x + t.w / 2, w: t.w / 2, sec: i}));
      else out.push(Object.assign({}, t, {h: t.h / 2, sec: i}), Object.assign({}, t, {y: t.y + t.h / 2, h: t.h / 2, sec: i}));
    });
    return out;
  }
  return ter;
}
const skRectCorners = r => [[r.x, r.y], [r.x + r.w, r.y], [r.x, r.y + r.h], [r.x + r.w, r.y + r.h]];
const skRectInZone = (r, zs) => (zs || SK.g.zones.flat()).some(z => skRectCorners(r).every(([x, y]) => skZoneIn(z, x, y)));
function skDepBld(u, bi) {
  const g = SK.g, q = skQ(u), t = g.ter[bi], base = {ok: false, x: t.x + t.w / 2, y: t.y + t.h / 2, enter: bi, d: 0};
  if (!(q.inf || q.type === "Walker") || q.sh || q.fly) return Object.assign(base, {why: "Only Infantry, Heavy Infantry and Walkers can deploy inside a building (never Vehicles)"});
  const occ = skBldOcc(bi);
  if (occ && occ.id !== u.id) return Object.assign(base, {why: `${occ.lbl} is already inside`});
  if (u.bases > skBCap(t)) return Object.assign(base, {why: `Too many bases: the building holds ${skBCap(t)}`});
  const zs = g.zones[u.side], cnt = zs.map(z => g.units.filter(e => e.side === u.side && e.id !== u.id && skAlive(e) && e.x >= 0 && skZoneIn(z, e.x, e.y)).length), mn = Math.min(...cnt);
  if (!skRectInZone(t, zs.filter((z, i) => cnt[i] === mn))) return Object.assign(base, {why: "The building must be wholly inside your deployment zone"});
  return Object.assign(base, {ok: true, why: ""});
}

const SK_SCN = {
  dz: ["Long table edges", "Short table edges", "Opposite corners", "All four corners"],
  ob: ["Five Dynamic objectives placed by the players", "Three Dynamic objectives, plus a Static one in each player's zone", "Static objective in the centre, then each player places a Static and a Dynamic one", "Three Static objectives in a line through the centre, then each player places a Dynamic one"],
  sc: ["Objectives: 3 VP each in Rounds 1-3, 5 VP from Round 4", "Objectives 3 VP; the side with the most Pin markers tests Nerve or loses 1 VP", "Objectives 3 VP; +3 VP for the most Unit Strength in each deployment zone", "Kill points (1, 2 or 3 VP per unit destroyed); objectives score from Round 3 (3 VP, inactive 1 VP)"],
  rs: ["No Reserves (Orbital and Subterranean units only)", "Up to half of each army in Reserve", "At least three units on the table, any others in Reserve", "Any number in Reserve, arriving from Round 3 (Orbital and Subterranean from Round 2)"]
};
const skPoly = z => z.k === "rect" ? [[z.x, z.y], [z.x + z.w, z.y], [z.x + z.w, z.y + z.h], [z.x, z.y + z.h]] : z.p;
function skZoneIn(z, x, y) {
  const P = skPoly(z);
  let s = 0;
  for (let i = 0; i < P.length; i++) {
    const [ax, ay] = P[i], [bx, by] = P[(i + 1) % P.length], c = (bx - ax) * (y - ay) - (by - ay) * (x - ax);
    if (Math.abs(c) > 1e-9) { if (s && Math.sign(c) !== s) return false; s = Math.sign(c); }
  }
  return true;
}
function skZoneEdgeD(z, x, y) { const P = skPoly(z); let m = 1e9; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; m = Math.min(m, skSegPt(a[0], a[1], b[0], b[1], x, y)); } return m; }
const skZoneD = (z, x, y) => skZoneIn(z, x, y) ? 0 : skZoneEdgeD(z, x, y);
const skWhollyIn = (z, x, y, R) => skZoneIn(z, x, y) && skZoneEdgeD(z, x, y) >= R - 0.01;
function skZoneC(z) { const P = skPoly(z); return {x: P.reduce((a, p) => a + p[0], 0) / P.length, y: P.reduce((a, p) => a + p[1], 0) / P.length}; }
function skZones(dz) {
  const W = SK_W, H = SK_H, R = (x, y, w, h) => ({k: "rect", x, y, w, h}), T = p => ({k: "tri", p}), fl = Math.random() < 0.5;
  const mx = z => z.k === "rect" ? R(W - z.x - z.w, z.y, z.w, z.h) : T(z.p.map(([x, y]) => [W - x, y]));
  let zs;
  if (dz === 2) zs = [[R(0, 0, 21, H)], [R(W - 21, 0, 21, H)]];
  else if (dz === 3) zs = [[T([[0, H], [42, H], [0, H - 30]])], [T([[W, 0], [W - 42, 0], [W, 30]])]];
  else if (dz === 4) zs = [[R(0, H - 12, 24, 12), R(W - 24, 0, 24, 12)], [R(0, 0, 24, 12), R(W - 24, H - 12, 24, 12)]];
  else return [[R(0, H - SK_DZ, W, SK_DZ)], [R(0, 0, W, SK_DZ)]];
  return dz >= 3 && fl ? zs.map(s => s.map(mx)) : zs;
}
function skObjName(o) { return `Objective ${o.n}${o.dyn ? (o.act ? " (Dynamic, active)" : " (Dynamic, inactive)") : " (Static)"}`; }
function skObjCheck(x, y, it, sp) {
  const g = SK.g, all = g.zones[0].concat(g.zones[1]), gap = sp || 9;
  if (g.ter.some(t => t.t === "block" && skIn(x, y, t, 0.3))) return {ok: false, why: "Not inside a building"};
  if (g.obj.some(o => Math.hypot(o.x - x, o.y - y) < gap)) return {ok: false, why: `At least ${gap}" from every other objective`};
  if (it.own) {
    if (!g.zones[it.side].some(z => skZoneIn(z, x, y))) return {ok: false, why: "Inside your own deployment zone"};
    if (x < 6 || y < 6 || x > SK_W - 6 || y > SK_H - 6) return {ok: false, why: "At least 6\" from the table edges"};
    return {ok: true};
  }
  if (x < 9 || y < 9 || x > SK_W - 9 || y > SK_H - 9) return {ok: false, why: "At least 9\" from the table edges"};
  if (all.some(z => skZoneD(z, x, y) < 6)) return {ok: false, why: "Outside the deployment zones and at least 6\" from them"};
  return {ok: true};
}
function skAddObj(x, y, it) {
  const g = SK.g, o = {x, y, n: g.obj.length + 1, dyn: !!it.dyn};
  if (o.dyn) { const r = skD8(); o.act = r <= 4; if (g.scn.ob === 1 && g.obj.filter(z => z.dyn).length === 4 && !g.obj.some(z => z.dyn && z.act)) o.act = true; }
  g.obj.push(o);
  if (it.side != null) skLog(`${it.side === 0 ? "You place" : "The AI places"} ${skObjName(o)}.`, it.side);
  return o;
}
function skAIObj(it) {
  const g = SK.g, mine = g.zones[it.side], theirs = g.zones[1 - it.side];
  for (const sp of [9, 6, 3]) {
    let best = null, bs = -1e9;
    for (let x = 6; x <= SK_W - 6; x += 1) for (let y = 6; y <= SK_H - 6; y += 1) {
      if (!skObjCheck(x, y, it, sp).ok) continue;
      const s = Math.min(...theirs.map(z => skZoneD(z, x, y))) - Math.min(...mine.map(z => skZoneD(z, x, y))) * (it.own ? -0.2 : 1) + Math.random() * 4;
      if (s > bs) { bs = s; best = {x, y}; }
    }
    if (best) { skAddObj(best.x, best.y, it); return; }
  }
  skLog(`No legal place was found for one ${it.dyn ? "Dynamic" : "Static"} objective, so it is left out.`, it.side);
}
function skScenario() {
  const g = SK.g, st = SK.setup || {}, sc = {}, txt = [];
  [["dz", "Deployment"], ["ob", "Objectives"], ["sc", "Scoring"], ["rs", "Reserves"]].forEach(([k, lab]) => {
    const pick = st[k] != null && st[k] !== "r" ? +st[k] : 0, r = pick ? 0 : skD8();
    sc[k] = pick || Math.ceil(r / 2);
    txt.push(`${lab}: ${SK_SCN[k][sc[k] - 1]}${r ? ` (rolled ${r})` : ""}`);
  });
  g.scn = sc; g.scnTxt = txt;
  g.zones = skZones(sc.dz);
  g.rsvMode = sc.rs - 1;
  const C = {x: SK_W / 2, y: SK_H / 2};
  if (sc.ob === 3) skAddObj(C.x, C.y, {});
  if (sc.ob === 4) { skAddObj(C.x, C.y, {}); if (Math.random() < 0.5) { skAddObj(C.x - 12, C.y, {}); skAddObj(C.x + 12, C.y, {}); } else { skAddObj(C.x, C.y - 12, {}); skAddObj(C.x, C.y + 12, {}); } }
  const a = skD8() <= 4 ? 0 : 1, b = 1 - a, q = [];
  if (sc.ob === 1) [a, b, a, b, a].forEach(s => q.push({side: s, dyn: true}));
  if (sc.ob === 2) { [a, b, a].forEach(s => q.push({side: s, dyn: true})); q.push({side: a, own: true}, {side: b, own: true}); }
  if (sc.ob === 3) q.push({side: a}, {side: b}, {side: a, dyn: true}, {side: b, dyn: true});
  if (sc.ob === 4) q.push({side: a, dyn: true}, {side: b, dyn: true});
  g.oq = q;
}
function skObjNext() {
  const g = SK.g;
  while (g.oq.length && (skAI(g.oq[0].side))) skAIObj(g.oq.shift());
  SK.sel = null; SK.pv = null;
  if (g.oq.length) { g.phase = "objs"; skSave(); skRender(); return; }
  skBeginDeploy();
}
function skObjGo() {
  SK.pv = null;
  skObjNext();
  if (SK.g.phase === "deploy" && !skPending(0, () => { skSave(); skRender(); })) { SK.rq = []; SK.rqSum = null; skRender(); }
}
function skBeginDeploy() {
  const g = SK.g;
  g.phase = "deploy";
  const iv = [0, 1].map(s => { const n = +(skStr(s).intel || 0); if (!n) return ""; const r = []; for (let i = 0; i < n; i++) r.push(skD8()); const k = r.filter(v => v >= 5).length; g.vp[s] += k; return `${s === 0 ? "Your" : "The AI's"} Covert Intel (${n} chance${n > 1 ? "s" : ""}) [${r.join(" ")}]: +${k} VP`; }).filter(Boolean);
  if (iv.length) skLog(iv.join(". ") + ".");
  g.advR = [0, 1].map(s => Object.values(skStr(s).recon || {}).some(n => n > 0));
  const ad = [0, 1].map(s => { const r = skStr(s).recon || {}; return ["Black", "Orange", "Green"].filter(c => r[c]).map(c => r[c] + " " + c).join(", "); });
  if (ad[0] || ad[1]) skLog(`Advanced Reconnaissance adds Command dice to the Recon Roll: ${ad[0] ? "you " + ad[0] : ""}${ad[0] && ad[1] ? "; " : ""}${ad[1] ? "the AI " + ad[1] : ""}.`);
  let r0, r1, rr;
  do { rr = [skRecon(0), skRecon(1)]; r0 = rr[0].t; r1 = rr[1].t; } while (r0 === r1);
  SK.rq = rr.map((x, sd) => ({lab: sd ? "Recon Roll: the AI's Command dice" : "Recon Roll: your Command dice", who: sd, res: `${sd ? "AI" : "You"}: ${x.t}`, dice: x.r.map(d => ({kind: "cmd", color: d.c, face: d.i, v: d.v, hit: (sd === 0) === (r0 > r1)}))}));
  SK.rqSum = {t: r0 > r1 ? "You win the Recon Roll" : "The AI wins the Recon Roll", s: `You ${r0}, the AI ${r1}. The winner deploys first.`};
  g.recon = [r0, r1];
  g.dfirst = r0 > r1 ? 0 : 1;
  skLog(`Recon Roll (Command dice): you ${r0}, AI ${r1}. ${g.dfirst === 0 ? "You win, choose" : "The AI wins, chooses"} the deployment zone and deploy${g.dfirst === 0 ? "" : "s"} first. Players alternate placing one unit at a time; HQ units go last, all together.${g.zones[0].length > 1 ? " Each side alternates between its two zones." : ""}`);
  if (!skAI(g.dfirst)) { g.step = "zone"; SK.sel = null; SK.pv = null; SK.info = null; skSave(); return; }
  skZonePick(g.dfirst, skAIZoneSwap(g.dfirst));
}
function skZoneFlip(x, y) { return SK.g.scn.dz === 4 ? [SK_W - x, y] : [SK_W - x, SK_H - y]; }
function skZoneSwap() {
  const g = SK.g, fx = g.scn.dz === 4;
  g.ter.forEach(t => { t.x = SK_W - t.x - t.w; if (!fx) t.y = SK_H - t.y - t.h; });
  g.obj.forEach(o => { [o.x, o.y] = skZoneFlip(o.x, o.y); });
}
function skAIZoneSwap(side) {
  const g = SK.g, me = g.zones[side], op = g.zones[1 - side], d = (zs, x, y) => Math.min(...zs.map(z => skZoneD(z, x, y)));
  let s = 0;
  g.obj.forEach(o => { s += d(op, o.x, o.y) - d(me, o.x, o.y); });
  g.ter.forEach(t => { if (t.t === "crater") return; const cx = t.x + t.w / 2, cy = t.y + t.h / 2, [fx, fy] = skZoneFlip(cx, cy); s += (d(me, cx, cy) < 8 ? 1 : 0) - (d(me, fx, fy) < 8 ? 1 : 0); });
  return s + (Math.random() - 0.5) < 0;
}
function skZonePick(side, swap) {
  const g = SK.g;
  g.step = "";
  if (swap) skZoneSwap();
  skLog(side === 0 ? (swap ? "You take the other deployment zone: the map is flipped, so your zone is still shown in blue." : "You keep the blue deployment zone.") : (swap ? "The AI takes the other deployment zone: the map is flipped, so your zone is still shown in blue." : "The AI keeps its red deployment zone."), side);
  if (skAI(1)) skAIReserve(1);
  g.depS = pcP(g) ? g.dfirst : 0;
  if (g.dfirst === 1 && skAI(1)) skAIDeployTurn();
  SK.sel = (skDeployable(g.depS)[0] || {}).id || null; SK.pv = null; SK.info = null;
  skSave();
}
function skDeployZoneOK(u, x, y, R) {
  const g = SK.g, zs = g.zones[u.side];
  const cnt = zs.map(z => g.units.filter(e => e.side === u.side && e.id !== u.id && skAlive(e) && e.x >= 0 && skZoneIn(z, e.x, e.y)).length), mn = Math.min(...cnt);
  return zs.some((z, i) => cnt[i] === mn && skWhollyIn(z, x, y, R));
}
function skDead(u) { if (u.deadR == null) u.deadR = SK.g.round; }
function skKillVP(u) { const q = skQ(u); return q.sh ? 3 : q.cmd ? 2 : q.type === "Infantry" || q.type === "Bike" ? 1 : 2; }
function skScoreRound(info) {
  const g = SK.g, sc = g.scn.sc, rd = g.round, claims = skClaims(), got = [0, 0];
  const val = o => { const on = !o.dyn || o.act; return sc === 1 ? (on ? (rd <= 3 ? 3 : 5) : 0) : sc === 4 ? (rd >= 3 ? (on ? 3 : 1) : 0) : (on ? 3 : 0); };
  g.tahC = g.obj.map(() => -1);
  claims.forEach((c, i) => { if (c >= 0) { const v = val(g.obj[i]); g.vp[c] += v; got[c] += v; if (v > 0 && g.obj[i].dyn) g.tahC[i] = c; } });
  info.push(`Objectives: ${g.obj.map((o, i) => `${o.n}${o.dyn ? (o.act ? " active" : " inactive") : ""} ${claims[i] < 0 ? "nobody" : SK_SIDE[claims[i]] + " +" + val(o)}`).join(", ")}. You +${got[0]}, AI +${got[1]}.`);
  if (sc === 2) {
    const pins = [0, 1].map(s => g.units.filter(u => u.side === s && skAlive(u) && u.pin).length);
    if (pins[0] !== pins[1]) {
      const s = pins[0] > pins[1] ? 0 : 1, nerve = parseInt(FAC[g.fids[s]].nerve) || 5, r = skD8(), ok = r >= nerve;
      if (!ok && g.vp[s] > 0) g.vp[s]--;
      info.push(`${SK_SIDE[s]} ${s === 0 ? "have" : "has"} the most Pin markers (${pins[s]} to ${pins[1 - s]}): Nerve test ${nerve}+ [${r}] ${ok ? "passed" : "failed, -1 VP"}`);
    } else info.push(`Pin markers tied (${pins[0]} each): no Nerve test`);
  }
  if (sc === 3) {
    const parts = [];
    g.zones.forEach((zs, zi) => zs.forEach((z, k) => {
      const us = [0, 1].map(s => g.units.filter(u => u.side === s && skAlive(u) && skWhollyIn(z, u.x, u.y, skR(u))).reduce((a, u) => a + skUS(u), 0));
      const w = us[0] > us[1] ? 0 : us[1] > us[0] ? 1 : -1;
      if (w >= 0) g.vp[w] += 3;
      parts.push(`${zi === 0 ? "your" : "the AI's"} zone${zs.length > 1 ? " " + (k + 1) : ""} US ${us[0]}-${us[1]} ${w < 0 ? "nobody" : SK_SIDE[w] + " +3"}`);
    }));
    info.push(`Deployment zones: ${parts.join(", ")}`);
  }
  if (sc === 4) {
    const k = [0, 0], who = [[], []];
    g.units.forEach(u => { if (u.deadR === rd) { const v = skKillVP(u); k[1 - u.side] += v; who[1 - u.side].push(u.lbl); } });
    g.vp[0] += k[0]; g.vp[1] += k[1];
    info.push(`Kill points: you +${k[0]}${who[0].length ? " (" + who[0].join(", ") + ")" : ""}, AI +${k[1]}${who[1].length ? " (" + who[1].join(", ") + ")" : ""}`);
  }
}
function skSurrender() {
  const g = SK.g;
  if (!g || g.phase === "over") return;
  clearTimeout(SK.timer);
  if (SK.fe) skFreeCancel();
  SK.run = null; SK.rq = []; SK.rqSum = null; SK.sel = null; SK.pv = null; SK.view = null;
  SK.busy = false; const me = skMe(); g.surr = me; g.step = ""; g.phase = "over";
  skLog(me ? `The AI surrenders in Round ${g.round || 0}. You win.` : `You surrender in Round ${g.round || 0}. The AI wins.`, me);
  skSave(); skRender();
}
function skWinner() {
  const g = SK.g;
  if (g.surr === 0 || g.surr === 1) return 1 - g.surr;
  if (g.vp[0] !== g.vp[1]) return g.vp[0] > g.vp[1] ? 0 : 1;
  const us = [0, 1].map(s => g.units.filter(u => u.side === s && skAlive(u)).reduce((a, u) => a + skUS(u), 0));
  g.tb = us;
  return us[0] > us[1] ? 0 : us[1] > us[0] ? 1 : -1;
}

function skDeployOne(u) {
  const g = SK.g, side = u.side, q = skQ(u), R = skR(u), back = q.ranged && q.maxR >= 18;
  const ec = g.zones[1 - side].map(skZoneC), zs = g.zones[side];
  const own = g.units.filter(e => e.side === side && e.id !== u.id && skAlive(e) && e.x >= 0);
  let best = null, bs = -1e9;
  zs.forEach(z => {
    const P = skPoly(z), xs = P.map(p => p[0]), ys = P.map(p => p[1]);
    for (let x = Math.min(...xs) + R; x <= Math.max(...xs) - R; x += 1.5) for (let y = Math.min(...ys) + R; y <= Math.max(...ys) - R; y += 1.5) {
      if (!skMoveCheck(u, x, y, {deploy: true}).ok) continue;
      const de = Math.min(...ec.map(c => Math.hypot(c.x - x, c.y - y))), dob = g.obj.length ? Math.min(...g.obj.map(o => Math.hypot(o.x - x, o.y - y))) : 0;
      let s = (back ? de : -de) * 0.5 - dob * (back ? 0.05 : 0.3) + Math.random() * 2;
      own.forEach(e => { const d = Math.hypot(e.x - x, e.y - y) - skR(e) - R; if (d < 3) s -= (3 - d) * 2; });
      if (s > bs) { bs = s; best = {x, y}; }
    }
  });
  g.ter.forEach((t, bi) => {
    if (t.t !== "block" || !skDepBld(u, bi).ok) return;
    const x = t.x + t.w / 2, y = t.y + t.h / 2, de = Math.min(...ec.map(c => Math.hypot(c.x - x, c.y - y))), dob = g.obj.length ? Math.min(...g.obj.map(o => Math.hypot(o.x - x, o.y - y))) : 0;
    const s = (back ? de : -de) * 0.5 - dob * (back ? 0.05 : 0.3) + 3 + Math.random() * 2;
    if (s > bs) { bs = s; best = {x, y}; }
  });
  const c = best || skZoneC(zs[0]);
  u.x = c.x; u.y = c.y;
}

const skOff = s => SK.g.units.filter(u => u.side === s && u.x < 0 && u.bases > 0);

function skDeployable(side) {
  const off = skOff(side), non = off.filter(u => !u.hq);
  return non.length ? non : off;
}

function skAIDeployTurn() {
  const g = SK.g, av = skDeployable(1);
  if (!av.length) return;
  const q = u => skQ(u).ranged && skQ(u).maxR >= 18 ? 1 : 0;
  const list = av[0].hq ? av : [av.slice().sort((x, y) => q(x) - q(y))[0]];
  list.forEach(u => { skDeployOne(u); skLog(`The AI deploys ${u.lbl} ${u.p.n}${u.hq ? " (HQ, deployed last)" : ""}.`, 1); });
}

function skDepPass(s) { const g = SK.g; g.depS = skOff(1 - s).length ? 1 - s : s; }
function skPlaced(u) {
  const g = SK.g, s = u.side;
  g.dlast = u.id;
  skLog(`${s ? "The AI deploys" : "You deploy"} ${u.lbl} ${u.p.n}${u.hq ? " (HQ)" : ""}.`, s);
  const more = skOff(s);
  if (!(u.hq && more.some(x => x.hq) && !more.some(x => !x.hq))) {
    if (pcP(g)) skDepPass(s);
    else if (more.length) skAIDeployTurn();
    else while (skOff(1).length) skAIDeployTurn();
  }
  SK.sel = (skDeployable(g.depS || 0)[0] || {}).id || null;
  SK.pv = null;
  skSave();
  skRender();
}

function skDeployAll() {
  const g = SK.g, me = skMe();
  if (pcP(g)) {
    for (let u; (u = skDeployable(me)[0]);) { skDeployOne(u); g.dlast = u.id; skLog(`${u.lbl} ${u.p.n} is placed automatically.`, me); }
    skDepPass(me);
    SK.sel = (skDeployable(g.depS)[0] || {}).id || null;
    return;
  }
  if (g.step === "zone") skZonePick(0, false);
  if (g.auto && !g.rsv0) { g.rsv0 = true; skAIReserve(0); }
  while (skOff(0).length || skOff(1).length) {
    const av = skDeployable(0);
    (av.length && av[0].hq ? av : av.slice(0, 1)).forEach(u => { skDeployOne(u); g.dlast = u.id; skLog(`${u.lbl} ${u.p.n} is placed for you.`, 0); });
    skAIDeployTurn();
  }
}

function skStr(side) { const g = SK.g; return (g.strat && g.strat[side]) || {}; }
function skBombOK(u) {
  const g = SK.g;
  return !!(skStr(u.side).bombard && !(g.stU && g.stU[u.side].bombard) && g.round >= 2 && skQ(u).cmd && u.tok.includes("O") && g.phase === "overwatch" && !u.eng.length);
}
function skInitB(s) {
  const g = SK.g, b = [];
  if (g.round !== 1) return {v: 0, t: ""};
  let v = 0;
  if (g.fids[s] === "asterians") { v += 1; b.push("The Sight +1"); }
  if (skStr(s).quick && (skAI(s) || g["qt" + s])) { v += 2; b.push("Quick Thinking stratagem +2"); }
  if (g.advR && g.advR[s] && g.dfirst === s) { v += 1; b.push("Advanced Reconnaissance +1"); }
  return {v, t: b.join(", ")};
}
function skTahNext() { const g = SK.g, q = (g.tahQ || []).shift(); g.tahOpts = q ? q.o : null; g.tahS = q ? q.s : 0; }
function skNextRound() { const g = SK.g; if (pcP(g) && g.tahOpts) { skTahNext(); skSave(); skRender(); } else skStartRound(); }
function skTahUse(side, i) {
  const g = SK.g, o = g.obj[i], r = skD8(), ok = r >= 5;
  g.stU[side].hold = 1;
  if (ok) o.act = true;
  g.tahOpts = null;
  const t = `${side === 0 ? "You use" : "The AI uses"} Take and Hold on Objective ${o.n} [${r}]: ${ok ? "it starts the next round Active" : "no effect"}`;
  (g.endInfo || []).push(t);
  if (!skAI(side)) skLog(t + ".", side);
}
function skRecon(side) {
  const dice = ["Black", "Black", "Black"], ar = skStr(side).recon || {};
  SK.g.units.forEach(u => { if (u.side === side && skQ(u).cmd) dice.push(...skQ(u).tac); });
  ["Black", "Orange", "Green"].forEach(c => { for (let i = 0; i < (ar[c] || 0); i++) dice.push(c); });
  const r = dice.map(c => { const i = skD(6) - 1; return {c, i, v: SK_CDIE[c][i]}; });
  return {t: r.reduce((x, y) => x + y.v, 0), r};
}

function skNew(pl, ol, pnp) {
  SK.cache = {}; SK.seen = null; SK.view = null; SK.fe = null; SK.busy = false;
  const g = {v: 1, pnp: pnp || null, round: 0, phase: "deploy", step: "", turn: 0, init: 0, prevInit: -1, first: 0, cp: [0, 0], vp: [0, 0], lost: [0, 0],
    fids: [pl.faction, ol.faction], names: [pl.name, ol.name], units: [], ter: [], obj: [], log: [], fx: [], fought: [], acts: [0, 0], kgArm: false, kgUsed: false,
    fo: [true, true], ai: [1, SK_DIF[skDifKey()][3]], err: [0, SK_DIF[skDifKey()][1]], dif: skDifKey(), eSeed: Math.floor(Math.random() * 1e9), actN: 0, soAt: [-1, -1], soArm: null, wiped: null, consol: [], pile: [], pileAI: [], pileM: null, after: -1, endInfo: null, ptok: {}, last6: null, fast: false};
  g.strat = [JSON.parse(JSON.stringify(pl.strat || {})), JSON.parse(JSON.stringify(ol.strat || {}))]; g.stU = [{}, {}];
  SK.g = g; SK.meas = null;
  skScenario();
  g.ter = skTerrain();
  g.units = skArmy(pl, 0).concat(skArmy(ol, 1));
  skLog(`Battle set up: ${pl.name} (${FAC[pl.faction].n}) against the AI's ${ol.name} (${FAC[ol.faction].n}). Scenario: ${g.scnTxt.join("; ")}.${g.ter.some(t => t.sec != null) ? " Large buildings are split into sections: each section is its own building with its own Capacity; a unit can Advance or Sprint into the next section, and assault or shoot an enemy in it." : ""}`);
  skObjNext();
}

function skSave() { if (SK.nosave) return; try { localStorage.setItem(SK_LS, JSON.stringify(SK.g)); } catch (e) {} }
function skLoadSaved() { try { const g = JSON.parse(localStorage.getItem(SK_LS) || "null"); return g && g.v === 1 && g.units ? g : null; } catch (e) { return null; } }

function skFixLoaded(g) {
  if (g.phase === "combat") g.phase = "shoot";
  if (!g.soAt) { g.soAt = [-1, -1]; g.actN = 0; }
  return g;
}

function skExport() {
  const g = SK.g;
  if (!g) return;
  const data = {kind: "mantic-portal-play-ai", savedAt: new Date().toISOString(), game: g};
  const slug = t => String(t).replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").slice(0, 30);
  const name = `warpath-match-${slug(g.names[0])}-vs-${slug(g.names[1])}-${g.phase === "over" ? "final" : "round-" + g.round}.json`;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], {type: "application/json"}));
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  skLog(`Match saved to ${name}.`, 0);
  skSave(); skRender();
  toast("Match saved as " + name);
}

function skImport(file) {
  if (!file) return;
  const rd = new FileReader();
  rd.onload = () => {
    let g = null;
    try { const d = JSON.parse(rd.result); g = d && d.kind === "mantic-portal-play-ai" ? d.game : d; } catch (e) {}
    if (!g || g.v !== 1 || !Array.isArray(g.units) || !Array.isArray(g.names) || !g.fids || g.fids.some(f => !FAC[f])) { toast("That file is not a saved Play match"); return; }
    pcNetDrop(SK);
    clearTimeout(SK.timer);
    SK.run = null; SK.rq = []; SK.rqSum = null; SK.sel = null; SK.pv = null; SK.meas = null; SK.saved = null;
    SK.g = skFixLoaded(g); SK.cache = {}; SK.seen = null; SK.view = null; SK.fe = null; SK.busy = false;
    skLog(`Match loaded from ${file.name}.`, 0);
    toast("Match loaded");
    skKick();
  };
  rd.readAsText(file);
}

function skCmdDice(side) {
  const g = SK.g;
  const dice = ["Black", "Black", "Black"];
  let rr = 0;
  g.units.forEach(u => { if (u.side === side && skAlive(u)) { dice.push(...skQ(u).tac); if (skQ(u).cmd) rr++; } });
  const faces = dice.map(c => SK_CDIE[c][skD(6) - 1]);
  const used = [];
  for (let i = 0; i < rr; i++) {
    let wi = -1, best = 99;
    faces.forEach((f, j) => { const avg = SK_CDIE[dice[j]].reduce((a, b) => a + b, 0) / 6; if (!used.includes(j) && f < avg && f - avg < best) { best = f - avg; wi = j; } });
    if (wi < 0) break;
    faces[wi] = SK_CDIE[dice[wi]][skD(6) - 1];
    used.push(wi);
  }
  const tot = faces.reduce((a, b) => a + b, 0);
  return {tot, txt: dice.map((c, i) => c[0] + faces[i]).join(" ") + (used.length ? ` (${used.length} re-rolled)` : "")};
}

function skMandatory(u) {
  if (u.eng.length) return u.pin ? [] : ["C"];
  if (u.pin) return ["A"];
  if (skQ(u).cmd) return ["S", "O"];
  return null;
}

function skScoutStart() {
  const g = SK.g;
  const sc = u => skAlive(u) && (u.p.k || []).includes("Scout");
  g.sc = {st: 0, left: [0, 1].map(s => g.units.filter(u => u.side === s && sc(u)).map(u => u.id)), sight: [0, 1].map(s => g.fids[s] === "asterians" ? g.units.filter(u => u.side === s && skQ(u).cmd).length : 0), moved: [], turn: g.dfirst};
  if (!skScoutOpts(0).length && !skScoutOpts(1).length && !g.sc.sight[0] && !g.sc.sight[1]) { g.sc = null; skStartRound(); return; }
  g.phase = "scout";
  skLog(`Scout moves: units with Scout move up to their Sprint speed, one at a time, starting with the Recon Roll winner.${g.sc.sight[0] || g.sc.sight[1] ? " Then The Sight: Asterians make one more Scout move with any unit for each Command unit." : ""}`);
  skScoutNext();
}

function skScoutOpts(s) {
  const g = SK.g, c = g.sc;
  if (!c) return [];
  if (c.st === 0) return c.left[s].map(skUnit).filter(u => u && skAlive(u) && u.x >= 0 && !skHeld(u) && !c.moved.includes(u.id));
  if (c.sight[s] < 1) return [];
  return g.units.filter(u => u.side === s && skAlive(u) && u.x >= 0 && !skHeld(u) && !c.moved.includes(u.id) && skQ(u).spr > 0);
}

function skScoutNext() {
  const g = SK.g, c = g.sc;
  for (let k = 0; k < 300; k++) {
    if (!skScoutOpts(0).length && !skScoutOpts(1).length) {
      if (c.st === 0) { c.st = 1; c.turn = g.dfirst; continue; }
      g.sc = null; SK.sel = null; SK.pv = null; skStartRound(); return;
    }
    if (!skScoutOpts(c.turn).length) c.turn = 1 - c.turn;
    const s = c.turn;
    if (skAI(s)) { skAIScout(s); c.turn = 1 - s; continue; }
    SK.sel = null; SK.pv = null; skSave(); skRender(); return;
  }
}

function skAIScout(s) {
  const c = SK.g.sc;
  let best = null;
  skScoutOpts(s).forEach(u => { const p = skAIMovePlan(u, false, {max: skQ(u).spr, after: "none"}); if (p.k === "move" && (!best || p.gain > best.p.gain)) best = {u, p}; });
  if (!best || best.p.gain <= 2) { if (c.st === 0) c.left[s] = []; else c.sight[s] = 0; return; }
  skScoutDo(best.u, best.p.x, best.p.y);
}

function skScoutDo(u, x, y) {
  const g = SK.g, c = g.sc, d = Math.hypot(x - u.x, y - u.y);
  c.moved.push(u.id);
  if (c.st === 0) c.left[u.side] = c.left[u.side].filter(id => id !== u.id); else c.sight[u.side]--;
  g.fx = [{k: "move", x1: u.x, y1: u.y, x2: x, y2: y, s: u.side}];
  u.x = x; u.y = y;
  skLog(`${c.st ? "The Sight: " : ""}${u.lbl} makes a Scout move of ${d.toFixed(1)}".`, u.side);
}

function skScoutSkip() { const g = SK.g, me = skMe(); if (g.sc.st === 0) g.sc.left[me] = []; else g.sc.sight[me] = 0; g.sc.turn = 1 - me; skScoutNext(); }
function skScoutHtml() {
  const g = SK.g, c = g.sc, o = skScoutOpts(skMe()), sel = SK.sel ? skUnit(SK.sel) : null;
  return `<b class="sk-flbl">${c.st ? "The Sight (Asterians)" : "Scout moves"}: ${sel && o.includes(sel) ? `tap where ${esc(sel.lbl)} moves (up to ${skQ(sel).spr}")` : `tap one of your units (${o.map(u => esc(u.lbl)).join(", ")}), then tap where it moves`}</b><button class="tbtn" data-sk="scskip">${c.st ? "Skip my Sight moves" : "Skip my Scout moves"}</button>`;
}

function skStartRound() {
  const g = SK.g;
  g.round++;
  g.phase = "tokens"; g.step = ""; g.fought = []; g.fx = []; SK.rq = [];
  SK.sel = null; SK.pv = null;
  const lines = [0, 1].map(s => { const c = skCmdDice(s); g.cp[s] = c.tot; return `${SK_SIDE[s]}: ${c.txt} = ${c.tot} CP`; });
  skLog(`Round ${g.round}. Command dice: ${lines.join("; ")}.`);
  g.ptok = {}; g.tkS = 0;
  g.units.forEach(u => { u.tok = []; u.pwl = null; });
  g.units.filter(u => skHum(u.side) && ((skAlive(u) && !skMandatory(u)) || skRsvTok(u))).forEach(u => { g.ptok[u.id] = "A"; });
  g.aitok = {};
  g.units.filter(u => !skHum(u.side) && ((skAlive(u) && !skMandatory(u)) || skRsvTok(u))).forEach(u => { g.aitok[u.id] = skAITokenE(u); });
  skSave();
  skRender();
}

function skRsvTok(u) { return skHeld(u) && u.rsv && SK.g.round >= skHeldRound(u); }

function skReveal() {
  const g = SK.g;
  g.units.forEach(u => {
    if (!skAlive(u)) return;
    const m = skMandatory(u);
    u.tok = m ? m.slice() : [skHum(u.side) ? (g.ptok[u.id] || "C") : (g.aitok[u.id] || "C")];
    if (u.tok[0] === "H") { u.tok = ["C"]; u.hovR = g.round; skLog(`${u.lbl} keeps hovering this round (Combat token).`, u.side); }
  });
  g.units.forEach(u => {
    if (!skHeld(u) || !u.rsv) return;
    const t = skRsvTok(u) ? (skHum(u.side) ? g.ptok[u.id] : g.aitok[u.id]) : "";
    u.tok = t === "S" || t === "A" ? [t] : [];
  });
  g.units.forEach(u => {
    if (!skHeld(u) || u.rsv) return;
    const tr = skUnit(u.in), t = tr && (skAlive(tr) || skHeld(tr)) ? tr.tok.find(x => x === "S" || x === "A") : null;
    u.tok = t ? [u.pin && t === "S" ? "A" : t] : [];
  });
  const cnt = s => { const c = {S: 0, A: 0, O: 0, C: 0}; g.units.forEach(u => { if (u.side === s && skAlive(u)) u.tok.forEach(t => { c[t[0]]++; }); }); return Object.keys(c).filter(k => c[k]).map(k => c[k] + " " + SK_TOKN[k]).join(", "); };
  let a, b;
  const sb = s => skInitB(s).v;
  do { a = skD8() + sb(0); b = skD8() + sb(1); } while (a === b && g.round === 1);
  const prev = g.init;
  g.init = a > b ? 0 : b > a ? 1 : 1 - prev;
  g.iroll = [a, b];
  const itxt = `${g.init === 0 ? "You have" : "The AI has"} the Initiative${a === b ? " (tie: it passes to the other side)" : ""}`;
  skLog(`Tokens revealed. You: ${cnt(0) || "none"}. AI: ${cnt(1) || "none"}. Initiative roll: you ${a}, AI ${b}${sb(0) || sb(1) ? ` (${[0, 1].filter(s => sb(s)).map(s => (s === 0 ? "you: " : "AI: ") + skInitB(s).t).join("; ")})` : ""}. ${itxt}.`);
  SK.rq = [{lab: "Initiative roll: you (blue) and the AI (red)", split: 1, pair: [[a - sb(0), a >= b, 0], [b - sb(1), b >= a, 1]]}];
  SK.rqSum = {t: itxt, s: `You rolled ${a}, the AI rolled ${b}`};
  if (skPending(0, skCunStart)) return;
  SK.rq = []; SK.rqSum = null;
  toast(pcNar(g, `Initiative: you ${a}, AI ${b}. ${itxt}.`));
  skCunStart();
}

function skTokDone() {
  const g = SK.g;
  if (pcP(g) && !g.tkS) { g.tkS = 1; SK.sel = null; SK.info = null; skSave(); skRender(); return; }
  skReveal();
}
function skCunSkip() { const g = SK.g, me = skMe(); g.step = ""; g.cun.pass[me] = true; g.cun.turn = 1 - me; SK.sel = null; skCunNext(); }
function skCunUnits(s) { const g = SK.g; return g.units.filter(c => c.side === s && skAlive(c) && c.x >= 0 && skQ(c).cun && !g.cun.used.includes(c.id)); }
function skCunBy(u) { return skCunUnits(u.side).find(c => skGap(c, u) <= skQ(c).cr) || null; }
function skCunTargets(s) {
  const g = SK.g;
  if (!g.cun || !skCunUnits(s).length) return [];
  return g.units.filter(u => u.side === s && skAlive(u) && u.x >= 0 && !u.eng.length && !skQ(u).cmd && u.tok.length === 1 && !g.cun.done.includes(u.id) && skCunBy(u));
}
function skCunStart() {
  const g = SK.g;
  g.cun = {used: [], done: [], turn: 1 - g.init, pass: [false, false]};
  if (!skCunTargets(0).length && !skCunTargets(1).length) { g.cun = null; skBeginPhase("move"); return; }
  skCunNext();
}
function skCunNext() {
  const g = SK.g, c = g.cun;
  let n = 0;
  while (!(c.pass[0] && c.pass[1]) && n++ < 60) {
    const s = c.turn;
    if (c.pass[s] || !skCunTargets(s).length) { c.pass[s] = true; c.turn = 1 - s; continue; }
    if (skAI(s)) { if (!skAICun(s)) c.pass[s] = true; c.turn = 1 - s; continue; }
    g.step = "cunning"; SK.sel = null; SK.pv = null; skSave(); skRender(); return;
  }
  g.step = ""; g.cun = null; SK.sel = null; SK.pv = null;
  skBeginPhase("move");
}
function skCunDo(u, tk) {
  const g = SK.g, c = skCunBy(u);
  if (!c) return false;
  g.cun.used.push(c.id); g.cun.done.push(u.id);
  const old = u.tok[0];
  u.tok = [tk];
  skLog(`Cunning (${c.lbl}): ${u.lbl} changes its token from ${SK_TOKN[old] || "none"} to ${SK_TOKN[tk]}.`, u.side);
  return true;
}
function skAICun(s) {
  const cand = skCunTargets(s).map(u => ({u, t: skAIToken(u)})).filter(x => x.t !== x.u.tok[0] && !(skQ(x.u).fly && x.t === "O")).sort((a, b) => skVal(b.u) - skVal(a.u));
  return cand.length ? skCunDo(cand[0].u, cand[0].t) : false;
}
function skCunHtml() {
  const g = SK.g, ts = skCunTargets(skMe()), sel = SK.sel ? skUnit(SK.sel) : null;
  const names = skCunUnits(skMe()).map(c => esc(c.lbl)).join(", ");
  if (sel && ts.includes(sel)) return `<b class="sk-flbl">Cunning: ${esc(sel.lbl)} has ${SK_TOKN[sel.tok[0]]}${sel.pin ? " (pinned)" : ""}. Change it to</b>${["S", "A", "O"].filter(t => t !== sel.tok[0] && !(skQ(sel).fly && t === "O")).map(t => `<button class="sk-tb t${t}" data-skcun="${sel.id}:${t}">${SK_TOKN[t]}</button>`).join("")}<button class="tbtn" data-sk="unsel">✕</button>`;
  return `<b class="sk-flbl">Cunning (${names}): you may change the token of one of your units inside Command Radius. Tap one of: ${ts.map(u => esc(u.lbl)).join(", ")}</b><button class="tbtn" data-sk="cunskip">Keep my tokens</button>`;
}

function skPhN(ph) { return SK.g && SK.g.mixed && ph === "shoot" ? "Combat Phase" : SK_PH0[ph]; }

function skFightsNow(u) { const g = SK.g; return g.phase === "fight" || (g.mixed && g.phase === "shoot" && (u.eng.length > 0 || skBAP(u))); }

function skElig(side) {
  const g = SK.g, ph = g.phase;
  return g.units.filter(u => u.side === side && (skAlive(u) || (ph === "move" && skHeldCan(u))) && (
    ph === "move" ? u.tok.some(t => t === "S" || t === "A" || (t === "O" && skCAT(u))) :
    ph === "overwatch" ? u.tok.includes("O") && !u.eng.length :
    ph === "shoot" ? u.tok.some(t => t === "C" || t === "C1") && ((!u.eng.length && !skBAP(u)) || g.mixed) :
    ph === "fight" ? u.tok.some(t => t === "C" || t === "C1") && (u.eng.length > 0 || skBAP(u)) : false));
}

function skBeginPhase(ph) {
  const g = SK.g;
  g.phase = ph; g.acts = [0, 0]; g.kgArm = false; g.kgUsed = false; g.step = "";
  SK.sel = null; SK.pv = null;
  if (ph === "overwatch" || ph === "shoot") [0, 1].forEach(sd => {
    const ow = ph === "overwatch", nr = g.units.filter(u => u.side === sd && skAlive(u) && !u.eng.length && !skQ(u).ranged && (ow ? u.tok.includes("O") && !skBombOK(u) : u.tok.some(x => x === "C" || x === "C1") && !skBAP(u)));
    nr.forEach(u => { if (ow) { u.tok = u.tok.filter(x => x !== "O"); if (!u.tok.includes("C")) u.tok.push("C"); } else u.tok = u.tok.filter(x => x !== "C" && x !== "C1"); });
    if (nr.length) skLog(`${nr.map(u => u.lbl).join(", ")} ${nr.length > 1 ? "have" : "has"} no ranged weapons, so ${nr.length > 1 ? "they skip" : "it skips"} the ${SK_PH0[ph]}.`, sd);
  });
  const sp = [0, 1].map(s => { const L = ph === "shoot" && skHum(s) ? g.units.filter(u => u.side === s && skAlive(u) && u.sprR === g.round && !u.eng.length).map(u => u.lbl) : []; return L.length ? ` ${s ? "The AI's" : "Your"} units that Sprinted this round can't shoot: ${L.join(", ")}.` : ""; });
  if (!skElig(0).length && !skElig(1).length) { skLog(`${skPhN(ph)}: no units to activate.${sp.join("")}`); skPhaseDone(); return; }
  [0, 1].forEach(s => { if (skHum(s) && !skElig(s).length) skLog(`${skPhN(ph)}: none of ${s ? "the AI's" : "your"} units can act. ${SK_NONE[ph]}${sp[s]}`, s); });
  if (skHum(g.init) && !((ph === "overwatch" || ph === "shoot") && !g.auto && skOWIdle(g.init).length === skElig(g.init).length)) { g.step = "order"; skSave(); skRender(); return; }
  skSetFirst(pcP(g) ? 1 - g.init : ph === "move" ? 0 : 1);
}

function skSetFirst(side) {
  const g = SK.g;
  g.first = side; g.step = "";
  skLog(`${skPhN(g.phase)}: ${side === 0 ? "you go" : "the AI goes"} first.`);
  g.turn = skElig(side).length ? side : 1 - side;
  skKick();
}

function skPhaseDone() { return skRun(skPhaseDone0); }

function skPhaseDone0() {
  const g = SK.g;
  if (g.phase === "move") return skBeginPhase("overwatch");
  if (g.phase === "overwatch") return skBeginPhase("shoot");
  if (g.phase === "shoot" && !g.mixed) return skBeginPhase("fight");
  if (g.phase === "fight" || g.phase === "shoot") {
    let u;
    while ((u = g.units.find(x => skAlive(x) && x.eng.length && !g.fought.includes(x.id)))) {
      const c = skFight(u);
      c.filter(x => !skHum(x.side)).forEach(skAIConsol);
      if (c.some(x => skHum(x.side)) || (g.pile || []).length) { g.consol = c.filter(x => skHum(x.side)).map(x => x.id); g.step = (g.pile || []).length ? "pile" : "consol"; if (g.step === "pile") skPileView(); g.after = -2; skSave(); skRender(); SK.rq = []; return; }
      if (skPending(u.side, () => skPhaseDone())) return;
    }
    return skEndPhase();
  }
}

function skImg(u) {
  if (u.p.img !== undefined) return u.p.img;
  const f = FAC[u.fid], m = f && (f.units.find(x => x.n === u.p.n) || f.units.find(x => u.p.n.startsWith(x.n) || x.n.startsWith(u.p.n)));
  u.p.img = m && m.img || "";
  return u.p.img;
}
function skPic(u, cls) {
  const q = skQ(u), img = skImg(u);
  const ico = `<svg class="sk-gico" viewBox="-1.1 -1.1 2.2 2.2" aria-hidden="true"><use href="#${skGlyph(q)}"/></svg>`;
  const sm = img && !/big|roll/.test(cls || "") ? img.replace(/-(944x944|500x500)(\.\w+)$/, "-150x150$2") : img;
  return `<span class="sk-pic s${u.side}${cls ? " " + cls : ""}">${ico}${img ? `<img src="${esc(sm)}" data-full="${esc(img)}" alt="" loading="lazy" onerror="if(this.dataset.full&&this.src!==this.dataset.full){this.src=this.dataset.full}else{this.remove()}">` : ""}</span>`;
}
function skRollPics(pr) {
  if (!pr) return null;
  const one = (id, k) => { const u = id && skUnit(id); return u ? `<div class="sk-rpic ${k}">${skPic(u, "roll")}<b class="s${u.side}">${esc(u.lbl)}</b><small>${esc(u.p.n)}</small></div>` : ""; };
  return [one(pr[0], "att"), one(pr[1], "def")];
}
function skShown(s) { const g = SK.g; return pcNetG(g) ? s === skMe() ? !SK.ownHide : SK.show : (g.show || [true, true])[s]; }
function skShowSet(s, v) {
  const g = SK.g;
  if (pcNetG(g)) { if (s === skMe()) SK.ownHide = !v; else SK.show = v; return; }
  g.show = (g.show || [true, true]).slice(); g.show[s] = v; skSave();
}
function skPending(side, cb, ask) {
  const g = SK.g;
  if (!SK.rq.length) return false;
  const rq = SK.rq, sum = SK.rqSum || {t: "Dice", s: ""};
  SK.rq = []; SK.rqSum = null;
  const P0 = g.pnp;
  if (pcNetG(g)) pcNetDice(() => rq.map(x => x.pair ? {label: x.lab, split: 1, dice: x.pair.map(([v, ok, sd]) => ({kind: "d8", v, hit: ok, dim: !ok, col: SK_DCOL[sd]}))} : x.dice ? {label: x.lab, split: x.split, dice: x.dice, who: x.who, res: x.res} : {label: x.lab, dice: x.vals.map(([v, ok]) => ({kind: "d8", v, hit: ok, dim: !ok, col: SK_DCOL[x.side === 1 ? 1 : 0]})).sort((a, b) => b.v - a.v), pics: skRollPics(x.pr)}), `<b>${esc(sum.t)}</b><small>${esc(sum.s)}</small>`, "ew");
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!skShown(side) || typeof play3D !== "function" || !dice.anim3d || reduce || R3.busy || g.auto) return false;
  SK.busy = true;
  skSave(); skRender();
  const nar = x => pcNar(SK.g, x);
  const build = () => ({
    waves: rq.map(x => Object.assign({}, x, {lab: nar(x.lab), res: nar(x.res)})).map(x => x.pair ? {label: x.lab, split: 1, dice: x.pair.map(([v, ok, sd]) => ({kind: "d8", face: R3.geo.d8vals.indexOf(v), v, hit: ok, dim: !ok, col: SK_DCOL[sd]}))} : x.dice ? {label: x.lab, split: x.split, dice: x.dice, who: x.who, res: x.res} : ({label: x.lab, dice: x.vals.map(([v, ok]) => ({kind: "d8", face: R3.geo.d8vals.indexOf(v), v, hit: ok, dim: !ok, col: SK_DCOL[x.side === 1 ? 1 : 0]})).sort((a, b) => b.v - a.v), pics: skRollPics(x.pr)})),
    good: true,
    sum: `<b>${esc(nar(sum.t))}</b><small>${esc(nar(sum.s))}</small>`
  });
  const extra = {txt: pcP(g) ? `Hide ${g.pnp.n[side]}'s rolls` : side === 1 ? "Hide AI rolls" : "Hide my rolls", fn: () => skShowSet(side, false)};
  let done = false;
  const go = () => { if (done) return; done = true; if (pcNetG({pnp: P0}) && (!SK.g || SK.g.pnp !== P0)) return; SK.busy = false; const a = R3.askAns; R3.askAns = null; if (ask && a != null && SK.run && SK.run.ask) skFOAnswer(a); else cb(); };
  R3.onClose = go; R3.askAns = null;
  const ak = ask ? {t: ask.t, q: ask.q, yes: ask.yes, cp: ask.cost ? `You have ${ask.cp} CP left${ask.n ? `. You can re-roll up to ${ask.n} ${ask.n > 1 ? "dice" : "die"}` : ""}.` : ""} : null;
  Promise.resolve(play3D("sk", {build, extra, ask: ak, theme: "ew"})).then(() => { if (!R3.el || !R3.el.classList.contains("open")) { R3.onClose = null; go(); } });
  return true;
}

function skAfter(side) {
  if (skPending(side, () => skAfter2(side))) return;
  skAfter2(side);
}

function skAfter2(side) {
  const g = SK.g;
  g.acts[side]++;
  SK.sel = null; SK.pv = null;
  if (g.step === "consol" || g.step === "pile" || g.step === "msold" || g.step === "disemb") { g.after = side; if (g.step === "msold") SK.sel = g.msId; if (g.step === "disemb") SK.sel = (skPax(skUnit(g.disT)).find(skPaxReady) || {}).id || null; skSave(); skRender(); return; }
  g.actN = (g.actN || 0) + 1; g.actU = null; g.soArm = null;
  const other = 1 - side;
  const es = skElig(side).length, eo = skElig(other).length;
  const ai = skAI(side), wasKG = g.kgRun;
  g.kgRun = false;
  let again = false;
  if (es && eo) {
    if (wasKG) {
      if ((ai ? skAIWantKG(side) : g.owArm) && skSOPay(side, "overwhelm", null, "", true)) again = true;
    } else if (!g.kgUsed && g.cp[side] >= 1 && !(g.first === side && g.acts[side] === 1 && g.acts[other] === 0) && (ai ? skAIWantKG(side) : g.kgArm)) {
      g.kgUsed = true; g.cp[side]--; g.kgRun = true; again = true;
      skLog(`Keep Going! (1 CP): ${side === 0 ? "you activate" : "the AI activates"} another unit.`, side);
    }
  }
  g.kgArm = false; g.owArm = false;
  if (again) g.turn = side;
  else if (eo) { g.turn = other; g.kgUsed = false; }
  else if (es) g.turn = side;
  else { skSave(); skPhaseDone(); return; }
  skKick();
}

function skAIWantKG(side) {
  const g = SK.g;
  if (!skTac(side, 9) || g.cp[side] < 2) return false;
  const el = skElig(side);
  if (g.phase === "move") return el.some(u => u.tok.includes("S") && !u.eng.length && skAIMovePlan(u, true));
  if (g.phase !== "shoot" && g.phase !== "overwatch") return false;
  let bv = 0;
  el.forEach(u => { if (u.eng.length) return; g.units.forEach(e => { if (e.side === side || !skAlive(e)) return; const p = skPlan(u, e); if (p.ok && e.tok.length) bv = Math.max(bv, skShotVal(u, e, p)); }); });
  return bv >= 45;
}

function skWait() {
  const g = SK.g, s = g.turn;
  if (g.phase === "over" || g.step || !["move", "overwatch", "shoot", "fight"].includes(g.phase)) return null;
  if (skAI(s)) return s === 1 ? [() => skAIStep(1), g.fast ? 60 : 700] : null;
  if ((g.apass || [])[s] === skPassK(s)) return [skAutoPass, 250];
  if (g.phase !== "overwatch" && g.phase !== "shoot") return null;
  const n = skOWIdle(s).length;
  return n && n === skElig(s).length ? [skOWSkip, 250] : null;
}
function skKick() {
  clearTimeout(SK.timer);
  const w = skWait();
  SK.busy = !!w;
  skSave();
  skRender();
  if (w) SK.timer = setTimeout(() => { SK.busy = false; if (w[0]() === false) skRender(); }, w[1]);
}
const skPassK = s => `${SK.g.round}:${SK.g.phase}:${s}`;
function skAutoPass() {
  const g = SK.g, s = g.turn;
  if (!g.apass || g.apass[s] !== skPassK(s) || skAI(s) || g.step) return false;
  const el = skElig(s);
  if (!el.length || el.some(u => u.eng.length || g.units.some(e => e.side !== s && skAlive(e) && skPlan(u, e).ok))) { g.apass[s] = null; return false; }
  skHoldFire(el[0]);
  return true;
}

function skHasTgt(u) {
  const g = SK.g;
  if (g.phase === "overwatch" && skBombOK(u)) return true;
  if (!skQ(u).ranged) return false;
  return g.units.some(e => e.side !== u.side && skAlive(e) && skPlan(u, e).ok) || (g.phase === "shoot" && (g.ter || []).some((t, bi) => t.t === "block" && skBldShotCheck(u, bi).ok));
}
function skOWIdle(s) {
  const g = SK.g;
  if (g.phase !== "overwatch" && g.phase !== "shoot") return [];
  return skElig(s).filter(u => !u.eng.length && !u.pwl && !(g.phase === "shoot" && skBAP(u)) && !skHasTgt(u));
}
function skOWSkip() {
  const g = SK.g, s = g.turn;
  if (skAI(s) || (g.phase !== "overwatch" && g.phase !== "shoot") || g.step || g.actU) return false;
  const u = skOWIdle(s)[0];
  if (!u) return false;
  skLog(`${u.lbl} ${skQ(u).ranged ? "has no target" : "has no ranged weapons"} in the ${skPhN(g.phase)}, so it is skipped.`, s);
  skHoldFire(u);
}
function skKGAllowed() {
  const g = SK.g;
  if (g.kgUsed || g.kgRun || g.cp[skMe()] < 1 || !skElig(1 - skMe()).length) return false;
  if (g.first === skMe() && g.acts[0] === 0 && g.acts[1] === 0) return false;
  return skElig(skMe()).length > 1;
}

function skGGG(u) {
  const g = SK.g;
  if (skArmed(u) !== "gogogo" || u.eng.length || !skQ(u).inf || u.arrR === SK.g.round || u.disR === SK.g.round) return false;
  return skSOPay(u.side, "gogogo", u, "gets a Combat token after its Sprint, so it can shoot this round");
}

function skDoMove(u, x, y, chk, o = {}) {
  const g = SK.g;
  const ox = u.x, oy = u.y;
  const arm = skArmed(u), q = skQ(u);
  if (arm === "unnaturalsprinters") skSOPay(u.side, arm, u);
  if (u.eng.length) {
    u.eng.forEach(id => { const e = skUnit(id); if (e) e.eng = e.eng.filter(z => z !== u.id); });
    skLog(`${u.lbl} pulls out of the assault.`, u.side);
    u.eng = [];
  }
  const ob = skBld(u);
  if (u.fm === "free" && u.bases > 1 && !skCoh(skBasesAt(u, u.x, u.y), skCohL(u)).ok) { u.fm = null; u.bp = null; skLog(`${u.lbl} was out of coherency, so it regroups as it moves (rulebook: it must get back in coherency the first time it moves).`, u.side); }
  u.x = x; u.y = y;
  const nb = skBld(u);
  let bt = "";
  if (nb >= 0 && nb !== ob) { u.bldR = g.round; bt = ` It enters the building (In Cover, +1 Armour against shooting, Height ${SK_TER.block.h}).`; }
  else if (ob >= 0 && nb !== ob) { u.bldOut = ob; u.bldOR = g.round; bt = " It leaves the building."; }
  const wasS = u.tok.includes("S");
  if (q.cmd) u.tok = u.tok.filter(t => t !== "S" && t !== "A");
  else u.tok = wasS ? [] : ["C"];
  const ggg = wasS && skGGG(u);
  if (ggg) u.tok = ["C"];
  else if (wasS && skRule(u, "Rolling Firepower")) { u.tok = ["C"]; u.rfR = g.round; skLog(`Rolling Firepower: ${u.lbl} swaps its Sprint token for a Combat token (Hailstorm Autocannons only).`, u.side); }
  else if (wasS) u.sprR = g.round;
  g.soArm = null;
  const dist = chk ? chk.d : Math.hypot(x - ox, y - oy);
  u.mvR = g.round; u.mvS = wasS; u.mvD = dist; u.bp0 = null; if (SK.fmP && SK.fmP.id === u.id) SK.fmP = null;
  let hov = "";
  if (q.hovDep && q.fly0 && (SK.hov === u.id || o.hover)) { u.hovR = g.round; u.tok = []; hov = " It Hovers until the end of the round (Height 3, no Fly, can claim objectives, no Combat token)."; }
  SK.hov = null;
  skLog(`${u.lbl} ${o.how || (wasS ? "sprints" : "advances")} ${dist.toFixed(1)}".${wasS && !u.tok.length && !hov ? " Its Sprint token is removed, so it can't shoot this round." : ""}${hov}${bt}`, u.side);
  g.fx = [{k: "move", x1: ox < 0 ? x : ox, y1: ox < 0 ? y : oy, x2: x, y2: y, s: u.side}];
  if (o.free) return;
  skFreeDis(u);
  skAfter(u.side);
}

function skPaxReady(p) { return p.tok.some(t => t === "S" || t === "A") && skHeldCan(p); }
function skHeldCan(u) {
  const g = SK.g;
  if (!skHeld(u)) return false;
  if (u.rsv) return g.round >= (g.rsvMode === 3 && !skQ(u).orb ? 3 : 2);
  const tr = skUnit(u.in), qt = tr && skQ(tr), qu = skQ(u);
  if (!tr || !skAlive(tr) || u.embR === g.round) return false;
  if (tr.eng.length) return g.phase === "move";
  if (tr.mvR === g.round && tr.mvS && tr.mvD > qt.adv + 0.01) return false;
  if (qt.fly && (qt.hovDep || !(qu.ag || qu.drop))) return false;
  return true;
}
function skCAT(u) {
  if (!skHeld(u) || u.rsv) return null;
  const tr = skUnit(u.in);
  return tr && skAlive(tr) && tr.eng.length && u.embR !== SK.g.round ? tr : null;
}
function skCASpot(u, e) {
  const gh = Object.assign({}, u, {bases: u.hb, eng: []}), R = skR(gh) + skR(e) - 0.02, tr = skUnit(u.in), base = Math.atan2(tr.y - e.y, tr.x - e.x);
  for (let i = 0; i < 36; i++) {
    const a = base + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 18, x = e.x + Math.cos(a) * R, y = e.y + Math.sin(a) * R;
    if (skPlaceCheck(Object.assign(gh, {x, y}), x, y, {assault: e}).ok) return {x, y};
  }
  return null;
}
function skDoCA(u, e, sp) {
  const g = SK.g, tr = skUnit(u.in);
  skUnhold(u, sp.x, sp.y);
  u.disR = g.round; u.tok = ["C1"]; u.eng = [e.id]; if (!e.eng.includes(u.id)) e.eng.push(u.id);
  u.mvR = g.round; u.mvS = false; u.mvD = 0;
  if (tr.pin) u.pin = true;
  skLog(`${u.lbl} jumps out of ${tr.lbl} and counter-assaults ${e.lbl} (Combat -1 token for disembarking into the assault).`, u.side);
  g.fx = [{k: "move", x1: tr.x, y1: tr.y, x2: u.x, y2: u.y, s: u.side}];
  skAfter(u.side);
}
function skFreeDis(tr) {
  const g = SK.g;
  if (!skPax(tr).some(skPaxReady)) return;
  if (skAI(tr.side)) { skPax(tr).filter(skPaxReady).forEach(p => skAIDis(p, true)); return; }
  g.step = "disemb"; g.disT = tr.id; SK.sel = (skPax(tr).find(skPaxReady) || {}).id || null; SK.pv = null;
}

function skHoldMove(u) {
  const g = SK.g;
  if (skHeld(u)) { u.tok = []; skLog(`${u.lbl} stays ${u.rsv ? "in Reserve" : "aboard " + (skUnit(u.in) || {}).lbl}.`, u.side); g.fx = []; skAfter(u.side); return; }
  if (u.eng.length) u.tok = ["C"];
  else if (skQ(u).cmd) u.tok = u.tok.filter(t => t !== "S" && t !== "A");
  else if (u.tok.includes("S") && skGGG(u)) u.tok = ["C"];
  else if (u.tok.includes("S") && skRule(u, "Rolling Firepower")) { u.tok = ["C"]; u.rfR = g.round; skLog(`Rolling Firepower: ${u.lbl} swaps its Sprint token for a Combat token (Hailstorm Autocannons only).`, u.side); }
  else { if (u.tok.includes("S")) u.sprR = g.round; u.tok = u.tok.includes("S") ? [] : ["C"]; }
  g.soArm = null;
  skLog(`${u.lbl} stays where it is.${u.sprR === g.round && !u.tok.length ? " Its Sprint token is used up, so it can't shoot this round." : ""}`, u.side);
  g.fx = [];
  skAfter(u.side);
}

const skHeldMode = u => u.rsv ? (skQ(u).orb ? "orb" : "edge") : "dis";
function skEdges(side, round) {
  const zs = SK.g.zones[side], out = [];
  [[0, SK_H, SK_W, SK_H], [0, 0, SK_W, 0], [0, 0, 0, SK_H], [SK_W, 0, SK_W, SK_H]].forEach(([x1, y1, x2, y2]) => {
    const L = Math.hypot(x2 - x1, y2 - y1), segs = [];
    let st = null;
    for (let t = 0; t <= L + 1e-6; t += 0.5) {
      const x = x1 + (x2 - x1) * t / L, y = y1 + (y2 - y1) * t / L, inz = zs.some(z => skZoneD(z, x, y) < 0.3);
      if (inz && st == null) st = t;
      if (st != null && (!inz || t + 0.5 > L + 1e-6)) { segs.push([st, inz ? t : t - 0.5]); st = null; }
    }
    if (!segs.length) return;
    if (round >= 3) out.push({x1, y1, x2, y2});
    else segs.forEach(([a, b]) => out.push({x1: x1 + (x2 - x1) * a / L, y1: y1 + (y2 - y1) * a / L, x2: x1 + (x2 - x1) * b / L, y2: y1 + (y2 - y1) * b / L}));
  });
  return out;
}
function skEntry(u, x, y, R, max) {
  const g = SK.g, foes = g.units.filter(e => e.side !== u.side && skAlive(e));
  let best = null;
  skEdges(u.side, g.round).forEach(s => {
    const L = Math.hypot(s.x2 - s.x1, s.y2 - s.y1), dx = (s.x2 - s.x1) / L, dy = (s.y2 - s.y1) / L;
    const t0 = Math.max(0, Math.min(L, (x - s.x1) * dx + (y - s.y1) * dy));
    for (let k = 0; k <= 2 * (max + R) + 1; k += 0.5) {
      const t = t0 + (k % 1 === 0 ? k / 2 : -(k + 0.5) / 2);
      if (t < 0 || t > L) continue;
      const ep = {x: s.x1 + dx * t, y: s.y1 + dy * t}, d = Math.max(0, Math.hypot(x - ep.x, y - ep.y) - R);
      if (d > max + 0.01 || (best && d >= best.d)) continue;
      if (foes.some(e => Math.hypot(ep.x - e.x, ep.y - e.y) - skR(e) < 9)) continue;
      best = {ep, d};
    }
  });
  return best;
}
function skDisInfo(p) {
  const g = SK.g, tr = skUnit(p.in), qp = skQ(p), S = p.tok.includes("S");
  if (tr.mvR !== g.round || tr.mvD < 0) return {max: S ? qp.spr : qp.adv, as: S};
  if (!tr.mvS) return {max: qp.adv, as: false};
  return {max: qp.adv, as: S, ds: true};
}
function skHeldCheck(u, x, y, o = {}) {
  const g = SK.g, mode = skHeldMode(u), q = skQ(u), gh = Object.assign({}, u, {bases: u.hb, x, y, eng: []}), R = skR(gh);
  const pc = skPlaceCheck(gh, x, y, {all: mode === "orb", assault: o.assault});
  if (!pc.ok) return Object.assign(pc, {mode});
  if (mode === "orb") return {ok: true, mode, d: 0};
  let diff = false;
  g.ter.forEach(t => { if (skTerFor(q, t) === "diff" && skIn(x, y, t, R * 0.5)) diff = true; });
  if (mode === "dis" && skCAT(u)) return {ok: false, why: `${skUnit(u.in).lbl} has been assaulted: tap an enemy fighting it to counter-assault, or stay aboard`, mode};
  if (mode === "dis") {
    const tr = skUnit(u.in), di = skDisInfo(u);
    const max = diff ? Math.min(di.max, q.adv) : di.max, d = Math.max(0, Math.hypot(x - tr.x, y - tr.y) - skR(tr) - R);
    if (o.assault && !di.as) return {ok: false, why: "Only a unit with a Sprint token can assault as it disembarks", mode};
    if (d > max + 0.01) return {ok: false, why: `Too far from ${tr.lbl}: ${d.toFixed(1)}" of ${max}"${diff ? " (difficult terrain)" : ""}`, d, max, diff, mode};
    return {ok: true, d, max, diff, mode, from: {x: tr.x, y: tr.y}, ds: !!di.ds};
  }
  const max = diff ? q.adv : u.tok.includes("S") ? q.spr : q.adv, en = skEntry(u, x, y, R, max);
  if (!en) return {ok: false, why: `Must come on from your table edge${g.round >= 3 ? " or a side edge" : " (or the side edges beside your zone)"}, from a point at least 9" from every enemy, and move no more than ${max}"`, mode, max};
  return {ok: true, d: en.d, max, diff, mode, from: en.ep};
}
function skHeldAssaultSpot(u, t) {
  const gh = Object.assign({}, u, {bases: u.hb}), R = skR(gh) + skR(t), mode = skHeldMode(u);
  const o = mode === "dis" ? skUnit(u.in) : {x: t.x, y: u.side === 0 ? SK_H : 0};
  if (skFootR(t)) {
    let best = null;
    for (const pt of skContactPts(t, skR0(gh), o.x, o.y).slice(0, 60)) { const c = skHeldCheck(u, pt.x, pt.y, {assault: t}); if (c.ok && (!best || c.d < best.c.d)) best = {x: pt.x, y: pt.y, c}; }
    return best;
  }
  const base = Math.atan2(o.y - t.y, o.x - t.x);
  let best = null;
  for (const da of [0, 0.26, -0.26, 0.52, -0.52, 0.79, -0.79, 1.05, -1.05, 1.4, -1.4, 1.75, -1.75, 2.2, -2.2, 2.7, -2.7, 3.14]) {
    const a = base + da, x = t.x + Math.cos(a) * (R - 0.02), y = t.y + Math.sin(a) * (R - 0.02);
    const c = skHeldCheck(u, x, y, {assault: t});
    if (c.ok && (!best || c.d < best.c.d)) best = {x, y, c};
  }
  return best;
}
function skHeldPV(u, hit, p) {
  const cat = skCAT(u);
  if (cat && hit && hit.side !== u.side) {
    if (!cat.eng.includes(hit.id)) return {ok: false, why: `Only an enemy fighting ${cat.lbl} can be counter-assaulted`, x: hit.x, y: hit.y};
    const sp = skCASpot(u, hit);
    return sp ? {ok: true, x: sp.x, y: sp.y, held: 1, ca: hit.id, mode: "dis", d: 0} : {ok: false, why: `No room to get every base into contact with ${hit.lbl}: it must stay aboard`, x: hit.x, y: hit.y};
  }
  if (hit && hit.side !== u.side) {
    const why = skHeldMode(u) === "orb" ? "Pick a landing point first. After landing with a Sprint token it can move up to its Advance speed, and that move can be an assault" : skCanAssault(u, hit);
    if (why) return {ok: false, why, x: hit.x, y: hit.y};
    const spot = skHeldAssaultSpot(u, hit);
    return spot ? Object.assign({x: spot.x, y: spot.y, assault: hit.id, spot, held: 1}, spot.c) : {ok: false, why: `Can't reach ${hit.lbl} with a legal move`, x: hit.x, y: hit.y};
  }
  return Object.assign({x: p.x, y: p.y, held: 1}, skHeldCheck(u, p.x, p.y));
}
function skHeldGo(u, pv, o = {}) {
  const g = SK.g, mode = skHeldMode(u), tr = mode === "dis" ? skUnit(u.in) : null;
  if (mode === "orb") return skDoOrbital(u, pv.x, pv.y, o);
  if (pv.ca) return skDoCA(u, skUnit(pv.ca), pv);
  const di = tr ? skDisInfo(u) : null, from = pv.from || (pv.spot && pv.spot.c.from) || {x: pv.x, y: pv.y};
  skUnhold(u, from.x, from.y);
  if (tr) { u.disR = g.round; if (tr.pin) u.pin = true; if (di.ds) { u.dsR = g.round; if (skRule(tr, "Assault Ship")) u.asR = g.round; } }
  else u.arrR = g.round;
  const how = tr ? `disembarks from ${tr.lbl}` : "arrives from Reserve";
  if (pv.assault) { skLog(`${u.lbl} ${how}${di && di.ds ? (u.asR === g.round ? " (Assault Ship: +1 to hit in the assault)" : " after its transport Sprinted (-1 to hit in the assault)") : tr ? "" : " (-1 to hit in an assault this round)"}.`, u.side); skDoAssault(u, skUnit(pv.assault), pv.spot, o); }
  else skDoMove(u, pv.x, pv.y, {d: pv.d}, Object.assign({how: `${how} and ${u.tok.includes("S") ? "sprints" : "advances"}`}, o));
}
function skDoOrbital(u, x, y, o = {}) {
  const g = SK.g, q = skQ(u), gh = Object.assign({}, u, {bases: u.hb}), hb = skRule(u, "Homing Beacon"), r = skD8();
  const kw = (u.p.k || []).some(k => /^Subterranean/.test(k)) ? "Subterranean Deployment" : "Orbital Deployment";
  let tx = x, ty = y, stop = false, txt;
  if (r <= 3) txt = `lands on target (Targeting Die ${r}: hit)`;
  else {
    const dist = Math.min([3, 3, 4, 5, 6][r - 4], hb ? 3 : 99), a = Math.random() * Math.PI * 2;
    let s = 0;
    while (s < dist - 0.001) { const n = Math.min(dist, s + 0.25); if (!skPlaceCheck(gh, x + Math.cos(a) * n, y + Math.sin(a) * n, {touch: true}).ok) { stop = true; break; } s = n; }
    tx = x + Math.cos(a) * s; ty = y + Math.sin(a) * s;
    txt = `scatters ${s.toFixed(1)}" of ${dist}" (Targeting Die ${r}${hb ? ", Homing Beacon: 3\" at most" : ""})${stop ? ", stopping early against a unit, building or table edge, so it is pinned" : ""}`;
  }
  const wasS = u.tok.includes("S"), pax = skPax(u), sp = skFit(u, gh2 => skOrbSpot(gh2, tx, ty));
  if (!sp) {
    g.lost[u.side] += u.hb * skPPB(u); u.hb = 0; u.rsv = false; skDead(u);
    pax.forEach(p => { g.lost[p.side] += p.hb * skPPB(p); p.hb = 0; p.in = null; skDead(p); });
    g.fx = [{k: "move", x1: x, y1: y, x2: tx, y2: ty, s: u.side}];
    skLog(`${u.lbl} arrives by ${kw}: it ${txt}. None of its bases can be placed on the template, so the unit is destroyed${pax.length ? " with everyone aboard" : ""}.`, u.side);
    skWipeCheck(); if (!o.free) skAfter(u.side); return;
  }
  const lostB = skFitLose(u, sp.n);
  if (lostB && pax.length) { const cap = q.cap * sp.n; let over = skPaxB(u) - cap; if (over > 0) pax.slice().reverse().forEach(p => { const k = Math.min(over, p.hb); p.hb -= k; over -= k; g.lost[p.side] += k * skPPB(p); if (!p.hb) { p.in = null; skDead(p); } }); }
  skUnhold(u, sp.x, sp.y); u.arrR = g.round;
  if (lostB) txt += `; ${lostB} base${lostB > 1 ? "s" : ""} can't be placed and ${lostB > 1 ? "are" : "is"} destroyed`;
  if (stop) { u.pin = true; pax.forEach(p => { p.pin = true; }); }
  g.fx = [{k: "move", x1: x, y1: y, x2: tx, y2: ty, s: u.side}];
  u.mvR = g.round; u.mvS = wasS; u.mvD = -1;
  if (q.cmd) u.tok = u.tok.filter(t => t !== "S" && t !== "A");
  else if (q.cap) { u.tok = wasS ? [] : ["C"]; if (wasS) u.sprR = g.round; }
  else if (wasS) { u.olR = g.round; u.tok = ["S"]; }
  else u.tok = ["C"];
  skLog(`${u.lbl} arrives by ${kw}: it ${txt}.${u.olR === g.round ? ` With its Sprint token it may now move up to its Advance speed (${q.adv}").` : ""}${pax.length ? " Its passengers may disembark now." : ""}`, u.side);
  if (o.free) return;
  if (u.olR === g.round) {
    if (skAI(u.side)) {
      const p = skAIMovePlan(u, false, {max: q.adv});
      if (p.k === "move") skDoMove(u, p.x, p.y, skMoveCheck(u, p.x, p.y, {max: q.adv, dcap: true}));
      else skHoldMove(u);
      return;
    }
    g.actU = u.id; SK.sel = u.id; SK.pv = null; skSave(); skRender(); return;
  }
  skFreeDis(u);
  skAfter(u.side);
}
function skPinTest(u, at) {
  const g = SK.g, nerve = parseInt(FAC[g.fids[u.side]].nerve) || 5, pos = at || u;
  const two = skQ(u).cmd || g.units.some(c => c.side === u.side && skAlive(c) && skQ(c).cmd && c.id !== u.id && Math.hypot(c.x - pos.x, c.y - pos.y) - skR(c) <= skQ(c).cr);
  const r = two ? [skD8(), skD8()] : [skD8()], nm = skNerveMod(u), ok = Math.max(...r) + nm.m >= nerve;
  return {ok, txt: `pin test ${nerve}+${nm.t ? " (" + nm.t + ")" : ""} [${r.join(" ")}]: ${ok ? "cleared" : "stays pinned"}`};
}
function skEmbCheck(u, tr) {
  const g = SK.g, q = skQ(u);
  const why = skCanCarry(tr, u, false);
  if (why) return {ok: false, why};
  if (u.eng.length) return {ok: false, why: "Engaged units can't board"};
  if (u.disR === g.round || u.arrR === g.round) return {ok: false, why: "A unit can't leave or arrive and board a transport in the same round"};
  if (u.olR === g.round) return {ok: false, why: "Can't board right after landing"};
  const max = u.tok.includes("S") ? q.spr : q.adv, d = Math.max(0, skGap(u, tr));
  if (d > max + 0.01) return {ok: false, why: `Too far to board ${tr.lbl}: ${d.toFixed(1)}" of ${max}"`, d, max};
  return {ok: true, d, max, board: tr.id};
}
function skDoEmbark(u, tr) {
  const g = SK.g, wasS = u.tok.includes("S");
  g.fx = [{k: "move", x1: u.x, y1: u.y, x2: tr.x, y2: tr.y, s: u.side}];
  let txt = `${u.lbl} moves ${Math.max(0, skGap(u, tr)).toFixed(1)}" and boards ${tr.lbl}.`;
  if (u.pin) { const t = skPinTest(u, tr); if (t.ok) u.pin = false; txt += ` Free ${t.txt}.`; }
  skHold(u, "in", tr); u.embR = g.round; u.tok = [];
  if (wasS) u.sprR = g.round;
  g.soArm = null;
  skLog(txt, u.side);
  skAfter(u.side);
}
function skSpawnOK(u) { const g = SK.g; return skRule(u, "The Spawning") && g.phase === "move" && u.tok.some(t => t === "S" || t === "A") && !u.eng.length && g.cp[u.side] >= 1; }
function skSpawn(u) {
  const g = SK.g, s = u.side;
  if (!skSpawnOK(u)) return;
  g.cp[s]--; u.tok = ["C"]; g.soArm = null; g.fx = [];
  const r = skD8();
  let txt = `The Spawning (1 CP): ${u.lbl} stays put and takes a Combat token. Roll ${r}`;
  const cp = (FAC["veer-myn"].units || []).find(x => x.n === "Crawlers");
  if (r < 5) txt += ": nothing hatches.";
  else if (!cp) txt += ": a Crawlers unit would hatch, but its profile is missing.";
  else {
    const nu = skMk(cp, s, "veer-myn"), n = g.units.filter(x => x.side === s && /^CRA/.test(x.lbl)).length;
    nu.lbl = "CRA" + (n + 1); nu.spawn = true;
    const why = skCanCarry(u, Object.assign({}, nu, {hb: nu.bases}), true).replace("before the battle", "");
    if (why && !/flier/.test(why)) txt += `: a Crawlers unit would hatch, but ${why.toLowerCase()}.`;
    else { g.units.push(nu); skHold(nu, "in", u); nu.embR = g.round; txt += `: a new unit of Crawlers (${nu.lbl}, ${nu.hb} bases) hatches inside. It can disembark from next round.`; }
  }
  skLog(txt, s);
  skAfter(s);
}
function skTunnelTo(u) { const g = SK.g; return skHeld(u) && u.rsv && g.units.filter(t => t.side === u.side && skAlive(t) && skRule(t, "The Great Tunnel") && !skCanCarry(t, u, false)); }
function skTunnel(u, tr) {
  const g = SK.g;
  skHold(u, "in", tr); u.embR = g.round; u.tok = []; g.fx = [];
  skLog(`The Great Tunnel: ${u.lbl} comes out of Reserve straight into ${tr.lbl}. It can disembark next round.`, u.side);
  skAfter(u.side);
}
function skAIHeldPlan(u) {
  const g = SK.g, mode = skHeldMode(u), q = skQ(u), gh = Object.assign({}, u, {bases: u.hb}), after = u.tok.includes("A") ? "A" : "none";
  let best = null, bs = -1e9;
  const tryPos = (x, y) => { const c = skHeldCheck(u, x, y); if (!c.ok) return; const s = skScorePos(Object.assign({}, gh, {x, y}), {x, y}, after); if (s > bs) { bs = s; best = {k: "move", pv: Object.assign({x, y}, c), s}; } };
  if (mode === "dis") { const tr = skUnit(u.in), mx = skDisInfo(u).max, rr = skR(tr) + skR(gh); for (const f of [0.2, 0.6, 1]) for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; tryPos(tr.x + Math.cos(a) * (rr + mx * f), tr.y + Math.sin(a) * (rr + mx * f)); } }
  else if (mode === "edge") { const mx = u.tok.includes("S") ? q.spr : q.adv, R = skR(gh); skEdges(u.side, g.round).forEach(s => { const L = Math.hypot(s.x2 - s.x1, s.y2 - s.y1), nx = s.x1 === s.x2 ? (s.x1 === 0 ? 1 : -1) : 0, ny = s.y1 === s.y2 ? (s.y1 === 0 ? 1 : -1) : 0; for (let t = 2; t < L; t += 4) for (const f of [0.5, 1]) tryPos(s.x1 + (s.x2 - s.x1) * t / L + nx * (R + mx * f), s.y1 + (s.y2 - s.y1) * t / L + ny * (R + mx * f)); }); }
  else for (let x = 5; x < SK_W; x += 7) for (let y = 4; y < SK_H; y += 6) tryPos(x, y);
  if (u.tok.includes("S") && mode !== "orb") g.units.forEach(e => {
    if (e.side === u.side || !skAlive(e) || skCanAssault(u, e)) return;
    const sp = skHeldAssaultSpot(u, e);
    if (!sp) return;
    const g2 = Object.assign({}, gh, {x: sp.x, y: sp.y});
    const v = skMeleeEV(g2, e) * skPPB(e) * 1.2 - skMeleeEV(e, g2) * skPPB(u) * 0.8 - (e.tok.includes("O") ? skPlan(e, g2, {reaction: true}).ev * skPPB(u) : 0);
    if (v > 0 && (!best || best.k !== "assault" || v > best.v)) best = {k: "assault", v, pv: Object.assign({x: sp.x, y: sp.y, assault: e.id, spot: sp}, sp.c), s: bs};
  });
  return best;
}
function skAIDis(p, free) {
  const cat = !free && skCAT(p);
  if (cat) {
    let best = null;
    cat.eng.map(skUnit).filter(e => e && skAlive(e)).forEach(e => {
      const sp = skCASpot(p, e);
      if (!sp) return;
      const g2 = Object.assign({}, p, {bases: p.hb, x: sp.x, y: sp.y, tok: ["C1"], eng: [e.id]}), v = skMeleeEV(g2, e) * skPPB(e) - skMeleeEV(e, g2) * skPPB(p) * 0.6;
      if (v > 0 && (!best || v > best.v)) best = {v, e, sp};
    });
    if (best) { skDoCA(p, best.e, best.sp); return true; }
    skHoldMove(p);
    return false;
  }
  const tr = skUnit(p.in), gh = Object.assign({}, p, {bases: p.hb}), pl = skAIHeldPlan(p);
  const stay = skScorePos(Object.assign({}, gh, {x: tr.x, y: tr.y}), tr, p.tok.includes("A") ? "A" : "none") + (SK.g.round >= 3 ? 0 : 3);
  if (pl && (pl.k === "assault" || pl.s > stay)) { skHeldGo(p, pl.pv, {free}); return true; }
  if (!free) skHoldMove(p);
  return false;
}
function skAIHeld(u) {
  if (!u.rsv) return skAIDis(u, false);
  const tun = skTunnelTo(u), pl = skAIHeldPlan(u);
  if (pl) { skHeldGo(u, pl.pv); return true; }
  if (tun && tun.length) { skTunnel(u, tun[0]); return true; }
  skHoldMove(u);
  return false;
}
function skHeldRound(u) { return skQ(u).orb ? 2 : SK.g.rsvMode === 3 ? 3 : 2; }
function skRsvCount(side) { return SK.g.units.filter(u => u.side === side && u.rsv && skHeld(u) && !skQ(u).orb).length; }
function skRsvWhy(u) {
  const g = SK.g, m = g.rsvMode == null ? 1 : g.rsvMode, all = g.units.filter(x => x.side === u.side && !x.spawn && !x.in).length;
  if (skQ(u).orb) return "";
  if (m === 0) return "This battle allows no Reserves (only Orbital or Subterranean Deployment units)";
  if (m === 1 && skRsvCount(u.side) + 1 > Math.ceil(all / 2)) return `Up to half your units (${Math.ceil(all / 2)}) may start in Reserve`;
  if (m === 2 && g.units.filter(x => x.side === u.side && !x.spawn && !x.in && !x.rsv).length - 1 < 3) return "At least three units must deploy on the table";
  return "";
}
function skAIReserve(side) {
  const g = SK.g;
  if (!skTac(side, 4)) return;
  const mine = g.units.filter(u => u.side === side && !skHeld(u));
  mine.filter(u => skQ(u).orb).forEach(u => skHold(u, "rsv"));
  mine.filter(u => skQ(u).cap && !skQ(u).cmd).forEach(tr => {
    const cand = mine.filter(u => !skHeld(u) && !skCanCarry(tr, u, true) && !u.hq).sort((a, b) => (skQ(a).AS || 9) - (skQ(b).AS || 9));
    let n = skRule(tr, "Troop Transport") ? 2 : 1;
    for (const u of cand) { if (n <= 0) break; if (!skCanCarry(tr, u, true)) { skHold(u, "in", tr); n--; } }
  });
  const n = g.units.filter(u => u.side === side && skHeld(u)).length;
  if (n) skLog(`The AI holds back ${n} unit${n > 1 ? "s" : ""} (in Reserve or aboard transports).`, side);
}
function skRsvDeadline(side) {
  const g = SK.g, out = [];
  g.units.forEach(u => {
    if (!u.rsv || !skHeld(u) || u.side !== side) return;
    g.lost[u.side] += u.hb * skPPB(u); u.hb = 0; u.rsv = false; skDead(u); out.push(`${u.lbl} never arrived from Reserve and counts as destroyed`);
    skPax(u).forEach(p => { g.lost[p.side] += p.hb * skPPB(p); p.hb = 0; p.in = null; skDead(p); out.push(`${p.lbl} is lost with it`); });
  });
  return out;
}
function skRsvForce() {
  const g = SK.g, out = [];
  g.rsvMust = g.rsvMust || [0, 0];
  [0, 1].forEach(s => {
    if (g.round >= 4 || g.rsvMust[s] === g.round) out.push(...skRsvDeadline(s));
    const inPlay = g.units.some(u => u.side === s && skAlive(u)), held = g.units.some(u => u.side === s && u.rsv && skHeld(u));
    if (g.round >= 2 && g.round < 4 && !inPlay && held && !g.rsvMust[s]) { g.rsvMust[s] = g.round + 1; out.push(`${s === 0 ? "You have" : "The AI has"} no units in play, so all ${s === 0 ? "your" : "its"} Reserves must arrive in Round ${g.round + 1} or count as destroyed`); }
  });
  return out;
}

function skURBtns(u) {
  const g = SK.g, q = skQ(u), out = [];
  if (u.side !== skMe() || g.auto || g.phase !== "move" || (g.actU && g.actU !== u.id)) return out;
  const b = (v, lab, c, on) => out.push(`<button class="tbtn sk-so sk-ur${on ? " on" : ""}" data-skur="${v}">${on ? "✓ " : ""}${esc(lab)}${c ? ` <small>${c} CP</small>` : ""}</button>`);
  if (skHeld(u)) { (skTunnelTo(u) || []).forEach(t => b("tun:" + t.id, `The Great Tunnel: into ${t.lbl}`, 0)); return out; }
  if (skSpawnOK(u) && u.side === skMe()) b("spawn", "The Spawning: try to hatch Crawlers", 1);
  if (q.hovDep && q.fly0 && u.tok.some(x => x === "S" || x === "A")) b("hov", SK.hov === u.id ? "Hover after this move" : "Hover after this move?", 0, SK.hov === u.id);
  if (skRule(u, "Battlemancer") && !u.eng.length && u.bmA !== g.actN && g.cp[skMe()] >= 2) ["S", "A", "O"].filter(x => !u.tok.includes(x)).forEach(x => b("bm:" + x, `Battlemancer → ${SK_TOKN[x]}`, 2));
  if (skRule(u, "Damage Control") && !u.eng.length && u.dcA !== g.actN && g.cp[skMe()] >= 1 && u.tok.some(x => x === "S" || x === "A")) b("dc", "Damage Control: repair roll", 1);
  if (skRule(u, "Displacement") && u.dpA !== g.actN && g.cp[skMe()] >= 1) b("tele", SK.tele === u.id ? "Displacement: tap where it appears" : "Displacement: teleport", 1, SK.tele === u.id);
  return out;
}

function skTeleCheck(u, x, y) {
  const g = SK.g, q = skQ(u), R = skR(u);
  if (x - R < -0.01 || x + R > SK_W + 0.01 || y - R < -0.01 || y + R > SK_H + 0.01) return {ok: false, why: "Off the table"};
  for (const t of g.ter) { const k = skTerFor(q, t); if ((k === "imp" || k === "over") && skIn(x, y, t, R * 0.9)) return {ok: false, why: "Can't be placed inside a building"}; }
  for (const e of g.units) { if (e.id === u.id || !skAlive(e) || e.x < 0) continue; if (Math.hypot(x - e.x, y - e.y) - R - skR(e) < 0.99) return {ok: false, why: "Must be at least 1\" from every other unit"}; }
  return {ok: true, d: Math.hypot(x - u.x, y - u.y)};
}

function skDisplace(u, x, y) {
  const g = SK.g;
  if (g.cp[u.side] < 1) return;
  g.cp[u.side]--; u.dpA = g.actN; SK.tele = null;
  if (u.eng.length) { u.eng.forEach(id => { const e = skUnit(id); if (e) e.eng = e.eng.filter(z => z !== u.id); }); u.eng = []; }
  g.fx = [{k: "move", x1: u.x, y1: u.y, x2: x, y2: y, s: u.side}];
  u.x = x; u.y = y; u.tok = ["C1"]; g.soArm = null;
  skLog(`Displacement (1 CP): ${u.lbl} discards its tokens and teleports. It gets a Combat (-1) token for this round.`, u.side);
  skAfter(u.side);
}

function skDCtrl(u) {
  const g = SK.g, s = u.side;
  if (g.cp[s] < 1) return;
  g.cp[s]--; u.dcA = g.actN; g.actU = u.id;
  const r = skRoll(1, 3, false, false, `Damage Control: ${u.p.n} repair roll`, s, [u, null]), ok = r.s > 0;
  if (ok && u.res < 3) u.res++;
  u.tok = ok ? ["A"] : ["C"];
  skLog(`Damage Control (1 CP): ${u.lbl} rolls [${r.r.join(" ")}]: ${ok ? `repaired (${u.res} Resilience), it may Advance and then gets a Combat token` : "no repair and no move, it gets a Combat token"}.`, s);
  if (!ok) { g.fx = []; skAfter(s); return; }
  if (skAI(s)) {
    const p = skAIMovePlan(u);
    if (p.k === "move") skDoMove(u, p.x, p.y, skMoveCheck(u, p.x, p.y)); else skHoldMove(u);
    return;
  }
  SK.sel = u.id; SK.pv = null;
  if (!skPending(s, () => { skSave(); skRender(); })) { skSave(); skRender(); }
}

function skAIUnitRules(u, p) {
  const g = SK.g, s = u.side, q = skQ(u);
  if (!skTac(s, 9)) return false;
  const bmOK = skRule(u, "Battlemancer") && u.bmA !== g.actN && g.cp[s] >= 3, qtC = !q.cmd && skSOAvail(s, "quickthinking", u), qtOK = qtC && g.cp[s] >= qtC + 1;
  if ((bmOK || qtOK) && !u.eng.length && p.k !== "assault") {
    const keep = u.tok.slice(), pay = (tk, why) => { if (bmOK) { g.cp[s] -= 2; u.bmA = g.actN; skLog(`Battlemancer (2 CP): ${u.lbl} changes its token to ${SK_TOKN[tk]} ${why}.`, s); } else skSOPay(s, "quickthinking", u, `changes its token to ${SK_TOKN[tk]} ${why}`); u.tok = [tk]; };
    if (!u.tok.includes("S")) {
      u.tok = ["S"];
      const p2 = skAIMovePlan(u, true);
      u.tok = keep;
      if (p2 && p2.k === "assault") { pay("S", "to assault"); skDoAssault(u, p2.t, p2.spot); return true; }
    } else if (q.ranged && (p.k !== "move" || (p.gain || 0) < 5) && g.units.some(e => e.side !== s && skAlive(e) && skGap(u, e) <= q.maxR)) {
      pay("A", "so it can shoot this round");
      const p3 = skAIMovePlan(u);
      if (p3.k === "move") skDoMove(u, p3.x, p3.y, skMoveCheck(u, p3.x, p3.y)); else skHoldMove(u);
      return true;
    }
  }
  if (skSpawnOK(u) && g.cp[s] >= 2 && skPax(u).length < 2 && skPaxB(u) + 6 <= q.cap * u.bases && p.k !== "assault") { skSpawn(u); return true; }
  if (skRule(u, "Damage Control") && g.cp[s] >= 2 && u.res < 3 && !u.eng.length && p.k !== "assault" && (u.tok.includes("A") || p.k === "hold")) { skDCtrl(u); return true; }
  if (skRule(u, "Displacement") && g.cp[s] >= 2 && !u.eng.length && p.k !== "assault") {
    const now = skScorePos(u, p.k === "move" ? {x: p.x, y: p.y} : u, "A");
    let best = null, bv = now + 30;
    for (let x = 6; x < SK_W; x += 8) for (let y = 5; y < SK_H; y += 7.5) {
      if (!skTeleCheck(u, x, y).ok) continue;
      const v = skScorePos(u, {x, y}, "A") * (q.ranged ? 0.9 : 1);
      if (v > bv) { bv = v; best = {x, y}; }
    }
    if (best) { skDisplace(u, best.x, best.y); return true; }
  }
  return false;
}

function skReactSO(t, u) {
  const s = t.side, keys = ["blazeaway", "nohcharger", "highvelocityammo", "bornoffire"].filter(k => skSOShootOK(t, u, k, true) && skSOAvail(s, k, t));
  if (!keys.length || ((skAI(s)) && !skTac(s, 9))) return null;
  const base = skPlan(t, u, {reaction: true}).ev;
  let best = null, bv = base + 0.3;
  keys.forEach(k => { const v = skPlan(t, u, {reaction: true, so: k}).ev; if (v > bv) { bv = v; best = k; } });
  for (const k of keys) {
    const c = skSOAvail(s, k, t);
    if (c && skAsk(s, {t: skSO(s, k)[0], q: `${t.p.n} is about to fire Overwatch at the assaulting ${u.p.n}. ${t.lbl} ${SK_SOFX[k]}. Use it for ${c} Command Point${c > 1 ? "s" : ""}?`, cost: c, yes: `Use it (${c} CP)`, ai: k === best})) {
      SK.g.soAt[s] = SK.g.actN;
      skLog(`${skSO(s, k)[0]} (${c} CP): ${t.lbl} ${SK_SOFX[k]}.`, s);
      return k;
    }
  }
  return null;
}

function skDoAssault(u, t, spot, o = {}) {
  const g = SK.g, qu = skQ(u), qt = skQ(t);
  const ox = u.x, oy = u.y;
  const arm = skArmed(u);
  g.soArm = null;
  const used = arm && ["unnaturalsprinters", "auraofterror", "burrowingattack", "narcoticfrenzy"].includes(arm) && skSOPay(u.side, arm, u) ? arm : null;
  if (!t.pin && !t.eng.length && skSOAsk(t.side, "vibroshield", t, `${u.p.n} declares a Sprint to assault ${t.p.n}`, skMeleeEV(u, t) >= 1)) (u.so = u.so || {})["vib:" + t.id] = g.round;
  const ob = skBasesAt(u, ox, oy);
  u.x = spot.x; u.y = spot.y;
  if (skBld(t) < 0 && skBld(u) < 0 && !spot.c.sec && u.bases > 1) skPileAuto(u, [t], (qu.spr || qu.adv || 6) + (used === "unnaturalsprinters" ? 3 : 0) + (used === "narcoticfrenzy" ? qu.adv : 0), ob, false, used === "burrowingattack" ? null : (qu.adv || 0) + (used === "unnaturalsprinters" ? 3 : 0));
  const tB = skBld(t) >= 0, hind = (spot.c.diff && used !== "burrowingattack") || tB;
  u.tok = [hind ? "C1" : "C"];
  if (tB && skDemAL(u).length && skAsk(u.side, {t: "Attack the building?", q: `${u.lbl} can put all its assault attacks into the building ${t.lbl} occupies instead of the unit (+1 to hit; if a Demolisher attack hits, one die needing ${9 - Math.max(...skDemAL(u).map(l => l.ap))}+ collapses it and destroys ${t.lbl})`, cost: 0, yes: "Attack the building", ai: Math.max(...skDemAL(u).map(l => l.ap)) >= 2})) { u.atkB = skBld(t); skLog(`${u.lbl} will attack the building instead of ${t.lbl}.`, u.side); }
  u.eng.push(t.id);
  t.eng.push(u.id);
  skLog(`${u.lbl} ${spot.c.sec ? "assaults from its building section into the next one, against" : `sprints ${spot.c.d.toFixed(1)}" and assaults`} ${t.lbl}${tB ? ` in a building (always hindered: Combat -1${qu.type === "Bike" ? "; Bikes also -1 to hit" : ""})` : hind ? " (hindered by terrain: Combat -1)" : spot.c.diff ? " (Burrowing Attack: not hindered)" : ""}.`, u.side);
  g.fx = [{k: "move", x1: ox, y1: oy, x2: u.x, y2: u.y, s: u.side}];
  if (used === "auraofterror") { const p = skPinOn(t, "Aura of Terror"); if (p) skLog(p.trim(), u.side); }
  if (used === "burrowingattack") skSetSt(u, "burrowingattack");
  if (used === "narcoticfrenzy") skSetSt(u, "narcoticfrenzy");
  if (t.tok.includes("O")) {
    const so = skReactSO(t, u);
    const r = skShoot(t, u, {reaction: true, burrow: used === "burrowingattack", so});
    t.tok = t.tok.filter(x => x !== "O");
    if (!r.fired && !qt.cmd) t.tok.push("C");
  }
  if (used === "narcoticfrenzy" && skAlive(u)) { skRemove(u, 1); skLog(`Narcotic Frenzy: ${u.lbl} loses 1 base after the charge.`, u.side); skWipeCheck(); }
  u.mvR = g.round; u.mvS = true; u.mvD = spot.c.d;
  if (qt.cmd) t.tok = [];
  else {
    const keep = qt.sh ? !qu.sh : (qt.vws && !qu.vws);
    if (!keep) t.tok = t.tok.map(x => (x === "S" || x === "A") ? "C" : x).filter((x, i, a) => a.indexOf(x) === i);
  }
  if (!o.free && !skAI(u.side) && skAlive(u) && skAlive(t) && u.eng.includes(t.id) && skPileOK(u) && u.bases > 1 && !spot.c.sec) {
    g.pile = [u.id]; g.pileAI = []; g.pileM = {id: u.id, t: t.id, ob: ob.map(b => ({x: b.x, y: b.y})), bud: (qu.spr || qu.adv || 6) + (used === "unnaturalsprinters" ? 3 : 0) + (used === "narcoticfrenzy" ? qu.adv : 0), bdf: used === "burrowingattack" ? null : (qu.adv || 0) + (used === "unnaturalsprinters" ? 3 : 0)};
    g.step = "pile"; skPileView();
  }
  if (!o.free) skAfter(u.side);
}

function skMIS(u) {
  const g = SK.g, q = skQ(u);
  if (q.type !== "Infantry" || u.eng.length || !skSOAvail(u.side, "moveitsoldier", u)) return;
  if (skAI(u.side)) {
    if (!skTac(u.side, 9) || g.cp[u.side] < 2) return;
    const p = skAIMovePlan(u, false, {max: q.adv, after: "none"});
    if (p.k === "move" && p.gain > 12 && skSOPay(u.side, "moveitsoldier", u, `advances ${Math.hypot(p.x - u.x, p.y - u.y).toFixed(1)}" after shooting`)) { g.fx.push({k: "move", x1: u.x, y1: u.y, x2: p.x, y2: p.y, s: u.side}); u.x = p.x; u.y = p.y; }
    return;
  }
  g.step = "msold"; g.msId = u.id;
}

function skSOShootOK(u, t, k, react) {
  const g = SK.g, q = skQ(u);
  if (k === "nohcharger") return (q.inf || q.type === "Bike") && q.w.some(w => !w.a && /Noh/i.test(w.n));
  if (k === "highvelocityammo") return q.inf && !!t && skQ(t).vws;
  if (k === "bornoffire") return q.inf;
  if (k === "blazeaway") return (react || (g.phase === "overwatch" && u.tok.includes("O"))) && q.w.some(w => !w.a && /Laser Rifle/i.test(w.n));
  return false;
}

function skDoShoot(u, t, o = {}) {
  const g = SK.g, G = o.bomb ? null : skPWG(u);
  let rest = null;
  if (G) {
    const L = u.pwl || G.map((_, i) => i), cur = skPWPick(u, t, o);
    if (cur < 0) return {fired: false, why: "None of its remaining weapons can hit that unit"};
    rest = L.filter(i => i !== cur);
    o = Object.assign({}, o, {only: G[cur].idx});
  }
  const r = skShoot(u, t, o);
  if (!r.fired) return r;
  g.soArm = null;
  if (G && skAlive(u)) {
    const left = rest.filter(i => g.units.some(e => e.side !== u.side && skAlive(e) && skPlan(u, e, {only: G[i].idx}).ok));
    if (left.length) {
      u.pwl = left; g.actU = u.id; SK.pv = null;
      skLog(`Primary Weapon: ${u.lbl} can fire its ${left.map(i => G[i].n).join(" and ")} at another target.`, u.side);
      const go = () => { if (skAI(u.side)) skKick(); else { SK.sel = u.id; skSave(); skRender(); } };
      if (!skPending(u.side, go)) go();
      return r;
    }
  }
  skShotDone(u);
  return r;
}

function skBombPt(a, x, y) {
  const g = SK.g, TR = 1.2, cx0 = x, cy0 = y;
  g.stU[a.side].bombard = 1;
  const face = skD8();
  let px = x, py = y, how;
  if (face <= 3) how = `on target (Targeting Die ${face})`;
  else { const dist = [3, 3, 4, 5, 6][face - 4], ang = Math.random() * Math.PI * 2; px += Math.cos(ang) * dist; py += Math.sin(ang) * dist; how = `scatters ${dist}" (Targeting Die ${face})`; }
  const edge = (cx, cy) => cx - TR <= 0 || cx + TR >= SK_W || cy - TR <= 0 || cy + TR >= SK_H;
  const foes = g.units.filter(e => e.side !== a.side && skAlive(e));
  skLog(`${a.lbl} calls in the Bombardment Fire stratagem instead of firing its own weapons (Blast (4), AP1, Indirect only, Pinning): the first template ${how}.`, a.side);
  g.fx = [{k: "shot", x1: a.x, y1: a.y, x2: px, y2: py, s: a.side}];
  if (edge(px, py)) { skLog("The first template touches the table edge, so the whole Bombardment is removed.", a.side); return skShotDone(a); }
  const tpl = [{x: px, y: py}];
  for (let i = 0; i < 3; i++) {
    const f = skD8();
    let ang = Math.random() * Math.PI * 2;
    if (f <= 3 && foes.length) { let bv = -1; for (let k = 0; k < 12; k++) { const aa = k / 12 * Math.PI * 2, qx = px + Math.cos(aa) * TR * 2, qy = py + Math.sin(aa) * TR * 2, v = foes.filter(e => skGapC(qx, qy, TR, e) <= 0).length - g.units.filter(e => e.side === a.side && skAlive(e) && skGapC(qx, qy, TR, e) <= 0).length * 2; if (v > bv) { bv = v; ang = aa; } } }
    const c = {x: px + Math.cos(ang) * TR * 2, y: py + Math.sin(ang) * TR * 2};
    if (!edge(c.x, c.y)) tpl.push(c);
  }
  g.bombT = {r: g.round, t: tpl, aim: {x: cx0, y: cy0}};
  const hitU = g.units.filter(e => skAlive(e)).map(e => {
    const k = tpl.filter(c => skGapC(c.x, c.y, TR, e) <= 0).length;
    if (!k) return null;
    const qe = skQ(e), cov = skBld(e) >= 0 ? 1 : qe.d <= 1.05 ? 3 : qe.d <= 1.7 ? 2 : 1;
    return {e, n: Math.min(e.bases, k * cov)};
  }).filter(Boolean);
  if (!hitU.length) { g.fx = g.fx.concat(tpl.map(c => ({k: "tpl", x: c.x, y: c.y}))); skLog(`${tpl.length} template${tpl.length > 1 ? "s" : ""} land${tpl.length > 1 ? "" : "s"} with no unit under ${tpl.length > 1 ? "them" : "it"}.`, a.side); return skShotDone(a); }
  hitU.forEach(({e, n}) => { if (skAlive(e) && skAlive(a)) skShoot(a, e, {bomb: true, bombPt: true, bombDice: n}); });
  g.fx = [{k: "shot", x1: a.x, y1: a.y, x2: px, y2: py, s: a.side}].concat(tpl.map(c => ({k: "tpl", x: c.x, y: c.y})));
  skShotDone(a);
}
function skShotDone(u) {
  const g = SK.g;
  u.pwl = null;
  u.tok = u.tok.filter(x => !(g.phase === "overwatch" ? x === "O" : (x === "C" || x === "C1")));
  if (g.phase === "shoot" && skAlive(u)) skMIS(u);
  skAfter(u.side);
}

function skHoldFire(u) {
  const g = SK.g;
  if (u.pwl) { skLog(`${u.lbl} does not fire its other weapons.`, u.side); g.fx = []; skShotDone(u); return; }
  if (g.phase === "overwatch") { u.tok = u.tok.filter(x => x !== "O"); u.tok.push("C"); skLog(`${u.lbl} holds fire and keeps a Combat order for the Shooting Phase.`, u.side); }
  else { u.tok = u.tok.filter(x => x !== "C" && x !== "C1"); skLog(`${u.lbl} does nothing.`, u.side); }
  g.fx = [];
  skAfter(u.side);
}

function skDoFight(u) {
  const g = SK.g;
  if (skBAP(u)) { skBldFight(u); skAfter(u.side); return; }
  const c = skFight(u);
  c.filter(x => !skHum(x.side)).forEach(skAIConsol);
  const mine = c.filter(x => skHum(x.side));
  if (mine.length) { g.consol = mine.map(x => x.id); g.step = "consol"; }
  if ((g.pile || []).length) { g.step = "pile"; skPileView(); }
  skAfter(u.side);
}

function skConsolDone() {
  const g = SK.g;
  g.step = ""; g.consol = []; g.msId = null; g.disT = null;
  const a = g.after;
  g.after = -1;
  if (a === -2) { skPhaseDone(); return; }
  g.acts[a]--;
  skAfter(a);
}

function skConsolCheck(u, x, y) {
  const g = SK.g, c = skMoveCheck(u, x, y, {max: 3});
  if (c.ok) return c;
  const bi = g.ter.findIndex(t => t.t === "block" && skIn(x, y, t));
  if (bi >= 0 && skBld(u) < 0 && skFootD({rect: g.ter[bi], x, y}, u) <= 0.3) { const c2 = skEnterCheck(u, bi, {max: 99}); if (c2.ok) return Object.assign(c2, {d: 0}); return c2; }
  return c;
}
function skAIConsol(u) {
  const g = SK.g;
  let best = null, bs = -1e9;
  g.ter.forEach(t => {
    if (t.t !== "block") return;
    const c = skConsolCheck(u, t.x + t.w / 2, t.y + t.h / 2);
    if (!c.ok) return;
    const s = skScorePos(u, {x: c.x, y: c.y}, "none") + 3;
    if (s > bs) { bs = s; best = {x: c.x, y: c.y, enter: true}; }
  });
  for (let i = 0; i < 16; i++) {
    const ang = i / 16 * Math.PI * 2;
    for (const r of [1.5, 3]) {
      const x = u.x + Math.cos(ang) * r, y = u.y + Math.sin(ang) * r;
      if (!skConsolCheck(u, x, y).ok) continue;
      const s = skScorePos(u, {x, y}, "none");
      if (s > bs) { bs = s; best = {x, y}; }
    }
  }
  if (best && bs > skScorePos(u, u, "none") + 1) { skLog(best.enter ? `${u.lbl} consolidates into the building.` : `${u.lbl} consolidates ${Math.hypot(best.x - u.x, best.y - u.y).toFixed(1)}".`, u.side); u.x = best.x; u.y = best.y; if (best.enter) u.bldR = g.round; }
}

function skClaims() {
  const g = SK.g;
  const res = g.obj.map(() => [0, 0]);
  g.units.forEach(u => {
    if (!skAlive(u)) return;
    let bi = -1, bd = 1e9;
    g.obj.forEach((o, i) => { const d = Math.hypot(u.x - o.x, u.y - o.y) - skR(u); if (d <= 3 && d < bd) { bd = d; bi = i; } });
    if (bi >= 0) res[bi][u.side] += skUS(u);
  });
  if (g.phase === "end" && g.mp) res.forEach((r, i) => { r[0] += g.mp[0][i] * 2; r[1] += g.mp[1][i] * 2; });
  return res.map(r => r[0] > r[1] ? 0 : r[1] > r[0] ? 1 : -1);
}

function skEndPhase() {
  const g = SK.g;
  g.phase = "end"; g.step = ""; SK.sel = null; SK.pv = null; g.fx = [];
  g.einfo = []; g.cour = []; g.mp = [g.obj.map(() => 0), g.obj.map(() => 0)]; g.osa = []; g.osaN = [0, 0];
  g.eq = pcP(g) ? [g.init, 1 - g.init] : [0, 1];
  skEndRules();
  const fo = 1 - g.init, foHas = skSO(fo, "maximiseprofits") || skSO(fo, "onestepahead");
  if (!skAI(g.init) && foHas && skEndSOOpen(g.init)) { g.step = "endord"; skSave(); skRender(); return; }
  skEndSO();
}
function skEndOrd(first) {
  const g = SK.g, me = g.init;
  g.eq = first === 0 ? [0, 1] : [1, 0]; g.step = "";
  skLog(`End Phase orders: ${first === 0 ? "you declare first" : "the AI declares first"} (${me ? "the AI has" : "you have"} the Initiative).`, me);
  skEndSO();
}

function skObjCmd(side, i) {
  const o = SK.g.obj[i];
  return SK.g.units.some(c => c.side === side && skAlive(c) && skQ(c).cmd && Math.hypot(c.x - o.x, c.y - o.y) - skR(c) <= skQ(c).cr);
}

function skMPObjs(side) {
  const g = SK.g;
  if (!skSO(side, "maximiseprofits")) return [];
  const {res} = skObjUS();
  return g.obj.map((o, i) => ({i, us: res[i]})).filter(x => x.us[0] > 0 && x.us[1] > 0 && skObjCmd(side, x.i));
}

function skOSAUnits(side) {
  const g = SK.g;
  if (!skSO(side, "onestepahead") || g.cp[side] < 1) return [];
  const cmds = g.units.filter(c => c.side === side && skAlive(c) && skQ(c).cmd).length;
  if (g.osaN[side] >= cmds) return [];
  return g.units.filter(u => u.side === side && skAlive(u) && !u.eng.length && !g.osa.includes(u.id) && skInCR(u) && skQ(u).adv > 0);
}

function skEndSOOpen(s) { const g = SK.g; return g.cp[s] > 0 && (skMPObjs(s).length > 0 || skOSAUnits(s).length > 0); }

function skEndSO() {
  const g = SK.g;
  while (g.eq.length) {
    const s = g.eq[0];
    if (skAI(s)) { if (skTac(s, 9)) skAIEndSO(s); g.eq.shift(); continue; }
    if (skEndSOOpen(s)) { g.step = "endso"; SK.sel = null; SK.pv = null; skSave(); skRender(); return; }
    g.eq.shift();
  }
  g.step = ""; SK.sel = null; SK.pv = null;
  skCourStart();
}

function skMP(side, i) {
  const g = SK.g;
  if (g.cp[side] < 1 || !skMPObjs(side).some(x => x.i === i)) return false;
  g.cp[side]--; g.mp[side][i]++;
  skLog(`Maximise Profits (1 CP): +2 US on Objective ${g.obj[i].n} (now +${g.mp[side][i] * 2}).`, side);
  return true;
}

function skOSA(u, x, y, d) {
  const g = SK.g, q = skQ(u), c = d <= q.adv + 0.01 ? 1 : 2;
  if (g.cp[u.side] < c) return false;
  g.cp[u.side] -= c; g.osaN[u.side]++; g.osa.push(u.id);
  g.fx = [{k: "move", x1: u.x, y1: u.y, x2: x, y2: y, s: u.side}];
  u.x = x; u.y = y;
  skLog(`One Step Ahead (${c} CP): ${u.lbl} makes ${c === 1 ? "an Advance" : "a Sprint"} move of ${d.toFixed(1)}".`, u.side);
  return true;
}

function skAIEndSO(s) {
  const g = SK.g;
  let n = 0;
  while (n++ < 4) {
    const us = skOSAUnits(s);
    let best = null;
    us.forEach(u => {
      const q = skQ(u);
      [[q.adv, 1], [q.spr, 2]].forEach(([mx, c]) => {
        if (g.cp[s] < c) return;
        const p = skAIMovePlan(u, false, {max: mx, after: "none"});
        if (p.k === "move" && p.gain - 12 * c > 10 && (!best || p.gain - 12 * c > best.v)) best = {u, p, v: p.gain - 12 * c};
      });
    });
    if (!best) break;
    skOSA(best.u, best.p.x, best.p.y, Math.hypot(best.p.x - best.u.x, best.p.y - best.u.y));
  }
  skMPObjs(s).forEach(({i, us}) => {
    const mine = us[s] + g.mp[s][i] * 2, theirs = us[1 - s] + g.mp[1 - s][i] * 2;
    if (mine > theirs) return;
    const need = Math.floor((theirs - mine) / 2) + 1;
    if (need <= g.cp[s]) for (let k = 0; k < need; k++) skMP(s, i);
  });
}

function skEndRules() {
  const g = SK.g;
  g.units.forEach(u => {
    if (!skAlive(u) || !u.qf) return;
    const n = u.qf;
    u.qf = 0;
    const k = skRemove(u, n);
    g.einfo.push(`Quick-fix: ${u.lbl} loses the ${k} base${k > 1 ? "s" : ""} it kept going this round`);
  });
  g.units.forEach(u => {
    if (!u.cor) return;
    u.cor = 0;
    if (!skAlive(u)) return;
    const q = skQ(u), v = skD8();
    let txt = `Corrosive: ${u.lbl} rolls ${v} against Armour ${q.AR} (must beat it)`;
    if (v === 1 || v <= q.AR) { g.einfo.push(txt + ", no damage"); return; }
    const sv = skSV(u);
    if (sv) { const r = skD8(); txt += `, save ${sv}+ [${r}]`; if (r !== 1 && r >= sv) { g.einfo.push(txt + ", saved"); return; } }
    if (u.res) { u.res--; g.einfo.push(txt + ", a Resilience token stops it"); return; }
    skRemove(u, 1);
    g.einfo.push(txt + `, 1 base lost${skAlive(u) ? "" : " and the unit is destroyed"}`);
  });
  skWipeCheck();
}

function skCourStart() {
  const g = SK.g;
  g.courD = [];
  [0, 1].filter(skAI).forEach(s => {
    const pinned = g.units.filter(u => u.side === s && skAlive(u) && u.pin).sort((a, b) => (skTac(s) ? (skOnObj(b) ? 50 : 0) - (skOnObj(a) ? 50 : 0) : 0) + skVal(b) - skVal(a));
    let n = 0;
    while (g.cp[s] > 0 && pinned[n]) { pinned[n].pin = false; g.cp[s]--; n++; }
    if (n) g.einfo.push(`${SK_SIDE[s]}: Courage! clears ${n} pin${n > 1 ? "s" : ""} (${pinned.slice(0, n).map(u => u.lbl).join(", ")})`);
  });
  skCourNext();
}

function skEndSODone() { const g = SK.g; g.eq.shift(); SK.sel = null; SK.pv = null; skEndSO(); }

function skCourageOpen(s) {
  const g = SK.g;
  return !skAI(s) && g.cp[s] > 0 && g.units.some(u => u.side === s && skAlive(u) && u.pin);
}
function skCourNext(done) {
  const g = SK.g;
  g.courD = g.courD || [];
  if (done) g.courD.push(skMe());
  const s = [0, 1].find(x => !g.courD.includes(x) && skCourageOpen(x));
  if (s == null) { skEndPhase2(); return; }
  g.courS = s; g.step = "courage"; skSave(); skRender();
}

function skCourage(id) {
  const g = SK.g, u = skUnit(id);
  if (!u || !u.pin || u.side !== skMe() || g.cp[u.side] < 1) return;
  u.pin = false; g.cp[u.side]--; g.cour.push({s: u.side, l: u.lbl});
  skCourNext();
}

function skCourageHtml() {
  const g = SK.g, pinned = g.units.filter(u => u.side === skMe() && skAlive(u) && u.pin);
  return `<b class="sk-flbl">Courage! Spend 1 Command Point to remove a Pin marker before the pin tests (you have ${g.cp[skMe()]} CP)</b>${pinned.map(u => `<button class="tbtn primary" data-skcour="${u.id}">Clear ${esc(u.lbl)}</button>`).join("")}<button class="tbtn" data-sk="courdone">Roll pin tests</button>`;
}

function skEndPhase2() {
  const g = SK.g;
  g.step = "";
  const info = g.einfo || [];
  [0, 1].forEach(s => { const L = (g.cour || []).filter(x => x.s === s); if (L.length) info.push(`${SK_SIDE[s]}: Courage! clears ${L.length} pin${L.length > 1 ? "s" : ""} (${L.map(x => x.l).join(", ")})`); });
  g.units.forEach(u => {
    if (!skAlive(u) || !u.pin) return;
    const nerve = parseInt(FAC[g.fids[u.side]].nerve) || 5;
    const two = skQ(u).cmd || g.units.some(c => c.side === u.side && skAlive(c) && skQ(c).cmd && c.id !== u.id && skFootD(c, u) <= skQ(c).cr);
    const r = two ? [skD8(), skD8()] : [skD8()];
    const nm = skNerveMod(u);
    let ok = Math.max(...r) + nm.m >= nerve, tw = "";
    const tow = ok && skTower([u]);
    if (tow) { const r2 = two ? [skD8(), skD8()] : [skD8()]; tw = `, passed but re-rolled for Tower of Terror (${tow.lbl}) [${r2.join(" ")}]`; ok = Math.max(...r2) + nm.m >= nerve; }
    if (ok) u.pin = false;
    info.push(`${u.lbl} pin test ${nerve}+${nm.t ? " (" + nm.t + ")" : ""} [${r.join(" ")}]${tw}: ${ok ? "cleared" : "stays pinned"}`);
  });
  info.push(...skRsvForce());
  skWipeCheck();
  g.cp = [0, 0];
  skScoreRound(info);
  let over = g.wiped != null;
  if (!over && g.round >= 6) over = true;
  if (!over && g.round === 5) { const r = skD8(); g.last6 = r; info.push(`Round 6 roll: ${r} (${r >= 5 ? "play Round 6" : "the game ends"})`); if (r < 5) over = true; }
  if (!over && g.obj.some(o => o.dyn)) { g.obj.forEach(o => { if (o.dyn) o.act = !o.act; }); info.push("Dynamic objectives flip over"); }
  g.endInfo = info;
  g.tahOpts = null; g.tahQ = [];
  if (!over && g.tahC) [0, 1].forEach(s => {
    if (!skStr(s).hold || g.stU[s].hold) return;
    const opts = g.tahC.map((c, i) => c === s && !g.obj[i].act ? i : -1).filter(i => i >= 0);
    if (!opts.length) return;
    if (skAI(s)) skTahUse(s, opts[0]); else g.tahQ.push({s, o: opts});
  });
  skTahNext();
  skLog(`End of Round ${g.round}. ${info.map(x => x.replace(/\.$/, "")).join(". ")}. Score: You ${g.vp[0]}, AI ${g.vp[1]}.`);
  if (over) { g.phase = "over"; const w = skWinner(); skLog((w === 0 ? "You win!" : w === 1 ? "The AI wins." : "The game is a draw.") + (g.tb ? ` VPs are tied, so total Unit Strength still in play decides: you ${g.tb[0]}, the AI ${g.tb[1]}.` : "")); }
  skSave();
  skRender();
}

function skAITokenE(u) {
  const t = skAIToken(u);
  if (skHeld(u) || !skErr(u.side, "tok", u.id)) return t;
  const o = skTokOpts(u).filter(x => x !== t && x !== "R" && x !== "H");
  return o.length ? o[skErrPick(u.side, "tok", u.id, o.length)] : t;
}
function skAIToken(u) {
  const g = SK.g, q = skQ(u);
  if (skHeld(u)) return q.ranged && !(q.AS != null && q.AS <= 4) ? "A" : "S";
  if (q.cap && skPax(u).length && !q.cmd) return "A";
  if (q.hovDep && u.hovR === g.round - 1 && skAlive(u) && (skPax(u).length || (skRule(u, "Alpha Strike") && g.units.some(e => e.side !== u.side && skAlive(e) && Math.hypot(e.x - u.x, e.y - u.y) <= q.maxR + 4)))) return "H";
  const foes = g.units.filter(e => e.side !== u.side && skAlive(e));
  if (!foes.length) return "A";
  const onObj = g.obj.some(o => Math.hypot(u.x - o.x, u.y - o.y) - skR(u) <= 3) && skUS(u) > 0;
  let now = 0, adv = 0, mel = 0;
  foes.forEach(e => {
    now = Math.max(now, skPlan(u, e, {phase: "overwatch", assumeO: true}).ev * skPPB(e));
    if (q.ranged) {
      const L = Math.hypot(e.x - u.x, e.y - u.y) || 1, step = Math.min(q.adv, Math.max(0, L - skR(u) - skR(e) - q.maxR * 0.8));
      const pos = {x: u.x + (e.x - u.x) / L * step, y: u.y + (e.y - u.y) / L * step};
      adv = Math.max(adv, skPlan(u, e, {pos, phase: "shoot"}).ev * skPPB(e));
    }
    if (!q.fly && !skQ(e).fly && !q.apc && q.AS != null) {
      const reach = Math.hypot(e.x - u.x, e.y - u.y) - skR(u) - skR(e);
      if (reach <= q.spr - 0.3) {
        const v = skMeleeEV(u, e) * skPPB(e) - skMeleeEV(e, u) * skPPB(u) * 0.8 - skPlan(e, u, {reaction: true}).ev * skPPB(u) * 0.4;
        mel = Math.max(mel, v);
      }
    }
  });
  if (q.fly) return q.ranged ? "A" : "S";
  if (mel > 0 && mel > Math.max(now, adv) * 1.1) return "S";
  if (skTac(u.side, 2)) {
    const danger = foes.some(e => skQ(e).AS != null && !skQ(e).fly && Math.hypot(e.x - u.x, e.y - u.y) - skR(u) - skR(e) <= skQ(e).spr + 0.5 && skMeleeEV(e, u) * skPPB(u) > skMeleeEV(u, e) * skPPB(e));
    if (danger && now > 0) return "O";
    if (!onObj && skUS(u) > 0 && g.round >= 2 && !(now > 0 || adv > 0)) {
      const dObj = Math.min(...g.obj.map(o => Math.hypot(u.x - o.x, u.y - o.y) - skR(u) - 3));
      if (dObj > q.adv && dObj <= q.spr) return "S";
    }
  }
  if (onObj) return now > 0 ? "O" : "A";
  if (now > 0 && now >= adv * 0.85) return "O";
  if (adv > 0) return "A";
  if (q.w.some(w => w.ind)) return "O";
  return "S";
}

function skScorePos(u, pos, after) {
  const g = SK.g, q = skQ(u), val = skVal(u);
  const tob = skTac(u.side, 4);
  const ghost = Object.assign({}, u, {x: pos.x, y: pos.y});
  const foes = g.units.filter(e => e.side !== u.side && skAlive(e));
  let s = 0;
  if (after === "A") foes.forEach(e => { s = Math.max(s, skPlan(u, e, {pos, phase: "shoot"}).ev * skPPB(e)); });
  let dn = 1e9;
  foes.forEach(e => { dn = Math.min(dn, Math.hypot(pos.x - e.x, pos.y - e.y) - skR(u) - skR(e)); });
  if (dn < 1e9) {
    if (q.ranged && q.maxR) s -= Math.max(0, dn - q.maxR) * 0.03 * val;
    if (!q.ranged || (q.AS != null && q.AS <= 5 && !q.apc)) s -= dn * 0.02 * val;
  }
  const us = skUS(u);
  if (us > 0) {
    let bd = 1e9;
    g.obj.forEach((o, i) => {
      const d = Math.hypot(pos.x - o.x, pos.y - o.y) - skR(u);
      const mine = g.units.filter(f => f.side === u.side && f.id !== u.id && skAlive(f) && Math.hypot(f.x - o.x, f.y - o.y) - skR(f) <= 3).reduce((a, f) => a + skUS(f), 0);
      const theirs = foes.filter(f => Math.hypot(f.x - o.x, f.y - o.y) - skR(f) <= 3).reduce((a, f) => a + skUS(f), 0);
      const want = (mine <= theirs ? 1 : 0.25) * (o.dyn && !o.act ? 0.35 : 1) * (g.scn && g.scn.sc === 4 && g.round < 3 ? 0.4 : 1);
      if (d <= 3) s += (tob ? (g.round >= 3 ? 90 : 50) : (g.round >= 3 ? 70 : 45)) * want * Math.min(1, us / 2);
      else bd = Math.min(bd, d * want);
    });
    if (bd < 1e9) s -= Math.min(bd, 40) * 0.6;
  }
  if (skCoverTer(u, pos.x, pos.y)) s += 0.1 * val;
  if (g.ter.some(t => t.t === "block" && skIn(pos.x, pos.y, t))) s += 0.12 * val;
  if (skTac(u.side, 6)) foes.forEach(e => {
    const qe = skQ(e);
    if (qe.AS == null || qe.fly || e.eng.length) return;
    const reach = Math.hypot(pos.x - e.x, pos.y - e.y) - skR(u) - skR(e);
    if (reach > qe.spr + 0.5) return;
    const net = skMeleeEV(e, ghost) * skPPB(u) - skMeleeEV(ghost, e) * skPPB(e);
    if (net > 0) s -= net * 0.5;
  });
  let thr = 0;
  foes.forEach(e => { if (!e.eng.length && skQ(e).ranged) thr += skPlan(e, ghost, {phase: "shoot", tpos: pos}).ev * skPPB(u); });
  s -= thr * 0.3;
  if (q.cmd) {
    const near = g.units.filter(f => f.side === u.side && f.id !== u.id && skAlive(f) && Math.hypot(f.x - pos.x, f.y - pos.y) <= q.cr).length;
    s += near * 2;
  }
  return s;
}

function skAIMovePlan(u, onlyAssault, o = {}) {
  const g = SK.g, q = skQ(u);
  if (o.max == null && u.tok.includes("S") && !u.eng.length) {
    let best = null, bv = 0;
    const acand = [];
    const reach = skTac(u.side, 9) ? ["unnaturalsprinters", "narcoticfrenzy"].filter(k => (k === "narcoticfrenzy" ? q.inf : q.inf || q.type === "Walker") && skSOAvail(u.side, k, u) && g.cp[u.side] >= 2) : [];
    g.units.forEach(e => {
      if (e.side === u.side || !skAlive(e) || skCanAssault(u, e)) return;
      let spot = skAssaultSpot(u, e), so = null;
      if (!spot) for (const k of reach) { const keep = g.soArm; g.soArm = {id: u.id, k}; spot = skAssaultSpot(u, e); g.soArm = keep; if (spot) { so = k; break; } }
      if (!spot) return;
      let v = skMeleeEV(u, e) * skPPB(e) * 1.2 - skMeleeEV(e, u) * skPPB(u) * 0.8;
      if (so === "narcoticfrenzy") v -= skPPB(u) * 1.5;
      if (e.tok.includes("O")) v -= skPlan(e, u, {reaction: true}).ev * skPPB(u);
      if (g.obj.some(o => Math.hypot(e.x - o.x, e.y - o.y) - skR(e) <= 3)) v += 15;
      if (q.cmd) v -= 20;
      if (skTac(u.side, 8)) { v += skSwing(e, skMeleeEV(u, e)) * (g.round >= 3 ? 5 : 3) * 6; if (v < skVal(u) * 0.15) return; }
      if (v > 0) acand.push({k: "assault", t: e, spot, so});
      if (v > bv) { bv = v; best = {k: "assault", t: e, spot, so}; }
    });
    if (best && skErr(u.side, "asl", u.id)) best = skErrPick(u.side, "asl", u.id, 2) ? acand[skErrPick(u.side, "asl2", u.id, acand.length)] : null;
    if (best) return best;
  }
  if (onlyAssault) return null;
  const max = o.max != null ? o.max : u.tok.includes("S") ? q.spr : q.adv;
  if (max <= 0) return {k: "stay"};
  const after = o.after || (u.tok.includes("A") ? "A" : "none"), mo = o.max != null ? {max: o.max, dcap: true} : {};
  const cands = [];
  for (const f of [0.35, 0.7, 1]) for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + f; cands.push({x: u.x + Math.cos(a) * max * f, y: u.y + Math.sin(a) * max * f}); }
  const tg = [];
  g.obj.forEach(o => tg.push(o));
  g.units.forEach(e => { if (e.side !== u.side && skAlive(e)) tg.push(e); });
  tg.forEach(t => { const L = Math.hypot(t.x - u.x, t.y - u.y) || 1; [1, 0.6].forEach(f => cands.push({x: u.x + (t.x - u.x) / L * max * f, y: u.y + (t.y - u.y) / L * max * f})); });
  if (q.inf || q.type === "Walker") g.ter.forEach(t => { if (t.t === "block" && skRectD(t, u.x, u.y) < max) cands.push({x: t.x + t.w / 2, y: t.y + t.h / 2}); });
  const s0 = u.eng.length ? -1e9 : skScorePos(u, u, after) + 0.5;
  let best = null, bs = s0;
  const legal = [];
  cands.forEach(c => {
    const chk = skMoveCheck(u, c.x, c.y, mo);
    if (!chk.ok) {
      const L = Math.hypot(c.x - u.x, c.y - u.y);
      if (!chk.max || L <= chk.max) return;
      c = {x: u.x + (c.x - u.x) / L * chk.max * 0.98, y: u.y + (c.y - u.y) / L * chk.max * 0.98};
      if (!skMoveCheck(u, c.x, c.y, mo).ok) return;
    }
    const s = skScorePos(u, c, after);
    legal.push({c, s});
    if (s > bs) { bs = s; best = c; }
  });
  if (legal.length > 1 && skErr(u.side, "mv", u.id)) { const alt = legal.filter(l => l.c !== best); const l = alt[skErrPick(u.side, "mv", u.id, alt.length)]; best = l.c; bs = l.s; }
  if (q.fly && !best) {
    for (let i = 0; i < 24 && !best; i++) { const a = i / 24 * Math.PI * 2, c = {x: u.x + Math.cos(a) * q.adv, y: u.y + Math.sin(a) * q.adv}; if (skMoveCheck(u, c.x, c.y).ok) best = c; }
  }
  return best ? {k: "move", x: best.x, y: best.y, gain: bs - s0} : {k: "stay", gain: 0};
}

function skAIStep(side = 1) { return skRun(() => skAIStep0(side)); }

function skAIStep0(side) {
  const g = SK.g;
  if (!g || g.turn !== side || g.step || !["move", "overwatch", "shoot", "fight"].includes(g.phase)) return;
  const el = skElig(side);
  if (!el.length) { skAfter(side); return; }
  if (g.phase === "move") {
    let pick = null;
    const tbl = el.filter(u2 => !skHeld(u2));
    for (const u2 of tbl) { if (!u2.tok.includes("S") || u2.eng.length) continue; const p2 = skAIMovePlan(u2, true); if (p2) { pick = {u: u2, p: p2}; break; } }
    if (!pick && !tbl.length) { skAIHeld(el[0]); return; }
    if (!pick) pick = {u: tbl[0], p: skAIMovePlan(tbl[0])};
    const {u, p} = pick;
    const qh = skQ(u), hov = qh.hovDep && qh.fly0 && (skPax(u).length || (skRule(u, "Alpha Strike") && g.units.some(e => e.side !== side && skAlive(e) && Math.hypot(e.x - (p.x || u.x), e.y - (p.y || u.y)) <= qh.maxR)));
    if (skAIUnitRules(u, p)) return;
    if (g.ai[side] && p.k !== "assault" && (p.gain || 0) < 3 && u.tok.includes("S") && !u.eng.length && skDemAL(u).length) {
      const bb = skAIBldPick([u], (u2, bi) => skBldAslCheck(u2, bi).ok);
      if (bb) { skBldAssault(u, bb.bi, skBldAslCheck(u, bb.bi)); return; }
    }
    if (skTac(side, 9)) skAIMoveSO(u, p);
    if (p.k === "assault") skDoAssault(u, p.t, p.spot);
    else if (p.k === "move") skDoMove(u, p.x, p.y, skMoveCheck(u, p.x, p.y), {hover: hov});
    else if (hov && u.tok.some(t => t === "A" || t === "S")) skDoMove(u, u.x, u.y, {d: 0}, {hover: true, how: "stays put"});
    else skHoldMove(u);
    return;
  }
  const fe = el.find(u => u.eng.length || skBAP(u));
  if (g.phase === "fight" || (g.mixed && fe)) { skDoFight(fe || el[0]); return; }
  const mid = el.find(u => u.pwl);
  if (mid) {
    let b2 = null, v2 = -1;
    g.units.forEach(e => { if (e.side === side || !skAlive(e)) return; const p = skPlan(mid, e, {only: skPWOnly(mid, e, {})}); if (p.ok) { const v = skShotVal(mid, e, p); if (v > v2) { v2 = v; b2 = e; } } });
    if (b2) skDoShoot(mid, b2); else skHoldFire(mid);
    return;
  }
  let best = null, bv = 0;
  const useSO = skTac(side, 9);
  el.forEach(u => g.units.forEach(e => {
    if (e.side === side || !skAlive(e)) return;
    const p = skPlan(u, e);
    if (p.ok) { const v = skShotVal(u, e, p); if (v > bv) { bv = v; best = {u, e, so: null}; } }
    if (skBombOK(u)) { const pb = skPlan(u, e, {bomb: true}); if (pb.ok) { const vb = skShotVal(u, e, pb); if (vb > bv) { bv = vb; best = {u, e, so: null, bomb: true}; } } }
    if (!useSO) return;
    ["nohcharger", "highvelocityammo", "bornoffire", "blazeaway"].forEach(k => {
      const c = skSOShootOK(u, e, k) && skSOAvail(side, k, u);
      if (!c || g.cp[side] < c + 1) return;
      const p2 = skPlan(u, e, {so: k});
      if (!p2.ok) return;
      const v2 = skShotVal(u, e, p2) - 12 * c;
      if (v2 > bv) { bv = v2; best = {u, e, so: k}; }
    });
  }));
  if (best && skErr(side, "sh", best.u.id)) {
    const alt = [];
    el.forEach(u => g.units.forEach(e => { if (e.side !== side && skAlive(e) && !(u === best.u && e === best.e) && skPlan(u, e).ok) alt.push({u, e, so: null}); }));
    if (alt.length) best = alt[skErrPick(side, "sh", best.u.id, alt.length)];
  }
  if (best && best.bomb) skBombPt(best.u, best.e.x, best.e.y);
  else if (best) skDoShoot(best.u, best.e, {so: best.so});
  else { const bb = g.ai[side] ? skAIBldPick(el, (u, bi) => skBldShotCheck(u, bi).ok) : null; if (bb) skShootBld(bb.u, bb.bi); else skHoldFire(el[0]); }
}
function skBldWorth(side, bi) {
  const g = SK.g, t = g.ter[bi];
  if (!t || t.t !== "block" || skBldOcc(bi)) return 0;
  let v = 0;
  g.units.forEach(e => { if (e.side !== side && skAlive(e) && (skQ(e).inf || skQ(e).type === "Walker")) { const d = skRectD(t, e.x, e.y) - skR(e); if (d <= 12) v += 12 - d; } });
  g.obj.forEach(o => { if (skRectD(t, o.x, o.y) <= 4) v += 6; });
  return v;
}
function skAIBldPick(us, ok) {
  const g = SK.g;
  let best = null, bv = 4;
  us.forEach(u => g.ter.forEach((t, bi) => { if (t.t !== "block") return; const v = skBldWorth(u.side, bi); if (v > bv && ok(u, bi)) { bv = v; best = {u, bi}; } }));
  return best;
}

function skAIMoveSO(u, p) {
  const g = SK.g, s = u.side, q = skQ(u);
  const can = (k, need) => skSOAvail(s, k, u) && g.cp[s] >= skSOAvail(s, k, u) + (need || 0);
  if (p.k === "assault") {
    if (p.so) { g.soArm = {id: u.id, k: p.so}; return; }
    const t = p.t, ks = [];
    if (p.spot.c.diff || t.tok.includes("O")) ks.push("burrowingattack");
    if (!t.pin && !skKw(t, "Unflinching")) ks.push("auraofterror");
    ks.push("burrowingattack");
    for (const k of ks) if (can(k, 1)) { g.soArm = {id: u.id, k}; return; }
    return;
  }
  if (q.cmd && can("triclinicshards", 1)) {
    const cr = q.cr, tg = g.units.filter(e => e.side !== s && skAlive(e) && !skSt(e, "triclinicshards") && skFootD(e, u) <= cr).sort((x, y) => skVal(y) + skThreat(y) - skVal(x) - skThreat(x))[0];
    if (tg && skSOPay(s, "triclinicshards", u, `marks ${tg.lbl}: +1 to hit it this round`)) { skSetSt(tg, "triclinicshards"); return; }
  }
  const pos = p.k === "move" ? {x: p.x, y: p.y} : {x: u.x, y: u.y}, ghost = Object.assign({}, u, pos);
  let thr = 0;
  g.units.forEach(e => { if (e.side !== s && skAlive(e) && !e.eng.length && skQ(e).ranged && e.tok.some(x => x === "O" || x === "C" || x === "A")) thr += skPlan(e, ghost, {phase: "shoot", tpos: pos}).ev; });
  if (u.tok.includes("S") && p.k === "move" && q.inf && can("gogogo", 1)) {
    let sh = 0;
    g.units.forEach(e => { if (e.side !== s && skAlive(e)) sh = Math.max(sh, skPlan(u, e, {pos, phase: "shoot"}).ev * skPPB(e)); });
    if (sh >= 25) { g.soArm = {id: u.id, k: "gogogo"}; return; }
  }
  if (thr < 1 || skCoverTer(u, pos.x, pos.y)) return;
  for (const k of ["hunkerdown", "inkmist"]) if ((k === "inkmist" ? q.type === "Infantry" : q.inf) && !skSt(u, k) && can(k, 1)) { if (skSOPay(s, k, u)) skSetSt(u, k); return; }
  if (!q.veh && !skSV(u) && thr >= 1.5 && can("infection", 1) && skSOPay(s, "infection", u)) skSetSt(u, "infection");
}

function skOpen() {
  let el = document.getElementById("sk");
  if (!el) {
    el = document.createElement("div");
    el.id = "sk";
    el.className = "sk";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Epic Warpath battle");
    document.body.appendChild(el);
    el.addEventListener("click", skClick);
    el.addEventListener("change", skChange);
  }
  if (!SK.g) { const s = skLoadSaved(); if (s && s.phase !== "over") { SK.saved = s; } }
  try { const v = localStorage.getItem(SK_LS + ":side"); SK.side = v === "1"; } catch (e) {}
  el.classList.add("open");
  document.body.classList.add("sk-on");
  try { localStorage.setItem(SK_LS + ":open", "1"); } catch (e) {}
  if (matchMedia("(pointer:coarse)").matches) skFull(true);
  if (!SK.fsL) { SK.fsL = true; document.addEventListener("fullscreenchange", () => { if (document.getElementById("sk") && document.getElementById("sk").classList.contains("open")) skRender(); }); }
  if (SK.g && !SK.busy && !(SK.run && SK.run.ask)) skKick(); else skRender();
}

function skOffClear() { Object.assign(SK, {run: null, dq: null, rec: null, rq: [], rqSum: null, sel: null, pv: null, fe: null, fmP: null, pb: null, drag: null, tele: null, hov: null, bombAim: null}); }
function skResume() {
  if (!SK.saved) return;
  if (pcNetResume(SK)) return;
  skOffClear(); SK.busy = false;
  skFixLoaded(SK.saved); if (!pcNetG(SK.saved)) SK.seen = null; SK.g = SK.saved; SK.saved = null; SK.cache = {}; SK.view = null;
  skKick();
}

window.addEventListener("load", () => {
  let re = false;
  try { re = localStorage.getItem(SK_LS + ":open") === "1"; } catch (e) {}
  if (!re || typeof FAC === "undefined" || (typeof game !== "undefined" && game !== "ew")) return;
  setTimeout(() => {
    try {
      const btn = document.getElementById("btnSkirm");
      if (btn && btn.style.display === "none") return;
      skOpen();
      if (SK.saved) skResume();
    } catch (e) {}
  }, 50);
});

function skVB() { return pcVB(SK, SK_W, SK_H); }

function skZoomAt(cx, cy, f) { if (pcZoomAt(SK, document.getElementById("skSvg"), SK_W, SK_H, cx, cy, f)) skApplyView(); }

function skClampView(v) { return pcClamp(v, SK_W, SK_H); }

function skApplyView() {
  if (SK.vRaf) return;
  SK.vRaf = requestAnimationFrame(() => {
    SK.vRaf = 0;
    const svg = document.getElementById("skSvg");
    if (!svg) return;
    svg.setAttribute("viewBox", skVB());
    svg.style.setProperty("--lz", pcLz(svg, .82, 13, SK_W));
    document.querySelectorAll("#sk .sk-float").forEach(x => x.remove());
    const r = document.querySelector("#sk .sk-vreset");
    if (r) r.hidden = !SK.view;
    skFloat();
  });
}

function skZoomBind(svg) { pcZoomBind(svg, SK, {W: SK_W, H: SK_H, zoom: skZoomAt, pick: skDragUnit, dragMove: skDragMove, dragEnd: skDragEnd, apply: skApplyView}); }

function skDragUnit(ev) {
  const g = SK.g;
  if (!g || SK.fe || SK.run || SK.menu || (pcNetG(g) && netMirOff()) || g.turn !== skMe() || g.step || g.phase !== "move") return null;
  const hit = skHit(skPt(ev));
  if (!hit || hit.side !== skMe() || !skElig(skMe()).includes(hit) || skHeld(hit) || SK.tele === hit.id) return null;
  if (g.actU && g.actU !== hit.id) return null;
  return hit;
}

function skDragMove(svg, ev) {
  const D = SK.drag, u = skUnit(D.id);
  if (!u) { SK.drag = null; return; }
  if (!D.moved && Math.hypot(ev.clientX - D.x, ev.clientY - D.y) < 7) return;
  D.moved = true; SK.dragT = Date.now();
  const p = skPt(ev), h = skHit(p);
  const pv = skMovePV(u, h && h.side !== u.side ? h : null, p);
  D.pv = pv;
  let G = svg.querySelector("#skDragG");
  if (!G) { G = document.createElementNS("http://www.w3.org/2000/svg", "g"); G.id = "skDragG"; svg.appendChild(G); }
  const d = pv.d != null ? pv.d : Math.hypot(pv.x - u.x, pv.y - u.y), ok = pv.ok ? "ok" : "bad";
  const m = svg.getScreenCTM(), fs = Math.max(0.5, Math.min(2.2, 15 / ((m && m.a) || 20)));
  const B = pv.assault ? [] : skBasesAt(u, pv.x, pv.y);
  const lim = pv.max != null ? ` / ${pv.max}"` : "";
  const lab = pv.assault && pv.ok ? `Assault ${skUnit(pv.assault).lbl}: ${d.toFixed(1)}"` : `${d.toFixed(1)}"${lim}`;
  const dn = pv.y >= u.y, ly = dn ? pv.y + skR(u) + fs * (pv.ok ? 1.1 : 2.1) : pv.y - skR(u) - fs * 0.6;
  G.innerHTML = `<line x1="${u.x}" y1="${u.y}" x2="${pv.x}" y2="${pv.y}" class="sk-pvl ${ok}"/>${B.map(b => `<circle cx="${b.x}" cy="${b.y}" r="${b.r}" class="sk-dragb ${ok}"/>`).join("")}<circle cx="${pv.x}" cy="${pv.y}" r="${skR(u)}" class="sk-ghost ${ok}"/><text x="${pv.x}" y="${ly}" font-size="${fs}" class="sk-dragt ${ok}">${esc(lab)}</text>${pv.ok ? "" : `<text x="${pv.x}" y="${ly - fs * 1.1}" font-size="${fs * 0.7}" class="sk-dragt bad">${esc(pv.why || "")}</text>`}`;
}

function skDragEnd(svg, drop) {
  const D = SK.drag;
  SK.drag = null;
  const G = svg.querySelector("#skDragG");
  if (G) G.remove();
  if (!D || !D.moved) return;
  SK.dragT = Date.now();
  if (!drop || !D.pv) return;
  if (SK.fmP && SK.fmP.id !== D.id) skFormRevert();
  SK.sel = D.id; SK.info = null; SK.pv = D.pv;
  if (D.pv.x != null && !D.pv.assault) { const g = SK.g, tapB = g.ter.findIndex(t => t.t === "block" && skIn(D.pv.x, D.pv.y, t)), u = skUnit(D.id); if (tapB >= 0 && skDemAL(u).length && !skBldOcc(tapB)) SK.pv.ba = skBldAslCheck(u, tapB); }
  skRender();
}

const SK_UPDATES = [
  ["1.222", "1 Jan 2027", "The Play AI button is now called Play. It opens on three choices: against the AI, pass and play on one device, or online on two devices."],
  ["1.221", "1 Jan 2027", "Online play: two people, each on their own device. One makes an invitation, the other answers with a QR code, link or code. No account and no server. Hidden orders stay hidden on the other screen."],
  ["1.211", "1 Jan 2027", "Pass and play: two players can now fight on one device, each with their own names, secret order tokens and an optional time limit for each go, from 30 seconds to a day. Out of time passes that activation. Also fixed: the Take and Hold button at the end of a round did nothing."],
  ["1.154", "23 Dec 2026", "On phones the options now sit in the bottom bar instead of over the map, with the Whole table button beside them. Lists too long for the bar open beside the map or in a spot that covers no units, and can be folded away when nothing else fits."],
  ["1.153", "23 Dec 2026", "Measuring redone and now the same in every Play mode. Press Measure, tap a unit or spot, then a second one. Between units it measures the closest bases (or building edges), as shooting does, and the line shows live with a mouse."],
  ["1.148", "23 Dec 2026", "New map look: sharper terrain with tank tracks and shell holes, team colours under every unit, unit names that stay on top and stay readable on phones, moving shot tracers, and the round's phases shown along the bottom."],
  ["1.147", "23 Dec 2026", "New look: bigger and clearer text, new panels, buttons and score bar, and a new setup screen with both sides shown. Dice are now shown one roll at a time, each with its own title, the number needed and the result, on a themed table. Tap to move on, or press Skip to results. A list of every roll follows at the end."],
  ["1.113", "18 Dec 2026", "Fixed a leftover merge mark in the Play styles that stopped the map legend window, the formation buttons and the assault target outlines from being styled."],
  ["1.99", "17 Dec 2026", "Shooting checked against Chapter 5. Range and line of sight already went base by base in the Overwatch and Shooting Phases: only firing bases with a target base in range and in sight roll dice, and only target bases that some firing base can see and reach can be removed (for example, 3 bases hidden behind a building can't be removed). Fixed: Overwatch fire at an assaulting unit skipped these checks and used every base. It now uses the same base-by-base range and sight as any other shot, as the rulebook says. Bases in base contact are also checked one by one now."],
  ["1.98", "17 Dec 2026", "Move and fire areas are now one continuous solid outline each. The fire area bends in at the first thing that blocks line of sight in each direction, and the Advance and Sprint outlines bend around what blocks the move. Sprint is a paler blue line instead of a dashed one."],
  ["1.97", "17 Dec 2026", "Fire area checked against the rulebook. Indirect fire ignores line of sight but only with an Overwatch token in the Overwatch Phase, so a unit with an Indirect weapon now shows the full circle only when it has an Overwatch token (Indirect (only) weapons always do). Otherwise it shows the line-of-sight area. The area is worked out for a Height 2 target, which the rulebook gives as man-sized."],
  ["1.96", "17 Dec 2026", "The fire range is now a shaded area instead of a full circle. It leaves out ground the unit can't see because of terrain or taller units (worked out for an infantry-sized, Height 2 target), so you can see at a glance where it can shoot. A unit in a building sees from the whole building at Height 6, so it looks over most terrain. Units whose longest weapon is Indirect keep the full circle, because they can fire without line of sight."],
  ["1.95", "17 Dec 2026", "Advance and Sprint areas now show where the unit can really go. The outline stops short where a building, impassable terrain, the table edge or an enemy unit (the 1\" rule) blocks the move, and the Sprint area shrinks to the Advance distance past difficult terrain. A unit in a building shows its areas from the building's edges, and none at all in the round it entered."],
  ["1.94", "17 Dec 2026", "Buildings checked against Chapter 10. A unit in a building now has all its bases drawn inside it, and its range, move and selection rings are measured from the building's edges. Line of sight is checked from any point of the building, so all bases see out and can be seen. To enter, every base must be able to reach the building. Moves out of a building are measured from its edge. A unit can't enter and leave in the same round, including after consolidating into a building. The unit card shows Height 6 and +1 Armour while in a building."],
  ["1.93", "17 Dec 2026", "Drag to move: in the Movement phase, press on one of your units and drag it. A ghost of its bases follows your finger or mouse with the distance shown live (green when the move is allowed, red with the reason when it isn't). Let go and the usual confirm popup appears. Drag onto an enemy unit to plan an assault. Tapping still works as before, and dragging empty ground still pans the zoomed map."],
  ["1.92", "17 Dec 2026", "Free formation: pick ✥ Free on a unit to place each base yourself, when deploying and when moving. Tap a base, then tap where it goes; tap open ground to shift the whole unit. Done checks coherency and each base's move distance. Surrender is in the Settings menu: it asks to confirm, then ends the match as an AI win."],
  ["1.91", "16 Dec 2026", "Coherency from the rulebook: every base within 1\" of another base in one unbroken chain (3\" for Fliers) and all bases within 6\" of each other. Charges and pile-ins keep units in coherency, casualties are taken so the unit stays in coherency where possible, long Lines and Columns fold into extra ranks to stay within 6\", and a unit left out of coherency regroups the next time it moves. Done warns you if your placed bases break coherency. Bases charging or piling in can't pass through impassable terrain, and a charging base whose path crosses difficult terrain only reaches its Advance distance."],
  ["1.90", "16 Dec 2026", "AI difficulty on the setup screen: Easy (simple plans, makes mistakes often), Normal (makes a mistake now and then) and Hard (rarely makes mistakes, never perfect). Mistakes are things like a worse move, a weaker target, the wrong order token, a missed charge or a forgotten Strategic Order. The win-rate simulator uses the same setting."],
  ["1.89", "16 Dec 2026", "Real bases, part 3: assaults. Charging bases move one by one into contact (unengaged enemy bases first), and contact and support are worked out from where the bases really are. After your charge the map zooms in so you can move any base (tap it, then tap next to an enemy base and it snaps into contact), or Auto place. After each fight still going, the map zooms in again for the pile-in: tap each base with a yellow ring and put it in contact, or use Auto pile-in. The AI piles in by itself, after you when you have the Initiative."],
  ["1.88", "16 Dec 2026", "Real bases, part 2: line of sight is checked base by base. Only your bases that can see and reach the target fire, only target bases in sight and range can be removed (green rings on the map when you aim, red dashed when they can't be hit), cover follows the rulebook majority rule, and Blast templates land on the real bases (extra templates edge to edge, scattering with the Targeting Die)."],
  ["1.87", "16 Dec 2026", "Fight On! and other Command Point questions now pop up inside the dice roller, with your CP left and how many dice you can re-roll. The Scout step only waits for you when one of your units on the table can make a Scout move."],
  ["1.86", "16 Dec 2026", "Real bases, part 1: every base sits at its real size and place on the map. Units can take a Group, Line or Column formation (and turn it) when deploying or moving; no base may move further than the unit's move. Bases in a line or column measure ranges, the 1\" rule and objectives from each base. Casualties are taken from the outside of the unit so it stays in coherency."],
  ["1.85", "16 Dec 2026", "Map Legend in Settings: a popup that explains every colour, ring, line, objective and terrain piece on the map. The legend strip in the bottom bar is gone."],
  ["1.84", "16 Dec 2026", "Shooting Phase: units with no ranged weapon skip it, and units with no target are skipped for you once they are the only ones left to act, so you can still shoot with the others first. Overwatch works the same way."],
  ["1.83", "16 Dec 2026", "Units with no ranged weapon are skipped in the Overwatch Phase (their Overwatch order becomes a Combat order), so you never wait on them."],
  ["1.82", "16 Dec 2026", "Tapping a unit in Still to act shows its choices right there (move, stay, orders, fire, fight...). The Unit info drawer no longer repeats the battle log and unit details."],
  ["1.81", "16 Dec 2026", "The selected unit box now shows the full unit card (weapons, keywords, rules not applied) and the Full card link is gone. Scroll bars match the dark interface."],
  ["1.80", "16 Dec 2026", "Layout: the map sits on the right and a left column fills the space with the selected unit (picture, stats, orders and conditions such as pinned, moved, shot, fought), the units you still have to use this phase (tap to select), and the battle log. Dice rolls show the attacker's picture on the left and the target's on the right; units without a picture get an icon for their type."],
  ["1.79", "16 Dec 2026", "Rules D: only bases that fit in base contact or in support (within 1\" of a base in contact) roll assault dice. With Epic Warpath unit sizes (up to 6 bases) every base still fits, so results don't change. Coherency can't be broken because each unit moves and is placed as one group. The \"Rules not in yet\" list is gone: every general rule is now in. Rules a unit has that this mode can't play are still flagged on the setup screen."],
  ["1.78", "16 Dec 2026", "Rules C: the Recon Roll winner chooses the deployment zone (a map popup for you; the table turns round so your zone stays blue at the bottom). A side with no units in play from the end of Round 2 must bring all its Reserves in next round or lose them. Checked against the rulebook: Opposite corners zone size, the roll for the odd objective, and no Pin test on a tie."],
  ["1.77", "16 Dec 2026", "Overwatch Phase: your units with no target are skipped for you (they keep a Combat token for the Shooting Phase)."],
  ["1.76", "16 Dec 2026", "Rules B: Contagion only adds bases that fit; Nerve tests use the best single unit's modifiers; Quick Thinking stratagem is your choice; End Phase order chosen by the Initiative holder; Bombardment on any point with real templates; the AI uses Battlemancer and Quick Thinking; you pick the Weapon Master target; Corrosive must beat Armour."],
  ["1.75", "16 Dec 2026", "Buildings: ranges, line of sight, Command Radius and the 1\" rule use the building's real outline; assaults on empty buildings are fought in the Close Combat Phase; the AI shoots and assaults empty buildings near your units; units can consolidate into a building they cleared; infantry can deploy inside buildings in their zone; optional large-building sections in setup."],
  ["1.74", "16 Dec 2026", "Transports and Reserves: a unit inside an assaulted transport can counter-assault (Combat -1 token) or stay aboard; Command units can board transports; Orbital landings and emergency disembarks lose only the bases that can't be placed. The top bar shows only who has the Initiative."],
  ["1.73", "16 Dec 2026", "Updates list in Settings. Combat Phase, Fast AI and 3D dice options moved to Settings. Top bar shows CP and who has the Initiative."],
  ["1.72", "16 Dec 2026", "Refreshing the page keeps the match. New-version notice with a Refresh button. Pinch and mouse-wheel zoom, drag to pan."],
  ["1.71", "16 Dec 2026", "Settings menu with Full screen, Save, Load and Exit. Zoom button removed."],
  ["1.70", "16 Dec 2026", "Map fills the screen between a top bar and a bottom bar (round, phase, whose turn). Unit info slides over the map."],
  ["1.69", "16 Dec 2026", "New map graphics: painted battlefield, trees, craters, ruins, rooftops, miniature-style bases with unit-type icons, hex objectives."],
  ["1.68", "16 Dec 2026", "Popup when a unit is pinned or destroyed."],
  ["1.67", "16 Dec 2026", "Save a match to a file and load it later."],
  ["1.66", "16 Dec 2026", "Full-screen layout, landscape only on phones."],
  ["1.65", "16 Dec 2026", "Win-rate simulator on the setup screen."],
  ["1.64", "16 Dec 2026", "Battlefield Stratagems: Quick Thinking, Take and Hold, Bombardment Fire, Covert Intel, Advanced Reconnaissance."],
  ["1.63", "16 Dec 2026", "Thunderstomp, assault Demolisher, shooting and assaulting empty buildings, Blast against units in buildings."],
  ["1.62", "16 Dec 2026", "Buildings: enter and leave, cover, Demolisher collapse, assault limits."],
  ["1.61", "15 Dec 2026", "Rulebook scenarios: deployment zones, objective placement, four scoring types, Reserves."],
  ["1.60", "15 Dec 2026", "Reserves, transports, Orbital and Subterranean landings, Hover, The Spawning, The Great Tunnel."],
  ["1.59", "15 Dec 2026", "Unit rules: Aura, Quick-fix, Corrosive, Cunning, Primary Weapon, Weapon Master, Battlemancer and more."],
  ["1.58", "15 Dec 2026", "Faction army rules and Scout moves."],
  ["1.57", "14 Dec 2026", "All Strategic Orders; the AI uses Keep Going! and Overwhelm."],
  ["1.56", "14 Dec 2026", "Tactical AI (default), Basic kept as an option."],
  ["1.52-1.55", "14 Dec 2026", "Rulebook check: Recon Roll, HQ deploy last, Go first / Go second, Fight On! and Courage! popups, blue and red dice, base counts."],
  ["1.49-1.51", "14 Dec 2026", "Deploy from off the table, order tokens on the map, Initiative dice, roster, range circles, measure tool, separate Shooting and Close Combat Phases."],
  ["1.47", "14 Dec 2026", "Play against the AI: first version with a basic AI."]
];
const SK_PLANNED = [];

function skMenuHtml() {
  const g = SK.g, fs = !!document.fullscreenElement, canFs = !!document.documentElement.requestFullscreen;
  if (SK.menu === "updates") return `<div class="sk-menu wide" role="menu"><button class="sk-mi" data-sk="menuback">‹ Settings</button><h4>Updates</h4><div class="sk-upd"><b>Coming next</b><ul>${SK_PLANNED.length ? SK_PLANNED.map(t => `<li>${esc(t)}</li>`).join("") : "<li>Nothing planned right now.</li>"}</ul><b>Recent changes</b><ul>${SK_UPDATES.map(u => `<li><span class="sk-uv">v${esc(u[0])}</span> <small>${esc(u[1])}</small><br>${esc(u[2])}</li>`).join("")}</ul></div></div>`;
  const ck = (k, on, t) => `<label class="sk-mck"><input type="checkbox" data-sk="${k}" ${on ? "checked" : ""}><span>${t}</span></label>`;
  return `<div class="sk-menu" role="menu">${canFs ? `<button class="sk-mi" role="menuitem" data-sk="fs">${fs ? "⤡ Exit full screen" : "⛶ Full screen"}</button>` : ""}${pcSkipRow(g)}<button class="sk-mi" role="menuitem" data-sk="msave">💾 Save match</button><button class="sk-mi" role="menuitem" data-sk="mload">📂 Load match</button>
    <div class="sk-msec">Options</div>${ck("mixed", g.mixed, "Rulebook Combat Phase: shooting and assaults in one phase, in any order <small>(off = your order, Shooting then Close Combat)</small>")}${pcP(g) ? "" : ck("fast", g.fast, "Fast AI turns")}${ck("show0", skShown(0), pcP(g) ? `Show 3D dice for ${esc(g.pnp.n[0])}'s rolls` : "Show 3D dice for my rolls")}${ck("show1", skShown(1), pcP(g) ? `Show 3D dice for ${esc(g.pnp.n[1])}'s rolls` : "Show 3D dice for the AI's rolls")}<p class="sk-mnote">3D dice also follow the 3D dice switch in the Dice roller. Tap the dice to skip the throw.</p>
    <div class="sk-msec">Info</div><button class="sk-mi" role="menuitem" data-sk="mleg">🗺 Map Legend</button><button class="sk-mi" role="menuitem" data-sk="mupd">🆕 Updates</button>
    ${g.phase !== "over" ? `<button class="sk-mi" role="menuitem" data-sk="msurr">🏳 Surrender</button>` : ""}<button class="sk-mi exit" role="menuitem" data-sk="close">⏏ Exit to builder</button><p class="sk-mnote">The match is kept in this browser, also after a refresh. Save match downloads it as a .json file.</p></div>`;
}

function skLegendHtml() {
  const sw = (inner, vb = "-2 -2 4 4") => `<svg class="sk-legsw" viewBox="${vb}" aria-hidden="true">${inner}</svg>`;
  const ring = k => sw(`<circle r="1.25" class="sk-base s0"/><circle r="1.6" class="sk-halo k${k}"/>`);
  const row = (svg, t, d) => `<li>${svg}<span><b>${t}</b>${d ? ` ${d}` : ""}</span></li>`;
  const sec = (h, rows) => `<h5>${h}</h5><ul>${rows.join("")}</ul>`;
  const ter = (cls, ex = "") => sw(`<rect x="-1.6" y="-1.2" width="3.2" height="2.4" rx="${cls === "sk-crater" ? 1.2 : cls === "sk-wood" ? .5 : 0}" class="${cls}"/>${ex}`);
  const obj = c => sw(`<circle r="1.8" class="sk-objr ${c}"/><circle r=".75" class="sk-objg ${c}"/><circle r=".4" class="sk-obj ${c}"/>`);
  const ln = c => sw(`<line x1="-1.7" y1="1.2" x2="1.7" y2="-1.2" class="${c}"/>`);
  const circ = c => sw(`<circle r="1.6" class="${c}"/>`);
  return `<div class="sk-legmod" role="dialog" aria-modal="true" aria-label="Map Legend"><div class="sk-legbox"><div class="sk-leghd"><h4>Map Legend</h4><button class="tbtn" data-sk="legx" aria-label="Close">✕</button></div><div class="sk-legbody">
${sec("Sides", [row(sw(`<rect x="-1.6" y="-1.6" width="3.2" height="3.2" class="sk-z0"/>`), "Blue", "is you: your units, your deployment zone (dashed outline), your moves and shots."), row(sw(`<rect x="-1.6" y="-1.6" width="3.2" height="3.2" class="sk-z1"/>`), "Red", "is the AI: its units, deployment zone, moves and shots.")])}
${sec("Units", [row(sw(`<circle r="1.25" class="sk-base s0"/><circle r="1.6" class="sk-halo kN"/><circle cx="1.2" cy="-1.2" r=".7" class="sk-bcnt"/><text x="1.2" y="-.92" class="sk-bcntt" style="font-size:.85px">6</text>`), "Round token", "= one unit. The small number is how many bases it has left; the tag under it shows its short name and its order letter."), row(sw(`<circle r="1.25" class="sk-base s0"/><circle r="1.75" class="sk-selr"/>`), "White ring", "= the unit you have selected."), row(sw(`<text x="0" y=".7" class="sk-legtx sk-pin">P</text>`), "P", "next to a name = Pinned.")])}
${sec("Order rings (outline colour)", [row(ring("S"), "Orange-gold", "= Sprint (S)."), row(ring("A"), "Light blue", "= Advance (A)."), row(ring("O"), "Purple", "= Overwatch (O)."), row(ring("C"), "Orange", "= Combat (C)."), row(ring("N"), "Grey", "= no order left this round."), row(sw(`<circle r="1.25" class="sk-base s0"/><circle r="1.6" class="sk-halo kA" stroke-width=".5"/>`), "Thick pulsing ring", "= this unit can act now."), row(sw(`<circle r="1.25" class="sk-base s0"/><circle r="1.6" class="sk-halo kO" stroke-dasharray=".5 .35"/>`), "Dashed ring", "= can act now but has no target in range and sight (it is skipped for you), or the unit is an aircraft.")])}
${sec("Move and fire marks", [row(circ("sk-rng"), "Solid outline", "= where the selected unit can Advance. It stops short where terrain, buildings or units block the move."), row(circ("sk-rng sp"), "Pale outline", "= where it can Sprint, cut short the same way."), row(circ("sk-fira"), "Gold shaded area", "= where the selected unit could see and shoot an infantry-sized (Height 2) target with its longest-range weapon. The outline bends in where terrain or taller units block the view. A unit whose longest weapon is Indirect (only), or Indirect with an Overwatch token, keeps a full circle: Indirect fire needs no line of sight, but only in the Overwatch Phase (rulebook)."), row(sw(`<circle r="1.3" class="sk-ghost ok"/>`), "Green / red outline", "= where the unit would go: green is allowed, red is not (the reason is shown)."), row(ln("sk-aim"), "Gold dashed line", "= the target you are aiming at."), row(sw(`<circle r="1" class="sk-base s0"/><circle r="1.4" class="sk-tgtb ok"/>`), "Green ring on a target base", "= that base is in sight and range and can be hit."), row(sw(`<circle r="1" class="sk-base s0"/><circle r="1.4" class="sk-tgtb no"/>`), "Red dashed ring", "= that base is out of sight or range and can't be removed."), row(ln("sk-fxm s1"), "Dashed blue or red line", "= the last move (blue yours, red the AI's)."), row(ln("sk-fxs s0"), "Solid line", "= the last shot."), row(sw(`<circle r="1.3" class="sk-tpl"/>`), "Orange circle", "= a Blast or Bombardment template."), row(ln("sk-edge"), "Thick blue dashes", "= the table edge your Reserves can arrive from.")])}
${sec("Objectives", [row(obj(""), "Hex marker with a number", "= an objective. The dashed circle around it is its 3\" control range."), row(obj("c0"), "Blue", "= you control it."), row(obj("c1"), "Red", "= the AI controls it."), row(obj("dyn"), "Green, with D", "= a Dynamic objective that is active and scores."), row(obj("off"), "Faded, D off", "= a Dynamic objective that is not active.")])}
${sec("Terrain", [row(ter("sk-wood"), "Woods", "= cover; difficult ground except for infantry; sight is blocked past 2\" of wood."), row(ter("sk-ruin", `<path d="M-1.6 -.2h1.4v-1M1.6 .5h-1v.7" class="sk-wall"/>`), "Ruins", "= cover for most units; difficult ground except for infantry and walkers."), row(ter("sk-crater"), "Craters", "= cover except for vehicles; difficult ground for bikes and vehicles; they do not block sight."), row(ter("sk-block", `<path d="M-1.6 -1.2L1.6 1.2M1.6 -1.2L-1.6 1.2" class="sk-blockx"/>`), "Building", "= impassable except by entering it; cover for the unit inside. Cap is how many bases fit inside.")])}
</div></div></div>`;
}

function skTrack() {
  const g = SK.g, P = g.mixed ? [["tokens", "Orders"], ["move", "Move"], ["overwatch", "Overwatch"], ["shoot", "Combat"], ["end", "Score"]] : [["tokens", "Orders"], ["move", "Move"], ["overwatch", "Overwatch"], ["shoot", "Shoot"], ["fight", "Assault"], ["end", "Score"]];
  return P.some(p => p[0] === g.phase) ? pcTrack(P, g.phase) : `<span class="sk-bphase">${esc(skBarPhase())}</span>`;
}

function skBarPhase() {
  const g = SK.g;
  if (g.phase === "objs") return "Placing objectives";
  if (g.phase === "deploy") return "Deployment";
  if (g.phase === "scout") return "Scout moves";
  if (g.phase === "tokens") return "Orders Phase";
  if (g.phase === "end") return "End Phase";
  if (g.phase === "over") return "Final score";
  return skPhN(g.phase) || "";
}

function skTurnCls() { const g = SK.g; const t = skTurnSide(); return t < 0 ? "" : "s" + t; }

function skTurnSide() {
  const g = SK.g;
  if (g.phase === "over") return -1;
  if (pcNetG(g)) return NET.s;
  if (pcP(g)) return skMe();
  if (g.phase === "objs") return g.oq && g.oq.length ? g.oq[0].side : -1;
  if (g.phase === "deploy") return skOff(0).length ? 0 : -1;
  if (["move", "overwatch", "shoot", "fight"].includes(g.phase)) return g.step && g.step !== "consol" ? 0 : g.turn;
  if (g.phase === "tokens" || g.phase === "end" || g.phase === "scout") return 0;
  return -1;
}

function skTurnTxt() {
  const g = SK.g;
  if (g.phase === "over") { const w = skWinner(); return w < 0 ? "Draw" : pcNar(g, w ? "The AI won" : "You won"); }
  if (pcNetG(g) && NET.s !== skMe()) return `Waiting for ${pcPN(g, NET.s)}`;
  if (pcP(g)) return `${pcPN(g, skMe())}: ${g.phase === "tokens" && g.step !== "cunning" ? "choose order tokens" : "your turn"}`;
  if (g.phase === "tokens") return "Your turn: choose order tokens";
  if (g.phase === "end") return "Your turn: start the next round";
  const t = skTurnSide();
  return t === 0 ? "Your turn" : t === 1 ? "AI's turn" : "Ready";
}

function skFull(on) { pcFull(on); }

function skClose() {
  clearTimeout(SK.timer);
  SK.busy = false;
  pcPnpOn(null);
  const el = document.getElementById("sk");
  if (el) el.classList.remove("open");
  document.body.classList.remove("sk-on");
  try { localStorage.removeItem(SK_LS + ":open"); } catch (e) {}
  skFull(false);
}

function skFlags(l) {
  const f = FAC[l.faction], kw = {}, part = {}, rules = [];
  const add = (o, k, n) => { (o[k] = o[k] || []).includes(n) || o[k].push(n); };
  l.companies.forEach(co => co.units.forEach(e => {
    const u = UNIT[l.faction + ":" + e.key];
    if (!u) return;
    const all = (u.k || []).slice();
    (u.w || []).forEach(w => String(w[4] || "").split(",").map(s => s.trim()).filter(Boolean).forEach(k => all.push(k)));
    all.forEach(k => {
      const pk = Object.keys(SK_PARTKW).find(p => k.startsWith(p));
      if (pk) add(part, pk, u.n);
      else if (!SK_OKKW.test(k)) add(kw, k.replace(/\s*\(.*$/, "").replace(/\s*\[.*$/, ""), u.n);
    });
    (u.r || []).forEach(r => { if (SK_PARTRULE[r[0]]) add(part, r[0], u.n); else if (!SK_OKRULE.includes(r[0]) && !rules.some(x => x[0] === r[0])) rules.push([r[0], u.n]); });
  }));
  return {f, kw, part, rules};
}

function skFlagHtml(l, who) {
  const x = skFlags(l);
  const kws = Object.keys(x.kw).sort();
  return `<div class="sk-flagset"><b>${esc(who)}: ${esc(l.name)}</b>
    <p class="sk-muted">Army rule in play: ${x.f.rules.map(r => esc(r[0])).join(", ") || "none"}.</p><p class="sk-muted">Strategic Orders in play: ${x.f.orders.map(o => esc(o[0]) + " " + esc(o[1]) + " CP").join(", ")}.</p>
    ${kws.length ? `<p class="sk-warnline">⚠ Keywords not applied: ${kws.map(k => `<span class="sk-chip bad">${esc(k)}</span> <small>${esc(x.kw[k].join(", "))}</small>`).join(" · ")}</p>` : ""}
    ${x.rules.length ? `<p class="sk-warnline">⚠ Special rules not applied: ${x.rules.map(r => `<span class="sk-chip bad">${esc(r[0])}</span> <small>${esc(r[1])}</small>`).join(" · ")}</p>` : ""}
    ${Object.keys(x.part).length ? `<p class="sk-warnline">≈ Simplified: ${Object.keys(x.part).map(k => `<span class="sk-chip part">${esc(k)}</span> <small>${esc(SK_PARTKW[k] || SK_PARTRULE[k])}</small>`).join(" · ")}</p>` : ""}</div>`;
}

function skSetupHtml() {
  pcNetSet("ew", SK.setup);
  const ls = skLists();
  if (!ls.length) return pcEmpty(verName("ew"), "Build and save an Epic Warpath list first. Then come back here to pick it and an opponent list.", `<button class="tbtn" data-sk="mload">📂 Load a saved match</button><button class="tbtn" data-sk="close">Back to the builder</button>`, pcMode(SK.setup, skRender, "", "ew", true));
  if (!ls.some(l => l.id === SK.setup.p)) SK.setup.p = (typeof cur !== "undefined" && cur && ls.some(l => l.id === cur.id)) ? cur.id : ls[0].id;
  if (!pcNetPick(ls, SK.setup.o)) SK.setup.o = (ls.find(l => l.id !== SK.setup.p) || ls[0]).id;
  const opt = id => ls.map(l => `<option value="${esc(l.id)}" ${l.id === id ? "selected" : ""}>${esc(l.name)} · ${esc(FAC[l.faction].n)} · ${skListPts(l)} pts</option>`).join("");
  const pl = ls.find(l => l.id === SK.setup.p), ol = pcNetPick(ls, SK.setup.o);
  const sv = SK.saved, P0 = pcSetG(SK.setup, "ew");
  const ents = l => l.companies.flatMap(c => c.units), pics = l => ents(l).map(e => skImg({fid: l.faction, p: {n: (UNIT[l.faction + ":" + e.key] || {n: ""}).n}})), inf = l => `${esc(FAC[l.faction].n)} · ${ents(l).length} units · ${skListPts(l)} pts`;
  return `<div class="sk-setup">
    ${pcHero(verName("ew"), "Play", P0.pnp && pcNetWant("ew") ? "Play a full game on a 6' by 4' table, by the rulebook, two players each on their own device." : P0.pnp ? "Pick two lists and fight a full game on a 6' by 4' table, by the rulebook, two players on one device." : "Pick two lists and fight a full game on a 6' by 4' table, by the rulebook, against an AI that plays its own side.")}
    ${sv ? `<div class="sk-resume"><b>Game in progress</b>: Round ${sv.round || 0}, ${esc(sv.names[0])} vs ${esc(sv.names[1])}. <button class="tbtn primary" data-sk="resume">Resume</button> <button class="tbtn" data-sk="discard">Discard</button></div>` : ""}
    ${pcMode(SK.setup, skRender, pcNetWant("ew") ? "" : "Each round both players pick their hidden orders in turn, so the other should look away when asked.", "ew")}
    ${pcVs(pcArmy(0, pcNar(P0, "Your list"), `<select id="skP">${opt(SK.setup.p)}</select>`, inf(pl), pics(pl)), pcArmy(1, pcNar(P0, "AI opponent's list"), `<select id="skO">${opt(SK.setup.o)}</select>`, inf(ol), pics(ol)))}
    <div class="sk-pick"><label>Large buildings<select data-skscn="sec"><option value="0" ${String(SK.setup.sec) === "1" ? "" : "selected"}>One building each</option><option value="1" ${String(SK.setup.sec) === "1" ? "selected" : ""}>Split into sections (optional rule)</option></select></label>${[["dz", "Deployment"], ["ob", "Objectives"], ["sc", "Scoring"], ["rs", "Reserves"]].map(([k, lab]) => `<label>${lab}<select data-skscn="${k}"><option value="r" ${SK.setup[k] == null || SK.setup[k] === "r" ? "selected" : ""}>Roll a D8</option>${SK_SCN[k].map((t, i) => `<option value="${i + 1}" ${String(SK.setup[k]) === String(i + 1) ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></label>`).join("")}${P0.pnp ? "" : `<label>AI difficulty<select id="skL">${Object.entries(SK_DIF).map(([k, d]) => `<option value="${k}" ${skDifKey() === k ? "selected" : ""}>${d[0]}: ${d[2]}</option>`).join("")}</select></label>`}</div>
    <div class="pc-go"><button class="tbtn primary sk-big" data-sk="start">Set up the battle</button><button class="tbtn" data-sk="mload">📂 Load a saved match</button><button class="tbtn" data-sk="close">Back to the builder</button></div>
    ${P0.pnp ? "" : pcSec("ewsim", "Win-rate simulator", `<p class="sk-muted">Plays many quick games with the AI running both lists, using the scenario and AI skill picked above (a table on "Roll a D8" is rolled again for every game). The lists swap sides every game, so neither gets the same side every time. Nothing is shown on the board and your saved game is not touched.</p>
    <div class="sk-pick"><label>Games<select id="skSimN">${[20, 50, 100, 200].map(n => `<option value="${n}" ${(SK.simN || 50) === n ? "selected" : ""}>${n}</option>`).join("")}</select></label></div>
    <p>${SK.sim && SK.sim.run ? `<button class="tbtn" data-sk="simstop">Stop</button>` : `<button class="tbtn primary" data-sk="sim">▶ Simulate</button>`}</p>
    <div id="skSimOut">${skSimHtml()}</div>`, SK.sim && SK.sim.run)}
    ${pcSec("ewscn", "How the scenario is picked", `<p class="sk-muted">You can pick the same list for both sides for a mirror match.</p><p class="sk-muted">6' × 4' table with mirrored terrain (woods, ruins, craters and solid buildings). The rulebook's four tables pick the deployment zones, the objectives, the scoring and the Reserves; leave a table on "Roll a D8" to roll it like the rulebook (1-2, 3-4, 5-6, 7-8). Players take turns placing their objectives, then deploy. The game lasts 5 rounds, with a 5+ roll for Round 6. A tied score goes to the side with more Unit Strength left on the table.</p>`)}
    ${pcSec("ewflag", "Special rules in these two lists", `<div class="sk-flags">${pl ? skFlagHtml(pl, pcNar(P0, "Your list")) : ""}${ol ? skFlagHtml(ol, pcNar(P0, "AI's list")) : ""}</div>`)}
    ${pcSec("ewrul", "Rules in this mode", `<p class="sk-muted">${P0.pnp ? "Two players, one device." : "Test a list in a solo skirmish."} Each round runs Orders, Movement, Overwatch, Shooting, Close Combat and Scoring, with ${P0.pnp ? "the two players" : "you and the AI"} taking turns to activate units. The rulebook puts shooting and assaults together in one Combat Phase, in any order; this mode runs them as two phases, shooting first, unless you switch on "Rulebook Combat Phase" in Options during the game. Who deploys first is decided by a Recon Roll, and HQ units are placed last. ${P0.pnp ? "" : `The AI moves, shoots and charges using the core rules. Tactical AI aims at the units that threaten it most and at units holding objectives, picks shots and assaults that swing an objective, avoids fights it would lose, and uses Overwatch when it may be charged; Basic is the Phase 1 AI.`}</p><p class="sk-muted">Used: Action tokens (mandatory and hidden), Command dice with Tactician and Command Unit re-rolls, Initiative, Keep Going! (both sides), Fight On! (you choose each time from a popup; the AI decides for itself), Courage! (you choose in the End Phase), Scout moves, Cunning (you choose from a popup after the Initiative roll), every faction's army rule, every faction's Strategic Orders (only on units inside a Command unit's Command Radius, one per side per activation; tap a unit on the map for the orders it can use, and orders that react to the enemy pop up when they can be used), Advance and Sprint moves, difficult and impassable terrain, the 1" rule, assaults with Overwatch reactions, line of sight and cover, Command unit targeting, shooting and assault modifiers, AP, Aura, Quick-fix, Corrosive, Primary Weapon split fire, Reserves (choose the limit in setup; arrival from your table edge, Orbital and Subterranean Deployment with scatter, the Round 4 deadline), transports (boarding, disembarking before or after the transport moves, free disembarking, hits on passengers, emergency disembarkation, Capacity, Drop-troop), Hover Deployment, unit special rules (Troop Transport, Assault Ship, Homing Beacon, Armoured Fist, Alpha Strike, The Great Tunnel, The Spawning, Weapon Master, Battlemancer, Displacement, Command and Conquer, Rolling Firepower, Damage Control, Mind Wipe, Tower of Terror), Sustained Attack, Vicious, Heavy Armour, Saves, Resilience, pinning and pin tests, Nerve tests, To the Death, Unflinching, Stealthy, Anti-Aircraft, Ignores Cover, Indirect fire with the Targeting Die, vehicles leaving assaults, consolidation, objectives and Unit Strength.</p>
    <p class="sk-muted">Simplified: each unit moves as one group of bases (its footprint), line of sight uses three sight lines between footprints, every base in an assault fights, and Blast templates are counted instead of placed.</p>`)}
  </div>`;
}

function skSimGame(pl, ol, lvl) {
  skNew(pl, ol);
  let g = SK.g;
  g.fast = true; g.auto = true; g.ai = [SK_DIF[lvl][3], SK_DIF[lvl][3]]; g.err = [SK_DIF[lvl][1], SK_DIF[lvl][1]]; g.dif = lvl;
  const tok = () => Object.keys(g.ptok).forEach(id => { g.ptok[id] = skAITokenE(skUnit(id)); });
  let n = 0;
  while (SK.g.phase !== "over" && n++ < 6000) {
    clearTimeout(SK.timer);
    g = SK.g;
    if (g.phase === "objs") { while (g.oq.length) skAIObj(g.oq.shift()); skObjNext(); continue; }
    if (g.phase === "deploy") { skDeployAll(); skScoutStart(); tok(); continue; }
    if (g.phase === "end") { skStartRound(); tok(); continue; }
    if (g.phase === "tokens") { skReveal(); continue; }
    if (g.step === "order") { skSetFirst(Math.random() < .5 ? 0 : 1); continue; }
    if (g.step === "pile") { g.pile.forEach(id => skPileAI(skUnit(id))); g.pile = [g.pile[0]]; g.pileM = null; skPileDone(); continue; }
    if (g.step === "consol") { g.consol = []; skConsolDone(); continue; }
    skAIStep(g.turn);
  }
  clearTimeout(SK.timer);
  g = SK.g;
  if (g.phase !== "over") throw new Error("game did not finish");
  return {w: skWinner(), vp: g.vp.slice(), lost: g.lost.slice(), r: g.round};
}

function skSimStart() {
  const ls = skLists();
  const pl = ls.find(l => l.id === SK.setup.p), ol = ls.find(l => l.id === SK.setup.o);
  if (!pl || !ol) return;
  const lvl = skDifKey();
  SK.sim = {run: true, stop: false, n: SK.simN || 50, k: 0, w: 0, d: 0, l: 0, vp: [0, 0], lost: [0, 0], r: 0, err: 0, names: [pl.name, ol.name], pts: [skListPts(pl), skListPts(ol)], lvl, scn: [["dz", "Deployment"], ["ob", "Objectives"], ["sc", "Scoring"], ["rs", "Reserves"]].map(([k, lab]) => lab + " " + (SK.setup[k] == null || SK.setup[k] === "r" ? "rolled each game" : SK_SCN[k][+SK.setup[k] - 1])).join("; ")};
  skRender();
  const step = () => {
    const S = SK.sim;
    if (!S || !S.run) return;
    if (S.stop || S.k >= S.n || !document.getElementById("skSimOut")) { S.run = false; skRender(); return; }
    const keep = SK.g, tst = window.toast;
    SK.nosave = true; window.toast = () => {};
    try {
      const sw = S.k % 2, o = sw ? skSimGame(ol, pl, S.lvl) : skSimGame(pl, ol, S.lvl), me = sw, op = 1 - sw;
      if (o.w === me) S.w++; else if (o.w === op) S.l++; else S.d++;
      S.vp[0] += o.vp[me]; S.vp[1] += o.vp[op]; S.lost[0] += o.lost[me]; S.lost[1] += o.lost[op]; S.r += o.r;
    } catch (e) { S.err++; }
    clearTimeout(SK.timer);
    SK.run = null; SK.dq = null; SK.rec = null; SK.rq = []; SK.rqSum = null;
    SK.busy = false; SK.nosave = false; window.toast = tst; SK.g = keep; SK.cache = {}; SK.sel = null; SK.pv = null;
    S.k++;
    const out = document.getElementById("skSimOut");
    if (out) out.innerHTML = skSimHtml();
    setTimeout(step, 0);
  };
  setTimeout(step, 30);
}

function skSimHtml() {
  const S = SK.sim;
  if (!S) return "";
  const n = S.k - S.err;
  const head = `<p class="sk-muted">${esc(S.names[0])} (${S.pts[0]} pts) against ${esc(S.names[1])} (${S.pts[1]} pts) · ${esc((SK_DIF[S.lvl] || SK_DIF.n)[0])} AI on both sides · Scenario: ${esc(S.scn)}.</p>`;
  const prog = S.run ? `<p><b>Playing game ${Math.min(S.k + 1, S.n)} of ${S.n}…</b></p>` : `<p><b>${S.stop && S.k < S.n ? `Stopped after ${S.k} of ${S.n} games.` : `Finished ${S.k} games.`}</b></p>`;
  if (!n) return head + prog + (S.err ? `<p class="sk-why">${S.err} game${S.err > 1 ? "s" : ""} hit an error and were left out.</p>` : "");
  const pc = x => Math.round(100 * x / n), moe = x => { const p = x / n; return Math.round(196 * Math.sqrt(p * (1 - p) / n)); };
  const av = x => (x / n).toFixed(1), avp = x => Math.round(x / n);
  return head + prog + `<div class="sk-simres"><div class="sk-simbar"><i class="w" style="width:${100 * S.w / n}%"></i><i class="d" style="width:${100 * S.d / n}%"></i><i class="l" style="width:${100 * S.l / n}%"></i></div>
    <table class="sk-wp"><tbody><tr><td>Your list wins</td><td><b>${pc(S.w)}%</b> ± ${moe(S.w)}% <small>(${S.w})</small></td></tr><tr><td>Draws</td><td>${pc(S.d)}% <small>(${S.d})</small></td></tr><tr><td>AI list wins</td><td>${pc(S.l)}% ± ${moe(S.l)}% <small>(${S.l})</small></td></tr>
    <tr><td>Average Victory Points</td><td>${av(S.vp[0])} to ${av(S.vp[1])}</td></tr><tr><td>Average points destroyed</td><td>you destroy ${avp(S.lost[1])}, you lose ${avp(S.lost[0])}</td></tr><tr><td>Average game length</td><td>${av(S.r)} rounds</td></tr></tbody></table>
    <p class="sk-muted">The ± is the 95% margin from the number of games played: more games give a tighter number. The AI plays both lists the same way, so this shows how the lists match up under these rules, not how a human player would do.${S.err ? ` ${S.err} game${S.err > 1 ? "s" : ""} hit an error and ${S.err > 1 ? "were" : "was"} left out.` : ""}</p></div>`;
}

function skUnitWarn(u) {
  const out = [];
  (u.p.k || []).forEach(k => { if (!SK_OKKW.test(k) && !Object.keys(SK_PARTKW).some(p => k.startsWith(p))) out.push(k); });
  (u.p.w || []).forEach(w => String(w[4] || "").split(",").map(s => s.trim()).filter(Boolean).forEach(k => { if (!SK_OKKW.test(k) && !Object.keys(SK_PARTKW).some(p => k.startsWith(p)) && !out.includes(k)) out.push(k); }));
  (u.p.r || []).forEach(r => { if (!SK_OKRULE.includes(r[0]) && !SK_PARTRULE[r[0]]) out.push(r[0]); });
  return out;
}

function skUnitCard(u, extra) {
  const q = skQ(u), p = u.p;
  const warn = skUnitWarn(u);
  const toks = u.tok.map(t => `<span class="sk-tok t${t[0]}">${SK_TOKN[t]}</span>`).join("");
  const wp = (p.w || []).map(w => `<tr><td>${esc(w[1])}${w[5] ? " <small>(mode)</small>" : ""}</td><td>${esc(w[2])}</td><td>${esc(w[3])}</td><td>${esc(w[4] || "")}</td></tr>`).join("");
  return `<div class="sk-card s${u.side}"><div class="sk-card-h"><b>${esc(u.lbl)}</b> ${esc(p.n)} <small>${esc(q.type)}${q.cmd ? " · Command" : ""}</small></div>
    <div class="sk-card-l">${skHeld(u) ? `<b>${esc(skWhere(u))}</b> · ` : ""}${skPax(u).length ? `Carrying ${esc(skPax(u).map(p => p.lbl + " " + p.p.n).join(", "))} · ` : ""}${skHov(u) ? "Hovering · " : ""}${u.bases || u.hb}/${u.max} bases${u.res ? ` · ${u.res} Resilience` : ""}${u.qf ? ` · ${u.qf} kept going by Quick-fix` : ""}${u.cor ? " · Corrosive" : ""}${skAuras(u).length ? ` · Aura: ${skAuras(u).map(x => esc((x.k === "Save" ? `Save ${x.sv}+` : x.k + (x.ao ? " (assault)" : "")) + " from " + x.src)).join(", ")}` : ""}${u.pin ? ` · <span class="sk-pin">Pinned</span>` : ""}${u.eng.length ? ` · Engaged with ${u.eng.map(id => esc((skUnit(id) || {}).lbl || "?")).join(", ")}` : ""} · US ${skUS(u)} ${toks}</div>
    <div class="sk-stats"><span>SP<b>${esc(p.s[0])}</b></span><span>SH<b>${esc(p.s[1])}</b></span><span>AS<b>${esc(p.s[2])}</b></span><span>AR<b>${skBld(u) >= 0 && /^\d+\+?$/.test(String(p.s[3])) ? `${parseInt(p.s[3]) + 1}+<i class="sk-bldst">bldg</i>` : esc(p.s[3])}</b></span><span>SV<b>${esc(p.s[4])}</b></span><span>HT<b>${skBld(u) >= 0 ? `${SK_TER.block.h}<i class="sk-bldst">bldg</i>` : esc(p.ht)}</b></span></div>
    <div class="tblwrap"><table class="sk-wp"><thead><tr><th>Weapon</th><th>Rng</th><th>AD</th><th>Keywords</th></tr></thead><tbody>${wp}</tbody></table></div>
    ${(p.k || []).length ? `<div class="sk-kw">${p.k.map(k => `<span class="sk-chip ${warn.includes(k) ? "bad" : ""}">${esc(k)}</span>`).join(" ")}</div>` : ""}
    ${warn.length ? `<div class="sk-warnline">⚠ Not applied here: ${warn.map(esc).join(", ")}</div>` : ""}
    ${extra || ""}</div>`;
}

function skPlanHtml(plan, u, t) {
  if (!plan.ok) return `<p class="sk-why">${esc(plan.why || "Can't shoot that unit")}</p>`;
  const rows = plan.lines.map(l => {
    const modes = l.modes && l.modes.length > 1 ? `<select data-skmode="${esc(l.w.g)}">${l.modes.map(m => `<option value="${m.i}" ${m.i === l.w.i ? "selected" : ""}>${esc(m.n)}</option>`).join("")}</select>` : esc(l.w.n);
    return `<tr><td>${modes}${l.ind ? " <small>indirect</small>" : ""}</td><td>${l.dice}</td><td>${l.need > 8 ? "8" : l.need + "+"}</td><td>${l.dneed > 8 ? "–" : l.dneed + "+"}${l.halve ? " ½" : ""}</td><td>${l.ev.toFixed(1)}</td></tr>`;
  }).join("");
  return `<div class="tblwrap"><table class="sk-wp"><thead><tr><th>Weapon</th><th>Dice</th><th>Hit</th><th>Dmg</th><th>≈Kills</th></tr></thead><tbody>${rows}</tbody></table></div>
    <p class="sk-muted">${plan.dist.toFixed(1)}" away${plan.cov ? " · target in cover (-1)" : ""}${skSt(t, "triclinicshards") ? " · Triclinic Shards (+1)" : ""}${plan.htl ? " · Hold the Line! (SH +1)" : ""}${plan.dc ? " · Deadly Crossfire (+1 to hit and damage)" : ""}${plan.elig ? (plan.elig.length < t.bases ? ` · only ${plan.elig.length} of ${t.bases} bases in sight and range` : "") : plan.los.vis < 3 ? " · partly out of sight" : ""}${plan.lines.some(l => l.nf != null && l.nf < u.bases && !l.w.blast) ? ` · ${Math.max(...plan.lines.map(l => l.nf || 0))} of ${u.bases} of your bases can fire` : ""}${skSV(t) ? ` · save ${skSV(t)}+` : ""}. Expected: about ${plan.raw.toFixed(1)} unsaved damage${t.res ? `, and ${t.res} Resilience token${t.res > 1 ? "s" : ""} can stop up to ${t.res * 2} of it` : ""}, so about ${plan.ev.toFixed(1)} base${plan.ev >= 0.95 && plan.ev < 1.05 ? "" : "s"} removed.</p>`;
}

const skRevT = () => pcP(SK.g) && !SK.g.tkS ? `✓ Done: pass to ${esc(pcFoeN(SK.g))}` : "▶ Reveal tokens and roll Initiative";
const skCol = (o) => (skMe() ? !o : !!o) ? "red" : "blue";
function skToolMain() {
  const g = SK.g;
  if (!g) return "";
  const b = (a, t, p) => `<button class="tbtn${p ? " primary" : ""} sk-tmain" data-sk="${a}">${t}</button>`;
  if (g.phase === "objs") return b("autoobj", pcP(g) ? "Place it for me" : "Place them for me");
  if (g.phase === "deploy" && g.step === "zone") return "";
  if (g.phase === "deploy") return skOff(skMe()).length ? b("autodep", "Place the rest for me") : skOff(1 - skMe()).length ? "" : b("begin", "▶ Start the battle", 1);
  if (g.phase === "tokens" && !g.step) return (g.round === 1 && skStr(skMe()).quick && !g.auto ? `<button class="tbtn${g["qt" + skMe()] ? " on" : ""} sk-tmain" data-sk="qtog">${g["qt" + skMe()] ? "✓ " : ""}Quick Thinking +2</button>` : "") + b("reveal", skRevT(), 1);
  if (g.phase === "shoot" && g.turn === skMe() && g.step !== "consol") {
    const el = skElig(skMe());
    if (el.length && el.every(u => !u.eng.length && !g.units.some(e => e.side !== skMe() && skAlive(e) && skPlan(u, e).ok))) return b("passall", `Pass with all ${el.length}`);
  }
  return "";
}

function skSOBtns(u, ctx, t) {
  const g = SK.g, q = skQ(u), out = [];
  if (u.side !== skMe() || g.auto) return "";
  const arm = skArmed(u);
  const b = (k, lab, val, on) => { const c = skSOAvail(skMe(), k, u); if (c) out.push(`<button class="tbtn sk-so${on ? " on" : ""}" data-skso="${esc(val || k)}" title="${esc(skSO(skMe(), k)[0] + ": " + SK_SOFX[k])}">${on ? "✓ " : ""}${esc(lab || skSO(skMe(), k)[0])} <small>${c} CP</small></button>`); };
  if (ctx === "move") {
    if (g.actU && g.actU !== u.id) return "";
    if (!q.cmd && !u.eng.length) ["S", "A", "O"].filter(x => !u.tok.includes(x) && !(q.fly && x === "O")).forEach(x => b("quickthinking", `Quick Thinking → ${SK_TOKN[x]}`, "quickthinking:" + x));
    if (q.inf && !skSt(u, "hunkerdown")) b("hunkerdown");
    if (q.type === "Infantry" && !skSt(u, "inkmist")) b("inkmist");
    if (!q.veh && !skSt(u, "infection")) b("infection");
    if (q.cmd) g.units.filter(e => e.side !== skMe() && skAlive(e) && !skSt(e, "triclinicshards") && skFootD(e, u) <= q.cr).forEach(e => b("triclinicshards", `Triclinic Shards on ${e.lbl}`, "triclinicshards:" + e.id));
    if (q.inf || q.type === "Walker") b("unnaturalsprinters", "", "", arm === "unnaturalsprinters");
    if (u.tok.includes("S") && !u.eng.length) {
      if (q.inf) b("gogogo", "", "", arm === "gogogo");
      if (!q.fly && !q.apc) { b("auraofterror", "", "", arm === "auraofterror"); b("burrowingattack", "", "", arm === "burrowingattack"); if (q.inf) b("narcoticfrenzy", "", "", arm === "narcoticfrenzy"); }
    }
    out.push(...skURBtns(u));
  } else if (ctx === "shoot") ["nohcharger", "highvelocityammo", "bornoffire", "blazeaway"].forEach(k => { if (skSOShootOK(u, t, k)) b(k, "", "", arm === k); });
  return out.join("");
}

function skURClick(v) {
  const g = SK.g, u = SK.sel ? skUnit(SK.sel) : null;
  if (!u || u.side !== skMe() || g.turn !== skMe() || g.step || g.phase !== "move") return;
  const [k, arg] = v.split(":");
  if (k === "bm") {
    if (g.cp[skMe()] < 2) return;
    g.cp[skMe()] -= 2; u.bmA = g.actN; g.actU = u.id; u.tok = [arg]; SK.pv = null;
    skLog(`Battlemancer (2 CP): ${u.lbl} changes its token to ${SK_TOKN[arg]}.`, skMe());
    if (arg === "O") { skLog(`${u.lbl} keeps the Overwatch token and play passes.`, skMe()); g.fx = []; skAfter(skMe()); return; }
    skSave(); skRender(); return;
  }
  if (k === "dc") { const id = u.id; skRun(() => skDCtrl(skUnit(id))); return; }
  if (k === "tele") { SK.tele = SK.tele === u.id ? null : u.id; SK.pv = null; skRender(); }
  if (k === "hov") { SK.hov = SK.hov === u.id ? null : u.id; skRender(); }
  if (k === "spawn") { const id = u.id; skRun(() => skSpawn(skUnit(id))); }
  if (k === "tun") { const id = u.id; skRun(() => skTunnel(skUnit(id), skUnit(arg))); }
  if (k === "emb") { const id = u.id, t = skUnit(arg); if (t && skEmbCheck(u, t).ok) skRun(() => skDoEmbark(skUnit(id), skUnit(arg))); }
}

function skSOClick(v) {
  const g = SK.g, u = SK.sel ? skUnit(SK.sel) : null;
  if (!u || u.side !== skMe() || g.turn !== skMe() || g.step) return;
  const [k, arg] = v.split(":");
  if (SK_SOARM.includes(k)) {
    g.soArm = skArmed(u) === k ? null : {id: u.id, k};
    if (SK.pv && SK.pv.x != null && g.phase === "move") { const aid = SK.pv.assault || SK.pv.assault0; SK.pv = aid ? skMovePV(u, skUnit(aid)) : skMovePV(u, null, SK.pv); }
    skSave(); skRender(); return;
  }
  if (k === "quickthinking") {
    if (!skSOPay(skMe(), k, u, `changes its order to ${SK_TOKN[arg]}`)) return;
    g.actU = u.id; u.tok = [arg]; SK.pv = null;
    if (arg === "O") { skLog(`${u.lbl} keeps the Overwatch token and play passes.`, skMe()); g.fx = []; skAfter(skMe()); return; }
    skSave(); skRender(); return;
  }
  if (k === "triclinicshards") { const e = skUnit(arg); if (!e || !skSOPay(skMe(), k, u, `marks ${e.lbl}: +1 to hit it this round`)) return; skSetSt(e, k); g.actU = u.id; skSave(); skRender(); return; }
  if (["hunkerdown", "inkmist", "infection"].includes(k) && skSOPay(skMe(), k, u)) { skSetSt(u, k); g.actU = u.id; skSave(); skRender(); }
}

function skWhere(u) { if (!skHeld(u)) return ""; if (u.rsv) return "In Reserve"; const tr = skUnit(u.in); return `Aboard ${tr ? tr.lbl : "?"}`; }
function skTokOpts(u) {
  const g = SK.g, q = skQ(u);
  if (skHeld(u)) return skRsvTok(u) ? ["S", "A", "R"] : [];
  const o = ["S", "A", "O"].filter(t => !(q.fly && t === "O"));
  if (q.hovDep && q.fly0 && u.hovR === g.round - 1) o.push("H");
  return o;
}
function skHeldHint(u) {
  const q = skQ(u), m = skHeldMode(u), S = u.tok.includes("S");
  if (m === "orb") return `${(u.p.k || []).some(k => /^Subterranean/.test(k)) ? "Subterranean" : "Orbital"} Deployment: tap a landing point more than 1" from every unit and building. The Targeting Die is rolled: on a miss it scatters up to 6"${skRule(u, "Homing Beacon") ? " (3\" with the Homing Beacon)" : ""}, and if it stops early against something it is pinned.${S && !q.cap ? ` With its Sprint token it can then move up to ${q.adv}" (that move can be an assault, at -1 to hit).` : ""}`;
  if (m === "edge") return `Arrive from Reserve: tap where it ends its ${S ? `Sprint (${q.spr}")` : `Advance (${q.adv}")`}, measured from your table edge${SK.g.round >= 3 ? " or a side edge" : " or the side edges beside your zone"}. It must come on at least 9" from every enemy.${S ? " Tap an enemy to assault it (-1 to hit this round)." : ""}`;
  const tr = skUnit(u.in), di = skDisInfo(u);
  return `Disembark from ${tr.lbl}: tap where it ends, up to ${di.max}" from the transport.${di.as ? ` Tap an enemy to assault it${di.ds ? (skRule(tr, "Assault Ship") ? " (Assault Ship: +1 to hit)" : " (-1 to hit, the transport Sprinted)") : ""}.` : ""}`;
}
function skHeldShort(u) {
  const m = skHeldMode(u), S = u.tok.includes("S"), q = skQ(u);
  if (m === "orb") return "tap a landing point; the Targeting Die then rolls for scatter";
  if (m === "edge") return `tap where it ends its ${S ? `Sprint (${q.spr}")` : `Advance (${q.adv}")`} from the blue edge, coming on at least 9" from every enemy${S ? ", or tap an enemy to assault" : ""}`;
  const cat = skCAT(u);
  if (cat) return `${cat.lbl} has been assaulted: tap an enemy fighting it to counter-assault (Combat -1), or stay aboard`;
  const di = skDisInfo(u);
  return `tap inside the blue circle (up to ${di.max}" from ${skUnit(u.in).lbl})${di.as ? ", or tap an enemy to assault" : ""}`;
}
function skGoLbl(u, pv) { return pv.ca ? "Counter-assault" : pv.assault ? "Assault" : pv.mode === "orb" ? "Land here (roll scatter)" : pv.mode === "edge" ? "Arrive here" : "Disembark here"; }
function skEmbBtns(u) {
  const g = SK.g;
  if (u.side !== skMe() || skHeld(u) || (g.actU && g.actU !== u.id)) return "";
  return g.units.filter(t => t.side === skMe() && skAlive(t) && skQ(t).cap && t.id !== u.id).map(t => { const c = skEmbCheck(u, t); return c.ok ? `<button class="tbtn sk-so" data-skur="emb:${t.id}">Board ${esc(t.lbl)} <small>${c.d.toFixed(1)}"</small></button>` : ""; }).join("");
}
function skHoldHtml(u) {
  const g = SK.g, out = [], why = skRsvWhy(u);
  out.push(why ? `<span class="sk-muted">${esc(why)}</span>` : `<button class="tbtn" data-sk="rsv">Keep in Reserve</button>`);
  g.units.filter(t => t.side === skMe() && t.id !== u.id && skQ(t).cap && (t.bases || t.hb)).forEach(t => { if (!skCanCarry(t, u, true)) out.push(`<button class="tbtn" data-sk="aboard:${t.id}">Put aboard ${esc(t.lbl)} ${esc(t.p.n)}</button>`); });
  return `<p class="sk-sobar">${out.join(" ")}</p>`;
}
function skHeldListHtml() {
  const g = SK.g, hl = g.units.filter(u => u.side === skMe() && skHeld(u));
  if (!hl.length) return "";
  return `<div class="sk-held-l"><b>Held back</b>${hl.map(u => `<div><span class="sk-ulbl">${esc(u.lbl)}</span> ${esc(u.p.n)} <small>${esc(skWhere(u))}${u.rsv ? `, arrives from Round ${skHeldRound(u)}${skQ(u).orb ? " by " + ((u.p.k || []).some(k => /^Subterranean/.test(k)) ? "Subterranean" : "Orbital") + " Deployment" : ""}` : ""}</small>${g.phase === "deploy" ? ` <button class="tbtn" data-sk="unhold:${u.id}">Undo</button>` : ""}</div>`).join("")}<p class="sk-muted">Units in Reserve must arrive by the end of Round 4 or count as destroyed.${(g.rsvMust || [0, 0])[skMe()] ? ` You have no units in play: all your Reserves must arrive in Round ${g.rsvMust[skMe()]}.` : ""}</p></div>`;
}
function skDisHtml() {
  const g = SK.g, tr = skUnit(g.disT), p = SK.sel ? skUnit(SK.sel) : null;
  const rd = skPax(tr).filter(skPaxReady).filter(x => !(g.disSkip || []).includes(x.id));
  return `<b class="sk-flbl">${esc(tr.lbl)} has moved. ${rd.length > 1 ? "Its passengers" : esc((p || rd[0] || {}).lbl || "")} may disembark now as a free action${p ? ": " + esc(skHeldShort(p)) : ""}</b>${rd.length > 1 ? rd.map(x => `<button class="tbtn${p && p.id === x.id ? " on" : ""}" data-sksel="${x.id}">${esc(x.lbl)}</button>`).join("") : ""}<button class="tbtn" data-sk="disno">Stay aboard</button>`;
}
function skDisNext() {
  const g = SK.g, tr = skUnit(g.disT);
  const nx = tr && skAlive(tr) ? skPax(tr).filter(skPaxReady).filter(p => !(g.disSkip || []).includes(p.id)) : [];
  SK.pv = null;
  if (nx.length) { SK.sel = nx[0].id; skSave(); skRender(); return; }
  g.disSkip = []; SK.sel = null;
  skConsolDone();
}

function skMovePV(sel, hit, p) {
  if (hit) {
    const why = skCanAssault(sel, hit);
    if (why) return {ok: false, why, x: hit.x, y: hit.y};
    const spot = skAssaultSpot(sel, hit);
    return spot ? Object.assign({x: spot.x, y: spot.y, assault: hit.id, spot}, spot.c) : {ok: false, why: `Can't reach ${hit.lbl} with a legal Sprint move`, x: hit.x, y: hit.y, assault0: hit.id};
  }
  return Object.assign({x: p.x, y: p.y}, skMoveCheck(sel, p.x, p.y));
}

function skMSHtml() {
  const g = SK.g, u = skUnit(g.msId);
  return `<b class="sk-flbl">Move it Soldier! ${esc(u.lbl)} can make an Advance move of up to ${skQ(u).adv}" for 1 Command Point (you have ${g.cp[skMe()]}). Tap where it should move.</b><button class="tbtn" data-sk="msno">No thanks</button>`;
}

function skEndSOHtml() {
  const g = SK.g, nm = g.obj.map(o => "Objective " + o.n), sel = SK.sel ? skUnit(SK.sel) : null;
  const mp = skMPObjs(skMe()).map(x => `<button class="tbtn sk-so" data-skmp="${x.i}">Maximise Profits: +2 US on ${nm[x.i]} <small>you ${x.us[skMe()] + g.mp[skMe()][x.i] * 2} · ${esc(pcPr(g, "AI"))} ${x.us[1 - skMe()] + g.mp[1 - skMe()][x.i] * 2} · 1 CP</small></button>`).join("");
  const os = skOSAUnits(skMe());
  const osh = os.length ? `<span class="sk-fhint">One Step Ahead: ${sel && os.includes(sel) ? `tap where ${esc(sel.lbl)} moves (Advance ${skQ(sel).adv}" for 1 CP, Sprint ${skQ(sel).spr}" for 2 CP)` : `tap one of your units inside Command Radius (${os.map(u => esc(u.lbl)).join(", ")}), then tap where it moves`}</span>` : "";
  return `<b class="sk-flbl">End Phase orders (you have ${g.cp[skMe()]} CP)</b>${mp}${osh}<button class="tbtn primary" data-sk="endsodone">Done: go to pin tests</button>`;
}

function skFOAsk() {
  const k = SK.run.ask;
  return `<b class="sk-flbl">${esc(k.t)}: ${esc(k.q)}${k.cost ? ` (you have ${k.cp} CP)` : ""}</b><button class="tbtn primary" data-sk="foyes">${esc(k.yes)}</button><button class="tbtn" data-sk="fono">No</button>`;
}

function skPanelHtml() {
  const g = SK.g;
  if (!g) return skSetupHtml();
  const head = "";
  let body = "";
  const sel = SK.sel ? skUnit(SK.sel) : null;
  if (SK.run && SK.run.ask) {
    body = `<h3>${esc(SK.run.ask.t)}</h3><p>${skFOAsk()}</p>`;
  } else if (g.step === "cunning") {
    body = `<h3>Cunning</h3><p>${skCunHtml()}</p><p class="sk-muted">Rulebook: after tokens are revealed, each Command unit with Cunning may change the token of one friendly unit inside its Command Radius (a pinned unit's Advance token too). Players alternate, starting with the side without the Initiative.</p>`;
  } else if (g.phase === "scout") {
    body = `<h3>Scout moves</h3><p>${skScoutHtml()}</p><p class="sk-muted">Scout moves follow the normal movement rules (difficult terrain limits them to Advance speed) and can't end within 1" of the enemy.</p>`;
  } else if (g.phase === "end" && g.step === "endord") {
    body = `<h3>End of Round ${g.round}: End Phase orders</h3><p>You have the Initiative, so you choose who declares End Phase orders first. Use the buttons on the map.</p>`;
  } else if (g.phase === "end" && g.step === "endso") {
    body = `<h3>End of Round ${g.round}: End Phase orders</h3><p>${skEndSOHtml()}</p>`;
  } else if (g.phase === "end" && g.step === "courage") {
    body = `<h3>End of Round ${g.round}: Courage!</h3><p>${skCourageHtml()}</p>`;
  } else if (g.phase === "objs") {
    const it = g.oq[0];
    body = `<h3>Place objectives</h3><p>${esc(g.scnTxt.join(". "))}.</p><p>${skObjHint(it)}</p>${SK.pv && SK.pv.x != null && !SK.pv.ok ? `<p class="sk-why">${esc(SK.pv.why)}</p>` : ""}<p class="sk-muted">Still to place: ${g.oq.map(q => `${esc(pcNar(g, q.side === 0 ? "you" : "AI"))} ${q.dyn ? "Dynamic" : "Static"}${q.own ? " (own zone)" : ""}`).join(", ")}. Dynamic objectives roll a D8 when placed: 1-4 active, 5-8 inactive. They flip at the end of each round.</p><p><button class="tbtn" data-sk="autoobj">${pcP(g) ? "Place it for me" : "Place them for me"}</button></p>`;
  } else if (g.phase === "deploy" && g.step === "zone") {
    body = `<h3>Choose your deployment zone</h3><p>${esc(pcNar(g, `Recon Roll: you ${(g.recon || ["?"])[0]}, AI ${(g.recon || ["", "?"])[1]}`))}. You won, so you choose which deployment zone to take, then you deploy first. Use the buttons on the map. If you take the ${skCol(1)} zone, the map is flipped so your zone stays ${skCol()}.</p>`;
  } else if (g.phase === "deploy") {
    const off = skOff(skMe()), aoff = skOff(1 - skMe()).length;
    const av = skDeployable(skMe());
    body = off.length ? `<h3>Deployment</h3><p>${esc(pcNar(g, `Recon Roll: you ${(g.recon || ["?"])[0]}, AI ${(g.recon || ["", "?"])[1]}, so ${g.dfirst === 1 ? "the AI" : "you"} deployed first.`))} You take turns placing one unit at a time. HQ units are placed last, all in the same turn. Pick a unit, tap the board wholly inside your ${skCol()} zone${g.zones[0].length > 1 ? " (alternate between your two zones)" : ""} and press ✓ Place here.</p>
      <div class="sk-elig">${off.map(u => `<button class="sk-eb ${SK.sel === u.id ? "on" : ""}" data-sksel="${u.id}" ${av.includes(u) ? "" : "disabled"}><span class="sk-ulbl">${esc(u.lbl)}</span> ${esc(u.p.n)} <small>${u.bases} base${u.bases > 1 ? "s" : ""}${u.hq ? " · HQ, placed last" : ""}</small></button>`).join("")}</div>
      <p class="sk-muted">${off.length} of your units and ${aoff} of ${esc(pcPr(g, "the AI's"))} still to place. Placed units stay where they are.</p>
      ${SK.pv && SK.pv.x != null && !SK.pv.ok ? `<p class="sk-why">${esc(SK.pv.why)}</p>` : ""}
      ${sel && sel.x < 0 && !skHeld(sel) ? skHoldHtml(sel) + skUnitCard(sel) : ""}${skHeldListHtml()}<p><button class="tbtn" data-sk="autodep">Place the rest for me</button></p>`
      : aoff ? `<h3>Deployment</h3><p>All your units are placed.</p>${skHeldListHtml()}` : `<h3>Deployment done</h3><p>Every unit is on the table${g.units.some(u => skHeld(u)) ? ", in Reserve or aboard a transport" : ""}.</p>${skHeldListHtml()}<p><button class="tbtn primary sk-big" data-sk="begin">Start the battle</button></p>`;
  } else if (g.phase === "tokens") {
    const mine = g.units.filter(u => u.side === skMe() && (skAlive(u) || skHeld(u)));
    body = `<h3>Round ${g.round}: Command Phase</h3><p>Choose a hidden Action token for each unit: tap a unit on the map for token buttons, or use the list. ${pcP(g) ? `${esc(pcFoeN(g))} must not see them yet.` : "The AI has picked its tokens without seeing yours."} Every unit starts on Advance.</p>
      <ul class="sk-tokhelp">${["S", "A", "O"].map(t => `<li><span class="sk-tok t${t}">${SK_TOKN[t]}</span> ${SK_TOKH[t]}</li>`).join("")}</ul>
      <div class="sk-toks">${mine.map(u => {
        const m = skMandatory(u);
        const lab = `<span class="sk-ulbl">${esc(u.lbl)}</span> ${esc(u.p.n)}${u.pin ? ' <span class="sk-pin">Pinned</span>' : ""}${u.eng.length ? " <small>engaged</small>" : ""}${skHeld(u) ? ` <small>${esc(skWhere(u))}</small>` : ""}`;
        if (skHeld(u)) return `<div class="sk-trow"><div>${lab}</div><div class="sk-tbtns">${skTokOpts(u).length ? skTokOpts(u).map(t => `<button class="sk-tb t${t} ${(g.ptok[u.id] || "A") === t ? "on" : ""}" data-sktok="${u.id}:${t}">${SK_TOKN[t]}</button>`).join("") : `<span class="sk-tfix">${esc(u.rsv ? `Arrives from Round ${skHeldRound(u)}` : "Uses its transport's Sprint or Advance token")}</span>`}</div></div>`;
        if (m) return `<div class="sk-trow"><div>${lab}</div><div class="sk-tfix">${m.length ? m.map(t => SK_TOKN[t]).join(" + ") : "No token (pinned and engaged)"} <small>mandatory</small></div></div>`;
        return `<div class="sk-trow"><div>${lab}</div><div class="sk-tbtns">${skTokOpts(u).map(t => `<button class="sk-tb t${t} ${g.ptok[u.id] === t ? "on" : ""}" data-sktok="${u.id}:${t}">${SK_TOKN[t]}</button>`).join("")}</div></div>`;
      }).join("")}</div>${g.round === 1 && skStr(skMe()).quick && !g.auto ? `<p><button class="tbtn${g["qt" + skMe()] ? " on" : ""}" data-sk="qtog">${g["qt" + skMe()] ? "✓ Using" : "Use"} the Quick Thinking stratagem (+2 to your Initiative roll this round)</button></p>` : ""}<p><button class="tbtn primary sk-big" data-sk="reveal">${skRevT()}</button></p>`;
  } else if (g.phase === "end" || g.phase === "over") {
    const sum = `<ul class="sk-end">${(g.endInfo || []).map(x => `<li>${esc(pcNar(g, x))}</li>`).join("")}</ul>`;
    if (g.phase === "over") {
      const wn = skWinner(), w = (wn < 0 ? "Draw." : pcWinT(g, wn, "The AI wins.")) + (g.vp[0] === g.vp[1] && g.tb ? ` (Unit Strength ${g.tb[0]} to ${g.tb[1]})` : "");
      body = `<h3>Game over: ${w}</h3>${sum}<p class="sk-big2">${esc(pcNar(g, `You ${g.vp[0]} VP · AI ${g.vp[1]} VP`))}</p><p class="sk-muted">Points destroyed: ${esc(pcNar(g, `you lost ${Math.round(g.lost[0])}, the AI lost ${Math.round(g.lost[1])}.`))}</p><p><button class="tbtn primary" data-sk="again">${pcNetG(g) ? "New game" : "Play again (same lists)"}</button>${pcNetG(g) ? "" : ` <button class="tbtn" data-sk="new">New setup</button>`}</p>`;
    } else body = `<h3>End of Round ${g.round}</h3>${sum}<p><button class="tbtn primary sk-big" data-sk="next">Start Round ${g.round + 1}</button></p>`;
  } else {
    const ph = skPhN(g.phase);
    if (g.step === "order") {
      body = `<h3>${ph}</h3><p>You have the Initiative. Do you want to activate first or second in this phase?</p><p><button class="tbtn primary" data-sk="first">Go first</button> <button class="tbtn" data-sk="second">Go second</button></p>`;
    } else if (g.step === "msold") {
      body = `<h3>Move it Soldier!</h3><p>${skMSHtml()}</p>${SK.pv && SK.pv.x != null ? (SK.pv.ok ? `<p><button class="tbtn primary" data-sk="msgo">Advance here (1 CP)</button></p>` : `<p class="sk-why">${esc(SK.pv.why)}</p>`) : ""}`;
    } else if (g.step === "disemb") {
      const pu = sel && skHeld(sel) ? sel : null;
      body = `<h3>Free disembark</h3><p>${skDisHtml()}</p>${pu ? skUnitCard(pu) : ""}${SK.pv && SK.pv.x != null ? (SK.pv.ok ? `<p><button class="tbtn primary" data-sk="disgo">${skGoLbl(pu, SK.pv)}</button></p>` : `<p class="sk-why">${esc(SK.pv.why)}</p>`) : ""}<p class="sk-muted">Rulebook: after its transport moves, the unit inside may disembark at once for free, using its Action token. If it stays aboard it keeps the token and can still disembark in a later activation this round.</p>`;
    } else if (g.step === "pile") {
      body = skPileHtml(true);
    } else if (g.step === "consol") {
      const cu = skUnit(g.consol[0]);
      body = `<h3>Consolidate</h3><p>${esc(cu.lbl)} won its fight and is free. Tap the board to move it up to 3", or skip.</p>${skUnitCard(cu)}<p>${SK.pv && SK.pv.ok ? `<button class="tbtn primary" data-sk="consolgo">Move here</button> ` : ""}<button class="tbtn" data-sk="consolskip">Stay</button></p>${SK.pv && !SK.pv.ok ? `<p class="sk-why">${esc(SK.pv.why)}</p>` : ""}`;
    } else if (g.turn !== skMe()) {
      body = `<h3>${ph}</h3><p class="sk-ai">${esc(pcPr(g, "The AI"))} is activating a unit…</p>${skElig(skMe()).length ? "" : `<p class="sk-muted">None of your units can act in this phase. ${SK_NONE[g.phase] || ""}</p>`}`;
    } else {
      const el = skElig(skMe());
      const hint = g.phase === "move" ? "Pick a unit with a Sprint or Advance token." : g.phase === "overwatch" ? "Pick a unit with an Overwatch token to fire." : g.phase === "shoot" ? (g.mixed ? "Pick a unit with a Combat order: shoot with a free unit, or fight with a unit in an assault." : "Pick a unit with a Combat order, then tap an enemy to shoot it.") : "Pick a unit in an assault to fight.";
      body = `<h3>${ph}: your turn</h3><p>${hint}</p><div class="sk-elig">${el.map(u => `<button class="sk-eb ${SK.sel === u.id ? "on" : ""}" data-sksel="${u.id}"><span class="sk-ulbl">${esc(u.lbl)}</span> ${esc(u.p.n)} <small>${u.tok.map(t => SK_TOKN[t]).join(" + ")}${u.eng.length ? " · engaged" : g.phase !== "move" && !g.units.some(e => e.side !== skMe() && skAlive(e) && skPlan(u, e).ok) ? " · nothing in range" : ""}</small></button>`).join("")}</div>`;
      const noT = u => !g.units.some(e => e.side !== skMe() && skAlive(e) && skPlan(u, e).ok);
      if (g.phase === "shoot" && el.length && el.every(u => !u.eng.length && noT(u))) body += `<p class="sk-why">None of your units has an enemy in range and in sight.</p><p><button class="tbtn" data-sk="passall">Pass with all ${el.length} (nothing to shoot)</button></p>`;
      if (skKGAllowed()) body += `<label class="sk-kg"><input type="checkbox" data-sk="kg" ${g.kgArm ? "checked" : ""}> Keep Going! (1 CP): activate another unit after this one</label>`;
      if (g.kgRun && skSO(skMe(), "overwhelm") && g.cp[skMe()] >= 1 && el.length > 1 && skElig(1 - skMe()).length) body += `<label class="sk-kg"><input type="checkbox" data-sk="ow" ${g.owArm ? "checked" : ""}> Overwhelm (1 CP): activate a third unit after this one</label>`;
      if (sel && sel.side === skMe() && el.includes(sel)) body += skActionHtml(sel, true);
    }
  }
  const roster = g.round && g.phase !== "over" ? skRosterHtml() : "";
  const opts = "";
  return head + body + roster + opts;
}

function skRosterHtml() {
  const g = SK.g, act = ["move", "overwatch", "shoot", "fight"].includes(g.phase);
  const el = act ? [skElig(0), skElig(1)] : [[], []];
  const what = {move: "can move now", overwatch: "can fire now", shoot: "can shoot now", fight: "can fight now"};
  const side = s => g.units.filter(u => u.side === s && (skAlive(u) || skHeld(u))).map(u => {
    const st = skStat(u, el);
    const chips = st.t.map(t => t === "?" ? (skHeld(u) && !skRsvTok(u) ? "" : `<span class="sk-tok tN">Hidden</span>`) : `<span class="sk-tok t${t[0]}">${SK_TOKN[t]}</span>`).join("") || (skHeld(u) && g.phase === "tokens" ? "" : null) || `<span class="sk-tok tN">${u.sprR === g.round && g.phase !== "tokens" ? "Sprinted: no order left" : "No order left"}</span>`;
    const txt = g.phase === "tokens" && g.step !== "cunning" ? (s !== skMe() ? "order hidden until revealed" : "") : st.s === "act" ? what[g.phase] + (u.eng.length ? " (in an assault)" : st.nor ? ", but nothing in range" : "") : st.s === "done" ? "done this round" : act ? "waiting for a later phase" : "";
    return `<li class="st-${st.s}"><span class="sk-ulbl">${esc(u.lbl)}</span> ${esc(u.p.n)}${skHeld(u) ? ` <small class="sk-held">${esc(skWhere(u))}</small>` : ""}${skPax(u).length ? ` <small class="sk-held">carrying ${esc(skPax(u).map(p => p.lbl).join(", "))}</small>` : ""}${u.pin ? ' <span class="sk-pin">Pinned</span>' : ""} ${chips}${txt ? ` <small>${esc(txt)}</small>` : ""}</li>`;
  }).join("");
  return `<details class="sk-roster" open><summary>Units and orders</summary><h4 class="s0">${esc(pcNar(g, "You"))}</h4><ul>${side(0)}</ul><h4 class="s1">${esc(pcNar(g, "AI"))}</h4><ul>${side(1)}</ul></details>`;
}

function skActionHtml(u, noCard) {
  const g = SK.g, q = skQ(u);
  const pv = SK.pv;
  let h = noCard ? "" : skUnitCard(u);
  if (g.phase === "move" && skHeld(u)) {
    h += `<p>${esc(skHeldHint(u))}</p>`;
    if (pv) h += pv.ok ? `<p>${pv.assault ? `Assault ${esc(skUnit(pv.assault).lbl)}: ${pv.d.toFixed(1)}" move.` : pv.mode === "orb" ? "Land here: the Targeting Die may scatter it." : `Move ${pv.d.toFixed(1)}" of ${pv.max}".`}</p>` : `<p class="sk-why">${esc(pv.why)}</p>`;
    const ub = skURBtns(u);
    if (ub.length) h += `<p class="sk-sobar">${ub.join("")}</p>`;
    h += `<p>${pv && pv.ok ? `<button class="tbtn primary" data-sk="domove">${skGoLbl(u, pv)}</button> ` : ""}<button class="tbtn" data-sk="stay">${u.rsv ? "Stay in Reserve" : "Stay aboard"}</button> <button class="tbtn" data-sk="unsel">Cancel</button></p>`;
    return h;
  }
  if (g.phase === "move") {
    const max = u.tok.includes("S") ? q.spr : q.adv;
    h += `<p>${u.tok.includes("S") ? `Sprint up to ${q.spr}" (Advance ${q.adv}" through difficult terrain). Tap the board to move, or tap an enemy unit to assault it.</p><p class="sk-why">Rulebook: a Sprint token is removed once the Sprint is done, so this unit won't shoot this round unless it assaults.${skQ(u).cmd ? " A Command unit keeps its Overwatch token." : ""}` : `Advance up to ${max}". Tap the board to move.`}${u.eng.length ? " This unit can pull out of its assault." : ""}${q.fly ? " Fliers should move at least their Advance speed (not checked)." : ""}</p>`;
    if (pv) {
      if (pv.ok && pv.board) h += `<p>Board ${esc(skUnit(pv.board).lbl)}: ${pv.d.toFixed(1)}" move. It can't leave again this round.</p>`;
      else if (pv.ok && pv.assault) h += `<p>Assault ${esc(skUnit(pv.assault).lbl)}: ${pv.d.toFixed(1)}" move${pv.diff ? ", hindered (Combat -1)" : ""}. ${skUnit(pv.assault).tok.includes("O") ? "It is on Overwatch and will fire first." : ""}</p>`;
      else if (pv.ok) h += `<p>Move ${pv.d.toFixed(1)}" of ${pv.max}".</p>`;
      else h += `<p class="sk-why">${esc(pv.why)}</p>`;
    }
    const sob = skSOBtns(u, "move");
    if (sob) h += `<p class="sk-sobar"><b>Orders and abilities</b> (${g.cp[skMe()]} CP): ${sob}</p>`;
    const fmb = skFormBtns(u);
    if (fmb) h += `<p class="sk-sobar">${fmb}</p>`;
    const emb = skEmbBtns(u);
    if (emb) h += `<p class="sk-sobar"><b>Board a transport</b>: ${emb}</p>`;
    h += `<p>${pv && pv.ok ? `<button class="tbtn primary" data-sk="domove">${pv.assault ? "Assault" : pv.board ? "Board " + esc(skUnit(pv.board).lbl) : "Move here"}</button> ` : ""}<button class="tbtn" data-sk="stay">${u.eng.length ? "Stay in the assault" : "Don't move"}</button> <button class="tbtn" data-sk="unsel">Cancel</button></p>`;
  } else if (skFightsNow(u) && skBAP(u)) {
    h += `<p>Attack the empty building it assaulted with its Demolisher assault weapons (+1 to hit). A Demolisher hit rolls to collapse it.</p><p><button class="tbtn primary" data-sk="fight">Attack the building</button></p>`;
  } else if (skFightsNow(u)) {
    const foes = u.eng.map(skUnit).filter(Boolean);
    h += `<p>Fight the assault against ${foes.map(e => esc(e.lbl)).join(", ")}. Expected: you remove about ${foes.map(e => skMeleeEV(u, e).toFixed(1)).join("/")}, they remove about ${foes.map(e => skMeleeEV(e, u).toFixed(1)).join("/")}.</p><p><button class="tbtn primary" data-sk="fight">Fight</button> <button class="tbtn" data-sk="unsel">Cancel</button></p>`;
  } else {
    h += `<p>Tap an enemy unit to aim.</p>`;
    if (pv && pv.target) {
      const t = skUnit(pv.target);
      const po = {modes: pv.modes, so: skArmed(u)}, plan = skPlan(u, t, Object.assign({only: skPWOnly(u, t, po)}, po)), pwn = skPWName(u, t, po);
      const sob = skSOBtns(u, "shoot", t);
      h += `<h4>Target: ${esc(t.lbl)} ${esc(t.p.n)}</h4>${pwn ? `<p class="sk-muted">${esc(pwn)}</p>` : ""}${sob ? `<p class="sk-sobar"><b>Strategic Orders</b> (${g.cp[skMe()]} CP): ${sob}</p>` : ""}${skPlanHtml(plan, u, t)}`;
      if (plan.ok) h += `<p><button class="tbtn primary" data-sk="fire">Fire</button></p>`;
    }
    h += `<p><button class="tbtn" data-sk="hold">${u.pwl ? "Done: don't fire the other weapons" : g.phase === "overwatch" ? "Hold fire (keep a Combat order)" : "Do nothing"}</button> <button class="tbtn" data-sk="unsel">Cancel</button></p>`;
  }
  return h;
}

function skStat(u, el) {
  const g = SK.g;
  if (g.phase === "tokens" && g.step !== "cunning") return {t: u.side === skMe() ? (skHeld(u) && !skRsvTok(u) ? [] : skHeld(u) ? [g.ptok[u.id] || "A"] : skMandatory(u) || [g.ptok[u.id] || "A"]) : ["?"], s: "wait"};
  if (!["move", "overwatch", "shoot", "fight"].includes(g.phase)) return {t: u.tok, s: "wait"};
  const t = u.tok.slice();
  if (el[u.side].includes(u)) return {t, s: "act", nor: (g.phase === "overwatch" || g.phase === "shoot") && !u.eng.length && !g.units.some(e => e.side !== u.side && skAlive(e) && skPlan(u, e).ok)};
  return {t, s: t.length ? "wait" : "done"};
}

function skMeasShape(u) {
  const r = skFootR(u);
  if (r) return {p: [[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.h], [r.x, r.y + r.h]]};
  return {c: skExact(u) && u.p ? skBasesAt(u, u.x, u.y).map(b => [b.x, b.y, b.r]) : [[u.x, u.y, skR0(u)]]};
}

function skRng(seed) { return pcRng(seed); }

function skHash(s) { return pcHash(s); }

function skTerImg() {
  const g = SK.g, sig = g.ter.map(t => [t.t, t.x.toFixed(2), t.y.toFixed(2), t.w, t.h].join(",")).join(";") + "|" + (g.seed || g.names.join());
  if (SK.terImg && SK.terImg.sig === sig) return SK.terImg.url;
  let url = "";
  try { url = skPaintTer(g.ter, skHash(sig)); } catch (e) { url = ""; }
  SK.terImg = {sig, url};
  return url;
}

function skTile() {
  if (SK.tile != null) return SK.tile;
  try {
    const N = 256, cv = document.createElement("canvas"); cv.width = cv.height = N;
    const c = cv.getContext("2d"), R = skRng(7), rn = (a, b) => a + R() * (b - a);
    c.fillStyle = "#2c3520"; c.fillRect(0, 0, N, N);
    for (let i = 0; i < 1800; i++) { c.fillStyle = `rgba(${R() < .5 ? "14,20,8" : "80,92,50"},${rn(.1, .3).toFixed(2)})`; c.fillRect(rn(0, N), rn(0, N), rn(1, 3), rn(1, 3)); }
    c.lineCap = "round";
    for (let i = 0; i < 160; i++) { const x = rn(4, N - 4), y = rn(8, N - 2); c.strokeStyle = `rgba(${R() < .6 ? "86,100,52" : "24,32,14"},${rn(.3, .55).toFixed(2)})`; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + rn(-3, 3), y - rn(4, 7)); c.stroke(); }
    SK.tile = cv.toDataURL("image/jpeg", .85);
  } catch (e) { SK.tile = ""; }
  return SK.tile;
}

function skPaintTer(ter, seed, W0, H0) {
  const S = 20, W = (W0 || SK_W) * S, H = (H0 || SK_H) * S, cv = document.createElement("canvas"), Z = pcSharp();
  cv.width = W * Z; cv.height = H * Z;
  const c = cv.getContext("2d");
  if (!c) return "";
  c.scale(Z, Z);
  const R = skRng(seed), rn = (a, b) => a + R() * (b - a);
  const blob = (x, y, r, col, a) => { const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col.replace("A", a)); gr.addColorStop(1, col.replace("A", 0)); c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  c.fillStyle = "#46552f"; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) blob(rn(0, W), rn(0, H), rn(60, 220), R() < .5 ? "rgba(92,104,52,A)" : "rgba(52,66,34,A)", rn(.25, .55));
  for (let i = 0; i < 26; i++) blob(rn(0, W), rn(0, H), rn(40, 140), "rgba(118,98,62,A)", rn(.25, .5));
  for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${R() < .5 ? "30,40,18" : "120,135,70"},${rn(.08, .22).toFixed(2)})`; c.fillRect(rn(0, W), rn(0, H), rn(1, 3), rn(1, 3)); }
  c.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    let x = rn(0, W), y = rn(0, H), a = rn(0, 6.28);
    const P = [[x, y]];
    for (let k = 0; k < 34; k++) { a += rn(-.16, .16); x += Math.cos(a) * 26; y += Math.sin(a) * 26; P.push([x, y]); }
    [[-7, 0], [7, 0]].forEach(o => {
      const at = k => { const q = P[Math.min(k + 1, P.length - 1)], p = P[Math.max(0, k - 1)], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [P[k][0] - (q[1] - p[1]) / L * o[0], P[k][1] + (q[0] - p[0]) / L * o[0]]; };
      c.beginPath(); P.forEach((p, k) => c.lineTo(...at(k))); c.strokeStyle = "rgba(48,38,22,.34)"; c.lineWidth = 6; c.stroke();
      c.setLineDash([2, 5]); c.strokeStyle = "rgba(20,16,8,.4)"; c.lineWidth = 5; c.stroke(); c.setLineDash([]);
    });
  }
  for (let i = 0; i < 14; i++) { const x = rn(0, W), y = rn(0, H), q = rn(8, 22); blob(x, y, q * 2, "rgba(26,20,12,A)", .55); blob(x, y, q, "rgba(10,8,6,A)", .6); for (let k = 0; k < 12; k++) { const a = rn(0, 6.28), d = q * rn(1, 2.4); c.fillStyle = "rgba(70,54,34,.6)"; c.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, rn(1, 3), rn(1, 3)); } }
  for (let i = 0; i < 1400; i++) { const x = rn(0, W), y = rn(0, H); c.strokeStyle = `rgba(${R() < .6 ? "130,150,72" : "40,56,24"},${rn(.25, .5).toFixed(2)})`; c.lineWidth = rn(.8, 1.6); c.beginPath(); for (let k = 0; k < 3; k++) { c.moveTo(x + k * 2, y); c.lineTo(x + k * 2 + rn(-3, 3), y - rn(4, 8)); } c.stroke(); }
  const rock = (x, y, r) => {
    c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283, rr = r * rn(.7, 1.1); c.lineTo(x + 3 + Math.cos(a) * rr, y + 4 + Math.sin(a) * rr); } c.fill();
    const gr = c.createLinearGradient(x - r, y - r, x + r, y + r); gr.addColorStop(0, "#9a978d"); gr.addColorStop(1, "#4f4c46");
    c.fillStyle = gr; c.beginPath(); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283, rr = r * rn(.7, 1.1); c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill();
  };
  for (let i = 0; i < 40; i++) rock(rn(0, W), rn(0, H), rn(3, 9));
  const blobPath = (t, pad, jit) => {
    const cx = (t.x + t.w / 2) * S, cy = (t.y + t.h / 2) * S, rx = (t.w / 2 + pad) * S, ry = (t.h / 2 + pad) * S, n = 28;
    c.beginPath();
    for (let k = 0; k < n; k++) { const a = k / n * 6.283, co = Math.cos(a), si = Math.sin(a), sq = Math.pow(Math.abs(co), .55) * Math.sign(co), sq2 = Math.pow(Math.abs(si), .55) * Math.sign(si), j = 1 + rn(-jit, jit); c.lineTo(cx + sq * rx * j, cy + sq2 * ry * j); }
    c.closePath();
  };
  ter.forEach(t => {
    const x = t.x * S, y = t.y * S, w = t.w * S, h = t.h * S;
    if (t.t === "wood") {
      c.save(); blobPath(t, .2, .06); c.fillStyle = "#2b3a1e"; c.shadowColor = "rgba(0,0,0,.5)"; c.shadowBlur = 14 * Z; c.fill(); c.restore();
      c.save(); blobPath(t, .1, .05); c.clip();
      for (let i = 0; i < w * h / 60; i++) { c.fillStyle = `rgba(${R() < .5 ? "70,52,30" : "40,60,24"},${rn(.3, .6).toFixed(2)})`; c.beginPath(); c.arc(rn(x, x + w), rn(y, y + h), rn(1.5, 4), 0, 7); c.fill(); }
      const trees = [];
      for (let ty = y + 14; ty < y + h - 8; ty += rn(20, 26)) for (let tx = x + 14 + rn(-4, 6); tx < x + w - 8; tx += rn(20, 27)) trees.push([tx + rn(-5, 5), ty + rn(-5, 5), rn(11, 17)]);
      trees.forEach(([tx, ty, r]) => { c.fillStyle = "rgba(0,0,0,.45)"; c.beginPath(); c.ellipse(tx + r * .35, ty + r * .45, r, r * .9, 0, 0, 7); c.fill(); });
      trees.forEach(([tx, ty, r]) => {
        for (let k = 0; k < 6; k++) {
          const a = k / 6 * 6.283 + rn(0, 1), px = tx + Math.cos(a) * r * .45, py = ty + Math.sin(a) * r * .45, rr = r * rn(.5, .7);
          const gr = c.createRadialGradient(px - rr * .35, py - rr * .4, rr * .1, px, py, rr);
          gr.addColorStop(0, "#7fae4a"); gr.addColorStop(.55, "#3f6e2a"); gr.addColorStop(1, "#1d3614");
          c.fillStyle = gr; c.beginPath(); c.arc(px, py, rr, 0, 7); c.fill();
        }
        const gr = c.createRadialGradient(tx - r * .3, ty - r * .35, 1, tx, ty, r * .6); gr.addColorStop(0, "#9cc760"); gr.addColorStop(1, "rgba(60,100,40,0)");
        c.fillStyle = gr; c.beginPath(); c.arc(tx, ty, r * .6, 0, 7); c.fill();
      });
      c.restore();
    } else if (t.t === "crater") {
      const cx = x + w / 2, cy = y + h / 2;
      for (let i = 0; i < 40; i++) { const a = rn(0, 6.283), d = rn(.55, .8); c.fillStyle = `rgba(${R() < .5 ? "60,44,28" : "105,84,58"},.7)`; c.beginPath(); c.arc(cx + Math.cos(a) * w * d, cy + Math.sin(a) * h * d, rn(1.5, 4), 0, 7); c.fill(); }
      c.save(); c.translate(cx, cy); c.scale(w / 2, h / 2);
      let gr = c.createRadialGradient(-.15, -.15, .1, 0, 0, 1.08); gr.addColorStop(0, "#1c140d"); gr.addColorStop(.5, "#3b2a1b"); gr.addColorStop(.8, "#7a6045"); gr.addColorStop(.92, "#8d7253"); gr.addColorStop(1, "rgba(70,55,35,0)");
      c.fillStyle = gr; c.beginPath(); c.arc(0, 0, 1.08, 0, 7); c.fill();
      gr = c.createLinearGradient(-1, -1, 1, 1); gr.addColorStop(0, "rgba(0,0,0,.45)"); gr.addColorStop(.5, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(255,230,190,.15)");
      c.fillStyle = gr; c.beginPath(); c.arc(0, 0, .78, 0, 7); c.fill();
      c.restore();
      for (let i = 0; i < 4; i++) rock(cx + rn(-w * .3, w * .3), cy + rn(-h * .3, h * .3), rn(2, 5));
    } else if (t.t === "ruin") {
      c.save(); c.shadowColor = "rgba(0,0,0,.5)"; c.shadowBlur = 10 * Z; c.fillStyle = "#5c5850"; c.fillRect(x, y, w, h); c.restore();
      for (let i = 0; i < w * h / 25; i++) { c.fillStyle = `rgba(${R() < .5 ? "40,38,34" : "140,134,122"},${rn(.25, .6).toFixed(2)})`; c.fillRect(rn(x, x + w), rn(y, y + h), rn(1, 5), rn(1, 4)); }
      c.strokeStyle = "rgba(0,0,0,.25)"; c.lineWidth = 1;
      for (let gx = x + 20; gx < x + w; gx += 20) { c.beginPath(); c.moveTo(gx, y); c.lineTo(gx, y + h); c.stroke(); }
      for (let gy = y + 20; gy < y + h; gy += 20) { c.beginPath(); c.moveTo(x, gy); c.lineTo(x + w, gy); c.stroke(); }
      const wall = (x1, y1, x2, y2) => {
        const th = 9, len = Math.hypot(x2 - x1, y2 - y1), ang = Math.atan2(y2 - y1, x2 - x1);
        c.save(); c.translate(x1, y1); c.rotate(ang);
        c.fillStyle = "rgba(0,0,0,.45)"; c.fillRect(4, 2, len, th + 4);
        const gr = c.createLinearGradient(0, -th / 2, 0, th / 2); gr.addColorStop(0, "#bdb7a8"); gr.addColorStop(1, "#77726a");
        c.fillStyle = gr; c.beginPath(); c.moveTo(0, -th / 2); let px = 0;
        while (px < len) { px = Math.min(len, px + rn(6, 14)); c.lineTo(px, -th / 2 + (px > len * .7 ? rn(-1, 2) : 0)); }
        c.lineTo(len, th / 2); c.lineTo(0, th / 2); c.closePath(); c.fill();
        c.strokeStyle = "rgba(60,55,50,.6)"; c.lineWidth = 1;
        for (let bx = 0; bx < len; bx += 8) { c.beginPath(); c.moveTo(bx, -th / 2); c.lineTo(bx, th / 2); c.stroke(); }
        c.beginPath(); c.moveTo(0, 0); c.lineTo(len, 0); c.stroke();
        c.restore();
        for (let i = 0; i < 6; i++) { c.fillStyle = R() < .5 ? "#8e8879" : "#6a655c"; c.save(); c.translate(x2 + rn(-10, 10), y2 + rn(-10, 10)); c.rotate(rn(0, 3)); c.fillRect(-3, -2, rn(4, 8), rn(3, 6)); c.restore(); }
      };
      wall(x + 3, y + h * .45, x + 3, y + 3); wall(x + 3, y + 3, x + w * .55, y + 3);
      wall(x + w - 3, y + h * .6, x + w - 3, y + h - 3); wall(x + w - 3, y + h - 3, x + w * .5, y + h - 3);
      for (let i = 0; i < 6; i++) rock(rn(x + 8, x + w - 8), rn(y + 8, y + h - 8), rn(3, 7));
    } else {
      c.save(); c.shadowColor = "rgba(0,0,0,.65)"; c.shadowBlur = 18 * Z; c.shadowOffsetX = 10 * Z; c.shadowOffsetY = 12 * Z; c.fillStyle = "#2e3138"; c.fillRect(x, y, w, h); c.restore();
      let gr = c.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, "#6b707a"); gr.addColorStop(1, "#3c4048");
      c.fillStyle = gr; c.fillRect(x, y, w, h);
      c.fillStyle = "#4a4f58"; c.fillRect(x + 7, y + 7, w - 14, h - 14);
      gr = c.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, "rgba(255,255,255,.08)"); gr.addColorStop(1, "rgba(0,0,0,.15)"); c.fillStyle = gr; c.fillRect(x + 7, y + 7, w - 14, h - 14);
      c.strokeStyle = "rgba(0,0,0,.3)"; c.lineWidth = 1;
      for (let gx = x + 7 + 24; gx < x + w - 7; gx += 24) { c.beginPath(); c.moveTo(gx, y + 7); c.lineTo(gx, y + h - 7); c.stroke(); }
      for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(0,0,0,${rn(.05, .15).toFixed(2)})`; c.fillRect(rn(x + 7, x + w - 7), rn(y + 7, y + h - 7), 2, 2); }
      const box = (bx, by, bw, bh, col) => { c.fillStyle = "rgba(0,0,0,.45)"; c.fillRect(bx + 3, by + 3, bw, bh); c.fillStyle = col; c.fillRect(bx, by, bw, bh); c.fillStyle = "rgba(255,255,255,.18)"; c.fillRect(bx, by, bw, 2); c.strokeStyle = "rgba(0,0,0,.5)"; c.strokeRect(bx, by, bw, bh); };
      box(x + w * .18, y + h * .2, 16, 12, "#7d828b");
      c.fillStyle = "#2a2d33"; c.beginPath(); c.arc(x + w * .18 + 8, y + h * .2 + 6, 4, 0, 7); c.fill();
      box(x + w * .62, y + h * .58, 12, 12, "#8a8e95");
      box(x + w * .65, y + h * .2, 10, 6, "#5b6068");
      c.strokeStyle = "#9da2aa"; c.lineWidth = 2; c.strokeRect(x + 2, y + 2, w - 4, h - 4);
      c.strokeStyle = "#202329"; c.lineWidth = 1.5; c.strokeRect(x + 6.5, y + 6.5, w - 13, h - 13);
    }
  });
  const sun = c.createLinearGradient(0, 0, W, H); sun.addColorStop(0, "rgba(255,226,160,.16)"); sun.addColorStop(.5, "rgba(255,226,160,0)"); sun.addColorStop(1, "rgba(10,20,50,.18)");
  c.fillStyle = sun; c.fillRect(0, 0, W, H);
  const vg = c.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, W * .65); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.35)");
  c.fillStyle = vg; c.fillRect(0, 0, W, H);
  return cv.toDataURL("image/jpeg", .85);
}

const SK_GLYPH = `<g id="skGInf">${[[-.4, .16], [.4, .16], [0, -.32]].map(([x, y]) => `<ellipse cx="${x}" cy="${y + .05}" rx=".22" ry=".13"/><circle cx="${x}" cy="${y - .02}" r=".11" class="hl"/><rect x="${x + .1}" y="${y - .33}" width=".06" height=".32"/>`).join("")}</g>
<g id="skGHvy"><circle cx="-.4" cy=".05" r=".24"/><circle cx=".4" cy=".05" r=".24"/><ellipse cx="0" cy=".1" rx=".38" ry=".3"/><circle cx="0" cy="-.02" r=".17" class="hl"/><rect x=".24" y="-.78" width=".14" height=".62"/></g>
<g id="skGBike"><rect x="-.16" y="-.82" width=".32" height=".36" rx=".1"/><rect x="-.16" y=".46" width=".32" height=".36" rx=".1"/><rect x="-.22" y="-.5" width=".44" height="1" rx=".18"/><rect x="-.42" y="-.42" width=".84" height=".08" rx=".04"/><circle cx="0" cy=".05" r=".15" class="hl"/></g>
<g id="skGVeh"><rect x="-.74" y="-.64" width=".26" height="1.28" rx=".06"/><rect x=".48" y="-.64" width=".26" height="1.28" rx=".06"/><rect x="-.5" y="-.56" width="1" height="1.12" rx=".14"/><circle cx="0" cy=".08" r=".3" class="hl"/><rect x="-.06" y="-.9" width=".12" height=".72"/></g>
<g id="skGWalk"><path d="M-.18 .1L-.62 .66M.18 .1L.62 .66" stroke-width=".18" stroke="currentColor" fill="none"/><rect x="-.76" y=".56" width=".3" height=".16" rx=".05"/><rect x=".46" y=".56" width=".3" height=".16" rx=".05"/><circle cx="0" cy="0" r=".38"/><rect x="-.72" y="-.56" width=".2" height=".6" rx=".06"/><rect x=".52" y="-.56" width=".2" height=".6" rx=".06"/><circle cx="0" cy="-.06" r=".16" class="hl"/></g>
<g id="skGSH"><rect x="-.8" y="-.72" width=".2" height="1.44" rx=".05"/><rect x=".6" y="-.72" width=".2" height="1.44" rx=".05"/><rect x="-.6" y="-.7" width="1.2" height="1.4" rx=".14"/><circle cx="-.24" cy=".22" r=".2" class="hl"/><circle cx=".24" cy=".22" r=".2" class="hl"/><circle cx="0" cy="-.2" r=".26" class="hl"/><rect x="-.05" y="-.95" width=".1" height=".6"/><rect x="-.28" y="-.25" width=".08" height=".45"/><rect x=".2" y="-.25" width=".08" height=".45"/></g>
<g id="skGFly"><path d="M0 -.88L.82 .5L.26 .34L0 .64L-.26 .34L-.82 .5Z"/><path d="M0 -.6L.12 .1L0 .3L-.12 .1Z" class="hl"/></g>`;

function skGlyph(q) { return q.fly ? "skGFly" : q.sh ? "skGSH" : q.type === "Vehicle" ? "skGVeh" : q.type === "Walker" ? "skGWalk" : q.type === "Bike" ? "skGBike" : q.type === "Heavy Infantry" ? "skGHvy" : "skGInf"; }

function skSvg() {
  const g = SK.g;
  const out = [];
  const timg = skTerImg();
  out.push(`<rect x="-120" y="-120" width="${SK_W + 240}" height="${SK_H + 240}" class="sk-surr"/>`);
  out.push(`<rect x="-0.35" y="-0.35" width="${SK_W + 0.7}" height="${SK_H + 0.7}" class="sk-frame"/>`);
  out.push(`<rect x="0" y="0" width="${SK_W}" height="${SK_H}" class="sk-mat"/>`);
  if (timg) out.push(`<image href="${timg}" x="0" y="0" width="${SK_W}" height="${SK_H}" preserveAspectRatio="none"/>`);
  for (let x = 12; x < SK_W; x += 12) out.push(`<line x1="${x}" y1="0" x2="${x}" y2="${SK_H}" class="sk-grid"/>`);
  for (let y = 12; y < SK_H; y += 12) out.push(`<line x1="0" y1="${y}" x2="${SK_W}" y2="${y}" class="sk-grid"/>`);
  (g.zones || [[{k: "rect", x: 0, y: SK_H - SK_DZ, w: SK_W, h: SK_DZ}], [{k: "rect", x: 0, y: 0, w: SK_W, h: SK_DZ}]]).forEach((zs, s) => zs.forEach(z => out.push(`<polygon points="${skPoly(z).map(p => p.join(",")).join(" ")}" class="sk-z${s}"/>`)));
  if (timg) g.ter.forEach(t => { if (t.t === "block") out.push(`<text x="${t.x + t.w / 2}" y="${t.y + t.h - 0.5}" class="sk-bcap">Cap ${skBCap(t)}</text>`); });
  else g.ter.forEach(t => {
    if (t.t === "wood") {
      out.push(`<rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" rx="1.2" class="sk-wood"/>`);
      for (let ty = t.y + 1; ty < t.y + t.h - 0.6; ty += 1.6) for (let tx = t.x + 1 + ((ty - t.y) % 3.2 > 1 ? 0.8 : 0); tx < t.x + t.w - 0.6; tx += 1.7) out.push(`<circle cx="${tx.toFixed(2)}" cy="${ty.toFixed(2)}" r="0.65" class="sk-tree"/>`);
    } else if (t.t === "ruin") {
      out.push(`<rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" class="sk-ruin"/><path d="M${t.x} ${t.y + t.h * 0.4}h${t.w * 0.45}v${-t.h * 0.4}M${t.x + t.w} ${t.y + t.h * 0.7}h${-t.w * 0.35}v${t.h * 0.3}" class="sk-wall"/>`);
    } else if (t.t === "crater") {
      out.push(`<rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" rx="${Math.min(t.w, t.h) / 2}" class="sk-crater"/>`);
    } else out.push(`<rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" class="sk-block"/><path d="M${t.x} ${t.y}L${t.x + t.w} ${t.y + t.h}M${t.x + t.w} ${t.y}L${t.x} ${t.y + t.h}" class="sk-blockx"/><text x="${t.x + t.w / 2}" y="${t.y + t.h - 0.4}" class="sk-bcap">Cap ${skBCap(t)}</text>`);
  });
  const claims = g.round ? skClaims() : g.obj.map(() => -1);
  const hex = (x, y, r) => [0, 1, 2, 3, 4, 5].map(k => `${(x + r * Math.cos(k * Math.PI / 3 + Math.PI / 6)).toFixed(2)},${(y + r * Math.sin(k * Math.PI / 3 + Math.PI / 6)).toFixed(2)}`).join(" ");
  g.obj.forEach((o, i) => out.push(`<circle cx="${o.x}" cy="${o.y}" r="3" class="sk-objr c${claims[i]}${o.dyn ? (o.act ? " dyn" : " off") : ""}"/><circle cx="${o.x + .15}" cy="${o.y + .2}" r="1.05" class="sk-objsh"/><polygon points="${hex(o.x, o.y, 1.05)}" class="sk-objp"/><polygon points="${hex(o.x, o.y, .78)}" class="sk-objp2"/><circle cx="${o.x}" cy="${o.y}" r="1.4" class="sk-objg c${claims[i]}${o.dyn ? (o.act ? " dyn" : " off") : ""}"/><circle cx="${o.x}" cy="${o.y}" r="0.5" class="sk-obj c${claims[i]}${o.dyn ? (o.act ? " dyn" : " off") : ""}"/><text x="${o.x}" y="${o.y - 3.4}" class="sk-objn">${o.n}${o.dyn ? (o.act ? " D" : " D off") : ""}</text>`));
  if (g.phase === "objs" && SK.pv && SK.pv.x != null) out.push(`<circle cx="${SK.pv.x}" cy="${SK.pv.y}" r="3" class="sk-objr ${SK.pv.ok ? "pvok" : "pvno"}"/>`);
  const sel = SK.sel ? skUnit(SK.sel) : null;
  const rngFor = (u, cls) => {
    if (!u || !skAlive(u) || u.x < 0 || g.phase === "deploy" || g.step === "pile" || SK.fe) return;
    const q = skQ(u), bt = skBld(u) >= 0 ? g.ter[skBld(u)] : null, R = bt ? bt.h / 2 : skR(u), ring = (r, c) => bt ? `<path d="${skRRect(bt, r - R)}" class="sk-rng ${c}" clip-path="url(#skClip)"/>` : `<circle cx="${u.x}" cy="${u.y}" r="${r}" class="sk-rng ${c}" clip-path="url(#skClip)"/>`, stay = bt && u.bldR === g.round, lab = (r, t, c) => { let y = u.y - r - 0.25; if (y < 1.2) y = u.y + r + 1.4 <= SK_H - 0.3 ? u.y + r + 1.4 : 1.2 + labs.length * 1.6; labs.push(pcTag(Math.max(5, Math.min(SK_W - 5, u.x)), y, t, c)); };
    if (q.maxR) { const F = skFireArea(u); if (F) { out.push(`<path d="${F.fill}" class="sk-fira ${cls}" clip-path="url(#skClip)"/><path d="${F.line}" class="sk-firl ${cls}" clip-path="url(#skClip)"/>`); } else out.push(ring(q.maxR + R, `fire ${cls}`)); lab(q.maxR + R, `Range ${q.maxR}"${F && F.cut ? " (line of sight)" : ""}`, "fire"); }
    const area = (mx, c, t) => { const A = skMoveArea(u, mx); if (!A) { out.push(ring(mx + R, c)); lab(mx + R, t, c.split(" ")[0] === "sp" ? "sp" : ""); return; } out.push(`<path d="M${A.map(p => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join("L")}Z" class="sk-rng ${c}${A.cut ? " cut" : ""}" clip-path="url(#skClip)"/>`); const top = A.reduce((m, p) => p.y < m.y ? p : m, A[0]); let y = top.y - 0.25; if (y < 1.2) y = 1.2 + labs.length * 1.6; labs.push(pcTag(Math.max(5, Math.min(SK_W - 5, top.x)), y, t, c.split(" ")[0] === "sp" ? "sp" : "adv")); };
    if (q.spr && !stay) area(q.spr, `sp ${cls}`, `Sprint ${q.spr}"`);
    if (q.adv && !stay) area(q.adv, cls, `Advance ${q.adv}"`);
  };
  const labs = [], top = [], K = pcLz(document.getElementById("skSvg"), .82, 13, SK_W), boxes = [];
  rngFor(sel, "");
  if (SK.info && SK.info !== SK.sel) rngFor(skUnit(SK.info), "inf");
  (g.fx || []).forEach(f => {
    if (f.k === "move") out.push(`<line x1="${f.x1}" y1="${f.y1}" x2="${f.x2}" y2="${f.y2}" class="sk-fxm s${f.s}"/>`);
    if (f.k === "tpl") out.push(`<circle cx="${f.x}" cy="${f.y}" r="1.2" class="sk-tpl"/>`);
    if (f.k === "shot") out.push(`<line x1="${f.x1}" y1="${f.y1}" x2="${f.x2}" y2="${f.y2}" class="sk-fxs s${f.s}"/><line x1="${f.x1}" y1="${f.y1}" x2="${f.x2}" y2="${f.y2}" class="pc-tr s${f.s}"/><circle cx="${f.x2}" cy="${f.y2}" r="1.6" class="pc-hit"/>`);
    if (f.k === "melee") out.push(`<circle cx="${f.x1}" cy="${f.y1}" r="2.6" class="pc-hit"/>`);
  });
  g.units.forEach(u => {
    if (!skAlive(u)) return;
    u.eng.forEach(id => { const e = skUnit(id); if (e && e.id > u.id) out.push(`<line x1="${u.x}" y1="${u.y}" x2="${e.x}" y2="${e.y}" class="sk-englink"/>`); });
  });
  const pv = SK.pv;
  if (sel && pv && pv.x != null) {
    const fr = sel.x >= 0 ? sel : pv.from || (pv.spot && pv.spot.c && pv.spot.c.from);
    if (fr) out.push(`<line x1="${fr.x}" y1="${fr.y}" x2="${pv.x}" y2="${pv.y}" class="sk-pvl ${pv.ok ? "ok" : "bad"}"/>`);
    out.push(`<circle cx="${pv.x}" cy="${pv.y}" r="${pv.board ? 0.6 : skR(skHeld(sel) ? Object.assign({}, sel, {bases: sel.hb}) : sel)}" class="sk-ghost ${pv.ok ? "ok" : "bad"}"/>`);
  }
  if (sel && pv && pv.target) {
    const t = skUnit(pv.target);
    out.push(`<line x1="${sel.x}" y1="${sel.y}" x2="${t.x}" y2="${t.y}" class="sk-aim"/>`);
    const pl = t && t.side !== sel.side ? skPlan(sel, t) : null;
    if (pl && pl.ok && pl.elig && !pl.inB) { const es = new Set(pl.elig); skBasesAt(t, t.x, t.y).forEach((q, j) => out.push(`<circle cx="${q.x.toFixed(2)}" cy="${q.y.toFixed(2)}" r="${(q.r + 0.32).toFixed(2)}" class="sk-tgtb ${es.has(j) ? "ok" : "no"}"/>`)); }
  }
  const act = ["move", "overwatch", "shoot", "fight"].includes(g.phase);
  const el = act ? [skElig(0), skElig(1)] : [[], []];
  const hs = SK.sel ? skUnit(SK.sel) : null;
  if (hs && skHeld(hs) && (g.phase === "move" || g.step === "disemb")) {
    const m = skHeldMode(hs);
    if (m === "edge") skEdges(hs.side, g.round).forEach(e => out.push(`<line x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" class="sk-edge"/>`));
    else if (m === "dis" && !skCAT(hs)) { const tr = skUnit(hs.in); if (tr) out.push(`<circle cx="${tr.x}" cy="${tr.y}" r="${(skR(tr) + skDisInfo(hs).max + skR(Object.assign({}, hs, {bases: hs.hb}))).toFixed(2)}" class="sk-disr"/>`); }
  }
  g.units.forEach(u => {
    if (!skAlive(u) || u.x < 0) return;
    const q = skQ(u), n = u.bases, R = skR(u), br = q.d / 2 * 0.92;
    const fc = FAC_COLORS[u.fid] || "#888";
    const st = skStat(u, el);
    const isSel = SK.sel === u.id, isInfo = SK.info === u.id;
    out.push(`<g class="sk-u s${u.side} st-${st.s}${isSel ? " sel" : ""}${st.nor ? " nor" : ""}${q.fly ? " fly" : ""}">`);
    const gl = skGlyph(q), rot = u.side ? 180 : 0, pos = [];
    if (n > 1 && !skExact(u) && skBld(u) < 0) out.push(`<circle cx="${u.x}" cy="${u.y}" r="${R.toFixed(2)}" class="sk-foot"/><circle cx="${u.x}" cy="${u.y}" r="${R.toFixed(2)}" fill="url(#skTm${u.side})" class="pc-tm"/>`);
    if (skBld(u) >= 0) skBldPos(g.ter[skBld(u)], n, br).forEach(b => pos.push([b.x.toFixed(2), b.y.toFixed(2)]));
    else skBasesAt(u, u.x, u.y).forEach(b => pos.push([b.x.toFixed(2), b.y.toFixed(2)]));
    pos.forEach(([x, y]) => out.push(`<circle cx="${(+x + br * .18).toFixed(2)}" cy="${(+y + br * .24).toFixed(2)}" r="${br}" class="sk-bsh"/>`));
    pos.forEach(([x, y]) => out.push(`<circle cx="${x}" cy="${y}" r="${br}" fill="${fc}" class="sk-base"/><circle cx="${x}" cy="${y}" r="${br}" class="sk-shine"/><use href="#${gl}" class="sk-gl" transform="translate(${x} ${y}) scale(${(br * .86).toFixed(3)}) rotate(${rot})"/>`));
    const rings = st.t.length ? st.t : [""];
    const fe = SK.fe && SK.fe.id === u.id, pz = fe || (g.step === "pile" && (g.pile[0] === u.id || (skUnit(g.pile[0]) || {eng: []}).eng.includes(u.id)));
    if (fe) { (u.bp0 || []).forEach((o, j) => { const b = pos[j]; if (b) out.push(`<circle cx="${o.x.toFixed(2)}" cy="${o.y.toFixed(2)}" r="${(q.d / 2).toFixed(2)}" class="sk-fstart"/><line x1="${o.x.toFixed(2)}" y1="${o.y.toFixed(2)}" x2="${b[0]}" y2="${b[1]}" class="sk-fline"/>`); }); pos.forEach(([x, y], j) => out.push(`<circle cx="${x}" cy="${y}" r="${(q.d / 2 + 0.2).toFixed(2)}" class="sk-pileb mv${SK.fe.pb === j ? " on" : ""}"/>`)); }
    else if (pz && g.pile[0] === u.id) {}
    else if (skExact(u) && skBld(u) < 0) pos.forEach(([x, y]) => out.push(`<circle cx="${x}" cy="${y}" r="${(q.d / 2 + 0.22).toFixed(2)}" class="sk-halo k${rings[0] ? rings[0][0] : "N"}"/>`));
    else if (skBld(u) >= 0) rings.forEach((t, i) => out.push(`<path d="${skRRect(g.ter[skBld(u)], 0.3 + i * 0.42)}" class="sk-halo k${t ? t[0] : "N"}"/>`));
    else rings.forEach((t, i) => out.push(`<circle cx="${u.x}" cy="${u.y}" r="${(R + 0.3 + i * 0.42).toFixed(2)}" class="sk-halo k${t ? t[0] : "N"}"/>`));
    const exd = skExact(u) && skBld(u) < 0, hr = q.d / 2 + 0.22, bb = exd ? [Math.min(...pos.map(p => +p[0])) - hr, Math.min(...pos.map(p => +p[1])) - hr, Math.max(...pos.map(p => +p[0])) + hr, Math.max(...pos.map(p => +p[1])) + hr] : null;
    if (isSel && exd) {
      let p1 = pos[0], p2 = pos[0], dm = -1;
      pos.forEach(a => pos.forEach(c => { const d = Math.hypot(a[0] - c[0], a[1] - c[1]); if (d > dm) { dm = d; p1 = a; p2 = c; } }));
      const r = hr + 0.3, L = Math.max(dm, 1e-6), nx = -(p2[1] - p1[1]) / L * r, ny = (p2[0] - p1[0]) / L * r, P = (x, y) => `${(+x).toFixed(2)} ${(+y).toFixed(2)}`;
      out.push(`<path d="M${P(+p1[0] + nx, +p1[1] + ny)}L${P(+p2[0] + nx, +p2[1] + ny)}A${r.toFixed(2)} ${r.toFixed(2)} 0 0 0 ${P(+p2[0] - nx, +p2[1] - ny)}L${P(+p1[0] - nx, +p1[1] - ny)}A${r.toFixed(2)} ${r.toFixed(2)} 0 0 0 ${P(+p1[0] + nx, +p1[1] + ny)}Z" class="sk-selr"/>`);
    }
    else if (isSel && skBld(u) >= 0) out.push(`<path d="${skRRect(g.ter[skBld(u)], 0.3 + rings.length * 0.42)}" class="sk-selr"/>`);
    else if (isSel) out.push(`<circle cx="${u.x}" cy="${u.y}" r="${(R + 0.3 + rings.length * 0.42).toFixed(2)}" class="sk-selr"/>`);
    const f = 0.82;
    const sub = st.t.filter(t => t !== "?").map(t => t === "C1" ? "C-" : t).join("") + (u.pin ? "P" : "") + (skHov(u) ? "H" : "");
    const w = (u.lbl.length + (sub ? sub.length * 0.78 + 0.9 : 0)) * f * 0.62 + 0.8, h = f * 1.36;
    const yB = exd ? bb[3] : u.y + R, yT = exd ? bb[1] : u.y - R;
    const spot = pcSpot(boxes, u.x, yT, yB, w * K, h * K, SK_W, SK_H), cy = spot.y;
    top.push(`<g class="sk-u pc-lb s${u.side} st-${st.s}" style="transform:translate(${spot.x.toFixed(2)}px,${spot.y.toFixed(2)}px) scale(var(--lz,1))"><rect x="${(-w / 2).toFixed(2)}" y="${(-h / 2).toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" rx="${(f * 0.3).toFixed(2)}" class="sk-pill"/><text x="0" y="${(f * 0.36).toFixed(2)}" class="sk-lbl" style="font-size:${f.toFixed(2)}px">${esc(u.lbl)}${sub ? `<tspan class="sk-tk" dx="${(f * 0.35).toFixed(2)}" style="font-size:${(f * 0.78).toFixed(2)}px">${esc(sub)}</tspan>` : ""}</text></g>`);
    const bf = Math.max(0.7, Math.min(0.9, R * 0.45)), tp = exd ? pos.reduce((m, p) => (+p[1] - +p[0] * 0.3 < +m[1] - +m[0] * 0.3 ? p : m)) : null, bx = exd ? +tp[0] + hr * 0.8 : u.x + (R + 0.15) * 0.74, by = exd ? +tp[1] - hr * 0.8 : u.y - (R + 0.15) * 0.74;
    if (!pz) top.push(`<g class="sk-u pc-lb s${u.side} st-${st.s}" style="transform:translate(${bx.toFixed(2)}px,${by.toFixed(2)}px) scale(calc(1 + (var(--lz,1) - 1) * .7))"><circle r="${(bf * 0.78).toFixed(2)}" class="sk-bcnt"/><text x="0" y="${(bf * 0.36).toFixed(2)}" class="sk-bcntt" style="font-size:${(bf * 1.05).toFixed(2)}px">${u.bases}</text></g>`);
    if (skPax(u).length) out.push(`<text x="${u.x}" y="${(cy > u.y ? cy + h * K / 2 + 0.9 : yB + 1.1).toFixed(2)}" class="sk-pax">▣ ${esc(skPax(u).map(x => x.lbl).join(" "))}</text>`);
    if (g.step === "pile" && g.pile[0] === u.id) { const inb = skInB(u), asl = g.pileM && g.pileM.id === u.id; pos.forEach(([x, y], j) => out.push(`<circle cx="${x}" cy="${y}" r="${(q.d / 2 + 0.2).toFixed(2)}" class="sk-pileb${SK.pb === j ? " on" : inb[j] === 2 ? " in" : asl ? " mv" : ""}"/>`)); }
    if (isInfo && !isSel) out.push(`<circle cx="${u.x}" cy="${u.y}" r="${(R + 0.3 + rings.length * 0.42).toFixed(2)}" class="sk-info"/>`);
    out.push(`</g>`);
  });
  out.push(...top, ...labs);
  return `<svg id="skSvg" style="--lz:${K.toFixed(3)}" viewBox="${skVB()}" preserveAspectRatio="${pcPar()}" role="img" aria-label="Battlefield"><defs>${skTile() ? `<pattern id="skSurrP" patternUnits="userSpaceOnUse" width="10" height="10"><image href="${skTile()}" width="10" height="10"/></pattern>` : ""}<clipPath id="skClip"><rect x="0" y="0" width="${SK_W}" height="${SK_H}"/></clipPath><radialGradient id="skShineG" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".82" stop-color="#000" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>${PC_TMG("skTm")}<radialGradient id="skGlowG"><stop offset=".3" stop-color="currentColor" stop-opacity=".55"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>${SK_GLYPH}</defs>${out.join("")}</svg>`;
}

function skNow() {
  const g = SK.g, p = g.phase, st = g.step, A = ["move", "overwatch", "shoot", "fight"].includes(p), ask = (s, why, k) => ({s, why, ask: `${g.round}|${k}`});
  const own = (s, why, k) => A && s === g.turn ? {s, why, key: `${g.round}|${p}|${g.actN || 0}`} : ask(s, why, k);
  const R = SK.run && SK.run.ask;
  if (p === "over") return null;
  if (R) return own(R.side, `${R.t}: your choice.`, `run${g.actN}${SK.run.ans.length}${p}`);
  if (p === "objs") return ask(g.oq[0].side, "Place an objective.", "ob" + g.oq.length);
  if (p === "deploy") return st === "zone" ? ask(g.dfirst, "You won the Recon Roll: choose your zone.", "zone") : skOff(0).length + skOff(1).length ? ask(g.depS || 0, "Place a unit.", "dp" + (skOff(0).length + skOff(1).length)) : ask(pcMe0(g), "Start the battle.", "go");
  if (p === "scout") return ask(g.sc.turn, "Scout moves.", `sc${g.sc.st}${g.sc.moved.length}${g.sc.turn}`);
  if (st === "cunning") return ask(g.cun.turn, "Cunning: you may change a token.", `cu${g.cun.used.length}${g.cun.turn}`);
  if (p === "tokens") return {...ask(g.tkS || 0, "Choose your hidden orders.", "tk" + g.tkS), hide: 1};
  if (p === "end") return st === "endord" ? ask(g.init, "Choose who gives End Phase orders first.", "eo") : st === "endso" ? ask(g.eq[0], "End Phase orders.", "es") : st === "courage" ? ask(g.courS || 0, "Courage! You may clear Pin markers.", "co") : g.tahOpts ? ask(g.tahS || 0, "You may use Take and Hold.", "th") : ask(pcMe0(g), "Start the next round.", "nx");
  if (st === "order") return ask(g.init, `${skPhN(p)}: go first or second?`, "or" + p);
  const u = st === "pile" ? skUnit(g.pile[0]) : st === "consol" ? skUnit(g.consol[0]) : st === "msold" ? skUnit(g.msId) : st === "disemb" ? skUnit(g.disT) : null;
  if (u) return own(u.side, `${u.lbl} ${{pile: "piles in", consol: "may consolidate", msold: "may move again", disemb: "may unload"}[st]}.`, st + u.id + g.actN);
  return st ? null : own(g.turn, `${skPhN(p)}: activate a unit.`);
}
function skTimeUp() {
  const g = SK.g, P = g.pnp, w = !SK.busy && skNow(), me = P && P.seat;
  if (!pcNetG(g) || !w || w.s === me) { skTimeUp0(); return; }
  P.seat = w.s;
  try { skTimeUp0(); } finally { P.seat = me; skRender(); }
}
function skTimeUp0() {
  const g = SK.g, p = g.phase, st = g.step, me = skMe();
  if (SK.busy || p === "over") return;
  if (SK.run && SK.run.ask) { skFOAnswer(false); return; }
  if (SK.fe) skFreeCancel();
  skFormRevert();
  Object.assign(SK, {pv: null, tele: null, hov: null, bombAim: null, menu: false, surr: false, pb: null, drag: null});
  if (p === "objs") { skAIObj(g.oq.shift()); skObjGo(); return; }
  if (st === "zone") { skZonePick(me, false); skRender(); return; }
  if (p === "deploy") { const u = skDeployable(g.depS || 0)[0]; if (u) { skDeployOne(u); skPlaced(u); } else if (!skOff(0).length && !skOff(1).length) skScoutStart(); return; }
  if (p === "scout") { skScoutSkip(); return; }
  if (st === "cunning") { skCunSkip(); return; }
  if (p === "tokens") { skTokDone(); return; }
  if (st === "endord") { skEndOrd(me); return; }
  if (st === "endso") { skEndSODone(); return; }
  if (st === "courage") { skCourNext(true); return; }
  if (p === "end") { skNextRound(); return; }
  if (st === "order") { skSetFirst(me); return; }
  if (st === "pile") { skPileOut(); return; }
  if (st === "consol") { skConsolSkip(); return; }
  if (st === "msold") { SK.sel = null; skConsolDone(); return; }
  if (st === "disemb") { g.disSkip = skPax(skUnit(g.disT)).map(x => x.id); skDisNext(); return; }
  const el = skElig(me), u = el.find(x => x.id === g.actU) || el.find(x => x.id === SK.sel) || el.find(x => !skHeld(x)) || el[0];
  if (!u) return;
  const id = u.id;
  SK.sel = null;
  skLog(`${u.lbl} runs out of time.`, me);
  if (p === "move") skRun(() => skHoldMove(skUnit(id)));
  else if (skFightsNow(u)) skRun(() => skDoFight(skUnit(id)));
  else skHoldFire(u);
}
function skPileOut() {
  const g = SK.g, id = g.pile[0], n = g.pile.length, u = skUnit(id), same = () => g.step === "pile" && g.pile[0] === id && g.pile.length === n;
  const end = () => { if (u) SK.cohW = u.id + ":" + u.x.toFixed(2) + u.y.toFixed(2); skPileDone(); };
  if (u) skPileAutoBtn();
  end();
  if (same()) { skPileReset(); end(); }
  if (same()) { g.pileM = null; end(); }
}
function skConsolSkip() {
  const g = SK.g;
  g.consol.shift(); SK.pv = null; SK.sel = null;
  if (g.consol.length) { skSave(); skRender(); } else skConsolDone();
}
function skRender() {
  const el = document.getElementById("sk");
  if (!el || !el.classList.contains("open") || SK.nosave) return;
  PNP.save = skSave; if (SK.g) pcAuto(SK, skNow, skTimeUp); pcPnpOn(SK.g, el, SK);
  const g = SK.g;
  const title = g ? (g.phase === "deploy" ? "Deployment" : g.phase === "objs" ? "Objectives" : g.phase === "scout" ? "Scout moves" : g.phase === "over" ? "Game over" : `Round ${g.round} · ${skPhN(g.phase)}`) : "Play";
  const scroll = el.querySelector(".sk-panel") ? el.querySelector(".sk-panel").scrollTop : 0;
  const rot = `<div class="sk-rot"><div><div class="sk-rot-i">📱↻</div><b>Turn your phone sideways</b><p>The game only works in landscape.</p><button class="tbtn" data-sk="close">⏏ Exit to builder</button></div></div>`;
  const fs = !!document.fullscreenElement, canFs = !!document.documentElement.requestFullscreen;
  const top = g ? `<div class="sk-tbar"><b class="sk-tname">⚔ <i class="s0">${esc(g.names[0])}</i> <span>vs</span> <i class="s1">${esc(g.names[1])}</i></b><span class="sk-tvp"><i class="s0">${g.vp[0]}</i> – <i class="s1">${g.vp[1]}</i> VP</span><span class="sk-tvp" title="Command Points: ${esc(pcNar(g, "you · AI"))}">CP <i class="s0">${g.cp[0]}</i> · <i class="s1">${g.cp[1]}</i></span>${g.round && g.phase !== "tokens" ? `<span class="sk-tini s${g.init}" title="${g.iroll ? esc(pcNar(g, `Initiative roll: you ${g.iroll[0]}, AI ${g.iroll[1]}`)) : ""}">⚑ Initiative: ${esc(pcNar(g, g.init === 0 ? "You" : "AI"))}</span>` : ""}${skToolMain()}${pcMeasBtn(SK)}<span class="sk-tsp"></span><button class="tbtn${SK.side ? " on" : ""}" data-sk="side">☰ Unit info</button><button class="tbtn${SK.menu ? " on" : ""}" data-sk="menu" aria-haspopup="menu" aria-expanded="${SK.menu ? "true" : "false"}">⚙ Settings ▾</button></div>` : "";
  const menu = g && SK.menu ? skMenuHtml() : "";
  const bot = g ? `<div class="sk-bbar"><span class="sk-bround">${g.phase === "over" ? "Game over" : g.round ? `Round ${g.round}` : "Setup"}</span>${skTrack()}<span class="sk-bturn ${skTurnCls()}">${esc(skTurnTxt())}</span><span class="sk-tsp"></span><button class="tbtn sk-vreset" data-sk="vreset" ${SK.view ? "" : "hidden"} title="Show the whole table">⟲ Whole table</button></div>` : "";
  el.innerHTML = `<input type="file" id="skFile" accept=".json,application/json" hidden>` + (g ? `<div class="sk-game">${top}<div class="sk-body${SK.side ? " side" : ""}">${skLeftHtml()}<div class="sk-board">${skSvg()}</div><div class="sk-panel">${skPanelHtml()}</div></div>${bot}${menu}${SK.legend ? pcLeg(g, skLegendHtml()) : ""}</div>` : `<div class="sk-body setup"><div class="sk-panel">${skSetupHtml()}</div></div>`) + rot;
  const p = el.querySelector(".sk-panel");
  if (p) p.scrollTop = scroll;
  const svg = el.querySelector("#skSvg");
  skLeftFit();
  const ll = el.querySelector(".sk-llog");
  if (ll) ll.scrollTop = 0;
  if (svg) { svg.addEventListener("click", skBoardClick); skZoomBind(svg); pcMeas(svg, SK, {W: SK_W, H: SK_H, units: () => SK.g.units.filter(u => skAlive(u) && !skHeld(u) && u.x >= 0), shape: skMeasShape, name: u => u ? u.lbl : "unit", render: skRender}); skFloat(); }
  if (g) skNotes();
}

function skConds(u) {
  const g = SK.g, c = [], ph = g.phase;
  if (!skAlive(u) && !skHeld(u)) return [["Destroyed", "bad"]];
  if (skHeld(u)) c.push([skWhere(u), ""]);
  if (u.side === skMe() || g.phase !== "tokens") u.tok.forEach(t => c.push([`${SK_TOKN[t] || t} order`, "t" + t[0]]));
  if (u.side !== skMe() && g.phase === "tokens" && !skHeld(u)) c.push(["Order hidden", ""]);
  if (g.round && ["move", "overwatch", "shoot", "fight", "end"].includes(ph) && !u.tok.length && !skHeld(u)) c.push(["No order left", ""]);
  if (u.pin) c.push(["Pinned", "bad"]);
  if (u.eng.length) c.push([`In an assault with ${u.eng.map(id => (skUnit(id) || {}).lbl).filter(Boolean).join(", ")}`, "bad"]);
  if (u.mvR === g.round && g.round) c.push([u.sprR === g.round ? "Sprinted this round" : "Moved this round", ""]);
  if (u.shR === g.round && g.round) c.push(["Shot this round", ""]);
  if ((u.asR === g.round || g.fought.includes(u.id)) && g.round) c.push(["Fought this round", ""]);
  if (skBld(u) >= 0) c.push(["In a building", ""]);
  if (skHov(u)) c.push(["Hovering", ""]);
  const bs = u.bases || u.hb;
  if (bs < u.max) c.push([`${u.max - bs} base${u.max - bs > 1 ? "s" : ""} lost`, "bad"]);
  return c;
}
function skToAct() {
  const g = SK.g;
  if (g.phase === "deploy" && g.step !== "zone") return {t: "Still to deploy", us: skOff(skMe()), ok: skDeployable(skMe())};
  if (["move", "overwatch", "shoot", "fight"].includes(g.phase)) { const el = skElig(skMe()); return {t: `Still to act: ${skPhN(g.phase)}`, us: el, ok: (pcP(g) ? g.turn === skMe() : skTurnSide() === 0) && !g.step ? el : []}; }
  if (g.phase === "scout") return {t: "Scout moves", us: [], ok: []};
  if (g.phase === "tokens" && !g.step) { const us = g.units.filter(u => u.side === skMe() && (skAlive(u) || skHeld(u))); return {t: "Your units: choose orders", us, ok: us}; }
  return {t: "Still to act", us: [], ok: []};
}
function skLeftHtml() {
  const g = SK.g, u = (SK.info && skUnit(SK.info)) || (SK.sel && skUnit(SK.sel));
  let a = `<div class="sk-lh">Selected unit</div>`;
  if (u) {
    const p = u.p, q = skQ(u);
    a += `<div class="sk-lsu">${skPic(u, "big")}<div><b class="s${u.side}">${esc(u.lbl)}</b> ${esc(p.n)}<small>${esc(pcOwnT(g, u.side))} · ${esc(q.type)}${q.cmd ? " · Command" : ""} · ${u.bases || u.hb}/${u.max} bases</small></div></div>
      <div class="sk-conds">${skConds(u).map(([t, k]) => `<span class="sk-cond ${k}">${esc(t)}</span>`).join("")}</div>
      ${skUnitCard(u)}`;
  } else a += `<p class="sk-muted">Tap a unit on the map to see it here.</p>`;
  const ta = skToAct();
  const b = `<div class="sk-lh">${esc(ta.t)}${ta.us.length ? ` <small>${ta.us.length}</small>` : ""}</div>${ta.us.length ? `<div class="sk-lact">${ta.us.map(x => `<button class="sk-lu ${SK.sel === x.id ? "on" : ""}" data-sksel="${x.id}" ${ta.ok.includes(x) ? "" : "disabled"}>${skPic(x)}<span><b>${esc(x.lbl)}</b> ${esc(x.p.n)}<small>${esc(skConds(x).filter(c => /order|Pinned|assault/.test(c[0])).map(c => c[0]).join(" · "))}</small></span></button>${SK.sel === x.id && ta.ok.includes(x) && ["move", "overwatch", "shoot", "fight"].includes(g.phase) ? `<div class="sk-lopt">${skActionHtml(x, true)}</div>` : SK.sel === x.id && g.phase === "deploy" && skFormBtns(x) ? `<div class="sk-lopt">${skFormBtns(x)}<p>Then tap your zone to place it.</p></div>` : ""}`).join("")}</div>` : `<p class="sk-muted">${g.phase === "tokens" ? "Waiting for the next step." : g.phase === "over" ? "The game is over." : "Nothing left for you to do in this phase."}</p>`}`;
  const logs = g.log.slice(-150).reverse();
  const c = `<div class="sk-lh">Battle log</div><ol class="sk-llog">${logs.map(l => `<li class="ls${l.s}">${l.r ? `<small>R${l.r}</small> ` : ""}${esc(l.t)}</li>`).join("")}</ol>`;
  return `<aside class="sk-left"><section class="sk-lb sk-lb1">${a}</section><section class="sk-lb sk-lb2">${b}</section><section class="sk-lb sk-lb3">${c}</section></aside>`;
}
function skLeftFit() {
  const body = document.querySelector("#sk .sk-game .sk-body");
  if (!body) return;
  const W = body.clientWidth, H = body.clientHeight, small = H < 520;
  const L = Math.round(Math.max(small ? 170 : 240, Math.min(small ? 300 : 440, pcRoom(W, H * (SK_W + 1) / (SK_H + 1)))));
  body.style.setProperty("--skl", L + "px");
}

function skObjHint(it) {
  return `Tap where your ${it.dyn ? "Dynamic" : "Static"} objective goes: ${it.own ? "inside your ${skCol()} zone, at least 6\" from the table edges" : "outside both deployment zones and at least 6\" from them, 9\" from the table edges"}, at least 9" from other objectives, not inside a building.`;
}

function skFloatSpec() {
  const g = SK.g;
  if (!g) return null;
  const sel = SK.sel ? skUnit(SK.sel) : null, pv = SK.pv;
  if (SK.surr && g.phase !== "over") return {x: SK_W / 2, y: SK_H / 2 - 4, r: 0, h: `<b class="sk-flbl">Surrender this match? ${esc(pcPr(g, "The AI"))} wins and the game ends.</b><button class="tbtn" data-sk="surrno">Keep playing</button><button class="tbtn primary" data-sk="surryes">🏳 Surrender</button>`};
  if (SK.run && SK.run.ask) return {x: SK_W / 2, y: SK_H / 2 - 4, r: 0, h: skFOAsk()};
  if (SK.fe && skUnit(SK.fe.id)) { const fu = skUnit(SK.fe.id), B = skBasesAt(fu, fu.x, fu.y), y0 = Math.min(...B.map(b => b.y - b.r)), y1 = Math.max(...B.map(b => b.y + b.r)) + 2; return {x: fu.x, y: (y0 + y1) / 2, r: (y1 - y0) / 2, edge: 1, h: skFreeHtml()}; }
  if (g.phase === "end" && g.step === "courage") return {x: SK_W / 2, y: SK_H / 2 - 4, r: 0, h: skCourageHtml()};
  if (g.phase === "scout") {
    const sel = SK.sel ? skUnit(SK.sel) : null;
    if (sel && pv && pv.x != null) return {x: pv.x, y: pv.y, r: skR(sel), h: pv.ok ? `<button class="tbtn primary" data-sk="scgo">✓ Scout move here</button><button class="tbtn" data-sk="unpv">✕</button>` : `<span class="sk-fwhy">${esc(pv.why)}</span><button class="tbtn" data-sk="unpv">✕</button>`};
    return {x: sel ? sel.x : SK_W / 2, y: sel ? (sel.y > SK_H / 2 ? 0.5 : SK_H - 0.5) : SK_H / 2 - 4, r: 0, h: skScoutHtml()};
  }
  if (g.phase === "deploy" && g.step === "zone") return {x: SK_W / 2, y: SK_H / 2 - 3, r: 0, h: `<b class="sk-flbl">You won the Recon Roll: choose your deployment zone</b><button class="tbtn primary" data-sk="zkeep">Keep the ${skCol()} zone</button><button class="tbtn" data-sk="zswap">Take the ${skCol(1)} zone</button>`};
  if (g.phase === "end" && g.step === "endord") return {x: SK_W / 2, y: SK_H / 2 - 3, r: 0, h: `<b class="sk-flbl">You have the Initiative: who declares End Phase orders first?</b><button class="tbtn primary" data-sk="eofirst">I go first</button><button class="tbtn" data-sk="eosecond">${esc(pcPr(g, "The AI"))} goes first</button>`};
  if (g.phase === "end" && g.step === "endso") {
    const sel = SK.sel ? skUnit(SK.sel) : null;
    if (sel && pv && pv.x != null) return {x: pv.x, y: pv.y, r: skR(sel), h: pv.ok ? `<button class="tbtn primary" data-sk="osago">✓ ${pv.cost === 1 ? "Advance" : "Sprint"} here (${pv.cost} CP)</button><button class="tbtn" data-sk="unpv">✕</button>` : `<span class="sk-fwhy">${esc(pv.why)}</span><button class="tbtn" data-sk="unpv">✕</button>`};
    return {x: sel ? sel.x : SK_W / 2, y: sel ? (sel.y > SK_H / 2 ? SK_H - 0.5 : 0.5) : SK_H / 2 - 4, r: 0, h: skEndSOHtml()};
  }
  if (g.phase === "end" && !g.step) return {x: SK_W / 2, y: SK_H / 2 - 4, r: 0, h: `<b class="sk-flbl">End of Round ${g.round}: ${esc(pcNar(g, `You ${g.vp[0]} VP · AI ${g.vp[1]} VP`))}</b>${(g.tahOpts || []).map(i => `<button class="tbtn" data-sk="tah:${i}">Take and Hold: Objective ${g.obj[i].n} (5+)</button>`).join("")}<button class="tbtn primary" data-sk="next">${pcP(g) && g.tahOpts ? "Keep Take and Hold for later" : `▶ Start Round ${g.round + 1}`}</button>`};
  if (SK.meas) return null;
  if (g.phase === "objs") {
    const it = g.oq[0];
    if (pv && pv.x != null) return {x: pv.x, y: pv.y, r: 0.8, h: pv.ok ? `<button class="tbtn primary" data-sk="objgo">✓ Place ${it.dyn ? "Dynamic" : "Static"} objective here</button><button class="tbtn" data-sk="unpv">✕</button>` : `<span class="sk-fwhy">${esc(pv.why)}</span><button class="tbtn" data-sk="unpv">✕</button>`};
    return {x: SK_W / 2, y: 0.5, r: 0, h: `<b class="sk-flbl">Tap the board to place your ${it.dyn ? "Dynamic" : "Static"} objective${it.own ? ` inside your ${skCol()} zone` : ""}</b>`};
  }
  if (g.step === "cunning") return {x: sel ? sel.x : SK_W / 2, y: sel ? sel.y : SK_H / 2 - 4, r: sel ? skR(sel) : 0, h: skCunHtml()};
  if (g.step === "order") return {x: SK_W / 2, y: SK_H / 2 - 3, r: 0, h: `<b class="sk-flbl">You have the Initiative in the ${esc(skPhN(g.phase))}</b><button class="tbtn primary" data-sk="first">Go first</button><button class="tbtn" data-sk="second">Go second</button>`};
  if (g.step === "msold") { const mu = skUnit(g.msId); return pv && pv.x != null ? {x: pv.x, y: pv.y, r: skR(mu), h: pv.ok ? `<button class="tbtn primary" data-sk="msgo">✓ Advance here (1 CP)</button><button class="tbtn" data-sk="msno">No</button><button class="tbtn" data-sk="unpv">✕</button>` : `<span class="sk-fwhy">${esc(pv.why)}</span><button class="tbtn" data-sk="unpv">✕</button>`} : {x: mu.x, y: mu.y > SK_H / 2 ? SK_H - 0.5 : 0.5, r: 0, h: skMSHtml()}; }
  if (g.step === "pile") { const pu = skUnit(g.pile[0]); if (pu) { const B = skBasesAt(pu, pu.x, pu.y), y0 = Math.min(...B.map(b => b.y - b.r)) - 0.3, y1 = Math.max(...B.map(b => b.y + b.r)) + 2; return {x: pu.x, y: (y0 + y1) / 2, r: (y1 - y0) / 2, edge: 1, h: skPileHtml(false)}; } }
  if (g.step === "consol" && pv && pv.x != null) return {x: pv.x, y: pv.y, r: skR(skUnit(g.consol[0])), h: pv.ok ? `<button class="tbtn primary" data-sk="consolgo">✓ Move here</button><button class="tbtn" data-sk="unpv">✕</button>` : `<span class="sk-fwhy">${esc(pv.why)}</span><button class="tbtn" data-sk="unpv">✕</button>`};
  if (g.phase === "deploy" && sel && pv && pv.x != null) return {x: pv.x, y: pv.y, r: skR(sel), h: pv.ok ? `${skFormBtns(sel)}<button class="tbtn primary" data-sk="place">✓ Place ${esc(sel.lbl)} here</button><button class="tbtn" data-sk="unpv">✕</button>` : `<span class="sk-fwhy">${esc(pv.why)}</span><button class="tbtn" data-sk="unpv">✕</button>`};
  if (g.phase === "tokens" && sel && sel.side === skMe() && skAlive(sel)) {
    const m = skMandatory(sel);
    return {x: sel.x, y: sel.y, r: skR(sel), h: (m ? `<span class="sk-fwhy">${esc(sel.lbl)}: ${m.length ? m.map(t => SK_TOKN[t]).join(" + ") : "no token"} (mandatory)</span>` : `<b class="sk-flbl">${esc(sel.lbl)}</b>` + skTokOpts(sel).map(t => `<button class="sk-tb t${t} ${(g.ptok[sel.id] || "A") === t ? "on" : ""}" data-sktok="${sel.id}:${t}">${SK_TOKN[t]}</button>`).join("")) + `<button class="tbtn" data-sk="unsel">✕</button>`};
  }
  const pvF = (u, lab, act) => pv.ok ? `<button class="tbtn primary" data-sk="${act}">✓ ${lab}</button><button class="tbtn" data-sk="unpv">✕</button>` : `<span class="sk-fwhy">${esc(pv.why)}</span><button class="tbtn" data-sk="unpv">✕</button>`;
  if (g.step === "disemb") {
    const tr = skUnit(g.disT);
    if (sel && skHeld(sel) && pv && pv.x != null) return {x: pv.x, y: pv.y, r: skR(Object.assign({}, sel, {bases: sel.hb})), h: pvF(sel, skGoLbl(sel, pv), "disgo")};
    return {x: tr.x, y: tr.y > SK_H / 2 ? 0.5 : SK_H - 0.5, r: 0, h: skDisHtml()};
  }
  if (!g.step && g.turn === skMe() && g.phase === "move" && sel && skHeld(sel)) {
    if (pv && pv.x != null) return {x: pv.x, y: pv.y, r: skR(Object.assign({}, sel, {bases: sel.hb})), h: pvF(sel, skGoLbl(sel, pv), "domove")};
    const tr = sel.in && skUnit(sel.in), m = skHeldMode(sel);
    return {x: tr ? tr.x : SK_W / 2, y: tr ? tr.y : m === "orb" ? SK_H - 0.5 : 0.5, r: tr ? skR(tr) : 0, h: `<b class="sk-flbl">${esc(sel.lbl)}: ${esc(skHeldShort(sel))}</b>${skURBtns(sel).join("")}<button class="tbtn" data-sk="stay">${sel.rsv ? "Stay in Reserve" : "Stay aboard"}</button><button class="tbtn" data-sk="unsel">✕</button>`};
  }
  if (g.step || g.turn !== skMe() || !sel || !skAlive(sel) || !["move", "overwatch", "shoot", "fight"].includes(g.phase)) return null;
  const arm = skArmed(sel), armH = arm ? `<small class="sk-fwhy">with ${esc(skSO(skMe(), arm)[0])}</small>` : "";
  if (g.phase === "move" && pv && pv.x != null && pv.tele) return {x: pv.x, y: pv.y, r: skR(sel), h: pv.ok ? `<button class="tbtn primary" data-sk="telego">✓ Teleport here (1 CP)</button><button class="tbtn" data-sk="unpv">✕</button>` : `<span class="sk-fwhy">${esc(pv.why)}</span><button class="tbtn" data-sk="unpv">✕</button>`};
  if (g.phase === "move" && pv && pv.ba) return {x: pv.ba.x, y: pv.ba.y, r: skR0(sel), h: `${pv.ok ? `<button class="tbtn" data-sk="domove">✓ Enter the building</button>` : ""}${pv.ba.ok ? `<button class="tbtn primary" data-sk="bldasl">💥 Assault the building</button>` : `<span class="sk-fwhy">${esc(pv.ba.why)}</span>`}<button class="tbtn" data-sk="unpv">✕</button>`};
  if (g.phase === "shoot" && pv && pv.bldT != null) { const t = g.ter[pv.bldT]; return {x: t.x + t.w / 2, y: t.y + t.h / 2, r: Math.hypot(t.w, t.h) / 2, h: pv.ok ? `<span class="sk-fhint">${esc(pv.ls.map(l => l.n).join(", "))}: a hit rolls ${9 - Math.max(...pv.ls.map(l => l.ap))}+ to collapse it</span><button class="tbtn primary" data-sk="bldfire">💥 Shoot the building</button><button class="tbtn" data-sk="unpv">✕</button>` : `<span class="sk-fwhy">${esc(pv.why)}</span><button class="tbtn" data-sk="unpv">✕</button>`}; }
  if (g.phase === "move" && pv && pv.x != null) return {x: pv.x, y: pv.y, r: skR(sel), h: pv.ok ? `<button class="tbtn primary" data-sk="domove">✓ ${pv.assault ? "Assault" : pv.board ? "Board " + esc(skUnit(pv.board).lbl) : pv.enter != null ? "Enter the building" : "Move here"}</button>${armH}${skURBtns(sel).filter(x => /data-skur="hov"/.test(x)).join("")}<button class="tbtn" data-sk="unpv">✕</button>` : `<span class="sk-fwhy">${esc(pv.why)}</span><button class="tbtn" data-sk="unpv">✕</button>`};
  if (g.phase === "move") { const sob = skSOBtns(sel, "move"), fb = skFormBtns(sel); return sob || fb ? {x: sel.x, y: sel.y > SK_H / 2 ? SK_H - 0.5 : 0.5, r: 0, h: `<b class="sk-flbl">${esc(sel.lbl)}: ${sob ? `orders and abilities (${g.cp[skMe()]} CP), then ` : ""}tap where to move</b>${sob}${fb}<button class="tbtn" data-sk="unsel">✕</button>`} : null; }
  if (skFightsNow(sel)) return {x: sel.x, y: sel.y, r: skR(sel), h: `<button class="tbtn primary" data-sk="fight">⚔ ${skBAP(sel) ? "Attack the building" : "Fight"}</button>`};
  if (sel.pwl && !(pv && pv.target)) { const G = skPWG(sel); return {x: sel.x, y: sel.y, r: skR(sel), h: `<b class="sk-flbl">${esc(sel.lbl)}: tap a target for its ${esc(sel.pwl.map(i => G[i].n).join(" and "))}</b><button class="tbtn" data-sk="hold">Done</button>`}; }
  if (g.phase === "overwatch" && pv && pv.bombPt) return {x: pv.x, y: pv.y, r: 1.2, h: `<button class="tbtn primary" data-sk="bompt">☄ Call in the Bombardment here</button><button class="tbtn" data-sk="unpv">✕</button>`};
  if (g.phase === "overwatch" && skBombOK(sel) && !(pv && pv.target)) return {x: sel.x, y: sel.y, r: skR(sel), h: SK.bombAim === sel.id ? `<b class="sk-flbl">Bombardment: tap any point on the table</b><button class="tbtn" data-sk="bomoff">Cancel</button>` : `<button class="tbtn" data-sk="bomaim">☄ Bombardment on any point</button>`};
  if (pv && pv.target) {
    const t = skUnit(pv.target), po = {modes: pv.modes, so: arm}, plan = skPlan(sel, t, Object.assign({only: skPWOnly(sel, t, po)}, po)), pwn = skPWName(sel, t, po);
    const bomb = skBombOK(sel) && skPlan(sel, t, {bomb: true}).ok ? `<button class="tbtn" data-sk="bomb">☄ Bombardment <small>≈${skPlan(sel, t, {bomb: true}).ev.toFixed(1)}</small></button>` : "";
    return {x: t.x, y: t.y, r: skR(t), h: plan.ok ? `${pwn ? `<span class="sk-fhint">${esc(pwn)}</span>` : ""}${bomb}${skSOBtns(sel, "shoot", t)}<button class="tbtn primary" data-sk="fire">🎯 Fire <small>≈${plan.ev.toFixed(1)}</small></button><button class="tbtn" data-sk="unpv">✕</button>` : `${bomb}${skSOBtns(sel, "shoot", t)}<span class="sk-fwhy">${esc(plan.why || "Can't shoot that unit")}</span><button class="tbtn" data-sk="unpv">✕</button>`};
  }
  return null;
}

function skNotes() {
  const g = SK.g, now = Date.now(), key = g.names.join("|") + "|" + g.fids.join("|");
  const st = {};
  g.units.forEach(u => { st[u.id] = u.deadR != null ? "d" : u.pin ? "p" : ""; });
  if (!SK.seen || SK.seenK !== key) { SK.seen = st; SK.seenK = key; SK.notes = []; }
  else {
    g.units.forEach(u => {
      const was = SK.seen[u.id] || "", is = st[u.id];
      if (is === was || !is) return;
      if (is === "p" && was === "d") return;
      const who = u.side === 0 ? "Your" : "AI's", pos = u.x >= 0 ? {x: u.x, y: u.y} : null;
      SK.notes = (SK.notes || []).filter(n => n.id !== u.id);
      SK.notes.push({id: u.id, k: is, s: u.side, t: now, x: pos && pos.x, y: pos && pos.y, txt: is === "d" ? `${who} ${u.lbl} ${u.p.n} destroyed` : `${who} ${u.lbl} ${u.p.n} is pinned`});
    });
    SK.seen = st;
  }
  SK.notes = (SK.notes || []).filter(n => now - n.t < 4500).slice(-5);
  const el = document.getElementById("sk"), board = el && el.querySelector(".sk-board"), svg = document.getElementById("skSvg");
  if (!board) return;
  const old = board.querySelector(".sk-notes");
  if (old) old.remove();
  clearTimeout(SK.noteT);
  if (!SK.notes.length) return;
  const box = document.createElement("div");
  box.className = "sk-notes";
  box.setAttribute("role", "status");
  box.innerHTML = SK.notes.map(n => `<div class="sk-note ${n.k} s${n.s}" style="animation-delay:-${(now - n.t) / 1000}s"><span class="sk-note-i">${n.k === "d" ? "💀" : "📌"}</span>${esc(pcNar(g, n.txt))}</div>`).join("");
  board.appendChild(box);
  if (svg) SK.notes.forEach(n => {
    if (n.x == null) return;
    const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    c.setAttribute("cx", n.x); c.setAttribute("cy", n.y); c.setAttribute("r", 3);
    c.setAttribute("class", "sk-ping " + n.k);
    c.style.animationDelay = `-${(now - n.t) / 1000}s`;
    svg.appendChild(c);
  });
  SK.noteT = setTimeout(() => { if (SK.g && !SK.nosave) skNotes(); }, 4600 - (now - SK.notes[0].t));
}

function skFloat() {
  const el = document.getElementById("sk"), svg = document.getElementById("skSvg");
  const board = el && el.querySelector(".sk-board");
  if (!board || !svg) return;
  const f = skFloatSpec();
  if (!f) return;
  const m = svg.getScreenCTM(), br = board.getBoundingClientRect();
  if (!m) return;
  const px = m.a * f.x + m.e - br.left + board.scrollLeft, py = m.d * (f.y + f.r) + m.f - br.top + board.scrollTop;
  const d = document.createElement("div");
  d.className = "sk-float";
  d.innerHTML = f.h;
  board.appendChild(d);
  const w = d.offsetWidth, h = d.offsetHeight;
  let left = Math.max(board.scrollLeft + 4, Math.min(px - w / 2, board.scrollLeft + board.clientWidth - w - 4));
  let top = py + 6;
  const svgBottom = Math.min(m.d * 48.5 + m.f - br.top + board.scrollTop, board.scrollTop + board.clientHeight);
  if (f.edge) { const pyc = m.d * f.y + m.f - br.top + board.scrollTop; top = pyc > board.scrollTop + board.clientHeight / 2 ? board.scrollTop + 8 : svgBottom - h - 8; }
  else if (top + h > svgBottom) top = m.d * (f.y - f.r) + m.f - br.top + board.scrollTop - h - 6;
  pcPlace(board, svg, d, f.h, left, top);
}

function skPt(ev) {
  const svg = document.getElementById("skSvg");
  const pt = svg.createSVGPoint();
  pt.x = ev.clientX; pt.y = ev.clientY;
  const p = pt.matrixTransform(svg.getScreenCTM().inverse());
  return {x: p.x, y: p.y};
}

function skHit(p) {
  let best = null, bd = 1e9;
  SK.g.units.forEach(u => { if (!skAlive(u) || u.x < 0) return; const d = Math.hypot(u.x - p.x, u.y - p.y) - skR(u); if (d < 1.2 && d < bd) { bd = d; best = u; } });
  return best;
}

function skBoardClick(ev) {
  if (SK.dragT && Date.now() - SK.dragT < 300) return;
  if (SK.menu) { SK.menu = false; skRender(); return; }
  if (SK.run && SK.run.ask) return;
  const g = SK.g;
  if (!g) return;
  const p = skPt(ev);
  const hit = skHit(p);
  if (pcNetG(g) && netMirOff()) { SK.info = hit ? hit.id : null; skRender(); return; }
  const sel = SK.sel ? skUnit(SK.sel) : null;
  if (SK.fe && skUnit(SK.fe.id)) { skFreeTap(p); return; }
  if (g.phase === "objs") { SK.pv = Object.assign({x: p.x, y: p.y}, skObjCheck(p.x, p.y, g.oq[0])); skRender(); return; }
  if (g.phase === "deploy") {
    if (g.step === "zone") return;
    if (hit) { SK.info = hit.id; skRender(); return; }
    if (sel && sel.x < 0) { SK.pv = Object.assign({x: p.x, y: p.y}, skMoveCheck(sel, p.x, p.y, {deploy: true})); skRender(); }
    return;
  }
  if (g.step === "cunning") {
    if (hit && skCunTargets(skMe()).includes(hit)) { SK.sel = hit.id; SK.info = null; }
    else if (hit) SK.info = hit.id;
    else SK.sel = null;
    skRender();
    return;
  }
  if (g.phase === "tokens") {
    if (hit && hit.side === skMe()) { SK.sel = hit.id; SK.info = null; }
    else if (hit) SK.info = hit.id;
    else SK.sel = null;
    skRender();
    return;
  }
  if (g.phase === "scout") {
    const os = skScoutOpts(skMe());
    if (hit && os.includes(hit)) { SK.sel = hit.id; SK.pv = null; }
    else if (hit) SK.info = hit.id;
    else if (sel) SK.pv = Object.assign({x: p.x, y: p.y}, skMoveCheck(sel, p.x, p.y, {max: skQ(sel).spr, dcap: true}));
    skRender();
    return;
  }
  if (g.step === "endso") {
    const os = skOSAUnits(skMe());
    if (hit && os.includes(hit)) { SK.sel = hit.id; SK.pv = null; }
    else if (hit) SK.info = hit.id;
    else if (sel) {
      const q = skQ(sel), c = skMoveCheck(sel, p.x, p.y, {max: q.spr, dcap: true});
      const cost = c.d <= q.adv + 0.01 ? 1 : 2;
      SK.pv = Object.assign({x: p.x, y: p.y, cost}, c);
      if (c.ok && cost > g.cp[skMe()]) Object.assign(SK.pv, {ok: false, why: `A Sprint move needs 2 CP (you have ${g.cp[skMe()]})`});
    }
    skRender();
    return;
  }
  if (g.step === "msold") {
    const mu = skUnit(g.msId);
    SK.sel = mu.id;
    SK.pv = Object.assign({x: p.x, y: p.y}, skMoveCheck(mu, p.x, p.y, {max: skQ(mu).adv, dcap: true}));
    skRender();
    return;
  }
  if (g.step === "disemb") {
    if (sel && skHeld(sel) && sel.in === g.disT) SK.pv = skHeldPV(sel, hit && hit.side !== sel.side ? hit : null, p);
    else if (hit) SK.info = hit.id;
    skRender();
    return;
  }
  if (g.step === "pile") {
    const u = skUnit(g.pile[0]);
    if (!u) return;
    SK.sel = u.id;
    const B = skBasesAt(u, u.x, u.y), inb = skInB(u), asl = g.pileM && g.pileM.id === u.id;
    const bi = B.findIndex(b => Math.hypot(p.x - b.x, p.y - b.y) <= b.r + 0.15);
    if (bi >= 0) { if (!asl && inb[bi] === 2) toast("That base is already in contact: pick one with a yellow ring"); else SK.pb = SK.pb === bi ? null : bi; skRender(); return; }
    if (SK.pb == null) { if (hit) SK.info = hit.id; toast("Tap one of your bases first"); skRender(); return; }
    const r = skPileSpot(u, SK.pb, p);
    if (!r.ok) { toast(r.why); return; }
    B[SK.pb].x = r.x; B[SK.pb].y = r.y; skSetBases(u, B); SK.pb = null; skRender();
    return;
  }
  if (g.step === "consol") {
    const cu = skUnit(g.consol[0]);
    const c = skConsolCheck(cu, p.x, p.y);
    SK.sel = cu.id;
    SK.pv = Object.assign({x: p.x, y: p.y}, c);
    skRender();
    return;
  }
  const myTurn = g.turn === skMe() && !g.step && ["move", "overwatch", "shoot", "fight"].includes(g.phase);
  if (hit && hit.side === skMe() && myTurn && g.phase === "move" && sel && !skHeld(sel) && hit.id !== sel.id && skQ(hit).cap && skElig(skMe()).includes(sel)) {
    const c = skEmbCheck(sel, hit);
    if (c.ok) { SK.pv = Object.assign({x: hit.x, y: hit.y}, c); skRender(); return; }
  }
  if (myTurn && sel && SK.bombAim === sel.id && g.phase === "overwatch" && skBombOK(sel)) { SK.pv = {x: Math.max(0, Math.min(SK_W, p.x)), y: Math.max(0, Math.min(SK_H, p.y)), bombPt: 1, ok: true}; skRender(); return; }
  if (hit && hit.side === skMe()) {
    if (myTurn && skElig(skMe()).includes(hit) && g.actU && g.actU !== hit.id) toast(`${skUnit(g.actU).lbl} has started its activation: finish it first`);
    else if (myTurn && skElig(skMe()).includes(hit)) { if (SK.fmP && SK.fmP.id !== hit.id) skFormRevert(); SK.sel = hit.id; SK.pv = null; SK.info = null; }
    else SK.info = hit.id;
    skRender();
    return;
  }
  if (!myTurn || !sel) { if (hit) { SK.info = hit.id; skRender(); } return; }
  if (g.phase === "move" && skHeld(sel)) { SK.pv = skHeldPV(sel, hit, p); if (hit && !SK.pv.ok) SK.info = hit.id; skRender(); return; }
  if (g.phase === "move" && SK.tele === sel.id) { SK.pv = Object.assign({x: p.x, y: p.y, tele: 1}, skTeleCheck(sel, p.x, p.y)); skRender(); return; }
  const tapB = hit ? -1 : g.ter.findIndex(t => t.t === "block" && skIn(p.x, p.y, t));
  if (g.phase === "shoot" && tapB >= 0 && !skBldOcc(tapB)) { SK.pv = Object.assign({x: p.x, y: p.y, bldT: tapB}, skBldShotCheck(sel, tapB)); skRender(); return; }
  if (g.phase === "move") {
    SK.pv = skMovePV(sel, hit, p);
    if (tapB >= 0 && skDemAL(sel).length && !skBldOcc(tapB)) SK.pv.ba = skBldAslCheck(sel, tapB);
    if (hit && !SK.pv.ok) SK.info = hit.id;
    skRender();
    return;
  }
  if (hit) { SK.pv = {target: hit.id, modes: {}}; SK.info = hit.id; skRender(); }
}

function skClick(ev) {
  const b = ev.target.closest("[data-sk],[data-sksel],[data-sktok],[data-skcour],[data-skso],[data-skmp],[data-skcun],[data-skur]");
  if (!b) { if (SK.menu && !ev.target.closest(".sk-menu")) { SK.menu = false; skRender(); } else if (SK.legend && !ev.target.closest(".sk-legbox")) { SK.legend = false; skRender(); } return; }
  const g = SK.g, ma = b.dataset.sk;
  if (ma === "menu") { SK.menu = !SK.menu; skRender(); return; }
  if (ma === "legx") { SK.legend = false; skRender(); return; }
  if (SK.menu) {
    const keep = SK.menu;
    if (b.tagName === "INPUT" && ev.target.closest(".sk-menu")) return;
    SK.menu = false;
    if (["mupd", "menuback"].includes(ma)) SK.menu = keep;
    if (ma === "fs") { skFull(!document.fullscreenElement); skRender(); return; }
    if (ma === "msave") { skExport(); return; }
    if (ma === "mload") { const f = document.getElementById("skFile"); if (f) { f.value = ""; f.click(); } const m = document.querySelector("#sk .sk-menu"), mb = document.querySelector('#sk [data-sk="menu"]'); if (m) m.remove(); if (mb) { mb.classList.remove("on"); mb.setAttribute("aria-expanded", "false"); } return; }
    if (ma === "close") { SK.sim && (SK.sim.stop = true); skClose(); return; }
    if (ma === "mupd") { SK.menu = "updates"; skRender(); return; }
    if (ma === "mleg") { SK.legend = true; skRender(); return; }
    if (ma === "msurr") { SK.surr = true; skRender(); return; }
    if (ma === "menuback") { SK.menu = true; skRender(); return; }
    if (b.tagName === "INPUT" && ev.target.closest(".sk-menu")) { SK.menu = SK.menu || true; return; }
    skRender(); return;
  }
  if (b.dataset.sk === "surrno") { SK.surr = false; skRender(); return; }
  if (b.dataset.sk === "surryes") { SK.surr = false; skSurrender(); return; }
  if (SK.run && SK.run.ask) { if (b.dataset.sk === "foyes" || b.dataset.sk === "fono") skFOAnswer(b.dataset.sk === "foyes"); return; }
  if (b.dataset.skcour) { if (g.step === "courage") skCourage(b.dataset.skcour); return; }
  if (b.dataset.skso) { skSOClick(b.dataset.skso); return; }
  if (b.dataset.skur) { skURClick(b.dataset.skur); return; }
  if (b.dataset.skcun) { const [id, t] = b.dataset.skcun.split(":"), u = skUnit(id); if (g.step === "cunning" && u && skCunTargets(skMe()).includes(u) && skCunDo(u, t)) { g.step = ""; g.cun.turn = 1 - skMe(); SK.sel = null; skCunNext(); } return; }
  if (b.dataset.skmp) { if (g.step === "endso" && skMP(skMe(), +b.dataset.skmp)) { if (!skEndSOOpen(skMe())) skEndSODone(); else { skSave(); skRender(); } } return; }
  if (b.dataset.sktok) {
    const [id, t] = b.dataset.sktok.split(":");
    g.ptok[id] = t; SK.sel = null; skSave(); skRender(); return;
  }
  if (b.dataset.sksel) { if (g && g.actU && g.actU !== b.dataset.sksel && ["move", "overwatch", "shoot", "fight"].includes(g.phase)) { toast(`${skUnit(g.actU).lbl} has started its activation: finish it first`); return; } if (SK.fmP && SK.fmP.id !== b.dataset.sksel) skFormRevert(); if (SK.fe && SK.fe.id !== b.dataset.sksel) skFreeCancel(); SK.sel = b.dataset.sksel; SK.info = null; SK.pv = null; skRender(); return; }
  const a = b.dataset.sk;
  if (b.tagName === "INPUT") return;
  if (a === "courdone" && g.step === "courage") { skCourNext(true); return; }
  if (a === "endsodone" && g.step === "endso") { skEndSODone(); return; }
  if ((a === "zkeep" || a === "zswap") && g.phase === "deploy" && g.step === "zone") { skZonePick(skMe(), a === "zswap"); skSave(); skRender(); return; }
  if ((a === "eofirst" || a === "eosecond") && g.step === "endord") { skEndOrd(a === "eofirst" ? skMe() : 1 - skMe()); return; }
  if (a === "osago" && g.step === "endso" && SK.pv && SK.pv.ok && SK.sel) { skOSA(skUnit(SK.sel), SK.pv.x, SK.pv.y, SK.pv.d); SK.sel = null; SK.pv = null; if (!skEndSOOpen(skMe())) skEndSODone(); else { skSave(); skRender(); } return; }
  if (a === "msgo" && g.step === "msold" && SK.pv && SK.pv.ok) { const mu = skUnit(g.msId); if (skSOPay(skMe(), "moveitsoldier", mu, `advances ${SK.pv.d.toFixed(1)}" after shooting`)) { g.fx = [{k: "move", x1: mu.x, y1: mu.y, x2: SK.pv.x, y2: SK.pv.y, s: skMe()}]; mu.x = SK.pv.x; mu.y = SK.pv.y; } SK.pv = null; SK.sel = null; skConsolDone(); return; }
  if (a === "msno" && g.step === "msold") { SK.pv = null; SK.sel = null; skConsolDone(); return; }
  if (a === "disgo" && g.step === "disemb" && SK.pv && SK.pv.ok && SK.sel) { const id = SK.sel, pv = SK.pv; skRun(() => { skHeldGo(skUnit(id), pv, {free: true}); skDisNext(); }); return; }
  if (a === "disno" && g.step === "disemb") { const tr = skUnit(g.disT); g.disSkip = (g.disSkip || []).concat(SK.sel ? [SK.sel] : skPax(tr).map(x => x.id)); skDisNext(); return; }
  if (a && g && g.phase === "deploy" && g.step !== "zone" && (a === "rsv" || a.startsWith("aboard:") || a.startsWith("unhold:"))) {
    const su = SK.sel ? skUnit(SK.sel) : null;
    if (a.startsWith("unhold:")) { const u = skUnit(a.slice(7)); if (u && skHeld(u) && u.side === skMe()) { skUnhold(u, -50, -50); g.depS = pcP(g) ? u.side : 0; skLog(`${u.side ? "The AI takes" : "You take"} ${u.lbl} back to deploy it.`, skMe()); SK.sel = u.id; SK.pv = null; skSave(); skRender(); } return; }
    if (!su || skHeld(su) || su.x >= 0) return;
    if (a === "rsv") { if (skRsvWhy(su)) return; skHold(su, "rsv"); skLog(`${su.side ? "The AI keeps" : "You keep"} ${su.lbl} ${su.p.n} in Reserve.`, skMe()); }
    else { const tr = skUnit(a.slice(7)); if (!tr || skCanCarry(tr, su, true)) return; skHold(su, "in", tr); skLog(`${su.side ? "The AI puts" : "You put"} ${su.lbl} ${su.p.n} aboard ${tr.lbl}.`, skMe()); }
    if (pcP(g)) { if (!skOff(skMe()).length) skDepPass(skMe()); }
    else if (!skOff(0).length) while (skOff(1).length) skAIDeployTurn();
    SK.sel = (skDeployable(g.depS || 0)[0] || {}).id || null; SK.pv = null; skSave(); skRender(); return;
  }
  const sel = SK.sel && g ? skUnit(SK.sel) : null;
  if (a === "close") { SK.menu = false; SK.sim && (SK.sim.stop = true); skClose(); return; }
  if (a === "sim") { if (!g && !(SK.sim && SK.sim.run)) skSimStart(); return; }
  if (a === "simstop") { if (SK.sim) SK.sim.stop = true; return; }
  if (a === "start") {
    const ls = skLists();
    const pl = ls.find(l => l.id === SK.setup.p), ol = pcNetPick(ls, SK.setup.o);
    if (!pl || !ol) return;
    SK.saved = null;
    skNew(pl, ol, pcPnpNew(SK.setup));
    const rq = SK.rq, sum = SK.rqSum;
    if (pcNetStart(SK)) { if (!NET.drv) return; SK.rq = rq; SK.rqSum = sum; }
    if (!skPending(0, () => { skSave(); skRender(); })) { SK.rq = []; SK.rqSum = null; skRender(); }
    return;
  }
  if (a === "msave") { skExport(); return; }
  if (a === "mload") { const f = document.getElementById("skFile"); if (f) { f.value = ""; f.click(); } return; }
  if (a === "resume") { skResume(); return; }
  if (a === "discard") { pcNetDrop(SK); SK.saved = null; try { localStorage.removeItem(SK_LS); } catch (e) {} skRender(); return; }
  if (a === "vreset") { SK.view = null; skApplyView(); return; }
  if (a === "side") { SK.side = !SK.side; try { localStorage.setItem(SK_LS + ":side", SK.side ? "1" : ""); } catch (e) {} skRender(); return; }
  if (a === "fs") { skFull(!document.fullscreenElement); skRender(); return; }
  if (a === "logall") { SK.logAll = !SK.logAll; skRender(); return; }
  if (a === "new" || (a === "again" && pcNetG(g))) { pcNetDrop(SK); SK.g = null; SK.sel = null; SK.pv = null; try { localStorage.removeItem(SK_LS); } catch (e) {} skRender(); return; }
  if (a === "again") {
    const ls = skLists();
    const pl = ls.find(l => l.name === g.names[0] && l.faction === g.fids[0]), ol = ls.find(l => l.name === g.names[1] && l.faction === g.fids[1]);
    if (pl && ol) { skNew(pl, ol, pcP(g) ? Object.assign({}, g.pnp, {seat: -1, ck: null, tk: null}) : null); skRender(); } else { SK.g = null; skRender(); }
    return;
  }
  if (!g) return;
  if ((a === "objgo" || a === "autoobj") && g.phase === "objs") {
    if (a === "objgo") { if (!SK.pv || !SK.pv.ok) return; skAddObj(SK.pv.x, SK.pv.y, g.oq.shift()); }
    else if (pcP(g)) skAIObj(g.oq.shift());
    else while (g.oq.length) skAIObj(Object.assign({}, g.oq.shift()));
    skObjGo();
    return;
  }
  if (a === "begin") { if (skOff(0).length || skOff(1).length) return; SK.sel = null; SK.pv = null; skScoutStart(); return; }
  if (a === "scgo" && g.phase === "scout" && sel && SK.pv && SK.pv.ok) { skScoutDo(sel, SK.pv.x, SK.pv.y); g.sc.turn = 1 - skMe(); skScoutNext(); return; }
  if (a === "scskip" && g.phase === "scout") { skScoutSkip(); return; }
  if (a === "place" && g.phase === "deploy" && g.step !== "zone" && sel && sel.x < 0 && SK.pv && SK.pv.ok) { sel.x = SK.pv.x; sel.y = SK.pv.y; skPlaced(sel); return; }
  if (a === "autodep" && g.phase === "deploy" && g.step !== "zone") { SK.sel = null; skDeployAll(); SK.pv = null; skSave(); skRender(); return; }
  if (a === "qtog" && g.phase === "tokens") { const q = "qt" + skMe(); g[q] = !g[q]; skSave(); skRender(); return; }
  if (a === "reveal" && !g.step) { skTokDone(); return; }
  if (a === "cunskip" && g.step === "cunning") { skCunSkip(); return; }
  if (a === "next") { skNextRound(); return; }
  if (a && a.startsWith("tah:") && g.tahOpts) { skTahUse(skMe(), +a.slice(4)); skTahNext(); skSave(); skRender(); return; }
  if (a === "first") { skSetFirst(skMe()); return; }
  if (a === "second") { skSetFirst(1 - skMe()); return; }
  if (a === "fego" && SK.fe) { skFreeDone(); return; }
  if (a === "fex" && SK.fe) { skFreeCancel(); skRender(); return; }
  if (a && a.startsWith("fm:") && sel && skFormOK(sel)) {
    if (a === "fm:free") { skFormSet(sel, "free"); skRender(); return; } skFormSet(sel, a.slice(3)); if (SK.pv && SK.pv.x != null && !SK.pv.target) { const px = SK.pv.x, py = SK.pv.y; SK.pv = Object.assign({x: px, y: py}, skMoveCheck(sel, px, py, g.phase === "deploy" ? {deploy: true} : {})); } skSave(); skRender(); return; }
  if (a === "unsel") { if (SK.fe) skFreeCancel(); skFormRevert(); SK.sel = null; SK.pv = null; SK.tele = null; SK.bombAim = null; skRender(); return; }
  if (a === "bomaim" && sel) { SK.bombAim = sel.id; SK.pv = null; skRender(); return; }
  if (a === "bomoff") { SK.bombAim = null; SK.pv = null; skRender(); return; }
  if (a === "bompt" && SK.pv && SK.pv.bombPt && sel && skBombOK(sel)) { const id = sel.id, x = SK.pv.x, y = SK.pv.y; SK.pv = null; SK.bombAim = null; skRun(() => skBombPt(skUnit(id), x, y)); return; }
  if (a === "unpv") { SK.pv = null; skRender(); return; }
  if (a === "consolgo" && SK.pv && SK.pv.ok) { const cu = skUnit(g.consol[0]); skLog(SK.pv.enter != null ? `${cu.lbl} consolidates into the building.` : `${cu.lbl} consolidates ${SK.pv.d.toFixed(1)}".`, skMe()); cu.x = SK.pv.x; cu.y = SK.pv.y; if (SK.pv.enter != null) cu.bldR = g.round; }
  if (a === "pileauto") { skPileAutoBtn(); return; }
  if (a === "pilereset") { skPileReset(); return; }
  if (a === "pilego") { skPileDone(); return; }
  if (a === "consolgo" || a === "consolskip") { skConsolSkip(); return; }
  if (a === "passall" && g.turn === skMe() && g.phase === "shoot") { g.apass = g.apass || []; g.apass[skMe()] = skPassK(skMe()); skAutoPass(); return; }
  if (!sel || g.turn !== skMe()) return;
  if (a === "domove" && SK.pv && SK.pv.ok) {
    const id = sel.id, pv = SK.pv;
    if (pv.board) skRun(() => skDoEmbark(skUnit(id), skUnit(pv.board)));
    else if (pv.held) skRun(() => skHeldGo(skUnit(id), pv));
    else if (pv.assault) skRun(() => skDoAssault(skUnit(id), skUnit(pv.assault), pv.spot));
    else skRun(() => skDoMove(skUnit(id), pv.x, pv.y, pv));
    return;
  }
  if (a === "bldasl" && SK.pv && SK.pv.ba && SK.pv.ba.ok) { const id = sel.id, c = SK.pv.ba; SK.pv = null; skRun(() => skBldAssault(skUnit(id), c.bi, c)); return; }
  if (a === "bldfire" && SK.pv && SK.pv.bldT != null && SK.pv.ok) { const id = sel.id, bi = SK.pv.bldT; SK.pv = null; skRun(() => skShootBld(skUnit(id), bi)); return; }
  if (a === "bomb" && SK.pv && SK.pv.target && skBombOK(sel)) { const id = sel.id, t = skUnit(SK.pv.target), x = t.x, y = t.y; SK.pv = null; skRun(() => skBombPt(skUnit(id), x, y)); return; }
  if (a === "telego" && SK.pv && SK.pv.ok && SK.pv.tele) { const id = sel.id, pv = SK.pv; SK.pv = null; skRun(() => skDisplace(skUnit(id), pv.x, pv.y)); return; }
  if (a === "stay") { skFormRevert(); const id = sel.id; skRun(() => skHoldMove(skUnit(id))); return; }
  if (a === "fight") { const id = sel.id; skRun(() => skDoFight(skUnit(id))); return; }
  if (a === "fire" && SK.pv && SK.pv.target) { const id = sel.id, tid = SK.pv.target, modes = SK.pv.modes; const so = skArmed(sel); const r = skRun(() => skDoShoot(skUnit(id), skUnit(tid), {modes, so})); if (!r.fired) toast(r.why || "Can't fire"); return; }
  if (a === "hold") { skHoldFire(sel); return; }

}

function skChange(ev) {
  const t = ev.target;
  const g = SK.g;
  if (t.id === "skP") { SK.setup.p = t.value; skRender(); return; }
  if (t.id === "skO") { SK.setup.o = t.value; skRender(); return; }
  if (t.id === "skFile") { skImport(t.files && t.files[0]); return; }
  if (t.id === "skSimN") { SK.simN = +t.value; return; }
  if (t.id === "skL") { SK.setup.dif = t.value; skRender(); return; }
  if (t.dataset && t.dataset.skscn) { SK.setup[t.dataset.skscn] = t.value; skRender(); return; }
  if (t.dataset.skmode != null && SK.pv) { SK.pv.modes = SK.pv.modes || {}; SK.pv.modes[t.dataset.skmode] = +t.value; skRender(); return; }
  if (!g) return;
  if (t.dataset.sk === "kg") { g.kgArm = t.checked; skSave(); return; }
  if (t.dataset.sk === "ow") { g.owArm = t.checked; skSave(); return; }
  if (t.dataset.sk === "mixed") { g.mixed = t.checked; skLog(g.mixed ? "Rulebook Combat Phase on: shooting and assaults share one Combat Phase from the next phase on." : "Separate Shooting and Close Combat Phases.", 0); skSave(); skRender(); return; }
  if (t.dataset.sk === "fast") { g.fast = t.checked; skSave(); return; }
  if (t.dataset.sk === "show0" || t.dataset.sk === "show1") { skShowSet(+t.dataset.sk.slice(-1), t.checked); return; }
}

window.addEventListener("keydown", e => { if (e.key === "Escape" && document.getElementById("sk") && document.getElementById("sk").classList.contains("open")) { if (SK.menu) { SK.menu = false; skRender(); } else if (SK.sel) { SK.sel = null; SK.pv = null; skRender(); } else skClose(); } });
window.addEventListener("resize", () => { skLeftFit(); clearTimeout(SK.rzT); SK.rzT = setTimeout(() => { const el = document.getElementById("sk"); if (SK.g && el && el.classList.contains("open") && !(typeof R3 !== "undefined" && R3.busy)) skRender(); }, 200); });
pcNetReg("ew", {X: SK, el: "sk", open: skOpen, resume: skResume, render: skRender, get: () => skLists().find(l => l.id === SK.setup.p), mir: 1, now: skNow, at: "sk", ok: ["close", "menu", "menuback", "mupd", "mleg", "legx", "msurr", "surryes", "surrno", "fs", "msave", "new", "again", "vreset", "side", "logall", "show0", "show1"], no: ["skso", "skur", "skcun", "skmp", "sktok", "skcour", "skmode", "sksel"],
  qok: ["foyes", "fono"], q: () => { const R = SK.run; if (!R || !R.ask || R.far) return null; const {side, t, q, yes, cost, cp, n} = R.ask; return {side, t, q, yes, cost, cp, n}; }, qs: q => { SK.run = q ? {far: 1, ask: q, ans: []} : null; }, qa: v => skFOAnswer(!!v),
  off: () => { const R = SK.run; skOffClear(); if (R && R.far) SK.run = R; }});
