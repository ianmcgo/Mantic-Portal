const sspKey = (x, y) => y * SSP.g.B.W + x;
const sspIn = (x, y) => x >= 0 && y >= 0 && x < SSP.g.B.W && y < SSP.g.B.H;
const sspDoor = id => SSP.g.B.doors.find(d => d.id === id);
const sspDoorAt = (x, y) => SSP.g.B.doors.find(d => d.c.some(p => p[0] === x && p[1] === y));
const sspPiece = id => SSP.g.B.sc.find(s => s.id === id && !s.dead);
const sspShown = z => !!SSP.g.rev[z];
const sspDoorOn = d => d.z.some(sspShown);
const sspRel = u => u.side === SSP.g.me ? 0 : 1;
function sspCells(u, x, y) { x = x == null ? u.x : x; y = y == null ? u.y : y; return u.big ? [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]] : [[x, y]]; }
function sspMid(u) { return u.big ? [u.x + 1, u.y + 1] : [u.x + 0.5, u.y + 0.5]; }
function sspWallOK(x, y, p, q) {
  const g = SSP.g, B = g.B;
  if (!sspIn(p, q) || !sspIn(x, y)) return false;
  const i = sspKey(x, y), j = sspKey(p, q);
  if (!B.c[i] || !B.c[j]) return false;
  if (x !== p && y !== q) return (sspWallOK(x, y, p, y) && sspWallOK(p, y, p, q)) || (sspWallOK(x, y, x, q) && sspWallOK(x, q, p, q));
  const a = B.c[i] === 2 && sspDoorAt(x, y), b = B.c[j] === 2 && sspDoorAt(p, q);
  if ((a && !a.open) || (b && !b.open)) return false;
  if (a && b) return a === b;
  if (a || b) { const d = a || b; return d.ax === "h" ? y === q : x === p; }
  return B.zone[i] === B.zone[j] && !B.we[Math.min(i, j) + "|" + Math.max(i, j)];
}
const sspAdjC = (x, y, p, q) => Math.max(Math.abs(x - p), Math.abs(y - q)) === 1 && sspMemo(`w${x},${y},${p},${q}`, () => sspWallOK(x, y, p, q));
function sspOcc() {
  return sspMemo("occ", () => {
    const M = new Map(), g = SSP.g;
    g.units.forEach(u => { if (sspOn(u)) sspCells(u).forEach(([x, y]) => M.set(sspKey(x, y), {u})); });
    g.B.sc.forEach(s => { if (!s.dead && !s.off) s.c.forEach(([x, y]) => M.set(sspKey(x, y), {s})); });
    return M;
  });
}
const sspAdj = (a, b) => sspCells(a).some(p => sspCells(b).some(q => sspAdjC(p[0], p[1], q[0], q[1])));
const sspDot = (f, x, y) => SSP_D[f][0] * x + SSP_D[f][1] * y;
function sspArc(e, x, y, f, ex, ey) {
  if (e.k === "dep") return false;
  f = f == null ? e.f : f;
  const C = sspCells(e, ex, ey);
  if (!C.some(p => sspAdjC(p[0], p[1], x, y))) return false;
  return !!e.all || C.some(p => sspDot(f, x - p[0], y - p[1]) >= 0);
}
const sspArcU = (e, t, f) => sspCells(t).some(p => sspArc(e, p[0], p[1], f));
const sspFoes = u => SSP.g.units.filter(v => v.side !== u.side && sspLive(v) && sspSeenZ(v));
const sspPals = u => SSP.g.units.filter(v => v.side === u.side && v !== u && sspLive(v) && v.k !== "dep");
function sspZoneOf(x, y) { const k = sspKey(x, y); if (SSP.g.B.c[k] === 2) return -2; return SSP.g.B.zone[k]; }
function sspSeenZ(u) { const z = sspZoneOf(u.x, u.y); return z === -2 || sspShown(z); }
const sspThreat = u => sspFoes(u).filter(e => sspArcU(e, u));
const sspBehind = (a, t, x, y) => { if (t.k === "dep" || t.all) return false; const m = Math.min(...sspCells(t).map(p => sspDot(t.f, p[0], p[1]))); return sspCells(a, x, y).every(p => sspDot(t.f, p[0], p[1]) < m); };
const sspInj = u => u.hp && u.wd >= u.hp.g;
const sspMaxH = u => u.hp ? u.hp.g + u.hp.r : u.H;
const sspShM = u => (u.hp ? u.hp.b : 0) + (sspHas(u, "shield") ? 1 : 0);
const sspDarkAt = (x, y) => SSP.g.dark.some(d => Math.max(Math.abs(d[0] - x), Math.abs(d[1] - y)) <= 3);
const sspNight = u => !!u.nv || sspHas(u, "visor");
const sspRg = (x, y, p, q) => Math.hypot(Math.max(0, Math.abs(p - x) - 0.5), Math.max(0, Math.abs(q - y) - 0.5));

function sspFit(u, x, y, o) {
  const O = sspOcc(), B = SSP.g.B;
  return sspCells(u, x, y).every(([a, b]) => {
    if (!sspIn(a, b)) return false;
    const k = sspKey(a, b);
    if (!B.c[k]) return false;
    if (B.c[k] === 2 && !(sspDoorAt(a, b) || {}).open) return false;
    if (B.c[k] === 1 && !sspShown(B.zone[k]) && u.side === 0) return false;
    if (u.side === 0 && SSP.g.re.some(r => r.x === a && r.y === b)) return false;
    const z = O.get(k);
    if (!z || z.u === u) return true;
    if (o && o.over && u.grav) return z.s ? !SSP_SC[z.s.k].tall : z.u.side === u.side;
    return !!(o && o.free && z.u);
  });
}
function sspStepOK(u, x, y, p, q, o) {
  if (u.big) { if (x !== p && y !== q) return false; if (!sspCells(u, x, y).every(([a, b]) => sspWallOK(a, b, a + p - x, b + q - y))) return false; return sspFit(u, p, q, o); }
  if (!sspAdjC(x, y, p, q) || !sspFit(u, p, q, o)) return false;
  if (x !== p && y !== q) return (sspWallOK(x, y, p, y) && sspFit(u, p, y, o)) || (sspWallOK(x, y, x, q) && sspFit(u, x, q, o));
  return true;
}
const sspTouchW = (x, y) => SSP_D.some(([a, b]) => !sspIn(x + a, y + b) || !sspWallOK(x, y, x + a, y + b) || (sspOcc().get(sspKey(x + a, y + b)) || {}).s);
function sspField(u, mv, o) {
  o = o || {};
  return sspMemo(`F${u.id}|${mv}|${o.brk ? 1 : 0}${o.free ? 1 : 0}${o.noarc ? 1 : 0}|${o.x},${o.y}`, () => {
    const x0 = o.x == null ? u.x : o.x, y0 = o.y == null ? u.y : o.y, R = new Map(), best = new Map(), E = o.noarc ? [] : sspFoes(u).filter(e => e.k !== "dep"), nv = sspNight(u), arc = (x, y) => E.some(e => sspCells(u, x, y).some(p => sspArc(e, p[0], p[1]))), arcM = new Map(), ar = (x, y) => { const k = sspKey(x, y); if (!arcM.has(k)) arcM.set(k, arc(x, y)); return arcM.get(k); };
    const dk = (x, y) => !nv && SSP.g.dark.length && sspDarkAt(x, y), Q = [], put = (x, y, d, c, p) => { const k = sspKey(x, y) * 5 + d; if (R.has(k)) return; const n = {x, y, d, c, p, stop: c > 0 && ar(x, y)}; R.set(k, n); Q.push(n); const b = best.get(sspKey(x, y)); if (!b || b.c > c) best.set(sspKey(x, y), n); };
    if (dk(x0, y0)) (sspTouchW(x0, y0) ? [0, 1, 2, 3] : [u.f]).forEach(d => put(x0, y0, d, 0, null)); else put(x0, y0, 4, 0, null);
    for (let i = 0; i < Q.length; i++) {
      const n = Q[i];
      if (n.stop || n.c >= mv) continue;
      for (const [a, b] of n.d < 4 ? [SSP_D[n.d]] : SSP_N8) {
        const x = n.x + a, y = n.y + b;
        if (!sspStepOK(u, n.x, n.y, x, y, {over: u.grav, free: o.free})) continue;
        if (o.brk && !n.p && ar(x, y)) continue;
        if (dk(x, y)) { if (n.d < 4) put(x, y, n.d, n.c + 1, n); else if (a && b) [a > 0 ? 1 : 3, b > 0 ? 2 : 0].forEach(d => put(x, y, d, n.c + 1, n)); else put(x, y, SSP_D.findIndex(d => d[0] === a && d[1] === b), n.c + 1, n); }
        else put(x, y, 4, n.c + 1, n);
      }
    }
    if (u.grav || o.free) best.forEach((n, k) => { if (n.c && !sspFit(u, n.x, n.y)) best.delete(k); });
    return best;
  });
}
function sspWay(n) { const P = []; for (; n; n = n.p) P.unshift([n.x, n.y, n.d]); return P; }
function sspFlow(T, side, o) {
  o = o || {};
  const B = SSP.g.B, D = new Map(), Q = [], O = sspOcc();
  T.forEach(([x, y]) => { const k = sspKey(x, y); if (!D.has(k)) { D.set(k, 0); Q.push([x, y]); } });
  for (let i = 0; i < Q.length; i++) {
    const [x, y] = Q[i], c = D.get(sspKey(x, y));
    for (const [a, b] of SSP_N8) {
      const p = x + a, q = y + b;
      if (!sspIn(p, q) || D.has(sspKey(p, q)) || !B.c[sspKey(p, q)]) continue;
      const z = O.get(sspKey(p, q));
      if (z && z.s) continue;
      if (!sspAdjC(x, y, p, q)) continue;
      if (side === 0 && SSP.g.re.some(r => r.x === p && r.y === q)) continue;
      D.set(sspKey(p, q), c + 1); Q.push([p, q]);
    }
  }
  return D;
}

function sspWalls() {
  return sspMemo("walls", () => {
    const g = SSP.g, B = g.B, L = [];
    for (let y = 0; y < B.H; y++) for (let x = 0; x < B.W; x++) {
      const k = sspKey(x, y);
      if (!B.c[k] || (B.c[k] === 2 && !sspDoorAt(x, y).open)) { L.push([x + 0.03, y + 0.03, x + 0.97, y + 0.97]); continue; }
      if (x + 1 < B.W && B.c[k + 1] && !(B.c[k + 1] === 2 && !sspDoorAt(x + 1, y).open) && !sspWallOK(x, y, x + 1, y)) L.push([x + 0.97, y - 0.02, x + 1.03, y + 1.02]);
      if (y + 1 < B.H && B.c[k + B.W] && !(B.c[k + B.W] === 2 && !sspDoorAt(x, y + 1).open) && !sspWallOK(x, y, x, y + 1)) L.push([x - 0.02, y + 0.97, x + 1.02, y + 1.03]);
    }
    g.B.sc.forEach(s => { if (!s.dead && !s.off && SSP_SC[s.k].tall) s.c.forEach(([x, y]) => L.push([x + 0.04, y + 0.04, x + 0.96, y + 0.96, s.id])); });
    return L;
  });
}
function sspCross(ax, ay, bx, by, r) {
  let t0 = 0, t1 = 1;
  const dx = bx - ax, dy = by - ay;
  for (const [p, q] of [[-dx, ax - r[0]], [dx, r[2] - ax], [-dy, ay - r[1]], [dy, r[3] - ay]]) {
    if (Math.abs(p) < 1e-9) { if (q < 0) return false; continue; }
    const t = q / p;
    if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
  }
  return t1 - t0 > 1e-6;
}
const SSP_PT = (() => { const L = []; for (const a of [0.04, 0.27, 0.5, 0.73, 0.96]) for (const b of [0.04, 0.27, 0.5, 0.73, 0.96]) L.push([a, b]); return L; })();
function sspSee(x, y, tx, ty, skip) {
  return sspMemo(`S${x},${y},${tx},${ty}|${skip.join()}`, () => {
    const ax = x + 0.5, ay = y + 0.5, X0 = Math.min(x, tx) - 0.1, X1 = Math.max(x, tx) + 1.1, Y0 = Math.min(y, ty) - 0.1, Y1 = Math.max(y, ty) + 1.1, near = r => r[2] > X0 && r[0] < X1 && r[3] > Y0 && r[1] < Y1;
    const H = sspWalls().filter(r => near(r) && !(r[4] && skip.includes(r[4])) && !(tx + 0.5 > r[0] && tx + 0.5 < r[2] && ty + 0.5 > r[1] && ty + 0.5 < r[3])), S = [];
    sspOcc().forEach((z, k) => {
      const p = k % SSP.g.B.W, q = (k - p) / SSP.g.B.W;
      if ((p === tx && q === ty) || (p === x && q === y)) return;
      if (z.u ? skip.includes(z.u.id) : SSP_SC[z.s.k].tall || skip.includes(z.s.id)) return;
      const r = [p + 0.04, q + 0.04, p + 0.96, q + 0.96];
      if (!near(r)) return;
      if (z.u && z.u.k !== "dep") H.push(r); else if (Math.max(Math.abs(p - x), Math.abs(q - y)) > 1) S.push(r);
    });
    let any = 0, all = 1;
    for (const [a, b] of SSP_PT) {
      const bx = tx + a, by = ty + b;
      if (H.some(r => sspCross(ax, ay, bx, by, r))) all = 0;
      else { any = 1; if (all && S.some(r => sspCross(ax, ay, bx, by, r))) all = 0; }
      if (any && !all) return 1;
    }
    return any ? 2 : 0;
  });
}

const sspFaces = u => u.all ? [u.f] : !sspNight(u) && sspDarkAt(u.x, u.y) && !sspTouchW(u.x, u.y) ? [u.f] : [u.f, (u.f + 1) % 4, (u.f + 3) % 4, (u.f + 2) % 4];
function sspWps(u) {
  const L = (u.w || []).map((w, i) => ({i, n: w[0], r: w[1], nolos: /Life-Drain|Mind Blast/.test(w[0]), las: /laser/i.test(w[0])}));
  if (sspHas(u, "rifle")) L.push({i: 9, n: "Laser Assault Rifle", r: "Long", las: 1});
  return SSP.g.emp ? L.filter(w => !w.las) : L;
}
function sspTarget(id) {
  if (!id) return null;
  if (id[0] === "c") { const s = sspPiece(id); return s && !s.off ? {...s, sc: 1, side: 1, d: SSP_SC[s.k].d, lb: SSP_SC[s.k].n} : null; }
  if (id[0] === "d") { const d = sspDoor(id.slice(1)); return d && !d.open ? {id, dr: 1, side: 1, door: d, c: d.c, d: 5, lb: `Door ${d.id}`} : null; }
  return sspU(id);
}
const sspTC = t => t.sc || t.dr ? t.c : sspCells(t);
function sspShot(u, w, t, o) {
  o = o || {};
  const x0 = o.x == null ? u.x : o.x, y0 = o.y == null ? u.y : o.y;
  return sspMemo(`H${u.id}|${w.n}|${t.id}|${x0},${y0}|${o.f == null ? "a" + u.f : o.f}`, () => {
    if (w.r === "Template") return null;
    const g = SSP.g, thing = t.sc || t.dr;
    if (thing && (u.side || w.nolos || (t.door && (t.door.exit || t.door.lk > 5)))) return null;
    if (!thing) {
      if (!sspLive(t) || !sspSeenZ(t)) return null;
      if (t.side === 0 && t.k === "merc" && g.burst && sspOn(sspU(g.burst)) && sspRg(sspU(g.burst).x, sspU(g.burst).y, t.x, t.y) <= SSP_SHORT) return null;
      if (!w.nolos && sspPals(u).some(p => sspAdj(p, t))) return null;
    }
    const mx = w.r === "Long" ? SSP_LONG : SSP_SHORT, dk = !thing && !w.nolos && !sspNight(u) && sspTC(t).every(p => sspDarkAt(p[0], p[1])), F = o.f == null ? sspFaces(u) : [o.f], P = [];
    if (u.big) sspCells(u, x0, y0).forEach(p => P.push([p[0], p[1], 0])); else P.push([x0, y0, 0]);
    if (!u.big && u.k !== "dep" && !w.nolos) SSP_N8.forEach(([a, b]) => { const p = x0 + a, q = y0 + b; if (sspAdjC(x0, y0, p, q) && !(sspOcc().get(sspKey(p, q)) || (p === u.x && q === u.y ? 0 : null)) && SSP.g.B.c[sspKey(p, q)]) P.push([p, q, 1]); });
    let best = null;
    for (const [x, y, pot] of P) for (const [tx, ty] of sspTC(t)) {
      const d = sspRg(x, y, tx, ty);
      if (d > mx || (dk && d > SSP_SHORT)) continue;
      const f = u.all ? u.f : F.find(q => sspDot(q, tx - x, ty - y) >= 0);
      if (f == null) continue;
      const s = w.nolos ? 2 : sspSee(x, y, tx, ty, [u.id, t.id]);
      if (!s) continue;
      const v = s * 10 - pot - (f === u.f ? 0 : 0.5);
      if (!best || v > best.v) best = {v, f, from: [x, y], pot, cov: s === 1 && !thing ? 1 : 0, d};
    }
    return best;
  });
}
function sspConeAt(x, y, a) {
  const L = 4.75, w0 = 0.12, w1 = 0.5, c = Math.cos(a), s = Math.sin(a), P = (l, w) => [x + 0.5 + c * l - s * w, y + 0.5 + s * l + c * w];
  return [P(0, -w0), P(L * 0.55, -w1 * 0.8), P(L * 0.9, -w1), P(L, 0), P(L * 0.9, w1), P(L * 0.55, w1 * 0.8), P(0, w0)];
}
function sspFlame(u, a, o) {
  const x = o && o.x != null ? o.x : u.x, y = o && o.y != null ? o.y : u.y;
  return sspMemo(`T${u.id}|${x},${y}|${a.toFixed(3)}`, () => {
    const P = sspConeAt(x, y, a), W = sspWalls(), hit = [], q0 = [x + 0.5, y + 0.5];
    const cell = (cx, cy, skip) => {
      if (Math.hypot(cx - x, cy - y) > 5.6 || (cx - x) * Math.cos(a) + (cy - y) * Math.sin(a) < -1) return false;
      const sq = [[cx + 0.03, cy + 0.03], [cx + 0.97, cy + 0.03], [cx + 0.97, cy + 0.97], [cx + 0.03, cy + 0.97]];
      if (!apOverlap(P, sq)) return false;
      for (const l of [0, 0.045, -0.045, 0.09, -0.09]) for (let k = 1; k <= 24; k++) { const p = [q0[0] + Math.cos(a + l) * 4.75 * k / 24, q0[1] + Math.sin(a + l) * 4.75 * k / 24]; if (p[0] > cx - 0.25 && p[0] < cx + 1.25 && p[1] > cy - 0.25 && p[1] < cy + 1.25) { const m = [Math.max(cx + 0.05, Math.min(cx + 0.95, p[0])), Math.max(cy + 0.05, Math.min(cy + 0.95, p[1]))]; if (!W.some(r => !(r[4] && r[4] === skip) && !(cx + 0.5 > r[0] && cx + 0.5 < r[2] && cy + 0.5 > r[1] && cy + 0.5 < r[3]) && sspCross(q0[0], q0[1], m[0], m[1], r))) return true; } }
      return false;
    };
    SSP.g.units.forEach(t => { if (t !== u && sspOn(t) && !t.off && sspSeenZ(t) && sspCells(t).some(c => cell(c[0], c[1]))) hit.push(t.id); });
    SSP.g.B.sc.forEach(s => { if (!s.dead && !s.off && s.c.some(c => sspShown(sspZoneOf(c[0], c[1])) && cell(c[0], c[1], s.id))) hit.push(s.id); });
    return hit;
  });
}
function sspFlameBest(u, id, o) {
  const x = o && o.x != null ? o.x : u.x, y = o && o.y != null ? o.y : u.y;
  let best = null;
  if (!id && !sspFoes(u).some(t => Math.hypot(t.x - x, t.y - y) < 5.7)) return null;
  for (let i = 0; i < 72; i++) {
    const a = i * Math.PI / 36, H = sspFlame(u, a, o);
    if (!H.length || (id && !H.includes(id))) continue;
    let v = 0;
    H.forEach(h => { const t = h[0] === "c" ? null : sspU(h); if (t && t.k !== "dep") v += t.side !== u.side ? 1 + (t.k === "boss" ? 1 : 0) : -2.2; });
    if (!best || v > best.v) best = {v, a, H};
  }
  return best && (id || best.v > 0) ? best : null;
}

const SSP_COMB = new Map();
function sspDist(a, d) {
  a = Math.max(1, Math.min(9, a)); d = Math.max(0, Math.min(9, d));
  const k = a + "|" + d;
  if (SSP_COMB.has(k)) return SSP_COMB.get(k);
  const F = [1, 1, 2, 6, 24, 120, 720, 5040, 40320, 362880], C = n => { const L = []; for (let c = 0; c <= n; c++) for (let b = 0; b + c <= n; b++) for (let s = 0; s + b + c <= n; s++) { const z = n - s - b - c; L.push([[s, b, c], F[n] / (F[s] * F[b] * F[c] * F[z]) * (1 / 6) ** (z + c) * (1 / 3) ** (s + b)]); } return L; };
  const P = Array(a + 1).fill(0), DD = C(d);
  C(a).forEach(([A, pa]) => DD.forEach(([D, pd]) => {
    let [s, b, c] = A, [ds, db, dc] = D;
    let m = Math.min(s, ds); s -= m;
    m = Math.min(b, db); b -= m; db -= m; m = Math.min(s, db); s -= m;
    m = Math.min(c, dc); c -= m; dc -= m; m = Math.min(b, dc); b -= m; dc -= m; m = Math.min(s, dc); s -= m;
    P[s + b + c] += pa * pd;
  }));
  SSP_COMB.set(k, P);
  return P;
}
function sspOdds(a, d, need) { const P = sspDist(a, d); let ev = 0, any = 0, kill = 0; P.forEach((p, i) => { ev += p * i; if (i) any += p; if (i >= need) kill += p; }); return {ev, any, kill}; }
function sspNums(u, t, kind, o) {
  o = o || {};
  if (t.sc || t.dr) return {a: Math.max(1, (o.a != null ? o.a : kind === "hit" ? u.s.as : u.s.sh) - (sspInj(u) ? 1 : 0) + (o.ad ? 2 : 0)), d: t.d, need: 1};
  const x = o.x == null ? u.x : o.x, y = o.y == null ? u.y : o.y;
  let a = o.a != null ? o.a : kind === "hit" ? u.s.as + (o.ad ? 2 : 0) : u.s.sh, d = t.s.df;
  if (sspInj(u)) a--;
  if (u.adr) a++;
  if (sspInj(t)) d--;
  if (!o.flat && sspBehind(u, t, x, y)) d--;
  if (kind === "shoot" && o.cov) d++;
  if (!sspNight(u) && sspTC(t).every(p => sspDarkAt(p[0], p[1])) && !o.nodark) a--;
  if (kind === "hit" && !o.flat) {
    if (!o.spark && sspFoes(u).filter(e => sspCells(u, x, y).some(p => sspArc(e, p[0], p[1]))).length > 1) a--;
    if (SSP.g.units.filter(e => e.side !== t.side && sspLive(e) && (e === u ? 1 : sspArcU(e, t))).length > 1) d--;
  }
  const sh = kind === "shoot" ? sspShM(t) - (t.sd || 0) : 0;
  return {a: Math.max(1, a), d: Math.max(1, d), need: sspMaxH(t) - t.wd + (SSP.g.emp ? 0 : Math.max(0, sh))};
}
function sspReroll(A, D, k) {
  const val = (a, d) => ssBlock(ssAtkVals(a), ssAtkVals(d)).length, now = val(A, D), L = k === "a" ? A : D;
  let b = null;
  L.forEach((v, i) => { let s = 0; for (let q = 0; q < 6; q++) { const M = L.slice(); M[i] = q; s += k === "a" ? val(M, D) : val(A, M); } s /= 6; if (k === "a+" || k === "a" || k === "d-" ? s > now + 1e-9 && (!b || s > b.s) : s < now - 1e-9 && (!b || s < b.s)) b = {i, s}; });
  return b ? b.i : -1;
}
