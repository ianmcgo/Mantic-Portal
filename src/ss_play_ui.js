const sspF = n => (+n).toFixed(2);
const sspPc = p => p <= 0 ? "0%" : Math.max(1, Math.min(99, Math.round(p * 100))) + "%";
const sspBtn = (k, t, d, cls) => `<button class="tbtn${cls ? " " + cls : ""}" data-ssp="${k}"${d || ""}>${t}</button>`;
const sspImg = n => `images/starsaga/play/${n}.webp`;
const SSP_UPDATES = [["v1.197", "Star Saga Play AI: Mission A, Mission B, Mission 1 and a Showdown against a boss, as the Mercenaries or as the Nexus, on Easy, Normal and Hard, with a win-rate simulator."], ["v1.206", "Pass and play: two people on one device, with your own names, a pass the device screen and a turn timer from 30 seconds to 1 day."], ["v1.216", "Online play: two people, each on their own device. One makes an invitation, the other answers with a QR code, link or code. No account and no server."]];
const SSP_FN = ["up", "right", "down", "left"];
const sspSel = () => SSP.sel ? sspU(SSP.sel) : null;
const sspMy = () => !!(SSP.g && SSP.ask && SSP.ask.k === "turn" && !sspAI(SSP.ask.side));
const sspTight = () => innerHeight < 520;
const sspMay = u => sspMy() && !!u && !u.dead && SSP.ask.cand.includes(u.id);
const sspSeen = u => sspMe() === 1 || !u.side || u.wait || sspSeenZ(u);
const sspPics = () => SSP.g.units.filter(u => sspLive(u) && sspSeen(u));
const sspZoneVis = z => sspMe() === 1 || sspShown(z);
const sspCellVis = (x, y) => { const B = SSP.g.B, k = sspKey(x, y); if (!B.c[k]) return false; if (B.c[k] === 2) { const d = sspDoorAt(x, y); return d.z.some(sspZoneVis); } return sspZoneVis(B.zone[k]); };

function sspFloorSvg() {
  const g = SSP.g, B = g.B, W = B.W, H = B.H, at = (x, y) => sspIn(x, y) ? B.c[sspKey(x, y)] : 0, vis = [], P = {r: "", c: ""}, sh = [];
  const wide = (x, y) => { for (let a = -2; a <= 0; a++) for (let b = -2; b <= 0; b++) { let ok = 1; for (let i = 0; i < 3 && ok; i++) for (let j = 0; j < 3; j++) if (at(x + a + i, y + b + j) !== 1) { ok = 0; break; } if (ok) return 1; } return 0; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (!at(x, y)) continue; const v = sspCellVis(x, y); vis[sspKey(x, y)] = v; if (!v) continue; P[wide(x, y) ? "r" : "c"] += `M${x} ${y}h1v1h-1z`; }
  const L = [], edge = (x, y, p, q) => {
    const a = vis[sspKey(x, y)], b = sspIn(p, q) && vis[sspKey(p, q)];
    if (!a && !b) return;
    const ca = at(x, y), cb = at(p, q);
    let w = !ca || !cb;
    if (!w && ca === 1 && cb === 1) w = B.zone[sspKey(x, y)] !== B.zone[sspKey(p, q)] || !!B.we[Math.min(sspKey(x, y), sspKey(p, q)) + "|" + Math.max(sspKey(x, y), sspKey(p, q))];
    if (!w && ca + cb === 3) { const [dx, dy, ox, oy] = ca === 2 ? [x, y, p, q] : [p, q, x, y], d = sspDoorAt(dx, dy); w = d.ax === "h" ? ox === dx : oy === dy; }
    if (w) L.push(p === x ? `M${x} ${y + 1}h1` : `M${x + 1} ${y}v1`);
  };
  for (let y = -1; y < H; y++) for (let x = -1; x < W; x++) { const cl = (a, b) => sspIn(a, b); [[x + 1, y], [x, y + 1]].forEach(([p, q]) => { if (cl(x, y)) edge(x, y, p, q); else if (cl(p, q) && vis[sspKey(p, q)]) L.push(p === x ? `M${x} ${y + 1}h1` : `M${x + 1} ${y}v1`); }); }
  let gl = "";
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (vis[sspKey(x, y)]) gl += `M${x} ${y}h1v1h-1z`;
  const dv = at2 => `<path d="${at2}" class="ssp-gl"/>`;
  if (g.mis === "1" && g.plan) B.shaft.forEach(p => sh.push(`<rect x="${p[0]}" y="${p[1]}" width="1" height="1" class="ssp-sh"/>`));
  return `<defs><pattern id="sspR" width="6" height="6" patternUnits="userSpaceOnUse"><image href="${sspImg("tile-room")}" width="6" height="6" preserveAspectRatio="none"/></pattern><pattern id="sspC" width="3" height="2" patternUnits="userSpaceOnUse"><image href="${sspImg("tile-y")}" width="3" height="2" preserveAspectRatio="none"/></pattern></defs><path d="${P.r}" fill="url(#sspR)"/><path d="${P.c}" fill="url(#sspC)"/>${dv(gl)}${sh.join("")}<path d="${L.join("")}" class="ssp-w0"/><path d="${L.join("")}" class="ssp-w1"/>`;
}
function sspDoorSvg() {
  const g = SSP.g;
  return g.B.doors.filter(d => d.z.some(sspZoneVis)).map(d => {
    const X = d.c.map(p => p[0]), Y = d.c.map(p => p[1]), x = Math.min(...X), y = Math.min(...Y), n = d.c.length, h = d.ax === "h", cx = x + (h ? 0.5 : n / 2), cy = y + (h ? n / 2 : 0.5);
    const r = (a, l) => h ? `<rect x="${sspF(cx - 0.16)}" y="${sspF(y + a)}" width=".32" height="${sspF(l)}" rx=".05" class="ssp-dr${d.exit ? " x" : ""}"/>` : `<rect x="${sspF(x + a)}" y="${sspF(cy - 0.16)}" width="${sspF(l)}" height=".32" rx=".05" class="ssp-dr${d.exit ? " x" : ""}"/>`;
    const im = !d.open && d.lk > 0 ? `<image href="${sspImg(d.lk > 2 ? "denied" : "lock" + d.lk)}" x="${sspF(cx - 0.38)}" y="${sspF(cy - 0.38)}" width=".76" height=".76"/><rect x="${sspF(cx - 0.38)}" y="${sspF(cy - 0.38)}" width=".76" height=".76" class="ssp-lk"/>` : "";
    const id = `<g class="ssp-did" transform="translate(${sspF(h ? cx : x + n - 0.1)} ${sspF(h ? y + 0.08 : cy)})"><circle r=".2"/><text y=".1">${d.id}</text></g>`;
    return `<g class="ssp-door" data-d="${d.id}">${d.open ? r(0, 0.1) + r(n - 0.1, 0.1) : r(0.02, n - 0.04)}${im}${id}</g>`;
  }).join("");
}
function sspScSvg() {
  const g = SSP.g, o = [];
  g.B.sc.forEach(s => {
    if (s.off || !s.c.some(p => sspCellVis(p[0], p[1]))) return;
    const D = SSP_SC[s.k], X = s.c.map(p => p[0]), Y = s.c.map(p => p[1]), x = Math.min(...X), y = Math.min(...Y), w = Math.max(...X) - x + 1, h = Math.max(...Y) - y + 1;
    if (s.k === "wall") { if (!s.dead) o.push(s.c.map(p => `<rect x="${p[0] + 0.3}" y="${p[1]}" width=".4" height="1" class="ssp-thin"/>`).join("")); return; }
    if (s.dead) { const R = pcRng(pcHash(s.id)); for (let i = 0; i < 9 * s.c.length; i++) o.push(`<rect x="${sspF(x + 0.1 + R() * (w - 0.3))}" y="${sspF(y + 0.1 + R() * (h - 0.3))}" width="${sspF(0.08 + R() * 0.14)}" height="${sspF(0.05 + R() * 0.1)}" class="ssp-rub"/>`); return; }
    const im = D.img[pcHash(s.id) % D.img.length];
    o.push(`<g class="ssp-sc${D.tall ? " tall" : ""}${s.k === "term" ? " term" : ""}" data-c="${s.id}"><rect x="${x + 0.06}" y="${y + 0.06}" width="${w - 0.12}" height="${h - 0.12}" rx=".1" class="b"/><image href="${sspImg(im)}" x="${x + 0.06}" y="${y + 0.04}" width="${w - 0.12}" height="${h - 0.08}" preserveAspectRatio="xMidYMid meet"/>${D.loot && !s.srch ? `<circle cx="${x + w - 0.16}" cy="${y + 0.16}" r=".1" class="lt"/>` : ""}</g>`);
  });
  return o.join("");
}
function sspMarkSvg() {
  const g = SSP.g, o = [], S = g.B.start;
  if (sspCellVis(S[0], S[1])) o.push(`<image href="${sspImg("start")}" x="${S[0] + 0.1}" y="${S[1] + 0.1}" width=".8" height=".8" opacity=".75"/>`);
  g.re.forEach((r, i) => {
    if (!sspCellVis(r.x, r.y)) return;
    o.push(`<image href="${sspImg(r.on ? "reinf" : "reinf-x")}" x="${r.x + 0.06}" y="${r.y + 0.06}" width=".88" height=".88"/>`);
  });
  g.cas.forEach(c => o.push(`<image href="${sspImg(c.gear.length ? "casualty" : "casualty0")}" x="${c.x + 0.05}" y="${c.y + 0.05}" width=".9" height=".9" class="ssp-cas"/>`));
  g.dark.forEach(d => o.push(`<rect x="${d[0] - 3}" y="${d[1] - 3}" width="7" height="7" class="ssp-dk"/><image href="${sspImg("dark")}" x="${d[0] + 0.15}" y="${d[1] + 0.15}" width=".7" height=".7"/>`));
  g.units.filter(u => u.uid === "forcefield" && sspOn(u)).forEach(u => o.push(`<rect x="${u.x - 2}" y="${u.y - 2}" width="5" height="5" rx=".6" class="ssp-ff"/>`));
  return o.join("");
}
function sspWaitSvg() {
  const g = SSP.g;
  return g.re.map(r => {
    const L = g.units.filter(u => u.wait === r.id && !u.dead);
    if (!L.length || !sspCellVis(r.x, r.y)) return "";
    const can = L.some(sspMay);
    return `<g class="ssp-wt${can ? " on" : ""}" transform="translate(${r.x + 0.82} ${r.y + 0.18})"><g class="ssp-z"><circle r=".27"/><text y=".12">${L.length}</text></g></g>`;
  }).join("");
}
function sspTokSvg(u) {
  const g = SSP.g, [cx, cy] = sspMid(u), R = u.big ? 0.94 : 0.45, s = sspRel(u), my = sspMay(u), act = g.act && g.act.id === u.id, mx = sspMaxH(u), hp = mx - u.wd, id = "sspc" + u.id, B = [];
  if (sspInj(u)) B.push(["!", "k"]); if (u.stun >= g.round || u.anae >= g.round) B.push(["z", "k"]); if (u.bribe) B.push(["$", "f"]); if (u.ow) B.push(["◉", "f"]); if (u.hob) B.push(["⬇", "k"]);
  const bx = (hw, y) => `<rect x="${sspF(-hw)}" y="${y}" width="${sspF(hw * 2)}" height=".12" class="ssp-hb"/><rect x="${sspF(-hw)}" y="${y}" width="${sspF(hw * 2 * Math.max(0, hp) / mx)}" height=".12" class="ssp-hp${hp <= mx / 3 ? " low" : hp < mx ? " mid" : ""}"/>`;
  const arr = u.all ? "" : `<g transform="rotate(${u.f * 90})"><path d="M-.2,${sspF(-R + 0.02)} L0,${sspF(-R - 0.16)} L.2,${sspF(-R + 0.02)} Z" class="ssp-ar"/></g>`;
  return `<g class="ssp-u s${s}${act ? " act" : my && !g.act ? " todo" : u.done && !u.side ? " done" : ""}${SSP.sel === u.id ? " sel" : ""}" data-u="${u.id}" style="transform:translate(${sspF(cx)}px,${sspF(cy)}px)"><clipPath id="${id}"><circle r="${sspF(R - 0.03)}"/></clipPath>${arr}<circle r="${R}" class="ssp-disc"/><g clip-path="url(#${id})"><image href="${u.k === "dep" ? sspImg(u.uid) : esc(u.img)}" x="${sspF(-R * (u.k === "dep" ? 0.8 : 1.2))}" y="${sspF(-R * (u.k === "dep" ? 0.8 : 1.05))}" width="${sspF(R * (u.k === "dep" ? 1.6 : 2.4))}" height="${sspF(R * (u.k === "dep" ? 1.6 : 2.9))}" preserveAspectRatio="xMidY${u.k === "dep" ? "Mid meet" : "Min slice"}"/></g><circle r="${R}" class="ssp-ring"/>${mx > 1 ? bx(u.big ? 0.8 : 0.4, sspF(R - 0.08)) : ""}${B.map((b, i) => `<g transform="translate(${sspF(R * 0.75)} ${sspF(-R * 0.7 + i * 0.3)})"><circle r=".16" class="ssp-bd ${b[1]}"/><text y=".08" class="ssp-bt">${b[0]}</text></g>`).join("")}</g>`;
}
function sspLabels(K) {
  const g = SSP.g, B = [], f = 0.3, hot = new Set([SSP.sel, SSP.tgt, g.act && g.act.id, SSP.fx && SSP.fx.id, SSP.fx && SSP.fx.t].filter(Boolean)), few = sspTight() && !SSP.view;
  return sspPics().filter(u => u.x != null && (hot.has(u.id) || !few)).sort((a, b) => hot.has(b.id) - hot.has(a.id) || a.side - b.side).map(u => {
    const R = u.big ? 0.94 : 0.45, [cx, cy] = sspMid(u), w = u.lb.length * 0.5 * f + 0.2, h = f * 1.25, p = pcSpot(B, cx, cy - R + 0.2, cy + R - 0.22, w * K, h * K, g.B.W, g.B.H);
    return `<g class="pc-lb ssp-nm s${sspRel(u)}${u.id === SSP.sel ? " on" : ""}" style="transform:translate(${sspF(p.x)}px,${sspF(p.y)}px) scale(var(--lz,1))"><rect x="${sspF(-w / 2)}" y="${sspF(-h / 2)}" width="${sspF(w)}" height="${sspF(h)}" rx=".08"/><text y="${sspF(f * 0.35)}" font-size="${f}">${esc(u.lb)}</text></g>`;
  }).join("");
}

function sspOpts(u, id) {
  return sspMemo(`Z${u.id}|${id}|${SSP.g.act ? SSP.g.act.acted + "." + SSP.g.act.mv + "." + JSON.stringify(SSP.g.act.feat || 0) : ""}`, () => {
    const K = sspCan(u), L = [], t = sspTarget(id), g = SSP.g, wr = K.F && K.F.k;
    if (!t || !K.act || (t.dead && !t.sc) || (t.sc && t.dead) || u.x == null || wr === "devil") return L;
    const thing = t.sc || t.dr;
    if (!thing && t.side === u.side) return L;
    if (thing && u.side) return L;
    const odd = (kind, o) => { if (thing) { const N = sspNums(u, t, kind, o || {}), z = sspOdds(N.a, N.d, 1); return {N, any: z.any, txt: `${N.a} against ${N.d} dice. ${sspPc(z.any)} to destroy it.`, s: sspPc(z.any)}; } const e = sspEv(u, t, kind, o || {}); return {N: e.N, e, txt: `${e.N.a} against ${e.N.d} dice. ${e.ev.toFixed(1)} damage on average, ${sspPc(e.kill)} to cripple.`, s: sspPc(e.any), any: e.any}; };
    if (wr !== "dulinsky" && (thing ? !K.eng && sspReach1(u, sspTC(t)) : sspFaces(u).some(f => sspArcU(u, t, f)))) L.push({lab: u.uid === "x02a" ? "⚔ Attack everybody next to it" : thing ? "⚔ Break it" : "⚔ Assault", cmd: {k: "hit", t: id}, tog: sspHas(u, "adrenaline") ? "ad" : "", odd: a => odd("hit", {ad: a})});
    if (!K.eng && wr !== "wrath") sspWps(u).forEach(w => {
      const ap = sspHas(u, "ap") ? "ap" : "";
      if (w.r === "Template") { const b = sspFlameBest(u, id); if (b) L.push({lab: `🔥 ${w.n}`, cmd: {k: "shoot", w: w.i, t: id}, tog: ap, H: b.H.filter(h => h !== id).map(h => sspTarget(h)).filter(Boolean), odd: () => odd("shoot", {})}); return; }
      if (thing && w.nolos) return;
      const q = sspShot(u, w, t);
      if (!q) return;
      const add = (lab, h, cov) => L.push({lab, cmd: {k: "shoot", w: w.i, t: id, h}, tog: ap, cov, pot: q.pot, odd: () => odd("shoot", {cov, re: sspREr(u)})});
      if (u.uid === "monarch" && !thing) { add("🎯 Precision Shot", "prec", q.cov); add("🎯 Hobbling Shot", "hob", q.cov); if (q.cov) add("🎯 Tracking Shot, ignores cover", "track", 0); } else add(`🎯 ${w.n}`, "", q.cov);
    });
    return L;
  });
}
function sspNear(u) {
  const g = SSP.g, K = sspCan(u), o = {d: [], c: [], k: []};
  if (!K.act || K.eng || K.F || u.x == null) return o;
  g.B.doors.forEach(d => { if (sspDoorOn(d) && sspReach1(u, d.c) && !(d.open && d.exit)) o.d.push(d); });
  if (!u.side) { g.B.sc.forEach(s => { if (!s.dead && !s.off && sspReach1(u, s.c) && (s.k === "term" || (SSP_SC[s.k].loot && !s.srch))) o.c.push(s); }); if (sspHas(u, "defib") && !u.dfb) g.cas.forEach(c => { if (sspReach1(u, [[c.x, c.y]]) && !sspOcc().has(sspKey(c.x, c.y))) o.k.push(c); }); }
  return o;
}
function sspThingOpts(u, id) {
  const g = SSP.g, N = sspNear(u), L = [];
  if (id[0] === "d") { const d = sspDoor(id.slice(1)); if (N.d.includes(d)) { if (d.open) { if (!d.c.some(p => sspOcc().has(sspKey(p[0], p[1])))) L.push({lab: "🚪 Close it", cmd: {k: "door", d: d.id}}); } else if (d.lk <= 0) L.push({lab: "🚪 Open it", cmd: {k: "door", d: d.id}}); } }
  else if (id[0] === "c") { const s = sspPiece(id); if (N.c.includes(s)) { if (s.k === "term") { if (!g.sysl && !g.emp) sspTermOpts(u).forEach(q => { if (q.o === "plan" && g.B.zone[sspKey(s.c[0][0], s.c[0][1])] !== g.B.zone[sspKey(6, 4)]) return; const z = sspOdds(u.s.tc, SSP_MAPS[g.mis].fire, q.o === "lock" ? 1 : q.c); L.push({lab: `💻 ${q.t} <small>${sspPc(q.o === "lock" ? z.any : z.kill)}</small>`, cmd: {k: "term", t: id, o: q.o, d: q.d}}); }); } else L.push({lab: "🎒 Search it", cmd: {k: "loot", t: id}}); } }
  return L;
}
function sspWhy(u, id) {
  const g = SSP.g, K = sspCan(u), t = sspTarget(id);
  if (!K.act) return `${sspNm(u)} has no Action left.`;
  if (id[0] === "d") { const d = sspDoor(id.slice(1)); return K.eng ? `${sspNm(u)} is in an enemy's front arc and can only fight or break away.` : d.open ? `Door ${d.id} is open.` : d.lk > 2 ? `Door ${d.id} cannot be opened from this side.` : d.lk > 0 ? `Door ${d.id} is locked (${d.lk}). Unlock it at a terminal, or break it.` : `Stand next to door ${d.id} to open it.`; }
  if (id[0] === "c") { const s = sspPiece(id), n = SSP_SC[s.k].n; return K.eng ? `${sspNm(u)} is in an enemy's front arc and can only fight or break away.` : s.k === "term" && (g.sysl || g.emp) ? "The terminals are down this round." : s.k === "term" && sspReach1(u, s.c) ? "There is nothing to do at this terminal now." : s.srch && SSP_SC[s.k].loot ? `${n}: already searched.` : `Stand next to the ${n.toLowerCase()} to use it.`; }
  return `${sspNm(u)} cannot reach or see ${t ? t.lb : "that"} from here.`;
}
function sspOverSvg() {
  const g = SSP.g, o = [], u = sspSel(), a = SSP.ask, m = SSP.mode, ring = (t, c, txt) => { const [x, y] = sspMid(t), R = (t.big ? 0.94 : 0.45) + 0.12; o.push(`<circle cx="${x}" cy="${y}" r="${sspF(R)}" class="ssp-tgt ${c || ""}"/>${txt ? `<g transform="translate(${x} ${sspF(y - R + 0.04)})"><text class="ssp-od">${txt}</text></g>` : ""}`); };
  const box = (C, c) => C.forEach(p => o.push(`<rect x="${p[0] + 0.05}" y="${p[1] + 0.05}" width=".9" height=".9" rx=".1" class="ssp-sq ${c || ""}"/>`));
  if (a && a.k === "ask") {
    (a.units || a.foes || []).forEach(id => { const v = sspU(id); if (v && v.x != null) ring(v, "ok"); });
    if (a.spots) { const w = sspU(a.unit); for (let y = 0; y < g.B.H; y++) for (let x = 0; x < g.B.W; x++) if (sspCellVis(x, y) && sspRg(w.x, w.y, x, y) <= a.rng) o.push(`<rect x="${x}" y="${y}" width="1" height="1" class="ssp-rc"/>`); SSP.spots.forEach(p => o.push(`<rect x="${p[0] - 3}" y="${p[1] - 3}" width="7" height="7" class="ssp-dk"/>`)); box(SSP.spots, "on"); }
  }
  if (sspMy() && u && sspMay(u)) {
    const K = sspCan(u);
    if (m && m.C) box(m.C, "ok");
    if (m && m.k === "nade") { for (let y = 0; y < g.B.H; y++) for (let x = 0; x < g.B.W; x++) if (sspThrowOK(u, x, y)) o.push(`<rect x="${x}" y="${y}" width="1" height="1" class="ssp-rc"/>`); if (m.at) box(sspBlastCells(m.at[0], m.at[1], m.r), "bm"); }
    if (m && m.T) m.T.forEach(id => ring(sspU(id), "ok"));
    if (!m && K.move) { const F = sspMoveOpts(u); let p = ""; F.forEach(n => { if (n.c || u.wait) p += `M${n.x} ${n.y}h1v1h-1z`; }); if (p) o.push(`<path d="${p}" class="ssp-rc${K.eng ? " br" : ""}"/>`); }
    if (!m && !SSP.to) {
      sspFoes(u).forEach(t => { if (!sspSeen(t)) return; const L = sspOpts(u, t.id); if (L.length) ring(t, SSP.tgt === t.id ? "on" : "", L.map(x => x.odd(0)).sort((p, q) => q.any - p.any)[0].s); });
      const N = sspNear(u);
      N.d.forEach(d => { if (sspThingOpts(u, "d" + d.id).length || sspOpts(u, "d" + d.id).length) box(d.c, SSP.tgt === "d" + d.id ? "on" : ""); });
      N.c.forEach(s => { if (sspThingOpts(u, s.id).length) box(s.c, SSP.tgt === s.id ? "on" : ""); });
      N.k.forEach(c => box([[c.x, c.y]], ""));
      if (SSP.tgt && "cd".includes(SSP.tgt[0])) { const t = sspTarget(SSP.tgt); if (t) box(t.c, "on"); }
    }
    if (m && m.k === "face") { const [x, y] = sspMid(u); o.push(`<g transform="translate(${x} ${y}) rotate(${m.f * 90})"><path d="M0,-.55 L.28,-.95 L.1,-.95 L.1,-1.3 L-.1,-1.3 L-.1,-.95 L-.28,-.95 Z" transform="rotate(180) translate(0 1.85)" class="ssp-gf"/></g>`); }
  }
  if (SSP.to && u) {
    const t = SSP.to, h = u.big ? 1 : 0.5, P = t.W.map(p => `${sspF(p[0] + h)},${sspF(p[1] + h)}`).join(" ");
    o.push(`<polyline points="${P}" class="ssp-way"/><g transform="translate(${t.x + h} ${t.y + h})"><circle r="${u.big ? 0.94 : 0.45}" class="ssp-gh"/>${u.all ? "" : `<g transform="rotate(${t.f * 90})"><path d="M-.22,-.32 L0,-.7 L.22,-.32 Z" class="ssp-gf"/></g>`}</g>`);
  }
  if (SSP.way && SSP.way.P.length > 1 && sspOn(sspU(SSP.way.id)) && sspSeen(sspU(SSP.way.id))) o.push(`<polyline points="${SSP.way.P.map(p => p.map(sspF).join(",")).join(" ")}" class="ssp-way s${sspRel(sspU(SSP.way.id))}"/>`);
  if (SSP.cone) o.push(`<polygon points="${SSP.cone.P.map(p => p.map(sspF).join(",")).join(" ")}" class="ssp-cone"/>`);
  if (SSP.boom) box(SSP.boom.C, "bm");
  const f = SSP.fx, p = f && sspU(f.id), q = f && (sspU(f.t) || sspTarget(f.t));
  if (p && q && p.x != null) {
    const A = sspMid(p), B = q.c ? [q.c.reduce((s, z) => s + z[0], 0) / q.c.length + 0.5, q.c.reduce((s, z) => s + z[1], 0) / q.c.length + 0.5] : q.x != null ? sspMid(q) : [q.cx + 0.5, q.cy + 0.5];
    if (!isNaN(B[0])) o.push(`<line x1="${sspF(A[0])}" y1="${sspF(A[1])}" x2="${sspF(B[0])}" y2="${sspF(B[1])}" class="ssp-fx s${f.s}${f.cc ? " cc" : ""}"/><circle cx="${sspF(B[0])}" cy="${sspF(B[1])}" r=".5" class="pc-hit ssp-hit"/>`);
  }
  return o.join("");
}
function sspFitBox() {
  return sspMemo("fit", () => {
    const B = SSP.g.B, X = [], Y = [];
    for (let y = 0; y < B.H; y++) for (let x = 0; x < B.W; x++) if (sspCellVis(x, y)) { X.push(x); Y.push(y); }
    const x = Math.min(...X), y = Math.min(...Y);
    return {x: x - 0.5, y: y - 0.5, w: Math.max(...X) - x + 2, h: Math.max(...Y) - y + 2};
  });
}
const sspVB = () => pcVB({view: SSP.view || sspFitBox()}, SSP.g.B.W, SSP.g.B.H);
function sspSvg() {
  const g = SSP.g, W = g.B.W, H = g.B.H, K = pcLz(document.getElementById("sspSvg"), 0.3, 12, W);
  return `<svg id="sspSvg" style="--lz:${K.toFixed(3)}" viewBox="${sspVB()}" preserveAspectRatio="${pcPar()}" xmlns="http://www.w3.org/2000/svg"><rect x="-.5" y="-.5" width="${W + 1}" height="${H + 1}" class="ssp-bg"/>${sspMemo("floor", sspFloorSvg)}${sspMarkSvg()}${sspScSvg()}${sspDoorSvg()}<g class="ssp-low">${sspOverSvg()}</g>${sspPics().filter(u => u.x != null).sort((a, b) => (a.id === SSP.sel) - (b.id === SSP.sel) || a.y - b.y).map(sspTokSvg).join("")}${sspWaitSvg()}<g id="sspLbs">${sspLabels(SSP.lz = K)}</g></svg>`;
}

function sspFloatSpec() {
  const g = SSP.g, a = SSP.ask, u = sspSel(), m = SSP.mode;
  if (g.phase === "over") {
    const w = g.over.w === g.me, xp = g.units.filter(v => v.k === "merc").map(v => `${esc(v.lb)} ${g.xp[v.id] || 0}`).join(", ");
    return {dock: 1, h: `<h4>${g.over.w < 0 ? "Game over" : pcP(g) ? pcWinT(g, w ? 0 : 1) : w ? "You win!" : "The AI wins"}</h4><p>${esc(g.over.why)} Round ${g.round}. Experience: ${xp}.</p>${sspBtn("newgame", "New game", "", "primary")}${sspBtn("close", "Back to the builder")}`};
  }
  if (!a || SSP.story) return null;
  if (a.k === "ask") {
    if (a.cards) return {dock: 1, col: 1, h: `<h4>${esc(a.q)}</h4>${a.opts.map((o, i) => sspBtn("ans", esc(o.t), ` data-i="${i}"`, o.cls || "")).join("")}`};
    if (a.spots) return {dock: 1, h: `<h4>${esc(a.q)}</h4><p>${SSP.spots.length} of ${a.spots} placed.</p>${sspBtn("spots", "✔ Done", "", "primary")}`};
    return {dock: 1, h: `<h4>${esc(a.q)}</h4>${a.opts.map((o, i) => sspBtn("ans", esc(o.t), ` data-i="${i}"`, o.cls || "")).join("")}`};
  }
  if (!sspMy()) return null;
  if (!u || !sspMay(u)) {
    const n = a.cand.length;
    if (sspMe()) return {dock: 1, h: `<h4>${g.phase === "int" ? "Interrupt" : g.nx && g.nx.st === 4 ? "Bonus activation" : "Your turn"}: pick a minion</h4><p>${g.nx && g.phase === "nexus" && g.nx.st === 2 ? `${g.nx.left} activation${g.nx.left === 1 ? "" : "s"} left. ` : ""}Tap one with a gold ring, or a reinforcement badge.</p>${sspBtn("skip", "End activations ▸")}`};
    return {dock: 1, h: `<h4>Turn ${g.tn + 1} of ${sspTurns()}: pick a Mercenary</h4><p>${n} can act. Tap one with a gold ring.</p>`};
  }
  const K = sspCan(u), A = K.A, at = u.x == null ? {dock: 1} : {x: sspMid(u)[0], y: sspMid(u)[1], r: u.big ? 1.1 : 0.62};
  if (SSP.to) {
    const t = SSP.to, h = u.big ? 1 : 0.5, fr = K.eng ? sspThreat(u).filter(e => e.k !== "dep").length : 0;
    return {x: t.x + h, y: t.y + h, r: u.big ? 1.2 : 0.75, h: `<h4>${fr ? `Break away <small>${fr} free strike${fr > 1 ? "s" : ""} first</small>` : `Move ${t.c}`}</h4>${u.all ? "" : sspBtn("rot", "⟲", ` data-d="-1" title="Turn left"`) + sspBtn("rot", "⟳", ` data-d="1" title="Turn right"`)}${sspBtn("go", fr ? "✔ Break away" : "✔ Move", "", "primary")}${sspBtn("tx", "✕", ` title="Cancel"`)}`};
  }
  if (m) {
    const X = sspBtn("tx", "✕ Cancel");
    if (m.k === "face") return {...at, h: `<h4>Face ${SSP_FN[m.f]}</h4>${sspBtn("frot", "⟲", ` data-d="-1" title="Turn left"`)}${sspBtn("frot", "⟳", ` data-d="1" title="Turn right"`)}${sspBtn("fgo", "✔ Turn", "", "primary")}${X}`};
    if (m.k === "nade") { const n = m.at ? sspPics().filter(v => v.x != null && sspCells(v).some(p => sspBlastCells(m.at[0], m.at[1], m.r).some(q => q[0] === p[0] && q[1] === p[1]))) : []; return {dock: 1, h: `<h4>${m.n}</h4><p>${m.at ? `Hits ${n.length ? n.map(v => esc(v.lb) + (v.side === u.side ? " (yours)" : "")).join(", ") : "nobody"}.` : "Tap a square within short range."}</p>${sspBtn("nago", "✔ Throw", m.at ? "" : " disabled", "primary")}${X}`}; }
    if (m.k === "give" && m.t) return {dock: 1, h: `<h4>Give ${esc(sspU(m.t).lb)} what?</h4>${u.gear.map((q, i) => sspBtn("give", esc(sspGearN(q)), ` data-i="${i}"`)).join("")}${X}`};
    return {dock: 1, h: `<h4>${esc(m.n)}</h4><p>${m.T ? "Tap a green ring." : "Tap a green square."}</p>${X}`};
  }
  if (SSP.tgt) {
    const t = sspTarget(SSP.tgt), od = SSP.tgt[0] === "d" ? sspDoor(SSP.tgt.slice(1)) : null, c = t ? sspTC(t) : od ? od.c : null;
    if (c) {
      const L = sspThingOpts(u, SSP.tgt).concat(t ? sspOpts(u, SSP.tgt) : []), nm = t ? t.lb : `Door ${od.id}`, mx = c.reduce((s, p) => s + p[0], 0) / c.length + 0.5, my = c.reduce((s, p) => s + p[1], 0) / c.length + 0.5, pos = {x: mx, y: my, r: t && t.big ? 1.2 : 0.75};
      const q = SSP.opt != null ? L[SSP.opt] : L.length === 1 ? L[0] : null;
      if (!L.length) return null;
      if (!q) return {...pos, col: 1, h: `<h4>${esc(nm)}</h4>${L.map((x, i) => sspBtn("opt", `${x.lab}${x.odd ? ` <small>${x.odd(0).s}</small>` : ""}`, ` data-i="${i}"`)).join("")}${sspBtn("tx", "✕ Cancel")}`};
      const on = SSP.ab.includes("x"), e = q.odd ? q.odd(on && q.tog === "ad" ? 1 : 0) : null;
      return {...pos, wide: 1, h: `<h4>${q.lab.replace(/<small>.*/, "")}: ${esc(nm)}</h4>${e ? `<p>${e.txt}${q.cov ? " It is in cover." : ""}${q.pot ? " Shot round the corner." : ""}${q.H && q.H.length ? ` Also hits ${q.H.map(h => esc(h.lb) + (h.side === u.side && !h.sc ? " (yours)" : "")).join(", ")}.` : ""}</p>` : ""}${q.tog ? sspBtn("tog", q.tog === "ad" ? "Adrenaline Shot: 2 more dice" : "Armour Piercing Ammunition", ` aria-pressed="${on}"`, on ? "on" : "") : ""}${sspBtn("fire", "✔ Go", "", "primary")}${sspBtn("tx", "✕", ` title="Cancel"`)}`};
    }
  }
  const B = [], F = SS_BY[u.uid].f, fresh = !A || (!A.moved && !A.acted && !A.feat);
  if (!u.side) {
    if (F && !u.feat && fresh && (A ? A.kind === "m" : 1) && !(u.uid === "dulinsky" && K.eng)) B.push(sspBtn("feat", `★ ${esc(F[0])}`, ` title="${esc(F[1])}"`, "ssp-ft"));
    if (K.F && K.F.k === "devil") B.push(sspBtn("bomb", "💣 Throw the Propane Bomb", "", "primary"));
    if (sspHas(u, "medipack")) { const T = sspMercs().filter(v => v.wd && (v === u || sspAdj(u, v))); if (T.length) B.push(sspBtn("medi", "✚ Medi-Pack")); }
    if (sspHas(u, "bar") && !(A && A.acted)) B.push(sspBtn("bar", "Energy Bar: +2 Move"));
    if (K.act && !K.F) {
      if (!K.eng && sspHas(u, "grenade")) B.push(sspBtn("nade", "💥 Frag Grenade"));
      if (u.uid === "curby" && SSP.g.units.some(v => v !== u && sspLive(v) && v.side && sspAdj(u, v))) B.push(sspBtn("spark", "⚡ Discharge"));
      if (!K.eng) {
        if (g.cas.some(c => c.x === u.x && c.y === u.y && c.gear.length)) B.push(sspBtn("pick", "🎒 Pick up"));
        if (sspNear(u).k.length) sspNear(u).k.forEach(c => B.push(sspBtn("defib", `Defibrillator: ${esc(sspU(c.u).lb)}`, ` data-c="${c.id}"`)));
        if (u.gear.length && sspMercs().some(v => v !== u && sspAdj(u, v))) B.push(sspBtn("gmode", "Give gear"));
        if (u.kit) ["sentry", "forcefield"].forEach(w => { if (u.kit[w] > 0) B.push(sspBtn("pmode", `⚙ ${w === "sentry" ? "Sentry Gun" : "Force Field"} (${u.kit[w]})`, ` data-w="${w}"`)); });
        if (u.kit) g.units.filter(v => v.k === "dep" && sspOn(v) && sspAdj(u, v)).forEach(v => B.push(sspBtn("retr", `Pack up ${esc(v.lb)}`, ` data-u="${v.id}"`)));
      }
    }
    const d = u.x != null && sspDoorAt(u.x, u.y);
    if (d && d.exit && d.open && K.move) B.push(sspBtn("leave", "★ Leave the board", "", "primary"));
  } else if (u.k === "boss" && K.act && !K.eng) {
    if (u.uid === "graves") { if (sspLeft("guard") > 0 && sspRePoint()) B.push(sspBtn("boss", "Call a guard", ` data-b="guard"`)); if (g.units.some(v => v.uid === "guard" && sspReady(v) && v.x != null)) B.push(sspBtn("bmode", "Order a guard", ` data-b="order"`)); }
    if (u.uid === "koyner") [["aid", "✚ First Aid", v => v.wd], ["adr", "Adrenaline Shot", v => v.k === "min"], ["serum", "Fast-acting Serum", v => v.k === "min" && v.uid !== "victim"]].forEach(([b, n, ok]) => { if (g.units.some(v => v.side && sspLive(v) && (v === u || sspAdj(u, v)) && ok(v))) B.push(sspBtn("bmode", n, ` data-b="${b}"`)); });
    if (u.uid === "monarch") B.push(sspBtn("boss", "◉ Overwatch", ` data-b="watch"`));
  }
  if (!u.all && u.x != null && !(A && A.acted) && !(K.F && K.F.k === "wrath")) B.push(sspBtn("fmode", "↻ Turn"));
  const foe = sspFoes(u).some(t => sspSeen(t) && sspOpts(u, t.id).length), N = sspNear(u), th = N.d.length + N.c.length, how = [K.move ? K.eng ? "tap a square to break away" : "tap a square to move" : "", foe ? "tap a ringed enemy to attack" : "", th ? "tap a ringed door or item to use it" : ""].filter(Boolean).join(", ");
  const mt = K.move ? `Move ${K.mv}` : "", ft = K.F ? `${esc(F[0])}: ${K.F.k === "dulinsky" ? `${K.F.n} shot${K.F.n === 1 ? "" : "s"} left. ` : "one enemy after another. "}` : "";
  B.push(sspBtn("end", A ? "■ Done" : "Do nothing", "", A && !K.move && !foe && !th ? "primary" : ""));
  return {...at, menu: 1, h: `<h4>${esc(u.lb)} <small>${[mt, K.act ? "Action" : ""].filter(Boolean).join(" · ")}</small></h4><p>${ft}${how ? sspCap(how) + "." : ""}</p>${B.join("")}`};
}
function sspFloat() {
  const el = document.getElementById("ssp"), svg = document.getElementById("sspSvg"), board = el && el.querySelector(".sk-board");
  if (!board || !svg || SSP.meas) return;
  const f = sspFloatSpec(), m = svg.getScreenCTM();
  if (!f || !m || !f.h) return;
  const d = document.createElement("div");
  d.className = "sk-float" + (f.dock ? " kp-dock" : "") + (f.col ? " ssp-col" : "") + (f.wide ? " ssp-wide" : "");
  d.innerHTML = f.h;
  board.appendChild(d);
  const bar = () => { if (pcBar(board, d)) return true; d.classList.add("ssp-nop"); if (pcBar(board, d)) return true; d.classList.remove("ssp-nop"); return false; };
  if (f.dock) { if (!bar()) pcPlace(board, svg, d, f.h); return; }
  if (pcShort() && (f.wide || f.col)) { if (bar()) return; }
  if (f.menu && !SSP.more) {
    if (pcBar(board, d)) return;
    d.innerHTML = f.h.replace(/<p>.*?<\/p>/, "").replace(/<\/h4>.*$/, "</h4>") + sspBtn("more", "✦ Actions ▴") + (f.h.match(/<button[^>]*data-ssp="(?:end|leave|bomb)"[^>]*>[^<]*<\/button>/g) || []).join("");
    if (pcBar(board, d)) return;
    d.innerHTML = f.h;
  }
  const br = board.getBoundingClientRect(), w = d.offsetWidth, h = d.offsetHeight, px = m.a * f.x + m.e - br.left;
  let top = m.d * (f.y + f.r) + m.f - br.top + 6;
  if (top + h > board.clientHeight - 4) top = m.d * (f.y - f.r) + m.f - br.top - h - 6;
  let left = px - w / 2;
  if (top < 2) { top = Math.max(2, Math.min(m.d * f.y + m.f - br.top - h / 2, board.clientHeight - h - 4)); left = px + m.a * f.r + 6; if (left + w > board.clientWidth - 4) left = px - m.a * f.r - w - 6; }
  pcPlace(board, svg, d, f.h, left, top);
}

function sspTrackHtml(u) {
  if (!u.hp) return `<div class="ssp-tr"><i class="g"></i></div>`;
  const b = sspShM(u), sd = u.sd || 0, o = [];
  for (let i = 0; i < b; i++) o.push(`<i class="b${i < sd ? " x" : ""}"></i>`);
  for (let i = 0; i < u.hp.g; i++) o.push(`<i class="g${i < u.wd ? " x" : ""}"></i>`);
  for (let i = 0; i < u.hp.r; i++) o.push(`<i class="r${i + u.hp.g < u.wd ? " x" : ""}"></i>`);
  return `<div class="ssp-tr" title="Blue is shield, green is healthy, red is injured">${o.join("")}</div>`;
}
function sspUnitHtml(u) {
  const g = SSP.g, X = SS_BY[u.uid], S = (n, v) => `<div>${n}<b>${v}</b></div>`, c = [], s = sspRel(u);
  if (u.dead) c.push([u.k === "dep" ? "Destroyed" : "Crippled", 1]); if (u.off) c.push(["Off the board"]); if (u.wait && !u.dead) c.push(["Waiting outside"]);
  if (sspInj(u)) c.push(["Injured: 1 die less", 1]); if (sspOn(u) && sspLive(u) && sspThreat(u).length) c.push(["In an enemy front arc", 1]); if (u.done && !u.side) c.push(["Had a turn"]); if (u.bribe) c.push(["Bribed", 1]); if (u.stun >= g.round) c.push(["Stunned", 1]); if (u.ow) c.push(["Overwatch"]); if (u.feat) c.push(["Feat used"]); if (u.anae >= g.round) c.push(["Anaesthetised", 1]); if (sspOn(u) && sspDarkAt(u.x, u.y)) c.push([sspNight(u) ? "In the dark, night vision" : "In the dark", !sspNight(u)]);
  return `<div class="sk-lsu">${pcBig(u.k === "dep" ? sspImg(u.uid) : u.img, s, "pc-t")}<div><b class="s${s}">${esc(u.n)}</b><small>${esc(pcOwnT(g, s))} · ${u.k === "merc" ? "Mercenary" : u.k === "boss" ? "Boss" : u.k === "dep" ? "Equipment" : `Minion, class ${X.c}`}</small>${sspTrackHtml(u)}</div></div>
    <div class="sk-stats ssp-stats">${S("Move", u.s.mv)}${S("Shoot", u.s.sh)}${S("Assault", u.s.as)}${S("Def", u.s.df)}${u.k === "merc" ? S("Tech", u.s.tc) : S("Health", `${Math.max(0, sspMaxH(u) - u.wd)}/${sspMaxH(u)}`)}</div>
    ${c.length ? `<div class="sk-conds">${c.map(x => `<span class="sk-cond${x[1] ? " bad" : ""}">${esc(x[0])}</span>`).join("")}</div>` : ""}
    ${sspWps(u).map(w => `<p class="kp-sp"><b>${esc(w.n)}:</b> ${esc(w.r)} range</p>`).join("")}${(X.r || []).map(([n, t]) => `<p class="kp-sp"><b>${esc(n)}:</b> ${esc(t)}</p>`).join("")}${X.f ? `<p class="kp-sp"><b>★ ${esc(X.f[0])}:</b> ${esc(X.f[1])}</p>` : ""}${u.sk.map(n => { const k = ssSkill(n); return `<p class="kp-sp"><b>${esc(n)}:</b> ${esc(k ? k.t : "")}</p>`; }).join("")}${u.gear.map(q => `<p class="kp-sp"><b>${esc(sspGearN(q))}:</b> ${esc(sspGearT(q))}</p>`).join("")}<p>${sspBtn("card", "🂠 Full card", ` data-u="${u.id}"`, "small")}</p>`;
}
function sspRosterHtml() {
  const g = SSP.g, row = u => `<button class="sk-lu${SSP.sel === u.id ? " on" : ""}${u.dead || u.off || (u.done && !u.side) ? " ssp-dn" : ""}${u.dead ? " ssp-dd" : ""}" data-ssp="sel" data-u="${u.id}">${pcPic(u.k === "dep" ? sspImg(u.uid) : u.img, sspRel(u), "pc-t")}<span><b class="s${sspRel(u)}">${esc(u.lb)}</b><small>${u.dead ? (u.k === "dep" ? "destroyed" : "crippled") : u.off ? "off the board" : `${u.wait ? "outside · " : ""}${sspMaxH(u) - u.wd}/${sspMaxH(u)} health${u.done && !u.side ? " · had a turn" : ""}${sspInj(u) ? " · injured" : ""}`}</small></span></button>`;
  const M = g.units.filter(u => !u.side), N = g.units.filter(u => u.side && !u.dead && sspSeen(u)), crew = `<div class="sk-lh">Mercenaries <small>${g.lost} of ${g.need} losses</small></div><div class="sk-lact">${M.filter(u => u.k === "merc" || !u.dead).map(row).join("")}</div>`, nex = `<div class="sk-lh">Nexus <small>${N.length} ${sspMe() ? "in play" : "in sight"}, ${g.kills} crippled</small></div><div class="sk-lact">${N.sort((a, b) => (b.k === "boss") - (a.k === "boss")).map(row).join("")}</div>`;
  const hand = sspMe() === 1 ? `<div class="sk-lh">Your cards <small>${g.deck.length} in the deck</small></div>${g.hand.map(k => { const C = sspCard(k); return `<div class="ssp-cd${C.ord ? " o" : ""}"><b>${esc(C.n)}</b><span title="Reinforcement value">${C.r}</span>${C.ord ? "" : `<small>${esc(C.t)}</small>`}</div>`; }).join("")}` : "";
  return hand + (sspMe() ? nex + crew : crew + nex);
}
function sspGoalHtml() {
  const g = SSP.g, M = SSP_MAPS[g.mis], F = [];
  if (g.siren) F.push("Alarm: more reinforcements"); if (g.inc) F.push("Enemies Incoming"); if (g.sysl) F.push("Terminals locked"); if (g.emp) F.push("EMP: terminals, shields and lasers off"); if (g.xAt && !sspDoor("X").open) F.push(`Door X opens in round ${g.xAt}`); if (g.outN) F.push(`${g.off} of ${g.outN} through`);
  return `<p class="kp-sp"><b>Mercenaries:</b> ${esc(M.goal)}</p><p class="kp-sp"><b>Nexus wins if:</b> ${esc(M.lose)}</p>${F.length ? `<div class="sk-conds">${F.map(x => `<span class="sk-cond">${esc(x)}</span>`).join("")}</div>` : ""}`;
}
function sspLeftHtml() {
  const g = SSP.g, u = SSP.tgt && sspU(SSP.tgt) || sspSel();
  return `<aside class="sk-left"><section class="sk-lb sk-lb1"><div class="sk-lh">${u ? "Selected model" : "Mission"}</div>${u ? sspUnitHtml(u) : sspGoalHtml()}</section><section class="sk-lb sk-lb2">${sspRosterHtml()}</section><section class="sk-lb sk-lb3"><div class="sk-lh">Battle log</div><ol class="sk-llog">${g.log.slice(-160).reverse().map(l => `<li class="ls${l.s}">${l.r ? `<small>R${l.r}</small> ` : ""}${esc(l.t)}</li>`).join("")}</ol></section></aside>`;
}
function sspLegend() {
  const im = (n, t) => `<li><img src="${sspImg(n)}" alt=""><span>${t}</span></li>`, sw = (c, t, x) => `<li><span class="ssp-sw" style="background:${c}">${x || ""}</span><span>${t}</span></li>`;
  return `<div class="sk-legmod"><div class="sk-legbox" role="dialog" aria-label="Legend"><div class="sk-leghd"><h4>Legend</h4>${sspBtn("legx", "✕")}</div><div class="sk-legbody"><h5>Models</h5><ul class="ssp-leg">${sw("#24476f", pcLeg(SSP.g, "Blue ring is you, red ring is the AI.") + " The arrow shows the facing.", "▲")}${sw("#d9b13c", "A gold ring: this model can act now.")}${sw("#7a1b12", "Injured: rolls 1 die less.", "!")}</ul><h5>Your turn</h5><ul class="ssp-leg">${sw("#3f9a5a", "Green squares: where the model can move. Diagonals cost 1.")}${sw("#b5702a", "Amber squares: moving there is breaking away. Every enemy with the model in its front arc strikes first.")}${sw("#ff9a3d", "A ringed enemy can be attacked. The number is the chance to do damage.", "%")}</ul><h5>Board</h5><ul class="ssp-leg">${im("lock1", "A locked door. The number is its lock. Unlock it at any terminal in a revealed zone, or break it (5 dice).")}${im("denied", "This door cannot be unlocked from here.")}${im("term", "Terminal. Stand next to it to hack.")}${im("cabinet", "Tall scenery blocks sight. A gold dot means it can still be searched for Loot.")}${im("crate", "Low scenery gives cover.")}${im("reinf", "Reinforcement Point. A number shows how many enemies wait outside.")}${im("reinf-x", "A Reinforcement Point that is shut this round.")}${im("casualty", "A crippled Mercenary with gear to pick up.")}${im("dark", "Darkness, up to 3 squares away.")}</ul></div></div></div>`;
}
function sspMenuHtml() {
  const g = SSP.g, fs = !!document.fullscreenElement, canFs = !!document.documentElement.requestFullscreen, mi = (k, t, c) => `<button class="sk-mi${c ? " " + c : ""}" role="menuitem" data-ssp="${k}">${t}</button>`;
  if (SSP.menu === "surr") return `<div class="sk-menu" role="menu"><p class="sk-muted">Surrender this battle? ${esc(pcPr(SSP.g, "The AI wins."))}</p>${mi("surryes", "🏳 Yes, surrender", "exit")}${mi("menuback", "Cancel")}</div>`;
  if (SSP.menu === "updates") return `<div class="sk-menu wide" role="menu">${mi("menuback", "‹ Settings")}<h4>Updates</h4><div class="sk-upd"><ul>${SSP_UPDATES.slice().reverse().map(([v, t]) => `<li><b>${esc(v)}</b> ${esc(t)}</li>`).join("")}</ul></div></div>`;
  if (SSP.menu === "legend") return sspLegend();
  if (SSP.menu === "goal") return `<div class="sk-legmod"><div class="sk-legbox" role="dialog" aria-label="Mission"><div class="sk-leghd"><h4>${esc(SSP_MAPS[g.mis].n)}</h4>${sspBtn("legx", "✕")}</div><div class="sk-legbody"><p>${esc(SSP_MAPS[g.mis].intro)}</p>${sspGoalHtml()}</div></div></div>`;
  if (SSP.menu === "card") { const u = sspU(SSP.cardU); return `<div class="sk-legmod"><div class="sk-legbox ssp-cbox" role="dialog" aria-label="Card"><div class="sk-leghd"><h4>${esc(u.n)}</h4>${sspBtn("legx", "✕")}</div><div class="sk-legbody">${ssCardHtml(SS_BY[u.uid])}</div></div></div>`; }
  return `<div class="sk-menu" role="menu">${canFs ? mi("fs", fs ? "⤡ Exit full screen" : "⛶ Full screen") : ""}${pcSkipRow(SSP.g)}<label class="sk-mck"><input type="checkbox" id="sspDiceC" ${SSP.show ? "checked" : ""}><span>3D dice<small>Off: results appear at once in the log</small></span></label>${mi("msave", "💾 Save match")}${mi("mload", "📂 Load match")}<div class="sk-msec">Info</div>${mi("mgoal", "🎯 Mission")}${mi("mleg", "🗺 Legend")}${mi("mrules", "📖 Star Saga rules")}${mi("mupd", "🆕 Updates")}${g && g.phase !== "over" ? mi("msurr", "🏳 Surrender") : ""}${mi("newgame", "↺ New game")}${mi("close", "⏏ Exit to builder", "exit")}</div>`;
}
const sspStoryHtml = () => `<div class="sk-legmod"><div class="sk-legbox ssp-story" role="dialog" aria-label="Story"><div class="sk-leghd"><h4>${esc(SSP_MAPS[SSP.g.mis].n)}</h4></div><div class="sk-legbody"><p class="ssp-tale">${esc(SSP.story)}</p>${SSP.g.round < 2 && !SSP.g.used.told ? sspGoalHtml() : ""}<p>${sspBtn("told", "Continue", "", "primary")}</p></div></div></div>`;

const SSP_PRE = [["pre-1", "The breach team", ["dulinsky", "devil", "curby", "wrath"]], ["pre-2", "Hold and heal", ["dulinsky", "ogan", "alyse", "wrath"]], ["pre-3", "Fire and shields", ["devil", "ogan", "curby", "alyse"]]];
const sspCrews = () => ssLists.filter(l => l.faction === "crew" && (l.units || []).some(m => SS_BY[m.u] && SS_BY[m.u].t === "merc"));
function sspGet(id) {
  const p = SSP_PRE.find(x => x[0] === id);
  if (p) return {id, name: p[1], units: p[2].map(u => ({u, g: [], k: []}))};
  const l = sspCrews().find(x => x.id === id);
  return l ? {id, name: l.name, units: l.units.filter(m => SS_BY[m.u] && SS_BY[m.u].t === "merc").slice(0, 6)} : null;
}
const sspCrewOf = S => { const M = SSP_MAPS[S.mis]; return M.crew ? {name: "The breach team", units: M.crew.map(u => ({u, g: [], k: []}))} : sspGet(S.crew) || sspGet("pre-1"); };
const sspBosses = () => SS.units.filter(u => u.t === "boss" && u.s);
function sspSetupHtml() {
  pcNetSet("ss", SSP.setup);
  const S = SSP.setup, P0 = pcSetG(S, "ss"), sv = SSP.saved, mine = sspCrews();
  if (!SSP_MAPS[S.mis]) S.mis = "a";
  if (!sspGet(S.crew)) S.crew = "pre-1";
  if (!sspBosses().some(b => b.id === S.boss)) S.boss = "graves";
  const M = SSP_MAPS[S.mis], me = +S.me || 0, C = sspCrewOf(S), nx = [...new Set(M.en.map(e => e[0] === "BOSS" ? S.boss : e[0]))], pts = ssPts({units: C.units}), lim = M.credits, opt = (v, t, on) => `<option value="${v}" ${on ? "selected" : ""}>${esc(t)}</option>`;
  const crewSel = M.crew ? `<select disabled aria-label="Crew"><option>Set by the mission</option></select>` : `<select id="sspCrew" aria-label="Crew">${mine.length ? `<optgroup label="Your crews">${mine.map(l => opt(esc(l.id), `${l.name} · ${ssPts(l)} credits`, l.id === S.crew)).join("")}</optgroup>` : ""}<optgroup label="Ready-made">${SSP_PRE.map(p => opt(p[0], p[1], p[0] === S.crew)).join("")}</optgroup></select>`;
  const nexSel = M.boss ? `<select id="sspBoss" aria-label="Boss">${sspBosses().map(b => opt(b.id, b.n, b.id === S.boss)).join("")}</select>` : `<select disabled aria-label="Nexus"><option>Set by the mission</option></select>`;
  const names = C.units.map(m => sspMake(m.u, 0, "q").sh).join(", "), cnt = {}; M.en.forEach(e => { const n = SS_BY[e[0] === "BOSS" ? S.boss : e[0]].n; cnt[n] = (cnt[n] || 0) + 1; });
  const A = pcArmy(me ? 1 : 0, pcNar(P0, me ? "AI Mercenaries" : "Your Mercenaries"), crewSel, esc(names) + (M.crew ? "" : ` · ${pts} credits`), C.units.map(m => SS_BY[m.u].img), true), B = pcArmy(me ? 0 : 1, pcNar(P0, me ? "Your Nexus" : "AI Nexus"), nexSel, esc(Object.entries(cnt).map(([n, k]) => (k > 1 ? k + " " : "") + n).join(", ")), nx.map(id => SS_BY[id].img), true);
  return `<div class="sk-setup">${pcHero(verName("ss"), pcTitle(S, "ss"), "Break into the complex with Blaine's crew, or hunt them down as the Nexus.")}
    ${sv ? `<div class="sk-resume"><b>Game in progress</b>: ${esc(SSP_MAPS[sv.mis].n)}, round ${sv.round || 1}. ${sspBtn("resume", "Resume", "", "primary")} ${sspBtn("discard", "Discard")}</div>` : ""}
    ${pcMode(S, sspRender, "The Nexus player sees hidden rooms and cards, so the screen covers the table when the device goes to that player.", "ss")}
    ${me ? pcVs(B, A) : pcVs(A, B)}
    <div class="sk-pick"><label>Mission<select id="sspMis">${["a", "b", "1", "s"].map(k => opt(k, SSP_MAPS[k].n, k === S.mis)).join("")}</select></label>
      <label>${esc(pcNar(P0, "You play"))}<select id="sspMe">${opt(0, "The Mercenaries", !me)}${opt(1, "The Nexus", me)}</select></label>
      ${P0.pnp ? "" : `<label>AI skill<select id="sspDif">${Object.keys(SK_DIF).map(k => opt(k, `${SK_DIF[k][0]}: ${SK_DIF[k][2]}`, (S.dif || "n") === k)).join("")}</select></label>`}</div>
    <p class="sk-muted">${esc(M.goal)} <b>The Nexus wins if:</b> ${esc(M.lose)}</p><p class="sk-muted">Source: ${esc(M.src)}.${M.crew ? "" : ` Recommended crew: ${M.credits} credits.`}</p>
    ${!M.crew && pts > lim ? `<p class="sk-warnline">This crew costs ${pts} credits, more than the ${lim} recommended. You can still play it.</p>` : ""}${!M.crew && C.units.length < 3 ? `<p class="sk-warnline">A crew this small will find the mission very hard.</p>` : ""}
    <div class="pc-go">${sspBtn("start", "Start the mission", "", "primary sk-big")}${sspBtn("mload", "📂 Load a saved match")}${sspBtn("close", "Back to the builder")}</div>
    ${pcSec("ssnote", "Notes on the rules used", `<ul class="sk-end"><li>On Easy the AI Nexus follows the book's rules for an Artificial Nexus: it turns over one card and its minions follow a fixed pattern. On Normal and Hard it holds a hand of cards like a player and picks its best minions.</li><li>Mission B and Mission 1 come from Mantic's early test rules, because the Mission Book is not in this app. Showdown was made for this app.</li><li>Several Nexus cards are not printed in full in the rulebook. Their Reinforcement values here are estimates.</li><li>The faces of the dice come from the early test rules.</li><li>The Diffraction Field, the Aberration boss and the campaign between missions are not used.</li></ul>`)}${P0.pnp ? "" : pcSec("sssim", "Win-rate simulator", sspSimSetup(), !!SSP.sim)}${pcSec("ssupd", "Updates", `<ul class="sk-end">${SSP_UPDATES.slice().reverse().map(([v, t]) => `<li><b>${esc(v)}</b> ${esc(t)}</li>`).join("")}</ul>`)}</div>`;
}
function sspNotesHtml() {
  const L = SSP.notes.filter(n => Date.now() - n.at < 4300).slice(sspTight() ? -2 : -4);
  SSP.notes = L;
  return L.length ? `<div class="sk-notes">${L.map(n => `<div class="sk-note ${n.i === "💀" ? "d" : "p"} s${n.s}" style="animation-delay:-${Date.now() - n.at}ms"><span class="sk-note-i">${n.i}</span>${esc(n.t)}</div>`).join("")}</div>` : "";
}
function sspRender() {
  const el = document.getElementById("ssp");
  if (!el || !el.classList.contains("open") || SSP.nosave || SSP.fast) return;
  pcPnpOn(SSP.g, el, SSP); PNP.save = sspSave;
  const g = SSP.g, keep = [".sk-lb1", ".sk-lb2", ".sk-panel"].map(s => { const e = el.querySelector(s); return e ? e.scrollTop : 0; }), sig = SSP.sel + "|" + SSP.tgt;
  const rot = `<div class="sk-rot"><div><div class="sk-rot-i">📱↻</div><b>Turn your phone sideways</b><p>The game only works in landscape.</p>${sspBtn("close", "⏏ Exit to builder")}</div></div>`;
  let top = "", bot = "";
  if (g) {
    const M = SSP_MAPS[g.mis], live = g.units.filter(u => u.k === "merc" && !u.dead).length, sd = g.phase === "nexus" || g.phase === "int" ? 1 : 0, mine = sd === g.me;
    top = `<div class="sk-tbar"><b class="sk-tname">★ ${esc(M.n)}</b><button class="tbtn ssp-goal" data-ssp="mgoal" title="Mission">🎯 Goal</button><span class="sk-tvp"><i class="s${g.me}">${live}</i> crew left${g.outN ? ` · ${g.off}/${g.outN} out` : ""}</span><span class="sk-tsp"></span>${pcMeasBtn(SSP)}<button class="tbtn${SSP.menu ? " on" : ""}" data-ssp="menu" aria-haspopup="menu" aria-expanded="${SSP.menu ? "true" : "false"}">⚙ Settings ▾</button></div>`;
    bot = `<div class="sk-bbar"><span class="sk-bround">${g.phase === "over" ? "Game over" : `Round ${g.round || 1}`}</span>${g.phase === "over" ? "" : `<span class="sk-bphase">${g.phase === "int" ? "Interrupt" : sd ? "Nexus Phase" : `Turn ${Math.min(g.tn + 1, sspTurns())} of ${sspTurns()}`}</span><span class="sk-bturn s${mine ? 0 : 1}">${esc(pcNar(g, mine ? "You" : "AI"))}</span>`}<span class="sk-tsp"></span>${g.siren ? `<span class="ssp-al">🚨 Alarm</span>` : ""}<button class="tbtn sk-vreset" data-ssp="vreset" ${SSP.view ? "" : "hidden"} title="Show everything revealed">⟲ Full view</button></div>`;
  }
  el.innerHTML = `<input type="file" id="sspFile" accept=".json,application/json" hidden>` + (g ? `<div class="sk-game">${top}<div class="sk-body">${sspLeftHtml()}<div class="sk-board">${sspSvg()}${sspNotesHtml()}</div></div>${bot}${SSP.menu ? sspMenuHtml() : SSP.story ? sspStoryHtml() : ""}</div>` : `<div class="sk-body setup"><div class="sk-panel">${sspSetupHtml()}</div></div>`) + rot;
  sspLeftFit();
  [".sk-lb1", ".sk-lb2", ".sk-panel"].forEach((s, i) => { const e = el.querySelector(s); if (e && keep[i] && (i || SSP.lsig === sig)) e.scrollTop = keep[i]; });
  SSP.lsig = sig;
  const svg = el.querySelector("#sspSvg");
  if (!svg) return;
  const W = g.B.W, H = g.B.H, cb = m => ({p: [[m.x - 0.5, m.y - 0.5], [m.x + 0.5, m.y - 0.5], [m.x + 0.5, m.y + 0.5], [m.x - 0.5, m.y + 0.5]]}), sq = (a, b) => [Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)), sspRg(a.x, a.y, b.x, b.y)];
  svg.addEventListener("click", sspBoardClick);
  pcZoomBind(svg, SSP, {W, H, zoom: sspZoomAt, pick: sspDragPick, dragMove: sspDragMove, dragEnd: sspDragEnd, apply: sspApplyView});
  pcMeas(svg, SSP, {W, H, txt: ["Tap the square to start from", "Now tap the square to end in", "Tap again to start a new measurement"], units: () => [], shape: cb, name: () => "", pick: q => { const x = Math.floor(q.x), y = Math.floor(q.y); if (!sspIn(x, y) || !sspCellVis(x, y)) return null; const u = (sspOcc().get(sspKey(x, y)) || {}).u; return {x: x + 0.5, y: y + 0.5, box: 1, nm: u ? u.lb : "square"}; }, tag: (a, b) => { const [n] = sq(a, b); return `${n} square${n === 1 ? "" : "s"}`; }, note: (a, b) => { const r = sq(a, b)[1]; return r <= SSP_SHORT ? " (Short range)" : r <= SSP_LONG ? " (Long range)" : " (beyond Long range)"; }, render: sspRender});
  sspLzFit(svg);
  sspFloat();
}
function sspLzFit(svg) {
  const k = pcLz(svg, 0.3, 12, SSP.g.B.W), l = document.getElementById("sspLbs");
  svg.style.setProperty("--lz", k);
  if (l && Math.abs(k / SSP.lz - 1) > 0.08) l.innerHTML = sspLabels(SSP.lz = k);
}
function sspLeftFit() {
  const b = document.querySelector("#ssp .sk-game .sk-body");
  if (!b) return;
  const W = b.clientWidth, H = b.clientHeight, small = H < 520, mw = H * (SSP.g.B.W + 1) / (SSP.g.B.H + 1);
  b.style.setProperty("--skl", Math.round(Math.max(small ? 170 : 260, Math.min(small ? 260 : 380, pcRoom(W, mw)))) + "px");
}
function sspApplyView() {
  if (SSP.vRaf) return;
  SSP.vRaf = requestAnimationFrame(() => {
    SSP.vRaf = 0;
    const svg = document.getElementById("sspSvg");
    if (!svg || !SSP.g) return;
    svg.setAttribute("viewBox", sspVB());
    sspLzFit(svg);
    document.querySelectorAll("#ssp .sk-float").forEach(x => x.remove());
    const r = document.querySelector("#ssp .sk-vreset");
    if (r) r.hidden = !SSP.view;
    sspFloat();
  });
}
function sspZoomAt(cx, cy, f) { if (!SSP.view && f < 1) return; if (!SSP.view) SSP.view = {...sspFitBox()}; SSP.az = 0; if (pcZoomAt(SSP, document.getElementById("sspSvg"), SSP.g.B.W, SSP.g.B.H, cx, cy, f)) sspApplyView(); }
function sspAutoZoom(u) {
  if (!sspTight() || !u || sspFitBox().h < 14 || (SSP.view && !SSP.az)) return;
  const r = u.x == null ? SSP.g.re.find(q => q.id === u.wait) : u;
  if (!r) return;
  const w = 13;
  SSP.view = pcClamp({x: r.x + 0.5 - w / 2, y: r.y + 0.5 - w / 2, w, h: w}, SSP.g.B.W, SSP.g.B.H); SSP.az = 1;
}
function sspZoomOff() { if (SSP.az) { SSP.view = null; SSP.az = 0; } }
function sspPt(ev) {
  const svg = document.getElementById("sspSvg"), m = svg && svg.getScreenCTM();
  if (!m) return null;
  const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
  const q = p.matrixTransform(m.inverse());
  return {x: q.x, y: q.y, k: 1 / m.a};
}
function sspHit(p) {
  const x = Math.floor(p.x), y = Math.floor(p.y);
  if (!sspIn(x, y) || !sspCellVis(x, y)) return null;
  const o = sspOcc().get(sspKey(x, y)), r = {x, y};
  if (o && o.u && sspSeen(o.u)) r.u = o.u;
  const s = SSP.g.B.sc.find(z => !z.dead && !z.off && z.c.some(q => q[0] === x && q[1] === y)), d = sspDoorAt(x, y), w = SSP.g.re.find(z => z.x === x && z.y === y);
  if (s) r.id = s.id; else if (d) r.id = "d" + d.id;
  if (w) r.W = SSP.g.units.filter(v => v.wait === w.id && !v.dead);
  return r;
}
function sspToAt(u, x, y) {
  const K = sspCan(u);
  if (!K.move) return null;
  const F = sspMoveOpts(u);
  let n = F.get(sspKey(x, y));
  if (!n && u.big) n = [[-1, 0], [0, -1], [-1, -1]].map(([a, b]) => x + a >= 0 && y + b >= 0 ? F.get(sspKey(x + a, y + b)) : null).find(Boolean);
  if (!n || (!n.c && !u.wait)) return null;
  const L = sspFoes(u).filter(e => e.k !== "dep" && e.x != null && sspSeen(e)).sort((a, b) => Math.hypot(a.x - n.x, a.y - n.y) - Math.hypot(b.x - n.x, b.y - n.y)), W = sspWay(n), q = W[W.length - 2], f = L[0] ? sspFaceTo(n.x, n.y, L[0]) : q ? (Math.abs(n.x - q[0]) >= Math.abs(n.y - q[1]) ? (n.x > q[0] ? 1 : 3) : n.y > q[1] ? 2 : 0) : u.f;
  return {x: n.x, y: n.y, c: n.c + (u.wait ? 1 : 0), f, W: W.map(p => [p[0], p[1]])};
}
function sspDragPick(ev) {
  const p = sspPt(ev), h = p && sspHit(p);
  return h && h.u && sspMay(h.u) && !SSP.mode && !SSP.story && (!SSP.g.act || SSP.g.act.id === h.u.id) && sspCan(h.u).move ? h.u : null;
}
function sspDragMove(svg, ev) {
  const D = SSP.drag;
  if (!D.moved && Math.hypot(ev.clientX - D.x, ev.clientY - D.y) < 8) return;
  const p = sspPt(ev), u = sspU(D.id);
  if (!p) return;
  if (!D.moved) { D.moved = true; SSP.sel = u.id; SSP.to = null; SSP.tgt = null; document.querySelectorAll("#ssp .sk-float").forEach(x => x.remove()); D.g = [...sspMoveOpts(u).values()].filter(n => n.c).map(n => `M${n.x} ${n.y}h1v1h-1z`).join(""); }
  let G = document.getElementById("sspDrag");
  if (!G) { G = document.createElementNS("http://www.w3.org/2000/svg", "g"); G.id = "sspDrag"; svg.appendChild(G); }
  const h = sspHit(p);
  D.t = h && (h.u && h.u !== u && sspOpts(u, h.u.id).length ? h.u.id : null);
  D.to = D.t || !h ? null : sspToAt(u, h.x, h.y);
  const s = D.to, o = u.big ? 1 : 0.5;
  G.innerHTML = `<path d="${D.g}" class="ssp-rc"/>${s ? `<circle cx="${s.x + o}" cy="${s.y + o}" r="${u.big ? 0.94 : 0.45}" class="ssp-gh"/><text x="${s.x + o}" y="${s.y - 0.1}" class="ssp-od">Move ${s.c}</text>` : `<circle cx="${sspF(p.x)}" cy="${sspF(p.y)}" r=".4" class="ssp-gh${D.t ? "" : " no"}"/>`}`;
}
function sspDragEnd(svg, ok) {
  const D = SSP.drag;
  SSP.drag = null;
  if (!D || !D.moved) return;
  SSP.dragT = Date.now();
  if (ok) Object.assign(SSP, {sel: D.id, to: D.to || null, tgt: D.t || null, opt: null, ab: []});
  sspRender();
}
function sspBoardClick(ev) {
  if (Date.now() - SSP.dragT < 350 || SSP.meas) return;
  const g = SSP.g, p = sspPt(ev), a = SSP.ask;
  if (!p) return;
  if (SSP.menu) { SSP.menu = null; sspRender(); return; }
  if (SSP.more) { SSP.more = 0; sspRender(); return; }
  const h = sspHit(p);
  if (a && a.k === "ask") {
    if (a.spots && h) { const w = sspU(a.unit), i = SSP.spots.findIndex(q => q[0] === h.x && q[1] === h.y); if (i >= 0) SSP.spots.splice(i, 1); else if (SSP.spots.length < a.spots && sspRg(w.x, w.y, h.x, h.y) <= a.rng) SSP.spots.push([h.x, h.y]); sspRender(); return; }
    if (h && h.u && (a.units || a.foes || []).includes(h.u.id)) { sspAnswer(h.u.id); return; }
    if (h && h.u) { SSP.sel = h.u.id; sspRender(); }
    return;
  }
  const u = sspSel(), m = SSP.mode;
  if (sspMy() && u && sspMay(u)) {
    if (m) {
      if (!h) return;
      if (m.k === "nade") { if (sspThrowOK(u, h.x, h.y)) { m.at = [h.x, h.y]; sspRender(); } return; }
      if (m.k === "place") { if (m.C.some(q => q[0] === h.x && q[1] === h.y)) sspAnswer({k: "place", id: u.id, w: m.w, x: h.x, y: h.y}); return; }
      if (m.T && h.u && m.T.includes(h.u.id)) { if (m.k === "give") { m.t = h.u.id; sspRender(); } else sspAnswer({...m.cmd, id: u.id, t: h.u.id}); }
      return;
    }
    if (h) {
      const id = h.u && h.u !== u && h.u.side !== u.side ? h.u.id : !h.u && h.id ? h.id : null, mv = !h.u || h.u === u ? sspToAt(u, h.x, h.y) : null;
      if (id) {
        const L = sspThingOpts(u, id).concat(sspOpts(u, id));
        if (L.length && !(mv && SSP.to)) { Object.assign(SSP, {tgt: id, to: null, opt: null, ab: []}); sspRender(); return; }
        if (!mv) { Object.assign(SSP, {tgt: null, to: null}); toast(sspWhy(u, id)); sspRender(); return; }
      }
      if (mv) { Object.assign(SSP, {to: mv, tgt: null}); sspRender(); return; }
    }
    if (SSP.to || SSP.tgt) { SSP.to = null; SSP.tgt = null; sspRender(); return; }
    if (g.act && !(h && h.u)) return;
  }
  if (h && h.W && h.W.length && !h.u) { const L = h.W, i = L.findIndex(v => v.id === SSP.sel); sspSelect(L[(i + 1) % L.length].id); return; }
  if (h && h.u) { sspSelect(h.u.id); return; }
  Object.assign(SSP, {sel: g.act && sspMy() ? g.act.id : null, mode: null, to: null, tgt: null});
  if (!g.act) sspZoomOff();
  sspRender();
}
function sspSelect(id) {
  const g = SSP.g, u = sspU(id);
  if (!u) return;
  Object.assign(SSP, {more: 0, sel: id, mode: null, to: null, tgt: null, opt: null, ab: []});
  if (sspMay(u)) sspAutoZoom(u);
  sspRender();
}
function sspOpen() {
  let el = document.getElementById("ssp");
  if (!el) {
    el = document.createElement("div");
    el.id = "ssp"; el.className = "sk kp ssp";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Star Saga, play");
    document.body.appendChild(el);
    el.addEventListener("click", sspClick);
    el.addEventListener("change", sspChange);
  }
  if (!SSP.g) { const s = sspLoadSaved(); if (s && s.phase !== "over") SSP.saved = s; const c = store(true, SS_CUR); if (!SSP.setup.crew && sspGet(c)) SSP.setup.crew = c; }
  el.classList.add("open");
  document.body.classList.add("sk-on");
  try { localStorage.setItem(SSP_LS + ":open", "1"); } catch (e) {}
  if (matchMedia("(pointer:coarse)").matches) pcFull(true);
  if (!SSP.fsL) { SSP.fsL = true; const f = () => { const e = document.getElementById("ssp"); if (e && e.classList.contains("open") && SSP.g) sspRender(); }; document.addEventListener("fullscreenchange", f); window.addEventListener("resize", f); }
  sspRender();
  if (SSP.g && !SSP.ask && !SSP.wait && SSP.g.phase !== "over") sspGo();
}
const sspSimSetup = () => `<p class="sk-muted">The AI plays both sides against each other on the mission, crew and skill picked above.</p>
    <div class="sk-pick"><label>Games<select id="sspSimN" ${SSP.sim ? "disabled" : ""}>${[10, 20, 50, 100].map(n => `<option value="${n}" ${(+SSP.setup.simN || 20) === n ? "selected" : ""}>${n}</option>`).join("")}</select></label></div>
    <p>${SSP.sim ? sspBtn("simstop", "■ Stop") : sspBtn("simrun", "▶ Run simulation")}</p><div id="sspSimOut">${sspSimHtml()}</div>`;
function sspSimRun() {
  const S = SSP.setup;
  if (SSP.sim) return;
  SSP.sim = {n: +S.simN || 20, i: 0, r: [0, 0], lost: 0, kills: 0, rd: 0, crew: sspCrewOf(S), set: {...S}, dif: SK_DIF[S.dif] ? S.dif : "n", t0: Date.now()};
  Object.assign(SSP, {simRes: null, g: null, gen: null, pend: null, ask: null});
  sspRender();
  Object.assign(SSP, {auto: true, fast: true, nosave: true});
  SSP.sim.tm = setTimeout(sspSimNext, 30);
}
function sspSimNext() {
  const m = SSP.sim;
  if (!m) return;
  if (m.i >= m.n) { sspSimStop(); return; }
  if (!SSP.gen) { sspNew(m.crew, {mis: m.set.mis, me: +m.set.me || 0, dif: m.dif, boss: m.set.boss}); SSP.gen = sspMain(); SSP.pend = null; }
  sspPump(60);
  const g = SSP.g;
  if (!SSP.gen) { m.r[g.over.w ? 1 : 0]++; m.lost += g.lost; m.kills += g.kills; m.rd += g.round; m.i++; SSP.g = null; sspSimUI(); }
  m.tm = setTimeout(sspSimNext, 0);
}
function sspSimStop() {
  const m = SSP.sim;
  if (!m) return;
  clearTimeout(m.tm);
  Object.assign(SSP, {auto: false, fast: false, nosave: false, g: null, gen: null, pend: null, ask: null, sim: null, simRes: m});
  sspDirty();
  sspRender();
}
function sspSimHtml() {
  const m = SSP.sim || SSP.simRes;
  if (!m) return "";
  const n = m.i, pc = x => n ? Math.round(x * 100 / n) : 0, av = x => (Math.round(x * 10 / n) / 10).toString();
  const head = SSP.sim ? `<p><b>Playing game ${Math.min(n + 1, m.n)} of ${m.n}…</b> <small>${Math.round((Date.now() - m.t0) / 1000)}s</small></p>` : `<p><b>${n} game${n === 1 ? "" : "s"} played</b>${n < m.n ? " (stopped early)" : ""} <small>${esc(SK_DIF[m.dif][0])}, ${esc(SSP_MAPS[m.set.mis].n)}</small></p>`;
  return n ? `${head}<div class="ssp-simres"><span><b>Mercenaries</b> won ${m.r[0]} (${pc(m.r[0])}%)</span><span><b>Nexus</b> won ${m.r[1]} (${pc(m.r[1])}%)</span></div><p class="sk-muted">On average ${av(m.rd)} rounds, ${av(m.lost)} Mercenaries and ${av(m.kills)} enemies crippled.</p>` : head;
}
function sspSimUI() { const e = document.getElementById("sspSimOut"); if (e) e.innerHTML = sspSimHtml(); }
function sspLeave() {
  pcPnpOn(null);
  sspSimStop();
  clearTimeout(SSP.timer);
  SSP.gen = null; SSP.ask = null; SSP.story = null;
  if (SSP.g && sspLoadSaved()) SSP.g = null;
  const el = document.getElementById("ssp");
  if (el) el.classList.remove("open");
  document.body.classList.remove("sk-on");
  try { localStorage.removeItem(SSP_LS + ":open"); } catch (e) {}
  pcFull(false);
}
function sspResume() {
  if (!SSP.saved) return;
  if (pcNetResume(SSP)) return;
  Object.assign(SSP, {g: SSP.saved, saved: null, view: null, az: 0, ask: null, rq: [], notes: [], sel: null, mode: null, to: null, tgt: null, fx: null, way: null, story: null, cone: null, boom: null, meas: null});
  sspDirty();
  if (SSP.g.act) SSP.sel = SSP.g.act.id;
  if (SSP.g.phase === "over") { sspRender(); return; }
  sspGo();
}
window.addEventListener("load", () => {
  let re = false;
  try { re = localStorage.getItem(SSP_LS + ":open") === "1"; } catch (e) {}
  if (!re || typeof game === "undefined" || game !== "ss") return;
  setTimeout(() => { try { sspOpen(); if (SSP.saved) sspResume(); } catch (e) {} }, 60);
});
function sspStart() {
  const S = SSP.setup;
  Object.assign(SSP, {saved: null, way: null, az: 0, cone: null, boom: null});
  const g = sspNew(sspCrewOf(S), {pnp: pcPnpNew(S), mis: S.mis, me: +S.me || 0, dif: pcPnpWant(S) ? "n" : S.dif, boss: S.boss});
  if (pcNetStart(SSP)) return;
  SSP.story = SSP_MAPS[g.mis].intro;
  sspRender();
}
function sspExport() {
  const g = SSP.g, a = document.createElement("a");
  if (!g) return;
  a.href = URL.createObjectURL(new Blob([JSON.stringify({kind: "ss-play", g})], {type: "application/json"}));
  a.download = `star-saga-${SSP_MAPS[g.mis].n.replace(/[^\w-]+/g, "_").slice(0, 60)}-round${g.round}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function sspImport(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result), g = d && d.kind === "ss-play" ? d.g : null;
      if (!g || g.v !== 1 || !g.units || !SSP_MAPS[g.mis]) throw new Error("bad");
      clearTimeout(SSP.timer);
      pcNetDrop(SSP); SSP.saved = g; SSP.menu = null; sspResume(); toast("Match loaded");
    } catch (e) { toast("That file is not a saved Star Saga match"); }
  };
  r.readAsText(file);
}
function sspChange(ev) {
  const t = ev.target, m = {sspMis: "mis", sspMe: "me", sspCrew: "crew", sspBoss: "boss", sspDif: "dif", sspSimN: "simN"};
  if (SSP.sim) { sspSimStop(); return; }
  if (t.id === "sspFile") { if (t.files && t.files[0]) sspImport(t.files[0]); t.value = ""; return; }
  if (t.id === "sspDiceC") { SSP.show = t.checked; try { localStorage.setItem(SSP_LS + ":dice", t.checked ? "1" : "0"); } catch (e) {} return; }
  if (m[t.id]) { SSP.setup[m[t.id]] = t.value; if (t.id !== "sspSimN") { SSP.simRes = null; sspRender(); } }
}
function sspClick(ev) {
  const t = ev.target.closest("[data-ssp]"), g = SSP.g;
  if (!t || t.disabled) { if (ev.target.classList.contains("sk-legmod") && SSP.menu) { SSP.menu = null; sspRender(); } return; }
  const k = t.dataset.ssp, set = m => () => { SSP.menu = m; sspRender(); };
  const A = {
    close: sspLeave, start: () => { if (!SSP.sim) sspStart(); }, resume: () => { if (!SSP.sim) sspResume(); }, simrun: sspSimRun, simstop: sspSimStop,
    discard: () => { pcNetDrop(SSP); SSP.saved = null; try { localStorage.removeItem(SSP_LS); } catch (e) {} sspRender(); },
    told: () => { SSP.story = null; if (!pcNetG(g)) g.used.told = 1; if (!SSP.gen && g.phase !== "over") sspGo(); else sspRender(); },
    menu: () => set(SSP.menu ? null : "main")(), menuback: set("main"), mupd: set("updates"), mleg: set("legend"), mgoal: set("goal"), legx: set(null), msurr: set("surr"), card: () => { SSP.cardU = t.dataset.u; set("card")(); },
    surryes: () => { SSP.menu = null; if (g && g.phase !== "over") { clearTimeout(SSP.timer); Object.assign(SSP, {gen: null, ask: null, story: null}); sspWin(1 - sspMe(), pcP(g) ? `${pcPN(g, pcMe(g))} surrenders.` : "You surrender."); sspSave(); } sspRender(); },
    fs: () => { SSP.menu = null; pcFull(!document.fullscreenElement); setTimeout(sspRender, 300); },
    msave: () => { SSP.menu = null; sspExport(); sspRender(); }, mload: () => { const f = document.getElementById("sspFile"); if (f) f.click(); },
    mrules: () => { SSP.menu = null; sspRender(); openRules(); },
    newgame: () => { pcNetDrop(SSP); clearTimeout(SSP.timer); Object.assign(SSP, {menu: null, g: null, gen: null, ask: null, sel: null, view: null, way: null, story: null, fx: null, cone: null, boom: null}); try { localStorage.removeItem(SSP_LS); } catch (e) {} sspRender(); },
    vreset: () => { SSP.view = null; SSP.az = 0; sspApplyView(); },
    sel: () => sspSelect(t.dataset.u)
  };
  if (A[k]) { A[k](); return; }
  sspActK(k, t.dataset);
}
function sspActK(k, d) {
  const g = SSP.g, a = SSP.ask, u = sspSel(), clr = o => { Object.assign(SSP, {more: 0, mode: null, to: null, tgt: null, opt: null, ab: []}, o || {}); sspRender(); };
  if (!g || !a) return;
  if (a.k === "ask") {
    if (k === "ans" && a.opts[+d.i]) sspAnswer(a.opts[+d.i].v);
    if (k === "spots") sspAnswer(SSP.spots.slice());
    return;
  }
  if (!sspMy()) return;
  if (k === "skip" && sspMe() === 1 && !g.act) { SSP.sel = null; sspZoomOff(); sspAnswer(null); return; }
  if (!sspMay(u)) return;
  const go = c => sspAnswer({...c, id: u.id});
  if (k === "more") { SSP.more = 1; sspRender(); return; }
  if (k === "tx") { clr(); return; }
  if (k === "rot" && SSP.to) { SSP.to.f = (SSP.to.f + +d.d + 4) % 4; sspRender(); return; }
  if (k === "go" && SSP.to) { go({k: "move", x: SSP.to.x, y: SSP.to.y, f: u.all ? null : SSP.to.f}); return; }
  if (k === "fmode") { clr({mode: {k: "face", f: u.f}}); return; }
  if (k === "frot" && SSP.mode) { const F = sspFaces(u); for (let i = 1; i < 4; i++) { const f = (SSP.mode.f + d.d * i + 8) % 4; if (F.includes(f)) { SSP.mode.f = f; break; } } sspRender(); return; }
  if (k === "fgo" && SSP.mode) { if (SSP.mode.f === u.f) clr(); else go({k: "face", f: SSP.mode.f}); return; }
  if (k === "opt") { SSP.opt = +d.i; SSP.ab = []; sspRender(); return; }
  if (k === "tog") { SSP.ab = SSP.ab.length ? [] : ["x"]; sspRender(); return; }
  if (k === "fire" && SSP.tgt) { const L = sspThingOpts(u, SSP.tgt).concat(sspOpts(u, SSP.tgt)), q = SSP.opt != null ? L[SSP.opt] : L[0]; if (q) go({...q.cmd, ...(q.tog && SSP.ab.includes("x") ? {[q.tog]: 1} : {})}); return; }
  if (["feat", "bar", "spark", "pick", "leave", "end"].includes(k)) { go({k}); return; }
  if (k === "medi") { const T = sspMercs().filter(v => v.wd && (v === u || sspAdj(u, v))).map(v => v.id); if (T.length === 1) go({k: "medi", t: T[0]}); else clr({mode: {k: "medi", n: "Medi-Pack: heal whom?", T, cmd: {k: "medi"}}}); return; }
  if (k === "nade") { clr({mode: {k: "nade", n: "Frag Grenade", r: 1}}); return; }
  if (k === "bomb") { clr({mode: {k: "nade", n: "Propane Bomb", r: 2}}); return; }
  if (k === "nago" && SSP.mode && SSP.mode.at) { go({k: "nade", x: SSP.mode.at[0], y: SSP.mode.at[1]}); return; }
  if (k === "gmode") { clr({mode: {k: "give", n: "Give gear to whom?", T: sspMercs().filter(v => v !== u && sspAdj(u, v)).map(v => v.id)}}); return; }
  if (k === "give" && SSP.mode && SSP.mode.t) { go({k: "give", t: SSP.mode.t, g: u.gear[+d.i]}); return; }
  if (k === "pmode") { const C = SSP_N8.map(([p, q]) => [u.x + p, u.y + q]).filter(([x, y]) => sspIn(x, y) && sspAdjC(u.x, u.y, x, y) && g.B.c[sspKey(x, y)] && !sspOcc().has(sspKey(x, y)) && !g.re.some(r => r.x === x && r.y === y)); if (!C.length) { toast("There is no free square next to Ogan."); return; } clr({mode: {k: "place", w: d.w, n: d.w === "sentry" ? "Place the Sentry Gun" : "Place the Force Field", C}}); return; }
  if (k === "retr") { go({k: "retr", t: d.u}); return; }
  if (k === "defib") { go({k: "defib", t: d.c}); return; }
  if (k === "boss") { go({k: "boss", b: d.b}); return; }
  if (k === "bmode") { const T = g.units.filter(v => v.side && sspLive(v) && (d.b === "order" ? v.uid === "guard" && sspReady(v) && v.x != null : (v === u || sspAdj(u, v)) && (d.b === "aid" ? v.wd : v.k === "min" && (d.b !== "serum" || v.uid !== "victim")))).map(v => v.id); clr({mode: {k: "boss", n: {order: "Order which guard?", aid: "First Aid on whom?", adr: "Adrenaline Shot for whom?", serum: "Give whom the serum?"}[d.b], T, cmd: {k: "boss", b: d.b}}}); }
}
pcNetReg("ss", {X: SSP, el: "ssp", open: sspOpen, resume: sspResume, render: sspRender, answer: sspAnswer, get: () => ({}), solo: 1, skip: ["n", "aiK", "aiN"], fix: () => { if (!NET.n && SSP.g.phase !== "over") SSP.story = SSP_MAPS[SSP.g.mis].intro; }});
