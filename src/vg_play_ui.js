const vpF = n => (+n).toFixed(2);
const vpPts2 = P => P.map(p => `${vpF(p[0])},${vpF(p[1])}`).join(" ");
const vpBtn = (k, t, d, cls) => `<button class="tbtn${cls ? " " + cls : ""}" data-vp="${k}"${d || ""}>${t}</button>`;
const VP_UPDATES = [["v1.181", "Vanguard Play AI: Warbands from the builder or ready-made ones, Supply Grab and Destroy the Baggage Train, Easy, Normal and Hard, and a win-rate simulator."], ["v1.205", "Pass and play: two people on one device, with your own names, a pass the device screen and a turn timer from 30 seconds to 1 day."], ["v1.212", "Online play: two people, each on their own device. One makes an invitation, the other answers with a QR code, link or code. No account and no server."]];
const vpSel = () => VP.sel ? vpU(VP.sel) : null;
const vpMy = () => !!(VP.g && VP.ask && VP.ask.k === "turn" && VP.g.side === vpMe() && !VP.auto);
const vpShort = () => innerHeight < 520;
const vpTokR = u => Math.max(u.w, u.l) / 2 * (u.w === u.l ? 1.32 : 0.92);
function vpMayAct(u) {
  const g = VP.g;
  if (!vpMy() || !u || u.side !== vpMe() || u.wag || !vpOn(u)) return false;
  if (g.act) return g.act.id === u.id;
  if (!u.done) return !g.ta || g.pw[vpMe()] > 0;
  return !g.ta && vpHeroes(vpMe()).includes(u);
}

function vpPaint() {
  const g = VP.g, sig = JSON.stringify([g.T, g.scn]);
  if (VP.bg && VP.bgS === sig) return VP.bg;
  const K = {wood: "wood", bld: "bldg", rock: "rock", hill: "hill", wall: "wall", hedge: "hedge"}, ter = g.T.filter(f => K[f.k]).map((f, i) => ({k: K[f.k], x: f.x, y: f.y, p: f.k === "rock" ? vpRound(f) : f.p, bb: vpBB(f), s: i + 5}));
  if (g.scn === 2) ter.push({k: "road", x: 18, y: 18, p: [[16, 0], [20, 0], [20, 36], [16, 36]], bb: [16, 0, 20, 36], s: 1});
  VP.bgS = sig;
  if (g.scn === 2) { const r = ter.pop(); r.p = [[0, 16], [36, 16], [36, 20], [0, 20]]; r.bb = [0, 16, 36, 20]; ter.unshift({...r, k: "road"}); }
  return VP.bg = kpPaintLand({W: VP_W, H: VP_W, ter}, 41 + pcHash(sig) % 997);
}
function vpRound(f) { const R = pcRng(pcHash(f.x + "," + f.y)), P = []; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, q = 0.5 + R() * 0.06; P.push([f.x + Math.cos(a) * f.w * q, f.y + Math.sin(a) * f.l * q]); } return P; }
function vpTerSvg() {
  return VP.g.T.map((f, i) => {
    const P = vpPts2(f.p), R = pcRng(pcHash(f.k + f.x + "," + f.y)), cx = f.x, cy = f.y;
    if (f.k === "pond") return `<polygon points="${P}" class="vp-pond"/>`;
    if (f.k === "twr") { const k = q => vpPts2(f.p.map(p => [cx + (p[0] - cx) * q, cy + (p[1] - cy) * q])); return `<g class="vp-twr"><polygon points="${P}" class="a"/><polygon points="${k(0.76)}" class="b"/><polygon points="${k(0.76)}" class="c"/><polygon points="${P}" class="d"/></g>`; }
    if (f.k === "ruin") {
      let o = `<polygon points="${P}" class="vp-ruin"/>`;
      for (let k = 0; k < 26; k++) { const x = cx + (R() - 0.5) * f.w * 0.9, y = cy + (R() - 0.5) * f.l * 0.9, s = 0.12 + R() * 0.28; o += `<rect x="${vpF(x)}" y="${vpF(y)}" width="${vpF(s * 1.4)}" height="${vpF(s)}" rx=".06" transform="rotate(${Math.round(R() * 90)} ${vpF(x)} ${vpF(y)})" class="vp-rub"/>`; }
      f.p.forEach((p, j) => { const q = f.p[(j + 1) % 4]; let t = 0; while (t < 1) { const l = 0.18 + R() * 0.24, e = Math.min(1, t + l); if (R() < 0.78) { const a = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], b = [p[0] + (q[0] - p[0]) * e, p[1] + (q[1] - p[1]) * e]; o += `<line x1="${vpF(a[0])}" y1="${vpF(a[1])}" x2="${vpF(b[0])}" y2="${vpF(b[1])}" class="vp-rw"/>`; } t = e + 0.05; } });
      return `<g>${o}</g>`;
    }
    return "";
  }).join("");
}
function vpReach(u, bw, br, ign, front) {
  const key = `rch${u.id}|${bw}|${br}|${(ign || []).join()}|${front}`, had = VP.memo.get(key);
  if (had !== undefined) return had;
  const F = vpField(u, br, ign), N = VP_N, Q = 8, n = (N - 1) * Q / 1, cv = document.createElement("canvas"), M = Math.round(n / 2);
  cv.width = cv.height = M;
  const x = cv.getContext("2d"), im = x.createImageData(M, M), D = im.data, st = (N - 1) / M;
  const at = (i, j) => { const k = j * N + i; return F.blk[k] && (F.fly || F.c[k] > 1e8) ? br + 1.2 : Math.min(br + 1.2, F.c[k]); };
  const i0 = Math.max(0, Math.floor((u.x - br - 1) * VP_Q / st)), i1 = Math.min(M - 1, Math.ceil((u.x + br + 1) * VP_Q / st)), j0 = Math.max(0, Math.floor((u.y - br - 1) * VP_Q / st)), j1 = Math.min(M - 1, Math.ceil((u.y + br + 1) * VP_Q / st));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const a = i * st, b = j * st, p = Math.min(N - 2, Math.floor(a)), q = Math.min(N - 2, Math.floor(b)), s = a - p, t = b - q;
    const c = (at(p, q) * (1 - s) + at(p + 1, q) * s) * (1 - t) + (at(p, q + 1) * (1 - s) + at(p + 1, q + 1) * s) * t;
    if (c > br || (front != null && vpFwd(u, a / VP_Q, b / VP_Q, front) < 0)) continue;
    const w = c <= bw, e = Math.abs(c - bw) < 0.16 || br - c < 0.16, k = (j * M + i) * 4;
    D[k] = w ? 110 : 245; D[k + 1] = w ? 235 : 190; D[k + 2] = w ? 140 : 80; D[k + 3] = e ? 210 : w ? 74 : 60;
  }
  x.putImageData(im, 0, 0);
  const url = cv.toDataURL();
  VP.memo.set(key, url);
  return url;
}

function vpUcls(u) {
  const g = VP.g;
  if (g.phase !== "play" || u.wag) return "";
  if (g.act && g.act.id === u.id) return "act";
  if (u.done) return "done";
  return u.side === vpMe() && vpMy() && !g.act && vpMayAct(u) ? "todo" : "";
}
function vpBadges(u) { const b = []; if (u.kd) b.push(["⬇", "k"]); if (u.fat) b.push(["F", "f"]); if (u.br) b.push(["🛡", "b"]); if (u.bounty) b.push(["$", "f"]); return b; }
function vpTokSvg(u, cls) {
  const R = vpTokR(u), id = `vpc${u.id}`, hp = u.wn - u.wd, d = u.a * 180 / Math.PI, hw = Math.max(1, R * 1.7);
  if (u.wag) return `<g class="vp-u wag s${u.side}${u.dead ? " dead" : ""}" data-u="${u.id}" transform="translate(${vpF(u.x)} ${vpF(u.y)})"><g transform="rotate(${vpF(d)})"><rect x="${vpF(-u.l / 2)}" y="${vpF(-u.w / 2)}" width="${u.l}" height="${u.w}" rx=".15" class="vp-wg"/>${[-1.2, -0.6, 0, 0.6, 1.2].map(k => `<path d="M${k},-1 Q${k + 0.12},0 ${k},1" class="vp-wr"/>`).join("")}<rect x="-1.75" y="-.14" width=".5" height=".28" class="vp-wt"/></g>${u.dead ? `<text class="vp-fire" y=".6">🔥</text>` : `<rect x="-1" y="1.12" width="2" height=".26" class="vp-hpb"/><rect x="-1" y="1.12" width="${vpF(2 * hp / u.wn)}" height=".26" class="vp-hp${hp <= 2 ? " low" : hp < u.wn ? " mid" : ""}"/>`}</g>`;
  const B = vpBadges(u);
  return `<g class="vp-u s${u.side} ${cls || ""}${VP.sel === u.id ? " sel" : ""}${u.kd ? " kd" : ""}" data-u="${u.id}" transform="translate(${vpF(u.x)} ${vpF(u.y)})"><clipPath id="${id}"><circle r="${vpF(R - 0.05)}"/></clipPath><g transform="rotate(${vpF(d)})"><rect x="${vpF(-u.l / 2 + 0.07)}" y="${vpF(-u.w / 2 + 0.1)}" width="${u.l}" height="${u.w}" class="vp-shd"/><rect x="${vpF(-u.l / 2)}" y="${vpF(-u.w / 2)}" width="${u.l}" height="${u.w}" rx=".05" class="vp-base"/><path d="M${vpF(Math.max(R, u.l / 2) + 0.02)},${vpF(-R * 0.36)} L${vpF(Math.max(R, u.l / 2) + 0.3)},0 L${vpF(Math.max(R, u.l / 2) + 0.02)},${vpF(R * 0.36)} Z" class="vp-arr"/></g><circle r="${vpF(R)}" class="vp-disc"/>${u.img ? `<g clip-path="url(#${id})"><image href="${esc(u.img)}" x="${vpF(-R * 1.25)}" y="${vpF(-R * 1.12)}" width="${vpF(R * 2.5)}" height="${vpF(R * 3)}" preserveAspectRatio="xMidYMin slice"/></g>` : `<text class="vp-ini" y=".2" style="font-size:${vpF(R * 0.9)}px">${esc(u.sh.slice(0, 2))}</text>`}<circle r="${vpF(R)}" class="vp-ring"/>${u.wn > 1 || u.wd ? `<rect x="${vpF(-hw / 2)}" y="${vpF(R - 0.1)}" width="${vpF(hw)}" height=".2" rx=".05" class="vp-hpb"/><rect x="${vpF(-hw / 2)}" y="${vpF(R - 0.1)}" width="${vpF(hw * Math.max(0, hp) / u.wn)}" height=".2" rx=".05" class="vp-hp${hp <= u.wn / 3 ? " low" : hp < u.wn ? " mid" : ""}"/>` : ""}${B.map((b, i) => `<g transform="translate(${vpF(R * 0.8)} ${vpF(-R * 0.75 + i * 0.5)})"><g class="vp-z"><circle r=".27" class="vp-bd ${b[1]}"/><text y=".12">${b[0]}</text></g></g>`).join("")}</g>`;
}
function vpLabels(K) {
  const g = VP.g, B = [], f = 0.5, few = vpShort() && !VP.view, hot = new Set([VP.sel, VP.tgt, g.act && g.act.id, VP.fx && VP.fx.id, VP.fx && VP.fx.t].filter(Boolean));
  return g.units.filter(u => vpOn(u) && !u.wag && (!few || hot.has(u.id))).sort((a, b) => hot.has(b.id) - hot.has(a.id)).map(u => {
    const R = vpTokR(u), w = u.lb.length * 0.46 * f + 0.4, h = f * 1.25, p = pcSpot(B, u.x, u.y - R - 0.1, u.y + R + 0.02, w * K, h * K, VP_W, VP_W);
    return `<g class="pc-lb vp-nm s${u.side} ${vpUcls(u)}${u.id === VP.sel ? " on" : ""}" style="transform:translate(${vpF(p.x)}px,${vpF(p.y)}px) scale(var(--lz,1))"><rect x="${vpF(-w / 2)}" y="${vpF(-h / 2)}" width="${vpF(w)}" height="${vpF(h)}" rx=".15"/><text y="${vpF(f * 0.35)}" font-size="${f}">${esc(u.lb)}</text></g>`;
  }).join("");
}
function vpOverSvg() {
  const g = VP.g, o = [], u = vpSel(), a = VP.ask, ring = (t, c, txt) => { const R = (t.wag ? 1.9 : vpTokR(t)) + 0.24; o.push(`<circle cx="${vpF(t.x)}" cy="${vpF(t.y)}" r="${vpF(R)}" class="vp-tgt ${c || ""}"/>${txt ? `<g transform="translate(${vpF(t.x)} ${vpF(t.y - R - 0.12)})"><text class="vp-odd">${txt}</text></g>` : ""}`); };
  if (g.phase === "deploy" || g.phase === "roll") {
    const z = (y, h, s) => `<rect x="0" y="${y}" width="36" height="${h}" class="vp-zone z${s}"/>`;
    if (g.scn === 2) { if (g.att != null) o.push(z(0, 6, g.att), z(30, 6, g.att), z(16, 4, 1 - g.att)); }
    else { o.push(z(32, 4, 0), z(0, 4, 1)); if (a && a.k === "dep" && u && u.scout && g.dstep === 2) o.push(z(16, 16, 0)); }
  }
  if (a && a.k === "ask" && a.unit && a.move) { const v = vpU(a.unit); o.push(`<image href="${vpReach(v, a.move, a.move, null, a.front)}" x="0" y="0" width="36" height="36" class="vp-rch" preserveAspectRatio="none"/>`); }
  if (a && a.foes) a.foes.forEach(id => ring(vpU(id), VP.tgt === id ? "on" : ""));
  if (vpMy() && u && vpMayAct(u)) {
    const K = vpCan(u), sp = vpSp(u);
    if (VP.mode && VP.mode.k === "break") o.push(`<image href="${vpReach(u, sp * 2, sp * 2, vpEng(u).map(e => e.id))}" x="0" y="0" width="36" height="36" class="vp-rch" preserveAspectRatio="none"/>`);
    else if (VP.mode && VP.mode.k === "pick") VP.mode.T.forEach(id => ring(vpU(id), "ok"));
    else if (VP.mode && VP.mode.k === "grp") { const kind = VP_GK[VP.mode.g].as || VP.mode.g; vpGrpM(u, VP.mode.g).forEach(v => ring(v, VP.mode.ids.includes(v.id) ? "ok on" : "ok")); if (kind === "assault") vpFoesW(u).forEach(t => { if (vpTouch(u, t) || vpGoTo(u, t, sp * 2)) ring(t, VP.tgt === t.id ? "on" : ""); }); }
    else {
      if ((K.walk || K.run) && !VP.tgt) o.push(`<image href="${vpReach(u, K.walk ? sp : 0, K.run ? sp * K.runR : sp)}" x="0" y="0" width="36" height="36" class="vp-rch" preserveAspectRatio="none"/>`);
      if (!VP.to) vpFoesW(u).forEach(t => { const L = vpOpts(u, t); if (!L.length) return; const b = L.reduce((p, q) => q.show > p.show ? q : p); ring(t, VP.tgt === t.id ? "on" : "", b.odd); });
    }
  }
  if (VP.to && u) {
    const t = VP.to, C = vpC(u, t.x, t.y, t.a), R = vpTokR(u);
    if (t.P && t.P.length > 1) o.push(`<polyline points="${vpPts2(t.P)}" class="vp-way"/>`);
    o.push(`<polygon points="${vpPts2(C)}" class="vp-gh"/><circle cx="${vpF(t.x)}" cy="${vpF(t.y)}" r="${vpF(R)}" class="vp-gh c"/><line x1="${vpF(t.x)}" y1="${vpF(t.y)}" x2="${vpF(t.x + Math.cos(t.a) * (R + 0.5))}" y2="${vpF(t.y + Math.sin(t.a) * (R + 0.5))}" class="vp-gf"/>`);
  }
  if (VP.way) { if (VP.way.P.length > 1 && g.units.some(v => v.id === VP.way.id && vpOn(v))) o.push(`<polyline points="${vpPts2(VP.way.P)}" class="vp-way s${vpU(VP.way.id).side}"/>`); }
  const f = VP.fx, p = f && vpU(f.id), q = f && vpU(f.t);
  if (p && q && p.x != null && q.x != null) o.push(`<line x1="${vpF(p.x)}" y1="${vpF(p.y)}" x2="${vpF(q.x)}" y2="${vpF(q.y)}" class="vp-fx s${f.s}${f.cc ? " cc" : ""}"/>${f.cc ? "" : `<line x1="${vpF(p.x)}" y1="${vpF(p.y)}" x2="${vpF(q.x)}" y2="${vpF(q.y)}" class="pc-tr s${f.s}"/>`}<circle cx="${vpF(q.x)}" cy="${vpF(q.y)}" r="${vpF(q.wag ? 1.8 : vpTokR(q) + 0.2)}" class="pc-hit"/>`);
  return o.join("");
}
function vpObjSvg() {
  return VP.g.obj.map(o => { const h = vpHold(o); return `<g class="vp-obj h${h}" transform="translate(${o.x} ${o.y})"><circle r="1.25" class="a"/><circle r=".79" class="b"/><text y=".26">${o.v}</text></g>`; }).join("");
}
function vpSvg() {
  const g = VP.g, W = VP_W, K = pcLz(document.getElementById("vpSvg"), 0.5, 13, W);
  const L = g.units.filter(u => (vpOn(u) || (u.wag && u.dead))).sort((a, b) => (b.kd || b.dead || 0) - (a.kd || a.dead || 0) || (a.id === VP.sel) - (b.id === VP.sel) || a.y - b.y);
  return `<svg id="vpSvg" style="--lz:${K.toFixed(3)}" viewBox="${pcVB(VP, W, W)}" preserveAspectRatio="${pcPar()}" xmlns="http://www.w3.org/2000/svg"><rect x="-.5" y="-.5" width="37" height="37" class="vp-fr"/><image href="${vpPaint()}" x="0" y="0" width="${W}" height="${W}"/>${vpTerSvg()}${vpObjSvg()}<g class="vp-low">${vpOverSvg()}</g>${L.map(u => vpTokSvg(u, vpUcls(u))).join("")}<g id="vpLbs">${vpLabels(VP.lz = K)}</g></svg>`;
}

function vpOpts(u, t) {
  return vpMemo(`Z${u.id}|${t.id}|${VP.g.act ? VP.g.act.u.join() + VP.g.act.n + VP.g.act.lg : ""}`, () => {
    const K = vpCan(u), A = K.A, L = [], sp = vpSp(u), w = Math.atan2(t.y - u.y, t.x - u.x), foe = t.side !== u.side;
    const add = (q, e) => { q.show = e ? e.k + e.d + e.w * 0.01 : 0; q.odd = e ? vpPct(t.wag ? Math.min(1, e.w / 2) : e.k + e.d) : ""; if (t.wag && e) q.odd = `${e.w.toFixed(1)} wounds`; L.push(q); };
    const mel = (lab, cmd, o) => { const spec = (ab, ad) => vpMelSpec(u, t, {...o, ab, add: ad}); add({lab, cmd: {...cmd, id: u.id, t: t.id}, togs: vpMTog(u, t), spec, mel: 1}, vpEv(spec([], 0), t, {mel: 1})); };
    if (foe) {
      if (K.melee && vpTouch(u, t)) mel("⚔ Melee", {k: "melee"}, {});
      if (!vpTouch(u, t)) {
        const c = K.run && vpGoTo(u, t, sp * K.runR), e = K.walk && vpGoTo(u, t, sp);
        if (c) { const los = vpLos(u, t, null, null, vpFront(u, t, u.x, u.y, u.a) ? null : w, {ogre: vpA(u, "Through the Legs")}); if (los) mel(`🐎 Charge${c.hz ? " (hindered)" : ""}`, {k: "charge"}, {ch: 1, hz: c.hz, rear: vpRear(u, t)}); else add({lab: "Run into contact, no free attack: it cannot see the target", cmd: {k: "charge", id: u.id, t: t.id}, togs: []}); }
        if (e) add({lab: "👣 Walk into contact", cmd: {k: "wengage", id: u.id, t: t.id}, togs: []});
      }
      if (K.shoot) vpGuns(u).forEach(x => {
        const lng = x.reload || x.long, one = (half, long) => { const a = long && !vpFront(u, t, u.x, u.y, u.a) ? w : u.a; const rx = vpRTog(u, x).some(n => n === "Leaping Firebolt" || n === "Go Long") ? 3 : 0; if (!vpShotOK(u, x, t, {a, rx})) return; const far = !vpShotOK(u, x, t, {a}); const spec = (ab, ad) => vpShotSpec(u, x, t, {ab, add: ad, half}); const sB = spec([], 0); if (x.pull) sB.x = 1; add({lab: `🏹 ${x.n}${half ? ", quick shot" : ""}${long ? " (long action)" : ""}${x.cost ? ` (${x.cost} Power)` : ""}`, cmd: {k: "shoot", w: x.i, half: half ? 1 : 0, id: u.id, t: t.id}, togs: vpRTog(u, x), spec, need: far ? vpRTog(u, x).find(n => n === "Leaping Firebolt" || n === "Go Long") : "", nowd: x.pull}, vpEv(sB, t, {nowd: x.pull})); };
        if (lng) { if (K.lo) one(0, 1); if (x.reload && K.shoot) one(1, 0); } else one(0, 0);
      });
    }
    if (K.cast) u.S.forEach(q0 => {
      const s = vpSpell(u, q0.n);
      if (!vpSpOK(s.n) || s.self || !!(s.heal || s.pal) === foe || (A.sp || []).filter(n => n === s.n).length >= (A.cack ? 2 : 1)) return;
      const T = vpSTog(u, s), sh = T.find(n => VP_ST[n] != null && ["Draw Dark Power", "Nature's Boon", "Lash"].includes(n) && (n !== "Lash" || s.n === "Lightning Bolt"));
      for (const b of s.b ? [0, 1] : [0]) {
        if (b && !vpCanPay(0, vpBCost(s))) continue;
        const lng = vpSpLong(s, b), ok = K.sh || (K.fo && !A.u.includes("cast")), force = lng && !K.lo ? (ok && sh ? sh : null) : "";
        if (force === null || (!lng && !ok)) continue;
        const a = (lng || vpA(u, "All-seeing")) && !vpFront(u, t, u.x, u.y, u.a) ? w : u.a, rb = T.includes("Range Boost"), near = vpSpT(u, s, b, [], {a}).includes(t);
        if (!near && !(rb && vpSpT(u, s, b, ["Range Boost"], {a}).includes(t))) continue;
        const wp = s.d ? vpSpec1(u, s, b) : null, spec = wp ? (ab, ad) => vpShotSpec(u, wp, t, {ab, add: ad}) : null;
        add({lab: `✨ ${s.n}${b ? " boosted" : ""} (${lng ? "long" : "short"}${b && vpBCost(s) ? `, ${vpBCost(s)} Power` : ""})`, cmd: {k: "cast", s: s.n, b, id: u.id, t: t.id}, togs: T.filter(n => n !== "Extend Protection"), spec, nowd: s.fx, need: force || (near ? "" : "Range Boost"), txt: s.t || (q0.t || ""), pow: s.d ? 1 : 0}, spec ? vpEv(spec([], 0), t, {nowd: s.fx ? 1 : 0}) : null);
      }
    });
    return L;
  });
}
const vpTC = (u, n) => n in VP_ST ? (n === "Range Boost" ? vpRB(u)[0] : VP_ST[n]) : vpCostOf(u, n, VP_TC[n] || 1);
function vpOddsTxt(q, t, S, e) {
  if (!S) return "";
  const need = `${S.n} ${S.n === 1 ? "die" : "dice"} on ${S.need}+${S.nt && S.nt.length ? ` (${S.nt.join(", ")})` : ""}`;
  if (q.nowd) return `${need}. ${vpPct(e.any)} to hit.`;
  return `${need}. It saves on ${S.arm > 8 ? "an 8" : Math.min(8, S.arm) + "+"}${S.ap ? ` (${q.mel ? "Crushing Strength" : "Piercing"} ${S.ap})` : ""}. ${e.w.toFixed(1)} wounds on average${t.wag ? "" : `, ${vpPct(e.k)} to kill${e.d > 0.005 ? `, ${vpPct(e.d)} to knock it down at 0 wounds` : ""}`}.`;
}

function vpFloatSpec() {
  const g = VP.g, a = VP.ask, u = vpSel();
  if (g.phase === "over") { const v = g.vpF || vpScore(), o = g.over; return {dock: 1, h: `<h4>${o.txt ? esc(o.txt) : o.w < 0 ? "A draw" : pcWinT(g, o.w)} ${v[0]} – ${v[1]}</h4><p>Points of models lost: ${esc(pcNar(g, `you ${g.lost[0]}, AI ${g.lost[1]}`))}.</p>${vpBtn("newgame", "New game", "", "primary")}${vpBtn("close", "Back to the builder")}`}; }
  if (!a) return null;
  if (a.k === "ask") {
    if (a.unit && VP.to) return {dock: 1, h: `<h4>${esc(vpNm(vpU(a.unit)))}: ${vpF(Math.hypot(VP.to.x - vpU(a.unit).x, VP.to.y - vpU(a.unit).y))}"</h4>${vpBtn("rot", "⟲", ` data-d="-1" title="Turn left"`)}${vpBtn("rot", "⟳", ` data-d="1" title="Turn right"`)}${vpBtn("free", "✔ Move here", "", "primary")}${vpBtn("tox", "✕")}`};
    return {dock: 1, h: `<h4>${esc(pcPr(g, a.q))}</h4>${a.opts.map((o, i) => vpBtn("ans", esc(pcPr(g, o.t)), ` data-i="${i}"`, o.cls || "")).join("")}`};
  }
  if (a.k === "dep") {
    const L = vpDepNext(vpMe()), v = L.includes(u) ? u : L[0], n = L.length;
    if (!v) return null;
    if (VP.to) { const why = vpDepOK(v, VP.to.x, VP.to.y, VP.to.a); return {dock: 1, h: `<h4>${esc(vpNm(v))}</h4>${why ? `<p>${esc(why)}</p>` : ""}${vpBtn("rot", "⟲", ` data-d="-1" title="Turn left"`)}${vpBtn("rot", "⟳", ` data-d="1" title="Turn right"`)}${vpBtn("dep", "✔ Place here", why ? " disabled" : "", "primary")}${vpBtn("tox", "✕")}`}; }
    return {dock: 1, h: `<h4>Place ${esc(vpNm(v))} <small>${n} left</small></h4><p>${g.scn === 2 ? (g.att !== vpMe() ? "Tap a spot on the road. Every wagon needs a model touching it." : "Tap a spot in one of the two attack strips, at least 2 models in each.") : v.scout && g.dstep === 2 ? "Scout: tap your own strip, or anywhere more than 12\" from the enemy strip and enemies, 4\" from objectives." : "Tap a spot in your strip. Pick another model in the list on the left."}</p>${vpBtn("depall", "Place all for me")}`};
  }
  if (!vpMy()) return null;
  if (!u || u.side !== vpMe() || u.wag || !vpOn(u) || (!vpMayAct(u) && !g.act)) {
    const n = vpUndone(vpMe()).length, ex = g.ta && g.pw[vpMe()] > 0 && n;
    if (g.ta) return {dock: 1, h: `<h4>Your Turn is over${ex ? ", or push on" : ""}</h4>${ex ? `<p>Tap another model to activate it too, for 1 Power (you have ${g.pw[vpMe()]}).</p>` : ""}${vpBtn("next", "End Turn ▸", "", "primary")}`};
    if (!n) return {dock: 1, h: `<h4>All your models have acted</h4><p>Tap one that is not Fatigued for a Heroic Effort (1 Power, you have ${g.pw[vpMe()]}), or finish the Round.</p>${vpBtn("finish", "Finish the Round ▸", "", "primary")}`};
    return {dock: 1, h: `<h4>Your Turn: pick a model</h4><p>Tap one of your models with a gold ring. ${n} left to act, ${g.pw[vpMe()]} Power.</p>`};
  }
  const K = vpCan(u), A = K.A, at = {x: u.x, y: u.y, r: vpTokR(u) + 0.3}, m = VP.mode;
  if (VP.to) {
    const t = VP.to, nm = {walk: "Walk", run: "Run", break: "Break Away"}[t.k];
    return {x: t.x, y: t.y, r: vpTokR(u) + 0.4, h: `<h4>${nm} ${t.c.toFixed(1)}"</h4>${vpBtn("rot", "⟲", ` data-d="-1" title="Turn left"`)}${vpBtn("rot", "⟳", ` data-d="1" title="Turn right"`)}${vpBtn("go", `✔ ${nm}`, "", "primary")}${vpBtn("tox", "✕")}`};
  }
  if (m && m.k === "break") return {dock: 1, h: `<h4>Break Away</h4><p>${(E => E.length ? `${E.length} enem${E.length > 1 ? "ies get" : "y gets"} a free attack first.` : "Nobody gets a free attack.")(vpEng(u).filter(e => !vpRear(u, e)))} Tap where to run.</p>${vpBtn("mx", "✕ Cancel")}`};
  if (m && m.k === "pick") return {dock: 1, h: `<h4>${esc(m.t)}</h4><p>Tap a ringed model.</p>${vpBtn("mx", "✕ Cancel")}`};
  if (m && m.k === "num") return {dock: 1, h: `<h4>${esc(m.n)}: how much Power?</h4>${[1, 2, 3, 4, 5].filter(k => k * m.c <= g.pw[vpMe()]).map(k => vpBtn("abn", String(k * m.c), ` data-n="${k}"`)).join("")}${vpBtn("mx", "✕ Cancel")}`};
  if (m && m.k === "grp") {
    const G = VP_GK[m.g], kind = G.as || m.g, t = VP.tgt && vpU(VP.tgt), n = m.ids.length;
    const R = kind === "assault" && t && n ? vpGrpT(u, [u.id].concat(m.ids), t) : null, miss = R && R.filter(r => !r.t).map(r => vpNm(vpU(r.id)));
    return {dock: 1, h: `<h4>${G.n} <small>${m.g === "tide" || m.g === "howl" || m.g === "wall" ? 2 : vpGrpC(u)} Power</small></h4><p>${esc(G.t)}. ${n ? `With ${m.ids.map(i => esc(vpNm(vpU(i)))).join(" and ")}.` : "Tap 1 or 2 ringed friends to join."}${kind === "assault" ? t ? ` Target: ${t.wag ? "wagon" : esc(vpNm(t))}.` : " Then tap the enemy." : ""}${miss && miss.length ? ` <b>${esc(miss.join(", "))} cannot reach.</b>` : ""}</p>${vpBtn("grpgo", "✔ Go", n && (kind !== "assault" || (t && R[0].t)) ? "" : " disabled", "primary")}${vpBtn("mx", "✕ Cancel")}`};
  }
  if (VP.tgt) {
    const t = vpU(VP.tgt), L = t && vpOn(t) ? vpOpts(u, t) : [];
    if (L.length) {
      const q = VP.opt != null ? L[VP.opt] : L.length === 1 ? L[0] : null, nm = t.wag ? "wagon" : esc(vpNm(t)), pos = {x: t.x, y: t.y, r: (t.wag ? 1.9 : vpTokR(t)) + 0.5};
      if (!q) return {...pos, col: 1, h: `<h4>${esc(vpNm(u))} and ${nm}</h4>${L.map((x, i) => vpBtn("opt", `${esc(x.lab)}${x.odd ? ` <small>${x.odd}</small>` : ""}`, ` data-i="${i}"`)).join("")}${vpBtn("tx", "✕ Cancel")}`};
      const ab = VP.ab.filter(n => q.togs.includes(n)); if (q.need && !ab.includes(q.need)) ab.push(q.need); VP.ab = ab;
      const tc = ab.reduce((s, n) => s + vpTC(u, n), 0), base = (q.cmd.k === "cast" && q.cmd.b ? vpBCost(vpSpell(u, q.cmd.s)) : 0) + (q.cmd.k === "shoot" ? vpGun(u, q.cmd.w).cost || 0 : 0) + (!g.act && (u.done || g.ta) ? 1 : 0), left = g.pw[vpMe()] - base - tc - VP.add, S = q.spec ? q.spec(ab, VP.add) : null, e = S ? vpEv(S, t, {mel: q.mel, nowd: q.nowd ? 1 : 0}) : null;
      const rt = q.mel && !t.wag ? vpRetOK({...t, x: t.x}, u) || (!vpTouch(t, u) && !t.kd && !(t.fat && t.done)) : 0;
      
      return {...pos, wide: 1, h: `<h4>${esc(q.lab.replace(/^\S+ /, x => /[a-z]/i.test(x) ? x : ""))}: ${nm}${S ? `<small class="vp-bo"> ${S.n} on ${S.need}+${q.nowd ? `, ${vpPct(e.any)}` : t.wag ? `, ${e.w.toFixed(1)} wounds` : `, ${vpPct(e.k + e.d)} to drop it`}</small>` : ""}</h4><p>${vpOddsTxt(q, t, S, e)}${q.txt ? ` ${esc(q.txt)}` : ""}${rt ? ` ${nm} may Retaliate if it is still standing.` : ""}</p>${q.spec ? vpBtn("add", `+1 die (1 Power)`, ` aria-pressed="${!!VP.add}"${VP.add || (left > 0 && !ab.includes("Frenzy")) ? "" : " disabled"}`, VP.add ? "on" : "") : ""}${q.togs.map(n => vpBtn("tog", `${esc(n)} (${vpTC(u, n)})`, ` data-n="${esc(n)}" title="${esc(vpAbTxt(n))}" aria-pressed="${ab.includes(n)}"${ab.includes(n) || left >= vpTC(u, n) ? "" : " disabled"}`, ab.includes(n) ? "on" : "")).join("")}${vpBtn("fire", `✔ Go`, left < 0 ? " disabled" : "", "primary")}${vpBtn("tx", "✕")}`};
    }
  }
  const need = vpNeedStart(u), B = [], act = g.act && g.act.id === u.id;
  if (K.stand) B.push(vpBtn("cmd", "⬆ Stand Up", ` data-c="stand"`, "primary"));
  if (K.brace) B.push(vpBtn("cmd", "🛡 Brace", ` data-c="brace" title="Armour 1 better from the front until it activates again"`));
  if (K.brk) B.push(vpBtn("brk", "↩ Break Away"));
  if (K.cast) u.S.forEach(q0 => {
    const s = vpSpell(u, q0.n); if (!vpSpOK(s.n) || (A.sp || []).includes(s.n)) return;
    const ok = l => l ? K.lo : K.sh || (K.fo && !A.u.includes("cast"));
    if (s.self) [0, 1].forEach(b => { if (b && !(s.n === "Shockwave" && g.pw[vpMe()] > 0)) return; if (ok(vpSpLong(s, 0))) B.push(vpBtn("self", `✨ ${esc(s.n)}${b ? " boosted (1)" : ""}`, ` data-s="${esc(s.n)}" data-b="${b}" title="${esc(q0.t || "")}"`)); });
    else if (s.heal || s.pal) { const T = [...new Set([].concat(ok(0) ? vpSpT(u, s, 0) : [], s.b && ok(1) ? vpSpT(u, s, 1) : []))]; if (T.length) B.push(vpBtn("pal", `✨ ${esc(s.n)}`, ` data-s="${esc(s.n)}" title="${esc(q0.t || "")}"`)); }
  });
  vpAbs1(u).forEach(x => B.push(vpBtn("ab", `✦ ${esc(x.n)}${x.c ? ` (${x.d.num ? "1+" : x.c})` : ""}`, ` data-n="${esc(x.n)}" title="${esc(x.d.t)}"`, "vp-ab")));
  vpGrpKinds(u).forEach(k => B.push(vpBtn("grp", `⚑ ${VP_GK[k].n}`, ` data-g="${k}" title="${esc(VP_GK[k].t)}"`)));
  const cost = !act && u.done ? "Heroic Effort: 1 Power, one short action, then Fatigued. " : !act && g.ta ? "Extra activation: 1 Power. " : "", st = K.fo ? "Fatigue Action: 1 more short action, then it is Fatigued. " : A.fs ? "Fatigued: only one short action. " : "", can = K.walk || K.run, foe = vpFoesW(u).some(t => vpOpts(u, t).length);
  const how = [can ? "Tap the map to move" : "", foe ? "tap a ringed enemy to attack" : ""].filter(Boolean).join(", ");
  B.push(vpBtn("end", act ? "■ Done" : u.done ? "✕" : "Do nothing", "", act && !can && !foe && !K.stand ? "primary" : ""));
  return {...at, menu: 1, h: `<h4>${esc(vpNm(u))}${A.grp ? ` <small>${VP_GK[A.grp.k].n}, ${A.grp.i + 1} of ${A.grp.ids.length}</small>` : ""}</h4><p>${cost}${st}${need ? esc(need) + " " : ""}${how ? vpCap(how) + "." : ""}</p>${B.join("")}`};
}
const vpAbTxt = n => { const k = Object.keys(VG.ab).find(x => vgStrip(vgAbName(x)) === n); return k ? VG.ab[k] : n === "Kthorlaq's Hand" ? "Re-roll one die that missed" : ""; };
function vpFloat() {
  const el = document.getElementById("vp"), svg = document.getElementById("vpSvg"), board = el && el.querySelector(".sk-board");
  if (!board || !svg || VP.meas) return;
  const f = vpFloatSpec(), m = svg.getScreenCTM();
  if (!f || !m || !f.h) return;
  const d = document.createElement("div");
  d.className = "sk-float" + (f.dock ? " kp-dock" : "") + (f.col ? " vp-col" : "") + (f.wide ? " vp-wide" : "");
  d.innerHTML = f.h;
  board.appendChild(d);
  if (f.dock) {
    if (pcBar(board, d)) return;
    d.classList.add("vp-nop");
    if (pcBar(board, d)) return;
    d.classList.remove("vp-nop");
    pcPlace(board, svg, d, f.h); return;
  }
  if (pcShort() && (f.wide || f.col)) {
    if (pcBar(board, d)) return;
    d.classList.add("vp-nop");
    if (pcBar(board, d)) return;
    d.classList.remove("vp-nop");
  }
  if (f.menu && !VP.more) {
    if (pcBar(board, d)) return;
    d.innerHTML = f.h.replace(/<p>.*?<\/p>/, "").replace(/<\/h4>.*$/, "</h4>") + vpBtn("more", "✦ Actions ▴") + (f.h.match(/<button[^>]*data-vp="(?:end|cmd)"[^>]*(?:data-c="stand")?[^>]*>[^<]*<\/button>/g) || []).filter(x => /"end"|"stand"/.test(x)).join("");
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

const vpWpTxt = w => `Range ${w.r}", ${w.d}D8${w.ra ? ` at ${w.ra}+` : ""}${w.p ? `, Piercing (${w.p})` : ""}${w.breath ? ", Breath" : ""}${w.area ? ", Area Effect" : ""}${w.reload ? ", Reload" : ""}${w.pound ? ", Pound" : ""}`;
function vpCardHtml(u) {
  if (u.wag) return `<div class="sk-lsu"><div><b class="s${u.side}">${esc(u.lb)}</b><small>${esc(pcP(VP.g) ? pcPN(VP.g, u.side) : u.side ? "The AI's" : "Yours")}</small></div></div><div class="sk-conds"><span class="sk-cond">Armour 4+</span><span class="sk-cond">Wounds ${Math.max(0, u.wn - u.wd)}/${u.wn}</span></div><p class="kp-sp">Each wound on it is worth 1 VP to the Attacker, and 2 more when it burns.</p>`;
  const c = [], S = (n, i, v) => `<div>${n}<b>${v}</b></div>`, X = VG_BY[u.uid] || {k: [], sp: []};
  if (u.x == null) c.push(["Not placed yet"]);
  if (u.kd) c.push(["Knocked-down", 1]); if (u.fat) c.push(["Fatigued", 1]); if (u.br) c.push(["Braced"]); if (u.done && VP.g.phase === "play") c.push(["Activated"]);
  if (vpOn(u) && !u.wag && vpEng(u).length) c.push(["Engaged"]);
  Object.entries({dodge: "Dodge", parry: "Parry", fly: "Fly", stealth: "Stealthy", soul: "+1 Melee die", tink: "+1 to hit", curse: "Cursed", pin: "Cannot move"}).forEach(([k, n]) => { if (u.eff[k]) c.push([n, k === "curse" || k === "pin"]); });
  if (u.eff.sp) c.push([`+${u.eff.sp} Speed`]); if (u.eff.ar || u.eff.armx) c.push(["Better Armour"]); if (u.bounty) c.push(["Bounty", 1]);
  const nm = n => vpAbOK(n) ? esc(n) : `<s title="Not used in Play AI">${esc(n)}</s>`;
  return `<div class="sk-lsu">${pcBig(u.img, u.side, "pc-t")}<div><b class="s${u.side}">${esc(u.n)}</b><small>${esc(pcOwnT(VP.g, u.side))} · ${esc(u.lb)} · ${esc(u.c.join(", "))} · ${u.pts} pts</small></div></div>
    <div class="sk-stats vp-stats">${S("Sp", 0, vpSp(u))}${S("Me", 0, u.me + "+")}${S("Ra", 0, u.ra ? u.ra + "+" : "-")}${S("Ar", 0, u.ar + "+")}${S("Ne", 0, u.ne + "+")}${S("Wn", 0, `${Math.max(0, u.wn - u.wd)}/${u.wn}`)}${S("H", 0, u.h)}</div>
    <div class="sk-conds"><span class="sk-cond">Melee ${u.md}D8</span>${u.cs ? `<span class="sk-cond">Crushing Strength ${u.cs}</span>` : ""}${c.map(x => `<span class="sk-cond${x[1] ? " bad" : ""}">${esc(x[0])}</span>`).join("")}</div>
    ${u.W.map(w => `<p class="kp-sp"><b>${esc(w.n)}:</b> ${vpWpTxt(w)}</p>`).join("")}${u.S.length ? `<p class="kp-sp"><b>Spells:</b> ${u.S.map(s => vpSpOK(s.n) ? esc(s.n) : `<s title="Not used: its text is not in the free documents">${esc(s.n)}</s>`).join(", ")}</p>` : ""}${u.k.length ? `<p class="kp-sp"><b>Special rules:</b> ${u.k.map(esc).join(", ")}</p>` : ""}${u.A.length ? `<p class="kp-sp"><b>Abilities:</b> ${u.A.map(nm).join(", ")}</p>` : ""}${X.id ? `<p>${vpBtn("card", "🂠 Full card", ` data-u="${u.id}"`, "small")}</p>` : ""}`;
}
function vpRosterHtml() {
  const g = VP.g;
  return [0, 1].map(s => { const L = g.units.filter(u => u.side === s && !u.wag), on = L.filter(u => !u.dead); return `<div class="sk-lh">${esc(pcNar(g, s ? "AI Warband" : "Your Warband"))} <small>${on.length} of ${L.length} left${g.brk[s] ? ", broken" : ""}</small></div><div class="sk-lact">${on.concat(L.filter(u => u.dead)).map(u => `<button class="sk-lu${VP.sel === u.id ? " on" : ""}${u.done || u.dead ? " fp-dn" : ""}${u.dead ? " vp-dd" : ""}" data-vp="sel" data-u="${u.id}">${pcPic(u.img, s, "pc-t")}<span><b class="s${s}">${esc(u.lb)}</b><small>${u.dead ? "removed" : u.x == null ? "not placed yet" : `Wounds ${u.wn - u.wd}/${u.wn}${u.kd ? " · Knocked-down" : ""}${u.fat ? " · Fatigued" : ""}${u.done && g.phase === "play" ? " · done" : ""}`}</small></span></button>`).join("")}</div>`; }).join("");
}
function vpLeftHtml() {
  const g = VP.g, u = VP.tgt && vpU(VP.tgt) || vpSel();
  return `<aside class="sk-left"><section class="sk-lb sk-lb1"><div class="sk-lh">Selected model</div>${u ? vpCardHtml(u) : `<p class="sk-muted">Tap a model to see its card.</p>`}</section><section class="sk-lb sk-lb2">${vpRosterHtml()}</section><section class="sk-lb sk-lb3"><div class="sk-lh">Battle log</div><ol class="sk-llog">${g.log.slice(-160).reverse().map(l => `<li class="ls${l.s}">${l.r ? `<small>R${l.r}</small> ` : ""}${esc(l.t)}</li>`).join("")}</ol></section></aside>`;
}
function vpLegend() {
  const sw = (c, t, x) => `<li><span class="fp-sw vp-sw" style="background:${c}">${x || ""}</span><span>${t}</span></li>`;
  return `<div class="sk-legmod"><div class="sk-legbox" role="dialog" aria-label="Legend"><div class="sk-leghd"><h4>Legend</h4>${vpBtn("legx", "✕")}</div><div class="sk-legbody"><h5>Models</h5><ul class="vp-leg">${sw("#24476f", pcLeg(VP.g, "The square is the model's true base, the arrow is its front. Red is the AI."), "▸")}${sw("#7a1b12", "Knocked-down. It must Stand Up first.", "⬇")}${sw("#a8741c", "Fatigued. Only one short action next time.", "F")}${sw("#2a5f3a", "Braced. Armour 1 better from the front.", "🛡")}${sw("#d9b13c", "A gold ring: this model can act now.")}</ul><h5>Moving</h5><ul class="vp-leg">${sw("#57c072", "Green: Walk, a short action.")}${sw("#e0a93c", "Amber: Run, a long action. Tap an enemy in reach to Charge.")}</ul><h5>Terrain</h5><ul class="vp-leg">${sw("#3d6a2a", "Woods and ruins: Difficult Terrain, every inch counts as 2.")}${sw("#8b8372", "Walls and hedges: obstacles, 2 more inches to cross. You can fight across them.")}${sw("#a9573a", "Houses, towers, rocks and ponds: Impassable. Nobody climbs in Play AI.")}${sw("#9fb25a", "Hills: Height 2. High ground helps shooting at lower targets.")}</ul>${VP.g.scn === 1 ? `<h5>Objectives</h5><ul class="vp-leg">${sw("#4a3a12", "Touch it with a standing model that is not Engaged, and no standing enemy touching. The ring shows who holds it.", "3")}</ul>` : ""}</div></div></div>`;
}
function vpMenuHtml() {
  const g = VP.g, fs = !!document.fullscreenElement, canFs = !!document.documentElement.requestFullscreen, mi = (k, t, c) => `<button class="sk-mi${c ? " " + c : ""}" role="menuitem" data-vp="${k}">${t}</button>`;
  if (VP.menu === "surr") return `<div class="sk-menu" role="menu"><p class="sk-muted">Surrender this battle? ${esc(pcPr(g, "The AI wins."))}</p>${mi("surryes", "🏳 Yes, surrender", "exit")}${mi("menuback", "Cancel")}</div>`;
  if (VP.menu === "updates") return `<div class="sk-menu wide" role="menu">${mi("menuback", "‹ Settings")}<h4>Updates</h4><div class="sk-upd"><ul>${VP_UPDATES.slice().reverse().map(([v, t]) => `<li><b>${esc(v)}</b> ${esc(t)}</li>`).join("")}</ul></div></div>`;
  if (VP.menu === "legend") return vpLegend();
  if (VP.menu === "card") { const u = vpU(VP.cardU); return `<div class="sk-legmod"><div class="sk-legbox vp-cardbox" role="dialog" aria-label="Unit card"><div class="sk-leghd"><h4>${esc(u.n)}</h4>${vpBtn("legx", "✕")}</div><div class="sk-legbody">${vgCardHtml(VG_BY[u.uid])}</div></div></div>`; }
  return `<div class="sk-menu" role="menu">${canFs ? mi("fs", fs ? "⤡ Exit full screen" : "⛶ Full screen") : ""}${pcSkipRow(VP.g)}<label class="sk-mck"><input type="checkbox" id="vpDice" ${VP.show ? "checked" : ""}><span>3D dice<small>Off: results appear at once in the log</small></span></label>${mi("msave", "💾 Save match")}${mi("mload", "📂 Load match")}<div class="sk-msec">Info</div>${mi("mleg", "🗺 Legend")}${mi("mrules", "📖 Vanguard rules")}${mi("mupd", "🆕 Updates")}${g && g.phase !== "over" && g.round ? mi("msurr", "🏳 Surrender") : ""}${mi("newgame", "↺ New game")}${mi("close", "⏏ Exit to builder", "exit")}</div>`;
}
const VP_PH = {roll: "Setting up", deploy: "Deployment", next: "", start: "Rolling for Power", play: "", end: "End Phase", over: "Game over"};
const vpPre = () => VG_FACS.filter(f => f.id !== "mercs" && vgUnitsOf(f.id).length);
const vpLists = () => vgLists.filter(l => l.units && l.units.length && l.faction !== "mercs" && VG_FACS.some(f => f.id === l.faction));
const vpGet = id => id === "net-foe" ? NET.foe : String(id || "").startsWith("pre-") && vpPre().some(f => "pre-" + f.id === id) ? vpAuto(id.slice(4)) : vpLists().find(l => l.id === id) || null;
function vpSetupHtml() {
  pcNetSet("vg", VP.setup);
  const S = VP.setup, P = pcSetG(S, "vg"), sv = VP.saved, mine = vpLists(), pre = vpPre();
  if (!vpGet(S.p)) { const c = store(true, VG_CUR); S.p = vpGet(c) ? c : mine.length ? mine[0].id : "pre-basilea"; }
  if (!vpGet(S.o)) S.o = "pre-" + (vpGet(S.p).faction === "abyss" ? "basilea" : "abyss");
  const opt = id => (mine.length ? `<optgroup label="Your Warbands">${mine.map(l => `<option value="${esc(l.id)}" ${l.id === id ? "selected" : ""}>${esc(l.name)} · ${esc(vgFac(l.faction).n)} · ${vgPts(l)} pts</option>`).join("")}</optgroup>` : "") + `<optgroup label="Ready-made">${pre.map(f => `<option value="pre-${f.id}" ${"pre-" + f.id === id ? "selected" : ""}>${esc(f.n)} (ready-made)</option>`).join("")}</optgroup>`;
  const pl = vpGet(S.p), ol = vpGet(S.o), pics = l => l.units.map(m => VG_BY[m.u].img), cnt = l => { const C = {}; l.units.forEach(m => { const n = VG_BY[m.u].n; C[n] = (C[n] || 0) + 1; }); return `${esc(vgFac(l.faction).n)} · ${vgPts(l)} pts · ${Object.entries(C).map(([n, k]) => (k > 1 ? k + " " : "") + esc(n)).join(", ")}`; };
  const un = [...new Set(vpUnused(pl).concat(vpUnused(ol)))], bad = [pl, ol].filter(l => vgIssues(l).length), scn = S.scn === "r" ? "r" : VP_SCN[S.scn] ? +S.scn : 1;
  const notes = `${un.length ? `<p class="sk-warnline">Not used in Play AI: ${esc(un.join(", "))}.</p>` : ""}<p class="sk-muted">Models fight flat against a side of the enemy's base. Buildings are solid: nobody climbs, jumps or falls. Everything else follows the rules section of this app, with the FAQ rulings.</p>`;
  return `<div class="sk-setup">${pcHero(verName("vg"), pcTitle(S, "vg"), "Lead a Warband through a 3 by 3 foot skirmish.")}
    ${sv ? `<div class="sk-resume"><b>Game in progress</b>: ${esc(sv.names[0])} vs ${esc(sv.names[1])}. ${vpBtn("resume", "Resume", "", "primary")} ${vpBtn("discard", "Discard")}</div>` : ""}
    ${pcMode(S, vpRender, "", "vg")}
    ${pcVs(pcArmy(0, pcNar(P, "Your Warband"), `<select id="vpP">${opt(S.p)}</select>`, cnt(pl), pics(pl), true), pcArmy(1, pcNar(P, "AI Warband"), `<select id="vpO">${opt(S.o)}</select>`, cnt(ol), pics(ol), true))}
    <div class="sk-pick"><label>Scenario<select id="vpScn">${Object.entries(VP_SCN).concat([["r", "Pick one at random"]]).map(([k, t]) => `<option value="${k}" ${String(scn) === k ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></label>
      <label>Table<select id="vpTer">${Object.entries(VP_MAPS).map(([k, m]) => [k, m[0]]).concat([["x", "Random terrain"]]).map(([k, t]) => `<option value="${k}" ${(S.ter || "v") === k ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></label>
      ${P.pnp ? "" : `<label>AI skill<select id="vpDif">${Object.keys(SK_DIF).map(k => `<option value="${k}" ${(S.dif || "n") === k ? "selected" : ""}>${SK_DIF[k][0]}: ${SK_DIF[k][2]}</option>`).join("")}</select></label>`}</div>
    <p class="sk-muted">${scn === 1 ? "Three markers lie across the table. The centre is worth 3 VP and the others 2 each, counted after 5 or 6 Rounds." : scn === 2 ? "A roll decides who attacks. The Defender guards three wagons on a road, the Attacker comes from both sides. The game stops when a side has 12 VP." : "Supply Grab or Destroy the Baggage Train."}</p>
    ${bad.length ? `<p class="sk-warnline">${esc(bad.map(l => `${l.name}: ${vgIssues(l)[0]}`).join(". "))}. You can still play it.</p>` : ""}${Math.abs(vgPts(pl) - vgPts(ol)) > 15 ? `<p class="sk-warnline">These Warbands are not the same size (${vgPts(pl)} and ${vgPts(ol)} points).</p>` : ""}
    <div class="pc-go">${vpBtn("start", "Set up the battle", "", "primary sk-big")}${vpBtn("mload", "📂 Load a saved match")}${vpBtn("close", "Back to the builder")}</div>
    ${pcSec("vgnote", "Notes on these Warbands", notes)}${P.pnp ? "" : pcSec("vgsim", "Win-rate simulator", vpSimSetup(), !!VP.sim)}${pcSec("vgupd", "Updates", `<ul class="sk-end">${VP_UPDATES.slice().reverse().map(([v, t]) => `<li><b>${esc(v)}</b> ${esc(t)}</li>`).join("")}</ul>`)}</div>`;
}
function vpNotesHtml() {
  const L = VP.notes.filter(n => Date.now() - n.at < 4300).slice(vpShort() ? -2 : -4);
  VP.notes = L;
  return L.length ? `<div class="sk-notes">${L.map(n => `<div class="sk-note ${n.i === "💀" ? "d" : "p"} s${n.s}" style="animation-delay:-${Date.now() - n.at}ms"><span class="sk-note-i">${n.i}</span>${esc(n.t)}</div>`).join("")}</div>` : "";
}
const vpPwr = s => `<span class="vp-pw s${s}" title="${esc(pcNar(VP.g, s ? "The AI's" : "Your"))} Power">${esc(pcNar(VP.g, s ? "AI" : "You"))} <b>${VP.g.pw[s]}</b> Power</span>`;
function vpRender() {
  const el = document.getElementById("vp");
  if (!el || !el.classList.contains("open") || VP.nosave || VP.fast) return;
  pcPnpOn(VP.g, el, VP); PNP.save = vpSave;
  const g = VP.g, keep = [".sk-lb1", ".sk-lb2", ".sk-panel"].map(s => { const e = el.querySelector(s); return e ? e.scrollTop : 0; }), sig = VP.sel + "|" + VP.tgt;
  const rot = `<div class="sk-rot"><div><div class="sk-rot-i">📱↻</div><b>Turn your phone sideways</b><p>The game only works in landscape.</p>${vpBtn("close", "⏏ Exit to builder")}</div></div>`;
  const sc = g ? g.vpF || vpScore() : null;
  const top = g ? `<div class="sk-tbar"><b class="sk-tname">⚔ <i class="s0">${esc(g.names[0])}</i> <span>vs</span> <i class="s1">${esc(g.names[1])}</i></b><span class="sk-tvp"><i class="s0">${sc[0]}</i> – <i class="s1">${sc[1]}</i> VP${g.scn === 1 ? " held now" : ", first to 12"}</span><span class="sk-tsp"></span>${pcMeasBtn(VP)}<button class="tbtn${VP.menu ? " on" : ""}" data-vp="menu" aria-haspopup="menu" aria-expanded="${VP.menu ? "true" : "false"}">⚙ Settings ▾</button></div>` : "";
  const bot = g ? `<div class="sk-bbar"><span class="sk-bround">${g.phase === "over" ? "Game over" : g.round ? `Round ${g.round} of ${g.maxR}` : "Setup"} · ${esc(VP_SCN[g.scn])}</span>${VP_PH[g.phase] ? `<span class="sk-bphase">${VP_PH[g.phase]}</span>` : ""}${g.phase === "play" ? `<span class="sk-bturn s${g.side}">${esc(pcNar(g, g.side ? "AI Turn" : "Your Turn"))}</span>` : ""}<span class="sk-tsp"></span>${g.round ? vpPwr(0) + vpPwr(1) : ""}<button class="tbtn sk-vreset" data-vp="vreset" ${VP.view ? "" : "hidden"} title="Show the whole table">⟲ Whole table</button></div>` : "";
  el.innerHTML = `<input type="file" id="vpFile" accept=".json,application/json" hidden>` + (g ? `<div class="sk-game">${top}<div class="sk-body">${vpLeftHtml()}<div class="sk-board">${vpSvg()}${vpNotesHtml()}</div></div>${bot}${VP.menu ? vpMenuHtml() : ""}</div>` : `<div class="sk-body setup"><div class="sk-panel">${vpSetupHtml()}</div></div>`) + rot;
  vpLeftFit();
  [".sk-lb1", ".sk-lb2", ".sk-panel"].forEach((s, i) => { const e = el.querySelector(s); if (e && keep[i] && (i || VP.lsig === sig)) e.scrollTop = keep[i]; });
  VP.lsig = sig;
  const svg = el.querySelector("#vpSvg");
  if (svg) {
    svg.addEventListener("click", vpBoardClick);
    pcZoomBind(svg, VP, {W: VP_W, H: VP_W, zoom: vpZoomAt, pick: vpDragPick, dragMove: vpDragMove, dragEnd: vpDragEnd, apply: vpApplyView});
    pcMeas(svg, VP, {W: VP_W, H: VP_W, units: () => VP.g.units.filter(vpOn), shape: u => ({p: vpC(u)}), name: u => u.lb, render: vpRender});
    vpLz(svg);
    vpFloat();
  }
}
function vpLz(svg) {
  const k = pcLz(svg, 0.5, 13, VP_W), l = document.getElementById("vpLbs");
  svg.style.setProperty("--lz", k);
  if (l && Math.abs(k / VP.lz - 1) > 0.08) l.innerHTML = vpLabels(VP.lz = k);
}
function vpLeftFit() {
  const b = document.querySelector("#vp .sk-game .sk-body");
  if (!b) return;
  const W = b.clientWidth, H = b.clientHeight, small = H < 520;
  b.style.setProperty("--skl", Math.round(Math.max(small ? 170 : 240, Math.min(small ? 280 : 400, pcRoom(W, H)))) + "px");
}
function vpApplyView() {
  if (VP.vRaf) return;
  VP.vRaf = requestAnimationFrame(() => {
    VP.vRaf = 0;
    const svg = document.getElementById("vpSvg");
    if (!svg) return;
    svg.setAttribute("viewBox", pcVB(VP, VP_W, VP_W));
    vpLz(svg);
    document.querySelectorAll("#vp .sk-float").forEach(x => x.remove());
    const r = document.querySelector("#vp .sk-vreset");
    if (r) r.hidden = !VP.view;
    vpFloat();
  });
}
function vpZoomAt(cx, cy, f) { VP.az = 0; if (pcZoomAt(VP, document.getElementById("vpSvg"), VP_W, VP_W, cx, cy, f)) vpApplyView(); }
function vpAutoZoom(u) {
  if (!vpShort() || !u || u.x == null) { return; }
  if (VP.view && !VP.az) return;
  const w = Math.max(14, Math.min(19, vpSp(u) * 2 + 7));
  VP.view = pcClamp({x: u.x - w / 2, y: u.y - w / 2, w, h: w}, VP_W, VP_W); VP.az = 1;
}
function vpZoomOff() { if (VP.az) { VP.view = null; VP.az = 0; } }
function vpPt(ev) {
  const svg = document.getElementById("vpSvg"), m = svg && svg.getScreenCTM();
  if (!m) return null;
  const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
  const q = p.matrixTransform(m.inverse());
  return {x: q.x, y: q.y, k: 1 / m.a};
}
function vpHit(p) {
  let b = null;
  VP.g.units.filter(vpOn).forEach(u => { const d = u.wag ? vpRectD(p.x, p.y, u) : Math.hypot(p.x - u.x, p.y - u.y) - vpTokR(u); if (d < 6 * p.k * 0.6 && (!b || d < b.d)) b = {u, d}; });
  return b && b.u;
}
function vpFaceTo(u, x, y) {
  let b = null, bd = 1e9;
  vpFoesW(u).forEach(t => { const d = Math.hypot(t.x - x, t.y - y) - (t.wag ? 2 : 0); if (d < bd) { bd = d; b = t; } });
  return b ? Math.atan2(b.y - y, b.x - x) : u.side ? Math.PI / 2 : -Math.PI / 2;
}
function vpTryTo(u, x, y) {
  const a = VP.ask, m = VP.mode;
  if (a.k === "dep") {
    let A = VP.g.scn === 2 ? (y < 18 ? Math.PI / 2 : -Math.PI / 2) * (VP.g.att === u.side ? 1 : -1) : u.side ? Math.PI / 2 : -Math.PI / 2, b = null;
    for (let r = 0; r <= 2.4 && !b; r += 0.2) for (let i = 0; i < (r ? 16 : 1); i++) { const p = x + Math.cos(i * Math.PI / 8) * r, q = y + Math.sin(i * Math.PI / 8) * r; if (!vpDepOK(u, p, q, A)) { b = {x: p, y: q, a: A}; break; } }
    if (!b && VP.g.scn === 2 && VP.g.att !== u.side) VP.g.units.filter(w => w.wag).forEach(w => { if (!b && Math.hypot(w.x - x, w.y - y) < 4) { const s = vpSpots(u, w).find(q => !vpDepOK(u, q.x, q.y, q.a)); if (s) b = {x: s.x, y: s.y, a: s.a}; } });
    return b ? {...b, k: "dep"} : null;
  }
  const free = a.k === "ask", K = free ? null : vpCan(u), sp = vpSp(u), brk = m && m.k === "break", ign = brk ? vpEng(u).map(e => e.id) : null, W = free ? a.move : brk ? 0 : K.walk ? sp : 0, R = free ? a.move : brk ? sp * 2 : K.run ? sp * K.runR : W;
  if (!R) return null;
  const F = vpField(u, R, ign), o = brk ? {near: ign} : vpNearK(u), A = free ? u.a : vpFaceTo(u, x, y);
  if (free && a.front != null && vpFwd(u, x, y, a.front) < 0) return null;
  let bud = vpCostAt(F, x, y) <= W ? W : R, q = vpNearFit(u, x, y, A, o, F, bud);
  if (!q && bud < R) q = vpNearFit(u, x, y, A, o, F, bud = R);
  if (!q) return null;
  const c = vpCostAt(F, q.x, q.y);
  return {...q, c, k: free ? "free" : brk ? "break" : c <= W + 0.02 ? "walk" : "run", P: vpWay(F, q.x, q.y)};
}
function vpDragPick(ev) {
  const p = vpPt(ev), u = p && vpHit(p);
  if (!u || u.side !== vpMe() || u.wag || !vpMayAct(u) || VP.mode) return null;
  const K = vpCan(u);
  return K.walk || K.run ? u : null;
}
function vpDragMove(svg, ev) {
  const D = VP.drag;
  if (!D.moved && Math.hypot(ev.clientX - D.x, ev.clientY - D.y) < 8) return;
  const p = vpPt(ev), u = vpU(D.id);
  if (!p) return;
  if (!D.moved) { D.moved = true; VP.sel = u.id; document.querySelectorAll("#vp .sk-float").forEach(x => x.remove()); const K = vpCan(u), sp = vpSp(u); D.g = vpReach(u, K.walk ? sp : 0, K.run ? sp * K.runR : sp); }
  let G = document.getElementById("vpDrag");
  if (!G) { G = document.createElementNS("http://www.w3.org/2000/svg", "g"); G.id = "vpDrag"; svg.appendChild(G); }
  const h = vpHit(p), t = h && h.side !== vpMe() ? h : null;
  D.t = t && vpOpts(u, t).length ? t.id : null;
  D.to = D.t ? null : vpTryTo(u, p.x, p.y);
  const s = D.to;
  G.innerHTML = `<image href="${D.g}" x="0" y="0" width="36" height="36" preserveAspectRatio="none" opacity=".7"/>${s ? `<polygon points="${vpPts2(vpC(u, s.x, s.y, s.a))}" class="vp-gh"/><text x="${vpF(s.x)}" y="${vpF(s.y - 1)}" class="vp-odd">${s.k === "walk" ? "Walk" : "Run"} ${s.c.toFixed(1)}"</text>` : `<circle cx="${vpF(p.x)}" cy="${vpF(p.y)}" r=".6" class="vp-gh${D.t ? "" : " no"}"/>`}`;
}
function vpDragEnd(svg, ok) {
  const D = VP.drag;
  VP.drag = null;
  if (!D || !D.moved) return;
  VP.dragT = Date.now();
  if (ok) { VP.sel = D.id; VP.to = D.to || null; VP.tgt = D.t || null; VP.opt = null; VP.ab = []; VP.add = 0; }
  vpRender();
}
function vpBoardClick(ev) {
  if (Date.now() - VP.dragT < 350 || VP.meas) return;
  const g = VP.g, p = vpPt(ev), a = VP.ask;
  if (!p) return;
  if (VP.menu) { VP.menu = null; vpRender(); return; }
  if (VP.more) { VP.more = 0; vpRender(); return; }
  const h = vpHit(p);
  if (a && a.k === "ask") {
    if (h && a.foes && a.foes.includes(h.id)) { vpAnswer(a.unit ? {eng: h.id} : h.id); return; }
    if (h && a.units && a.units.includes(h.id)) { vpAnswer(h.id); return; }
    if (a.unit && a.move && !(h && h.side !== vpMe())) { VP.to = vpTryTo(vpU(a.unit), p.x, p.y); vpRender(); return; }
    if (h) { VP.sel = h.id; vpRender(); }
    return;
  }
  if (a && a.k === "dep") {
    const L = vpDepNext(vpMe());
    if (h && !h.wag && !VP.to) { VP.sel = h.id; vpRender(); return; }
    let u = vpSel();
    if (!L.includes(u)) { u = L[0]; VP.sel = u.id; }
    const t = vpTryTo(u, p.x, p.y);
    if (t) VP.to = t; else toast(vpDepOK(u, p.x, p.y, u.side ? Math.PI / 2 : -Math.PI / 2) || "There is no room there.");
    vpRender(); return;
  }
  if (vpMy()) {
    const u = vpSel(), m = VP.mode;
    if (u && vpMayAct(u)) {
      if (m && m.k === "pick") { if (h && m.T.includes(h.id)) { if (m.cast) { VP.mode = null; VP.tgt = h.id; VP.opt = null; vpRender(); } else vpAnswer({...m.cmd, t: h.id}); } return; }
      if (m && m.k === "grp") {
        if (h && h.side === vpMe() && h !== u && vpGrpM(u, m.g).includes(h)) { const i = m.ids.indexOf(h.id); if (i >= 0) m.ids.splice(i, 1); else if (m.ids.length < 2) m.ids.push(h.id); vpRender(); }
        else if (h && h.side !== vpMe() && (VP_GK[m.g].as || m.g) === "assault" && (vpTouch(u, h) || vpGoTo(u, h, vpSp(u) * 2))) { VP.tgt = h.id; vpRender(); }
        return;
      }
      if (h && h.side !== vpMe() && !(m && m.k === "break")) { VP.to = null; VP.opt = null; VP.ab = []; VP.add = 0; if (vpOpts(u, h).length) VP.tgt = h.id; else { VP.tgt = null; toast(`${vpNm(u)} cannot reach or see ${h.wag ? "that wagon" : vpNm(h)} from here.`); } vpRender(); return; }
      if (!h || h === u || VP.to) {
        const t = vpTryTo(u, p.x, p.y);
        if (t) { VP.to = t; VP.tgt = null; vpRender(); return; }
        if (VP.to || VP.tgt) { VP.to = null; VP.tgt = null; vpRender(); return; }
        if (g.act || m) return;
      }
    }
  }
  if (h) { vpSelect(h.id); return; }
  Object.assign(VP, {sel: g.act && g.side === vpMe() ? g.act.id : null, mode: null, to: null, tgt: null});
  if (!g.act) vpZoomOff();
  vpRender();
}
function vpSelect(id) {
  const u = vpU(id);
  Object.assign(VP, {more: 0, sel: id, mode: null, to: null, tgt: null, opt: null, ab: [], add: 0});
  if (vpMayAct(u)) vpAutoZoom(u);
  vpRender();
}
function vpOpen() {
  let el = document.getElementById("vp");
  if (!el) {
    el = document.createElement("div");
    el.id = "vp"; el.className = "sk kp vp";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Kings of War: Vanguard, play against the AI");
    document.body.appendChild(el);
    el.addEventListener("click", vpClick);
    el.addEventListener("change", vpChange);
  }
  if (!VP.g) { const s = vpLoadSaved(); if (s && s.phase !== "over") VP.saved = s; }
  el.classList.add("open");
  document.body.classList.add("sk-on");
  try { localStorage.setItem(VP_LS + ":open", "1"); } catch (e) {}
  if (matchMedia("(pointer:coarse)").matches) pcFull(true);
  if (!VP.fsL) { VP.fsL = true; const f = () => { const e = document.getElementById("vp"); if (e && e.classList.contains("open") && VP.g) vpRender(); }; document.addEventListener("fullscreenchange", f); window.addEventListener("resize", f); }
  vpRender();
  if (VP.g && !VP.ask && !VP.wait && VP.g.phase !== "over") vpGo();
}
const vpSimSetup = () => `<p class="sk-muted">The AI plays both Warbands against each other at the skill picked above (Hard does not plan ahead here, to keep it quick), on the table and scenario picked above. They swap sides every game.</p>
    <div class="sk-pick"><label>Games<select id="vpSimN" ${VP.sim ? "disabled" : ""}>${[10, 20, 50, 100].map(n => `<option value="${n}" ${(+VP.setup.simN || 20) === n ? "selected" : ""}>${n}</option>`).join("")}</select></label></div>
    <p>${VP.sim ? vpBtn("simstop", "■ Stop") : vpBtn("simrun", "▶ Run simulation")}</p><div id="vpSimOut">${vpSimHtml()}</div>`;
const vpScnPick = s => s === "r" ? 1 + (crypto.getRandomValues(new Uint8Array(1))[0] & 1) : +s || 1;
function vpSimRun() {
  const S = VP.setup, pl = vpGet(S.p), ol = vpGet(S.o);
  if (!pl || !ol || VP.sim) return;
  VP.sim = {n: +S.simN || 20, i: 0, r: [0, 0, 0], pts: [0, 0], lost: [0, 0], first: [0, 0], rd: 0, names: [pl.name, ol.name], pl, ol, set: {...S}, dif: SK_DIF[S.dif] ? S.dif : "n", t0: Date.now()};
  Object.assign(VP, {simRes: null, g: null, gen: null, pend: null, ask: null});
  vpRender();
  Object.assign(VP, {auto: true, fast: true, nosave: true, nolook: 1});
  VP.sim.tm = setTimeout(vpSimNext, 30);
}
function vpSimNext() {
  const m = VP.sim;
  if (!m) return;
  if (m.i >= m.n) { vpSimStop(); return; }
  const sw = m.i % 2;
  if (!VP.gen) { vpNew(sw ? m.ol : m.pl, sw ? m.pl : m.ol, {dif: m.dif, scn: vpScnPick(m.set.scn), ter: m.set.ter}); VP.g.err = [SK_DIF[m.dif][1], SK_DIF[m.dif][1]]; VP.gen = vpMain(); VP.pend = null; }
  vpPump(60);
  const g = VP.g;
  if (!VP.gen) {
    const w = g.over.w;
    if (w < 0) m.r[2]++; else m.r[w ^ sw]++;
    [0, 1].forEach(s => { m.pts[s ^ sw] += g.over.v[s]; m.lost[s ^ sw] += g.lost[s]; });
    m.rd += g.round; m.i++; VP.g = null;
    vpSimUI();
  }
  m.tm = setTimeout(vpSimNext, 0);
}
function vpSimStop() {
  const m = VP.sim;
  if (!m) return;
  clearTimeout(m.tm);
  Object.assign(VP, {auto: false, fast: false, nosave: false, nolook: 0, g: null, gen: null, pend: null, ask: null, sim: null, simRes: m});
  vpDirty();
  vpRender();
}
function vpSimHtml() {
  const m = VP.sim || VP.simRes;
  if (!m) return "";
  const n = m.i, pc = x => n ? Math.round(x * 100 / n) : 0, av = x => (Math.round(x * 10 / n) / 10).toString();
  const head = VP.sim ? `<p><b>Playing game ${Math.min(n + 1, m.n)} of ${m.n}…</b> <small>${Math.round((Date.now() - m.t0) / 1000)}s</small></p>` : `<p><b>${n} game${n === 1 ? "" : "s"} played</b>${n < m.n ? " (stopped early)" : ""} <small>${esc(SK_DIF[m.dif][0])} AI, ${esc(m.set.scn === "r" ? "random scenarios" : VP_SCN[m.set.scn] || VP_SCN[1])}</small></p>`;
  if (!n) return head;
  return `${head}<div class="fp-simres vp-simres"><span><b class="s0">${esc(m.names[0])}</b> won ${m.r[0]} (${pc(m.r[0])}%)</span><span><b class="s1">${esc(m.names[1])}</b> won ${m.r[1]} (${pc(m.r[1])}%)</span><span>Draws ${m.r[2]} (${pc(m.r[2])}%)</span></div><p class="sk-muted">Average score ${av(m.pts[0])} to ${av(m.pts[1])} over ${av(m.rd)} Rounds. Points of models lost per game: ${av(m.lost[0])} and ${av(m.lost[1])}.</p>`;
}
function vpSimUI() { const e = document.getElementById("vpSimOut"); if (e) e.innerHTML = vpSimHtml(); }
function vpLeave() {
  pcPnpOn(null);
  vpSimStop();
  clearTimeout(VP.timer);
  VP.gen = null; VP.ask = null;
  if (VP.g) { const s = vpLoadSaved(); if (s) VP.g = null; }
  const el = document.getElementById("vp");
  if (el) el.classList.remove("open");
  document.body.classList.remove("sk-on");
  try { localStorage.removeItem(VP_LS + ":open"); } catch (e) {}
  pcFull(false);
}
function vpResume() {
  if (!VP.saved) return;
  if (pcNetResume(VP)) return;
  Object.assign(VP, {g: VP.saved, saved: null, view: null, az: 0, ask: null, rq: [], notes: [], sel: null, mode: null, to: null, tgt: null, fx: null, way: null});
  vpDirty();
  if (VP.g.act) VP.sel = VP.g.act.id;
  if (VP.g.phase === "over") { vpRender(); return; }
  vpGo();
}
window.addEventListener("load", () => {
  let re = false;
  try { re = localStorage.getItem(VP_LS + ":open") === "1"; } catch (e) {}
  if (!re || typeof game === "undefined" || game !== "vg") return;
  setTimeout(() => { try { vpOpen(); if (VP.saved) vpResume(); } catch (e) {} }, 60);
});
function vpStart() {
  const S = VP.setup, pl = vpGet(S.p), ol = vpGet(S.o);
  if (!pl || !ol) return;
  VP.saved = null; VP.way = null; VP.az = 0;
  vpNew(pl, ol, {pnp: pcPnpNew(S), dif: S.dif, scn: vpScnPick(S.scn), ter: S.ter});
  if (pcNetStart(VP)) return;
  vpGo();
}
function vpExport() {
  const g = VP.g, a = document.createElement("a");
  if (!g) return;
  a.href = URL.createObjectURL(new Blob([JSON.stringify({kind: "vg-play", g})], {type: "application/json"}));
  a.download = `vanguard-${g.names.join("-vs-").replace(/[^\w-]+/g, "_").slice(0, 60)}-round${g.round}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function vpImport(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result), g = d && d.kind === "vg-play" ? d.g : null;
      if (!g || g.v !== 1 || !g.units) throw new Error("bad");
      clearTimeout(VP.timer);
      pcNetDrop(VP); VP.saved = g; VP.menu = null; vpResume(); toast("Match loaded");
    } catch (e) { toast("That file is not a saved Vanguard match"); }
  };
  r.readAsText(file);
}
function vpChange(ev) {
  const t = ev.target, m = {vpP: "p", vpO: "o", vpScn: "scn", vpTer: "ter", vpDif: "dif", vpSimN: "simN"};
  if (VP.sim) { vpSimStop(); return; }
  if (t.id === "vpFile") { if (t.files && t.files[0]) vpImport(t.files[0]); t.value = ""; return; }
  if (t.id === "vpDice") { VP.show = t.checked; try { localStorage.setItem(VP_LS + ":dice", t.checked ? "1" : "0"); } catch (e) {} return; }
  if (m[t.id]) { VP.setup[m[t.id]] = t.value; if (t.id !== "vpSimN") { VP.simRes = null; vpRender(); } }
}
function vpClick(ev) {
  const t = ev.target.closest("[data-vp]"), g = VP.g;
  if (!t || t.disabled) { if (ev.target.classList.contains("sk-legmod")) { VP.menu = null; vpRender(); } return; }
  const k = t.dataset.vp, set = m => () => { VP.menu = m; vpRender(); };
  const A = {
    close: vpLeave, start: () => { if (!VP.sim) vpStart(); }, resume: () => { if (!VP.sim) vpResume(); }, simrun: vpSimRun, simstop: vpSimStop,
    discard: () => { pcNetDrop(VP); VP.saved = null; try { localStorage.removeItem(VP_LS); } catch (e) {} vpRender(); },
    menu: () => set(VP.menu ? null : "main")(), menuback: set("main"), mupd: set("updates"), mleg: set("legend"), legx: set(null), msurr: set("surr"), card: () => { VP.cardU = t.dataset.u; set("card")(); },
    surryes: () => { VP.menu = null; if (g && g.phase !== "over") { clearTimeout(VP.timer); VP.gen = null; VP.ask = null; g.over = {w: 1 - vpMe(), v: vpScore(), txt: pcQuitT(g) || "You surrender."}; g.phase = "over"; vpLog(pcQuitT(g) || "You surrender. The AI wins.", 1 - vpMe()); vpSave(); } vpRender(); },
    fs: () => { VP.menu = null; pcFull(!document.fullscreenElement); setTimeout(vpRender, 300); },
    msave: () => { VP.menu = null; vpExport(); vpRender(); }, mload: () => { const f = document.getElementById("vpFile"); if (f) f.click(); },
    mrules: () => { VP.menu = null; vpRender(); openRules(); },
    newgame: () => { pcNetDrop(VP); clearTimeout(VP.timer); Object.assign(VP, {menu: null, g: null, gen: null, ask: null, sel: null, view: null, way: null}); try { localStorage.removeItem(VP_LS); } catch (e) {} vpRender(); },
    vreset: () => { VP.view = null; VP.az = 0; vpApplyView(); },
    sel: () => { if (VP.ask && VP.ask.k === "dep") { VP.sel = t.dataset.u; VP.to = null; vpRender(); } else vpSelect(t.dataset.u); }
  };
  if (A[k]) { A[k](); return; }
  vpActK(k, t.dataset);
}
function vpActK(k, d) {
  const g = VP.g, a = VP.ask, u = vpSel(), clr = o => { Object.assign(VP, {more: 0, mode: null, to: null, tgt: null, opt: null, ab: [], add: 0}, o || {}); vpRender(); };
  if (!g || !a) return;
  if (k === "ans" && a.k === "ask" && a.opts[+d.i]) { vpAnswer(a.opts[+d.i].v); return; }
  if (k === "tox") { VP.to = null; vpRender(); return; }
  if (k === "rot" && VP.to) {
    const w = a.k === "ask" ? vpU(a.unit) : a.k === "dep" ? vpDepNext(vpMe()).find(x => x === u) || vpDepNext(vpMe())[0] : u, o = a.k === "turn" ? (VP.to.k === "break" ? {near: vpEng(u).map(e => e.id)} : vpNearK(w)) : {};
    for (let i = 1; i < 8; i++) { const n = VP.to.a + d.d * i * Math.PI / 4; if (vpFits(w, VP.to.x, VP.to.y, n, o)) { VP.to.a = n; break; } }
    vpRender(); return;
  }
  if (a.k === "ask") { if (k === "free" && VP.to) vpAnswer({x: VP.to.x, y: VP.to.y, a: VP.to.a}); return; }
  if (a.k === "dep") {
    if (k === "depall") { VP.sel = null; vpAnswer({all: 1}); return; }
    const L = vpDepNext(vpMe()), w = L.includes(u) ? u : L[0];
    if (k === "dep" && VP.to && w && !vpDepOK(w, VP.to.x, VP.to.y, VP.to.a)) { const c = {id: w.id, x: VP.to.x, y: VP.to.y, a: VP.to.a}; VP.sel = null; vpAnswer(c); }
    return;
  }
  if (!vpMy()) return;
  if (k === "next" && g.ta && !g.act) { VP.sel = null; vpZoomOff(); vpAnswer({k: "next"}); return; }
  if (k === "finish" && !vpUndone(vpMe()).length) { VP.sel = null; vpZoomOff(); vpAnswer({k: "finish"}); return; }
  if (!vpMayAct(u)) return;
  const go = c => vpAnswer({...c, id: u.id});
  if (k === "more") { VP.more = 1; vpRender(); return; }
  if (k === "mx" || k === "tx") { clr(); return; }
  if (k === "go" && VP.to) { go({k: VP.to.k, x: VP.to.x, y: VP.to.y, a: VP.to.a}); return; }
  if (k === "cmd") { go({k: d.c}); return; }
  if (k === "brk") { clr({mode: {k: "break"}}); return; }
  if (k === "end") { if (!g.act && u.done) { VP.sel = null; vpZoomOff(); clr(); return; } go({k: "end"}); return; }
  if (k === "opt") { VP.opt = +d.i; VP.ab = []; VP.add = 0; vpRender(); return; }
  if (k === "add") { VP.add = VP.add ? 0 : 1; vpRender(); return; }
  if (k === "tog") { const i = VP.ab.indexOf(d.n); if (i >= 0) VP.ab.splice(i, 1); else { VP.ab.push(d.n); if (d.n === "Frenzy") VP.add = 0; } vpRender(); return; }
  if (k === "fire" && VP.tgt) { const L = vpOpts(u, vpU(VP.tgt)), q = VP.opt != null ? L[VP.opt] : L[0]; if (q) vpAnswer({...q.cmd, ab: VP.ab.slice(), add: VP.add}); return; }
  if (k === "self") { go({k: "cast", s: d.s, b: +d.b, ab: vpHasAb(u, "Extend Protection", 1) && d.s === "Shield" ? ["Extend Protection"] : []}); return; }
  if (k === "pal") { const s = vpSpell(u, d.s); clr({mode: {k: "pick", cast: 1, t: s.n, T: [...new Set(vpSpT(u, s, 0).concat(vpSpT(u, s, 1)))].map(v => v.id)}}); return; }
  if (k === "ab") { const x = vpAbs1(u).find(q => q.n === d.n); if (!x) return; if (x.T) clr({mode: {k: "pick", t: `${x.n}: ${x.d.t}`, T: x.T.map(v => v.id), cmd: {k: "ab", n: x.n, id: u.id}}}); else if (x.d.num) clr({mode: {k: "num", n: x.n, c: x.d.c}}); else go({k: "ab", n: x.n}); return; }
  if (k === "abn" && VP.mode) { go({k: "ab", n: VP.mode.n, num: +d.n}); return; }
  if (k === "grp") { clr({mode: {k: "grp", g: d.g, ids: []}}); return; }
  if (k === "grpgo" && VP.mode && VP.mode.k === "grp") { vpAnswer({k: "group", g: VP.mode.g, ids: [u.id].concat(VP.mode.ids), t: VP.tgt}); return; }
}
pcNetReg("vg", {X: VP, el: "vp", open: vpOpen, resume: vpResume, render: vpRender, answer: vpAnswer, get: () => vpGet(VP.setup.p), skip: ["tk"]});
