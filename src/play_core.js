function pcHash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

function pcErrH(t) { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h / 4294967296; }

function pcRng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function pcFull(on) {
  const d = document;
  try {
    if (on && !d.fullscreenElement && d.documentElement.requestFullscreen) {
      d.documentElement.requestFullscreen({navigationUI: "hide"}).then(() => { if (matchMedia("(pointer:coarse)").matches && screen.orientation && screen.orientation.lock) screen.orientation.lock("landscape").catch(() => {}); }).catch(() => {});
    } else if (!on && d.fullscreenElement && d.exitFullscreen) {
      if (screen.orientation && screen.orientation.unlock) try { screen.orientation.unlock(); } catch (e) {}
      d.exitFullscreen().catch(() => {});
    }
  } catch (e) {}
}

function pcVB(C, W, H) { const v = C.view; return v ? `${v.x.toFixed(3)} ${v.y.toFixed(3)} ${v.w.toFixed(3)} ${v.h.toFixed(3)}` : `-0.5 -0.5 ${W + 1} ${H + 1}`; }

function pcClamp(v, W, H) {
  v.x = Math.max(-0.5, Math.min(W + 0.5 - v.w, v.x));
  v.y = Math.max(-0.5, Math.min(H + 0.5 - v.h, v.y));
  return v;
}

function pcZoomAt(C, svg, W, H, cx, cy, f) {
  if (!svg || !svg.getScreenCTM()) return false;
  const W0 = W + 1, H0 = H + 1, v = C.view || {x: -0.5, y: -0.5, w: W0, h: H0};
  const pt = svg.createSVGPoint(); pt.x = cx; pt.y = cy;
  const p = pt.matrixTransform(svg.getScreenCTM().inverse());
  const w = Math.max(10, Math.min(W0, v.w / f)), k = w / v.w, h = w * H0 / W0;
  const x = p.x - (p.x - v.x) * k, y = p.y - (p.y - v.y) * k;
  C.view = w >= W0 - 0.01 ? null : pcClamp({x, y, w, h}, W, H);
  return true;
}

function pcZoomBind(svg, C, o) {
  const pts = new Map();
  let pinch = null, pan = null;
  svg.addEventListener("wheel", ev => { ev.preventDefault(); o.zoom(ev.clientX, ev.clientY, Math.exp(-Math.max(-120, Math.min(120, ev.deltaY)) * 0.0022)); }, {passive: false});
  svg.addEventListener("pointerdown", ev => {
    pts.set(ev.pointerId, {x: ev.clientX, y: ev.clientY});
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = {d: Math.hypot(a.x - b.x, a.y - b.y) || 1}; pan = null; o.dragEnd(svg, false); }
    else if (pts.size === 1) {
      const du = C.meas ? null : o.pick(ev);
      if (du) { C.drag = {id: du.id, pid: ev.pointerId, x: ev.clientX, y: ev.clientY, moved: false, pv: null}; pan = null; try { svg.setPointerCapture(ev.pointerId); } catch (e) {} }
      else pan = {x: ev.clientX, y: ev.clientY, moved: false};
    }
  });
  svg.addEventListener("pointermove", ev => {
    if (!pts.has(ev.pointerId)) return;
    pts.set(ev.pointerId, {x: ev.clientX, y: ev.clientY});
    if (C.drag && C.drag.pid === ev.pointerId && !pinch) { o.dragMove(svg, ev); return; }
    if (pinch && pts.size >= 2) {
      const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      o.zoom((a.x + b.x) / 2, (a.y + b.y) / 2, d / pinch.d);
      pinch.d = d; C.dragT = Date.now();
      return;
    }
    if (pan && C.view) {
      const dx = ev.clientX - pan.x, dy = ev.clientY - pan.y;
      if (!pan.moved && Math.hypot(dx, dy) < 7) return;
      pan.moved = true; C.dragT = Date.now();
      const m = svg.getScreenCTM();
      if (!m) return;
      C.view = pcClamp({x: C.view.x - dx / m.a, y: C.view.y - dy / m.d, w: C.view.w, h: C.view.h}, o.W, o.H);
      pan.x = ev.clientX; pan.y = ev.clientY;
      o.apply();
    }
  });
  const up = ev => { if (C.drag && C.drag.pid === ev.pointerId) o.dragEnd(svg, ev.type === "pointerup"); pts.delete(ev.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) pan = null; };
  svg.addEventListener("pointerup", up);
  svg.addEventListener("pointercancel", up);
  svg.addEventListener("pointerleave", ev => { if (!C.drag) up(ev); });
}

function pcDice(waves, sum, extra, done, theme, far) {
  if (!far && pcNetG(PNP.g)) pcNetDice(waves, sum, theme);
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (typeof play3D !== "function" || !dice.anim3d || reduce || R3.busy) return false;
  let fin = false;
  const go = () => { if (fin) return; fin = true; done(); };
  const P = PNP.g, N = x => far ? esc(x) : pcNar(P, x), own = done;
  if (!far && pcNetG(P) && NET_R[NET.k].mir) done = () => { if (PNP.g === P) own(); };
  R3.onClose = go; R3.askAns = null;
  Promise.resolve(play3D("sk", {build: () => ({waves: P ? waves().map(w => ({...w, label: far ? w.label : N(w.label), res: w.res == null ? N(pcWaveRes(w)) : N(w.res), who: pcWho(w)})) : waves(), good: true, sum: far ? sum : N(sum)}), extra, theme, names: P ? P.pnp.n : undefined})).then(() => { if (!R3.el || !R3.el.classList.contains("open")) { R3.onClose = null; go(); } });
  return true;
}

const PC_D10V = [1, 3, 5, 7, 9, 2, 4, 6, 8, 10];
const PC_DCOL = {H: ["#1f4fa8", "#ffffff"], L: ["#b3202a", "#ffffff"], C: ["#141414", "#ffffff"], IDW: ["#1f7a3a", "#ffffff"], W: ["#ece6d2", "#1a1a1a"], S: ["#2b6fd6", "#ffffff"], A: ["#c8323a", "#ffffff"]};

function pcD10Geometry() {
  const e = 0.105, c36 = Math.cos(Math.PI / 5), H = e * (1 + c36) / (1 - c36);
  const ring = k => new THREE.Vector3(Math.cos(k * Math.PI / 5), k % 2 ? -e : e, Math.sin(k * Math.PI / 5));
  const T = new THREE.Vector3(0, H, 0), B = new THREE.Vector3(0, -H, 0);
  const kites = [];
  for (let i = 0; i < 5; i++) kites.push([T, ring(2 * i), ring(2 * i + 1), ring(2 * i + 2)]);
  for (let i = 0; i < 5; i++) kites.push([B, ring(2 * i + 1), ring(2 * i + 2), ring(2 * i + 3)]);
  const pos = [], uv = [], g = new THREE.BufferGeometry();
  let rest = 0;
  kites.forEach((q, fi) => {
    let [ap, a, tip, b] = q;
    const n0 = a.clone().sub(ap).cross(tip.clone().sub(ap));
    const ctr = ap.clone().add(a).add(tip).add(b).multiplyScalar(0.25);
    if (n0.dot(ctr) < 0) { const t = a; a = b; b = t; }
    const n = a.clone().sub(ap).cross(tip.clone().sub(ap)).normalize();
    rest = Math.max(rest, n.dot(ap));
    const up = ap.clone().sub(tip).normalize(), rt = up.clone().cross(n).normalize();
    const P = [ap, a, tip, b], o = tip.clone(), L = ap.distanceTo(tip);
    const W2 = Math.max(...P.map(p => Math.abs(p.clone().sub(o).dot(rt))));
    const S = 0.9 / Math.max(L, 2 * W2);
    const U = p => [0.5 + p.clone().sub(o).dot(rt) * S, 0.05 + p.clone().sub(o).dot(up) * S];
    [[ap, a, tip], [ap, tip, b]].forEach(tri => tri.forEach(p => { pos.push(p.x, p.y, p.z); uv.push(...U(p)); }));
    g.addGroup(fi * 6, 6, fi);
  });
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  g.userData.rest = rest;
  g.userData.textV = 0.05 + 0.9 * 0.5;
  return g;
}

function pcDiceAssets() {
  if (R3.geo.d10) return;
  R3.geo.d10 = pcD10Geometry();
  R3.geo.d10F = faceFrames(R3.geo.d10);
  R3.geo.d10vals = PC_D10V;
}

const pcVgF = k => /^vg[RWB]$/.test(k) ? VG_PF[k[2]] : /^aw[RWBKY]$/.test(k) ? AW_PF[k[2]] : null;
const pcCube = k => k === "d6" || k === "hfc" || k === "dzp" || !!pcVgF(k) || k === "ssA" || k === "ssD";
const PC_DZC = ["+1 Model", "Dice", "Move", "Shoot", "Fight", "Splat"];
const pcDzImg = i => DZ_DICE.faces[i].img;
function pcDzPaint(x, i, ink) {
  const m = dzImg(pcDzImg(i)).im, t = document.createElement("canvas");
  t.width = t.height = 256;
  const c = t.getContext("2d");
  c.fillStyle = ink; c.fillRect(0, 0, 256, 256);
  c.globalCompositeOperation = "destination-in";
  c.drawImage(m, 36, 36, 184, 184);
  x.drawImage(t, 0, 0);
}
const PC_HFC = ["M", "D", "A", "S", "F", "O"];
const PC_HFS = {
  M: ["M4 17 7 16C9 9 17 5 26 6 34 7 40 14 46 18V20H30L28 25 32 30 38 32 37 40 32 43C27 36 20 34 14 33V30L6 29 7 23 3 22Z", "M37 20C39 24 39 28 37 32"],
  D: ["", "M24 4 42 25 24 44 6 25ZM6 25 27 23 42 25M24 4 27 23 24 44"],
  A: ["M20 19 25 15H28V33H23V21L20 23Z", "M24 4 43 23H34V37H14V23H5ZM14 43H34"],
  S: ["", "M25 3 28 15 34 9 34 17 45 13 37 22 46 25 36 28 41 39 30 32 25 45 21 33 11 41 15 30 3 27 13 22 6 11 18 17 18 9 22 14Z"],
  F: ["M46 3 26 29C24 32 25 36 21 39L15 44C11 45 8 43 6 41 11 40 14 37 15 33 11 32 7 34 4 39 3 32 7 27 14 25L18 23ZM2 3 22 29C24 32 23 36 27 39L33 44C37 45 40 43 42 41 37 40 34 37 33 33 37 32 41 34 44 39 45 32 41 27 34 25L30 23Z", ""],
  O: ["M14 5 18 2H30L34 5V13L40 17V40L35 46H13L8 40V17L14 13ZM24 14A9 9 0 1 0 24 32 9 9 0 1 0 24 14ZM17 38V42H31V38Z", ""]
};
function pcHfSym(f) { const s = PC_HFS[f]; return s ? `<svg class="hfsym" viewBox="0 0 48 48" aria-hidden="true">${s[0] ? `<path fill="currentColor" fill-rule="evenodd" d="${s[0]}"/>` : ""}${s[1] ? `<path fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="miter" d="${s[1]}"/>` : ""}</svg>` : ""; }
function pcHfPaint(x, f, ink) {
  const s = PC_HFS[f];
  x.save();
  x.translate(128, 128); x.scale(3.5, 3.5); x.translate(-24, -24);
  x.fillStyle = x.strokeStyle = ink; x.lineWidth = 3;
  if (s[0]) x.fill(new Path2D(s[0]), "evenodd");
  if (s[1]) x.stroke(new Path2D(s[1]));
  x.restore();
}

function pcDieMats(kind, col) {
  pcDiceAssets();
  const k = kind + ":" + col.join("/");
  R3.mats.pc = R3.mats.pc || {};
  if (R3.mats.pc[k]) return R3.mats.pc[k];
  const std = tx => new THREE.MeshStandardMaterial({map: tx, roughness: 0.3, metalness: 0.08});
  const vals = kind === "d10" ? PC_D10V : kind === "hfc" ? PC_HFC : kind === "dzp" ? PC_DZC : pcVgF(kind) || (SS_COL[kind] ? [0, 1, 2, 3, 4, 5] : [1, 2, 3, 4, 5, 6]);
  const cy = kind === "d10" ? 112 : 132, fs = kind === "d10" ? 72 : 120;
  R3.mats.pc[k] = vals.map((v, i) => std(faceCanvas(col[0], col[1], x => {
    pcDieShade(x);
    if (kind === "hfc") { pcHfPaint(x, v, col[1]); return; }
    if (kind === "dzp") { pcDzPaint(x, i, col[1]); return; }
    if (SS_COL[kind]) { ssFacePath(x, kind, SS_FACES[v]); return; }
    if (kind[0] === "a") { awPaintF(x, kind[2], v, col[1]); return; }
    if (pcVgF(kind)) { vgPaintP(x, v, col[1]); return; }
    x.font = `bold ${fs}px Barlow Condensed, Arial Narrow, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle";
    x.lineJoin = "round"; x.strokeStyle = col[1] === "#ffffff" ? "#000000" : "#ffffff"; x.lineWidth = kind === "d10" ? 9 : 14; x.strokeText(String(v), 128, cy);
    x.fillStyle = col[1]; x.fillText(String(v), 128, cy);
    if (v === 6 || v === 9) { x.fillRect(128 - fs * 0.22, cy + fs * 0.42, fs * 0.44, fs * 0.08); }
  })));
  return R3.mats.pc[k];
}

function pcFace(kind, v) { return kind === "d10" ? PC_D10V.indexOf(v) : v - 1; }

function pcDie(kind, v, col, hit) { return {kind, face: pcFace(kind, v), v, hit: !!hit, dim: hit === false, col: PC_DCOL[col] || col}; }

function pcDieShade(x) {
  const f = x.fillStyle, g = x.createRadialGradient(96, 84, 10, 128, 128, 190);
  g.addColorStop(0, "rgba(255,255,255,.26)"); g.addColorStop(.45, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(0,0,0,.38)");
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  x.fillStyle = f;
}

function pcRoundBox() {
  if (R3.geo.boxR) return R3.geo.boxR;
  const h = 0.725, r = 0.17, g = new THREE.BoxGeometry(2 * h, 2 * h, 2 * h, 14, 14, 14), P = g.attributes.position, N = g.attributes.normal, v = new THREE.Vector3(), c = new THREE.Vector3(), k = h - r;
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i);
    c.set(Math.max(-k, Math.min(k, v.x)), Math.max(-k, Math.min(k, v.y)), Math.max(-k, Math.min(k, v.z)));
    v.sub(c).normalize();
    N.setXYZ(i, v.x, v.y, v.z);
    c.addScaledVector(v, r);
    P.setXYZ(i, c.x, c.y, c.z);
  }
  R3.geo.boxR = g;
  return g;
}

const PC_FLOOR = {
  db: {bg: 0x0b1a22, paint: (x, N, R) => {
    const g = x.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N * .75); g.addColorStop(0, "#2c5a68"); g.addColorStop(1, "#0e222b"); x.fillStyle = g; x.fillRect(0, 0, N, N);
    const s = N / 11, h = s * 1.732; x.strokeStyle = "rgba(150,225,240,.22)"; x.lineWidth = 3;
    for (let r = -1; r < 14; r++) for (let c = -1; c < 9; c++) { const cx = c * h + (r % 2 ? h / 2 : 0), cy = r * s * 1.5; x.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; x[i ? "lineTo" : "moveTo"](cx + Math.cos(a) * s * .95, cy + Math.sin(a) * s * .95); } x.closePath(); x.stroke(); }
    for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${R() < .5 ? "0,0,0" : "190,240,255"},${.03 + R() * .06})`; x.fillRect(R() * N, R() * N, 1 + R() * 3, 1 + R() * 2); }
  }},
  dz: {bg: 0x15120f, paint: (x, N, R) => {
    x.fillStyle = "#54504a"; x.fillRect(0, 0, N, N);
    for (let i = 0; i < 30000; i++) { x.fillStyle = `rgba(${R() < .5 ? "18,17,16" : "176,168,152"},${.05 + R() * .13})`; x.fillRect(R() * N, R() * N, 1 + R() * 3, 1 + R() * 3); }
    for (let i = 0; i < 26; i++) { const a = R() * N, b = R() * N, q = 40 + R() * 130, g = x.createRadialGradient(a, b, 0, a, b, q); g.addColorStop(0, "rgba(16,13,11,.5)"); g.addColorStop(1, "rgba(16,13,11,0)"); x.fillStyle = g; x.fillRect(a - q, b - q, q * 2, q * 2); }
    const s = N / 4; x.strokeStyle = "rgba(0,0,0,.6)"; x.lineWidth = 5; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, N); x.moveTo(0, i * s); x.lineTo(N, i * s); x.stroke(); }
    x.strokeStyle = "rgba(10,9,8,.55)"; for (let i = 0; i < 16; i++) { let a = R() * N, b = R() * N, d = R() * 6.3; x.lineWidth = 1 + R() * 2.2; x.beginPath(); x.moveTo(a, b); for (let k = 0; k < 14; k++) { d += R() * 1.2 - .6; a += Math.cos(d) * 18; b += Math.sin(d) * 18; x.lineTo(a, b); } x.stroke(); }
  }},
  ar: {bg: 0x1a120b, paint: (x, N, R) => {
    const n = 8, h = N / n;
    for (let i = 0; i < n; i++) {
      const b = 72 + R() * 22, y = i * h;
      x.fillStyle = `rgb(${b + 26},${b * .82},${b * .5})`; x.fillRect(0, y, N, h);
      for (let k = 0; k < 90; k++) { const yy = y + R() * h, a = R() * N, l = 60 + R() * 320; x.strokeStyle = `rgba(${R() < .6 ? "30,16,6" : "190,140,84"},${.08 + R() * .16})`; x.lineWidth = .6 + R() * 1.6; x.beginPath(); x.moveTo(a, yy); x.bezierCurveTo(a + l / 3, yy + R() * 6 - 3, a + l / 1.5, yy + R() * 6 - 3, a + l, yy); x.stroke(); }
      x.fillStyle = "rgba(0,0,0,.7)"; x.fillRect(0, y, N, 4); x.fillStyle = "rgba(255,220,160,.12)"; x.fillRect(0, y + 4, N, 2);
      const j = (i * 0.37 % 1) * N; x.fillStyle = "rgba(0,0,0,.6)"; x.fillRect(j, y, 4, h);
      [[-14, 18], [14, 18], [-14, h - 18], [14, h - 18]].forEach(p => { x.fillStyle = "#1c130b"; x.beginPath(); x.arc(j + p[0], y + p[1], 5, 0, 7); x.fill(); x.fillStyle = "rgba(255,220,170,.35)"; x.beginPath(); x.arc(j + p[0] - 1.5, y + p[1] - 1.5, 1.8, 0, 7); x.fill(); });
    }
  }},
  kh: {bg: 0x140b0a, paint: (x, N, R) => {
    x.fillStyle = "#5a1f1c"; x.fillRect(0, 0, N, N);
    for (let i = 0; i < 26000; i++) { x.fillStyle = `rgba(${R() < .5 ? "20,4,4" : "190,96,80"},${.05 + R() * .12})`; x.fillRect(R() * N, R() * N, 1 + R() * 2, 1 + R() * 2); }
    x.strokeStyle = "rgba(226,184,98,.2)"; x.lineWidth = 5;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const s = N / 4, a = (i + .5) * s, b = (j + .5) * s; x.beginPath(); x.moveTo(a, b - s * .42); x.lineTo(a + s * .42, b); x.lineTo(a, b + s * .42); x.lineTo(a - s * .42, b); x.closePath(); x.stroke(); x.beginPath(); x.arc(a, b, s * .1, 0, 7); x.stroke(); }
  }},
  hf: {bg: 0x080f16, paint: (x, N, R) => {
    x.fillStyle = "#2b3742"; x.fillRect(0, 0, N, N);
    const n = 4, s = N / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const a = i * s, b = j * s, v = R() * 14, g = x.createLinearGradient(a, b, a + s, b + s);
      g.addColorStop(0, `rgb(${58 + v},${74 + v},${88 + v})`); g.addColorStop(1, `rgb(${34 + v},${45 + v},${56 + v})`);
      x.fillStyle = g; x.fillRect(a + 4, b + 4, s - 8, s - 8);
      x.strokeStyle = "rgba(150,200,230,.22)"; x.lineWidth = 2; x.strokeRect(a + 9, b + 9, s - 18, s - 18);
      [[22, 22], [s - 22, 22], [22, s - 22], [s - 22, s - 22]].forEach(p => { x.fillStyle = "#131a21"; x.beginPath(); x.arc(a + p[0], b + p[1], 6, 0, 7); x.fill(); });
      if ((i + j) % 3 === 0) { x.fillStyle = "rgba(92,205,255,.4)"; x.fillRect(a + s * .3, b + s / 2 - 3, s * .4, 6); }
    }
    for (let i = 0; i < 700; i++) { x.strokeStyle = `rgba(${R() < .5 ? "0,0,0" : "210,230,245"},${.04 + R() * .1})`; x.lineWidth = 1; const a = R() * N, b = R() * N; x.beginPath(); x.moveTo(a, b); x.lineTo(a + R() * 40 - 20, b + R() * 12 - 6); x.stroke(); }
  }},
  vg: {bg: 0x15100b, paint: (x, N, R) => {
    x.fillStyle = "#1d1712"; x.fillRect(0, 0, N, N);
    const rows = 11, h = N / rows;
    for (let i = 0; i < rows; i++) for (let j = 0; j < 9; j++) {
      const w = N / 9, a = ((j + (i % 2) / 2) * w) % N, b = i * h, v = 62 + R() * 40, k = R() * 10;
      for (const o of [0, -N]) { const g = x.createRadialGradient(a + o + w * .42, b + h * .36, 4, a + o + w / 2, b + h / 2, w * .66); g.addColorStop(0, `rgb(${v + 34 + k},${v + 24},${v + 8})`); g.addColorStop(1, `rgb(${v * .62},${v * .55},${v * .45})`); x.fillStyle = g; x.beginPath(); x.roundRect(a + o + 4, b + 4, w - 8, h - 8, 18); x.fill(); }
    }
    for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${R() < .6 ? "12,9,6" : "200,180,140"},${.05 + R() * .16})`; x.fillRect(R() * N, R() * N, 1 + R() * 2, 1 + R() * 2); }
  }},
  ds: {bg: 0x120e0a, paint: (x, N, R) => {
    x.fillStyle = "#1b1611"; x.fillRect(0, 0, N, N);
    const n = 6, s = N / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const X = i * s, Y = j * s, k = R(), L = k < .4 ? [[0, 0, s, s]] : k < .7 ? [[0, 0, s, s / 2], [0, s / 2, s, s / 2]] : [[0, 0, s / 2, s], [s / 2, 0, s / 2, s]];
      L.forEach(([a, b, w, h]) => { const v = 66 + R() * 26, g = x.createLinearGradient(X + a, Y + b, X + a + w, Y + b + h); g.addColorStop(0, `rgb(${v * 1.25},${v * 1.16},${v * 1.02})`); g.addColorStop(1, `rgb(${v * .8},${v * .73},${v * .62})`); x.fillStyle = g; x.beginPath(); x.roundRect(X + a + 4, Y + b + 4, w - 8, h - 8, 9); x.fill(); });
    }
    for (let i = 0; i < 16000; i++) { x.fillStyle = `rgba(${R() < .6 ? "12,9,6" : "210,192,158"},${.05 + R() * .15})`; x.fillRect(R() * N, R() * N, 1 + R() * 2, 1 + R() * 2); }
    x.strokeStyle = "rgba(10,7,4,.6)"; for (let i = 0; i < 16; i++) { let a = R() * N, b = R() * N, t = R() * 7; x.lineWidth = 1 + R() * 1.8; x.beginPath(); x.moveTo(a, b); for (let k = 0; k < 8; k++) { t += R() * 1.4 - .7; a += Math.cos(t) * 20; b += Math.sin(t) * 20; x.lineTo(a, b); } x.stroke(); }
  }},
  ss: {bg: 0x070b12, paint: (x, N, R) => PC_FLOOR.hf.paint(x, N, R)},
  aw: {bg: 0x101010, paint: (x, N, R) => {
    x.fillStyle = "#3b3c3d"; x.fillRect(0, 0, N, N);
    for (let i = 0; i < 26000; i++) { const v = R() < .5 ? 20 : 120 + R() * 60; x.fillStyle = `rgba(${v},${v},${v},${.08 + R() * .2})`; x.fillRect(R() * N, R() * N, 1 + R() * 2.4, 1 + R() * 2.4); }
    x.strokeStyle = "rgba(10,10,10,.6)";
    for (let i = 0; i < 16; i++) { let a = R() * N, b = R() * N, t = R() * 7; x.lineWidth = 1 + R() * 2.4; x.beginPath(); x.moveTo(a, b); for (let k = 0; k < 10; k++) { t += R() * 1.4 - .7; a += Math.cos(t) * 28; b += Math.sin(t) * 28; x.lineTo(a, b); } x.stroke(); }
    for (let i = 0; i < 9; i++) { const a = R() * N, b = R() * N; for (let k = 0; k < 26; k++) { const t = R() * 7, l = Math.pow(R(), 2) * 90, r = (1 - l / 100) * 12 * R() + 1; x.fillStyle = `rgba(${90 + R() * 40},8,6,${.35 + R() * .3})`; x.beginPath(); x.arc(a + Math.cos(t) * l, b + Math.sin(t) * l, r, 0, 7); x.fill(); } }
  }},
  ew: {bg: 0x14120f, paint: (x, N, R) => {
    x.fillStyle = "#4b443a"; x.fillRect(0, 0, N, N);
    const blob = (a, b, r, c) => { for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) { const g = x.createRadialGradient(a + dx, b + dy, 0, a + dx, b + dy, r); g.addColorStop(0, c); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(a + dx - r, b + dy - r, 2 * r, 2 * r); } };
    for (let i = 0; i < 40; i++) blob(R() * N, R() * N, 60 + R() * 160, R() < .5 ? "rgba(98,86,66,.45)" : "rgba(28,24,20,.5)");
    for (let i = 0; i < 16000; i++) { x.fillStyle = `rgba(${R() < .5 ? "20,17,14" : "160,146,120"},${.1 + R() * .25})`; x.fillRect(R() * N, R() * N, 1 + R() * 3, 1 + R() * 2); }
    x.strokeStyle = "rgba(12,10,8,.55)";
    for (let i = 0; i < 26; i++) { let a = R() * N, b = R() * N, t = R() * 7; x.lineWidth = 1 + R() * 2; x.beginPath(); x.moveTo(a, b); for (let k = 0; k < 8; k++) { t += R() * 1.4 - .7; a += Math.cos(t) * 26; b += Math.sin(t) * 26; x.lineTo(a, b); } x.stroke(); }
    for (let i = 0; i < 60; i++) { const a = R() * N, b = R() * N, r = 3 + R() * 8; x.fillStyle = "rgba(0,0,0,.45)"; x.beginPath(); x.ellipse(a + 3, b + 3, r * 1.2, r, 0, 0, 7); x.fill(); const v = 90 + R() * 60; x.fillStyle = `rgb(${v},${v * .93},${v * .82})`; x.beginPath(); x.ellipse(a, b, r * 1.2, r, R() * 3, 0, 7); x.fill(); }
  }}
};

function pcFloor(theme) {
  if (!R3.floor || R3.floorT === theme) return;
  const T = PC_FLOOR[theme];
  let tx = R3.grassTx;
  if (T) {
    R3.floorTx = R3.floorTx || {};
    if (!R3.floorTx[theme]) {
      const N = 1024, c = document.createElement("canvas");
      c.width = c.height = N;
      T.paint(c.getContext("2d"), N, pcRng(11));
      const t = new THREE.CanvasTexture(c);
      t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4); t.offset.set(.5, 0); t.anisotropy = 8;
      R3.floorTx[theme] = t;
    }
    tx = R3.floorTx[theme];
  }
  R3.floor.material.map = tx; R3.floor.material.needsUpdate = true;
  const bg = T ? T.bg : 0x1d2a14;
  R3.scene.background.setHex(bg); R3.scene.fog.color.setHex(bg);
  R3.floorT = theme;
}

function pcWho(w) {
  if (w.who != null) return w.who;
  const c = [...new Set(w.dice.map(d => d.col ? d.col[0] : ""))];
  if (c.length !== 1) return -1;
  return c[0] === PC_DCOL.S[0] || c[0] === "#1f5fbf" ? 0 : c[0] === PC_DCOL.A[0] || c[0] === "#b3261e" ? 1 : -1;
}

function pcWaveRes(w) {
  if (w.res != null) return w.res;
  const D = w.dice, L = w.label || "", n = D.length, h = D.filter(d => d.hit).length;
  if (n === 2 && D[0].col && D[1].col && D[0].col[0] !== D[1].col[0] && D[0].kind === D[1].kind && pcWho({dice: [D[0]]}) === 0 && pcWho({dice: [D[1]]}) === 1) return `You ${D[0].v}, AI ${D[1].v}`;
  const judged = D.some(d => d.hit || d.dim) && !/direction|Drop|effects|repairs/.test(L);
  if (judged && n === 1) return h ? "Success" : "Failed";
  if (judged) {
    const w1 = /\bsav(e|es|ing)\b/i.test(L) ? ["save", "saves"] : /to damage|damaging|damage on/i.test(L) ? ["damage", "damage"] : /\bhits?\b/i.test(L) ? ["hit", "hits"] : ["success", "successes"];
    return `${h} ${w1[h === 1 ? 0 : 1]} <small>from ${n} dice</small>`;
  }
  const V = D.map(d => +d.v).filter(v => !isNaN(v));
  if (V.length !== n || !n) return "";
  if (/\bD3\b/.test(L) && D.every(d => d.kind === "d6")) {
    const h3 = V.map(v => Math.ceil(v / 2)), p3 = +(L.match(/\bD3\+(\d+)/) || [0, 0])[1], t3 = h3.reduce((a, b) => a + b, p3), parts = h3.concat(p3 ? [p3] : []);
    return parts.length > 1 ? `${parts.join(" + ")} = ${t3} <small>on D3</small>` : `${t3} <small>on a D3</small>`;
  }
  const add = n === 1 && L.match(/\bD(?:3|6|10)\+(\d+)/);
  if (add) return `${V[0]} + ${add[1]} = ${V[0] + +add[1]}`;
  return n === 1 ? `Rolled ${V[0]}` : D.every(d => d.kind === D[0].kind) && n === 2 ? `Rolled ${V.join(" + ")} = ${V[0] + V[1]}` : `Rolled ${V.join(", ")}`;
}

function pcLab(t) { return esc(t).replace(/(\d+\+|a natural 8)(?! needed\)| damage)/g, `<i>$1</i>`); }

function pcMini(d) {
  const c = d.col || (d.kind === "cmd" ? DIE_COL[d.color] : PC_DCOL.W);
  return `<b class="r3h-d ${d.kind}${d.hit ? " ok" : d.dim ? " no" : ""}" style="--b:${c[0]};--f:${c[1]}">${d.kind === "hfc" ? pcHfSym(PC_HFC[d.face]) : d.kind === "dzp" ? `<i class="zp-mi zp-m${d.face}"></i>` : d.kind[0] === "a" ? awFaceSvg(d.kind[2], AW_PF[d.kind[2]][d.face]) : SS_COL[d.kind] ? ssSym(d.kind, d.v) : pcVgF(d.kind) ? vgSwords(d.v) : esc(String(d.v == null ? "" : d.v))}</b>`;
}

function pcHud() {
  let h = R3.el.querySelector(".r3h");
  if (h) return h;
  h = document.createElement("div");
  h.className = "r3h";
  h.innerHTML = `<div class="r3h-top"><div class="r3h-n"></div><div class="r3h-t"></div><div class="r3h-p"></div></div><div class="r3h-res" aria-live="polite"></div><div class="r3h-btns"><button class="tbtn r3h-btn" data-r3h="all">Skip to results</button><button class="rollbtn r3h-btn" data-r3h="next">Next roll ▸</button></div><div class="r3h-rec"></div>`;
  h.addEventListener("click", ev => {
    const b = ev.target.closest("[data-r3h]");
    if (!b) return;
    if (b.dataset.r3h === "all") R3.all = true;
    R3.skip = true;
    if (R3.hold) R3.hold();
  });
  R3.el.appendChild(h);
  return h;
}
function pcHudOff() { const h = R3.el && R3.el.querySelector(".r3h"); if (h) h.className = "r3h"; }

function pcHold(ms) {
  return new Promise(res => {
    const t = setTimeout(() => R3.hold && R3.hold(), ms);
    R3.hold = () => { clearTimeout(t); R3.hold = null; res(); };
  });
}

async function pcRollSteps(spec, arg) {
  const W = spec.waves.filter(w => w.dice.length), H = pcHud(), q = s => H.querySelector(s), many = W.length > 1;
  R3.el.querySelector(".r3-bar").classList.remove("on");
  R3.el.querySelector(".r3-hint").style.display = "none";
  R3.el.querySelector(".r3-banner").textContent = "";
  const nm = arg.names || ["You", "AI"];
  R3.all = false; R3.hold = null;
  H.className = `r3h on t-${arg.theme || "ew"}`;
  clearDice(); showPics(null);
  R3.el.classList.add("open");
  cancelAnimationFrame(R3.raf);
  R3.cam.position.copy(VIEW().multiplyScalar(24));
  R3.cam.lookAt(0, 0, 0);
  loop();
  for (let i = 0; i < W.length && !R3.all; i++) {
    const w = W[i], n = w.dice.length, who = pcWho(w), s = n > 30 ? 0.62 : n > 16 ? 0.78 : n <= 2 ? 1.5 : n <= 4 ? 1.25 : 1;
    clearDice(); R3.pulse = null; R3.skip = false;
    H.classList.remove("done", "s0", "s1");
    if (who >= 0) H.classList.add("s" + who);
    q(".r3h-n").innerHTML = `${many ? `Roll ${i + 1} of ${W.length}` : "Dice roll"}${who >= 0 && nm[who] ? ` <b>${esc(nm[who])}</b>` : ""}`;
    q(".r3h-t").innerHTML = pcLab(w.label || "");
    q(".r3h-p").innerHTML = many ? W.map((x, k) => `<i class="${k < i ? "ok" : k === i ? "on" : ""}"></i>`).join("") : "";
    q(".r3h-res").innerHTML = "";
    q("[data-r3h=next]").textContent = i < W.length - 1 ? "Next roll ▸" : "See result ▸";
    q(".r3h-btns").style.display = many ? "" : "none";
    showPics(w.pics);
    await throwWave(w.dice, "", s);
    if (R3.all) break;
    const D = R3.dice.slice();
    await lineUp(s, w.split ? [D.slice(0, w.split), D.slice(w.split)] : [D]);
    if (R3.all) break;
    R3.skip = false;
    lightRings();
    q(".r3h-res").innerHTML = pcWaveRes(w);
    H.classList.add("done");
    if (many) { playTick(i % 12); await pcHold(1700 + Math.min(1100, n * 45)); }
  }
  R3.hold = null; R3.skip = false;
  if (many) {
    H.classList.add("end");
    showPics(null);
    q(".r3h-n").textContent = "All rolls";
    q(".r3h-rec").innerHTML = W.map((w, i) => { const who = pcWho(w); return `<div class="r3h-row${who >= 0 ? " s" + who : ""}"><div class="r3h-rt"><small>${i + 1}</small>${w.pics && w.pics.some(Boolean) ? `<div class="r3h-rp">${w.pics.map(x => x || "").join("")}</div>` : ""}<span>${pcLab(w.label || "")}</span></div><div class="r3h-rd">${w.dice.map(pcMini).join("")}</div><div class="r3h-rr">${pcWaveRes(w)}</div></div>`; }).join("");
  }
  finishRoll("sk", arg, spec);
  if (many) { const b = R3.el.querySelector(".r3-bar"), r = q(".r3h-rec"); r.style.bottom = `${b.offsetHeight + 34}px`; r.scrollTop = 0; }
}

const PC_OPEN = {};
document.addEventListener("toggle", ev => { const k = ev.target.dataset && ev.target.dataset.pcs; if (k) PC_OPEN[k] = ev.target.open; }, true);

function pcHero(kick, title, text) {
  return `<header class="pc-hero"><small>${esc(kick)}</small><h2>${esc(title)}</h2><p>${esc(text)}</p></header>`;
}

function pcArmy(side, label, sel, info, imgs, top) {
  const L = [...new Set(imgs.filter(Boolean))].slice(0, 9);
  return `<div class="pc-army s${side}"><label>${esc(label)}${sel}</label><p>${info}</p>${L.length ? `<div class="pc-pics">${L.map(s => `<span class="pc-pi${top ? " t" : ""}"><img src="${esc(s)}" alt="" loading="lazy" onerror="this.parentNode.remove()"></span>`).join("")}</div>` : ""}</div>`;
}

function pcPic(src, side, cls) {
  return `<span class="sk-pic pc-f s${side}${cls ? " " + cls : ""}">${src ? `<img src="${esc(src)}" alt="" ${/\broll\b/.test(cls || "") ? "" : ` loading="lazy"`} onerror="this.remove()">` : ""}</span>`;
}
function pcBig(src, side, cls) { return src ? pcPic(src, side, `big${cls ? " " + cls : ""}`) : ""; }
function pcSides(rq, find) {
  let last = null;
  return rq.map(r => {
    let p = r.pr;
    if (!p || (!p[0] && !p[1])) return null;
    const one = p[0] && p[1] ? null : p[0] || p[1];
    if (one && last && last.includes(one)) p = last;
    last = p;
    return p.map((id, i) => {
      const u = id && find(id, r);
      return u ? `<div class="sk-rpic ${i ? "def" : "att"}">${u.img ? pcPic(u.img, u.side, `roll ${u.cls || ""}`) : ""}<b class="s${u.side}">${esc(u.lbl)}</b>${u.nm && u.nm !== u.lbl ? `<small>${esc(u.nm)}</small>` : ""}${u.hp ? pcHp(u.hp[0], u.hp[1]) : ""}</div>` : "";
    });
  });
}
const pcHpC = (d, m) => !m ? "" : m - d > 12 ? "h0" : m - d > 7 ? "h1" : "h2";
const pcHpT = (d, m) => m ? `${d}/${m}` : String(d);
function pcHp(d, m, t) {
  return `<span class="pc-hp ${pcHpC(d, m)}" data-d="${+d}" data-m="${+m || 0}"><i style="width:${m ? Math.min(100, d / m * 100).toFixed(0) : 0}%"></i><b>${t ? `${esc(t)} ` : ""}${pcHpT(d, m)}</b></span>`;
}

function pcVs(a, b) { return `<div class="pc-vs">${a}<div class="pc-vsx" aria-hidden="true">VS</div>${b}</div>`; }

function pcSec(key, title, html, open) {
  const on = PC_OPEN[key] == null ? open : PC_OPEN[key];
  return `<details class="pc-sec" data-pcs="${key}" ${on ? "open" : ""}><summary>${esc(title)}</summary><div>${html}</div></details>`;
}

function pcEmpty(kick, text, btns, modes) { return `<div class="sk-setup">${pcHero(kick, "Play", text)}${modes || ""}<div class="pc-go">${btns}</div></div>`; }

function pcSharp() { return Math.min(innerWidth, innerHeight) < 560 ? 1.1 : 1.6; }

function pcLz(svg, font, px, W) {
  const m = svg && svg.getScreenCTM && svg.getScreenCTM(), a = m && m.a > 0 ? m.a : Math.min(innerWidth * .74 / W, innerHeight * .78 / (W * 2 / 3));
  const k = (innerHeight < 520 ? px * .8 : px) / (font * a);
  return k < 1 ? Math.max(.4, Math.pow(k, .6)) : Math.min(3, k);
}

function pcTag(x, y, t, c) {
  const w = t.length * .46 + 1;
  return `<g class="pc-tag ${c}" style="transform:translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(var(--lz,1))"><rect x="${(-w / 2).toFixed(2)}" y="-.95" width="${w.toFixed(2)}" height="1.3" rx=".3"/><text x="0" y="0">${t}</text></g>`;
}

function pcSpot(boxes, x, yT, yB, w, h, W, H) {
  const cx = Math.max(w / 2 - .4, Math.min(W + .4 - w / 2, x)), hit = (a, b) => boxes.reduce((s, q) => s + Math.max(0, Math.min(a + w / 2, q[0] + q[2] / 2) - Math.max(a - w / 2, q[0] - q[2] / 2)) * Math.max(0, Math.min(b + h / 2, q[1] + q[3] / 2) - Math.max(b - h / 2, q[1] - q[3] / 2)), 0);
  const C = [[cx, yB + .3 + h / 2], [cx, yT - .3 - h / 2], [cx, yB + .4 + h * 1.5], [Math.min(W - w / 2, cx + w * .7), yB + .3 + h / 2], [Math.max(w / 2, cx - w * .7), yB + .3 + h / 2]].filter(p => p[1] + h / 2 <= H + .4 && p[1] - h / 2 >= -.4);
  let best = C[0] || [cx, y0(yB + .3 + h / 2)], bv = 1e9;
  function y0(v) { return Math.max(h / 2, Math.min(H - h / 2, v)); }
  C.forEach((p, i) => { const v = hit(p[0], p[1]) + i * .08; if (v < bv - 1e-6) { bv = v; best = p; } });
  boxes.push([best[0], best[1], w, h]);
  return {x: best[0], y: best[1]};
}

function PC_TMG(id) {
  return ["#3f97ff", "#ff5545"].map((c, s) => `<radialGradient id="${id}${s}"><stop offset=".35" stop-color="${c}" stop-opacity=".12"/><stop offset=".88" stop-color="${c}" stop-opacity=".42"/><stop offset="1" stop-color="${c}" stop-opacity=".85"/></radialGradient>`).join("");
}

function pcTrack(P, cur) {
  const at = P.findIndex(p => p[0] === cur);
  return `<span class="pc-track" role="status" aria-label="${esc(P[at] ? P[at][1] : "")}">${P.map((p, i) => `<span class="${i < at ? "ok" : i === at ? "on" : ""}">${esc(p[1])}</span>`).join("")}</span>`;
}

let PC_M = null;
const PC_MTXT = {
  u: ["Tap where to start: a unit or any spot", "Now tap where to end", "Tap again to start a new measurement"],
  c: ["Tap the cube to start from", "Now tap the cube to end in", "Tap again to start a new measurement"],
  s: ["Tap the square to start from", "Now tap the square to end in", "Tap again to start a new measurement"]
};

function pcMeasBtn(C) { return `<button class="tbtn pc-mbtn${C.meas ? " on" : ""}" data-pcm="${C.meas ? "off" : "on"}" aria-pressed="${C.meas ? "true" : "false"}" title="Measure a distance on the map">📏 Measure</button>`; }

function pcSegNear(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0;
  return [a[0] + t * dx, a[1] + t * dy];
}

function pcNear(A, B) {
  let best = {d: Infinity};
  const put = (p, q, ra, rb) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]), d = Math.max(0, l - ra - rb);
    if (d > best.d || (d === best.d && best.d > 0)) return;
    const k = l || 1, ux = (q[0] - p[0]) / k, uy = (q[1] - p[1]) / k;
    best = d ? {d, a: [p[0] + ux * ra, p[1] + uy * ra], b: [q[0] - ux * rb, q[1] - uy * rb]} : {d: 0, a: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], b: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]};
  };
  const edges = (P, f) => P.forEach((a, i) => f(a, P[(i + 1) % P.length]));
  if (A.c && B.c) A.c.forEach(p => B.c.forEach(q => put(p, q, p[2], q[2])));
  else if (A.c) A.c.forEach(p => apInPoly(p, B.p) ? put(p, p, 0, 0) : edges(B.p, (a, b) => put(p, pcSegNear(p, a, b), p[2], 0)));
  else if (B.c) { const r = pcNear(B, A); return {d: r.d, a: r.b, b: r.a}; }
  else if (apOverlap(A.p, B.p)) { const m = A.p.concat(B.p), n = m.length, c = [0, 1].map(i => m.reduce((s, p) => s + p[i], 0) / n); return {d: 0, a: c, b: c}; }
  else { A.p.forEach(p => edges(B.p, (a, b) => put(p, pcSegNear(p, a, b), 0, 0))); B.p.forEach(p => edges(A.p, (a, b) => put(pcSegNear(p, a, b), p, 0, 0))); }
  return best;
}

function pcMeasShape(o, m) {
  const u = m.u && o.units().find(x => x.id === m.u);
  return u ? o.shape(u) : {c: [[m.x, m.y, 0]]};
}

function pcMeasPick(svg, o, ev) {
  const m = svg.getScreenCTM();
  if (!m) return null;
  const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
  const q = pt.matrixTransform(m.inverse());
  if (o.pick) return o.pick(q);
  const p = {x: Math.max(0, Math.min(o.W, q.x)), y: Math.max(0, Math.min(o.H, q.y))}, S = {c: [[p.x, p.y, 0]]};
  let bd = (ev.pointerType === "touch" ? 9 : 3) / m.a;
  o.units().forEach(u => { const d = pcNear(S, o.shape(u)).d; if (d < bd || (!d && !p.u)) { bd = d; p.u = u.id; } });
  return p;
}

function pcMeasDraw() {
  const {C, svg, o} = PC_M, M = C.meas, bar = svg.parentNode && svg.parentNode.querySelector(".pc-mbar span");
  let G = svg.querySelector(".pc-meas");
  if (!G) { G = document.createElementNS("http://www.w3.org/2000/svg", "g"); G.setAttribute("class", "pc-meas"); svg.appendChild(G); }
  const T = o.txt || PC_MTXT[o.pick ? "c" : "u"], n = v => v.toFixed(2);
  if (!M.a) { G.innerHTML = ""; if (bar) bar.textContent = T[0]; return; }
  const E = M.b || M.h, S = pcMeasShape(o, M.a), Q = E && pcMeasShape(o, E), out = [];
  const mark = (s, m) => { if (m.box) out.push(`<rect x="${n(m.x - m.box / 2)}" y="${n(m.y - m.box / 2)}" width="${m.box}" height="${m.box}" class="pc-msh"/>`); else if (m.u && s.p) out.push(`<polygon points="${s.p.map(p => n(p[0]) + "," + n(p[1])).join(" ")}" class="pc-msh"/>`); else if (m.u && s.c) s.c.forEach(c => out.push(`<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(c[2])}" class="pc-msh"/>`)); };
  const dot = p => `<g style="transform:translate(${n(p[0])}px,${n(p[1])}px) scale(var(--lz,1))"><circle r=".3" class="pc-mdot"/></g>`;
  mark(S, M.a);
  if (!E) { if (!M.a.u) out.push(dot([M.a.x, M.a.y])); G.innerHTML = out.join(""); if (bar) bar.textContent = T[1]; return; }
  mark(Q, E);
  const r = pcNear(S, Q), t = o.tag ? o.tag(M.a, E) : `${r.d.toFixed(1)}"`, x = (r.a[0] + r.b[0]) / 2, y = (r.a[1] + r.b[1]) / 2, w = t.length * .56 + 1, up = y > 3 ? -1.35 : 1.35;
  const L = `x1="${n(r.a[0])}" y1="${n(r.a[1])}" x2="${n(r.b[0])}" y2="${n(r.b[1])}"`;
  out.push(`<line ${L} class="pc-ml0"/><line ${L} class="pc-ml1"/>`, dot(r.a), dot(r.b), `<g class="pc-mtag" style="transform:translate(${n(x)}px,${n(y)}px) scale(var(--lz,1))"><rect x="${n(-w / 2)}" y="${n(up - .8)}" width="${n(w)}" height="1.6" rx=".35"/><text x="0" y="${n(up + .42)}">${esc(t)}</text></g>`);
  G.innerHTML = out.join("");
  if (!bar) return;
  const nm = m => m.u ? o.name(o.units().find(u => u.id === m.u)) : m.nm || "spot";
  const cap = s => s[0].toUpperCase() + s.slice(1);
  bar.innerHTML = M.b ? `${esc(cap(nm(M.a)))} to ${esc(nm(E))}: <b>${esc(t)}</b>${o.note ? esc(o.note(M.a, E)) : ""} <small>${T[2]}</small>` : T[1];
}

function pcMeas(svg, C, o) {
  PC_M = {C, svg, o};
  if (!C.meas) return;
  const b = document.createElement("div");
  b.className = "pc-mbar";
  b.innerHTML = `<span role="status" aria-live="polite"></span><button class="tbtn" data-pcm="off">✓ Done</button>`;
  svg.parentNode.appendChild(b);
  if (pcCanSlide(svg, svg.parentNode)) pcSlide(svg);
  const gap = pcGap(svg, svg.parentNode);
  if (pcShort() && gap >= PC_STRIP) { b.classList.add("side"); b.style.width = gap - 8 + "px"; }
  svg.classList.add("pc-measuring");
  svg.addEventListener("click", ev => {
    if (C.menu || !C.meas) return;
    ev.stopImmediatePropagation();
    if (C.dragT && Date.now() - C.dragT < 300) return;
    const p = pcMeasPick(svg, o, ev);
    if (!p) return;
    if (!C.meas.a || C.meas.b) C.meas = {a: p}; else C.meas = {a: C.meas.a, b: p};
    const q = svg.parentNode.getBoundingClientRect(), k = (ev.clientY - q.top) / q.height;
    if (k > .7) b.classList.add("up"); else if (k < .3) b.classList.remove("up");
    pcMeasDraw();
  }, true);
  svg.addEventListener("pointermove", ev => {
    if (ev.pointerType !== "mouse" || !C.meas || !C.meas.a || C.meas.b) return;
    C.meas.h = pcMeasPick(svg, o, ev);
    pcMeasDraw();
  });
  pcMeasDraw();
}

function pcMeasSet(on) { PC_M.C.meas = on ? {} : null; PC_M.o.render(); }
document.addEventListener("click", ev => {
  const b = ev.target.closest && ev.target.closest("[data-pcm]");
  if (b && PC_M) { PC_M.C.menu = null; pcMeasSet(b.dataset.pcm === "on"); }
});
window.addEventListener("keydown", ev => {
  if (ev.key !== "Escape" || !PC_M || !PC_M.C.meas || PC_M.C.menu || !PC_M.svg.isConnected || !PC_M.svg.getClientRects().length) return;
  ev.stopImmediatePropagation();
  pcMeasSet(false);
}, true);

const PC_FOLD = {h: ""}, PC_SLIDE = {h: "", no: ""}, PC_STRIP = 112;
const PC_SOLID = ".sk-u,.fq-u,.kp-u,.ap-ship,.ap-kraken,.fp-u,.zp-u,.vp-u,.ssp-u,.bp-u,.bp-lb,.pc-lb", PC_SOFT = ".fp-rch,.fq-rch,.fq-tgt,.zp-rch,.vp-tgt,.ssp-tgt,.bp-tgt,.kp-tgt,.ap-rose,.sk-note,.sk-objp";
function pcShort() { return innerHeight <= 520; }
function pcRoom(W, mapW) { const r = W - mapW; return pcShort() && r - 140 >= 190 ? r - 140 : r; }
function pcGap(svg, board) { const m = svg.getScreenCTM(), v = svg.viewBox.baseVal; return m ? board.clientWidth - (m.a * (v.x + v.width) + m.e - board.getBoundingClientRect().left) : 0; }
function pcPar() { return "xMidYMid meet"; }
function pcMid(svg) { return svg.getAttribute("preserveAspectRatio").startsWith("xMid"); }
function pcCanSlide(svg, board) {
  const g = pcGap(svg, board);
  return pcShort() && g < PC_STRIP && g * 2 >= 130 && pcMid(svg);
}
function pcSlide(svg) {
  const a = svg.getScreenCTM().e;
  svg.setAttribute("preserveAspectRatio", "xMinYMid meet");
  return svg.getScreenCTM().e - a;
}

function pcCover(O, l, t, w, h) {
  let c = 0;
  for (const o of O) {
    const a = Math.min(l + w, o.r) - Math.max(l, o.l), b = Math.min(t + h, o.b) - Math.max(t, o.t);
    if (a > 0 && b > 0) c += o.w * (.15 + a * b / o.a);
  }
  return c;
}

function pcBar(board, d) {
  const bar = board.closest(".sk-game").querySelector(".sk-bbar");
  if (!bar) return false;
  d.classList.add("pc-bar");
  bar.insertBefore(d, bar.querySelector(".sk-vreset"));
  for (const n of [0, 1, 2]) {
    bar.classList.toggle("b1", n > 0); bar.classList.toggle("b2", n > 1);
    if (bar.scrollWidth <= bar.clientWidth && d.offsetHeight <= 42) return true;
  }
  bar.classList.remove("b1", "b2");
  d.classList.remove("pc-bar");
  board.appendChild(d);
  return false;
}

function pcPlace(board, svg, d, html, left, top) {
  const cls = d.className;
  if (pcShort() && pcBar(board, d)) return;
  if (PC_SLIDE.h === html && pcCanSlide(svg, board)) { const dx = pcSlide(svg); if (left != null) left += dx; }
  const br = board.getBoundingClientRect(), sx = board.scrollLeft, sy = board.scrollTop, W = board.clientWidth, H = board.clientHeight, short = pcShort(), dock = left == null, O = [];
  const add = (sel, k) => board.querySelectorAll(sel).forEach(e => {
    const q = e.getBoundingClientRect(), l = Math.max(0, q.left - br.left) - 2, t = Math.max(0, q.top - br.top) - 2, r = Math.min(W, q.right - br.left) + 2, b = Math.min(H, q.bottom - br.top) + 2;
    if (r - l > 5 && b - t > 5) O.push({l, t, r, b, a: (r - l) * (b - t), w: k * (e.matches(".sel,.act,.ghost") ? 2 : 1)});
  });
  add(PC_SOLID, 1); add(PC_SOFT, .4);
  const put = (l, t) => { d.style.left = l + sx + "px"; d.style.top = t + sy + "px"; d.style.bottom = "auto"; d.style.transform = "none"; };
  const best = () => {
    const w = d.offsetWidth, h = d.offsetHeight, X = Math.max(4, W - w - 4), Y = Math.max(2, H - h - 4);
    const l0 = Math.max(4, Math.min(dock ? (W - w) / 2 : left + d.pcw / 2 - sx - w / 2, X)), t0 = Math.max(2, Math.min(dock ? Y : top - sy, Y)), st = short ? 8 : 14, D = Math.hypot(W, H);
    let B = {c: pcCover(O, l0, t0, w, h), l: l0, t: t0}; B.s = B.c;
    if (B.c) for (let t = 2; ; t = Math.min(Y, t + st)) {
      for (let l = 4; ; l = Math.min(X, l + st)) {
        const c = pcCover(O, l, t, w, h), s = c + .6 * Math.hypot(l - l0, t - t0) / D;
        if (s < B.s) B = {c, s, l, t};
        if (l >= X) break;
      }
      if (t >= Y) break;
    }
    return B;
  };
  const show = () => {
    d.classList.remove("pc-nar", "pc-tight", "pc-fold"); d.style.width = "";
    d.style.left = "0"; d.style.transform = "none";
    if (short && PC_FOLD.h === html) {
      d.classList.add("pc-fold");
      d.innerHTML = `<button class="tbtn" type="button" aria-expanded="false">▴ Show options</button>`;
      d.firstChild.addEventListener("click", ev => { ev.stopPropagation(); PC_FOLD.h = ""; d.innerHTML = html; show(); });
      d.pcw = d.offsetWidth;
      const B = best(); put(B.l, B.t);
      return;
    }
    d.pcw = d.offsetWidth;
    const gap = pcGap(svg, board), x1 = W - gap;
    let B = null;
    const side = short && gap >= PC_STRIP && (dock || d.offsetWidth * d.offsetHeight > 14000);
    if (!side) B = best();
    if (short && gap >= PC_STRIP && (side || B.c)) {
      d.classList.add("pc-nar"); d.style.width = gap - 8 + "px";
      if (d.offsetHeight > H - 4) d.classList.add("pc-tight");
      const h = d.offsetHeight, l = !dock && pcMid(svg) && left + d.pcw / 2 - sx < W / 2 ? 4 : x1 + 4;
      const t = Math.max(2, dock ? H - h - 6 : Math.min(top - sy, H - h - 4)), c = pcCover(O, l, t, gap - 8, h);
      if (h <= H - 4 && (!B || c < B.c)) B = {c, l, t};
      else { d.classList.remove("pc-nar", "pc-tight"); d.style.width = ""; B = B || best(); }
      if (side && B.c) {
        const k = [...d.classList];
        d.classList.remove("pc-nar", "pc-tight"); d.style.width = "";
        const q = best();
        if (q.c < B.c) B = q; else { d.className = k.join(" "); if (k.includes("pc-nar")) d.style.width = gap - 8 + "px"; }
      }
    }
    if (short && B.c && !d.classList.contains("pc-nar")) {
      d.classList.add("pc-tight");
      const q = best();
      if (q.c < B.c) B = q; else d.classList.remove("pc-tight");
    }
    if (B.c > .2 && PC_SLIDE.no !== html && pcCanSlide(svg, board)) {
      PC_SLIDE.h = html;
      d.classList.remove("pc-nar", "pc-tight"); d.style.width = "";
      const dx = pcSlide(svg);
      pcPlace(board, svg, d, html, dock ? left : left + dx, top);
      if (d.classList.contains("pc-nar")) return;
      PC_SLIDE.h = ""; PC_SLIDE.no = html;
      svg.setAttribute("preserveAspectRatio", pcPar());
      d.className = cls; d.innerHTML = html;
      pcPlace(board, svg, d, html, left, top);
      PC_SLIDE.no = "";
      return;
    }
    put(B.l, B.t);
    if (short && B.c > .2) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "pc-min"; b.textContent = "▾"; b.setAttribute("aria-label", "Hide this popup to see the map");
      b.addEventListener("click", ev => { ev.stopPropagation(); PC_FOLD.h = html; show(); });
      d.appendChild(b);
      if (B.t < 16) b.classList.add("lo");
    }
  };
  show();
}
