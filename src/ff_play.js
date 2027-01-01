const FQ_LS = "ewp_ff_play_v1", FQ_Q = 2;
const FQ_MIS = {
  1: ["Meeting Engagement", "Two armies blunder into each other. After 5 Rounds, compare the points each side destroyed. A lead of at least 10% of the game size wins."],
  2: ["Occupation", "Hold the hub in the middle of the table. After 5 Rounds, the side with the most Unit Strength wholly inside the 12\" circle wins."],
  3: ["Control the Intel", "A roll sets 3 to 6 objectives. At the end of each Round, each one you control is worth 1 Victory Point. The most points after 5 Rounds wins."],
  4: ["Seismic Shift", "The ground breaks up. A roll each Round brings Nerve tests, no Sprints, worse aim or damage to everyone. Winning works like Meeting Engagement."],
  5: ["Raid the Labs", "Search six research buildings for files. Some hold monsters. The most Victory Points after 5 Rounds wins."]
};
const FQ_TER = {
  wood: {n: "Wood", h: 6, t: "dif"}, ruin: {n: "Ruins", h: 2, t: "dif"}, crater: {n: "Crater", h: 1, t: "dif"}, bld: {n: "Building", h: 4, t: "bld"}, lab: {n: "Research building", h: 4, t: "blk"}, silo: {n: "Storage tanks", h: 4, t: "blk"}, obs: {n: "Barricade", h: 1, t: "obs"}
};
const FQ_MAPS = {
  c: ["Colony", [["bld", 9, 17, 7, 6], ["ruin", 20, 13.6, 6.5, 6], ["wood", 33, 16.6, 7, 6.5], ["silo", 42, 15.4, 5, 5], ["crater", 27, 20.8, 4.5, 4], ["obs", 15, 19.6, 5, 0.6], ["obs", 39.6, 20.6, 0.6, 5]]],
  w: ["Frontier Woods", [["wood", 8.5, 16.5, 9, 7], ["wood", 26, 14.6, 8, 6], ["ruin", 39, 18.6, 6.5, 6.5], ["crater", 17.6, 20, 5, 4.5], ["wood", 44.6, 8.6, 5.6, 7], ["obs", 32.4, 19.6, 5, 0.6]]],
  r: ["Ruined City", [["ruin", 8, 15.6, 7, 7], ["bld", 18.6, 17, 6.5, 6], ["ruin", 30, 15, 7, 6.5], ["bld", 40.6, 18.4, 6.5, 6.5], ["crater", 25, 21, 4, 3.6], ["obs", 13.4, 21.4, 0.6, 5], ["obs", 35.4, 20.6, 4.6, 0.6]]]
};
const FQ = {g: null, gen: null, ask: null, rq: [], notes: [], show: true, view: null, drag: null, dragT: 0, menu: null, sel: null, mode: null, to: null, tgt: null, opt: null, tog: [], setup: {}, saved: null, fx: null, memo: new Map(), masks: new Map(), autoL: {}};
try { FQ.show = localStorage.getItem(FQ_LS + ":dice") !== "0"; } catch (e) {}

const fqU = id => FQ.g ? FQ.g.units.find(u => u.id === id) || null : null;
const fqOn = u => !!u && !u.dead && u.x != null;
const fqVis = u => fqOn(u) && !u.tr;
const fqSide = s => FQ.g.units.filter(u => u.side === s && !u.dead);
const fqPlay = s => FQ.g.units.filter(u => u.side === s && fqOn(u));
const fqFoes = u => FQ.g.units.filter(v => v.side !== u.side && fqVis(v));
const fqPals = u => FQ.g.units.filter(v => v !== u && v.side === u.side && fqOn(v));
const fqK = (u, n) => u.K[n] != null;
const fqKn = (u, n, d) => { const v = u.K[n]; return v == null ? 0 : v === 1 && d != null ? d : +v || d || 0; };
const fqAI = s => s === 1 && !pcP(FQ.g) || !!FQ.auto;
const fqMe = () => pcMe(FQ.g);
const fqNm = u => u.lb;
const fqWho = (s, a, b) => s ? `the AI ${b || a + "s"}` : `you ${a}`;
const fqCap = s => s[0].toUpperCase() + s.slice(1);
const fqVeh = u => fqK(u, "Vehicle");
const fqFly = u => fqK(u, "Fly");
const fqFlyV = u => fqFly(u) && fqVeh(u);
const fqSum = L => L.reduce((a, b) => a + b, 0);

function fqRnd() {
  const g = FQ.g;
  g.rs = (g.rs + 0x6D2B79F5) >>> 0;
  let t = g.rs;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const fqRoll = n => Math.floor(fqRnd() * n) + 1;

const fqMm = {"25mm": 0.49, "34mm": 0.67, "40mm": 0.79, "50mm": 0.98, "60mm": 1.18, "80mm": 1.57, "90mm": 1.77, "100mm": 1.97, "130mm": 2.56};
const fqHeRad = {1: 0.8, 2: 1.2, 3: 1.6, 4: 2, 5: 2.2, 6: 2.4};
const fqNum = s => { const m = String(s).match(/\d+/); return m ? +m[0] : 0; };
function fqKeyMap(L) {
  const K = {};
  L.forEach(k => {
    const b = ffKwBase(k), base = k.replace(/\s*\(.*$/, "").trim(), m = k.match(/\((.*)\)\s*$/), a = m ? m[1].trim() : null, q = base === "Vicious" ? k.replace(/\s+/g, " ") : b;
    if (base === "Designation") { (K.des = K.des || []).push(a); return; }
    if (base === "Tactician") { K.Tactician = (K.Tactician || []).concat((a || "Black").split(/,\s*/)); return; }
    if (base === "Capacity" && a && /^[+-]/.test(a)) { K.capx = (K.capx || 0) + (+a); return; }
    if (base === "Medic") { K.Medic = [K.Medic, a].filter(Boolean).join(" ") || 1; return; }
    if (base === "Aura") { (K.aur = K.aur || []).push(a); return; }
    K[base === "Vicious" ? q : base] = a == null ? 1 : a;
  });
  return K;
}
function fqWeapon(w, k) {
  const m = w.r.match(/^R(\d+)(?:-(\d+))?$/), K = fqKeyMap(ffSplit(w.k)), ind = K.Indirect && String(K.Indirect).match(/(\d+)-(\d+)/);
  return {n: w.n.replace(/\*/g, "").trim(), ch: /\*/.test(w.n) ? 1 : 0, as: w.r === "Assault" ? 1 : 0, r: m ? +(m[2] || m[1]) : 0, rm: m && m[2] ? +m[1] : ind ? +ind[1] : 0, d: fqNum(w.d), ap: w.ap === "-" ? 0 : fqNum(w.ap), K, kt: w.k === "-" ? "" : w.k, c: k};
}
function fqMakeUnit(q, side, id) {
  const b = ffBase(q);
  if (!b) return null;
  const S = b.stats, M = [], C = [], kw = ffKwAll(q);
  let hx = 0;
  b.comps.forEach((c, i) => {
    const ch = ffCh(q, i), n = ffCount(c, ch);
    if (!n) return;
    const ws = c.up && ch.u ? c.up[ch.u - 1].w : c.w, base = ws.map(w => fqWeapon(w, C.length)), k = C.length;
    if (c.eq) { ws.forEach(w => { hx += /\+1HP/.test(w.k) ? 1 : 0; }); base.filter(w => w.d).forEach(w => { for (let j = 0; j < n; j++) C[0].w.push({...w, c: 0}); }); return; }
    C.push({n: c.n.replace(/^\[Drone\]\s*/, ""), w: base.filter(w => w.d), hd: ws.some(w => /^Handler/.test(w.k)) ? 1 : 0});
    const g = c.gup && ch.g ? ch.g : 0;
    if (g) C.push({n: c.n, w: c.gup.w.map(w => fqWeapon(w, k + 1)).filter(w => w.d)});
    for (let j = 0; j < n; j++) M.push({x: 0, y: 0, c: j >= n - g && g ? k + 1 : k, dr: c.drone ? 1 : 0});
  });
  if (!M.length) return null;
  M.sort((a, c) => a.dr - c.dr);
  const sp = S.SP.split("/").map(Number), nm = b.name.replace(/\s*\(BETA\)/i, "").replace(/["“”]/g, "").trim(), W = nm.split(/\s+/), K = fqKeyMap(kw), he = +S.HE || 2;
  let sh = nm;
  if (nm.length > 15) { sh = W.slice(-2).join(" "); if (sh.length > 16) sh = W[W.length - 1].slice(0, 15); }
  const slowNo = /ignores Slow Reload/.test(b.note || "");
  if (slowNo) C.forEach(c => c.w.forEach(w => { delete w.K["Slow Reload"]; }));
  const smk = kw.some(k => /^Smoke/.test(k)) ? 1 : 0, n0 = M.filter(m => !m.dr).length;
  return {id, side, cid: b.id, fac: q.fac, q: {cid: q.cid, fac: q.fac, sel: q.sel || {}}, n: nm, sh, type: b.type, pts: ffUnitCost(q), img: b.img || "", sp: sp.length > 1 ? sp : [sp[0], sp[0]], SH: fqNum(S.SH), AS: fqNum(S.AS), AR: fqNum(S.AR) || 5, hp: (+S.HP || 1) + hx, ne: fqNum(S.NE) || 4, he, us: +S.US || 0, r: fqMm[S.BASE] || fqHeRad[he] || 2, K, kw, rc: b.orders.slice(), cmd: ffCmdList(b.cmd).map(fqCmdParse), M, C, n0, wd: 0, ow: 0, sm: 0, nod: 0, x: null, y: null, a: side ? Math.PI / 2 : -Math.PI / 2, pin: 0, done: 0, dirt: 0, dead: 0, shl: K.Shield ? fqNum(K.Shield) : 0, smk, os: {}, rx: {}, leech: /Life Leech/.test(b.note || "") ? 1 : 0, av: /Assault Vehicle/.test(b.note || "") ? 1 : 0};
}
function fqCmdParse(s) {
  const n = ffCmdBase(s), r = s.match(/(\d+)\s*["”]/), c = s.replace(/[\[(][^\])]*(?:Aura|Instant)[^\])]*[\])]/i, "").match(/\((\d+)\)/);
  return {n, r: r ? +r[1] : 0, c: c ? +c[1] : 1, aura: /Aura/i.test(s.replace(n, "")) ? 1 : 0};
}
function fqLabels0(L) {
  const c = {}, k = {};
  L.forEach(u => { c[u.sh] = (c[u.sh] || 0) + 1; });
  L.forEach(u => { u.lb = c[u.sh] > 1 ? `${u.sh} ${k[u.sh] = (k[u.sh] || 0) + 1}` : u.sh; });
}
function fqMake(l, side) { const L = l.units.map((q, i) => fqMakeUnit(q, side, `${side}u${i}`)).filter(Boolean); fqLabels0(L); return L; }
const fqOdd = b => b.kw.some(k => /^Capacity|^Subterranean|^Aerial/.test(k)) || (b.kw.includes("Fly") && b.kw.includes("Vehicle"));
function fqAuto(fid, lim) {
  const key = fid + "|" + lim;
  if (FQ.autoL[key]) return FQ.autoL[key];
  const R = pcRng(pcHash("ff" + key)), pick = L => L[Math.floor(R() * L.length)], cat = ffCat(fid).filter(b => b.img && !fqOdd(b)), T = t => cat.filter(b => b.type === t), tr = T("Troop").filter(b => !b.kw.includes("Auxiliary")), cm = T("Command").filter(b => b.pts <= lim * 0.22), sp = T("Specialist"), su = T("Support");
  let best = null;
  const opt = (l, q, b) => {
    b.comps.forEach((c, i) => {
      const s = q.sel[i] = {n: 0, u: 0, g: 0};
      if (c.extra && c.extra.length && R() < (b.type === "Troop" ? 0.75 : 0.35)) s.n = 1 + Math.floor(R() * c.extra.length);
      if (c.up && c.up.length && R() < (c.uo && !c.eq && b.type === "Troop" ? 0.7 : 0.4)) s.u = 1 + Math.floor(R() * c.up.length);
      if (c.gup && c.gup.p.length && R() < 0.4) s.g = 1 + Math.floor(R() * Math.min(c.gup.p.length, ffCount(c, s)));
      if (c.gup && s.g > (ffCount(c, s))) s.g = 0;
      if (ffPts(l) > lim) { q.sel[i] = {n: 0, u: 0, g: 0}; }
    });
    const z = ffSecondBad(q);
    if (z) q.sel[z.i].u = 1;
  };
  for (let i = 0; i < 160 && tr.length && cm.length; i++) {
    const l = {id: "pre-" + fid, name: `${ffFacName(fid)} (ready-made)`, faction: fid, limit: lim, units: []}, add = b => {
      if (!b) return false;
      const q = {cid: b.id, fac: fid, sel: {}};
      l.units.push(q);
      if (ffPts(l) > lim || ffIssues(l).some(x => !/^Needs a Command/.test(x))) { l.units.pop(); return false; }
      opt(l, q, b);
      return true;
    };
    add(pick(cm));
    const nt = Math.max(2, Math.round(lim / 330 + R()));
    for (let k = 0; k < nt; k++) add(pick(tr));
    for (let k = 0; k < 16; k++) { const q = R(); add(pick(q < 0.36 && su.length ? su : q < 0.72 && sp.length ? sp : q < 0.8 ? cm : tr)); }
    if (ffIssues(l).length) continue;
    const v = ffPts(l) + 12 * new Set(l.units.map(q => q.cid)).size;
    if (!best || v > best.v) best = {v, l};
  }
  return FQ.autoL[key] = best ? best.l : {id: "pre-" + fid, name: ffFacName(fid), faction: fid, limit: lim, units: cat.slice(0, 3).map(b => ({cid: b.id, fac: fid, sel: {}}))};
}

const fqIn = (T, x, y, e) => x >= T.x - (e || 0) && x <= T.x + T.w + (e || 0) && y >= T.y - (e || 0) && y <= T.y + T.h + (e || 0);
const fqRectD = (T, x, y) => Math.hypot(Math.max(T.x - x, 0, x - T.x - T.w), Math.max(T.y - y, 0, y - T.y - T.h));
function fqClip(T, x0, y0, x1, y1) {
  let a = 0, b = 1;
  const dx = x1 - x0, dy = y1 - y0;
  for (const [p, q] of [[-dx, x0 - T.x], [dx, T.x + T.w - x0], [-dy, y0 - T.y], [dy, T.y + T.h - y0]]) {
    if (Math.abs(p) < 1e-9) { if (q < 0) return null; continue; }
    const r = q / p;
    if (p < 0) { if (r > b) return null; if (r > a) a = r; } else { if (r < a) return null; if (r < b) b = r; }
  }
  return b - a > 1e-6 ? [a, b] : null;
}
function fqTerrain(kind, mis, W, seed) {
  const R = pcRng(seed), H = 48, T = [], K = W / 48, put = (k, cx, cy, w, h) => T.push({k, x: +(cx - w / 2).toFixed(2), y: +(cy - h / 2).toFixed(2), w: +w.toFixed(2), h: +h.toFixed(2)});
  if (mis === 2) put("bld", W / 2, H / 2, 6, 6);
  const clash = (cx, cy, w, h, g) => T.some(t => cx - w / 2 - g < t.x + t.w && cx + w / 2 + g > t.x && cy - h / 2 - g < t.y + t.h && cy + h / 2 + g > t.y) || (mis === 2 && Math.hypot(cx - W / 2, cy - H / 2) < 6.5 + Math.max(w, h) / 2);
  const two = (k, cx, cy, w, h, g) => { if (clash(cx, cy, w, h, g) || clash(W - cx, H - cy, w, h, g) || (Math.abs(2 * cx - W) < w + g && Math.abs(2 * cy - H) < h + g)) return false; put(k, cx, cy, w, h); put(k, W - cx, H - cy, w, h); return true; };
  if (kind !== "x") (FQ_MAPS[kind] || FQ_MAPS.c)[1].forEach(f => { for (const j of [0, 1.5, -1.5, 3, -3]) if (two(f[0], f[1] * K, f[2] + j * 0.6, f[3], f[4], f[0] === "obs" ? 0.8 : 1.4)) break; });
  const area = () => T.filter(t => t.k !== "obs").length, want = W > 48 ? 14 : 10, S = {wood: [7, 6.5], ruin: [6.5, 6], bld: [6.5, 6], crater: [4.5, 4], silo: [5, 4.5], obs: [5, 0.6]};
  for (let i = 0; i < 500 && (area() < want || T.length < want + 5); i++) {
    const k = area() < want ? ["wood", "ruin", "wood", "bld", "crater", "ruin", "silo"][Math.floor(R() * 7)] : "obs", s = R() < 0.5 ? S[k] : [S[k][1], S[k][0]];
    if (kind !== "x" && i < 60 && k !== "obs" && area() >= want - 3) continue;
    two(k, 1.5 + s[0] / 2 + R() * (W - 3 - s[0]), k === "obs" ? 11 + R() * 11 : 4 + s[1] / 2 + R() * (17 - s[1]) + (R() < 0.3 ? 0 : 2.5), s[0], s[1], k === "obs" ? 0.9 : 1.6);
  }
  if (mis === 5) {
    const L = [];
    for (let i = 0; i < 400 && L.length < 3; i++) { const cx = 4 + R() * (W - 8), cy = 13.8 + R() * 8; if (!clash(cx, cy, 2.6, 2.6, 1.6) && !L.some(q => Math.hypot(q[0] - cx, q[1] - cy) < 9) && !clash(W - cx, H - cy, 2.6, 2.6, 1.6)) { L.push([cx, cy]); two("lab", cx, cy, 2.6, 2.6, 1.6); } }
    if (T.filter(t => t.k === "lab").length < 6) [[8, 15], [W / 2, 17], [W - 8, 15]].forEach(([cx, cy]) => { if (T.filter(t => t.k === "lab").length >= 6) return; for (let i = T.length - 1; i >= 0; i--) { const t = T[i]; if (t.k !== "lab" && [[cx, cy], [W - cx, H - cy]].some(q => q[0] + 3 > t.x && q[0] - 3 < t.x + t.w && q[1] + 3 > t.y && q[1] - 3 < t.y + t.h)) T.splice(i, 1); } two("lab", cx, cy, 2.6, 2.6, 0.2); });
  }
  T.forEach((t, i) => { t.i = i; if (t.k === "bld") { t.cap = mis === 2 && i === 0 ? 10 : Math.min(30, 5 * Math.max(1, Math.floor(t.w / 3)) * Math.max(1, Math.floor(t.h / 3))); t.id = "b" + i; } });
  return T;
}
const fqTerAt = (x, y, t) => FQ.g.T.find(f => FQ_TER[f.k].t === t && fqIn(f, x, y)) || null;
const fqBox = id => FQ.g.T.find(f => f.id === id) || null;
function fqDirty() { FQ.memo.clear(); }

const fqLive = u => u.M.filter(m => !m.d);
const fqCnt = u => { let n = 0; for (const m of u.M) if (!m.d && !m.dr) n++; return n; };
const fqHPs = u => Math.max(0, fqCnt(u) * u.hp - u.wd);
const fqFrom = u => u.in ? fqBox(u.in) : null;
const fqHyp = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function fqEdge(u, x, y) { const B = fqFrom(u); return B ? fqRectD(B, x, y) : Math.max(0, Math.hypot(x - u.x, y - u.y) - u.r); }
function fqDist(a, t, ax, ay) {
  const A = ax == null ? fqFrom(a) : null, B = fqFrom(t), x = ax == null ? a.x : ax, y = ax == null ? a.y : ay;
  if (B) return A ? Math.hypot(Math.max(A.x - B.x - B.w, B.x - A.x - A.w, 0), Math.max(A.y - B.y - B.h, B.y - A.y - A.h, 0)) : Math.max(0, fqRectD(B, x, y) - a.r);
  let d = 1e9;
  for (const m of t.M) { if (m.d) continue; const q = A ? fqRectD(A, m.x, m.y) - t.r : Math.hypot(m.x - x, m.y - y) - a.r - t.r; if (q < d) d = q; }
  return Math.max(0, d);
}
function fqNear(a, t, r) { return fqDist(a, t) <= r + 1e-6; }

function fqHull(P) {
  const S = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), h = [];
  if (S.length < 3) return S;
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  for (const D of [S, S.slice().reverse()]) { const n = h.length; for (const p of D) { while (h.length >= n + 2 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); }
  return h;
}
function fqShape(u) {
  const key = "H" + u.id, had = FQ.memo.get(key);
  if (had) return had;
  const P = [];
  u.M.forEach(m => { if (!m.d) for (let i = 0; i < 8; i++) P.push([m.x + Math.cos(i * 0.785) * u.r, m.y + Math.sin(i * 0.785) * u.r]); });
  const h = {P: fqHull(P)};
  h.bb = apBB(h.P);
  FQ.memo.set(key, h);
  return h;
}
function fqLos(a, t, ax, ay, o) {
  const own = ax == null, x = own ? a.x : ax, y = own ? a.y : ay, key = `L${a.id}|${t.id}|${own ? "" : x.toFixed(1) + "," + y.toFixed(1)}`, m = FQ.memo.get(key);
  if (m != null) return m;
  const v = fqLos0(a, t, x, y, own);
  FQ.memo.set(key, v);
  return v;
}
function fqLos0(a, t, x, y, own) {
  const g = FQ.g, A = own ? fqFrom(a) : null, B = fqFrom(t), hA = A ? FQ_TER[A.k].h : a.he, hT = B ? FQ_TER[B.k].h : t.he, top = Math.max(hA, hT), bl = [];
  let P = B ? [[B.x + B.w / 2, B.y + B.h / 2]] : t.M.filter(q => !q.d).map(q => [q.x, q.y]);
  if (!B && P.length > 7) P = P.filter((q, i) => i % 2 === 0);
  const X0 = Math.min(x, ...P.map(p => p[0])) - 3.5, X1 = Math.max(x, ...P.map(p => p[0])) + 3.5, Y0 = Math.min(y, ...P.map(p => p[1])) - 3.5, Y1 = Math.max(y, ...P.map(p => p[1])) + 3.5;
  for (const u of g.units) {
    if (u === a || u === t || !fqVis(u) || u.in || fqFly(u) || u.he + 4 <= top) continue;
    if (u.x < X0 - 4 || u.x > X1 + 4 || u.y < Y0 - 4 || u.y > Y1 + 4) continue;
    const s = fqShape(u);
    bl.push({P: s.P, bb: s.bb, h: u.he});
  }
  let capT = 2;
  for (const f of g.T) {
    const k = FQ_TER[f.k];
    if (f === A || f === B || f.x > X1 || f.x + f.w < X0 || f.y > Y1 || f.y + f.h < Y0) continue;
    if (k.t === "dif") {
      if (!B && fqIn(f, t.x, t.y) && k.h + 4 > top) { let n = 0; for (const p of P) if (fqIn(f, p[0], p[1])) n++; if (n * 2 >= P.length) capT = 1; }
      if (k.h + 4 <= top) continue;
      bl.push({R: f, h: k.h, d: 1, a: !A && fqIn(f, x, y) ? 1 : 0});
      continue;
    }
    if (k.h + 4 <= top) continue;
    if (k.t === "obs" && !A && fqRectD(f, x, y) <= a.r + 0.35 && hA > k.h) continue;
    bl.push({R: f, h: k.h});
  }
  if (B || A) capT = B ? 1 : capT;
  if (!bl.length) return capT;
  let n0 = 0, n2 = 0;
  for (const p of P) {
    let ox = x, oy = y;
    if (A) { ox = Math.max(A.x, Math.min(A.x + A.w, p[0])); oy = Math.max(A.y, Math.min(A.y + A.h, p[1])); }
    let tx = p[0], ty = p[1];
    if (B) { tx = Math.max(B.x, Math.min(B.x + B.w, ox)); ty = Math.max(B.y, Math.min(B.y + B.h, oy)); }
    const L = Math.hypot(tx - ox, ty - oy) || 1, nx = -(ty - oy) / L * a.r * 0.9, ny = (tx - ox) / L * a.r * 0.9;
    let best = 0;
    for (const q of A ? [0] : [0, 1, -1]) {
      const sx = ox + nx * q, sy = oy + ny * q;
      let s = 2;
      for (const b of bl) {
        const tall = b.h >= hA && b.h >= hT;
        if (b.R) {
          const c = fqClip(b.R, sx, sy, tx, ty);
          if (!c) continue;
          if (b.d) {
            const len = (c[1] - c[0]) * L;
            if (tall && len > 3) s = 0;
            else if (!(b.a && len <= 3.2) && len > 0.1) s = Math.min(s, 1);
          } else s = tall ? 0 : Math.min(s, 1);
        } else if (apSegPoly([sx, sy], [tx, ty], b.P, b.bb)) s = tall ? 0 : Math.min(s, 1);
        if (!s) break;
      }
      if (s > best) best = s;
      if (best === 2) break;
    }
    if (best === 0) n0++; else if (best === 2) n2++;
  }
  if (n0 === P.length) return 0;
  return n2 * 2 > P.length ? capT : 1;
}

const fqTele = u => fqK(u, "Teleport") || !!fqFx(u).tele;
const fqSure = u => fqK(u, "Sure-Footed") || fqTele(u);
function fqWay(u) { return (fqVeh(u) ? "V" : "N") + (fqFly(u) ? "f" : fqK(u, "Anti-Grav") ? "g" : fqK(u, "Walker") ? "w" : fqK(u, "Wheeled") ? "r" : "o"); }
function fqSlow(W, f) {
  const k = FQ_TER[f.k], m = W[1], hi = k.h >= 2;
  if (k.t !== "dif" && k.t !== "obs" || m === "f") return 0;
  if (k.t === "obs") return m === "w" || m === "g" || (W[0] === "V" && m === "o") ? 0 : 1;
  if (m === "w") return 1;
  if (m === "r") return hi ? 2 : 1;
  if (W[0] === "V") return hi ? 2 : 0;
  return m === "g" ? 0 : 1;
}
function fqMask(u) {
  const g = FQ.g, W = fqWay(u), key = `${Math.round(u.r * 20)}|${W}|${g.tk = g.tk || pcHash(JSON.stringify(g.T) + g.W)}`;
  let M = FQ.masks.get(key);
  if (M) return M;
  const NX = g.W * FQ_Q + 1, NY = g.H * FQ_Q + 1, imp = new Uint8Array(NX * NY), slow = new Uint8Array(NX * NY), q = u.r * 0.96;
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const x = i / FQ_Q, y = j / FQ_Q; if (x < q || y < q || x > g.W - q || y > g.H - q) imp[j * NX + i] = 1; }
  g.T.forEach(f => {
    const t = FQ_TER[f.k].t, s = fqSlow(W, f), hard = t === "bld" || t === "blk" || s === 2;
    if (!hard && !s) return;
    const e = hard ? q : t === "obs" ? 0.25 : 0;
    for (let j = Math.max(0, Math.floor((f.y - e) * FQ_Q)); j <= Math.min(NY - 1, Math.ceil((f.y + f.h + e) * FQ_Q)); j++) for (let i = Math.max(0, Math.floor((f.x - e) * FQ_Q)); i <= Math.min(NX - 1, Math.ceil((f.x + f.w + e) * FQ_Q)); i++) {
      if (hard ? fqRectD(f, i / FQ_Q, j / FQ_Q) < e - 0.02 : fqIn(f, i / FQ_Q, j / FQ_Q, e)) (hard ? imp : slow)[j * NX + i] = 1;
    }
  });
  M = {imp, slow, NX, NY};
  if (FQ.masks.size > 60) FQ.masks.clear();
  FQ.masks.set(key, M);
  return M;
}
const FQ_NB = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1], [2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [1, -2], [-1, 2], [-1, -2]].map(([a, b]) => [a, b, Math.hypot(a, b) / FQ_Q]);
function fqField(u, bud, mode, ign) {
  const key = `F${u.id}|${bud}|${mode}|${ign || ""}|${fqTele(u) ? 1 : 0}`, had = FQ.memo.get(key);
  if (had) return had;
  const g = FQ.g, M = fqMask(u), NX = M.NX, NY = M.NY, N = NX * NY, c = new Float32Array(N).fill(1e9), hz = new Uint8Array(N), par = new Int32Array(N).fill(-1), blk = new Uint8Array(M.imp), B = fqFrom(u) || null, T = u.tr ? fqU(u.tr) : null, sx = u.x, sy = u.y, fly = fqFly(u) || fqTele(u), r0 = T ? T.r + u.r : u.r;
  const D0 = B ? (x, y) => fqRectD(B, x, y) : T ? (x, y) => Math.max(0, Math.hypot(x - sx, y - sy) - T.r) : (x, y) => Math.hypot(x - sx, y - sy);
  const F = {c, hz, par, blk, slow: M.slow, NX, NY, bud, mode, x: sx, y: sy, fly, D0, box: B || T ? 1 : 0};
  FQ.memo.set(key, F);
  const ex = B ? Math.max(B.w, B.h) / 2 : T ? T.r : 0, i0 = Math.max(0, Math.floor((sx - bud - ex) * FQ_Q)), i1 = Math.min(NX - 1, Math.ceil((sx + bud + ex) * FQ_Q)), j0 = Math.max(0, Math.floor((sy - bud - ex) * FQ_Q)), j1 = Math.min(NY - 1, Math.ceil((sy + bud + ex) * FQ_Q));
  if (fly) { for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = D0(i / FQ_Q, j / FQ_Q); if (d <= bud) c[j * NX + i] = d; } return F; }
  const free = (x, y) => { let d = 1e9; for (const v of g.units) if (v.side !== u.side && fqVis(v) && !v.in && v.id !== ign) for (const m of v.M) if (!m.d) d = Math.min(d, Math.hypot(m.x - x, m.y - y) - v.r); return d; };
  const now = B || T ? 9 : free(sx, sy) - u.r;
  for (const v of g.units) {
    if (v === u || !fqVis(v) || v.in || v.id === ign) continue;
    const e = v.side !== u.side;
    if (!e && mode !== "chg" || (e && fqFlyV(v))) continue;
    const R = v.r + u.r + (e ? Math.min(1, Math.max(0.02, now)) - 0.03 : -0.12);
    for (const m of v.M) {
      if (m.d || Math.abs(m.x - sx) > bud + ex + R + 1 || Math.abs(m.y - sy) > bud + ex + R + 1) continue;
      for (let j = Math.max(0, Math.ceil((m.y - R) * FQ_Q)); j <= Math.min(NY - 1, Math.floor((m.y + R) * FQ_Q)); j++) for (let i = Math.max(0, Math.ceil((m.x - R) * FQ_Q)); i <= Math.min(NX - 1, Math.floor((m.x + R) * FQ_Q)); i++) if (Math.hypot(i / FQ_Q - m.x, j / FQ_Q - m.y) < R) blk[j * NX + i] = 1;
    }
  }
  const slo = mode === "spr" ? M.slow : null, K = 8, nb = Math.ceil(bud * K) + 2, Q = Array.from({length: nb}, () => null);
  const put = (k, v, h, p) => { if (v < c[k] - 1e-4 && v <= bud + 1e-6) { c[k] = v; hz[k] = h; par[k] = p; const b = Math.floor(v * K); (Q[b] || (Q[b] = [])).push(k); } };
  const pad = ex + r0 + 0.8, si0 = Math.max(0, Math.floor((sx - pad) * FQ_Q)), si1 = Math.min(NX - 1, Math.ceil((sx + pad) * FQ_Q)), sj0 = Math.max(0, Math.floor((sy - pad) * FQ_Q)), sj1 = Math.min(NY - 1, Math.ceil((sy + pad) * FQ_Q));
  const stuck = slo && !B && !T && slo[Math.round(sy * FQ_Q) * NX + Math.round(sx * FQ_Q)];
  if (stuck) return F;
  for (let j = sj0; j <= sj1; j++) for (let i = si0; i <= si1; i++) {
    const k = j * NX + i, x = i / FQ_Q, y = j / FQ_Q, d = D0(x, y);
    if (blk[k] || (slo && slo[k])) continue;
    if (B || T ? d <= r0 + 0.8 : d < 0.75) put(k, d, M.slow[k], -1);
  }
  for (let b = 0; b < nb; b++) {
    const L = Q[b];
    if (!L) continue;
    for (let q = 0; q < L.length; q++) {
      const k = L[q], v = c[k];
      if (Math.floor(v * K) !== b) continue;
      const i = k % NX, j = (k - i) / NX;
      for (const [di, dj, dl] of FQ_NB) {
        const a = i + di, e = j + dj;
        if (a < 0 || e < 0 || a >= NX || e >= NY) continue;
        const m = e * NX + a;
        if (blk[m] || (slo && slo[m]) || (dl > 0.8 && blk[(j + Math.sign(dj)) * NX + i + Math.sign(di)])) continue;
        put(m, v + dl, hz[k] | M.slow[m], k);
      }
    }
  }
  return F;
}
function fqStr(F, x0, y0, x1, y1, h) {
  const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(L / 0.3)), slo = F.mode === "spr" || h ? F.slow : null;
  for (let i = 1; i < n; i++) {
    const a = Math.round((x0 + (x1 - x0) * i / n) * FQ_Q), b = Math.round((y0 + (y1 - y0) * i / n) * FQ_Q);
    if (a < 0 || b < 0 || a >= F.NX || b >= F.NY) return false;
    const k = b * F.NX + a;
    if (F.blk[k] || (slo && slo[k])) return false;
  }
  return true;
}
function fqCostAt(F, x, y) {
  const d = F.D0(x, y);
  if (F.fly || (!F.box && (d < 0.3 || fqStr(F, F.x, F.y, x, y)) && !(F.mode === "spr" && F.slow[Math.round(y * FQ_Q) * F.NX + Math.round(x * FQ_Q)]))) return d;
  let b = 1e9;
  const i = Math.floor(x * FQ_Q), j = Math.floor(y * FQ_Q);
  for (let p = 0; p < 2; p++) for (let q = 0; q < 2; q++) { const a = i + p, e = j + q; if (a >= 0 && e >= 0 && a < F.NX && e < F.NY) b = Math.min(b, F.c[e * F.NX + a] + Math.hypot(a / FQ_Q - x, e / FQ_Q - y)); }
  return Math.max(b, d);
}
function fqPath(F, x, y) {
  if (F.fly || (!F.box && fqStr(F, F.x, F.y, x, y))) return [[F.x, F.y], [x, y]];
  let k = -1, b = 1e9;
  const i = Math.round(x * FQ_Q), j = Math.round(y * FQ_Q);
  for (let p = -2; p <= 2; p++) for (let q = -2; q <= 2; q++) { const a = i + p, e = j + q; if (a < 0 || e < 0 || a >= F.NX || e >= F.NY) continue; const v = F.c[e * F.NX + a] + Math.hypot(a / FQ_Q - x, e / FQ_Q - y) * 1.02; if (v < b) { b = v; k = e * F.NX + a; } }
  const P = [[x, y]];
  while (k >= 0) { P.unshift([(k % F.NX) / FQ_Q, Math.floor(k / F.NX) / FQ_Q]); k = F.par[k]; }
  P.unshift([F.x, F.y]);
  return P.filter((p, z) => !z || z === P.length - 1 || z % 3 === 0);
}

const FQ_LAT = {};
function fqLattice(r) {
  const k = r.toFixed(2);
  if (FQ_LAT[k]) return FQ_LAT[k];
  const s = 2 * r + 0.14, L = [];
  for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) { if (!i && !j) continue; const x = (i + (j & 1 ? 0.5 : 0)) * s, y = j * s * 0.88; L.push([x, y, Math.hypot(x, y * 1.25) + (y < 0 ? 0 : 0.2)]); }
  const m = s / 2;
  for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) { const x = i * m, y = j * m, d = Math.hypot(x, y); if (d >= 2 * r) L.push([x, y, 50 + d]); }
  return FQ_LAT[k] = L.sort((a, b) => a[2] - b[2]);
}
const fqCoh = u => fqLive(u).length > 10 ? 6 : 3;
function fqBusy(u, o) {
  const key = `B${u.id}|${o.eng || ""}|${o.gap}`, had = FQ.memo.get(key);
  if (had) return had;
  const E = [];
  for (const v of FQ.g.units) {
    if (v === u || !fqVis(v) || v.in || (o.skip && o.skip === v.id)) continue;
    const g = v.side === u.side ? o.gap : v.id === o.eng ? 0.01 : 1;
    for (const m of v.M) if (!m.d) E.push([m.x, m.y, v.r + u.r + g]);
  }
  FQ.memo.set(key, E);
  return E;
}
function fqForm(u, x, y, a, o) {
  o = o || {};
  if (o.gap == null) o.gap = 1;
  const g = FQ.g, r = u.r, M = fqLive(u), n = M.length, E = fqBusy(u, o).filter(e => Math.abs(e[0] - x) < 11 && Math.abs(e[1] - y) < 11), W = fqWay(u);
  const free = (p, q) => { for (const e of E) if ((e[0] - p) * (e[0] - p) + (e[1] - q) * (e[1] - q) < e[2] * e[2] - 1e-3) return false; return true; };
  const T = g.T.filter(f => Math.abs(f.x + f.w / 2 - x) < f.w / 2 + 10 && Math.abs(f.y + f.h / 2 - y) < f.h / 2 + 10);
  const solid = (p, q) => { for (const f of T) { const t = FQ_TER[f.k].t; if ((t === "bld" || t === "blk" || fqSlow(W, f) === 2) && fqRectD(f, p, q) < r - 0.03) return true; } return false; };
  const zone = (p, q) => { for (const f of T) if (FQ_TER[f.k].t === "dif" && fqIn(f, p, q)) return f.i; return -1; };
  if (x < r - 0.02 || y < r - 0.02 || x > g.W - r + 0.02 || y > g.H - r + 0.02 || solid(x, y) || !free(x, y)) return null;
  if (fqFly(u) && g.obj.some(q => Math.hypot(q.x - x, q.y - y) < r + 1.79)) return null;
  const P = [[x, y]];
  if (n === 1) return P;
  const z0 = zone(x, y), co = Math.cos(a + Math.PI / 2), si = Math.sin(a + Math.PI / 2), coh = fqCoh(u) + 2 * r + 0.02, L = fqLattice(r), late = [];
  const okP = (p, q) => { for (const e of P) if (Math.hypot(e[0] - p, e[1] - q) < 2 * r + 0.02) return false; return true; };
  for (const pass of [0, 1]) for (const l of L) {
    if (P.length === n) return P;
    if (Math.hypot(l[0], l[1]) > coh) continue;
    const p = x + l[0] * co - l[1] * si, q = y + l[0] * si + l[1] * co;
    if (p < r || q < r || p > g.W - r || q > g.H - r) continue;
    const z = zone(p, q);
    if (z !== z0 && !(pass && z < 0)) continue;
    if (!okP(p, q) || solid(p, q) || !free(p, q)) continue;
    P.push([p, q]);
  }
  if (P.length === n) return P;
  if (o.hard) { while (P.length < n) P.push(P[P.length % Math.max(1, P.length)] ? [P[0][0], P[0][1]] : [x, y]); return P; }
  return null;
}
function fqPut(u, P, a) {
  const M = fqLive(u);
  M.forEach((m, i) => { m.x = +P[i][0].toFixed(3); m.y = +P[i][1].toFixed(3); });
  u.x = M[0].x; u.y = M[0].y; u.in = null; u.tr = null;
  if (a != null) u.a = a;
  FQ.g.units.forEach(v => { if (v.tr === u.id) { v.x = u.x; v.y = u.y; } });
  fqDirty();
}
function fqNearForm(u, x, y, a, o, F, bud) {
  const ok = (p, q) => { if (F && fqCostAt(F, p, q) > bud + 0.02) return null; const P = fqForm(u, p, q, a, o); return P && {x: p, y: q, a, P}; };
  let b = ok(x, y);
  if (b) return b;
  for (let r = 0.3; r <= (o && o.far || 1.5); r += 0.3) for (let i = 0; i < 12; i++) if ((b = ok(x + Math.cos(i * Math.PI / 6) * r, y + Math.sin(i * Math.PI / 6) * r))) return b;
  return null;
}

function fqReach(u, t, max, mode) {
  const key = `R${u.id}|${t.id}|${max}|${mode}`, had = FQ.memo.get(key);
  if (had !== undefined) return had;
  const v = fqReach0(u, t, max, mode);
  FQ.memo.set(key, v);
  return v;
}
function fqReach0(u, t, max, mode) {
  if (!u.AS || u.tr && fqFlyV(fqU(u.tr)) || fqFlyV(u) || t.tr) return null;
  if (fqFlyV(t) && !fqK(u, "Anti-Grav") && !fqFly(u)) return null;
  if (t.in && fqVeh(u) && !fqK(u, "Walker")) return null;
  if (fqDist(u, t) > max + 0.01) return null;
  const B = fqFrom(t), F = fqField(u, max, "chg", t.id), box = u.in || u.tr, C = [];
  if (B) {
    const px = Math.max(B.x, Math.min(B.x + B.w, u.x)), py = Math.max(B.y, Math.min(B.y + B.h, u.y));
    const add = (x, y) => { const cx = Math.max(B.x, Math.min(B.x + B.w, x)), cy = Math.max(B.y, Math.min(B.y + B.h, y)), dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy) || 1; C.push([cx + dx / l * (u.r + 0.02), cy + dy / l * (u.r + 0.02)]); };
    if (Math.hypot(u.x - px, u.y - py) > 0.05) add(u.x, u.y);
    [[-1, 0.5], [0.5, -1], [B.w + 1, 0.5], [0.5, B.h + 1]].forEach(([p, q]) => { for (const k of [0.25, 0.5, 0.75]) add(B.x + (Math.abs(p - 0.5) < 0.01 ? B.w * k : p), B.y + (Math.abs(q - 0.5) < 0.01 ? B.h * k : q)); });
  } else {
    const M = t.M.filter(m => !m.d).sort((a, b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y)), R = u.r + t.r + 0.02;
    M.slice(0, 5).forEach((m, i) => { const w = Math.atan2(u.y - m.y, u.x - m.x); for (const d of i < 2 ? [0, 0.4, -0.4, 0.8, -0.8, 1.3, -1.3, 2, -2] : [0, 0.6, -0.6]) C.push([m.x + Math.cos(w + d) * R, m.y + Math.sin(w + d) * R]); });
  }
  let best = null;
  const los = u.tr ? 0 : fqLos(u, t), sure = fqSure(u), tele = fqTele(u);
  for (const [x, y] of C) {
    const d = F.D0(x, y) + (box ? 0 : 0);
    if (d > max + 0.01 || (best && d >= best.cost - 0.3 && (best.str || d >= best.cost))) continue;
    const k0 = Math.round(y * FQ_Q) * F.NX + Math.round(x * FQ_Q);
    let cost = 1e9, str = 0, hz = 0;
    if (F.fly || (!box && fqStr(F, u.x, u.y, x, y))) { cost = d; str = 1; hz = !F.fly && !fqStr(F, u.x, u.y, x, y, 1) ? 1 : 0; }
    else {
      const si = Math.round(x * FQ_Q), sj = Math.round(y * FQ_Q);
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const a = si + i, b = sj + j; if (a < 0 || b < 0 || a >= F.NX || b >= F.NY) continue; const k = b * F.NX + a, v = F.c[k] + Math.hypot(a / FQ_Q - x, b / FQ_Q - y); if (v < cost) { cost = v; hz = F.hz[k]; } }
    }
    if (F.slow[k0] && !F.fly) hz = 1;
    if (cost > max + 1e-6) continue;
    const a = Math.atan2(t.y - y, t.x - x), P = fqForm(u, x, y, a, {eng: t.id, gap: 0.05});
    if (!P) continue;
    if (sure) hz = 0;
    const q = {x, y, a, P, cost, str, nl: los ? 0 : 1, hz: !tele && (hz || !str || box || B) ? 1 : 0};
    if (u.tr && fqU(u.tr).av && str && !hz) q.hz = 0;
    if (!best || q.hz < best.hz || (q.hz === best.hz && q.cost < best.cost)) best = q;
  }
  return best;
}
const fqCapOf = c => c.cap != null ? c.cap : fqNum(c.K.Capacity) + (c.K.capx || 0);
const fqRoomOf = u => fqLive(u).length * (u.he >= 3 ? 2 : 1);
const fqInside = id => FQ.g.units.filter(v => !v.dead && (v.in === id || v.tr === id));
function fqCanEnter(u, c) {
  const tr = !c.k;
  if (fqVeh(u) || fqK(u, "Bulky") || u.outR === FQ.g.round || (tr && (c.side !== u.side || c === u || !fqVis(c)))) return false;
  const L = fqInside(c.id);
  if (L.some(v => v.side !== u.side) || L.includes(u)) return false;
  return fqSum(L.map(fqRoomOf)) + fqRoomOf(u) <= fqCapOf(c);
}
function fqGoIn(u, c, max, mode) {
  if (!fqCanEnter(u, c)) return null;
  const F = fqField(u, max, mode), C = [];
  if (c.k) for (const k of [0.15, 0.35, 0.5, 0.65, 0.85]) C.push([c.x - u.r, c.y + c.h * k], [c.x + c.w + u.r, c.y + c.h * k], [c.x + c.w * k, c.y - u.r], [c.x + c.w * k, c.y + c.h + u.r]);
  else for (let i = 0; i < 12; i++) C.push([c.x + Math.cos(i * Math.PI / 6) * (c.r + u.r + 0.02), c.y + Math.sin(i * Math.PI / 6) * (c.r + u.r + 0.02)]);
  let best = null;
  for (const [x, y] of C) { if (x < u.r || y < u.r || x > FQ.g.W - u.r || y > FQ.g.H - u.r) continue; const d = fqCostAt(F, x, y); if (d <= max && (!best || d < best.cost)) best = {x, y, cost: d}; }
  return best;
}
function fqSetIn(u, c) {
  const x = c.k ? c.x + c.w / 2 : c.x, y = c.k ? c.y + c.h / 2 : c.y;
  fqLive(u).forEach((m, i) => { m.x = c.k ? c.x + c.w * (0.2 + 0.2 * (i % 4)) : x; m.y = c.k ? c.y + c.h * (0.22 + 0.2 * (Math.floor(i / 4) % 4)) : y; });
  u.x = x; u.y = y; u.in = c.k ? c.id : null; u.tr = c.k ? null : c.id; u.inR = FQ.g.round; u.dirt = 0;
  fqDirty();
}
