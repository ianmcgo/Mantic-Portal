const VP_LS = "ewp_vg_play_v1", VP_W = 36, VP_Q = 2, VP_N = VP_W * VP_Q + 1;
const VP_SCN = {1: "Supply Grab", 2: "Destroy the Baggage Train"};
const VP = {g: null, gen: null, ask: null, rq: [], notes: [], show: true, view: null, drag: null, dragT: 0, menu: null, sel: null, mode: null, to: null, tgt: null, add: 0, tog: [], ab: [], setup: {}, saved: null, fx: null, memo: new Map(), masks: new Map(), autoL: {}};
try { VP.show = localStorage.getItem(VP_LS + ":dice") !== "0"; } catch (e) {}
const VP_TER = {
  wood: {n: "Wood", h: 5, t: "dif"}, ruin: {n: "Ruins", h: 1, t: "dif"}, bld: {n: "House", h: 4, t: "imp"}, twr: {n: "Tower", h: 6, t: "imp"}, rock: {n: "Rocks", h: 2, t: "imp"}, pond: {n: "Pond", h: 0, t: "imp"},
  hill: {n: "Hill", h: 2, t: "hill"}, wall: {n: "Wall", h: 1, t: "obs"}, hedge: {n: "Hedge", h: 1, t: "obs"}
};
const VP_MAPS = {
  v: ["Village", [["hill", 5, 8, 8, 6, 0], ["bld", 13.5, 11.5, 7.5, 5, 0], ["ruin", 20.6, 8, 6, 5, 0], ["twr", 27.6, 8.4, 5, 5, 0], ["wood", 31, 15.4, 8, 8.5, 0], ["wall", 17.6, 15.3, 5, 0.5, 0], ["hedge", 24, 14.4, 0.5, 4, 0]]],
  w: ["Woods", [["wood", 8.5, 9, 9, 7.5, 20], ["wood", 21, 8.6, 8, 6.5, -10], ["wood", 32, 13.4, 6.5, 8.5, 0], ["rock", 27, 10, 3, 3, 15], ["ruin", 14.6, 14.4, 5, 4, 10], ["hedge", 21.6, 14.2, 5, 0.5, 0], ["hill", 3.5, 19.6, 6, 6.5, 0]]],
  r: ["Ruined Town", [["ruin", 8, 8.4, 7, 6, 0], ["bld", 17.4, 8.6, 6.5, 5, 0], ["ruin", 27.4, 8.8, 7, 6.5, 0], ["ruin", 32.4, 16.4, 5, 5, 0], ["wall", 13, 13.6, 5, 0.5, 90], ["wall", 21.6, 14, 5, 0.5, 0], ["rock", 11.4, 18.8, 2.6, 2.6, 0], ["hill", 25, 15.2, 6, 5.5, 0]]]
};
const VP_BASE = {"20mm": [0.79, 0.79], "25mm": [0.98, 0.98], "20/25mm": [0.98, 0.98], "40mm": [1.57, 1.57], "50mm": [1.97, 1.97], "Cav": [0.98, 1.97]};

const vpU = id => VP.g ? VP.g.units.find(u => u.id === id) : null;
const vpOn = u => !!u && !u.dead && u.x != null;
const vpSide = s => VP.g.units.filter(u => u.side === s && !u.dead && !u.wag);
const vpFoes = u => VP.g.units.filter(v => v.side !== u.side && !v.dead && v.x != null && !v.wag);
const vpFoesW = u => VP.g.units.filter(v => v.side !== u.side && !v.dead && v.x != null);
const vpPals = u => VP.g.units.filter(v => v !== u && v.side === u.side && !v.dead && v.x != null && !v.wag);
const vpA = (u, n) => u.A.includes(n);
const vpAI = s => s === 1 && !pcP(VP.g) || !!VP.auto;
const vpMe = () => pcMe(VP.g);
const vpNm = u => u.lb;
const vpWho = (s, a, b) => s ? `the AI ${b || a + "s"}` : `you ${a}`;
const vpCap = s => s[0].toUpperCase() + s.slice(1);
const vpFacIs = (s, f) => VP.g.fac[s] === f;
const vpPts = u => u.pts;

function vpRnd() {
  const g = VP.g;
  g.rs = (g.rs + 0x6D2B79F5) >>> 0;
  let t = g.rs;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const vpRoll = n => Math.floor(vpRnd() * n) + 1;

function vpModel(m, side, id) {
  const p = vgProf(m);
  if (!p) return null;
  const B = VP_BASE[p.base] || VP_BASE["25mm"];
  p.S = p.S.map(s => { const q = {...s}; delete q.t; return q; });
  const n = p.n.replace(/[^A-Za-z0-9 '\-]/g, " ").trim(), w = n.split(/\s+/);
  return Object.assign(p, {id, side, uid: p.u, sh: n.length <= 12 ? n : w[w.length - 1].length > 3 ? w[w.length - 1].slice(0, 14) : w.slice(-2).join(" ").slice(0, 14), w: B[0], l: B[1], r: B[0] / 2, x: null, y: null, a: side ? Math.PI / 2 : -Math.PI / 2, wd: 0, fat: 0, done: 0, kd: 0, br: 0, dead: 0, eff: {}, used: {}, once: {}, ov: [], rn: 0});
}
function vpLabels0(L) {
  const c = {};
  L.forEach(u => { c[u.sh] = (c[u.sh] || 0) + 1; });
  const k = {};
  L.forEach(u => { u.lb = c[u.sh] > 1 ? `${u.sh} ${k[u.sh] = (k[u.sh] || 0) + 1}` : u.sh; });
}
function vpMake(l, side) {
  const out = l.units.map((m, i) => vpModel(m, side, `${side}m${i}`)).filter(Boolean);
  vpLabels0(out);
  return out;
}
function vpAuto(fid) {
  if (VP.autoL[fid]) return VP.autoL[fid];
  const R = pcRng(pcHash("vg" + fid)), un = vgUnitsOf(fid).filter(u => !u.star), pc = un.filter(u => u.img), all = pc.length >= 6 && pc.some(u => vgIs(u, "Command")) ? pc : un, pick = L => L[Math.floor(R() * L.length)], base = all.filter(u => u.c.length === 1 && (vgIs(u, "Warrior") || vgIs(u, "Grunt"))), cmd = all.filter(u => vgIs(u, "Command")), rest = all.filter(u => !base.includes(u));
  let best = null;
  for (let i = 0; i < 260 && base.length; i++) {
    const l = {id: "pre-" + fid, name: `${vgFac(fid).n} (ready-made)`, faction: fid, limit: 200, units: []}, add = u => { if (u) l.units.push({u: u.id, o: []}); };
    if (cmd.length) add(pick(cmd));
    const B = [pick(base), pick(base), pick(base)], nb = 6 + Math.floor(R() * 4);
    for (let k = 0; k < nb; k++) add(B[k % 3]);
    for (let k = 0; k < 12; k++) { const u = pick(R() < 0.75 && rest.length ? rest : base); l.units.push({u: u.id, o: []}); if (vgPts(l) > 200 || vgIssues(l).length) l.units.pop(); }
    if (vgIssues(l).length || vgPts(l) > 200) continue;
    const v = vgPts(l) + 4 * new Set(l.units.map(m => m.u)).size;
    if (!best || v > best.v) best = {v, l};
  }
  return VP.autoL[fid] = best ? best.l : {id: "pre-" + fid, name: vgFac(fid).n, faction: fid, limit: 200, units: base.slice(0, 1).flatMap(u => [1, 1, 1, 1, 1].map(() => ({u: u.id, o: []})))};
}

const vpRot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
function vpTerPoly(f, R) {
  const [k, x, y, w, h, d] = f, a = (d || 0) * Math.PI / 180, P = [];
  if (k === "wood" || k === "hill" || k === "pond") for (let i = 0; i < 16; i++) { const t = i * Math.PI / 8, q = 0.95 + R() * 0.08, [u, v] = vpRot(Math.cos(t) * w / 2 * q, Math.sin(t) * h / 2 * q, a); P.push([x + u, y + v]); }
  else [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([p, q]) => { const [u, v] = vpRot(p * w / 2, q * h / 2, a); P.push([x + u, y + v]); });
  return P;
}
function vpTerrain(kind, scn, seed) {
  const R = pcRng(seed), T = [];
  let half;
  if (kind === "x") {
    half = [];
    const K = ["wood", "ruin", "bld", "wood", "twr", "hill", "rock", "wall", "hedge", "pond"];
    let area = 0;
    for (let i = 0; i < 400 && (area < 172 || half.length < 6); i++) {
      const k = area < 172 ? K[Math.floor(R() * 7)] : K[7 + Math.floor(R() * 3)], s = {wood: [8, 7], ruin: [6, 5], bld: [7, 5], twr: [5, 5], hill: [7, 6], rock: [3, 3], wall: [5, 0.5], hedge: [5, 0.5], pond: [4, 3]}[k], t = R() < 0.5 ? s : [s[1], s[0]], w = t[0], h = t[1], x = 1 + w / 2 + R() * (34 - w), y = 5.6 + h / 2 + R() * (12.2 - h);
      if (half.concat(half.map(f => [f[0], 36 - f[1], 36 - f[2], f[3], f[4]]), [["", 36 - x, 36 - y, w, h]]).some(f => Math.abs(f[1] - x) < (f[3] + w) / 2 + 0.9 && Math.abs(f[2] - y) < (f[4] + h) / 2 + 0.9)) continue;
      if ([[18, 18], [6, 14], [30, 22]].some(o => [o, [36 - o[0], 36 - o[1]]].some(q => Math.abs(q[0] - x) < w / 2 + 1.8 && Math.abs(q[1] - y) < h / 2 + 1.8))) continue;
      half.push([k, x, y, w, h, 0]); area += w * h * (["wood", "hill", "pond"].includes(k) ? 0.785 : 1);
    }
  } else half = (VP_MAPS[kind] || VP_MAPS.v)[1];
  half.forEach(f => { T.push(f); T.push([f[0], 36 - f[1], 36 - f[2], f[3], f[4], f[5]]); });
  let out = T.map(f => { const p = vpTerPoly(f, R).map(q => [+q[0].toFixed(2), +q[1].toFixed(2)]); return {k: f[0], p, x: f[1], y: f[2], w: f[3], l: f[4], d: f[5] || 0}; });
  if (scn === 2) out = out.filter(f => !["imp", "obs", "dif", "hill"].includes(VP_TER[f.k].t) || (Math.max(...f.p.map(p => p[1])) < 15.6 || Math.min(...f.p.map(p => p[1])) > 20.4));
  return out;
}
const VP_BB = new WeakMap();
function vpBB(f) { let b = VP_BB.get(f); if (!b) { const X = f.p.map(p => p[0]), Y = f.p.map(p => p[1]); b = [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; VP_BB.set(f, b); } return b; }

function vpC(u, x, y, a) {
  x = x == null ? u.x : x; y = y == null ? u.y : y; a = a == null ? u.a : a;
  const fx = Math.cos(a) * u.l / 2, fy = Math.sin(a) * u.l / 2, sx = -Math.sin(a) * u.w / 2, sy = Math.cos(a) * u.w / 2;
  return [[x + fx - sx, y + fy - sy], [x + fx + sx, y + fy + sy], [x - fx + sx, y - fy + sy], [x - fx - sx, y - fy - sy]];
}
const vpHyp = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const vpBig = u => Math.hypot(u.w, u.l) / 2;
function vpD(a, b) {
  const h = vpHyp(a, b);
  if (h > 14) return Math.max(0, h - a.r - b.r);
  return apPolyD(vpC(a), vpC(b));
}
function vpDAt(a, x, y, an, b) { return apPolyD(vpC(a, x, y, an), vpC(b)); }
function vpRectD(px, py, u) {
  const dx = px - u.x, dy = py - u.y, f = Math.abs(dx * Math.cos(u.a) + dy * Math.sin(u.a)) - u.l / 2, s = Math.abs(-dx * Math.sin(u.a) + dy * Math.cos(u.a)) - u.w / 2;
  return Math.hypot(Math.max(0, f), Math.max(0, s));
}
const vpTouch = (a, b) => a.ov.includes(b.id) || b.ov.includes(a.id) || (vpHyp(a, b) < vpBig(a) + vpBig(b) + 0.15 && vpD(a, b) < 0.09);
const vpEng = u => u.kd && 0 ? [] : vpFoes(u).filter(v => !v.kd && vpTouch(u, v));
const vpIn = (a, b, r) => vpHyp(a, b) < r + vpBig(a) + vpBig(b) && vpD(a, b) <= r + 1e-6;
const vpFwd = (u, x, y, a) => (x - u.x) * Math.cos(a == null ? u.a : a) + (y - u.y) * Math.sin(a == null ? u.a : a);
function vpRear(a, t, C) { return t.wag ? false : (C || vpC(a)).every(p => vpFwd(t, p[0], p[1]) < -t.l / 2 + 0.02); }
function vpFront(u, t, x, y, an) {
  const c = Math.cos(an), s = Math.sin(an);
  return vpC(t).some(p => (p[0] - x) * c + (p[1] - y) * s > -u.l / 2 + 0.02);
}
function vpElev(x, y) { for (const f of VP.g.T) if (f.k === "hill" && apInPoly([x, y], f.p)) return 2; return 0; }
const vpHgt = u => u.kd ? Math.floor(u.h / 2) : u.h;
const vpInTer = (x, y, t) => VP.g.T.find(f => VP_TER[f.k].t === t && apInPoly([x, y], f.p));
function vpDirty() { VP.memo.clear(); }

function vpSegIn(a, b, P) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.ceil(L / 0.5));
  let k = 0;
  for (let i = 0; i <= n; i++) if (apInPoly([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n], P)) k++;
  return k / (n + 1) * L;
}
function vpLos(a, t, x, y, an, o) {
  x = x == null ? a.x : x; y = y == null ? a.y : y; an = an == null ? a.a : an;
  const key = `L${a.id}|${t.id}|${x.toFixed(2)},${y.toFixed(2)},${an.toFixed(2)}|${o && o.ogre ? 1 : 0}`, m = VP.memo.get(key);
  if (m != null) return m;
  const v = vpLos0(a, t, x, y, an, o);
  VP.memo.set(key, v);
  return v;
}
function vpLos0(a, t, x, y, an, o) {
  if (!vpA(a, "All-seeing") && !vpFront(a, t, x, y, an)) return 0;
  const g = VP.g, A = vpC(a, x, y, an), B = vpC(t), hA = vpHgt(a) + vpElev(x, y), hT = vpHgt(t) + vpElev(t.x, t.y), bl = [], cx = t.x - x, cy = t.y - y, L = Math.hypot(cx, cy) || 1, R0 = Math.max(vpBig(a), vpBig(t)) + 0.1;
  const near = (px, py, r) => { const k = Math.max(0, Math.min(1, ((px - x) * cx + (py - y) * cy) / (L * L))); return Math.hypot(px - x - cx * k, py - y - cy * k) < r + R0; };
  let cap = 2;
  g.units.forEach(v => {
    if (v === a || v === t || v.dead || v.x == null || !near(v.x, v.y, vpBig(v))) return;
    if (o && o.ogre && v.side === a.side && v.races.includes("Ogre")) return;
    const h = vpHgt(v) + vpElev(v.x, v.y), P = vpC(v);
    bl.push({P, s: h >= hT && !(hA > h && apPolyD(A, P) <= 3) ? 0 : 1});
  });
  g.T.forEach(f => {
    const k = VP_TER[f.k], b = vpBB(f);
    if (k.t === "hill" || !k.h || !near((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, Math.hypot(b[2] - b[0], b[3] - b[1]) / 2)) return;
    if (k.t === "dif") {
      if (B.some(p => apInPoly(p, f.p)) || apInPoly([t.x, t.y], f.p)) cap = 1;
      if (k.h >= hT) bl.push({P: f.p, d: 1, a: apInPoly([x, y], f.p)});
      return;
    }
    if (k.t === "obs" && hA > k.h && apPolyD(A, f.p) < 0.2) return;
    bl.push({P: f.p, s: k.h >= hT && !(hA > k.h && apPolyD(A, f.p) <= 3) ? 0 : 1});
  });
  if (!bl.length) return cap;
  const F = A.concat([[x, y]]), tt = B.map(p => [t.x + (p[0] - t.x) * 0.94, t.y + (p[1] - t.y) * 0.94]).concat([[t.x, t.y]]);
  bl.forEach(b => { b.bb = apBB(b.P); });
  let any = 0;
  for (const p of F) {
    let all = 2, one = 0;
    for (const q of tt) {
      let s = 2;
      for (const b of bl) {
        if (s && apSegPoly(p, q, b.P, b.bb)) {
          if (b.d) { const len = vpSegIn(p, q, b.P); if (len > 3) s = 0; else if (len > 0.1 && !b.a) s = Math.min(s, 1); }
          else s = Math.min(s, b.s);
        }
      }
      if (s) one = 1;
      all = Math.min(all, s);
    }
    if (all === 2) return cap;
    if (one) any = 1;
  }
  return any;
}

function vpMask(r) {
  const g = VP.g, key = Math.round(r * 20) + "|" + (g.tk = g.tk || pcHash(JSON.stringify(g.T)));
  let M = VP.masks.get(key);
  if (M) return M;
  const N = VP_N, imp = new Uint8Array(N * N), dif = new Uint8Array(N * N), wal = new Uint8Array(N * N), q = r * 0.92;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = i / VP_Q, y = j / VP_Q, k = j * N + i;
    if (x < q || y < q || x > VP_W - q || y > VP_W - q) imp[k] = 1;
  }
  g.T.forEach(f => {
    const t = VP_TER[f.k].t, b = vpBB(f), e = t === "imp" ? q : t === "obs" ? 0.3 : 0;
    if (t === "hill") return;
    for (let j = Math.max(0, Math.floor((b[1] - e) * VP_Q)); j <= Math.min(N - 1, Math.ceil((b[3] + e) * VP_Q)); j++) for (let i = Math.max(0, Math.floor((b[0] - e) * VP_Q)); i <= Math.min(N - 1, Math.ceil((b[2] + e) * VP_Q)); i++) {
      const p = [i / VP_Q, j / VP_Q], k = j * N + i;
      const inn = apInPoly(p, f.p) || (e > 0 && f.p.some((v, z) => apSegD(p, v, f.p[(z + 1) % f.p.length]) < e));
      if (inn) (t === "imp" ? imp : t === "obs" ? wal : dif)[k] = 1;
    }
  });
  M = {imp, dif, wal};
  if (VP.masks.size > 40) VP.masks.clear();
  VP.masks.set(key, M);
  return M;
}
const VP_NB = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1], [2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [1, -2], [-1, 2], [-1, -2]].map(([a, b]) => [a, b, Math.hypot(a, b) / VP_Q]);
const vpFlies = u => u.fly || u.eff.fly;
const vpPathf = u => u.path || u.eff.path || vpFlies(u);
function vpSp(u) {
  let s = u.sp + (u.eff.sp || 0);
  if (u.eff.sp10) s = Math.max(s, Math.min(10, s + 2));
  return Math.max(0, u.eff.pin ? 0 : s);
}
function vpField(u, bud, ign) {
  const key = `F${u.id}|${bud}|${(ign || []).join()}`, had = VP.memo.get(key);
  if (had) return had;
  const g = VP.g, N = VP_N, M = vpMask(u.r), c = new Float32Array(N * N).fill(1e9), hz = new Uint8Array(N * N), par = new Int32Array(N * N).fill(-1), blk = new Uint8Array(M.imp), fly = vpFlies(u), pf = vpPathf(u);
  const F = {c, hz, par, blk, dif: pf ? null : M.dif, wal: M.wal, bud, x: u.x, y: u.y, fly, u};
  VP.memo.set(key, F);
  const i0 = Math.max(0, Math.floor((u.x - bud) * VP_Q)), i1 = Math.min(N - 1, Math.ceil((u.x + bud) * VP_Q)), j0 = Math.max(0, Math.floor((u.y - bud) * VP_Q)), j1 = Math.min(N - 1, Math.ceil((u.y + bud) * VP_Q));
  if (fly) { for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = Math.hypot(i / VP_Q - u.x, j / VP_Q - u.y); if (d <= bud) c[j * N + i] = d; } return F; }
  g.units.forEach(v => {
    if (v === u || v.dead || v.x == null) return;
    const e = v.side !== u.side && !(ign && ign.includes(v.id)), dn = vpRectD(u.x, u.y, v), pad = e && dn > u.r + 0.98 ? u.r + 0.97 : u.r * 0.9, R = pad + vpBig(v);
    if (vpHyp(u, v) > bud + R + 1) return;
    for (let j = Math.max(0, Math.floor((v.y - R) * VP_Q)); j <= Math.min(N - 1, Math.ceil((v.y + R) * VP_Q)); j++) for (let i = Math.max(0, Math.floor((v.x - R) * VP_Q)); i <= Math.min(N - 1, Math.ceil((v.x + R) * VP_Q)); i++) {
      const d = vpRectD(i / VP_Q, j / VP_Q, v);
      if (d < pad && !(d >= dn - 0.05 && dn < pad)) blk[j * N + i] = 1;
    }
  });
  const K = 16, nb = Math.ceil(bud * K) + 2, Q = Array.from({length: nb}, () => null);
  const put = (k, v, h, p) => { if (v < c[k] - 1e-4 && v <= bud + 1e-6) { c[k] = v; hz[k] = h; par[k] = p; const b = Math.floor(v * K); (Q[b] || (Q[b] = [])).push(k); } };
  const si = Math.round(u.x * VP_Q), sj = Math.round(u.y * VP_Q);
  for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
    const a = si + i, b = sj + j;
    if (a < 0 || b < 0 || a >= N || b >= N) continue;
    const k = b * N + a, d = Math.hypot(a / VP_Q - u.x, b / VP_Q - u.y);
    if (blk[k]) continue;
    if (Math.abs(i) < 2 && Math.abs(j) < 2) put(k, d * (F.dif && F.dif[k] ? 2 : 1) + (M.wal[k] ? 2 : 0), (F.dif && F.dif[k]) || M.wal[k] ? 1 : 0, -1);
    else if (vpStr(F, u.x, u.y, a / VP_Q, b / VP_Q)) put(k, d, 0, -1);
  }
  for (let b = 0; b < nb; b++) {
    const L = Q[b];
    if (!L) continue;
    for (let q = 0; q < L.length; q++) {
      const k = L[q], v = c[k];
      if (Math.floor(v * K) !== b) continue;
      const i = k % N, j = (k - i) / N;
      for (const [di, dj, dl] of VP_NB) {
        const a = i + di, e = j + dj;
        if (a < 0 || e < 0 || a >= N || e >= N) continue;
        const m = e * N + a;
        if (blk[m]) continue;
        if (dl > 0.8 && (blk[(j + Math.sign(dj)) * N + i + Math.sign(di)])) continue;
        const df = F.dif && (F.dif[m] || F.dif[k]), w = M.wal[m] && !M.wal[k];
        put(m, v + dl * (df ? 2 : 1) + (w ? 2 : 0), hz[k] | (df || w ? 1 : 0), k);
      }
    }
  }
  return F;
}
function vpStr(F, x0, y0, x1, y1) {
  const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(L / 0.3)), N = VP_N;
  for (let i = 1; i <= n; i++) {
    const k = Math.round((y0 + (y1 - y0) * i / n) * VP_Q) * N + Math.round((x0 + (x1 - x0) * i / n) * VP_Q);
    if (F.blk[k] || (F.dif && F.dif[k]) || F.wal[k]) return false;
  }
  return true;
}
function vpCostAt(F, x, y) {
  const d = Math.hypot(x - F.x, y - F.y);
  if (F.fly || d < 0.3 || vpStr(F, F.x, F.y, x, y)) return d;
  let b = 1e9;
  const i = Math.floor(x * VP_Q), j = Math.floor(y * VP_Q);
  for (let p = 0; p < 2; p++) for (let q = 0; q < 2; q++) { const a = i + p, e = j + q; if (a < VP_N && e < VP_N) b = Math.min(b, F.c[e * VP_N + a] + Math.hypot(a / VP_Q - x, e / VP_Q - y)); }
  return b;
}
function vpWay(F, x, y) {
  if (F.fly || vpStr(F, F.x, F.y, x, y)) return [[F.x, F.y], [x, y]];
  let k = -1, b = 1e9;
  const i = Math.round(x * VP_Q), j = Math.round(y * VP_Q);
  for (let p = -5; p <= 5; p++) for (let q = -5; q <= 5; q++) { const a = i + p, e = j + q; if (a < 0 || e < 0 || a >= VP_N || e >= VP_N) continue; const m = e * VP_N + a, v = F.c[m] + Math.hypot(a / VP_Q - x, e / VP_Q - y) * 1.02; if (v < b) { b = v; k = m; } }
  const P = [[x, y]];
  while (k >= 0) { P.unshift([(k % VP_N) / VP_Q, Math.floor(k / VP_N) / VP_Q]); k = F.par[k]; }
  P.unshift([F.x, F.y]);
  return P.filter((p, z) => !z || z === P.length - 1 || z % 3 === 0);
}
function vpFits(u, x, y, a, o) {
  const g = VP.g, C = vpC(u, x, y, a), eng = o && o.eng;
  if (C.some(p => p[0] < -0.01 || p[1] < -0.01 || p[0] > VP_W + 0.01 || p[1] > VP_W + 0.01)) return false;
  for (const f of g.T) {
    const t = VP_TER[f.k].t;
    if (t !== "imp" && t !== "obs") continue;
    const b = vpBB(f);
    if (x + 1.5 < b[0] || x - 1.5 > b[2] || y + 1.5 < b[1] || y - 1.5 > b[3]) continue;
    if (apOverlap(C, f.p, -0.03)) return false;
  }
  for (const v of g.units) {
    if (v === u || v.dead || v.x == null) continue;
    const h = Math.hypot(v.x - x, v.y - y), R = vpBig(u) + vpBig(v);
    if (h > R + 1.05) continue;
    const e = v.side !== u.side;
    if (h < R && apOverlap(C, vpC(v), -0.03)) return false;
    if (e && !eng && !(o && o.near && o.near.includes(v.id)) && apPolyD(C, vpC(v)) < 0.97) return false;
  }
  return true;
}
function vpNearFit(u, x, y, a, o, F, bud) {
  const ok = (p, q, b) => vpFits(u, p, q, b, o) && (!F || vpCostAt(F, p, q) <= bud + 0.02);
  if (ok(x, y, a)) return {x, y, a};
  for (const b of [0.4, -0.4, 0.8, -0.8]) if (ok(x, y, a + b)) return {x, y, a: a + b};
  for (let r = 0.25; r <= 1.3; r += 0.25) for (let i = 0; i < 12; i++) { const p = x + Math.cos(i * Math.PI / 6) * r, q = y + Math.sin(i * Math.PI / 6) * r; if (ok(p, q, a)) return {x: p, y: q, a}; }
  return null;
}
function vpSpots(u, t) {
  const key = `S${u.id}|${t.id}`, had = VP.memo.get(key);
  if (had) return had;
  const L = [], T = VP.g.T;
  for (let k = 0; k < 4; k++) {
    const an = t.a + k * Math.PI / 2, n = [Math.cos(an), Math.sin(an)], tx = [-n[1], n[0]], hT = (k % 2 ? t.w : t.l) / 2, wT = (k % 2 ? t.l : t.w) / 2, d = hT + u.l / 2 + 0.03, mx = wT + u.w / 2 - 0.35;
    let got = 0;
    for (let o = 0; o <= mx + 0.01 && got < 2; o += 0.3) for (const s of o ? [1, -1] : [1]) {
      const x = t.x + n[0] * d + tx[0] * o * s, y = t.y + n[1] * d + tx[1] * o * s, a = Math.atan2(-n[1], -n[0]);
      if (vpFits(u, x, y, a, {eng: 1})) { L.push({x, y, a, n, k}); got++; }
    }
  }
  T.forEach(f => {
    if (VP_TER[f.k].t !== "obs" || VP_TER[f.k].h > u.h || vpHyp(t, f) > 7) return;
    if (apPolyD(vpC(t), f.p) > 2) return;
    const an = f.d * Math.PI / 180 + (f.w >= f.l ? Math.PI / 2 : 0), th = Math.min(f.w, f.l) / 2, ln = Math.max(f.w, f.l) / 2, n0 = [Math.cos(an), Math.sin(an)], sg = (t.x - f.x) * n0[0] + (t.y - f.y) * n0[1] > 0 ? -1 : 1, n = [n0[0] * sg, n0[1] * sg], ax = [-n[1], n[0]], al = Math.max(-ln, Math.min(ln, (t.x - f.x) * ax[0] + (t.y - f.y) * ax[1]));
    for (const o of [0, 0.4, -0.4, 0.7, -0.7]) {
      const x = f.x + ax[0] * (al + o) + n[0] * (th + u.l / 2 + 0.03), y = f.y + ax[1] * (al + o) + n[1] * (th + u.l / 2 + 0.03), a = Math.atan2(-n[1], -n[0]);
      if (vpFits(u, x, y, a, {eng: 1})) { L.push({x, y, a, n, k: 4, ov: 1}); break; }
    }
  });
  VP.memo.set(key, L);
  return L;
}
function vpSegModels(u, x0, y0, x1, y1, skip) {
  const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(L / 0.3)), M = vpMask(u.r);
  for (let i = 1; i < n; i++) {
    const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
    if (M.imp[Math.round(y * VP_Q) * VP_N + Math.round(x * VP_Q)]) return false;
    for (const v of VP.g.units) if (v !== u && v !== skip && !v.dead && v.x != null && Math.abs(v.x - x) < 2.5 && Math.abs(v.y - y) < 2.5 && vpRectD(x, y, v) < u.r * 0.85) return false;
  }
  return true;
}
function vpGoTo(u, t, max, ign) {
  const key = `G${u.id}|${t.id}|${max}|${(ign || []).join()}`, had = VP.memo.get(key);
  if (had !== undefined) return had;
  let best = null;
  const fly = vpFlies(u), N = VP_N;
  if (vpHyp(u, t) - vpBig(t) - u.l / 2 - 0.4 <= max) {
    const F = vpField(u, Math.max(max, 1), ign), M = vpMask(u.r), pf = vpPathf(u);
    for (const s of vpSpots(u, t)) {
      const d0 = Math.hypot(s.x - u.x, s.y - u.y);
      if (d0 > max + 0.01) continue;
      const wl = s.ov ? 0 : null, dfz = !pf && vpInTer(s.x, s.y, "dif") ? 1 : 0;
      const outer = (x, y) => (x - s.x) * s.n[0] + (y - s.y) * s.n[1] > -u.l / 2 - 0.6;
      let c = 1e9, hz = 0;
      if (fly) { c = d0; hz = vpInTer(s.x, s.y, "dif") && !u.path && !u.eff.path ? 1 : 0; }
      else {
        if (outer(u.x, u.y) && vpSegModels(u, u.x, u.y, s.x, s.y, t)) {
          let len = 0, wall = 0, df = 0;
          const n = Math.max(1, Math.ceil(d0 / 0.25));
          let pw = 0;
          for (let i = 1; i <= n; i++) { const k = Math.round((u.y + (s.y - u.y) * i / n) * VP_Q) * N + Math.round((u.x + (s.x - u.x) * i / n) * VP_Q), q = !pf && M.dif[k], w = M.wal[k]; len += d0 / n * (q ? 2 : 1); if (q) df = 1; if (w && !pw && i < n - 2) wall++; pw = w; }
          c = len + wall * 2; hz = df || wall ? 1 : 0;
        }
        const si = Math.round(s.x * VP_Q), sj = Math.round(s.y * VP_Q);
        for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) {
          const a = si + i, b = sj + j;
          if (a < 0 || b < 0 || a >= N || b >= N) continue;
          const k = b * N + a, v = F.c[k];
          if (v > max) continue;
          const px = a / VP_Q, py = b / VP_Q, q = v + Math.hypot(px - s.x, py - s.y) * (dfz ? 2 : 1);
          if (q < c - 0.02 && q <= max && outer(px, py) && vpSegModels(u, px, py, s.x, s.y, t)) { c = q; hz = F.hz[k] | dfz; }
        }
      }
      if (s.ov) hz = 1;
      if (c <= max + 1e-6 && (!best || c < best.cost - 0.01)) best = {...s, cost: c, hz: hz ? 1 : 0};
    }
  }
  VP.memo.set(key, best);
  return best;
}
function vpCover(t) {
  return VP.g.T.find(f => VP_TER[f.k].t === "obs" && Math.abs(f.x - t.x) < 6 && Math.abs(f.y - t.y) < 6 && apPolyD(vpC(t), f.p) < 0.6) || null;
}
function vpBehind(a, t) {
  if (!a.ov.includes(t.id) && !t.ov.includes(a.id)) return false;
  return true;
}

function vpNew(pl, ol, o) {
  const scn = +o.scn || 1, seed = o.seed != null ? o.seed : crypto.getRandomValues(new Uint32Array(1))[0];
  const g = VP.g = {v: 1, rs: seed >>> 0, scn, names: [pl.name, ol.name], fac: [pl.faction, ol.faction], units: vpMake(pl, 0).concat(vpMake(ol, 1)), T: vpTerrain(o.ter || "v", scn, seed), obj: [], phase: "roll", round: 0, side: 0, first: 0, log: [], vp: [0, 0], pw: [0, 0], start: [0, 0], act: null, ta: 0, fin: null, stop: [0, 0], over: null, pnp: o.pnp || null, dif: o.dif || "n", err: [0, (SK_DIF[o.dif] || SK_DIF.n)[1]], ai: [1, (SK_DIF[o.dif] || SK_DIF.n)[3]], eSeed: seed, n: 0, maxR: 5, zone: [[32, 36], [0, 4]], brk: [0, 0], lost: [0, 0], eff: [{}, {}], att: null, extra: 0};
  if (scn === 1) g.obj = [{x: 18, y: 18, v: 3, n: "The centre"}, {x: 6, y: 14, v: 2, n: "The left marker"}, {x: 30, y: 22, v: 2, n: "The right marker"}];
  Object.assign(VP, {view: null, meas: null, sel: null, mode: null, to: null, tgt: null, rq: [], notes: [], fx: null, ask: null, gen: null, add: 0, tog: [], ab: []});
  vpDirty();
  return g;
}
function vpLog(t, side) { const g = VP.g; if (VP.fast && !PNP.rep) return; g.log.push({r: g.round, s: side == null ? -1 : side, t: pcNar(g, t)}); if (g.log.length > 400) g.log.splice(0, g.log.length - 400); }
function vpNote(t, side, i) { if (VP.fast) return; VP.notes.push({t: pcNar(VP.g, t), s: side, i: i || "", at: Date.now()}); }
function vpSave() { if (VP.nosave || !VP.g) return; try { localStorage.setItem(VP_LS, JSON.stringify(VP.g)); } catch (e) {} }
function vpLoadSaved() { try { const g = JSON.parse(localStorage.getItem(VP_LS) || "null"); return g && g.v === 1 && g.units ? g : null; } catch (e) { return null; } }
const vpD8 = (v, side, ok) => ({kind: "d8", face: R3.geo.d8vals ? R3.geo.d8vals.indexOf(v) : v - 1, v, hit: !!ok, dim: ok === false, col: SK_DCOL[side]});
function vpQ(lab, mk, o) { if (!VP.fast) VP.rq.push({lab, mk, ...(o || {})}); }
function vpRS(lab, S, side, pr) {
  const r = vgRollSet(S, vpRoll);
  if (!VP.fast) r.st.forEach((s, i) => { if (s.vals.length) vpQ(i ? `${lab}: ${s.t}` : `${lab}: ${S.n} ${S.n === 1 ? "die" : "dice"}, ${S.need}+`, () => s.vals.slice().sort((a, b) => b - a).map(v => vpD8(v, side, r.ok(v))), {pr}); });
  return r;
}
function vpOne(lab, need, side, pr) { const v = vpRoll(8), ok = v !== 1 && (v === 8 || v >= need); vpQ(`${lab}: ${Math.min(8, need)}+`, () => [vpD8(v, side, ok)], {pr}); return {v, ok}; }
function* vpDice(title, sub) { yield {k: "dice", title, sub}; }

function vpRun(v) {
  pcClockStop(VP.g);
  for (;;) {
    if (!VP.gen) return;
    if (VP.budget && Date.now() > VP.budget) { VP.pend = {v}; return; }
    const r = VP.gen.next(v);
    v = undefined;
    if (r.done) { VP.gen = null; VP.ask = null; vpSave(); vpRender(); return; }
    const y = r.value;
    if (y.k === "ask") {
      if (vpAI(y.side)) { v = typeof y.ai === "function" ? y.ai() : y.ai; continue; }
      VP.ask = y; VP.to = null; VP.tgt = null; if (y.unit) VP.sel = y.unit; vpSeat(y.side, y); vpRender(); return;
    }
    if (y.k === "turn") {
      if (vpAI(VP.g.side)) {
        if (VP.fast) { v = vpAIPick(); continue; }
        clearTimeout(VP.timer); vpRender();
        VP.timer = setTimeout(() => { if (VP.gen) vpRun(vpAIPick()); }, 30); return;
      }
      vpSeat(VP.g.side, y);
      Object.assign(VP, {ask: y, more: 0, mode: null, to: null, tgt: null, opt: null, add: 0, ab: [], way: VP.g.act && VP.g.side === vpMe() ? null : VP.way}); if (VP.g.act) VP.sel = VP.g.act.id; else if (VP.sel && !vpMayAct(vpU(VP.sel))) { VP.sel = null; vpZoomOff(); } vpSave(); vpRender(); return;
    }
    if (y.k === "dep") { vpSeat(y.side, y); VP.ask = y; VP.to = null; const q = vpDepNext(vpMe()); if (!q.includes(vpU(VP.sel))) VP.sel = q[0] ? q[0].id : null; vpSave(); vpRender(); return; }
    if (y.k === "wait") {
      if (VP.fast) continue;
      vpRender(); clearTimeout(VP.timer); VP.timer = setTimeout(() => vpRun(), y.ms); return;
    }
    if (y.k === "dice") {
      const rq = VP.rq.slice(); VP.rq = [];
      if (VP.fast || !rq.length) continue;
      if (!VP.show) { vpRender(); clearTimeout(VP.timer); VP.timer = setTimeout(() => vpRun(), 450); return; }
      vpRender();
      let gone = false;
      const go = () => { if (gone) return; gone = true; VP.fx = null; vpRun(); }, n = VP.g.n;
      const pics = pcSides(rq, id => { const u = VP.g.units.find(q => q.id === id); return u && {img: u.img, side: u.side, lbl: u.lb, nm: u.n, cls: "pc-t"}; });
      if (!pcDice(() => rq.map((q, i) => ({label: q.lab, dice: q.mk(), who: q.who, res: q.res, pics: pics[i]})).filter(q => q.dice.length), `<b>${esc(y.title || "Dice")}</b><small>${esc(y.sub || "")}</small>`, null, () => { if (VP.g && VP.g.n === n) go(); }, "vg")) { clearTimeout(VP.timer); VP.timer = setTimeout(go, 450); }
      return;
    }
  }
}
function vpSeat(s, y) {
  const g = VP.g, turn = y.k === "turn";
  pcSeat(g, s, {why: turn ? "Your Turn." : y.k === "dep" ? "Deploy your side." : "You have a choice to make.", key: turn ? `${g.round}|${g.tn || 0}` : null, ask: y.k === "dep" ? "dep" : null, act: g.act, up: n => vpTimeUp(y, n)});
}
function vpTimeUp(y, n) {
  const g = VP.g;
  if (VP.ask !== y) return;
  VP.sel = null; vpZoomOff();
  if (y.k === "dep") { vpAnswer({all: 1}); return; }
  if (y.k !== "turn") { vpAnswer(typeof y.ai === "function" ? y.ai() : y.ai); return; }
  const u = g.act ? vpU(g.act.id) : vpUndone(g.side)[0];
  vpAnswer(n > 3 ? vpAIPick() : !g.act && g.ta ? {k: "next"} : !u ? {k: "finish"} : {k: "end", id: u.id});
}
function vpAnswer(v) { if (!VP.ask) return; v = pcNetOut(VP, v); Object.assign(VP, {ask: null, mode: null, to: null, tgt: null, ab: [], add: 0}); vpRun(v); }
function vpPump(ms) { VP.budget = Date.now() + ms; const p = VP.pend; VP.pend = null; vpRun(p ? p.v : undefined); VP.budget = 0; return !!VP.gen; }
function vpGo() { clearTimeout(VP.timer); VP.gen = vpMain(); VP.pend = null; vpRun(); }
const vpPace = ms => ({k: "wait", ms});
