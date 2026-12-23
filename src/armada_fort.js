const AP_FTMM = {M: 30, L: 50, XL: 75};
function apFt(u) { const b = apB(u); return !!b && b.type === "Fortification"; }
function apNs(u) { return apFl(u) || apFt(u); }
function apFtSide(u) { return (AP_FTMM[(apB(u) || {}).size] || 50) / AP_MM; }
function apFtSea(u) { return /sea fort/i.test((apB(u) || {}).name || ""); }
function apMG(u) { return ["Master Gunner", "Artillery Master"].find(n => apOnce(u, n)) || null; }
function apLC(u) { return ["Lucky Crew", "Captain of the Guard"].find(n => apOnce(u, n)) || null; }
function apWr(p, t) { return AP_WR[t] + (p.rb || 0); }

function apFtHost(P) {
  let best = -1, bd = 0.3;
  AP.g.ter.forEach((t, i) => { if (!["s", "i", "h"].includes(t.k)) return; const d = apPolyD(P, t.poly); if (d < bd) { bd = d; best = i; } });
  return best;
}
function apFtWhy(u, x, y, a) {
  const g = AP.g, P = apCorners(u, x, y, a == null ? 0 : a), sea = apFtSea(u);
  if (apOffTable(P)) return "It must be on the table.";
  const Z = apZones(g)[u.side];
  if (!Z.some(z => P.every(p => apInZ(p, z) || z.some((q, i) => apSegD(p, q, z[(i + 1) % z.length]) <= 12)))) return "It must be wholly within 12\" of your deployment zone.";
  const h = apFtHost(P);
  if (apSA(g) && apSA(g).ftBad && apSA(g).ftBad(P)) return "This scenario keeps that spot clear.";
  if (h < 0 && !sea) return "It must stand on or touch a sandbank, an island or the shore.";
  if (g.ter.some((t, i) => i !== h && t.k !== "q" && apPolyD(P, t.poly) < 3)) return `It must be 3" away from ${sea && h < 0 ? "terrain" : "other terrain"}.`;
  for (const v of g.units) {
    if (v === u || v.x == null || v.dead) continue;
    const d = apPolyD(P, apCorners(v));
    if (apFt(v) && !v.nb) { if (v.side === u.side && d < 3) return "It must be 3\" away from your other fortifications."; if (v.side !== u.side && d < 12) return "It must be 12\" away from an enemy fortification."; }
    else if (d < 0.05) return `Too close to ${v.lbl}.`;
  }
  return "";
}
function apFtSpots(u) {
  const g = AP.g, key = u.id + "|" + g.units.filter(v => apFt(v) && v.x != null).length + "|" + g.ter.length;
  if (AP.fts && AP.fts.key === key && AP.fts.g === g) return AP.fts.L;
  const L = [];
  for (let x = 0.75; x <= AP_W - 0.5; x += 0.5) for (let y = 0.75; y <= AP_H - 0.5; y += 0.5) if (!apFtWhy(u, x, y, 0)) L.push([x, y]);
  AP.fts = {key, g, L};
  return L;
}
function apFtBank(u) {
  const g = AP.g, Zs = apZones(g), C = [];
  for (let x = 3; x <= AP_W - 3; x += 1.5) for (let y = 3; y <= AP_H - 3; y += 1.5) for (const a of [0, 90]) {
    const f = ["s", x, y, a], P = apTerPoly(f);
    if (apSA(g) && apSA(g).bad && apSA(g).bad(P, Zs.flat())) continue;
    if (apOffTable(P) || g.ter.some(t => apPolyD(P, t.poly) < 4) || Zs.some(zs => zs.some(z => apOverlap(P, z)))) continue;
    if (g.units.some(v => v.x != null && !v.dead && apPolyD(P, apCorners(v)) < (apFt(v) ? v.side === u.side ? 3 : 10 : 4))) continue;
    if ((g.fl || []).some(c => Math.hypot(c.x - x, c.y - y) < 3.5)) continue;
    C.push({f, P, s: -Math.hypot(x - AP_W / 2, y - AP_H / 2) + Math.random() * 6});
  }
  C.sort((p, q) => q.s - p.s);
  for (const c of C) {
    g.ter.push({k: "s", f: c.f, poly: c.P});
    if (!apFtWhy(u, c.f[1], c.f[2], 0)) { AP.fts = null; apLog(g, `This sea has no ground for ${u.side ? "the AI's" : "your"} ${u.lbl} ${u.nm}, so a sandbank is added for it.`, u.side); return; }
    g.ter.pop();
  }
}
function apFtLeft(side) { return AP.g.units.filter(u => u.side === side && apFt(u) && u.x == null); }
function apFtDeploy(first) {
  const g = AP.g;
  if (g.ftDone || !g.units.some(u => apFt(u) && u.x == null)) { g.ftDone = true; return false; }
  g.phase = "forts"; g.depFirst = first;
  if (apFtLeft(0).length && apFtLeft(1).length) {
    let a = apRoll(6), b = apRoll(6);
    while (a === b) { a = apRoll(6); b = apRoll(6); }
    g.depSide = a > b ? 0 : 1;
    apLog(g, `Fortification roll-off: you ${a}, AI ${b}. ${g.depSide ? "The AI places" : "You place"} the first fortification.`);
  } else g.depSide = apFtLeft(0).length ? 0 : 1;
  apSave();
  apFtNextPlace();
  return true;
}
function apFtNextPlace() {
  const g = AP.g;
  if (g.phase !== "forts") return;
  AP.place = null;
  const n = [apFtLeft(0).length, apFtLeft(1).length];
  if (!n[0] && !n[1]) { g.ftDone = true; apStartDeploy(g.depFirst); return; }
  if (!n[g.depSide]) g.depSide = 1 - g.depSide;
  const u = apFtLeft(g.depSide)[0];
  if (!apFtSpots(u).length) apFtBank(u);
  if (!apFtSpots(u).length) {
    g.units = g.units.filter(v => v !== u);
    apLog(g, `There is nowhere on this sea for ${u.side ? "the AI's" : "your"} ${u.lbl} ${u.nm} to stand, so it is left out of this battle.`, u.side);
    toast(`${u.nm}: no legal spot on this sea, left out`);
    g.depSide = 1 - g.depSide;
    apFtNextPlace();
    return;
  }
  if (g.depSide === 1 || AP.auto) {
    apSave(); apRender();
    clearTimeout(AP.timer);
    AP.timer = setTimeout(() => apFtAIPlace(u), AP.fast ? 0 : 350);
    return;
  }
  AP.place = {id: u.id, x: null, y: null, a: 0};
  apSave(); apRender();
}
function apFtSet(u, x, y, a) {
  const g = AP.g;
  u.x = x; u.y = y; u.a = a; u.sp = 0; u.host = apFtHost(apCorners(u));
  const t = u.host >= 0 ? g.ter[u.host] : null;
  apLog(g, `${u.side ? "The AI builds" : "You build"} ${u.lbl} ${u.nm}${t ? ` on ${t.k === "s" ? "a sandbank" : t.k === "h" ? "the harbour" : "an island"}` : " in open water"}.`, u.side);
  AP.place = null;
  g.depSide = 1 - g.depSide;
  apFtNextPlace();
}
function apFtAIPlace(u) {
  const g = AP.g;
  if (g.phase !== "forts" || u.x != null) return;
  const Z = apZones(g)[u.side], E = apZones(g)[1 - u.side].map(apCent), tower = apFtSide(u) < 1.5;
  let best = null;
  apFtSpots(u).forEach(([x, y]) => {
    const e = Math.min(...E.map(c => Math.hypot(c[0] - x, c[1] - y))), mid = Math.hypot(x - AP_W / 2, y - AP_H / 2);
    const s = -mid * 0.5 - Math.abs(e - (tower ? 22 : 18)) * 0.4 - (Z.some(z => apInZ([x, y], z)) ? 12 : 0) + Math.random() * 2;
    if (!best || s > best.s) best = {x, y, s};
  });
  apFtSet(u, best.x, best.y, 0);
}
function apFtTap(p) {
  const g = AP.g, pl = AP.place;
  if (!pl || g.phase !== "forts" || g.depSide !== 0) return;
  const u = apUnit(pl.id);
  let x = p.x, y = p.y, why = apFtWhy(u, x, y, pl.a);
  if (why) {
    let b = null;
    apFtSpots(u).forEach(s => { const d = Math.hypot(s[0] - p.x, s[1] - p.y); if (d < 2.2 && (!b || d < b.d) && !apFtWhy(u, s[0], s[1], pl.a)) b = {s, d}; });
    if (b) { [x, y] = b.s; why = ""; }
  }
  pl.x = x; pl.y = y; pl.why = why;
  apRender();
}
function apFtPlace() {
  const pl = AP.place, u = pl && apUnit(pl.id);
  if (!u || pl.x == null) return;
  const why = apFtWhy(u, pl.x, pl.y, pl.a);
  if (why) { toast(why); return; }
  apFtSet(u, pl.x, pl.y, pl.a);
}
function apFtPlaceFloat() {
  const pl = AP.place, u = apUnit(pl.id), rot = `<button class="tbtn" data-ap="rot" data-d="-15">↺ 15°</button><button class="tbtn" data-ap="rot" data-d="15">↻ 15°</button>`;
  if (pl.x == null) return {...apDepXY(), r: 0, h: `<span class="sk-fwhy">Tap a yellow dot to build ${esc(u.lbl)} ${esc(u.nm)}${apFtSea(u) ? " (in open water or on terrain)" : ""}. It never moves.</span>`};
  return {x: pl.x, y: pl.y, r: apFtSide(u) / 2 + 0.6, h: `${pl.why ? `<span class="sk-fwhy">${esc(pl.why)}</span>` : ""}${rot}<button class="tbtn primary" data-ap="place" ${pl.why ? "disabled" : ""}>✓ Build ${esc(u.lbl)}</button>`};
}
function apFtSpotSvg() {
  const g = AP.g, pl = AP.place;
  if (g.phase !== "forts" || !pl) return "";
  return apFtSpots(apUnit(pl.id)).filter(s => Math.round(s[0] * 4) % 4 === 3 && Math.round(s[1] * 4) % 4 === 3 || apFtSpots(apUnit(pl.id)).length < 40).map(s => `<circle cx="${s[0]}" cy="${s[1]}" r=".2" class="ap-fdot"/>`).join("");
}

function apFtEnd() {
  const g = AP.g;
  if (g.ftT !== g.turn) {
    g.ftT = g.turn;
    const L = [0, 1].map(s => g.units.filter(u => u.side === s && apFt(u) && (apActive(u) || apTowerUp(u))));
    let f = 0;
    if (L[0].length && L[1].length) { const r = apRoll(6); f = r <= 3 ? 0 : 1; apLog(g, `End phase: a die decides which fortification goes first (${r}): ${f ? "the AI's" : "yours"}.`); }
    g.ftq = [];
    while (L[0].length || L[1].length) { if (L[f].length) g.ftq.push(L[f].shift().id); f = 1 - f; }
  }
  if (!g.ftq || !g.ftq.length) return false;
  apFtNext();
  return true;
}
function apFtNext() {
  const g = AP.g;
  if (g.phase !== "end") return;
  g.act = null;
  while (g.ftq.length) {
    const u = apUnit(g.ftq.shift());
    if (!u || !(apActive(u) || apTowerUp(u))) continue;
    u.fd = {};
    g.act = {id: u.id, ph: "start", i: 0, n: 0, stop: true};
    AP.sel = u.id;
    apFtAct(u);
    return;
  }
  apEndPhase();
}
function apFtAct(u) {
  const g = AP.g, A = g.act;
  if (u.blaze && !A.fire) {
    if (!apIsAI(u)) { A.ph = "fire"; apSave(); apRender(); return; }
    apFireTest(u, u.dmg + 10 >= apSt(u, "SP") || !apShots(u).length);
    return;
  }
  if (!A.dock) {
    A.dock = true;
    if (apHas(u, "Repair Dock")) {
      const P = apCorners(u), v = g.units.filter(w => w.side === u.side && !apNs(w) && apActive(w) && !apSq(w) && w.sp === 0 && w.dmg > 0 && !w.blaze && !apGd(w) && apPolyD(P, apCorners(w)) <= 4).sort((p, q) => q.dmg - p.dmg)[0];
      if (v) {
        const r = apRoll(6), b = (v.crew === 2 ? 2 : 0) + (apSize(v) >= 4 ? 2 : 0) + (apHas(v, "Master Carpenter") ? 1 : 0), n = Math.min(v.dmg, r + b);
        v.dmg -= n;
        AP.rq.push({pr: [u.id, v.id], lab: `${u.lbl} Repair Dock mends ${v.lbl}: D6${b ? ` +${b}` : ""}`, dice: [pcDie("d6", r, u.side ? "A" : "S", true)]});
        apLog(g, `${u.lbl}'s Repair Dock removes ${n} damage from ${v.lbl} ${v.nm}.`, u.side);
        apShow(() => apFtAct(u), `${u.lbl} Repair Dock`, "");
        return;
      }
    }
  }
  A.ph = "done";
  AP.shc = null;
  apShootStart(u, false);
}
function apFtExplode(u) { const g = AP.g; u.dead = g.turn || 1; u.blaze = false; apLog(g, `${u.lbl} ${u.nm} explodes and is destroyed. Nothing around it is harmed.`, u.side); }
function apFtWitch(u, v, dmg) {
  if (!apFt(u) || dmg <= 0 || !apOnce(u, "Witch-fire") || v.dead || v.kr || v.blaze || apFt(v) || v.wreck) return;
  apUse(u, "Witch-fire");
  const r = apD(1, 6, u, `Witch-fire: 4+ sets ${v.lbl} ablaze`, "W")[0];
  apLog(AP.g, `${u.lbl}'s Witch-fire: rolled ${r}, ${r >= 4 ? "the target burns" : "it does not catch"}.`, u.side);
  if (r >= 4) apIgnite(v);
}
function apFtVal(v) { return apFt(v) ? Math.max(0.35, Math.min(1, apCost(v) / Math.max(1, apSt(v, "SP")))) : 1; }

function apFtSvg(u) {
  const h = apFtSide(u) / 2, n = v => (v * h).toFixed(3), nm = (apB(u) || {}).name || "", z = apSize(u);
  const tow = (x, y, r) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" class="ap-tow"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r * .62)}" class="ap-tow in"/>`;
  const flag = `<path d="M0,0V${n(-.55)}L${n(.42)},${n(-.4)}L0,${n(-.24)}" class="ap-fflag"/>`;
  const wall = r => `<rect x="${n(-r)}" y="${n(-r)}" width="${n(2 * r)}" height="${n(2 * r)}" rx=".08" class="ap-wall"/><rect x="${n(-r * .74)}" y="${n(-r * .74)}" width="${n(r * 1.48)}" height="${n(r * 1.48)}" rx=".05" class="ap-yard2"/>`;
  if (/emplacement/i.test(nm)) return `<path d="M${n(-.85)},${n(.3)}A${n(.88)},${n(.88)} 0 0 1 ${n(.85)},${n(.3)}L${n(.55)},${n(.3)}A${n(.56)},${n(.56)} 0 0 0 ${n(-.55)},${n(.3)}Z" class="ap-wall"/>${/mortar/i.test(nm) ? `<circle r="${n(.32)}" class="ap-bar"/><circle r="${n(.17)}" class="ap-tow in"/>` : `<path d="M${n(-.12)},${n(.5)}V${n(-.75)}H${n(.12)}V${n(.5)}Z" class="ap-bar"/>`}`;
  if (/watchtower/i.test(nm)) return `${tow(0, 0, .72)}${flag}`;
  return `${wall(.74)}${[[-.72, -.72], [.72, -.72], [.72, .72], [-.72, .72]].map(p => tow(p[0], p[1], .26)).join("")}${z === 5 ? `<rect x="${n(-.34)}" y="${n(-.34)}" width="${n(.68)}" height="${n(.68)}" class="ap-wall"/>` : tow(0, 0, .28)}${flag}`;
}
