const bpF = n => (+n).toFixed(2);
const bpBtn = (k, t, d, cls) => `<button class="tbtn${cls ? " " + cls : ""}" data-bp="${k}"${d || ""}>${t}</button>`;
const BP_UPDATES = [["v1.199", "DreadBall Play AI: all 30 teams or your own from the builder, the full 14 Rushes with Sudden Death, Fouls, Fan Checks, cards, Run Interference, Easy, Normal and Hard, and a win-rate simulator."], ["v1.206", "Pass and play: two people on one device, with your own names, a pass the device screen and a turn timer from 30 seconds to 1 day."], ["v1.215", "Online play: two people, each on their own device. One makes an invitation, the other answers with a QR code, link or code. No account and no server."]];
const bpSel = () => BP.sel ? bpU(BP.sel) : null;
const bpMy = () => !!(BP.g && BP.ask && BP.ask.k === "turn" && BP.ask.side === bpMe() && !BP.auto);
const bpMayAct = u => !!(bpMy() && u && u.side === bpMe() && bpKinds(u).length);
const bpShort = () => innerHeight < 520;
const bpHexP = (i, k) => { const q = BP_C[i], R = 1.1547 * k; return [[0, -R], [k, -R / 2], [k, R / 2], [0, R], [-k, R / 2], [-k, -R / 2]].map(p => `${bpF(q.x + p[0])},${bpF(q.y + p[1])}`).join(" "); };
const bpPl = P => P.map(h => `${bpF(BP_C[h].x)},${bpF(BP_C[h].y)}`).join(" ");
const BP_CL = {"": "f", m: "m", z1: "z1", k1: "k1", b1: "z1 b", z3: "z3", k3: "k3", b3: "z3 b", e: "e", r: "r"};
let BP_FLOOR = "";
function bpFloor() {
  const g = BP.g, key = g.home;
  if (BP.flK === key) return BP_FLOOR;
  const T = {k1: "1", b1: "2", k3: "3", b3: "4", e: "IN"}, out = [];
  out.push(`<defs><radialGradient id="bpGl" gradientUnits="userSpaceOnUse" cx="23.5" cy="10.5" r="25"><stop offset="0" stop-color="#2c5a68"/><stop offset=".6" stop-color="#183742"/><stop offset="1" stop-color="#0c1d25"/></radialGradient><linearGradient id="bpWl" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#8b99a8"/><stop offset=".5" stop-color="#3d4854"/><stop offset="1" stop-color="#8b99a8"/></linearGradient><radialGradient id="bpBall" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff3cf"/><stop offset=".4" stop-color="#ff9a2e"/><stop offset="1" stop-color="#7a2c05"/></radialGradient></defs>`);
  const e = "5.1,-.35 41.9,-.35 47.55,10.5 41.9,21.35 5.1,21.35 -.55,10.5";
  out.push(`<polygon points="${e}" class="bp-wall"/><polygon points="${e}" class="bp-wall2"/>`);
  [0, 1].forEach(k => { const s = (k ? 1 : -1) === bpSgn(0) ? 0 : 1; out.push(`<polyline points="${k ? "41.9,-.35 47.55,10.5 41.9,21.35" : "5.1,-.35 -.55,10.5 5.1,21.35"}" class="bp-end s${s}"/>`); });
  BP_C.forEach(q => { const s = q.r * bpSgn(0) > 0 ? 0 : 1; out.push(`<polygon points="${bpHexP(q.i, 0.96)}" class="bp-h ${BP_CL[q.t]}${q.t && q.t !== "m" ? ` o${s}` : ""}"/>`); if (T[q.t]) out.push(`<text x="${bpF(q.x)}" y="${bpF(q.y + (q.t === "e" ? 0.3 : 0.42))}" class="bp-ht${q.t === "e" ? " e" : ""}">${T[q.t]}</text>`); });
  BP_LOGO.forEach((h, i) => { const q = BP_C[h]; out.push(`<circle cx="${bpF(q.x)}" cy="${bpF(q.y)}" r=".55" class="bp-logo"/><path d="M${bpF(q.x - 0.3)},${bpF(q.y)} h.6 M${bpF(q.x)},${bpF(q.y - 0.3)} v.6" class="bp-logo"/>`); });
  BP.flK = key;
  return BP_FLOOR = out.join("");
}
function bpUcls(u) {
  const g = BP.g;
  if (g.phase !== "play") return "";
  if (bpMayAct(u)) return "todo";
  return u.side === g.side && u.tk ? "done" : "";
}
function bpTokSvg(u) {
  const q = BP_C[u.h], R = 0.84, id = `bpc${u.id}`, B = [], c = bpUcls(u), d = u.f * 60;
  if (u.pr) B.push(["⬇", "k"]); if (u.cap) B.push(["★", "c"]); if (BP.g.jinx === u.id) B.push(["☂", "k"]);
  return `<g class="bp-u s${u.side} ${c}${BP.sel === u.id ? " sel" : ""}${u.pr ? " pr" : ""}" data-u="${u.id}" transform="translate(${bpF(q.x)} ${bpF(q.y)})"><clipPath id="${id}"><circle r="${R - 0.04}"/></clipPath>${u.pr ? "" : `<g transform="rotate(${d})"><path d="M.5,-.87 L1.02,-.62 L1.14,0 L1.02,.62 L.5,.87 L.72,0 Z" class="bp-arc"/><path d="M.86,-.3 L1.26,0 L.86,.3 Z" class="bp-arr"/></g>`}<circle r="${R}" class="bp-disc"/><g clip-path="url(#${id})"><image href="${esc(u.img)}" x="-.98" y="-.9" width="1.96" height="2.4" preserveAspectRatio="xMidYMin slice"/></g><circle r="${R}" class="bp-ring"/>${B.map((b, i) => `<g transform="translate(${i % 2 ? -0.7 : 0.7} -.62)"><g class="bp-z"><circle r=".3" class="bp-bd ${b[1]}"/><text y=".13">${b[0]}</text></g></g>`).join("")}${bpHas(u) ? `<g transform="translate(.62 .58)"><circle r=".42" class="bp-ball"/><circle r=".42" class="bp-ballr"/></g>` : ""}</g>`;
}
function bpLabels(K) {
  const B = [], f = 0.56, few = !BP.view && bpShort(), hot = new Set([BP.sel, BP.tgt, BP.g.ball.u, BP.fx && BP.fx.id, BP.fx && BP.fx.t].filter(Boolean));
  return BP.g.units.filter(u => bpOn(u) && (!few || hot.has(u.id))).sort((a, b) => hot.has(b.id) - hot.has(a.id)).map(u => {
    const q = BP_C[u.h], w = u.lb.length * 0.46 * f + 0.4, h = f * 1.25, p = pcSpot(B, q.x, q.y - 0.75, q.y + 0.62, w * K, h * K, BP_W, BP_H);
    return `<g class="pc-lb bp-nm s${u.side} ${bpUcls(u)}${u.id === BP.sel ? " on" : ""}" style="transform:translate(${bpF(p.x)}px,${bpF(p.y)}px) scale(var(--lz,1))"><rect x="${bpF(-w / 2)}" y="${bpF(-h / 2)}" width="${bpF(w)}" height="${bpF(h)}" rx=".16"/><text y="${bpF(f * 0.35)}" font-size="${f}">${esc(u.lb)}</text></g>`;
  }).join("");
}
const bpPay = (u, k) => BP.card != null && bpCards(u, k).includes(BP.card) ? BP.card : null;
function bpBestStrike(u, z) {
  return bpMemo(`S${u.id}|${z.i}|${BP.to ? BP.to.h : ""}`, () => {
    let b = null;
    const add = (h, p) => { const q = bpStrikeAt(u, h, h !== u.h || !bpFront(h, u.f, z.k)); if (!q || BP_C[h].z !== z.i + 1) return; const P = p * q.p, v = P * q.pts + P * 0.4; if (!b || v > b.v + 1e-9) b = {v, h, p: P, n: q.n, pts: q.pts}; };
    if (BP.to) { if (!BP.to.sp) add(BP.to.h, BP.to.w.p); } else { add(u.h, 1); bpReach(u, 0).forEach((w, h) => { if (h !== u.h) add(h, w.p); }); }
    return b;
  });
}
function bpBestPass(u, v) {
  return bpMemo(`P${u.id}|${v.id}|${BP.to ? BP.to.h : ""}`, () => {
    let b = null;
    const add = (h, p) => { const q = bpPassAt(u, h, v, h !== u.h || !bpFront(h, u.f, v.h)); if (q && (!b || p * q.p > b.p + 0.005)) b = {h, p: p * q.p, n: q.n, c: q.c}; };
    if (BP.to) { if (!BP.to.sp) add(BP.to.h, BP.to.w.p); } else { add(u.h, 1); bpReach(u, 0).forEach((w, h) => { if (h !== u.h) add(h, w.p); }); }
    return b;
  });
}
function bpOpts(u, t) {
  const K = bpKinds(u), L = [];
  const hit = (k, lab, ill) => {
    const b = bpBestHit(u, t, k, ill);
    if (!b) return;
    const F = bpFight(u, b.w.h, t, {k, mv: b.mv, ill, cd: BP.cdn}), far = F.far;
    const hp = k === "slam" ? bpHurtP(u, b.w.h, t, {...F, n: F.n + BP.cdn}) : 0, foul = [t.pr && k === "slam" ? "Stomp" : "", b.snk ? "Sucker Punch" : "", ill ? "Illegal weapon" : ""].filter(Boolean);
    L.push({lab, p: b.w.p * F.R.w, d: b.w.p * F.R.d, hp: b.w.p * hp, run: b.w.p, foul, F, k, cmd: {k, id: u.id, t: t.id, h: b.w.h, ill: ill ? 1 : 0}, bad: foul.length && bpA(u, "Honourable")});
  };
  if (K.includes("steal") && bpHas(t) && !t.pr) hit("steal", "✋ Steal", 0);
  if (K.includes("slam")) { hit("slam", t.pr ? "🥾 Stomp" : "💥 Slam", 0); if (bpA(u, "Illegal")) hit("slam", "🔪 Slam with weapon", 1); }
  const thr = (shoot, lab) => {
    let b = null;
    const add = (h, p) => { const d = bpD(h, t.h); if (!d || d > 9 || !bpLos(h, null, t.h, [u.id])) return; const n = bpThrowN(u, h, t.h, {mv: h !== u.h || !bpFront(h, u.f, t.h), shoot, vs: t.id}), R = bpVs(n + BP.cdn, u.s[3], bpDodgeN(t, t.h, {by: u.id, rear: t.pr || !bpFront(t.h, t.f, h), ball: 1}), t.s[1]); if (!b || p * R.w > b.p + 0.01) b = {p: p * R.w, d: p * R.d, h, n}; };
    add(u.h, 1); bpReach(u, 0).forEach((w, h) => { if (h !== u.h && w.p > 0.9) add(h, w.p); });
    if (b) L.push({lab, p: b.p, d: b.d, run: 1, foul: [shoot ? "Illegal weapon" : "DodgeBall"], k: "throw", cmd: {k: "throw", id: u.id, t: t.id, h: b.h, shoot: shoot ? 1 : 0}, bad: bpA(u, "Honourable") || bpA(u, "Pacifist")});
  };
  if (K.includes("throw")) thr(0, "🎯 DodgeBall");
  if (K.includes("shoot")) thr(1, "🔫 Shoot");
  return L.filter(x => !x.bad);
}
function bpTryTo(u, h) {
  if (!bpKinds(u).includes("run")) return null;
  const w = bpReach(u, BP.sp).get(h) || (h === u.h && !BP.sp ? {h, p: 1, st: 0, ev: 0, da: 0} : null);
  return w ? {h, w, sp: BP.sp ? 1 : 0, f: BP.sp ? w.d : h === u.h ? u.f : bpFaceAt(u, h)} : null;
}
function bpOverSvg() {
  const g = BP.g, o = [], od = [], u = bpSel(), a = BP.ask;
  const hex = (h, c, t) => { o.push(`<polygon points="${bpHexP(h, 0.93)}" class="bp-r ${c}"/>`); if (t) o.push(`<text x="${bpF(BP_C[h].x)}" y="${bpF(BP_C[h].y + 0.24)}" class="bp-rt">${t}</text>`); };
  const ring = (h, c, t) => { const q = BP_C[h]; o.push(`<circle cx="${bpF(q.x)}" cy="${bpF(q.y)}" r="1.06" class="bp-tgt ${c || ""}"/>`); if (t) od.push(`<g class="bp-odg" transform="translate(${bpF(q.x)} ${bpF(q.y - 1.12)})"><text class="bp-odd">${t}</text></g>`); };
  if (a && a.k === "dep") BP_C.forEach(q => { if (u && bpDepOK(u, q.i)) hex(q.i, "ok"); });
  if (a && a.k === "ask" && a.cells) a.cells.forEach(h => hex(h, a.ref ? "ref" : "ok"));
  if (bpMy() && u && bpMayAct(u)) {
    const K = bpKinds(u);
    if (BP.mode && BP.mode.k === "pick") BP.mode.T.forEach(id => ring(bpU(id).h, "ok"));
    else {
      if (!BP.to && !BP.tgt && BP.zone == null && K.includes("run")) bpReach(u, BP.sp).forEach((w, h) => { if (h !== u.h) hex(h, w.p > 0.999 ? "ok" : w.da ? "da" : "ev", w.p > 0.999 ? "" : Math.round(w.p * 100)); });
      if (!BP.to || !BP.to.sp) {
        bpPitch(1).forEach(t => { if (BP.to) return; const L = bpOpts(u, t); if (L.length) { const b = Math.max(...L.filter(x => x.k !== "throw").map(x => x.p), 0); if (b || BP.tgt === t.id) ring(t.h, BP.tgt === t.id ? "on" : "", bpPct(b)); } });
        if (K.includes("throw") && !BP.tgt || BP.tgt && bpU(BP.tgt).side === bpMe()) {
          bpZones(bpMe()).forEach(z => { const b = bpBestStrike(u, z); if (b) ring(z.k, BP.zone === z.i ? "st on" : "st", bpPct(b.p)); });
          bpPitch(bpMe()).forEach(v => { if (v === u) return; const b = bpBestPass(u, v); if (b) ring(v.h, BP.tgt === v.id ? "ok on" : "ok", bpPct(b.p)); });
        }
      }
    }
  }
  if (BP.mode && BP.mode.k === "pick" && !(u && bpMayAct(u))) BP.mode.T.forEach(id => { const v = bpU(id); if (v.h != null) ring(v.h, "ok"); });
  if (BP.to && u) {
    const t = BP.to, q = BP_C[t.h];
    if (t.w.pv || t.w.st > 1) o.push(`<polyline points="${bpPl([...new Set(bpWay(t.w).map(n => n.h))])}" class="bp-way"/>`);
    o.push(`<circle cx="${bpF(q.x)}" cy="${bpF(q.y)}" r=".84" class="bp-gh"/><g transform="translate(${bpF(q.x)} ${bpF(q.y)}) rotate(${t.f * 60})"><path d="M.5,-.87 L1.02,-.62 L1.14,0 L1.02,.62 L.5,.87 L.72,0 Z" class="bp-gf"/></g>`);
  }
  const fromH = BP.zone != null && u ? bpBestStrike(u, BP_ZN[BP.zone]) : BP.tgt && u && u.id !== BP.tgt ? (bpU(BP.tgt).side !== bpMe() ? (L => L[BP.opt || 0] && {h: L[BP.opt || 0].cmd.h})(bpOpts(u, bpU(BP.tgt))) : bpBestPass(u, bpU(BP.tgt))) : null;
  if (fromH && fromH.h !== u.h && !BP.to) { const w = bpReach(u, 0).get(fromH.h); if (w && !w.tp) o.push(`<polyline points="${bpPl(bpWay(w).map(n => n.h))}" class="bp-way"/>`); o.push(`<circle cx="${bpF(BP_C[fromH.h].x)}" cy="${bpF(BP_C[fromH.h].y)}" r=".84" class="bp-gh"/>`); }
  if (BP.way && BP.way.P.length > 1 && bpU(BP.way.id)) o.push(`<polyline points="${bpPl(BP.way.P)}" class="bp-way s${bpU(BP.way.id).side}"/>`);
  if (BP.bw && BP.bw.length > 1) o.push(`<polyline points="${bpPl(BP.bw)}" class="bp-bw"/>`);
  const f = BP.fx, p = f && bpU(f.id), th = f && (f.t && bpOn(bpU(f.t)) ? bpU(f.t).h : f.h);
  if (p && p.h != null && th != null) { const A = BP_C[p.h], Q = BP_C[th]; o.push(`<line x1="${bpF(A.x)}" y1="${bpF(A.y)}" x2="${bpF(Q.x)}" y2="${bpF(Q.y)}" class="bp-fx s${f.s}${f.cc ? " cc" : ""}"/><circle cx="${bpF(Q.x)}" cy="${bpF(Q.y)}" r="1.05" class="pc-hit"/>`); }
  BP.od = od.join("");
  return o.join("");
}
function bpSvg() {
  const g = BP.g, K = pcLz(document.getElementById("bpSvg"), 0.56, 13, BP_W), L = g.units.filter(bpOn).sort((a, b) => b.pr - a.pr || (a.id === BP.sel) - (b.id === BP.sel) || BP_C[a.h].y - BP_C[b.h].y), R = BP_C[g.ref], B = g.ball.h != null ? BP_C[g.ball.h] : null;
  return `<svg id="bpSvg" style="--lz:${K.toFixed(3)}" viewBox="${pcVB(BP, BP_W, BP_H)}" preserveAspectRatio="${pcPar()}" xmlns="http://www.w3.org/2000/svg">${bpFloor()}<g class="bp-low">${bpOverSvg()}</g><g class="bp-ref" transform="translate(${bpF(R.x)} ${bpF(R.y)})"><circle r=".8"/><path d="M-.35,-.72 V.72 M0,-.8 V.8 M.35,-.72 V.72"/><rect x="-.62" y="-.26" width="1.24" height=".52" rx=".12"/><text y=".17">REF</text></g>${L.map(bpTokSvg).join("")}${B ? `<g transform="translate(${bpF(B.x)} ${bpF(B.y)})" class="bp-lb"><circle r=".95" class="bp-bgl"/><circle r=".52" class="bp-ball"/><circle r=".52" class="bp-ballr"/></g>` : ""}<g id="bpLbs">${bpLabels(BP.lz = K)}</g><g class="bp-low">${BP.od}</g></svg>`;
}
const bpTap = () => matchMedia("(pointer:coarse)").matches ? "Tap" : "Click";
function bpAdder() { const h = BP.g.cd[bpMe()]; return h ? bpBtn("cdn", `🎲 +${BP.cdn} <small>of ${h}</small>`, ` title="Add Coaching Dice to this roll"`, BP.cdn ? "on" : "") : ""; }
function bpFloatSpec() {
  const g = BP.g, a = BP.ask, u = bpSel();
  if (g.phase === "over") { const o = g.over; return {dock: 1, h: `<h4>${o.txt ? esc(pcNar(g, o.txt)) : o.w < 0 ? "A draw" : pcWinT(g, o.w)}</h4><p>${esc(pcNar(g, `Points scored: you ${g.pts[0]}, AI ${g.pts[1]}. Injuries: you ${g.hurt[0]}, AI ${g.hurt[1]}.`))}</p>${bpBtn("newgame", "New match", "", "primary")}${bpBtn("close", "Back to the builder")}`}; }
  if (!a) return null;
  if (a.k === "ask") return {dock: 1, h: `<h4 class="bp-q">${esc(pcPr(g, a.q))}${a.cells ? ` <small>${bpTap()} a lit hex</small>` : ""}</h4>${a.opts.map((o, i) => bpBtn("ans", esc(pcPr(g, o.t)), ` data-i="${i}"`, o.cls || "")).join("")}`};
  if (a.k === "dep") {
    const n = bpPitch(bpMe()).length;
    return {dock: 1, h: `<h4>Your line-up: ${n} of 6</h4><p>${u && u.side === bpMe() ? `${bpTap()} a lit hex to place ${esc(bpNm(u))}.` : `${bpTap()} a Player to move it, or one from the list on the left.`}</p>${u && bpOn(u) ? bpBtn("tobench", "To the bench") : ""}${bpBtn("depauto", "Line up for me")}${bpBtn("ready", "✔ Ready", n ? "" : " disabled", "primary")}`};
  }
  if (!bpMy()) return null;
  if (BP.mode && BP.mode.k === "pick") return {dock: 1, h: `<h4>${esc(BP.mode.t)}</h4><p>Pick a ringed Player, or from here:</p>${BP.mode.T.slice(0, 8).map(id => bpBtn("pk", esc(bpNm(bpU(id))), ` data-u="${id}"`)).join("")}${bpBtn("mx", "✕ Cancel")}`};
  if (!bpMayAct(u)) {
    const dr = g.tok > 0 && g.drawn < bpDrawMax(bpMe()), any = bpSide(bpMe()).some(v => bpKinds(v).length);
    return {dock: 1, h: `<h4>${any ? `Your Rush: pick a Player` : "No Player can act now"} <small>${g.tok} token${g.tok === 1 ? "" : "s"}</small></h4>${bpBtn("cards", `🂠 Cards (${g.hand[bpMe()].length})`)}${dr ? bpBtn("draw", "Draw a card (1 token)") : ""}${bpBtn("endrush", "End Rush ▸", "", any ? "" : "primary")}`};
  }
  const K = bpKinds(u), at = u.h != null ? {x: BP_C[u.h].x, y: BP_C[u.h].y, r: 1.25} : {x: BP_C[bpEntry(bpMe())].x, y: BP_C[bpEntry(bpMe())].y, r: 1.25};
  if (BP.zone != null) {
    const z = BP_ZN[BP.zone], b = bpBestStrike(u, z);
    if (b) { const p = b.p / (bpGe(b.n, u.s[3], 1) || 1) * bpGe(b.n + BP.cdn, u.s[3], 1); return {x: BP_C[z.k].x, y: BP_C[z.k].y, r: 1.3, h: `<h4>Strike for ${b.pts} <small>${bpPct(p)}</small></h4><p>${bpPlus(Math.max(0, b.n + BP.cdn), "die")} on ${u.s[3]}+${b.h !== u.h ? ", after a Run to the marked hex" : ""}. Your Rush ends after it.</p>${bpAdder()}${bpBtn("strike", "🏆 Strike", b.n + BP.cdn > 0 ? "" : " disabled", "primary")}${bpBtn("tx", "✕")}`}; }
  }
  if (BP.tgt) {
    const t = bpU(BP.tgt), pos = {x: BP_C[t.h].x, y: BP_C[t.h].y, r: 1.4};
    if (t.side === bpMe()) { const b = bpBestPass(u, t); if (b) return {...pos, h: `<h4>Pass to ${esc(bpNm(t))} <small>${bpPct(b.p)}</small></h4><p>${bpPlus(Math.max(0, b.n + BP.cdn), "die")} on ${u.s[3]}+, then a Catch on ${t.s[3]}+.</p>${bpAdder()}${bpBtn("pass", "✔ Throw", "", "primary")}${bpBtn("tx", "✕")}`}; }
    else {
      const L = bpOpts(u, t), q = L[BP.opt || 0];
      if (q) return {...pos, wide: 1, h: `<h4>${esc(bpNm(t))}${L.length === 1 ? ` <small>${bpPct(q.p)}</small>` : ""}</h4>${L.length > 1 ? L.map((x, i) => bpBtn("opt", `${x.lab} <small>${bpPct(x.p)}</small>`, ` data-i="${i}"`, i === (BP.opt || 0) ? "on" : "")).join("") : ""}<p>${bpPct(q.p)} to win, ${bpPct(q.d)} to double${q.hp ? `, ${bpPct(q.hp)} to injure` : ""}.${q.F && q.F.back ? " It can hit back." : ""}${q.run < 0.995 ? ` The run there: ${bpPct(q.run)}.` : ""}${q.foul.length ? ` <b>Foul: ${q.foul.join(", ")}.</b>` : ""}</p>${bpAdder()}${bpBtn("hit", `✔ ${q.lab.replace(/^\S+ /, "")}`, "", "primary")}${bpBtn("tx", "✕")}`};
    }
  }
  if (BP.to) {
    const t = BP.to, w = t.w, st = K.includes("throw") && !t.sp ? bpZones(bpMe()).map(z => bpBestStrike(u, z)).filter(Boolean)[0] : null, turn = t.h === u.h, pk = g.ball.h === t.h, pp = pk && bpHand(u) ? w.p * bpGe(bpPkN(u, t.h, t.sp), u.s[3], 1) : 0;
    return {x: BP_C[t.h].x, y: BP_C[t.h].y, r: 1.3, h: `<h4>${turn ? "Turn on the spot" : t.sp ? "Sprint" : "Run"}${w.p < 0.999 ? ` <small>${bpPct(w.p)}</small>` : ""}</h4>${w.ev || w.da ? `<p>Needs ${[w.ev ? bpPlus(w.ev, "Evade") : "", w.da ? bpPlus(w.da, "Dash").replace("Dashs", "Dashes") : ""].filter(Boolean).join(" and ")}.</p>` : ""}${pk ? `<p>${bpHand(u) ? `Pick up the ball: ${bpPct(pp)} in all.` : "A Guard only kicks the ball away."}</p>` : ""}${t.sp ? "" : bpBtn("rot", "⟲", ` data-d="5" title="Turn left"`) + bpBtn("rot", "⟳", ` data-d="1" title="Turn right"`)}${bpBtn("go", `✔ ${turn ? "Turn" : t.sp ? "Sprint" : "Run"}`, "", st && st.p > 0.4 ? "" : "primary")}${st ? bpBtn("runstrike", `🏆 Strike for ${st.pts} <small>${bpPct(st.p)}</small>`, "", st.p > 0.4 ? "primary" : "") : ""}${bpBtn("tx", "✕")}`};
  }
  const B = [], cs = bpCards(u), tk = bpTokOK(u, K[0]), pc = BP.card != null ? BP.card : null;
  if (K.includes("stand")) { const p = bpA(u, "Backflip") ? 1 : bpGe(bpBase(u, u.h) + bpRB(u, 1) + bpThreat(u, u.h) + (bpA(u, "Won't Stay Down") ? 1 : 0) + BP.cdn, u.s[1], 1); B.push(bpAdder(), bpBtn("stand", `⬆ Stand Up <small>${bpPct(p)}</small>`, "", "primary")); }
  if (K.includes("run") && !g.fr && !u.pr) B.push(bpBtn("sprint", "» Sprint", ` aria-pressed="${!!BP.sp}" title="Twice as far, in straight lines"`, BP.sp ? "on" : ""));
  if (K.includes("form")) ["Guard", "Jack", "Striker"].filter(r => u.form && u.form[r] && r !== u.role && (r === "Jack" || u.role === "Jack")).forEach(r => B.push(bpBtn("form", `🔄 Become a ${r}`, ` data-r="${r}"`)));
  if (K.includes("run") && u.loc === "p" && !g.fr && !u.pr) { const e = bpReach(u, 0).get(bpEntry(bpMe())); if (e && e.st < u.m) B.push(bpBtn("leave", "⤴ Leave the pitch")); }
  if (!g.fr && cs.length) B.push(bpBtn("pay", pc != null && cs.includes(pc) ? `🂠 Using ${BP_CARDS[g.hand[bpMe()][pc]].n}` : tk ? "🂠 Use a card" : `🂠 ${BP_CARDS[g.hand[bpMe()][cs[0]]].n}`, ` title="Pay for this Action with a card instead of a token"`, pc != null || !tk ? "on" : ""));
  B.push(g.fr ? bpBtn("skip", "Skip ▸") : bpBtn("desel", "✕"));
  const can = [K.includes("run") ? "a green hex to move" : "", K.includes("throw") ? "a Strike Hex or teammate to throw" : "", K.includes("slam") || K.includes("steal") ? "a ringed opponent to hit" : ""].filter(Boolean);
  return {...at, menu: 1, dock: u.h == null ? 1 : 0, h: `<h4>${esc(bpNm(u))}${g.fr ? " <small>free Action</small>" : u.loc === "b" ? " <small>coming on</small>" : ""}</h4><p>${can.length ? `${bpTap()} ${can.join(", ")}.` : ""}${u.tk && !g.fr ? ` ${u.tk} token${u.tk > 1 ? "s" : ""} used.` : ""}</p>${B.join("")}`};
}
const bpTight = h => h.replace(/ Coaching (?:Dice|Die)/g, "🎲").replace(/>Discard /g, ">🂠 ").replace("Keep the roll", "Keep").replace(" Re-roll one die?", " Re-roll?").replace(" to help)", ")").replace(/ It uses an? .*? card\./, "").replace(/ with (\d+) dice on \d\+\. How do you answer\?/, " ($1 dice). Answer?").replace(/, \d+ (?:dice|die) on \d\+/, "").replace(/<p>.*?<\/p>/g, "");
function bpFloat() {
  const el = document.getElementById("bp"), svg = document.getElementById("bpSvg"), board = el && el.querySelector(".sk-board");
  if (!board || !svg || BP.meas) return;
  const f = bpFloatSpec(), m = svg.getScreenCTM();
  if (!f || !m) return;
  const d = document.createElement("div");
  d.className = "sk-float" + (f.dock ? " kp-dock" : "") + (f.wide ? " bp-wide" : "");
  d.innerHTML = f.h;
  board.appendChild(d);
  const bar = () => { if (pcBar(board, d)) return true; d.classList.add("bp-nop"); if (pcBar(board, d)) return true; d.classList.remove("bp-nop"); return false; };
  if (!f.menu && !BP.more && (f.dock || pcShort()) && document.querySelector("#bp .sk-bbar") && bpShort()) {
    if (bar()) return;
    const c = bpTight(f.h);
    d.innerHTML = c;
    if (bar()) return;
    const B = c.match(/<button.*?<\/button>/g) || [], P = B.filter(x => /class="tbtn[^"]*primary/.test(x)).concat(B.filter(x => /data-bp="(?:mx|tx)"/.test(x)));
    d.innerHTML = (c.match(/<h4.*?<\/h4>/) || [""])[0] + (P.length < B.length ? bpBtn("more", "Options ▴") : "") + P.join("");
    if (bar()) return;
    d.innerHTML = f.h;
  } else if (f.menu && !BP.more) {
    if (bar()) return;
    d.innerHTML = f.h.replace(/<p>.*?<\/p>/, "").replace(/<\/h4>.*$/, "</h4>") + bpBtn("more", "✦ Actions ▴") + (f.h.match(/<button[^>]*data-bp="(?:desel|skip|stand)"[^>]*>.*?<\/button>/g) || []).join("");
    if (pcBar(board, d)) return;
    d.innerHTML = f.h;
  } else if ((f.dock || pcShort()) && !f.menu && bar()) return;
  if (f.dock) { pcPlace(board, svg, d, f.h); return; }
  const br = board.getBoundingClientRect(), w = d.offsetWidth, h = d.offsetHeight, px = m.a * f.x + m.e - br.left;
  let top = m.d * (f.y + f.r) + m.f - br.top + 6;
  if (top + h > board.clientHeight - 4) top = m.d * (f.y - f.r) + m.f - br.top - h - 6;
  let left = px - w / 2;
  if (top < 2) { top = Math.max(2, Math.min(m.d * f.y + m.f - br.top - h / 2, board.clientHeight - h - 4)); left = px + m.a * f.r + 6; if (left + w > board.clientWidth - 4) left = px - m.a * f.r - w - 6; }
  pcPlace(board, svg, d, f.h, left, top);
}
const BP_LOC = {b: "Subs' Bench", 1: "Sin Bin 1", 2: "Sin Bin 2", 3: "Sin Bin 3", x: "out of the match"};
function bpCardHtml(u) {
  const S = (n, v) => `<div>${n}<b>${v}</b></div>`, c = [];
  if (u.loc !== "p") c.push([BP_LOC[u.loc], u.loc !== "b"]); if (u.pr) c.push(["Prone", 1]); if (bpHas(u)) c.push(["Has the ball"]); if (u.cap) c.push(["Captain"]); if (BP.g.jinx === u.id) c.push(["Bad Night", 1]);
  if (u.tk) c.push([bpPlus(u.tk, "token") + " used"]);
  return `<div class="sk-lsu">${pcBig(u.img, u.side, "pc-t")}<div><b class="s${u.side}">${esc(u.n)}</b><small>${esc(pcOwnT(BP.g, u.side))} · ${esc(u.role)}${u.lb !== u.n ? ` · ${esc(u.lb)}` : ""}</small></div></div><div class="sk-stats bp-stats">${S("Mv", u.m)}${["Str", "Agi", "Spd", "Skl", "Arm"].map((n, i) => S(n, u.s[i] + "+")).join("")}</div><div class="sk-conds">${c.map(x => `<span class="sk-cond${x[1] ? " bad" : ""}">${esc(x[0])}</span>`).join("")}</div>${u.a.length ? `<p class="kp-sp"><b>Abilities:</b> ${u.a.map(n => BP_AB.has(n) ? esc(n) : `<s title="Not used in Play AI">${esc(n)}</s>`).join(", ")} ${bpBtn("card", "?", ` data-u="${u.id}" title="What these abilities do"`, "small")}</p>` : ""}`;
}
function bpRosterHtml() {
  const g = BP.g, O = {p: 0, b: 1, 1: 2, 2: 3, 3: 4, x: 5};
  return [0, 1].map(s => { const L = bpSide(s).sort((a, b) => O[a.loc] - O[b.loc]); return `<div class="sk-lh">${esc(pcNar(BP.g, s ? "AI team" : "Your team"))} <small>${bpPitch(s).length} on the pitch</small></div><div class="sk-lact">${L.map(u => `<button class="sk-lu${BP.sel === u.id ? " on" : ""}${u.loc === "p" || (u.loc === "b" && !s && bpMayAct(u)) ? "" : " fp-dn"}${u.loc === "x" ? " bp-dd" : ""}" data-bp="sel" data-u="${u.id}">${pcPic(u.img, s, "pc-t")}<span><b class="s${s}">${esc(u.lb)}</b><small>${esc(u.role)}${u.loc === "p" ? `${u.pr ? " · prone" : ""}${bpHas(u) ? " · ball" : ""}${u.tk ? ` · ${bpPlus(u.tk, "token")} used` : ""}` : ` · ${BP_LOC[u.loc]}`}</small></span></button>`).join("")}</div>`; }).join("");
}
function bpHandHtml() {
  const g = BP.g, H = g.hand[bpMe()], C = {};
  H.forEach((c, i) => { (C[c] = C[c] || []).push(i); });
  const ok = bpMy() && !g.fr;
  if (pcP(g) && H.length && g.phase !== "over" && !BP.hv && !pcNetG(g)) return `<p class="sk-muted">Hidden now. Your cards show when you can use them.</p>`;
  return H.length ? `<ul class="bp-hand">${Object.entries(C).map(([c, L]) => { const q = BP_CARDS[c]; return `<li class="${q.sp ? "sp" : "ac"}"><b>${esc(q.n)}${L.length > 1 ? ` ×${L.length}` : ""}</b><span>${esc(q.t)}</span>${q.sp && ok ? bpBtn("play", "Play", ` data-i="${L[0]}"`, "small") : ""}</li>`; }).join("")}</ul>` : `<p class="sk-muted">No cards in hand.</p>`;
}
function bpLeftHtml() {
  const g = BP.g, u = BP.tgt && bpU(BP.tgt) || bpSel();
  return `<aside class="sk-left"><section class="sk-lb sk-lb1"><div class="sk-lh">Selected Player</div>${u ? bpCardHtml(u) : `<p class="sk-muted">${bpTap()} a Player to see its card.</p>`}</section><section class="sk-lb sk-lb2">${bpRosterHtml()}<div class="sk-lh">Your cards <small>${g.hand[bpMe()].length}</small></div>${bpHandHtml()}</section><section class="sk-lb sk-lb3"><div class="sk-lh">Match log</div><ol class="sk-llog">${g.log.slice(-160).reverse().map(l => `<li class="ls${l.s}">${l.r ? `<small>R${l.r}</small> ` : ""}${esc(l.t)}</li>`).join("")}</ol></section></aside>`;
}
function bpBox(title, body, cls) { return `<div class="sk-legmod"><div class="sk-legbox ${cls || ""}" role="dialog" aria-label="${esc(title)}"><div class="sk-leghd"><h4>${esc(title)}</h4>${bpBtn("legx", "✕")}</div><div class="sk-legbody">${body}</div></div></div>`; }
function bpMenuHtml() {
  const g = BP.g, fs = !!document.fullscreenElement, canFs = !!document.documentElement.requestFullscreen, mi = (k, t, c) => `<button class="sk-mi${c ? " " + c : ""}" role="menuitem" data-bp="${k}">${t}</button>`;
  const sw = (c, t, x) => `<li><span class="bp-sw" style="background:${c}">${x || ""}</span><span>${t}</span></li>`;
  if (BP.menu === "surr") return `<div class="sk-menu" role="menu"><p class="sk-muted">Concede this match? ${esc(pcPr(BP.g, "The AI wins."))}</p>${mi("surryes", "🏳 Yes, concede", "exit")}${mi("menuback", "Cancel")}</div>`;
  if (BP.menu === "updates") return `<div class="sk-menu wide" role="menu">${mi("menuback", "‹ Settings")}<h4>Updates</h4><div class="sk-upd"><ul>${BP_UPDATES.slice().reverse().map(([v, t]) => `<li><b>${esc(v)}</b> ${esc(t)}</li>`).join("")}</ul></div></div>`;
  if (BP.menu === "legend") return bpBox("Legend", `<h5>The pitch</h5><ul class="bp-leg">${sw("#e0a63a", "A 1-point Strike Hex. Throw at it from another hex of its zone.", "1")}${sw("#e2564f", "The 3-point Strike Hex.", "3")}${sw("#a9792a", "The bonus hex of a zone, one point more.", "2")}${sw("#2c7a4a", "Entry Hex. Substitutes come on here.", "IN")}${sw("#6a4d9c", "The Ref. Blocks the way, and spots Fouls best within 7 hexes.", "R")}</ul><p>${esc(pcNar(BP.g, "The blue end is yours. You score in the red end."))}</p><h5>Players</h5><ul class="bp-leg">${sw("#24476f", "The bright edge shows the three hexes a Player faces and threatens. Red is the AI.".replace("the AI", pcPN(BP.g, 1).replace("The AI", "the AI")), "▸")}${sw("#7a1b12", "Prone. It must Stand Up first.", "⬇")}${sw("#d9b13c", "A gold ring: this Player can act now.")}${sw("#ff9a2e", "The ball.")}</ul><h5>Moving</h5><ul class="bp-leg">${sw("#3f9b57", "Green: no test needed.")}${sw("#c9962e", "Amber: needs an Evade. The number is the chance in percent.")}${sw("#c2562c", "Orange: farther than its Move, needs a Dash.")}</ul>`);
  if (BP.menu === "cards") return bpBox("Your cards", `<p class="sk-muted">Action cards give a Player one more Action: pick the Player, then "Use a card". Any card can be thrown away to re-roll a die.</p>${bpHandHtml()}`, "bp-cbox");
  if (BP.menu === "card") { const u = bpU(BP.cardU); return bpBox(u.n, `${u.a.map(n => `<h5>${esc(n)}${BP_AB.has(n) ? "" : " (not used in Play AI)"}</h5><p>${esc(DB.ab[n] || "")}</p>`).join("")}`); }
  return `<div class="sk-menu" role="menu">${canFs ? mi("fs", fs ? "⤡ Exit full screen" : "⛶ Full screen") : ""}${pcSkipRow(BP.g)}<label class="sk-mck"><input type="checkbox" id="bpDice" ${BP.show ? "checked" : ""}><span>3D dice<small>Off: results appear at once in the log</small></span></label><label class="sk-mck"><input type="checkbox" id="bpRestr" ${g && g.restr[bpMe()] ? "checked" : ""}><span>My Players Restrain<small>A Foul: they hold on to opponents who Evade</small></span></label>${mi("msave", "💾 Save match")}${mi("mload", "📂 Load match")}<div class="sk-msec">Info</div>${mi("mleg", "🗺 Legend")}${mi("mrules", "📖 DreadBall rules")}${mi("mupd", "🆕 Updates")}${g && g.phase !== "over" && g.rush ? mi("msurr", "🏳 Concede") : ""}${mi("newgame", "↺ New match")}${mi("close", "⏏ Exit to builder", "exit")}</div>`;
}
const bpLists = () => dbLists.filter(l => l.units && l.units.length && l.units.every(m => dbKnown(m.u)));
const bpPre = id => bpMemoP[id] || (bpMemoP[id] = {id: "pre-" + id, name: dbTeam(id).n, team: id, limit: DB_LIMIT, ...dbRecommended(id)});
const bpMemoP = {};
const bpGet = id => { if (id === "net-foe") return NET.foe; id = String(id || ""); return id.startsWith("pre-") && DB_T.some(t => t.id === id.slice(4)) ? bpPre(id.slice(4)) : bpLists().find(l => l.id === id) || null; };
function bpSetupHtml() {
  pcNetSet("db", BP.setup);
  const S = BP.setup, P = pcSetG(S, "db"), sv = BP.saved, mine = bpLists();
  if (!bpGet(S.p)) { const c = store(true, DB_CUR); S.p = bpGet(c) ? c : mine.length ? mine[0].id : "pre-trontek"; }
  if (!bpGet(S.o)) S.o = "pre-" + (bpGet(S.p).team === "smackers" ? "trontek" : "smackers");
  const opt = id => (mine.length ? `<optgroup label="Your teams">${mine.map(l => `<option value="${esc(l.id)}" ${l.id === id ? "selected" : ""}>${esc(l.name)} · ${dbPts(l)} mc</option>`).join("")}</optgroup>` : "") + `<optgroup label="Ready-made">${DB_T.map(t => `<option value="pre-${t.id}" ${"pre-" + t.id === id ? "selected" : ""}>${esc(t.n)} (${esc(t.r)})</option>`).join("")}</optgroup>`;
  const pl = bpGet(S.p), ol = bpGet(S.o), pics = l => l.units.map(m => dbPic(dbPlayer(l, m).img)), cnt = l => { const C = {}; l.units.forEach(m => { const n = dbPlayer(l, m).n; C[n] = (C[n] || 0) + 1; }); return `${esc(dbTeam(l.team).n)} · ${dbPts(l)} mc · ${Object.entries(C).map(([n, k]) => (k > 1 ? k + " " : "") + esc(n)).join(", ")}`; };
  const un = [...new Set(bpUnused(pl).concat(bpUnused(ol)))], staff = [pl, ol].some(l => l.x && (l.x.asst || l.x.cheer)), giant = [pl, ol].some(l => l.units.some(m => dbPlayer(l, m).giant)), bad = [pl, ol].filter(l => dbIssues(l).length);
  const notes = `${un.length ? `<p class="sk-warnline">Not used in Play AI: ${esc(un.join(", "))}.</p>` : ""}${staff ? `<p class="sk-warnline">Coaching Assistants and Cheerleaders do nothing here.</p>` : ""}${giant ? `<p class="sk-warnline">Giants take up one hex here, not more.</p>` : ""}<p class="sk-muted">The card deck is made for this app, because the free rulebook does not list the real one. The pitch is drawn for this app too. Both coaches always call a Foul they could call. Captains' own card decks and Punts are left out.</p>`;
  const p = l => (l.units || []).length;
  return `<div class="sk-setup">${pcHero(verName("db"), pcTitle(S, "db"), "Fourteen Rushes, one steel ball. Lead by seven points and the match is over at once.")}
    ${sv ? `<div class="sk-resume"><b>Match in progress</b>: ${esc(sv.names[0])} vs ${esc(sv.names[1])}. ${bpBtn("resume", "Resume", "", "primary")} ${bpBtn("discard", "Discard")}</div>` : ""}
    ${pcMode(S, bpRender, "Cards in hand stay hidden: the screen covers the table when the device changes hands.", "db")}
    ${pcVs(pcArmy(0, pcNar(P, "Your team"), `<select id="bpP">${opt(S.p)}</select>`, cnt(pl), pics(pl), true), pcArmy(1, pcNar(P, "AI team"), `<select id="bpO">${opt(S.o)}</select>`, cnt(ol), pics(ol), true))}
    <div class="sk-pick"><label>${esc(pcNar(P, "You are"))}<select id="bpHome">${[["h", "The Home team (first Rush)"], ["v", "The Visiting team"], ["r", "Toss a coin"]].map(([k, t]) => `<option value="${k}" ${(S.home || "h") === k ? "selected" : ""}>${t}</option>`).join("")}</select></label>
      ${P.pnp ? "" : `<label>AI skill<select id="bpDif">${Object.keys(SK_DIF).map(k => `<option value="${k}" ${(S.dif || "n") === k ? "selected" : ""}>${SK_DIF[k][0]}: ${SK_DIF[k][2]}</option>`).join("")}</select></label>`}</div>
    ${bad.length ? `<p class="sk-warnline">${esc(bad.map(l => `${l.name}: ${String(dbIssues(l)[0].t || dbIssues(l)[0])}`).join(" "))} You can still play it.</p>` : ""}${Math.abs(dbPts(pl) - dbPts(ol)) > 100 ? `<p class="sk-warnline">These teams are not the same size (${dbPts(pl)} and ${dbPts(ol)} mc).</p>` : ""}
    <div class="pc-go">${bpBtn("start", "Start the match", p(pl) && p(ol) ? "" : " disabled", "primary sk-big")}${bpBtn("mload", "📂 Load a saved match")}${bpBtn("close", "Back to the builder")}</div>
    ${pcSec("dbnote", "Notes on these teams", notes)}${P.pnp ? "" : pcSec("dbsim", "Win-rate simulator", bpSimSetup(), !!BP.sim)}${pcSec("dbupd", "Updates", `<ul class="sk-end">${BP_UPDATES.slice().reverse().map(([v, t]) => `<li><b>${esc(v)}</b> ${esc(t)}</li>`).join("")}</ul>`)}</div>`;
}
function bpNotesHtml() {
  const L = BP.notes.filter(n => Date.now() - n.at < 4300).slice(bpShort() ? -2 : -4);
  BP.notes = L;
  return L.length ? `<div class="sk-notes">${L.map(n => `<div class="sk-note ${n.i === "💀" ? "d" : "p"} s${n.s}" style="animation-delay:-${Date.now() - n.at}ms"><span class="sk-note-i">${n.i}</span>${esc(n.t)}</div>`).join("")}</div>` : "";
}
function bpTrack() { const s = BP.g.score; return `<span class="bp-trk" role="img" aria-label="Score track: ${bpScoreT()}">${Array.from({length: 15}, (_, i) => { const v = 7 - i; return `<i class="${v > 0 ? "s0" : v < 0 ? "s1" : ""}${v === s ? " on" : ""}">${Math.abs(v)}</i>`; }).join("")}</span>`; }
function bpRender() {
  const el = document.getElementById("bp");
  if (!el || !el.classList.contains("open") || BP.nosave || BP.fast) return;
  pcPnpOn(BP.g, el, BP); PNP.save = bpSave;
  const g = BP.g, keep = [".sk-lb1", ".sk-lb2", ".sk-panel"].map(s => { const e = el.querySelector(s); return e ? e.scrollTop : 0; }), sig = BP.sel + "|" + BP.tgt;
  const rot = `<div class="sk-rot"><div><div class="sk-rot-i">📱↻</div><b>Turn your phone sideways</b><p>The game only works in landscape.</p>${bpBtn("close", "⏏ Exit to builder")}</div></div>`;
  const top = g ? `<div class="sk-tbar"><b class="sk-tname">⚾ <i class="s0">${esc(g.names[0])}</i> <span>vs</span> <i class="s1">${esc(g.names[1])}</i></b>${bpTrack()}<span class="sk-tsp"></span>${pcMeasBtn(BP)}<button class="tbtn${BP.menu ? " on" : ""}" data-bp="menu" aria-haspopup="menu" aria-expanded="${BP.menu ? "true" : "false"}">⚙ Settings ▾</button></div>` : "";
  const bot = g ? `<div class="sk-bbar"><span class="sk-bround">${g.phase === "over" ? "Full time" : g.rush ? `${g.sd ? "Sudden Death " : "Rush "}${g.rush}${g.sd ? "" : " of 14"}` : "Setting up"}</span>${g.phase === "play" ? `<span class="sk-bturn s${g.side}">${esc(pcNar(g, g.side ? "AI" : "You"))}</span><span class="bp-tok s${g.side}" title="Action Tokens left" role="img" aria-label="${g.tok} Action Tokens left">${"●".repeat(Math.max(0, g.tok))}${"○".repeat(Math.max(0, 5 - g.tok))}</span>` : ""}<span class="sk-tsp"></span><span class="bp-res">🎲 <b class="s0">${g.cd[0]}</b>:<b class="s1">${g.cd[1]}</b> 🂠 <b class="s0">${g.hand[0].length}</b>:<b class="s1">${g.hand[1].length}</b></span><button class="tbtn sk-vreset" data-bp="vreset" ${BP.view ? "" : "hidden"} title="Show the whole pitch">⟲ Whole pitch</button></div>` : "";
  el.innerHTML = `<input type="file" id="bpFile" accept=".json,application/json" hidden>` + (g ? `<div class="sk-game">${top}<div class="sk-body">${bpLeftHtml()}<div class="sk-board">${bpSvg()}${bpNotesHtml()}</div></div>${bot}${BP.menu ? bpMenuHtml() : ""}</div>` : `<div class="sk-body setup"><div class="sk-panel">${bpSetupHtml()}</div></div>`) + rot;
  bpLeftFit();
  [".sk-lb1", ".sk-lb2", ".sk-panel"].forEach((s, i) => { const e = el.querySelector(s); if (e && keep[i] && (i || BP.lsig === sig)) e.scrollTop = keep[i]; });
  BP.lsig = sig;
  const svg = el.querySelector("#bpSvg");
  if (svg) {
    svg.addEventListener("click", bpBoardClick);
    pcZoomBind(svg, BP, {W: BP_W, H: BP_H, zoom: bpZoomAt, pick: bpDragPick, dragMove: bpDragMove, dragEnd: bpDragEnd, apply: bpApplyView});
    pcMeas(svg, BP, {txt: ["Tap the hex to start from", "Now tap the hex to end in", "Tap again to start a new measurement"], W: BP_W, H: BP_H, units: () => [], pick: p => { const h = bpHexAt(p.x, p.y), q = h >= 0 && BP_C[h], v = q && bpIn(h); return q ? {x: q.x, y: q.y, i: h, nm: v ? bpNm(v) : g.ref === h ? "the Ref" : g.ball.h === h ? "the ball" : "hex"} : null; }, tag: (a, b) => { const d = bpD(a.i, b.i); return `${d} hex${d === 1 ? "" : "es"}`; }, note: (a, b) => { const d = bpD(a.i, b.i), v = bpIn(a.i); return d > 9 ? ", too far to throw" : `, throw ${d > 6 ? "-2" : d > 3 ? "-1" : "with no modifier"}${bpLos(a.i, null, b.i, v ? [v.id, BP.g.occ[b.i]] : [BP.g.occ[b.i]]) ? "" : ", no clear line"}`; }, render: bpRender});
    bpLz(svg);
    bpFloat();
  }
}
function bpHexAt(x, y) { let b = -1, bd = 1.3; BP_C.forEach(q => { const d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; b = q.i; } }); return b; }
function bpLz(svg) { const k = pcLz(svg, 0.56, 13, BP_W), l = document.getElementById("bpLbs"); svg.style.setProperty("--lz", k); if (l && Math.abs(k / BP.lz - 1) > 0.08) l.innerHTML = bpLabels(BP.lz = k); }
function bpLeftFit() {
  const b = document.querySelector("#bp .sk-game .sk-body");
  if (!b) return;
  const W = b.clientWidth, H = b.clientHeight, small = H < 520;
  b.style.setProperty("--skl", Math.round(Math.max(small ? 170 : 240, Math.min(small ? 220 : 340, pcRoom(W, H * BP_W / BP_H)))) + "px");
}
function bpApplyView() {
  if (BP.vRaf) return;
  BP.vRaf = requestAnimationFrame(() => {
    BP.vRaf = 0;
    const svg = document.getElementById("bpSvg");
    if (!svg) return;
    svg.setAttribute("viewBox", pcVB(BP, BP_W, BP_H));
    bpLz(svg);
    document.querySelectorAll("#bp .sk-float").forEach(x => x.remove());
    const r = document.querySelector("#bp .sk-vreset");
    if (r) r.hidden = !BP.view;
    bpFloat();
  });
}
function bpZoomAt(cx, cy, f) { BP.az = 0; if (pcZoomAt(BP, document.getElementById("bpSvg"), BP_W, BP_H, cx, cy, f)) bpApplyView(); }
function bpZoomOff() { if (BP.az) { BP.view = null; BP.az = 0; } }
function bpPt(ev) {
  const svg = document.getElementById("bpSvg"), m = svg && svg.getScreenCTM();
  if (!m) return null;
  const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
  const q = p.matrixTransform(m.inverse());
  return bpHexAt(q.x, q.y);
}
function bpDragPick(ev) { const h = bpPt(ev), u = h >= 0 && bpIn(h); if (!u || u.side !== bpMe() || BP.mode) return null; return BP.ask && BP.ask.k === "dep" ? u : bpMayAct(u) && bpKinds(u).includes("run") ? u : null; }
function bpDragMove(svg, ev) {
  const D = BP.drag;
  if (!D.moved && Math.hypot(ev.clientX - D.x, ev.clientY - D.y) < 8) return;
  const h = bpPt(ev), u = bpU(D.id);
  if (!D.moved) { D.moved = true; if (BP.sel !== u.id) { BP.sp = 0; BP.card = null; } BP.sel = u.id; BP.to = null; BP.tgt = null; BP.zone = null; document.querySelectorAll("#bp .sk-float").forEach(x => x.remove()); const L = svg.querySelector(".bp-low"); if (L) L.innerHTML = bpOverSvg(); }
  let G = document.getElementById("bpDrag");
  if (!G) { G = document.createElementNS("http://www.w3.org/2000/svg", "g"); G.id = "bpDrag"; svg.appendChild(G); }
  const v = h >= 0 && bpIn(h), dep = BP.ask.k === "dep";
  D.t = v && v !== u && !dep ? v.id : null;
  D.h = h;
  D.ok = h >= 0 && (dep ? bpDepOK(u, h) : D.t || bpTryTo(u, h));
  G.innerHTML = h >= 0 ? `<polygon points="${bpHexP(h, 0.93)}" class="bp-dr${D.ok ? "" : " no"}"/>` : "";
}
function bpDragEnd(svg, ok) {
  const D = BP.drag;
  BP.drag = null;
  if (!D || !D.moved) return;
  BP.dragT = Date.now();
  if (ok && D.h >= 0) { bpTapHex(D.h); return; }
  bpRender();
}
function bpBoardClick(ev) {
  if (Date.now() - (BP.dragT || 0) < 350 || BP.meas) return;
  const h = bpPt(ev);
  if (BP.menu) { BP.menu = null; bpRender(); return; }
  if (BP.more) { BP.more = 0; bpRender(); return; }
  if (h == null || h < 0) return;
  bpTapHex(h);
}
function bpTapHex(h) {
  const g = BP.g, a = BP.ask, v = bpIn(h), u = bpSel();
  const clr = o => { Object.assign(BP, {to: null, tgt: null, zone: null, opt: null, cdn: 0}, o || {}); bpRender(); };
  if (a && a.k === "ask") { if (a.cells && a.cells.includes(h)) bpAnswer(h); else if (v) { BP.sel = v.id; bpRender(); } return; }
  if (a && a.k === "dep") {
    if (v && !(u && v === u)) { BP.sel = v.id; bpRender(); return; }
    if (!u || u.side !== bpMe()) return;
    if (!bpDepOK(u, h)) { if (h !== u.h) toast("Your Players start in your own half, off the centreline."); return; }
    if (!bpOn(u) && bpPitch(bpMe()).length >= 6) { toast("Six Players are on the pitch. Send one to the bench first."); return; }
    bpPut(u, h); u.f = bpSgn(u.side) > 0 ? 3 : 0; bpDirty(); bpRender(); return;
  }
  if (!bpMy()) { if (v) { BP.sel = v.id; bpRender(); } return; }
  if (BP.mode && BP.mode.k === "pick") { if (v && BP.mode.T.includes(v.id)) bpAnswer({...BP.mode.cmd, t: v.id}); return; }
  if (u && bpMayAct(u)) {
    const K = bpKinds(u);
    if (v && v.side !== bpMe()) { if (BP.to) BP.to = null; if (bpOpts(u, v).length) clr({tgt: v.id}); else { toast(`${bpNm(u)} cannot reach ${bpNm(v)} from here.`); clr(); } return; }
    const z = BP_C[h].t[0] === "k" && BP_ZN[BP_C[h].z - 1];
    if (z && K.includes("throw") && bpZones(bpMe()).includes(z) && (bpBestStrike(u, z) || (BP.to = null, bpBestStrike(u, z)))) { const t = BP.to; clr({zone: z.i, to: t}); return; }
    if (v && v !== u && K.includes("throw") && (bpBestPass(u, v) || (BP.to = null, bpBestPass(u, v)))) { const t = BP.to; clr({tgt: v.id, to: t}); return; }
    if (!v || v === u) {
      if (BP.to && BP.to.h === h && v !== u) { clr(); return; }
      if (v === u && (BP.to || BP.tgt || BP.zone != null)) { clr(); return; }
      const t = bpTryTo(u, h);
      if (t) { clr({to: t}); return; }
      if (BP.to || BP.tgt || BP.zone != null) { clr(); return; }
      if (g.fr) return;
    }
    if (g.fr) return;
  }
  if (v) { bpSelect(v.id); return; }
  if (h === bpEntry(bpMe())) { const b = bpSide(bpMe()).find(q => q.loc === "b" && bpKinds(q).length); if (b) { bpSelect(b.id); return; } }
  BP.sel = null; bpZoomOff(); clr({sp: 0, card: null});
}
function bpSelect(id) { Object.assign(BP, {sel: id, to: null, tgt: null, zone: null, opt: null, cdn: 0, sp: 0, card: null, more: 0, mode: null}); bpRender(); }
function bpOpen() {
  let el = document.getElementById("bp");
  if (!el) {
    el = document.createElement("div");
    el.id = "bp"; el.className = "sk bp";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "DreadBall, play against the AI");
    document.body.appendChild(el);
    el.addEventListener("click", bpClick);
    el.addEventListener("change", bpChange);
  }
  if (!BP.g) { const s = bpLoadSaved(); if (s && s.phase !== "over") BP.saved = s; }
  el.classList.add("open");
  document.body.classList.add("sk-on");
  try { localStorage.setItem(BP_LS + ":open", "1"); } catch (e) {}
  if (matchMedia("(pointer:coarse)").matches) pcFull(true);
  if (!BP.fsL) { BP.fsL = true; const f = () => { const e = document.getElementById("bp"); if (e && e.classList.contains("open") && BP.g) bpRender(); }; document.addEventListener("fullscreenchange", f); window.addEventListener("resize", f); }
  bpRender();
  if (BP.g && !BP.ask && !BP.wait && BP.g.phase !== "over") bpGo();
}
const bpSimSetup = () => `<p class="sk-muted">The AI plays both teams against each other at the skill picked above. They swap Home and Visiting every match.</p>
    <div class="sk-pick"><label>Matches<select id="bpSimN" ${BP.sim ? "disabled" : ""}>${[10, 20, 50, 100].map(n => `<option value="${n}" ${(+BP.setup.simN || 20) === n ? "selected" : ""}>${n}</option>`).join("")}</select></label></div>
    <p>${BP.sim ? bpBtn("simstop", "■ Stop") : bpBtn("simrun", "▶ Run simulation")}</p><div id="bpSimOut">${bpSimHtml()}</div>`;
function bpSimRun() {
  const S = BP.setup, pl = bpGet(S.p), ol = bpGet(S.o);
  if (!pl || !ol || BP.sim) return;
  BP.sim = {n: +S.simN || 20, i: 0, r: [0, 0, 0], pts: [0, 0], hurt: [0, 0], land: 0, names: [pl.name, ol.name], pl, ol, dif: SK_DIF[S.dif] ? S.dif : "n", t0: Date.now()};
  Object.assign(BP, {simRes: null, g: null, gen: null, pend: null, ask: null});
  bpRender();
  Object.assign(BP, {auto: true, fast: true, nosave: true});
  BP.sim.tm = setTimeout(bpSimNext, 30);
}
function bpSimNext() {
  const m = BP.sim;
  if (!m) return;
  if (m.i >= m.n) { bpSimStop(); return; }
  const sw = m.i % 2;
  if (!BP.gen) { bpNew(m.pl, m.ol, {dif: m.dif, home: sw ? "v" : "h"}); BP.g.err = [SK_DIF[m.dif][1], SK_DIF[m.dif][1]]; BP.g.restr = [1, 1]; BP.gen = bpMain(); BP.pend = null; }
  bpPump(60);
  const g = BP.g;
  if (!BP.gen) {
    m.r[g.over.w < 0 ? 2 : g.over.w]++;
    [0, 1].forEach(s => { m.pts[s] += g.pts[s]; m.hurt[s] += g.hurt[s]; });
    if (Math.abs(g.score) >= 7) m.land++;
    m.i++; BP.g = null;
    const e = document.getElementById("bpSimOut"); if (e) e.innerHTML = bpSimHtml();
  }
  m.tm = setTimeout(bpSimNext, 0);
}
function bpSimStop() {
  const m = BP.sim;
  if (!m) return;
  clearTimeout(m.tm);
  Object.assign(BP, {auto: false, fast: false, nosave: false, g: null, gen: null, pend: null, ask: null, sim: null, simRes: m});
  bpDirty();
  bpRender();
}
function bpSimHtml() {
  const m = BP.sim || BP.simRes;
  if (!m) return "";
  const n = m.i, pc = x => n ? Math.round(x * 100 / n) : 0, av = x => (Math.round(x * 10 / n) / 10).toString();
  const head = BP.sim ? `<p><b>Playing match ${Math.min(n + 1, m.n)} of ${m.n}…</b> <small>${Math.round((Date.now() - m.t0) / 1000)}s</small></p>` : `<p><b>${n} match${n === 1 ? "" : "es"} played</b>${n < m.n ? " (stopped early)" : ""} <small>${esc(SK_DIF[m.dif][0])} AI</small></p>`;
  if (!n) return head;
  return `${head}<div class="bp-simres"><span><b class="s0">${esc(m.names[0])}</b> won ${m.r[0]} (${pc(m.r[0])}%)</span><span><b class="s1">${esc(m.names[1])}</b> won ${m.r[1]} (${pc(m.r[1])}%)</span><span>Draws ${m.r[2]}</span></div><p class="sk-muted">Points per match ${av(m.pts[0])} and ${av(m.pts[1])}. Players injured per match ${av(m.hurt[0])} and ${av(m.hurt[1])}. Landslides: ${m.land}.</p>`;
}
function bpLeave() {
  pcPnpOn(null);
  bpSimStop();
  clearTimeout(BP.timer);
  BP.gen = null; BP.ask = null; BP.menu = null;
  if (BP.g) { const s = bpLoadSaved(); if (s) BP.g = null; }
  const el = document.getElementById("bp");
  if (el) el.classList.remove("open");
  document.body.classList.remove("sk-on");
  try { localStorage.removeItem(BP_LS + ":open"); } catch (e) {}
  pcFull(false);
}
function bpResume() {
  if (!BP.saved) return;
  if (pcNetResume(BP)) return;
  Object.assign(BP, {g: BP.saved, saved: null, view: null, az: 0, ask: null, rq: [], notes: [], sel: null, mode: null, to: null, tgt: null, zone: null, fx: null, way: null, bw: null, cdn: 0, card: null, sp: 0});
  bpDirty();
  if (BP.g.phase === "over") { bpRender(); return; }
  bpGo();
}
window.addEventListener("load", () => {
  let re = false;
  try { re = localStorage.getItem(BP_LS + ":open") === "1"; } catch (e) {}
  if (!re || typeof game === "undefined" || game !== "db") return;
  setTimeout(() => { try { bpOpen(); if (BP.saved) bpResume(); } catch (e) {} }, 60);
});
function bpStart() {
  const S = BP.setup, pl = bpGet(S.p), ol = bpGet(S.o);
  if (!pl || !ol) return;
  BP.saved = null; BP.az = 0;
  bpNew(pl, ol, {pnp: pcPnpNew(S), dif: S.dif, home: S.home});
  if (pcNetStart(BP)) return;
  bpGo();
}
function bpExport() {
  const g = bpLoadSaved() || BP.g, a = document.createElement("a");
  if (!g) return;
  a.href = URL.createObjectURL(new Blob([JSON.stringify({kind: "db-play", g})], {type: "application/json"}));
  a.download = `dreadball-${g.names.join("-vs-").replace(/[^\w-]+/g, "_").slice(0, 60)}-rush${g.rush}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function bpImport(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result), g = d && d.kind === "db-play" ? d.g : null;
      if (!g || g.v !== 1 || !g.units) throw new Error("bad");
      clearTimeout(BP.timer);
      pcNetDrop(BP); BP.saved = g; BP.menu = null; bpResume(); toast("Match loaded");
    } catch (e) { toast("That file is not a saved DreadBall match"); }
  };
  r.readAsText(file);
}
function bpChange(ev) {
  const t = ev.target, m = {bpP: "p", bpO: "o", bpHome: "home", bpDif: "dif", bpSimN: "simN"};
  if (BP.sim) { bpSimStop(); return; }
  if (t.id === "bpFile") { if (t.files && t.files[0]) bpImport(t.files[0]); t.value = ""; return; }
  if (t.id === "bpDice") { BP.show = t.checked; try { localStorage.setItem(BP_LS + ":dice", t.checked ? "1" : "0"); } catch (e) {} return; }
  if (t.id === "bpRestr") { if (BP.g) { BP.g.restr[bpMe()] = t.checked ? 1 : 0; bpDirty(); } return; }
  if (m[t.id]) { BP.setup[m[t.id]] = t.value; if (t.id !== "bpSimN") { BP.simRes = null; bpRender(); } }
}
function bpClick(ev) {
  const t = ev.target.closest("[data-bp]"), g = BP.g;
  if (!t || t.disabled) { if (ev.target.classList.contains("sk-legmod")) { BP.menu = null; bpRender(); } return; }
  const k = t.dataset.bp, set = m => () => { BP.menu = m; bpRender(); };
  const A = {
    close: bpLeave, start: () => { if (!BP.sim) bpStart(); }, resume: () => { if (!BP.sim) bpResume(); }, simrun: bpSimRun, simstop: bpSimStop,
    discard: () => { pcNetDrop(BP); BP.saved = null; try { localStorage.removeItem(BP_LS); } catch (e) {} bpRender(); },
    menu: () => set(BP.menu ? null : "main")(), menuback: set("main"), mupd: set("updates"), mleg: set("legend"), legx: set(null), msurr: set("surr"), cards: set("cards"), card: () => { BP.cardU = t.dataset.u; set("card")(); },
    surryes: () => { BP.menu = null; if (g && g.phase !== "over") { clearTimeout(BP.timer); BP.gen = null; BP.ask = null; bpFinish(1 - bpMe(), pcQuitT(g) || "You concede. The AI wins."); bpSave(); } bpRender(); },
    fs: () => { BP.menu = null; pcFull(!document.fullscreenElement); setTimeout(bpRender, 300); },
    msave: () => { BP.menu = null; bpExport(); bpRender(); }, mload: () => { const f = document.getElementById("bpFile"); if (f) f.click(); },
    mrules: () => { BP.menu = null; bpRender(); openRules(); },
    newgame: () => { pcNetDrop(BP); clearTimeout(BP.timer); Object.assign(BP, {menu: null, g: null, gen: null, ask: null, sel: null, view: null, way: null, bw: null, fx: null, to: null, tgt: null, zone: null}); try { localStorage.removeItem(BP_LS); } catch (e) {} bpRender(); },
    vreset: () => { BP.view = null; BP.az = 0; bpApplyView(); },
    sel: () => { if (g.fr && bpMy()) return; const u = bpU(t.dataset.u); if (BP.ask && BP.ask.k === "turn" && BP.sel && BP.tgt == null && u.h != null && u.id !== BP.sel && u.side !== bpMe() && bpMayAct(bpSel())) { bpTapHex(u.h); return; } bpSelect(u.id); }
  };
  if (A[k]) { A[k](); return; }
  bpActK(k, t.dataset);
}
function bpActK(k, d) {
  const g = BP.g, a = BP.ask, u = bpSel(), clr = o => { Object.assign(BP, {more: 0, mode: null, to: null, tgt: null, zone: null, opt: null, cdn: 0}, o || {}); bpRender(); };
  if (!g || !a) return;
  if (k === "more" && a.k !== "turn") { BP.more = 1; bpRender(); return; }
  if (a.k === "ask") { if (k === "ans" && a.opts[+d.i]) bpAnswer(a.opts[+d.i].v); return; }
  if (a.k === "dep") {
    if (k === "tobench" && u && u.side === bpMe() && bpOn(u)) { bpOff(u, "b"); bpRender(); }
    if (k === "depauto") { bpPitch(bpMe()).forEach(v => bpOff(v, "b")); bpLine(bpMe()); BP.sel = null; bpRender(); }
    if (k === "ready" && bpPitch(bpMe()).length) { BP.sel = null; bpAnswer(1); }
    return;
  }
  if (!bpMy()) return;
  if (k === "play" && !g.fr) {
    const i = +d.i, c = g.hand[bpMe()][i], C = BP_CARDS[c];
    if (!C || !C.sp) return;
    BP.menu = null;
    const T = c === "heal" ? bpSide(bpMe()).filter(v => "123".includes(v.loc)) : c === "jinx" ? bpPitch(1 - bpMe()) : null;
    if (T && !T.length) { toast(c === "heal" ? "Nobody is in your Sin Bin." : "No opponent is on the pitch."); bpRender(); return; }
    if (T) { clr({sel: null, mode: {k: "pick", t: `${C.n}: ${C.t}`, T: T.map(v => v.id), cmd: {k: "play", i}}}); return; }
    bpAnswer({k: "play", i}); return;
  }
  if (k === "pk" && BP.mode && BP.mode.k === "pick") { bpAnswer({...BP.mode.cmd, t: d.u}); return; }
  if (k === "mx" || k === "tx") { clr(); return; }
  if (k === "draw" && !g.fr) { bpAnswer({k: "draw"}); return; }
  if (k === "endrush" && !g.fr) { BP.sel = null; bpZoomOff(); bpAnswer({k: "end"}); return; }
  if (k === "skip" && g.fr) { bpAnswer({k: "skip"}); return; }
  if (k === "desel") { clr({sel: null, sp: 0, card: null}); return; }
  if (!bpMayAct(u)) return;
  const go = c => bpAnswer({...c, id: u.id, card: bpPay(u, c.k), cd: BP.cdn || (c.k === "run" ? null : 0)});
  if (k === "more") { BP.more = 1; bpRender(); return; }
  if (k === "sprint") { BP.sp = BP.sp ? 0 : 1; clr(); return; }
  if (k === "cdn") { BP.cdn = BP.cdn >= Math.min(4, g.cd[bpMe()]) ? 0 : BP.cdn + 1; bpRender(); return; }
  if (k === "opt") { BP.opt = +d.i; bpRender(); return; }
  if (k === "pay") { const L = [null].concat(bpCards(u)); if (!bpTokOK(u, bpKinds(u)[0])) L.shift(); BP.card = L[(L.indexOf(BP.card) + 1) % L.length]; if (BP.card === undefined) BP.card = null; bpRender(); return; }
  if (k === "rot" && BP.to) { BP.to.f = (BP.to.f + +d.d) % 6; bpRender(); return; }
  if (k === "go" && BP.to) { go({k: "run", h: BP.to.h, f: BP.to.sp ? null : BP.to.f, sp: BP.to.sp}); return; }
  if (k === "runstrike" && BP.to) { const b = bpZones(bpMe()).map(z => [z, bpBestStrike(u, z)]).find(x => x[1]); if (b) go({k: "throw", h: b[1].h, zone: b[0].i}); return; }
  if (k === "strike" && BP.zone != null) { const b = bpBestStrike(u, BP_ZN[BP.zone]); if (b) go({k: "throw", h: b.h, zone: BP.zone}); return; }
  if (k === "pass" && BP.tgt) { const b = bpBestPass(u, bpU(BP.tgt)); if (b) go({k: "throw", h: b.h, t: BP.tgt}); return; }
  if (k === "hit" && BP.tgt) { const q = bpOpts(u, bpU(BP.tgt))[BP.opt || 0]; if (q) go(q.cmd); return; }
  if (k === "stand") { go({k: "stand"}); return; }
  if (k === "form") { go({k: "form", to: d.r}); return; }
  if (k === "leave") { go({k: "run", h: bpEntry(bpMe()), f: u.f, sp: 0, off: 1}); return; }
}
pcNetReg("db", {X: BP, el: "bp", open: bpOpen, resume: bpResume, render: bpRender, answer: bpAnswer, get: () => bpGet(BP.setup.p), cp: a => a.k === "dep" || (a.k === "turn" && !a.fr), dep: s => bpSide(s).map(u => [u.id, u.loc, u.h == null ? null : u.h, u.f]), undep: (s, d) => { const q = u => (d || []).find(x => x[0] === u.id); bpPitch(s).slice().forEach(u => bpOff(u, "b")); bpSide(s).forEach(u => { const x = q(u); if (x && x[1] === "p" && bpDepOK(u, x[2])) { bpPut(u, x[2]); u.f = x[3]; } }); }});
