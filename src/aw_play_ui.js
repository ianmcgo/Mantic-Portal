const AWP_UPDATES = [["v1.194", "All Out War Play: both tutorials from the Quick Start Guide, against an AI group or solo against the Walkers, with Easy, Normal and Hard and a win-rate simulator."], ["v1.205", "Pass and play: two people on one device, with your own names, a pass the device screen and a turn timer from 30 seconds to 1 day."], ["v1.214", "Online play: two people, each on their own device. One makes an invitation, the other answers with a QR code, link or code. No account and no server."]];
const AWP_PH = [["act", "Action"], ["event", "Event"], ["melee", "Melee"], ["end", "End"]];
const awpF = n => (+n).toFixed(2);
const awpBtn = (k, t, d, cls) => `<button class="tbtn${cls ? " " + cls : ""}" data-awp="${k}"${d || ""}>${t}</button>`;
const awpSelU = () => AWP.sel ? awpU(AWP.sel) : null;
const awpMy = () => !!(AWP.g && AWP.ask && AWP.ask.k === "turn" && AWP.g.side === awpMe() && !AWP.auto);
const awpShort = () => innerHeight < 520;
const awpPctS = p => Math.round(p * 100) + "%";
function awpMayAct(u) { const g = AWP.g; if (!awpMy() || !u || u.dead || !awpOwn(u) || u.done) return false; return g.act ? g.act.id === u.id : !awpEng(u).length; }

const AWP_CARC = {blue: ["#2f5f95", "#4f86c4"], green: ["#4a6b3a", "#6f9558"], red: ["#8e2620", "#c04338"], white: ["#b9b6aa", "#e4e1d6"]};
function awpPaint() {
  const g = AWP.g, sig = g.scn + "" + g.ter.length;
  if (AWP.bg && AWP.bgS === sig) return AWP.bg;
  const N = 1200, c = document.createElement("canvas"), x = c.getContext("2d"), R = pcRng(77 + g.scn), S = N / g.W;
  c.width = c.height = N;
  x.fillStyle = g.scn === 1 ? "#6d6a62" : "#4a4b4c"; x.fillRect(0, 0, N, N);
  const blob = (a, b, r, k) => { const q = x.createRadialGradient(a, b, 0, a, b, r); q.addColorStop(0, k); q.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = q; x.fillRect(a - r, b - r, 2 * r, 2 * r); };
  for (let i = 0; i < 46; i++) blob(R() * N, R() * N, 60 + R() * 170, R() < .5 ? "rgba(150,146,134,.16)" : "rgba(14,14,16,.26)");
  if (g.scn === 1) { x.strokeStyle = "rgba(25,24,22,.75)"; x.lineWidth = 4; for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(0, i * N / 5); x.lineTo(N, i * N / 5); x.moveTo(i * N / 5, 0); x.lineTo(i * N / 5, N); x.stroke(); } x.strokeStyle = "rgba(214,176,48,.55)"; x.lineWidth = 14; x.setLineDash([60, 26]); x.strokeRect(N * .055, N * .055, N * .89, N * .89); x.setLineDash([]); }
  else {
    x.fillStyle = "rgba(226,222,206,.42)"; for (let i = 0; i < 10; i++) x.fillRect(N * .03 + i * N * .1, N * .497, N * .055, 8);
    x.strokeStyle = "rgba(224,190,70,.34)"; x.lineWidth = 7; [.235, .765].forEach(k => { x.beginPath(); x.moveTo(0, N * k); x.lineTo(N, N * k); x.stroke(); });
    [0, N].forEach(e => { const y = e ? N - S * 1.15 : 0; x.fillStyle = "#77756d"; x.fillRect(0, y, N, S * 1.15); x.fillStyle = "rgba(20,20,20,.6)"; x.fillRect(0, e ? y - 5 : S * 1.15, N, 5); x.strokeStyle = "rgba(25,25,25,.45)"; x.lineWidth = 2; for (let i = 1; i < 10; i++) { x.beginPath(); x.moveTo(i * N / 10, y); x.lineTo(i * N / 10, y + S * 1.15); x.stroke(); } });
  }
  for (let i = 0; i < 30000; i++) { const v = R() < .55 ? 16 : 150; x.fillStyle = `rgba(${v},${v},${v},${.05 + R() * .13})`; x.fillRect(R() * N, R() * N, 1 + R() * 2, 1 + R() * 2); }
  x.strokeStyle = "rgba(12,12,12,.55)";
  for (let i = 0; i < 18; i++) { let a = R() * N, b = R() * N, t = R() * 7; x.lineWidth = .8 + R() * 2; x.beginPath(); x.moveTo(a, b); for (let k = 0; k < 11; k++) { t += R() * 1.5 - .75; a += Math.cos(t) * 22; b += Math.sin(t) * 22; x.lineTo(a, b); } x.stroke(); }
  for (let i = 0; i < 11; i++) { const a = R() * N, b = R() * N; for (let k = 0; k < 30; k++) { const t = R() * 7, l = Math.pow(R(), 2) * 55; x.fillStyle = `rgba(${84 + R() * 36},10,8,${.3 + R() * .3})`; x.beginPath(); x.arc(a + Math.cos(t) * l, b + Math.sin(t) * l, (1 - l / 60) * 8 * R() + 1, 0, 7); x.fill(); } }
  AWP.bgS = sig;
  return AWP.bg = c.toDataURL("image/jpeg", .86);
}
function awpTerSvg() {
  const g = AWP.g;
  return g.ter.map(t => {
    const l = t.l, w = t.w, X = `transform="translate(${awpF(t.x)} ${awpF(t.y)}) rotate(${t.a})"`;
    if (t.k === "bar") return `<g class="awp-bar" ${X}><rect x="${-l / 2 + .1}" y="${-w / 2 + .14}" width="${l}" height="${w}" class="sh"/><rect x="${-l / 2}" y="${-w / 2}" width="${l}" height="${w}" rx=".08" class="a"/><rect x="${-l / 2}" y="-.2" width="${l}" height=".4" class="b"/>${[-1.2, -.4, .4, 1.2].map(k => `<path d="M${k - .16},.2 L${k + .06},-.2 L${k + .26},-.2 L${k + .04},.2 Z" class="c"/>`).join("")}</g>`;
    const [a, b] = AWP_CARC[t.c] || AWP_CARC.blue, on = g.al.includes(t.i);
    return `<g class="awp-car${on ? " on" : ""}" ${X}><rect x="${-l / 2 + .12}" y="${-w / 2 + .16}" width="${l}" height="${w}" rx=".5" class="sh"/>${[[-.32, -1], [.3, -1], [-.32, 1], [.3, 1]].map(([i, j]) => `<rect x="${awpF(l * i - .35)}" y="${awpF(j * (w / 2 - .06) - .12)}" width=".7" height=".24" rx=".08" fill="#0d0d0e"/>`).join("")}<rect x="${-l / 2}" y="${-w / 2 + .05}" width="${l}" height="${w - .1}" rx=".45" fill="${a}" stroke="#0b0c0d" stroke-width=".07"/><rect x="${awpF(-l * .47)}" y="${awpF(-w * .41)}" width="${awpF(l * .94)}" height="${awpF(w * .82)}" rx=".36" fill="${b}" opacity=".55"/><path d="M${awpF(-l * .24)},${awpF(-w * .38)} L${awpF(-l * .33)},${awpF(-w * .3)} L${awpF(-l * .33)},${awpF(w * .3)} L${awpF(-l * .24)},${awpF(w * .38)} Z M${awpF(l * .16)},${awpF(-w * .38)} L${awpF(l * .28)},${awpF(-w * .3)} L${awpF(l * .28)},${awpF(w * .3)} L${awpF(l * .16)},${awpF(w * .38)} Z" fill="#1c2a33" stroke="#0b0c0d" stroke-width=".04"/><rect x="${awpF(-l * .2)}" y="${awpF(-w * .36)}" width="${awpF(l * .33)}" height="${awpF(w * .72)}" rx=".18" fill="${a}" stroke="rgba(0,0,0,.4)" stroke-width=".04"/>${[-1, 1].map(j => `<rect x="${awpF(l * .47)}" y="${awpF(j * w * .3 - .16)}" width=".12" height=".32" rx=".05" fill="#fff3c4"/><rect x="${awpF(-l * .49)}" y="${awpF(j * w * .3 - .16)}" width=".1" height=".32" rx=".04" fill="#c1281d"/>`).join("")}</g>${on ? `<g class="awp-alm" transform="translate(${awpF(t.x)} ${awpF(t.y)})"><circle r="1.5"/><text y=".28">🚨</text></g>` : ""}`;
  }).join("");
}
function awpCtSvg() { return AWP.g.ct.filter(c => !c.by).map(c => `<g class="awp-ct${c.done ? " dn" : ""}" transform="translate(${awpF(c.x)} ${awpF(c.y)})"><circle r="${AWP_CR}"/><path d="M-.2,-.14 h.4 v.3 h-.4 Z M-.2,-.03 h.4 M0,-.14 v.3" /></g>`).join(""); }
function awpReach(u, mv) {
  const F = awpField(u, mv), key = `R${u.id}|${mv}|${F.x},${F.y}|${AWP.g.n}|${AWP.g.round}|${AWP.g.units.filter(v => !v.dead).length}`, had = AWP.memo.get(key);
  if (had) return had;
  const M = 240, cv = document.createElement("canvas"), N = F.N; cv.width = cv.height = M;
  const x = cv.getContext("2d"), im = x.createImageData(M, M), D = im.data;
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
    const a = i * (N - 1) / (M - 1), b = j * (N - 1) / (M - 1), p = Math.min(N - 2, Math.floor(a)), q = Math.min(N - 2, Math.floor(b)), s = a - p, t = b - q, C = k => Math.min(mv + .4, F.C[k]);
    const c = (C(q * N + p) * (1 - s) + C(q * N + p + 1) * s) * (1 - t) + (C((q + 1) * N + p) * (1 - s) + C((q + 1) * N + p + 1) * s) * t;
    if (c > mv) continue;
    const w = c <= 4, e = Math.abs(c - 4) < .09 || mv - c < .09, k = (j * M + i) * 4;
    D[k] = w ? 110 : 245; D[k + 1] = w ? 235 : 180; D[k + 2] = w ? 140 : 70; D[k + 3] = e ? 215 : w ? 78 : 64;
  }
  x.putImageData(im, 0, 0);
  const url = cv.toDataURL(); AWP.memo.set(key, url);
  return url;
}
function awpUcls(u) {
  const g = AWP.g, c = [];
  if (u.side < 2 && g.phase === "act") { if (g.act && g.act.id === u.id) c.push("act"); else if (u.done || awpEng(u).length) c.push("done"); else if (!g.act && awpMayAct(u)) c.push("todo"); }
  if (u.id === AWP.sel) c.push("sel");
  return c.join(" ");
}
function awpTokSvg(u) {
  const R = u.side === 2 ? .56 : .62, id = `awpc${u.id}`, held = u.side < 2 ? AWP.g.ct.filter(c => c.by === u.id).length : 0, B = [];
  if (u.prone) B.push(["⬇", "k"]); if (u.bit) B.push(["🦷", "k"]); if (u.out) B.push(["∅", "f"]);
  return `<g class="vp-u awp-u s${u.side} ${awpUcls(u)}${u.prone ? " kd" : ""}" data-u="${u.id}" transform="translate(${awpF(u.x)} ${awpF(u.y)})"><circle cx=".07" cy=".1" r="${R}" class="vp-shd"/><clipPath id="${id}"><circle r="${R - .04}"/></clipPath><circle r="${R}" class="vp-disc"/>${u.img ? `<g clip-path="url(#${id})"${u.prone ? ` transform="rotate(90)"` : ""}><image href="${esc(u.img)}" x="${awpF(-R * 1.55)}" y="${awpF(-R * .96)}" width="${awpF(R * 3.1)}" height="${awpF(R * 4.4)}" preserveAspectRatio="xMidYMin meet"/></g>` : `<text class="vp-ini" y=".2" font-size=".55">${esc(u.lb.slice(0, 2))}</text>`}<circle r="${R}" class="vp-ring"/>${u.side < 2 ? `<rect x="-.56" y=".5" width="1.12" height=".17" class="vp-hpb"/><rect x="-.56" y=".5" width="${awpF(1.12 * u.hp / u.mh)}" height=".17" class="vp-hp${u.hp * 3 <= u.mh ? " low" : u.hp < u.mh ? " mid" : ""}"/>` : ""}${held ? `<g transform="translate(-.5 -.48)"><g class="vp-z"><circle r=".25" class="awp-hb"/><text y=".12">${held}</text></g></g>` : ""}${B.map((b, i) => `<g transform="translate(${awpF(.5)} ${awpF(-.5 + i * .46)})"><g class="vp-z"><circle r=".22" class="vp-bd ${b[1]}"/><text y=".11">${b[0]}</text></g></g>`).join("")}</g>`;
}
function awpLabels(K) {
  const g = AWP.g, B = [], f = .42, W = g.W;
  return awpHu().map(u => { const w = u.lb.length * .46 * f + .36, h = f * 1.25, p = pcSpot(B, u.x, u.y - .72, u.y + .55, w * K, h * K, W, W); return `<g class="pc-lb vp-nm s${u.side} ${awpUcls(u)}${u.id === AWP.sel ? " on" : ""}" style="transform:translate(${awpF(p.x)}px,${awpF(p.y)}px) scale(var(--lz,1))"><rect x="${awpF(-w / 2)}" y="${awpF(-h / 2)}" width="${awpF(w)}" height="${awpF(h)}" rx=".13"/><text y="${awpF(f * .35)}" font-size="${f}">${esc(u.lb)}</text></g>`; }).join("");
}
function awpFoeOpts(u, t) {
  const K = awpCan(u), L = [];
  if (!t || t.dead || !awpFoe(u, t)) return L;
  if (K.shoot) { const S = awpShotOK(u, t); if (S) { const o = awpOdds(S.a, S.d, 0), c = [S.L.bar ? `${S.L.bar} barrier` : "", S.L.car ? `${S.L.car} car` : ""].filter(Boolean).join(" and "); L.push({c: {k: "shoot", t: t.id}, t: `🎯 Shoot, ${awpPctS(o.hit)}`, odd: awpPctS(o.hit), x: `${awPoolTxt(S.a)} against ${awPoolTxt(S.d)}${c ? ` (${c} in the way)` : ""}. ${awpPctS(o.hit)} to ${t.side === 2 ? t.prone ? "finish it" : `drop it, ${awpPctS(o.hs)} for a Headshot` : `hurt, ${o.dmg.toFixed(1)} damage on average`}. It makes MAYHEM.${S.mel ? " It is in a melee: on a blank black die the opponent picks who is hit." : ""}`}); } }
  if (K.move) { const p = awpGoTo(u, t, K.move); if (p) { const o = awpOdds(awpAtk(u) || awpDef(u), t.side === 2 ? awpWkDice(1) : awpAtk(t) || awpDef(t), t.side === 2); L.push({c: {k: "move", t: t.id}, t: `${p.c <= 4 ? "Sneak" : "Run"} into contact`, odd: L.length ? L[0].odd : "", x: `${p.c.toFixed(1)}"${p.c > 4 ? ", makes NOISE" : ""}. It ends the activation and they fight in the Melee phase${awpAtk(u) ? ` (about ${awpPctS(o.win)} to win alone)` : ""}.`}); } }
  return L;
}
function awpOverSvg() {
  const g = AWP.g, W = g.W, o = [], a = AWP.ask, u = awpSelU(), ring = (t, c, x) => { o.push(`<circle cx="${awpF(t.x)}" cy="${awpF(t.y)}" r=".8" class="vp-tgt ${c || ""}"/>${x ? `<g transform="translate(${awpF(t.x)} ${awpF(t.y - .86)})"><text class="vp-odd awp-odd">${x}</text></g>` : ""}`); };
  const f = AWP.fx;
  if (f && f.r) o.push(`<circle cx="${awpF(f.x)}" cy="${awpF(f.y)}" r="${f.r}" class="awp-nz ${f.k}"/>`);
  if (f && f.mel) f.mel.map(awpU).filter(awpOn).forEach(t => ring(t, "on"));
  if (f && f.id) { const p = awpU(f.id), q = awpU(f.t); if (p && q) o.push(`<line x1="${awpF(p.x)}" y1="${awpF(p.y)}" x2="${awpF(q.x)}" y2="${awpF(q.y)}" class="vp-fx s${f.s}"/><circle cx="${awpF(q.x)}" cy="${awpF(q.y)}" r=".8" class="pc-hit"/>`); }
  AWP.ways.forEach(w => { if (w.P.length > 1) o.push(`<polyline points="${w.P.map(p => awpF(p[0]) + "," + awpF(p[1])).join(" ")}" class="vp-way awp-way s${w.s}"/>`); });
  if (a && a.k === "ask") { (a.hl || []).map(awpU).filter(awpOn).forEach(t => ring(t, "ok")); (a.cars || []).forEach(i => { const t = awpCarC(i); o.push(`<circle cx="${awpF(t.x)}" cy="${awpF(t.y)}" r="2" class="vp-tgt ok"/>`); }); }
  if (a && a.k === "walk") { if (!AWP.sel) a.L.map(awpU).forEach(t => ring(t, "ok")); else if (u) { ring(u, "ok on"); o.push(`<circle cx="${awpF(u.x)}" cy="${awpF(u.y)}" r="6.5" class="awp-rad"/>`); } }
  if (a && a.k === "enter") { o.push(`<rect x=".5" y=".5" width="${W - 1}" height="${W - 1}" class="awp-edge"/>`); awpHu().forEach(h => o.push(`<circle cx="${awpF(h.x)}" cy="${awpF(h.y)}" r="2.5" class="awp-kz"/>`)); }
  if (awpMy() && u && awpMayAct(u)) {
    const K = awpCan(u);
    if (K.move) o.push(`<image href="${awpReach(u, K.move)}" x="0" y="0" width="${W}" height="${W}" class="vp-rch" preserveAspectRatio="none"/>`);
    awpWk().filter(w => awpElig(w) && awpD(w, AWP.to || u) < 5.5).forEach(w => o.push(`<circle cx="${awpF(w.x)}" cy="${awpF(w.y)}" r="2.5" class="awp-kz"/>`));
    if (!AWP.to) g.units.filter(t => !t.dead && awpFoe(u, t)).forEach(t => { const L = awpFoeOpts(u, t); if (L.length) ring(t, AWP.tgt === t.id ? "on" : "", L[0].odd); });
  }
  if (AWP.to) { const t = AWP.to; if (t.P) o.push(`<polyline points="${t.P.map(p => awpF(p[0]) + "," + awpF(p[1])).join(" ")}" class="vp-way"/>`); o.push(`<circle cx="${awpF(t.x)}" cy="${awpF(t.y)}" r=".5" class="vp-gh"/>`); if (t.w) { const n = awpNear10(t.x, t.y)[0]; if (n) ring(n, "on", "hears it"); } }
  return o.join("");
}
function awpSvg() {
  const g = AWP.g, W = g.W, K = pcLz(document.getElementById("awpSvg"), .42, 13, W), L = g.units.filter(awpOn).sort((a, b) => b.prone - a.prone || (a.id === AWP.sel) - (b.id === AWP.sel) || a.y - b.y);
  return `<svg id="awpSvg" style="--lz:${K.toFixed(3)}" viewBox="${pcVB(AWP, W, W)}" preserveAspectRatio="${pcPar()}" xmlns="http://www.w3.org/2000/svg"><rect x="-.3" y="-.3" width="${W + .6}" height="${W + .6}" class="vp-fr"/><image href="${awpPaint()}" x="0" y="0" width="${W}" height="${W}"/>${awpTerSvg()}${awpCtSvg()}<g class="vp-low">${awpOverSvg()}</g>${L.map(awpTokSvg).join("")}<g id="awpLbs">${awpLabels(AWP.lz = K)}</g></svg>`;
}

function awpFloatSpec() {
  const g = AWP.g, a = AWP.ask, u = awpSelU();
  if (g.phase === "over") { const o = g.over; return {dock: 1, h: `<h4>${o.w < 0 ? "A draw" : pcWinT(g, o.w, g.scn === 1 ? "The Walkers win" : "The AI wins")} <small>${o.v[0]}${g.scn === 2 ? ` – ${o.v[1]}` : ""} supplies</small></h4><p>${esc(pcNar(g, o.txt))}</p>${awpBtn("newgame", "New game", "", "primary")}${awpBtn("close", "Back to the builder")}`}; }
  if (!a || a.card) return null;
  if (a.k === "ask") return {dock: 1, h: `<h4>${esc(a.q)}</h4>${a.opts.map((o, i) => awpBtn("ans", esc(o.t), ` data-i="${i}"`, o.cls || "")).join("")}`};
  if (a.k === "walk") {
    if (AWP.to) return {dock: 1, h: `<h4>${esc(u.lb)} shambles that way</h4>${awpBtn("walk", "✔ Move it", "", "primary")}${awpBtn("tox", "✕")}`};
    return {dock: 1, h: `<h4>Move a Walker <small>${a.n} left</small></h4><p>${u ? "Tap the direction it walks, up to 6\"." : "Tap a ringed Walker, then a direction."}</p>${u ? awpBtn("tox", "✕") : ""}${awpBtn("auto1", "Pick for me")}${a.n > 1 ? awpBtn("autoall", "Do the rest for me") : ""}`};
  }
  if (a.k === "enter") {
    if (AWP.to) return {dock: 1, h: `<h4>A Walker enters here</h4>${awpBtn("enter", "✔ Place it", "", "primary")}${awpBtn("tox", "✕")}`};
    return {dock: 1, h: `<h4>Walkers enter <small>${a.n} left</small></h4><p>Tap near a table edge, outside the red circles.</p>${awpBtn("auto1", "Place for me")}${a.n > 1 ? awpBtn("autoall", "Place the rest for me") : ""}`};
  }
  if (!awpMy()) return null;
  if (!u || !awpMayAct(u)) { const n = awpReady(awpMe()).length; return {dock: 1, h: `<h4>Your activation: pick a Survivor</h4><p>Tap one of yours with a gold ring. ${n} left to act.</p>${awpBtn("skip", "Pass the rest", ` title="None of your other Survivors act this turn"`)}`}; }
  const K = awpCan(u), at = {x: u.x, y: u.y, r: .9};
  if (AWP.to) { const t = AWP.to; return {x: t.x, y: t.y, r: .9, h: `<h4>${t.run ? "Run" : "Sneak"} ${t.c.toFixed(1)}"${t.run ? " <small>NOISE</small>" : ""}</h4>${awpBtn("go", `✔ ${t.run ? "Run" : "Sneak"}`, "", "primary")}${awpBtn("tox", "✕")}`}; }
  if (AWP.tgt) {
    const t = awpU(AWP.tgt), L = awpFoeOpts(u, t), pos = {x: t.x, y: t.y, r: 1, wide: 1};
    if (L.length) return {...pos, h: `<h4>${esc(t.lb)}</h4>${L.map(q => `<p>${esc(q.x)}</p>`).join("")}${L.map((q, i) => awpBtn("foe", q.t, ` data-i="${i}"`, i ? "" : "primary")).join("")}${awpBtn("tox", "✕")}`};
  }
  if (K.panic) return {...at, menu: 1, h: `<h4>${esc(u.lb)} Panics</h4><p>The Threat (${g.threat}) is above ${awpNerve(u)} Nerve.</p>${awpBtn("cmd", "Roll the Panic die", ` data-c="panic"`, "primary")}`};
  const B = [], c = (k, t, cls, d) => B.push(awpBtn("cmd", t, ` data-c="${k}"${d || ""}`, cls)), ct = K.search && awpCtOf(u);
  if (K.stand) c("stand", "⬆ Stand Up", "primary");
  if (K.search) c("search", `📦 ${ct.done ? "Pick up" : "Search"}`, "primary");
  if (K.alarm) c("alarm", "🔕 Shut the alarm off", "primary");
  if (K.reload) c("reload", "🔫 Reload", "primary");
  if (K.calm) c("calm", "✦ Stay Calm!", "", ` title="Roll a blue die and lower the Threat by that much"`);
  if (K.nerve) c("nerve", "✊ Hold Your Nerve", "", ` title="Black die: on a shield the Threat goes down by 1"`);
  if (K.hide) c("hide", "⬇ Hide");
  if (K.noise) c("noise", "🔊 Make NOISE");
  (K.swap || []).slice(0, 4).forEach(s => B.push(awpBtn("cmd", `🎒 ${esc(awpIt(s.q).n)} to ${esc(awpU(s.to).lb)}`, ` data-c="swap" data-t="${s.to}" data-q="${s.q}"`)));
  B.push(awpBtn("cmd", K.A.n ? "■ Done" : "Do nothing", ` data-c="end"`));
  const foe = g.units.some(t => !t.dead && awpFoe(u, t) && awpFoeOpts(u, t).length), how = [K.move ? "tap the map to move" : "", foe ? "tap a ringed enemy" : ""].filter(Boolean).join(", ");
  return {...at, menu: 1, h: `<h4>${esc(u.lb)} <small>${K.left} action${K.left > 1 ? "s" : ""} left</small></h4><p>${how ? awpCap(how) + "." : ""}${u.out && !K.reload ? " Out of ammo." : ""}</p>${B.join("")}`};
}
function awpFloat() {
  const el = document.getElementById("awp"), svg = document.getElementById("awpSvg"), board = el && el.querySelector(".sk-board");
  if (!board || !svg || AWP.meas) return;
  const f = awpFloatSpec(), m = svg.getScreenCTM();
  if (!f || !m) return;
  const d = document.createElement("div");
  d.className = "sk-float" + (f.dock ? " kp-dock" : "") + (f.wide ? " vp-wide" : "");
  d.innerHTML = f.h;
  board.appendChild(d);
  if (f.dock || (pcShort() && f.wide)) {
    if (pcBar(board, d)) return;
    d.classList.add("vp-nop");
    if (pcBar(board, d)) return;
    d.classList.remove("vp-nop");
    if (f.dock) { pcPlace(board, svg, d, f.h); return; }
  }
  if (f.menu && !AWP.more) {
    if (pcBar(board, d)) return;
    d.classList.add("vp-nop");
    if (pcBar(board, d)) return;
    d.classList.remove("vp-nop");
    const pr = f.h.match(/<button[^>]*(?:primary|data-c="end")[^>]*>.*?<\/button>/g) || [];
    d.innerHTML = f.h.replace(/<p>.*?<\/p>/, "").replace(/<\/h4>.*$/, "</h4>") + pr.slice(0, 1).filter(x => !/"end"/.test(x)).join("") + awpBtn("more", "✦ Actions ▴") + pr.filter(x => /"end"/.test(x)).join("");
    if (pcBar(board, d)) return;
    d.innerHTML = f.h;
  }
  const br = board.getBoundingClientRect(), w = d.offsetWidth, h = d.offsetHeight, px = m.a * f.x + m.e - br.left;
  let top = m.d * (f.y + f.r) + m.f - br.top + 6, left = px - w / 2;
  if (top + h > board.clientHeight - 4) top = m.d * (f.y - f.r) + m.f - br.top - h - 6;
  if (top < 2) { top = Math.max(2, Math.min(m.d * f.y + m.f - br.top - h / 2, board.clientHeight - h - 4)); left = px + m.a * f.r + 6; if (left + w > board.clientWidth - 4) left = px - m.a * f.r - w - 6; }
  pcPlace(board, svg, d, f.h, left, top);
}

function awpCardHtml(u) {
  const g = AWP.g, S = (n, v) => `<div>${n}<b>${v}</b></div>`;
  if (u.side === 2) return `<div class="sk-lsu">${pcBig(u.img, 1, "pc-t")}<div><b class="s2">${esc(u.lb)}</b><small>${u.was ? "It was " + esc(u.was) : "Belongs to nobody"}</small></div></div><div class="sk-stats awp-stats">${S("Melee", awPool("R"))}${S("Defense", awPool("R"))}</div><div class="sk-conds">${u.prone ? `<span class="sk-cond bad">Prone</span>` : `<span class="sk-cond">Standing</span>`}</div><p class="kp-sp">Attacks any Survivor within 2" of its base in the Event phase. 1 to 5 Walkers in one melee roll 1, 3, 6, 10 or 15 red dice.</p>`;
  const c = [], C = awChar(u.u);
  if (u.prone) c.push(["Prone", 1]); if (u.bit) c.push(["Bitten", 1]); if (u.out) c.push(["Out of ammo", 1]); if (u.panic) c.push(["Panicking", 1]); if (u.bers) c.push(["Berserk"]); if (awpEng(u).length) c.push(["In a melee", 1]); if (u.done && g.phase === "act") c.push(["Activated"]);
  const n = g.ct.filter(q => q.by === u.id).length;
  if (n) c.push([`${n} supplies`]);
  return `<div class="sk-lsu">${pcBig(u.img, u.side, "pc-t")}<div><b class="s${u.side}">${esc(u.n)}</b><small>${esc(pcOwnT(g, u.side))} · ${esc(u.ty)}</small></div></div>
    <div class="sk-stats awp-stats">${S("Melee", awPool(u.M))}${S("Shoot", awPool(u.S))}${S("Defense", awPool(u.D))}${S("Nerve", esc(awpNerve(u)))}${S("Health", `${u.hp}/${u.mh}`)}</div>
    <div class="sk-conds">${c.map(x => `<span class="sk-cond${x[1] ? " bad" : ""}">${esc(x[0])}</span>`).join("")}</div>
    ${u.eq.map(awpIt).map(q => `<p class="kp-sp"><b>${esc(q.n)}:</b> ${esc(awEqTxt(q))}</p>`).join("")}${C && C.sr ? C.sr.map(([a, t]) => `<p class="kp-sp"><b>${esc(a)}:</b> ${esc(t)}</p>`).join("") : ""}${u.ld && C.ld ? `<p class="kp-sp"><b>${esc(C.ld[0])}:</b> ${esc(C.ld[1])}</p>` : ""}`;
}
function awpRosterHtml() {
  const g = AWP.g;
  return (g.scn === 1 ? [0] : [0, 1]).map(s => { const L = g.units.filter(u => u.side === s); return `<div class="sk-lh">${esc(pcNar(g, s ? "AI group" : "Your group"))} <small>${awpCnt(s)} supplies</small></div><div class="sk-lact">${L.map(u => { const n = g.ct.filter(c => c.by === u.id).length; return `<button class="sk-lu${AWP.sel === u.id ? " on" : ""}${u.done || u.dead ? " fp-dn" : ""}${u.dead ? " vp-dd" : ""}" data-awp="sel" data-u="${u.id}">${pcPic(u.img, s, "pc-t")}<span><b class="s${s}">${esc(u.lb)}</b><small>${u.dead ? "dead" : `Health ${u.hp}/${u.mh}${n ? ` · 📦${n}` : ""}${u.bit ? " · Bitten" : ""}${u.prone ? " · Prone" : ""}`}</small></span></button>`; }).join("")}</div>`; }).join("") + `<div class="sk-lh">Walkers <small>${awpWk().length} on the table, ${awpWk().filter(w => w.prone).length} prone</small></div>`;
}
function awpLeftHtml() {
  const g = AWP.g, u = AWP.tgt && awpU(AWP.tgt) || awpSelU();
  return `<aside class="sk-left"><section class="sk-lb sk-lb1"><div class="sk-lh">Selected model</div>${u ? awpCardHtml(u) : `<p class="sk-muted">Tap a model to see its card.</p>`}</section><section class="sk-lb sk-lb2">${awpRosterHtml()}</section><section class="sk-lb sk-lb3"><div class="sk-lh">Game log</div><ol class="sk-llog">${g.log.slice(-160).reverse().map(l => `<li class="ls${l.s}">${l.r ? `<small>T${l.r}</small> ` : ""}${esc(l.t)}</li>`).join("")}</ol></section></aside>`;
}
function awpLegend() {
  const sw = (c, t, x) => `<li><span class="fp-sw vp-sw" style="background:${c}">${x || ""}</span><span>${t}</span></li>`;
  return `<div class="sk-legmod"><div class="sk-legbox" role="dialog" aria-label="Legend"><div class="sk-leghd"><h4>Legend</h4>${awpBtn("legx", "✕")}</div><div class="sk-legbody"><h5>Models</h5><ul class="vp-leg">${sw("#24476f", pcP(AWP.g) ? pcNar(AWP.g, "Blue is your group, red is the AI's, green are Walkers.") : "Blue is your group, red is the AI's, green are Walkers.")}${sw("#d9b13c", "A gold ring: this Survivor can act now.")}${sw("#7a1b12", "Prone.", "⬇")}${sw("#7a1b12", "Bitten: it may lose 1 health each End phase.", "🦷")}${sw("#a8741c", "Out of ammo.", "∅")}${sw("#7a5a1c", "How many supply counters it carries.", "2")}</ul><h5>Moving</h5><ul class="vp-leg">${sw("#57c072", "Green: Sneak, up to 4\", silent.")}${sw("#e0a93c", "Amber: Run, up to 8\". It makes NOISE and draws the closest Walker.")}${sw("#b3261e", "Red circle: a Walker's Kill Zone. It attacks anyone it touches in the Event phase.")}</ul><h5>Table</h5><ul class="vp-leg">${sw("#d8a640", "Supply counter. On a car, touch the car to search it.", "📦")}${sw("#8a7a5a", "Barrier: 1 more red Defense die for a shot across it.")}${sw("#8e2620", "Car: 1 more white Defense die for a shot across it. Nobody climbs in Play.")}</ul></div></div></div>`;
}
function awpMenuHtml() {
  const g = AWP.g, fs = !!document.fullscreenElement, canFs = !!document.documentElement.requestFullscreen, mi = (k, t, c) => `<button class="sk-mi${c ? " " + c : ""}" role="menuitem" data-awp="${k}">${t}</button>`;
  if (AWP.menu === "surr") return `<div class="sk-menu" role="menu"><p class="sk-muted">Give up this game?</p>${mi("surryes", "🏳 Yes, give up", "exit")}${mi("menuback", "Cancel")}</div>`;
  if (AWP.menu === "updates") return `<div class="sk-menu wide" role="menu">${mi("menuback", "‹ Settings")}<h4>Updates</h4><div class="sk-upd"><ul>${AWP_UPDATES.slice().reverse().map(([v, t]) => `<li><b>${esc(v)}</b> ${esc(t)}</li>`).join("")}</ul></div></div>`;
  if (AWP.menu === "legend") return awpLegend();
  return `<div class="sk-menu" role="menu">${canFs ? mi("fs", fs ? "⤡ Exit full screen" : "⛶ Full screen") : ""}${pcSkipRow(AWP.g)}<label class="sk-mck"><input type="checkbox" id="awpDice3" ${AWP.show ? "checked" : ""}><span>3D dice<small>Off: results appear at once in the log</small></span></label>${mi("msave", "💾 Save match")}${mi("mload", "📂 Load match")}<div class="sk-msec">Info</div>${mi("mleg", "🗺 Legend")}${mi("mrules", "📖 All Out War rules")}${mi("mupd", "🆕 Updates")}${g && g.phase !== "over" ? mi("msurr", "🏳 Surrender") : ""}${mi("newgame", "↺ New game")}${mi("close", "⏏ Exit to builder", "exit")}</div>`;
}
const awpLists = () => awLists.filter(l => awClean(l).units.length);
const awpGet = id => { if (id === "net-foe") return NET.foe; const G = AW_GANGS.find(g => g.id === id); return G ? awGang(G) : awpLists().find(l => l.id === id) || null; };
const awpSolo = () => ({id: "solo", name: "Sandra and Patrick", units: [["patrick", []], ["sandra", []]].map(([u, e], i) => ({id: "solo" + i, u, e})), lead: ""});
function awpSetupHtml() {
  pcNetSet("aw", AWP.setup);
  if (pcPnpWant(AWP.setup)) AWP.setup.scn = "2";
  const S = AWP.setup, P = pcSetG(S, "aw"), sv = AWP.saved, mine = awpLists();
  if (!awpGet(S.p)) { const c = store(true, AW_CUR); S.p = awpGet(c) ? c : "pre-rick"; }
  if (!awpGet(S.o)) S.o = S.p === "pre-derek" ? "pre-rick" : "pre-derek";
  const opt = id => (mine.length ? `<optgroup label="Your groups">${mine.map(l => `<option value="${esc(l.id)}" ${l.id === id ? "selected" : ""}>${esc(l.name)} · ${awPts(l)} pts</option>`).join("")}</optgroup>` : "") + `<optgroup label="Ready-made">${AW_GANGS.map(g => `<option value="${g.id}" ${g.id === id ? "selected" : ""}>${esc(g.name)} · ${awPts(awGang(g))} pts</option>`).join("")}</optgroup>`;
  const solo = String(S.scn) === "1", pl = solo ? awpSolo() : awpGet(S.p), ol = awpGet(S.o), pics = l => l.units.map(m => awSrc(awChar(m.u))), cnt = l => `${awPts(l)} pts · ${l.units.map(m => esc(awChar(m.u).n) + (m.e.length ? ` (${m.e.map(i => esc(AW_EQ[i].n)).join(", ")})` : "")).join(", ")}`;
  const own = [pl, ol].some(l => l.units.some(m => awOwn.some(c => c.id === m.u && ((c.sr || []).length || c.ld))));
  const notes = `<ul class="sk-end"><li>These are the Quick Start Guide's rules, with Panic, Hide, Bitten and the other parts of its turn sheet. The full rulebook is not in the app yet.</li><li>Guessed because the guide does not say: which Threat each Nerve panics at (Low from 9, Medium from 14, High at 18), a Kill Zone of 2" from the base, how many of each Event and Supply card the decks hold, and the sixth face of the Panic die.</li><li>Left out: climbing on cars, the bonus for defending across a barrier, Bandages, Amputate, Dual Wield and Reliable, whose text is not in the guide.</li><li>At most 12 Walkers can enter play, the number in the starter set.</li>${own ? "<li>Rules text on your own Survivors is not used, only their dice, Nerve and health.</li>" : ""}</ul>`;
  return `<div class="sk-setup">${pcHero(verName("aw"), "Play", "Grab the supplies before the Threat boils over. The Walkers do not care whose side you are on.")}
    ${sv ? `<div class="sk-resume"><b>Game in progress</b>: ${esc(sv.names[0])} against ${esc(sv.names[1])}, turn ${sv.round}. ${awpBtn("resume", "Resume", "", "primary")} ${awpBtn("discard", "Discard")}</div>` : ""}
    ${pcMode(S, awpRender, "", "aw")}
    ${solo ? pcVs(pcArmy(0, "Your Survivors", "<b>Sandra and Patrick</b>", cnt(pl), pics(pl), true), pcArmy(1, "Against", "<b>The Walkers</b>", "Three to begin with, and more every turn", AW.walkers.slice(0, 6), true)) : pcVs(pcArmy(0, pcNar(P, "Your group"), `<select id="awpP">${opt(S.p)}</select>`, cnt(pl), pics(pl), true), pcArmy(1, pcNar(P, "AI group"), `<select id="awpO">${opt(S.o)}</select>`, cnt(ol), pics(ol), true))}
    <div class="sk-pick"><label>Game<select id="awpScn">${[[2, "Surviving on Your Own: two groups"], [1, "Learning to Survive: solo, a short first game"]].map(([k, t]) => `<option value="${k}" ${String(S.scn || 2) === String(k) ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></label>
      ${solo || P.pnp ? "" : `<label>AI skill<select id="awpDif">${Object.keys(SK_DIF).map(k => `<option value="${k}" ${(S.dif || "n") === k ? "selected" : ""}>${SK_DIF[k][0]}: ${SK_DIF[k][2]}</option>`).join("")}</select></label>`}</div>
    <p class="sk-muted">${solo ? "Two Survivors, three supply counters and a warehouse full of Walkers. You win when you hold all three counters at the end of a turn." : "Nine supply counters lie between cars and barriers. When the Threat reaches 18, the group with the most counters wins. A group that is wiped out loses."}</p>
    ${!solo && Math.abs(awPts(pl) - awPts(ol)) > 25 ? `<p class="sk-warnline">These groups are not the same size (${awPts(pl)} and ${awPts(ol)} points).</p>` : ""}
    <div class="pc-go">${awpBtn("start", "Start the game", "", "primary sk-big")}${awpBtn("mload", "📂 Load a saved match")}${awpBtn("close", "Back to the builder")}</div>
    ${pcSec("awnote", "Notes on the rules used", notes)}${solo || P.pnp ? "" : pcSec("awsim", "Win-rate simulator", awpSimSetup(), !!AWP.sim)}${pcSec("awupd", "Updates", `<ul class="sk-end">${AWP_UPDATES.slice().reverse().map(([v, t]) => `<li><b>${esc(v)}</b> ${esc(t)}</li>`).join("")}</ul>`)}</div>`;
}
function awpNotesHtml() {
  const L = AWP.notes.filter(n => Date.now() - n.at < 4300).slice(awpShort() ? -2 : -4);
  AWP.notes = L;
  return L.length ? `<div class="sk-notes">${L.map(n => `<div class="sk-note ${n.i === "💀" ? "d" : "p"} s${n.s}" style="animation-delay:-${Date.now() - n.at}ms"><span class="sk-note-i">${n.i}</span>${esc(n.t)}</div>`).join("")}</div>` : "";
}
function awpEvModal() {
  const a = AWP.ask;
  if (!a || !a.card || AWP.menu) return "";
  const E = AW.ev.find(e => e.id === a.id);
  return `<div class="sk-legmod awp-evm"><div class="awp-evb" role="dialog" aria-label="Event card">${awEvCard(E)}<p class="awp-now">Threat ${AWP.g.threat}, ${AW_BANDS[AWP.g.threat > 17 ? 4 : awBand(AWP.g.threat)][0]}: <b>${esc(a.t)}</b></p>${awpBtn("ans", "OK", ` data-i="0"`, "primary sk-big")}</div></div>`;
}
function awpRender() {
  const el = document.getElementById("awp");
  if (!el || !el.classList.contains("open") || AWP.nosave || AWP.fast) return;
  pcPnpOn(AWP.g, el, AWP); PNP.save = awpSave;
  const g = AWP.g, keep = [".sk-lb1", ".sk-lb2", ".sk-panel"].map(s => { const e = el.querySelector(s); return e ? e.scrollTop : 0; }), sig = AWP.sel + "|" + AWP.tgt;
  const rot = `<div class="sk-rot"><div><div class="sk-rot-i">📱↻</div><b>Turn your phone sideways</b><p>The game only works in landscape.</p>${awpBtn("close", "⏏ Exit to builder")}</div></div>`;
  const b = g ? g.threat > 17 ? 4 : awBand(g.threat) : 0;
  const top = g ? `<div class="sk-tbar"><b class="sk-tname">🧟 <i class="s0">${esc(g.names[0])}</i> <span>vs</span> <i class="s1">${esc(g.names[1])}</i></b><span class="sk-tvp">📦 <i class="s0">${awpCnt(0)}</i>${g.scn === 2 ? ` – <i class="s1">${awpCnt(1)}</i>` : " of 3"}</span><span class="sk-tsp"></span>${pcMeasBtn(AWP)}<button class="tbtn${AWP.menu ? " on" : ""}" data-awp="menu" aria-haspopup="menu" aria-expanded="${AWP.menu ? "true" : "false"}">⚙ Settings ▾</button></div>` : "";
  const bot = g ? `<div class="sk-bbar"><span class="awp-thr b${b}" title="Threat Tracker: ${AW_BANDS[b][0]}">Threat <b>${g.threat}</b><small>${AW_BANDS[b][0]}</small></span><span class="sk-bround">${g.phase === "over" ? "Game over" : `Turn ${g.round || 1}`}</span>${g.phase === "over" ? "" : pcTrack(AWP_PH, g.phase === "new" || g.phase === "start" ? "act" : g.phase)}${g.phase === "act" ? `<span class="sk-bturn s${g.side}">${esc(pcNar(g, g.side ? "AI acts" : "You act"))}</span>` : ""}<span class="sk-tsp"></span>${g.scn === 2 ? `<span class="awp-ini s${g.ini}">Initiative: ${esc(pcNar(g, g.ini ? "AI" : "you"))}</span>` : ""}<button class="tbtn sk-vreset" data-awp="vreset" ${AWP.view ? "" : "hidden"} title="Show the whole table">⟲ Whole table</button></div>` : "";
  el.innerHTML = `<input type="file" id="awpFile" accept=".json,application/json" hidden>` + (g ? `<div class="sk-game">${top}<div class="sk-body">${awpLeftHtml()}<div class="sk-board">${awpSvg()}${awpNotesHtml()}</div></div>${bot}${awpEvModal()}${AWP.menu ? awpMenuHtml() : ""}</div>` : `<div class="sk-body setup"><div class="sk-panel">${awpSetupHtml()}</div></div>`) + rot;
  awpLeftFit();
  [".sk-lb1", ".sk-lb2", ".sk-panel"].forEach((s, i) => { const e = el.querySelector(s); if (e && keep[i] && (i || AWP.lsig === sig)) e.scrollTop = keep[i]; });
  AWP.lsig = sig;
  const svg = el.querySelector("#awpSvg");
  if (svg) {
    svg.addEventListener("click", awpBoardClick);
    pcZoomBind(svg, AWP, {W: g.W, H: g.W, zoom: awpZoomAt, pick: awpDragPick, dragMove: awpDragMove, dragEnd: awpDragEnd, apply: awpApplyView});
    pcMeas(svg, AWP, {W: g.W, H: g.W, units: () => AWP.g.units.filter(awpOn), shape: u => ({c: [[u.x, u.y, .5]]}), name: u => u.lb, render: awpRender});
    awpLzSet(svg);
    awpFloat();
  }
}
function awpLzSet(svg) {
  const k = pcLz(svg, .42, 13, AWP.g.W), l = document.getElementById("awpLbs");
  svg.style.setProperty("--lz", k);
  if (l && Math.abs(k / AWP.lz - 1) > .08) l.innerHTML = awpLabels(AWP.lz = k);
}
function awpLeftFit() {
  const b = document.querySelector("#awp .sk-game .sk-body");
  if (!b) return;
  const W = b.clientWidth, H = b.clientHeight, small = H < 520;
  b.style.setProperty("--skl", Math.round(Math.max(small ? 170 : 240, Math.min(small ? 280 : 400, pcRoom(W, H)))) + "px");
}
function awpApplyView() {
  if (AWP.vRaf) return;
  AWP.vRaf = requestAnimationFrame(() => {
    AWP.vRaf = 0;
    const svg = document.getElementById("awpSvg");
    if (!svg || !AWP.g) return;
    svg.setAttribute("viewBox", pcVB(AWP, AWP.g.W, AWP.g.W));
    awpLzSet(svg);
    document.querySelectorAll("#awp .sk-float").forEach(x => x.remove());
    const r = document.querySelector("#awp .sk-vreset");
    if (r) r.hidden = !AWP.view;
    awpFloat();
  });
}
function awpZoomAt(cx, cy, f) { AWP.az = 0; if (pcZoomAt(AWP, document.getElementById("awpSvg"), AWP.g.W, AWP.g.W, cx, cy, f)) awpApplyView(); }
function awpAutoZoom(u) {
  const W = AWP.g.W;
  if (!awpShort() || !u || W < 15 || (AWP.view && !AWP.az)) return;
  AWP.view = pcClamp({x: u.x - 6.75, y: u.y - 6.75, w: 13.5, h: 13.5}, W, W); AWP.az = 1;
}
function awpZoomOff() { if (AWP.az) { AWP.view = null; AWP.az = 0; } }
function awpPt(ev) {
  const svg = document.getElementById("awpSvg"), m = svg && svg.getScreenCTM();
  if (!m) return null;
  const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
  const q = p.matrixTransform(m.inverse());
  return {x: q.x, y: q.y, k: 1 / m.a};
}
function awpHitU(p) { let b = null; AWP.g.units.filter(awpOn).forEach(u => { const d = Math.hypot(p.x - u.x, p.y - u.y) - .6; if (d < 3 * p.k && (!b || d < b.d)) b = {u, d}; }); return b && b.u; }
function awpTryTo(u, x, y) {
  const K = awpCan(u), g = AWP.g;
  if (!K.move) return null;
  const F = awpField(u, K.move), c0 = g.ct.find(c => !c.by && Math.hypot(c.x - x, c.y - y) < .6), s = c0 && awpGoCt(u, c0, K.move);
  if (s) { x = s.x; y = s.y; }
  let b = null;
  for (let r = 0; r <= 1.3 && !b; r += .1) for (let i = 0; i < (r ? 16 : 1); i++) { const p = x + Math.cos(i * Math.PI / 8) * r, q = y + Math.sin(i * Math.PI / 8) * r; if (!awpFree(p, q, [u.id])) continue; const c = awpCost(F, p, q); if (c <= K.move && (!b || c < b.c)) b = {x: p, y: q, c}; }
  if (!b) return null;
  return {...b, run: b.c > 4.001, w: b.c > 4.001, P: awpPath(F, b.x, b.y)};
}
function awpDragPick(ev) { const p = awpPt(ev), u = p && awpHitU(p); return u && awpMayAct(u) && awpCan(u).move ? u : null; }
function awpDragMove(svg, ev) {
  const D = AWP.drag;
  if (!D.moved && Math.hypot(ev.clientX - D.x, ev.clientY - D.y) < 8) return;
  const p = awpPt(ev), u = awpU(D.id);
  if (!p || !u) return;
  if (!D.moved) { D.moved = true; AWP.sel = u.id; document.querySelectorAll("#awp .sk-float").forEach(x => x.remove()); D.g = awpReach(u, awpCan(u).move); }
  let G = document.getElementById("awpDrag");
  if (!G) { G = document.createElementNS("http://www.w3.org/2000/svg", "g"); G.id = "awpDrag"; svg.appendChild(G); }
  const h = awpHitU(p), t = h && awpFoe(u, h) ? h : null, W = AWP.g.W;
  D.t = t && awpFoeOpts(u, t).length ? t.id : null;
  D.to = D.t ? null : awpTryTo(u, p.x, p.y);
  const s = D.to;
  G.innerHTML = `<image href="${D.g}" x="0" y="0" width="${W}" height="${W}" preserveAspectRatio="none" opacity=".7"/>${s ? `<circle cx="${awpF(s.x)}" cy="${awpF(s.y)}" r=".5" class="vp-gh"/><text x="${awpF(s.x)}" y="${awpF(s.y - .8)}" class="awp-dt">${s.run ? "Run" : "Sneak"} ${s.c.toFixed(1)}"</text>` : `<circle cx="${awpF(p.x)}" cy="${awpF(p.y)}" r=".5" class="vp-gh${D.t ? "" : " no"}"/>`}`;
}
function awpDragEnd(svg, ok) {
  const D = AWP.drag;
  AWP.drag = null;
  if (!D || !D.moved) return;
  AWP.dragT = Date.now();
  if (ok) { AWP.sel = D.id; AWP.to = D.to || null; AWP.tgt = D.t || null; }
  awpRender();
}
function awpBoardClick(ev) {
  if (Date.now() - AWP.dragT < 350 || AWP.meas) return;
  const g = AWP.g, p = awpPt(ev), a = AWP.ask;
  if (!p) return;
  if (AWP.menu) { AWP.menu = null; awpRender(); return; }
  if (AWP.more) { AWP.more = 0; awpRender(); return; }
  const h = awpHitU(p);
  if (a && a.k === "ask") {
    if (h) { const i = a.opts.findIndex(o => o.v === h.id); if (i >= 0) { awpAnswer(h.id); return; } if (a.hl && a.hl.includes(h.id) && a.opts[0].v === "") { awpAnswer(h.id); return; } }
    if (a.cars) { const c = a.cars.find(i => awpPD(p.x, p.y, awpCarC(i).p) < .3); if (c != null) { awpAnswer(c); return; } }
    if (h && !a.card) { AWP.sel = h.id; awpRender(); }
    return;
  }
  if (a && a.k === "walk") {
    const w = awpSelU();
    if (h && a.L.includes(h.id) && (!w || h !== w) && !(w && AWP.to)) { AWP.sel = h.id; AWP.to = null; awpRender(); return; }
    if (w && a.L.includes(w.id)) {
      const d = Math.hypot(p.x - w.x, p.y - w.y);
      if (d < .3) return;
      const x = w.x + (p.x - w.x) / d * 6, y = w.y + (p.y - w.y) / d * 6, f = AWP.fast, sx = w.x, sy = w.y;
      AWP.fast = true; awpShamble(w, x, y, 6); AWP.fast = f;
      AWP.to = {x: w.x, y: w.y, dx: x, dy: y, P: [[sx, sy], [w.x, w.y]]}; w.x = sx; w.y = sy;
      awpRender();
    }
    return;
  }
  if (a && a.k === "enter") {
    const W = g.W, C = [[p.x, .5, p.y], [p.x, W - .5, W - p.y], [.5, p.y, p.x], [W - .5, p.y, W - p.x]].sort((q, r) => q[2] - r[2])[0], cl = v => Math.max(.5, Math.min(W - .5, v));
    let b = null;
    for (let r = 0; r < 3 && !b; r += .2) for (const s of [1, -1]) { const e = C[0] === .5 || C[0] === W - .5, x = e ? C[0] : cl(C[0] + s * r), y = e ? cl(C[1] + s * r) : C[1]; if (!b && awpEdgeOK(x, y)) b = {x, y}; }
    if (b) AWP.to = b; else toast("A Walker cannot enter there: it is in a Kill Zone or there is no room.");
    awpRender(); return;
  }
  if (awpMy()) {
    const u = awpSelU();
    if (u && awpMayAct(u) && !awpCan(u).panic) {
      if (h && awpFoe(u, h)) { AWP.to = null; if (awpFoeOpts(u, h).length) AWP.tgt = h.id; else { AWP.tgt = null; toast(`${u.lb} cannot reach or shoot ${h.lb} from here.`); } awpRender(); return; }
      if (!h || h === u) {
        if (h === u && !AWP.to && !AWP.tgt) return;
        const t = h ? null : awpTryTo(u, p.x, p.y);
        AWP.tgt = null; AWP.to = t;
        if (t || g.act) { awpRender(); return; }
      }
    }
  }
  if (h) { awpSelect(h.id); return; }
  if (g.act) return;
  Object.assign(AWP, {sel: null, to: null, tgt: null});
  awpZoomOff(); awpRender();
}
function awpSelect(id) { const u = awpU(id); if (AWP.g.act && awpMy() && id !== AWP.g.act.id) { AWP.tgt = null; AWP.to = null; if (awpFoe(u, awpU(AWP.g.act.id))) return; toast(`${awpU(AWP.g.act.id).lb} is still acting. Press Done first.`); return; } Object.assign(AWP, {more: 0, sel: id, to: null, tgt: null}); if (awpMayAct(u)) awpAutoZoom(u); awpRender(); }
function awpOpen() {
  let el = document.getElementById("awp");
  if (!el) {
    el = document.createElement("div");
    el.id = "awp"; el.className = "sk kp vp awp";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "The Walking Dead: All Out War, play");
    document.body.appendChild(el);
    el.addEventListener("click", awpClick);
    el.addEventListener("change", awpChange);
  }
  if (!AWP.g) { const s = awpLoadSaved(); if (s && s.phase !== "over") AWP.saved = s; }
  el.classList.add("open");
  document.body.classList.add("sk-on");
  try { localStorage.setItem(AWP_LS + ":open", "1"); } catch (e) {}
  if (matchMedia("(pointer:coarse)").matches) pcFull(true);
  if (!AWP.fsL) { AWP.fsL = true; const f = () => { const e = document.getElementById("awp"); if (e && e.classList.contains("open") && AWP.g) awpRender(); }; document.addEventListener("fullscreenchange", f); window.addEventListener("resize", f); }
  awpRender();
  if (AWP.g && !AWP.ask && !AWP.wait && AWP.g.phase !== "over") awpGo();
}
const awpSimSetup = () => `<p class="sk-muted">The AI plays both groups against each other at the skill picked above. They swap sides every game.</p>
    <div class="sk-pick"><label>Games<select id="awpSimN" ${AWP.sim ? "disabled" : ""}>${[10, 20, 50, 100].map(n => `<option value="${n}" ${(+AWP.setup.simN || 20) === n ? "selected" : ""}>${n}</option>`).join("")}</select></label></div>
    <p>${AWP.sim ? awpBtn("simstop", "■ Stop") : awpBtn("simrun", "▶ Run simulation")}</p><div id="awpSimOut">${awpSimHtml()}</div>`;
function awpSimRun() {
  const S = AWP.setup, pl = awpGet(S.p), ol = awpGet(S.o);
  if (!pl || !ol || AWP.sim) return;
  AWP.sim = {n: +S.simN || 20, i: 0, r: [0, 0, 0], pts: [0, 0], lost: [0, 0], kl: [0, 0], rd: 0, names: [pl.name, ol.name], pl, ol, dif: SK_DIF[S.dif] ? S.dif : "n", t0: Date.now()};
  Object.assign(AWP, {simRes: null, g: null, gen: null, pend: null, ask: null});
  awpRender();
  Object.assign(AWP, {auto: true, fast: true, nosave: true});
  AWP.sim.tm = setTimeout(awpSimNext, 30);
}
function awpSimNext() {
  const m = AWP.sim;
  if (!m) return;
  if (m.i >= m.n) { awpSimStop(); return; }
  const sw = m.i % 2;
  if (!AWP.gen) { awpNew(sw ? m.ol : m.pl, sw ? m.pl : m.ol, {dif: m.dif, scn: 2}); AWP.g.err = [SK_DIF[m.dif][1], SK_DIF[m.dif][1]]; AWP.gen = awpMain(); AWP.pend = null; }
  awpPump(60);
  const g = AWP.g;
  if (!AWP.gen) {
    const w = g.over.w;
    if (w < 0) m.r[2]++; else m.r[w ^ sw]++;
    [0, 1].forEach(s => { m.pts[s ^ sw] += g.over.v[s]; m.lost[s ^ sw] += g.lost[s]; m.kl[s ^ sw] += g.kills[s]; });
    m.rd += g.round; m.i++; AWP.g = null;
    awpSimUI();
  }
  m.tm = setTimeout(awpSimNext, 0);
}
function awpSimStop() {
  const m = AWP.sim;
  if (!m) return;
  clearTimeout(m.tm);
  Object.assign(AWP, {auto: false, fast: false, nosave: false, g: null, gen: null, pend: null, ask: null, sim: null, simRes: m});
  awpRender();
}
function awpSimHtml() {
  const m = AWP.sim || AWP.simRes;
  if (!m) return "";
  const n = m.i, pc = x => n ? Math.round(x * 100 / n) : 0, av = x => (Math.round(x * 10 / n) / 10).toString();
  const head = AWP.sim ? `<p><b>Playing game ${Math.min(n + 1, m.n)} of ${m.n}…</b> <small>${Math.round((Date.now() - m.t0) / 1000)}s</small></p>` : `<p><b>${n} game${n === 1 ? "" : "s"} played</b>${n < m.n ? " (stopped early)" : ""} <small>${esc(SK_DIF[m.dif][0])} AI</small></p>`;
  if (!n) return head;
  return `${head}<div class="fp-simres vp-simres"><span><b class="s0">${esc(m.names[0])}</b> won ${m.r[0]} (${pc(m.r[0])}%)</span><span><b class="s1">${esc(m.names[1])}</b> won ${m.r[1]} (${pc(m.r[1])}%)</span><span>Draws ${m.r[2]} (${pc(m.r[2])}%)</span></div><p class="sk-muted">Average supplies ${av(m.pts[0])} to ${av(m.pts[1])} over ${av(m.rd)} turns. Survivors lost per game: ${av(m.lost[0])} and ${av(m.lost[1])}. Walkers put down: ${av(m.kl[0])} and ${av(m.kl[1])}.</p>`;
}
function awpSimUI() { const e = document.getElementById("awpSimOut"); if (e) e.innerHTML = awpSimHtml(); }
function awpLeave() {
  pcPnpOn(null);
  awpSimStop();
  clearTimeout(AWP.timer);
  AWP.gen = null; AWP.ask = null;
  if (AWP.g) { const s = awpLoadSaved(); if (s) AWP.g = null; }
  const el = document.getElementById("awp");
  if (el) el.classList.remove("open");
  document.body.classList.remove("sk-on");
  try { localStorage.removeItem(AWP_LS + ":open"); } catch (e) {}
  pcFull(false);
}
function awpResume() {
  if (!AWP.saved) return;
  if (pcNetResume(AWP)) return;
  Object.assign(AWP, {g: AWP.saved, saved: null, view: null, az: 0, ask: null, rq: [], notes: [], sel: null, to: null, tgt: null, fx: null, ways: []});
  AWP.memo.clear();
  if (AWP.g.phase === "over") { awpRender(); return; }
  awpGo();
}
window.addEventListener("load", () => {
  let re = false;
  try { re = localStorage.getItem(AWP_LS + ":open") === "1"; } catch (e) {}
  if (!re || typeof game === "undefined" || game !== "aw") return;
  setTimeout(() => { try { awpOpen(); if (AWP.saved) awpResume(); } catch (e) {} }, 60);
});
function awpStart() {
  const S = AWP.setup, solo = String(S.scn) === "1", pl = solo ? awpSolo() : awpGet(S.p), ol = solo ? awpSolo() : awpGet(S.o);
  if (!pl || !ol) return;
  AWP.saved = null;
  awpNew(pl, ol, {dif: SK_DIF[S.dif] ? S.dif : "n", scn: solo ? 1 : 2, pnp: solo ? null : pcPnpNew(S)});
  if (pcNetStart(AWP)) return;
  awpGo();
}
function awpExport() {
  const g = AWP.g && AWP.g.phase === "over" ? AWP.g : awpLoadSaved() || AWP.g, a = document.createElement("a");
  if (!g) return;
  a.href = URL.createObjectURL(new Blob([JSON.stringify({kind: "aw-play", g})], {type: "application/json"}));
  a.download = `all-out-war-${g.names.join("-vs-").replace(/[^\w-]+/g, "_").slice(0, 60)}-turn${g.round}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function awpImport(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result), g = d && d.kind === "aw-play" ? d.g : null;
      if (!g || g.v !== 1 || !g.units) throw new Error("bad");
      clearTimeout(AWP.timer);
      pcNetDrop(AWP); AWP.saved = g; AWP.menu = null; awpResume(); toast("Match loaded");
    } catch (e) { toast("That file is not a saved All Out War match"); }
  };
  r.readAsText(file);
}
function awpChange(ev) {
  const t = ev.target, m = {awpP: "p", awpO: "o", awpScn: "scn", awpDif: "dif", awpSimN: "simN"};
  if (t.id === "awpFile") { if (t.files && t.files[0]) { awpSimStop(); awpImport(t.files[0]); } t.value = ""; return; }
  if (AWP.sim) { awpSimStop(); return; }
  if (t.id === "awpDice3") { AWP.show = t.checked; try { localStorage.setItem(AWP_LS + ":dice", t.checked ? "1" : "0"); } catch (e) {} return; }
  if (m[t.id]) { AWP.setup[m[t.id]] = t.value; if (t.id === "awpScn" && t.value === "1" && !NET.up) pcModeAi(AWP.setup); if (t.id !== "awpSimN") { AWP.simRes = null; awpRender(); } }
}
function awpClick(ev) {
  const t = ev.target.closest("[data-awp]"), g = AWP.g;
  if (!t || t.disabled) { if (ev.target.classList.contains("sk-legmod") && AWP.menu) { AWP.menu = null; awpRender(); } return; }
  const k = t.dataset.awp, set = m => () => { AWP.menu = m; awpRender(); };
  const A = {
    close: awpLeave, start: () => { if (!AWP.sim) awpStart(); }, resume: () => { if (!AWP.sim) awpResume(); }, simrun: awpSimRun, simstop: awpSimStop,
    discard: () => { pcNetDrop(AWP); AWP.saved = null; try { localStorage.removeItem(AWP_LS); } catch (e) {} awpRender(); },
    menu: () => set(AWP.menu ? null : "main")(), menuback: set("main"), mupd: set("updates"), mleg: set("legend"), legx: set(null), msurr: set("surr"),
    surryes: () => { AWP.menu = null; if (g && g.phase !== "over") { clearTimeout(AWP.timer); AWP.gen = null; AWP.ask = null; AWP.rq = []; awpOver(1 - awpMe(), pcQuitT(g) || "You gave up."); awpSave(); } awpRender(); },
    fs: () => { AWP.menu = null; pcFull(!document.fullscreenElement); setTimeout(awpRender, 300); },
    msave: () => { AWP.menu = null; awpExport(); awpRender(); }, mload: () => { const f = document.getElementById("awpFile"); if (f) f.click(); },
    mrules: () => { AWP.menu = null; awpRender(); openRules(); },
    newgame: () => { pcNetDrop(AWP); clearTimeout(AWP.timer); Object.assign(AWP, {menu: null, g: null, gen: null, ask: null, sel: null, view: null, ways: [], rq: [], fx: null}); try { localStorage.removeItem(AWP_LS); } catch (e) {} awpRender(); },
    vreset: () => { AWP.view = null; AWP.az = 0; awpApplyView(); }, sel: () => awpSelect(t.dataset.u)
  };
  if (A[k]) { A[k](); return; }
  awpActK(k, t.dataset);
}
function awpActK(k, d) {
  const g = AWP.g, a = AWP.ask, u = awpSelU();
  if (!g || !a) return;
  if (k === "ans" && a.k === "ask" && a.opts[+d.i]) { awpAnswer(a.opts[+d.i].v); return; }
  if (k === "tox") { if (a.k === "walk" && !AWP.to) AWP.sel = null; AWP.to = null; AWP.tgt = null; awpRender(); return; }
  if (k === "auto1" && a.ai) { awpAnswer(a.ai()); return; }
  if (k === "autoall") { awpAnswer({all: 1}); return; }
  if (k === "walk" && a.k === "walk" && AWP.to && u) { awpAnswer({id: u.id, x: AWP.to.dx, y: AWP.to.dy}); return; }
  if (k === "enter" && a.k === "enter" && AWP.to) { awpAnswer({x: AWP.to.x, y: AWP.to.y}); return; }
  if (!awpMy()) return;
  if (k === "skip" && !g.act) { AWP.sel = null; awpZoomOff(); awpAnswer({k: "skip"}); return; }
  if (!awpMayAct(u)) return;
  if (k === "more") { AWP.more = 1; awpRender(); return; }
  if (k === "go" && AWP.to) { awpAnswer({k: "move", id: u.id, x: AWP.to.x, y: AWP.to.y, run: AWP.to.run}); return; }
  if (k === "foe" && AWP.tgt) { const q = awpFoeOpts(u, awpU(AWP.tgt))[+d.i]; if (q) awpAnswer({...q.c, id: u.id}); return; }
  if (k === "cmd") awpAnswer({k: d.c, id: u.id, t: d.t, q: d.q});
}
pcNetReg("aw", {X: AWP, el: "awp", open: awpOpen, resume: awpResume, render: awpRender, answer: awpAnswer, get: () => { const l = awpGet(AWP.setup.p); return l && {...l, oc: awOwnOf(l)}; }});
