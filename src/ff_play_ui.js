const fqF = n => (+n).toFixed(2);
const fqPts2 = P => P.map(p => `${fqF(p[0])},${fqF(p[1])}`).join(" ");
const fqPct = v => `${Math.round(Math.max(0, Math.min(1, v)) * 100)}%`;
const fqBtn = (k, t, d, cls) => `<button class="tbtn${cls ? " " + cls : ""}" data-fq="${k}"${d || ""}>${t}</button>`;
const FQ_UPDATES = [["v1.200", "Firefight Play AI: your lists or ready-made Strike Forces from 750 to 2,000 points, five missions, Faction and Command Orders, Assault Reactions, buildings, transports, Easy, Normal and Hard, and a win-rate simulator."], ["v1.205", "Pass and play: two people on one device, with your own names, a pass the device screen and a turn timer from 30 seconds to 1 day."], ["v1.207", "Play AI now follows version 2 of the rules. New actions: Overwatch and Steady Aim. You choose who goes first when you have the Initiative, each Faction Order works once a Round, and cover, charging, vehicles, terrain, smoke and about 30 keywords work the way version 2 says. Units now also use their Assault Reactions, which never happened before."], ["v1.213", "Online play: two people, each on their own device. One makes an invitation, the other answers with a QR code, link or code. No account and no server."]];
const fqSel = () => FQ.sel ? fqU(FQ.sel) : null;
const fqMy = () => !!(FQ.g && FQ.ask && FQ.ask.k === "turn" && FQ.g.side === fqMe() && !FQ.auto);
const fqSmall = () => innerHeight < 520;
const fqTokR = u => u.in ? 1.25 : Math.max(u.r, 0.72);
function fqMayAct(u) { return fqMy() && fqMay(u) && (!!FQ.g.act || !FQ.g.ta || FQ.g.cp[fqMe()] > 0); }

function fqPaint() {
  const g = FQ.g, T = g.T.filter(f => f.k !== "obs"), sig = JSON.stringify([T, g.W]);
  if (FQ.bg && FQ.bgS === sig) return FQ.bg;
  FQ.bgS = sig;
  return FQ.bg = skPaintTer(T.map(f => ({...f, t: {wood: "wood", ruin: "ruin", crater: "crater"}[f.k] || "block"})), 11 + pcHash(sig) % 9973, g.W, g.H);
}
function fqTerSvg() {
  return FQ.g.T.map(f => {
    const cx = f.x + f.w / 2, cy = f.y + f.h / 2;
    if (f.k === "obs") {
      const v = f.h > f.w, n = Math.round(Math.max(f.w, f.h) / 1.25), l = Math.max(f.w, f.h) / n;
      return `<g class="fq-obs"><rect x="${fqF(f.x + 0.12)}" y="${fqF(f.y + 0.16)}" width="${f.w}" height="${f.h}" class="s"/>${Array.from({length: n}, (_, i) => `<rect x="${fqF(f.x + (v ? 0 : i * l + 0.04))}" y="${fqF(f.y + (v ? i * l + 0.04 : 0))}" width="${fqF(v ? f.w : l - 0.08)}" height="${fqF(v ? l - 0.08 : f.h)}" rx=".08" class="${i % 2 ? "a" : "b"}"/>`).join("")}</g>`;
    }
    if (f.k === "silo") { const r = Math.min(f.w, f.h) * 0.2; return `<g class="fq-silo">${[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => `<circle cx="${fqF(cx + a * f.w * 0.24)}" cy="${fqF(cy + b * f.h * 0.24)}" r="${fqF(r)}"/><circle cx="${fqF(cx + a * f.w * 0.24)}" cy="${fqF(cy + b * f.h * 0.24)}" r="${fqF(r * 0.45)}" class="i"/>`).join("")}</g>`; }
    if (f.k === "lab") return `<g class="fq-lab"><rect x="${fqF(f.x + 0.2)}" y="${fqF(f.y + 0.2)}" width="${fqF(f.w - 0.4)}" height="${fqF(f.h - 0.4)}" rx=".2"/><text x="${fqF(cx)}" y="${fqF(cy + 0.45)}">🔬</text></g>`;
    if (f.k === "bld") return `<text x="${fqF(cx)}" y="${fqF(f.y + f.h - 0.45)}" class="fq-cap">Holds ${f.cap}</text>`;
    return "";
  }).join("");
}
function fqReachImg(u, b1, m1, b2, m2) {
  const key = `rch${u.id}|${b1}|${m1}|${b2}|${m2}`, had = FQ.memo.get(key);
  if (had !== undefined) return had;
  const g = FQ.g, A = b1 ? fqField(u, b1, m1) : null, B = b2 ? fqField(u, b2, m2) : null, NX = (A || B).NX, NY = (A || B).NY, cv = document.createElement("canvas"), Q = 5, W = (NX - 1) * Q, H = (NY - 1) * Q;
  cv.width = W; cv.height = H;
  const x = cv.getContext("2d"), im = x.createImageData(W, H), D = im.data;
  const val = (F, bud, i, j) => {
    const a = i / Q, b = j / Q, p = Math.min(NX - 2, Math.floor(a)), q = Math.min(NY - 2, Math.floor(b)), s = a - p, t = b - q, at = (r, c) => { const k = c * NX + r; return F.blk[k] ? bud + 1.2 : Math.min(bud + 1.2, F.c[k]); };
    return (at(p, q) * (1 - s) + at(p + 1, q) * s) * (1 - t) + (at(p, q + 1) * (1 - s) + at(p + 1, q + 1) * s) * t;
  };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const px = i / Q / FQ_Q, py = j / Q / FQ_Q, d = Math.max(b1 || 0, b2 || 0) + 8;
    if (Math.abs(px - u.x) > d || Math.abs(py - u.y) > d) continue;
    const c1 = A ? val(A, b1, i, j) : 1e9, c2 = B ? val(B, b2, i, j) : 1e9, w = c1 <= b1;
    if (!w && c2 > b2) continue;
    const e = w ? b1 - c1 < 0.28 : b2 - c2 < 0.28, k = (j * W + i) * 4;
    D[k] = w ? 90 : 250; D[k + 1] = w ? 235 : 190; D[k + 2] = w ? 140 : 70; D[k + 3] = e ? 215 : w ? 78 : 62;
  }
  x.putImageData(im, 0, 0);
  const url = cv.toDataURL();
  FQ.memo.set(key, url);
  return url;
}
const fqRchTag = (u, a, b, c, d) => `<image href="${fqReachImg(u, a, b, c, d)}" x="0" y="0" width="${FQ.g.W}" height="${FQ.g.H}" class="fq-rch" preserveAspectRatio="none"/>`;

function fqUcls(u) {
  const g = FQ.g;
  if (g.phase !== "play") return "";
  if (g.act && g.act.id === u.id) return "act";
  if (u.done) return "done";
  return u.side === fqMe() && fqMy() && !g.act && fqMayAct(u) ? "todo" : "";
}
function fqBadges(u) { const b = []; if (u.pin) b.push(["📌", "k"]); if (u.dirt) b.push(["▼", "b"]); if (u.ow) b.push(["👁", "h"]); if (u.sm) b.push(["☁", "h"]); if (u.shl) b.push([u.shl, "h"]); const n = fqInside(u.id).length; if (n) b.push([`+${n}`, "f"]); if (u.ta) b.push(["◎", "k"]); return b; }
function fqTokSvg(u, cls) {
  const R = u.r, id = `fqc${u.id}`, M = fqLive(u), n = fqCnt(u), hp = fqHPs(u), full = u.n0 * u.hp, B = fqBadges(u), box = fqFrom(u);
  const pic = r => u.img ? `<circle r="${fqF(r - 0.04)}" fill="url(#${id})"/>` : `<text class="fq-ini" y="${fqF(r * 0.32)}" style="font-size:${fqF(r * 0.9)}px">${esc(u.sh.slice(0, 2))}</text>`;
  const pat = u.img ? `<pattern id="${id}" width="1" height="1" viewBox="0 0 20 20"><image href="${esc(u.img)}" ${fqVeh(u) ? 'x="0" y="0" width="20" height="20" preserveAspectRatio="xMidYMid slice"' : 'x="-2.5" y="-1.2" width="25" height="30" preserveAspectRatio="xMidYMin slice"'}/></pattern>` : "";
  const sc = `s${u.side} ${cls || ""}${FQ.sel === u.id ? " sel" : ""}${u.pin ? " pin" : ""}`, bar = (r, y) => full > 1 ? `<rect x="${fqF(-r)}" y="${fqF(y)}" width="${fqF(r * 2)}" height=".24" rx=".06" class="fq-hpb"/><rect x="${fqF(-r)}" y="${fqF(y)}" width="${fqF(r * 2 * hp / full)}" height=".24" rx=".06" class="fq-hp${hp * 2 < full ? " low" : hp < full ? " mid" : ""}"/>` : "";
  const bad = (x, y) => B.map((b, i) => `<g transform="translate(${fqF(x)} ${fqF(y + i * 0.72)})"><g class="fq-z"><circle r=".37" class="fq-bd ${b[1]}"/><text y=".17">${b[0]}</text></g></g>`).join("");
  if (box) {
    const L = fqInside(u.in), i = L.indexOf(u), x = box.x + box.w * (i + 1) / (L.length + 1), y = box.y + box.h * 0.42;
    return `<g class="fq-u ${sc}" data-u="${u.id}" transform="translate(${fqF(x)} ${fqF(y)})">${pat}<circle r="1.25" class="fq-disc"/>${pic(1.25)}<circle r="1.25" class="fq-ring"/>${bar(1.25, 1.12)}<text class="fq-n" x="-1.2" y="-.75">×${n}</text>${bad(1.15, -0.95)}</g>`;
  }
  const r0 = Math.max(R, 0.49), rest = M.slice(1).map(m => `<g transform="translate(${fqF(m.x)} ${fqF(m.y)})" class="fq-m${m.dr ? " dr" : ""}"><circle r="${fqF(R)}" class="fq-disc"/>${pic(R)}<circle r="${fqF(R)}" class="fq-ring2"/></g>`).join("");
  return `<g class="fq-u ${sc}" data-u="${u.id}">${pat}${M.length > 1 ? `<polygon points="${fqPts2(fqShape(u).P)}" class="fq-hull"/>` : ""}${rest}<g transform="translate(${fqF(u.x)} ${fqF(u.y)})"><circle r="${fqF(r0)}" class="fq-disc"/>${pic(r0)}<circle r="${fqF(r0)}" class="fq-ring"/>${bar(Math.max(r0, 0.7), r0 + 0.02)}${bad(r0 * 0.85, -r0 * 0.75)}</g></g>`;
}
function fqLabels(K) {
  const g = FQ.g, B = [], f = 0.8, few = fqSmall() && !FQ.view, hot = new Set([FQ.sel, FQ.tgt, g.act && g.act.id].filter(Boolean));
  return g.units.filter(u => fqVis(u) && (!few || hot.has(u.id))).sort((a, b) => hot.has(b.id) - hot.has(a.id)).map(u => {
    const bx = fqFrom(u), bb = bx ? [bx.x, bx.y, bx.x + bx.w, bx.y + bx.h] : fqShape(u).bb, w = u.lb.length * 0.46 * f + 0.5, h = f * 1.25, p = pcSpot(B, (bb[0] + bb[2]) / 2, bb[1], bb[3], w * K, h * K, g.W, g.H);
    return `<g class="pc-lb fq-nm s${u.side} ${fqUcls(u)}${u.id === FQ.sel ? " on" : ""}" style="transform:translate(${fqF(p.x)}px,${fqF(p.y)}px) scale(var(--lz,1))"><rect x="${fqF(-w / 2)}" y="${fqF(-h / 2)}" width="${fqF(w)}" height="${fqF(h)}" rx=".2"/><text y="${fqF(f * 0.35)}" font-size="${f}">${esc(u.lb)}</text></g>`;
  }).join("");
}
const fqPosOf = u => { const B = fqFrom(u); if (!B) return {x: u.x, y: u.y}; const L = fqInside(u.in); return {x: B.x + B.w * (L.indexOf(u) + 1) / (L.length + 1), y: B.y + B.h * 0.42}; };
function fqOverSvg() {
  const g = FQ.g, o = [], u = fqSel(), a = FQ.ask;
  const ring = (t, c, txt) => {
    if (!fqVis(t)) return;
    if (t.in) { const B = fqFrom(t); o.push(`<rect x="${fqF(B.x - 0.2)}" y="${fqF(B.y - 0.2)}" width="${fqF(B.w + 0.4)}" height="${fqF(B.h + 0.4)}" rx=".3" class="fq-tgt ${c || ""}"/>${txt ? `<g transform="translate(${fqF(B.x + B.w / 2)} ${fqF(B.y - 0.4)})"><text class="fq-odd">${txt}</text></g>` : ""}`); return; }
    const s = fqShape(t); o.push(`<polygon points="${fqPts2(s.P)}" class="fq-tgt ${c || ""}"/>${txt ? `<g transform="translate(${fqF((s.bb[0] + s.bb[2]) / 2)} ${fqF(s.bb[1] - 0.3)})"><text class="fq-odd">${txt}</text></g>` : ""}`);
  };
  if (g.phase === "deploy" || g.phase === "roll") o.push(`<rect x="0" y="${g.H - 12}" width="${g.W}" height="12" class="fq-zone z0"/><rect x="0" y="0" width="${g.W}" height="12" class="fq-zone z1"/>`);
  if (a && a.k === "ask" && a.unit && a.move) o.push(fqRchTag(fqU(a.unit), a.move, "adv", 0, ""));
  if (a && a.foes) a.foes.forEach(id => ring(fqU(id), FQ.tgt === id ? "on" : ""));
  if (fqMy() && u && fqMayAct(u)) {
    const K = fqCan(u);
    if (FQ.mode && FQ.mode.k === "pick") FQ.mode.T.forEach(id => ring(fqU(id), "ok"));
    else if (u.x != null) {
      if ((K.adv || K.spr) && !FQ.tgt) o.push(fqRchTag(u, K.adv ? fqSpd(u, "adv") : 0, "adv", K.spr ? fqSpd(u, "spr") : 0, "spr"));
      if (!FQ.to) fqFoes(u).forEach(t => { const L = fqOpts(u, t); if (L.length) ring(t, FQ.tgt === t.id ? "on" : "", L.reduce((p, q) => q.show > p.show ? q : p).odd); });
      if (u.type === "Command" && u.cmd.some(c => c.r && FQ_CMD[c.n]) && FQ.tgt == null && !FQ.to) o.push(`<circle cx="${fqF(u.x)}" cy="${fqF(u.y)}" r="${fqF((u.cmd.find(c => c.r) || {r: 12}).r + u.r)}" class="fq-cmdr"/>`);
    }
  }
  if (FQ.to && u) {
    const t = FQ.to;
    if (t.path && t.path.length > 1) o.push(`<polyline points="${fqPts2(t.path)}" class="fq-way"/>`);
    if (t.in) { const B = t.in[0] === "b" ? fqBox(t.in) : null, v = B ? null : fqU(t.in); o.push(B ? `<rect x="${B.x}" y="${B.y}" width="${B.w}" height="${B.h}" class="fq-gh"/>` : `<circle cx="${fqF(v.x)}" cy="${fqF(v.y)}" r="${fqF(v.r + 0.2)}" class="fq-gh"/>`); }
    else (t.P || [[t.x, t.y]]).forEach((p, i) => o.push(`<circle cx="${fqF(p[0])}" cy="${fqF(p[1])}" r="${fqF(u.r)}" class="fq-gh${i ? "" : " c"}"/>`));
  }
  const w = FQ.way, v = w && fqU(w.id);
  if (v && fqOn(v) && w.P.length > 1 && Date.now() - w.at < 6000) o.push(`<polyline points="${fqPts2(w.P)}" class="fq-way s${v.side}"/>`);
  const f = FQ.shot;
  if (f && Date.now() - f.at < 2600) o.push(`<line x1="${fqF(f.a[0])}" y1="${fqF(f.a[1])}" x2="${fqF(f.b[0])}" y2="${fqF(f.b[1])}" class="fq-fx s${f.s}"/><circle cx="${fqF(f.b[0])}" cy="${fqF(f.b[1])}" r="1.4" class="pc-hit"/>`);
  return o.join("");
}
function fqObjSvg() {
  const g = FQ.g;
  if (g.mis === 2) { const v = fqScore(), h = v[0] > v[1] ? 0 : v[1] > v[0] ? 1 : -1; return `<circle cx="${g.W / 2}" cy="${g.H / 2}" r="6" class="fq-mid h${h}"/>`; }
  return g.obj.map((o, i) => { const h = fqHold(o); return `<g class="fq-obj h${h}" transform="translate(${o.x} ${o.y})"><circle r="1.5" class="a"/><circle r=".79" class="b"/><text y=".3">${i + 1}</text></g>`; }).join("");
}
function fqSvg() {
  const g = FQ.g, K = pcLz(document.getElementById("fqSvg"), 0.8, 13, g.W), L = g.units.filter(fqVis).sort((a, b) => (a.id === FQ.sel) - (b.id === FQ.sel) || fqFly(a) - fqFly(b) || a.y - b.y), gr = [];
  for (let x = 12; x < g.W; x += 12) gr.push(`<line x1="${x}" y1="0" x2="${x}" y2="${g.H}" class="sk-grid"/>`);
  for (let y = 12; y < g.H; y += 12) gr.push(`<line x1="0" y1="${y}" x2="${g.W}" y2="${y}" class="sk-grid"/>`);
  return `<svg id="fqSvg" style="--lz:${K.toFixed(3)}" viewBox="${pcVB(FQ, g.W, g.H)}" preserveAspectRatio="${pcPar()}" xmlns="http://www.w3.org/2000/svg"><rect x="-.5" y="-.5" width="${g.W + 1}" height="${g.H + 1}" class="fq-fr"/><image href="${fqPaint()}" x="0" y="0" width="${g.W}" height="${g.H}" preserveAspectRatio="none"/>${gr.join("")}${fqTerSvg()}${fqObjSvg()}<g class="fq-low">${fqOverSvg()}</g>${L.map(u => fqTokSvg(u, fqUcls(u))).join("")}<g id="fqLbs">${fqLabels(FQ.lz = K)}</g></svg>`;
}

function fqOpts(u, t) {
  const A = fqActOf(u);
  return fqMemo(`Z${u.id}|${t.id}|${A.used.join()}|${A.n}|${A.lg}|${A.si || 0}|${A.left || ""}`, () => {
    const K = fqCan(u), L = [], dm = (S, e) => `${Math.min(e.d, fqHPs(t)).toFixed(1)} dmg`, d = fqDist(u, t);
    const sh = (o, lab, cmd) => { const S = fqShots(u, t, o); if (!S) return null; L.push({lab, cmd: {...cmd, id: u.id, t: t.id}, S, o, d: S.d, show: S.e.d + (o.blz ? S.e.any * 0.5 : S.e.pin * 0.3) + 0.01, odd: o.blz ? `${fqPct(S.e.any)} pin` : dm(S, S.e)}); return S; };
    if (K.shoot) { sh({}, "🎯 Shoot", {k: "shoot"}); if (K.long) { const a = fqShots(u, t, {}), S = fqShots(u, t, {long: 1}); if (S && (!a || S.e.d > a.e.d + 0.005)) sh({long: 1}, "🎯 Steady Aim (long action)", {k: "shoot", long: 1}); } }
    if (K.split) sh({only: A.left, long: A.sl}, "🎯 Shoot with the other weapons", {k: "shoot", split: 1});
    if (K.blaze) sh({blz: 1}, "🔥 Blaze Away", {k: "blaze"});
    if (u.AS && !A.landed) [["spr", K.chg], ["adv", K.adv]].forEach(([m, ok]) => {
      if (!ok) return;
      const R = fqReach(u, t, fqSpd(u, m), m);
      if (!R) return;
      const f = fqFx(u), ch = m === "spr" ? 1 : 0, hz = R.hz && !f.nohz ? 1 : 0, nl = ch && R.nl, X = fqMel(u, t, {ch, hz, nl}), e = fqAsEv(u, t, {ch, hz, nl});
      if (X) L.push({lab: ch ? `⚔ Charge${hz ? " (Hindered)" : ""}` : "⚔ Assault with an Advance", cmd: {k: "assault", mode: m, id: u.id, t: t.id, unfl: A.vir && u.pin && ch ? 1 : 0}, S: X, asl: e, d, show: e.a, odd: `${e.a.toFixed(1)} dmg`});
    });
    return L;
  });
}
function fqOddsTxt(q, t) {
  const L = q.S.L.filter(S => S.N > 0), line = S => `<b>${esc(S.n)}</b> ${S.N} on ${S.need}+${S.nt.length ? ` (${esc(S.nt.join(", "))})` : ""}, damage ${S.dn}+${S.dis ? ", no damage but it Disrupts" : ""}`;
  return `${L.map(line).join(". ")}. About ${(q.asl ? q.asl.a : Math.min(q.S.e.d, fqHPs(t))).toFixed(1)} damage, ${esc(fqNm(t))} has ${fqHPs(t)} Health left.${q.cmd.k === "blaze" ? ` ${fqPct(q.S.e.any)} to pin it.` : ""}${q.asl ? ` It strikes back for about ${q.asl.b.toFixed(1)}. ${fqPct(q.asl.win)} to win.` : ""}`;
}
function fqWin() { const g = FQ.g; return g.mis === 1 || g.mis === 4 ? `You need a lead of ${g.lim / 10} points to win.` : ""; }

function fqFloatSpec() {
  const g = FQ.g, a = FQ.ask, u = fqSel();
  if (g.phase === "over") { const o = g.over, v = o.v; return {dock: 1, h: `<h4>${o.txt ? esc(o.txt) : o.w < 0 ? "A draw" : pcWinT(g, o.w)} ${v[0]} – ${v[1]}</h4><p>Points of units lost: ${esc(pcNar(g, `you ${g.lost[0]}, AI ${g.lost[1]}`))}. ${fqWin()}</p>${fqBtn("newgame", "New game", "", "primary")}${fqBtn("close", "Back to the builder")}`}; }
  if (!a) return null;
  if (a.k === "ask") {
    if (a.unit && FQ.to) return {dock: 1, h: `<h4>${esc(fqNm(fqU(a.unit)))}: ${FQ.to.c.toFixed(1)}"</h4>${fqBtn("free", "✔ Move here", "", "primary")}${fqBtn("tox", "✕")}`};
    return {dock: 1, h: `<h4>${esc(pcPr(g, a.q))}</h4>${a.move ? "<p>Tap a spot in the green area.</p>" : ""}${a.opts.map((o, i) => fqBtn("ans", esc(pcPr(g, o.t)), ` data-i="${i}"`, o.cls || "")).join("")}`};
  }
  if (a.k === "dep") {
    const L = fqDepNext(fqMe()), v = L.includes(u) ? u : L[0];
    if (!v) return null;
    if (FQ.to) return {dock: 1, h: `<h4>${esc(fqNm(v))}${FQ.to.in ? ` rides in ${esc(fqNm(fqU(FQ.to.in)))}` : ""}</h4>${fqBtn("dep", FQ.to.in ? "✔ Get in" : "✔ Place here", "", "primary")}${fqBtn("tox", "✕")}`};
    return {dock: 1, h: `<h4>Place ${esc(fqNm(v))} <small>${L.length} left</small></h4><p>Tap a spot in ${esc(pcP(g) ? "your strip" : "the blue strip")}${fqPlay(fqMe()).some(c => c.K.Capacity && fqCanEnter(v, c)) ? ", or a transport to ride in it" : ""}. Pick another unit in the list on the left.</p>${fqBtn("depall", "Place all for me")}${fqResOK(v) ? fqBtn("res", "Keep in Reserve") : ""}${a.hold ? fqBtn("hold", `Hold ${a.hold === 1 ? "this one" : `these ${a.hold}`} back`, ` title="Place them after the other side has deployed"`) : ""}`};
  }
  if (!fqMy()) return null;
  if (!u || u.side !== fqMe() || u.dead || (!fqMayAct(u) && !g.act)) {
    const n = fqUndone(fqMe()).length, ex = g.ta && g.cp[fqMe()] > 0 && n;
    if (g.ta) return {dock: 1, h: `<h4>Your Turn is over${ex ? ", or push on" : ""}</h4>${ex ? `<p>Tap another unit for an Extra Activation, 1 Command Point (you have ${g.cp[fqMe()]}).</p>` : ""}${fqBtn("next", "End Turn ▸", "", "primary")}`};
    return {dock: 1, h: `<h4>Your Turn: pick a unit</h4><p>Tap one of your units with a gold ring. ${n} left to act, ${g.cp[fqMe()]} Command Point${g.cp[fqMe()] === 1 ? "" : "s"}.</p>`};
  }
  const K = fqCan(u), A = K.A, m = FQ.mode, act = g.act && g.act.id === u.id;
  if (FQ.to) {
    const t = FQ.to, nm = {adv: "Advance", spr: "Sprint", land: "Arrive here"}[t.k], wh = t.in ? ` into ${t.in[0] === "b" ? "the building" : esc(fqNm(fqU(t.in)))}` : "";
    return {x: t.x, y: t.y, r: u.r + 1.5, h: `<h4>${nm}${t.k === "land" ? "" : ` ${t.c.toFixed(1)}"`}${wh}</h4>${fqBtn("go", `✔ ${nm}`, "", "primary")}${fqBtn("tox", "✕")}`};
  }
  if (m && m.k === "pick") return {dock: 1, h: `<h4>${esc(m.t)}</h4><p>Tap a ringed unit.</p>${fqBtn("mx", "✕ Cancel")}`};
  if (m && m.k === "ord") {
    const L = fqOrders(u), C = fqCmds(u);
    return {dock: 1, col: 1, h: `<h4>Orders <small>${g.cp[fqMe()]} Command Point${g.cp[fqMe()] === 1 ? "" : "s"}</small></h4>${L.map(o => fqBtn("ordgo", `★ ${esc(o.d.n)}${o.b ? ", Boosted" : ""} (${o.c}) <small>${esc(o.d.t)}${o.b ? `; ${esc(o.d.tb)}` : ""}</small>`, ` data-i="${o.i}" data-b="${o.b}"`)).join("")}${C.map(c => fqBtn("cmdgo", `⚑ ${esc(c.n)} (${c.c}) <small>${esc(c.d.t)}. Range ${c.r || 12}"</small>`, ` data-i="${c.i}"`)).join("")}${fqBtn("mx", "✕ Cancel")}`};
  }
  if (FQ.tgt) {
    const t = fqU(FQ.tgt), L = t && fqVis(t) ? fqOpts(u, t) : [];
    if (L.length) {
      const q = FQ.opt != null ? L[FQ.opt] : L.length === 1 ? L[0] : null, p = fqPosOf(t), pos = {x: p.x, y: p.y, r: t.in ? 2 : 1.6 + (fqShape(t).bb[3] - fqShape(t).bb[1]) / 2};
      if (!q) return {...pos, col: 1, h: `<h4>${esc(fqNm(u))} and ${esc(fqNm(t))} <small>${fqDist(u, t).toFixed(1)}"</small></h4>${L.map((x, i) => fqBtn("opt", `${esc(x.lab)} <small>${x.odd}</small>`, ` data-i="${i}"`)).join("")}${fqBtn("tx", "✕ Cancel")}`};
      const tg = fqK(u, "Targeting Systems") && q.cmd.k === "shoot" && q.S.L.length > 1, ws = tg && FQ.tog.length ? FQ.tog : null, Q = ws ? {...q, S: fqShots(u, t, {...q.o, ws}) || q.S} : q;
      return {...pos, wide: 1, h: `<h4>${esc(q.lab.replace(/^\S+ /, x => /[a-z]/i.test(x) ? x : ""))}: ${esc(fqNm(t))} <small>${q.d.toFixed(1)}", ${Q.odd}</small></h4><p>${fqOddsTxt(Q, t)}</p>${tg ? q.S.L.map(S => fqBtn("tog", esc(S.n), ` data-n="${esc(S.g.k)}" aria-pressed="${!ws || ws.includes(S.g.k)}" title="Targeting Systems: weapons you leave out can shoot at a second target"`, !ws || ws.includes(S.g.k) ? "on" : "")).join("") : ""}${fqBtn("fire", "✔ Go", "", "primary")}${fqBtn("tx", "✕")}`};
    }
  }
  const B = [];
  if (K.dirt) B.push(fqBtn("cmd", "▼ Hit the Dirt", ` data-c="dirt" title="Shots at it are at -1 until it next activates"`));
  if (K.ow) B.push(fqBtn("cmd", "👁 Overwatch", ` data-c="ow" title="Ends its activation. It can still react if it is Assaulted this Round"`));
  if (K.search) B.push(fqBtn("cmd", "🔬 Search", ` data-c="search"`, "primary"));
  if (K.medic) B.push(fqBtn("medic", "✚ Medic"));
  if (K.smoke) B.push(fqBtn("smoke", "☁ Smoke", ` title="Cover and Stealthy until the unit next activates. Uses the Shoot action"`));
  if (K.skip) B.push(fqBtn("cmd", "Skip this step", ` data-c="skip"`));
  const no = fqOrders(u).length + fqCmds(u).length;
  if (no) B.push(fqBtn("ord", `★ Orders <small>${no}</small>`, "", "fq-ab"));
  const can = K.adv || K.spr, foe = u.x != null && fqFoes(u).some(t => fqOpts(u, t).length), st = A.seq ? `${FQ_ORD[u.fac][A.ord.i].n}: ${{adv: "Advance", shoot: "Shoot", blaze: "Blaze Away", dirt: "Hit the Dirt"}[A.seq[A.si]]} now. ` : !act && u.pin ? "Pinned: its first short action removes the marker. " : !act && g.ta ? "Extra Activation: 1 Command Point. " : "", where = u.tr ? `It is inside ${fqNm(fqU(u.tr))}. ` : "";
  const how = K.land ? "Tap open ground more than 9\" from every enemy to arrive" : [can ? "tap the map to move" : "", foe ? "tap a ringed enemy to attack" : ""].filter(Boolean).join(", "), must = act && fqMustFly(u);
  B.push(fqBtn("end", act ? "■ Done" : "Do nothing", must ? ` disabled title="Flyers must end at least 6 inches from where they started"` : "", act && !can && !foe && !K.search ? "primary" : ""));
  const p = u.x == null ? {x: g.W / 2, y: g.H - 4} : fqPosOf(u), bb = u.x == null || u.in || u.tr ? null : fqShape(u).bb;
  return {x: bb ? (bb[0] + bb[2]) / 2 : p.x, y: bb ? (bb[1] + bb[3]) / 2 : p.y, r: bb ? (bb[3] - bb[1]) / 2 + 0.9 : 2, menu: 1, h: `<h4>${esc(fqNm(u))}${act ? ` <small>${A.seq ? "" : A.lg ? "0 actions left" : `${2 - A.n} action${A.n === 1 ? "" : "s"} left`}</small>` : ""}</h4><p>${esc(st + where)}${must ? "A flyer must end 6\" or more from where it started. " : ""}${how ? fqCap(how) + "." : ""}</p>${B.join("")}`};
}
function fqFloat() {
  const el = document.getElementById("fq"), svg = document.getElementById("fqSvg"), board = el && el.querySelector(".sk-board");
  if (!board || !svg || FQ.meas) return;
  const f = fqFloatSpec(), m = svg.getScreenCTM();
  if (!f || !m || !f.h) return;
  const d = document.createElement("div");
  d.className = "sk-float" + (f.dock ? " kp-dock" : "") + (f.col ? " fq-col" : "") + (f.wide ? " fq-wide" : "");
  d.innerHTML = f.h;
  board.appendChild(d);
  const bar = () => { if (pcBar(board, d)) return true; d.classList.add("fq-nop"); if (pcBar(board, d)) return true; d.classList.remove("fq-nop"); return false; };
  if (f.dock) { if (!bar()) pcPlace(board, svg, d, f.h); return; }
  if (pcShort() && (f.wide || f.col) && bar()) return;
  if (f.menu && !FQ.more) {
    if (bar()) return;
    d.innerHTML = f.h.replace(/<p>.*?<\/p>/, "").replace(/<\/h4>.*$/, "</h4>") + fqBtn("more", "✦ Actions ▴") + (f.h.match(/<button[^>]*data-fq="end"[^>]*>[^<]*<\/button>/) || [""])[0];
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

const fqWpTxt = w => `${w.as ? "Assault" : `Range ${w.rm ? w.rm + "-" : ""}${w.r}"`}, ${w.d}D${w.ap ? `, AP${w.ap}` : ""}${w.kt ? `, ${esc(w.kt)}` : ""}`;
function fqCardHtml(u) {
  const g = FQ.g, c = [], S = (n, v) => `<div>${n}<b>${v}</b></div>`, no = new Set(fqUnused({units: [u.q]})), kw = n => no.has(n.replace(/\s*\(.*$/, "").trim()) || no.has(n) ? `<s title="Not used in Play AI">${esc(n)}</s>` : esc(n), W = {};
  if (u.dead) c.push(["Destroyed", 1]); else if (u.res) c.push(["In Reserve"]); else if (u.x == null) c.push(["Not placed yet"]);
  if (u.pin) c.push(["Pinned", 1]); if (u.dirt) c.push(["Hit the Dirt"]); if (u.ow) c.push(["Overwatch"]); if (u.sm) c.push(["In smoke"]); if (u.nod) c.push(["Disrupted", 1]); if (u.done && g.phase === "play") c.push(["Activated"]); if (u.in) c.push(["In a building"]); if (u.tr) c.push([`Inside ${fqNm(fqU(u.tr))}`]); if (u.K.Shield) c.push([`Shields ${u.shl}`]);
  if (!u.dead && fqCnt(u) * 2 < u.n0) c.push(["Broken", 1]);
  fqAuraOn(u).slice(0, 1).forEach(a => c.push([a.n]));
  if (g.act && g.act.id === u.id && g.act.ord) c.push([FQ_ORD[u.fac][g.act.ord.i].n]);
  u.M.forEach(m => { if (!m.d) u.C[m.c].w.forEach(w => { const k = `<b>${esc(w.n)}:</b> ${fqWpTxt(w)}`; W[k] = (W[k] || 0) + 1; }); });
  const cl = fqInside(u.id);
  return `<div class="sk-lsu">${pcBig(u.img, u.side, "pc-t")}<div><b class="s${u.side}">${esc(u.n)}</b><small>${esc(pcOwnT(g, u.side))} · ${esc(u.type)} · ${u.pts} pts</small></div></div>
    <div class="sk-stats fq-stats">${S("SP", `${fqSpd(u, "adv")}/${fqSpd(u, "spr")}`)}${S("SH", u.SH ? u.SH + "+" : "-")}${S("AS", u.AS ? u.AS + "+" : "-")}${S("AR", u.AR + "+")}${S("NE", u.ne + "+")}${S("HE", u.he)}${S("US", u.dead ? 0 : fqVis(u) ? fqUS(u) : u.us)}</div>
    <div class="sk-conds"><span class="sk-cond">Models ${fqCnt(u)}/${u.n0}</span><span class="sk-cond">Health ${fqHPs(u)}/${u.n0 * u.hp}</span>${c.map(x => `<span class="sk-cond${x[1] ? " bad" : ""}">${esc(x[0])}</span>`).join("")}</div>
    ${Object.entries(W).map(([k, n]) => `<p class="kp-sp">${n > 1 ? `${n} × ` : ""}${k}</p>`).join("")}${u.kw.length ? `<p class="kp-sp"><b>Keywords:</b> ${[...new Set(u.kw)].map(kw).join(", ")}</p>` : ""}${u.cmd.length ? `<p class="kp-sp"><b>Command Orders:</b> ${u.cmd.map(x => FQ_CMD[x.n] ? `${esc(x.n)} (${x.c})` : `<s title="Not used: its text is not free">${esc(x.n)}</s>`).join(", ")}</p>` : ""}${cl.length ? `<p class="kp-sp"><b>Inside:</b> ${cl.map(v => esc(fqNm(v))).join(", ")}</p>` : ""}<p>${fqBtn("card", "🂠 Full card", ` data-u="${u.id}"`, "small")}</p>`;
}
function fqRosterHtml() {
  const g = FQ.g;
  return [0, 1].map(s => { const L = g.units.filter(u => u.side === s), on = L.filter(u => !u.dead); return `<div class="sk-lh">${esc(pcNar(g, s ? "AI Strike Force" : "Your Strike Force"))} <small>${on.length} of ${L.length} left</small></div><div class="sk-lact">${on.concat(L.filter(u => u.dead)).map(u => `<button class="sk-lu${FQ.sel === u.id ? " on" : ""}${u.done || u.dead ? " fp-dn" : ""}${u.dead ? " fq-dd" : ""}" data-fq="sel" data-u="${u.id}">${pcPic(u.img, s, "pc-t")}<span><b class="s${s}">${esc(u.lb)}</b><small>${u.dead ? "destroyed" : u.res ? "in Reserve" : u.x == null ? "not placed yet" : `${u.n0 > 1 ? `Models ${fqCnt(u)}/${u.n0}` : `Health ${fqHPs(u)}/${u.hp}`}${u.pin ? " · Pinned" : ""}${u.tr ? " · riding" : ""}${u.done && g.phase === "play" ? " · done" : ""}`}</small></span></button>`).join("")}</div>`; }).join("");
}
function fqLeftHtml() {
  const g = FQ.g, u = FQ.tgt && fqU(FQ.tgt) || fqSel();
  return `<aside class="sk-left"><section class="sk-lb sk-lb1"><div class="sk-lh">Selected unit</div>${u ? fqCardHtml(u) : `<p class="sk-muted">Tap a unit to see its card.</p>`}</section><section class="sk-lb sk-lb2">${fqRosterHtml()}</section><section class="sk-lb sk-lb3"><div class="sk-lh">Battle log</div><ol class="sk-llog">${g.log.slice(-160).reverse().map(l => `<li class="ls${l.s}">${l.r ? `<small>R${l.r}</small> ` : ""}${esc(l.t)}</li>`).join("")}</ol></section></aside>`;
}
function fqLegend() {
  const sw = (c, t, x) => `<li><span class="fp-sw fq-sw" style="background:${c}">${x || ""}</span><span>${t}</span></li>`, g = FQ.g;
  return `<div class="sk-legmod"><div class="sk-legbox" role="dialog" aria-label="Legend"><div class="sk-leghd"><h4>Legend</h4>${fqBtn("legx", "✕")}</div><div class="sk-legbody"><h5>Units</h5><ul class="fq-leg">${sw("#24476f", pcLeg(FQ.g, "The bright ring is the Leader. Range and sight are worked out from it. Red is the AI."))}${sw("#d9b13c", "A gold ring: this unit can act now.")}${sw("#7a1b12", "Pinned. Its first short action removes the marker.", "📌")}${sw("#2a5f3a", "Hit the Dirt. Shots at it are at -1 until it next activates.", "▼")}${sw("#2f7f9f", "Overwatch. It can still react if it is Assaulted.", "👁")}${sw("#2f7f9f", "In smoke: cover and Stealthy until it next activates.", "☁")}${sw("#2f7f9f", "Shields left.", "2")}${sw("#a8741c", "Units riding inside this transport.", "+1")}</ul><h5>Moving</h5><ul class="fq-leg">${sw("#57c072", "Green: Advance, a short action.")}${sw("#e0a93c", "Amber: Sprint, a long action. Tap a ringed enemy in reach to Charge.")}</ul><h5>Terrain</h5><ul class="fq-leg">${sw("#3d6a2a", "Woods: Height 6, Difficult Terrain.")}${sw("#8b8372", "Ruins: Height 2, Difficult Terrain. Most vehicles and bikes cannot enter woods or ruins.")}${sw("#7a6045", "Craters: Height 1, Difficult Terrain.")}${sw("#5b6068", "Buildings: Height 4. Tap one to move a unit inside if it fits. Tanks and labs are solid.")}${sw("#c9a23a", "Barricades: Height 1 Obstacles.")}</ul><p>Units can Advance over Difficult Terrain and Obstacles, but not Sprint over them. A Charge can cross them and is Hindered.</p>${g.mis === 3 ? `<h5>Objectives</h5><p>Touch one with a model while the Leader is within 3". The most Unit Strength holds it.</p>` : g.mis === 5 ? "<h5>Labs</h5><p>A unit touching a lab can Search it as a short action.</p>" : ""}</div></div></div>`;
}
function fqMenuHtml() {
  const g = FQ.g, fs = !!document.fullscreenElement, canFs = !!document.documentElement.requestFullscreen, mi = (k, t, c) => `<button class="sk-mi${c ? " " + c : ""}" role="menuitem" data-fq="${k}">${t}</button>`;
  if (FQ.menu === "surr") return `<div class="sk-menu" role="menu"><p class="sk-muted">Surrender this battle? ${esc(pcPr(g, "The AI wins."))}</p>${mi("surryes", "🏳 Yes, surrender", "exit")}${mi("menuback", "Cancel")}</div>`;
  if (FQ.menu === "updates") return `<div class="sk-menu wide" role="menu">${mi("menuback", "‹ Settings")}<h4>Updates</h4><div class="sk-upd"><ul>${FQ_UPDATES.slice().reverse().map(([v, t]) => `<li><b>${esc(v)}</b> ${esc(t)}</li>`).join("")}</ul></div></div>`;
  if (FQ.menu === "legend") return fqLegend();
  if (FQ.menu === "card") { const u = fqU(FQ.cardU); return `<div class="sk-legmod"><div class="sk-legbox fq-cardbox" role="dialog" aria-label="Unit card"><div class="sk-leghd"><h4>${esc(u.n)}</h4>${fqBtn("legx", "✕")}</div><div class="sk-legbody">${ffUnitHtml(ffBase(u.q), u.q)}</div></div></div>`; }
  return `<div class="sk-menu" role="menu">${canFs ? mi("fs", fs ? "⤡ Exit full screen" : "⛶ Full screen") : ""}${pcSkipRow(FQ.g)}<label class="sk-mck"><input type="checkbox" id="fqDice" ${FQ.show ? "checked" : ""}><span>3D dice<small>Off: results appear at once in the log</small></span></label>${mi("msave", "💾 Save match")}${mi("mload", "📂 Load match")}<div class="sk-msec">Info</div>${mi("mleg", "🗺 Legend")}${mi("mrules", "📖 Firefight rules")}${mi("mupd", "🆕 Updates")}${g && g.phase !== "over" && g.round ? mi("msurr", "🏳 Surrender") : ""}${mi("newgame", "↺ New game")}${mi("close", "⏏ Exit to builder", "exit")}</div>`;
}
const FQ_PH = {roll: "Setting up", deploy: "Deployment", next: "", start: "Rolling for Command Points", play: "", end: "End Phase", over: "Game over"};
const fqPre = () => FF_FACTIONS.filter(f => ffCat(f.id).some(b => b.type === "Troop" && b.img) && ffCat(f.id).some(b => b.type === "Command" && b.img));
const fqLists = () => ffLists.filter(l => l.units && l.units.length && l.faction && l.units.some(ffBase));
const fqLim = () => { const S = FQ.setup, m = fqLists().find(l => l.id === S.p); return m && !S.limSet ? ffLimitOf(m) : +S.lim || 1000; };
const fqGet = id => id === "net-foe" ? NET.foe && String(NET.foe.id).startsWith("pre-") ? fqAuto(String(NET.foe.id).slice(4), fqLim()) : NET.foe : String(id || "").startsWith("pre-") && fqPre().some(f => "pre-" + f.id === id) ? fqAuto(id.slice(4), fqLim()) : fqLists().find(l => l.id === id) || null;
const fqMisPick = s => s === "r" ? 1 + crypto.getRandomValues(new Uint8Array(1))[0] % 5 : +s || 1;
function fqSetupHtml() {
  pcNetSet("ff", FQ.setup);
  const S = FQ.setup, P = pcSetG(S, "ff"), sv = FQ.saved, mine = fqLists(), pre = fqPre();
  if (!fqGet(S.p)) { const c = store(true, FF_CUR); S.p = mine.some(l => l.id === c) ? c : mine.length ? mine[0].id : "pre-enforcers"; }
  if (!fqGet(S.o)) S.o = "pre-" + (fqGet(S.p).faction === "veer-myn" ? "enforcers" : "veer-myn");
  const lim = fqLim(), opt = id => (mine.length ? `<optgroup label="Your lists">${mine.map(l => `<option value="${esc(l.id)}" ${l.id === id ? "selected" : ""}>${esc(l.name)} · ${esc(ffFacName(l.faction))} · ${ffPts(l)} pts</option>`).join("")}</optgroup>` : "") + `<optgroup label="Ready-made">${pre.map(f => `<option value="pre-${f.id}" ${"pre-" + f.id === id ? "selected" : ""}>${esc(ffFacName(f.id))} (ready-made)</option>`).join("")}</optgroup>`;
  const pl = fqGet(S.p), ol = fqGet(S.o), pics = l => l.units.map(q => (ffBase(q) || {}).img), cnt = l => { const C = {}; l.units.forEach(q => { const b = ffBase(q); if (b) C[b.name] = (C[b.name] || 0) + 1; }); return `${esc(ffFacName(l.faction))} · ${ffPts(l)} pts · ${Object.entries(C).map(([n, k]) => (k > 1 ? k + " " : "") + esc(n)).join(", ")}`; };
  const un = [...new Set(fqUnused(pl).concat(fqUnused(ol)))], gs = fqGuessed([pl, ol]), bad = [pl, ol].filter(l => ffIssues(l).length), mis = S.mis === "r" ? "r" : FQ_MIS[S.mis] ? +S.mis : 1;
  const notes = `${un.length ? `<p class="sk-warnline">Not used in Play AI, because there is no text for it yet: ${esc(un.join(", "))}.</p>` : ""}${gs.length ? `<p class="sk-muted"><b>Guessed keywords:</b> ${esc(gs.map(k => `${k} (${FQ_KG[k]})`).join("; "))}.</p>` : ""}<p class="sk-muted"><b>Kept simple:</b> only the Leader is moved, and the rest of the unit forms up around it. Buildings have one floor. There are no hills or roofs. Vehicles without a base count as a circle. A unit falling back may turn a little to find room. "Choose one" weapons use the best choice for the target. Only units with Aerial or Subterranean Deployment can start in Reserve. Units can start closer than 1\" to friends. Nobody can use psychic powers on units inside transports. Fortified buildings and roofs are not used.</p><p class="sk-muted">The rules are version 2, from a summary of the 2023 rulebook. Orders still come from the free rulebook and the beta, because the summary leaves them out.</p>`;
  return `<div class="sk-setup">${pcHero(verName("ff"), pcTitle(S, "ff"), "Lead a Strike Force on a colony world.")}
    ${sv ? `<div class="sk-resume"><b>Game in progress</b>: ${esc(sv.names[0])} vs ${esc(sv.names[1])}. ${fqBtn("resume", "Resume", "", "primary")} ${fqBtn("discard", "Discard")}</div>` : ""}
    ${pcMode(S, fqRender, "", "ff")}
    ${pcVs(pcArmy(0, pcNar(P, "Your Strike Force"), `<select id="fqP">${opt(S.p)}</select>`, cnt(pl), pics(pl), true), pcArmy(1, pcNar(P, "AI Strike Force"), `<select id="fqO">${opt(S.o)}</select>`, cnt(ol), pics(ol), true))}
    <div class="sk-pick"><label>Game size<select id="fqLimS">${ffLimOpts(lim).map(k => `<option value="${k}" ${lim === k ? "selected" : ""}>${k.toLocaleString("en-US")} points, ${k >= 1500 ? "72 x 48" : "48 x 48"} inches</option>`).join("")}</select></label>
      <label>Mission<select id="fqMis">${Object.entries(FQ_MIS).map(([k, t]) => [k, t[0]]).concat([["r", "Pick one at random"]]).map(([k, t]) => `<option value="${k}" ${String(mis) === k ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></label>
      <label>Table<select id="fqTer">${Object.entries(FQ_MAPS).map(([k, m]) => [k, m[0]]).concat([["x", "Random terrain"]]).map(([k, t]) => `<option value="${k}" ${(S.ter || "c") === k ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></label>
      ${P.pnp ? "" : `<label>AI skill<select id="fqDif">${Object.keys(SK_DIF).map(k => `<option value="${k}" ${(S.dif || "n") === k ? "selected" : ""}>${SK_DIF[k][0]}: ${SK_DIF[k][2]}</option>`).join("")}</select></label>`}</div>
    <p class="sk-muted">${mis === "r" ? "One of the five missions, picked when you start." : esc(FQ_MIS[mis][1])}</p>
    ${bad.length ? `<p class="sk-warnline">${esc(bad.map(l => `${l.name}: ${ffIssues(l)[0]}`).join(". "))}. You can still play it.</p>` : ""}${Math.abs(ffPts(pl) - ffPts(ol)) > lim * 0.08 ? `<p class="sk-warnline">These Strike Forces are not the same size (${ffPts(pl)} and ${ffPts(ol)} points).</p>` : ""}
    <div class="pc-go">${fqBtn("start", "Set up the battle", "", "primary sk-big")}${fqBtn("mload", "📂 Load a saved match")}${fqBtn("close", "Back to the builder")}</div>
    ${pcSec("ffnote", "Notes and guesses", notes)}${P.pnp ? "" : pcSec("ffsim", "Win-rate simulator", fqSimSetup(), !!FQ.sim)}${pcSec("ffupd", "Updates", `<ul class="sk-end">${FQ_UPDATES.slice().reverse().map(([v, t]) => `<li><b>${esc(v)}</b> ${esc(t)}</li>`).join("")}</ul>`)}</div>`;
}
function fqNotesHtml() {
  const L = FQ.notes.filter(n => Date.now() - n.at < 4300).slice(fqSmall() ? -2 : -4);
  FQ.notes = L;
  return L.length ? `<div class="sk-notes">${L.map(n => `<div class="sk-note ${n.i === "💀" ? "d" : "p"} s${n.s}" style="animation-delay:-${Date.now() - n.at}ms"><span class="sk-note-i">${n.i}</span>${esc(n.t)}</div>`).join("")}</div>` : "";
}
const fqCpH = s => `<span class="fq-pw s${s}" title="${esc(pcNar(FQ.g, s ? "The AI's" : "Your"))} Command Points">${esc(pcNar(FQ.g, s ? "AI" : "You"))} <b>${FQ.g.cp[s]}</b> CP</span>`;
function fqRender() {
  const el = document.getElementById("fq");
  if (!el || !el.classList.contains("open") || FQ.nosave || FQ.fast) return;
  pcPnpOn(FQ.g, el, FQ); PNP.save = fqSave;
  const g = FQ.g, keep = [".sk-lb1", ".sk-lb2", ".sk-panel"].map(s => { const e = el.querySelector(s); return e ? e.scrollTop : 0; }), sig = FQ.sel + "|" + FQ.tgt;
  const rot = `<div class="sk-rot"><div><div class="sk-rot-i">📱↻</div><b>Turn your phone sideways</b><p>The game only works in landscape.</p>${fqBtn("close", "⏏ Exit to builder")}</div></div>`;
  const sc = g ? g.over ? g.over.v : fqScore() : null, un = g ? {1: "points destroyed", 2: "Unit Strength in the circle", 3: "VP", 4: "points destroyed", 5: "VP"}[g.mis] : "";
  const top = g ? `<div class="sk-tbar"><b class="sk-tname">⚔ <i class="s0">${esc(g.names[0])}</i> <span>vs</span> <i class="s1">${esc(g.names[1])}</i></b><span class="sk-tvp"><i class="s0">${sc[0]}</i> – <i class="s1">${sc[1]}</i> ${un}</span><span class="sk-tsp"></span>${pcMeasBtn(FQ)}<button class="tbtn${FQ.menu ? " on" : ""}" data-fq="menu" aria-haspopup="menu" aria-expanded="${FQ.menu ? "true" : "false"}">⚙ Settings ▾</button></div>` : "";
  const bot = g ? `<div class="sk-bbar"><span class="sk-bround">${g.phase === "over" ? "Game over" : g.round ? `Round ${g.round} of ${g.maxR}` : "Setup"} · ${esc(FQ_MIS[g.mis][0])}</span>${FQ_PH[g.phase] ? `<span class="sk-bphase">${FQ_PH[g.phase]}</span>` : ""}${g.phase === "play" ? `<span class="sk-bturn s${g.side}">${esc(pcNar(g, g.side ? "AI Turn" : "Your Turn"))}</span>` : ""}${g.ev ? `<span class="sk-bphase" title="${esc(FQ_EV[g.ev][1])}">${esc(FQ_EV[g.ev][0])}</span>` : ""}<span class="sk-tsp"></span>${g.round ? fqCpH(0) + fqCpH(1) : ""}<button class="tbtn sk-vreset" data-fq="vreset" ${FQ.view ? "" : "hidden"} title="Show the whole table">⟲ Whole table</button></div>` : "";
  el.innerHTML = `<input type="file" id="fqFile" accept=".json,application/json" hidden>` + (g ? `<div class="sk-game">${top}<div class="sk-body">${fqLeftHtml()}<div class="sk-board">${fqSvg()}${fqNotesHtml()}</div></div>${bot}${FQ.menu ? fqMenuHtml() : ""}</div>` : `<div class="sk-body setup"><div class="sk-panel">${fqSetupHtml()}</div></div>`) + rot;
  fqLeftFit();
  [".sk-lb1", ".sk-lb2", ".sk-panel"].forEach((s, i) => { const e = el.querySelector(s); if (e && keep[i] && (i || FQ.lsig === sig)) e.scrollTop = keep[i]; });
  FQ.lsig = sig;
  const svg = el.querySelector("#fqSvg");
  if (svg) {
    svg.addEventListener("click", fqBoardClick);
    pcZoomBind(svg, FQ, {W: g.W, H: g.H, zoom: fqZoomAt, pick: fqDragPick, dragMove: fqDragMove, dragEnd: fqDragEnd, apply: fqApplyView});
    pcMeas(svg, FQ, {W: g.W, H: g.H, units: () => FQ.g.units.filter(u => fqVis(u) && !u.in), shape: u => ({p: fqShape(u).P}), name: u => u.lb, render: fqRender});
    fqLz(svg);
    fqFloat();
  }
}
function fqLz(svg) {
  const k = pcLz(svg, 0.8, 13, FQ.g.W), l = document.getElementById("fqLbs");
  svg.style.setProperty("--lz", k);
  if (l && Math.abs(k / FQ.lz - 1) > 0.08) l.innerHTML = fqLabels(FQ.lz = k);
}
function fqLeftFit() {
  const b = document.querySelector("#fq .sk-game .sk-body");
  if (!b) return;
  const W = b.clientWidth, H = b.clientHeight, small = H < 520;
  b.style.setProperty("--skl", Math.round(Math.max(small ? 170 : 240, Math.min(small ? 280 : 400, FQ.g.W > 48 ? W - H * 1.5 : pcRoom(W, H)))) + "px");
}
function fqApplyView() {
  if (FQ.vRaf) return;
  FQ.vRaf = requestAnimationFrame(() => {
    FQ.vRaf = 0;
    const svg = document.getElementById("fqSvg");
    if (!svg) return;
    svg.setAttribute("viewBox", pcVB(FQ, FQ.g.W, FQ.g.H));
    fqLz(svg);
    document.querySelectorAll("#fq .sk-float").forEach(x => x.remove());
    const r = document.querySelector("#fq .sk-vreset");
    if (r) r.hidden = !FQ.view;
    fqFloat();
  });
}
function fqZoomAt(cx, cy, f) { FQ.az = 0; if (pcZoomAt(FQ, document.getElementById("fqSvg"), FQ.g.W, FQ.g.H, cx, cy, f)) fqApplyView(); }
function fqAutoZoom(u) {
  if (!fqSmall() || !u || u.x == null || (FQ.view && !FQ.az)) return;
  const g = FQ.g, h = Math.max(20, Math.min(30, u.sp[1] * 2 + 5)), w = Math.min(g.W, h * (g.W > 48 ? 1.5 : 1));
  FQ.view = pcClamp({x: u.x - w / 2, y: u.y - h / 2, w, h}, g.W, g.H); FQ.az = 1;
}
function fqZoomOff() { if (FQ.az) { FQ.view = null; FQ.az = 0; } }
function fqPt(ev) {
  const svg = document.getElementById("fqSvg"), m = svg && svg.getScreenCTM();
  if (!m) return null;
  const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
  const q = p.matrixTransform(m.inverse());
  return {x: q.x, y: q.y, k: 1 / m.a};
}
function fqHit(p) {
  let b = null;
  FQ.g.units.filter(fqVis).forEach(u => {
    let d;
    if (u.in) { const q = fqPosOf(u); d = Math.hypot(p.x - q.x, p.y - q.y) - 1.25; }
    else d = Math.min(...u.M.filter(m => !m.d).map(m => Math.hypot(p.x - m.x, p.y - m.y) - u.r));
    if (d < 5 * p.k && (!b || d < b.d)) b = {u, d};
  });
  return b && b.u;
}
function fqTryTo(u, x, y) {
  const a = FQ.ask, g = FQ.g;
  if (a.k === "dep") {
    const B = fqPlay(fqMe()).find(c => c.K.Capacity && Math.hypot(c.x - x, c.y - y) < c.r + 0.3);
    if (B && fqCanEnter(u, B)) return {k: "dep", in: B.id, x: B.x, y: B.y, c: 0};
    for (let r = 0; r <= 4.5; r += 0.3) for (let i = 0; i < (r ? 16 : 1); i++) { const p = x + Math.cos(i * Math.PI / 8) * r, q = y + Math.sin(i * Math.PI / 8) * r; if (!fqDepOK(u, p, q)) return {x: p, y: q, a: u.side ? Math.PI / 2 : -Math.PI / 2, k: "dep", c: 0, P: fqForm(u, p, q, u.side ? Math.PI / 2 : -Math.PI / 2, {gap: 0.5})}; }
    return null;
  }
  const free = a.k === "ask", K = free ? {adv: 1} : fqCan(u), at = fqFace(u, x, y);
  if (K.land) { for (let r = 0; r <= 1.5; r += 0.3) for (let i = 0; i < (r ? 12 : 1); i++) { const p = x + Math.cos(i * Math.PI / 6) * r, q = y + Math.sin(i * Math.PI / 6) * r; if (!fqLandOK(u, p, q)) return {x: p, y: q, a: at, k: "land", c: 0, P: fqForm(u, p, q, 0, {})}; } return null; }
  if (!free) {
    const c = g.T.find(t => t.k === "bld" && fqIn(t, x, y)) || fqPlay(fqMe()).find(v => v !== u && v.K.Capacity && fqVis(v) && Math.hypot(v.x - x, v.y - y) < v.r + 0.2);
    if (c) for (const m of ["adv", "spr"]) { const q = K[m] && fqGoIn(u, c, fqSpd(u, m), m); if (q) return {k: m, in: c.id, x: q.x, y: q.y, c: q.cost, path: fqPath(fqField(u, fqSpd(u, m), m), q.x, q.y)}; }
    if (c) return null;
  }
  for (const m of ["adv", "spr"]) {
    if (!K[m]) continue;
    const bud = free ? a.move : fqSpd(u, m), F = fqField(u, bud, m);
    if (fqCostAt(F, x, y) > bud + 0.6) continue;
    const q = fqNearForm(u, x, y, at, {}, F, bud);
    if (q) return {...q, c: fqCostAt(F, q.x, q.y), k: m, path: fqPath(F, q.x, q.y)};
  }
  return null;
}
function fqDragPick(ev) {
  const p = fqPt(ev), u = p && fqHit(p);
  if (!u || u.side !== fqMe() || !fqMayAct(u) || FQ.mode) return null;
  const K = fqCan(u);
  return K.adv || K.spr ? u : null;
}
function fqDragMove(svg, ev) {
  const D = FQ.drag;
  if (!D.moved && Math.hypot(ev.clientX - D.x, ev.clientY - D.y) < 8) return;
  const p = fqPt(ev), u = fqU(D.id);
  if (!p) return;
  if (!D.moved) { D.moved = true; FQ.sel = u.id; document.querySelectorAll("#fq .sk-float").forEach(x => x.remove()); const K = fqCan(u); D.g = fqRchTag(u, K.adv ? fqSpd(u, "adv") : 0, "adv", K.spr ? fqSpd(u, "spr") : 0, "spr"); }
  let G = document.getElementById("fqDrag");
  if (!G) { G = document.createElementNS("http://www.w3.org/2000/svg", "g"); G.id = "fqDrag"; svg.appendChild(G); }
  const h = fqHit(p), t = h && h.side !== fqMe() ? h : null;
  D.t = t && fqOpts(u, t).length ? t.id : null;
  D.to = D.t ? null : fqTryTo(u, p.x, p.y);
  const s = D.to;
  G.innerHTML = `${D.g}${s ? `${(s.P || [[s.x, s.y]]).map(q => `<circle cx="${fqF(q[0])}" cy="${fqF(q[1])}" r="${fqF(u.r)}" class="fq-gh"/>`).join("")}<text x="${fqF(s.x)}" y="${fqF(s.y - 1.4)}" class="fq-odd">${s.k === "adv" ? "Advance" : "Sprint"} ${s.c.toFixed(1)}"</text>` : `<circle cx="${fqF(p.x)}" cy="${fqF(p.y)}" r=".8" class="fq-gh${D.t ? "" : " no"}"/>`}`;
}
function fqDragEnd(svg, ok) {
  const D = FQ.drag;
  FQ.drag = null;
  if (!D || !D.moved) return;
  FQ.dragT = Date.now();
  if (ok) Object.assign(FQ, {sel: D.id, to: D.to || null, tgt: D.t || null, opt: null, tog: []});
  fqRender();
}
function fqBoardClick(ev) {
  if (Date.now() - FQ.dragT < 350 || FQ.meas) return;
  const g = FQ.g, p = fqPt(ev), a = FQ.ask;
  if (!p) return;
  if (FQ.menu) { FQ.menu = null; fqRender(); return; }
  if (FQ.more) { FQ.more = 0; fqRender(); return; }
  const h = fqHit(p);
  if (a && a.k === "ask") {
    if (h && a.foes && a.foes.includes(h.id) && a.opts.some(o => o.v === h.id)) { fqAnswer(h.id); return; }
    if (a.unit && a.move && !(h && h.side !== fqMe())) { FQ.to = fqTryTo(fqU(a.unit), p.x, p.y); fqRender(); return; }
    if (h && !a.move) { FQ.sel = h.id; fqRender(); }
    return;
  }
  if (a && a.k === "dep") {
    const L = fqDepNext(fqMe());
    let u = fqSel();
    if (!L.includes(u)) { u = L[0]; FQ.sel = u.id; }
    if (h && !FQ.to && !(h.side === fqMe() && h.K.Capacity && fqCanEnter(u, h))) { FQ.sel = h.id; fqRender(); return; }
    const t = fqTryTo(u, p.x, p.y);
    if (t) FQ.to = t; else toast(fqDepOK(u, p.x, p.y) || "There is no room there.");
    fqRender(); return;
  }
  if (fqMy()) {
    const u = fqSel(), m = FQ.mode;
    if (u && fqMayAct(u)) {
      if (m && m.k === "pick") { if (h && m.T.includes(h.id)) fqAnswer({...m.cmd, t: h.id}); return; }
      if (m) { FQ.mode = null; fqRender(); return; }
      if (h && h.side !== fqMe()) { Object.assign(FQ, {to: null, opt: null, tog: []}); if (fqOpts(u, h).length) FQ.tgt = h.id; else { FQ.tgt = null; toast(`${fqNm(u)} cannot reach or shoot ${fqNm(h)} now.`); } fqRender(); return; }
      if (!h || h === u || FQ.to || g.act || (h.K.Capacity && fqCanEnter(u, h))) {
        const t = fqTryTo(u, p.x, p.y);
        if (t && (h !== u || FQ.to)) { FQ.to = t; FQ.tgt = null; fqRender(); return; }
        if (FQ.to || FQ.tgt) { FQ.to = null; FQ.tgt = null; fqRender(); return; }
        if (g.act) { if (!h && (fqCan(u).adv || fqCan(u).land)) toast(fqCan(u).land ? fqLandOK(u, p.x, p.y) || "There is no room there." : "It cannot get there."); return; }
      }
    }
  }
  if (h) { fqSelect(h.id); return; }
  Object.assign(FQ, {sel: g.act && g.side === fqMe() ? g.act.id : null, mode: null, to: null, tgt: null});
  if (!g.act) fqZoomOff();
  fqRender();
}
function fqSelect(id) {
  const u = fqU(id);
  if (FQ.g.act && FQ.g.side === fqMe() && u && u.side === fqMe() && FQ.g.act.id !== id) { FQ.look = id; }
  Object.assign(FQ, {more: 0, sel: id, mode: null, to: null, tgt: null, opt: null, tog: []});
  if (fqMayAct(u)) fqAutoZoom(u);
  fqRender();
}
function fqOpen() {
  let el = document.getElementById("fq");
  if (!el) {
    el = document.createElement("div");
    el.id = "fq"; el.className = "sk kp fq";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Firefight, play against the AI");
    document.body.appendChild(el);
    el.addEventListener("click", fqClick);
    el.addEventListener("change", fqChange);
  }
  if (!FQ.g) { const s = fqLoadSaved(); if (s && s.phase !== "over") FQ.saved = s; }
  el.classList.add("open");
  document.body.classList.add("sk-on");
  try { localStorage.setItem(FQ_LS + ":open", "1"); } catch (e) {}
  if (matchMedia("(pointer:coarse)").matches) pcFull(true);
  if (!FQ.fsL) { FQ.fsL = true; const f = () => { const e = document.getElementById("fq"); if (e && e.classList.contains("open") && FQ.g) fqRender(); }; document.addEventListener("fullscreenchange", f); window.addEventListener("resize", f); }
  fqRender();
  if (FQ.g && !FQ.ask && !FQ.wait && FQ.g.phase !== "over") fqGo();
}
const fqSimSetup = () => `<p class="sk-muted">The AI plays both Strike Forces against each other at the skill, mission and table picked above. They swap sides every game.</p>
    <div class="sk-pick"><label>Games<select id="fqSimN" ${FQ.sim ? "disabled" : ""}>${[10, 20, 50, 100].map(n => `<option value="${n}" ${(+FQ.setup.simN || 20) === n ? "selected" : ""}>${n}</option>`).join("")}</select></label></div>
    <p>${FQ.sim ? fqBtn("simstop", "■ Stop") : fqBtn("simrun", "▶ Run simulation")}</p><div id="fqSimOut">${fqSimHtml()}</div>`;
function fqSimRun() {
  const S = FQ.setup, pl = fqGet(S.p), ol = fqGet(S.o);
  if (!pl || !ol || FQ.sim) return;
  FQ.sim = {n: +S.simN || 20, i: 0, r: [0, 0, 0], lost: [0, 0], rd: 0, names: [pl.name, ol.name], pl, ol, lim: fqLim(), set: {...S}, dif: SK_DIF[S.dif] ? S.dif : "n", t0: Date.now()};
  Object.assign(FQ, {simRes: null, g: null, gen: null, pend: null, ask: null});
  fqRender();
  Object.assign(FQ, {auto: true, fast: true, nosave: true});
  FQ.sim.tm = setTimeout(fqSimNext, 30);
}
function fqSimNext() {
  const m = FQ.sim;
  if (!m) return;
  if (m.i >= m.n) { fqSimStop(); return; }
  const sw = m.i % 2;
  if (!FQ.gen) { fqNew(sw ? m.ol : m.pl, sw ? m.pl : m.ol, {dif: m.dif, mis: fqMisPick(m.set.mis), ter: m.set.ter, lim: m.lim}); fqSimSide(null, [m.dif, m.dif]); FQ.gen = fqMain(); FQ.pend = null; }
  fqPump(60);
  const g = FQ.g;
  if (!FQ.gen) {
    const w = g.over.w;
    if (w < 0) m.r[2]++; else m.r[w ^ sw]++;
    [0, 1].forEach(s => { m.lost[s ^ sw] += g.lost[s]; });
    m.rd += g.round; m.i++; FQ.g = null;
    fqSimUI();
  }
  m.tm = setTimeout(fqSimNext, 0);
}
function fqSimStop() {
  const m = FQ.sim;
  if (!m) return;
  clearTimeout(m.tm);
  Object.assign(FQ, {auto: false, fast: false, nosave: false, g: null, gen: null, pend: null, ask: null, sim: null, simRes: m});
  fqDirty();
  fqRender();
}
function fqSimHtml() {
  const m = FQ.sim || FQ.simRes;
  if (!m) return "";
  const n = m.i, pc = x => n ? Math.round(x * 100 / n) : 0;
  const head = FQ.sim ? `<p><b>Playing game ${Math.min(n + 1, m.n)} of ${m.n}…</b> <small>${Math.round((Date.now() - m.t0) / 1000)}s</small></p>` : `<p><b>${n} game${n === 1 ? "" : "s"} played</b>${n < m.n ? " (stopped early)" : ""} <small>${esc(SK_DIF[m.dif][0])} AI, ${esc(m.set.mis === "r" ? "random missions" : (FQ_MIS[m.set.mis] || FQ_MIS[1])[0])}</small></p>`;
  if (!n) return head;
  return `${head}<div class="fp-simres fq-simres"><span><b class="s0">${esc(m.names[0])}</b> won ${m.r[0]} (${pc(m.r[0])}%)</span><span><b class="s1">${esc(m.names[1])}</b> won ${m.r[1]} (${pc(m.r[1])}%)</span><span>Draws ${m.r[2]} (${pc(m.r[2])}%)</span></div><p class="sk-muted">Points of units lost per game: ${Math.round(m.lost[0] / n)} and ${Math.round(m.lost[1] / n)}.</p>`;
}
function fqSimUI() { const e = document.getElementById("fqSimOut"); if (e) e.innerHTML = fqSimHtml(); }
function fqLeave() {
  pcPnpOn(null);
  fqSimStop();
  clearTimeout(FQ.timer);
  FQ.gen = null; FQ.ask = null;
  if (FQ.g) { const s = fqLoadSaved(); if (s) FQ.g = null; }
  const el = document.getElementById("fq");
  if (el) el.classList.remove("open");
  document.body.classList.remove("sk-on");
  try { localStorage.removeItem(FQ_LS + ":open"); } catch (e) {}
  pcFull(false);
}
function fqResume() {
  if (!FQ.saved) return;
  if (pcNetResume(FQ)) return;
  Object.assign(FQ, {g: FQ.saved, saved: null, view: null, az: 0, ask: null, rq: [], notes: [], sel: null, mode: null, to: null, tgt: null, fx: null, way: null, shot: null});
  FQ.g.T = FQ.g.T.filter(f => FQ_TER[f.k]);
  fqDirty(); FQ.masks.clear();
  if (FQ.g.act) FQ.sel = FQ.g.act.id;
  if (FQ.g.phase === "over") { fqRender(); return; }
  fqGo();
}
window.addEventListener("load", () => {
  let re = false;
  try { re = localStorage.getItem(FQ_LS + ":open") === "1"; } catch (e) {}
  if (!re || typeof game === "undefined" || game !== "ff") return;
  setTimeout(() => { try { fqOpen(); if (FQ.saved) fqResume(); } catch (e) {} }, 60);
});
function fqStart() {
  const S = FQ.setup, pl = fqGet(S.p), ol = fqGet(S.o);
  if (!pl || !ol) return;
  FQ.saved = null; FQ.way = null; FQ.shot = null; FQ.az = 0;
  fqNew(pl, ol, {pnp: pcPnpNew(S), dif: S.dif, mis: fqMisPick(S.mis), ter: S.ter, lim: fqLim()});
  if (pcNetStart(FQ)) return;
  fqGo();
}
function fqExport() {
  const g = FQ.g, a = document.createElement("a");
  if (!g) return;
  a.href = URL.createObjectURL(new Blob([JSON.stringify({kind: "ff-play", g})], {type: "application/json"}));
  a.download = `firefight-${g.names.join("-vs-").replace(/[^\w-]+/g, "_").slice(0, 60)}-round${g.round}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function fqImport(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result), g = d && d.kind === "ff-play" ? d.g : null;
      if (!g || g.v !== 1 || !g.units) throw new Error("bad");
      clearTimeout(FQ.timer);
      pcNetDrop(FQ); FQ.saved = g; FQ.menu = null; fqResume(); toast("Match loaded");
    } catch (e) { toast("That file is not a saved Firefight match"); }
  };
  r.readAsText(file);
}
function fqChange(ev) {
  const t = ev.target, m = {fqP: "p", fqO: "o", fqLimS: "lim", fqMis: "mis", fqTer: "ter", fqDif: "dif", fqSimN: "simN"};
  if (FQ.sim) { fqSimStop(); return; }
  if (t.id === "fqFile") { if (t.files && t.files[0]) fqImport(t.files[0]); t.value = ""; return; }
  if (t.id === "fqDice") { FQ.show = t.checked; try { localStorage.setItem(FQ_LS + ":dice", t.checked ? "1" : "0"); } catch (e) {} return; }
  if (!m[t.id]) return;
  FQ.setup[m[t.id]] = t.value;
  if (t.id === "fqLimS") FQ.setup.limSet = 1;
  if (t.id === "fqP") FQ.setup.limSet = String(t.value).startsWith("pre-") ? FQ.setup.limSet : 0;
  if (t.id !== "fqSimN") { FQ.simRes = null; fqRender(); }
}
function fqClick(ev) {
  const t = ev.target.closest("[data-fq]"), g = FQ.g;
  if (!t || t.disabled) { if (ev.target.classList.contains("sk-legmod")) { FQ.menu = null; fqRender(); } return; }
  const k = t.dataset.fq, set = m => () => { FQ.menu = m; fqRender(); };
  const A = {
    close: fqLeave, start: () => { if (!FQ.sim) fqStart(); }, resume: () => { if (!FQ.sim) fqResume(); }, simrun: fqSimRun, simstop: fqSimStop,
    discard: () => { pcNetDrop(FQ); FQ.saved = null; try { localStorage.removeItem(FQ_LS); } catch (e) {} fqRender(); },
    menu: () => set(FQ.menu ? null : "main")(), menuback: set("main"), mupd: set("updates"), mleg: set("legend"), legx: set(null), msurr: set("surr"), card: () => { FQ.cardU = t.dataset.u; set("card")(); },
    surryes: () => { FQ.menu = null; if (g && g.phase !== "over") { clearTimeout(FQ.timer); FQ.gen = null; FQ.ask = null; g.over = {w: 1 - fqMe(), v: fqScore(), txt: pcQuitT(g) || "You surrender."}; g.phase = "over"; fqLog(pcQuitT(g) || "You surrender. The AI wins.", 1 - fqMe()); fqSave(); } fqRender(); },
    fs: () => { FQ.menu = null; pcFull(!document.fullscreenElement); setTimeout(fqRender, 300); },
    msave: () => { FQ.menu = null; fqExport(); fqRender(); }, mload: () => { const f = document.getElementById("fqFile"); if (f) f.click(); },
    mrules: () => { FQ.menu = null; fqRender(); openRules(); },
    newgame: () => { pcNetDrop(FQ); clearTimeout(FQ.timer); Object.assign(FQ, {menu: null, g: null, gen: null, ask: null, sel: null, view: null, way: null, shot: null}); try { localStorage.removeItem(FQ_LS); } catch (e) {} fqRender(); },
    vreset: () => { FQ.view = null; FQ.az = 0; fqApplyView(); },
    sel: () => { if (FQ.ask && FQ.ask.k === "dep") { FQ.sel = t.dataset.u; FQ.to = null; fqRender(); } else fqSelect(t.dataset.u); }
  };
  if (A[k]) { A[k](); return; }
  fqActK(k, t.dataset);
}
function fqActK(k, d) {
  const g = FQ.g, a = FQ.ask, u = fqSel(), clr = o => { Object.assign(FQ, {more: 0, mode: null, to: null, tgt: null, opt: null, tog: []}, o || {}); fqRender(); };
  if (!g || !a) return;
  if (k === "ans" && a.k === "ask" && a.opts[+d.i]) { fqAnswer(a.opts[+d.i].v); return; }
  if (k === "tox") { FQ.to = null; fqRender(); return; }
  if (a.k === "ask") { if (k === "free" && FQ.to) fqAnswer({x: FQ.to.x, y: FQ.to.y, a: FQ.to.a}); return; }
  if (a.k === "dep") {
    if (k === "depall") { FQ.sel = null; fqAnswer({all: 1}); return; }
    if (k === "hold" && a.hold) { FQ.sel = null; fqAnswer({hold: 1}); return; }
    const L = fqDepNext(fqMe()), w = L.includes(u) ? u : L[0];
    if (k === "res" && w && fqResOK(w)) { FQ.sel = null; fqAnswer({id: w.id, res: 1}); return; }
    if (k === "dep" && FQ.to && w) { const c = FQ.to.in ? {id: w.id, tr: FQ.to.in} : {id: w.id, x: FQ.to.x, y: FQ.to.y}; FQ.sel = null; fqAnswer(c); }
    return;
  }
  if (!fqMy()) return;
  if (k === "next" && g.ta && !g.act) { FQ.sel = null; fqZoomOff(); fqAnswer({k: "next"}); return; }
  if (!u || !fqMayAct(u)) return;
  const go = c => fqAnswer({...c, id: u.id});
  if (k === "more") { FQ.more = 1; fqRender(); return; }
  if (k === "mx" || k === "tx") { clr(); return; }
  if (k === "go" && FQ.to) { const t = FQ.to; go(t.k === "land" ? {k: "land", x: t.x, y: t.y} : {k: "move", mode: t.k, x: t.x, y: t.y, a: t.a, in: t.in}); return; }
  if (k === "cmd") { go({k: d.c}); return; }
  if (k === "ord") { clr({mode: {k: "ord"}}); return; }
  if (k === "ordgo") { go({k: "order", i: +d.i, b: +d.b}); return; }
  if (k === "cmdgo") { go({k: "cmd", i: +d.i}); return; }
  if (k === "smoke") { const Z = fqSmk(u); if (!Z) return; if (Z.T.length === 1) { go({k: "smoke", t: Z.T[0].id}); return; } clr({mode: {k: "pick", t: "Smoke: cover which unit?", T: Z.T.map(v => v.id), cmd: {k: "smoke", id: u.id}}}); return; }
  if (k === "medic") { clr({mode: {k: "pick", t: "Medic: help which unit?", T: fqMedT(u).filter(v => !v.in).map(v => v.id), cmd: {k: "medic", id: u.id}}}); return; }
  if (k === "end") { go({k: "end"}); return; }
  if (k === "opt") { FQ.opt = +d.i; FQ.tog = []; fqRender(); return; }
  if (k === "tog" && FQ.tgt) {
    const L = fqOpts(u, fqU(FQ.tgt)), q = FQ.opt != null ? L[FQ.opt] : L[0], all = q.S.L.map(S => S.g.k);
    if (!FQ.tog.length) FQ.tog = all;
    FQ.tog = FQ.tog.includes(d.n) ? FQ.tog.filter(n => n !== d.n) : FQ.tog.concat(d.n);
    fqRender(); return;
  }
  if (k === "fire" && FQ.tgt) { const L = fqOpts(u, fqU(FQ.tgt)), q = FQ.opt != null ? L[FQ.opt] : L[0]; if (q) fqAnswer({...q.cmd, ws: FQ.tog.slice()}); }
}
pcNetReg("ff", {X: FQ, el: "fq", open: fqOpen, resume: fqResume, render: fqRender, answer: fqAnswer, get: () => fqGet(FQ.setup.p), skip: ["tk"]});
