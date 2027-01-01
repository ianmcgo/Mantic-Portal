const AP_LS = "ewp_armada_play_v1";
const AP_W = 48, AP_H = 48;
const AP_MM = 25.4;
const AP_BASE = {T: [30, 30], S: [50, 30], M: [70, 30], L: [100, 30], XL: [125, 30], KR: [75, 75]};
const AP_SZN = {T: 1, S: 2, M: 3, L: 4, XL: 5, KR: 5};
const AP_KRB = {id: "kr", name: "Kraken", type: "Sea Monster", size: "KR", stats: {M: 0, Nv: 9999, SP: 99999, CS: 10}, arcs: {}, special: []};
const AP_OUT = ["Sea Monster"];
const AP_SPEED = ["Anchored", "Steady", "Battle", "Full"];
const AP_CREWN = ["Regular", "Inexperienced", "Veteran"];
const AP_SKILL = [5, 6, 4];
const AP_WIND = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];
const AP_SIDE = ["You", "AI"];
const AP_SCN = {1: "Maritime Patrol", 2: "Capture the Kraken", 3: "The Vortex", 4: "X Marks the Spot", 5: "Hunt the Flagship", 6: "A Storm is Brewing", 7: "Attack Waves", 8: "Flotsam and Jetsam", 9: "Treaty and Treachery", 10: "Plant the Flag"};
const AP_SCN_OK = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const AP_SCN_TXT = {
  1: "Zones 6\" deep along the north and south edges, 12\" in from the sides. 8 turns. Points for enemy ships destroyed or surrendered (half for ships badly damaged or that left the table in the last turn). Win by at least 10% of the fleets' cost.",
  2: "A wounded kraken starts in the centre. From turn 2 it moves D6+4\" in a D10 direction (9-10 towards the wind) before any ship acts, attacking every ship within 2\" of its path with 5D10 (6+ deals 6). Shots at it only get the size bonus within 3\" and take −2 beyond 10\"; it evades collisions on 5+ and cannot be killed. Ships may fire as she bears at it after it moves, and it cannot be raked. Each end phase a side scores 1 VP per full 5 damage it did to the kraken that turn (5 at most). Enemy ships destroyed or surrendered score 1 (M), 3 (L) or 5 (XL). 8 turns, most VP wins. Not in yet: grappling or boarding the kraken.",
  5: "The roll-off winner chooses to attack or defend. The defender's largest ship is the flagship: it starts at steady speed, never goes faster than battle speed, gets +1 to skill tests, re-rolls a failed nerve test, may repair even after shooting, and is harder to grapple. The attacker deploys first, alternating between zones on the north and south edges; the defender deploys on the west edge. Wind from the north or south. The attacker wins if the flagship is destroyed or surrenders; the defender wins if it sails off the east edge. After 10 turns it is a draw (guess: the rulebook sets no limit).",
  7: "The roll-off winner chooses to attack or defend. The attacker deploys first in a central zone, every other ship going to a reserve that arrives on the east edge from turn 3 (D6 + turn of 7+, later 8+, by turn 7 at the latest). The defender starts on the west edge and runs for the east edge; each ship that escapes scores by size (XL 6, L/M 3, S/T 1), and the attacker scores the same for each defending ship that has not escaped. Militia guns on the sandbanks give the defender one indirect shot at −1 every end phase. Wind from the west, 10 turns.",
  8: "Ten loot counters float on the sea: a 2 face up in the centre and nine face down (four 0, four 1, one 2). A ship picks up one counter within 3\" at the end of its activation. Surrendering or losing a boarding action hands its loot to the enemy; a ship lost any other way drops it face down. Loose counters drift 3\" downwind every end phase. 8 turns: highest loot value wins (ties: fewer counters after discarding 0s wins).",
  3: "A vortex sits in the centre. Each side has two 9\" corner zones and alternates ships between them. A wind roll of no change is rolled again. Ships starting within 8\" of the vortex cannot go faster than battle speed. Each end phase every ship within 8\" is dragged D3\" towards it and damaged; touching it destroys a ship. Ships then score VP by size and distance (XL 6 or 2, L/M 3 or 1, S/T 1 or 0, within 4\" or 8\"). 8 turns, most VP wins.",
  4: "Treasure on two islands. Zones are 15\" corner triangles; the wind starts from the south-west or north-east. Each end phase small and tiny ships within 3\" of an island dig up 3 loot (6 most), bigger ships within 5\" dig up 1. Small ships can hand their loot to a bigger friend within 1\" instead of shooting. 8 turns: loot on your surviving medium or bigger ships, plus 3 VP per enemy large or XL ship and 1 VP per medium or small ship destroyed or surrendered. Most VP wins.",
  9: "Each side's emissary rides a main battle ship (Movement 4, battle speed at most), starting back to back 6\" from the north edge. Zones are corner triangles in the south (15\" along the edge, 9\" deep). Every ship starts anchored, wind from the south. In turn 1 the emissaries move first, one step each, turning south, and cannot shoot or board. The first emissary off the south edge scores 6 VP. Enemy ships (not emissaries) destroyed, surrendered or off the table at the end score XL/L 3, M 2, S 1. 8 turns, most VP wins.",
  10: "A gale blows from the north. Harbour in the middle of the north edge with an island to each side; zones are south corner triangles (15\" along the edge, 12\" deep). No Full Wind rules; the wind cannot change for three turns. From turn 2, every end phase each ship that is not anchored or grappled takes a skill test or is blown 4\" downwind. At the end, ships within 6\" of the harbour or an island score there: 2 VP main battle ship, 1 support ship, +1 at the harbour. Most VP at a piece captures it; most pieces captured wins.",
  6: "Like Maritime Patrol, with a rain squall in each half. The wind turns one point clockwise every turn instead of rolling. Squalls drift D6+2\" each turn, block sight and slow ships inside to battle speed. Lightning can strike ships in a squall (D10 of 9 or 10: catches fire)."
};
const AP_UPDATES = [
  ["v1.204", "About thirty more ship rules work in battle, for you and the AI. Ghost ships sail through others, never burn and do D3 damage a hit. Elven ships get their extra turn, Trident ships turn by speed, and Curse of Undeath, Hellmortar, Ice Kin Assault, Madriga, Shroud and more are in. Lucky Crew can now re-roll a failed skill test or a poor boarding roll. Grappled by several enemies, you can split your dice between them. Big ships may plough through enemy squadrons, and rain squalls limit grappling. Checked against the Order of Gamers summary: a ship that came back to the table now misses its next turn, a burning ship that surrendered keeps fighting its fire, and a ship that repaired cannot grapple."],
  ["v1.182", "The last two Seas Aflame scenarios, so all twenty Armada scenarios can be played. Capture the Fort: anchor by the island, put your crew ashore, storm the fort and fire its guns in the end phase. The Hunt for Dread Orctober: board the giant orc hulk for VP while it ploughs across the table, rams what is in its way and fires at both fleets."],
  ["v1.180", "Three more Seas Aflame scenarios: Prize Salvage (grapple the abandoned ship, search it and get the artefact away), A Daring Rescue (free a captured captain by boarding, with half the attackers arriving on turn 3) and The Haunted Isles (dig treasure while two ghost ships hunt the nearest ship). The AI plays both sides of each."],
  ["v1.179", "Five Seas Aflame scenarios can be played: Blockade, Smugglers' Run, Trapped!, Coastal Raid and In Hot Water. Pick one, or roll for a scenario from either book. The AI fights for sections, runs hidden loot, breaks for the estuary and pulls sailors from the water. A deployment zone that is too small for a fleet is widened."],
  ["v1.178", "Fortifications take part, for you and the AI. Forts are built one at a time before the ships deploy, on or touching an island, sandbank or shore (Sea Forts also in open water). If a sea has no legal ground, a sandbank is added. They never move, and fire first thing in the end phase: all round, +6\" range, +1 to hit, everything at one target. Ships must steer round them. They take no critical hits, never surrender, and can burn. All seven fortification upgrades work."],
  ["v1.172", "Fliers take part, for you and the AI. They fly straight over ships and land, turn after every 4\" in a line, and make one hit-and-run attack a turn: pass over an enemy and it strikes, while that ship and its friends within 3\" fire back. Fliers can fight each other in the air, and the one attacked chooses to fight or dodge. Hover works. Ships cannot shoot fliers. Crippled fliers test their nerve every turn. Fliers never hold objectives or carry loot, and each one lost gives the enemy 1 VP where a scenario scores lost ships. Most fliers' own special rules have no text in the app yet and stay flagged."],
  ["v1.168", "Checked against Mantic's FAQ and Errata v1.1. A ship that rolled to evade cannot fire as she bears at that step. After a collision a ship turns until it has room for a full move step. Tack to either side. Stay anchored after disengaging. A becalmed ship left with no Movement anchors. Ships may fire as she bears at the kraken, which cannot be raked. Grappled ships level on the initiative act grapple starter first. Mastery of Flame and a second blaze marker cancel out. Attrition works. New upgrades in battle, for you and the AI: Lightweight and Additional Weaponry, Ogre Mercenaries, Magical Rudder, Boarding Axes, Crow's Nest, Chain Shot, Unstable Magic Powder, Vial of Sacred Water and The Scrying Gem, plus Kedge Anchor for you. The end screen shows tournament points."],
  ["v1.154", "On phones the options now sit in the bottom bar instead of over the map, with the Whole sea button beside them. Lists too long for the bar open beside the map or in a spot that covers no units, and can be folded away when nothing else fits."],
  ["v1.149", "New sea: painted water with shallows, islands with beaches and trees, rocks and harbours. Ships are drawn with hull, deck, guns, sails and a wake that grows with speed. Names sit beside the ship with a bar for the structure left, and a compass shows the wind."],
  ["v1.147", "New look: bigger and clearer text, new panels, buttons and score bar, and a new setup screen with both sides shown. Dice are now shown one roll at a time, each with its own title, the number needed and the result, on a themed table. Tap to move on, or press Skip to results. A list of every roll follows at the end."],
  ["v1.129", "Master Gunner and Lucky Crew: after your shooting dice land, a popup offers to re-roll the misses (Master Gunner) or every die (Lucky Crew), once per game each. The AI uses them too. Lucky Crew on skill tests and boarding actions is not in yet."],
  ["v1.128", "Upgrades, captains and special rules that have rule text now work in battle: Boarding Nets, Grappling Hooks, Master Carpenter, Sturdy Construction, Swivel Guns, Fire-oil, Brew of Strength, Crystal Keel, Headstrong, Corsairs, Red Hot Shot, Trapper, Kindred Bond and more. Once-per-game items are popup buttons: Hex, Mind Fog and Ocarina at the start of a turn, Sails of Honeymaze with the speed, Enthral Scroll in the shooting popup, Katrina's free move step before turn 1. Each ship card and the setup screen list the rules not in Play yet."],
  ["v1.127", "The last four scenarios. Capture the Kraken: the kraken roams, attacks ships near its path, and you score VP for damage done to it. Hunt the Flagship: escort or catch a flagship that must escape off the east edge. Attack Waves: half the attackers wait in the reserve while militia guns fire from the shore. Flotsam and Jetsam: pick up drifting loot counters and steal them by boarding."],
  ["v1.126", "Two more scenarios. Treaty and Treachery: pick your emissary ship, everything starts anchored, the emissaries move first in turn 1, and the first one off the south edge scores 6 VP. Plant the Flag: harbour and islands to capture, a gale that blows unanchored ships 4\" south from turn 2 and a wind that holds for three turns. The AI races its emissary home, hunts yours, and holds the capture points."],
  ["v1.125", "Scenarios: pick The Vortex, X Marks the Spot or A Storm is Brewing as well as Maritime Patrol (or roll one). Corner and triangle deployment zones, the vortex with its drag and VP, loot digging and handing over, drifting rain squalls with lightning, and the optional Full Wind rules (becalmed, swell, wind on the bow, tacking). The AI plays for each scenario's objectives."],
  ["v1.124", "Smarter AI: it plans each move by the shots it can make from every step, keeps out of enemy arcs, and keeps crippled ships away from the enemy. AI games run five times faster. Easy, Normal and Hard also change how often it picks the wrong target or misses a chance to board. New win-rate simulator on the setup screen."],
  ["v1.123", "Boarding actions: grapple within 3\", ships line up, crew dice, crushing blows, nerve tests for crippled losers, crewless wrecks, fighting on or disengaging, shooting into a grapple, several ships in one grapple. The AI boards when its crew is stronger."],
  ["v1.122", "Ships fight: fire arcs, line of sight, closest-target rule, all to-hit modifiers, point blank, raking, critical hits, indirect drift, fire as she bears (both kinds), fires and explosions, crippling, nerve tests, surrender, repairs, Maritime Patrol scoring and Surrender in Settings. The AI shoots too."],
  ["v1.121", "Ships move: wind roll, wind-order activations, speeds, move steps, turning, oars and engines, squadrons, collisions and evading, sandbanks, shores, rocks, leaving and returning to the table. The AI sails its ships. Shooting comes next."],
  ["v1.120", "Armada Play opens: pick two fleets, a Map Pack sea, roll off and deploy ship by ship."],
  ["v1.153", "Measure button in the top bar: tap a ship or any spot, then a second one, to see the distance in inches. Ships are measured from the closest edges of their bases"],
  ["v1.156", "Ship pictures at the sides, as in Epic Warpath: beside the chosen ship, in the deployment list, in a new list of both fleets (tap one to choose it), and left and right of the dice with the attacker on the left and its target on the right"],
  ["v1.210", "Pass and play: two people on one device, with your own names, a pass the device screen and a turn timer from 30 seconds to 1 day."], ["v1.220", "Online play: two people, each on their own device. One makes an invitation, the other answers with a QR code, link or code. No account and no server."]];
const AP_PLANNED = ["Magic, once the spell cards are in the app"];
const AP = {rq: [], show: true, g: null, view: null, drag: null, dragT: 0, menu: null, sel: null, setup: {}, saved: null, side: false};

function apB(u) { if (u.kr) return u.nb ? AP_NB[u.nb] : AP_KRB; return ((AR_UNITS[u.fac] || []).find(s => s.id === u.cid)) || null; }
function apRl(u, n) { return !!(u.rl && u.rl.includes(n)); }
function apAddW(u) { return (apRl(u, "Additional Weaponry (Broadside)") ? 1 : 0) + (apRl(u, "Additional Weaponry (Front / Rear)") ? 1 : 0); }
function apSt(u, k) {
  const b = apB(u), g = AP.g;
  let v = b ? +(b.stats[k] || 0) : 0;
  if (apRl(u, "Sturdy Construction")) { if (k === "SP") v += 10; if (k === "Nv") v += 5; }
  if (k === "SP" && apRl(u, "Reinforced Walls")) v += 10;
  if (k === "CS") v += (apRl(u, "Corsairs") ? 1 : 0) + (apRl(u, "Ogre Mercenaries") ? 1 : 0);
  if (k !== "M") return v;
  const aw = apAddW(u);
  if (apRl(u, "Lightweight Weaponry")) v += 1;
  if (aw) v = Math.max(1, v - aw + (b && b.turn === "red" ? 1 : 0));
  if (u.emis) v = 4;
  if (u.mloss) v = Math.max(1, v - u.mloss);
  if (g && g.act && g.act.id === u.id && g.act.er && b.type !== "Flier") v += 1;
  if (g && g.wmod && !(b && (b.sq || b.type === "Flier"))) v = Math.max(0, v + g.wmod);
  return v;
}
function apLen(u) { const b = apB(u); if (b && b.type === "Fortification") return apFtSide(u); return (AP_BASE[(b && b.size) || "M"] || AP_BASE.M)[0] / AP_MM; }
function apWid(u) { const b = apB(u); if (b && b.type === "Fortification") return apFtSide(u); return (AP_BASE[(b && b.size) || "M"] || AP_BASE.M)[1] / AP_MM; }
function apImg(u) { const b = apB(u); return b && (b.cut || b.img) || ""; }
function apUnit(id) { return AP.g ? AP.g.units.find(u => u.id === id) : null; }
function apIn(u) { return u.x != null && !u.dead && !u.off; }
function apTape(f) {
  const T = AP.tx;
  if (!T) return f();
  if (T.i === T.tape.length) T.tape.push(f());
  return T.tape[T.i++];
}
function apRoll(n) { return apTape(() => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n + 1; }); }
function apRnd() { return apTape(Math.random); }
const AP_TXK = ["tx", "lkq", "view", "drag", "dragT", "g", "timer", "busy"];
function apSnap() {
  const m = new Map(), q = [AP.g, AP.rq, AP.place];
  while (q.length) { const o = q.pop(); if (!o || typeof o !== "object" || m.has(o)) continue; m.set(o, Array.isArray(o) ? o.slice() : {...o}); Object.values(o).forEach(v => { if (v && typeof v === "object" && v !== AP.g.pnp) q.push(v); }); }
  const top = {...AP};
  AP_TXK.forEach(k => delete top[k]);
  return {m, top, g: AP.g};
}
function apUnsnap(S) {
  S.m.forEach((c, o) => { if (Array.isArray(o)) { o.length = 0; c.forEach(v => o.push(v)); } else { Object.keys(o).forEach(k => { if (!(k in c)) delete o[k]; }); Object.assign(o, c); } });
  AP.g = S.g;
  Object.assign(AP, S.top);
}
function apTx(fn) {
  if (AP.tx || AP.auto || !AP.g) { fn(); return; }
  apTxRun({fn, S: apSnap(), tape: [], i: 0});
}
function apTxRun(T) {
  T.i = 0; T.shown = false; AP.tx = T;
  try { T.fn(); }
  catch (e) {
    if (!e || !e.apAsk) throw e;
    clearTimeout(AP.timer);
    AP.busy = false;
    AP.tx = null;
    apUnsnap(T.S);
    AP.lkq = {g: AP.g, T, q: e.apAsk};
    apSave(); apRender();
  } finally { AP.tx = null; }
}
function apAsk(q) {
  const T = AP.tx;
  if (!T || T.shown) return 0;
  if (T.i < T.tape.length) return T.tape[T.i++];
  throw {apAsk: q};
}
function apAnswer(n) { const L = AP.lkq; AP.lkq = null; if (!L || L.g !== AP.g) { apRender(); return; } if (L.far) { pcNetAns(n); return; } L.T.tape.push(n); apTxRun(L.T); }
function apTm(fn, ms) { clearTimeout(AP.timer); AP.busy = true; AP.timer = setTimeout(() => { AP.busy = false; apTx(fn); }, ms); }
function apLucky(u, txt, ai) {
  if (!apOnce(u, "Lucky Crew")) return false;
  let yes = !!ai;
  if (!apIsAI(u)) {
    if (u.lkSkip === AP.g.turn) return false;
    const r = apAsk({u: u.id, txt: `${esc(u.lbl)} ${esc(u.nm)} ${txt} Use its Lucky Crew (once per game, the new roll stands)?`, b: [["🍀 Re-roll", 1], ["Not this turn", 2], ["Keep the roll", 0]]});
    if (r === 2) u.lkSkip = AP.g.turn;
    yes = r === 1;
  }
  if (yes) { apUse(u, "Lucky Crew"); apLog(AP.g, `${u.lbl} uses its Lucky Crew to re-roll.`, u.side); }
  return yes;
}
function apAskFloat() { const q = AP.lkq.q, u = apUnit(q.u), n = q.b.length; return {x: u.x, y: u.y, r: apLen(u) / 2 + 0.3, h: `<span class="sk-fwhy">${q.txt}</span>${q.b.map((b, i) => `<button class="tbtn${i === n - 1 ? " primary" : ""}" data-ap="ask" data-n="${b[1]}">${b[0]}</button>`).join("")}`}; }

function apLists() { return (typeof arLists !== "undefined" ? arLists : []).filter(l => l.faction !== "sea-monsters" && (l.units || []).some(u => { const b = arBase(u); return b && b.type !== "Flier" && b.type !== "Fortification" && !AP_OUT.includes(b.type); })); }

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
  if (k === "v" || k === "q") { const r = k === "v" ? 1.48 : f[3] || 3.5, n = k === "v" ? 16 : 18; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, w = k === "q" ? 1 + 0.08 * Math.sin(3 * t + f[1]) : 1; P.push([f[1] + r * w * Math.cos(t), f[2] + r * w * 0.85 * Math.sin(t)]); } return P; }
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

function apMaps(scn) { const A = typeof AR_MAPS !== "undefined" ? AR_MAPS : [], L = A.filter(m => m.s && m.s[String(scn)]); return L.length ? L : A.filter(m => m.s && m.s["1"]); }
function apRect(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }
function apZoneDef(scn) {
  if (AP_SA[scn]) return AP_SA[scn].zones();
  if (scn === 3) return [[apRect(0, 39, 9, 9), apRect(39, 39, 9, 9)], [apRect(0, 0, 9, 9), apRect(39, 0, 9, 9)]];
  if (scn === 4) return [[[[48, 48], [33, 48], [48, 33]]], [[[0, 0], [15, 0], [0, 15]]]];
  if (scn === 5) return [[apRect(18, 0, 12, 6), apRect(18, 42, 12, 6)], [apRect(0, 18, 9, 12)]];
  if (scn === 7) return [[apRect(21, 12, 6, 24)], [apRect(0, 16.5, 6, 15)]];
  if (scn === 9 || scn === 10) { const d = scn === 9 ? 9 : 12; return [[[[0, 48], [0, 48 - d], [15, 48]]], [[[48, 48], [48, 48 - d], [33, 48]]]]; }
  return [[apRect(12, 42, 24, 6)], [apRect(12, 0, 24, 6)]];
}
function apZones(g) { return g.zones || apZoneDef(g.scn || 1); }
function apZoneNames(scn) { return AP_SA[scn] ? AP_SA[scn].names : scn === 5 || scn === 7 ? ["Attack", "Defend"] : scn === 9 || scn === 10 ? ["South-west corner", "South-east corner"] : scn === 4 ? ["South-east corner", "North-west corner"] : scn === 3 ? ["South corners", "North corners"] : ["South zone", "North zone"]; }
function apInZ(p, Z) { return apInPoly(p, Z) || Z.some((q, i) => apSegD(p, q, Z[(i + 1) % Z.length]) < 1e-3); }
function apWhollyIn(P, zs) { return zs.findIndex(Z => P.every(p => apInZ(p, Z))); }
function apCent(P) { return [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length]; }
function apScnTer(g) {
  if (AP_SA[g.scn]) { apSaTer(g); return; }
  if (g.scn === 2) { g.units.push({id: "kr", side: 2, kr: true, cid: "kr", fac: "", e: null, crew: 0, cn: "", nm: "Kraken", ini: "KR", lbl: "KR", x: 24, y: 24, a: 45 * Math.floor(Math.random() * 8), sp: 2, dmg: 0, act: false}); g.kt = [0, 0]; }
  if (g.scn === 8) {
    g.fl = [{x: 24, y: 24, v: 2, up: true}];
    const V = [0, 0, 0, 0, 1, 1, 1, 1, 2].sort(() => Math.random() - 0.5);
    V.forEach(v => { for (let n = 0; n < 400; n++) { const x = 6 + Math.random() * 36, y = 12 + Math.random() * 24; if (g.fl.every(c => Math.hypot(c.x - x, c.y - y) >= 6) && !g.ter.some(t => apSolid(t) && apInPoly([x, y], t.poly))) { g.fl.push({x: +x.toFixed(1), y: +y.toFixed(1), v, up: false}); break; } } });
  }
  if (g.scn === 3) {
    const V = ["v", 24, 24];
    g.ter = g.ter.filter(t => apPolyD(t.poly, apTerPoly(V)) >= 6);
    [["s", 24, 13, 0], ["s", 24, 35, 0]].forEach(f => { const P = apTerPoly(f); if (g.ter.every(t => apPolyD(P, t.poly) >= 4)) g.ter.push({k: "s", f, poly: P}); });
    g.ter.push({k: "v", f: V, poly: apTerPoly(V)});
  }
  if (g.scn === 6) {
    const Q = [];
    [1, 0].forEach(h => {
      for (let n = 0; n < 200; n++) {
        const x = 9.5 + Math.random() * 29, y = h ? 24 + Math.random() * 14.5 : 9.5 + Math.random() * 14.5;
        if (h && x > 8.5 && x < 39.5 && y > 38.5) continue;
        if (!h && x > 8.5 && x < 39.5 && y < 9.5) continue;
        if (Q.some(q => Math.hypot(q[1] - x, q[2] - y) < 13)) continue;
        Q.push(["q", +x.toFixed(1), +y.toFixed(1), 3.5]); break;
      }
    });
    Q.forEach(f => g.ter.push({k: "q", f, poly: apTerPoly(f)}));
  }
}
function apFixedZ(g) { return [5, 7, 9, 10].includes(g.scn) || !!(apSA(g) && apSA(g).fixed); }
function apZoneFor0(g, z) {
  if (g.scn === 5 || g.scn === 7 || (apSA(g) && apSA(g).att)) { const d = apZoneDef(g.scn); g.att = z === "south" ? 0 : 1; g.zones = g.att ? [d[1], d[0]] : d; return; }
  if (apFixedZ(g)) { if (z === "north") { const d = apZoneDef(g.scn); g.zones = [d[1], d[0]]; } return; }
  if (z === "north") apMirror(g);
}
function apSolid(t) { return t.k !== "q"; }

function apNew(pl, ol, opt) {
  const scn = apScnPick(opt.scn);
  const g = {v: 1, scn, fw: !!opt.fw && scn !== 10, svp: [0, 0], wmod: 0, turn: 0, phase: "roll", names: [pl.name, ol.name], pnp: opt.pnp || null, fids: [pl.faction, ol.faction], units: [], log: [], vp: [0, 0], wind: null, ter: [], map: 0, dif: opt.dif || "n", eSeed: Math.floor(Math.random() * 1e9), dep: null, depSide: null, roll: null, nid: 1, maxTurn: 8};
  const maps = apMaps(scn);
  const m = opt.map === "r" || !opt.map ? maps[apRoll(maps.length) - 1] : maps.find(x => String(x.n) === String(opt.map)) || maps[0];
  g.map = m ? m.n : 1;
  g.ter = (m ? m.f : []).map(f => ({k: f[0], f: f.slice(), poly: apTerPoly(f)}));
  apScnTer(g);
  const cnt = {};
  [pl, ol].forEach((l, side) => (l.units || []).forEach(e => {
    const b = arBase(e);
    if (!b || AP_OUT.includes(b.type)) return;
    const ini = (e.cn || b.name).split(/[\s-]+/).filter(w => /^[A-Za-z]/.test(w)).map(w => w[0].toUpperCase()).join("").slice(0, 3) || "S";
    const k = side + ini;
    cnt[k] = (cnt[k] || 0) + 1;
    g.units.push({id: "u" + g.nid++, side, e: JSON.parse(JSON.stringify(e)), cid: e.cid, fac: e.fac || l.faction, crew: e.crew || 0, cn: e.cn || "", nm: e.cn || b.name, ini, x: null, y: null, a: side ? 180 : 0, sp: 2, dmg: 0, act: false});
  }));
  g.units.forEach(u => { apRules(u); if (apGh(u)) u.crew = 0; });
  g.units.forEach(u => { const n = g.units.filter(v => v.side === u.side && v.ini === u.ini).length; u.lbl = u.ini + (n > 1 ? g.units.filter(v => v.side === u.side && v.ini === u.ini).indexOf(u) + 1 : ""); });
  apLog(g, `Scenario ${apScnNo(scn)}, ${AP_SCN[scn]}, on Map Pack map ${g.map}${g.fw ? ", with the Full Wind rules" : ""}. ${scn === 9 ? "Pick the ship carrying your emissary." : "Roll off to choose deployment zones."}`);
  if (scn === 9) g.phase = "emis";
  if (scn === 5 || scn === 7) g.maxTurn = 10;
  AP.g = g; AP.view = null; AP.meas = null; AP.sel = null; AP.busy = false; AP.peek = null;
  apSave();
  return g;
}

function apLog(g, t, side) { g.log.push({r: g.turn, s: side == null ? -1 : side, t: pcNar(g, t)}); if (g.log.length > 400) g.log.splice(0, g.log.length - 400); }
function apSave() { if (AP.nosave) return; try { localStorage.setItem(AP_LS, JSON.stringify(AP.g)); } catch (e) {} }
function apLoadSaved() { try { const g = JSON.parse(localStorage.getItem(AP_LS) || "null"); return g && g.v === 1 && g.units ? g : null; } catch (e) { return null; } }

function apMirror(g) {
  g.ter.forEach(t => {
    t.f[1] = AP_W - t.f[1]; t.f[2] = AP_H - t.f[2];
    t.poly = apTerPoly(t.f);
    t.bb = null;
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
    if (apAI(g.rollWin)) apZoneRed(Math.random() < 0.5);
    else { g.phase = "zone"; apSave(); apRender(); }
  };
  g.phase = "rolled";
  apSave();
  const waves = () => rolls.map((r, i) => ({label: i ? "Tie, roll again" : "Deployment roll-off (D6)", split: 1, dice: [pcDie("d6", r[0], "S", r[0] > r[1]), pcDie("d6", r[1], "A", r[1] > r[0])]}));
  apRender();
  if (!pcDice(waves, pcNar(g, `<b>${g.rollWin ? "AI wins" : "You win"}</b><small>You ${a} · AI ${b}</small>`), null, after, "ar")) after();
}

function apZoneRed(north) {
  const g = AP.g;
  g.aiZone = north ? "north" : "south";
  apZoneFor0(g, north ? "south" : "north");
  apLog(g, apSA(g) && apSA(g).att ? `The AI chooses to ${north ? "defend" : "attack"}. Your zone is shown in blue.` : `The AI picks the ${apFixedZ(g) ? apZoneNames(g.scn)[north ? 1 : 0].toLowerCase() : g.aiZone + " zone"} and deploys first. Your zone is shown ${apFixedZ(g) ? "in blue" : "at the bottom"}.`, 1);
  apStartDeploy(1);
}
function apPickZone(z) {
  const g = AP.g;
  if (pcP(g) && g.rollWin === 1) { apZoneRed(z === "north"); return; }
  apZoneFor0(g, z);
  apLog(g, apSA(g) && apSA(g).att ? `You ${z === "north" ? "defend" : "attack"}. Your zone is shown in blue.` : `You pick the ${apFixedZ(g) ? apZoneNames(g.scn)[z === "north" ? 1 : 0].toLowerCase() : z + " zone"} and deploy first. Your zone is shown ${apFixedZ(g) ? "in blue" : "at the bottom"}.`, 0);
  apStartDeploy(0);
}

function apStartDeploy(first) {
  const g = AP.g;
  if (g.scn === 5 && !g.units.some(u => u.flag)) { const L = g.units.filter(u => u.side === 1 - g.att && !apSq(u) && !apNs(u)).sort((p, q) => apSize(q) - apSize(p) || apCost(q) - apCost(p)); if (L[0]) { L[0].flag = true; apLog(g, `${L[0].side ? "The AI's" : "Your"} flagship is ${L[0].lbl} ${L[0].nm}.`, L[0].side); } }
  if (g.scn === 9) apEmisPlace(g);
  if (apSA(g) && apSA(g).pre && apSA(g).pre(first)) return;
  if (!g.ftDone && apFtDeploy(first)) return;
  g.phase = "deploy"; g.depSide = first; g.depFirst = first;
  apSave();
  apDeployNext();
}

function apToDeploy(side) { return AP.g.units.filter(u => u.side === side && u.x == null && !u.res && apFt(u) === (AP.g.phase === "forts")); }
function apResStep(side) { const g = AP.g; if (g.scn !== 7 || side !== g.att) return false; const n = g.units.filter(u => u.side === side && !apFt(u) && (u.x != null || u.res)).length; return n % 2 === 1 && apToDeploy(side).length > 0; }
function apToRes(u) { u.res = true; apLog(AP.g, `${u.side ? "The AI sends" : "You send"} ${u.lbl} ${u.nm} to the reserve.`, u.side); }

function apDeployNext() {
  const g = AP.g;
  if (g.phase !== "deploy") return;
  const left = [apToDeploy(0).length, apToDeploy(1).length];
  if (!left[0] && !left[1]) { apEndDeploy(); return; }
  if (!left[g.depSide]) g.depSide = 1 - g.depSide;
  if (g.scn === 5 || g.scn === 7) g.depSide = left[g.att] ? g.att : 1 - g.att;
  apSaOrder(left);
  apSaFit(apToDeploy(g.depSide)[0]);
  if (apAI(g.depSide)) {
    const sd = g.depSide;
    apSave(); apRender();
    apTm(() => { apAIDeploy(sd); }, AP.fast ? 0 : 350);
    return;
  }
  const nxt = apToDeploy(g.depSide)[0];
  AP.place = {id: nxt.id, x: null, y: null, a: (g.scn === 4 ? 315 : 0) + (g.depSide ? 180 : 0)};
  apSave(); apRender();
}

function apZoneCnt(side, zi) { const zs = apZones(AP.g)[side]; return AP.g.units.filter(v => v.side === side && !apFt(v) && v.x != null && apInZ([v.x, v.y], zs[zi])).length; }
function apPlaceOK(u, x, y, a) {
  const g = AP.g, P = apCorners(u, x, y, a), zs = apZonesFor(u), zi = apWhollyIn(P, zs);
  if (zi < 0) return u.zr != null ? `${u.lbl} rolled ${u.zd}: it deploys in the ${apSA(g).zsplit[u.zr]} zone.` : "Ships must be wholly inside your deployment zone.";
  if (apResStep(u.side)) return "This ship's turn goes to the reserve.";
  if ((g.scn === 3 || (g.scn === 5 && u.side === g.att) || (apSA(g) && apSA(g).alt && u.side !== g.att)) && zs.length === 2) { const c = [apZoneCnt(u.side, 0), apZoneCnt(u.side, 1)]; if (c[zi] > c[1 - zi]) return "Alternate between your two zones: this ship goes in the other corner."; }
  if (g.units.some(v => v !== u && v.x != null && apOverlap(P, apCorners(v)))) return "Too close to another ship.";
  if (!apFl(u) && g.ter.some(t => apSolid(t) && apOverlap(P, t.poly))) return "Ships cannot be placed on terrain.";
  return "";
}

function apDepXY() { const Z = apZones(AP.g).flat(), C = [[24, 22], [24, 40], [24, 8], [36, 24], [12, 24]]; const f = C.find(([x, y]) => !Z.some(z => [[-5, -2], [5, -2], [-5, 2], [5, 2], [0, 0]].some(([a, b]) => apInZ([x + a, y + b], z)))) || C[0]; return {x: f[0], y: f[1]}; }
function apSpotsIn(u, side) {
  const out = [];
  apZonesFor(u).forEach(Z => { const b = apBB(Z); for (let x = b[0] + 1; x <= b[2] - 1; x += 1) for (let y = b[1] + 1; y <= b[3] - 1; y += 0.5) if (apInZ([x, y], Z)) out.push([x, y]); });
  return out;
}
function apFaceIn(x, y, side) { if (AP.g.scn === 1 || AP.g.scn === 6 || (apSA() && !apSA().fixed)) return side ? 180 : 0; const t = Math.atan2(AP_W / 2 - x, -(AP_H / 2 - y)) * 180 / Math.PI; return ((Math.round(t / 15) * 15) % 360 + 360) % 360; }

function apAIDeploy(side) {
  const g = AP.g;
  side = side == null ? 1 : side;
  if (!g || g.phase !== "deploy" || g.depSide !== side) return;
  const u = apToDeploy(side)[0];
  if (!u) { apDeployNext(); return; }
  if (apResStep(side)) { const L = apToDeploy(side); apToRes(L[L.length - 1]); g.depSide = 1 - side; apDeployNext(); return; }
  const zs = apZonesFor(u);
  const mine = g.units.filter(v => v.side === side && v.x != null);
  const cx = mine.length ? mine.reduce((s, v) => s + v.x, 0) / mine.length : AP_W / 2 + (Math.random() - 0.5) * 10;
  let best = null;
  apSpotsIn(u, side).forEach(([x, y]) => {
    const fa = apFaceIn(x, y, side);
    if (apPlaceOK(u, x, y, fa)) return;
    const sv = [u.x, u.y, u.a, u.sp];
    u.x = x; u.y = y; u.a = fa; u.sp = 2;
    const mx = apTurnMax(u), clear = apFl(u) || [0, -mx, mx].some(t => apSimPlan(u, 1, [t]).bad < 100 && apSimPlan(u, 2, [t, t]).bad < 100);
    [u.x, u.y, u.a, u.sp] = sv;
    const s = (clear ? 0 : -80) + -Math.abs(x - cx) * 0.6 + (apB(u).type === "Main Battle Ship" ? -Math.abs(x - AP_W / 2) * 0.3 : 0) - Math.min(...zs.map(Z => Math.abs(y - apCent(Z)[1]))) * 0.2 + Math.random() * 3;
    if (!best || s > best.s) best = {x, y, s, fa};
  });
  if (!best) { const c = apCent(zs[0]); best = {x: c[0], y: c[1], fa: apFaceIn(c[0], c[1], side)}; }
  u.x = best.x; u.y = best.y; u.a = best.fa;
  apLog(g, `${side ? "AI deploys" : "You deploy"} ${u.lbl} ${u.nm}.`, side);
  g.depSide = 1 - side;
  apDeployNext();
}

function apPlaceTap(p) {
  const g = AP.g, pl = AP.place;
  if (g.phase === "forts") { apFtTap(p); return; }
  if (!pl || g.phase !== "deploy" || g.depSide !== apMe()) return;
  const u = apUnit(pl.id), zs = apZonesFor(u);
  const Z = zs.slice().sort((A, B) => apBBDist(apBB(A), p.x, p.y) - apBBDist(apBB(B), p.x, p.y))[0], z = apBB(Z);
  const P = apCorners(u, 0, 0, pl.a);
  const ex = Math.max(...P.map(q => Math.abs(q[0]))), ey = Math.max(...P.map(q => Math.abs(q[1])));
  pl.x = Math.max(z[0] + ex, Math.min(z[2] - ex, p.x));
  pl.y = Math.max(z[1] + ey, Math.min(z[3] - ey, p.y));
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
  if (g.phase === "forts") { apFtPlace(); return; }
  const u = apUnit(pl.id);
  const why = apPlaceOK(u, pl.x, pl.y, pl.a);
  if (why) { toast(why); return; }
  u.x = pl.x; u.y = pl.y; u.a = pl.a;
  apLog(g, `${u.side ? "The AI deploys" : "You deploy"} ${u.lbl} ${u.nm}.`, u.side);
  AP.place = null;
  g.depSide = 1 - g.depSide;
  apDeployNext();
}

function apEndDeploy() {
  const g = AP.g;
  AP.place = null;
  const r = apRoll(6), sw = g.scn === 4, ns = g.scn === 5, S = apSA(g), fix = S && S.wind && S.wind.fix != null ? S.wind.fix : g.scn === 9 ? 4 : g.scn === 10 ? 0 : g.scn === 7 ? 6 : null;
  g.wind = fix != null ? fix : S ? apSaWind(g, r) : sw ? (r <= 3 ? 5 : 1) : ns ? (r <= 3 ? 0 : 4) : r <= 3 ? 6 : 2;
  g.units.forEach(u => { if (u.flag) u.sp = 1; });
  g.phase = "wind0";
  apLog(g, fix != null ? `The wind starts from the ${AP_WIND[g.wind]} (scenario).` : `Initial wind: rolled ${r}, the wind blows from the ${AP_WIND[g.wind]}.`);
  if (g.scn === 9) g.units.forEach(u => { u.sp = 0; });
  if (S && S.speed) g.units.forEach(u => { if (!apNs(u) && u.side < 2) u.sp = S.speed(u); });
  apSave();
  const go = () => { g.phase = "ready"; g.turn = 1; g.units.filter(u => apIsAI(u) && apIn(u) && apOnce(u, "Katrina von Specctra")).forEach(u => { apUse(u, "Katrina von Specctra"); apLog(g, `${u.lbl} makes a free move step (Katrina von Specctra).`, u.side); apStep(u, apSt(u, "M")); }); apLog(g, g.scn === 9 ? "All ships start anchored. Turn 1 begins with the emissaries." : S && S.speed ? "Speeds are set by the scenario. Turn 1 begins." : "All ships start at battle speed. Turn 1 begins."); apSave(); apRender(); };
  apRender();
  if (fix != null || AP.fast || !AP.show || !pcDice(() => [{label: S ? `Initial wind (D6): 1-3 ${AP_WIND[apSaWind(g, 1)]}, 4-6 ${AP_WIND[apSaWind(g, 6)]}` : sw ? "Initial wind (D6): 1-3 south-west, 4-6 north-east" : ns ? "Initial wind (D6): 1-3 north, 4-6 south" : "Initial wind (D6): 1-3 west, 4-6 east", dice: [pcDie("d6", r, "W")]}], `<b>Wind from the ${AP_WIND[g.wind]}</b><small>Rolled ${r}</small>`, null, go)) go();
}

function apOpen() {
  let el = document.getElementById("ap");
  if (!el) {
    el = document.createElement("div");
    el.id = "ap";
    el.className = "sk ap";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Armada, play");
    document.body.appendChild(el);
    el.addEventListener("click", apClick);
    el.addEventListener("change", apChange);
  }
  if (!AP.g) { const s = apLoadSaved(); if (s && s.phase !== "over") AP.saved = s; }
  el.classList.add("open");
  document.body.classList.add("sk-on");
  try { localStorage.setItem(AP_LS + ":open", "1"); } catch (e) {}
  if (matchMedia("(pointer:coarse)").matches) pcFull(true);
  if (!AP.fsL) { AP.fsL = true; const f = () => { const e = document.getElementById("ap"); if (e && e.classList.contains("open") && AP.g) apRender(); }; document.addEventListener("fullscreenchange", f); window.addEventListener("resize", f); }
  apRender();
}

function apClose() {
  pcPnpOn(null);
  if (AP.sim) apSimStop();
  clearTimeout(AP.timer);
  const el = document.getElementById("ap");
  if (el) el.classList.remove("open");
  document.body.classList.remove("sk-on");
  try { localStorage.removeItem(AP_LS + ":open"); } catch (e) {}
  pcFull(false);
}

function apResume() {
  if (!AP.saved) return;
  if (pcNetResume(AP)) return;
  AP.g = AP.saved; AP.saved = null; AP.view = null; AP.place = null; AP.busy = false; AP.peek = null; AP.lkq = null;
  const g = AP.g;
  g.units.forEach(u => apRules(u));
  if (g.phase === "deploy") apDeployNext();
  else if (g.phase === "forts") apFtNextPlace();
  else if (g.phase === "rolled" || g.phase === "roll") { g.phase = "roll"; apRender(); }
  else if (g.phase === "emis") apRender();
  else if (g.phase === "wind0") { g.phase = "ready"; g.turn = 1; apRender(); }
  else if (g.phase === "turn") { const u = g.act && apUnit(g.act.id); if (!u) apNext(); else if (g.act.ph !== "fdef" && apIsAI(u) && !(g.act.ph === "react" && g.act.rcur) && !g.act.rr) { g.act = null; u.act = false; apNext(); } else if (g.act.rr || g.act.ph === "fdef") apRender(); else if (g.act.ph === "firing") apShotsDone(u); else if (g.act.ph === "rx") apReactNext(u); else if (g.act.ph === "start") apActStart(u); else if (g.act.ph === "done") apAfterMove(u); else apRender(); }
  else if (g.phase === "end") { const u = g.act && apUnit(g.act.id); if (u && g.act.rr) apRender(); else { if (u && apFt(u) && !u.act && apActive(u)) g.ftq.unshift(u.id); apEndPhase(); } }
  else if (g.phase === "items" && !apItemOpts().length) apBeginTurn2();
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
    svg.style.setProperty("--lz", pcLz(svg, .8, 13, AP_W));
    document.querySelectorAll("#ap .sk-float").forEach(x => x.remove());
    const r = document.querySelector("#ap .sk-vreset");
    if (r) r.hidden = !AP.view;
    apFloat();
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
  return g.units.find(u => apIn(u) && !u.kr && apInPoly([p.x, p.y], apCorners(u))) || null;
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
  if (pcNetG(g) && (netMirOff() || NET.q)) { const h = apHit(p); AP.sel = h ? h.id : null; apRender(); return; }
  if (AP.place && (g.phase === "deploy" || g.phase === "forts")) { apPlaceTap(p); return; }
  if (g.act && g.act.ph === "sq") { const u = apUnit(g.act.id); if (u && u.side === apMe()) { const fa = AP.sqp && AP.sqp.fa != null ? AP.sqp.fa : null; const a = Math.hypot(p.x - u.x, p.y - u.y) > 0.05 ? (Math.atan2(p.x - u.x, -(p.y - u.y)) * 180 / Math.PI + 360) % 360 : u.a; AP.sqp = {x: p.x, y: p.y, fa: fa == null ? a : fa, why: apSqOK(u, p.x, p.y)}; apRender(); return; } }
  const h = apHit(p);
  if (!h && g.act && g.act.ph === "fly" && !apIsAI(apUnit(g.act.id))) { apFlTap(apUnit(g.act.id), p); apRender(); return; }
  AP.sel = h ? h.id : null;
  apRender();
}

function apShipSvg(u, x, y, a, cls) {
  const L = apLen(u), W = apWid(u), b = apB(u), hx = L / 2, hw = W / 2, sq = b && b.sq, c0 = cls || "", gh = /ghost/.test(c0), n2 = v => v.toFixed(3);
  const boat = (cx, cy, bl, bw) => `M${n2(cx)},${n2(cy - bl)}C${n2(cx + bw * .55)},${n2(cy - bl * .72)} ${n2(cx + bw)},${n2(cy - bl * .35)} ${n2(cx + bw)},${n2(cy + bl * .1)}C${n2(cx + bw)},${n2(cy + bl * .6)} ${n2(cx + bw * .8)},${n2(cy + bl * .86)} ${n2(cx + bw * .62)},${n2(cy + bl)}L${n2(cx - bw * .62)},${n2(cy + bl)}C${n2(cx - bw * .8)},${n2(cy + bl * .86)} ${n2(cx - bw)},${n2(cy + bl * .6)} ${n2(cx - bw)},${n2(cy + bl * .1)}C${n2(cx - bw)},${n2(cy - bl * .35)} ${n2(cx - bw * .55)},${n2(cy - bl * .72)} ${n2(cx)},${n2(cy - bl)}Z`;
  const sail = (cy, w, d) => `<path d="M${n2(-w)},${n2(cy)}Q0,${n2(cy - d * 2.1)} ${n2(w)},${n2(cy)}Q0,${n2(cy - d * .5)} ${n2(-w)},${n2(cy)}Z" class="ap-sail"/><path d="M${n2(-w * 1.05)},${n2(cy)}H${n2(w * 1.05)}" class="ap-yard"/>`;
  const one = (cx, cy, bl, bw, m) => {
    const o = [`<path d="${boat(cx, cy, bl, bw)}" class="ap-hull"/><path d="${boat(cx, cy + bl * .03, bl * .86, bw * .68)}" class="ap-deck"/>`];
    if (m) {
      o.push(`<path d="M${n2(-bw * .5)},${n2(bl * .62)}H${n2(bw * .5)}M${n2(-bw * .55)},${n2(-bl * .42)}H${n2(bw * .55)}M0,${n2(-bl * .9)}V${n2(-bl * 1.12)}" class="ap-plank"/><rect x="${n2(-bw * .42)}" y="${n2(bl * .68)}" width="${n2(bw * .84)}" height="${n2(bl * .2)}" rx=".04" class="ap-cabin"/>`);
      for (let k = 0; k < Math.round(bl * 3); k++) { const yy = -bl * .3 + k * (bl * .85) / Math.max(1, Math.round(bl * 3) - 1); o.push(`<path d="M${n2(bw * .8)},${n2(yy)}H${n2(bw * 1.12)}M${n2(-bw * .8)},${n2(yy)}H${n2(-bw * 1.12)}" class="ap-gun"/>`); }
      if (!u.surr) (m === 3 ? [-.42, .04, .46] : m === 2 ? [-.3, .3] : [0]).forEach((t, k) => o.push(sail(t * bl + bl * .14, bw * (k === 1 && m === 3 ? 1.5 : 1.32), bl * (m > 1 ? .26 : .4))));
    } else o.push(`<path d="M${n2(cx - bw * 1.1)},${n2(cy)}Q${n2(cx)},${n2(cy - bl * .7)} ${n2(cx + bw * 1.1)},${n2(cy)}Q${n2(cx)},${n2(cy - bl * .2)} ${n2(cx - bw * 1.1)},${n2(cy)}Z" class="ap-sail"/>`);
    return o.join("");
  };
  const art = sq ? [[-.58, .22], [0, -.18], [.58, .22]].map(p => one(p[0] * hw, p[1] * hx, hx * .62, hw * .24, 0)).join("") : one(0, 0, hx * .88, hw * .62, L > 3 ? 3 : L > 2 ? 2 : 1);
  const fl = apFl(u), ft = apFt(u), crip = !gh && apCrippled(u) ? " crip" : "";
  const wk = !gh && !fl && u.sp > 0 && !u.ground && !u.wreck ? `<path d="M${n2(-hw * .6)},${n2(hx * .7)}Q${n2(-hw * 1.1)},${n2(hx + u.sp * .5)} ${n2(-hw * 1.7)},${n2(hx + .5 + u.sp * .8)}M${n2(hw * .6)},${n2(hx * .7)}Q${n2(hw * 1.1)},${n2(hx + u.sp * .5)} ${n2(hw * 1.7)},${n2(hx + .5 + u.sp * .8)}M0,${n2(hx * .95)}V${n2(hx + .4 + u.sp * .7)}" class="ap-wake"/><path d="M${n2(-hw * .9)},${n2(-hx * .35)}Q${n2(-hw * .5)},${n2(-hx * .95)} 0,${n2(-hx * 1.04)}Q${n2(hw * .5)},${n2(-hx * .95)} ${n2(hw * .9)},${n2(-hx * .35)}" class="ap-bwave"/>` : "";
  return `<g class="ap-ship s${u.side}${fl ? " fly" : ""} ${c0}${crip}${AP.sel === u.id ? " sel" : ""}" transform="translate(${x.toFixed(3)} ${y.toFixed(3)}) rotate(${a.toFixed(2)})">${wk}<rect x="${n2(-hw)}" y="${n2(-hx)}" width="${n2(W)}" height="${n2(L)}" rx="0.06" class="ap-base"/>${gh ? "" : `<g class="ap-shd" transform="rotate(${(-a).toFixed(2)}) translate(.16 .2) rotate(${a.toFixed(2)})">${ft ? `<rect x="${n2(-hw * .9)}" y="${n2(-hx * .9)}" width="${n2(W * .9)}" height="${n2(L * .9)}" style="fill:rgba(2,16,28,.5)"/>` : fl ? apFlSvg(u) : `<path d="${sq ? boat(0, 0, hx * .6, hw * .8) : boat(0, 0, hx * .88, hw * .62)}"/>`}</g>`}${ft ? apFtSvg(u) : fl ? apFlSvg(u) : art}</g>`;
}

function apLabels(boxes, K) {
  const g = AP.g;
  return g.units.filter(u => apIn(u) && !u.kr).map(u => {
    const C = apCorners(u), y0 = Math.min(...C.map(p => p[1])), y1 = Math.max(...C.map(p => p[1]));
    const mk = (u.blaze ? "🔥" : "") + (u.surr ? "🏳" : "") + (u.loot || (u.lt && u.lt.length && AP.g.scn !== 18) ? "💰" : "") + (u.lt && u.lt.length && AP.g.scn === 18 ? "🛟" : "") + (u.cg && u.cg.length ? "💰" : "") + (u.flag ? "★" : "") + (u.art ? "🏺" : "") + (u.capt ? "👤" : "") + (u.ash ? "⛺" : "") + (u.cs0 ? "🚫" : "") + (u.emis ? "✉" : "") + (u.wreck ? "💀" : "") + (!u.sp && !u.wreck && !apSq(u) && !apNs(u) ? "⚓" : "");
    const f = .8, w = (String(u.lbl).length * .62 + [...mk].length * 1.05) * f + .7, h = f * 1.55, p = pcSpot(boxes, u.x, y0, y1, w * K, h * K, AP_W, AP_H), hp = Math.max(0, 1 - u.dmg / Math.max(1, apSt(u, "SP")));
    return `<g class="pc-lb ap-nm s${u.side}${u.act ? " done" : ""}" style="transform:translate(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px) scale(var(--lz,1))"><rect x="${(-w / 2).toFixed(2)}" y="${(-h / 2).toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" rx=".24" class="ap-pill"/><text y=".2" font-size="${f}">${esc(u.lbl)}${mk ? ` ${mk}` : ""}</text>${u.wreck ? "" : `<rect x="${(-w / 2 + .14).toFixed(2)}" y=".4" width="${(w - .28).toFixed(2)}" height=".12" class="ap-hp0"/><rect x="${(-w / 2 + .14).toFixed(2)}" y=".4" width="${((w - .28) * hp).toFixed(2)}" height=".12" class="ap-hp${hp < .35 ? " lo" : hp < .7 ? " md" : ""}"/>`}</g>`;
  }).join("");
}

function apSeaImg() {
  const g = AP.g, T = g.ter.filter(t => t.k !== "q"), sig = T.map(t => t.k + t.poly.map(p => p.map(v => v.toFixed(1)).join()).join(";")).join("|");
  if (AP.seaImg && AP.seaImg.sig === sig) return AP.seaImg.url;
  let url = "";
  try { url = apPaintSea(T, 1 + [...sig].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7)); } catch (e) { url = ""; }
  AP.seaImg = {sig, url};
  return url;
}

function apPaintSea(T, seed) {
  const S = 24, W = AP_W * S, H = AP_H * S, Z = pcSharp() * .85, cv = document.createElement("canvas");
  cv.width = W * Z; cv.height = H * Z;
  const c = cv.getContext("2d");
  if (!c) return "";
  c.scale(Z, Z);
  const R = pcRng(seed), rn = (a, b) => a + R() * (b - a);
  const path = (P, k) => { const mx = P.reduce((s, p) => s + p[0], 0) / P.length, my = P.reduce((s, p) => s + p[1], 0) / P.length; c.beginPath(); P.forEach(p => c.lineTo((mx + (p[0] - mx) * k) * S, (my + (p[1] - my) * k) * S)); c.closePath(); };
  const blob = (x, y, r, a, b) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, a); q.addColorStop(1, b); c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  let gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "#2a7f9e"); gr.addColorStop(.5, "#1b6283"); gr.addColorStop(1, "#0f3f5e");
  c.fillStyle = gr; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { const d = R() < .5; blob(rn(0, W), rn(0, H), rn(70, 230), d ? "rgba(8,40,66,.3)" : "rgba(64,164,184,.2)", d ? "rgba(8,40,66,0)" : "rgba(64,164,184,0)"); }
  T.forEach(t => {
    if (t.k === "v") return;
    c.save(); c.lineJoin = "round";
    [[t.k === "r" ? 40 : 96, "rgba(66,190,196,.13)"], [t.k === "r" ? 28 : 66, "rgba(88,214,206,.18)"], [t.k === "r" ? 16 : 36, "rgba(140,236,216,.26)"]].forEach(q => { path(t.poly, 1); c.lineWidth = q[0]; c.strokeStyle = q[1]; c.stroke(); });
    c.restore();
  });
  c.lineCap = "round";
  for (let i = 0; i < 2600; i++) {
    const x = rn(0, W), y = rn(0, H), l = rn(5, 17), h = rn(1.5, 4);
    c.strokeStyle = R() < .5 ? `rgba(190,232,240,${rn(.05, .2).toFixed(2)})` : `rgba(6,34,54,${rn(.08, .24).toFixed(2)})`; c.lineWidth = rn(.8, 1.8);
    c.beginPath(); c.moveTo(x - l, y); c.quadraticCurveTo(x - l / 2, y - h, x, y); c.quadraticCurveTo(x + l / 2, y - h, x + l, y); c.stroke();
  }
  for (let i = 0; i < 90; i++) { const x = rn(0, W), y = rn(0, H); c.strokeStyle = `rgba(235,250,252,${rn(.2, .5).toFixed(2)})`; c.lineWidth = rn(1.2, 2.4); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + rn(5, 9), y - rn(3, 6), x + rn(12, 22), y + rn(-1, 2)); c.stroke(); }
  T.forEach(t => {
    const P = t.poly, X = P.map(p => p[0] * S), Y = P.map(p => p[1] * S), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y);
    if (t.k === "v") {
      const cx = t.f[1] * S, cy = t.f[2] * S, m = 9.4 * S;
      blob(cx, cy, m, "rgba(6,8,34,.92)", "rgba(20,30,80,0)");
      for (let k = 0; k < 7; k++) { c.beginPath(); for (let q = 0; q <= 60; q++) { const u = q / 60, d = 10 + u * m * .92, a = k / 7 * 6.283 + u * 5; c.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d * .92); } c.strokeStyle = k % 2 ? "rgba(190,226,255,.28)" : "rgba(170,140,255,.32)"; c.lineWidth = 3; c.stroke(); }
      return;
    }
    c.save(); path(P, 1); c.lineJoin = "round"; c.lineWidth = 7; c.strokeStyle = "rgba(244,255,255,.75)"; c.stroke(); c.restore();
    if (t.k === "s" || t.k === "i") {
      c.save(); path(P, 1); c.clip();
      gr = c.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, "#f3e2a8"); gr.addColorStop(1, "#c9a766"); c.fillStyle = gr; c.fillRect(x0, y0, x1 - x0, y1 - y0);
      for (let i = 0; i < (x1 - x0) * (y1 - y0) / 26; i++) { c.fillStyle = R() < .5 ? "rgba(128,94,44,.28)" : "rgba(255,248,214,.3)"; c.fillRect(rn(x0, x1), rn(y0, y1), rn(1, 2.6), rn(1, 2)); }
      if (t.k === "s") for (let i = 0; i < 5; i++) { path(P, .3 + i * .15); c.strokeStyle = "rgba(142,106,52,.24)"; c.lineWidth = 1.6; c.stroke(); }
      c.restore();
      if (t.k === "i") {
        c.save(); path(P, .84); c.shadowColor = "rgba(40,40,10,.7)"; c.shadowBlur = 8 * Z; c.fillStyle = "#5f7d35"; c.fill(); c.restore();
        c.save(); path(P, .84); c.clip();
        for (let i = 0; i < 60; i++) blob(rn(x0, x1), rn(y0, y1), rn(10, 34), R() < .5 ? "rgba(142,164,72,.5)" : "rgba(44,74,30,.5)", "rgba(0,0,0,0)");
        const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, m = Math.min(x1 - x0, y1 - y0) * .24;
        if (m > 14) { gr = c.createLinearGradient(cx - m, cy - m, cx + m, cy + m); gr.addColorStop(0, "#b9b39c"); gr.addColorStop(.5, "#807a68"); gr.addColorStop(1, "#4a463c"); c.fillStyle = gr; c.beginPath(); for (let k = 0; k < 11; k++) { const a = k / 11 * 6.283, d = m * rn(.75, 1.15); c.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); } c.closePath(); c.fill(); c.strokeStyle = "rgba(255,250,230,.4)"; c.lineWidth = 2; c.beginPath(); c.moveTo(cx - m * .6, cy + m * .3); c.lineTo(cx, cy - m * .3); c.lineTo(cx + m * .5, cy + m * .4); c.stroke(); }
        const Q = [];
        for (let i = 0; i < (x1 - x0) * (y1 - y0) / 210; i++) Q.push([rn(x0, x1), rn(y0, y1), rn(6, 11)]);
        Q.filter(q => Math.hypot(q[0] - cx, q[1] - cy) > m * 1.1).sort((a, b) => a[1] - b[1]).forEach(q => { c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.arc(q[0] + 3, q[1] + 4, q[2], 0, 7); c.fill(); const e = c.createRadialGradient(q[0] - q[2] * .35, q[1] - q[2] * .4, 1, q[0], q[1], q[2]); e.addColorStop(0, "#93b955"); e.addColorStop(.6, "#47722c"); e.addColorStop(1, "#234216"); c.fillStyle = e; c.beginPath(); c.arc(q[0], q[1], q[2], 0, 7); c.fill(); });
        c.restore();
      }
      return;
    }
    if (t.k === "h") {
      c.save(); path(P, 1); c.fillStyle = "#6f6a60"; c.fill(); c.clip();
      for (let y = y0; y < y1; y += 9) for (let x = x0 - (Math.round(y) % 2) * 8; x < x1; x += 17) { const v = rn(92, 132); c.fillStyle = `rgb(${v},${v * .95},${v * .86})`; c.fillRect(x + 1, y + 1, 15, 7); }
      for (let i = 0; i < 5; i++) { const x = x0 + 14 + i * (x1 - x0 - 28) / 5, y = y0 + 10, w = (x1 - x0) / 7, h = (y1 - y0) * .34; c.fillStyle = "rgba(0,0,0,.4)"; c.fillRect(x + 4, y + 5, w, h); c.fillStyle = i % 2 ? "#a4512f" : "#8a3f26"; c.fillRect(x, y, w, h); c.fillStyle = "rgba(255,214,170,.3)"; c.fillRect(x, y, w, h / 2); }
      c.restore(); return;
    }
    c.save(); path(P, 1); c.shadowColor = "rgba(0,0,0,.6)"; c.shadowBlur = 8 * Z; c.shadowOffsetX = 3 * Z; c.shadowOffsetY = 4 * Z; gr = c.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, "#c3c6c5"); gr.addColorStop(.5, "#7e8586"); gr.addColorStop(1, "#3c4446"); c.fillStyle = gr; c.fill(); c.restore();
    c.save(); path(P, 1); c.clip(); for (let i = 0; i < 8; i++) { c.fillStyle = R() < .5 ? "rgba(255,255,255,.22)" : "rgba(10,20,24,.3)"; c.beginPath(); const a = rn(x0, x1), b = rn(y0, y1); c.moveTo(a, b); c.lineTo(a + rn(-14, 14), b + rn(-14, 14)); c.lineTo(a + rn(-14, 14), b + rn(-14, 14)); c.fill(); } c.restore();
  });
  gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "rgba(255,240,200,.14)"); gr.addColorStop(.45, "rgba(255,240,200,0)"); gr.addColorStop(1, "rgba(0,8,30,.28)");
  c.fillStyle = gr; c.fillRect(0, 0, W, H);
  return cv.toDataURL("image/jpeg", .86);
}

function apSeaDefs() {
  return `<defs><radialGradient id="apSea" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#2f6f8f"/><stop offset="0.6" stop-color="#1f5675"/><stop offset="1" stop-color="#143b55"/></radialGradient>
    <pattern id="apWave" width="6" height="4" patternUnits="userSpaceOnUse"><path d="M0,2 q1.5,-1 3,0 t3,0" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="0.12"/></pattern>
    <pattern id="apSand" width="1" height="1" patternUnits="userSpaceOnUse"><circle cx=".3" cy=".4" r=".08" fill="rgba(120,90,30,.35)"/><circle cx=".75" cy=".8" r=".06" fill="rgba(120,90,30,.3)"/></pattern>
    <radialGradient id="apIsle" cx="45%" cy="40%" r="70%"><stop offset="0" stop-color="#8fa04a"/><stop offset="0.65" stop-color="#6c7f34"/><stop offset="1" stop-color="#4c5a24"/></radialGradient></defs>`;
}

function apTerSvg(t, im) {
  const pts = t.poly.map(p => p[0].toFixed(2) + "," + p[1].toFixed(2)).join(" ");
  if (t.k === "v") return `<circle cx="${t.f[1]}" cy="${t.f[2]}" r="9.48" class="ap-vring"/><circle cx="${t.f[1]}" cy="${t.f[2]}" r="5.48" class="ap-vring in"/><polygon points="${pts}" class="ap-vortex"/>`;
  if (t.k === "q") return `<polygon points="${pts}" class="ap-squall"/><g class="ap-rain"><text x="${t.f[1]}" y="${(t.f[2] + .7).toFixed(2)}" font-size="2.2">🌩</text></g>`;
  if (im) return `<polygon points="${pts}" class="ap-edge"/>`;
  return `<polygon points="${pts}" class="${{i: "ap-isle", s: "ap-sand", r: "ap-rock", h: "ap-harb"}[t.k] || "ap-isle"}"/>`;
}

function apWindSvg(g) {
  if (g.wind == null) return "";
  const R = pcRng(5), o = [];
  for (let i = 0; i < 9; i++) { const x = 5 + R() * 38, y = 5 + R() * 38; o.push(`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${g.wind * 45 + 180})"><path d="M0,3C.35,1.6 -.35,.6 0,-1M.7,2.2C1,1.2 .5,.4 .7,-.6" class="ap-gust" style="animation-delay:-${(i * .73).toFixed(2)}s"/></g>`); }
  return `<g aria-hidden="true">${o.join("")}</g>`;
}

function apRose(g) {
  if (g.wind == null) return "";
  const pts = Array.from({length: 16}, (_, i) => { const t = i / 16 * 2 * Math.PI, d = i % 4 === 0 ? 43 : i % 2 === 0 ? 27 : 11; return `${(50 + Math.sin(t) * d).toFixed(1)},${(50 - Math.cos(t) * d).toFixed(1)}`; }).join(" ");
  return `<div class="ap-rose" role="img" aria-label="Wind from the ${AP_WIND[g.wind]}"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" class="r0"/><circle cx="50" cy="50" r="39" class="r1"/><polygon points="${pts}" class="r2"/><text x="50" y="13">N</text><g transform="rotate(${g.wind * 45 + 180} 50 50)"><path d="M50,10 L63,40 L54,36 L54,84 L46,84 L46,36 L37,40 Z" class="r3"/></g></svg><span>Wind</span></div>`;
}

function apSvg() {
  const g = AP.g, out = [apSeaDefs()];
  out.push(`<rect x="-6" y="-6" width="${AP_W + 12}" height="${AP_H + 12}" class="ap-surr"/>`);
  const im = apSeaImg(), K = pcLz(document.getElementById("apSvg"), .8, 13, AP_W), boxes = [];
  out.push(im ? `<image href="${im}" x="0" y="0" width="${AP_W}" height="${AP_H}" preserveAspectRatio="none"/>` : `<rect x="0" y="0" width="${AP_W}" height="${AP_H}" fill="url(#apSea)"/><rect x="0" y="0" width="${AP_W}" height="${AP_H}" fill="url(#apWave)"/>`);
  out.push(apWindSvg(g));
  if (["roll", "rolled", "zone", "deploy", "forts", "cargo", "pick"].includes(g.phase)) apZones(g).forEach((zs, i) => zs.forEach(Z => { const c = apCent(Z); out.push(`<polygon points="${Z.map(p => p[0] + "," + p[1]).join(" ")}" class="ap-zone z${i}"/><text x="${c[0].toFixed(2)}" y="${(c[1] + 0.35).toFixed(2)}" class="ap-ztxt">${esc(pcNar(g, i ? "AI zone" : "Your zone"))}</text>`); }));
  g.ter.forEach(t => { if (t.k !== "q") out.push(apTerSvg(t, im)); });
  if (apSA(g) && apSA(g).svg) out.push(apSA(g).svg(g));
  (g.fl || []).forEach(c => out.push(`<g class="ap-coin${c.up ? " up" : ""}" transform="translate(${c.x.toFixed(2)} ${c.y.toFixed(2)})"><circle r="0.55"/><text y="0.22">${g.scn === 18 ? "🛟" : c.up ? c.v : "?"}</text></g>`));
  g.units.filter(u => u.kr && apIn(u)).forEach(u => out.push(apKrSvg(u)));
  g.units.filter(u => apIn(u) && !u.kr).sort((p, q) => apFl(p) - apFl(q) || apFt(q) - apFt(p)).forEach(u => out.push(apShipSvg(u, u.x, u.y, u.a, (g.act && g.act.id === u.id ? "act" : "") + (u.act ? " done" : "") + (u.surr ? " surr" : "") + (u.ground ? " ground" : "") + (u.wreck ? " wreck" : ""))));
  g.ter.forEach(t => { if (t.k === "q") out.push(apTerSvg(t)); });
  g.units.filter(u => apIn(u) && apGd(u)).forEach(u => u.grap.forEach(id => { const v = apUnit(id); if (v && apIn(v) && u.id < v.id) out.push(`<line x1="${u.x.toFixed(2)}" y1="${u.y.toFixed(2)}" x2="${v.x.toFixed(2)}" y2="${v.y.toFixed(2)}" class="ap-grap"/>`); }));
  const pl = AP.place;
  out.push(apFtSpotSvg());
  if (pl && pl.x != null) out.push(apShipSvg(apUnit(pl.id), pl.x, pl.y, pl.a, "ghost" + (pl.why ? " bad" : "")));
  out.push(apPreviewSvg());
  if (pl && pl.x != null) out.push(pcTag(pl.x, pl.y - apLen(apUnit(pl.id)) / 2 - .6, esc(apUnit(pl.id).lbl), "fire"));
  out.push(`<rect x="0" y="0" width="${AP_W}" height="${AP_H}" class="ap-frame"/>`, apLabels(boxes, K));
  return `<svg id="apSvg" style="--lz:${K.toFixed(3)}" viewBox="${pcVB(AP, AP_W, AP_H)}" preserveAspectRatio="${pcPar()}" xmlns="http://www.w3.org/2000/svg">${out.join("")}</svg>`;
}

function apFloatSpec() {
  const g = AP.g;
  if (!g) return null;
  if (AP.lkq && AP.lkq.g === g && g.phase !== "over") return apAskFloat();
  if (g.phase === "roll") return {x: 24, y: 24, r: 0, h: `<button class="tbtn primary" data-ap="rolloff">🎲 Roll off for deployment</button>`};
  if (g.phase === "cargo") return apCargoFloat();
  if (g.phase === "pick") return apPickFloat();
  if (g.phase === "emis") { const L = apEmisOpts(apMe()); return {x: 24, y: 24, r: 0, h: `<span class="sk-fwhy">Which ship carries your emissary? It moves 4" a step, never faster than battle speed, and must escape off the south edge.</span>${L.map(u => `<button class="tbtn" data-ap="emis" data-v="${u.id}">${esc(u.lbl)} ${esc(u.nm)} <small>${esc(apB(u).size)} · SP ${apSt(u, "SP")}</small></button>`).join("")}`}; }
  if (g.phase === "zone") return {x: 24, y: 24, r: 0, h: `<span class="sk-fwhy">You won the roll-off. Pick your deployment zone; you place the first ship.</span><button class="tbtn primary" data-ap="zone" data-z="south">${apZoneNames(g.scn)[0]}</button><button class="tbtn primary" data-ap="zone" data-z="north">${apZoneNames(g.scn)[1]}</button>`};
  if (g.phase === "forts" && AP.place) return apFtPlaceFloat();
  if (g.phase === "deploy" && AP.place) {
    const pl = AP.place, u = apUnit(pl.id);
    if (apResStep(g.depSide)) return {...apDepXY(), r: 0, h: `<span class="sk-fwhy">Every other attacking ship waits in the reserve. Pick one in the list and send it.</span><button class="tbtn primary" data-ap="toreserve">⏳ Send ${esc(u.lbl)} ${esc(u.nm)} to the reserve</button>`};
    if (pl.x == null) return {...apDepXY(), r: 0, h: `<span class="sk-fwhy">Tap inside your zone to place ${esc(u.lbl)} ${esc(u.nm)}</span><button class="tbtn" data-ap="rot" data-d="-45">↺ 45°</button><button class="tbtn" data-ap="rot" data-d="45">↻ 45°</button>`};
    return {x: pl.x, y: pl.y, r: apLen(u) / 2 + 0.4, h: `${pl.why ? `<span class="sk-fwhy">${esc(pl.why)}</span>` : ""}<button class="tbtn" data-ap="rot" data-d="-15">↺ 15°</button><button class="tbtn" data-ap="rot" data-d="15">↻ 15°</button><button class="tbtn primary" data-ap="place" ${pl.why ? "disabled" : ""}>✓ Place ${esc(u.lbl)}</button>`};
  }
  if (g.phase === "items") return {x: 24, y: 24, r: 0, h: apItemsHtml()};
  if (g.phase === "ready") return {x: 24, y: 24, r: 0, h: `<span class="sk-fwhy">Deployment is done. Ships act one at a time, nearest the wind first.</span>${g.units.filter(x => (pcNetG(g) ? x.side === apMe() : x.side === 0 || pcP(g)) && apIn(x) && apOnce(x, "Katrina von Specctra")).map(x => `<button class="tbtn" data-ap="kat" data-v="${x.id}">⚓ ${esc(x.lbl)}: free move step (Katrina von Specctra)</button>`).join("")}<button class="tbtn primary" data-ap="begin">${apKatWait(g) ? "Done" : "▶ Start turn 1"}</button>`};
  if (g.phase === "over") return {x: 24, y: 24, r: 0, h: apOverHtml()};
  if (g.phase === "turn" && g.gemq) {
    const q = apUnit(g.gemq.u), nx = apUnit(g.gemq.nx);
    if (q && nx) return {x: q.x, y: q.y, r: apLen(q) / 2 + 0.3, h: `<span class="sk-fwhy">${esc(nx.lbl)} ${esc(nx.nm)} (${pcP(g) ? esc(pcPN(g, nx.side)) : "AI"}) is next to act. Use The Scrying Gem on ${esc(q.lbl)} ${esc(q.nm)}? On 2+ it acts now, out of order. Once per game.</span><button class="tbtn primary" data-ap="gemno">Not yet</button><button class="tbtn" data-ap="gemuse">🔮 Use the gem</button><button class="tbtn" data-ap="gemskip">Not this turn</button>`};
  }
  const A = g.act, u = A && apUnit(A.id);
  if (A && A.rr) { const s0 = apUnit(A.rr.sid); return {x: s0.x, y: s0.y, r: apLen(s0) / 2 + 0.3, h: apRRHtml()}; }
  if (A && u && A.ph === "react" && A.rcur) {
    const r = A.rcur, e = apUnit(r.id), p = e && apPosns(e).find(q => q.k === r.k);
    if (e && p) { const M = apShotMods(e, u, r, true); return {x: e.x, y: e.y, r: apLen(e) / 2 + 0.3, h: `<span class="sk-fwhy">${u.kr ? "The kraken" : esc(u.lbl)} ended its ${u.kr ? "move" : "step"} in the ${AP_PNM[r.k].toLowerCase()} arc of your ${esc(e.lbl)} ${esc(e.nm)}. Fire as she bears? ${apDiceTxt(apDice(p, r.d))} at ${r.d.toFixed(1)}", hit ${apNeedTxt(p, M.m, r.d, e)} (−2 as she bears${r.part ? ", partly seen" : ""}). That broadside then cannot fire in ${esc(e.lbl)}'s own activation this turn.</span><button class="tbtn primary" data-ap="rfire">🔥 Fire</button>${r.d <= 3 && apOnce(e, "Chain Shot") ? `<button class="tbtn" data-ap="rfire" data-ch="1" title="Once per game: +1 damage a hit, a critical costs the target 1 Movement">⛓ Fire chain shot</button>` : ""}<button class="tbtn" data-ap="rhold">Hold fire</button>`}; }
  }
  if (A && u && A.ph === "fdef") return apFlDefFloat(u, apUnit(A.fdv));
  if (!A || !u || u.side !== apMe()) return null;
  if (["fly", "fturn", "fhov"].includes(A.ph)) return apFlFloat(u);
  const mv = apSt(u, "M"), lbl = `${esc(u.lbl)} ${esc(u.nm)}`;
  if (A.ph === "tack") { const T = apTackDs(u); return {x: u.x, y: u.y, r: apLen(u) / 2 + 0.3, h: `<span class="sk-fwhy">${lbl} faces into the wind. Tack: skill test ${AP_SKILL[u.crew || 0]}+ to turn just out of it, either way, and carry on (battle speed at most). On a fail, or if you choose: one move step, then anchor${u.sp >= 2 ? " (two speeds lost: D6+2 damage)" : ""}.</span>${T.map((t, i) => `<button class="tbtn${t.ok && (!i || !T[0].ok) ? " primary" : ""}" data-ap="tack" data-side="${t.side}" ${t.ok ? "" : "disabled"}>⛵ Tack to ${t.side} <small>${Math.abs(Math.round(t.d))}°${t.ok ? "" : ", blocked"}</small></button>`).join("")}${apRudOK(u) ? `<button class="tbtn" data-ap="tackrud" title="Once per game: Oars for this activation">🛞 Magical Rudder as oars</button>` : ""}<button class="tbtn" data-ap="tanch">⚓ One step and anchor</button>`}; }
  if (A.ph === "fire") return {x: u.x, y: u.y, r: apLen(u) / 2 + 0.3, h: `<span class="sk-fwhy">${lbl} is on fire.${apCanHands(u) ? " All hands to the fire gives +2 and a 1 will not blow " + (apFt(u) ? "it up, but it cannot shoot this end phase." : "her up, but she cannot change speed, turn, repair or shoot this activation.") : ""}</span>${apCanHands(u) ? `<button class="tbtn primary" data-ap="fconc">🧯 All hands (+2)</button>` : ""}${apOnce(u, "Vial of Sacred Water") ? `<button class="tbtn" data-ap="vial" title="Once per game, before the test">💧 Vial of Sacred Water: fire out</button>` : ""}<button class="tbtn" data-ap="fnorm">Test and carry on</button>`};
  if (A.ph === "shoot") return {x: u.x, y: u.y, r: apLen(u) / 2 + 0.3, h: apShootFloat(u)};
  if (A.ph === "sfort") return apSfFloat(u);
  if (A.ph === "grapple") {
    const L = apGrapOpts(u);
    return {x: u.x, y: u.y, r: apLen(u) / 2 + 0.3, h: `<span class="sk-fwhy">Grapple ${L.every(v => v.nb) ? L[0].lbl : L.some(v => v.nb) ? `an enemy or ${L.find(v => v.nb).lbl}` : "an enemy"} within 3"? Skill test ${AP_SKILL[u.crew || 0]}+. ${L.every(v => v.nb === "prize") ? "On a pass you go alongside and may search her at once (another skill test)." : `On a pass both ships stop and fight a boarding action now (your crew ${apCS(u)} dice).`}</span>${L.map(v => `<button class="tbtn" data-ap="grapple" data-v="${v.id}">⚓ ${esc(v.lbl)} <small>${v.nb === "prize" ? "search for the artefact" : `crew ${apCS(v)}${v.surr ? ", surrendered" : ""}`}</small></button>`).join("")}<button class="tbtn primary" data-ap="nograp">No, end activation</button>`};
  }
  if (A.ph === "grap") {
    const L = (u.grap || []).map(apUnit).filter(Boolean), live = L.filter(v => !v.surr), pz = L.find(v => v.nb === "prize");
    if (pz && !live.length) return {x: u.x, y: u.y, r: apLen(u) / 2 + 0.3, h: `<span class="sk-fwhy">${lbl} lies alongside the abandoned ship. ${AP.g.pz ? `Search her for the artefact (skill test ${AP_SKILL[u.crew || 0]}+)` : "The artefact is gone"}, or disengage (automatic) and move off at steady speed.</span>${AP.g.pz ? `<button class="tbtn" data-ap="repel" data-v="${pz.id}">🏺 Search the ship</button>` : ""}<button class="tbtn primary" data-ap="disen">⛵ Disengage</button>`};
    return {x: u.x, y: u.y, r: apLen(u) / 2 + 0.3, h: `<span class="sk-fwhy">${lbl} is grappled. Fight on (your crew ${apCS(u)} dice), or disengage${live.length ? ` (skill test ${AP_SKILL[u.crew || 0]}+${apCrippled(u) ? ", −1 crippled" : ""}${apHas(u, "Boarding Axes") ? ", +1 boarding axes" : ""}${apEnsn(u) ? ", −2 ensnared" : ""}; on a fail you fight anyway)` : " (automatic: the enemy has surrendered)"}, then move off at steady speed or stay anchored.</span>${L.filter(v => !v.nb || v.nb === "hulk").map(v => `<button class="tbtn" data-ap="repel" data-v="${v.id}">⚔ Fight ${esc(v.lbl)} <small>crew ${apCS(v)}</small></button>`).join("")}${apSplHtml(u)}<button class="tbtn primary" data-ap="disen">⛵ Disengage</button>`};
  }
  if (A.ph === "fasb") {
    const d = AP.fasb || 1;
    return {x: u.x, y: u.y, r: apLen(u) / 2 + 0.3, h: `<span class="sk-fwhy">Stop ${d}" into the ${mv}" step, fire at −2, then finish (not if she evades)</span><button class="tbtn" data-ap="fbd" data-d="-1" ${d <= 1 ? "disabled" : ""}>−1"</button><button class="tbtn" data-ap="fbd" data-d="1" ${d >= mv - 1 ? "disabled" : ""}>+1"</button><button class="tbtn" data-ap="fbcancel">Cancel</button><button class="tbtn primary" data-ap="fbgo">✓ Move and fire</button>`};
  }
  if (A.ph === "speed") {
    const opts = apSpeedOpts(u);
    return {x: u.x, y: u.y, r: apLen(u) / 2 + 0.3, h: `<span class="sk-fwhy">${lbl} activates at ${AP_SPEED[u.sp]} speed${apCrippled(u) ? " (crippled: battle speed at most)" : ""}.${A.rep ? " Repairing: no shooting this activation." : ""} Choose its speed:</span>${apCanRepair(u) ? `<button class="tbtn" data-ap="repair" title="Remove D6 damage instead of shooting">🔧 Repair</button>` : ""}${apOnce(u, "Sails of Honeymaze") && !u.ground && opts.some(x => x > 0) ? `<button class="tbtn${A.honey ? " on" : ""}" data-ap="honey" title="Once per game: one extra move step">${A.honey ? "☑" : "☐"} ⛵ Sails of Honeymaze +1 step</button>` : ""}${apOnce(u, "Kedge Anchor") && u.sp > 0 && !A.lock && !u.ground ? `<button class="tbtn${A.kedge ? " on" : ""}" data-ap="kedge" title="Once per game: drop up to two speeds, and a second turn of up to 30° after the last move step">${A.kedge ? "☑" : "☐"} ⚓ Kedge Anchor</button>` : ""}${apRudOK(u) && !u.ground ? `<button class="tbtn${A.rudq ? " on" : ""}" data-ap="rudq" title="Once per game: the Oars rule for this activation">${A.rudq ? "☑" : "☐"} 🛞 Magical Rudder as oars</button>` : ""}${opts.map(sp => `<button class="tbtn${sp === u.sp ? " primary" : ""}" data-ap="speed" data-s="${sp}">${AP_SPEED[sp]}<small> ${sp === 0 ? (u.sp > 0 ? "1 step then stop" : "turn only") : sp + " × " + mv + '"'}</small></button>`).join("")}`};
  }
  if (A.ph === "step") {
    const pv = apStepPreview(u);
    return {x: u.x, y: u.y, r: apLen(u) / 2 + 0.3, h: `<span class="sk-fwhy">Move step ${A.i + 1} of ${A.n}: ${mv}" straight ahead.${pv.hit ? ` <b>Warning: ${esc(pv.txt)}</b>` : ""}</span>${apOars(u) && !A.oar ? `<button class="tbtn" data-ap="pre" data-d="-${apTurnMax(u)}">↺ Turn first</button><button class="tbtn" data-ap="pre" data-d="${apTurnMax(u)}">Turn first ↻</button>` : ""}${mv >= 2 && !A.rep && apPosns(u).some(p => !(u.fd || {})[p.k]) ? `<button class="tbtn" data-ap="fasb">🎯 Fire part-way</button>` : ""}${A.disO && !A.i ? `<button class="tbtn" data-ap="disstay">⚓ Stay anchored</button>` : ""}<button class="tbtn primary" data-ap="step">⛵ Move ${mv}"</button>`};
  }
  if (A.ph === "pre") {
    const mx = apTurnMax(u);
    return {x: u.x, y: u.y, r: apLen(u) / 2 + 0.3, h: `<span class="sk-fwhy">Turn before this step (oars or engines): ${Math.abs(AP.turn)}° ${AP.turn > 0 ? "starboard" : AP.turn < 0 ? "port" : ""} (max ${mx}°)</span>${apTurnBtns(mx)}<button class="tbtn" data-ap="precancel">Cancel</button><button class="tbtn primary" data-ap="predo">✓ Turn then move</button>`};
  }
  if (A.ph === "turn") {
    const mx = apTurnMax(u);
    return {x: u.x, y: u.y, r: apLen(u) / 2 + 0.3, h: `<span class="sk-fwhy">${A.anch ? "Anchored: one turn on the spot." : A.kt ? `Kedge Anchor: second turn, up to ${mx}°.` : `After step ${A.i} of ${A.n}: turn up to ${mx}°${apMast(u) >= A.i && A.i ? " (Masters of the waves: +30°)" : ""}.`} ${AP.turn ? `${Math.abs(AP.turn)}° to ${AP.turn > 0 ? "starboard" : "port"}` : "Straight on"}</span>${apTurnBtns(mx)}<button class="tbtn primary" data-ap="turn">✓ ${AP.turn ? "Turn" : "No turn"}</button>`};
  }
  if (A.ph === "sq") {
    const q = AP.sqp;
    return {x: q ? q.x : 24, y: q ? q.y : (u.y > 24 ? 3 : 40), r: q ? apLen(u) / 2 + 0.3 : 0, h: q ? `${q.why ? `<span class="sk-fwhy">${esc(q.why)}</span>` : `<span class="sk-fwhy">Moves ${Math.hypot(q.x - u.x, q.y - u.y).toFixed(1)}" of ${mv}"</span>`}<button class="tbtn" data-ap="sqrot" data-d="-15">↺ 15°</button><button class="tbtn" data-ap="sqrot" data-d="15">↻ 15°</button><button class="tbtn primary" data-ap="sqgo" ${q.why ? "disabled" : ""}>✓ Move</button>` : `<span class="sk-fwhy">${lbl}: squadrons move up to ${mv}" and can face any way. Tap where it goes.</span><button class="tbtn" data-ap="sqstay">⚓ Stay put</button>`};
  }
  return null;
}

function apFloat() {
  const el = document.getElementById("ap"), svg = document.getElementById("apSvg");
  const board = el && el.querySelector(".sk-board");
  if (!board || !svg || AP.meas) return;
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
  pcPlace(board, svg, d, f.h, left, top);
}

function apArcTxt(b) {
  const A = b.arcs || {};
  return Object.keys(A).map(k => `${({front: "Bow", rear: "Stern", broadside: "Broadsides", broadside2: "Other broadside", all: "All arcs"})[k] || k}: ${A[k].join(", ")}`).join(" · ");
}

function apLeftHtml() {
  const g = AP.g, u = AP.sel && apUnit(AP.sel);
  let a = `<div class="sk-lh">Selected ship</div>`;
  if (u && u.nb) a += pcNar(g, apNbPanel(u));
  else if (u) {
    const b = apB(u);
    a += `<div class="sk-lsu">${pcBig(apImg(u), u.side, "pc-c")}<div><b class="s${u.side}">${esc(u.lbl)}</b> ${esc(u.nm)}<small>${esc(pcOwnT(g, u.side))} · ${esc(b.type)} · ${esc(AR_SIZE[b.size] || b.size)}${apNs(u) ? "" : ` · ${AP_CREWN[u.crew]} crew`}</small></div></div>
      <div class="sk-conds"><span class="sk-cond">${apFl(u) ? `Movement ${apSt(u, "M")}"${u.dodge ? ", halved next (dodged)" : ""}` : apFt(u) ? "Never moves" : apSq(u) ? "Squadron" : AP_SPEED[u.sp] + " speed"}</span><span class="sk-cond">Damage ${u.dmg} / ${apSt(u, "SP")}${apFt(u) ? "" : ` (Nerve ${apSt(u, "Nv")})`}</span>${apCrippled(u) ? `<span class="sk-cond bad">Crippled: ${apFl(u) ? "half Attacks" : "half weapons"}</span>` : ""}${u.blaze ? `<span class="sk-cond bad">🔥 On fire</span>` : ""}${u.surr ? `<span class="sk-cond bad">🏳 Surrendered</span>` : ""}${u.ground ? `<span class="sk-cond bad">Aground</span>` : ""}${u.wreck ? `<span class="sk-cond bad">Crewless wreck</span>` : ""}${apGd(u) ? `<span class="sk-cond bad">⚓ Grappled with ${u.grap.map(id => esc((apUnit(id) || {}).lbl || "")).join(", ")}</span>` : ""}${apFl(u) ? `<span class="sk-cond">Attacks ${apFlAtt(u)}</span>` : !apSq(u) ? `<span class="sk-cond">Crew ${apCS(u)}</span>` : ""}${u.dead ? `<span class="sk-cond bad">Destroyed</span>` : ""}${u.loot ? `<span class="sk-cond">💰 Loot ${u.loot}</span>` : ""}${u.lt && u.lt.length ? `<span class="sk-cond">${g.scn === 18 ? `🛟 Sailors ${u.lt.length}` : `💰 Loot ${u.lt.join("+")}`}</span>` : ""}${u.cg && u.cg.length ? `<span class="sk-cond">💰 ${apCgHid(u) ? `${u.cg.length} hidden counter${u.cg.length > 1 ? "s" : ""}` : `Loot ${u.cg.join("+")}`}</span>` : ""}${u.flag ? `<span class="sk-cond">★ Flagship</span>` : ""}${u.emis ? `<span class="sk-cond">✉ Emissary</span>` : ""}${Object.keys(u.fd || {}).length ? `<span class="sk-cond">Fired: ${Object.keys(u.fd).map(k => AP_PNM[k]).join(", ")}</span>` : ""}</div>
      ${apRulesHtml(u)}
      <div class="ap-card">${typeof arCardHtml === "function" ? arCardHtml(b, {fac: (AR_FACTIONS.find(f => f.id === u.fac) || {}).name || ""}) : ""}</div>`;
  } else a += `<p class="sk-muted">Tap a ship on the map to see its card here.</p>`;
  let mid = "";
  if (["deploy", "zone", "roll", "rolled", "emis", "forts", "cargo", "pick"].includes(g.phase)) {
    const me = apMe(), us = apToDeploy(me);
    mid = `<div class="sk-lh">Still to deploy <small>${us.length}</small></div>${us.length ? `<div class="sk-lact">${us.map(x => `<button class="sk-lu ${AP.place && AP.place.id === x.id ? "on" : ""}" data-apdep="${x.id}" ${(g.phase === "deploy" || g.phase === "forts") && g.depSide === me ? "" : "disabled"}>${pcPic(apImg(x), me, "pc-c")}<span><b>${esc(x.lbl)}</b> ${esc(x.nm)}<small>${esc(apB(x).type)} · ${esc(apB(x).size)}</small></span></button>`).join("")}</div>` : `<p class="sk-muted">All your ships are deployed.</p>`}`;
  } else {
    mid = `${apRosterHtml()}${apScnBox(g)}`;
  }
  const logs = g.log.slice(-150).reverse();
  const c = `<div class="sk-lh">Battle log</div><ol class="sk-llog">${logs.map(l => `<li class="ls${l.s}">${l.r ? `<small>T${l.r}</small> ` : ""}${esc(l.t)}</li>`).join("")}</ol>`;
  return `<aside class="sk-left"><section class="sk-lb sk-lb1">${a}</section><section class="sk-lb sk-lb2">${mid}</section><section class="sk-lb sk-lb3">${c}</section></aside>`;
}

function apRosterHtml() {
  const g = AP.g;
  return [0, 1].map(s => { const L = g.units.filter(x => x.side === s && apIn(x) && !x.nb); return `<div class="sk-lh">${esc(pcNar(g, s ? "AI fleet" : "Your fleet"))} <small>${L.length}</small></div><div class="sk-lact">${L.map(x => `<button class="sk-lu${AP.sel === x.id ? " on" : ""}" data-apsel="${x.id}">${pcPic(apImg(x), s, "pc-c")}<span><b class="s${s}">${esc(x.lbl)}</b> ${esc(x.nm)}<small>${x.wreck ? "crewless wreck" : `Damage ${x.dmg} / ${apSt(x, "SP")}${x.blaze ? " · on fire" : ""}${x.surr ? " · surrendered" : apCrippled(x) ? " · crippled" : ""}${x.act ? " · activated" : ""}`}</small></span></button>`).join("")}</div>`; }).join("");
}

function apRulesHtml(u) {
  const e = u.e || {}, b = apB(u) || {}, up = apRules(u).filter(n => !(b.special || []).includes(n)), no = apNotYet(u), used = Object.keys(AP_ONCE).filter(n => apHas(u, n) && (u.used || {})[AP_ONCE[n]]);
  if (!up.length && !no.length) return "";
  return `<div class="ap-rules">${up.length ? `<div><b>Upgrades</b>: ${up.map(n => esc(n) + (used.includes(n) ? " (used)" : "")).join(", ")}</div>` : ""}${no.length ? `<div class="ap-nyet"><b>Not in this mode yet</b>: ${no.map(esc).join(", ")}</div>` : ""}</div>`;
}
function apLeftFit() {
  const body = document.querySelector("#ap .sk-game .sk-body");
  if (!body) return;
  const W = body.clientWidth, H = body.clientHeight, small = H < 520;
  const L = Math.round(Math.max(small ? 170 : 240, Math.min(small ? 300 : 440, pcRoom(W, H * (AP_W + 1) / (AP_H + 1)))));
  body.style.setProperty("--skl", L + "px");
}

function apMenuHtml() {
  const fs = !!document.fullscreenElement, canFs = !!document.documentElement.requestFullscreen;
  if (AP.menu === "surr") return `<div class="sk-menu" role="menu"><p class="sk-muted">Surrender this battle? ${esc(pcPr(AP.g, "The AI wins."))}</p><button class="sk-mi exit" data-ap="surryes">🏳 Yes, surrender</button><button class="sk-mi" data-ap="menuback">Cancel</button></div>`;
  if (AP.menu === "updates") return `<div class="sk-menu wide" role="menu"><button class="sk-mi" data-ap="menuback">‹ Settings</button><h4>Updates</h4><div class="sk-upd"><b>Coming next</b><ul>${AP_PLANNED.map(t => `<li>${esc(t)}</li>`).join("")}</ul><b>Done</b><ul>${AP_UPDATES.slice().reverse().map(([v, t]) => `<li><b>${esc(v)}</b> ${esc(t)}</li>`).join("")}</ul></div></div>`;
  return `<div class="sk-menu" role="menu">${canFs ? `<button class="sk-mi" role="menuitem" data-ap="fs">${fs ? "⤡ Exit full screen" : "⛶ Full screen"}</button>` : ""}${pcSkipRow(AP.g)}<button class="sk-mi" role="menuitem" data-ap="msave">💾 Save match</button><button class="sk-mi" role="menuitem" data-ap="mload">📂 Load match</button>
    <div class="sk-msec">Info</div><button class="sk-mi" role="menuitem" data-ap="mrules">📖 Armada rules</button><button class="sk-mi" role="menuitem" data-ap="mupd">🆕 Updates</button>
    ${AP.g && AP.g.phase !== "over" && AP.g.turn ? `<button class="sk-mi" role="menuitem" data-ap="msurr">🏳 Surrender</button>` : ""}<button class="sk-mi" role="menuitem" data-ap="newgame">↺ New game</button><button class="sk-mi exit" role="menuitem" data-ap="close">⏏ Exit to builder</button></div>`;
}

function apBarPhase() {
  const g = AP.g;
  return ({cargo: "Hide your loot", pick: AP.g.pk === "capt" ? "Choose the carrier" : "Split your fleet", items: "Once-per-game items", emis: "Choose emissary", roll: "Deployment roll-off", rolled: "Deployment roll-off", zone: "Choose zone", deploy: "Deployment", forts: "Fortifications", wind0: "Initial wind", ready: "Ready", turn: "Activations", end: "End phase", over: "Game over"})[g.phase] || g.phase;
}
function apTurnTxt() {
  const g = AP.g, c = pcP(g) ? `${pcPN(g, apMe())}'s choice` : "Your choice", pl = t => pcNar(g, !g.depSide ? `Your ${t} to place` : pcP(g) ? `The AI's ${t} to place` : "AI is placing");
  if (g.phase === "forts") return pl("fortification");
  if (g.phase === "deploy") return pl("ship");
  if (g.phase === "zone" || (pcP(g) && ["cargo", "pick", "emis", "items"].includes(g.phase))) return c;
  if (g.act) { const u = apUnit(g.act.id); return pcNar(g, u ? u.nb === "tower" ? `${u.side ? "The AI's" : "Your"} Fort firing` : u.kr ? "Firing at the kraken" : `${u.side ? "The AI's" : "Your"} ${u.lbl} ${u.nm}` : ""); }
  if (g.gemq) return c;
  return "";
}

function apFlagHtml(l, t) {
  const out = (l.units || []).map(e => arBase(e)).filter(b => b && AP_OUT.includes(b.type));
  const sp = new Set();
  (l.units || []).forEach(e => { const b = arBase(e); if (b && !AP_OUT.includes(b.type)) apNotYet({e, cid: e.cid, fac: e.fac || l.faction}).forEach(r => sp.add(r)); });
  return `<div class="sk-flagset"><b>${esc(t)}: ${esc(l.name)}</b>${out.length ? `<div class="sk-warnline">Left out (sea monsters are not in Play yet): ${out.map(b => `<span class="sk-chip bad">${esc(b.name)}</span>`).join(" ")}</div>` : ""}${sp.size ? `<div class="sk-warnline">Not in Play yet (the app has no exact rule for them): ${[...sp].map(r => `<span class="sk-chip bad">${esc(r)}</span>`).join(" ")}</div>` : ""}<div class="sk-warnline"><small>Crew levels and the upgrades, captains and magic items with rule text are used. Spellcasters need the spell cards, which are not in the app.</small></div></div>`;
}

function apSetupHtml() {
  pcNetSet("ar", AP.setup);
  const ls = apLists();
  if (!ls.length) return pcEmpty(verName("ar"), "Build and save an Armada fleet first (with at least one ship besides fliers and fortifications). Then come back here to pick it and an opponent fleet.", `<button class="tbtn" data-ap="mload">📂 Load a saved match</button><button class="tbtn" data-ap="close">Back to the builder</button>`, pcMode(AP.setup, apRender, "", "ar", true));
  const S = AP.setup, P0 = pcSetG(S, "ar");
  if (!ls.some(l => l.id === S.p)) { let c = null; try { c = store(true, AR_CUR); } catch (e) {} S.p = ls.some(l => l.id === c) ? c : ls[0].id; }
  if (!pcNetPick(ls, S.o)) S.o = (ls.find(l => l.id !== S.p) || ls[0]).id;
  const fname = id => (AR_FACTIONS.find(f => f.id === id) || {name: id}).name;
  const opt = id => ls.map(l => `<option value="${esc(l.id)}" ${l.id === id ? "selected" : ""}>${esc(l.name)} · ${esc(fname(l.faction))} · ${arPts(l)} pts</option>`).join("");
  const pl = ls.find(l => l.id === S.p), ol = pcNetPick(ls, S.o), sv = AP.saved;
  const scn = AP_SCN_OK.includes(+S.scn) || AP_SA[+S.scn] ? +S.scn : ["r", "s", "b"].includes(S.scn) ? S.scn : 1, maps = apMaps(typeof scn === "string" ? 1 : scn);
  const pics = l => l.units.map(e => (arBase(e) || {}).img), inf = l => `${esc(fname(l.faction))} · ${l.units.length} ships · ${arPts(l)} pts`;
  return `<div class="sk-setup">
    ${pcHero(verName("ar"), "Play", "Take your fleet to sea. Ships act one at a time in wind order, moving, firing and boarding by the Armada rulebook.")}
    ${sv ? `<div class="sk-resume"><b>Game in progress</b>: ${esc(sv.names[0])} vs ${esc(sv.names[1])}. <button class="tbtn primary" data-ap="resume">Resume</button> <button class="tbtn" data-ap="discard">Discard</button></div>` : ""}
    ${pcMode(S, apRender, pcNetWant("ar") ? "" : "In Precious Cargo each player hides loot in secret, so the other should look away when asked.", "ar")}
    ${pcVs(pcArmy(0, pcNar(P0, "Your fleet"), `<select id="apP">${opt(S.p)}</select>`, inf(pl), pics(pl)), pcArmy(1, pcNar(P0, "AI opponent's fleet"), `<select id="apO">${opt(S.o)}</select>`, inf(ol), pics(ol)))}
    <div class="sk-pick">
      <label>Scenario<select id="apScn"><optgroup label="Armada rulebook">${AP_SCN_OK.map(n => `<option value="${n}" ${scn === n ? "selected" : ""}>${n}. ${esc(AP_SCN[n])}</option>`).join("")}</optgroup><optgroup label="Seas Aflame">${AP_SA_OK.map(n => `<option value="${n}" ${scn === n ? "selected" : ""}>${n - 10}. ${esc(AP_SCN[n])}</option>`).join("")}</optgroup><optgroup label="Roll for it">${[["r", "Rulebook scenario"], ["s", "Seas Aflame scenario"], ["b", "Either book"]].map(([v, t]) => `<option value="${v}" ${scn === v ? "selected" : ""}>${t}</option>`).join("")}</optgroup></select></label>
      <label class="sk-chk"><input type="checkbox" id="apFW" ${S.fw ? "checked" : ""} ${scn === 10 ? "disabled" : ""}> Full Wind rules <small>(optional, rulebook p38)</small></label>
      <label>Sea (Map Pack)<select id="apMap"><option value="r" ${!S.map || S.map === "r" ? "selected" : ""}>Roll a suitable map</option>${maps.map(m => `<option value="${m.n}" ${String(S.map) === String(m.n) ? "selected" : ""}>Map ${m.n}${m.s[String(scn)] === 2 ? " (ideal)" : ""}${m.note ? " · " + esc(m.note.slice(0, 40)) : ""}</option>`).join("")}</select></label>
      ${P0.pnp ? "" : `<label>AI skill<select id="apDif">${Object.keys(SK_DIF).map(k => `<option value="${k}" ${(S.dif || "n") === k ? "selected" : ""}>${SK_DIF[k][0]}: ${SK_DIF[k][2]}</option>`).join("")}</select></label>`}</div>
    <div class="pc-go"><button class="tbtn primary sk-big" data-ap="start">Set up the battle</button><button class="tbtn" data-ap="mload">📂 Load a saved match</button><button class="tbtn" data-ap="close">Back to the builder</button></div>
    ${pcSec("arscn", "The scenario", `<p class="sk-muted">${typeof scn === "string" ? `A scenario is rolled from ${(scn === "r" ? AP_SCN_OK : scn === "s" ? AP_SA_OK : AP_SCN_OK.concat(AP_SA_OK)).map(n => esc(AP_SCN[n])).join(", ")}.` : `<b>${apScnNo(scn)}. ${esc(AP_SCN[scn])}</b> (48" × 48" sea): ${esc(AP_SCN_TXT[scn])}`} </p>`, true)}
    ${P0.pnp ? "" : pcSec("arsim", "Win-rate simulator", `<p class="sk-muted">The AI (on Hard) plays both fleets against each other on the chosen sea. Who deploys first swaps every game. Use it to see how your fleet does against the opponent before you play.</p>
    <div class="sk-pick"><label>Games<select id="apSimN">${[10, 20, 50, 100].map(n => `<option value="${n}" ${(S.simN || 20) === n ? "selected" : ""}>${n}</option>`).join("")}</select></label></div>
    <p>${AP.sim ? `<button class="tbtn" data-ap="simstop">■ Stop</button>` : `<button class="tbtn" data-ap="simrun">▶ Run simulation</button>`}</p>
    <div id="apSimOut">${apSimHtml()}</div>`, !!AP.sim)}
    ${pcSec("arflag", "Special rules in these two fleets", `<div class="sk-flags">${pl ? apFlagHtml(pl, pcNar(P0, "Your fleet")) : ""}${ol ? apFlagHtml(ol, pcNar(P0, "AI fleet")) : ""}</div>`)}
    ${pcSec("arrul", "About this mode", `<p class="sk-muted">Pick your fleet and the AI's fleet. The game uses the Armada rulebook: ships act one at a time in wind order, each moving, shooting and boarding in turn. Fliers move over everything and make hit-and-run attacks. Fortifications are built before the ships deploy and fire in the end phase. Moving, shooting, damage, fire, nerve, boarding, crew levels, the tactical AI, all ten rulebook scenarios and the Seas Aflame scenarios in the list, the Full Wind rules, the FAQ and Errata v1.1 answers and the upgrades and special rules that have rule text all work. Rules the app has no exact text for are listed under Special rules above and on each ship's card; those ships play without them. You can pick the same fleet for both sides for a mirror match.</p>`)}
  </div>`;
}

function apKatWait(g) { return pcNetG(g) && g.phase === "ready" && !g.kt1 && g.units.some(u => u.side === 1 && apIn(u) && apOnce(u, "Katrina von Specctra")); }
function apNow() {
  const g = AP.g, p = g.phase, A = g.act, u = A && apUnit(A.id), ask = (s, why, k) => ({s, why, ask: k});
  if (p === "over" || p === "rolled" || p === "wind0") return null;
  const own = (s, why, k) => u && u.side === s ? {s, why: `${u.lbl} ${u.nm} activates.`, key: `${g.turn}|${p}|${u.id}`} : ask(s, why, k);
  if (AP.lkq && AP.lkq.g === g) { const q = apUnit(AP.lkq.q.u); return own(q.side, `A choice for ${q.lbl} ${q.nm}.`, `lk${g.turn}${q.id}${g.log.length}`); }
  if (p === "roll" || p === "ready") return ask(apKatWait(g) ? 1 : pcMe0(g), "Set up the battle.", p);
  if (p === "emis") return ask(g.emS || 0, "Choose the ship for your emissary.", p);
  if (p === "zone") return ask(g.rollWin || 0, "You won the roll-off.", p);
  if (p === "cargo") return {...ask(g.cgS || 0, "Hide your loot on your ships.", p), hide: 1};
  if (p === "pick") return ask(g.pk === "capt" ? 1 - g.att : g.att, g.pk === "capt" ? "Choose the ship that carries the captain." : "Choose the ships to hold back.", p + g.pk);
  if (p === "forts") return ask(g.depSide, "Place a fortification.", p + apFtLeft(g.depSide).length);
  if (p === "deploy") return ask(g.depSide, "Place a ship.", p + apToDeploy(g.depSide).length);
  if (p === "items") return ask(g.itS || 0, "You may use an item before the turn starts.", p + g.turn);
  if (g.gemq) { const q = apUnit(g.gemq.u); return ask(q.side, `The Scrying Gem on ${q.lbl}.`, `gem${g.turn}${g.gemq.nx}`); }
  if (A && A.rr) { const q = apUnit(A.rr.sid); return own(q.side, `${q.lbl} can re-roll its shots.`, `rr${g.turn}${q.id}${A.rr.k}`); }
  if (A && A.ph === "react" && A.rcur) { const q = apUnit(A.rcur.id); return ask(q.side, `${q.lbl} ${q.nm} can fire as she bears.`, `re${g.turn}${A.rcur.id}${A.rcur.k}${u.id}${A.i}`); }
  if (A && A.ph === "fdef") { const q = apUnit(A.fdv); return ask(q.side, `${q.lbl} ${q.nm} is attacked in the air.`, `fd${g.turn}${u.id}${q.id}`); }
  if (!u || u.side > 1 || ["start", "done", "firing", "rx"].includes(A.ph)) return null;
  return own(u.side);
}
function apTimeUp() {
  const g = AP.g, p = g.phase;
  if (AP.busy || p === "over") return;
  Object.assign(AP, {menu: null, sqp: null, turn: 0});
  if (AP.lkq) { const b = AP.lkq.q.b; apAnswer(b[b.length - 1][1]); return; }
  apTx(() => apTimeUp0(g, p));
}
function apTimeUp0(g, p) {
  const A = g.act, u = A && apUnit(A.id);
  if (p === "roll") apRollOff();
  else if (p === "emis") apEmisPick(apEmisAuto(g.emS || 0).id);
  else if (p === "zone") apPickZone("south");
  else if (p === "cargo") apCargoClick("cgauto", {});
  else if (p === "pick") apPickClick("sapa", {});
  else if (p === "forts") { AP.place = null; apFtAIPlace(apFtLeft(g.depSide)[0]); }
  else if (p === "deploy") { AP.place = null; apAIDeploy(g.depSide); }
  else if (p === "items") apItemClick("igo", {});
  else if (apKatWait(g)) { g.kt1 = 1; apSave(); apRender(); }
  else if (p === "ready") { AP.show = true; apBeginTurn(); }
  else if (g.gemq) apActBegin(apUnit(g.gemq.nx));
  else if (A && A.rr) apRRDone("keep");
  else if (A && A.ph === "react" && A.rcur) { A.rcur = null; A.ph = "rx"; apReactNext(u); }
  else if (A && A.ph === "fdef") { A.ph = "fly"; apFlDuel(u, apUnit(A.fdv), false); }
  else if (u) apOutGo(u);
}
function apOutGo(u) {
  const g = AP.g, A = g.act, h = A.ph;
  if (!A.out) apLog(g, `${u.lbl} runs out of time: it holds its course and does nothing else.`, u.side);
  A.out = true; A.nosr = true;
  if (!A.plan) A.plan = {sp: u.sp, tr: []};
  if (h === "fire") apFireTest(u, false);
  else if (h === "tack") apTack(u, false);
  else if (h === "sfort") { if (u.ash) apSfStay(u); else { A.ph = "start"; apActStart(u); } }
  else if (h === "grap") { const o = apAIGrapChoice(u); if (o.dis) apDisengage(u); else apRepel(u, o.v, o.spl); }
  else if (h === "grapple") { A.ph = "done"; apAfterMove(u); }
  else if (h === "speed") { A.kedge = A.honey = A.rudq = false; apAIAct(u); }
  else if (["step", "fasb", "pre"].includes(h)) { A.ph = "step"; apAIGo(u); }
  else if (h === "turn") apAIGo(u);
  else if (h === "shoot") { A.hoTo = null; apShotsDone(u); }
  else if (h === "sq") apSqMove(u, u.x, u.y, null);
  else if (["fly", "fturn", "fhov"].includes(h)) { A.fl.att = true; apFlReady(u); }
}
function apOutPlan(u) {
  const o = apSpeedOpts(u), sp = o.includes(u.sp) ? u.sp : o[o.length - 1], n = sp || (u.sp === 1 ? 1 : 0);
  const pl = {sp, tr: Array(n || 1).fill(0)};
  return u.sp === 0 || (apSimPlan(u, sp, pl.tr).bad < 100) ? pl : apAIPlan(u);
}
function apCgHid(u) { const g = AP.g; return g.phase !== "over" && (pcNetG(g) ? u.side !== apMe() : pcP(g) ? !(AP.peek === u.side && u.side === apMe()) : !!u.side); }
function apRender() {
  const el = document.getElementById("ap");
  if (!el || !el.classList.contains("open") || AP.nosave) return;
  PNP.save = apSave; pcAuto(AP, apNow, apTimeUp); pcPnpOn(AP.g, el, AP);
  if (AP.peek != null && AP.peek !== apMe()) AP.peek = null;
  const g = AP.g, keep = [".sk-lb1", ".sk-lb2"].map(s => { const e = el.querySelector(s); return e ? e.scrollTop : 0; });
  const rot = `<div class="sk-rot"><div><div class="sk-rot-i">📱↻</div><b>Turn your phone sideways</b><p>The game only works in landscape.</p><button class="tbtn" data-ap="close">⏏ Exit to builder</button></div></div>`;
  const top = g ? `<div class="sk-tbar"><b class="sk-tname">⚓ <i class="s0">${esc(g.names[0])}</i> <span>vs</span> <i class="s1">${esc(g.names[1])}</i></b><span class="sk-tvp"><i class="s0">${g.vp[0]}</i> – <i class="s1">${g.vp[1]}</i> ${apSA(g) ? apSA(g).unit : [2, 3, 4, 7, 9].includes(g.scn) ? "VP" : g.scn === 10 ? "captured" : g.scn === 8 ? "loot" : g.scn === 5 ? "won" : "pts"}</span>${g.wind != null ? `<span class="sk-tvp">🌬 Wind from the ${AP_WIND[g.wind]}</span>` : ""}<span class="sk-tsp"></span>${pcMeasBtn(AP)}<button class="tbtn${AP.menu ? " on" : ""}" data-ap="menu" aria-haspopup="menu" aria-expanded="${AP.menu ? "true" : "false"}">⚙ Settings ▾</button></div>` : "";
  const bot = g ? `<div class="sk-bbar"><span class="sk-bround">${g.phase === "over" ? "Game over" : g.turn ? `Turn ${g.turn} of ${g.maxTurn}` : "Setup"} · ${esc(AP_SCN[g.scn || 1])}${g.fw ? " · Full Wind" : ""}</span><span class="sk-bphase">${esc(apBarPhase())}</span><span class="sk-bturn${g.phase === "deploy" || g.phase === "forts" ? ` s${g.depSide ? 1 : 0}` : g.act && apUnit(g.act.id) ? ` s${apUnit(g.act.id).side}` : ""}">${esc(apTurnTxt())}</span><span class="sk-tsp"></span><button class="tbtn sk-vreset" data-ap="vreset" ${AP.view ? "" : "hidden"} title="Show the whole sea">⟲ Whole sea</button></div>` : "";
  const menu = g && AP.menu ? apMenuHtml() : "";
  el.innerHTML = `<input type="file" id="apFile" accept=".json,application/json" hidden>` + (g ? `<div class="sk-game">${top}<div class="sk-body">${apLeftHtml()}<div class="sk-board">${apSvg()}${apRose(g)}</div></div>${bot}${menu}</div>` : `<div class="sk-body setup"><div class="sk-panel">${apSetupHtml()}</div></div>`) + rot;
  const svg = el.querySelector("#apSvg");
  apLeftFit();
  [".sk-lb1", ".sk-lb2"].forEach((s, i) => { const e = el.querySelector(s); if (e && keep[i]) e.scrollTop = keep[i]; });
  if (svg) {
    svg.addEventListener("click", apBoardClick);
    pcZoomBind(svg, AP, {W: AP_W, H: AP_H, zoom: apZoomAt, pick: apDragPick, dragMove: apDragMove, dragEnd: apDragEnd, apply: apApplyView});
    pcMeas(svg, AP, {W: AP_W, H: AP_H, units: () => AP.g.units.filter(apIn), shape: u => ({p: apCorners(u)}), name: u => u ? `${u.lbl} ${u.nm}` : "ship", render: apRender});
    apFloat();
  }
}

function apStart() {
  const ls = apLists(), S = AP.setup;
  const pl = ls.find(l => l.id === S.p), ol = pcNetPick(ls, S.o);
  if (!pl || !ol) return;
  AP.saved = null;
  apNew(JSON.parse(JSON.stringify(pl)), JSON.parse(JSON.stringify(ol)), {map: S.map, dif: S.dif, scn: S.scn || 1, fw: S.fw, pnp: pcPnpNew(S)});
  if (pcNetStart(AP)) return;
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
      pcNetDrop(AP); AP.saved = g; AP.menu = null; apResume(); toast("Match loaded");
    } catch (e) { toast("That file is not a saved Armada match"); }
  };
  r.readAsText(file);
}

function apClick(ev) {
  const b = ev.target.closest("[data-ap]");
  if (AP.lkq && b && b.dataset.ap === "ask") { apAnswer(+b.dataset.n); return; }
  if (b && ["newgame", "surryes", "start"].includes(b.dataset.ap)) AP.lkq = null;
  apTx(() => apClick0(ev));
}
function apClick0(ev) {
  const t = ev.target.closest("[data-ap],[data-apdep],[data-apsel]");
  if (!t) { if (AP.menu && !ev.target.closest(".sk-menu")) { AP.menu = null; apRender(); } return; }
  if (t.dataset.apsel) { AP.sel = t.dataset.apsel; AP.menu = null; apRender(); return; }
  if (t.dataset.apdep) {
    const g = AP.g;
    if (g && (g.phase === "deploy" || g.phase === "forts") && g.depSide === apMe()) { const o = AP.place; AP.place = {id: t.dataset.apdep, x: o ? o.x : null, y: o ? o.y : null, a: o ? o.a : g.depSide ? 180 : 0}; if (AP.place.x != null) apPlaceTap({x: AP.place.x, y: AP.place.y}); else apRender(); }
    return;
  }
  const k = t.dataset.ap;
  if (k === "close") { apClose(); return; }
  if (k === "start") { if (!AP.sim) apStart(); return; }
  if (k === "simrun") { if (!AP.sim) apSimRun(AP.setup.simN || 20); return; }
  if (k === "simstop") { apSimStop(); return; }
  if (k === "resume") { apResume(); return; }
  if (k === "discard") { pcNetDrop(AP); AP.saved = null; try { localStorage.removeItem(AP_LS); } catch (e) {} apRender(); return; }
  if (k === "menu") { AP.menu = AP.menu ? null : "main"; apRender(); return; }
  if (k === "menuback") { AP.menu = "main"; apRender(); return; }
  if (k === "mupd") { AP.menu = "updates"; apRender(); return; }
  if (k === "fs") { AP.menu = null; pcFull(!document.fullscreenElement); setTimeout(apRender, 300); return; }
  if (k === "msave") { AP.menu = null; apExport(); apRender(); return; }
  if (k === "mload") { AP.menu = null; const f = document.getElementById("apFile"); if (f) f.click(); return; }
  if (k === "mrules") { AP.menu = null; apRender(); if (typeof openRules === "function") openRules(); return; }
  if (k === "newgame") { pcNetDrop(AP); AP.menu = null; clearTimeout(AP.timer); AP.busy = false; AP.g = null; AP.place = null; try { localStorage.removeItem(AP_LS); } catch (e) {} apRender(); return; }
  if (k === "vreset") { AP.view = null; apApplyView(); return; }
  if (k === "rolloff") { apRollOff(); return; }
  if (k === "emis" && AP.g && AP.g.phase === "emis") { apEmisPick(t.dataset.v); return; }
  if (k === "zone") { apPickZone(t.dataset.z); return; }
  if (k === "rot") { apPlaceRot(+t.dataset.d); return; }
  if (k === "place") { apPlaceDone(); return; }
  if (k === "sapk" || k === "sapa") { apPickClick(k, t.dataset); return; }
  if (k === "cgput" || k === "cgauto") { apCargoClick(k, t.dataset); return; }
  if (k === "toreserve") { const g0 = AP.g; if (AP.place && g0.phase === "deploy" && g0.depSide === apMe() && apResStep(g0.depSide)) { apToRes(apUnit(AP.place.id)); AP.place = null; g0.depSide = 1 - g0.depSide; apDeployNext(); } return; }
  const g = AP.g, A = g && g.act, u = A && apUnit(A.id);
  if (k === "begin" && apKatWait(AP.g)) { AP.show = true; AP.g.kt1 = 1; apSave(); apRender(); return; }
  if (k === "begin") { AP.show = true; apBeginTurn(); return; }
  if (k === "kat" && g && g.phase === "ready") { const v = apUnit(t.dataset.v); if (v && apOnce(v, "Katrina von Specctra")) apKat(v, () => { apSave(); apRender(); }); return; }
  if (g && g.gemq && ["gemuse", "gemno", "gemskip"].includes(k)) {
    const q = apUnit(g.gemq.u), nx = apUnit(g.gemq.nx);
    if (k === "gemuse") apGemRoll(q, nx);
    else { if (k === "gemskip") { g.gemSkip = g.gemSkip || {}; g.gemSkip[q.id] = g.turn; } apActBegin(nx); }
    return;
  }
  if (g && g.phase === "items" && ["ihex", "ifog", "ioca", "igo"].includes(k)) { apItemClick(k, t.dataset); return; }
  if (k === "peek") { AP.peek = AP.peek === apMe() ? null : apMe(); apRender(); return; }
  if (k === "msurr") { AP.menu = "surr"; apRender(); return; }
  if (k === "surryes") { AP.menu = null; if (g && g.phase !== "over") { clearTimeout(AP.timer); AP.busy = false; g.gaveUp = apMe(); g.act = null; apLog(g, g.gaveUp ? "The AI surrenders the battle." : "You surrender the battle.", g.gaveUp); apFinish(); } return; }
  if ((k === "rfire" || k === "rhold") && A && A.ph === "react" && A.rcur) {
    const r = A.rcur, e = apUnit(r.id);
    A.rcur = null; A.ph = "rx";
    if (t.dataset.ch) r.ch = true;
    if (k === "rfire" && e && apIn(e)) { if (apFire(e, r.k, u, r, true, true) === "wait") apShow(() => { apSave(); apRender(); }, `${e.lbl} fires as she bears`, `at ${u.lbl}`); else apShow(() => apReactNext(u), `${e.lbl} fires as she bears`, `at ${u.lbl}`); }
    else apReactNext(u);
    return;
  }
  if (A && A.rr && ["rrmg", "rrlc", "rrkeep"].includes(k)) { const su = apUnit(A.rr.sid); if (k === "rrkeep" || (k === "rrmg" ? apMG(su) : apLC(su))) apRRDone(k === "rrmg" ? "mg" : k === "rrlc" ? "lc" : "keep"); return; }
  if (u && /^fl/.test(k) && apFlClick(k, t, u)) return;
  if (!u || u.side !== apMe() || AP.busy) return;
  if ((k === "fconc" || k === "fnorm") && A.ph === "fire") { apFireTest(u, k === "fconc"); return; }
  if (k === "vial" && A.ph === "fire" && apOnce(u, "Vial of Sacred Water")) { A.ph = "start"; apVial(u); apActStart(u); return; }
  if (k === "tackrud" && A.ph === "tack" && apRudOK(u)) { A.ph = "start"; A.caps = false; apRudUse(u); apActStart(u); return; }
  if (k === "kedge" && A.ph === "speed" && apOnce(u, "Kedge Anchor")) { A.kedge = !A.kedge; apRender(); return; }
  if (k === "rudq" && A.ph === "speed" && apRudOK(u)) { A.rudq = !A.rudq; apRender(); return; }
  if (k === "disstay" && A.ph === "step" && A.disO && !A.i) { apDisStay(u); return; }
  if (k === "shchain" && A.ph === "shoot" && A.sh && apOnce(u, "Chain Shot")) { A.sh.ch = A.sh.ch === t.dataset.k ? null : t.dataset.k; if (A.sh.ch) A.sh.sel[A.sh.ch] = true; apRender(); return; }
  if (k === "shmad" && A.ph === "shoot" && A.sh && apOnce(u, "Madriga")) { A.sh.md = A.sh.md === t.dataset.k ? null : t.dataset.k; if (A.sh.md) A.sh.sel[A.sh.md] = true; apRender(); return; }
  if (k === "spl" && A.ph === "grap") { apSplSet(u, t.dataset.v); apRender(); return; }
  if (k === "splgo" && A.ph === "grap") { apRepel(u, null, apSplOf(u)); return; }
  if (k === "shump" && A.ph === "shoot" && A.sh && apOnce(u, "Unstable Magic Powder")) { A.sh.ump = !A.sh.ump; apRender(); return; }
  if (/^sf/.test(k) && A.ph === "sfort") { apSfClick(k, u); return; }
  if (k === "grapple" && A.ph === "grapple") { const v = apUnit(t.dataset.v); if (v) apGrapple(u, v); return; }
  if (k === "nograp" && A.ph === "grapple") { A.ph = "done"; apAfterMove(u); return; }
  if (k === "repel" && A.ph === "grap") { apRepel(u, t.dataset.v); return; }
  if (k === "disen" && A.ph === "grap") { apDisengage(u); return; }
  if (k === "repair" && A.ph === "speed" && apCanRepair(u)) { apRepair(u); apShow(() => { apSave(); apRender(); }, `${u.lbl} repairs`, ""); return; }
  if (k === "fasb" && A.ph === "step") { A.ph = "fasb"; AP.fasb = Math.max(1, Math.floor(apSt(u, "M") / 2)); apRender(); return; }
  if (k === "fbd" && A.ph === "fasb") { AP.fasb = Math.max(1, Math.min(apSt(u, "M") - 1, (AP.fasb || 1) + +t.dataset.d)); apRender(); return; }
  if (k === "fbcancel" && A.ph === "fasb") { A.ph = "step"; apRender(); return; }
  if (k === "fbgo" && A.ph === "fasb") { A.ph = "step"; apDoStep(u, 0, AP.fasb || 1); return; }
  if (k === "shpos" && A.ph === "shoot" && A.sh) { A.sh.sel[t.dataset.k] = !A.sh.sel[t.dataset.k]; apRender(); return; }
  if (k === "shtgt" && A.ph === "shoot" && A.sh) { const s = apShotsC(u).find(q => q.k === t.dataset.k); if (s) { const i = s.list.findIndex(q => q.v === A.sh.tgt[s.k]); A.sh.tgt[s.k] = s.list[(i + 1) % s.list.length].v; A.sh.sel[s.k] = true; } apRender(); return; }
  if (k === "shhold" && A.ph === "shoot") { apShotsDone(u); return; }
  if (k === "handover" && A.ph === "shoot" && A.hoTo) { const to = apUnit(A.hoTo); if (to) apLootGive(u, to, "handed over instead of shooting"); A.hoTo = null; apShotsDone(u); return; }
  if ((k === "tack" || k === "tanch") && A.ph === "tack") { apTack(u, k === "tack", t.dataset.side); return; }
  if (k === "shfire" && A.ph === "shoot" && A.sh) { const S = apShotsC(u), pk = S.filter(s => A.sh.sel[s.k]).map(s => ({k: s.k, v: A.sh.tgt[s.k], ch: A.sh.ch === s.k})); if (A.sh.ump) apPowder(u); A.ph = "firing"; apDoShots(u, pk); return; }
  if (k === "honey" && A.ph === "speed" && apOnce(u, "Sails of Honeymaze")) { A.honey = !A.honey; apRender(); return; }
  if (k === "enth" && A.ph === "shoot" && apOnce(u, "Enthral Scroll")) { apEnthral(u, t.dataset.k); return; }
  if (k === "speed" && A.ph === "speed") { apSetSpeed(u, +t.dataset.s); if (A.ph !== "done") { apSave(); apRender(); } return; }
  if (k === "step" && A.ph === "step") { apDoStep(u, 0); return; }
  if (k === "pre" && A.ph === "step") { A.ph = "pre"; AP.turn = +t.dataset.d; apRender(); return; }
  if (k === "precancel" && A.ph === "pre") { A.ph = "step"; AP.turn = 0; apRender(); return; }
  if (k === "predo" && A.ph === "pre") { const d = AP.turn; AP.turn = 0; A.ph = "step"; apDoStep(u, d); return; }
  if (k === "tset") { AP.turn = +t.dataset.d; apRender(); return; }
  if (k === "tadd") { const mx = apTurnMax(u); AP.turn = Math.max(-mx, Math.min(mx, (AP.turn || 0) + +t.dataset.d)); apRender(); return; }
  if (k === "turn" && A.ph === "turn") { apDoTurn(u, AP.turn || 0); return; }
  if (k === "sqstay" && A.ph === "sq") { AP.sqp = null; apSqMove(u, u.x, u.y, null); return; }
  if (k === "sqrot" && AP.sqp) { AP.sqp.fa = ((AP.sqp.fa + +t.dataset.d) % 360 + 360) % 360; apRender(); return; }
  if (k === "sqgo" && AP.sqp && !AP.sqp.why) { const q = AP.sqp; AP.sqp = null; apSqMove(u, q.x, q.y, q.fa); return; }
}

function apChange(ev) {
  const t = ev.target;
  if (t.id === "apP") AP.setup.p = t.value;
  else if (t.id === "apO") AP.setup.o = t.value;
  else if (t.id === "apMap") AP.setup.map = t.value;
  else if (t.id === "apScn") { AP.setup.scn = t.value; AP.setup.map = "r"; }
  else if (t.id === "apFW") AP.setup.fw = t.checked;
  else if (t.id === "apDif") AP.setup.dif = t.value;
  else if (t.id === "apSimN") { AP.setup.simN = +t.value; return; }
  else if (t.id === "apFile") { if (t.files && t.files[0]) apImport(t.files[0]); t.value = ""; return; }
  else return;
  apRender();
}

function apSpec(u) { return (apB(u) || {}).special || []; }
const AP_OK = ["Oars", "Engines", "Advanced Engines", "Boarding Nets", "Grappling Hooks", "Master Carpenter", "Sturdy Construction", "Swivel Guns", "Fire-oil", "Brew of Strength", "Crystal Keel of Retribution", "Sails of Honeymaze", "Mind Fog Scroll", "Hex Scroll", "Ocarina of Korgaan", "Enthral Scroll", "Headstrong", "Accurate Ordnance", "Assault vessel", "Kindred Bond", "Red Hot Shot", "Arhkblash Deelezo", "Mastery of Flame", "Corsairs", "Firebrand", "Trapper", "Enchanted Bolt Thrower", "Elemental Roar", "Legends of Adar", "Increased Storage", "Katrina von Specctra", "Master Gunner", "Lucky Crew", "Lightweight Weaponry", "Additional Weaponry (Broadside)", "Additional Weaponry (Front / Rear)", "Ogre Mercenaries", "Magical Rudder", "Boarding Axes", "Crow's Nest", "Chain Shot", "Unstable Magic Powder", "Kedge Anchor", "Vial of Sacred Water", "The Scrying Gem", "Attrition", "Hover", "Captain of the Guard", "Artillery Master", "Reinforced Walls", "Mangonel", "Hand Cannons", "Repair Dock", "Witch-fire", "Masters of the waves", "Stormwind Captain", "Nimble", "Ice Kin Assault", "Ice Naiad Ensnarers", "Madriga", "Mage-sight", "Privateer", "Elven Eyes", "Shroud", "Partially Submerged", "Ariagful’s Flame", "Hellmortar", "Advanced Construction", "Grappling Arm", "Ensnared", "The Hunters", "Curse of Undeath", "Terror", "Vicious", "Ethereal", "Spectral Fire", "Spectral Form", "Hellfire and Brimstone", "Fury of the Damned", "Balefire", "Dead-eye McHardy"];
const AP_FREE = {"Firebrand": ["Swivel Guns", "Grappling Hooks", "Corsairs"], "Assault vessel": ["Grappling Hooks"], "Arhkblash Deelezo": ["Red Hot Shot"]};
const AP_ONCE = {"Sails of Honeymaze": "honey", "Mind Fog Scroll": "fog", "Hex Scroll": "hex", "Ocarina of Korgaan": "oca", "Enthral Scroll": "enth", "Katrina von Specctra": "kat", "Master Gunner": "mg", "Lucky Crew": "lucky", "Magical Rudder": "rud", "Chain Shot": "chain", "Unstable Magic Powder": "ump", "Kedge Anchor": "kedge", "Vial of Sacred Water": "vial", "The Scrying Gem": "gem", "Captain of the Guard": "cotg", "Artillery Master": "arm", "Witch-fire": "wf", "Madriga": "mad"};
function apRules(u) {
  if (u.rl) return u.rl;
  const b = apB(u) || {}, e = u.e || {}, L = (b.special || []).slice();
  (e.ups || []).forEach(k => { const x = (b.ups || []).find(o => o.k === k); if (x) L.push(x.n); });
  [["cap", e.cap], ["mag", e.mag], ["wiz", e.wiz]].forEach(([f, v]) => { const x = v && (b[f] || []).find(o => o.v === v); if (x) L.push(x.n); });
  L.slice().forEach(n => (AP_FREE[n] || []).forEach(x => L.push(x)));
  u.rl = [...new Set(L)];
  return u.rl;
}
function apHas(u, r) { return apRules(u).includes(r); }
function apNotYet(u) { return apRules(u).filter(n => !AP_OK.includes(n)); }
function apOnce(u, n) { return apHas(u, n) && !(u.used || {})[AP_ONCE[n]]; }
function apUse(u, n) { u.used = u.used || {}; u.used[AP_ONCE[n]] = AP.g.turn || 1; }
function apNearFriend(u, r, d) { const P = apCorners(u); return AP.g.units.some(v => v !== u && v.side === u.side && apActive(v) && apHas(v, r) && apPolyD(P, apCorners(v)) <= d); }
function apHooks(u) { return apHas(u, "Grappling Hooks") || apNearFriend(u, "Trapper", 6); }
function apGrapMod(u, v) {
  let m = 0; const w = [];
  const add = (n, t) => { m += n; w.push(`${n > 0 ? "+" : "−"}${Math.abs(n)} ${t}`); };
  if (v.flag) add(-1, "flagship");
  if (apHas(v, "Boarding Nets")) add(-1, "boarding nets");
  if (apHooks(u)) add(1, "grappling hooks");
  if (apHas(u, "Corsairs")) add(1, "corsairs");
  if (apHas(u, "Privateer") && apSize(v) <= apSize(u)) add(1, "privateer");
  return {m, t: w.join(", ")};
}
function apGh(u) { return !!u.e && apHas(u, "Ethereal"); }
function apGhSweep() {
  AP.g.units.forEach(u => {
    if (u.dead || !(u.ground || u.surr || u.wreck) || !apGh(u)) return;
    apLog(AP.g, `${u.lbl} ${u.nm} ${u.ground ? "runs aground" : u.surr ? "surrenders" : "has no crew left"} and fades away: ghost ships are removed.`, u.side);
    u.dead = AP.g.turn || 1; u.surr = false; u.wreck = false; apUngrap(u);
    if (u.lt && u.lt.length) apFlotDrop(u, u.x, u.y);
  });
}
function apHunt(u) { return !!u.e && apHas(u, "The Hunters"); }
function apMast(u) { return !u.e ? 0 : (apHas(u, "Masters of the waves") ? 1 : 0) + (apHas(u, "Masters of the waves") && apHas(u, "Stormwind Captain") ? 1 : 0); }
function apOars(u) { return apHas(u, "Oars") || apHas(u, "Engines") || apHas(u, "Advanced Engines") || !!(apActOf(u) || {}).rud; }
function apSq(u) { const b = apB(u); return !!(b && b.sq); }
function apSize(u) { return AP_SZN[(apB(u) || {}).size] || 3; }
function apActOf(u) { const A = AP.g && AP.g.act; return A && A.id === u.id ? A : null; }
function apRedAng(u) { return (apB(u) || {}).turn === "red" && !apAddW(u); }
function apTurnMax(u) { const A = apActOf(u); if (A && A.kt) return 30; if (apHunt(u)) return [180, 180, 45, 30][u.hs != null ? u.hs : u.sp]; if (A && A.ph === "turn" && !A.anch && A.i >= 1 && A.i <= apMast(u)) return (apRedAng(u) || apRl(u, "Magical Rudder") ? 45 : 30) + 30; return apRedAng(u) || apRl(u, "Magical Rudder") ? 45 : 30; }
function apRudOK(u) { const A = apActOf(u); return !!A && !A.rud && apOnce(u, "Magical Rudder") && apRedAng(u) && !apOars(u); }
function apRudUse(u) { const A = apActOf(u); A.rud = true; apUse(u, "Magical Rudder"); apLog(AP.g, `${u.lbl}'s Magical Rudder works like oars for this activation.`, u.side); }
function apCrippled(u) { return !apFt(u) && u.dmg > apSt(u, "Nv"); }
function apAlive(u) { return apIn(u) && !u.wreck; }
function apActive(u) { return apAlive(u) && !u.surr && !u.nb; }
function apObst(u) { return AP.g.units.filter(v => v !== u && apIn(v) && !apNs(v) && v.nb !== "ghost"); }

function apSkill(u, mod, why, col, v, lk) {
  if (u.flag) mod = (mod || 0) + 1;
  if (u.hex === AP.g.turn) mod = (mod || 0) - 1;
  if (apHaunt(u)) mod = (mod || 0) - 1;
  if (apHas(u, "Kindred Bond") && apNearFriend(u, "Kindred Bond", 8)) mod = (mod || 0) + 1;
  const need = AP_SKILL[u.crew || 0], one = (r, ok, w) => {
    AP.rq.push({pr: [u.id, v && v.id], lab: `${u.lbl} ${w}: ${need}+ needed${mod ? ` (${mod > 0 ? "+" : ""}${mod})` : ""}`, dice: [pcDie("d6", r, col || (u.side ? "A" : "S"), ok)]});
    apLog(AP.g, `${u.lbl} ${w}: rolled ${r}${mod ? ` ${mod > 0 ? "+" : ""}${mod}` : ""}, needed ${need}+, ${ok ? "passed" : "failed"}.`, u.side);
  }, test = r => r !== 1 && r + (mod || 0) >= need;
  let r = apRoll(6), ok = test(r);
  one(r, ok, why);
  if (!ok && lk !== -1 && apLucky(u, `${esc(why)}: rolled ${r}${mod ? ` ${mod > 0 ? "+" : ""}${mod}` : ""}, ${need}+ needed, failed.`, lk === 1)) { r = apRoll(6); ok = test(r); one(r, ok, `${why}, Lucky Crew re-roll`); }
  return ok;
}
function apD(n, s, u, why, col) {
  const v = [];
  for (let i = 0; i < n; i++) v.push(apRoll(s));
  if (u) AP.rq.push({pr: [u.id], lab: `${u.lbl} ${why}`, dice: v.map(x => s === 10 ? pcDie("d10", x, col || "W") : pcDie("d6", s === 3 ? x : x, col || "W"))});
  return v;
}
function apD3(n, u, why) { const v = []; for (let i = 0; i < n; i++) v.push(apRoll(6)); if (u) AP.rq.push({pr: [u.id], lab: `${u.lbl} ${why} (D3: 1-2 = 1, 3-4 = 2, 5-6 = 3)`, dice: v.map(x => pcDie("d6", x, "W"))}); return v.map(x => Math.ceil(x / 2)); }

function apDamage(u, n, why, brd) {
  if (n <= 0 || u.dead) return;
  if (u.nb) { apNbDamage(u, n, brd); return; }
  if (u.kr) { const g = AP.g, sd = g.kAtk; u.dmg += n; if (sd === 0 || sd === 1) { g.kt = g.kt || [0, 0]; g.kt[sd] += n; } apLog(g, `The kraken takes ${n} damage${why ? ` (${why})` : ""}, but it cannot be killed.`, 2); return; }
  if (u.wreck) { if (!brd) { u.dead = AP.g.turn || 1; u.blaze = false; apLog(AP.g, `The wreck of ${u.lbl} ${u.nm} is hit and sinks.`, u.side); } return; }
  if (u.e && apHas(u, "Advanced Construction")) { n -= 2; if (n <= 0) { apLog(AP.g, `${u.lbl}'s Advanced Construction shrugs off the damage${why ? ` (${why})` : ""}.`, u.side); return; } }
  const was = apCrippled(u);
  u.dmg += n;
  apLog(AP.g, `${u.lbl} ${u.nm} takes ${n} damage${why ? ` (${why})` : ""}. Damage ${u.dmg} of ${apSt(u, "SP")}.`, u.side);
  if (u.dmg >= apSt(u, "SP") && apHas(u, "Crystal Keel of Retribution")) { apKeel(u); return; }
  if (u.dmg >= apSt(u, "SP")) {
    if (brd) { u.wreck = true; u.sp = 0; u.surr = false; apLog(AP.g, `${u.lbl} ${u.nm} loses its whole crew. The empty wreck stays on the table.`, u.side); }
    else { u.dead = AP.g.turn || 1; apLog(AP.g, `${u.lbl} ${u.nm} is destroyed.`, u.side); if (u.lt && u.lt.length) apFlotDrop(u, u.x, u.y); }
    apUngrap(u);
    return;
  }
  if (!was && apCrippled(u)) { apLog(AP.g, `${u.lbl} ${u.nm} is crippled.`, u.side); if (u.sp > 2) u.sp = 2; }
}

function apPivot(u, x, y, a, d) {
  if (!d) return {x, y, a};
  if (apHunt(u) && (u.hs != null ? u.hs : u.sp) <= 1) return {x, y, a: ((a + d) % 360 + 360) % 360};
  const f = apFwd(a), r = apRt(a), L = apLen(u) / 2, W = apWid(u) / 2, s = d > 0 ? 1 : -1;
  const px = x - f[0] * L + s * r[0] * W, py = y - f[1] * L + s * r[1] * W;
  const t = d * Math.PI / 180, c = Math.cos(t), sn = Math.sin(t), dx = x - px, dy = y - py;
  return {x: px + dx * c - dy * sn, y: py + dx * sn + dy * c, a: ((a + d) % 360 + 360) % 360};
}
function apFwdPos(x, y, a, dist) { const f = apFwd(a); return {x: x + f[0] * dist, y: y + f[1] * dist, a}; }
function apOffTable(P) { return P.some(p => p[0] < 0 || p[0] > AP_W || p[1] < 0 || p[1] > AP_H); }
function apLand(t) { return t.k === "i" || t.k === "h"; }

function apRad(u) { return Math.hypot(apLen(u), apWid(u)) / 2; }
function apTerBB(t) { if (!t.bb) t.bb = apBB(t.poly); return t.bb; }
function apBBDist(bb, x, y) { return Math.hypot(Math.max(bb[0] - x, 0, x - bb[2]), Math.max(bb[1] - y, 0, y - bb[3])); }
function apHitAt(u, x, y, a, ign) {
  const P = apCorners(u, x, y, a), out = [], R = apRad(u);
  apObst(u).forEach(v => { if (!(ign && ign.includes(v.id)) && Math.hypot(v.x - x, v.y - y) <= R + apRad(v) + 0.01 && apOverlap(P, apCorners(v))) out.push({k: "ship", v}); });
  AP.g.units.forEach(v => { if (v !== u && apFt(v) && apIn(v) && Math.hypot(v.x - x, v.y - y) <= R + apRad(v) + 0.01 && apOverlap(P, apCorners(v))) out.push({k: "land", v, i: v.id}); });
  const big = apSize(u) >= 3;
  AP.g.ter.forEach((t, i) => {
    if (t.k === "q") return;
    const bd = apBBDist(apTerBB(t), x, y);
    if (bd > R + (big && apLand(t) ? 2.05 : 0.01)) return;
    const ov = apOverlap(P, t.poly);
    if (ov && !(ign && ign.includes("t" + i))) out.push({k: t.k === "v" ? "vortex" : t.k === "r" ? "rock" : apLand(t) ? "land" : "sand", t, i});
    if (big && t.k === "i" && !ov && !(ign && ign.includes("s" + i)) && apPolyD(P, t.poly) < 2) out.push({k: "shore", t, i});
  });
  const O = ["vortex", "ship", "rock", "land", "sand", "shore"];
  out.sort((p, q) => O.indexOf(p.k) - O.indexOf(q.k));
  return out;
}

function apShoreD(u, x, y, a) { let P = null; const R = apRad(u); return AP.g.ter.map(t => { if (t.k !== "i") return 99; if (apBBDist(apTerBB(t), x, y) > R + 3) return 99; P = P || apCorners(u, x, y, a); return apPolyD(P, t.poly); }); }
function apPathScan(u, x, y, a, dist, ign) {
  const n = Math.max(1, Math.ceil(dist / 0.2));
  let last = {x, y, a, d: 0};
  const d0 = apSize(u) >= 3 ? apShoreD(u, x, y, a) : null;
  for (let k = 1; k <= n; k++) {
    const d = dist * k / n, p = apFwdPos(x, y, a, d);
    let h = apHitAt(u, p.x, p.y, a, ign);
    if (d0) { const d1 = apShoreD(u, p.x, p.y, a); h = h.filter(q => q.k !== "shore" || d1[q.i] < d0[q.i] - 0.01); }
    if (h.length) return {stop: last, hit: h[0], hits: h, at: d};
    last = {x: p.x, y: p.y, a, d};
  }
  return {stop: last, hit: null};
}

function apClearTurn(u, x, y, a, rem, ign) {
  for (let d = 5; d <= 120; d += 5) for (const s of [1, -1]) {
    const p = apPivot(u, x, y, a, s * d);
    if (apHitAt(u, p.x, p.y, p.a, ign).some(h => h.k !== "sand")) continue;
    const sc = apPathScan(u, p.x, p.y, p.a, Math.max(rem, 0.6), ign);
    if (!sc.hit || sc.hit.k === "sand") return {p, d: s * d};
  }
  return null;
}

function apClearFull(u, x, y, a, ign) { return apClearTurn(u, x, y, a, Math.max(0.6, apSt(u, "M")), ign) || apClearTurn(u, x, y, a, 0.6, ign); }

function apCollide(u, v, full) {
  const su = apSize(u), sv = apSize(v);
  const nu = 1 + Math.max(0, su - sv), nv = 1 + Math.max(0, sv - su);
  const ru = apD(nu, 10, u, "collision dice", u.side ? "A" : "S"), rv = apD(nv, 10, v, "collision dice", v.side ? "A" : "S");
  let tu = ru.reduce((s, x) => s + x, 0) + (full ? 5 : 0), tv = rv.reduce((s, x) => s + x, 0) + (full ? 5 : 0);
  if (su === 1) tu = Math.floor(tu / 2);
  if (sv === 1) tv = Math.floor(tv / 2);
  apLog(AP.g, `${u.lbl} and ${v.lbl} collide${full ? " at full speed (+5)" : ""}.`, u.side);
  AP.g.kAtk = u.side; apDamage(v, tu, `collision with ${u.lbl}`);
  AP.g.kAtk = v.side; apDamage(u, tv, `collision with ${v.lbl}`);
  [u, v].forEach(s => apSlow(s));
}
function apSlow(s) {
  if (s.dead || s.kr) return;
  if (s.sp === 0 || s.ground) { const d = apD3(1, s, "D3 damage, already stopped"); apDamage(s, d[0], "collision while stopped"); }
  else { s.sp--; apLog(AP.g, `${s.lbl} drops to ${AP_SPEED[s.sp]} speed.`, s.side); }
}
function apHitTerrain(u, full, what) {
  const n = apSize(u), r = apD(n, 10, u, `hits ${what}: ${n}D10${full ? " +5" : ""}`, "W");
  const t = r.reduce((s, x) => s + x, 0) + (full ? 5 : 0);
  apDamage(u, t, `hit ${what}`);
  apSlow(u);
}

function apSweptPoly(u, x, y, a, d) { const A = apCorners(u, x, y, a), e = apFwdPos(x, y, a, d), B = apCorners(u, e.x, e.y, a); return [B[0], B[1], A[2], A[3]]; }
function apNudge(v, u, x, y, a, d) {
  const g = AP.g, P = apSweptPoly(u, x, y, a, d), oth = g.units.filter(w => w !== v && w !== u && apIn(w) && !apFl(w));
  for (let r = 0.1; r <= 9; r += 0.1) for (let k = 0; k < 16; k++) {
    const t = k * Math.PI / 8, nx = v.x + Math.sin(t) * r, ny = v.y - Math.cos(t) * r, C = apCorners(v, nx, ny, v.a);
    if (apOverlap(C, P) || apOffTable(C) || oth.some(w => apOverlap(C, apCorners(w))) || g.ter.some(q => apSolid(q) && apOverlap(C, q.poly))) continue;
    v.x = nx; v.y = ny;
    apLog(g, `${v.lbl} is pushed ${r.toFixed(1)}" clear of ${u.lbl}.`, v.side);
    return true;
  }
  return false;
}
function apGhPass(u, v, x, y, a, rem) {
  const g = AP.g, ru = apD(1, 10, u, `meets ${v.lbl} as a ghost: D10 + Crew Strength ${apCS(u)}`, u.side ? "A" : "S")[0], rv = apD(1, 10, v, `meets ${u.lbl} as a ghost: D10 + Crew Strength ${apCS(v)}`, v.side ? "A" : "S")[0], cu = apCS(u), cv = apCS(v);
  apLog(g, `${u.lbl} and ${v.lbl} pass through each other.`, u.side);
  g.kAtk = u.side; apDamage(v, ru + cu, `passed through by ${u.lbl}`);
  g.kAtk = v.side; apDamage(u, rv + cv, `passing through ${v.lbl}`);
  if (v.dead) return rem;
  const V = apCorners(v), on = d => { const p = apFwdPos(x, y, a, d); return apOverlap(apCorners(u, p.x, p.y, a), V); };
  if (!on(rem)) return rem;
  for (let d = rem; d <= rem + 9; d += 0.1) { const p = apFwdPos(x, y, a, d); if (!on(d) && !apHitAt(u, p.x, p.y, a, [v.id]).length && !apOffTable(apCorners(u, p.x, p.y, a))) return d; }
  return 0;
}
function apStep(u, dist, opt) {
  const g = AP.g, A = g.act, full = u.sp === 3 && !apSq(u);
  const res = {evd: false, end: false, ground: false};
  let x = u.x, y = u.y, a = u.a, rem = dist;
  const ign = [];
  const P0 = apCorners(u);
  g.ter.forEach((t, i) => {
    if (t.k !== "sand" && t.k !== "s") return;
    if (!apOverlap(P0, t.poly)) return;
    ign.push("t" + i);
    if (!apSkill(u, (apSize(u) <= 3 ? 2 : 0) + (apHas(u, "Advanced Engines") ? 1 : 0), "starts on a sandbank")) { const n = Math.max(1, u.sp), d = apD3(n, u, `sandbank damage ${n}D3`); apDamage(u, d.reduce((q, v) => q + v, 0), "sandbank"); }
  });
  let guard = 0;
  while (rem > 0.01 && guard++ < 8 && !u.dead) {
    const sc = apPathScan(u, x, y, a, rem, ign);
    if (!sc.hit) { const p = apFwdPos(x, y, a, rem); x = p.x; y = p.y; rem = 0; break; }
    const h = sc.hit;
    x = sc.stop.x; y = sc.stop.y; rem -= sc.stop.d;
    if (h.k === "vortex") { apLog(g, `${u.lbl} ${u.nm} touches the vortex and is torn apart!`, u.side); u.dead = g.turn || 1; u.blaze = false; apUngrap(u); res.end = true; rem = 0; break; }
    if (h.k === "sand") {
      const ev = apSkill(u, 1, "evades a sandbank");
      if (ev) { ign.push("t" + h.i); res.evd = true; continue; }
      const ok = apSkill(u, (apSize(u) <= 3 ? 2 : 0) + (apHas(u, "Advanced Engines") ? 1 : 0), "crosses a sandbank");
      ign.push("t" + h.i);
      if (!ok) {
        const n = [0, 1, 2, 3][Math.max(1, u.sp)] || 1, d = apD3(n, u, `sandbank damage ${n}D3`);
        apDamage(u, d.reduce((s, v) => s + v, 0), "sandbank");
        if (apSize(u) >= 4) { u.ground = true; u.sp = 0; apLog(g, `${u.lbl} runs aground on the sandbank.`, u.side); const p = apFwdPos(x, y, a, Math.min(rem, apLen(u) * 0.5)); x = p.x; y = p.y; rem = 0; res.end = true; break; }
      }
      continue;
    }
    if (h.k === "shore") {
      const ok = apSkill(u, apHas(u, "Advanced Engines") ? 1 : 0, "keeps clear of the shore");
      if (ok) {
        const c = apClearTurn(u, x, y, a, 0.6, ign.concat(["s" + h.i]));
        if (c) { x = c.p.x; y = c.p.y; a = c.p.a; }
        apLog(g, `${u.lbl} turns away from the shore; its activation ends.`, u.side);
      } else {
        apHitTerrain(u, full, "the shore");
        u.ground = true; u.sp = 0;
        apLog(g, `${u.lbl} runs aground.`, u.side);
      }
      res.end = true; rem = 0; break;
    }
    if (h.k === "rock" || h.k === "land") {
      const ev = h.k === "land" ? apSkill(u, 1, h.v ? `evades ${h.v.lbl}` : "evades the land") : false;
      if (ev) {
        res.evd = true;
        const c = apClearTurn(u, x, y, a, rem, ign);
        if (c) { x = c.p.x; y = c.p.y; a = c.p.a; continue; }
        rem = 0; break;
      }
      apHitTerrain(u, full, h.k === "rock" ? "rocks" : h.v ? h.v.lbl : "land");
      const c = apClearFull(u, x, y, a, ign);
      if (c) { a = c.p.a; x = c.p.x; y = c.p.y; }
      res.end = true; rem = 0; break;
    }
    if (h.k === "ship" && (apGh(u) || apGh(h.v))) { rem = apGhPass(u, h.v, x, y, a, rem); ign.push(h.v.id); continue; }
    if (h.k === "ship" && apSq(h.v) && h.v.side !== u.side && !apSq(u) && apSize(u) >= 3 && !u.ground && !apGd(u)) {
      const v = h.v, go = apIsAI(u) ? apSize(u) >= 4 && apSt(u, "SP") - u.dmg > 16 : apAsk({u: u.id, txt: `The squadron ${esc(v.lbl)} is in ${esc(u.lbl)}'s way. Plough on, or try to evade it? Ploughing on means no evade roll: if the squadron evades it is pushed aside, otherwise you collide. Either way your ship finishes its move.`, b: [["⚔ Plough on", 1], ["Evade as normal", 0]]}) === 1;
      if (go) {
        apLog(g, `${u.lbl} holds its course at ${v.lbl}.`, u.side);
        if (g.act) (g.act.evs = g.act.evs || []).push(v.id);
        if (!apSkill(v, 1 + (apSize(v) <= apSize(u) - 2 ? 2 : 0), `evades ${u.lbl}`, null, u)) apCollide(u, v, full);
        if (!u.dead && !v.dead && !apNudge(v, u, x, y, a, rem)) { res.end = true; rem = 0; break; }
        ign.push(v.id);
        continue;
      }
    }
    if (h.k === "ship") {
      const v = h.v, bonus = s => (apSize(s) <= apSize(s === u ? v : u) - 2 ? 2 : 0);
      const f1 = lk => u.ground || apGd(u) ? false : apSkill(u, 1 + bonus(u), `evades ${v.lbl}`, null, v, lk);
      const f2 = lk => v.ground || apGd(v) || v.wreck ? false : apSkill(v, v.kr ? 0 : 1 + bonus(v), `evades ${u.lbl}`, null, u, lk);
      let e1, e2;
      if (apIsAI(u)) { e1 = f1(); e2 = f2(e1 ? -1 : 0); } else { e2 = f2(); e1 = f1(e2 ? -1 : 0); }
      res.evd = true;
      if (g.act && !(v.ground || apGd(v) || v.wreck)) (g.act.evs = g.act.evs || []).push(v.id);
      if (e1 || e2) {
        ign.push(v.id);
        const end = apFwdPos(x, y, a, rem);
        if (!apOverlap(apCorners(u, end.x, end.y, a), apCorners(v))) { x = end.x; y = end.y; rem = 0; break; }
        const sc2 = apPathScan(u, x, y, a, rem, ign.filter(k => k !== v.id));
        x = sc2.stop.x; y = sc2.stop.y; rem -= sc2.stop.d;
        const c = apClearTurn(u, x, y, a, rem, []);
        if (c) { x = c.p.x; y = c.p.y; a = c.p.a; ign.splice(ign.indexOf(v.id), 1); continue; }
        rem = 0; break;
      }
      apCollide(u, v, full);
      const c = apClearFull(u, x, y, a, []);
      if (c) { a = c.p.a; x = c.p.x; y = c.p.y; }
      res.end = true; rem = 0; break;
    }
  }
  u.x = x; u.y = y; u.a = a;
  return res;
}

function apTurnOrder(g) {
  const w = g.wind == null ? 6 : g.wind, src = apFwd(w * 45), dir = [-src[0], -src[1]];
  const key = u => Math.min(...apCorners(u).map(p => p[0] * dir[0] + p[1] * dir[1]));
  return g.units.filter(u => !u.kr && !apFt(u) && (apActive(u) || (u.blaze && apIn(u) && (u.wreck || u.surr))) && !u.act).sort((p, q) => {
    const d = key(p) - key(q);
    if (Math.abs(d) > 0.05) return d;
    const cr = c => [0, -1, 1][c || 0];
    if (cr(q.crew) !== cr(p.crew)) return cr(q.crew) - cr(p.crew);
    if (p.gstart !== q.gstart && apGrapGroup(p).includes(q)) return (p.gstart || Infinity) - (q.gstart || Infinity);
    return (p.tie || 0) - (q.tie || 0);
  });
}

function apWindRoll() {
  const g = AP.g;
  g.wmod = 0;
  if (g.scn === 10 && g.turn <= 3) { apLog(g, `The gale holds: the wind cannot change in the first three turns (from the ${AP_WIND[g.wind]}).`); return; }
  if (g.scn === 6) { g.wind = (g.wind + 1) % 8; apLog(g, `The storm turns the wind one point clockwise: it now blows from the ${AP_WIND[g.wind]}.`); return; }
  const one = () => {
    const d = [apRoll(6), apRoll(6)], s = d[0] + d[1];
    const r = g.fw ? (s === 2 ? "b" : s === 3 ? 1 : s === 11 ? -1 : s === 12 ? "w" : 0) : s <= 4 ? 1 : s >= 10 ? -1 : 0;
    AP.rq.push({lab: g.fw ? "Full wind (2D6): 2 becalmed, 3 clockwise, 4-10 no change, 11 anti-clockwise, 12 swell" : "Roll for wind (2D6): 2-4 clockwise, 5-9 no change, 10-12 anti-clockwise", dice: d.map(v => pcDie("d6", v, "W"))});
    return {d, s, r};
  };
  let o = one();
  if (g.scn === 3 && o.r === 0) { apLog(g, `Wind roll ${o.s}: no change, so it is rolled again (The Vortex).`); o = one(); }
  if (o.r === 1 || o.r === -1) g.wind = (g.wind + (o.r === 1 ? 1 : 7)) % 8;
  if (o.r === "b") g.wmod = -2;
  if (o.r === "w") g.wmod = 1;
  apLog(g, `Wind roll ${o.d[0]}+${o.d[1]} = ${o.s}: ${o.r === "b" ? "becalmed, every ship has −2 Movement this turn" : o.r === "w" ? "the wind swells, every ship has +1 Movement this turn" : o.r === 0 ? "no change" : `the wind shifts ${o.r === 1 ? "clockwise" : "anti-clockwise"}`}, blowing from the ${AP_WIND[g.wind]}.`);
}

function apShow(cb, title, sub) {
  const rq = AP.rq.slice(), N = t => pcNar(AP.g, t); AP.rq = [];
  if (!rq.length || AP.fast || !AP.show) { apTx(cb); return; }
  if (AP.tx) AP.tx.shown = true;
  AP.busy = true;
  const go = () => { AP.busy = false; apTx(cb); };
  apSave(); apRender();
  const pics = pcSides(rq, id => { const u = apUnit(id); return u && {img: apImg(u), side: u.side, lbl: u.lbl, nm: u.nm, cls: "pc-c"}; });
  if (!pcDice(() => rq.map((r, i) => ({label: N(r.lab), dice: r.dice, res: N(r.res), pics: pics[i]})), `<b>${esc(N(title || "Dice"))}</b><small>${esc(N(sub || ""))}</small>`, null, go, "ar")) { if (AP.tx) AP.tx.shown = false; go(); }
}

function apBeginTurn() {
  const g = AP.g;
  if (g.phase === "over") return;
  if (g.phase === "ready") g.phase = "turn";
  g.units.forEach(u => { u.act = u.skip === g.turn && !u.blaze; if (u.act) apLog(g, `${u.lbl} only came back to the table last turn, so it counts as having acted.`, u.side); u.evd = false; u.fd = {}; u.tie = apRnd(); });
  g.wmod = 0; g.kt = [0, 0];
  apAIItems();
  g.itS = pcP(g) ? (g.turn + 1) % 2 : 0; g.itN = pcP(g) ? 1 : 0;
  if (apItemReady()) { g.phase = "items"; apSave(); apRender(); return; }
  apBeginTurn2();
}
function apItemReady() {
  const g = AP.g;
  if (apItemOpts().length) return true;
  if (!g.itN) return false;
  g.itN = 0; g.itS = 1 - g.itS;
  return apItemOpts().length > 0;
}
function apItemPass() { const g = AP.g; if (g.itN) { g.itN = 0; g.itS = 1 - g.itS; if (apItemOpts().length) { apSave(); apRender(); return; } } apBeginTurn2(); }
function apBeginTurn2() {
  const g = AP.g;
  g.phase = "turn";
  if (g.scn === 7) apReserves();
  if (apSA(g) && apSA(g).start) apSA(g).start(g);
  if (g.turn > 1 && g.oca === g.turn) apLog(g, `The Ocarina of Korgaan sets the wind: it blows from the ${AP_WIND[g.wind]}.`);
  else if (g.turn > 1) apWindRoll();
  if (apSA(g) && apSA(g).wind2) apSA(g).wind2(g);
  if (g.turn > 1 && g.scn === 2) apKrakenMove();
  if (g.turn > 1 && g.scn === 6) apSquallMove();
  apFlSlide();
  g.phase = "turn";
  if (g.scn === 9 && g.turn === 1 && !g.emDone) { g.emDone = true; apEmisTurn1(); }
  apShow(() => apNext(), `Turn ${g.turn}`, g.turn > 1 ? `Wind from the ${AP_WIND[g.wind]}` : "");
}

function apOcaOK() { const g = AP.g; return g.turn > 1 && g.scn !== 6 && !(g.scn === 10 && g.turn <= 3) && g.oca !== g.turn; }
function apHexTargets(u) { const P = apCorners(u); return AP.g.units.filter(v => v.side !== u.side && !v.kr && !v.capt && !apNs(v) && apActive(v) && apPolyD(P, apCorners(v)) <= 16 && apLos(u, v)); }
function apItemOpts() {
  const g = AP.g, out = [];
  if (AP.auto) return out;
  g.units.filter(u => u.side === (g.itS || 0) && apActive(u)).forEach(u => {
    if (apOnce(u, "Hex Scroll")) apHexTargets(u).forEach(v => out.push({k: "ihex", u, v}));
    if (apOnce(u, "Mind Fog Scroll")) out.push({k: "ifog", u});
    if (apOnce(u, "Ocarina of Korgaan") && apOcaOK()) [-2, -1, 1, 2].forEach(d => out.push({k: "ioca", u, d}));
  });
  return out;
}
function apItemsHtml() {
  const L = apItemOpts(), g = AP.g;
  const b = o => o.k === "ihex" ? `<button class="tbtn" data-ap="ihex" data-u="${o.u.id}" data-v="${o.v.id}">📜 ${esc(o.u.lbl)} Hex Scroll on <b>${esc(o.v.lbl)}</b> ${esc(o.v.nm)}</button>`
    : o.k === "ifog" ? `<button class="tbtn" data-ap="ifog" data-u="${o.u.id}">🌫 ${esc(o.u.lbl)} Mind Fog Scroll</button>`
    : `<button class="tbtn" data-ap="ioca" data-u="${o.u.id}" data-d="${o.d}">🎵 ${o.d < 0 ? "↺" : "↻"} ${Math.abs(o.d)}: from the ${AP_WIND[(g.wind + o.d + 8) % 8]}</button>`;
  const has = k => L.some(o => o.k === k);
  return `<span class="sk-fwhy">Turn ${g.turn}: use a once-per-game item before the ${g.turn > 1 ? "roll for wind" : "first activation"}?${has("ihex") ? " Hex: that enemy is at −1 to shoot, board and every skill test this turn." : ""}${has("ifog") ? " Mind Fog: no shots at your ship from over 10\", −2 to hit it." : ""}${has("ioca") ? " Ocarina: set the wind instead of rolling." : ""}</span>${L.map(b).join("")}<button class="tbtn primary" data-ap="igo">▶ Carry on</button>`;
}
function apItemClick(k, d) {
  const g = AP.g, u = apUnit(d.u);
  if (k === "igo") { apItemPass(); return; }
  if (!u) return;
  if (k === "ihex") { const v = apUnit(d.v); if (v && apOnce(u, "Hex Scroll")) apHex(u, v); }
  if (k === "ifog" && apOnce(u, "Mind Fog Scroll")) apFog(u);
  if (k === "ioca" && apOnce(u, "Ocarina of Korgaan") && apOcaOK()) apOca(u, +d.d);
  if (!apItemReady()) { apBeginTurn2(); return; }
  apSave(); apRender();
}
function apHex(u, v) { apUse(u, "Hex Scroll"); v.hex = AP.g.turn; apLog(AP.g, `${u.lbl} reads a Hex Scroll: ${v.lbl} ${v.nm} is at −1 to shooting, boarding and skill tests this turn.`, u.side); }
function apFog(u) { apUse(u, "Mind Fog Scroll"); u.fog = AP.g.turn; apLog(AP.g, `${u.lbl} reads a Mind Fog Scroll: no shots at it from over 10" and −2 to hit it this turn.`, u.side); }
function apOca(u, d) { const g = AP.g; apUse(u, "Ocarina of Korgaan"); g.oca = g.turn; g.wind = (g.wind + d + 8) % 8; apLog(g, `${u.lbl} plays the Ocarina of Korgaan: the wind moves ${Math.abs(d)} point${Math.abs(d) > 1 ? "s" : ""} ${d > 0 ? "clockwise" : "anti-clockwise"}.`, u.side); }
function apAIItems() {
  const g = AP.g;
  if (g.turn < 2) return;
  g.units.filter(u => apIsAI(u) && apActive(u)).forEach(u => {
    if (apOnce(u, "Hex Scroll")) { const T = apHexTargets(u).sort((p, q) => apSize(q) - apSize(p) || apCost(q) - apCost(p)); if (T.length && apSize(T[0]) >= 3 && pcErrH("hex" + g.turn + u.id) > 0.3) apHex(u, T[0]); }
    if (apOnce(u, "Mind Fog Scroll")) { const P = apCorners(u), n = g.units.filter(e => e.side === 1 - u.side && apActive(e) && apPosns(e).length && apPolyD(P, apCorners(e)) <= 20).length; if (n >= 2 || (n && apCrippled(u))) apFog(u); }
  });
}
function apKat(u, cb) {
  const g = AP.g;
  apUse(u, "Katrina von Specctra");
  apLog(g, `${u.lbl} makes a free move step (Katrina von Specctra).`, u.side);
  apStep(u, apSt(u, "M"));
  apShow(cb, `${u.lbl} free move step`, "");
}
function apEnthral(u, k) {
  const g = AP.g, A = g.act;
  apUse(u, "Enthral Scroll");
  u.fd = u.fd || {}; u.fd[k] = true; AP.shc = null;
  if (A.sh) delete A.sh.sel[k];
  const ar = apArc(u, k, 48), T = g.units.filter(v => v.side !== u.side && !v.kr && !apNs(v) && apIn(v) && !v.wreck && (!ar.poly || apCorners(v).some(p => apInPoly(p, ar.poly)))).sort((p, q) => Math.hypot(p.x - u.x, p.y - u.y) - Math.hypot(q.x - u.x, q.y - u.y));
  if (apSkill(u, -1, `reads an Enthral Scroll with its ${AP_PNM[k].toLowerCase()}`) && T.length) {
    const v = T[0], d = Math.hypot(u.x - v.x, u.y - v.y) || 1, dx = (u.x - v.x) / d, dy = (u.y - v.y) / d;
    let m = 0;
    for (let s = 0.25; s <= 3.001; s += 0.25) {
      const P = apCorners(v, v.x + dx * s, v.y + dy * s, v.a);
      if (apOffTable(P) || g.units.some(w => w !== v && apIn(w) && apOverlap(P, apCorners(w))) || g.ter.some(t => apSolid(t) && apOverlap(P, t.poly))) break;
      m = s;
    }
    v.x += dx * m; v.y += dy * m;
    apLog(g, `${v.lbl} ${v.nm} is pulled ${m.toFixed(1)}" towards ${u.lbl}.`, u.side);
  } else if (!T.length) apLog(g, `There is no enemy ship in that arc to pull.`, u.side);
  apShow(() => { if (!apShotsC(u).length) apShotsDone(u); else { apSave(); apRender(); } }, `${u.lbl} Enthral Scroll`, "");
}

function apNext() {
  const g = AP.g;
  if (g.phase !== "turn") return;
  g.act = null; g.gemq = null; AP.turn = 0; AP.sel = null;
  if (apGameEnd()) return;
  const o = apTurnOrder(g);
  if (!o.length) { apEndPhase(); return; }
  if (g.krx) {
    g.krx = false;
    const k = g.units.find(q => q.kr);
    if (k && apIn(k)) { g.act = {id: "kr", ph: "rx", mv: true, i: 0, n: 0}; apReactStart(k); return; }
  }
  if (apGem(o)) return;
  apActBegin(o[0]);
}

function apGem(o) {
  const g = AP.g, nx = o[0];
  const L = o.filter(u => u !== nx && u.side !== nx.side && u.side < 2 && apActive(u) && apOnce(u, "The Scrying Gem") && (g.gemSkip || {})[u.id] !== g.turn);
  const ai = L.find(u => apIsAI(u) && g.turn >= 2 && apGemWorth(u));
  if (ai) { apGemRoll(ai, nx); return true; }
  const me = L.find(u => !apIsAI(u));
  if (!me) return false;
  g.gemq = {u: me.id, nx: nx.id}; AP.sel = me.id;
  apSave(); apRender();
  return true;
}
function apGemWorth(u) { return !u.blaze && !apGd(u) && apShots(u).reduce((t, s) => t + Math.max(0, ...s.list.filter(o => s.al.includes(o.v)).map(o => apExpDmg(u, s, apUnit(o.v), o, false))), 0) >= 4; }
function apGemRoll(u, nx) {
  const g = AP.g, r = apRoll(6), ok = r >= 2;
  g.gemq = null;
  apUse(u, "The Scrying Gem");
  AP.rq.push({pr: [u.id], lab: `${u.lbl} The Scrying Gem: 2+ acts at once`, dice: [pcDie("d6", r, u.side ? "A" : "S", ok)]});
  apLog(g, `${u.lbl} looks into the Scrying Gem: rolled ${r}, ${ok ? "it activates now, out of order" : "it waits for its usual place"}.`, u.side);
  apShow(() => apActBegin(ok ? u : nx), "The Scrying Gem", u.lbl);
}
function apActBegin(u) {
  const g = AP.g;
  g.gemq = null;
  g.act = {id: u.id, ph: "start", i: 0, n: 0, oar: false, sp0: u.sp, er: apNearFriend(u, "Elemental Roar", 6)};
  AP.sel = u.id;
  apLog(g, `${u.lbl} ${u.nm} activates.`, u.side);
  apActStart(u);
}

function apActStart(u) {
  const g = AP.g, A = g.act;
  if (apFl(u)) { apFlBegin(u); return; }
  if (apFt(u)) { apFtAct(u); return; }
  if (u.wreck) {
    const r = apRoll(6);
    AP.rq.push({pr: [u.id], lab: `Burning wreck ${u.lbl}: 2+ sinks, 1 explodes`, dice: [pcDie("d6", r, "W")]});
    if (r === 1) apExplode(u); else { u.dead = g.turn || 1; u.blaze = false; apLog(g, `The burning wreck of ${u.lbl} sinks.`, u.side); }
    A.ph = "done";
    apShow(() => apAfterMove(u), `Wreck of ${u.lbl}`, "");
    return;
  }
  if (u.surr || u.skip === g.turn) {
    if (u.blaze && !A.fire) { apFireTest(u, apCanHands(u)); return; }
    A.ph = "done"; A.stop = true; apAfterMove(u); return;
  }
  if (u.blaze && !A.fire) {
    const can = apCanHands(u), vial = apOnce(u, "Vial of Sacred Water");
    if (apIsAI(u) && vial) { apVial(u); apActStart(u); return; }
    if (!apIsAI(u) && (can || vial)) { A.ph = "fire"; apSave(); apRender(); return; }
    apFireTest(u, can && apAIConc(u));
    return;
  }
  if (!A.nerve) {
    A.nerve = true;
    if (apNeedNerve(u)) {
      if (!apSkill(u, 0, "takes a nerve test (crippled near the enemy)", null, null, u.flag || apHas(u, "Headstrong") ? -1 : 1) && !((u.flag || apHas(u, "Headstrong")) && apSkill(u, 0, `re-rolls the nerve test (${u.flag ? "flagship" : "Headstrong"})`, null, null, -1))) { u.surr = true; A.ph = "done"; apLog(g, `${u.lbl} ${u.nm} strikes its colours and surrenders.`, u.side); if (u.lt && u.lt.length) { const o = g.units.filter(e => e.side !== u.side && !e.kr && !apNs(e) && apActive(e)).sort((p, q) => Math.hypot(p.x - u.x, p.y - u.y) - Math.hypot(q.x - u.x, q.y - u.y))[0]; if (o) apFlotGive(u, o, "handed over on surrender"); } if (u.loot) { const o = g.units.filter(e => e.side !== u.side && !e.kr && !apNs(e) && apActive(e)).sort((p, q) => Math.hypot(p.x - u.x, p.y - u.y) - Math.hypot(q.x - u.x, q.y - u.y))[0]; if (o) apLootGive(u, o, "handed over on surrender"); else u.loot = 0; } }
      apShow(() => { if (u.surr) apAfterMove(u); else apActStart(u); }, `${u.lbl} nerve test`, "");
      return;
    }
  }
  if (g.scn === 16 && !A.sf && !A.conc && apSfStart(u)) return;
  if (apGd(u) && !A.dis) {
    if (apIsAI(u)) { const o = apAIGrapChoice(u); if (o.dis) apDisengage(u); else apRepel(u, o.v, o.spl); }
    else { A.ph = "grap"; apSave(); apRender(); }
    return;
  }
  if (u.ground) { apLog(g, `${u.lbl} is aground and cannot move.`, u.side); A.i = 0; A.n = 0; A.stop = true; A.ph = "done"; apShootStart(u, false); return; }
  if (!A.caps && g.wmod < 0 && !apSq(u) && apSt(u, "M") <= 0) {
    if (u.sp > 0) apLog(g, `${u.lbl} is becalmed with no Movement left: she drops to Anchored and may only turn on the spot.`, u.side);
    u.sp = 0; A.lock = true;
  }
  if (!A.caps) {
    A.caps = true;
    if (apCaps(u) === "tack") {
      if (apIsAI(u) && !A.conc && apRudOK(u)) { apRudUse(u); A.caps = false; apActStart(u); return; }
      if (apIsAI(u) || A.conc) apTack(u, !A.conc); else { A.ph = "tack"; apSave(); apRender(); }
      return;
    }
    if (AP.rq.length) { apShow(() => apActStart(u), `${u.lbl} and the wind`, ""); return; }
  }
  if (A.conc) {
    if (apSq(u) || u.sp === 0) { A.ph = "done"; apAfterMove(u); return; }
    A.plan = {sp: u.sp, tr: []};
    apSetSpeed(u, u.sp);
    if (A.ph !== "done") apAIGoLater(u);
    return;
  }
  A.ph = apSq(u) ? "sq" : "speed";
  if (apIsAI(u)) { apSave(); apRender(); apTm(() => apAIAct(u), AP.fast ? 0 : 300); return; }
  apSave(); apRender();
}

function apCanHands(u) { return !u.ash && !apGd(u) && !u.fm; }
function apVial(u) { apUse(u, "Vial of Sacred Water"); u.blaze = false; u.blaze2 = false; apLog(AP.g, `${u.lbl} pours out a Vial of Sacred Water and every fire on board goes out.`, u.side); }
function apSpeedOpts(u) {
  const A = AP.g && AP.g.act, me = A && A.id === u.id, cap = Math.min(me && A.cap != null ? A.cap : 3, u.emis || u.flag ? 2 : 3);
  if (me && A.lock) return [u.sp];
  const out = [];
  for (let s = Math.max(0, u.sp - (me && A.kedge ? 2 : 1)); s <= Math.min(3, u.sp + 1); s++) if (!(apCrippled(u) && s > 2) && s <= cap) out.push(s);
  if (!out.length) out.push(Math.min(2, u.sp, cap));
  return out;
}

function apSetSpeed(u, s) {
  const g = AP.g, A = g.act;
  const was = u.sp;
  u.sp = s;
  A.n = s === 0 ? (was > 0 ? 1 : 0) : s;
  if (A.kedge) { apUse(u, "Kedge Anchor"); apLog(g, `${u.lbl} drops its Kedge Anchor.`, u.side); }
  if (A.rudq) { A.rudq = false; apRudUse(u); }
  if (A.honey && s > 0) { A.n++; apUse(u, "Sails of Honeymaze"); apLog(g, `${u.lbl} uses the Sails of Honeymaze: one extra move step.`, u.side); }
  A.anch = s === 0 && was === 0;
  A.ph = A.n ? "step" : (A.anch ? "turn" : "done");
  if (s !== was) apLog(g, `${u.lbl} ${s > was ? "speeds up" : "slows"} to ${AP_SPEED[s]} speed.`, u.side);
  if (A.ph === "done") apAfterMove(u);
}

function apDoStep(u, pre, fb) {
  const g = AP.g, A = g.act;
  if (pre) { const p = apPivot(u, u.x, u.y, u.a, pre); u.x = p.x; u.y = p.y; u.a = p.a; A.oar = true; apLog(g, `${u.lbl} turns ${Math.abs(pre)}° ${pre > 0 ? "to starboard" : "to port"} before moving (oars or engines).`, u.side); }
  A.i++; A.evs = [];
  const s0 = {x: u.x, y: u.y, a: u.a};
  const r = apStep(u, apSt(u, "M"));
  A.evd = r.evd; A.mv = true;
  if (apSA(g) && apSA(g).step) apSA(g).step(u, s0);
  if (r.evd) A.evdAny = true;
  if (fb) {
    if (!r.evd && !r.end && !u.dead) { A.fe = {x: u.x, y: u.y, a: u.a}; const p = apFwdPos(s0.x, s0.y, s0.a, fb); u.x = p.x; u.y = p.y; u.a = s0.a; apLog(g, `${u.lbl} stops ${fb}" into the step to fire as she bears.`, u.side); }
    else if (!u.dead) apLog(g, `${u.lbl} cannot fire as she bears in this step (it had to evade or stop).`, u.side);
  }
  apLog(g, `${u.lbl} makes move step ${A.i} of ${A.n}.`, u.side);
  if (A.i >= A.n && u.sp === 0 && !A.anch) apLog(g, `${u.lbl} is now anchored.`, u.side);
  if (r.end || u.dead) { A.ph = "done"; A.stop = true; }
  else A.ph = "turn";
  apShow(() => { if (A.fe) { apShootStart(u, true); return; } if (apOffCheck(u)) { A.ph = "done"; A.stop = true; } apAfterStep(u); }, `${u.lbl} move step`, "");
}

function apAfterStep(u) {
  const g = AP.g, A = g.act;
  if (A.ph === "done") { apAfterMove(u); return; }
  apFlSlide();
  if (apIsAI(u) || A.conc) { apAIGoLater(u); return; }
  apSave(); apRender();
}

function apDoTurn(u, d) {
  const g = AP.g, A = g.act, mx = apTurnMax(u);
  d = Math.max(-mx, Math.min(mx, d || 0));
  if (d) { const p = apPivot(u, u.x, u.y, u.a, d); u.x = p.x; u.y = p.y; u.a = p.a; apLog(g, `${u.lbl} turns ${Math.abs(d)}° ${d > 0 ? "to starboard" : "to port"}.`, u.side); }
  AP.turn = 0;
  apFlSlide();
  if (apOffCheck(u)) { A.ph = "done"; apAfterMove(u); return; }
  if (A.kedge && !A.kt && !A.anch && A.i >= A.n) { A.kt = true; A.ph = "turn"; apSave(); apRender(); return; }
  apShootStart(u, false);
}

function apAfterShoot(u) {
  const g = AP.g, A = g.act;
  if (u.dead || A.anch || A.i >= A.n || A.stop) { A.ph = "done"; apGrapCheck(u); return; }
  A.ph = "step";
  if (!apIsAI(u) && !A.conc) { apSave(); apRender(); } else apAIGoLater(u);
}

function apAfterMove(u) {
  const g = AP.g;
  apGhSweep();
  if (g.pcrit && g.pcrit.length) {
    const L = g.pcrit; g.pcrit = [];
    L.forEach(c => { const v = apUnit(c.id); for (let i = 0; v && i < c.n && !v.dead; i++) apCritRoll(v); });
    apShow(() => apAfterMove(u), "Critical hits", "from firing as she bears");
    return;
  }
  if (g.act && g.act.ump && !g.act.ump.done) {
    const P = g.act.ump; P.done = true;
    if (!u.dead) {
      apLog(g, `${u.lbl}'s Unstable Magic Powder: ${P.h} hit${P.h === 1 ? "" : "s"}, ${P.m} miss${P.m === 1 ? "" : "es"}.`, u.side);
      if (P.m) apDamage(u, P.m, "Unstable Magic Powder misses");
      if (P.m > P.h && !u.dead) apIgnite(u);
    }
    apShow(() => apAfterMove(u), "Unstable Magic Powder", u.lbl);
    return;
  }
  u.act = true; u.fm = false;
  apFlSlide();
  if ((g.scn === 8 || (apSA(g) && apSA(g).pick)) && apActive(u) && !apNs(u)) apFlotPick(u);
  if (apSA(g) && apSA(g).act) apSA(g).act(u);
  apScore();
  g.act = null;
  apSave(); apRender();
  apTm(apFt(u) ? apFtNext : apNext, AP.fast ? 0 : (u.side ? 350 : 150));
}

function apOffCheck(u) {
  if (u.dead || !apOffTable(apCorners(u))) return false;
  const P = apCorners(u);
  const ee = apEscEdge(u);
  if (ee === "e" && apEscOK(P, "e")) {
    const g = AP.g;
    u.off = {x: AP_W, y: u.y, t: g.turn, esc: true};
    if (g.scn === 5) { g.flagEsc = 1; apLog(g, `The flagship ${u.lbl} ${u.nm} escapes off the east edge!`, u.side); }
    else { g.svp[u.side] += apSzVP(u); apLog(g, `${u.lbl} ${u.nm} escapes off the east edge and scores ${apSzVP(u)} VP.`, u.side); }
    return true;
  }
  if (ee === "n" && apEscOK(P, "n")) {
    const g = AP.g;
    u.off = {x: u.x, y: 0, t: g.turn, esc: true};
    g.svp[u.side] += apSaVP(u);
    apLog(g, `${u.lbl} ${u.nm} slips between the islands and scores ${apSaVP(u)} VP.`, u.side);
    return true;
  }
  if ((ee === "cw" || ee === "ce") && apEscOK(P, ee)) {
    const g = AP.g;
    u.off = {x: u.x, y: u.y, t: g.turn, esc: true};
    g.capEsc = u.side;
    apLog(g, `${u.lbl} ${u.nm} sails off the ${ee === "cw" ? "west" : "east"} edge with the captain!`, u.side);
    return true;
  }
  if (ee === "s" && apEscOK(P, "s")) {
    const g = AP.g;
    u.off = {x: u.x, y: AP_H, t: g.turn, esc: true};
    if (g.escFirst == null) { g.escFirst = u.side; g.svp[u.side] += 6; }
    apLog(g, `${u.lbl} ${u.nm} escapes off the south edge with the emissary${g.escFirst === u.side && g.svp ? " and scores 6 VP" : ""}!`, u.side);
    return true;
  }
  const cx = Math.max(0, Math.min(AP_W, u.x)), cy = Math.max(0, Math.min(AP_H, u.y));
  if (u.lt && u.lt.length && !apSA()) apFlotDrop(u, cx, cy);
  u.off = {x: cx, y: cy, t: AP.g.turn};
  apLog(AP.g, `${u.lbl} ${u.nm} ${apFl(u) ? "flies off the table. It returns in the end phase." : "sails off the table. It returns in the end phase at steady speed."}`, u.side);
  return true;
}

function apReturnShips() {
  const g = AP.g;
  g.units.filter(u => u.off && !u.dead && !u.off.esc).sort((p, q) => p.off.t - q.off.t).forEach(u => {
    const o = u.off;
    const e = [[o.y, 0], [AP_W - o.x, 90], [AP_H - o.y, 180], [o.x, 270]].sort((p, q) => p[0] - q[0])[0][1];
    const a = (e + 180) % 360, L = apLen(u) / 2 + 0.05, f = apFwd(a);
    let best = null;
    for (let k = 0; k <= 24 && !best; k++) for (const s of [1, -1]) {
      const r = apRt(a), off = s * k * 0.5;
      const x = Math.max(1, Math.min(AP_W - 1, o.x + r[0] * off)) + f[0] * L, y = Math.max(1, Math.min(AP_H - 1, o.y + r[1] * off)) + f[1] * L;
      const P = apCorners(u, x, y, a);
      if (!apOffTable(P) && !g.units.some(v => v !== u && apIn(v) && apOverlap(P, apCorners(v))) && !g.ter.some(t => apSolid(t) && apOverlap(P, t.poly))) { best = {x, y}; break; }
    }
    if (!best) return;
    u.x = best.x; u.y = best.y; u.a = a; u.sp = 1; u.off = null; u.act = true; u.skip = g.turn + 1;
    apLog(g, `${u.lbl} ${u.nm} returns to the table${apFl(u) ? "" : " at steady speed"}.`, u.side);
  });
}

function apEndPhase() {
  const g = AP.g;
  g.phase = "end";
  g.act = null;
  if (apFtEnd()) return;
  apFlSlide();
  if (g.endT !== g.turn) { g.endT = g.turn; apScnEnd(apEndRest); return; }
  apEndRest();
}
function apEndRest() {
  const g = AP.g;
  if (!g || g.phase !== "end") return;
  const last = g.turn >= g.maxTurn || (g.wipeTurn != null && g.turn >= g.wipeTurn + 1);
  if (!last) apReturnShips();
  apLog(g, `End of turn ${g.turn}.`);
  if (apGameEnd(true)) return;
  g.turn++;
  apSave(); apRender();
  apTm(apBeginTurn, AP.fast ? 0 : 500);
}

function apGameEnd(endOfTurn) {
  const g = AP.g;
  if (g.phase === "over") return true;
  if (apScnDone(g)) { apFinish(); return true; }
  const live = [0, 1].map(s => g.units.some(u => u.side === s && (apActive(u) || (u.res && !u.dead))));
  if ((!live[0] || !live[1]) && g.wipeTurn == null) { g.wipeTurn = g.turn; apLog(g, `${live[0] ? "The AI" : "Your"} fleet has no ships left that can fight. The game ends after the next turn.`); }
  if (!endOfTurn) return false;
  if (g.turn >= g.maxTurn || (g.wipeTurn != null && g.turn >= g.wipeTurn + 1)) { apFinish(); return true; }
  return false;
}

function apFinish() {
  const g = AP.g;
  g.phase = "over";
  apLog(g, "The game is over.");
  apSave(); apRender();
}

function apSimPlan(u, sp, turns, fe) {
  if (!apHunt(u)) return apSimPlan0(u, sp, turns, fe);
  u.hs = sp;
  const r = apSimPlan0(u, sp, turns, fe);
  delete u.hs;
  return r;
}
function apSimPlan0(u, sp, turns, fe) {
  const g = AP.g;
  let x = u.x, y = u.y, a = u.a, bad = 0;
  const n = sp === 0 ? (u.sp === 1 ? 1 : 0) : sp;
  const M = apSt(u, "M");
  if (sp === 0 && u.sp === 0) { const p = apPivot(u, x, y, a, turns[0] || 0); if (fe) apFireEst(u, p.x, p.y, p.a, 0, fe); return {x: p.x, y: p.y, a: p.a, bad: apHitAt(u, p.x, p.y, p.a).some(h => h.k !== "sand") ? 200 : 0, n}; }
  for (let i = 0; i < n; i++) {
    const sc = apPathScan(u, x, y, a, M, []);
    if (sc.hit) {
      if (sc.hit.k === "sand") bad += 12 + (apSize(u) >= 4 ? 40 : 0);
      else { bad += 300; x = sc.stop.x; y = sc.stop.y; return {x, y, a, bad, n}; }
    }
    const p = apFwdPos(x, y, a, M); x = p.x; y = p.y;
    if (apOffTable(apCorners(u, x, y, a))) return {x, y, a, bad: bad + (apEscEdge(u) && apEscOK(apCorners(u, x, y, a), apEscEdge(u)) ? -300 : 400), n};
    const q = apPivot(u, x, y, a, turns[i] || 0);
    const hq = apHitAt(u, q.x, q.y, q.a);
    if (hq.some(h => h.k !== "sand" && h.k !== "shore")) bad += 200;
    else if (hq.some(h => h.k === "shore")) bad += 60;
    x = q.x; y = q.y; a = q.a;
    if (apOffTable(apCorners(u, x, y, a))) return {x, y, a, bad: bad + 400, n};
    if (fe) apFireEst(u, x, y, a, sp, fe);
  }
  return {x, y, a, bad, n};
}

function apRelB(u, x, y, a, e) {
  const dx = e.x - x, dy = e.y - y, br = Math.atan2(dx, -dy) * 180 / Math.PI;
  return ((br - a) % 360 + 540) % 360 - 180;
}
function apWpn(u, k) { const A = (apB(u) || {}).arcs || {}; return (A[k] || []).reduce((s, w) => s + (parseInt(w) || 0), 0); }

function apPosScore(u, x, y, a, sp) {
  return (u.emis || u.capt || u.art || (u.flag && AP.g.scn === 5) ? 0 : apPosScore0(u, x, y, a)) + (apSA() ? (apSA().pos ? apSA().pos(u, x, y, a, sp) : 0) : [2, 3, 4, 5, 7, 8, 9, 10].includes(AP.g.scn) ? apScnPos(u, x, y, a) : 0);
}
function apPosScore0(u, x, y, a) {
  const g = AP.g, all = g.units.filter(e => e.side !== u.side && apActive(e) && !apFl(e)), foes = all.some(e => !apFt(e)) ? all.filter(e => !apFt(e)) : all;
  if (!foes.length) return 0;
  let best = -Infinity;
  const bs = apWpn(u, "broadside"), fr = apWpn(u, "front") + apWpn(u, "all");
  foes.forEach(e => {
    const D = Math.hypot(e.x - x, e.y - y), rb = Math.abs(apRelB(u, x, y, a, e));
    const abeam = Math.abs(Math.sin(rb * Math.PI / 180)), ahead = rb < 60 ? Math.cos(rb * Math.PI / 180) : 0;
    const want = 8 + Math.min(4, apSize(u));
    const s = -Math.abs(D - want) * 0.9 + (bs >= fr ? 5 * abeam : 5 * ahead) + (D < 3 ? -4 : 0);
    if (s > best) best = s;
  });
  const ed = Math.min(x, y, AP_W - x, AP_H - y);
  if (ed < 4) best -= (4 - ed) * 3;
  g.units.forEach(v => { if (v !== u && v.side === u.side && apIn(v) && !apNs(v)) { const d = Math.hypot(v.x - x, v.y - y); if (d < 3) best -= (3 - d) * 2; } });
  return best;
}

function apAIPlan(u) {
  const g = AP.g, opts = apSpeedOpts(u), hu = apHunt(u), ms = apMast(u);
  const cands = [];
  opts.forEach(sp => {
    if (hu) u.hs = sp;
    const mx = apTurnMax(u);
    delete u.hs;
    const T = mx > 90 ? [-135, -90, -45, 0, 45, 90, 135, 180] : [-mx, -mx / 2, 0, mx / 2, mx], T1 = ms ? [-mx - 30].concat(T, mx + 30) : T, T2 = ms > 1 ? T1 : T;
    const n = sp === 0 ? (u.sp === 1 ? 1 : 0) : sp;
    const seqs = n === 0 ? (u.sp === 0 ? T.map(t => [t]) : [[]]) : n === 1 ? T1.map(t => [t]) : n === 2 ? T1.flatMap(a => T2.map(b => [a, b])) : T1.flatMap(a => T.flatMap(b => [-mx, 0, mx].map(c => [a, b, c])));
    seqs.forEach(tr => {
      const fe = {};
      const r = apSimPlan(u, sp, tr, fe);
      let s = apPosScore(u, r.x, r.y, r.a, sp) - r.bad;
      if ((g.aiv || [1, 1])[u.side]) s += 2 * Object.values(fe).reduce((t, v) => t + v, 0) - 0.5 * apThreat(u, r.x, r.y, r.a) - (apCrippled(u) && apNerveRisk(u, r.x, r.y) ? 8 : 0);
      const sv = [u.x, u.y, u.a, u.sp];
      u.x = r.x; u.y = r.y; u.a = r.a; u.sp = sp;
      const nx = Math.max(1, Math.min(sp || 1, 3));
      const look = [0, -mx, mx].map(t => apSimPlan(u, sp, Array(nx).fill(t)).bad);
      [u.x, u.y, u.a, u.sp] = sv;
      if (Math.min(...look) >= 200) s -= 150; else if (look[0] >= 200) s -= 10;
      if (sp === 3) s -= 1;
      if (g.scn === 10 && sp === 0 && apScnPos(u, r.x, r.y, r.a) > 0) s += 4;
      if (g.fw && !apSq(u) && !apOars(u)) { const w = apWindAtt(u, r.a); s += w === 0 ? -8 : w === 3 ? 1.5 : 0; }
      cands.push({sp, tr, s});
    });
  });
  cands.sort((p, q) => q.s - p.s);
  const err = (SK_DIF[g.dif] || SK_DIF.n)[1];
  const roll = pcErrH(`${g.eSeed}|${g.turn}|${u.id}|move`);
  if (roll < err && cands.length > 3) { const k = 1 + Math.floor(pcErrH(`${g.eSeed}|${g.turn}|${u.id}|pick`) * Math.min(5, cands.length - 1)); if (cands[k].s > cands[0].s - 60) return cands[k]; }
  return cands[0] || {sp: u.sp, tr: []};
}

function apAI(s) { return (s === 1 && !pcP(AP.g)) || !!AP.auto; }
function apIsAI(u) { const A = AP.g && AP.g.act; return apAI(u.side) || !!(A && A.out && A.id === u.id); }
const apMe = () => pcMe(AP.g);
function apAIGoLater(u) { apTm(() => apAIGo(u), AP.fast ? 0 : 320); if (!AP.fast) { apSave(); apRender(); } }

function apAIAct(u) {
  const g = AP.g, A = g.act;
  if (!A || A.id !== u.id) return;
  if (!A.rep && A.ph !== "sq" && apAIRepair(u)) { apRepair(u); apShow(() => apAIAct(u), `${u.lbl} repairs`, ""); return; }
  if (A.ph === "sq") { apAISq(u); return; }
  A.plan = A.out ? apOutPlan(u) : apAIPlan(u);
  apSetSpeed(u, A.plan.sp);
  if (A.ph === "done") return;
  apAIGoLater(u);
}

function apAIGo(u) {
  const g = AP.g, A = g.act;
  if (!A || A.id !== u.id) return;
  if (A.ph === "step") { apDoStep(u, 0); return; }
  if (A.ph === "turn") { apDoTurn(u, A.anch ? (A.plan.tr[0] || 0) : (A.plan.tr[A.i - 1] || 0)); return; }
}

function apSqOK(u, x, y) {
  const d = Math.hypot(x - u.x, y - u.y);
  if (d > apSt(u, "M") + 1e-6) return "Too far: squadrons move up to " + apSt(u, "M") + "\".";
  const a = d > 0.05 ? (Math.atan2(x - u.x, -(y - u.y)) * 180 / Math.PI + 360) % 360 : u.a;
  if (apOffTable(apCorners(u, x, y, a))) return "That would take the squadron off the table.";
  return "";
}

function apSqMove(u, x, y, fa) {
  const g = AP.g, A = g.act, d = Math.hypot(x - u.x, y - u.y);
  if (d > 0.05) {
    const a = (Math.atan2(x - u.x, -(y - u.y)) * 180 / Math.PI + 360) % 360;
    u.a = a; A.evs = [];
    const s0 = {x: u.x, y: u.y, a};
    const r = apStep(u, d);
    if (apSA(g) && apSA(g).step) apSA(g).step(u, s0);
    A.evd = r.evd; A.mv = true;
    if (r.evd) A.evdAny = true;
    if (r.end) A.evd = true;
    apLog(g, `${u.lbl} moves ${d.toFixed(1)}".`, u.side);
  } else apLog(g, `${u.lbl} anchors.`, u.side);
  if (fa != null && !u.dead) u.a = ((fa % 360) + 360) % 360;
  A.i = 1; A.n = 1; A.stop = true;
  apShow(() => { if (u.dead || apOffCheck(u)) { A.ph = "done"; apAfterMove(u); return; } apShootStart(u, false); }, `${u.lbl} moves`, "");
}

function apAISq(u) {
  const g = AP.g, M = apSt(u, "M");
  let best = {x: u.x, y: u.y, a: u.a, s: apPosScore(u, u.x, u.y, u.a) - 2};
  for (let k = 0; k < 48; k++) {
    const t = k / 48 * Math.PI * 2;
    for (const f of [0.5, 1]) {
      const x = u.x + Math.sin(t) * M * f, y = u.y - Math.cos(t) * M * f;
      if (apSqOK(u, x, y)) continue;
      const a = (t * 180 / Math.PI + 360) % 360;
      const sc = apPathScan(u, u.x, u.y, a, M * f, []);
      if (sc.hit && sc.hit.k !== "sand") continue;
      for (const fa of [a, a - 90, a + 90]) {
        if (apHitAt(u, x, y, fa).some(h => h.k !== "sand")) continue;
        const s = apPosScore(u, x, y, fa);
        if (s > best.s) best = {x, y, a: fa, s};
      }
    }
  }
  apSqMove(u, best.x, best.y, best.a);
}

function apTurnBtns(mx) {
  return `<button class="tbtn" data-ap="tset" data-d="${-mx}">⟲ ${mx}°</button>${mx > 45 ? `<button class="tbtn" data-ap="tadd" data-d="-30">↺ 30°</button>` : ""}<button class="tbtn" data-ap="tadd" data-d="-5">↺ 5°</button><button class="tbtn" data-ap="tset" data-d="0">Straight</button><button class="tbtn" data-ap="tadd" data-d="5">5° ↻</button>${mx > 45 ? `<button class="tbtn" data-ap="tadd" data-d="30">30° ↻</button>` : ""}<button class="tbtn" data-ap="tset" data-d="${mx}">${mx}° ⟳</button>`;
}

function apStepPreview(u, pre) {
  let x = u.x, y = u.y, a = u.a;
  if (pre) { const p = apPivot(u, x, y, a, pre); x = p.x; y = p.y; a = p.a; }
  const sc = apPathScan(u, x, y, a, apSt(u, "M"), []);
  const end = apFwdPos(x, y, a, apSt(u, "M"));
  const off = apOffTable(apCorners(u, end.x, end.y, a));
  const h = sc.hit;
  const txt = h ? (h.k === "ship" ? `runs into ${h.v.lbl}` : h.k === "sand" ? "crosses a sandbank" : h.k === "shore" ? "comes within 2\" of the shore" : h.k === "rock" ? "hits rocks" : h.v ? `hits ${h.v.lbl}` : "hits land") : off ? "leaves the table" : "";
  return {x: end.x, y: end.y, a, hit: !!(h || off), txt, from: {x, y, a}};
}

function apLostU(g, u) { return !!(u.dead || u.surr || u.wreck || (u.off && !u.off.esc && u.off.t >= g.turn)); }
function apBand(v, L) { let n = 0; L.forEach((x, i) => { if (v >= x) n = i + 1; }); return n; }
function apTP(g, sc) {
  if (apSA(g)) return [0, 1].map(s => ({w: sc.w < 0 ? 10 : sc.w === s ? 15 : 5, d: 0, s: 0, t: sc.w < 0 ? 10 : sc.w === s ? 15 : 5, dm: 0}));
  const kill = g.scn === 1 || g.scn === 6, dm = [0, 0];
  g.units.forEach(u => {
    if (u.side > 1) return;
    const c = apCost(u), out = u.dead || u.surr || u.wreck;
    dm[1 - u.side] += out ? c : u.dmg > apSt(u, "SP") / 2 ? Math.floor(c / 2) : 0;
  });
  const D = dm.map(v => apBand(v, kill ? [1, 21, 41, 61, 81, 101, 136, 176, 201, 226] : [1, 51, 101, 151, 201]));
  const F = g.units.find(u => u.flag), B = {2: [1, 10, 19, 28, 36], 3: [1, 11, 21, 31, 41], 4: [1, 9, 18, 25, 33], 7: [1, 3, 5, 7, 9], 8: [1, 2, 3, 4, 5], 9: [1, 4, 7, 10, 14], 10: [1, 2, 3, 4, 5]}[g.scn];
  const raw = s => {
    if (g.scn === 2) return (g.svp || [0, 0])[s];
    if (g.scn === 4) return g.units.reduce((t, u) => t + (u.side === s && !apLostU(g, u) && apSize(u) >= 3 && apIn(u) ? u.loot || 0 : 0), 0);
    if (g.scn === 10) return (sc.at || []).reduce((t, v) => t + v[s], 0);
    return sc.pts[s];
  };
  const S = [0, 1].map(s => {
    if (kill) return 0;
    if (g.scn !== 5) return apBand(raw(s), B);
    if (s === g.att) return !F ? 0 : F.dead || F.surr || F.wreck ? 5 : apBand(F.dmg, [1, 16, 31, 46, 71]);
    return F && F.off && F.off.esc ? Math.max(1, Math.min(5, 9 - F.off.t)) : 0;
  });
  return [0, 1].map(s => { const w = sc.w < 0 ? 10 : sc.w === s ? 15 : 5; return {w, d: D[s], s: S[s], t: w + D[s] + S[s], dm: dm[s]}; });
}
function apTPHtml(g, sc) {
  if (apSA(g)) return "";
  const T = apTP(g, sc), kill = g.scn === 1 || g.scn === 6, row = (n, i) => `<tr><th>${n}</th><td>${T[i].w}</td><td>${T[i].d}</td>${kill ? "" : `<td>${T[i].s}</td>`}<td><b>${T[i].t}</b></td></tr>`;
  return `<table class="ap-tp"><caption>Tournament points</caption><tr><th></th><th>Result</th><th>Damage</th>${kill ? "" : "<th>Scenario</th>"}<th>Total</th></tr>${row(esc(pcNar(g, "You")), 0)}${row(esc(pcNar(g, "AI")), 1)}</table>`;
}

function apOverHtml() {
  const g = AP.g, sc = apScore();
  return `<span class="sk-fwhy"><b>Game over.</b> ${esc(pcNar(g, sc.txt))}</span>${apTPHtml(g, sc)}<button class="tbtn" data-ap="newgame">↺ New game</button><button class="tbtn" data-ap="close">⏏ Exit</button>`;
}

function apScore() {
  const g = AP.g;
  if (apSA(g)) return apSA(g).score(g);
  if (g.scn === 10) return apFlagScore();
  if (g.scn === 2 || g.scn === 5 || g.scn === 7 || g.scn === 8) return apScnScore(g);
  if (g.scn === 3 || g.scn === 4 || g.scn === 9) {
    let pts = [0, 0];
    if (g.scn === 3) pts = (g.svp || [0, 0]).slice();
    else if (g.scn === 9) { pts = (g.svp || [0, 0]).slice(); g.units.forEach(u => { if (u.emis || (u.off && u.off.esc)) return; if (u.dead || u.surr || u.wreck || (u.off && u.off.t >= g.turn)) { const z = apSize(u); pts[1 - u.side] += apFl(u) ? 1 : z >= 4 ? 3 : z === 3 ? 2 : z === 2 ? 1 : 0; } }); }
    else g.units.forEach(u => {
      const lost = u.dead || u.surr || u.wreck || (u.off && u.off.t >= g.turn), z = apSize(u);
      if (lost) pts[1 - u.side] += apFl(u) ? 1 : z >= 4 ? 3 : z >= 2 ? 1 : 0;
      else if (z >= 3 && apIn(u)) pts[u.side] += u.loot || 0;
    });
    g.vp = pts.slice();
    if (g.gaveUp != null) return {pts, w: 1 - g.gaveUp, txt: g.gaveUp === 0 ? "You surrendered. The AI wins." : "The AI surrendered. You win!"};
    const w = pts[0] === pts[1] ? -1 : pts[0] > pts[1] ? 0 : 1;
    return {pts, w, txt: `You have ${pts[0]} VP, the AI ${pts[1]}. ${w < 0 ? "Draw." : w === 0 ? "You win!" : "The AI wins."}`};
  }
  const pts = [0, 0];
  const fl = [0, 0];
  g.units.forEach(u => {
    const c = apCost(u);
    fl[u.side] += c;
    const v = u.dead || u.surr || u.wreck ? c : (u.dmg > apSt(u, "SP") / 2 || (u.off && u.off.t >= g.turn)) ? c / 2 : 0;
    pts[1 - u.side] += v;
  });
  const diff = pts[0] - pts[1], need = Math.ceil(Math.max(fl[0], fl[1]) * 0.1);
  g.vp = pts.map(p => Math.round(p));
  if (g.gaveUp != null) return {pts, w: 1 - g.gaveUp, txt: g.gaveUp === 0 ? "You surrendered. The AI wins." : "The AI surrendered. You win!"};
  const w = Math.abs(diff) >= need ? (diff > 0 ? 0 : 1) : -1;
  return {pts, w, txt: `You scored ${Math.round(pts[0])} points, the AI ${Math.round(pts[1])}. ${w < 0 ? `Draw: nobody leads by ${need} points (10% of a fleet).` : w === 0 ? "You win!" : "The AI wins."}`};
}
function apCost(u) { return typeof arUnitCost === "function" ? arUnitCost(u.e || {cid: u.cid, fac: u.fac, ups: [], cap: 0, mag: 0, wiz: 0, crew: u.crew || 0}) : (apB(u) || {}).pts || 0; }

function apArcSvg(u, k, R, cls) {
  const ar = apArc(u, k, R);
  if (!ar.poly) return `<circle cx="${u.x.toFixed(2)}" cy="${u.y.toFixed(2)}" r="${R}" class="ap-arc ${cls || ""}"/>`;
  return `<polygon points="${ar.poly.map(p => p[0].toFixed(2) + "," + p[1].toFixed(2)).join(" ")}" class="ap-arc ${cls || ""}"/>`;
}
function apPreviewSvg() {
  const g = AP.g, A = g && g.act, u = A && apUnit(A.id);
  if (u && A.ph === "fdef") return apFlPreview(u);
  if (u && u.side === apMe() && ["fly", "fturn", "fhov"].includes(A.ph)) return apFlPreview(u);
  if (u && A.ph === "tack" && u.side === apMe()) return apTackDs(u).filter(t => t.ok).map(t => apShipSvg(u, t.p.x, t.p.y, t.p.a, "ghost")).join("");
  if (u && A.ph === "react" && A.rcur) {
    const e = apUnit(A.rcur.id), p = e && apPosns(e).find(q => q.k === A.rcur.k);
    return e && p ? apArcSvg(e, p.k, p.mr, "on") + `<line x1="${e.x.toFixed(2)}" y1="${e.y.toFixed(2)}" x2="${u.x.toFixed(2)}" y2="${u.y.toFixed(2)}" class="ap-shot"/><circle cx="${u.x.toFixed(2)}" cy="${u.y.toFixed(2)}" r="1.3" class="pc-hit"/>` : "";
  }
  if (!u || u.side !== apMe()) return "";
  const o = [];
  if (A.ph === "shoot" && A.sh) {
    apShotsC(u).forEach(s => {
      const on = A.sh.sel[s.k], v = apUnit(A.sh.tgt[s.k]);
      o.push(apArcSvg(u, s.k, s.mr, on ? "on" : ""));
      if (on && v) { const ar = apArc(u, s.k), m = ar.edge ? [(ar.edge[0][0] + ar.edge[1][0]) / 2, (ar.edge[0][1] + ar.edge[1][1]) / 2] : [u.x, u.y]; o.push(`<line x1="${m[0].toFixed(2)}" y1="${m[1].toFixed(2)}" x2="${v.x.toFixed(2)}" y2="${v.y.toFixed(2)}" class="ap-shot"/><circle cx="${v.x.toFixed(2)}" cy="${v.y.toFixed(2)}" r="1.3" class="pc-hit"/>`); }
    });
    return o.join("");
  }
  if (A.ph === "fasb") {
    const pv = apStepPreview(u), d = AP.fasb || 1, sp = apFwdPos(u.x, u.y, u.a, d);
    o.push(`<line x1="${u.x.toFixed(2)}" y1="${u.y.toFixed(2)}" x2="${pv.x.toFixed(2)}" y2="${pv.y.toFixed(2)}" class="ap-path${pv.hit ? " bad" : ""}"/>`);
    o.push(apShipSvg(u, pv.x, pv.y, pv.a, "ghost next"));
    o.push(apShipSvg(u, sp.x, sp.y, u.a, "ghost"));
    return o.join("");
  }
  if (A.ph === "step" || A.ph === "pre") {
    const pv = apStepPreview(u, A.ph === "pre" ? AP.turn : 0);
    if (A.ph === "pre" && AP.turn) o.push(apShipSvg(u, pv.from.x, pv.from.y, pv.from.a, "ghost"));
    o.push(`<line x1="${pv.from.x.toFixed(2)}" y1="${pv.from.y.toFixed(2)}" x2="${pv.x.toFixed(2)}" y2="${pv.y.toFixed(2)}" class="ap-path${pv.hit ? " bad" : ""}"/>`);
    o.push(apShipSvg(u, pv.x, pv.y, pv.a, "ghost" + (pv.hit ? " bad" : "")));
  }
  if (A.ph === "turn") {
    const mx = apTurnMax(u);
    [-mx, mx].forEach(d => { const p = apPivot(u, u.x, u.y, u.a, d); o.push(apShipSvg(u, p.x, p.y, p.a, "ghost lim")); });
    const p = apPivot(u, u.x, u.y, u.a, AP.turn || 0);
    if (!A.anch && A.i < A.n && !A.stop) {
      const save = [u.x, u.y, u.a]; u.x = p.x; u.y = p.y; u.a = p.a;
      const pv = apStepPreview(u);
      [u.x, u.y, u.a] = save;
      o.push(`<line x1="${p.x.toFixed(2)}" y1="${p.y.toFixed(2)}" x2="${pv.x.toFixed(2)}" y2="${pv.y.toFixed(2)}" class="ap-path next${pv.hit ? " bad" : ""}"/>`);
      o.push(apShipSvg(u, pv.x, pv.y, pv.a, "ghost next" + (pv.hit ? " bad" : "")));
    }
    o.push(apShipSvg(u, p.x, p.y, p.a, "ghost"));
  }
  if (A.ph === "sq") {
    o.push(`<circle cx="${u.x.toFixed(2)}" cy="${u.y.toFixed(2)}" r="${apSt(u, "M")}" class="ap-range"/>`);
    const q = AP.sqp;
    if (q) { o.push(`<line x1="${u.x.toFixed(2)}" y1="${u.y.toFixed(2)}" x2="${q.x.toFixed(2)}" y2="${q.y.toFixed(2)}" class="ap-path${q.why ? " bad" : ""}"/>`); o.push(apShipSvg(u, q.x, q.y, q.fa, "ghost" + (q.why ? " bad" : ""))); }
  }
  return o.join("");
}

const AP_WR = {H: 20, L: 14, C: 8, IDW: 22};
const AP_WDMG = {H: 2, L: 1, C: 3};
const AP_PNM = {bow: "Bow", stern: "Stern", port: "Port broadside", stbd: "Starboard broadside", all: "All-round"};

function apPosns(u) {
  const A = (apB(u) || {}).arcs || {}, cr = apCrippled(u), out = [];
  const parse = L => {
    const w = {};
    (L || []).forEach(s => { const m = String(s).match(/(\d+)\s*([A-Z]+)/); if (m && AP_WR[m[2]]) w[m[2]] = (w[m[2]] || 0) + +m[1]; });
    return w;
  };
  const W = {front: A.front && parse(A.front), rear: A.rear && parse(A.rear), broadside: A.broadside && parse(A.broadside), all: A.all && parse(A.all)};
  const add = k => { const t = ["H", "L", "C", "IDW"].find(q => Object.keys(W).some(x => W[x] && W[x][q])); if (!t) return; W[k] = W[k] || {}; W[k][t] = (W[k][t] || 0) + 1; };
  const sum = w => w ? Object.values(w).reduce((n, v) => n + v, 0) : 0;
  if (apRl(u, "Additional Weaponry (Broadside)")) add("broadside");
  if (apRl(u, "Additional Weaponry (Front / Rear)")) add(sum(W.rear) > sum(W.front) ? "rear" : "front");
  if (apRl(u, "Lightweight Weaponry") && W.broadside) { const t = ["C", "H", "IDW", "L"].find(q => W.broadside[q]); if (t && !--W.broadside[t]) delete W.broadside[t]; }
  if (cr || (u.nb === "tower" && AP.g.tf.cs < 5)) Object.values(W).forEach(w => { if (w) Object.keys(w).forEach(t => { w[t] = Math.ceil(w[t] / 2); }); });
  if (W.front) out.push({k: "bow", w: W.front});
  if (W.rear) out.push({k: "stern", w: W.rear});
  if (W.broadside) { out.push({k: "port", w: Object.assign({}, W.broadside)}); out.push({k: "stbd", w: W.broadside}); }
  if (apRl(u, "Enchanted Bolt Thrower")) { let b = out.find(p => p.k === "bow"); if (!b) { b = {k: "bow", w: {}}; out.unshift(b); } b.w.L = (b.w.L || 0) + 1; b.bolt = true; }
  if (apFt(u)) { W.all = W.all || {}; if (apRl(u, "Mangonel")) W.all.IDW = (W.all.IDW || 0) + 1; if (apRl(u, "Hand Cannons")) W.all.C = (W.all.C || 0) + 1; }
  if (W.all) out.push({k: "all", w: W.all, rb: apFt(u) ? 6 : 0});
  return out.filter(p => Object.keys(p.w).length).map(p => Object.assign(p, {mr: Math.max(...Object.keys(p.w).map(t => apWr(p, t)))}));
}

function apArc(u, k, R, x, y, a) {
  a = a == null ? u.a : a;
  const C = apCorners(u, x, y, a);
  R = R || 40;
  const ext = (p, d) => { const f = apFwd(d); return [p[0] + f[0] * R, p[1] + f[1] * R]; };
  if (k === "bow") return {poly: [C[0], C[1], ext(C[1], a + 30), ext(C[0], a - 30)], edge: [C[0], C[1]]};
  if (k === "stern") return {poly: [C[3], C[2], ext(C[2], a + 150), ext(C[3], a + 210)], edge: [C[3], C[2]]};
  if (k === "port") return {poly: [C[0], C[3], ext(C[3], a - 90), ext(C[0], a - 90)], edge: [C[0], C[3]]};
  if (k === "stbd") return {poly: [C[1], C[2], ext(C[2], a + 90), ext(C[1], a + 90)], edge: [C[1], C[2]]};
  return {poly: null, edge: null, base: C};
}

function apSamp(v) {
  const C = apCorners(v), out = [], nl = Math.max(2, Math.round(apLen(v) / 0.6)), nw = 2;
  for (let i = 0; i <= nl; i++) for (let j = 0; j <= nw; j++) {
    const s = i / nl, t = j / nw;
    out.push([C[0][0] + (C[3][0] - C[0][0]) * s + (C[1][0] - C[0][0]) * t, C[0][1] + (C[3][1] - C[0][1]) * s + (C[1][1] - C[0][1]) * t]);
  }
  return out;
}
function apPerim(v, st) {
  const C = apCorners(v), out = [];
  for (let i = 0; i < 4; i++) {
    const a = C[i], b = C[(i + 1) % 4], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (st || 0.15)));
    for (let k = 0; k < n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
  }
  return out;
}
function apBB(P) { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; P.forEach(p => { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }); return [x0, y0, x1, y1]; }
function apSegPoly(a, b, P, bb) {
  if (bb && (Math.max(a[0], b[0]) < bb[0] || Math.min(a[0], b[0]) > bb[2] || Math.max(a[1], b[1]) < bb[1] || Math.min(a[1], b[1]) > bb[3])) return false;
  if (apInPoly(a, P) || apInPoly(b, P)) return true;
  for (let i = 0; i < P.length; i++) if (apSegX(a, b, P[i], P[(i + 1) % P.length])) return true;
  return false;
}
function apBlk(u, v) {
  const g = AP.g, B = [];
  g.units.forEach(w => { if (w !== u && w !== v && apIn(w) && !apSq(w) && !apFl(w) && w.nb !== "ghost") { const P = apCorners(w); B.push({P, bb: apBB(P)}); } });
  g.ter.forEach((t, i) => { if (t.k !== "s" && !(apFt(u) && u.host === i) && !(apFt(v) && v.host === i)) B.push({P: t.poly, bb: apBB(t.poly)}); });
  return B;
}
function apClear(s, p, B) { return !B.some(b => apSegPoly(s, p, b.P, b.bb)); }

function apSight(u, k, v) {
  const ar = apArc(u, k), S = apSamp(v), B = apBlk(u, v);
  const src = ar.edge ? [0, 0.25, 0.5, 0.75, 1].map(t => [ar.edge[0][0] + (ar.edge[1][0] - ar.edge[0][0]) * t, ar.edge[0][1] + (ar.edge[1][1] - ar.edge[0][1]) * t]) : ar.base.concat([[u.x, u.y]]);
  let vis = 0;
  S.forEach(p => { if ((!ar.poly || apInPoly(p, ar.poly)) && src.some(s => apClear(s, p, B))) vis++; });
  if (!vis) return null;
  let d = Infinity;
  if (!ar.poly) d = apPolyD(apCorners(u), apCorners(v));
  else S.concat(apPerim(v)).forEach(p => { if (apInPoly(p, ar.poly)) d = Math.min(d, apSegD(p, ar.edge[0], ar.edge[1])); });
  const frac = vis / S.length;
  return {d, frac, part: frac <= 0.5};
}

function apLos(u, v) {
  const B = apBlk(u, v), a = apCorners(u).concat([[u.x, u.y]]), b = apCorners(v).concat([[v.x, v.y]]);
  return a.some(s => b.some(p => apClear(s, p, B)));
}

function apShots(u) {
  const g = AP.g, out = [];
  const fd = u.fd || {};
  apPosns(u).forEach(p => {
    if (fd[p.k]) return;
    const L = [];
    g.units.forEach(v => {
      if (v.side === u.side || !apIn(v) || v.wreck || apFl(v) || v.nb || v.capt) return;
      if (Math.hypot(v.x - u.x, v.y - u.y) > p.mr + 6) return;
      const s = apSight(u, p.k, v);
      if (s && !(v.fog === g.turn && s.d > 10)) L.push({v: v.id, d: s.d, part: s.part});
    });
    L.sort((a, b) => a.d - b.d);
    const al = [];
    for (const o of L) { al.push(o.v); const v = apUnit(o.v); if (!(apSq(v) || apFt(v) || v.surr || (v.grap || []).some(id => (apUnit(id) || {}).side === u.side))) break; }
    const list = (u.crew === 2 || apFt(u) || apRl(u, "Crow's Nest") ? L : L.filter(o => al.includes(o.v))).filter(o => o.d <= p.mr);
    if (list.length) out.push({k: p.k, w: p.w, mr: p.mr, rb: p.rb, list, al});
  });
  return out;
}
function apShotsC(u) {
  const A = AP.g.act, key = [u.id, u.x, u.y, u.a, JSON.stringify(u.fd || {}), AP.g.units.filter(apIn).map(v => v.id + v.x + v.y).join()].join("|");
  if (AP.shc && AP.shc.key === key) return AP.shc.S;
  const S = apShots(u);
  AP.shc = {key, S};
  return S;
}

function apShotMods(u, v, o, fb) {
  let m = 0;
  const why = [], add = (n, t) => { if (n) { m += n; why.push(`${n > 0 ? "+" : "−"}${Math.abs(n)} ${t}`); } };
  const A = AP.g.act;
  if (o.d <= 3) add(2, "point blank");
  if (u.crew === 2) add(1, "veteran"); else if (u.crew === 1) add(-1, "inexperienced");
  if ((!apSq(u) && u.sp === 0) || u.ground || (!apSq(v) && v.sp === 0) || v.ground) add(1, apFt(u) || apFt(v) ? "anchored (fortification)" : "anchored or aground");
  if (!apSq(u) && u.sp === 3) add(-1, "shooter at full speed");
  if (!apSq(v) && v.sp === 3) add(-1, "target at full speed");
  const sz = apSize(v);
  if (v.kr) { if (o.d <= 3) add(1, "kraken close up"); if (o.d > 10) add(-2, "kraken's thick hide over 10\""); }
  else add(sz === 1 ? -2 : sz === 2 ? -1 : sz >= 4 ? 1 : 0, ["", "tiny", "small", "", "large", "extra large"][sz] + " target");
  if (o.part) add(-1, "partly visible");
  if (fb) add(-2, "as she bears");
  if (A && A.id === u.id && A.evdAny) add(-1, "evaded this activation");
  if (u.hex === AP.g.turn) add(-1, "hexed");
  if (apHaunt(u)) add(-1, "ghost ship near");
  if (u.nb === "tower") apTowerMods(add);
  if (v.fog === AP.g.turn) add(-2, "mind fog");
  if (o.d > 8 && apRl(v, "Shroud")) add(-1, "shroud over 8\"");
  if (apRl(v, "Partially Submerged")) add(-1, "partially submerged");
  return {m, why};
}
function apIdw(u) { return apRl(u, "Accurate Ordnance") || apRl(u, "Hellmortar") ? -1 : -2; }
function apLong(u) { return apRl(u, "Elven Eyes") ? 0 : -1; }
function apNeed(m, t, d, u) { return 6 - m - (t === "IDW" ? apIdw(u) : d > 10 ? apLong(u) : 0); }
function apHitD(u, t, d) {
  const gh = apRl(u, "Spectral Fire"), f = apRl(u, "Fury of the Damned") ? 1 : 0;
  if (t === "IDW") return (apRl(u, "Hellfire and Brimstone") ? 5 : gh ? 2 : apRl(u, "Hellmortar") ? 4.47 : 3.5) + f + (apRl(u, "Balefire") ? 2 : 0);
  return (gh ? 2 : AP_WDMG[t] * (d <= 3 ? 2 : 1)) + f;
}
function apNeedTxt(p, m, d, sh) {
  const L = Object.keys(p.w).filter(t => apWr(p, t) >= d).map(t => [t, Math.max(2, apNeed(m, t, d, sh))]);
  const u = [...new Set(L.map(x => x[1]))];
  const f = n => n > 10 ? "no chance" : n + "+";
  return u.length === 1 ? f(u[0]) : L.map(x => `${x[0]} ${f(x[1])}`).join(", ");
}
function apDiceTxt(n) { return n + (n === 1 ? " die" : " dice"); }
function apPHit(need) { return need > 10 ? 0 : (11 - Math.max(2, need)) / 10; }
function apDice(p, d) { return Object.keys(p.w).filter(t => apWr(p, t) >= d).reduce((s, t) => s + p.w[t], 0); }

function apExpDmg(u, p, v, o, fb) {
  const M = apShotMods(u, v, o, fb);
  let e = 0;
  Object.keys(p.w).forEach(t => { if (apWr(p, t) < o.d) return; e += p.w[t] * apPHit(apNeed(M.m, t, o.d, u)) * apHitD(u, t, o.d); });
  return e;
}

function apRake(u, k, v) {
  if (k !== "port" && k !== "stbd" || apSq(v) || v.kr) return null;
  const ar = apArc(u, k), C = apCorners(v);
  if (!C.every(p => apInPoly(p, ar.poly))) return null;
  const f = apFwd(u.a), L = apLen(u) / 2 + 1e-6, sd = apRt(u.a), vf = apFwd(v.a);
  if (Math.abs(vf[0] * sd[0] + vf[1] * sd[1]) < Math.SQRT1_2) return null;
  const proj = p => (p[0] - u.x) * f[0] + (p[1] - u.y) * f[1];
  const mid = e => Math.hypot((e[0][0] + e[1][0]) / 2 - u.x, (e[0][1] + e[1][1]) / 2 - u.y);
  const bow = [C[0], C[1]], st = [C[3], C[2]], near = mid(bow) < mid(st) ? "bow" : "stern", e = near === "bow" ? bow : st;
  return e.every(p => Math.abs(proj(p)) <= L) ? near : null;
}

function apFire(u, k, v, o, fb, react) {
  const g = AP.g, p = apPosns(u).find(q => q.k === k);
  u.fd = u.fd || {}; u.fd[k] = true;
  if (fb) u.fbT = g.turn;
  if (react) u.fm = true;
  if (!p) return;
  g.kAtk = u.side;
  if (o.ch) { if (o.d <= 3 && apOnce(u, "Chain Shot")) { apUse(u, "Chain Shot"); apLog(g, `${u.lbl} loads chain shot.`, u.side); } else o.ch = false; }
  const M = apShotMods(u, v, o, fb), D = [];
  let bolt = p.bolt && !apSq(v), nfl = 0;
  ["H", "L", "C", "IDW"].forEach(t => {
    if (!p.w[t] || apWr(p, t) < o.d) return;
    const need = apNeed(M.m, t, o.d, u), fl = t === "C" && apRl(u, "Ariagful’s Flame");
    for (let i = 0; i < p.w[t]; i++) {
      let r = apRoll(10), rr = false;
      const bt = t === "L" && bolt;
      if (bt) bolt = false;
      if (fl && r === 1) { r = apRoll(10); rr = true; nfl++; }
      D.push({t, r, need, bt, rr, hit: r !== 1 && r >= need});
    }
  });
  if (nfl) apLog(g, `Ariagful's Flame: ${u.lbl} re-rolled ${nfl} one${nfl === 1 ? "" : "s"}.`, u.side);
  const extra = [o.d > 10 && apLong(u) && (p.w.H || p.w.L || p.w.C) ? "−1 over 10\" (not IDW)" : "", p.w.IDW ? `IDW −${-apIdw(u)}${apIdw(u) === -1 ? ` (${apRl(u, "Hellmortar") ? "Hellmortar" : "Accurate Ordnance"})` : ""}` : "", nfl ? `${nfl} one${nfl === 1 ? "" : "s"} re-rolled by Ariagful's Flame` : ""].filter(Boolean);
  AP.rq.push({pr: [u.id, v.id], lab: `${u.lbl} ${AP_PNM[k].toLowerCase()} at ${v.lbl}, ${o.d.toFixed(1)}": ${D.length} D10, hit ${apNeedTxt(p, M.m, o.d, u)}${M.why.concat(extra).length ? ` (${M.why.concat(extra).join(", ")})` : ""}`, dice: D.map(d => pcDie("d10", d.r, d.t, d.hit))});
  const miss = D.filter(d => !d.hit && !d.rr).length;
  if (miss && (apMG(u) || apLC(u))) {
    if (!apIsAI(u)) { g.act.rr = {sid: u.id, k, v: v.id, o, fb: !!fb, react: !!react, D}; return "wait"; }
    if (apMG(u) && miss >= Math.max(2, Math.ceil(D.length / 2)) && pcErrH("mg" + g.turn + u.id + k) > 0.15) apReroll(u, D, "mg", v);
    else if (apLC(u) && miss === D.length && D.length >= 4 && pcErrH("lc" + g.turn + u.id + k) > 0.15) apReroll(u, D, "lc", v);
  }
  apFireApply(u, k, v, o, fb, react, D);
}
function apReroll(u, D, how, v) {
  const L = D.filter(d => !d.rr && (how !== "mg" || !d.hit));
  L.forEach(d => { d.r = apRoll(10); d.hit = d.r !== 1 && d.r >= d.need; });
  const rn = how === "mg" ? apMG(u) : apLC(u);
  apUse(u, rn);
  AP.rq.push({pr: [u.id, v && v.id], lab: `${u.lbl} re-rolls ${how === "mg" ? `${L.length} miss${L.length === 1 ? "" : "es"} (${rn})` : `${L.length} dice (${rn})`}`, dice: L.map(d => pcDie("d10", d.r, d.t, d.hit))});
  apLog(AP.g, `${u.lbl} uses ${how === "mg" ? `its ${rn} to re-roll the misses` : `its ${rn} to re-roll every die`}.`, u.side);
}
function apFireApply(u, k, v, o, fb, react, D) {
  const g = AP.g, h = {H: 0, L: 0, C: 0, IDW: 0}, gh = apRl(u, "Spectral Fire"), de = apRl(u, "Dead-eye McHardy");
  let crits = 0, idwMiss = 0;
  D.forEach(d => { if (d.hit) { h[d.t]++; if (!apSq(v) && (d.bt || d.r === 10 || (d.r === 9 && (de || d.t === "IDW")))) crits++; } else if (d.t === "IDW") idwMiss++; });
  if (v.kr || apFt(v) || gh || apGh(v)) crits = 0;
  const pw = !react && (apActOf(u) || {}).ump;
  if (pw) { pw.h += h.L; pw.m += D.filter(d => d.t === "L").length - h.L; }
  const n = D.length, pb = o.d <= 3, rake = apRake(u, k, v), nd = h.H + h.L + h.C;
  const base = h.H * 2 + h.L * (pw ? 2 : 1) + h.C * 3;
  const mad = o.md && !pb && !gh && !fb && !react && nd && apOnce(u, "Madriga"), ext = [], sum = L => L.reduce((t, x) => t + x, 0);
  let dmg = base * (rake === "stern" ? 2 : 1) + (rake === "bow" ? nd : 0) + (pb ? base : mad ? base - D.filter(d => d.hit && d.bt).length : 0), fire = false;
  if (gh) { dmg = nd ? sum(apD3(nd, u, "ghostly hits: D3 each")) : 0; if (nd) ext.push("D3 a hit"); }
  else {
    if (pb && base) ext.push("point blank");
    if (mad) { apUse(u, "Madriga"); ext.push("Madriga, as if point blank"); }
    if (rake && nd) ext.push(rake === "bow" ? "bow rake" : "stern rake");
  }
  if (h.IDW) {
    const hb = apRl(u, "Hellfire and Brimstone");
    if (hb || gh) dmg += sum(apD3(h.IDW, u, hb ? "Hellfire and Brimstone: D3+3 each" : "ghostly hits: D3 each")) + (hb ? 3 * h.IDW : 0);
    else if (apRl(u, "Hellmortar")) for (let i = 0; i < h.IDW; i++) dmg += Math.max(...apD(2, 6, u, "Hellmortar: 2D6, keep the highest", "W"));
    else dmg += sum(apD(h.IDW, 6, u, `indirect hits: D6 damage each`, "W"));
    if (apRl(u, "Balefire")) { dmg += h.IDW; fire = true; ext.push("Balefire"); }
  }
  const nh = nd + h.IDW;
  if (nh && apRl(u, "Fury of the Damned")) { dmg += nh; ext.push("Fury of the Damned"); }
  if (pw && h.L) ext.push("magic powder");
  if (o.ch && nh) {
    dmg += nh; ext.push("chain shot");
    if (crits && !v.kr) { v.mloss = (v.mloss || 0) + 1; apLog(g, `Chain shot tears ${v.lbl}'s rigging: −1 Movement for the rest of the game.`, v.side); }
  }
  if (dmg > 0 && apHas(u, "Attrition")) { const P = apCorners(u), k2 = g.units.filter(w => w !== u && w.side === u.side && apActive(w) && apHas(w, "Attrition") && apPolyD(P, apCorners(w)) <= 6).length; if (k2) { dmg += k2; ext.push(`Attrition +${k2}`); } }
  apLog(g, `${u.lbl} fires its ${AP_PNM[k].toLowerCase()}${fb ? " as she bears" : ""} at ${v.lbl} ${v.nm}: ${apDiceTxt(n)}, ${nh} hit${nh === 1 ? "" : "s"}${crits ? `, ${crits} critical` : ""}${ext.length ? ` (${ext.join(", ")})` : ""}.`, u.side);
  const grp = apGd(v) ? apGrapGroup(v) : [v];
  if (grp.length > 1 && dmg > 0) { const per = Math.ceil(dmg / grp.length); apLog(g, `The damage is split between the ${grp.length} ships in the grapple: ${per} each.`, u.side); grp.forEach(w => apDamage(w, per, `${u.lbl} ${AP_PNM[k].toLowerCase()}, into the grapple`)); }
  else apDamage(v, dmg, `${u.lbl} ${AP_PNM[k].toLowerCase()}`);
  apFtWitch(u, v, dmg);
  if (fire && dmg > 0 && !v.dead && !v.wreck && !v.blaze) apIgnite(v);
  if (crits && !v.dead) {
    if (react) { g.pcrit = g.pcrit || []; g.pcrit.push({id: v.id, n: crits}); apLog(g, `${v.lbl}'s ${crits} critical hit${crits > 1 ? "s are" : " is"} applied at the end of its activation.`, v.side); }
    else for (let i = 0; i < crits && !v.dead; i++) apCritRoll(v);
    if (apHas(u, "Red Hot Shot")) for (let i = 0; i < crits && !v.dead && !v.kr; i++) {
      const r = apD(1, 6, u, "Red Hot Shot: 5+ sets the target ablaze", "W")[0];
      if (r >= 5) { const was = v.blaze; apIgnite(v); if (apHas(u, "Arhkblash Deelezo") && !v.dead && v.blaze) { v.blaze2 = true; if (was) apLog(g, `${v.lbl} gets a second blaze marker.`, v.side); } }
    }
  }
  for (let i = 0; i < idwMiss; i++) apDrift(u, v);
}
function apRRHtml() {
  const R = AP.g.act.rr, u = apUnit(R.sid), v = apUnit(R.v), miss = R.D.filter(d => !d.hit).length, free = R.D.filter(d => !d.hit && !d.rr).length;
  return `<span class="sk-fwhy">${esc(u.lbl)} ${AP_PNM[R.k].toLowerCase()} at ${esc(v.lbl)}: ${R.D.length - miss} hit${R.D.length - miss === 1 ? "" : "s"}, ${miss} miss${miss === 1 ? "" : "es"} (rolled ${R.D.map(d => d.r).join(", ")}). Use a once-per-game re-roll?</span>${apMG(u) ? `<button class="tbtn" data-ap="rrmg">🎯 ${apMG(u)}: re-roll ${free} miss${free === 1 ? "" : "es"}</button>` : ""}${apLC(u) ? `<button class="tbtn" data-ap="rrlc">🍀 ${apLC(u)}: re-roll ${R.D.filter(d => !d.rr).length} dice</button>` : ""}<button class="tbtn primary" data-ap="rrkeep">Keep the roll</button>`;
}
function apRRDone(how) {
  const g = AP.g, A = g.act, R = A.rr, u = apUnit(R.sid), v = apUnit(R.v);
  A.rr = null;
  if (how !== "keep") apReroll(u, R.D, how, v);
  apFireApply(u, R.k, v, R.o, R.fb, R.react, R.D);
  if (R.react) { const t = apUnit(A.id); apShow(() => apReactNext(t), `${u.lbl} fires as she bears`, `at ${v.lbl}`); return; }
  apShotNext(u);
}

function apCritRoll(v) {
  if (v.kr) return;
  const d = [apRoll(6), apRoll(6)], P = apCorners(v), ms = AP.g.units.find(w => w.side === 1 - v.side && apActive(w) && apHas(w, "Mage-sight") && apPolyD(P, apCorners(w)) <= 3);
  let s = d[0] + d[1];
  if (ms) {
    const val = x => x < 2 || x > 12 ? -1 : x <= 3 ? 7.5 : x <= 5 ? 5.5 : x <= 8 ? 3 : x <= 10 ? 5.5 : 10, b = [s, s - 1, s + 1].sort((p, q) => val(q) - val(p))[0];
    if (val(b) > val(s)) { apLog(AP.g, `${ms.lbl}'s Mage-sight shifts the critical hit roll from ${s} to ${b}.`, ms.side); s = b; }
  }
  AP.rq.push({pr: [null, v.id], lab: `${v.lbl} critical hit (2D6): 2-3 sails, 4-5 heavy, 6-8 light, 9-10 heavy, 11-12 crippling${s !== d[0] + d[1] ? ` (Mage-sight: counts as ${s})` : ""}`, dice: d.map(x => pcDie("d6", x, "W"))});
  apCrit(v, s);
}
function apCrit(v, s) {
  const g = AP.g;
  if (v.dead) return;
  const d6 = why => apD(1, 6, v, why, "W")[0];
  if (s <= 3) {
    apDamage(v, d6("sails or engines hit: D6+2") + 2, `critical ${s}: sails or engines`);
    if (v.dead) return;
    if (v.sp === 0 || v.ground) apDamage(v, apD3(1, v, "already stopped: +D3")[0], "critical: already stopped");
    else { v.sp--; apLog(g, `${v.lbl} drops to ${AP_SPEED[v.sp]} speed.`, v.side); }
  } else if (s <= 5 || (s >= 9 && s <= 10)) apDamage(v, d6("heavy structural damage: D6+2") + 2, `critical ${s}: heavy structural damage`);
  else if (s <= 8) apDamage(v, apD3(1, v, "light structural damage: D3+1")[0] + 1, `critical ${s}: light structural damage`);
  else { apDamage(v, d6("crippling damage: D6+4") + 4, `critical ${s}: crippling damage`); apIgnite(v); }
}
function apIgnite(v) {
  if (v.dead || v.kr) return;
  if (apGh(v)) { apLog(AP.g, `${v.lbl} is a ghost ship and cannot burn.`, v.side); return; }
  if (v.blaze) { apLog(AP.g, `${v.lbl} is already on fire.`, v.side); return; }
  v.blaze = true;
  apLog(AP.g, `${v.lbl} ${v.nm} catches fire.`, v.side);
  apDamage(v, apD3(1, v, "catches fire: D3")[0], "fire");
}

function apDrift(u, v) {
  const g = AP.g, d = apRoll(6), t = apRnd() * Math.PI * 2, L = d + 2;
  AP.rq.push({pr: [u.id, v.id], lab: `${u.lbl} indirect miss drifts D6+2`, res: `${d} + 2 = ${L}"`, dice: [pcDie("d6", d, "W")]});
  const x = v.x + Math.sin(t) * L, y = v.y - Math.cos(t) * L;
  const w = g.units.find(s => apIn(s) && !apFl(s) && apInPoly([x, y], apCorners(s)));
  if (!w) { apLog(g, `An indirect shot from ${u.lbl} drifts ${L}" into the sea.`, u.side); return; }
  if (w === v) { apLog(g, `An indirect shot from ${u.lbl} drifts but lands on ${v.lbl} again: a dud.`, u.side); return; }
  const r = apD(1, 6, w, "drifting indirect shot: D6", "W")[0];
  apLog(g, `An indirect shot from ${u.lbl} drifts ${L}" and lands on ${w.lbl}.`, u.side);
  apDamage(w, r, `drifting shot from ${u.lbl}`);
}

function apShootStart(u, fb) {
  const g = AP.g, A = g.act;
  if (!A) return;
  A.fb = !!fb;
  A.hoTo = null; A.nosh = false;
  if ((g.scn === 4 || g.scn === 20) && u.loot && !fb && !u.dead && !u.surr && !apGd(u)) {
    const to = apLootMate(u);
    if (to && apIsAI(u)) { if (apSize(u) <= 2) { apLootGive(u, to, "handed over instead of shooting"); apShotsDone(u); return; } }
    else if (to) A.hoTo = to.id;
  }
  if (A.hoTo && (u.dead || A.conc || (A.rep && !u.flag) || A.nosr || u.surr || apGd(u) || (!fb && A.evd) || !apShotsC(u).length)) { A.nosh = true; A.ph = "shoot"; A.sh = {sel: {}, tgt: {}}; apSave(); apRender(); return; }
  if (u.dead || A.conc || (A.rep && !u.flag) || A.nosr || u.surr || apGd(u) || (!fb && A.evd)) { if (!fb && A.evd && !u.dead && !A.conc && !A.rep && apPosns(u).length) apLog(g, `${u.lbl} rolled to evade in this step, so it cannot shoot at the end of it.`, u.side); apShotsDone(u); return; }
  AP.shc = null;
  const S = apShotsC(u);
  if (!S.length) { apShotsDone(u); return; }
  if (apIsAI(u)) { apAIShoot(u, S); return; }
  A.ph = "shoot";
  A.sh = {sel: {}, tgt: {}};
  S.forEach(s => { A.sh.sel[s.k] = true; A.sh.tgt[s.k] = s.list[0].v; });
  apSave(); apRender();
}

function apDoShots(u, picks) {
  const A = AP.g.act;
  A.pk = picks.slice();
  A.S = apShots(u);
  apShotNext(u);
}
function apNestMod(u) { return apRl(u, "Crow's Nest") && u.crew === 2 ? 2 : 0; }
function apShotNext(u) {
  const g = AP.g, A = g.act, S = A.S || apShots(u);
  while (A.pk && A.pk.length) {
    const pk = A.pk.shift();
    if (apShotOne(u, S, pk) === "wait") { apShow(() => { apSave(); apRender(); }, `${u.lbl} ${u.nm} fires${A.fb ? " as she bears" : ""}`, ""); return; }
  }
  A.pk = null; A.S = null;
  A.sh = null;
  apShow(() => apShotsDone(u), `${u.lbl} ${u.nm} fires${A.fb ? " as she bears" : ""}`, "");
}
function apShotOne(u, S, pk) {
  const g = AP.g, A = g.act;
  {
    const s = S.find(q => q.k === pk.k);
    if (!s) return;
    let o = s.list.find(q => q.v === pk.v) || s.list[0];
    if (!s.al.includes(o.v)) {
      if (!apSkill(u, apNestMod(u), `chooses its own target for the ${AP_PNM[s.k].toLowerCase()} (${apRl(u, "Crow's Nest") ? "Crow's Nest" : apFt(u) ? "fortification" : "veteran"})`)) {
        o = s.list.find(q => s.al.includes(q.v));
        if (!o) { u.fd = u.fd || {}; u.fd[s.k] = true; apLog(g, `${u.lbl} must shoot the closest ship with its ${AP_PNM[s.k].toLowerCase()}, which is out of range.`, u.side); return; }
      }
    }
    const v = apUnit(o.v);
    if (!v || !apIn(v)) return;
    if (pk.ch) o.ch = true;
    if (pk.md) o.md = true;
    if (apGd(v) && !apHulkOnly(u, v) && !apSkill(u, 0, `fires into the grapple around ${v.lbl}`, null, v)) { u.fd = u.fd || {}; u.fd[s.k] = true; apLog(g, `${u.lbl}'s ${AP_PNM[s.k].toLowerCase()} shot is wasted.`, u.side); return; }
    return apFire(u, s.k, v, o, A.fb, false);
  }
}

function apShotsDone(u) {
  const g = AP.g, A = g.act;
  if (!A) return;
  A.sh = null;
  AP.shc = null;
  if (A.fe) {
    if (!u.dead) { u.x = A.fe.x; u.y = A.fe.y; u.a = A.fe.a; }
    A.fe = null; A.fb = false;
    if (!u.dead && apOffCheck(u)) { A.ph = "done"; A.stop = true; }
    else A.ph = u.dead ? "done" : "turn";
    apAfterStep(u);
    return;
  }
  A.fb = false;
  if (u.dead) { A.ph = "done"; A.stop = true; }
  apReactStart(u);
}

function apReactStart(u) {
  const g = AP.g, A = g.act;
  if (!A.mv || u.dead || !apIn(u)) { A.mv = false; apAfterShoot(u); return; }
  A.mv = false;
  const rx = [];
  g.units.forEach(e => {
    if (e.side === u.side || !apActive(e) || e.act || e.skip === g.turn || apGd(e) || (A.evs || []).includes(e.id)) return;
    apPosns(e).forEach(p => {
      if ((p.k !== "port" && p.k !== "stbd") || (e.fd && e.fd[p.k])) return;
      if (Math.hypot(e.x - u.x, e.y - u.y) > p.mr + 6) return;
      const s = apSight(e, p.k, u);
      if (s && s.d <= p.mr) rx.push({id: e.id, k: p.k, d: s.d, part: s.part});
    });
  });
  A.rx = rx;
  apReactNext(u);
}

function apReactNext(u) {
  const g = AP.g, A = g.act;
  if (u.dead) A.rx = [];
  const r = A.rx && A.rx.shift();
  A.rcur = null;
  if (!r) { A.rx = null; if (u.kr) { g.act = null; apSave(); apNext(); } else apAfterShoot(u); return; }
  const e = apUnit(r.id);
  if (!e || !apActive(e) || (e.fd && e.fd[r.k])) { apReactNext(u); return; }
  if (apIsAI(e)) {
    const p = apPosns(e).find(q => q.k === r.k);
    if (p && apAIReact(e, p, u, r)) { apFire(e, r.k, u, r, true, true); apShow(() => apReactNext(u), `${e.lbl} fires as she bears`, `at ${u.lbl}`); }
    else apReactNext(u);
    return;
  }
  A.ph = "react"; A.rcur = r;
  apSave(); apRender();
}

function apNeedNerve(u) {
  if (!apCrippled(u)) return false;
  const P = apCorners(u);
  return AP.g.units.some(e => e.side !== u.side && !e.kr && apActive(e) && apSize(e) >= 3 && apPolyD(P, apCorners(e)) <= 10 && apLos(u, e));
}

function apFireTest(u, conc) {
  const g = AP.g, A = g.act;
  A.fire = true; A.conc = !!conc;
  const need = AP_SKILL[u.crew || 0], hm = u.hex === g.turn ? -1 : 0;
  const one = why => { const r = apRoll(6), ok = r !== 1 && r + (conc ? 2 : 0) + hm >= need; AP.rq.push({pr: [u.id], lab: `${u.lbl} ${why}: ${need}+ needed${conc ? " (+2 all hands)" : ""}${hm ? " (−1 hexed)" : ""}`, dice: [pcDie("d6", r, u.side ? "A" : "S", ok)]}); apLog(g, `${u.lbl} ${why}${conc ? " with all hands" : ""}: rolled ${r}${conc ? " +2" : ""}${hm ? " −1" : ""}, needed ${need}+, ${ok ? "passed" : "failed"}.`, u.side); return {r, ok}; };
  let {r, ok} = one("fights the fire");
  if (!ok && !apHas(u, "Mastery of Flame") && apLucky(u, `fights the fire: rolled ${r}, ${need}+ needed, failed.`, r === 1)) ({r, ok} = one("re-rolls the fire test (Lucky Crew)"));
  const both = apHas(u, "Mastery of Flame") && u.blaze2;
  if (both) apLog(g, `Mastery of Flame and the second blaze marker cancel out: no re-roll.`, u.side);
  if (!ok && !both && apHas(u, "Mastery of Flame")) ({r, ok} = one("re-rolls the fire test (Mastery of Flame)"));
  if (ok && !both && u.blaze2) { u.blaze2 = false; ({r, ok} = one("must re-roll: a second blaze marker")); }
  if (ok) { u.blaze = false; u.blaze2 = false; apLog(g, `${u.lbl} puts the fire out.`, u.side); }
  else if (r === 1 && !conc) {
    if (apFt(u)) apFtExplode(u); else apExplode(u);
  } else {
    const sz = apSize(u), d = sz <= 2 ? apD3(1, u, "fire damage: D3")[0] : sz === 3 ? apD(1, 6, u, "fire damage: D6", "W")[0] : apD(1, 10, u, "fire damage: D10", "W")[0];
    apDamage(u, d, "fire");
  }
  apShow(() => { if (u.dead) { A.ph = "done"; apAfterMove(u); } else apActStart(u); }, `${u.lbl} is on fire`, "");
}

function apCanRepair(u) { const A = AP.g.act; return !u.blaze && !apSq(u) && !apGd(u) && u.dmg > 0 && (u.flag || u.fbT !== AP.g.turn) && !(A && (A.rep || A.conc || A.nosr)); }
function apRepair(u) {
  const g = AP.g, A = g.act, r = apRoll(6), b = (u.crew === 2 ? 2 : 0) + (apSize(u) >= 4 ? 2 : 0) + (apHas(u, "Master Carpenter") ? 1 : 0), n = Math.min(u.dmg, r + b), was = apCrippled(u);
  A.rep = true;
  AP.rq.push({pr: [u.id], lab: `${u.lbl} repairs: D6${b ? ` +${b}` : ""}`, dice: [pcDie("d6", r, u.side ? "A" : "S", true)]});
  u.dmg -= n;
  apLog(g, `${u.lbl} makes repairs and removes ${n} damage (no shooting this activation). Damage ${u.dmg} of ${apSt(u, "SP")}.`, u.side);
  if (was && !apCrippled(u)) apLog(g, `${u.lbl} is no longer crippled.`, u.side);
}

function apFoeNear(u, d) { const P = apCorners(u); return AP.g.units.some(e => e.side !== u.side && apActive(e) && !apFl(e) && apPolyD(P, apCorners(e)) <= d); }
function apAIConc(u) { return !apFoeNear(u, 12); }
function apAIRepair(u) { return apCanRepair(u) && u.dmg >= apSt(u, "SP") * 0.3 && !apFoeNear(u, 14); }
function apAIReact(e, p, u, r) {
  const ok = apExpDmg(e, p, u, r, true) >= (u.kr ? 2.5 : 1.2);
  if (ok && r.d <= 3 && !u.kr && apOnce(e, "Chain Shot") && apDice(p, r.d) >= 4) r.ch = true;
  return ok;
}

function apAIShoot(u, S) {
  const A = AP.g.act, picks = [];
  S.forEach(s => {
    let best = null, bv = 0;
    const val = o => { const v = apUnit(o.v); return apExpDmg(u, s, v, o, A.fb) * apFtVal(v) * (v.surr ? 0.15 : 1) * ((v.grap || []).some(id => (apUnit(id) || {}).side === u.side) ? 0.2 : 1); };
    s.list.filter(o => s.al.includes(o.v)).forEach(o => { const e = val(o); if (e > bv) { bv = e; best = o; } });
    const near = bv, pt = Math.min(5, 7 - AP_SKILL[u.crew || 0] + apNestMod(u) + (u.hex === AP.g.turn ? -1 : 0)) / 6;
    s.list.filter(o => !s.al.includes(o.v)).forEach(o => { const e = pt * val(o) + (1 - pt) * near; if (e > bv + 0.2) { bv = e; best = o; } });
    const al = s.list.filter(o => s.al.includes(o.v)), g = AP.g, err = (SK_DIF[g.dif] || SK_DIF.n)[1];
    if (al.length > 1 && pcErrH(`${g.eSeed}|${g.turn}|${u.id}|${s.k}|shoot`) < err) best = al[Math.floor(pcErrH(`${g.eSeed}|${g.turn}|${u.id}|${s.k}|pick`) * al.length)];
    if (best) picks.push({k: s.k, v: best.v, d: best.d, n: apDice(s, best.d), L: best.d <= AP_WR.L ? s.w.L || 0 : 0});
  });
  const cs = apOnce(u, "Chain Shot") && picks.filter(p => p.d <= 3 && p.n >= 4 && !apUnit(p.v).surr && !apUnit(p.v).kr).sort((p, q) => q.n - p.n)[0];
  if (cs) cs.ch = true;
  const md = !A.fb && apOnce(u, "Madriga") && picks.filter(p => p.d > 3 && p.n >= 5 && !apUnit(p.v).surr).sort((p, q) => q.n - p.n)[0];
  if (md) md.md = true;
  if (!A.fb && apOnce(u, "Unstable Magic Powder") && !apCrippled(u) && picks.some(p => p.d <= 3 && p.L >= 3)) apPowder(u);
  if (!picks.length) { apShotsDone(u); return; }
  apDoShots(u, picks);
}

function apPowder(u) { apUse(u, "Unstable Magic Powder"); apActOf(u).ump = {h: 0, m: 0}; apLog(AP.g, `${u.lbl} loads Unstable Magic Powder: red dice do +1 damage for this activation.`, u.side); }
function apShootFloat(u) {
  const A = AP.g.act, S = A.nosh ? [] : apShotsC(u), to = A.hoTo && apUnit(A.hoTo);
  if (!A.sh) { A.sh = {sel: {}, tgt: {}}; S.forEach(s => { A.sh.sel[s.k] = true; A.sh.tgt[s.k] = s.list[0].v; }); }
  let nsel = 0;
  const rows = S.map(s => {
    const o = s.list.find(q => q.v === A.sh.tgt[s.k]) || s.list[0], v = apUnit(o.v), on = !!A.sh.sel[s.k];
    if (on) nsel++;
    const M = apShotMods(u, v, o, A.fb), n = apDice(s, o.d), test = !s.al.includes(o.v);
    return `<div class="ap-srow">${apOnce(u, "Enthral Scroll") && !A.fb ? `<button class="tbtn" data-ap="enth" data-k="${s.k}" title="Enthral Scroll instead of firing: skill test −1, pull the closest enemy in this arc 3&quot; closer">🔮 Enthral</button>` : ""}<button class="tbtn${on ? " on" : ""}" data-ap="shpos" data-k="${s.k}">${on ? "☑" : "☐"} ${AP_PNM[s.k]} → <b>${esc(v.lbl)}</b> ${o.d.toFixed(1)}" · ${apDiceTxt(n)} · hit ${apNeedTxt(s, M.m, o.d, u)}${o.part ? " · partly seen" : ""}${test ? " · skill test" : ""}</button>${s.list.length > 1 ? `<button class="tbtn" data-ap="shtgt" data-k="${s.k}" title="Other target">↻</button>` : ""}${o.d <= 3 && apOnce(u, "Chain Shot") ? `<button class="tbtn${A.sh.ch === s.k ? " on" : ""}" data-ap="shchain" data-k="${s.k}" title="Once per game, point blank: +1 damage a hit, a critical costs the target 1 Movement">${A.sh.ch === s.k ? "☑" : "☐"} ⛓<span class="ap-lg"> Chain shot</span></button>` : ""}${o.d > 3 && !A.fb && apOnce(u, "Madriga") ? `<button class="tbtn${A.sh.md === s.k ? " on" : ""}" data-ap="shmad" data-k="${s.k}" title="Madriga, once per game: this position does damage as if at point blank range">${A.sh.md === s.k ? "☑" : "☐"} 🎖<span class="ap-lg"> Madriga</span></button>` : ""}</div>`;
  }).join("");
  return `<span class="sk-fwhy">${A.fb ? "As she bears (−2). " : ""}${esc(u.lbl)}: ${S.length ? apFt(u) ? "all weapons fire at one target, skill test unless it is the closest" : "fire now or hold for a later step" : "hand over its loot instead of shooting?"}</span>${rows}${S.some(s => s.w.L) && apOnce(u, "Unstable Magic Powder") ? `<button class="tbtn${A.sh.ump ? " on" : ""}" data-ap="shump" title="Once per game, for this whole activation: red dice do +1 damage, but every miss with them does 1 damage to this ship, and more misses than hits sets it on fire">${A.sh.ump ? "☑" : "☐"} 💥 <span class="ap-lg">Unstable Magic </span>Powder</button>` : ""}${to ? `<button class="tbtn" data-ap="handover">💰 Hand ${u.loot} loot to ${esc(to.lbl)} (no shooting)</button>` : ""}${S.length ? `<button class="tbtn primary" data-ap="shfire" ${nsel ? "" : "disabled"}>🔥 Fire ${nsel}</button>` : ""}<button class="tbtn" data-ap="shhold">${S.length ? "Hold fire" : "Keep it"}</button>`;
}

function apKeel(u) {
  const g = AP.g, P = apCorners(u);
  apLog(g, `${u.lbl} ${u.nm}'s Crystal Keel of Retribution explodes!`, u.side);
  u.dead = g.turn || 1; u.blaze = false;
  apUngrap(u);
  if (u.lt && u.lt.length) apFlotDrop(u, u.x, u.y);
  g.units.filter(w => w !== u && apIn(w) && !apFl(w) && apPolyD(P, apCorners(w)) <= 4).forEach(w => apDamage(w, apD(1, 10, w, "Crystal Keel blast: D10+3", "W")[0] + 3, `Crystal Keel of ${u.lbl}`));
}
function apExplode(u) {
  const g = AP.g, P = apCorners(u);
  apLog(g, `${u.lbl} ${u.nm} explodes!`, u.side);
  u.dead = g.turn || 1; u.blaze = false;
  apUngrap(u);
  g.units.filter(w => w !== u && apIn(w) && !apFl(w) && apPolyD(P, apCorners(w)) <= 4).forEach(w => apDamage(w, apD(1, 10, w, "caught in the explosion: D10", "W")[0], `explosion of ${u.lbl}`));
}

function apGd(u) { return !!(u && u.grap && u.grap.length); }
function apUngrap(u, from) {
  (u.grap || []).slice().forEach(id => {
    if (from && id !== from) return;
    const v = apUnit(id);
    if (v && v.grap) v.grap = v.grap.filter(x => x !== u.id);
    u.grap = u.grap.filter(x => x !== id);
  });
}
function apGrapGroup(u, nh) {
  const out = [u], q = [u];
  while (q.length) { const x = q.shift(); if (nh && x.nb === "hulk") continue; (x.grap || []).forEach(id => { const v = apUnit(id); if (v && !out.includes(v) && apIn(v)) { out.push(v); q.push(v); } }); }
  return out;
}
function apCS(u) { if (u.ash || u.cs0) return 0; const c = apSt(u, "CS"); return apCrippled(u) || u.surr ? Math.ceil(c / 2) : c; }

function apInSquall(u) { return AP.g.ter.some(t => t.k === "q" && apCorners(u).every(p => apInPoly(p, t.poly))); }
function apGrapOpts(u) {
  const g = AP.g, A = g.act;
  if (u.ash || apSq(u) || apNs(u) || u.surr || u.wreck || u.dead || u.sp === 3 || apGd(u) || (A && (A.conc || A.dis || A.rep)) || !apIn(u)) return [];
  const P = apCorners(u), sq = apInSquall(u), R = sq ? 1 : 3, arm = apHas(u, "Grappling Arm");
  return g.units.filter(v => v.side !== u.side && (!v.kr || apNbGrap(v)) && apIn(v) && !v.wreck && !apSq(v) && !apNs(v) && (v.sp !== 3 || arm) && apPolyD(P, apCorners(v)) <= R && (sq || !apInSquall(v)));
}

function apGrapCheck(u) {
  const g = AP.g, A = g.act;
  const L = apGrapOpts(u);
  if (!L.length) { apAfterMove(u); return; }
  if (apIsAI(u)) { const v = apAIGrapple(u, L); if (v) apGrapple(u, v); else apAfterMove(u); return; }
  A.ph = "grapple";
  apSave(); apRender();
}

function apGrapple(u, v) {
  const g = AP.g, A = g.act;
  A.ph = "done";
  const GM = apGrapMod(u, v);
  const vic = apHas(u, "Vicious");
  if (!apSkill(u, GM.m, `tries to grapple ${v.lbl}${GM.t ? ` (${GM.t})` : ""}`, null, v, vic ? -1 : 0) && !(vic && apSkill(u, GM.m, `tries to grapple ${v.lbl} again (Vicious)`, null, v, -1))) { apLog(g, `${u.lbl} fails to grapple ${v.lbl}.`, u.side); apShow(() => apAfterMove(u), `${u.lbl} grapple`, ""); return; }
  u.grap = (u.grap || []).concat([v.id]); v.grap = (v.grap || []).concat([u.id]);
  u.gstart = u.gstart || g.turn * 100 + g.units.indexOf(u);
  [u, v].forEach(s => { if (!s.ground) s.sp = 0; });
  apLog(g, `${u.lbl} grapples ${v.lbl} ${v.nm}. Both ships stop dead.`, u.side);
  apAlign(u, v);
  [[u, v], [v, u]].forEach(([s, o]) => { if (apHas(s, "Swivel Guns") && !o.nb && !o.dead && !s.dead && apSkill(s, 0, "fires its swivel guns", null, o)) apDamage(o, 4, `swivel guns of ${s.lbl}`, true); });
  if (v.nb === "prize") { apPrizeGrap(u, v); apShow(() => apAfterMove(u), `${u.lbl} and the abandoned ship`, ""); return; }
  if (!u.dead && !v.dead && !u.wreck && !v.wreck) apBoard(u, v);
  apShow(() => apAfterMove(u), `${u.lbl} boards ${v.lbl}`, "");
}

function apAlign(a, d) {
  const g = AP.g;
  let m = apSize(a) < apSize(d) ? a : d, f = m === a ? d : a;
  if ((d.grap || []).some(id => id !== a.id)) { m = a; f = d; }
  if (m.ground || m.nb) { const t = m; m = f; f = t; }
  if (m.ground || m.nb) return;
  const cands = [], W = (apWid(f) + apWid(m)) / 2 + 0.03, Lc = (apLen(f) + apLen(m)) / 2 + 0.03, r = apRt(f.a), fw = apFwd(f.a);
  [1, -1].forEach(s => [f.a, f.a + 180].forEach(h => cands.push({x: f.x + r[0] * W * s, y: f.y + r[1] * W * s, a: (h + 360) % 360, end: 0})));
  [1, -1].forEach(s => [f.a, f.a + 180].forEach(h => cands.push({x: f.x + fw[0] * Lc * s, y: f.y + fw[1] * Lc * s, a: (h + 360) % 360, end: 1})));
  const others = g.units.filter(w => w !== m && w !== f && apIn(w));
  let best = null;
  cands.forEach(c => {
    const P = apCorners(m, c.x, c.y, c.a);
    if (apOffTable(P) || others.some(w => apOverlap(P, apCorners(w))) || g.ter.some(t => apSolid(t) && apOverlap(P, t.poly))) return;
    const fwdm = apFwd(m.a), dx = c.x - m.x, dy = c.y - m.y, back = Math.max(0, -(dx * fwdm[0] + dy * fwdm[1]));
    const dh = Math.abs(((c.a - m.a) % 360 + 540) % 360 - 180);
    const sc = Math.hypot(dx, dy) + back * 0.5 + dh * 0.02 + c.end * 6;
    if (!best || sc < best.sc) best = Object.assign({sc}, c);
  });
  if (!best) { apLog(g, `There is no room to line ${m.lbl} up with ${f.lbl}; they fight where they are.`, m.side); return; }
  m.x = best.x; m.y = best.y; m.a = best.a;
  apLog(g, `${m.lbl} is pulled alongside ${f.lbl}.`, m.side);
}

function apBoard(u, v, nu) {
  const g = AP.g;
  const grp = apGrapGroup(u, true), sides = [0, 1].map(s => grp.filter(w => w.side === s));
  let plus = -1;
  if (sides[0].length !== sides[1].length) {
    const cs = sides.map(L => L.filter(w => !w.surr).reduce((t, w) => t + apCS(w), 0));
    if (cs[0] !== cs[1]) plus = cs[0] > cs[1] ? 0 : 1;
  }
  if (v.nb) { const F = (v.grap || []).map(apUnit).filter(w => w && w.side === u.side && apActive(w)); plus = F.length > 1 && F.reduce((t, w) => t + apCS(w), 0) > apCS(v) ? u.side : -1; }
  const no0 = [u, v].filter(w => !w.nb && apCS(w) === 0);
  const curse = {};
  [[u, v], [v, u]].forEach(([s, o]) => {
    if (o.nb || s.nb || no0.includes(s) || !apHas(o, "Curse of Undeath")) return;
    let ok = apSkill(s, 0, `faces the undead of ${o.lbl} (Curse of Undeath)`, null, o, apHas(o, "Terror") ? -1 : 0);
    if (ok && apHas(o, "Terror")) ok = apSkill(s, 0, `must re-roll (Terror)`, null, o, -1);
    if (!ok) curse[s.id] = 1;
  });
  const hits = {};
  const roll = (s, o, nn) => {
    if (no0.includes(s)) return 0;
    const six = no0.includes(o);
    const n = nn != null ? nn : apCS(s), m = (s.surr ? -1 : 0) - (curse[s.id] || 0) + (plus === s.side ? 1 : 0) + (s.hex === g.turn ? -1 : 0) + (apHaunt(s) ? -1 : 0), cb = apHas(s, "Brew of Strength") || apHas(s, "Privateer") ? 9 : 10, og = apHas(s, "Ogre Mercenaries");
    const go = (n, og, why) => {
      const R = [];
      for (let i = 0; i < n; i++) R.push(apRoll(10));
      const H = R.filter(r => r + m >= 6);
      AP.rq.push({pr: [u.id, v.id], lab: `${s.lbl} ${why}: ${n} D10 (${nn != null ? "its share of the Crew Strength" : "Crew Strength"}${apCrippled(s) || s.surr ? ", halved" : ""}), 6+ = ${six ? "6 damage (no crew aboard)" : `2 damage, ${cb === 9 ? "9-10" : "10"} = 4${og ? ", last die (Ogre) = 4 on any hit" : ""}`}${m ? ` (${m > 0 ? "+" : ""}${m})` : ""}`, dice: R.map(r => pcDie("d10", r, s.side ? "A" : "S", r + m >= 6))});
      return {h: H.length, d: R.reduce((t, r, i) => t + (r + m < 6 ? 0 : six ? 6 : r >= cb || (og && i === n - 1) ? 4 : 2), 0), R};
    };
    let x = go(n, og, "boarding");
    if (n && x.h * 2 < n && apLucky(s, `boarding ${esc(o.lbl)}: rolled ${x.R.join(", ")}, ${x.h} hit${x.h === 1 ? "" : "s"} for ${x.d} damage.`, x.h === 0 && n >= 4)) x = go(n, og, "boarding, Lucky Crew re-roll");
    hits[s.id] = x.h;
    extra[s.id] = () => go(3, false, "Ice Kin Assault, 3 more attacks").d;
    return x.d;
  };
  const extra = {};
  let du = roll(u, v, nu), dv = roll(v, u);
  [[u, v], [v, u]].forEach(([s, o]) => { if (s.nb || !apHas(s, "Ice Naiad Ensnarers") || !hits[s.id]) return; const was = s === u ? dv : du, now = Math.max(0, was - hits[s.id]); if (s === u) dv = now; else du = now; if (was !== now) apLog(g, `${s.lbl}'s Ice Naiads cut the damage it takes by ${was - now}.`, s.side); });
  if (du !== dv) { const w = du > dv ? u : v; if (!w.nb && apHas(w, "Ice Kin Assault") && extra[w.id]) { const x = extra[w.id](); if (w === u) du += x; else dv += x; apLog(g, `${w.lbl}'s Ice Kin Berserkers fight on for ${x} more damage.`, w.side); } }
  apLog(g, `Boarding action: ${u.lbl} deals ${du} damage, ${v.lbl} deals ${dv}.`, u.side);
  if (apSA(g) && apSA(g).fought) apSA(g).fought(u, v, du, dv);
  g.kAtk = u.side;
  apDamage(v, du, `boarded by ${u.lbl}`, true);
  apDamage(u, dv, `boarding ${v.lbl}`, true);
  if (du !== dv) {
    const lo = du > dv ? v : u, wi = lo === u ? v : u;
    if (apHas(wi, "Fire-oil") && !lo.dead && !lo.wreck) { apLog(g, `${wi.lbl}'s fire-oil sets ${lo.lbl} alight.`, wi.side); apIgnite(lo); }
    if (!lo.wreck && !lo.dead && !lo.surr && (apCrippled(lo) || no0.includes(lo))) {
      const nm = no0.includes(lo) ? -2 : -1, hs = lo.flag || apHas(lo, "Headstrong");
      if (!apSkill(lo, nm, "loses the boarding action: nerve test", null, null, hs ? -1 : 1) && !(hs && apSkill(lo, nm, "re-rolls the nerve test", null, null, -1))) { lo.surr = true; apLog(g, `${lo.lbl} ${lo.nm} surrenders.`, lo.side); }
    }
  }
  [[u, v], [v, u]].forEach(([s, o]) => { if ((s.wreck || s.surr) && s.loot && apActive(o)) apLootGive(s, o, "captured in the boarding action"); if ((s.wreck || s.surr) && s.lt && s.lt.length && apActive(o)) apFlotGive(s, o, "captured in the boarding action"); });
  if (apSA(g) && apSA(g).board) apSA(g).board(u, v, du, dv);
}

function apSplList(u) { return (u.grap || []).map(apUnit).filter(v => v && !v.surr && !v.wreck && (!v.nb || v.nb === "hulk")); }
function apSplOf(u) {
  const A = AP.g.act, L = apSplList(u), n = apCS(u), S = {};
  let left = n;
  L.forEach((v, i) => { const q = A.spl && A.spl[v.id] != null ? Math.min(left, A.spl[v.id]) : i === L.length - 1 ? left : Math.min(left, Math.ceil(n / L.length)); S[v.id] = q; left -= q; });
  if (left > 0 && L.length) S[L[0].id] += left;
  return S;
}
function apSplSet(u, id) {
  const A = AP.g.act, S = apSplOf(u), o = Object.keys(S).filter(k => k !== id && S[k] > 0).sort((p, q) => S[q] - S[p])[0];
  if (o && S[id] != null) { S[o]--; S[id]++; }
  A.spl = S;
}
function apSplHtml(u) {
  const L = apSplList(u);
  if (L.length < 2 || apCS(u) < 2) return "";
  const S = apSplOf(u);
  return `<div class="ap-srow">${L.map(v => `<button class="tbtn" data-ap="spl" data-v="${v.id}" title="Move one die to this enemy">+1 ${esc(v.lbl)} <b>${S[v.id]}</b></button>`).join("")}<button class="tbtn" data-ap="splgo">⚔ Split the dice</button></div>`;
}
function apRepel(u, vid, spl) {
  const g = AP.g, A = g.act, v = apUnit(vid) || apUnit((u.grap || [])[0]);
  A.ph = "done"; A.stop = true;
  if (!v) { apAfterMove(u); return; }
  if (v.nb === "prize") { apPrizeSearch(u, 0); apShow(() => apAfterMove(u), `${u.lbl} searches the abandoned ship`, ""); return; }
  const two = spl ? Object.keys(spl).filter(id => spl[id] > 0 && apUnit(id)) : [];
  if (two.length > 1) {
    apLog(g, `${u.lbl} splits its crew: ${two.map(id => `${spl[id]} against ${apUnit(id).lbl}`).join(", ")}.`, u.side);
    two.forEach(id => { const w = apUnit(id); if (!u.dead && !u.wreck && !u.surr && (u.grap || []).includes(id)) apBoard(u, w, spl[id]); });
    apShow(() => apAfterMove(u), `${u.lbl} boarding action`, "");
    return;
  }
  const v1 = two.length ? apUnit(two[0]) : v;
  apLog(g, `${u.lbl} fights on against ${v1.lbl}.`, u.side);
  apBoard(u, v1);
  apShow(() => apAfterMove(u), `${u.lbl} boarding action`, "");
}

function apEnsn(u) { return (u.grap || []).some(id => { const v = apUnit(id); return v && apActive(v) && apHas(v, "Ensnared"); }); }
function apDisMod(u) { return (apCrippled(u) ? -1 : 0) + (apHas(u, "Boarding Axes") ? 1 : 0) - (apEnsn(u) ? 2 : 0); }
function apDisStay(u) {
  const g = AP.g, A = g.act;
  for (const k of [0, 180, 90, 270]) {
    const p = apFwdPos(u.x, u.y, u.a + k, 0.15), P = apCorners(u, p.x, p.y, u.a);
    if (!apOffTable(P) && !apHitAt(u, p.x, p.y, u.a).some(h => h.k !== "sand" && h.k !== "shore")) { u.x = p.x; u.y = p.y; break; }
  }
  A.disO = false; u.sp = 0; A.n = 0; A.stop = true; A.mv = false;
  apLog(g, `${u.lbl} breaks free but stays where it is, anchored.`, u.side);
  apShootStart(u, false);
}
function apDisengage(u) {
  const g = AP.g, A = g.act, L = (u.grap || []).map(apUnit).filter(Boolean);
  const live = L.filter(v => !v.surr);
  const ok = !live.length || apSkill(u, apDisMod(u), `tries to disengage${apHas(u, "Boarding Axes") ? " (boarding axes)" : ""}${apEnsn(u) ? " (ensnared)" : ""}`);
  if (!ok) { apLog(g, `${u.lbl} cannot break free and repels boarders instead.`, u.side); A.dis = true; const v = live[0]; A.ph = "done"; A.stop = true; apBoard(u, v); apShow(() => apAfterMove(u), `${u.lbl} boarding action`, ""); return; }
  apUngrap(u);
  A.dis = true;
  if (live.length) A.nosr = true;
  apLog(g, `${u.lbl} breaks free${live.length ? "; it cannot shoot or repair this activation" : ""}.`, u.side);
  if (u.ground || apSq(u)) { A.ph = "done"; apShow(() => apAfterMove(u), `${u.lbl} disengages`, ""); return; }
  u.sp = 1; A.n = 1; A.i = 0; A.anch = false; A.ph = "step"; A.disO = true;
  A.plan = {sp: 1, tr: []};
  apShow(() => { if (apIsAI(u)) { A.plan = apAIPlanDis(u); if (A.plan.s < -150) apDisStay(u); else apAIGoLater(u); } else { apSave(); apRender(); } }, `${u.lbl} disengages`, "");
}

function apAIPlanDis(u) {
  const mx = apTurnMax(u);
  let best = {sp: 1, tr: [0], s: -Infinity};
  [-mx, -mx / 2, 0, mx / 2, mx].forEach(t => { const r = apSimPlan(u, 1, [t]); const s = apPosScore(u, r.x, r.y, r.a) - r.bad; if (s > best.s) best = {sp: 1, tr: [t], s}; });
  return best;
}

function apAIGrapple(u, L) {
  const g = AP.g;
  if (g.act && g.act.out) return null;
  if (pcErrH(`${g.eSeed}|${g.turn}|${u.id}|grap`) < (SK_DIF[g.dif] || SK_DIF.n)[1]) return null;
  if (apSA(g) && apSA(g).grapAI) { const w = apSA(g).grapAI(u, L); if (w !== undefined) return w; }
  let best = null, bv = 0;
  L.forEach(v => { if (v.surr || v.nb) return; const d = apCS(u) - apCS(v) + (apCrippled(v) ? 1 : 0); if (d >= 2 && d > bv) { bv = d; best = v; } });
  return best;
}
function apAIGrapChoice(u) {
  const L = (u.grap || []).map(apUnit).filter(Boolean), live = L.filter(v => !v.surr);
  if (apSA() && apSA().choice) { const w = apSA().choice(u, L, live); if (w) return w; }
  if (!live.length) return {dis: true};
  const v = live.slice().sort((p, q) => apCS(p) - apCS(q))[0];
  if (apCS(u) + 1 < apCS(v)) return {dis: true};
  const n = apCS(u), w = live.filter(q => q !== v && (!q.nb || q.nb === "hulk")).sort((p, q) => (apSt(p, "SP") - p.dmg) - (apSt(q, "SP") - q.dmg))[0];
  if (w && !v.nb) { const fin = Math.ceil((apSt(v, "SP") - v.dmg) / 1.1) + 1; if (fin <= n - 2) return {dis: false, v: v.id, spl: {[v.id]: fin, [w.id]: n - fin}}; }
  return {dis: false, v: v.id};
}

function apEstHit(m, t, d, u) { return apPHit(apNeed(m, t, d, u)); }
function apEstShot(u, p, e, d, sp, fb) {
  let m = 0;
  if (d <= 3) m += 2;
  if (u.crew === 2) m++; else if (u.crew === 1) m--;
  if (sp === 0 || (!apSq(e) && e.sp === 0) || e.ground) m++;
  if (!apSq(u) && sp === 3) m--;
  if (!apSq(e) && e.sp === 3) m--;
  const z = apSize(e); m += z === 1 ? -2 : z === 2 ? -1 : z >= 4 ? 1 : 0;
  if (fb) m -= 2;
  if (d > 8 && apRl(e, "Shroud")) m--;
  if (apRl(e, "Partially Submerged")) m--;
  let v = 0;
  Object.keys(p.w).forEach(t => { if (apWr(p, t) < d) return; v += p.w[t] * apEstHit(m, t, d, u) * apHitD(u, t, d); });
  return v;
}
function apInArcAt(u, k, R, x, y, a, px, py) {
  const ar = apArc(u, k, R, x, y, a);
  return !ar.poly || apInPoly([px, py], ar.poly);
}
function apFireEst(u, x, y, a, sp, fe) {
  const g = AP.g, P = apPosns(u), fd = u.fd || {};
  const foes = g.units.filter(e => e.side !== u.side && apActive(e) && !apFl(e) && !e.capt);
  P.forEach(p => {
    if (fd[p.k]) return;
    let best = 0;
    foes.forEach(e => {
      const d = Math.max(0, Math.hypot(e.x - x, e.y - y) - apLen(e) / 4 - apWid(u) / 2);
      if (d > p.mr || !apInArcAt(u, p.k, p.mr + 3, x, y, a, e.x, e.y)) return;
      const v = apEstShot(u, p, e, d, sp, false) * (apSq(e) ? 0.6 : 1);
      if (v > best) best = v;
    });
    if (best > (fe[p.k] || 0)) fe[p.k] = best;
  });
}
function apThreat(u, x, y, a) {
  const g = AP.g;
  let t = 0;
  g.units.forEach(e => {
    if (e.side === u.side || !apActive(e) || apGd(e)) return;
    apPosns(e).forEach(p => {
      const d = Math.max(0, Math.hypot(e.x - x, e.y - y) - apLen(u) / 4 - apWid(e) / 2);
      if (d > p.mr || !apInArcAt(e, p.k, p.mr + 3, e.x, e.y, e.a, x, y)) return;
      t += apEstShot(e, p, u, d, e.sp, false);
    });
  });
  return t;
}
function apNerveRisk(u, x, y) { return AP.g.units.some(e => e.side !== u.side && apActive(e) && apSize(e) >= 3 && Math.hypot(e.x - x, e.y - y) < 11); }

function apWindAtt(u, a) { const rb = Math.abs(((AP.g.wind * 45 - (a == null ? u.a : a)) % 360 + 540) % 360 - 180); return rb <= 30 ? 0 : rb >= 150 ? 3 : 2; }
function apForceSp(u, cap, why, wind) {
  const g = AP.g, A = g.act, lv = u.sp - cap;
  if (lv <= 0) return;
  u.sp = cap;
  apLog(g, `${u.lbl} drops to ${AP_SPEED[cap]} speed (${why}).`, u.side);
  if (wind) { A.lock = true; if (lv >= 2) apDamage(u, apD(1, 6, u, "forced down two speeds: sails or engines D6+2", "W")[0] + 2, "sails or engines strained by the wind"); }
}
function apCaps(u) {
  const g = AP.g, A = g.act;
  let cap = 3;
  if (g.fw && !apSq(u)) {
    const w = apWindAtt(u);
    if (w === 0 && !apOars(u) && u.sp > 0) return "tack";
    const c = apOars(u) ? Math.max(2, w) : w;
    if (c < 3) { cap = c; apForceSp(u, c, c === 0 ? "head into the wind" : "the wind is on her side", true); }
  }
  const more = [];
  if (cap > 2 && g.ter.some(t => t.k === "q" && apOverlap(apCorners(u), t.poly))) more.push("she starts in a squall");
  if (cap > 2 && g.scn === 3 && apVortD(u) <= 8) more.push("she starts within 8\" of the vortex");
  if (more.length) { cap = 2; apForceSp(u, 2, more[0], false); }
  A.cap = cap;
  return "";
}
function apTackDs(u) {
  const g = AP.g, rb = ((g.wind * 45 - u.a) % 360 + 540) % 360 - 180;
  return (rb >= 0 ? [-(31 - rb), rb + 31] : [rb - 31, 31 + rb]).map((d, i) => { const p = apPivot(u, u.x, u.y, u.a, d); return {d, p, side: i ? "starboard" : "port", ok: !apHitAt(u, p.x, p.y, p.a).some(h => h.k !== "sand") && !apOffTable(apCorners(u, p.x, p.y, p.a))}; });
}
function apTackAI(u) { return apTackDs(u).filter(t => t.ok).map(t => Object.assign(t, {s: apPosScore(u, t.p.x, t.p.y, t.p.a)})).sort((p, q) => q.s - p.s)[0]; }
function apTack(u, tryIt, side) {
  const g = AP.g, A = g.act, rb = ((g.wind * 45 - u.a) % 360 + 540) % 360 - 180;
  if (tryIt && apSkill(u, 0, "tries to tack")) {
    const T = apTackDs(u), pick = side ? T.find(t => t.ok && t.side === side) || T.find(t => t.ok) : apTackAI(u);
    const d = pick ? pick.d : null;
    if (d != null) {
      const p = apPivot(u, u.x, u.y, u.a, d); u.x = p.x; u.y = p.y; u.a = p.a;
      apLog(g, `${u.lbl} tacks ${Math.abs(Math.round(d))}° to ${d > 0 ? "starboard" : "port"}, out of the wind.`, u.side);
      A.cap = 2;
      if (u.sp > 2) apForceSp(u, 2, "the wind is on her side", true);
      A.ph = "start";
      apShow(() => apActStart(u), `${u.lbl} tacks`, "");
      return;
    }
    apLog(g, `${u.lbl} has no room to turn out of the wind.`, u.side);
  }
  const lv = u.sp;
  apLog(g, `${u.lbl} makes one move step into the wind and anchors.`, u.side);
  if (lv >= 2) apDamage(u, apD(1, 6, u, "forced down two speeds: sails or engines D6+2", "W")[0] + 2, "sails or engines strained by the wind");
  u.sp = 0; A.lock = true; A.cap = 0; A.n = 1; A.i = 0; A.anch = false; A.ph = "step";
  const mx = apTurnMax(u);
  A.plan = {sp: 0, tr: [rb >= 0 ? -mx : mx]};
  apShow(() => { if (u.dead) { A.ph = "done"; apAfterMove(u); return; } if (apIsAI(u) || A.conc) apAIGoLater(u); else { apSave(); apRender(); } }, `${u.lbl} heads into the wind`, "");
}

function apVort() { return AP.g.ter.find(t => t.k === "v"); }
function apVortD(u, x, y, a) { const V = apVort(); return V ? apPolyD(apCorners(u, x, y, a), V.poly) : 99; }
function apIsles() { return AP.g.ter.filter(t => t.k === "i" && (AP.g.scn !== 20 || (t.f[1] === 24 && t.f[2] === 24))); }

function apSquallMove() {
  const g = AP.g;
  g.ter.filter(t => t.k === "q").forEach((t, n) => {
    let ang, dist;
    if (t.edge) {
      const d = apRoll(10); dist = d + 8; ang = Math.atan2(AP_W / 2 - t.f[1], -(AP_H / 2 - t.f[2]));
      AP.rq.push({lab: `Squall ${n + 1} drifts back from the edge towards the centre (D10+8)`, res: `${d} + 8 = ${dist}"`, dice: [pcDie("d10", d, "W")]});
      t.edge = false;
    } else {
      const rr = [apRoll(10)];
      while (rr[rr.length - 1] >= 9 && rr.length < 12) rr.push(apRoll(10));
      const r = rr[rr.length - 1], d6 = apRoll(6);
      dist = d6 + 2; ang = (r - 1) * Math.PI / 4;
      AP.rq.push({lab: `Squall ${n + 1} direction (D10: 1 north, clockwise, 9-10 re-rolled)`, res: `Drifts ${AP_WIND[r - 1]}`, dice: rr.map(v => pcDie("d10", v, "W"))}, {lab: `Squall ${n + 1} distance (D6+2)`, res: `${d6} + 2 = ${dist}"`, dice: [pcDie("d6", d6, "W")]});
    }
    const dx = Math.sin(ang), dy = -Math.cos(ang);
    let m = 0;
    while (m < dist - 1e-6) {
      const st = Math.min(0.1, dist - m), f = [t.f[0], t.f[1] + dx * st, t.f[2] + dy * st, t.f[3]], P = apTerPoly(f), b = apBB(P);
      if (b[0] < 0 || b[1] < 0 || b[2] > AP_W || b[3] > AP_H) { t.edge = true; break; }
      t.f = f; t.poly = P; m += st;
    }
    t.bb = null;
    apLog(g, `Squall ${n + 1} drifts ${m.toFixed(1)}" ${AP_WIND[Math.round(((ang * 180 / Math.PI) % 360 + 360) % 360 / 45) % 8]}${t.edge ? " and stops at the table edge" : ""}.`);
  });
}

function apScnEnd(cb) {
  const g = AP.g;
  if (g.scn === 3) apVortexEnd();
  if (g.scn === 6) apLightning();
  if (g.scn === 4) apLootEnd();
  if (g.scn === 10 && g.turn >= 2) apGale();
  if (g.scn === 2) [0, 1].forEach(sd => { const v = Math.min(5, Math.floor((g.kt || [0, 0])[sd] / 5)); if (v) { g.svp[sd] += v; apLog(g, `${sd ? "The AI scores" : "You score"} ${v} VP for ${g.kt[sd]} damage to the kraken this turn.`, sd); } });
  if (g.scn === 7) apMilitia();
  if (g.scn === 8) apFlotDrift();
  if (apSA(g) && apSA(g).end) apSA(g).end(g);
  apFlSlide();
  apScore();
  apShow(cb, `End of turn ${g.turn}`, AP_SCN[g.scn || 1]);
}

function apVortexEnd() {
  const g = AP.g, V = apVort();
  if (!V) return;
  const c = [V.f[1], V.f[2]];
  g.units.filter(u => apIn(u) && !apNs(u) && apVortD(u) <= 8).map(u => ({u, d: apVortD(u), r: apRnd()})).sort((p, q) => p.d - q.d || p.r - q.r).forEach(({u}) => {
    if (u.dead || !apIn(u)) return;
    if (u.ground) { apDamage(u, apD(1, 10, u, "aground by the vortex: D10", "W")[0], "the vortex"); return; }
    const dd = apD3(1, u, "dragged towards the vortex")[0];
    apUngrap(u);
    const L = Math.hypot(c[0] - u.x, c[1] - u.y) || 1, dx = (c[0] - u.x) / L, dy = (c[1] - u.y) / L;
    let m = 0, why = "";
    while (m < dd - 1e-6) {
      const st = Math.min(0.1, dd - m), nx = u.x + dx * st, ny = u.y + dy * st, h = apHitAt(u, nx, ny, u.a);
      if (h.some(q => q.k === "vortex")) { u.x = nx; u.y = ny; apLog(g, `${u.lbl} ${u.nm} is dragged into the vortex and destroyed!`, u.side); u.dead = g.turn || 1; u.blaze = false; return; }
      const sh = h.find(q => q.k === "ship");
      if (sh) { why = ` and hits ${sh.v.lbl}`; apCollide(u, sh.v, false); break; }
      if (h.some(q => q.k === "rock" || q.k === "land")) { why = " until terrain stops it"; break; }
      u.x = nx; u.y = ny; m += st;
    }
    apLog(g, `${u.lbl} is dragged ${m.toFixed(1)}" towards the vortex${why}.`, u.side);
    if (u.dead) return;
    const dm = apSize(u) >= 4 ? apD(1, 6, u, "vortex damage: D6", "W")[0] : apD3(1, u, "vortex damage")[0];
    apDamage(u, dm, "the vortex");
  });
  const got = [[], []];
  g.units.forEach(u => {
    if (!apActive(u) || apNs(u)) return;
    const d = apVortD(u), z = apSize(u), t = z === 5 ? [6, 2] : z >= 3 ? [3, 1] : [1, 0], v = d <= 4 ? t[0] : d <= 8 ? t[1] : 0;
    if (v) { g.svp[u.side] += v; got[u.side].push(`${u.lbl} ${v}`); }
  });
  [0, 1].forEach(s => { if (got[s].length) apLog(g, `${s ? "AI" : "Your"} ships by the vortex score ${got[s].join(", ")} VP.`, s); });
}

function apLightning() {
  const g = AP.g;
  g.units.filter(u => apAlive(u) && !apNs(u) && g.ter.some(t => t.k === "q" && apOverlap(apCorners(u), t.poly))).forEach(u => {
    const r = apD(1, 10, u, "in a squall: D10, 9 or 10 is a lightning strike", "W")[0];
    if (r < 9) return;
    apLog(g, `Lightning strikes ${u.lbl} ${u.nm}!`, u.side);
    if (u.blaze) apDamage(u, apD3(1, u, "lightning: D3")[0], "lightning"); else apIgnite(u);
  });
}

function apLootEnd() {
  const g = AP.g, I = apIsles();
  g.units.forEach(u => {
    if (!apActive(u) || apNs(u) || !I.length) return;
    const z = apSize(u), P = apCorners(u), d = Math.min(...I.map(t => apPolyD(P, t.poly)));
    if (z <= 2 && d <= 3) { const was = u.loot || 0, nw = Math.min(6, was + 3); if (nw > was) { u.loot = nw; apLog(g, `${u.lbl} digs up ${nw - was} loot (carrying ${nw}).`, u.side); } }
    else if (z >= 3 && d <= 5) { u.loot = (u.loot || 0) + 1; apLog(g, `${u.lbl} digs up 1 loot (carrying ${u.loot}).`, u.side); }
  });
}
function apLootMate(u) { const P = apCorners(u); return AP.g.units.filter(v => v !== u && v.side === u.side && apActive(v) && apSize(v) > apSize(u) && apPolyD(P, apCorners(v)) <= 1).sort((p, q) => apSize(q) - apSize(p))[0] || null; }
function apLootGive(from, to, why) {
  const n = from.loot || 0;
  if (!n) return;
  const was = to.loot || 0, nw = apSize(to) <= 2 ? Math.min(6, was + n) : was + n;
  from.loot = 0; to.loot = nw;
  apLog(AP.g, `${from.lbl} gives ${n} loot to ${to.lbl} (${why})${nw - was < n ? `; ${to.lbl} can only carry 6` : ""}.`, to.side);
}

function apScnPos(u, x, y, a) {
  const g = AP.g, z = apSize(u);
  if (g.scn === 3) {
    const d = apVortD(u, x, y, a), t = z === 5 ? [6, 2] : z >= 3 ? [3, 1] : [1, 0];
    if (d < 3.4) return -90 - (3.4 - d) * 10;
    return (d <= 4 ? t[0] * 1.5 : d <= 8 ? t[1] * 1.5 : -Math.min(8, (d - 8) * 0.4)) - (apCrippled(u) && d <= 8 ? 4 : 0);
  }
  if (g.scn === 5) {
    const F = g.units.find(e => e.flag && apActive(e));
    if (u.flag) return x * 1.2 - (apThreat(u, x, y, a) > 8 ? 3 : 0);
    return F ? -Math.min(10, Math.hypot(F.x - x, F.y - y) * 0.25) : 0;
  }
  if (g.scn === 7) return g.att != null && u.side !== g.att ? x * 1.0 : 0;
  if (g.scn === 8) {
    let b = 0;
    (g.fl || []).forEach(c => { const d = Math.hypot(c.x - x, c.y - y) - apLen(u) / 2, v = c.up ? c.v : 0.7; const sc = d <= 3 ? 3 + v * 4 : (1 + v * 2) - Math.min(10, (d - 3) * 0.4); if (sc > b) b = sc; });
    return b;
  }
  if (g.scn === 9) {
    if (u.emis) return y * 1.2 - (apThreat(u, x, y, a) > 6 ? 3 : 0);
    const E = g.units.find(e => e.side !== u.side && e.emis && apActive(e));
    return E ? -Math.min(6, Math.hypot(E.x - x, E.y - y) * 0.12) : 0;
  }
  if (g.scn === 10) {
    const T = apFlagPieces();
    if (!T.length) return 0;
    const P = apCorners(u, x, y, a), v = (apB(u) || {}).type === "Main Battle Ship" ? 2 : 1;
    let best = -Infinity;
    T.forEach(t => { const d = apPolyD(P, t.poly), h = t.k === "h" ? 1 : 0; const sc = d <= 6 ? (v + h) * 4 + (d < 4 ? 1 : 0) : -Math.min(30, (d - 6) * 0.8) + h; if (sc > best) best = sc; });
    return best;
  }
  if (g.scn === 4 || g.scn === 20) {
    const I = apIsles();
    if (!I.length) return 0;
    if (z <= 2 && (u.loot || 0) >= 3) {
      const M = g.units.filter(v => v !== u && v.side === u.side && apActive(v) && apSize(v) > z);
      if (M.length) { const P = apCorners(u, x, y, a), d = Math.min(...M.map(v => apPolyD(P, apCorners(v)))); return d <= 0.9 ? 10 : -Math.min(14, (d - 0.9) * 1.0); }
    }
    if (z <= 2 && (u.loot || 0) >= 6) return 0;
    const P = apCorners(u, x, y, a), d = Math.min(...I.map(t => apPolyD(P, t.poly))), r = z <= 2 ? 3 : 5;
    let c = 0;
    if (z >= 3) g.units.forEach(v => { if (v.side === u.side && apActive(v) && apSize(v) < z && (v.loot || 0) >= 3) { const e = apPolyD(P, apCorners(v)); c = Math.max(c, e <= 0.9 ? 6 : 6 - Math.min(10, (e - 0.9) * 0.5)); } });
    return c + (d <= r ? (z <= 2 ? 6 : 3) : -Math.min(8, (d - r) * (z <= 2 ? 0.6 : 0.3)));
  }
  return 0;
}

function apScnBox(g) {
  const sc = g.scn || 1;
  let x = "";
  if (sc === 2) { const K = g.units.find(u => u.kr); x = `<p class="sk-muted">Kraken damage this turn: you ${(g.kt || [0, 0])[0]}, AI ${(g.kt || [0, 0])[1]}${K ? ` (total ${K.dmg})` : ""}.</p>`; }
  if (sc === 5 && g.att != null) { const F = g.units.find(u => u.flag); x = `<p class="sk-muted">${g.att ? "You defend" : "You attack"}. Flagship: ${F ? `<b class="s${F.side}">${esc(F.lbl)}</b> ${esc(F.nm)}` : "not chosen yet"}.</p>`; }
  if (sc === 7 && g.att != null) { const R = g.units.filter(u => u.res && u.x == null); x = `<p class="sk-muted">${g.att ? "You defend" : "You attack"}.${R.length ? ` In reserve: ${R.map(u => esc(u.lbl)).join(", ")}.` : ""}</p>`; }
  if (sc === 8) { const L = g.units.filter(u => u.lt && u.lt.length); x = L.length ? `<p class="sk-muted">Loot: ${L.map(u => `<b class="s${u.side}">${esc(u.lbl)}</b> ${u.lt.join("+")}`).join(", ")}</p>` : ""; }
  if (sc === 4) { const L = g.units.filter(u => u.loot && apIn(u)); x = L.length ? `<p class="sk-muted">Loot: ${L.map(u => `<b class="s${u.side}">${esc(u.lbl)}</b> ${u.loot}`).join(", ")}</p>` : ""; }
  if (apSA(g)) x = apSaBox(g);
  x = pcNar(g, x);
  return `<div class="sk-lh">Scenario ${apScnNo(sc)}: ${esc(AP_SCN[sc])}</div><p class="sk-muted">${esc(AP_SCN_TXT[sc] || "")}${g.fw ? " Full Wind rules are on." : ""}</p>${x}`;
}

function apEscEdge(u) { const g = AP.g, S = apSA(g); return S ? S.escE ? S.escE(u) : S.esc && g.att != null && u.side === g.att && !apFt(u) ? S.esc : "" : u.emis ? "s" : (g.scn === 5 && u.flag) || (g.scn === 7 && g.att != null && u.side !== g.att && !apNs(u)) ? "e" : ""; }
function apEscOK(P, e) { return e === "cw" || e === "ce" ? P.some(p => e === "cw" ? p[0] < 0 : p[0] > AP_W) && P.every(p => p[1] >= 18 && p[1] <= 30) : e === "n" ? P.some(p => p[1] < 0) && P.every(p => p[0] >= 18 && p[0] <= 30) : e === "e" ? P.some(p => p[0] > AP_W) && !P.some(p => p[1] < -0.01 || p[1] > AP_H + 0.01 || p[0] < 0) : P.some(p => p[1] > AP_H) && !P.some(p => p[0] < -0.01 || p[0] > AP_W + 0.01 || p[1] < 0); }
function apSzVP(u) { const z = apSize(u); return z === 5 ? 6 : z >= 3 ? 3 : 1; }
function apEmisOpts(side) {
  const L = AP.g.units.filter(u => u.side === side && !apSq(u) && !apNs(u));
  const mb = L.filter(u => (apB(u) || {}).type === "Main Battle Ship");
  if (mb.length) return mb;
  const z = Math.max(...L.map(apSize));
  return L.filter(u => apSize(u) === z);
}
function apEmisAuto(side) { return apEmisOpts(side).slice().sort((p, q) => apSt(q, "SP") - apSt(p, "SP"))[0]; }
function apEmisPick(id) {
  const g = AP.g, u = apUnit(id);
  if (!u || u.side !== (g.emS || 0)) return;
  u.emis = true;
  if (pcP(g)) {
    apLog(g, `${u.side ? "The AI's" : "Your"} emissary sails on ${u.lbl} ${u.nm}.`, u.side);
    if (!g.emS && apEmisOpts(1).length) g.emS = 1; else g.phase = "roll";
    apSave(); apRender();
    return;
  }
  const e = apEmisAuto(1);
  if (e) e.emis = true;
  apLog(g, `Your emissary sails on ${u.lbl} ${u.nm}; the AI's on ${e ? e.lbl + " " + e.nm : "no ship"}.`);
  g.phase = "roll";
  apSave(); apRender();
}
function apEmisPlace(g) {
  [0, 1].forEach(s => { if (!g.units.some(u => u.side === s && u.emis)) { const e = apEmisAuto(s); if (e) e.emis = true; } });
  g.units.filter(u => u.emis).forEach(u => {
    const west = apCent(apZones(g)[u.side][0])[0] < AP_W / 2, L = apLen(u) / 2 + 0.02;
    u.a = west ? 270 : 90; u.x = west ? AP_W / 2 - L : AP_W / 2 + L; u.y = 6 + apWid(u) / 2; u.sp = 0;
    apLog(g, `${u.side ? "AI" : "Your"} emissary ship ${u.lbl} ${u.nm} waits 6" from the north edge.`, u.side);
  });
}
function apEmisTurn1() {
  const g = AP.g, E = [0, 1].map(s => g.units.find(u => u.side === s && u.emis && apActive(u)));
  let a = apRoll(10), b = apRoll(10);
  const dice = [[a, b]];
  while (a === b && dice.length < 20) { a = apRoll(10); b = apRoll(10); dice.push([a, b]); }
  dice.forEach((d, i) => AP.rq.push({lab: i ? "Tie, roll again" : "Emissaries: D10 roll-off, the winner's emissary moves first", dice: [pcDie("d10", d[0], "S", d[0] > d[1]), pcDie("d10", d[1], "A", d[1] > d[0])]}));
  const first = a > b ? 0 : 1;
  apLog(g, `Emissary roll-off: you ${a}, AI ${b}. ${first ? "The AI's" : "Your"} emissary moves first.`);
  [first, 1 - first].forEach(s => {
    const u = E[s];
    if (!u) return;
    u.sp = 1;
    apStep(u, apSt(u, "M"));
    if (!u.dead) {
      const d = ((180 - u.a) % 360 + 540) % 360 - 180, mx = apTurnMax(u), t = Math.max(-mx, Math.min(mx, d));
      const p = apPivot(u, u.x, u.y, u.a, t);
      if (!apHitAt(u, p.x, p.y, p.a).some(h => h.k !== "sand")) { u.x = p.x; u.y = p.y; u.a = p.a; }
      apLog(g, `${u.lbl} goes to steady speed, makes one step and turns towards the south. It cannot shoot or board this turn.`, u.side);
    }
    u.act = true;
    u.fd = {}; apPosns(u).forEach(q => { u.fd[q.k] = true; });
  });
}

function apGale() {
  const g = AP.g, src = apFwd(g.wind * 45), dx = -src[0], dy = -src[1];
  const key = u => Math.min(...apCorners(u).map(p => -(p[0] * dx + p[1] * dy)));
  g.units.filter(u => apAlive(u) && !apNs(u) && u.sp > 0 && !apGd(u) && !u.ground).sort((p, q) => key(p) - key(q)).forEach(u => {
    if (u.dead || !apIn(u)) return;
    if (apSkill(u, 0, "skill test against the gale")) return;
    let m = 0, why = "";
    while (m < 4 - 1e-6) {
      const st = Math.min(0.1, 4 - m), nx = u.x + dx * st, ny = u.y + dy * st, h = apHitAt(u, nx, ny, u.a).filter(q => q.k !== "sand" && q.k !== "shore");
      if (h.length) {
        const q = h[0];
        if (q.k === "ship") { why = ` into ${q.v.lbl}`; apCollide(u, q.v, false); }
        else if (q.k === "vortex") { u.dead = g.turn || 1; why = " into the vortex"; }
        else { why = q.k === "rock" ? " onto rocks" : " onto land"; apHitTerrain(u, false, q.k === "rock" ? "rocks" : "land"); }
        break;
      }
      u.x = nx; u.y = ny; m += st;
    }
    apLog(g, `The gale blows ${u.lbl} ${m.toFixed(1)}" downwind${why}.`, u.side);
    if (!u.dead) apOffCheck(u);
  });
}

function apFlagPieces() { const g = AP.g; return g.ter.filter(t => t.k === "h").concat(g.ter.filter(t => t.k === "i")); }
function apFlagAt(u) {
  const T = apFlagPieces(), P = apCorners(u), d = T.map(t => apPolyD(P, t.poly));
  const h = T.findIndex((t, i) => t.k === "h" && d[i] <= 6);
  if (h >= 0) return h;
  let b = -1;
  d.forEach((v, i) => { if (v <= 6 && (b < 0 || v < d[b])) b = i; });
  return b;
}
function apFlagScore() {
  const g = AP.g, T = apFlagPieces(), at = T.map(() => [0, 0]);
  g.units.forEach(u => {
    if (!apActive(u) || apNs(u)) return;
    const i = apFlagAt(u);
    if (i < 0) return;
    at[i][u.side] += ((apB(u) || {}).type === "Main Battle Ship" ? 2 : 1) + (T[i].k === "h" ? 1 : 0);
  });
  const pts = [0, 0];
  at.forEach(v => { if (v[0] !== v[1]) pts[v[0] > v[1] ? 0 : 1]++; });
  g.vp = pts.slice();
  const nm = i => T[i].k === "h" ? "harbour" : (T[i].f[1] < AP_W / 2 ? "west island" : "east island");
  const det = at.map((v, i) => `${nm(i)} ${v[0]}-${v[1]}`).join(", ");
  if (g.gaveUp != null) return {pts, at, w: 1 - g.gaveUp, txt: g.gaveUp === 0 ? "You surrendered. The AI wins." : "The AI surrendered. You win!"};
  const w = pts[0] === pts[1] ? -1 : pts[0] > pts[1] ? 0 : 1;
  return {pts, at, w, txt: `You capture ${pts[0]} piece${pts[0] === 1 ? "" : "s"}, the AI ${pts[1]} (VP ${det}). ${w < 0 ? "Draw." : w === 0 ? "You win!" : "The AI wins."}`};
}

function apScnDone(g) {
  if (apSA(g)) return !!(apSA(g).done && apSA(g).done(g));
  if (g.scn === 5) { const F = g.units.find(u => u.flag); return !!F && (F.dead || F.surr || F.wreck || g.flagEsc); }
  if (g.scn === 7 && g.att != null && g.turn) return !g.units.some(u => u.side !== g.att && !u.kr && !apNs(u) && (apActive(u) || (u.off && !u.off.esc && !u.dead)));
  return false;
}
function apScnScore(g) {
  let pts = [0, 0], txt = "", w = -1;
  const lost = u => u.dead || u.surr || u.wreck || (u.off && !u.off.esc && u.off.t >= g.turn);
  if (g.scn === 2) {
    pts = (g.svp || [0, 0]).slice();
    g.units.forEach(u => { if (u.kr || !lost(u)) return; const z = apSize(u); pts[1 - u.side] += apFl(u) ? 1 : z === 5 ? 5 : z === 4 ? 3 : z === 3 ? 1 : 0; });
  } else if (g.scn === 5) {
    const F = g.units.find(u => u.flag), a = g.att == null ? 0 : g.att;
    if (F && (F.dead || F.surr || F.wreck)) w = a; else if (g.flagEsc) w = 1 - a;
    pts = [w === 0 ? 1 : 0, w === 1 ? 1 : 0];
    txt = w < 0 ? (g.phase === "over" ? "Time is up and the flagship is still at sea. Draw." : "The flagship is still at sea.") : (w === a ? "The flagship is lost. " : "The flagship escaped. ") + (w === 0 ? "You win!" : "The AI wins.");
  } else if (g.scn === 7) {
    pts = (g.svp || [0, 0]).slice();
    if (g.att != null) g.units.forEach(u => { if (u.side !== g.att && !u.kr && !(u.off && u.off.esc) && (!apNs(u) || lost(u))) pts[g.att] += apSzVP(u); });
  } else if (g.scn === 8) {
    const L = [[], []];
    g.units.forEach(u => { if (u.side < 2 && u.lt) L[u.side].push(...u.lt); });
    pts = L.map(a => a.reduce((t, v) => t + v, 0));
    if (pts[0] === pts[1]) { const c = L.map(a => a.filter(v => v > 0).length); if (c[0] !== c[1]) w = c[0] < c[1] ? 0 : 1; txt = `Loot ${pts[0]} each; ${w < 0 ? "same number of counters too. Draw." : (w === 0 ? "you hold fewer counters, so you win!" : "the AI holds fewer counters, so it wins.")}`; }
  }
  g.vp = pts.slice();
  if (g.gaveUp != null) return {pts, w: 1 - g.gaveUp, txt: g.gaveUp === 0 ? "You surrendered. The AI wins." : "The AI surrendered. You win!"};
  if (g.scn !== 5 && !txt) { w = pts[0] === pts[1] ? -1 : pts[0] > pts[1] ? 0 : 1; txt = `You have ${pts[0]} ${g.scn === 8 ? "loot" : "VP"}, the AI ${pts[1]}. ${w < 0 ? "Draw." : w === 0 ? "You win!" : "The AI wins."}`; }
  return {pts, w, txt};
}

function apReserves() {
  const g = AP.g, R = g.units.filter(u => u.res && u.x == null && !u.dead);
  if (!R.length || g.turn < 3) return;
  const r = apRoll(6), need = g.turn === 3 ? 7 : 8, ok = r + g.turn >= need || g.turn >= 7;
  AP.rq.push({lab: `Attack wave reserve: D6 + turn ${g.turn}, ${need}+ arrives`, dice: [pcDie("d6", r, "W", ok)]});
  apLog(g, `Reserve roll ${r} + ${g.turn} = ${r + g.turn}: ${ok ? "the second wave arrives on the east edge" : "not yet"}.`, g.att);
  if (!ok) return;
  const ys = [24, 18, 30, 12, 36, 8, 40, 4, 44];
  R.forEach(u => {
    const x = AP_W - apLen(u) / 2 - 0.05;
    const y = ys.find(y0 => { const P = apCorners(u, x, y0, 270); return !apOffTable(P) && !g.units.some(v => v !== u && apIn(v) && apOverlap(P, apCorners(v))) && !g.ter.some(t => apSolid(t) && apOverlap(P, t.poly)); });
    if (y == null) return;
    u.x = x; u.y = y; u.a = 270; u.sp = 2; u.res = false;
    apLog(g, `${u.lbl} ${u.nm} arrives on the east edge at battle speed.`, u.side);
  });
}

function apMilitia() {
  const g = AP.g;
  if (g.att == null) return;
  const S = g.ter.filter(t => t.k === "s"), def = 1 - g.att;
  if (!S.length) return;
  const L = g.units.filter(u => u.side === g.att && apActive(u) && !apNs(u)).map(u => ({u, d: Math.min(...S.map(t => apPolyD(t.poly, apCorners(u))))})).filter(o => o.d <= AP_WR.IDW).sort((p, q) => p.d - q.d);
  if (!L.length) return;
  const v = L[0].u, z = apSize(v);
  let m = (L[0].d <= 3 ? 2 : 0) + (v.sp === 0 || v.ground ? 1 : 0) - (!apSq(v) && v.sp === 3 ? 1 : 0) + (z === 1 ? -2 : z === 2 ? -1 : z >= 4 ? 1 : 0);
  const need = Math.max(2, 6 - m + 1), r = apRoll(10), hit = r !== 1 && r >= need;
  AP.rq.push({pr: [null, v.id], lab: `Militia battery (defender's indirect shot from a sandbank) at ${v.lbl}, ${L[0].d.toFixed(1)}": hit ${need}+`, dice: [pcDie("d10", r, "IDW", hit)]});
  apLog(g, `The militia battery fires at ${v.lbl} ${v.nm}: ${hit ? "a hit" : "a miss"}.`, def);
  if (!hit) return;
  g.kAtk = def;
  apDamage(v, apD(1, 6, v, "militia hit: D6 damage", "W")[0], "militia battery");
  if (r >= 9 && !v.dead && !apSq(v)) apCritRoll(v);
}

function apKrSvg(u) {
  if (u.nb) return apNbSvg(u);
  const h = apLen(u) / 2, T = Array.from({length: 8}, (_, i) => { const a = i / 8 * 6.283, p = (d, o) => `${(Math.cos(a + o) * d * h).toFixed(2)},${(Math.sin(a + o) * d * h).toFixed(2)}`; return `<path d="M${p(.25, 0)}C${p(.6, .5)} ${p(.9, -.45)} ${p(1.35, .25)}" class="ap-krt"/><path d="M${p(.25, 0)}C${p(.6, .5)} ${p(.9, -.45)} ${p(1.35, .25)}" class="ap-krt in"/>`; }).join("");
  return `<g class="ap-kraken" transform="translate(${u.x.toFixed(2)} ${u.y.toFixed(2)})"><circle r="${2 + h}" class="ap-krr"/><rect x="${-h}" y="${-h}" width="${2 * h}" height="${2 * h}" rx="0.4" class="ap-krb"/>${T}<ellipse rx="${(h * .5).toFixed(2)}" ry="${(h * .62).toFixed(2)}" class="ap-krh"/><circle cx="${(-h * .2).toFixed(2)}" cy="${(h * .15).toFixed(2)}" r="${(h * .11).toFixed(2)}" class="ap-kre"/><circle cx="${(h * .2).toFixed(2)}" cy="${(h * .15).toFixed(2)}" r="${(h * .11).toFixed(2)}" class="ap-kre"/></g>`;
}
function apKrakenMove() {
  const g = AP.g, k = g.units.find(u => u.kr);
  if (!k) return;
  let ang, dist;
  g.krx = true;
  if (k.edge) {
    const d = apRoll(10); dist = d + 8; ang = Math.atan2(AP_W / 2 - k.x, -(AP_H / 2 - k.y)) * 180 / Math.PI;
    AP.rq.push({lab: "Kraken at the edge turns back towards the centre (D10+8)", res: `${d} + 8 = ${dist}"`, dice: [pcDie("d10", d, "W")]});
    k.edge = false;
  } else {
    const r = apRoll(10), d = apRoll(6);
    dist = d + 4; ang = r >= 9 ? g.wind * 45 : (r - 1) * 45;
    AP.rq.push({lab: "Kraken direction (D10: 1 north, clockwise, 9-10 towards the wind)", res: `Heads ${AP_WIND[r >= 9 ? g.wind : r - 1]}`, dice: [pcDie("d10", r, "W")]}, {lab: "Kraken distance (D6+4)", res: `${d} + 4 = ${dist}"`, dice: [pcDie("d6", d, "W")]});
  }
  const hit = new Set();
  const attack = () => g.units.forEach(v => {
    if (v === k || !apAlive(v) || apNs(v) || hit.has(v.id) || apPolyD(apCorners(k), apCorners(v)) > 2) return;
    hit.add(v.id);
    const R = [];
    for (let i = 0; i < 5; i++) R.push(apRoll(10));
    const n = R.filter(x => x >= 6).length, c = R.filter(x => x === 10).length;
    AP.rq.push({pr: [k.id, v.id], lab: `Kraken attacks ${v.lbl}: 5 D10, 6+ deals 6 damage, 10 is a critical`, dice: R.map(x => pcDie("d10", x, "A", x >= 6))});
    apLog(g, `The kraken attacks ${v.lbl} ${v.nm}: ${n} hit${n === 1 ? "" : "s"}.`, v.side);
    apDamage(v, n * 6, "the kraken");
    for (let i = 0; i < c && !v.dead; i++) apCritRoll(v);
  });
  const blocked = (x, y, a) => { const P = apCorners(k, x, y, a); return g.ter.some(t => apSolid(t) && t.k !== "s" && apOverlap(P, t.poly)) || g.units.some(v => apFt(v) && apIn(v) && apOverlap(P, apCorners(v))); };
  const offT = (x, y, a) => apOffTable(apCorners(k, x, y, a));
  let m = 0, a = ang, guard = 0;
  k.a = ((ang % 360) + 360) % 360;
  const step = () => {
    for (const da of [0, 20, -20, 40, -40, 60, -60, 90, -90]) {
      const t = (a + da) * Math.PI / 180, nx = k.x + Math.sin(t) * 0.25, ny = k.y - Math.cos(t) * 0.25;
      if (offT(nx, ny, k.a)) { k.edge = true; return false; }
      if (!blocked(nx, ny, k.a)) { k.x = nx; k.y = ny; return true; }
    }
    return false;
  };
  while (m < dist - 1e-6 && guard++ < 200) { if (!step()) break; m += 0.25; attack(); }
  while (!k.edge && guard++ < 260 && g.units.some(v => v !== k && apIn(v) && !apFl(v) && apOverlap(apCorners(k), apCorners(v)))) { if (!step()) break; m += 0.25; attack(); }
  apLog(g, `The kraken surges ${m.toFixed(1)}" ${AP_WIND[Math.round(((ang % 360) + 360) % 360 / 45) % 8]}${k.edge ? " and stops at the table edge" : ""}.`, 2);
}

function apFlotPick(u) {
  const g = AP.g, P = apCorners(u);
  const near = (g.fl || []).map((c, i) => ({c, i, d: apPolyD(P, [[c.x, c.y], [c.x + 0.01, c.y], [c.x, c.y + 0.01]])})).filter(o => o.d <= 3);
  if (!near.length) return;
  near.sort((p, q) => (q.c.up ? q.c.v + 1 : 0.5) - (p.c.up ? p.c.v + 1 : 0.5) || p.d - q.d);
  const o = near[0];
  g.fl.splice(o.i, 1);
  u.lt = u.lt || []; u.lt.push(o.c.v);
  apLog(g, `${u.lbl} ${g.scn === 18 ? "pulls a sailor aboard" : `picks up a loot counter worth ${o.c.v}`}.`, u.side);
}
function apFlotDrop(u, x, y) {
  const g = AP.g;
  if (!g.fl) g.fl = [];
  (u.lt || []).forEach((v, i) => g.fl.push({x: Math.max(0.5, Math.min(AP_W - 0.5, x + (i % 3 - 1) * 0.8)), y: Math.max(0.5, Math.min(AP_H - 0.5, y + Math.floor(i / 3) * 0.8)), v, up: !!apSA(g)}));
  apLog(g, `${u.lbl}'s ${u.lt.length} ${g.scn === 18 ? "sailor" : "loot counter"}${u.lt.length === 1 ? "" : "s"} go back in the sea${apSA(g) ? "" : ", face down"}.`, u.side);
  u.lt = [];
}
function apFlotGive(from, to, why) {
  if (!from.lt || !from.lt.length) return;
  to.lt = (to.lt || []).concat(from.lt);
  apLog(AP.g, `${from.lbl} gives ${from.lt.length} ${AP.g.scn === 18 ? "sailor" : "loot counter"}${from.lt.length === 1 ? "" : "s"} to ${to.lbl} (${why}).`, to.side);
  from.lt = [];
}
function apFlotDrift() {
  const g = AP.g, src = apFwd(g.wind * 45), dx = -src[0], dy = -src[1];
  (g.fl || []).forEach(c => {
    let m = 0;
    while (m < 3 - 1e-6) {
      const nx = c.x + dx * 0.1, ny = c.y + dy * 0.1;
      if (nx < 0.3 || nx > AP_W - 0.3 || ny < 0.3 || ny > AP_H - 0.3) break;
      if (g.units.some(u => apIn(u) && apInPoly([nx, ny], apCorners(u))) || g.ter.some(t => apSolid(t) && apInPoly([nx, ny], t.poly))) break;
      c.x = nx; c.y = ny; m += 0.1;
    }
  });
  if ((g.fl || []).length) apLog(g, `The loose loot drifts downwind.`);
}

function apSimRun(n) {
  const ls = apLists(), S = AP.setup, pl = ls.find(l => l.id === S.p), ol = ls.find(l => l.id === S.o);
  if (!pl || !ol) return;
  AP.sim = {n, i: 0, r: [0, 0, 0], pts: [0, 0], first: [0, 0], names: [pl.name, ol.name], pl: JSON.parse(JSON.stringify(pl)), ol: JSON.parse(JSON.stringify(ol)), map: S.map, scn: S.scn || 1, fw: S.fw, t0: Date.now()};
  AP.simRes = null; AP.g = null;
  apRender();
  Object.assign(AP, {auto: true, fast: true, show: false, nosave: true});
  setTimeout(apSimNext, 30);
}

function apSimNext() {
  const m = AP.sim;
  if (!m) return;
  if (m.i >= m.n) { apSimEnd(); return; }
  apNew(JSON.parse(JSON.stringify(m.pl)), JSON.parse(JSON.stringify(m.ol)), {map: m.map, dif: "h", scn: m.scn, fw: m.fw});
  const g = AP.g, first = m.i % 2, north = Math.random() < 0.5;
  m.cur = first;
  if (!first) apPickZone(north ? "north" : "south");
  else { g.rollWin = 1; g.aiZone = north ? "north" : "south"; apZoneFor0(g, north ? "south" : "north"); apStartDeploy(1); }
  const gi = m.i;
  const chk = () => {
    if (AP.sim !== m || m.i !== gi) return;
    if (AP.g.phase === "ready") apBeginTurn();
    if (AP.g.phase !== "over") { m.tm = setTimeout(chk, 25); return; }
    const sc = apScore();
    m.r[sc.w < 0 ? 2 : sc.w]++;
    if (sc.w === first) m.first[0]++; else if (sc.w === 1 - first) m.first[1]++;
    m.pts[0] += sc.pts[0]; m.pts[1] += sc.pts[1];
    m.i++;
    apSimUI();
    m.tm = setTimeout(apSimNext, 10);
  };
  m.tm = setTimeout(chk, 25);
}

function apSimStop() {
  const m = AP.sim;
  if (!m) return;
  clearTimeout(m.tm); clearTimeout(AP.timer);
  if (AP.g) AP.g.phase = "over";
  apSimEnd();
}

function apSimEnd() {
  const m = AP.sim;
  clearTimeout(AP.timer);
  Object.assign(AP, {auto: false, fast: false, show: true, nosave: false, g: null, sim: null, simRes: m});
  apRender();
}

function apSimHtml() {
  const m = AP.sim || AP.simRes;
  if (!m) return "";
  const n = m.i, pc = x => n ? Math.round(x * 100 / n) : 0;
  const head = AP.sim ? `<p><b>Playing game ${Math.min(n + 1, m.n)} of ${m.n}…</b> <small>${Math.round((Date.now() - m.t0) / 1000)}s</small></p>` : `<p><b>${n} game${n === 1 ? "" : "s"} played</b>${n < m.n ? " (stopped early)" : ""}</p>`;
  if (!n) return head;
  return `${head}<div class="ap-simres"><span><b class="s0">${esc(m.names[0])}</b> won ${m.r[0]} (${pc(m.r[0])}%)</span><span><b class="s1">${esc(m.names[1])}</b> won ${m.r[1]} (${pc(m.r[1])}%)</span><span>Draws ${m.r[2]} (${pc(m.r[2])}%)</span></div><p class="sk-muted">Average score: ${esc(m.names[0])} ${Math.round(m.pts[0] / n)}, ${esc(m.names[1])} ${Math.round(m.pts[1] / n)}. The fleet that deployed first won ${m.first[0]}, the second ${m.first[1]}. Upgrades, captains, crew levels and special rules Play supports are used.</p>`;
}

function apSimUI() {
  const el = document.getElementById("apSimOut");
  if (el) el.innerHTML = apSimHtml();
}
pcNetReg("ar", {X: AP, el: "ap", open: apOpen, resume: apResume, render: apRender, get: () => apLists().find(l => l.id === AP.setup.p), mir: 1, now: apNow, at: "ap", ok: ["close", "menu", "menuback", "mupd", "msurr", "surryes", "fs", "msave", "mrules", "newgame", "vreset"], no: ["apdep"],
  qok: ["ask"], q: () => AP.lkq && AP.lkq.g === AP.g && !AP.lkq.far ? AP.lkq.q : null, qs: q => { AP.lkq = q ? {g: AP.g, q, far: 1} : null; }, qa: v => { if (AP.lkq.q.b.some(b => b[1] === v)) apAnswer(v); },
  off: () => Object.assign(AP, {place: null, sqp: null, turn: 0, rq: []})});
