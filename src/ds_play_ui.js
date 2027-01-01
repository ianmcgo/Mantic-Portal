const DGP_UPDATES = [["v1.198", "Dungeon Saga Play AI: The Path of the Righteous as the Heroes or as the Overlord, with Easy, Normal and Hard and a win-rate simulator."], ["v1.206", "Pass and play: two people on one device, with your own names, a pass the device screen and a turn timer from 30 seconds to 1 day."], ["v1.216", "Online play: two people, each on their own device. One makes an invitation, the other answers with a QR code, link or code. No account and no server."]];
const dgpF = n => (+n).toFixed(2);
const dgpBtn = (k, t, d, cls) => `<button class="tbtn${cls ? " " + cls : ""}" data-dgp="${k}"${d || ""}>${t}</button>`;
const dgpPct = p => p > 0 && p < 0.01 ? "<1%" : Math.round(p * 100) + "%";
const dgpSelU = () => DGP.sel ? dgpU(DGP.sel) : null;
const dgpMy = () => !!(DGP.g && DGP.ask && DGP.ask.k === "turn" && !DGP.auto);
const dgpShort = () => innerHeight < 520;
const dgpMayMe = u => dgpMy() && !!u && u.team === dgpMeT() && dgpMay(u);
const DGP_R = 0.41;

function dgpPaint() {
  const g = DGP.g, sig = g.doors.map(d => d.open).join("");
  if (DGP.bg && DGP.bgS === sig) return DGP.bg;
  const S = 64, W = DGP_W * S, H = DGP_H * S, c = document.createElement("canvas"), x = c.getContext("2d"), R = pcRng(19);
  c.width = W; c.height = H;
  x.fillStyle = "#17130f"; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 520; i++) { const a = R() * W, b = R() * H, r = 14 + R() * 46, v = 22 + R() * 16; x.fillStyle = `rgba(${v + 6},${v},${v - 6},.55)`; x.beginPath(); for (let k = 0; k < 7; k++) { const t = k * .9 + R() * .5, q = r * (.6 + R() * .5); x[k ? "lineTo" : "moveTo"](a + Math.cos(t) * q, b + Math.sin(t) * q); } x.closePath(); x.fill(); x.strokeStyle = "rgba(0,0,0,.35)"; x.lineWidth = 1.5; x.stroke(); }
  const on = [];
  for (let i = 0; i < DGP_W; i++) for (let j = 0; j < DGP_H; j++) { const q = [i, j, R(), R(), R()]; if (dgpSeen(i, j)) on.push(q); }
  x.save(); x.shadowColor = "rgba(0,0,0,.9)"; x.shadowBlur = 26; x.fillStyle = "#4b443a"; on.forEach(([i, j]) => x.fillRect(i * S - 11, j * S - 11, S + 22, S + 22)); x.restore();
  on.forEach(([i, j, p]) => { x.fillStyle = `rgb(${84 + p * 14},${77 + p * 12},${66 + p * 10})`; x.fillRect(i * S - 11, j * S - 11, S + 22, S + 22); });
  on.forEach(([i, j]) => { x.strokeStyle = "rgba(24,18,12,.7)"; x.lineWidth = 2; for (let k = 0; k < 4; k++) { x.strokeRect(i * S - 11 + k * 22, j * S - 11, 22, 11); x.strokeRect(i * S - 11 + k * 22, (j + 1) * S, 22, 11); x.strokeRect(i * S - 11, j * S - 11 + k * 22, 11, 22); x.strokeRect((i + 1) * S, j * S - 11 + k * 22, 11, 22); } });
  const T = {hall: [92, 86, 78], tl: [104, 74, 52], tr: [84, 84, 80], l9: [80, 80, 78], r9: [98, 82, 60], l11: [88, 78, 70], r11: [80, 80, 78], l19: [98, 82, 60], r19: [90, 62, 48]};
  on.forEach(([i, j, p, q, s]) => {
    const k = dgpRoom(i, j), b = T[k] || T.hall, chk = k === "hall" && ((i > 3 && i < 9) || (i > 12 && i < 16)) && (i + j) % 2 ? .72 : 1, v = (.9 + p * .2) * chk, X = i * S, Y = j * S;
    x.fillStyle = "#1c1712"; x.fillRect(X, Y, S, S);
    const n = q < .34 ? 1 : q < .7 ? 2 : 4, cells = n === 1 ? [[0, 0, S, S]] : n === 2 ? (s < .5 ? [[0, 0, S, S / 2], [0, S / 2, S, S / 2]] : [[0, 0, S / 2, S], [S / 2, 0, S / 2, S]]) : [[0, 0, S / 2, S / 2], [S / 2, 0, S / 2, S / 2], [0, S / 2, S / 2, S / 2], [S / 2, S / 2, S / 2, S / 2]];
    cells.forEach(([a, d, w, h]) => { const z = v * (.93 + R() * .14), G = x.createLinearGradient(X + a, Y + d, X + a + w, Y + d + h); G.addColorStop(0, `rgb(${b[0] * z * 1.18},${b[1] * z * 1.18},${b[2] * z * 1.18})`); G.addColorStop(1, `rgb(${b[0] * z * .8},${b[1] * z * .8},${b[2] * z * .8})`); x.fillStyle = G; x.beginPath(); x.roundRect(X + a + 1.5, Y + d + 1.5, w - 3, h - 3, 4); x.fill(); });
    for (let m = 0; m < 60; m++) { x.fillStyle = `rgba(${R() < .6 ? "14,10,7" : "220,205,175"},${.05 + R() * .13})`; x.fillRect(X + R() * S, Y + R() * S, 1 + R() * 2, 1 + R() * 2); }
    if (s > .7) { x.strokeStyle = "rgba(12,9,6,.6)"; x.lineWidth = 1.3; let a = X + R() * S, d = Y + R() * S, t = R() * 7; x.beginPath(); x.moveTo(a, d); for (let m = 0; m < 6; m++) { t += R() * 1.4 - .7; a = Math.max(X, Math.min(X + S, a + Math.cos(t) * 11)); d = Math.max(Y, Math.min(Y + S, d + Math.sin(t) * 11)); x.lineTo(a, d); } x.stroke(); }
  });
  const rug = (X, Y, w, h, a, b) => { x.save(); x.globalAlpha = .5; x.fillStyle = a; x.fillRect(X * S, Y * S, w * S, h * S); x.strokeStyle = b; x.lineWidth = 4; x.strokeRect(X * S + 7, Y * S + 7, w * S - 14, h * S - 14); x.restore(); };
  rug(0, 4.6, 4, .8, "#24483f", "#7f9a78"); rug(16, 4.6, 4, .8, "#24483f", "#7f9a78");
  if (dgpSeen(1, 8)) { x.save(); x.globalAlpha = .4; x.strokeStyle = "#d39a55"; x.lineWidth = 6; x.beginPath(); x.arc(2 * S, 8.5 * S, S * 1.1, 0, 7); x.stroke(); x.lineWidth = 2; x.beginPath(); x.arc(2 * S, 8.5 * S, S * .8, 0, 7); x.stroke(); x.restore(); }
  if (dgpSeen(19, 0)) { x.save(); x.globalAlpha = .55; const G = x.createRadialGradient(20.4 * S, 1.6 * S, 0, 20.4 * S, 1.6 * S, S * 1.15); G.addColorStop(0, "#7a2f1c"); G.addColorStop(1, "#43180f"); x.fillStyle = G; x.beginPath(); x.arc(20.4 * S, 1.6 * S, S * 1.1, 0, 7); x.fill(); x.strokeStyle = "#b58a5a"; x.lineWidth = 5; x.stroke(); x.restore(); }
  for (let i = 0; i < 9; i++) { const q = on[Math.floor(R() * on.length)]; if (q[2] < .5) continue; for (let k = 0; k < 22; k++) { const t = R() * 7, l = Math.pow(R(), 2) * 30; x.fillStyle = `rgba(${74 + R() * 34},8,6,${.25 + R() * .25})`; x.beginPath(); x.arc((q[0] + .5) * S + Math.cos(t) * l, (q[1] + .5) * S + Math.sin(t) * l, (1 - l / 34) * 6 * R() + 1, 0, 7); x.fill(); } }
  const sh = (X, Y, w, h, dx, dy) => { const G = x.createLinearGradient(X, Y, X + dx * 20, Y + dy * 20); G.addColorStop(0, "rgba(0,0,0,.55)"); G.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = G; x.fillRect(X, Y, w, h); };
  on.forEach(([i, j]) => { if (!dgpSeen(i, j - 1)) sh(i * S, j * S, S, 20, 0, 1); if (!dgpSeen(i - 1, j)) sh(i * S, j * S, 20, S, 1, 0); });
  x.globalCompositeOperation = "soft-light";
  [[2, 4], [10, 5.8], [14, 4], [19.5, 5.9], [6.5, 4]].forEach(([a, b]) => { const G = x.createRadialGradient(a * S, b * S, 0, a * S, b * S, S * 3); G.addColorStop(0, "rgba(255,180,80,.75)"); G.addColorStop(1, "rgba(255,180,80,0)"); x.fillStyle = G; x.fillRect((a - 3) * S, (b - 3) * S, 6 * S, 6 * S); });
  x.globalCompositeOperation = "source-over";
  DGP.bgS = sig;
  return DGP.bg = c.toDataURL("image/jpeg", .88);
}

function dgpThingSvg() {
  const g = DGP.g, o = [], im = (n, x, y, w, h, c) => `<image href="${dsImg(n)}" x="${dgpF(x)}" y="${dgpF(y)}" width="${w}" height="${h}" class="${c || ""}"/>`;
  g.bones.forEach(b => { if (dgpSeen(b.x, b.y)) o.push(`<g class="dgp-bn" data-b="${b.x},${b.y}">${im("c-bones", b.x + .1, b.y + .1, .8, .8, "")}${b.n > 1 ? `<text x="${b.x + .84}" y="${b.y + .94}" class="dgp-n">×${b.n}</text>` : ""}</g>`); });
  g.doors.forEach(d => { if (d.open) return; const up = d.y < 5; o.push(`<g class="dgp-dr"><rect x="${d.x + .02}" y="${d.y + .02}" width=".96" height=".96" rx=".06" class="a"/>${[0, 1, 2, 3].map(k => `<rect x="${dgpF(d.x + .08 + k * .215)}" y="${d.y + .1}" width=".19" height=".8" rx=".03" class="b"/>`).join("")}<rect x="${d.x + .04}" y="${d.y + .2}" width=".92" height=".1" class="c"/><rect x="${d.x + .04}" y="${d.y + .7}" width=".92" height=".1" class="c"/><circle cx="${d.x + .5}" cy="${d.y + .5}" r=".17" class="k"/><path d="M${d.x + .5} ${d.y + .42}a.055 .055 0 1 1 -.001 0M${d.x + .47} ${d.y + .5}h.06l.02 .12h-.1z" class="h"/></g>`); });
  g.chests.forEach(d => { if (!dgpHid(d)) o.push(im(d.open ? "f-chest-2" : "f-chest", d.x + .06, d.y + .12, .88, .78, d.open ? "dgp-op" : "")); });
  g.pillars.forEach(p => { if (dgpHid(p)) return; const lit = !p.str; o.push(`<g class="dgp-pl${lit ? " on" : ""}" transform="translate(${p.x + .5} ${p.y + .5})">${lit ? `<circle r=".78" class="gl"/>` : ""}<rect x="-.46" y="-.46" width=".92" height=".92" rx=".1" class="a"/><rect x="-.34" y="-.34" width=".68" height=".68" rx=".08" class="b"/><path d="M-.16 -.2h.24a.1 .1 0 0 1 0 .2h-.1a.1 .1 0 0 0 0 .2h.2M-.2 -.05v.3" class="r"/>${lit ? "" : `<circle cx=".33" cy=".33" r=".19" class="w"/><text x=".33" y=".42" class="t">${p.str}</text>`}</g>`); });
  return o.join("");
}
function dgpUcls(u) {
  const g = DGP.g;
  if (g.phase === "over") return "";
  if (g.act && g.act.id === u.id) return "act";
  if (dgpMayMe(u) && !g.act) return "todo";
  return u.done ? "done" : "";
}
function dgpTokSvg(u) {
  const R = DGP_R, s = dgpWho(u.team), id = "dgpc" + u.id, B = [];
  if (u.inv) B.push(["🛡", "b"]); if (dgpInj(u)) B.push(["!", "k"]); if (u.haste) B.push(["»", "f"]);
  const pip = u.h ? (() => { const n = u.h[0] + u.h[1], w = .15; return `<g class="dgp-hh"><rect x="${dgpF(-n * w / 2 - .04)}" y=".06" width="${dgpF(n * w + .08)}" height=".17" rx=".05" class="bg"/>${Array.from({length: n}, (_, i) => `<circle cx="${dgpF((i - (n - 1) / 2) * w)}" cy=".145" r=".058" class="${i < u.wd ? "x" : i < u.h[0] ? "w" : "r"}"/>`).join("")}</g>`; })() : "";
  return `<g class="vp-u s${s} ${dgpUcls(u)}${DGP.sel === u.id ? " sel" : ""}" data-u="${u.id}" transform="translate(${u.x + .5} ${u.y + .5})"><clipPath id="${id}"><circle r="${R - .03}"/></clipPath><rect x="-.43" y="-.4" width=".9" height=".9" rx=".07" class="vp-shd"/><rect x="-.46" y="-.46" width=".92" height=".92" rx=".07" class="vp-base"/><g transform="rotate(${u.f * 90})"><path d="M.4,-.2 L.62,0 L.4,.2 Z" class="vp-arr"/></g><circle r="${R}" class="vp-disc"/><g clip-path="url(#${id})"><image href="${esc(u.img)}" x="${-R * 1.2}" y="${-R * 1.06}" width="${R * 2.4}" height="${R * 3.1}" preserveAspectRatio="xMidYMin slice"/></g><circle r="${R}" class="vp-ring"/>${pip}${B.map((b, i) => `<g transform="translate(.36 ${dgpF(-.34 + i * .3)})"><circle r=".15" class="vp-bd ${b[1]}"/><text y=".07" class="dgp-bt">${b[0]}</text></g>`).join("")}</g>`;
}
function dgpLabels() {
  const f = .24, hot = new Set([DGP.sel, DGP.tgt, DGP.fx && DGP.fx.id, DGP.fx && DGP.fx.t].filter(Boolean)), few = dgpShort() && !DGP.view;
  return dgpLive().filter(u => !few || hot.has(u.id)).sort((a, b) => hot.has(a.id) - hot.has(b.id)).map(u => {
    const w = u.lb.length * .5 * f + .14, h = f * 1.2;
    return `<g class="pc-lb vp-nm s${dgpWho(u.team)} ${dgpUcls(u)}${u.id === DGP.sel ? " on" : ""}" style="transform:translate(${u.x + .5}px,${u.y + 1.02}px) scale(min(var(--lz,1),1.45))"><rect x="${dgpF(-w / 2)}" y="${dgpF(-h)}" width="${dgpF(w)}" height="${dgpF(h)}" rx=".07"/><text y="${dgpF(-h * .27)}" font-size="${f}">${esc(u.lb)}</text></g>`;
  }).join("");
}
const dgpSq = (x, y, c) => `<rect x="${x + .04}" y="${y + .04}" width=".92" height=".92" rx=".08" class="${c}"/>`;
function dgpOverSvg() {
  const g = DGP.g, o = [], u = dgpSelU(), at = (x, y, c, t) => { o.push(`<rect x="${x - .03}" y="${y - .03}" width="1.06" height="1.06" rx=".12" class="vp-tgt dgp-tg ${c || ""}"/>${t ? `<text x="${x + .5}" y="${y - .1}" class="vp-odd dgp-odd">${t}</text>` : ""}`); };
  if (u && dgpOn(u)) dgpLive(1 - u.team).forEach(e => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (dgpFront(e, e.x + a, e.y + b) && dgpFloor(e.x + a, e.y + b)) o.push(dgpSq(e.x + a, e.y + b, "dgp-arc")); });
  if (dgpMy() && u && dgpMayMe(u)) {
    const K = dgpCan(u), m = DGP.mode;
    if (m) m.T.forEach(t => at(t.x, t.y, "ok"));
    else {
      if (K.move && !DGP.tgt) dgpReach(u).forEach(q => { if (q.p) o.push(dgpSq(q.x, q.y, "fp-rch dgp-rch" + (q.stop ? " st" : ""))); });
      if (!DGP.to) dgpTgts(u).forEach(t => at(t.x, t.y, DGP.tgt === t.key ? "on" : t.good ? "ok" : "", t.odd));
    }
  } else if (dgpMy() && dgpMeT() && !DGP.to && dgpRaiseOK() && g.phase === "ol") dgpPiles().forEach(b => at(b.x, b.y, "ok"));
  if (DGP.to) {
    const t = DGP.to, q = t.k === "mv" && u && dgpReach(u).at(t.x, t.y);
    if (q) { const P = dgpPath(q); if (P.length > 1) o.push(`<polyline points="${P.map(p => `${p[0] + .5},${p[1] + .5}`).join(" ")}" class="vp-way"/>`); }
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (dgpFront(t, t.x + a, t.y + b) && dgpSeen(t.x + a, t.y + b)) o.push(dgpSq(t.x + a, t.y + b, "dgp-fa"));
    o.push(`<g transform="translate(${t.x + .5} ${t.y + .5}) rotate(${t.f * 90})"><rect x="-.44" y="-.44" width=".88" height=".88" rx=".08" class="vp-gh"/><path d="M-.12,-.26 L.34,0 L-.12,.26 Z" class="dgp-ga"/></g>`);
  }
  if (DGP.way && DGP.way.P.length > 1) { const w = dgpU(DGP.way.id); if (w && dgpOn(w)) o.push(`<polyline points="${DGP.way.P.map(p => `${p[0] + .5},${p[1] + .5}`).join(" ")}" class="vp-way s${dgpWho(w.team)}"/>`); }
  const f = DGP.fx, p = f && dgpU(f.id), q = f && (f.p || dgpU(f.t));
  if (p && q) o.push(`<line x1="${p.x + .5}" y1="${p.y + .5}" x2="${q.x + .5}" y2="${q.y + .5}" class="vp-fx s${f.s}${f.sh ? "" : " cc"}"/><circle cx="${q.x + .5}" cy="${q.y + .5}" r=".56" class="pc-hit"/>`);
  return o.join("");
}
function dgpSvg() {
  const K = pcLz(document.getElementById("dgpSvg"), .24, 12, DGP_W);
  return `<svg id="dgpSvg" style="--lz:${K.toFixed(3)};--mz:${(K * .36).toFixed(3)}" viewBox="${pcVB(DGP, DGP_W, DGP_H)}" preserveAspectRatio="${pcPar()}" xmlns="http://www.w3.org/2000/svg"><rect x="-.5" y="-.5" width="${DGP_W + 1}" height="${DGP_H + 1}" class="vp-fr"/><image href="${dgpPaint()}" x="0" y="0" width="${DGP_W}" height="${DGP_H}"/>${dgpThingSvg()}<g class="vp-low">${dgpOverSvg()}</g>${dgpLive().sort((a, b) => (a.id === DGP.sel) - (b.id === DGP.sel) || a.y - b.y).map(dgpTokSvg).join("")}<g id="dgpLbs">${dgpLabels(DGP.lz = K)}</g></svg>`;
}

function dgpTgtOf(k) { const g = DGP.g, i = +String(k).slice(1); return /^d\d$/.test(k) ? {...g.doors[i], key: k, d: i, nm: "the door"} : /^c\d$/.test(k) ? {...g.chests[i], key: k, c: i, nm: "the chest"} : /^p\d$/.test(k) ? {...g.pillars[i], key: k, p: i, nm: "the Arcane Pillar"} : (u => u && {u, x: u.x, y: u.y, key: k, nm: dgpNm(u)})(dgpU(k)); }
function dgpOpts(u, k) {
  const mk = `O${u.id}|${k}|${JSON.stringify(DGP.g.act)}`, had = DGP.memo.get(mk);
  if (had) return had;
  const g = DGP.g, K = dgpCan(u), T = dgpTgtOf(k), t = T.u, R = K.move ? dgpReach(u) : [{x: u.x, y: u.y, c: 0, p: null}], B = {}, sB = K.A.battle;
  let brk = 0;
  if (K.move && R.brk) dgpEng(u).forEach(e => { const S = dgpSpec(e, u, {}); brk += dgpAny(dgpOdds(S.a, S.d, S.ar)); });
  const put = (key, q, f, a, S, val, o) => { const x = val - (q.p ? 0.01 * q.c + brk * 0.6 : 0) - (q.p || f !== u.f ? 0.002 : 0) - (q.p ? 0.04 * dgpEng(u, q.x, q.y).length : 0), z = B[key]; if (!z || x > z.x + 1e-9) B[key] = {key, x, mv: q.p || f !== u.f ? {x: q.x, y: q.y, f} : null, far: !!q.p, brk: q.p && R.brk, a, S, val, ...(o || {})}; };
  R.forEach(q => {
    for (let f = 0; f < 4; f++) {
      if (!K.move && f !== u.f) continue;
      const at = {x: q.x, y: q.y, f}, me = {...u, ...at};
      if (t && t.team !== u.team) {
        if (K.act && dgpFront(me, t.x, t.y)) { const S = dgpSpec(u, t, {at, battle: sB}), v = dgpAny(dgpOdds(S.a, S.d, S.ar)); put(q.p ? "mfight" : "fight", q, f, {k: "fight", t: t.id}, S, t.h ? v : dgpVal(u, t, S)); if (u.ab.includes("Slam") && dgpSlamTo(me, t).length) put("slam", q, f, {k: "slam", t: t.id}, null, 0); }
        if (u.sh && (K.act || K.A.hail > 0)) { const c = dgpShotOK(u, t, at); if (c && (K.act || !q.p)) { const S = dgpSpec(u, t, {shoot: 1, cover: c === 1, at}); put(q.p ? "mshoot" : "shoot", q, f, {k: "shoot", t: t.id}, S, dgpVal(u, t, S)); } }
        if (K.cast.includes("burn") && dgpEdge(at, t) <= DGP_RULE.short) { const S = dgpSpec(u, t, {magic: 4}); put("burn", q, f, {k: "cast", s: "burn", t: t.id}, S, dgpVal(u, t, S)); }
      } else if (T.d != null || T.c != null) { if (!u.team && K.act && !g[T.d != null ? "doors" : "chests"][T.d != null ? T.d : T.c].open && dgpFront(me, T.x, T.y)) { const S = dgpSpec(u, T, {door: 1, at, battle: sB}); put("open", q, f, T.d != null ? {k: "fight", d: T.d} : {k: "fight", c: T.c}, S, dgpAny(dgpOdds(S.a, S.d, S.ar))); } }
      else if (T.p != null) { if (T.str > 0 && K.cast.includes("ward") && dgpAdj(at, T)) put("ward", q, f, {k: "cast", s: "ward", p: T.p}, null, 0); }
    }
  });
  if (B.mfight && B.fight && B.mfight.val <= B.fight.val + 0.02) delete B.mfight;
  if (B.mshoot && B.shoot && B.mshoot.val <= B.shoot.val + 0.02) delete B.mshoot;
  const nm = {fight: "⚔ Fight", mfight: "⚔ Move and Fight", slam: "💥 Slam it back", shoot: "🏹 Shoot", mshoot: "🏹 Move and shoot", burn: "🔥 Cast Burn", open: "⚔ Break it open", ward: "✨ Cast Break Ward"};
  const L = Object.values(B).map(b => ({...b, lab: nm[b.key] + (b.far && !/Move/.test(nm[b.key]) ? " (moves first)" : ""), P: b.S ? dgpOdds(b.S.a, b.S.d, b.S.ar) : null}));
  L.forEach(b => { b.odd = b.P ? dgpPct(t && !t.h ? (t.dmg === "tough" ? b.P[3] : b.P[2] + b.P[3]) : dgpAny(b.P)) : ""; });
  DGP.memo.set(mk, L);
  return L;
}
function dgpTgts(u) {
  const g = DGP.g, L = [];
  dgpFoes(u).forEach(t => { const O = dgpOpts(u, t.id).filter(o => o.odd); if (O.length) { const b = O.reduce((p, q) => q.x > p.x ? q : p); L.push({x: t.x, y: t.y, key: t.id, odd: b.odd}); } else if (dgpOpts(u, t.id).length) L.push({x: t.x, y: t.y, key: t.id}); });
  if (!u.team) { g.doors.forEach((d, i) => { if (!d.open) { const O = dgpOpts(u, "d" + i); if (O.length) L.push({x: d.x, y: d.y, key: "d" + i, odd: O[0].odd}); } }); g.chests.forEach((d, i) => { if (!d.open && !dgpHid(d)) { const O = dgpOpts(u, "c" + i); if (O.length) L.push({x: d.x, y: d.y, key: "c" + i, odd: O[0].odd}); } }); g.pillars.forEach((p, i) => { if (!dgpHid(p) && dgpOpts(u, "p" + i).length) L.push({x: p.x, y: p.y, key: "p" + i, good: 1}); }); }
  return L;
}
function dgpOptTxt(u, T, q) {
  const w = [];
  if (q.brk) w.push(`It must Break Away first: ${dgpS(dgpEng(u).length, "Free Strike")} against it.`);
  if (q.key === "slam") w.push("No roll and no damage. You pick where it goes.");
  if (q.key === "ward") w.push(`${T.str} left to take off, this takes off ${DGP_RULE.breakWard}.`);
  if (q.S) {
    const t = T.u, P = q.P;
    w.push(`${q.S.a} dice against ${q.S.d}, needing more than Armour ${q.S.ar}${q.S.notes.length ? ` (${q.S.notes.join(", ")})` : ""}.`);
    w.push(!t ? `${dgpPct(dgpAny(P))} to open it.` : t.inv ? "It cannot be hurt this Round." : t.h ? `${dgpPct(dgpAny(P))} to wound.` : t.dmg === "tough" ? `${dgpPct(P[3])} to destroy it (3 hits).` : `${dgpPct(P[2])} to bone it, ${dgpPct(P[3])} to destroy it.`);
  }
  return w.join(" ");
}

function dgpFloatSpec() {
  const g = DGP.g, a = DGP.ask, u = dgpSelU();
  if (g.phase === "over") { const o = g.over, me = o.w === g.hs; return {dock: 1, h: `<h4>${o.txt2 ? esc(o.txt2) : pcP(g) ? pcWinT(g, dgpWho(o.w)) : me ? "You win!" : "The AI wins"}</h4><p>${esc(o.txt)} Round ${g.round}, ${g.pillars.filter(p => !p.str).length} of 4 pillars restored.</p>${dgpBtn("newgame", "New game", "", "primary")}${dgpBtn("close", "Back to the builder")}`}; }
  if (!a) return null;
  if (a.k === "ask") return {dock: 1, h: `<h4>${esc(a.q)}</h4>${a.opts.map((o, i) => dgpBtn("ans", esc(o.t), ` data-i="${i}"`, o.cls || "")).join("")}`};
  if (!dgpMy()) return null;
  if (DGP.to) {
    const t = DGP.to, pos = {x: t.x + .5, y: t.y + .5, r: .65}, rot = dgpBtn("rot", "⟲", ` data-d="-1" title="Turn left" aria-label="Turn left"`) + dgpBtn("rot", "⟳", ` data-d="1" title="Turn right" aria-label="Turn right"`);
    if (t.k === "raise") { const E = dgpEngAt(t), L = Object.keys(DGP_LIM).filter(k => dgpRaiseLeft(k) > 0); return {...pos, h: `<h4>Raise the dead</h4><p>${E ? `It stands up in front of ${dgpS(E, "Hero")} and takes ${E > 1 ? "Free Strikes" : "a Free Strike"}. ` : ""}It does nothing else this Turn.</p>${L.map(k => dgpBtn("rk", `${dsUnit(k).n} <small>${dgpRaiseLeft(k)} left</small>`, ` data-t="${k}" aria-pressed="${t.t === k}"`, t.t === k ? "on" : "")).join("")}${rot}${dgpBtn("raise", "✔ Raise", "", "primary")}${dgpBtn("tox", "✕")}`}; }
    const q = u && dgpReach(u).at(t.x, t.y), b = q && q.p && dgpReach(u).brk ? dgpEng(u).length : 0;
    return {...pos, h: `<h4>${q && q.p ? `Move ${dgpS(q.c, "square")}` : "Turn on the spot"}</h4>${b ? `<p>Break Away: ${dgpS(b, "Free Strike")} against it first.</p>` : ""}${rot}${dgpBtn("go", q && q.p ? "✔ Move here" : "✔ Turn", "", "primary")}${dgpBtn("tox", "✕")}`};
  }
  if (!u || !dgpMayMe(u)) {
    if (g.phase === "hero") return {dock: 1, h: `<h4>${g.hn ? "Pick the next Hero" : `Round ${g.round}: pick a Hero`}</h4><p>Tap a Hero with a gold ring. ${dgpLive(0).filter(h => !h.done).length} still to go.</p>`};
    if (g.phase === "int") return {dock: 1, h: `<h4>Interrupt: ${dgpS(g.int.n, "model")} may act</h4><p>Tap one with a gold ring.</p>${dgpBtn("endturn", "Done ▸", "", "primary")}`};
    const C = g.card ? "" : g.hand.map((c, i) => c.k === "int" || !dgpCardOK(c) ? "" : dgpBtn("card", `🂠 ${dgpCN(c)}`, ` data-i="${i}" title="${esc(DGP_CT[c.k](c.n))}"`)).join("");
    return {dock: 1, h: `<h4>${dgpS(g.cmds, "Command")} left${g.rc ? `, ${g.rc} Raise Dead` : ""}</h4><p>${g.cmds || g.rc ? `${g.cmds ? "Tap a model with a gold ring to Move and Act" : ""}${dgpRaiseOK() ? `${g.cmds ? ", or " : "Tap "}a ringed Pile of Bones to raise it` : ""}.` : "Play a card or end your Turn."}${g.card ? "" : " One card per Turn."}</p>${C}${dgpBtn("endturn", "End Turn ▸", "", g.cmds || g.rc ? "" : "primary")}`};
  }
  const K = dgpCan(u), A = K.A, m = DGP.mode, at = {x: u.x + .5, y: u.y + .5, r: .7};
  if (m) return {dock: 1, h: `<h4>${esc(m.t)}</h4><p>${m.k === "slam" ? "Tap the square it goes to." : "Tap who gets it."}</p>${dgpBtn("mx", "✕ Cancel")}`};
  if (DGP.tgt) {
    const T = dgpTgtOf(DGP.tgt), L = dgpOpts(u, DGP.tgt);
    if (L.length) {
      const q = DGP.opt != null ? L[DGP.opt] : L.length === 1 ? L[0] : null, pos = {x: T.x + .5, y: T.y + .5, r: .7}, nm = esc(T.nm);
      if (!q) return {...pos, col: 1, h: `<h4>${esc(dgpNm(u))} and ${nm}</h4>${L.map((x, i) => dgpBtn("opt", `${esc(x.lab)}${x.odd ? ` <small>${x.odd}</small>` : ""}`, ` data-i="${i}"`)).join("")}${dgpBtn("mx", "✕ Cancel")}`};
      const pot = q.a.k === "fight" && u.it.battle && !A.battle;
      return {...pos, wide: 1, h: `<h4>${esc(q.lab.replace(/^\S+ /, ""))}: ${nm}${q.odd ? `<small class="vp-bo"> ${q.odd}</small>` : ""}</h4><p>${esc(dgpOptTxt(u, T, q))}</p>${pot ? dgpBtn("item", "🧪 Battle Potion, +1 die", ` data-n="battle"`) : ""}${dgpBtn("fire", "✔ Go", "", "primary")}${dgpBtn("mx", "✕")}`};
    }
  }
  const B = [];
  if (A.hail > 0) return {...at, dock: 1, h: `<h4>Hail of Arrows: ${dgpS(A.hail, "shot")} left</h4><p>Tap a ringed enemy.</p>${dgpBtn("end", "■ Done")}`};
  if (K.feat) B.push(dgpBtn("feat", `⭐ ${DGP_FN[u.feat]}`, ` title="${esc((dsUnit(u.uid).feat || [])[1] || "")}"`, "vp-ab"));
  K.cast.forEach(s => { if (s === "steady" || s === "trans") { if (dgpSpellT(u, s).length) B.push(dgpBtn("spell", `✨ ${DGP_SP[s].n}`, ` data-s="${s}" title="${esc(DGP_RULE.notes.find(n => n[0] === DGP_SP[s].n)[1])}"`)); } });
  Object.keys(DGP_IT).forEach(i => { if (!u.it[i] || i === "battle") return; if ((i === "heal" && u.wd) || (i === "haste" && K.move && !u.haste)) B.push(dgpBtn("item", `🧪 ${DGP_IT[i]}`, ` data-n="${i}"`)); dgpLive(0).filter(v => v !== u && dgpAdj(u, v)).slice(0, 2).forEach(v => B.push(dgpBtn("give", `Give ${DGP_IT[i]} to ${esc(dgpNm(v))}`, ` data-n="${i}" data-u="${v.id}"`))); });
  const act = !!g.act, T = dgpTgts(u), how = [K.move ? "Tap a square to move" : "", T.length ? "tap a ringed target" : ""].filter(Boolean).join(", ");
  B.push(dgpBtn("end", act ? "■ Done" : "Do nothing", "", act && !T.length ? "primary" : ""));
  return {...at, menu: 1, h: `<h4>${esc(dgpNm(u))}</h4><p>${K.move && dgpReach(u).brk ? `Leaving this square means ${dgpS(dgpEng(u).length, "Free Strike")}. ` : ""}${how ? how[0].toUpperCase() + how.slice(1) + "." : ""}</p>${B.join("")}`};
}
const dgpEngAt = t => dgpLive(0).filter(h => dgpFront(h, t.x, t.y)).length;
function dgpFloat() {
  const el = document.getElementById("dgp"), svg = document.getElementById("dgpSvg"), board = el && el.querySelector(".sk-board");
  if (!board || !svg || DGP.meas) return;
  const f = dgpFloatSpec(), m = svg.getScreenCTM();
  if (!f || !m || !f.h) return;
  const d = document.createElement("div");
  d.className = "sk-float" + (f.dock ? " kp-dock" : "") + (f.col ? " vp-col" : "") + (f.wide ? " vp-wide" : "");
  d.innerHTML = f.h;
  board.appendChild(d);
  const bar = () => { if (pcBar(board, d)) return true; d.classList.add("vp-nop"); if (pcBar(board, d)) return true; d.classList.remove("vp-nop"); return false; };
  if (f.dock) { if (!bar()) pcPlace(board, svg, d, f.h); return; }
  if (pcShort() && !f.menu && bar()) return;
  if (f.menu && !DGP.more) {
    if (pcBar(board, d)) return;
    const btn = f.h.match(/<button[^>]*>.*?<\/button>/g) || [];
    if (btn.length > 1 || pcShort()) {
      d.innerHTML = f.h.replace(/<p>.*?<\/p>/, "").replace(/<\/h4>.*$/, "</h4>") + (btn.length > 1 ? dgpBtn("more", "✦ Actions ▴") : "") + btn.filter(x => /data-dgp="end"/.test(x)).join("");
      if (pcBar(board, d)) return;
      d.innerHTML = f.h;
    }
  }
  const br = board.getBoundingClientRect(), w = d.offsetWidth, h = d.offsetHeight, px = m.a * f.x + m.e - br.left;
  let top = m.d * (f.y + f.r) + m.f - br.top + 6;
  if (top + h > board.clientHeight - 4) top = m.d * (f.y - f.r) + m.f - br.top - h - 6;
  let left = px - w / 2;
  if (top < 2) { top = Math.max(2, Math.min(m.d * f.y + m.f - br.top - h / 2, board.clientHeight - h - 4)); left = px + m.a * f.r + 6; if (left + w > board.clientWidth - 4) left = px - m.a * f.r - w - 6; }
  pcPlace(board, svg, d, f.h, left, top);
}

const dgpHearts = u => u.h ? `<span class="dgp-hr" aria-label="${dgpLeft(u)} of ${u.h[0] + u.h[1]} hearts left">${Array.from({length: u.h[0] + u.h[1]}, (_, i) => `<i class="${i < u.wd ? "x" : i < u.h[0] ? "w" : "r"}">♥</i>`).join("")}</span>` : "";
function dgpCardHtml(u) {
  const g = DGP.g, s = dgpWho(u.team), D = dsUnit(u.uid), c = [], S = (n, v) => `<div>${n}<b>${v}</b></div>`;
  if (dgpInj(u)) c.push(["Injured, -1 die", 1]); if (u.inv) c.push(["Cannot be hurt"]); if (u.haste) c.push(["Haste"]); if (dgpOn(u) && dgpEng(u).length) c.push([dgpEng(u).length > 1 ? "Outnumbered, -1 die" : "In an enemy's front arc", dgpEng(u).length > 1]); if (u.done) c.push(["Has acted"]); if (dgpPinned(u)) c.push(["Held by None Shall Pass!", 1]);
  Object.keys(DGP_IT).forEach(k => { if (u.it[k]) c.push([DGP_IT[k]]); });
  const dm = u.dmg ? DS.damage[u.dmg] : null;
  return `<div class="sk-lsu">${pcBig(u.img, s, "pc-t")}<div><b class="s${s}">${esc(u.lb)}</b><small>${esc(D.c)}${u.key ? " · must not fall" : ""}</small>${dgpHearts(u)}</div></div>
    <div class="sk-stats vp-stats">${S("Move", dgpMv(u))}${S("Dice", u.cd)}${u.sh ? S("Shoot", u.sh) : ""}${S("Armour", u.ar)}</div>
    ${c.length ? `<div class="sk-conds">${c.map(x => `<span class="sk-cond${x[1] ? " bad" : ""}">${esc(x[0])}</span>`).join("")}</div>` : ""}
    ${u.ab.map(a => `<p class="kp-sp"><b>${esc(a)}:</b> ${esc((DGP_RULE.notes.find(n => n[0] === a) || [0, DS.abilities[a] || ""])[1])}</p>`).join("")}${D.feat && DGP_FEAT[u.uid] ? `<p class="kp-sp"><b>Feat, ${esc(D.feat[0])}:</b> ${u.feat ? esc(D.feat[1]) : "used"}</p>` : ""}${(u.spl || []).map(k => `<p class="kp-sp"><b>${DGP_SP[k].n}</b> (${DGP_SP[k].k === "major" ? "Major" : "Minor"}): ${u.sp[k] > 0 ? `ready again in ${dgpS(u.sp[k], "Round")}` : "ready"}</p>`).join("")}${u.uid === "grund" ? `<p class="kp-sp"><b>Forgebreaker:</b> does nothing here, we have not seen its card.</p>` : ""}${dm ? `<p class="kp-sp"><b>1 hit:</b> ${esc(dm[0])}. <b>2:</b> ${esc(dm[1])}. <b>3:</b> ${esc(dm[2])}.</p>` : ""}<p>${dgpBtn("ucard", "🂠 Full card", ` data-u="${u.id}"`, "small")}</p>`;
}
function dgpRosterHtml() {
  const g = DGP.g, row = u => { const s = dgpWho(u.team); return `<button class="sk-lu${DGP.sel === u.id ? " on" : ""}${u.done || u.dead ? " fp-dn" : ""}${u.dead ? " vp-dd" : ""}" data-dgp="sel" data-u="${u.id}">${pcPic(u.img, s, "pc-t")}<span><b class="s${s}">${esc(u.lb)}</b><small>${u.dead ? u.team ? "gone" : "crippled" : `${u.h ? dgpHearts(u) : `${dgpS(u.cd, "die").replace("dies", "dice")}, Armour ${u.ar}`}${u.done ? " · done" : ""}`}</small></span></button>`; };
  const H = g.units.filter(u => !u.team), O = dgpLive(1), hand = `<div class="sk-lh">Your cards <small>${g.deck.length} in the draw pile</small></div><div class="dgp-hand">${g.hand.map((c, i) => { const ok = dgpMy() && g.phase === "ol" && !g.act && !g.card && dgpCardOK(c); return `<div class="dgp-cd ${c.k}"><b>${dgpCN(c)}</b><small>${DGP_CT[c.k](c.n)}</small>${ok ? dgpBtn("card", "Play", ` data-i="${i}"`, "small") : ""}</div>`; }).join("") || `<p class="sk-muted">No cards in hand.</p>`}</div>`;
  const h = `<div class="sk-lh">Heroes <small>${H.filter(u => !u.dead).length} of ${H.length}</small></div><div class="sk-lact">${H.map(row).join("")}</div>`, o = `<div class="sk-lh">The Overlord <small>${dgpS(O.length, "model")}, ${dgpS(g.bones.filter(b => dgpSeen(b.x, b.y)).reduce((s, b) => s + b.n, 0), "Pile")} of Bones</small></div><div class="sk-lact">${O.map(row).join("") || `<p class="sk-muted">Nobody in sight yet.</p>`}</div>`;
  return dgpMeT() ? hand + o + h : h + o;
}
function dgpLeftHtml() {
  const g = DGP.g, u = DGP.tgt && dgpU(DGP.tgt) || dgpSelU();
  return `<aside class="sk-left"><section class="sk-lb sk-lb1"><div class="sk-lh">Selected model</div>${u ? dgpCardHtml(u) : `<p class="sk-muted">Tap a model to see its card.</p>`}</section><section class="sk-lb sk-lb2">${dgpRosterHtml()}</section><section class="sk-lb sk-lb3"><div class="sk-lh">Battle log</div><ol class="sk-llog">${g.log.slice(-160).reverse().map(l => `<li class="ls${l.s}"><small>R${l.r}</small> ${esc(l.t)}</li>`).join("")}</ol></section></aside>`;
}
const dgpNotesList = () => `<ul class="sk-end">${DGP_RULE.notes.map(([n, t]) => `<li><b>${esc(n)}:</b> ${esc(t)}</li>`).join("")}</ul>`;
function dgpLegend() {
  const sw = (c, t, x) => `<li><span class="fp-sw vp-sw" style="background:${c}">${x || ""}</span><span>${t}</span></li>`, im = (n, t) => `<li><span class="fp-sw vp-sw dgp-swi"><img src="${dsImg(n)}" alt=""></span><span>${t}</span></li>`;
  return `<div class="sk-legmod"><div class="sk-legbox" role="dialog" aria-label="Legend"><div class="sk-leghd"><h4>Legend</h4>${dgpBtn("legx", "✕")}</div><div class="sk-legbody"><h5>Models</h5><ul class="vp-leg">${sw("#24476f", pcLeg(DGP.g, "Blue is yours, red is the AI.") + " The arrow shows which way a model faces.", "▸")}${sw("#d9b13c", "A gold ring: this model can act now.")}${sw("#7a1b12", "Injured: only red hearts left, one die fewer.", "!")}</ul><h5>Squares</h5><ul class="vp-leg">${sw("#57c072", "Green: it can move here.")}${sw("#e0a93c", "Amber: it can move here but has to stop, because an enemy faces the square.")}${sw("#7d2a22", "Red stripes: in an enemy's front arc.")}</ul><h5>In the dungeon</h5><ul class="vp-leg">${im("c-bones", "Pile of Bones. The Overlord can raise it. Anyone may walk over it.")}${im("f-chest", "Treasure chest: 2 dice, Armour 2.")}${sw("#6b4522", "Locked door: 3 dice, Armour 3. One hit opens it.", "🔒")}${sw("#6f6a60", "Arcane Pillar. The number is what Break Ward still has to take off. Blue light means restored.", String(DGP_RULE.ward))}</ul></div></div></div>`;
}
function dgpMenuHtml() {
  const g = DGP.g, fs = !!document.fullscreenElement, canFs = !!document.documentElement.requestFullscreen, mi = (k, t, c) => `<button class="sk-mi${c ? " " + c : ""}" role="menuitem" data-dgp="${k}">${t}</button>`;
  if (DGP.menu === "surr") return `<div class="sk-menu" role="menu"><p class="sk-muted">Give up this adventure? ${esc(pcPr(g, "The AI wins."))}</p>${mi("surryes", "🏳 Yes, surrender", "exit")}${mi("menuback", "Cancel")}</div>`;
  if (DGP.menu === "updates") return `<div class="sk-menu wide" role="menu">${mi("menuback", "‹ Settings")}<h4>Updates</h4><div class="sk-upd"><ul>${DGP_UPDATES.slice().reverse().map(([v, t]) => `<li><b>${esc(v)}</b> ${esc(t)}</li>`).join("")}</ul></div></div>`;
  if (DGP.menu === "stand") return `<div class="sk-legmod"><div class="sk-legbox" role="dialog" aria-label="Rules and stand-ins"><div class="sk-leghd"><h4>Rules and stand-ins</h4>${dgpBtn("legx", "✕")}</div><div class="sk-legbody"><p>We have the rulebook and this adventure, but not every card. These are our guesses for what is missing. Pictures of the real cards would replace them.</p>${dgpNotesList()}</div></div></div>`;
  if (DGP.menu === "legend") return dgpLegend();
  if (DGP.menu === "card") { const u = dgpU(DGP.cardU); return `<div class="sk-legmod"><div class="sk-legbox vp-cardbox" role="dialog" aria-label="Unit card"><div class="sk-leghd"><h4>${esc(u.n)}</h4>${dgpBtn("legx", "✕")}</div><div class="sk-legbody ds-modal">${dsCardHtml(dsUnit(u.uid))}</div></div></div>`; }
  return `<div class="sk-menu" role="menu">${canFs ? mi("fs", fs ? "⤡ Exit full screen" : "⛶ Full screen") : ""}${pcSkipRow(DGP.g)}<label class="sk-mck"><input type="checkbox" id="dgpDice" ${DGP.show ? "checked" : ""}><span>3D dice<small>Off: results appear at once in the log</small></span></label>${mi("msave", "💾 Save match")}${mi("mload", "📂 Load match")}<div class="sk-msec">Info</div>${mi("mleg", "🗺 Legend")}${mi("mstand", "📜 Rules and stand-ins")}${mi("mrules", "📖 Dungeon Saga rules")}${mi("mupd", "🆕 Updates")}${g && g.phase !== "over" ? mi("msurr", "🏳 Surrender") : ""}${mi("newgame", "↺ New game")}${mi("close", "⏏ Exit to builder", "exit")}</div>`;
}
const dgpParties = () => ["path", "quest"].concat(dsLists.filter(l => dsParty(l)).filter(l => { const p = dgpParty(l.id); return p && p.u.length === 4 && p.u.some(k => k === "venetia" || k === "danor"); }).map(l => l.id));
const dgpNmP = p => p.id === "path" ? "The adventure's own Heroes" : p.id === "quest" ? "The Dwarf King's Quest Heroes" : p.n;
function dgpSetupHtml() {
  pcNetSet("ds", DGP.setup);
  const S = DGP.setup, P0 = pcSetG(S, "ds"), sv = DGP.saved, L = dgpParties();
  if (!L.includes(S.p)) S.p = "path";
  const hs = +S.hs || 0, P = dgpParty(S.p), pics = P.u.map(k => dsImg(DGP_IMG[k] || k)), F = ["grund", "dwarf-revenant", "skeleton-warrior", "skeleton-archer", "armoured-zombie"];
  const side = `<select id="dgpHs"><option value="0" ${hs ? "" : "selected"}>Heroes</option><option value="1" ${hs ? "selected" : ""}>The Overlord</option></select>`;
  const hero = (s, sel) => pcArmy(s, pcNar(P0, s ? "The AI plays" : "You play"), sel, `${P.u.map(k => esc(dsUnit(k).n)).join(", ")}`, pics, true), ol = (s, sel) => pcArmy(s, pcNar(P0, s ? "The AI plays" : "You play"), sel, "Grund, a Dwarf Revenant, Skeletons, an Archer and 2 Armoured Zombies. 2 Commands per Turn, 22 cards.", F.map(dsImg), true), fix = t => `<b class="dgp-fix">${t}</b>`;
  return `<div class="sk-setup">${pcHero(verName("ds"), pcTitle(S, "ds"), "The Path of the Righteous. Bring four Arcane Pillars back to life before Grund's dead overrun the hall.")}
    ${sv ? `<div class="sk-resume"><b>Game in progress</b>: ${esc(sv.party)}, Round ${sv.round}, ${sv.pnp ? esc(sv.pnp.n.join(" and ")) : `you play ${sv.hs ? "the Overlord" : "the Heroes"}`}. ${dgpBtn("resume", "Resume", "", "primary")} ${dgpBtn("discard", "Discard")}</div>` : ""}
    ${pcMode(S, dgpRender, "The Overlord's cards stay hidden: the screen covers the table when the device goes to that player.", "ds")}
    ${hs ? pcVs(ol(0, side), hero(1, fix("Heroes"))) : pcVs(hero(0, side), ol(1, fix("The Overlord")))}
    <div class="sk-pick"><label>Heroes<select id="dgpP">${L.map(id => { const p = dgpParty(id); return `<option value="${esc(id)}" ${id === S.p ? "selected" : ""}>${esc(dgpNmP(p))}</option>`; }).join("")}</select></label>
      ${P0.pnp ? "" : `<label>AI skill<select id="dgpDif">${Object.keys(SK_DIF).map(k => `<option value="${k}" ${(S.dif || "n") === k ? "selected" : ""}>${SK_DIF[k][0]}: ${SK_DIF[k][2]}</option>`).join("")}</select></label>`}</div>
    <p class="sk-muted">Heroes win by restoring all four pillars. The Overlord wins by crippling ${P.u.includes("ibrahim") && P.u.includes("venetia") ? "Ibrahim or Venetia" : P.u.filter(k => ["ibrahim", "venetia", "danor"].includes(k)).map(k => dsUnit(k).n).join(" or ")}, or by holding on until the draw pile runs out after 20 Rounds.</p>
    ${S.p !== "path" ? `<p class="sk-warnline">This adventure was written for Ibrahim, Venetia, Josef and Yohan. Other Heroes may find it easier or harder.</p>` : ""}
    <div class="pc-go">${dgpBtn("start", "Enter the dungeon", "", "primary sk-big")}${dgpBtn("mload", "📂 Load a saved match")}${dgpBtn("close", "Back to the builder")}</div>
    ${pcSec("dsnote", "Rules and stand-ins", `<p>We have the rulebook and this adventure, but not every card. These are our guesses for what is missing.</p>${dgpNotesList()}`)}${P0.pnp ? "" : pcSec("dssim", "Win-rate simulator", dgpSimSetup(), !!DGP.sim)}${pcSec("dsupd", "Updates", `<ul class="sk-end">${DGP_UPDATES.slice().reverse().map(([v, t]) => `<li><b>${esc(v)}</b> ${esc(t)}</li>`).join("")}</ul>`)}</div>`;
}
function dgpNotesHtml() {
  const L = DGP.notes.filter(n => Date.now() - n.at < 4300).slice(dgpShort() ? -2 : -4);
  DGP.notes = L;
  return L.length ? `<div class="sk-notes">${L.map(n => `<div class="sk-note ${n.i === "💀" ? "d" : "p"} s${n.s}" style="animation-delay:-${Date.now() - n.at}ms"><span class="sk-note-i">${n.i}</span>${esc(n.t)}</div>`).join("")}</div>` : "";
}
const DGP_PH = {hero: "Hero Turns", int: "Interrupt", ol: "Overlord Turn", end: "End of the Round", over: "Game over"};
function dgpRender() {
  const el = document.getElementById("dgp");
  if (!el || !el.classList.contains("open") || DGP.nosave || DGP.fast) return;
  pcPnpOn(DGP.g, el, DGP); PNP.save = dgpSave;
  const g = DGP.g, keep = [".sk-lb1", ".sk-lb2", ".sk-panel"].map(s => { const e = el.querySelector(s); return e ? e.scrollTop : 0; }), sig = DGP.sel + "|" + DGP.tgt;
  const rot = `<div class="sk-rot"><div><div class="sk-rot-i">📱↻</div><b>Turn your phone sideways</b><p>The game only works in landscape.</p>${dgpBtn("close", "⏏ Exit to builder")}</div></div>`;
  const pil = g ? `<span class="dgp-pt" title="Arcane Pillars restored">${g.pillars.map(p => `<i class="${p.str ? dgpHid(p) ? "h" : "" : "on"}">${p.str && !dgpHid(p) ? p.str : ""}</i>`).join("")}<b>${g.pillars.filter(p => !p.str).length}/4</b> pillars</span>` : "";
  const top = g ? `<div class="sk-tbar"><b class="sk-tname">⚔ <i class="s0">${pcP(g) ? esc(g.pnp.n[0]) + ": " : ""}${g.hs ? "Overlord" : "Heroes"}</i> <span>vs</span> <i class="s1">${pcP(g) ? esc(g.pnp.n[1]) + ": " : ""}${g.hs ? "Heroes" : "Overlord"}</i></b>${pil}<span class="sk-tsp"></span>${pcMeasBtn(DGP)}<button class="tbtn${DGP.menu ? " on" : ""}" data-dgp="menu" aria-haspopup="menu" aria-expanded="${DGP.menu ? "true" : "false"}">⚙ Settings ▾</button></div>` : "";
  const tm = g && (g.phase === "hero" ? 0 : 1);
  const bot = g ? `<div class="sk-bbar"><span class="sk-bround">Round ${g.round} of 20</span>${g.phase !== "over" ? `<span class="sk-bturn s${dgpWho(tm)}">${DGP_PH[g.phase]}</span>` : ""}<span class="sk-tsp"></span>${dgpMeT() ? "" : `<span class="dgp-dk" title="Cards the Overlord holds and cards left in the draw pile">🂠 <b>${g.hand.length}</b> in hand, <b>${g.deck.length}</b> left</span>`}<button class="tbtn sk-vreset" data-dgp="vreset" ${DGP.view ? "" : "hidden"} title="Show the whole dungeon">⟲ Whole table</button></div>` : "";
  el.innerHTML = `<input type="file" id="dgpFile" accept=".json,application/json" hidden>` + (g ? `<div class="sk-game">${top}<div class="sk-body">${dgpLeftHtml()}<div class="sk-board">${dgpSvg()}${dgpNotesHtml()}</div></div>${bot}${DGP.menu ? dgpMenuHtml() : ""}</div>` : `<div class="sk-body setup"><div class="sk-panel">${dgpSetupHtml()}</div></div>`) + rot;
  dgpLeftFit();
  [".sk-lb1", ".sk-lb2", ".sk-panel"].forEach((s, i) => { const e = el.querySelector(s); if (e && keep[i] && (i || DGP.lsig === sig)) e.scrollTop = keep[i]; });
  DGP.lsig = sig;
  const svg = el.querySelector("#dgpSvg");
  if (svg) {
    svg.addEventListener("click", dgpBoardClick);
    pcZoomBind(svg, DGP, {W: DGP_W, H: DGP_H, zoom: dgpZoomAt, pick: dgpDragPick, dragMove: dgpDragMove, dragEnd: dgpDragEnd, apply: dgpApplyView});
    pcMeas(svg, DGP, {W: DGP_W, H: DGP_H, txt: PC_MTXT.s, units: () => [], shape: () => null, name: () => "", render: dgpRender,
      pick: q => { const x = Math.floor(q.x), y = Math.floor(q.y); if (!dgpSeen(x, y)) return null; const u = dgpAt(x, y); return {x: x + .5, y: y + .5, box: 1, nm: u ? u.lb : "this square"}; },
      tag: (a, b) => { const d = dgpEdge(a, b); return `${(Math.round(d * 10) / 10).toString()} sq`; },
      note: (a, b) => { const d = dgpEdge(a, b); return a.x === b.x && a.y === b.y ? "." : dgpAdj(a, b) ? ", next to each other." : d <= DGP_RULE.short ? ", in Short range." : d <= DGP_RULE.long ? ", in Long range." : ", out of range."; }});
    dgpLz(svg);
    dgpFloat();
  }
}
function dgpLz(svg) { const k = pcLz(svg, .24, 12, DGP_W), l = document.getElementById("dgpLbs"); svg.style.setProperty("--lz", k); svg.style.setProperty("--mz", k * .36); if (l && Math.abs(k / DGP.lz - 1) > .08) l.innerHTML = dgpLabels(DGP.lz = k); }
function dgpLeftFit() {
  const b = document.querySelector("#dgp .sk-game .sk-body");
  if (!b) return;
  const W = b.clientWidth, H = b.clientHeight, small = H < 520;
  b.style.setProperty("--skl", Math.round(Math.max(small ? 170 : 240, Math.min(small ? 230 : 340, pcRoom(W, H * DGP_W / DGP_H)))) + "px");
}
function dgpApplyView() {
  if (DGP.vRaf) return;
  DGP.vRaf = requestAnimationFrame(() => {
    DGP.vRaf = 0;
    const svg = document.getElementById("dgpSvg");
    if (!svg) return;
    svg.setAttribute("viewBox", pcVB(DGP, DGP_W, DGP_H));
    dgpLz(svg);
    document.querySelectorAll("#dgp .sk-float").forEach(x => x.remove());
    const r = document.querySelector("#dgp .sk-vreset");
    if (r) r.hidden = !DGP.view;
    dgpFloat();
  });
}
function dgpZoomAt(cx, cy, f) { DGP.az = 0; if (pcZoomAt(DGP, document.getElementById("dgpSvg"), DGP_W, DGP_H, cx, cy, f)) dgpApplyView(); }
function dgpAutoZoom(u) {
  if (!dgpShort() || !u || (DGP.view && !DGP.az)) return;
  const w = 16, h = w * (DGP_H + 1) / (DGP_W + 1);
  DGP.view = pcClamp({x: u.x + .5 - w / 2, y: u.y + .5 - h / 2, w, h}, DGP_W, DGP_H); DGP.az = 1;
}
function dgpZoomOff() { if (DGP.az) { DGP.view = null; DGP.az = 0; } }
function dgpPt(ev) {
  const svg = document.getElementById("dgpSvg"), m = svg && svg.getScreenCTM();
  if (!m) return null;
  const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
  const q = p.matrixTransform(m.inverse());
  return {x: Math.floor(q.x), y: Math.floor(q.y)};
}
function dgpKeyAt(x, y) { const g = DGP.g, u = dgpAt(x, y); if (u) return u.id; const d = g.doors.findIndex(q => q.x === x && q.y === y && !q.open); if (d >= 0) return "d" + d; const c = g.chests.findIndex(q => q.x === x && q.y === y && !dgpHid(q)); if (c >= 0) return "c" + c; const p = g.pillars.findIndex(q => q.x === x && q.y === y && !dgpHid(q)); return p >= 0 ? "p" + p : null; }
function dgpFaceAt(u, x, y) {
  const C = [], add = (t, w) => { const d = Math.max(Math.abs(t.x - x), Math.abs(t.y - y)); C.push([t, w + d]); };
  dgpFoes(u).forEach(t => add(t, 0));
  if (!u.team) DGP.g.doors.forEach(d => { if (!d.open) add(d, 1.5); });
  if (!C.length) return u.f;
  const t = C.sort((a, b) => a[1] - b[1])[0][0], dx = t.x - x, dy = t.y - y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) > 6) return u.f;
  return Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 0 : 2) : dy > 0 ? 1 : 3;
}
function dgpDragPick(ev) { const p = dgpPt(ev), u = p && dgpAt(p.x, p.y); return u && dgpMayMe(u) && !DGP.mode && dgpCan(u).move ? u : null; }
function dgpDragMove(svg, ev) {
  const D = DGP.drag;
  if (!D.moved && Math.hypot(ev.clientX - D.x, ev.clientY - D.y) < 8) return;
  const p = dgpPt(ev), u = dgpU(D.id);
  if (!p) return;
  if (!D.moved) { D.moved = true; DGP.sel = u.id; document.querySelectorAll("#dgp .sk-float").forEach(x => x.remove()); }
  let G = document.getElementById("dgpDrag");
  if (!G) { G = document.createElementNS("http://www.w3.org/2000/svg", "g"); G.id = "dgpDrag"; svg.appendChild(G); }
  const k = dgpKeyAt(p.x, p.y), q = dgpReach(u).at(p.x, p.y);
  D.t = k && k !== u.id && dgpOpts(u, k).length ? k : null;
  D.to = !D.t && q && q.p ? {k: "mv", x: p.x, y: p.y, f: dgpFaceAt(u, p.x, p.y)} : null;
  G.innerHTML = dgpReach(u).filter(s => s.p).map(s => dgpSq(s.x, s.y, "dgp-rch" + (s.stop ? " st" : ""))).join("") + dgpSq(p.x, p.y, "vp-gh" + (D.t || D.to ? "" : " no"));
}
function dgpDragEnd(svg, ok) {
  const D = DGP.drag;
  DGP.drag = null;
  if (!D || !D.moved) return;
  DGP.dragT = Date.now();
  if (ok) Object.assign(DGP, {sel: D.id, to: D.to || null, tgt: D.t || null, opt: null});
  dgpRender();
}
function dgpBoardClick(ev) {
  if (Date.now() - DGP.dragT < 350 || DGP.meas) return;
  const g = DGP.g, p = dgpPt(ev);
  if (!p) return;
  if (DGP.menu) { DGP.menu = null; dgpRender(); return; }
  if (DGP.more) { DGP.more = 0; dgpRender(); return; }
  const k = dgpKeyAt(p.x, p.y), h = dgpAt(p.x, p.y), u = dgpSelU();
  if (dgpMy() && u && dgpMayMe(u)) {
    const m = DGP.mode;
    if (m) { const t = m.T.find(q => q.x === p.x && q.y === p.y); if (t) dgpAnswer(m.k === "slam" ? {...m.cmd, a: {...m.cmd.a, x: t.x, y: t.y}} : {id: u.id, a: {k: "cast", s: m.s, t: t.id}}); return; }
    if (k && k !== u.id && !(h && h.team === u.team)) {
      if (dgpOpts(u, k).length) Object.assign(DGP, {tgt: k, to: null, opt: null});
      else { Object.assign(DGP, {tgt: null, to: null}); if (h) toast(`${dgpNm(u)} cannot reach or see ${dgpNm(h)} from here.`); else toast(k[0] === "p" ? (g.pillars[+k[1]].str ? "Only someone with Break Ward can do that, from the next square." : "This pillar already shines.") : k[0] === "c" && g.chests[+k[1]].open ? "The chest is empty." : u.team ? "Only Heroes can open that." : "Too far away for this Turn."); }
      dgpRender(); return;
    }
    if (dgpCan(u).move && (!h || h === u)) {
      const q = dgpReach(u).at(p.x, p.y);
      if (q && (q.p || DGP.to || DGP.sel === u.id)) {
        const same = DGP.to && DGP.to.x === p.x && DGP.to.y === p.y;
        if (h === u && !DGP.to && !DGP.tgt) { DGP.to = {k: "mv", x: p.x, y: p.y, f: u.f}; dgpRender(); return; }
        DGP.to = {k: "mv", x: p.x, y: p.y, f: same ? (DGP.to.f + 1) % 4 : q.p ? dgpFaceAt(u, p.x, p.y) : u.f}; DGP.tgt = null; dgpRender(); return;
      }
    }
    if (g.act) { if (DGP.to || DGP.tgt) { DGP.to = null; DGP.tgt = null; dgpRender(); } return; }
  }
  if (dgpMy() && dgpMeT() && g.phase === "ol" && !h && dgpBones(p.x, p.y) && dgpRaiseOK()) {
    const same = DGP.to && DGP.to.k === "raise" && DGP.to.x === p.x && DGP.to.y === p.y, L = Object.keys(DGP_LIM).filter(q => dgpRaiseLeft(q) > 0);
    Object.assign(DGP, {sel: null, tgt: null, to: same ? {...DGP.to, f: (DGP.to.f + 1) % 4} : {k: "raise", x: p.x, y: p.y, t: L[0], f: dgpFaceAt({team: 1, f: 2}, p.x, p.y)}});
    dgpRender(); return;
  }
  if (h) { dgpSelect(h.id); return; }
  Object.assign(DGP, {sel: null, mode: null, to: null, tgt: null});
  dgpZoomOff();
  dgpRender();
}
function dgpSelect(id) {
  if (DGP.g.act && dgpMy() && DGP.g.act.id !== id) { const u = dgpU(id); toast(`${dgpNm(dgpU(DGP.g.act.id))} is in the middle of a Turn. ${u.team === dgpMeT() ? "Finish it first." : ""}`); return; }
  Object.assign(DGP, {more: 0, sel: id, mode: null, to: null, tgt: null, opt: null});
  if (dgpMayMe(dgpU(id))) dgpAutoZoom(dgpU(id));
  dgpRender();
}
function dgpOpen() {
  let el = document.getElementById("dgp");
  if (!el) {
    el = document.createElement("div");
    el.id = "dgp"; el.className = "sk kp vp dgp";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Dungeon Saga, play");
    document.body.appendChild(el);
    el.addEventListener("click", dgpClick);
    el.addEventListener("change", dgpChange);
  }
  if (!DGP.g) { const s = dgpLoadSaved(); if (s && s.phase !== "over") DGP.saved = s; }
  el.classList.add("open");
  document.body.classList.add("sk-on");
  try { localStorage.setItem(DGP_LS + ":open", "1"); } catch (e) {}
  if (matchMedia("(pointer:coarse)").matches) pcFull(true);
  if (!DGP.fsL) { DGP.fsL = true; const f = () => { const e = document.getElementById("dgp"); if (e && e.classList.contains("open") && DGP.g) dgpRender(); }; document.addEventListener("fullscreenchange", f); window.addEventListener("resize", f); }
  dgpRender();
  if (DGP.g && !DGP.ask && !DGP.wait && DGP.g.phase !== "over") dgpGo();
}
const dgpSimSetup = () => `<p class="sk-muted">The AI plays both sides at the skill picked above, with the Heroes picked above.</p>
    <div class="sk-pick"><label>Games<select id="dgpSimN" ${DGP.sim ? "disabled" : ""}>${[10, 20, 50, 100].map(n => `<option value="${n}" ${(+DGP.setup.simN || 20) === n ? "selected" : ""}>${n}</option>`).join("")}</select></label></div>
    <p>${DGP.sim ? dgpBtn("simstop", "■ Stop") : dgpBtn("simrun", "▶ Run simulation")}</p><div id="dgpSimOut">${dgpSimHtml()}</div>`;
function dgpSimRun() {
  const S = DGP.setup;
  if (DGP.sim) return;
  DGP.sim = {n: +S.simN || 20, i: 0, r: [0, 0], why: [0, 0], pil: 0, rd: 0, p: S.p, dif: SK_DIF[S.dif] ? S.dif : "n", t0: Date.now()};
  Object.assign(DGP, {simRes: null, g: null, gen: null, pend: null, ask: null});
  dgpRender();
  Object.assign(DGP, {auto: true, fast: true, nosave: true});
  DGP.sim.tm = setTimeout(dgpSimNext, 30);
}
function dgpSimNext() {
  const m = DGP.sim;
  if (!m) return;
  if (m.i >= m.n) { dgpSimStop(); return; }
  if (!DGP.gen) { dgpNew({p: m.p, dif: m.dif}); DGP.gen = dgpMain(); DGP.pend = null; }
  dgpPump(60);
  const g = DGP.g;
  if (!DGP.gen) { m.r[g.over.w]++; if (g.over.w) m.why[g.deck.length ? 0 : 1]++; m.pil += g.pillars.filter(p => !p.str).length; m.rd += g.round; m.i++; DGP.g = null; const e = document.getElementById("dgpSimOut"); if (e) e.innerHTML = dgpSimHtml(); }
  m.tm = setTimeout(dgpSimNext, 0);
}
function dgpSimStop() {
  const m = DGP.sim;
  if (!m) return;
  clearTimeout(m.tm);
  Object.assign(DGP, {auto: false, fast: false, nosave: false, g: null, gen: null, pend: null, ask: null, sim: null, simRes: m});
  dgpDirty(); dgpRender();
}
function dgpSimHtml() {
  const m = DGP.sim || DGP.simRes;
  if (!m) return "";
  const n = m.i, pc = x => n ? Math.round(x * 100 / n) : 0, av = x => (Math.round(x * 10 / n) / 10).toString();
  const head = DGP.sim ? `<p><b>Playing game ${Math.min(n + 1, m.n)} of ${m.n}…</b> <small>${Math.round((Date.now() - m.t0) / 1000)}s</small></p>` : `<p><b>${dgpS(n, "game")} played</b>${n < m.n ? " (stopped early)" : ""} <small>${esc(SK_DIF[m.dif][0])} AI</small></p>`;
  return n ? `${head}<div class="fp-simres vp-simres"><span><b class="s0">Heroes</b> won ${m.r[0]} (${pc(m.r[0])}%)</span><span><b class="s1">The Overlord</b> won ${m.r[1]} (${pc(m.r[1])}%)</span></div><p class="sk-muted">On average ${av(m.pil)} of 4 pillars restored in ${av(m.rd)} Rounds. The Overlord won ${m.why[0]} by crippling a Hero and ${m.why[1]} on time.</p>` : head;
}
function dgpLeave() {
  pcPnpOn(null);
  dgpSimStop();
  clearTimeout(DGP.timer);
  DGP.gen = null; DGP.ask = null;
  if (DGP.g && dgpLoadSaved()) DGP.g = null;
  const el = document.getElementById("dgp");
  if (el) el.classList.remove("open");
  document.body.classList.remove("sk-on");
  try { localStorage.removeItem(DGP_LS + ":open"); } catch (e) {}
  pcFull(false);
}
function dgpResume() {
  if (!DGP.saved) return;
  if (pcNetResume(DGP)) return;
  Object.assign(DGP, {g: DGP.saved, saved: null, view: null, az: 0, ask: null, rq: [], notes: [], sel: null, mode: null, to: null, tgt: null, fx: null, way: null});
  dgpDirty();
  if (DGP.g.act) DGP.sel = DGP.g.act.id;
  if (DGP.g.phase === "over") { dgpRender(); return; }
  dgpGo();
}
window.addEventListener("load", () => {
  let re = false;
  try { re = localStorage.getItem(DGP_LS + ":open") === "1"; } catch (e) {}
  if (!re || typeof game === "undefined" || game !== "ds") return;
  setTimeout(() => { try { dgpOpen(); if (DGP.saved) dgpResume(); } catch (e) {} }, 60);
});
function dgpStart() { const S = DGP.setup; DGP.saved = null; DGP.az = 0; dgpNew({pnp: pcPnpNew(S), p: S.p, dif: pcPnpWant(S) ? "n" : S.dif, hs: S.hs}); if (pcNetStart(DGP)) return; dgpGo(); }
function dgpExport() {
  const g = DGP.g, a = document.createElement("a");
  if (!g) return;
  a.href = URL.createObjectURL(new Blob([JSON.stringify({kind: "ds-play", g})], {type: "application/json"}));
  a.download = `dungeon-saga-round${g.round}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function dgpImport(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result), g = d && d.kind === "ds-play" ? d.g : null;
      if (!g || g.v !== 1 || !g.units || !g.doors) throw new Error("bad");
      clearTimeout(DGP.timer);
      pcNetDrop(DGP); DGP.saved = g; DGP.menu = null; dgpResume(); toast("Match loaded");
    } catch (e) { toast("That file is not a saved Dungeon Saga match"); }
  };
  r.readAsText(file);
}
function dgpChange(ev) {
  const t = ev.target, m = {dgpP: "p", dgpHs: "hs", dgpDif: "dif", dgpSimN: "simN"};
  if (DGP.sim) { dgpSimStop(); return; }
  if (t.id === "dgpFile") { if (t.files && t.files[0]) dgpImport(t.files[0]); t.value = ""; return; }
  if (t.id === "dgpDice") { DGP.show = t.checked; try { localStorage.setItem(DGP_LS + ":dice", t.checked ? "1" : "0"); } catch (e) {} return; }
  if (m[t.id]) { DGP.setup[m[t.id]] = t.value; if (t.id !== "dgpSimN") { DGP.simRes = null; dgpRender(); } }
}
function dgpClick(ev) {
  const t = ev.target.closest("[data-dgp]"), g = DGP.g;
  if (!t || t.disabled) { if (ev.target.classList.contains("sk-legmod")) { DGP.menu = null; dgpRender(); } return; }
  const k = t.dataset.dgp, set = m => () => { DGP.menu = m; dgpRender(); };
  const A = {
    close: dgpLeave, start: () => { if (!DGP.sim) dgpStart(); }, resume: () => { if (!DGP.sim) dgpResume(); }, simrun: dgpSimRun, simstop: dgpSimStop,
    discard: () => { pcNetDrop(DGP); DGP.saved = null; try { localStorage.removeItem(DGP_LS); } catch (e) {} dgpRender(); },
    menu: () => set(DGP.menu ? null : "main")(), menuback: set("main"), mupd: set("updates"), mleg: set("legend"), mstand: set("stand"), legx: set(null), msurr: set("surr"), ucard: () => { DGP.cardU = t.dataset.u; set("card")(); },
    surryes: () => { DGP.menu = null; if (g && g.phase !== "over") { clearTimeout(DGP.timer); DGP.gen = null; DGP.ask = null; g.over = {w: 1 - dgpMeT(), txt: pcP(g) ? `${pcPN(g, pcMe(g))} gave up the adventure.` : "You gave up the adventure."}; g.phase = "over"; dgpLog(pcQuitT(g) || "You surrender. The AI wins."); dgpSave(); } dgpRender(); },
    fs: () => { DGP.menu = null; pcFull(!document.fullscreenElement); setTimeout(dgpRender, 300); },
    msave: () => { DGP.menu = null; dgpExport(); dgpRender(); }, mload: () => { const f = document.getElementById("dgpFile"); if (f) f.click(); },
    mrules: () => { DGP.menu = null; dgpRender(); openRules(); },
    newgame: () => { pcNetDrop(DGP); clearTimeout(DGP.timer); Object.assign(DGP, {menu: null, g: null, gen: null, ask: null, sel: null, view: null, way: null}); try { localStorage.removeItem(DGP_LS); } catch (e) {} dgpRender(); },
    vreset: () => { DGP.view = null; DGP.az = 0; dgpApplyView(); }, sel: () => dgpSelect(t.dataset.u)
  };
  if (A[k]) { A[k](); return; }
  dgpActK(k, t.dataset);
}
function dgpActK(k, d) {
  const g = DGP.g, a = DGP.ask, u = dgpSelU();
  if (!g || !a) return;
  if (k === "ans" && a.k === "ask" && a.opts[+d.i]) { dgpAnswer(a.opts[+d.i].v); return; }
  if (!dgpMy()) return;
  if (k === "tox" || k === "mx") { Object.assign(DGP, {to: null, tgt: null, mode: null, opt: null}); dgpRender(); return; }
  if (k === "rot" && DGP.to) { DGP.to.f = (DGP.to.f + +d.d + 4) % 4; dgpRender(); return; }
  if (k === "rk" && DGP.to) { DGP.to.t = d.t; dgpRender(); return; }
  if (k === "raise" && DGP.to) { dgpAnswer({...DGP.to}); return; }
  if (k === "card" && g.phase === "ol" && !g.act) { dgpAnswer({k: "card", i: +d.i}); return; }
  if (k === "endturn" && !g.act) { DGP.sel = null; dgpZoomOff(); dgpAnswer({k: "endturn"}); return; }
  if (!dgpMayMe(u)) return;
  if (k === "more") { DGP.more = 1; dgpRender(); return; }
  if (k === "go" && DGP.to) { dgpAnswer({id: u.id, mv: {x: DGP.to.x, y: DGP.to.y, f: DGP.to.f}}); return; }
  if (k === "opt") { DGP.opt = +d.i; dgpRender(); return; }
  if (k === "item") { const T = DGP.tgt; dgpAnswer({id: u.id, it: d.n}); if (T && DGP.ask) { DGP.tgt = T; dgpRender(); } return; }
  if (k === "give") { dgpAnswer({id: u.id, it: d.n, to: d.u}); return; }
  if (k === "feat") { dgpAnswer({id: u.id, feat: 1}); return; }
  if (k === "end") { DGP.sel = null; dgpZoomOff(); dgpAnswer({id: u.id, end: 1}); return; }
  if (k === "spell") { const T = dgpSpellT(u, d.s); if (T.length === 1) dgpAnswer({id: u.id, a: {k: "cast", s: d.s, t: T[0].id}}); else { DGP.mode = {k: "spell", s: d.s, t: DGP_SP[d.s].n, T}; dgpRender(); } return; }
  if (k === "fire" && DGP.tgt) {
    const L = dgpOpts(u, DGP.tgt), q = DGP.opt != null ? L[DGP.opt] : L[0];
    if (!q) return;
    const cmd = {id: u.id, mv: q.mv, a: q.a};
    if (q.key === "slam") { const S = dgpSlamTo({...u, ...(q.mv || {})}, dgpU(q.a.t)); if (S.length > 1) { Object.assign(DGP, {tgt: null, opt: null, mode: {k: "slam", t: "Slam", T: S, cmd}}); dgpRender(); return; } cmd.a = {...q.a, ...S[0]}; }
    dgpAnswer(cmd);
  }
}
pcNetReg("ds", {X: DGP, el: "dgp", open: dgpOpen, resume: dgpResume, render: dgpRender, answer: dgpAnswer, get: () => ({}), solo: 1});
