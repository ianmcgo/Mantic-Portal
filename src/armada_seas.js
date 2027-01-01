Object.assign(AP_SCN, {11: "Blockade", 12: "Smugglers' Run", 13: "Prize Salvage", 14: "Trapped!", 15: "A Daring Rescue", 16: "Capture the Fort", 17: "Coastal Raid", 18: "In Hot Water", 19: "The Hunt for Dread Orctober", 20: "The Haunted Isles"});
Object.assign(AP_SCN_TXT, {
  11: "Zones 6\" deep along the whole north and south edges. The sea is split into six sections, three across and two deep, with no terrain in the two central ones. At the end of turn 8 add up the Crew Strength of ships that have not surrendered in each section (halved if crippled). The higher total claims it: 2 VP for a central section, 1 VP for an outer one.",
  12: "Corner zones in the south-west and south-east, 18\" apart. The Rendezvous is 24\" wide and 6\" deep in the middle of the north edge. Each side hides five loot counters (2, 1, 1, 0, 0) on its ships, two at most on a ship; a destroyed ship's loot is lost. At the end of turn 8 the loot on ships at least partly inside the Rendezvous counts, and the higher total wins. Wind from the south.",
  13: "An abandoned ship drifts in the exact centre with an artefact aboard. Grapple it, then pass a skill test to find the artefact. If enemies are grappled to it too, win a boarding action first and search at -1. A carrier that loses a boarding action hands the artefact to the winner; if it is destroyed the counter drops in the sea, and any ship (not a squadron) that ends a move step within 2\" picks it up. Whoever carries it at the end of turn 8 wins; if nobody does, it is a draw.",
  14: "The roll-off winner chooses to attack or defend. The defender deploys the whole fleet in the centre, then each attacker rolls a D6: 1-3 it deploys on the west edge, 4-6 on the east edge. At the end of turn 8 the attacker wins if the defender's destroyed and surrendered ships add up to at least 70% of the game size; otherwise the defender wins. Wind from the north or south.",
  15: "The roll-off winner chooses to attack or defend. One defending ship carries a captured captain west from the east edge. Half the attackers start in the western corners (D6: 1-3 north-west, 4-6 south-west), the rest arrive the same way at the start of turn 3. The carrier cannot be shot at. After each boarding action against it the boarder takes a skill test (+1 if it won, -1 if it lost) to take the captain. The defender wins at once if the carrier leaves by the west edge between the dashed lines, the attacker by the east edge. Otherwise after turn 8: 5 VP for holding the captain, plus 6 / 3 / 1 VP for each enemy XL / L or M / smaller ship lost. Wind from the east.",
  16: "An abandoned fort stands on the central island. The first ship to end its activation anchored within 4\" of it puts its crew ashore: the side holds the Fort, and that ship has Crew Strength 0 and may only turn on the spot until the crew return. A ship anchored within 4\" of an enemy-held Fort may storm it as its only action: both sides roll their Crew Strength and the higher damage holds the Fort. The losing crew take a nerve test at +1 to get back to their ship, or it is left with no crew. In the end phase the holder fires the Fort's guns (3H 4L) at -1, more if it was fought over this turn. Boarding a ship with no crew does 6 damage a hit. Whoever holds the Fort at the end of turn 8 wins.",
  17: "The roll-off winner chooses to attack or defend. Two islands mark an estuary mouth in the middle of the north edge. The defender starts anchored, split between the two north corners, with forts on the islands; the attacker starts on the south edge at steady speed. Attacking ships that leave the table between the islands score by size (XL 6, L/M 3, S/T or flier 1), and the defender scores the same for every attacker destroyed or surrendered. Wind from the south. The defender should spend at least 20% of the fleet on fortifications.",
  18: "A volcano sits in the centre and ten sailors cling to wreckage in the 12\" corridor from west to east. A ship picks up one sailor within 3\" at the end of its activation. From turn 2, before the wind roll, every ship within 12\" of the volcano rolls a D10: 8+ is lava for D6 damage, and a damage roll of 1 also sets it on fire. A ship that surrenders or is lost to boarding hands its sailors over; otherwise they go back in the sea. 8 turns: most sailors wins.",
  19: "A giant orc hulk crosses the table from west to east, 6\" at the very end of each turn. It cannot be sunk, slowed or shot. Grapple it and board: each full 5 boarding damage a side does in a turn is 1 VP, 5 at most a turn, and its goblins (Crew Strength 4) fight back. When it moves it breaks every grapple, ships in its path must evade or suffer a collision from an extra large ship, and then it fires at the closest ship in each arc (1C front and rear, 5C broadsides). You also score 1 / 3 / 5 VP for each enemy M / L / XL ship lost. Most VP after turn 8 wins.",
  20: "A treasure island sits in the centre and two ghost ships guard it. In each end phase small and tiny ships within 3\" of it dig up 3 VP (6 at most), larger ships within 5\" dig up 1. A ship within 1\" of a larger friend may hand its VP over instead of shooting. Then each ghost ship turns to the closest ship and moves 8\" straight through everything: ships it touches take D6 damage, +1 per VP carried. Within 4\" of a ghost ship, shooting, boarding and skill tests are at -1. After turn 8 count the VP on your medium and larger ships, plus 3 VP for each enemy L or XL ship lost and 1 for each smaller one."
});
const AP_SA_OK = [11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
const AP_NB = {
  prize: {id: "nbp", name: "Abandoned ship", type: "Neutral", size: "L", stats: {M: 0, Nv: 9999, SP: 99999, CS: 0}, arcs: {}, special: []},
  hulk: {id: "nbh", name: "Dread Orctober", type: "Neutral", size: "XL", stats: {M: 6, Nv: 9999, SP: 99999, CS: 4}, arcs: {front: ["1C"], rear: ["1C"], broadside: ["5C"]}, special: []},
  tower: {id: "nbt", name: "The Fort", type: "Fortification", size: "L", stats: {M: 0, Nv: 9999, SP: 99999, CS: 0}, arcs: {all: ["3H", "4L"]}, special: []},
  ghost: {id: "nbg", name: "Ghost ship", type: "Neutral", size: "M", stats: {M: 8, Nv: 9999, SP: 99999, CS: 0}, arcs: {}, special: []}
};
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
  13: {
    unit: "artefact",
    zones: () => [[apRect(12, 42, 24, 6)], [apRect(12, 0, 24, 6)]], names: ["South", "North"],
    bad: P => apPolyD(P, apRect(22, 23.4, 4, 1.2)) < 8,
    ter: g => { g.pz = true; g.units.push(apNbUnit("prize", "PZ", 24, 24, 90, {ground: true, surr: true})); },
    pos: apPrizePos, score: apPrizeScore, step: apArtPick, act: apArtSweep, end: apArtSweep,
    board: apArtBoard, grapAI: apPrizeGrapAI, choice: apPrizeChoice,
    svg: g => g.artxy ? `<g class="ap-coin up" transform="translate(${g.artxy.x.toFixed(2)} ${g.artxy.y.toFixed(2)})"><circle r="0.7"/><text y="0.26">🏺</text></g><circle cx="${g.artxy.x.toFixed(2)}" cy="${g.artxy.y.toFixed(2)}" r="2" class="ap-saring"/>` : ""
  },
  14: {
    fixed: true, att: true, defFirst: true, wind: {lo: 0, hi: 4}, unit: "pts",
    zones: () => [[apRect(0, 16.5, 6, 15), apRect(42, 16.5, 6, 15)], [apRect(21, 16.5, 6, 15)]], names: ["Attack", "Defend"],
    bad: (P, Z) => Z.some(z => apPolyD(P, z) < 4),
    zsplit: ["west", "east"], score: apTrapScore
  },
  15: {
    fixed: true, att: true, defFirst: true, wind: {fix: 2}, unit: "VP",
    zones: () => [AP_RZ, [apRect(36, 18, 12, 12)]], names: ["Attack", "Defend"],
    bad: P => apOverlap(P, apRect(0, 18, 48, 12)),
    zsplit: ["north-west", "south-west"], pre: apRescuePre, speed: u => u.side === AP.g.att ? 3 : 1, wind2: apRescueWave,
    escE: u => u.capt ? u.side === AP.g.att ? "ce" : "cw" : "",
    pos: apRescuePos, score: apRescueScore, fought: apCaptTest, act: apCaptSweep, end: apCaptSweep, grapAI: apRescueGrapAI, choice: apRescueChoice,
    done: g => g.capEsc != null,
    svg: () => `<path d="M0,18H48M0,30H48" class="ap-sasec"/><text x="6.6" y="29" class="ap-satxt">⇦ Defender</text><text x="41.4" y="19.6" class="ap-satxt">Attacker ⇨</text>`
  },
  16: {
    fixed: true, wind: {lo: 5, hi: 1}, unit: "Fort",
    zones: () => AP_SA[20].zones(), names: ["South-east corner", "North-west corner"],
    bad: P => apPolyD(P, apTerPoly(["i", 24, 24, 6])) < 6,
    ftBad: P => apPolyD(P, apTerPoly(["i", 24, 24, 6])) < 6,
    add: [["i", 24, 24, 6]],
    ter: g => { g.tf = {own: null, cs: 0}; g.units.push(apNbUnit("tower", "TF", 24, 24, 0, {host: g.ter.findIndex(t => t.f[1] === 24 && t.f[2] === 24)})); },
    pos: apSfPos, score: apSfScore, act: apSfClaim,
    svg: g => `<circle cx="24" cy="24" r="7" class="ap-saring"/>`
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
  },
  19: {
    unit: "VP",
    zones: () => [[apRect(12, 42, 24, 6)], [apRect(12, 0, 24, 6)]], names: ["South", "North"],
    bad: P => apOverlap(P, apRect(0, 20, 48, 8)),
    ftBad: P => apOverlap(P, apRect(0, 20, 48, 8)),
    ter: g => { const h = apNbUnit("hulk", "HK", 0, 24, 90, {ground: true}); h.x = apLen(h) / 2 + 0.01; g.units.push(h); },
    pos: apHulkPos, score: apHulkScore, end: apHulkEnd, grapAI: apHulkGrapAI,
    svg: () => `<path d="M0,24H48" class="ap-sasec"/>`
  },
  20: {
    fixed: true, wind: {lo: 5, hi: 1}, unit: "VP",
    zones: () => [[[[48, 48], [33, 48], [48, 33]]], [[[0, 0], [15, 0], [0, 15]]]], names: ["South-east corner", "North-west corner"],
    bad: P => apPolyD(P, apTerPoly(["i", 24, 24, 7])) < 6 || [13.5, 34.5].some(c => apPolyD(P, apRect(c - 1.5, c - 1.5, 3, 3)) < 1.5),
    add: [["i", 24, 24, 7]],
    ter: g => { [[-1, 315], [1, 135]].forEach(([d, a], i) => { const u = apNbUnit("ghost", "G" + (i + 1), 24 + d * 8, 24 + d * 8, a); g.units.push(u); apGhost0(u, d); }); },
    pos: (u, x, y, a) => apScnPos(u, x, y, a) * (apNs(u) ? 0 : 1.7) - apGhosts().reduce((t, k) => t + (Math.hypot(k.x - x, k.y - y) < 5.5 ? 2.5 : 0), 0),
    score: apHauntScore, step: apGhostStep, act: apGhostNudge, end: apGhostEnd,
    svg: g => `<text x="24" y="24.5" class="ap-satxt">Treasure</text>` + apGhosts().map(k => `<circle cx="${k.x.toFixed(2)}" cy="${k.y.toFixed(2)}" r="5" class="ap-saring"/>`).join("")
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
  if (!pcP(g)) { apCargoAuto(1); apLog(g, "The AI hides its five loot counters on its ships.", 1); }
  if (AP.auto) { apCargoAuto(0); g.cgDone = true; return false; }
  g.phase = "cargo"; g.depFirst = first; g.cgi = 0; g.cgS = 0;
  apSave(); apRender();
  return true;
}
function apCargoEnd() {
  const g = AP.g;
  if (pcP(g)) {
    apLog(g, `${g.cgS ? "The AI hides" : "You hide"} five loot counters.`, g.cgS);
    if (!g.cgS) { g.cgS = 1; g.cgi = 0; apSave(); apRender(); return; }
  }
  g.cgDone = true;
  if (pcP(g)) { apStartDeploy(g.depFirst); return; }
  apLog(g, `You hide your loot: ${g.units.filter(u => u.side === 0 && u.cg && u.cg.length).map(u => `${u.lbl} ${u.cg.join("+")}`).join(", ")}.`, 0); apStartDeploy(g.depFirst); }
function apCargoFloat() {
  const g = AP.g, v = AP_LOOTS[g.cgi];
  return {x: 24, y: 24, r: 0, h: `<span class="sk-fwhy">Loot counter ${g.cgi + 1} of 5, worth <b>${v}</b>. Which ship hides it? Two at most on a ship. ${esc(pcPr(g, "The AI"))} only sees how many a ship carries.</span>${apCargoShips(g.cgS || 0).map(u => `<button class="tbtn" data-ap="cgput" data-v="${u.id}">${esc(u.lbl)} ${esc(u.nm)}${u.cg && u.cg.length ? ` <small>has ${u.cg.join("+")}</small>` : ""}</button>`).join("")}<button class="tbtn primary" data-ap="cgauto">Share them out for me</button>`};
}
function apCargoClick(k, d) {
  const g = AP.g;
  if (g.phase !== "cargo") return;
  if (k === "cgauto") { apCargoAuto(g.cgS || 0, g.cgi); apCargoEnd(); return; }
  const u = apUnit(d.v);
  if (!u || !apCargoShips(g.cgS || 0).includes(u)) return;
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
  if (!over && !AP.auto) g.vp = [pcP(g) ? "?" : pts[0], "?"];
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
  if (g.scn === 12) { const L = g.units.filter(u => u.cg && u.cg.length && !u.dead); x += L.length ? `<p class="sk-muted">Loot: ${L.map(u => `<b class="s${u.side}">${esc(u.lbl)}</b> ${apCgHid(u) ? "?".repeat(u.cg.length) : u.cg.join("+")}`).join(", ")}</p>${pcP(g) && !pcNetG(g) && g.phase !== "over" && g.cgDone ? `<button class="tbtn" data-ap="peek">${AP.peek === apMe() ? "Hide my loot" : "👁 Show my loot"}</button>` : ""}` : ""; }
  if (g.scn === 14 && g.att != null) x += `<p class="sk-muted">${esc(apTrapScore().txt.replace(/ (You win!|The AI wins\.)$/, ""))}</p>`;
  if (g.scn === 13) { const h = apArtHolder(); x += `<p class="sk-muted">${g.pz ? "The artefact is still on the abandoned ship." : h ? `<b class="s${h.side}">${esc(h.lbl)}</b> ${esc(h.nm)} carries the artefact.` : g.artxy ? "The artefact is floating in the sea." : "The artefact is lost."}</p>`; }
  if (g.scn === 15 && g.att != null) { const c = g.units.find(u => u.capt), R = g.units.filter(u => u.res && u.x == null); x += `<p class="sk-muted">${g.capDead ? "The captain is dead." : c ? `<b class="s${c.side}">${esc(c.lbl)}</b> ${esc(c.nm)} holds the captain.` : "No ship holds the captain yet."}${R.length ? ` Arriving on turn 3: ${R.map(u => esc(u.lbl)).join(", ")}.` : ""}</p>`; }
  if (g.scn === 16) { const f = g.tf, h = apUnit(f.uid); x += `<p class="sk-muted">${f.own == null ? "Nobody holds the Fort." : `${f.own ? "The AI holds" : "You hold"} the Fort with Crew Strength ${f.cs}${h ? ` from <b class="s${h.side}">${esc(h.lbl)}</b>` : ""}.`}</p>`; }
  if (g.scn === 19) x += `<p class="sk-muted">Boarding damage to the hulk this turn: you ${(g.kt || [0, 0])[0]}, AI ${(g.kt || [0, 0])[1]}. VP from the hulk so far: you ${g.svp[0]}, AI ${g.svp[1]}.</p>`;
  if (g.scn === 20) { const L = g.units.filter(u => u.loot && apIn(u)); x += L.length ? `<p class="sk-muted">Treasure aboard: ${L.map(u => `<b class="s${u.side}">${esc(u.lbl)}</b> ${u.loot}`).join(", ")}</p>` : ""; }
  if (g.scn === 18) { const L = g.units.filter(u => u.lt && u.lt.length && !u.dead); x += `<p class="sk-muted">Sailors aboard: ${L.length ? L.map(u => `<b class="s${u.side}">${esc(u.lbl)}</b> ${u.lt.length}`).join(", ") : "none yet"}.</p>`; }
  return x;
}

function apNbUnit(k, id, x, y, a, o) {
  const l = k === "prize" ? "the abandoned ship" : k === "ghost" ? `ghost ship ${id.slice(1)}` : k === "tower" ? "the Fort" : "the hulk";
  return Object.assign({id: "nb" + id, side: 2, kr: true, nb: k, cid: k, fac: "", e: null, crew: 0, cn: "", nm: "", ini: l, lbl: l, x, y, a, sp: 0, dmg: 0, act: false}, o || {});
}
function apNbGrap(v) { return v.nb === "prize" ? !!AP.g.pz : v.nb === "hulk"; }
function apNbDamage(u, n, brd) {
  const g = AP.g, s = g.kAtk;
  if (u.nb !== "hulk" || !brd || !(s === 0 || s === 1)) return;
  g.kt[s] += n;
  apLog(g, `The hulk takes ${n} boarding damage; ${s ? "the AI has" : "you have"} done ${g.kt[s]} this turn.`, s);
}
function apNbSvg(u) {
  const C = apCorners(u), y = u.nb === "prize" ? Math.min(...C.map(p => p[1])) - 0.7 : Math.max(...C.map(p => p[1])) + 1.1;
  return apShipSvg(u, u.x, u.y, u.a, "nb " + u.nb) + `<text x="${u.x.toFixed(2)}" y="${y.toFixed(2)}" class="ap-satxt nb">${u.nb === "tower" ? AP.g.tf.own == null ? "The Fort" : esc(pcNar(AP.g, AP.g.tf.own ? "AI Fort" : "Your Fort")) : u.nb === "hulk" ? "Dread Orctober" : u.nb === "prize" ? AP.g.pz ? "Abandoned 🏺" : "Abandoned" : "👻 Ghost"}</text>`;
}

function apArtHolder() { return AP.g.units.find(u => u.art && !u.dead && !u.wreck); }
function apPrizeGrap(u, v) {
  const g = AP.g, E = (v.grap || []).map(apUnit).filter(w => w && w.side !== u.side && apActive(w));
  E.forEach(w => { if (!u.grap.includes(w.id)) { u.grap.push(w.id); w.grap = (w.grap || []).concat([u.id]); } });
  if (!E.length) { apPrizeSearch(u, 0); return; }
  apLog(g, `${E.map(w => w.lbl).join(" and ")} ${E.length > 1 ? "are" : "is"} on the abandoned ship too, so ${u.lbl} must win a boarding action first.`, u.side);
  apBoard(u, E.sort((p, q) => apCS(p) - apCS(q))[0]);
}
function apPrizeSearch(u, m) {
  const g = AP.g;
  if (!g.pz) { apLog(g, "There is nothing left to find on the abandoned ship.", u.side); return; }
  if (!apSkill(u, m, "searches the abandoned ship")) return;
  g.pz = false; u.art = true;
  apLog(g, `${u.lbl} ${u.nm} finds the artefact and takes it aboard!`, u.side);
}
function apArtBoard(u, v, du, dv) {
  const g = AP.g;
  if (du !== dv) {
    const wi = du > dv ? u : v, lo = wi === u ? v : u;
    if (lo.art && !wi.dead && !wi.wreck) { lo.art = false; wi.art = true; apLog(g, `${wi.lbl} takes the artefact from ${lo.lbl}.`, wi.side); }
    const P = g.units.find(w => w.nb === "prize");
    if (wi === u && g.pz && apActive(u) && (u.grap || []).includes(P.id) && (P.grap || []).includes(v.id)) apPrizeSearch(u, -1);
  }
  apArtSweep();
}
function apArtSweep() {
  const g = AP.g;
  g.units.forEach(u => {
    if (!u.art || !(u.dead || u.wreck)) return;
    u.art = false; g.artxy = {x: u.x, y: u.y};
    apLog(g, `The artefact from ${u.lbl} is left floating in the sea.`, u.side);
  });
}
function apArtPick(u) {
  const g = AP.g;
  apArtSweep();
  if (!g.artxy || u.dead || u.surr || apSq(u) || apNs(u)) return;
  const {x, y} = g.artxy;
  if (apPolyD(apCorners(u), [[x, y], [x + 0.01, y], [x, y + 0.01]]) > 2) return;
  g.artxy = null; u.art = true;
  apLog(g, `${u.lbl} ${u.nm} picks the artefact up out of the sea.`, u.side);
}
function apReachPos(u, x, y, a, sp, P, r) { const d = apPolyD(apCorners(u, x, y, a), P); return d <= r && sp !== 3 ? 18 : -Math.min(24, Math.max(0, d - r + 1) * 0.9); }
function apFleePos(u, x, y) {
  const ed = Math.min(x, y, AP_W - x, AP_H - y);
  return -AP.g.units.reduce((t, e) => t + (e.side === 1 - u.side && apActive(e) && !apNs(e) ? Math.max(0, 16 - Math.hypot(e.x - x, e.y - y)) * 0.5 : 0), 0) - (ed < 5 ? (5 - ed) * 3 : 0);
}
function apPrizePos(u, x, y, a, sp) {
  const g = AP.g, h = apArtHolder();
  if (apNs(u)) return 0;
  if (u.art) return apFleePos(u, x, y);
  if (h && h.side === u.side) return -Math.min(5, Math.hypot(h.x - x, h.y - y) * 0.12);
  const w = apSq(u) ? 0.2 : apSize(u) >= 3 ? 1 : 0.8;
  if (h) return apReachPos(u, x, y, a, sp, apCorners(h), 2.9) * w;
  if (g.artxy) return apReachPos(u, x, y, a, 1, [[g.artxy.x, g.artxy.y], [g.artxy.x + 0.01, g.artxy.y], [g.artxy.x, g.artxy.y + 0.01]], 1.9) * w;
  const P = g.units.find(q => q.nb === "prize");
  return g.pz ? apReachPos(u, x, y, a, sp, apCorners(P), 2.9) * w * ((P.grap || []).some(id => (apUnit(id) || {}).side === u.side) ? 0.35 : 1) : 0;
}
function apPrizeGrapAI(u, L) {
  const g = AP.g, c = L.find(v => v.art), P = L.find(v => v.nb === "prize");
  if (u.art) return null;
  if (c && apCS(u) >= apCS(c) - 1) return c;
  if (!P) return undefined;
  const on = (P.grap || []).map(apUnit).filter(Boolean), E = on.filter(w => w.side !== u.side && apActive(w));
  if (on.some(w => w.side === u.side) && !E.length) return undefined;
  return !E.length || apCS(u) >= Math.min(...E.map(apCS)) - 1 ? P : undefined;
}
function apPrizeChoice(u, L, live) {
  const g = AP.g, P = L.find(v => v.nb === "prize"), c = live.find(v => v.art), v = live.slice().sort((p, q) => apCS(p) - apCS(q))[0];
  if (c && apCS(u) >= apCS(c) - 2) return {dis: false, v: c.id};
  if (u.art && live.length) return apCS(u) >= apCS(v) + 2 ? {dis: false, v: v.id} : {dis: true};
  if (P && g.pz) return !live.length ? {dis: false, v: P.id} : apCS(u) >= apCS(v) - 1 ? {dis: false, v: v.id} : null;
  return null;
}
function apPrizeScore() {
  const h = apArtHolder(), ok = h && apIn(h) && !h.surr, pts = [0, 0];
  if (ok) pts[h.side] = 1;
  return apSaResult(pts, ok ? `${h.side ? "The AI's" : "Your"} ${h.lbl} carries the artefact.` : "Nobody carries the artefact.");
}

const AP_RZ = [[[0, 0], [12, 0], [12, 5], [5, 5], [5, 12], [0, 12]], [[0, 48], [12, 48], [12, 43], [5, 43], [5, 36], [0, 36]]];
function apCaptOpts() {
  const L = AP.g.units.filter(u => u.side === 1 - AP.g.att && !apNs(u)), S = L.filter(u => !apSq(u));
  return S.length ? S : L;
}
function apCaptAuto() { return apCaptOpts().map(u => ({u, s: apSt(u, "SP") + apSt(u, "M") * 4 + apSt(u, "CS") * 3})).sort((p, q) => q.s - p.s)[0]; }
function apWaveOpts() { return AP.g.units.filter(u => u.side === AP.g.att && !apFt(u) && !u.res); }
function apWaveN() { return Math.floor(AP.g.units.filter(u => u.side === AP.g.att && !apFt(u)).length / 2); }
function apWaveLeft() { return apWaveN() - AP.g.units.filter(u => u.res).length; }
function apCaptSet(u) { u.capt = true; apLog(AP.g, `${u.side ? "The AI's" : "Your"} ${u.lbl} ${u.nm} carries the captured captain.`, u.side); }
function apWaveAuto() { const L = apWaveOpts().sort((p, q) => apCost(q) - apCost(p)); for (let i = 1; i < L.length && apWaveLeft() > 0; i += 2) L[i].res = true; }
function apWaveEnd() { const g = AP.g; g.wvDone = true; const L = g.units.filter(u => u.res); if (L.length) apLog(g, `Held back until turn 3: ${L.map(u => u.lbl).join(", ")}.`, g.att); }
function apRescuePre(first) {
  const g = AP.g;
  g.depFirst = first;
  if (!g.capDone) {
    if (!apAI(1 - g.att)) { g.phase = "pick"; g.pk = "capt"; apSave(); apRender(); return true; }
    const c = apCaptAuto();
    if (c) apCaptSet(c.u);
    g.capDone = true;
  }
  if (!g.wvDone) {
    if (!apAI(g.att) && apWaveLeft() > 0) { g.phase = "pick"; g.pk = "wave"; apSave(); apRender(); return true; }
    apWaveAuto(); apWaveEnd();
  }
  return false;
}
function apPickFloat() {
  const g = AP.g, cap = g.pk === "capt", L = cap ? apCaptOpts() : apWaveOpts();
  return {x: 24, y: 24, r: 0, h: `<span class="sk-fwhy">${cap ? "Which ship carries the captured captain?" : `Half your fleet arrives at the start of turn 3. Hold back ${apWaveLeft()} more ${apWaveLeft() === 1 ? "ship" : "ships"}:`}</span>${L.map(u => `<button class="tbtn" data-ap="sapk" data-v="${u.id}">${esc(u.lbl)} ${esc(u.nm)}</button>`).join("")}<button class="tbtn primary" data-ap="sapa">Choose for me</button>`};
}
function apPickClick(k, d) {
  const g = AP.g;
  if (g.phase !== "pick") return;
  const u = apUnit(d.v);
  if (g.pk === "capt") {
    const c = k === "sapa" ? (apCaptAuto() || {}).u : apCaptOpts().includes(u) ? u : null;
    if (!c) return;
    apCaptSet(c); g.capDone = true;
  } else {
    if (k === "sapa") apWaveAuto(); else if (apWaveOpts().includes(u)) u.res = true;
    if (apWaveLeft() > 0) { apSave(); apRender(); return; }
    apWaveEnd();
  }
  g.pk = null;
  apStartDeploy(g.depFirst);
}
function apRescueWave(g) {
  if (g.turn < 3) return;
  const R = g.units.filter(u => u.res && u.x == null && !u.dead);
  if (!R.length) return;
  const D = R.map(() => apRoll(6));
  AP.rq.push({lab: `The second wave arrives: D6 for ${R.map(u => u.lbl).join(", ")}, 1-3 north-west, 4-6 south-west`, dice: D.map(d => pcDie("d6", d, "W"))});
  R.forEach((u, i) => {
    const s = D[i] > 3, L = apLen(u) / 2 + 0.03, C = [];
    for (let k = 1; k <= 30; k += 0.5) C.push({x: L, y: s ? AP_H - k : k, a: 90, k}, {x: k, y: s ? AP_H - L : L, a: s ? 0 : 180, k});
    let b = null;
    C.forEach(c => {
      const P = apCorners(u, c.x, c.y, c.a);
      if (apOffTable(P) || g.units.some(v => v !== u && apIn(v) && apOverlap(P, apCorners(v))) || g.ter.some(t => apSolid(t) && apOverlap(P, t.poly))) return;
      const v = apPosScore(u, c.x, c.y, c.a) - (c.k + apWid(u) / 2 > 12 ? 100 + c.k : 0) - (!apFl(u) && apPathScan(u, c.x, c.y, c.a, 9, []).hit ? 40 : 0);
      if (!b || v > b.v) b = Object.assign({v}, c);
    });
    if (!b) { apLog(g, `There is no room for ${u.lbl} to arrive yet.`, u.side); return; }
    u.x = b.x; u.y = b.y; u.a = b.a; u.sp = 3; u.res = false;
    apLog(g, `${u.lbl} ${u.nm} rolls ${D[i]} and arrives in the ${s ? "south" : "north"}-west at full speed.`, u.side);
  });
}
function apCaptTest(u, v, du, dv) {
  const g = AP.g, c = [u, v].find(w => w.capt);
  if (!c) return;
  const o = c === u ? v : u, got = o === u ? dv : du, gave = o === u ? du : dv;
  if (o.surr || o.nb || o.dmg + got >= apSt(o, "SP")) return;
  if (!apSkill(o, gave > got ? 1 : gave < got ? -1 : 0, `tries to take the captain${gave > got ? " (won the boarding action)" : gave < got ? " (lost the boarding action)" : ""}`, null, c)) return;
  c.capt = false; o.capt = true;
  apLog(g, `The captain is taken from ${c.lbl} aboard ${o.lbl} ${o.nm}!`, o.side);
}
function apCaptSweep() {
  const g = AP.g;
  g.units.forEach(u => { if (u.capt && (u.dead || u.wreck)) { u.capt = false; g.capDead = true; apLog(g, `The captain is lost with ${u.lbl} ${u.nm}.`, u.side); } });
}
function apRescuePos(u, x, y, a, sp) {
  const g = AP.g, c = g.units.find(w => w.capt && apIn(w));
  if (apFt(u) || !c) return 0;
  if (u.capt) {
    const w = u.side === g.att, off = Math.max(0, Math.abs(y - 24) - 4), go = w ? x : AP_W - x;
    return go * 1.1 - off * (go > 30 ? 2.2 : 0.8) + apFleePos(u, x, Math.max(5, Math.min(43, y))) * 0.35 * (go > 36 ? 0.3 : 1);
  }
  if (c.side === u.side) return -Math.min(5, Math.hypot(c.x - x, c.y - y) * 0.12);
  if (apFl(u)) return 0;
  const now = apReachPos(u, x, y, a, sp, apCorners(c), 2.9);
  if (now > 0) return now * (apSq(u) ? 0.3 : 2);
  const m = (c.act ? 1 : 2) * apSt(c, "M") * Math.max(1, Math.min(2, c.sp || 1)), w = c.side === g.att ? 1 : -1, tx = Math.max(3, Math.min(AP_W - 3, c.x + w * m)), ty = Math.max(20, Math.min(28, c.y));
  return apReachPos(u, x, y, a, 1, [[tx, ty], [tx + 0.01, ty], [tx, ty + 0.01]], 2) * (apSq(u) ? 0.3 : 1.8);
}
function apRescueGrapAI(u, L) {
  if (u.capt) return null;
  const c = L.find(v => v.capt);
  return c && apCS(u) >= apCS(c) - 3 ? c : undefined;
}
function apRescueChoice(u, L, live) {
  const c = L.find(v => v.capt);
  if (c && !(apCrippled(u) && apCS(u) < apCS(c))) return {dis: false, v: c.id};
  if (u.capt && live.length) { const v = live.slice().sort((p, q) => apCS(p) - apCS(q))[0]; return apCS(u) >= apCS(v) + 3 ? {dis: false, v: v.id} : {dis: true}; }
  return null;
}
function apRescueScore() {
  const g = AP.g, pts = [0, 0], c = g.units.find(u => u.capt);
  g.units.forEach(u => { if (u.side < 2 && !apFt(u) && !(u.off && u.off.esc) && apGone(g, u)) pts[1 - u.side] += apSaVP(u); });
  if (g.capEsc != null) return apSaResult(pts, `${g.capEsc ? "The AI" : "You"} got away with the captain.`, g.capEsc);
  if (c && apIn(c) && !c.surr) pts[c.side] += 5;
  return apSaResult(pts);
}

function apGhosts() { return AP.g ? AP.g.units.filter(u => u.nb === "ghost") : []; }
function apGhost0(u, d) { const I = apTerPoly(["i", 24, 24, 7]); for (let k = 5; k < 20; k += 0.05) { u.x = u.y = 24 + d * k * Math.SQRT1_2; if (apPolyD(apCorners(u), I) >= 6) return; } }
function apHaunt(u) { return AP.g.scn === 20 && u.side < 2 && !apNs(u) && u.x != null && apGhosts().some(k => apPolyD(apCorners(u), apCorners(k)) <= 4); }
function apGhostHit(u, k) {
  if (u.dead || u.wreck) return;
  const n = apD(1, 6, u, `meets ${k.lbl}: D6${u.loot ? ` + ${u.loot} for the VP aboard` : ""} damage`, "W")[0] + (u.loot || 0);
  apDamage(u, n, k.lbl);
}
function apGhostStep(u, s) {
  if (apNs(u) || u.dead) return;
  const n = Math.max(1, Math.ceil(Math.hypot(u.x - s.x, u.y - s.y) / 0.25)), P0 = apCorners(u, s.x, s.y, s.a);
  apGhosts().forEach(k => {
    const K = apCorners(k);
    if (apOverlap(P0, K)) return;
    for (let i = 1; i <= n; i++) if (apOverlap(apCorners(u, s.x + (u.x - s.x) * i / n, s.y + (u.y - s.y) * i / n, i === n ? u.a : s.a), K)) { apGhostHit(u, k); return; }
  });
}
function apGhostClear(k, x, y) {
  const P = apCorners(k, x, y, k.a);
  return !AP.g.units.some(v => v !== k && apIn(v) && !apFl(v) && apOverlap(P, apCorners(v))) && !AP.g.ter.some(t => apSolid(t) && apOverlap(P, t.poly));
}
function apGhostNudge(u) {
  apGhosts().forEach(k => {
    if (apNs(u) || !apIn(u) || !apOverlap(apCorners(u), apCorners(k))) return;
    for (let r = 0.1; r < 14; r += 0.1) for (let i = 0; i < 32; i++) {
      const t = i / 32 * Math.PI * 2, x = k.x + Math.sin(t) * r, y = k.y - Math.cos(t) * r;
      if (apOffTable(apCorners(k, x, y, k.a)) || !apGhostClear(k, x, y)) continue;
      k.x = x; k.y = y; return;
    }
  });
}
function apGhostEnd() {
  const g = AP.g, w = apFwd(g.wind * 45), I = apIsles()[0];
  apLootEnd();
  apGhosts().sort((p, q) => (q.x * w[0] + q.y * w[1]) - (p.x * w[0] + p.y * w[1])).forEach(k => {
    const L = g.units.filter(u => u.side < 2 && apAlive(u) && !apNs(u)).map(u => ({u, d: apPolyD(apCorners(k), apCorners(u)), r: Math.random()})).sort((p, q) => p.d - q.d || p.r - q.r);
    const far = I && apPolyD(apCorners(k), I.poly) > 16, t = far || !L.length ? {x: 24, y: 24} : L[0].u;
    k.a = (Math.atan2(t.x - k.x, -(t.y - k.y)) * 180 / Math.PI + 360) % 360;
    const f = apFwd(k.a), hit = new Set(), was = new Set(g.units.filter(u => u.side < 2 && apIn(u) && apOverlap(apCorners(k), apCorners(u))).map(u => u.id)), x0 = k.x, y0 = k.y;
    let ok = null, m = 0;
    for (let d = 0.2; d < 40; d += 0.2) {
      const x = x0 + f[0] * d, y = y0 + f[1] * d;
      if (apOffTable(apCorners(k, x, y, k.a))) break;
      const P = apCorners(k, x, y, k.a);
      g.units.forEach(u => { if (u.side < 2 && apAlive(u) && !apNs(u) && !was.has(u.id) && apOverlap(P, apCorners(u))) hit.add(u.id); });
      if (apGhostClear(k, x, y)) { ok = {x, y}; m = d; if (d >= 8 - 1e-6) break; }
    }
    if (ok) { k.x = ok.x; k.y = ok.y; }
    apLog(g, `${k.lbl[0].toUpperCase() + k.lbl.slice(1)} glides ${m.toFixed(1)}" towards ${t.lbl || "the island"}${hit.size ? `, through ${[...hit].map(id => apUnit(id).lbl).join(" and ")}` : ""}.`, 2);
    hit.forEach(id => apGhostHit(apUnit(id), k));
  });
}
function apHauntScore() {
  const g = AP.g, pts = [0, 0];
  g.units.forEach(u => {
    if (u.side > 1 || apFt(u)) return;
    const z = apSize(u);
    if (apGone(g, u)) pts[1 - u.side] += apFl(u) ? 1 : z >= 4 ? 3 : z >= 2 ? 1 : 0;
    else if (z >= 3 && apIn(u) && !apFl(u)) pts[u.side] += u.loot || 0;
  });
  return apSaResult(pts);
}

function apTower() { return AP.g.units.find(u => u.nb === "tower"); }
function apTowerUp(u) { return u.nb === "tower" && AP.g.tf.own != null; }
function apTowerMods(add) {
  const g = AP.g, f = g.tf;
  add(-1, "crew new to the guns");
  if (f.chT === g.turn) add(-2, "the Fort changed hands");
  else if (f.defT === g.turn) add(-1, "the Fort was defended");
}
function apSfD(u) { const I = AP.g.ter.find(t => t.k === "i" && t.f[1] === 24 && t.f[2] === 24); return apPolyD(apCorners(u), I.poly); }
function apSfReady(u) { return apActive(u) && !apNs(u) && !apSq(u) && u.sp === 0 && !apGd(u) && apCS(u) > 0 && apSfD(u) <= 4; }
function apSfSet(u, cs) {
  const g = AP.g, T = apTower();
  if (u) { u.ash = true; g.tf = {own: u.side, cs, uid: u.id, crew: u.crew || 0, chT: g.turn}; T.side = u.side; T.crew = u.crew || 0; }
  else { g.tf = {own: null, cs: 0}; T.side = 2; T.crew = 0; }
}
function apSfClaim(u) {
  const g = AP.g;
  if (g.tf.own != null || u.sfT === g.turn || !apSfReady(u)) return;
  apSfSet(u, apCS(u));
  apLog(g, `${u.lbl} ${u.nm} puts its crew ashore and takes the empty Fort (Crew Strength ${g.tf.cs}).`, u.side);
}
function apSfStart(u) {
  const g = AP.g, A = g.act;
  A.sf = true;
  if (u.ash) {
    if (apIsAI(u)) { apSfStay(u); return true; }
    A.ph = "sfort"; apSave(); apRender();
    return true;
  }
  if (A.out || g.tf.own !== 1 - u.side || u.sfT === g.turn || !apSfReady(u)) return false;
  if (apIsAI(u)) { if (apSfBase(u) < g.tf.cs - 1 && g.turn < g.maxTurn - 1) return false; apSfStorm(u); return true; }
  A.ph = "sfort"; apSave(); apRender();
  return true;
}
function apSfBase(u) { const c = +(apB(u).stats.CS || 0); return apCrippled(u) ? Math.ceil(c / 2) : c; }
function apSfFloat(u) {
  const g = AP.g, f = g.tf, w = (n, c) => `${n} dice${c === 2 ? " at +1" : c === 1 ? " at −1" : ""}`;
  return {x: u.x, y: u.y, r: apLen(u) / 2 + 0.3, h: u.ash
    ? `<span class="sk-fwhy">${esc(u.lbl)} ${esc(u.nm)}'s crew hold the Fort, so it may only turn on the spot. Or call them back: the Fort is empty again and the ship does nothing else.</span>${apGd(u) || u.ground ? "" : `<button class="tbtn" data-ap="sfturn">↻ Turn</button>`}<button class="tbtn" data-ap="sfback">⛵ Crew back aboard</button><button class="tbtn primary" data-ap="sfstay">Stay</button>`
    : `<span class="sk-fwhy">Storm the Fort with ${esc(u.lbl)}? Its only action this turn: ${w(apSfBase(u), u.crew)} against ${w(f.cs, f.crew)}.</span><button class="tbtn primary" data-ap="sfstorm">⚔ Storm the Fort</button><button class="tbtn" data-ap="sfgo">Sail on instead</button>`};
}
function apSfClick(k, u) {
  const g = AP.g, A = g.act;
  if (k === "sfgo" && !u.ash) { A.ph = "start"; apActStart(u); }
  else if (k === "sfstorm" && !u.ash) apSfStorm(u);
  else if (k === "sfstay" && u.ash) apSfStay(u);
  else if (k === "sfturn" && u.ash && !apGd(u) && !u.ground) { A.anch = true; A.nosr = true; A.n = 0; A.i = 0; A.ph = "turn"; apSave(); apRender(); }
  else if (k === "sfback" && u.ash) {
    u.ash = false; u.sfT = g.turn; apSfSet(null);
    apLog(g, `${u.lbl}'s crew leave the Fort and return aboard. The Fort is empty.`, u.side);
    A.ph = "done"; A.stop = true; apAfterMove(u);
  }
}
function apSfStay(u) { const A = AP.g.act; A.ph = "done"; A.stop = true; apLog(AP.g, `${u.lbl} stays anchored while its crew hold the Fort.`, u.side); apAfterMove(u); }
function apSfLose(s, why) {
  const g = AP.g, gone = s.dead || s.wreck, ok = !gone && apSkill(s, 1, why);
  s.ash = false; s.sfT = g.turn;
  if (gone) { apLog(g, `${s.lbl} is gone, so its crew are captured on the island.`, s.side); return; }
  if (!ok) s.cs0 = true;
  apLog(g, ok ? `${s.lbl}'s crew get back to their ship.` : `${s.lbl}'s crew are captured. The ship is left without a crew (Crew Strength 0).`, s.side);
}
function apSfStorm(u) {
  const g = AP.g, A = g.act, f = g.tf, h = apUnit(f.uid);
  A.ph = "done"; A.stop = true;
  const roll = (s, n, c, who) => {
    const m = c === 2 ? 1 : c === 1 ? -1 : 0, R = Array.from({length: n}, () => apRoll(10));
    AP.rq.push({pr: [u.id, h && h.id], lab: `${who}: ${n} D10 (Crew Strength), 6+ = 2 damage, 10 = 4${m ? ` (${m > 0 ? "+1 veteran" : "−1 inexperienced"})` : ""}`, dice: R.map(r => pcDie("d10", r, s ? "A" : "S", r + m >= 6))});
    return R.reduce((t, r) => t + (r + m >= 6 ? (r === 10 ? 4 : 2) : 0), 0);
  };
  const n = apSfBase(u), du = roll(u.side, n, u.crew, `${u.lbl} storms the Fort`), dv = roll(f.own, f.cs, f.crew, "The Fort's crew fight back");
  u.sfT = g.turn;
  apLog(g, `${u.lbl} ${u.nm} storms the Fort: ${du} damage against ${dv}. No ship is damaged.`, u.side);
  const quit = (s, d) => {
    if (d < 10 || apSkill(s, 2, "took 10 or more damage: nerve test to keep the Fort")) return;
    const lost = s.dead || s.wreck;
    s.ash = false; s.sfT = g.turn; apSfSet(null);
    apLog(g, `The crew give up the Fort and ${lost ? "are lost on the island" : `return to ${s.lbl}`}. The Fort is empty.`, s.side);
  };
  if (du > dv) {
    apSfLose(h, "driven out of the Fort: nerve test to get back aboard");
    apSfSet(u, apCS(u));
    apLog(g, `${u.lbl}'s crew take the Fort!`, u.side);
    quit(u, dv);
  } else {
    f.defT = g.turn;
    if (dv > du) { apLog(g, "The defenders hold the Fort.", f.own); apSfLose(u, "beaten back from the Fort: nerve test to get back aboard"); quit(h, du); }
    else apLog(g, "Neither side wins, so the defenders keep the Fort.", f.own);
  }
  apShow(() => apAfterMove(u), `${u.lbl} storms the Fort`, "");
}
function apSfPos(u, x, y, a, sp) {
  const g = AP.g, f = g.tf;
  if (apNs(u) || apSq(u) || apCS(u) === 0) return 0;
  const I = g.ter.find(t => t.k === "i" && t.f[1] === 24 && t.f[2] === 24), d = apPolyD(apCorners(u, x, y, a), I.poly), M = apSt(u, "M");
  if (f.own === u.side) return -Math.min(4, Math.max(0, d - 8) * 0.3);
  const v = (f.own == null || apSfBase(u) >= f.cs - 1 ? 1 : 0.5) * (apCrippled(u) ? 0.5 : 1);
  if (d <= 3.9 && sp === 0) return 40 * v;
  if (sp === 1 && d <= 4.5 + M * 1.6) {
    const n = apFwdPos(x, y, a, M), e = apPolyD(apCorners(u, n.x, n.y, a), I.poly);
    if (e <= 3.9 && !apPathScan(u, x, y, a, M, []).hit) return 24 * v;
    return 4 * v;
  }
  return -Math.min(30, Math.abs(d - 6) * 1.1) * v;
}
function apSfScore() {
  const g = AP.g, o = (g.tf || {}).own, pts = [0, 0];
  if (o != null) pts[o] = 1;
  return apSaResult(pts, o == null ? "Nobody holds the Fort." : o ? "The AI holds the Fort." : "You hold the Fort.");
}

function apHulk() { return AP.g.units.find(u => u.nb === "hulk" && apIn(u)); }
function apHulkOnly(u, v) {
  const h = apHulk();
  return !!h && v.grap.every(id => id === h.id) && !(h.grap || []).some(id => (apUnit(id) || {}).side === u.side);
}
function apHulkShove(v, h, x1) {
  const g = AP.g, x0 = h.x - apLen(h) / 2, P = apRect(x0, h.y - apWid(h) / 2, x1 - x0, apWid(h));
  for (let r = 0.05; r < 16; r += 0.1) for (let i = 0; i < 36; i++) {
    const t = i / 36 * Math.PI * 2, x = v.x + Math.cos(t) * r, y = v.y + Math.sin(t) * r, C = apCorners(v, x, y, v.a);
    if (apOffTable(C) || apOverlap(C, P) || g.units.some(w => w !== v && w !== h && apIn(w) && !apFl(w) && apOverlap(C, apCorners(w))) || g.ter.some(q => apSolid(q) && apOverlap(C, q.poly))) continue;
    v.x = x; v.y = y;
    return r;
  }
  return 0;
}
function apHulkEnd() {
  const g = AP.g, h = apHulk();
  [0, 1].forEach(s => { const v = Math.min(5, Math.floor((g.kt || [0, 0])[s] / 5)); if (v) { g.svp[s] += v; apLog(g, `${s ? "The AI scores" : "You score"} ${v} VP for ${g.kt[s]} boarding damage to the hulk.`, s); } });
  if (!h) return;
  apUngrap(h);
  const end = h.x + 6 + apLen(h) / 2, seen = new Set();
  let m = 0;
  while (m < 6 - 1e-6) {
    const st = Math.min(0.1, 6 - m);
    h.x += st; m += st;
    if (apOffTable(apCorners(h))) { h.off = {x: h.x, y: h.y, t: g.turn, esc: true}; break; }
    const v = g.units.find(w => w !== h && !seen.has(w.id) && apIn(w) && !apNs(w) && apOverlap(apCorners(h), apCorners(w)));
    if (!v) continue;
    seen.add(v.id);
    if (!v.wreck && !v.ground && !apGd(v) && apSkill(v, apSize(v) <= 3 ? 3 : 1, "evades the hulk", null, h)) apLog(g, `${v.lbl} evades the hulk.`, v.side);
    else {
      const t = apD(1 + Math.max(0, 5 - apSize(v)), 10, v, "is rammed by the hulk: collision dice", "W").reduce((q, r) => q + r, 0);
      apLog(g, `The hulk ploughs into ${v.lbl} ${v.nm}.`, v.side);
      g.kAtk = null;
      apDamage(v, t, "rammed by the hulk");
      if (!v.dead) apSlow(v);
    }
    if (!v.dead && apIn(v) && apOverlap(apCorners(v), apRect(h.x, h.y - apWid(h) / 2, end - h.x, apWid(h)))) { const r = apHulkShove(v, h, end); if (r) { if (apGd(v)) apUngrap(v); apLog(g, `${v.lbl} is pushed ${r.toFixed(1)}" out of the way.`, v.side); } }
  }
  apLog(g, h.off ? "The hulk sails off the east edge and is gone." : `The hulk ploughs on ${m.toFixed(1)}" to the east.`, 2);
  if (h.off) return;
  h.fd = {};
  apPosns(h).forEach(p => {
    let b = null;
    g.units.forEach(v => {
      if (v === h || !apIn(v) || v.wreck || apNs(v) || Math.hypot(v.x - h.x, v.y - h.y) > p.mr + 7) return;
      const s = apSight(h, p.k, v);
      if (s && s.d <= p.mr && (!b || s.d < b.d)) b = {v: v.id, d: s.d, part: s.part};
    });
    if (!b) return;
    const v = apUnit(b.v);
    if (apGd(v) && !apSkill(h, 0, `fires into the grapple around ${v.lbl}`, "W", v)) return;
    apFire(h, p.k, v, b, false, false);
  });
}
function apHulkPos(u, x, y, a, sp) {
  const h = apHulk();
  if (!h || apNs(u) || apSq(u)) return 0;
  const cs = apCS(u), w = (cs >= 5 ? 1 : cs >= 3 ? 0.6 : 0.15) * (apCrippled(u) ? 0.4 : 1);
  const now = apReachPos(u, x, y, a, sp, apCorners(h), 2.9);
  if (now > 0) return now * w;
  const f = Math.min(AP_W - 4, h.x + (AP.g.turn < AP.g.maxTurn ? 6 : 0));
  return apReachPos(u, x, y, a, 1, [[f, 24], [f + 0.01, 24], [f, 24.01]], 5) * w - (Math.abs(y - 24) < 1.8 && x > h.x && x < h.x + 11 ? 6 : 0);
}
function apHulkGrapAI(u, L) {
  const h = L.find(v => v.nb === "hulk"), cs = apCS(u);
  if (!h || cs < 2 || AP.g.kt[u.side] >= 25) return undefined;
  return apCrippled(u) && u.dmg + 6 >= apSt(u, "SP") ? undefined : h;
}
function apHulkScore() {
  const g = AP.g, pts = (g.svp || [0, 0]).slice();
  g.units.forEach(u => { if (u.side > 1 || apNs(u) || !apGone(g, u)) return; const z = apSize(u); pts[1 - u.side] += z === 5 ? 5 : z === 4 ? 3 : z === 3 ? 1 : 0; });
  return apSaResult(pts);
}

function apNbPanel(u) {
  const g = AP.g, t = g.tf, w = ["You", "The AI"], ch = x => `<span class="sk-cond">${x}</span>`;
  const T = {
    tower: () => [t.own == null ? "Nobody holds it" : `${w[t.own]} hold${t.own ? "s" : ""} it`, [ch(`Crew ${t.own == null ? 0 : t.cs}`), ch("All arcs: 3H, 4L")], "Anchor within 4\" to put a crew ashore or storm it. A held Fort fires in the end phase. It cannot be shot at."],
    hulk: () => ["Neutral, extra large", [ch("Moves 6\" east each end phase"), ch(`Boarding damage this turn: you ${(g.kt || [0, 0])[0]}, AI ${(g.kt || [0, 0])[1]}`)], "Grapple it to fight its crew (Crew Strength 4). It rams what is in its way and then fires at ships in its arcs."],
    prize: () => ["Neutral, abandoned", [ch(g.pz ? "Artefact still aboard" : "Already searched")], "Grapple it and search it for the artefact."],
    ghost: () => ["Neutral", [ch("Moves each end phase")], "Ghost ships cannot be damaged."]
  }[u.nb]();
  return `<div class="sk-lsu"><div><b>${esc(apB(u).name)}</b><small>${T[0]}</small></div></div><div class="sk-conds">${T[1].join("")}</div><p class="sk-muted">${T[2]}</p>`;
}
