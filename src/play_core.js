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
      const du = o.pick(ev);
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

function pcDice(waves, sum, extra, done) {
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!waves.length || typeof play3D !== "function" || !dice.anim3d || reduce || R3.busy) return false;
  let fin = false;
  const go = () => { if (fin) return; fin = true; done(); };
  R3.onClose = go; R3.askAns = null;
  Promise.resolve(play3D("sk", {build: () => ({waves: waves(), good: true, sum}), extra})).then(() => { if (!R3.el || !R3.el.classList.contains("open")) { R3.onClose = null; go(); } });
  return true;
}
