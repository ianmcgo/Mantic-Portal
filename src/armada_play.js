const AP_LS = "ewp_armada_play_v1";
const AP_W = 48, AP_H = 48;
const AP_MM = 25.4;
const AP_BASE = {T: [30, 30], S: [50, 30], M: [70, 30], L: [100, 30], XL: [125, 30]};
const AP_SZN = {T: 1, S: 2, M: 3, L: 4, XL: 5};
const AP_OUT = ["Flier", "Fortification", "Sea Monster"];
const AP_SPEED = ["Anchored", "Steady", "Battle", "Full"];
const AP_CREWN = ["Regular", "Inexperienced", "Veteran"];
const AP_SKILL = [5, 6, 4];
const AP_WIND = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];
const AP_SIDE = ["You", "AI"];
const AP_UPDATES = [
  ["v1.120", "Armada Play AI opens: pick two fleets, a Map Pack sea, roll off and deploy ship by ship. Movement comes next."]
];
const AP_PLANNED = ["Movement, turning, collisions and terrain", "Shooting, damage, nerve and surrender", "Boarding actions and squadrons", "Smarter AI with Easy, Normal and Hard", "Scenarios 2 to 10, Full Wind rules and squalls", "Crew levels, upgrades and special rules"];
const AP = {g: null, view: null, drag: null, dragT: 0, menu: null, sel: null, setup: {}, saved: null, side: false};

function apB(u) { return ((AR_UNITS[u.fac] || []).find(s => s.id === u.cid)) || null; }
function apSt(u, k) { const b = apB(u); return b ? +(b.stats[k] || 0) : 0; }
function apLen(u) { const b = apB(u); return (AP_BASE[(b && b.size) || "M"] || AP_BASE.M)[0] / AP_MM; }
function apWid(u) { const b = apB(u); return (AP_BASE[(b && b.size) || "M"] || AP_BASE.M)[1] / AP_MM; }
function apUnit(id) { return AP.g ? AP.g.units.find(u => u.id === id) : null; }
function apIn(u) { return u.x != null && !u.dead && !u.off; }
function apRoll(n) { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n + 1; }

function apLists() { return (typeof arLists !== "undefined" ? arLists : []).filter(l => l.faction !== "sea-monsters" && (l.units || []).some(u => { const b = arBase(u); return b && !AP_OUT.includes(b.type); })); }

function apFwd(a) { const r = a * Math.PI / 180; return [Math.sin(r), -Math.cos(r)]; }
function apRt(a) { const r = a * Math.PI / 180; return [Math.cos(r), Math.sin(r)]; }
function apCorners(u, x, y, a) {
  x = x == null ? u.x : x; y = y == null ? u.y : y; a = a == null ? u.a : a;
  const f = apFwd(a), r = apRt(a), L = apLen(u) / 2, W = apWid(u) / 2;
  return [[x + f[0] * L - r[0] * W, y + f[1] * L - r[1] * W], [x + f[0] * L + r[0] * W, y + f[1] * L + r[1] * W], [x - f[0] * L + r[0] * W, y - f[1] * L + r[1] * W], [x - f[0] * L - r[0] * W, y - f[1] * L - r[1] * W]];
}
function apAxes(P) { const out = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; out.push([-dy / l, dx / l]); } return out; }
function apProj(P, ax) { let lo = Infinity, hi = -Infinity; P.forEach(p => { const d = p[0] * ax[0] + p[1] * ax[1]; if (d < lo) lo = d; if (d > hi) hi = d; }); return [lo, hi]; }
function apOverlap(A, B, pad) {
  pad = pad || 0;
  for (const ax of apAxes(A).concat(apAxes(B))) { const a = apProj(A, ax), b = apProj(B, ax); if (a[1] + pad <= b[0] || b[1] + pad <= a[0]) return false; }
  return true;
}
function apSegD(p, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy; let t = l ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); }
function apSegX(a, b, c, d) {
  const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b);
}
function apPolyD(A, B) {
  if (apOverlap(A, B)) return 0;
  let m = Infinity;
  for (let i = 0; i < A.length; i++) for (let j = 0; j < B.length; j++) {
    m = Math.min(m, apSegD(A[i], B[j], B[(j + 1) % B.length]), apSegD(B[j], A[i], A[(i + 1) % A.length]));
  }
  return m;
}
function apInPoly(p, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }

function apTerPoly(f) {
  const k = f[0], P = [];
  if (k === "i") {
    const r = f[3] / 2, rr = r * 0.45, c = r - rr;
    [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([sx, sy], q) => { for (let i = 0; i <= 6; i++) { const t = (q * 90 + i * 15) * Math.PI / 180; P.push([f[1] + sx * c + Math.cos(t) * rr, f[2] + sy * c + Math.sin(t) * rr]); } });
    return apHull(P);
  }
  if (k === "s") { const t0 = f[3] * Math.PI / 180; for (let i = 0; i < 20; i++) { const t = i / 20 * Math.PI * 2, x = 2.4 * Math.cos(t), y = 0.95 * Math.sin(t); P.push([f[1] + x * Math.cos(t0) - y * Math.sin(t0), f[2] + x * Math.sin(t0) + y * Math.cos(t0)]); } return P; }
  if (k === "r") { for (let i = 0; i < 12; i++) { const t = i / 12 * Math.PI * 2; P.push([f[1] + 0.85 * Math.cos(t), f[2] + 0.85 * Math.sin(t)]); } return P; }
  if (k === "h") return [[f[1] - 3, f[2] - 2.6], [f[1] + 3, f[2] - 2.6], [f[1] + 3, f[2] + 1.2], [f[1] - 3, f[2] + 1.2]];
  return P;
}
function apHull(P) {
  const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  p.forEach(q => { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); });
  p.slice().reverse().forEach(q => { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); });
  return lo.slice(0, -1).concat(up.slice(0, -1));
}

function apMaps(scn) { return (typeof AR_MAPS !== "undefined" ? AR_MAPS : []).filter(m => m.s && m.s[String(scn)]); }
function apZones(g) { return [{x: 12, y: AP_H - 6, w: AP_W - 24, h: 6}, {x: 12, y: 0, w: AP_W - 24, h: 6}]; }
function apWhollyIn(P, z) { return P.every(p => p[0] >= z.x - 1e-6 && p[0] <= z.x + z.w + 1e-6 && p[1] >= z.y - 1e-6 && p[1] <= z.y + z.h + 1e-6); }

function apNew(pl, ol, opt) {
  const g = {v: 1, scn: 1, turn: 0, phase: "roll", names: [pl.name, ol.name], fids: [pl.faction, ol.faction], units: [], log: [], vp: [0, 0], wind: null, ter: [], map: 0, dif: opt.dif || "n", eSeed: Math.floor(Math.random() * 1e9), dep: null, depSide: null, roll: null, nid: 1, maxTurn: 8};
  const maps = apMaps(1);
  const m = opt.map === "r" || !opt.map ? maps[apRoll(maps.length) - 1] : maps.find(x => String(x.n) === String(opt.map)) || maps[0];
  g.map = m ? m.n : 1;
  g.ter = (m ? m.f : []).map(f => ({k: f[0], f: f.slice(), poly: apTerPoly(f)}));
  const cnt = {};
  [pl, ol].forEach((l, side) => (l.units || []).forEach(e => {
    const b = arBase(e);
    if (!b || AP_OUT.includes(b.type)) return;
    const ini = (e.cn || b.name).split(/[\s-]+/).filter(w => /^[A-Za-z]/.test(w)).map(w => w[0].toUpperCase()).join("").slice(0, 3) || "S";
    const k = side + ini;
    cnt[k] = (cnt[k] || 0) + 1;
    g.units.push({id: "u" + g.nid++, side, cid: e.cid, fac: e.fac || l.faction, crew: e.crew || 0, cn: e.cn || "", nm: e.cn || b.name, ini, x: null, y: null, a: side ? 180 : 0, sp: 2, dmg: 0, act: false});
  }));
  g.units.forEach(u => { const n = g.units.filter(v => v.side === u.side && v.ini === u.ini).length; u.lbl = u.ini + (n > 1 ? g.units.filter(v => v.side === u.side && v.ini === u.ini).indexOf(u) + 1 : ""); });
  apLog(g, `Scenario 1, Maritime Patrol, on Map Pack map ${g.map}. ${g.turn ? "" : "Roll off to choose deployment zones."}`);
  AP.g = g; AP.view = null; AP.sel = null;
  apSave();
  return g;
}

function apLog(g, t, side) { g.log.push({r: g.turn, s: side == null ? -1 : side, t}); if (g.log.length > 400) g.log.splice(0, g.log.length - 400); }
function apSave() { if (AP.nosave) return; try { localStorage.setItem(AP_LS, JSON.stringify(AP.g)); } catch (e) {} }
function apLoadSaved() { try { const g = JSON.parse(localStorage.getItem(AP_LS) || "null"); return g && g.v === 1 && g.units ? g : null; } catch (e) { return null; } }

function apMirror(g) {
  g.ter.forEach(t => {
    t.f[1] = AP_W - t.f[1]; t.f[2] = AP_H - t.f[2];
    t.poly = apTerPoly(t.f);
  });
}

function apRollOff() {
  const g = AP.g;
  let a = apRoll(6), b = apRoll(6), n = 0;
  const rolls = [[a, b]];
  while (a === b && n++ < 20) { a = apRoll(6); b = apRoll(6); rolls.push([a, b]); }
  g.roll = rolls;
  g.rollWin = a > b ? 0 : 1;
  apLog(g, `Deployment roll-off: you ${rolls.map(r => r[0]).join(", then ")}, AI ${rolls.map(r => r[1]).join(", then ")}. ${g.rollWin ? "The AI" : "You"} won.`);
  const after = () => {
    if (g.rollWin === 1) {
      const north = Math.random() < 0.5;
      g.aiZone = north ? "north" : "south";
      if (!north) apMirror(g);
      apLog(g, `The AI picks the ${g.aiZone} zone and deploys first. Your zone is shown at the bottom.`, 1);
      apStartDeploy(1);
    } else { g.phase = "zone"; apSave(); apRender(); }
  };
  g.phase = "rolled";
  apSave();
  const waves = () => rolls.map((r, i) => ({label: i ? "Tie, roll again" : "Deployment roll-off (D6)", split: 1, dice: [pcDie("d6", r[0], "S", r[0] > r[1]), pcDie("d6", r[1], "A", r[1] > r[0])]}));
  apRender();
  if (!pcDice(waves, `<b>${g.rollWin ? "AI wins" : "You win"}</b><small>You ${a} · AI ${b}</small>`, null, after)) after();
}

function apPickZone(z) {
  const g = AP.g;
  if (z === "north") apMirror(g);
  apLog(g, `You pick the ${z} zone and deploy first. Your zone is shown at the bottom.`, 0);
  apStartDeploy(0);
}

function apStartDeploy(first) {
  const g = AP.g;
  g.phase = "deploy"; g.depSide = first; g.depFirst = first;
  apSave();
  apDeployNext();
}

function apToDeploy(side) { return AP.g.units.filter(u => u.side === side && u.x == null); }

function apDeployNext() {
  const g = AP.g;
  if (g.phase !== "deploy") return;
  const left = [apToDeploy(0).length, apToDeploy(1).length];
  if (!left[0] && !left[1]) { apEndDeploy(); return; }
  if (!left[g.depSide]) g.depSide = 1 - g.depSide;
  if (g.depSide === 1) {
    apSave(); apRender();
    clearTimeout(AP.timer);
    AP.timer = setTimeout(() => { apAIDeploy(); }, AP.fast ? 0 : 350);
    return;
  }
  const nxt = apToDeploy(0)[0];
  AP.place = {id: nxt.id, x: null, y: null, a: 0};
  apSave(); apRender();
}

function apPlaceOK(u, x, y, a) {
  const g = AP.g, P = apCorners(u, x, y, a), z = apZones(g)[u.side];
  if (!apWhollyIn(P, z)) return "Ships must be wholly inside your deployment zone.";
  if (g.units.some(v => v !== u && v.x != null && apOverlap(P, apCorners(v)))) return "Too close to another ship.";
  if (g.ter.some(t => apOverlap(P, t.poly))) return "Ships cannot be placed on terrain.";
  return "";
}

function apSpotsIn(u, side) {
  const z = apZones(AP.g)[side], out = [];
  for (let x = z.x + 1; x <= z.x + z.w - 1; x += 1) for (let y = z.y + 1; y <= z.y + z.h - 1; y += 0.5) out.push([x, y]);
  return out;
}

function apAIDeploy() {
  const g = AP.g;
  if (!g || g.phase !== "deploy" || g.depSide !== 1) return;
  const u = apToDeploy(1)[0];
  if (!u) { apDeployNext(); return; }
  const mine = g.units.filter(v => v.side === 1 && v.x != null);
  const cx = mine.length ? mine.reduce((s, v) => s + v.x, 0) / mine.length : AP_W / 2 + (Math.random() - 0.5) * 10;
  let best = null;
  apSpotsIn(u, 1).forEach(([x, y]) => {
    if (apPlaceOK(u, x, y, 180)) return;
    const s = -Math.abs(x - cx) * 0.6 + (apB(u).type === "Main Battle Ship" ? -Math.abs(x - AP_W / 2) * 0.3 : 0) + y * 0.2 + Math.random() * 3;
    if (!best || s > best.s) best = {x, y, s};
  });
  if (!best) best = {x: 12 + Math.random() * 24, y: 3};
  u.x = best.x; u.y = best.y; u.a = 180;
  apLog(g, `AI deploys ${u.lbl} ${u.nm}.`, 1);
  g.depSide = 0;
  apDeployNext();
}

function apPlaceTap(p) {
  const g = AP.g, pl = AP.place;
  if (!pl || g.phase !== "deploy" || g.depSide !== 0) return;
  const u = apUnit(pl.id), z = apZones(g)[0];
  const P = apCorners(u, 0, 0, pl.a);
  const ex = Math.max(...P.map(q => Math.abs(q[0]))), ey = Math.max(...P.map(q => Math.abs(q[1])));
  pl.x = Math.max(z.x + ex, Math.min(z.x + z.w - ex, p.x));
  pl.y = Math.max(z.y + ey, Math.min(z.y + z.h - ey, p.y));
  pl.why = apPlaceOK(u, pl.x, pl.y, pl.a);
  apRender();
}

function apPlaceRot(d) {
  const pl = AP.place;
  if (!pl) return;
  pl.a = ((pl.a + d) % 360 + 360) % 360;
  if (pl.x != null) apPlaceTap({x: pl.x, y: pl.y}); else apRender();
}

function apPlaceDone() {
  const g = AP.g, pl = AP.place;
  if (!pl || pl.x == null) return;
  const u = apUnit(pl.id);
  const why = apPlaceOK(u, pl.x, pl.y, pl.a);
  if (why) { toast(why); return; }
  u.x = pl.x; u.y = pl.y; u.a = pl.a;
  apLog(g, `You deploy ${u.lbl} ${u.nm}.`, 0);
  AP.place = null;
  g.depSide = 1;
  apDeployNext();
}

function apEndDeploy() {
  const g = AP.g;
  AP.place = null;
  const r = apRoll(6);
  g.wind = r <= 3 ? 6 : 2;
  g.phase = "wind0";
  apLog(g, `Initial wind: rolled ${r}, the wind blows from the ${AP_WIND[g.wind]}.`);
  apSave();
  const go = () => { g.phase = "ready"; g.turn = 1; apLog(g, "All ships start at battle speed. Turn 1 begins."); apSave(); apRender(); };
  apRender();
  if (!pcDice(() => [{label: "Initial wind (D6): 1-3 west, 4-6 east", dice: [pcDie("d6", r, "W")]}], `<b>Wind from the ${AP_WIND[g.wind]}</b><small>Rolled ${r}</small>`, null, go)) go();
}

function apOpen() {
  let el = document.getElementById("ap");
  if (!el) {
    el = document.createElement("div");
    el.id = "ap";
    el.className = "sk ap";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Armada: play against the AI");
    document.body.appendChild(el);
    el.addEventListener("click", apClick);
    el.addEventListener("change", apChange);
  }
  if (!AP.g) { const s = apLoadSaved(); if (s && s.phase !== "over") AP.saved = s; }
  el.classList.add("open");
  document.body.classList.add("sk-on");
  try { localStorage.setItem(AP_LS + ":open", "1"); } catch (e) {}
  if (matchMedia("(pointer:coarse)").matches) pcFull(true);
  if (!AP.fsL) { AP.fsL = true; document.addEventListener("fullscreenchange", () => { const e = document.getElementById("ap"); if (e && e.classList.contains("open")) apRender(); }); }
  apRender();
}

function apClose() {
  clearTimeout(AP.timer);
  const el = document.getElementById("ap");
  if (el) el.classList.remove("open");
  document.body.classList.remove("sk-on");
  try { localStorage.removeItem(AP_LS + ":open"); } catch (e) {}
  pcFull(false);
}

function apResume() {
  if (!AP.saved) return;
  AP.g = AP.saved; AP.saved = null; AP.view = null; AP.place = null;
  const g = AP.g;
  if (g.phase === "deploy") apDeployNext();
  else if (g.phase === "rolled" || g.phase === "roll") { g.phase = "roll"; apRender(); }
  else if (g.phase === "wind0") { g.phase = "ready"; g.turn = 1; apRender(); }
  else apRender();
}

window.addEventListener("load", () => {
  let re = false;
  try { re = localStorage.getItem(AP_LS + ":open") === "1"; } catch (e) {}
  if (!re || typeof game === "undefined" || game !== "ar") return;
  setTimeout(() => { try { apOpen(); if (AP.saved) apResume(); } catch (e) {} }, 60);
});

function apApplyView() {
  if (AP.vRaf) return;
  AP.vRaf = requestAnimationFrame(() => {
    AP.vRaf = 0;
    const svg = document.getElementById("apSvg");
    if (!svg) return;
    svg.setAttribute("viewBox", pcVB(AP, AP_W, AP_H));
    document.querySelectorAll("#ap .sk-float").forEach(x => x.remove());
    apFloat();
    const r = document.querySelector("#ap .sk-vreset");
    if (r) r.hidden = !AP.view;
  });
}
function apZoomAt(cx, cy, f) { if (pcZoomAt(AP, document.getElementById("apSvg"), AP_W, AP_H, cx, cy, f)) apApplyView(); }
function apPt(ev) {
  const svg = document.getElementById("apSvg"), m = svg && svg.getScreenCTM();
  if (!m) return {x: 0, y: 0};
  const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
  const p = pt.matrixTransform(m.inverse());
  return {x: p.x, y: p.y};
}
function apHit(p) {
  const g = AP.g;
  return g.units.find(u => apIn(u) && apInPoly([p.x, p.y], apCorners(u))) || null;
}
function apDragPick(ev) {
  const pl = AP.place;
  if (!pl || pl.x == null) return null;
  const u = apUnit(pl.id), p = apPt(ev);
  return apInPoly([p.x, p.y], apCorners(u, pl.x, pl.y, pl.a)) ? u : null;
}
function apDragMove(svg, ev) {
  const D = AP.drag;
  if (!D) return;
  if (!D.moved && Math.hypot(ev.clientX - D.x, ev.clientY - D.y) < 5) return;
  D.moved = true; AP.dragT = Date.now();
  apPlaceTap(apPt(ev));
}
function apDragEnd(svg, ok) { if (AP.drag && AP.drag.moved) AP.dragT = Date.now(); AP.drag = null; }

function apBoardClick(ev) {
  if (AP.dragT && Date.now() - AP.dragT < 300) return;
  const g = AP.g, p = apPt(ev);
  if (AP.place && g.phase === "deploy") { apPlaceTap(p); return; }
  const h = apHit(p);
  AP.sel = h ? h.id : null;
  apRender();
}

function apShipSvg(u, x, y, a, cls) {
  const L = apLen(u), W = apWid(u), b = apB(u);
  const sq = b && b.sq;
  const hx = L / 2, hw = W / 2;
  const boat = (cx, bl, bw) => `M${cx.toFixed(3)},${(-bl).toFixed(3)} C${(cx + bw * 0.7).toFixed(3)},${(-bl * 0.6).toFixed(3)} ${(cx + bw).toFixed(3)},${(-bl * 0.2).toFixed(3)} ${(cx + bw * 0.85).toFixed(3)},${(bl * 0.9).toFixed(3)} L${(cx - bw * 0.85).toFixed(3)},${(bl * 0.9).toFixed(3)} C${(cx - bw).toFixed(3)},${(-bl * 0.2).toFixed(3)} ${(cx - bw * 0.7).toFixed(3)},${(-bl * 0.6).toFixed(3)} ${cx.toFixed(3)},${(-bl).toFixed(3)} Z`;
  const hullPath = sq ? [-0.55, 0, 0.55].map(c => boat(c * hw, hx * 0.82, hw * 0.24)).join(" ") : boat(0, hx * 0.98, hw * 0.82);
  const masts = sq ? "" : [-0.35, 0.05, 0.45].slice(0, L > 3 ? 3 : L > 2 ? 2 : 1).map(t => `<circle cx="0" cy="${(t * hx).toFixed(3)}" r="${(hw * 0.22).toFixed(3)}" class="ap-mast"/>`).join("");
  const fs = Math.min(0.62, W * 0.48);
  return `<g class="ap-ship s${u.side} ${cls || ""}${AP.sel === u.id ? " sel" : ""}" transform="translate(${x.toFixed(3)} ${y.toFixed(3)}) rotate(${a.toFixed(2)})"><rect x="${(-hw).toFixed(3)}" y="${(-hx).toFixed(3)}" width="${W.toFixed(3)}" height="${L.toFixed(3)}" rx="0.06" class="ap-base"/><path d="${hullPath}" class="ap-hull"/>${masts}<g transform="rotate(${(-a).toFixed(2)})"><text class="ap-lbl" y="${(fs * 0.35).toFixed(3)}" font-size="${fs.toFixed(2)}">${esc(u.lbl)}</text></g></g>`;
}

function apSeaDefs() {
  return `<defs><radialGradient id="apSea" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#2f6f8f"/><stop offset="0.6" stop-color="#1f5675"/><stop offset="1" stop-color="#143b55"/></radialGradient>
    <pattern id="apWave" width="6" height="4" patternUnits="userSpaceOnUse"><path d="M0,2 q1.5,-1 3,0 t3,0" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="0.12"/></pattern>
    <pattern id="apSand" width="1" height="1" patternUnits="userSpaceOnUse"><circle cx=".3" cy=".4" r=".08" fill="rgba(120,90,30,.35)"/><circle cx=".75" cy=".8" r=".06" fill="rgba(120,90,30,.3)"/></pattern>
    <radialGradient id="apIsle" cx="45%" cy="40%" r="70%"><stop offset="0" stop-color="#8fa04a"/><stop offset="0.65" stop-color="#6c7f34"/><stop offset="1" stop-color="#4c5a24"/></radialGradient></defs>`;
}

function apTerSvg(t) {
  const pts = t.poly.map(p => p[0].toFixed(2) + "," + p[1].toFixed(2)).join(" ");
  if (t.k === "i") return `<polygon points="${pts}" class="ap-shore"/><polygon points="${pts}" class="ap-isle"/>`;
  if (t.k === "s") return `<polygon points="${pts}" class="ap-sand"/><polygon points="${pts}" fill="url(#apSand)"/>`;
  if (t.k === "r") return `<polygon points="${pts}" class="ap-rock"/>`;
  if (t.k === "h") return `<polygon points="${pts}" class="ap-harb"/>`;
  return "";
}

function apWindSvg(g) {
  if (g.wind == null) return "";
  const pos = [[24, -2.2], [AP_W + 1.6, -1.6], [AP_W + 2.2, 24], [AP_W + 1.6, AP_H + 1.6], [24, AP_H + 2.2], [-1.6, AP_H + 1.6], [-2.2, 24], [-1.6, -1.6]][g.wind];
  const ang = g.wind * 45 + 180;
  return `<g class="ap-wind" transform="translate(${pos[0]} ${pos[1]})"><circle r="1.6" class="ap-wrose"/><g transform="rotate(${ang})"><path d="M0,-1.25 L0.55,0.6 L0,0.2 L-0.55,0.6 Z" class="ap-warrow"/></g><text y="2.75" class="ap-wtxt">Wind</text></g>`;
}

function apSvg() {
  const g = AP.g, out = [apSeaDefs()];
  out.push(`<rect x="-6" y="-6" width="${AP_W + 12}" height="${AP_H + 12}" class="ap-surr"/>`);
  out.push(`<rect x="0" y="0" width="${AP_W}" height="${AP_H}" fill="url(#apSea)"/><rect x="0" y="0" width="${AP_W}" height="${AP_H}" fill="url(#apWave)"/>`);
  if (["roll", "rolled", "zone", "deploy"].includes(g.phase)) apZones(g).forEach((z, i) => out.push(`<rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" class="ap-zone z${i}"/><text x="${z.x + z.w / 2}" y="${z.y + z.h / 2 + 0.35}" class="ap-ztxt">${i ? "AI zone" : "Your zone"}</text>`));
  g.ter.forEach(t => out.push(apTerSvg(t)));
  g.units.filter(apIn).forEach(u => out.push(apShipSvg(u, u.x, u.y, u.a)));
  const pl = AP.place;
  if (pl && pl.x != null) out.push(apShipSvg(apUnit(pl.id), pl.x, pl.y, pl.a, "ghost" + (pl.why ? " bad" : "")));
  out.push(apWindSvg(g));
  out.push(`<rect x="0" y="0" width="${AP_W}" height="${AP_H}" class="ap-frame"/>`);
  return `<svg id="apSvg" viewBox="${pcVB(AP, AP_W, AP_H)}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">${out.join("")}</svg>`;
}

function apFloatSpec() {
  const g = AP.g;
  if (!g) return null;
  if (g.phase === "roll") return {x: 24, y: 24, r: 0, h: `<button class="tbtn primary" data-ap="rolloff">🎲 Roll off for deployment</button>`};
  if (g.phase === "zone") return {x: 24, y: 24, r: 0, h: `<span class="sk-fwhy">You won the roll-off. Pick your deployment zone; you place the first ship.</span><button class="tbtn primary" data-ap="zone" data-z="south">South zone</button><button class="tbtn primary" data-ap="zone" data-z="north">North zone</button>`};
  if (g.phase === "deploy" && AP.place) {
    const pl = AP.place, u = apUnit(pl.id);
    if (pl.x == null) return {x: 24, y: 22, r: 0, h: `<span class="sk-fwhy">Tap inside your zone to place ${esc(u.lbl)} ${esc(u.nm)}</span><button class="tbtn" data-ap="rot" data-d="-45">↺ 45°</button><button class="tbtn" data-ap="rot" data-d="45">↻ 45°</button>`};
    return {x: pl.x, y: pl.y, r: apLen(u) / 2 + 0.4, h: `${pl.why ? `<span class="sk-fwhy">${esc(pl.why)}</span>` : ""}<button class="tbtn" data-ap="rot" data-d="-15">↺ 15°</button><button class="tbtn" data-ap="rot" data-d="15">↻ 15°</button><button class="tbtn primary" data-ap="place" ${pl.why ? "disabled" : ""}>✓ Place ${esc(u.lbl)}</button>`};
  }
  if (g.phase === "ready") return {x: 24, y: 24, r: 0, h: `<span class="sk-fwhy">Turn 1 is ready. Ship movement, shooting and the AI's turns arrive in the next updates.</span>`};
  return null;
}

function apFloat() {
  const el = document.getElementById("ap"), svg = document.getElementById("apSvg");
  const board = el && el.querySelector(".sk-board");
  if (!board || !svg) return;
  const f = apFloatSpec();
  if (!f) return;
  const m = svg.getScreenCTM(), br = board.getBoundingClientRect();
  if (!m) return;
  const px = m.a * f.x + m.e - br.left, py = m.d * (f.y + f.r) + m.f - br.top;
  const d = document.createElement("div");
  d.className = "sk-float";
  d.innerHTML = f.h;
  board.appendChild(d);
  const w = d.offsetWidth, h = d.offsetHeight;
  const left = Math.max(4, Math.min(px - w / 2, board.clientWidth - w - 4));
  let top = py + 6;
  if (top + h > board.clientHeight - 4) top = m.d * (f.y - f.r) + m.f - br.top - h - 6;
  d.style.left = left + "px";
  d.style.top = Math.max(2, top) + "px";
}

function apArcTxt(b) {
  const A = b.arcs || {};
  return Object.keys(A).map(k => `${({front: "Bow", rear: "Stern", broadside: "Broadsides", broadside2: "Other broadside", all: "All arcs"})[k] || k}: ${A[k].join(", ")}`).join(" · ");
}

function apLeftHtml() {
  const g = AP.g, u = AP.sel && apUnit(AP.sel);
  let a = `<div class="sk-lh">Selected ship</div>`;
  if (u) {
    const b = apB(u);
    a += `<div class="sk-lsu"><div><b class="s${u.side}">${esc(u.lbl)}</b> ${esc(u.nm)}<small>${u.side ? "AI" : "Yours"} · ${esc(b.type)} · ${esc(AR_SIZE[b.size] || b.size)} · ${AP_CREWN[u.crew]} crew</small></div></div>
      <div class="sk-conds"><span class="sk-cond">${AP_SPEED[u.sp]} speed</span><span class="sk-cond">Damage ${u.dmg}</span></div>
      <div class="ap-card">${typeof arCardHtml === "function" ? arCardHtml(b, {fac: (AR_FACTIONS.find(f => f.id === u.fac) || {}).name || ""}) : ""}</div>`;
  } else a += `<p class="sk-muted">Tap a ship on the map to see its card here.</p>`;
  let mid = "";
  if (g.phase === "deploy" || g.phase === "zone" || g.phase === "roll" || g.phase === "rolled") {
    const us = apToDeploy(0);
    mid = `<div class="sk-lh">Still to deploy <small>${us.length}</small></div>${us.length ? `<div class="sk-lact">${us.map(x => `<button class="sk-lu ${AP.place && AP.place.id === x.id ? "on" : ""}" data-apdep="${x.id}" ${g.phase === "deploy" && g.depSide === 0 ? "" : "disabled"}><span><b>${esc(x.lbl)}</b> ${esc(x.nm)}<small>${esc(apB(x).type)} · ${esc(apB(x).size)}</small></span></button>`).join("")}</div>` : `<p class="sk-muted">All your ships are deployed.</p>`}`;
  } else {
    mid = `<div class="sk-lh">Fleets</div>${[0, 1].map(s => `<p class="sk-muted"><b class="s${s}">${esc(g.names[s])}</b>: ${g.units.filter(x => x.side === s && apIn(x)).map(x => esc(x.lbl)).join(", ")}</p>`).join("")}`;
  }
  const logs = g.log.slice(-150).reverse();
  const c = `<div class="sk-lh">Battle log</div><ol class="sk-llog">${logs.map(l => `<li class="ls${l.s}">${l.r ? `<small>T${l.r}</small> ` : ""}${esc(l.t)}</li>`).join("")}</ol>`;
  return `<aside class="sk-left"><section class="sk-lb sk-lb1">${a}</section><section class="sk-lb sk-lb2">${mid}</section><section class="sk-lb sk-lb3">${c}</section></aside>`;
}

function apLeftFit() {
  const body = document.querySelector("#ap .sk-game .sk-body");
  if (!body) return;
  const W = body.clientWidth, H = body.clientHeight, small = H < 520;
  const L = Math.round(Math.max(small ? 170 : 240, Math.min(small ? 300 : 440, W - H * (AP_W + 1) / (AP_H + 1))));
  body.style.setProperty("--skl", L + "px");
}

function apMenuHtml() {
  const fs = !!document.fullscreenElement, canFs = !!document.documentElement.requestFullscreen;
  if (AP.menu === "updates") return `<div class="sk-menu wide" role="menu"><button class="sk-mi" data-ap="menuback">‹ Settings</button><h4>Updates</h4><div class="sk-upd"><b>Coming next</b><ul>${AP_PLANNED.map(t => `<li>${esc(t)}</li>`).join("")}</ul><b>Done</b><ul>${AP_UPDATES.slice().reverse().map(([v, t]) => `<li><b>${esc(v)}</b> ${esc(t)}</li>`).join("")}</ul></div></div>`;
  return `<div class="sk-menu" role="menu">${canFs ? `<button class="sk-mi" role="menuitem" data-ap="fs">${fs ? "⤡ Exit full screen" : "⛶ Full screen"}</button>` : ""}<button class="sk-mi" role="menuitem" data-ap="msave">💾 Save match</button><button class="sk-mi" role="menuitem" data-ap="mload">📂 Load match</button>
    <div class="sk-msec">Info</div><button class="sk-mi" role="menuitem" data-ap="mrules">📖 Armada rules</button><button class="sk-mi" role="menuitem" data-ap="mupd">🆕 Updates</button>
    <button class="sk-mi" role="menuitem" data-ap="newgame">↺ New game</button><button class="sk-mi exit" role="menuitem" data-ap="close">⏏ Exit to builder</button></div>`;
}

function apBarPhase() {
  const g = AP.g;
  return ({roll: "Deployment roll-off", rolled: "Deployment roll-off", zone: "Choose zone", deploy: "Deployment", wind0: "Initial wind", ready: "Turn 1", over: "Game over"})[g.phase] || g.phase;
}
function apTurnTxt() {
  const g = AP.g;
  if (g.phase === "deploy") return g.depSide === 0 ? "Your ship to place" : "AI is placing";
  if (g.phase === "zone") return "Your choice";
  return "";
}

function apFlagHtml(l, t) {
  const out = (l.units || []).map(e => arBase(e)).filter(b => b && AP_OUT.includes(b.type));
  const sp = new Set();
  (l.units || []).forEach(e => { const b = arBase(e); if (b && !AP_OUT.includes(b.type)) (b.special || []).forEach(r => sp.add(r)); });
  return `<div class="sk-flagset"><b>${esc(t)}: ${esc(l.name)}</b>${out.length ? `<div class="sk-warnline">Left out (no rules for them in the rulebook yet): ${out.map(b => `<span class="sk-chip bad">${esc(b.name)}</span>`).join(" ")}</div>` : ""}${sp.size ? `<div class="sk-warnline">Special rules not used yet: ${[...sp].map(r => `<span class="sk-chip bad">${esc(r)}</span>`).join(" ")}</div>` : ""}<div class="sk-warnline"><small>Crew levels, upgrades, captains, magic items and spellcasters are not used yet.</small></div></div>`;
}

function apSetupHtml() {
  const ls = apLists();
  if (!ls.length) return `<div class="sk-setup"><h2>Armada: play against the AI</h2><p>Build and save an Armada fleet first (with at least one ship that is not a flier or fortification). Then come back here to pick it and an opponent fleet.</p><p><button class="tbtn" data-ap="mload">📂 Load a saved match</button> <button class="tbtn" data-ap="close">Back to the builder</button></p></div>`;
  const S = AP.setup;
  if (!ls.some(l => l.id === S.p)) { let c = null; try { c = store(true, AR_CUR); } catch (e) {} S.p = ls.some(l => l.id === c) ? c : ls[0].id; }
  if (!ls.some(l => l.id === S.o)) S.o = (ls.find(l => l.id !== S.p) || ls[0]).id;
  const fname = id => (AR_FACTIONS.find(f => f.id === id) || {name: id}).name;
  const opt = id => ls.map(l => `<option value="${esc(l.id)}" ${l.id === id ? "selected" : ""}>${esc(l.name)} · ${esc(fname(l.faction))} · ${arPts(l)} pts</option>`).join("");
  const pl = ls.find(l => l.id === S.p), ol = ls.find(l => l.id === S.o), sv = AP.saved;
  const maps = apMaps(1);
  return `<div class="sk-setup">
    <h2>Armada: play against the AI <small>Early access</small></h2>
    <p class="sk-muted">Pick your fleet and the AI's fleet. The game uses the Armada rulebook: ships act one at a time in wind order, each moving, shooting and boarding in turn. This first version sets up the sea and the deployment; movement, shooting and the AI's turns arrive in the next updates.</p>
    ${sv ? `<div class="sk-resume"><b>Game in progress</b>: ${esc(sv.names[0])} vs ${esc(sv.names[1])}. <button class="tbtn primary" data-ap="resume">Resume</button> <button class="tbtn" data-ap="discard">Discard</button></div>` : ""}
    <div class="sk-pick"><label>Your fleet<select id="apP">${opt(S.p)}</select></label><label>AI opponent's fleet<select id="apO">${opt(S.o)}</select></label>
      <label>Sea (Map Pack)<select id="apMap"><option value="r" ${!S.map || S.map === "r" ? "selected" : ""}>Roll a suitable map</option>${maps.map(m => `<option value="${m.n}" ${String(S.map) === String(m.n) ? "selected" : ""}>Map ${m.n}${m.s["1"] === 2 ? " (ideal)" : ""}${m.note ? " · " + esc(m.note.slice(0, 40)) : ""}</option>`).join("")}</select></label>
      <label>AI skill<select id="apDif">${Object.keys(SK_DIF).map(k => `<option value="${k}" ${(S.dif || "n") === k ? "selected" : ""}>${SK_DIF[k][0]}: ${SK_DIF[k][2]}</option>`).join("")}</select></label></div>
    <p class="sk-muted">You can pick the same fleet for both sides for a mirror match.</p>
    <p><button class="tbtn primary sk-big" data-ap="start">Set up the battle</button> <button class="tbtn" data-ap="mload">📂 Load a saved match</button> <button class="tbtn" data-ap="close">Back to the builder</button></p>
    <h3>Scenario</h3>
    <p class="sk-muted">Scenario 1, Maritime Patrol: 48" × 48" sea, zones 6" deep along the north and south edges and 12" in from the sides, 8 turns, points for enemy ships destroyed or surrendered (half for ships badly damaged or that left the table in the last turn). Win by at least 10% of the fleets' total cost. The other nine scenarios come later.</p>
    <div class="sk-flags">${pl ? apFlagHtml(pl, "Your fleet") : ""}${ol ? apFlagHtml(ol, "AI fleet") : ""}</div>
  </div>`;
}

function apRender() {
  const el = document.getElementById("ap");
  if (!el || !el.classList.contains("open") || AP.nosave) return;
  const g = AP.g;
  const rot = `<div class="sk-rot"><div><div class="sk-rot-i">📱↻</div><b>Turn your phone sideways</b><p>Play against the AI only works in landscape.</p><button class="tbtn" data-ap="close">⏏ Exit to builder</button></div></div>`;
  const top = g ? `<div class="sk-tbar"><b class="sk-tname">⚓ <i class="s0">${esc(g.names[0])}</i> <span>vs</span> <i class="s1">${esc(g.names[1])}</i></b><span class="sk-tvp"><i class="s0">${g.vp[0]}</i> – <i class="s1">${g.vp[1]}</i> pts</span>${g.wind != null ? `<span class="sk-tvp">🌬 Wind from the ${AP_WIND[g.wind]}</span>` : ""}<span class="sk-tsp"></span><button class="tbtn${AP.menu ? " on" : ""}" data-ap="menu" aria-haspopup="menu" aria-expanded="${AP.menu ? "true" : "false"}">⚙ Settings ▾</button></div>` : "";
  const bot = g ? `<div class="sk-bbar"><span class="sk-bround">${g.phase === "over" ? "Game over" : g.turn ? `Turn ${g.turn} of ${g.maxTurn}` : "Setup"}</span><span class="sk-bphase">${esc(apBarPhase())}</span><span class="sk-bturn">${esc(apTurnTxt())}</span><span class="sk-tsp"></span></div>` : "";
  const menu = g && AP.menu ? apMenuHtml() : "";
  el.innerHTML = `<input type="file" id="apFile" accept=".json,application/json" hidden>` + (g ? `<div class="sk-game">${top}<div class="sk-body">${apLeftHtml()}<div class="sk-board">${apSvg()}<button class="tbtn sk-vreset" data-ap="vreset" ${AP.view ? "" : "hidden"} title="Show the whole sea">⟲ Whole sea</button></div></div>${bot}${menu}</div>` : `<div class="sk-body setup"><div class="sk-panel">${apSetupHtml()}</div></div>`) + rot;
  const svg = el.querySelector("#apSvg");
  apLeftFit();
  if (svg) {
    svg.addEventListener("click", apBoardClick);
    pcZoomBind(svg, AP, {W: AP_W, H: AP_H, zoom: apZoomAt, pick: apDragPick, dragMove: apDragMove, dragEnd: apDragEnd, apply: apApplyView});
    apFloat();
  }
}

function apStart() {
  const ls = apLists(), S = AP.setup;
  const pl = ls.find(l => l.id === S.p), ol = ls.find(l => l.id === S.o);
  if (!pl || !ol) return;
  AP.saved = null;
  apNew(JSON.parse(JSON.stringify(pl)), JSON.parse(JSON.stringify(ol)), {map: S.map, dif: S.dif});
  apRender();
}

function apExport() {
  const g = AP.g;
  if (!g) return;
  const blob = new Blob([JSON.stringify({kind: "armada-play", g})], {type: "application/json"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `armada-${g.names.join("-vs-").replace(/[^\w-]+/g, "_").slice(0, 60)}-turn${g.turn}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

function apImport(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result), g = d && d.kind === "armada-play" ? d.g : null;
      if (!g || g.v !== 1 || !g.units) throw new Error("bad");
      AP.saved = g; AP.menu = null; apResume(); toast("Match loaded");
    } catch (e) { toast("That file is not a saved Armada match"); }
  };
  r.readAsText(file);
}

function apClick(ev) {
  const t = ev.target.closest("[data-ap],[data-apdep]");
  if (!t) { if (AP.menu && !ev.target.closest(".sk-menu")) { AP.menu = null; apRender(); } return; }
  if (t.dataset.apdep) {
    const g = AP.g;
    if (g && g.phase === "deploy" && g.depSide === 0) { const o = AP.place; AP.place = {id: t.dataset.apdep, x: o ? o.x : null, y: o ? o.y : null, a: o ? o.a : 0}; if (AP.place.x != null) apPlaceTap({x: AP.place.x, y: AP.place.y}); else apRender(); }
    return;
  }
  const k = t.dataset.ap;
  if (k === "close") { apClose(); return; }
  if (k === "start") { apStart(); return; }
  if (k === "resume") { apResume(); return; }
  if (k === "discard") { AP.saved = null; try { localStorage.removeItem(AP_LS); } catch (e) {} apRender(); return; }
  if (k === "menu") { AP.menu = AP.menu ? null : "main"; apRender(); return; }
  if (k === "menuback") { AP.menu = "main"; apRender(); return; }
  if (k === "mupd") { AP.menu = "updates"; apRender(); return; }
  if (k === "fs") { AP.menu = null; pcFull(!document.fullscreenElement); setTimeout(apRender, 300); return; }
  if (k === "msave") { AP.menu = null; apExport(); apRender(); return; }
  if (k === "mload") { AP.menu = null; const f = document.getElementById("apFile"); if (f) f.click(); return; }
  if (k === "mrules") { AP.menu = null; apRender(); if (typeof openRules === "function") openRules(); return; }
  if (k === "newgame") { AP.menu = null; clearTimeout(AP.timer); AP.g = null; AP.place = null; try { localStorage.removeItem(AP_LS); } catch (e) {} apRender(); return; }
  if (k === "vreset") { AP.view = null; apApplyView(); return; }
  if (k === "rolloff") { apRollOff(); return; }
  if (k === "zone") { apPickZone(t.dataset.z); return; }
  if (k === "rot") { apPlaceRot(+t.dataset.d); return; }
  if (k === "place") { apPlaceDone(); return; }
}

function apChange(ev) {
  const t = ev.target;
  if (t.id === "apP") AP.setup.p = t.value;
  else if (t.id === "apO") AP.setup.o = t.value;
  else if (t.id === "apMap") AP.setup.map = t.value;
  else if (t.id === "apDif") AP.setup.dif = t.value;
  else if (t.id === "apFile") { if (t.files && t.files[0]) apImport(t.files[0]); t.value = ""; return; }
  else return;
  apRender();
}
