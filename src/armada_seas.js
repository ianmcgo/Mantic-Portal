Object.assign(AP_SCN, {11: "Blockade", 12: "Smugglers' Run", 14: "Trapped!", 17: "Coastal Raid", 18: "In Hot Water"});
Object.assign(AP_SCN_TXT, {
  11: "Zones 6\" deep along the whole north and south edges. The sea is split into six sections, three across and two deep, with no terrain in the two central ones. At the end of turn 8 add up the Crew Strength of ships that have not surrendered in each section (halved if crippled). The higher total claims it: 2 VP for a central section, 1 VP for an outer one.",
  12: "Corner zones in the south-west and south-east, 18\" apart. The Rendezvous is 24\" wide and 6\" deep in the middle of the north edge. Each side hides five loot counters (2, 1, 1, 0, 0) on its ships, two at most on a ship; a destroyed ship's loot is lost. At the end of turn 8 the loot on ships at least partly inside the Rendezvous counts, and the higher total wins. Wind from the south.",
  14: "The roll-off winner chooses to attack or defend. The defender deploys the whole fleet in the centre, then each attacker rolls a D6: 1-3 it deploys on the west edge, 4-6 on the east edge. At the end of turn 8 the attacker wins if the defender's destroyed and surrendered ships add up to at least 70% of the game size; otherwise the defender wins. Wind from the north or south.",
  17: "The roll-off winner chooses to attack or defend. Two islands mark an estuary mouth in the middle of the north edge. The defender starts anchored, split between the two north corners, with forts on the islands; the attacker starts on the south edge at steady speed. Attacking ships that leave the table between the islands score by size (XL 6, L/M 3, S/T or flier 1), and the defender scores the same for every attacker destroyed or surrendered. Wind from the south. The defender should spend at least 20% of the fleet on fortifications.",
  18: "A volcano sits in the centre and ten sailors cling to wreckage in the 12\" corridor from west to east. A ship picks up one sailor within 3\" at the end of its activation. From turn 2, before the wind roll, every ship within 12\" of the volcano rolls a D10: 8+ is lava for D6 damage, and a damage roll of 1 also sets it on fire. A ship that surrenders or is lost to boarding hands its sailors over; otherwise they go back in the sea. 8 turns: most sailors wins."
});
const AP_SA_OK = [11, 12, 14, 17, 18];
const AP_LOOTS = [2, 1, 1, 0, 0];
const AP_RDV = [12, 0, 24, 6];

const AP_SA = {
  11: {
    zones: () => [[apRect(0, 42, 48, 6)], [apRect(0, 0, 48, 6)]], names: ["South", "North"], unit: "VP",
    bad: P => apOverlap(P, apRect(16, 0, 16, 48)),
    pos: apBlockPos, score: apBlockScore,
    svg: () => `<path d="M16,0V48M32,0V48M0,24H48" class="ap-sasec"/>` + apBlockSecs().map((s, i) => `<text x="${8 + 16 * (i % 3)}" y="${i < 3 ? 12.4 : 36.4}" class="ap-satxt">${i % 3 === 1 ? 2 : 1} VP · ${s[0]}–${s[1]}</text>`).join("")
  },
  12: {
    fixed: true, wind: {fix: 4}, unit: "loot",
    zones: () => [[[[0, 48], [0, 39], [15, 48]]], [[[48, 48], [48, 39], [33, 48]]]], names: ["South-west corner", "South-east corner"],
    bad: P => apPolyD(P, apRect(...AP_RDV)) < 6,
    pre: apCargoPre, pos: apCargoPos, score: apCargoScore,
    svg: () => `<polygon points="12,0 36,0 36,6 12,6" class="ap-sabox"/><text x="24" y="3.6" class="ap-satxt">Rendezvous</text>`
  },
  14: {
    fixed: true, att: true, defFirst: true, wind: {lo: 0, hi: 4}, unit: "pts",
    zones: () => [[apRect(0, 16.5, 6, 15), apRect(42, 16.5, 6, 15)], [apRect(21, 16.5, 6, 15)]], names: ["Attack", "Defend"],
    bad: (P, Z) => Z.some(z => apPolyD(P, z) < 4),
    zsplit: ["west", "east"], score: apTrapScore
  },
  17: {
    fixed: true, att: true, alt: true, wind: {fix: 4}, unit: "VP", esc: "n",
    zones: () => [[apRect(12, 42, 24, 6)], [apRect(0, 0, 9, 9), apRect(39, 0, 9, 9)]], names: ["Attack", "Defend"],
    bad: P => apOverlap(P, apRect(9, 0, 30, 12)),
    add: [["i", 15, 3, 6], ["i", 33, 3, 6]],
    speed: u => u.side === AP.g.att ? 1 : 0,
    pos: apRaidPos, score: apRaidScore,
    done: g => g.att != null && g.turn > 0 && !g.units.some(u => u.side === g.att && !apFt(u) && (apActive(u) || (u.off && !u.off.esc && !u.dead))),
    svg: () => `<text x="24" y="2.2" class="ap-satxt">Estuary ⇧</text>`
  },
  18: {
    unit: "sailors",
    zones: () => [[apRect(12, 42, 24, 6)], [apRect(12, 0, 24, 6)]], names: ["South", "North"],
    bad: P => apPolyD(P, apTerPoly(["i", 24, 24, 6])) < 9,
    add: [["i", 24, 24, 6]], ter: apVolcSailors, start: apVolcErupt, pick: true,
    pos: (u, x, y) => apLootPull(u, x, y) - (Math.hypot(x - 24, y - 24) < 15 ? 1.5 : 0),
    score: apVolcScore,
    svg: () => `<circle cx="24" cy="24" r="15" class="ap-saring"/><text x="24" y="24.6" class="ap-satxt">🌋</text>`
  }
};
function apSA(g) { g = g || AP.g; return g ? AP_SA[g.scn] || null : null; }
function apScnNo(n) { return n > 10 ? `Seas Aflame ${n - 10}` : String(n); }
function apScnPick(v) {
  if (AP_SCN_OK.includes(+v) || AP_SA[+v]) return +v;
  if (v === "b") v = apRoll(6) <= 3 ? "r" : "s";
  if (v === "s") return AP_SA_OK[apRoll(AP_SA_OK.length) - 1];
  return v === "r" ? AP_SCN_OK[apRoll(AP_SCN_OK.length) - 1] : 1;
}
function apSaTer(g) {
  const S = AP_SA[g.scn], Z = S.zones().flat();
  g.ter = g.ter.filter(t => !Z.some(z => apOverlap(t.poly, z)) && !(S.bad && S.bad(t.poly, Z)));
  (S.add || []).forEach(f => g.ter.push({k: f[0], f: f.slice(), poly: apTerPoly(f)}));
  if (S.ter) S.ter(g);
}
function apZonesFor(u) {
  const g = AP.g, zs = apZones(g)[u.side], S = apSA(g);
  return S && S.zsplit && u.side === g.att && u.zr != null ? zs.filter((z, i) => (S.zgrp ? S.zgrp(i) : i) === u.zr) : zs;
}
function apSaOrder(left) {
  const g = AP.g, S = apSA(g);
  if (!S || !S.defFirst) return;
  const d = 1 - g.att;
  g.depSide = left[d] ? d : g.att;
  if (g.depSide === g.att && !g.zrDone && S.zsplit) {
    g.zrDone = true;
    const L = apToDeploy(g.att);
    L.forEach(u => { u.zd = apRoll(6); u.zr = u.zd <= 3 ? 0 : 1; });
    if (L.length) apLog(g, `Each attacker rolls a D6 for its zone (1-3 ${S.zsplit[0]}, 4-6 ${S.zsplit[1]}): ${L.map(u => `${u.lbl} ${u.zd}, ${S.zsplit[u.zr]}`).join("; ")}.`, g.att);
  }
}
function apSaFit(u) {
  const g = AP.g;
  if (!apSA(g) || !u) return;
  for (let n = 0; n < 5; n++) {
    const c = apSpotsIn(u, u.side);
    if (c.some(([x, y]) => [apFaceIn(x, y, u.side), 0, 90, 45, 135].some(a => !apPlaceOK(u, x, y, a) || /Alternate/.test(apPlaceOK(u, x, y, a))))) break;
    if (!g.zones) g.zones = JSON.parse(JSON.stringify(apZones(g)));
    g.zones[u.side] = g.zones[u.side].map(Z => {
      const b = apBB(Z), k = 1.2, ax = b[0] < 0.1 && b[2] > AP_W - 0.1 ? (b[0] + b[2]) / 2 : b[0] < 0.1 ? 0 : b[2] > AP_W - 0.1 ? AP_W : (b[0] + b[2]) / 2, ay = b[1] < 0.1 ? 0 : b[3] > AP_H - 0.1 ? AP_H : (b[1] + b[3]) / 2;
      return Z.map(p => [Math.max(0, Math.min(AP_W, ax + (p[0] - ax) * k)), Math.max(0, Math.min(AP_H, ay + (p[1] - ay) * k))]);
    });
    if (!g.zgrow) { g.zgrow = [0, 0]; }
    if (!g.zgrow[u.side]++) apLog(g, `${u.side ? "The AI's" : "Your"} zone is too small for the whole fleet, so it is widened.`, u.side);
  }
}
function apSaWind(g, r) { const w = apSA(g).wind || {lo: 6, hi: 2}; return w.fix != null ? w.fix : r <= 3 ? w.lo : w.hi; }
function apSaResult(pts, txt, w) {
  const g = AP.g;
  g.vp = pts.slice();
  if (g.gaveUp != null) return {pts, w: 1 - g.gaveUp, txt: g.gaveUp === 0 ? "You surrendered. The AI wins." : "The AI surrendered. You win!"};
  if (w == null) w = pts[0] === pts[1] ? -1 : pts[0] > pts[1] ? 0 : 1;
  return {pts, w, txt: `${txt || `You have ${pts[0]} ${apSA(g).unit}, the AI ${pts[1]}.`} ${w < 0 ? "Draw." : w === 0 ? "You win!" : "The AI wins."}`};
}
function apGone(g, u) { return !!(u.dead || u.surr || u.wreck || (u.off && !u.off.esc && u.off.t >= g.turn)); }
function apSaVP(u) { return apFl(u) ? 1 : apSzVP(u); }

function apBlockSec(x, y) { return Math.max(0, Math.min(2, Math.floor(x / 16))) + (y < AP_H / 2 ? 0 : 3); }
function apBlockSecs(skip) {
  const T = Array.from({length: 6}, () => [0, 0]);
  AP.g.units.forEach(u => { if (u === skip || u.side > 1 || !apActive(u) || apNs(u)) return; T[apBlockSec(u.x, u.y)][u.side] += apCS(u); });
  return T;
}
function apBlockPos(u, x, y) {
  const g = AP.g, me = apCS(u), T = apBlockSecs(u);
  let best = 0;
  T.forEach((t, i) => {
    const v = i % 3 === 1 ? 2 : 1, d = t[u.side] - t[1 - u.side], w = d > 0 ? (d > 4 ? 0.5 : 1.5) : d + me > 0 ? 5 : 1.5, cx = 8 + 16 * (i % 3), cy = i < 3 ? 12 : 36;
    const D = Math.max(0, Math.abs(x - cx) - 7, Math.abs(y - cy) - 11), s = v * w - Math.min(v * w + 4, D * 0.5);
    if (s > best) best = s;
  });
  return best * (0.4 + g.turn / 8);
}
function apBlockScore() {
  const pts = [0, 0];
  apBlockSecs().forEach((t, i) => { if (t[0] !== t[1]) pts[t[0] > t[1] ? 0 : 1] += i % 3 === 1 ? 2 : 1; });
  return apSaResult(pts);
}

function apCargoCan(u) { return !apNs(u) && u.side < 2; }
function apCargoCap(side) { const n = AP.g.units.filter(u => u.side === side && apCargoCan(u)).length; return Math.max(2, Math.ceil(AP_LOOTS.length / Math.max(1, n))); }
function apCargoShips(side) { const cap = apCargoCap(side); return AP.g.units.filter(u => u.side === side && apCargoCan(u) && (u.cg || []).length < cap); }
function apCargoPut(u, v) { (u.cg = u.cg || []).push(v); }
function apCargoAuto(side, from) {
  for (let i = from || 0; i < AP_LOOTS.length; i++) {
    const L = apCargoShips(side).map(u => ({u, s: apSt(u, "SP") * 0.4 + apSt(u, "M") * 4 - (u.cg || []).reduce((t, v) => t + v, 0) * 9 - (apSq(u) ? 15 : 0) + (AP_LOOTS[i] ? 0 : Math.random() * 25) + Math.random() * 8})).sort((p, q) => q.s - p.s);
    if (L[0]) apCargoPut(L[0].u, AP_LOOTS[i]);
  }
}
function apCargoPre(first) {
  const g = AP.g;
  if (g.cgDone) return false;
  apCargoAuto(1);
  apLog(g, "The AI hides its five loot counters on its ships.", 1);
  if (AP.auto) { apCargoAuto(0); g.cgDone = true; return false; }
  g.phase = "cargo"; g.depFirst = first; g.cgi = 0;
  apSave(); apRender();
  return true;
}
function apCargoEnd() { const g = AP.g; g.cgDone = true; apLog(g, `You hide your loot: ${g.units.filter(u => u.side === 0 && u.cg && u.cg.length).map(u => `${u.lbl} ${u.cg.join("+")}`).join(", ")}.`, 0); apStartDeploy(g.depFirst); }
function apCargoFloat() {
  const g = AP.g, v = AP_LOOTS[g.cgi];
  return {x: 24, y: 24, r: 0, h: `<span class="sk-fwhy">Loot counter ${g.cgi + 1} of 5, worth <b>${v}</b>. Which ship hides it? Two at most on a ship. The AI only sees how many a ship carries.</span>${apCargoShips(0).map(u => `<button class="tbtn" data-ap="cgput" data-v="${u.id}">${esc(u.lbl)} ${esc(u.nm)}${u.cg && u.cg.length ? ` <small>has ${u.cg.join("+")}</small>` : ""}</button>`).join("")}<button class="tbtn primary" data-ap="cgauto">Share them out for me</button>`};
}
function apCargoClick(k, d) {
  const g = AP.g;
  if (g.phase !== "cargo") return;
  if (k === "cgauto") { apCargoAuto(0, g.cgi); apCargoEnd(); return; }
  const u = apUnit(d.v);
  if (!u || !apCargoShips(0).includes(u)) return;
  apCargoPut(u, AP_LOOTS[g.cgi++]);
  if (g.cgi >= AP_LOOTS.length) { apCargoEnd(); return; }
  apSave(); apRender();
}
function apInRdv(P) { return apOverlap(P, apRect(...AP_RDV)); }
function apCargoPos(u, x, y, a) {
  const g = AP.g, L = u.cg || [], v = L.reduce((t, c) => t + c, 0), need = L.length ? 1 + v : 0.3;
  if (apNs(u)) return 0;
  const P = apCorners(u, x, y, a), d = apInRdv(P) ? 0 : apPolyD(P, apRect(...AP_RDV)), left = g.maxTurn - g.turn;
  if (left <= 1) return d === 0 ? need * (left ? 8 : 14) : -d * need * (left ? 0.6 : 1.2);
  const far = Math.max(0, d - 4 - left * apSt(u, "M") * 0.9);
  return -far * need * 0.8 - Math.max(0, d - 14) * 0.15 * need;
}
function apCargoScore() {
  const g = AP.g, pts = [0, 0], over = g.phase === "over";
  g.units.forEach(u => { if (u.cg && u.cg.length && apIn(u) && !u.surr && !u.wreck && !u.dead && apInRdv(apCorners(u))) pts[u.side] += u.cg.reduce((t, v) => t + v, 0); });
  const r = apSaResult(pts, over ? `The counters are revealed: you bring in ${pts[0]} loot, the AI ${pts[1]}.` : "");
  if (!over && !AP.auto) g.vp = [pts[0], "?"];
  return r;
}

function apFleetPts(side) { return AP.g.units.filter(u => u.side === side).reduce((t, u) => t + apCost(u), 0); }
function apTrapScore() {
  const g = AP.g, a = g.att == null ? 0 : g.att, size = Math.max(apFleetPts(0), apFleetPts(1)), need = Math.ceil(size * 0.7);
  const lost = g.units.reduce((t, u) => t + (u.side === 1 - a && (u.dead || u.surr || u.wreck) ? apCost(u) : 0), 0);
  const pts = [0, 0]; pts[a] = lost;
  return apSaResult(pts, `The defender has lost ${lost} points; the attacker needs ${need} (70% of ${size}).`, lost >= need ? a : 1 - a);
}

function apRaidPos(u, x, y, a) {
  const g = AP.g;
  if (apFt(u)) return 0;
  if (u.side === g.att) { const off = Math.max(0, Math.abs(x - 24) - 3); return -(y * 0.9 + off * (y < 16 ? 2.2 : 0.7)) - (y < 9 ? Math.abs(apRelB(u, x, y, a, {x: 24, y: -4})) * 0.08 : 0); }
  return -Math.min(10, Math.max(0, Math.hypot(x - 24, y - 9) - 9) * 0.35);
}
function apRaidScore() {
  const g = AP.g, a = g.att == null ? 0 : g.att, pts = (g.svp || [0, 0]).slice();
  g.units.forEach(u => { if (u.side === a && !apFt(u) && !(u.off && u.off.esc) && apGone(g, u)) pts[1 - a] += apSaVP(u); });
  return apSaResult(pts);
}

function apVolcSailors(g) {
  g.fl = [];
  for (let n = 0; n < 6000 && g.fl.length < 10; n++) {
    const x = 2 + Math.random() * 44, y = 18.6 + Math.random() * 10.8, c = [[x - .5, y - .5], [x + .5, y - .5], [x + .5, y + .5], [x - .5, y + .5]];
    if (g.ter.some(t => apPolyD(c, t.poly) < 3) || g.fl.some(o => Math.hypot(o.x - x, o.y - y) < 4 - (n > 4000 ? 0.7 : 0))) continue;
    g.fl.push({x: +x.toFixed(1), y: +y.toFixed(1), v: 1, up: true});
  }
}
function apLootPull(u, x, y) {
  let b = 0;
  (AP.g.fl || []).forEach(c => { const d = Math.hypot(c.x - x, c.y - y) - apLen(u) / 2, v = c.up ? c.v : 0.7, sc = d <= 3 ? 3 + v * 4 : (1 + v * 2) - Math.min(10, (d - 3) * 0.4); if (sc > b) b = sc; });
  return b;
}
function apVolcErupt() {
  const g = AP.g, V = apTerPoly(["i", 24, 24, 6]);
  if (g.turn < 2) return;
  const L = g.units.filter(u => apIn(u) && !u.dead && !apFl(u) && apPolyD(apCorners(u), V) <= 12);
  if (!L.length) return;
  const R = L.map(() => apRoll(10));
  AP.rq.push({lab: `The volcano erupts: D10 for ${L.map(u => u.lbl).join(", ")}, 8+ is hit by lava`, dice: R.map(r => pcDie("d10", r, "W", r >= 8))});
  apLog(g, `The volcano erupts: ${L.map((u, i) => `${u.lbl} ${R[i]}`).join(", ")} (8+ is hit).`);
  L.forEach((u, i) => {
    if (R[i] < 8 || u.dead) return;
    const d = apD(1, 6, u, `lava hits ${u.lbl}: D6 damage, a 1 also sets it on fire`, "W")[0];
    apDamage(u, d, "lava");
    if (d === 1 && !u.dead) apIgnite(u);
  });
}
function apVolcScore() {
  const g = AP.g, pts = [0, 0];
  g.units.forEach(u => { if (u.side < 2 && u.lt && !u.dead) pts[u.side] += u.lt.length; });
  return apSaResult(pts);
}

function apSaBox(g) {
  const S = apSA(g);
  let x = "";
  if (S.att && g.att != null) x += `<p class="sk-muted">${g.att ? "You defend" : "You attack"}.</p>`;
  if (g.scn === 12) { const L = g.units.filter(u => u.cg && u.cg.length && !u.dead); x += L.length ? `<p class="sk-muted">Loot: ${L.map(u => `<b class="s${u.side}">${esc(u.lbl)}</b> ${u.side && g.phase !== "over" ? "?".repeat(u.cg.length) : u.cg.join("+")}`).join(", ")}</p>` : ""; }
  if (g.scn === 14 && g.att != null) x += `<p class="sk-muted">${esc(apTrapScore().txt.replace(/ (You win!|The AI wins\.)$/, ""))}</p>`;
  if (g.scn === 18) { const L = g.units.filter(u => u.lt && u.lt.length && !u.dead); x += `<p class="sk-muted">Sailors aboard: ${L.length ? L.map(u => `<b class="s${u.side}">${esc(u.lbl)}</b> ${u.lt.length}`).join(", ") : "none yet"}.</p>`; }
  return x;
}
