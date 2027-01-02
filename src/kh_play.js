const KP_LS = "ewp_kh_play_v1";
const KP_MM = 25.4;
const KP_SCN = {1: "Kill!", 2: "Invade!", 3: "Dominate!", 4: "Pillage!", 5: "Loot!", 6: "Kill and Pillage!", 7: "Hilltop Defence", 8: "Forest Ambush"};
const KP_SCN_OK = [1, 2, 3, 4, 5, 6, 7, 8];
const KP_SCN_TXT = {
  1: "Score the points cost of every enemy unit you rout. Win by at least 10% of the game size, otherwise it is a draw. Six turns each, then a die: on 4+ both sides get one more.",
  2: "Score the points of your units that end wholly in the enemy half. Win by at least 10% of the game size.",
  3: "Score the points of your units that end wholly within 12 inches of the centre. Win by at least 10% of the game size.",
  4: "D3+4 markers are placed before set-up. You hold a marker with a unit within 3 inches and no enemy unit within 3 inches. Individuals and Skirmishers do not count. Hold more markers to win.",
  5: "Three loot counters lie on the middle line. End a phase touching one to pick it up. Carriers move at Speed 5 at most and may leave by their own table edge with the loot. More counters win.",
  6: "Kill! and Pillage! together: every marker you hold is worth 10% of the game size.",
  7: "The defender (75% of the points) holds a hill that covers a third of the table and takes the first turn. Five turns. The attacker must score 10% more or the defender wins.",
  8: "The defender marches down a road lined with trees. The attacker (75% of the points) comes from both sides and takes the first turn. Five turns. The attacker must score 10% more or the defender wins."
};
const KP_SIDE = ["You", "AI"];
const kpMe = () => pcMe(KP.g);
const KP_FILES = {T: 5, R: 5, H: 10, L: 10};
const KP_TER = {
  wood: ["Wood", "difficult", 4], field: ["Crop field", "difficult", 1], rock: ["Rocky ground", "difficult", 1],
  bldg: ["Building", "blocking", 4], wall: ["Low wall", "obstacle", 1], hedge: ["Hedge", "obstacle", 1], hill: ["Hill", "hill", 2], road: ["Road", "road", 0]
};
const KP_UPDATES = [
  ["v1.139", "Setup, battlefield with terrain, deployment"],
  ["v1.140", "First full game: orders, charges, shooting, melee and Nerve against a basic AI"],
  ["v1.141", "Tactical AI that looks ahead, Easy, Normal and Hard, and a win-rate simulator"],
  ["v1.142", "All eight scenarios, spells, Vanguard, Elite Scouting, Raiding Party, Art of War and Flank Refusal"],
  ["v1.147", "New look: bigger and clearer text, new panels, buttons and score bar, and a new setup screen with both sides shown. Dice are now shown one roll at a time, each with its own title, the number needed and the result, on a themed table. Tap to move on, or press Skip to results. A list of every roll follows at the end."],
  ["v1.150", "New battlefield: painted grass, hills, woods, wheat fields, tiled houses, walls and hedges. Units show their soldiers from above, with spears, pikes, bows, horses and chariots. Each unit has an upright name with its damage beside it, and the turn's phases show along the bottom."],
  ["v1.153", "Measure button in the top bar: tap a unit or any spot, then a second one, to see the distance in inches. Units are measured from their closest edges, and the distance from the first unit's leader point (used for shooting) is shown too"],
  ["v1.154", "On phones the options now sit in the bottom bar instead of over the map, with the Whole table button beside them. Lists too long for the bar open beside the map or in a spot that covers no units, and can be folded away when nothing else fits."],
  ["v1.156", "Unit pictures at the sides, as in Epic Warpath: in the list of units to place, in both army lists, and left and right of the dice with the attacker on the left and its target on the right"],
  ["v1.209", "Pass and play: two people on one device, with your own names, a pass the device screen and a turn timer from 30 seconds to 1 day."],
  ["v1.217", "Online play: two people, each on their own device. One makes an invitation, the other answers with a QR code, link or code. No account and no server."]
];
const KP_PLANNED = [];
const KP = {rq: [], notes: [], show: true, g: null, view: null, drag: null, dragT: 0, menu: null, sel: null, setup: {}, saved: null, place: null};
try { KP.show = localStorage.getItem(KP_LS + ":dice") !== "0"; } catch (e) {}

const kpUnit = id => KP.g ? KP.g.units.find(u => u.id === id) : null;
const kpIn = u => u.x != null && !u.dead && !u.off;
const kpRoll = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n + 1; };
const kpLists = () => khLists.filter(l => l.units.some(u => khProfile(l, u)));
const kpNorm = a => (a % 360 + 540) % 360 - 180;
const kpDir = (dx, dy) => (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360;

function kpClean(t) {
  let s = t.trim();
  while (s[0] === "(") s = s.slice(1);
  const o = (s.match(/\(/g) || []).length;
  let c = (s.match(/\)/g) || []).length;
  while (c > o && s.endsWith(")")) { s = s.slice(0, -1); c--; }
  return s.trim();
}
const kpHas = (u, r) => u.R.includes(r);
const kpNum = (u, r) => u.R.reduce((a, s) => { const m = s.match(/^(.*) \(([+-]?\d+)\)$/); return m && m[1] === r ? a + +m[2] : a; }, 0);
const kpInd = u => kpHas(u, "Individual") || kpHas(u, "Skirmisher");
const kpFly = u => kpHas(u, "Fly");
const kpNimble = u => kpHas(u, "Nimble") || kpInd(u) || kpFly(u);
const kpEng = u => u.type === "War Engine";

function kpAtt(s) { const m = String(s).match(/^1?D6\+(\d+)$/); return m ? [+m[1], 1] : [parseInt(s) || 0, 0]; }
function kpGuns(p, R) {
  const all = p.sp.join(", "), ra = parseInt(p.r.ra), out = [];
  const [att, d6] = kpAtt(p.r.att);
  const per = all.match(new RegExp((KH.sizes[p.r.s] || "x") + ": (\\d+) Attacks")), one = all.match(/(\d+) Attacks/);
  const pi = R.reduce((a, s) => { const m = s.match(/^Piercing \(([+-]?\d+)\)$/); return m ? a + +m[1] : a; }, 0);
  const vi = R.includes("Vicious") || R.includes("Vicious (ranged attacks only)"), el = R.includes("Elite");
  if (ra) {
    const W = [[/Repeating Crossbow/i, 18, "Repeating crossbows"], [/Crossbow/i, 24, "Crossbows"], [/Arquebus/i, 24, "Arquebuses"], [/Hand Cannon/i, 18, "Hand cannons"], [/Short ?bow/i, 18, "Short bows"], [/\bBows?\b/i, 24, "Bows"], [/Sling/i, 24, "Slings"], [/Atlatl/i, 18, "Atlatls", 1], [/Pistol/i, 12, "Pistols", 1], [/Thrown Weapon|Throwing Weapon/i, 12, "Thrown weapons", 1]];
    let w = p.type === "War Engine" ? [0, 48, p.b.name] : W.find(x => x[0].test(all)) || [0, 24, "Ranged attack"];
    const rg = all.match(/(\d+)" Range/i), bl = all.match(/Blast \((D\d(?:\+\d)?)\)/);
    out.push({n: w[2], r: rg ? +rg[1] : w[1] + (/Atlatl \(\+6/.test(all) ? 6 : 0), n1: per ? +per[1] : one ? +one[1] : att, d6: per || one ? 0 : d6, ra, pi, vi, el, bl: bl ? bl[1] : "", ind: R.includes("Indirect Fire"), rel: R.includes("Reload!"), nomv: !!w[3], dev: R.includes("Devastating")});
  }
  const base = {n1: 1, d6: 0, ra: 4, pi: 0, vi, el, bl: "", ind: false, rel: false, nomv: false, dev: R.includes("Devastating")};
  R.forEach(s => { const m = s.match(/^Breath Attack \((\d+|Att)\)$/); if (m) out.push(Object.assign({}, base, {n: "Breath attack", r: 12, n1: m[1] === "Att" ? att : +m[1], d6: m[1] === "Att" ? d6 : 0, fix: 1, vi: vi || (p.on || []).some(o => /Noxious/.test(o.t)), nomv: true})); });
  if (R.includes("Light Ballista")) out.push(Object.assign({}, base, {n: "Light ballista", r: 36, n1: 2, ra: 5, pi: 2, bl: "D3"}));
  if (R.includes("Pilum")) out.push(Object.assign({}, base, {n: "Pilum", r: 12, n1: 10, ra: 5, nomv: true, once: 1}));
  if (R.includes("Throwing Axes")) out.push(Object.assign({}, base, {n: "Throwing axes", r: 12, n1: 10, ra: 5, nomv: true, once: 1}));
  const SP = {"Fireball": {r: 12}, "Lightning Bolt": {r: 24, pi: 1}, "Heal": {r: 12, sp: "heal"}, "Bane-chant": {r: 12, sp: "bane"}, "Wind Blast": {r: 18, sp: "wind"}, "Surge": {r: 12, sp: "surge"}};
  R.forEach(s => { const m = s.match(/^(.*) \((\d+)\)$/); if (m && SP[m[1]]) out.push(Object.assign({}, base, {n: m[1], n1: +m[2], fix: 1, nomv: true}, SP[m[1]])); });
  const v = p.vet && p.vet.n;
  if (v === "Weighted Throwing Axes") out.push(Object.assign({}, base, {n: "Weighted throwing axes", r: 12, pi: 2, fix: 1, nomv: true}));
  if (v === "Yew Longbow") out.push(Object.assign({}, base, {n: "Yew longbow", r: 24, pi: 1}));
  if (v === "Naptha Grenade") out.push(Object.assign({}, base, {n: "Naptha grenade", r: 12, pi: 2, bl: "D6", nomv: true}));
  return out;
}
function kpSize(p) {
  const big = /50x100mm/.test(p.sp.join(",")), t = p.type.replace(/^Hero \((.*)\)$/, "$1");
  if (/25x50mm/.test(p.sp.join(","))) return [25, 50];
  if (big) return [50, 100];
  return ({"Infantry": [20, 20], "Inf": [20, 20], "Large Infantry": [40, 40], "Large Inf": [40, 40], "Cavalry": [25, 50], "Cav": [25, 50]})[t] || [50, 50];
}
function kpHeight(p) {
  const m = p.sp.join(",").match(/Height (\d)/);
  if (m) return +m[1];
  const t = p.type.replace(/^Hero \((.*)\)$/, "$1");
  return ({"Infantry": 1, "Inf": 1, "Large Infantry": 2, "Large Inf": 2, "Cavalry": 2, "Cav": 2, "Large Cavalry": 3, "Large Cav": 3, "Monster": 4, "Mon": 4})[t] || 1;
}
function kpMk(l, e, side, id) {
  const p = khProfile(l, e), R = p.sp.map(kpClean), lg = /^Large/.test(p.b.type);
  const n = p.r.n || 1, fl = n === 1 ? 1 : lg ? (n >= 12 ? 6 : 3) : KP_FILES[p.r.s], rk = Math.ceil(n / fl), b = kpSize(p);
  const ne = String(p.r.ne).split("/"), at = kpAtt(p.r.att);
  if (R.includes("Testudo") && !R.some(s => /^Foulkon/.test(s))) R.push("Foulkon (2)");
  return {id, side, nm: p.b.name, sz: p.r.s === "1" ? "" : KH.sizes[p.r.s], type: p.type, hero: /^Hero/.test(p.type), big: /[RHL]/.test(p.r.s), img: p.b.img || "", ally: p.b.src === "a", src: p.b.src, irr: !!p.b.irr, pts: p.pts, n, fl, rk, mw: b[0] / KP_MM, md: b[1] / KP_MM, w: fl * b[0] / KP_MM, d: rk * b[1] / KP_MM, ht: kpHeight(p), sp: parseInt(p.r.sp) || 0, me: parseInt(p.r.me) || 0, de: parseInt(p.r.de), att: at[0], ad6: at[1], wa: ne[0] === "-" ? null : +ne[0], ro: +ne[1], ne: p.r.ne, R, own: (p.b.rules || []).map(r => r[0]), vet: p.vet ? p.vet.n : "", guns: kpGuns(p, R), x: null, y: null, a: side ? 180 : 0, dmg: 0, used: {}};
}

function kpCorners(u, x, y, a) {
  if (x == null) { x = u.x; y = u.y; a = u.a; }
  return kpRectC(x, y, a, u.w / 2, u.d / 2, u.d / 2);
}
function kpRectC(x, y, a, hw, f, b) {
  const F = apFwd(a), R = apRt(a);
  return [[-hw, f], [hw, f], [hw, -b], [-hw, -b]].map(([s, t]) => [x + R[0] * s + F[0] * t, y + R[1] * s + F[1] * t]);
}
const kpRad = u => Math.hypot(u.w, u.d) / 2;
const kpLead = (u, x, y, a) => { if (x == null) { x = u.x; y = u.y; a = u.a; } const F = apFwd(a); return [x + F[0] * u.d / 2, y + F[1] * u.d / 2]; };
const kpDist = (u, v) => Math.hypot(u.x - v.x, u.y - v.y) - kpRad(u) - kpRad(v) > 14 ? Math.hypot(u.x - v.x, u.y - v.y) - kpRad(u) - kpRad(v) : apPolyD(kpCorners(u), kpCorners(v));
const kpOff = P => P.some(p => p[0] < -0.01 || p[1] < -0.01 || p[0] > KP.g.W + 0.01 || p[1] > KP.g.H + 0.01);
const kpTk = t => KP_TER[t.k][1];
const KP_KNOWN = new Set(["Advanced Deployment", "Arquebuses", "Atlatl", "Bow", "Bows", "Crossbows", "Hand Cannon", "Pistols", "Repeating Crossbows", "Short Bows", "Shortbows", "Slings", "Thrown Weapon", "Thrown Weapons", "Throwing Weapons", "Throwing Axes", "Pilum", "Testudo", "Light Ballista", "Big Shield", "Blast", "Breath Attack", "Brutal", "Crushing Strength", "Devastating", "Dread", "Elite", "Ensnare", "Foulkon", "Fury", "Headstrong", "Indirect Fire", "Individual", "Inspiring", "Iron Resolve", "Nimble", "Pathfinder", "Phalanx", "Piercing", "Rallying", "Reload!", "Skirmisher", "Stealthy", "Strider", "Thunderous Charge", "Vanguard", "Very Inspiring", "Vicious", "Yellow Bellied", "Fly", "Lifeleech", "Regeneration", "Shambling", "Fireball", "Lightning Bolt", "Heal", "Bane-chant", "Wind Blast", "Surge", "Carnyx Horn", "Mercenary Commander", "Art of War", "Flank Refusal", "Warrior King", "Conqueror of Persia", "I Came", "I Saw", "I Conquered", "Engineer", "Raiding Party", "Greater Rallying", "Valhalla!", "The Lionheart", "Leader of a Divided Empire", "Sultan", "Battle Prayer", "Tlaxcaltec Allies", "Zweihander", "Freedom!", "Elite Scouting"]);
function kpFlags(l) {
  const out = {};
  l.units.forEach(e => { const p = khProfile(l, e); if (p) p.sp.map(kpClean).forEach(s => { const b = s.replace(/ \(.*$/, "").trim(); if (!b || KP_KNOWN.has(b) || /^Height|Range$|base$|Attacks$/.test(s)) return; (out[s] = out[s] || new Set()).add(p.b.name); }); });
  return Object.entries(out).map(([k, v]) => `${k} (${[...v].join(", ")})`);
}

function kpRand(rng, a, b) { return a + rng() * (b - a); }
function kpBlob(rng, x, y, rx, ry, n) {
  const P = [], rot = rng() * Math.PI;
  for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, k = kpRand(rng, 0.86, 1.1), px = Math.cos(t) * rx * k, py = Math.sin(t) * ry * k; P.push([x + px * Math.cos(rot) - py * Math.sin(rot), y + px * Math.sin(rot) + py * Math.cos(rot)]); }
  return apHull(P);
}
function kpTerrain(W, H, seed, den) {
  const rng = pcRng(seed), out = [], k = W * H / 3456 * ({l: 0.6, n: 1, h: 1.45}[den] || 1);
  const want = [["hill", 1], ["wood", 2.4], ["bldg", 0.9], ["field", 1], ["rock", 0.9], ["wall", 1.2], ["hedge", 1]];
  const bag = [];
  want.forEach(([t, n]) => { let c = n * k; while (c > 0) { if (c >= 1 || rng() < c) bag.push(t); c--; } });
  bag.forEach(t => {
    for (let tr = 0; tr < 60; tr++) {
      const x = kpRand(rng, 6, W - 6), y = kpRand(rng, 6, H - 6);
      let P;
      if (t === "bldg") P = kpRectC(x, y, Math.floor(rng() * 12) * 15, kpRand(rng, 2, 2.8), kpRand(rng, 1.5, 2), kpRand(rng, 1.5, 2));
      else if (t === "wall" || t === "hedge") P = kpRectC(x, y, Math.floor(rng() * 4) * 45 + kpRand(rng, -8, 8), kpRand(rng, 3, 4), 0.25, 0.25);
      else if (t === "field") P = kpRectC(x, y, kpRand(rng, 0, 90), kpRand(rng, 3.5, 4.5), kpRand(rng, 2.5, 3.2), kpRand(rng, 2.5, 3.2));
      else if (t === "hill") P = kpBlob(rng, x, y, kpRand(rng, 5.5, 7), kpRand(rng, 4, 5), 16);
      else if (t === "wood") P = kpBlob(rng, x, y, kpRand(rng, 3.5, 4.6), kpRand(rng, 2.7, 3.6), 14);
      else P = kpBlob(rng, x, y, kpRand(rng, 2.6, 3.6), kpRand(rng, 2, 2.6), 9);
      if (P.some(p => p[0] < 1 || p[1] < 1 || p[0] > W - 1 || p[1] > H - 1)) continue;
      if (t === "bldg" && Math.abs(y - H / 2) > H / 2 - 12) continue;
      if (out.some(o => apPolyD(o.p, P) < 5)) continue;
      out.push({k: t, p: P, bb: apBB(P), x, y, s: Math.floor(rng() * 1e6)});
      break;
    }
  });
  return out;
}
function kpScnTer(scn, W, H, seed, den) {
  const T = kpTerrain(W, H, seed, den), rng = pcRng(seed + 7);
  if (scn === 5) return T.filter(t => kpTk(t) !== "blocking" || apPolyD(t.p, kpRectC(W / 2, H / 2, 0, 1, 1, 1)) > 0.5);
  if (scn === 7) { const x = W - 24, P = [[x, 0], [W, 0], [W, H], [x, H]]; return T.filter(t => t.k !== "hill" && t.bb[2] < x - 1).concat([{k: "hill", p: P, bb: apBB(P), x: W - 12, y: H / 2, s: 1}]); }
  if (scn === 8) {
    const c = W / 2, P = [[c - 6, 0], [c + 6, 0], [c + 6, H], [c - 6, H]], out = [{k: "road", p: P, bb: apBB(P), x: c, y: H / 2, s: 1}];
    [-1, 1].forEach(sg => { let y = kpRand(rng, 1.2, 4); while (y < H - 8) { const l = kpRand(rng, 9, 12), h = Math.min(l, H - 1 - y), x = c + sg * 9.2, w = kpBlob(rng, x, y + h / 2, 3, 3, 14), bb = apBB(w), q = w.map(p => [x + (p[0] - (bb[0] + bb[2]) / 2) * 5.6 / (bb[2] - bb[0]), y + h / 2 + (p[1] - (bb[1] + bb[3]) / 2) * h / (bb[3] - bb[1])]); out.push({k: "wood", p: q, bb: apBB(q), x, y: y + h / 2, s: Math.floor(rng() * 1e6)}); y += h + kpRand(rng, 3.5, 6); } });
    return out.concat(T.filter(t => t.bb[2] < c - 13 || t.bb[0] > c + 13));
  }
  return T;
}
const kpBoardW = pts => pts <= 1500 ? 48 : 72 + 36 * Math.floor(Math.max(0, pts - 2000) / 1000);

function kpNew(pl, ol, opt) {
  const size = Math.max(khLimitOf(pl), khLimitOf(ol)), W0 = kpBoardW(size), H = 48;
  const scn = opt.scn === "r" ? kpRollScn() : +opt.scn || 1, dif = SK_DIF[opt.dif] ? opt.dif : "n";
  const W = scn > 6 ? Math.max(72, W0) : W0, lim = [khLimitOf(pl), khLimitOf(ol)], tot = [khPts(pl), khPts(ol)];
  const small = lim[0] !== lim[1] ? (lim[0] < lim[1] ? 0 : 1) : tot[0] <= tot[1] ? 0 : 1, att = scn < 7 ? null : opt.role === "a" ? 0 : opt.role === "d" ? 1 : scn === 7 ? 1 - small : small;
  const mk = (l, side) => l.units.filter(e => khProfile(l, e)).map((e, i) => Object.assign(kpMk(l, e, side, (side ? "e" : "p") + (i + 1)), {lbl: String(i + 1)}));
  const g = {v: 1, W, H, size, scn, dif, names: [pl.name, ol.name], pnp: opt.pnp || null, fac: [pl.faction, ol.faction], units: mk(pl, 0).concat(mk(ol, 1)), ter: kpScnTer(scn, W, H, Math.floor(Math.random() * 1e9), opt.ter), att, lim, obj: [], loot: [], safe: [0, 0], phase: "roll", turn: 0, side: 0, maxTurn: scn > 6 ? 5 : 6, log: [], eSeed: Math.floor(Math.random() * 1e9), vp: [0, 0], first: 0, ai: [1, SK_DIF[dif][3]], err: [0, SK_DIF[dif][1]]};
  KP.g = g; KP.busy = false; KP.place = null; KP.sel = null; KP.view = null; KP.menu = null; KP.meas = null; KP.rq = []; KP.ord = null; KP.notes = [];
  kpLog(`${KP_SCN[scn]} ${size} points on a ${W}" × ${H}" table: ${pl.name} against ${ol.name}.`);
  kpSave();
}
function kpLog(t, side) { const g = KP.g; g.log.push({r: g.turn, s: side == null ? -1 : side, t: pcNar(g, t)}); if (g.log.length > 500) g.log.splice(0, g.log.length - 500); }
function kpNote(t, side, icon) { if (KP.fast) return; KP.notes.push({t: pcNar(KP.g, t), s: side, i: icon || "", at: Date.now()}); }
function kpSave() { if (KP.nosave) return; try { localStorage.setItem(KP_LS, JSON.stringify(KP.g)); } catch (e) {} }
function kpLoadSaved() { try { const g = JSON.parse(localStorage.getItem(KP_LS) || "null"); return g && g.v === 1 && g.units ? g : null; } catch (e) { return null; } }

function kpQ(lab, dice, res, pr) { if (!KP.fast) KP.rq.push({lab, dice, res, pr}); }
function kpShow(cb, title, sub) {
  const rq = KP.rq.slice(); KP.rq = [];
  if (!rq.length || KP.fast || !KP.show || rq.some(r => r.dice.length > KHD_MAX3D)) { cb(); return; }
  KP.busy = true;
  const go = () => { KP.busy = false; cb(); };
  kpSave(); kpRender();
  const pics = pcSides(rq, kpUnit);
  if (!pcDice(() => rq.map((r, i) => ({label: r.lab, dice: r.dice, res: r.res, pics: pics[i]})), `<b>${esc(title || "Dice")}</b><small>${esc(sub || "")}</small>`, null, go, "kh")) go();
}
function kpRollOff(what) {
  const w = [];
  let a, b;
  do { a = kpRoll(6); b = kpRoll(6); w.push([a, b]); } while (a === b);
  w.forEach(([p, q], i) => kpQ(`${i ? "Tie, roll again: " : ""}${what} (blue you, red AI)`, [pcDie("d6", p, "S", p > q), pcDie("d6", q, "A", q > p)]));
  return {win: a > b ? 0 : 1, a, b};
}

function kpMirror() {
  const g = KP.g, m = p => [g.W - p[0], g.H - p[1]];
  g.ter.forEach(t => { t.p = t.p.map(m); t.bb = apBB(t.p); [t.x, t.y] = m([t.x, t.y]); });
  (g.obj || []).concat(g.loot || []).forEach(o => { [o.x, o.y] = m([o.x, o.y]); });
}
function kpZones(side) {
  const g = KP.g, H = g.H, W = g.W;
  if (g.scn === 7) return side === g.att ? [[0, 0, W - 36, H]] : [[W - 24, 0, W - 12, H]];
  if (g.scn === 8) {
    if (side !== g.att) return [[W / 2 - 6, 0, W / 2 + 6, H]];
    const Z = [[0, 0, W / 2 - 18, H], [W / 2 + 18, 0, W, H]];
    return g.phase === "deploy" && g.altS != null ? [Z[g.altS]] : Z;
  }
  return side ? [[0, 0, g.W, H / 2 - 12]] : [[0, H / 2 + 12, g.W, H]];
}
const kpRoad = u => KP.g.scn === 8 && u.side !== KP.g.att;
function kpDefA(u, z) { const g = KP.g; return g.scn < 7 ? (u.side ? 180 : 0) : kpRoad(u) ? (g.f8 != null ? g.f8 : 0) : (z[0] + z[2]) / 2 < g.W / 2 ? 90 : 270; }
function kpPtD(u, x, y) { const P = kpCorners(u); return apInPoly([x, y], P) ? 0 : Math.min(...P.map((a, i) => apSegD([x, y], a, P[(i + 1) % 4]))); }
const kpCarry = u => !kpInd(u);
function kpHolds(o) {
  const n = [0, 0];
  KP.g.units.forEach(u => { if (kpIn(u) && kpCarry(u) && kpPtD(u, o.x, o.y) <= 3) n[u.side]++; });
  return n[0] && !n[1] ? 0 : n[1] && !n[0] ? 1 : -1;
}
function kpObjWhy(x, y) {
  const g = KP.g, L = g.scn === 5 ? g.loot : g.obj;
  if (x < 0.5 || y < 0.5 || x > g.W - 0.5 || y > g.H - 0.5) return "Off the table";
  if (L.some(o => Math.hypot(o.x - x, o.y - y) < 12 + (g.scn === 5 ? -0.001 : 0.001))) return `Must be ${g.scn === 5 ? "at least" : "more than"} 12" from the others`;
  if (g.ter.some(t => kpTk(t) === "blocking" && apInPoly([x, y], t.p))) return "Not in blocking terrain";
  return "";
}
function kpObjSpots() {
  const g = KP.g, S = [];
  if (g.scn === 5) { for (let x = 1; x < g.W; x++) if (!kpObjWhy(x, g.H / 2)) S.push([x, g.H / 2]); return S; }
  for (let x = 2; x < g.W - 1; x += 2) for (let y = 2; y < g.H - 1; y += 2) if (!kpObjWhy(x, y)) S.push([x, y]);
  return S;
}
function kpObjStart() {
  const g = KP.g;
  if (g.scn === 5) { g.loot = [{x: g.W / 2, y: g.H / 2}]; g.objN = 2; }
  else { const d = kpRoll(6); g.objN = Math.ceil(d / 2) + 4; kpQ("How many markers? (D3+4)", [pcDie("d6", d, "W")], `${g.objN} markers`); }
  const w = kpRollOff("Who places the first marker?");
  g.objS = w.win; g.objT = g.objN;
  kpLog(`${g.scn === 5 ? "One loot counter lies in the centre, two more are placed" : `${g.objN} markers are placed`}. ${w.win ? "The AI places" : "You place"} the first one.`, w.win);
  g.phase = "obj";
  kpShow(kpObjNext, w.win ? "The AI places first" : "You place first", "");
}
function kpObjNext() {
  const g = KP.g, S = g.objN > 0 ? kpObjSpots() : [];
  KP.mk = null;
  if (!S.length) { g.objDone = true; g.phase = "roll"; if (KP.auto) kpStartRoll(); else { kpSave(); kpRender(); } return; }
  if (kpAI(g.objS)) {
    const b = S.map(q => [q, pcErrH(`${g.eSeed}:obj:${g.objN}:${q}`) * 14 - Math.abs(q[1] - g.H / 2) * 0.7 - Math.abs(q[0] - g.W / 2) * 0.12]).sort((p, q) => q[1] - p[1])[0][0];
    kpObjPut(b[0], b[1]);
    return;
  }
  kpSave(); kpRender();
}
function kpObjPut(x, y) { const g = KP.g; (g.scn === 5 ? g.loot : g.obj).push({x, y}); kpLog(`${g.objS ? "The AI places" : "You place"} a ${g.scn === 5 ? "loot counter" : "marker"}.`, g.objS); g.objN--; g.objS = 1 - g.objS; kpObjNext(); }
function kpObjTap(p) { const g = KP.g, x = Math.round(p.x * 2) / 2, y = g.scn === 5 ? g.H / 2 : Math.round(p.y * 2) / 2; KP.mk = {x, y, why: kpObjWhy(x, y)}; kpRender(); }

function kpTakeLoot(u, n) { u.loot = (u.loot || []).concat(Array(n).fill(1)); if (u.sp0 == null) u.sp0 = u.sp; u.sp = Math.min(5, u.sp0); }
function kpDropLoot(u, x, y) { const g = KP.g, n = (u.loot || []).length; for (let i = 0; i < n; i++) g.loot.push({x: x + i * 0.8, y}); u.loot = []; if (u.sp0 != null) { u.sp = u.sp0; u.sp0 = null; } }
function kpPickup(side) {
  const g = KP.g;
  if (g.scn !== 5) return;
  g.loot = g.loot.filter(o => {
    const T = g.units.filter(u => kpIn(u) && kpPtD(u, o.x, o.y) <= 0.5);
    if (T.some(u => u.side !== side)) return true;
    const u = T.filter(kpCarry).sort((a, b) => kpPtD(a, o.x, o.y) - kpPtD(b, o.x, o.y))[0];
    if (!u) return true;
    kpTakeLoot(u, 1);
    kpLog(`${kpNm(u)} picks up a loot counter.`, side); kpNote(`${kpNm(u)} has the loot`, side, "💰");
    return false;
  });
  kpScoreNow();
}
const kpAtEdge = u => { const Y = kpCorners(u).map(p => p[1]); return u.side ? Math.min(...Y) < 0.3 : Math.max(...Y) > KP.g.H - 0.3; };
function kpLeave(u) { const g = KP.g, n = u.loot.length; g.safe[u.side] += n; u.loot = []; u.off = true; u.ord = u.ord || "adv"; kpLog(`${kpNm(u)} leaves the table with ${kpPl(n, "loot counter")}.`, u.side); kpNote(`${kpNm(u)} got away with the loot`, u.side, "💰"); kpScoreNow(); }
const kpInZone = (P, z) => P.every(p => p[0] >= z[0] - 0.01 && p[0] <= z[2] + 0.01 && p[1] >= z[1] - 0.01 && p[1] <= z[3] + 0.01);

function kpStartRoll() {
  const g = KP.g;
  if (g.scn > 6) { kpLog(`${g.att ? "The AI attacks, you defend" : "You attack, the AI defends"}. The ${g.scn === 7 ? "attacker" : "defender"} places first.`); kpStartDeploy(g.scn === 7 ? g.att : 1 - g.att); return; }
  if (g.scn > 3 && !g.objDone) { kpObjStart(); return; }
  const r = kpRollOff("Pick a table edge");
  g.rollWin = r.win;
  kpLog(`Roll for table edges: you ${r.a}, AI ${r.b}. ${r.win ? "The AI picks its edge and places first." : "You pick your edge and place first."}`, r.win);
  kpShow(() => { if (kpAI(r.win)) { if (kpRoll(2) === 1) kpMirror(); kpStartDeploy(r.win); } else { g.phase = "zone"; kpSave(); kpRender(); } }, r.win ? "The AI won the roll" : "You won the roll", "");
}
function kpStartDeploy(first) {
  const g = KP.g;
  g.phase = "deploy"; g.depSide = first; g.depN = [1, 1]; g.depFirst = first; g.altS = null;
  [0, 1].forEach(s => {
    const why = ["Elite Scouting", "Raiding Party", "Art of War"].find(w => g.units.some(u => u.side === s && (u.vet === w || kpHas(u, w))));
    if (!why) return;
    const d = kpRoll(6);
    g.depN[1 - s] = Math.ceil(d / 2) + 1;
    kpQ(`${why}: ${s ? "you" : "the AI"} must place D3+1 units first`, [pcDie("d6", d, s ? "A" : "S")]);
    kpLog(`${why}: ${s ? "you" : "the AI"} must place ${g.depN[1 - s]} units before set-up alternates.`, s);
  });
  kpShow(kpDeployNext, "Before set-up", "");
}
const kpToDeploy = side => KP.g.units.filter(u => u.side === side && u.x == null && !u.dead);
function kpDeployNext() {
  const g = KP.g;
  if (!kpToDeploy(0).length && !kpToDeploy(1).length) { kpEndDeploy(); return; }
  if (!kpToDeploy(g.depSide).length) g.depSide = 1 - g.depSide;
  if (kpAI(g.depSide)) { kpAIDeployFor(g.depSide); kpDepDone(); return; }
  const L = kpToDeploy(g.depSide);
  if (!KP.place || !L.some(u => u.id === KP.place.id)) KP.place = {id: L[0].id, x: null, y: null, a: kpDefA(L[0], kpZones(g.depSide)[0])};
  kpSave(); kpRender();
}
function kpDepDone() {
  const g = KP.g, s = g.depSide;
  g.depN[s]--;
  if (g.scn === 8 && s === g.att) { if (KP.lastP) g.altS = KP.lastP.x < g.W / 2 ? 1 : 0; }
  if (g.depN[s] > 0 && kpToDeploy(s).length) { kpDeployNext(); return; }
  g.depN[s] = 1; g.depSide = 1 - s;
  kpDeployNext();
}
function kpPlaceWhy(u, x, y, a) {
  const g = KP.g, P = kpCorners(u, x, y, a);
  if (!kpZones(u.side).some(z => kpInZone(P, z))) return g.scn === 8 && u.side === g.att && g.altS != null ? "Set-up alternates between the two sides of the road" : "Must be wholly in your set-up area";
  if (kpRoad(u) && (a % 180 || (g.f8 != null && g.f8 !== a && g.units.some(v => v !== u && v.side === u.side && kpIn(v))))) return "All units on the road must face the same long table edge";
  return kpRestWhy(u, x, y, a, 1);
}
function kpRestWhy(u, x, y, a, dep) {
  const g = KP.g, P = kpCorners(u, x, y, a), r = kpRad(u);
  if (kpOff(P)) return "Would leave the table";
  for (const t of g.ter) if ((kpTk(t) === "blocking" || (kpTk(t) === "obstacle" && kpEng(u) && !dep)) && apOverlap(P, t.p, -0.01)) return `On top of ${KP_TER[t.k][0].toLowerCase()}`;
  for (const v of g.units) {
    if (v === u || !kpIn(v) || Math.hypot(v.x - x, v.y - y) > r + kpRad(v) + 1.1) continue;
    const d = apPolyD(P, kpCorners(v));
    if (v.side === u.side ? d < 0.04 : d < 0.985) return v.side === u.side ? `Touches ${v.nm}` : `Within 1" of ${v.nm}`;
  }
  return "";
}
function kpPlaceTap(p) {
  const g = KP.g, pl = KP.place;
  if (!pl) return;
  const u = kpUnit(pl.id), Z = kpZones(u.side).slice().sort((A, B) => Math.abs((A[0] + A[2]) / 2 - p.x) - Math.abs((B[0] + B[2]) / 2 - p.x))[0];
  const zk = Z.join();
  if (g.scn > 6 && pl.zk !== zk) { pl.zk = zk; if (!kpRoad(u)) pl.a = kpDefA(u, Z); }
  const P = kpCorners(u, 0, 0, pl.a), bb = apBB(P);
  pl.x = Math.max(Z[0] - bb[0], Math.min(Z[2] - bb[2], p.x));
  pl.y = Math.max(Z[1] - bb[1] + 0.01, Math.min(Z[3] - bb[3], p.y));
  pl.why = kpPlaceWhy(u, pl.x, pl.y, pl.a);
  kpRender();
}
function kpPlaceRot(d) { const pl = KP.place; pl.a = (pl.a + d + 360) % 360; if (pl.x != null) kpPlaceTap(pl); else kpRender(); }
function kpFits(u) {
  const g = KP.g, k = `${u.id}:${g.units.filter(kpIn).length}:${g.altS}`;
  if (KP.fitC && KP.fitC.k === k) return KP.fitC.v;
  const f = () => kpZones(u.side).some(z => (g.scn === 8 && kpRoad(u) ? [g.f8 != null ? g.f8 : 0] : [0, 90]).some(a => { const bb = apBB(kpCorners(u, 0, 0, a)); for (let i = 0; i <= 40; i++) for (let j = 0; j <= 40; j++) if (!kpPlaceWhy(u, kpMix(z[0] - bb[0], z[2] - bb[2], i / 40), kpMix(z[1] - bb[1], z[3] - bb[3], j / 40), a)) return true; return false; }));
  let v = f();
  if (!v && g.altS != null) { g.altS = null; v = f(); }
  KP.fitC = {k: `${u.id}:${g.units.filter(kpIn).length}:${g.altS}`, v};
  return v;
}
function kpPlaceDone() {
  const pl = KP.place, u = pl && kpUnit(pl.id);
  if (!u || pl.x == null || kpPlaceWhy(u, pl.x, pl.y, pl.a)) return;
  Object.assign(u, {x: pl.x, y: pl.y, a: pl.a});
  if (kpRoad(u)) KP.g.f8 = pl.a;
  KP.lastP = u;
  KP.place = null;
  if (KP.g.phase === "redep") { kpLog(`${u.side ? "The AI redeploys" : "You redeploy"} ${kpNm(u)}.`, u.side); KP.g.redN[u.side]--; KP.sel = null; kpRedepNext(); return; }
  kpLog(`${u.side ? "The AI places" : "You place"} ${kpNm(u)}.`, u.side);
  kpDepDone();
}
const kpNm = u => `${u.lbl} ${u.nm}`;
function kpRole(u) {
  if (kpEng(u)) return "eng";
  if (u.hero && kpInd(u)) return "hero";
  if (u.guns.length && u.guns[0].r >= 18 && u.me >= 5 || (u.guns.length && u.guns[0].r >= 18 && !u.me)) return "shoot";
  if (/Cav/.test(u.type) || u.type === "Monster" || u.sp >= 8) return "cav";
  return "foot";
}
function kpAIDeploy() { kpAIDeployFor(1); }
function kpAIDeployFor(side, one) {
  const g = KP.g, order = {foot: 0, shoot: 1, eng: 2, cav: 3, hero: 4};
  const u = one || kpToDeploy(side).sort((a, b) => order[kpRole(a)] - order[kpRole(b)] || b.pts - a.pts)[0];
  const Z = kpZones(side), foes = g.units.filter(v => v.side !== side && kpIn(v)), mine = g.units.filter(v => v.side === side && kpIn(v)), role = kpRole(u);
  let best = null;
  Z.forEach(z => {
    const tall = g.scn > 6, tx = g.W / 2, ty = g.H / 2;
    const face = !tall ? (side ? 180 : 0) : (z[0] + z[2]) / 2 < tx ? 90 : (z[0] + z[2]) / 2 > tx + 1 ? 270 : null;
    (kpRoad(u) ? (g.f8 != null ? [g.f8] : [0, 180]) : [face == null ? 90 : face]).forEach(a => {
      const F = apFwd(a), bb = apBB(kpCorners(u, 0, 0, a)), n = 26, m = 5;
      for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
        const f = i / n, e = j / m;
        const x = tall ? kpMix(z[0] - bb[0], z[2] - bb[2], e) : kpMix(z[0] - bb[0], z[2] - bb[2], f), y = tall ? kpMix(z[1] - bb[1], z[3] - bb[3], f) : kpMix(z[1] - bb[1] + 0.02, z[3] - bb[3] - 0.02, e);
        if (kpPlaceWhy(u, x, y, a)) continue;
        const depth = Math.abs((tx - x) * F[0] + (ty - y) * F[1]), side1 = Math.abs((x - tx) * F[1]) + Math.abs((y - ty) * F[0]);
        let s = 0;
        const span = (tall ? g.H : g.W) / 2;
        if (role === "foot") s -= depth * 0.6 + side1 * 0.35;
        else if (role === "shoot") s -= Math.abs(depth - 14) * 0.5 + side1 * 0.3;
        else if (role === "eng") s -= Math.abs(depth - 20) * 0.6 + side1 * 0.25;
        else if (role === "cav") s -= Math.abs(side1 - span * 0.68) * 0.5 + depth * 0.35;
        else s -= Math.abs(depth - 18) * 0.5;
        mine.forEach(v => { const dd = Math.hypot(v.x - x, v.y - y); if (role === "hero") s += Math.max(0, 7 - dd) * 0.35; else { const gap = apPolyD(kpCorners(u, x, y, a), kpCorners(v)); if (gap < 0.8) s -= 3; const ahead = (v.x - x) * F[0] + (v.y - y) * F[1], lat = Math.abs((v.x - x) * F[1] - (v.y - y) * F[0]); if (ahead > 1 && lat < (v.w + u.w) / 2 - 0.3) s -= role === "eng" || role === "shoot" ? 7 : 5; if (ahead < -1 && lat < (v.w + u.w) / 2 - 0.3) s -= 5; } });
        foes.forEach(v => { const dd = Math.hypot(v.x - x, v.y - y); if (kpRole(v) === "eng" || kpRole(v) === "shoot") { if (role === "cav") s += Math.max(0, 40 - dd) * 0.05; } else if (role === "shoot" || role === "foot") s += Math.max(0, 36 - dd) * 0.05; });
        const front = kpRectC(x, y, a, u.w / 2, u.d / 2 + 9, 0);
        g.ter.forEach(t => { const k = kpTk(t); if (role !== "hero" && apOverlap(front, t.p)) s -= k === "blocking" ? 9 : k === "difficult" ? (kpHas(u, "Pathfinder") ? 0 : 3) : k === "obstacle" ? 1.5 : 0; if (k === "hill" && apOverlap(kpCorners(u, x, y, a), t.p) && (role === "eng" || role === "shoot")) s += 6; });
        s += pcErrH(`${g.eSeed}:dep:${u.id}:${i}:${j}:${a}`) * (g.dif === "e" ? 9 : g.dif === "n" ? 4 : 1.5);
        if (!best || s > best.s) best = {s, x, y, a};
      }
    });
  });
  if (!best && g.altS != null) { g.altS = null; kpAIDeployFor(side, u); return; }
  if (!best) { u.dead = true; u.nodep = true; kpLog(`${kpNm(u)} does not fit in the set-up area and is left out.`, side); return; }
  Object.assign(u, {x: best.x, y: best.y, a: best.a});
  if (kpRoad(u)) g.f8 = best.a;
  KP.lastP = u;
  kpLog(`${side ? "The AI places" : "Placed"} ${kpNm(u)}.`, side);
}
const kpMix = (a, b, f) => a + (b - a) * f;
function kpEndDeploy() {
  const g = KP.g;
  KP.place = null; g.altS = null;
  kpLog("Both armies are set up.");
  g.redN = [0, 1].map(s => {
    let n = 2 * g.units.filter(u => u.side === s && kpIn(u) && kpHas(u, "Flank Refusal")).length;
    if (g.units.some(u => u.side === s && kpIn(u) && kpHas(u, "Art of War"))) { const d = kpRoll(6); n += Math.ceil(d / 2); kpQ(`Art of War: ${s ? "the AI" : "you"} may redeploy D3 units`, [pcDie("d6", d, s ? "A" : "S")]); }
    if (n) kpLog(`${s ? "The AI" : "You"} may redeploy ${kpPl(n, "unit")}.`, s);
    return n;
  });
  g.phase = "redep"; g.side = g.depFirst;
  kpShow(kpRedepNext, "Redeployment", "");
}
function kpRedepNext() {
  const g = KP.g;
  if (!g.redN[g.side]) g.side = 1 - g.side;
  if (!g.redN[g.side]) { kpVangStart(); return; }
  if (!kpAI(g.side)) { kpSave(); kpRender(); return; }
  const s = g.side, foes = g.units.filter(v => v.side !== s && kpIn(v)), F = u => Math.min(...foes.map(v => Math.hypot(v.x - u.x, v.y - u.y)));
  const u = g.units.filter(v => v.side === s && kpIn(v) && !v.red && !v.hero && !kpEng(v)).sort((a, b) => F(b) - F(a))[0];
  if (!u) { g.redN[s] = 0; kpRedepNext(); return; }
  const o = [u.x, u.y, u.a];
  u.red = 1; u.x = null;
  kpAIDeployFor(s, u);
  if (u.nodep) { [u.x, u.y, u.a] = o; u.dead = false; u.nodep = false; }
  g.redN[s]--;
  kpRedepNext();
}
const kpVangL = s => KP.g.units.filter(u => u.side === s && kpIn(u) && kpHas(u, "Vanguard") && !u.vg);
function kpVangStart() {
  const g = KP.g, L = [kpVangL(0), kpVangL(1)];
  KP.sel = null; KP.ord = null; KP.place = null;
  if (g.scn > 6 || !(L[0].length + L[1].length)) { if (g.scn > 6 && L[0].length + L[1].length) kpLog("Vanguard is not used in this scenario."); kpReady(); return; }
  g.phase = "vang"; g.side = L[0].length ? 0 : 1;
  if (L[0].length && L[1].length) { const r = kpRollOff("Who makes the first Vanguard move?"); g.side = r.win; kpLog(`Vanguard roll: you ${r.a}, AI ${r.b}.`, r.win); }
  kpShow(kpVangNext, "Vanguard", "");
}
function kpVangNext() {
  const g = KP.g;
  if (!kpVangL(g.side).length) g.side = 1 - g.side;
  const L = kpVangL(g.side);
  if (!L.length) { kpReady(); return; }
  if (!kpAI(g.side)) { kpSave(); kpRender(); return; }
  const u = L[0], b = kpCandScores(u).find(c => c.o === "adv" || c.o === "dbl");
  if (b) { kpDoOrder(u, b.o, b.legs); u.ord = null; }
  kpVangEnd(u);
}
function kpVangEnd(u) { u.vg = 1; KP.g.side = 1 - u.side; KP.sel = null; KP.ord = null; kpLater(kpVangNext, 250); }
function kpReady() { const g = KP.g; g.phase = "ready"; g.side = pcMe0(g); kpSave(); kpRender(); }

function kpOpen() {
  let el = document.getElementById("kp");
  if (!el) {
    el = document.createElement("div");
    el.id = "kp";
    el.className = "sk kp";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Kings of War: Historical, play");
    document.body.appendChild(el);
    el.addEventListener("click", kpClick);
    el.addEventListener("change", kpChange);
  }
  if (!KP.g) { const s = kpLoadSaved(); if (s && s.phase !== "over") KP.saved = s; }
  el.classList.add("open");
  document.body.classList.add("sk-on");
  try { localStorage.setItem(KP_LS + ":open", "1"); } catch (e) {}
  if (matchMedia("(pointer:coarse)").matches) pcFull(true);
  if (!KP.fsL) { KP.fsL = true; const f = () => { const e = document.getElementById("kp"); if (e && e.classList.contains("open") && KP.g) kpRender(); }; document.addEventListener("fullscreenchange", f); window.addEventListener("resize", f); }
  kpRender();
}
function kpClose() {
  pcPnpOn(null);
  if (KP.sim) kpSimEnd();
  clearTimeout(KP.timer);
  const el = document.getElementById("kp");
  if (el) el.classList.remove("open");
  document.body.classList.remove("sk-on");
  try { localStorage.removeItem(KP_LS + ":open"); } catch (e) {}
  pcFull(false);
}
function kpResume() {
  if (!KP.saved) return;
  if (pcNetResume(KP)) return;
  Object.assign(KP, {busy: false, g: KP.saved, saved: null, view: null, place: null, ord: null, rq: [], notes: [], sel: null});
  const g = KP.g;
  if (g.phase === "deploy") kpDeployNext();
  else if (g.phase === "obj") kpObjNext();
  else if (g.phase === "redep") kpRedepNext();
  else if (g.phase === "vang") kpVangNext();
  else if (g.phase === "melee") kpMeleeNext();
  else if (kpAI(g.side) && g.phase === "move") kpAIMove();
  else if (kpAI(g.side) && g.phase === "shoot") kpAIShoot();
  else kpRender();
}
window.addEventListener("load", () => {
  let re = false;
  try { re = localStorage.getItem(KP_LS + ":open") === "1"; } catch (e) {}
  if (!re || typeof game === "undefined" || game !== "kh") return;
  setTimeout(() => { try { kpOpen(); if (KP.saved) kpResume(); } catch (e) {} }, 60);
});

function kpApplyView() {
  if (KP.vRaf) return;
  KP.vRaf = requestAnimationFrame(() => {
    KP.vRaf = 0;
    const svg = document.getElementById("kpSvg");
    if (!svg) return;
    svg.setAttribute("viewBox", pcVB(KP, KP.g.W, KP.g.H));
    svg.style.setProperty("--lz", pcLz(svg, .82, 13, KP.g.W));
    document.querySelectorAll("#kp .sk-float").forEach(x => x.remove());
    const r = document.querySelector("#kp .sk-vreset");
    if (r) r.hidden = !KP.view;
    kpFloat();
  });
}
function kpZoomAt(cx, cy, f) { if (pcZoomAt(KP, document.getElementById("kpSvg"), KP.g.W, KP.g.H, cx, cy, f)) kpApplyView(); }
function kpPt(ev) {
  const svg = document.getElementById("kpSvg"), m = svg && svg.getScreenCTM();
  if (!m) return {x: 0, y: 0};
  const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
  const p = pt.matrixTransform(m.inverse());
  return {x: p.x, y: p.y};
}
function kpHit(p) {
  const L = KP.g.units.filter(kpIn);
  return L.find(u => apInPoly([p.x, p.y], kpCorners(u))) || L.filter(u => Math.hypot(u.x - p.x, u.y - p.y) < 1.1).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0] || null;
}
function kpDragPick(ev) {
  const pl = KP.place, p = kpPt(ev);
  if (pl && pl.x != null) { const u = kpUnit(pl.id); return apInPoly([p.x, p.y], kpCorners(u, pl.x, pl.y, pl.a)) || Math.hypot(p.x - pl.x, p.y - pl.y) < 1.2 ? u : null; }
  return kpOrdPick(p);
}
function kpDragMove(svg, ev) {
  const D = KP.drag;
  if (!D) return;
  if (!D.moved && Math.hypot(ev.clientX - D.x, ev.clientY - D.y) < 5) return;
  if (!D.moved) { const p0 = kpPt({clientX: D.x, clientY: D.y}), o = KP.place || KP.ord.r; D.ox = o.x - p0.x; D.oy = o.y - p0.y; }
  D.moved = true; KP.dragT = Date.now();
  const p = kpPt(ev);
  if (KP.place) kpPlaceTap({x: p.x + D.ox, y: p.y + D.oy}); else if (KP.ord) kpOrdTap({x: p.x + D.ox, y: p.y + D.oy});
}
function kpDragEnd() { if (KP.drag && KP.drag.moved) KP.dragT = Date.now(); KP.drag = null; }
function kpBoardClick(ev) {
  if (KP.dragT && Date.now() - KP.dragT < 300) return;
  const g = KP.g, p = kpPt(ev);
  if (KP.menu) { KP.menu = null; kpRender(); return; }
  if (g.phase === "obj") { if (!kpAI(g.objS)) kpObjTap(p); return; }
  if (KP.place && (g.phase === "deploy" || g.phase === "redep")) { kpPlaceTap(p); return; }
  const h = kpHit(p);
  if (KP.ord && KP.ord.o !== "ch" && !(h && h.side === kpMe() && !h.ord && h.id !== KP.ord.id)) { kpOrdTap(p); return; }
  if (h) { kpSelect(h.id); return; }
  if (g.rg) return;
  KP.sel = null; KP.ord = null;
  kpRender();
}

const kpF = n => (+n).toFixed(2);
const kpPts = P => P.map(p => kpF(p[0]) + "," + kpF(p[1])).join(" ");
function kpFig(u) {
  const t = u.type, n = u.nm;
  if (/dog/i.test(n)) return "Dg";
  if (/engine/i.test(t)) return /bolt|catapult|mangonel|trebuchet|lancer|rocket/i.test(n) ? "En" : "Cn";
  if (/elephant|hannibal/i.test(n)) return "El";
  if (/giant$/i.test(n)) return "Sw";
  if (/winged beast|wyrm|phoenix|beast|\(mon|^mon/i.test(n + t)) return "Be";
  if (/Large Cav/.test(t)) return "Ch";
  if (/Cav/.test(t)) return "Cv";
  if (/bow|archer|sling|javelin|skirmish|peltast|hand cannon|chu-ko/i.test(n)) return "Bw";
  if (/pike|foot companions|silver shields/i.test(n)) return "Pk";
  return /spear|triarii|spartan|band of|immortals|braves/i.test(n) ? "Sp" : "Sw";
}

const KP_FIGS = (() => {
  const man = '<path d="M-.3,.1C-.34,-.12 -.18,-.2 0,-.2S.34,-.12 .3,.1C.26,.24 -.26,.24 -.3,.1Z" class="kf-t"/>', helm = '<circle r=".15" cy="-.02" class="kf-h"/><path d="M0,-.16V.12" class="kf-c"/>', horse = '<path d="M0,-.52C.09,-.52 .1,-.42 .08,-.32C.17,-.22 .17,.2 .13,.34C.09,.44 -.09,.44 -.13,.34C-.17,.2 -.17,-.22 -.08,-.32C-.1,-.42 -.09,-.52 0,-.52Z" class="kf-hs"/><path d="M0,.4Q.04,.5 -.02,.56M0,-.44V-.24" class="kf-mn"/>';
  const S = {
    Sw: `<ellipse cx=".03" cy=".07" rx=".36" ry=".3" class="kf-sh"/>${man}<path d="M.28,-.02L.36,-.42" class="kf-st"/><circle cx="-.2" cy="-.17" r=".17" class="kf-s"/><circle cx="-.2" cy="-.17" r=".05" class="kf-b"/>${helm}`,
    Sp: `<ellipse cx=".03" cy=".07" rx=".36" ry=".3" class="kf-sh"/>${man}<path d="M.27,.38V-.72" class="kf-w"/><path d="M.27,-.86L.32,-.68H.22Z" class="kf-h"/><ellipse cx="-.16" cy="-.18" rx=".19" ry=".14" class="kf-s"/><circle cx="-.16" cy="-.18" r=".05" class="kf-b"/>${helm}`,
    Pk: `<ellipse cx=".03" cy=".07" rx=".36" ry=".3" class="kf-sh"/>${man}<path d="M.2,.5V-1.25" class="kf-w"/><path d="M.2,-1.42L.25,-1.2H.15Z" class="kf-h"/><circle cx="-.19" cy="-.12" r=".14" class="kf-s"/>${helm}`,
    Bw: `<ellipse cx=".03" cy=".07" rx=".34" ry=".28" class="kf-sh"/>${man}<path d="M-.32,-.2Q0,-.5 .32,-.2" class="kf-bw"/><path d="M-.32,-.2H.32M0,-.05V-.5" class="kf-ar"/>${helm}`,
    Cv: `<ellipse cx=".05" cy=".08" rx=".24" ry=".5" class="kf-sh"/>${horse}<g transform="translate(0 .04) scale(.62 .62)">${man}<path d="M.36,.3V-.85" class="kf-w"/><circle cx="-.3" cy="-.04" r=".2" class="kf-s"/>${helm}</g>`,
    Ch: `<ellipse cx=".05" cy=".08" rx=".4" ry=".5" class="kf-sh"/><g transform="translate(-.16 -.2) scale(.62)">${horse}</g><g transform="translate(.16 -.2) scale(.62)">${horse}</g><path d="M0,.1V-.2M-.36,.26H.36" class="kf-w"/><rect x="-.4" y=".14" width=".07" height=".26" rx=".03" class="kf-w2"/><rect x=".33" y=".14" width=".07" height=".26" rx=".03" class="kf-w2"/><path d="M-.24,.12H.24V.42Q0,.5 -.24,.42Z" class="kf-s"/><g transform="translate(-.09 .27) scale(.34)">${man}${helm}</g><g transform="translate(.1 .27) scale(.34)">${man}${helm}</g>`,
    El: `<ellipse cx=".05" cy=".07" rx=".34" ry=".5" class="kf-sh"/><path d="M0,-.36C.02,-.5 -.06,-.52 -.02,-.6" class="kf-tr"/><ellipse cy=".08" rx=".26" ry=".38" class="kf-el"/><ellipse cx="-.21" cy="-.24" rx=".12" ry=".09" class="kf-el"/><ellipse cx=".21" cy="-.24" rx=".12" ry=".09" class="kf-el"/><circle cy="-.28" r=".14" class="kf-el"/><rect x="-.2" y="-.1" width=".4" height=".36" rx=".04" class="kf-s"/><g transform="translate(0 .08) scale(.4)">${man}${helm}</g>`,
    Dg: `<ellipse cx=".04" cy=".06" rx=".17" ry=".4" class="kf-sh"/><path d="M0,-.46C.07,-.46 .09,-.34 .09,-.26C.14,-.12 .12,.18 .09,.28Q0,.36 -.09,.28C-.12,.18 -.14,-.12 -.09,-.26C-.09,-.34 -.07,-.46 0,-.46Z" class="kf-hs"/><path d="M0,.3Q.08,.42 .02,.5" class="kf-mn"/><path d="M-.1,-.18H.1" class="kf-c"/>`,
    Be: `<ellipse cx=".05" cy=".07" rx=".46" ry=".4" class="kf-sh"/><path d="M0,.2Q.12,.4 0,.56" class="kf-be2"/><path d="M-.08,-.12Q-.34,-.36 -.5,-.1Q-.4,-.08 -.38,.06Q-.28,0 -.24,.14Q-.14,.06 -.08,.18ZM.08,-.12Q.34,-.36 .5,-.1Q.4,-.08 .38,.06Q.28,0 .24,.14Q.14,.06 .08,.18Z" class="kf-s"/><path d="M0,-.52C.1,-.5 .06,-.34 .08,-.24C.16,-.1 .14,.16 0,.26C-.14,.16 -.16,-.1 -.08,-.24C-.06,-.34 -.1,-.5 0,-.52Z" class="kf-hs"/>`,
    Cn: `<ellipse cx=".04" cy=".06" rx=".34" ry=".44" class="kf-sh"/><path d="M-.12,.44L-.1,0M.12,.44L.1,0M-.3,.06H.3" class="kf-be"/><rect x="-.34" y="-.14" width=".09" height=".38" rx=".04" class="kf-w2"/><rect x=".25" y="-.14" width=".09" height=".38" rx=".04" class="kf-w2"/><path d="M-.1,.2L-.075,-.46H.075L.1,.2Q0,.28 -.1,.2Z" class="kf-h"/><g transform="translate(-.26 .36) scale(.36)">${man}${helm}</g><g transform="translate(.26 .36) scale(.36)">${man}${helm}</g>`,
    En: `<ellipse cx=".04" cy=".06" rx=".38" ry=".44" class="kf-sh"/><path d="M-.26,.4L-.12,-.1M.26,.4L.12,-.1M0,.42V-.42" class="kf-be"/><path d="M-.38,-.12Q0,-.42 .38,-.12" class="kf-bw"/><path d="M-.38,-.12L0,.16L.38,-.12" class="kf-ar"/><g transform="translate(-.28 .16) scale(.4)">${man}${helm}</g><g transform="translate(.28 .16) scale(.4)">${man}${helm}</g>`
  };
  return Object.entries(S).map(([k, v]) => `<g id="kf${k}">${v}</g>`).join("");
})();

function kpUnitSvg(u, x, y, a, cls) {
  const hw = u.w / 2, hd = u.d / 2, k = kpFig(u), ghost = /ghost/.test(cls || ""), q = Math.min(u.mw, u.md * (/Cv|Ch|El|En|Dg|Be|Cn/.test(k) ? .92 : 1.25)) * (/Cv|Dg/.test(k) ? 1.5 : 1.12), rng = pcRng(parseInt(u.id.slice(1)) * 7 + 3);
  let m = "";
  for (let r = u.rk - 1; r >= 0; r--) for (let f = 0; f < u.fl; f++) {
    if (r * u.fl + f >= u.n) continue;
    const jx = u.n > 1 ? (rng() - .5) * .1 : 0, jy = u.n > 1 ? (rng() - .5) * .1 : 0, ja = u.n > 1 ? (rng() - .5) * (u.irr ? 26 : 9) : 0;
    m += `<use href="#kf${k}" transform="translate(${kpF(-hw + (f + 0.5) * u.mw + jx)} ${kpF(-hd + (r + 0.5) * u.md + jy)}) rotate(${ja.toFixed(0)}) scale(${kpF(q)})"/>`;
  }
  const tip = Math.min(.5, hw * .6);
  return `<g class="kp-u s${u.side} ${cls || ""}${u.hero ? " hero" : ""}${u.wav ? " wav" : ""}${KP.sel === u.id && !ghost ? " sel" : ""}" transform="translate(${kpF(x)} ${kpF(y)}) rotate(${kpF(a)})">${ghost ? "" : `<g transform="rotate(${kpF(-a)}) translate(.14 .2) rotate(${kpF(a)})"><rect x="${kpF(-hw)}" y="${kpF(-hd)}" width="${kpF(u.w)}" height="${kpF(u.d)}" rx=".08" class="kp-shd"/></g>`}<rect x="${kpF(-hw)}" y="${kpF(-hd)}" width="${kpF(u.w)}" height="${kpF(u.d)}" rx=".06" class="kp-base"/><g class="kp-m">${m}</g><path d="M${kpF(-hw)},${kpF(-hd)} H${kpF(hw)}" class="kp-front"/><path d="M${kpF(-tip)},${kpF(-hd - .04)} L0,${kpF(-hd - 0.62)} L${kpF(tip)},${kpF(-hd - .04)} Z" class="kp-tip"/></g>`;
}

function kpLabels(K, hp) {
  const g = KP.g, boxes = [], full = K < 1.5, hid = KP.place && KP.place.id;
  const L = g.units.filter(u => kpIn(u) && u.id !== hid).sort((a, b) => (b.id === KP.sel) - (a.id === KP.sel));
  return L.map(u => {
    const C = kpCorners(u), y0 = Math.min(...C.map(p => p[1])) - .35, y1 = Math.max(...C.map(p => p[1])) + .25, f = .82;
    const nm = full ? " " + (u.nm.length > 15 ? u.nm.slice(0, 14).trim() + "…" : u.nm) : "", st = (u.wav ? "〰" : "") + (u.dis && !u.wav ? "!" : "") + (u.loot && u.loot.length ? "💰" : ""), H = hp && hp(u), dm = u.dmg ? H ? pcHpT(H[0], H[1]) : String(u.dmg) : "", hb = H && H[1] ? .34 : 0;
    const w1 = (String(u.lbl).length * .6 + nm.length * .43 + (st ? [...st].length * .75 + .2 : 0)) * f + .6, w2 = dm ? dm.length * .55 * f + .6 : 0, w = w1 + w2, h0 = f * 1.4, h = h0 + hb, p = pcSpot(boxes, u.x, y0, y1, w * K, h * K, g.W, g.H);
    return `<g class="pc-lb kp-nm s${u.side}${u.id === KP.sel ? " on" : ""}" style="transform:translate(${kpF(p.x)}px,${kpF(p.y)}px) scale(var(--lz,1))"><rect x="${kpF(-w / 2)}" y="${kpF(-h / 2)}" width="${kpF(w)}" height="${kpF(h)}" rx=".22" class="kp-pill"/>${dm ? `<path d="M${kpF(w / 2 - w2)},${kpF(-h / 2)}H${kpF(w / 2 - .22)}Q${kpF(w / 2)},${kpF(-h / 2)} ${kpF(w / 2)},${kpF(-h / 2 + .22)}V${kpF(h / 2 - .22)}Q${kpF(w / 2)},${kpF(h / 2)} ${kpF(w / 2 - .22)},${kpF(h / 2)}H${kpF(w / 2 - w2)}Z" class="kp-dmg"/><text x="${kpF(w / 2 - w2 / 2)}" y="${kpF(f * .36 - hb / 2)}" font-size="${f}">${dm}</text>` : ""}${hb ? `<rect x="${kpF(-w / 2 + .12)}" y="${kpF(h / 2 - hb - .04)}" width="${kpF(w - .24)}" height="${hb}" rx=".1" class="pc-hpb"/><rect x="${kpF(-w / 2 + .12)}" y="${kpF(h / 2 - hb - .04)}" width="${kpF((w - .24) * Math.min(1, H[0] / H[1]))}" height="${hb}" rx=".1" class="pc-hpf ${pcHpC(H[0], H[1])}"/>` : ""}<text x="${kpF(-w / 2 + w1 / 2)}" y="${kpF(f * .36 - hb / 2)}" font-size="${f}"><tspan class="n">${esc(u.lbl)}</tspan>${esc(nm)}${st ? ` <tspan class="st">${st}</tspan>` : ""}</text></g>`;
  }).join("");
}

function kpLandImg() {
  const g = KP.g, sig = g.W + "x" + g.H + g.ter.map(t => t.k + t.p.map(p => p.map(v => v.toFixed(1)).join()).join(";")).join("|");
  if (KP.landImg && KP.landImg.sig === sig) return KP.landImg.url;
  let url = "";
  try { url = kpPaintLand(g, 1 + [...sig].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7)); } catch (e) { url = ""; }
  KP.landImg = {sig, url};
  return url;
}

function kpPaintLand(g, seed) {
  const S = 20, W = g.W * S, H = g.H * S, Z = Math.min(pcSharp(), 2700 / W), cv = document.createElement("canvas");
  cv.width = Math.round(W * Z); cv.height = Math.round(H * Z);
  const c = cv.getContext("2d");
  if (!c) return "";
  c.scale(Z, Z);
  const R = pcRng(seed), rn = (a, b) => a + R() * (b - a);
  const path = (t, k) => { c.beginPath(); t.p.forEach(p => c.lineTo((t.x + (p[0] - t.x) * k) * S, (t.y + (p[1] - t.y) * k) * S)); c.closePath(); };
  const soft = (t, k) => { const P = t.p.map(p => [(t.x + (p[0] - t.x) * k) * S, (t.y + (p[1] - t.y) * k) * S]), n = P.length; c.beginPath(); P.forEach((p, i) => { const q = P[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if (!i) { const l = P[n - 1]; c.moveTo((p[0] + l[0]) / 2, (p[1] + l[1]) / 2); } c.quadraticCurveTo(p[0], p[1], m[0], m[1]); }); c.closePath(); };
  const blob = (x, y, r, a, b) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, a); q.addColorStop(1, b); c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const sh = (b, x, y, col) => { c.shadowColor = col || "rgba(0,0,0,.55)"; c.shadowBlur = b * Z; c.shadowOffsetX = x * Z; c.shadowOffsetY = y * Z; };
  c.fillStyle = "#6c8a3c"; c.fillRect(0, 0, W, H);
  for (let i = 0; i < W * H / 14000; i++) { const q = R(), a = q < .4 ? ["rgba(142,164,72,.42)", "rgba(142,164,72,0)"] : q < .8 ? ["rgba(66,102,40,.42)", "rgba(66,102,40,0)"] : ["rgba(176,152,88,.4)", "rgba(176,152,88,0)"]; blob(rn(0, W), rn(0, H), rn(60, 210), a[0], a[1]); }
  c.lineCap = "round";
  for (let i = 0; i < 2; i++) { let x = 0, y = rn(H * .2, H * .8), a = rn(-.2, .2); c.beginPath(); c.moveTo(x, y); while (x < W) { a = Math.max(-.6, Math.min(.6, a + rn(-.16, .16))); x += 26; y += Math.sin(a) * 26; c.lineTo(x, y); } c.strokeStyle = "rgba(150,122,74,.3)"; c.lineWidth = 24; c.stroke(); c.strokeStyle = "rgba(186,158,104,.34)"; c.lineWidth = 13; c.stroke(); }
  for (let i = 0; i < W * H / 150; i++) { c.fillStyle = R() < .5 ? `rgba(38,58,20,${rn(.08, .24).toFixed(2)})` : `rgba(196,206,120,${rn(.07, .2).toFixed(2)})`; c.fillRect(rn(0, W), rn(0, H), rn(1, 2.6), rn(1, 2.6)); }
  for (let i = 0; i < W * H / 620; i++) { const x = rn(0, W), y = rn(0, H); c.strokeStyle = R() < .6 ? `rgba(178,200,96,${rn(.24, .5).toFixed(2)})` : `rgba(40,64,20,${rn(.3, .5).toFixed(2)})`; c.lineWidth = rn(.8, 1.6); c.beginPath(); for (let k = 0; k < 3; k++) { c.moveTo(x + k * 2, y); c.lineTo(x + k * 2 + rn(-3, 3), y - rn(4, 8)); } c.stroke(); }
  for (let i = 0; i < 26; i++) { const x = rn(0, W), y = rn(0, H), q = ["#f4efd2", "#f0cf4a", "#d9543f", "#b9a4e4"][Math.floor(R() * 4)]; for (let k = 0; k < 14; k++) { c.fillStyle = q; c.globalAlpha = .8; c.beginPath(); c.arc(x + rn(-26, 26), y + rn(-18, 18), rn(.9, 1.9), 0, 7); c.fill(); } c.globalAlpha = 1; }
  const tree = (x, y, q) => { for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + rn(0, 1), px = x + Math.cos(a) * q * .45, py = y + Math.sin(a) * q * .45, rr = q * rn(.52, .72), e = c.createRadialGradient(px - rr * .35, py - rr * .4, rr * .1, px, py, rr); e.addColorStop(0, "#94bd52"); e.addColorStop(.55, "#4a7a30"); e.addColorStop(1, "#223f18"); c.fillStyle = e; c.beginPath(); c.arc(px, py, rr, 0, 7); c.fill(); } blob(x - q * .25, y - q * .3, q * .6, "rgba(190,220,116,.6)", "rgba(190,220,116,0)"); };
  g.ter.slice().sort((a, b) => kpTerOrder[a.k] - kpTerOrder[b.k]).forEach(t => {
    const x0 = t.bb[0] * S, y0 = t.bb[1] * S, x1 = t.bb[2] * S, y1 = t.bb[3] * S, w = x1 - x0, h = y1 - y0;
    let e;
    c.save(); c.lineJoin = "round";
    if (t.k === "road") {
      path(t, 1); c.fillStyle = "#a58a5c"; c.fill(); c.clip();
      for (let i = 0; i < w * h / 70; i++) { c.fillStyle = R() < .5 ? "rgba(80,60,34,.3)" : "rgba(222,198,148,.3)"; c.fillRect(rn(x0, x1), rn(y0, y1), rn(1, 4), rn(1, 3)); }
      [.2, .34, .66, .8].forEach(k => { c.strokeStyle = "rgba(78,58,32,.36)"; c.lineWidth = 7; c.beginPath(); for (let y = y0; y <= y1 + 20; y += 20) c.lineTo(x0 + w * k + Math.sin(y / 90 + k * 9) * 5, y); c.stroke(); });
    } else if (t.k === "hill") {
      const box = t.p.length === 4, P = box ? path : soft;
      [[1, "#79933f"], [.8, "#8aa24a"], [.58, "#9fb25a"], [.36, "#b2c06c"]].forEach((q, i) => { c.save(); if (box) { path(t, 1); c.clip(); c.beginPath(); c.rect(x0 + w * (1 - q[0]) * .6, y0, w, h); } else P(t, q[0]); sh(i ? 9 : 16, 5, 7, i ? "rgba(34,50,14,.5)" : "rgba(20,30,8,.6)"); c.fillStyle = q[1]; c.fill(); c.restore(); });
      path(t, 1); c.clip(); e = c.createLinearGradient(x0, y0, x1, y1); e.addColorStop(0, "rgba(255,246,190,.36)"); e.addColorStop(.5, "rgba(255,246,190,0)"); e.addColorStop(1, "rgba(18,30,6,.36)"); c.fillStyle = e; c.fillRect(x0, y0, w, h);
      for (let i = 0; i < w * h / 420; i++) { const x = rn(x0, x1), y = rn(y0, y1); c.strokeStyle = R() < .5 ? "rgba(214,222,130,.45)" : "rgba(58,78,26,.4)"; c.lineWidth = 1.1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + rn(-3, 3), y - rn(4, 7)); c.stroke(); }
    } else if (t.k === "field") {
      const [a, b, q, d] = t.p.map(p => [p[0] * S, p[1] * S]);
      path(t, 1); sh(6, 2, 3); c.fillStyle = "#d0a742"; c.fill(); c.shadowColor = "transparent"; c.clip();
      for (let i = 0; i <= 22; i++) { const k = i / 22, A = [a[0] + (d[0] - a[0]) * k, a[1] + (d[1] - a[1]) * k], B = [b[0] + (q[0] - b[0]) * k, b[1] + (q[1] - b[1]) * k]; c.strokeStyle = i % 2 ? "rgba(116,80,18,.5)" : "rgba(255,226,130,.55)"; c.lineWidth = 3; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke(); }
      for (let i = 0; i < w * h / 30; i++) { c.strokeStyle = R() < .6 ? "rgba(255,234,152,.55)" : "rgba(120,82,20,.4)"; c.lineWidth = 1; const x = rn(x0, x1), y = rn(y0, y1); c.beginPath(); c.moveTo(x, y); c.lineTo(x + rn(-1.5, 1.5), y - rn(3, 6)); c.stroke(); }
      path(t, 1); c.strokeStyle = "#7a5a24"; c.lineWidth = 4; c.stroke();
    } else if (t.k === "rock") {
      soft(t, 1.06); c.fillStyle = "rgba(122,112,84,.9)"; c.fill(); path(t, 1); c.clip();
      for (let i = 0; i < w * h / 260; i++) { const x = rn(x0, x1), y = rn(y0, y1), q = rn(3, 15), V = Array.from({length: 7}, (_, k) => { const a = k / 7 * 6.283, d = q * rn(.7, 1.1); return [Math.cos(a) * d, Math.sin(a) * d]; }); c.fillStyle = "rgba(0,0,0,.38)"; c.beginPath(); V.forEach(p => c.lineTo(x + p[0] + 3, y + p[1] + 4)); c.fill(); e = c.createLinearGradient(x - q, y - q, x + q, y + q); e.addColorStop(0, "#d8d2be"); e.addColorStop(.5, "#9a937e"); e.addColorStop(1, "#57523f"); c.fillStyle = e; c.beginPath(); V.forEach(p => c.lineTo(x + p[0], y + p[1])); c.closePath(); c.fill(); }
    } else if (t.k === "wood") {
      c.save(); soft(t, 1.04); sh(12, 3, 5); c.fillStyle = "#3d5423"; c.fill(); c.restore();
      c.save(); path(t, 1); c.clip(); for (let i = 0; i < w * h / 40; i++) { c.fillStyle = R() < .5 ? "rgba(98,72,38,.5)" : "rgba(52,78,30,.5)"; c.beginPath(); c.arc(rn(x0, x1), rn(y0, y1), rn(1.5, 4), 0, 7); c.fill(); } c.restore();
      const Q = [];
      for (let i = 0; i < 900 && Q.length < w * h / 520; i++) { const x = rn(x0, x1), y = rn(y0, y1), q = rn(12, 18); if (apInPoly([t.x + (x / S - t.x) * 1.12, t.y + (y / S - t.y) * 1.12], t.p) && !Q.some(o => Math.hypot(o[0] - x, o[1] - y) < 18)) Q.push([x, y, q]); }
      Q.sort((a, b) => a[1] - b[1]);
      Q.forEach(q => { c.fillStyle = "rgba(0,0,0,.42)"; c.beginPath(); c.ellipse(q[0] + 6, q[1] + 8, q[2] * 1.05, q[2], 0, 0, 7); c.fill(); });
      Q.forEach(q => tree(q[0], q[1], q[2]));
    } else if (t.k === "bldg") {
      const [a, b, q, d] = t.p.map(p => [p[0] * S, p[1] * S]), m1 = [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2], m2 = [(b[0] + q[0]) / 2, (b[1] + q[1]) / 2], quad = (P, col) => { c.fillStyle = col; c.beginPath(); P.forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.fill(); };
      c.save(); path(t, 1); sh(16, 9, 12, "rgba(0,0,0,.7)"); c.fillStyle = "#5d3a22"; c.fill(); c.restore();
      const li = (A, B) => ((B[1] - A[1]) - (B[0] - A[0])) > 0;
      quad([a, b, m2, m1], li(a, b) ? "#a9573a" : "#c97451"); quad([m1, m2, q, d], li(a, b) ? "#c97451" : "#8f4630");
      path(t, 1); c.clip();
      for (let i = 0; i <= 30; i++) { const k = i / 30, A = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], B = [d[0] + (q[0] - d[0]) * k, d[1] + (q[1] - d[1]) * k]; c.strokeStyle = "rgba(50,20,8,.38)"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke(); }
      for (let i = 1; i < 12; i++) { const k = i / 12, A = [a[0] + (d[0] - a[0]) * k, a[1] + (d[1] - a[1]) * k], B = [b[0] + (q[0] - b[0]) * k, b[1] + (q[1] - b[1]) * k]; c.strokeStyle = "rgba(255,196,150,.24)"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke(); }
      c.strokeStyle = "#5a2513"; c.lineWidth = 5; c.beginPath(); c.moveTo(m1[0], m1[1]); c.lineTo(m2[0], m2[1]); c.stroke(); c.strokeStyle = "rgba(255,214,176,.5)"; c.lineWidth = 1.6; c.stroke();
      path(t, 1); c.strokeStyle = "#3a1a0d"; c.lineWidth = 3; c.stroke();
    } else {
      const [a, b, q, d] = t.p.map(p => [p[0] * S, p[1] * S]), A = [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2], B = [(b[0] + q[0]) / 2, (b[1] + q[1]) / 2], l = Math.hypot(B[0] - A[0], B[1] - A[1]), hedge = t.k === "hedge", n = Math.round(l / (hedge ? 7 : 9));
      c.strokeStyle = "rgba(0,0,0,.42)"; c.lineWidth = hedge ? 14 : 11; c.beginPath(); c.moveTo(A[0] + 4, A[1] + 5); c.lineTo(B[0] + 4, B[1] + 5); c.stroke();
      for (let i = 0; i <= n; i++) { const x = A[0] + (B[0] - A[0]) * i / n, y = A[1] + (B[1] - A[1]) * i / n; if (hedge) { const z = rn(6, 8.5); e = c.createRadialGradient(x - 2, y - 3, 1, x, y, z); e.addColorStop(0, "#8fb84e"); e.addColorStop(.6, "#3f6f2a"); e.addColorStop(1, "#1f3b15"); c.fillStyle = e; c.beginPath(); c.arc(x + rn(-1, 1), y + rn(-1, 1), z, 0, 7); c.fill(); } else [-2.6, 2.6].forEach(o => { const v = rn(140, 196); c.fillStyle = `rgb(${v},${v * .96},${v * .86})`; c.strokeStyle = "rgba(40,36,26,.7)"; c.lineWidth = 1; c.beginPath(); c.ellipse(x - (B[1] - A[1]) / l * o + rn(-1, 1), y + (B[0] - A[0]) / l * o, rn(4.4, 5.6), rn(3, 4), Math.atan2(B[1] - A[1], B[0] - A[0]), 0, 7); c.fill(); c.stroke(); }); }
    }
    c.restore();
  });
  let e = c.createLinearGradient(0, 0, W, H); e.addColorStop(0, "rgba(255,236,176,.2)"); e.addColorStop(.5, "rgba(255,236,176,0)"); e.addColorStop(1, "rgba(24,20,50,.2)"); c.fillStyle = e; c.fillRect(0, 0, W, H);
  e = c.createRadialGradient(W / 2, H / 2, H * .5, W / 2, H / 2, W * .68); e.addColorStop(0, "rgba(0,0,0,0)"); e.addColorStop(1, "rgba(0,0,0,.34)"); c.fillStyle = e; c.fillRect(0, 0, W, H);
  return cv.toDataURL("image/jpeg", .86);
}
function kpTerSvg(t) {
  const P = kpPts(t.p);
  if (t.k === "wood") { const rng = pcRng(t.s), c = []; for (let i = 0; i < 60 && c.length < 15; i++) { const x = kpMix(t.bb[0], t.bb[2], rng()), y = kpMix(t.bb[1], t.bb[3], rng()); if (apInPoly([x, y], t.p) && !c.some(q => Math.hypot(q[0] - x, q[1] - y) < 1.1)) c.push([x, y, 0.55 + rng() * 0.45]); } return `<polygon points="${P}" class="kp-wood"/>${c.map(q => `<circle cx="${kpF(q[0])}" cy="${kpF(q[1])}" r="${kpF(q[2])}" class="kp-tree"/>`).join("")}`; }
  if (t.k === "rock") { const rng = pcRng(t.s); let o = ""; for (let i = 0; i < 9; i++) { const x = kpMix(t.bb[0], t.bb[2], rng()), y = kpMix(t.bb[1], t.bb[3], rng()); if (apInPoly([x, y], t.p)) o += `<circle cx="${kpF(x)}" cy="${kpF(y)}" r="${kpF(0.25 + rng() * 0.35)}" class="kp-stone"/>`; } return `<polygon points="${P}" class="kp-rock"/>${o}`; }
  if (t.k === "field") return `<polygon points="${P}" class="kp-field"/><polygon points="${P}" fill="url(#kpCrop)"/>`;
  if (t.k === "hill") { const c = t.p.length === 4 ? "" : `<polygon points="${kpPts(t.p.map(p => [t.x + (p[0] - t.x) * 0.62, t.y + (p[1] - t.y) * 0.62]))}" class="kp-hill in"/>`; return `<polygon points="${P}" class="kp-hill"/>${c}`; }
  if (t.k === "bldg") { const [a, b, c, d] = t.p, m1 = [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2], m2 = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2]; return `<polygon points="${P}" class="kp-bldg"/><polygon points="${kpPts([a, b, m2, m1])}" class="kp-roof"/><line x1="${kpF(m1[0])}" y1="${kpF(m1[1])}" x2="${kpF(m2[0])}" y2="${kpF(m2[1])}" class="kp-ridge"/>`; }
  return `<polygon points="${P}" class="kp-${t.k}"/>`;
}
const kpTerOrder = {road: 0, hill: 1, field: 2, rock: 3, wall: 4, hedge: 4, bldg: 5, wood: 6};
function kpUcls(u) {
  const g = KP.g;
  if (g.phase === "vang") return u.side === kpMe() && kpVangL(kpMe()).includes(u) ? "todo" : "";
  if (g.side !== u.side || !["move", "shoot"].includes(g.phase)) return u.ch ? "eng" : "";
  if (g.phase === "move") return u.ord ? "done" : u.side !== kpMe() ? "" : "todo";
  return u.side !== kpMe() ? "" : kpShooters().includes(u) ? "todo" : "done";
}
function kpArcSvg(u, r, cls) {
  const F = apFwd(u.a), R = apRt(u.a), L = kpLead(u), hw = kpEng(u) ? Math.min(u.w / 2, 25 / KP_MM) : u.w / 2, pts = [], g = KP.g;
  if (kpInd(u)) return `<circle cx="${kpF(L[0])}" cy="${kpF(L[1])}" r="${r}" class="kp-arc ${cls}"/>`;
  const edge = sg => { const c = [L[0] + R[0] * hw * sg, L[1] + R[1] * hw * sg], v = [F[0] + R[0] * sg, F[1] + R[1] * sg], A = v[0] ** 2 + v[1] ** 2, B = 2 * (v[0] * (c[0] - L[0]) + v[1] * (c[1] - L[1])), C = hw * hw - r * r, t = (-B + Math.sqrt(Math.max(0, B * B - 4 * A * C))) / (2 * A); return [c, [c[0] + v[0] * t, c[1] + v[1] * t]]; };
  const [cl, el] = edge(-1), [cr, er] = edge(1), a0 = kpDir(el[0] - L[0], el[1] - L[1]), a1 = kpDir(er[0] - L[0], er[1] - L[1]), sp = (a1 - a0 + 360) % 360;
  pts.push(cl);
  for (let i = 0; i <= 16; i++) { const V = apFwd(a0 + sp * i / 16); pts.push([L[0] + V[0] * r, L[1] + V[1] * r]); }
  pts.push(cr);
  return `<polygon points="${kpPts(pts)}" class="kp-arc ${cls}"/>`;
}
function kpUnderSvg() {
  const g = KP.g, u = KP.sel && kpUnit(KP.sel);
  if (!u || !kpIn(u) || !["move", "shoot", "vang"].includes(g.phase)) return "";
  let o = "";
  const O = KP.ord;
  if (O && O.id === u.id && O.o !== "ch") {
    const M = kpMax(u, O.o), F = apFwd(u.a), R = apRt(u.a), ln = (x, y) => `<line x1="${kpF(u.x)}" y1="${kpF(u.y)}" x2="${kpF(x)}" y2="${kpF(y)}" class="kp-way"/>`;
    if (O.o === "adv" || (O.o === "dbl" && kpNimble(u))) { const P = [], w = kpInd(u) ? 180 : 90; for (let i = -18; i <= 18; i++) { const V = apFwd(u.a + w * i / 18); P.push([u.x + V[0] * M, u.y + V[1] * M]); } o += `<polygon points="${kpPts(P)}" class="kp-reach"/>`; }
    else if (O.o === "dbl") o += ln(u.x + F[0] * M, u.y + F[1] * M);
    else if (O.o === "back") o += ln(u.x - F[0] * M, u.y - F[1] * M);
    else if (O.o === "side") o += `<line x1="${kpF(u.x - R[0] * M)}" y1="${kpF(u.y - R[1] * M)}" x2="${kpF(u.x + R[0] * M)}" y2="${kpF(u.y + R[1] * M)}" class="kp-way"/>`;
  } else if (g.phase === "move" && u.sp && !kpEng(u) && u.me && !u.ord) o += kpArcSvg(u, u.sp * 2, "ch");
  if (u.guns.length && (g.phase === "shoot" || kpEng(u) || !u.me)) o += kpArcSvg(u, u.guns[0].r, "sh");
  return o;
}
function kpOverSvg() {
  const g = KP.g, O = KP.ord, o = [], f = KP.fx;
  if (f && kpUnit(f.id)) o.push(`<line x1="${kpF(f.x)}" y1="${kpF(f.y)}" x2="${kpF(f.to[0])}" y2="${kpF(f.to[1])}" class="kp-fx s${kpUnit(f.id).side}${f.sh ? " sh" : ""}"/>${f.sh ? `<line x1="${kpF(f.x)}" y1="${kpF(f.y)}" x2="${kpF(f.to[0])}" y2="${kpF(f.to[1])}" class="pc-tr s${kpUnit(f.id).side}"/><circle cx="${kpF(f.to[0])}" cy="${kpF(f.to[1])}" r="1.5" class="pc-hit"/>` : ""}`);
  if (O && O.o === "ch") { const u = kpUnit(O.id); O.L.forEach(c => { const t = kpUnit(c.t); o.push(`<polygon points="${kpPts(kpCorners(t))}" class="kp-tgt${c.t === O.t ? " on" : ""}"/>`); }); const c = O.L.find(x => x.t === O.t); if (c) o.push(`<line x1="${kpF(u.x)}" y1="${kpF(u.y)}" x2="${kpF(c.x)}" y2="${kpF(c.y)}" class="kp-way"/>` + kpUnitSvg(u, c.x, c.y, c.a, "ghost")); }
  else if (O && O.r) { const u = kpUnit(O.id), r = O.r, d = O.legs.reduce((s, l) => s + Math.abs(l.d || 0), 0); o.push(kpUnitSvg(u, r.x, r.y, r.a, "ghost" + (r.why ? " bad" : ""))); if (d > 0.05) o.push(`<text x="${kpF(r.x)}" y="${kpF(r.y - kpRad(u) - 0.5)}" class="kp-dist">${d.toFixed(1)}"</text>`); }
  if (g.phase === "shoot" && g.side === kpMe() && KP.sel) { const u = kpUnit(KP.sel); if (u && u.side === kpMe() && kpCanShoot(u)) [...new Set(kpShots(u).concat(kpSpells(u)).map(s => s.v))].forEach(id => o.push(`<polygon points="${kpPts(kpCorners(kpUnit(id)))}" class="kp-tgt"/>`)); }
  if (g.phase === "melee" && g.rg && g.side === kpMe() && KP.sel) { const u = kpUnit(KP.sel); if (u && KP.rgA !== u.a) o.push(kpUnitSvg(u, u.x, u.y, KP.rgA, "ghost")); }
  return o.join("");
}
function kpSvg() {
  const g = KP.g, W = g.W, H = g.H, o = [`<defs><radialGradient id="kpGrass" cx="50%" cy="45%" r="80%"><stop offset="0" stop-color="#66793f"/><stop offset="0.7" stop-color="#556835"/><stop offset="1" stop-color="#435229"/></radialGradient><pattern id="kpTuft" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M1,1.3 l.15,-.4 l.15,.4 M3.6,3.9 l.15,-.4 l.15,.4 M4.2,1.2 l.1,-.3 M1.6,3.4 l.1,-.3" stroke="rgba(20,30,5,.35)" stroke-width=".07" fill="none"/></pattern><pattern id="kpCrop" width=".8" height=".8" patternUnits="userSpaceOnUse" patternTransform="rotate(20)"><path d="M0,.4 H.8" stroke="rgba(90,65,10,.5)" stroke-width=".16"/></pattern></defs>`];
  const im = kpLandImg(), K = pcLz(document.getElementById("kpSvg"), .82, 13, W);
  o.push(`<defs>${KP_FIGS}</defs><rect x="-30" y="-10" width="${W + 60}" height="${H + 20}" class="kp-surr"/><rect width="${W}" height="${H}" fill="url(#kpGrass)"/>${im ? `<image href="${im}" width="${W}" height="${H}" preserveAspectRatio="none"/>` : `<rect width="${W}" height="${H}" fill="url(#kpTuft)"/>`}`);
  if (im) g.ter.forEach(t => o.push(`<polygon points="${kpPts(t.p)}" class="kp-edge"/>`));
  else g.ter.slice().sort((a, b) => kpTerOrder[a.k] - kpTerOrder[b.k]).forEach(t => o.push(kpTerSvg(t)));
  if (["roll", "zone", "deploy", "redep"].includes(g.phase)) [0, 1].forEach(s => kpZones(s).forEach(z => o.push(`<rect x="${z[0]}" y="${z[1]}" width="${z[2] - z[0]}" height="${z[3] - z[1]}" class="kp-zone z${s}"/><text x="${(z[0] + z[2]) / 2}" y="${s ? z[1] + 1.8 : z[3] - 0.8}" class="kp-ztxt">${esc(pcNar(g, s ? "AI set-up area" : "Your set-up area"))}</text>`)));
  if (g.scn < 7) o.push(`<line x1="0" y1="${H / 2}" x2="${W}" y2="${H / 2}" class="kp-mid"/>`);
  if (g.scn === 3) o.push(`<circle cx="${W / 2}" cy="${H / 2}" r="12" class="kp-dom"/>`);
  (g.obj || []).forEach(m => { const c = g.turn ? kpHolds(m) : -1; o.push(`<circle cx="${m.x}" cy="${m.y}" r="3" class="kp-ctl c${c}"/><circle cx="${m.x}" cy="${m.y}" r=".55" class="kp-mark c${c}"/>`); });
  o.push(kpUnderSvg());
  g.units.filter(kpIn).forEach(u => o.push(kpUnitSvg(u, u.x, u.y, u.a, kpUcls(u))));
  (g.loot || []).forEach(m => o.push(`<circle cx="${m.x}" cy="${m.y}" r=".55" class="kp-mark loot"/><text x="${m.x}" y="${m.y + 0.35}" class="kp-loott">$</text>`));
  if (g.phase === "obj" && KP.mk) o.push(`<circle cx="${KP.mk.x}" cy="${KP.mk.y}" r="${g.scn === 5 ? 0.55 : 3}" class="kp-ctl${KP.mk.why ? " bad" : " c0"}"/><circle cx="${KP.mk.x}" cy="${KP.mk.y}" r=".55" class="kp-mark"/>`);
  o.push(kpOverSvg());
  const pl = KP.place;
  if (pl && pl.x != null) o.push(kpUnitSvg(kpUnit(pl.id), pl.x, pl.y, pl.a, "ghost" + (pl.why ? " bad" : "")), pcTag(pl.x, pl.y - kpRad(kpUnit(pl.id)) - .5, `${esc(kpUnit(pl.id).lbl)} ${esc(kpUnit(pl.id).nm)}`, "fire"));
  o.push(`<rect width="${W}" height="${H}" class="kp-frame"/>`, kpLabels(K));
  return `<svg id="kpSvg" style="--lz:${K.toFixed(3)}" viewBox="${pcVB(KP, W, H)}" preserveAspectRatio="${pcPar()}" xmlns="http://www.w3.org/2000/svg">${o.join("")}</svg>`;
}

const kpBtn = (k, t, d, cls) => `<button class="tbtn${cls ? " " + cls : ""}" data-kp="${k}"${d || ""}>${t}</button>`;
const kpWhy = t => `<span class="sk-fwhy">${t}</span>`;
function kpFloatSpec() {
  const g = KP.g, C = {x: g.W / 2, y: g.H / 2, r: 0};
  if (g.phase === "roll") return {...C, h: (g.scn > 6 ? kpWhy(esc(pcNar(g, g.att ? "You defend, the AI attacks." : "You attack, the AI defends."))) : "") + kpBtn("rolloff", g.scn > 6 ? "Start set-up" : g.scn > 3 && !g.objDone ? "🎲 Roll to place the markers" : "🎲 Roll for table edges", "", "primary")};
  if (g.phase === "obj") {
    const w = g.scn === 5 ? "loot counter" : "marker", M = KP.mk;
    if (kpAI(g.objS)) return null;
    if (!M) return {...C, h: kpWhy(`Tap ${g.scn === 5 ? "the middle line" : "the table"} to place a ${w}. ${g.objN} left between you and ${esc(pcPr(g, "the AI"))}.`)};
    return {x: M.x, y: M.y, r: 1, h: (M.why ? kpWhy(esc(M.why)) : "") + kpBtn("mkput", `✓ Place ${w}`, M.why ? " disabled" : "", "primary")};
  }
  if (g.phase === "redep" && g.side === kpMe() && !KP.auto && !KP.place) {
    const u = KP.sel && kpUnit(KP.sel);
    if (u && u.side === kpMe() && kpIn(u)) return {x: u.x, y: u.y, r: kpRad(u) + 0.4, h: kpBtn("redo", `⇄ Redeploy ${esc(kpNm(u))}`, "", "primary")};
    return {dock: 1, h: kpWhy(`Tap a unit to set it up again. ${g.redN[kpMe()]} left.`) + kpBtn("redend", "Done", "", "primary")};
  }
  if (g.phase === "zone") return {...C, h: kpWhy(`You won the roll. Pick your table edge; you place the first unit. ${kpMe() ? "Your side is drawn at the top" : "Your side is always drawn at the bottom"}.`) + kpBtn("zone", "This edge", ` data-z="s"`, "primary") + kpBtn("zone", "The other edge", ` data-z="n"`)};
  if ((g.phase === "deploy" || g.phase === "redep") && KP.place) {
    const pl = KP.place, u = kpUnit(pl.id), rd = kpRoad(u), rs = rd ? kpBtn("rot", "↻ Turn around", ` data-d="180"`) : kpBtn("rot", "↺ 15°", ` data-d="-15"`) + kpBtn("rot", "↻ 15°", ` data-d="15"`);
    if (pl.x == null && !kpFits(u)) return {...C, h: kpWhy(`There is no room left for ${esc(kpNm(u))}.`) + kpBtn("noroom", "Leave it out")};
    if (pl.x == null) return {...C, h: kpWhy(`Tap inside your set-up area to place ${esc(kpNm(u))}${u.sz ? ` (${u.sz})` : ""}`)};
    return {x: pl.x, y: pl.y, r: kpRad(u) + 0.3, h: `${pl.why ? kpWhy(esc(pl.why)) : ""}${rs}${kpBtn("place", `✓ Place ${esc(u.lbl)}`, pl.why ? " disabled" : "", "primary")}`};
  }
  if (g.phase === "ready") return {...C, h: g.scn > 6 ? kpWhy(`Both armies are set up. ${esc(pcNar(g, kpFirst7() ? "The AI has" : "You have"))} the first turn.`) + kpBtn("first", "▶ Start the battle", "", "primary") : kpWhy("Both armies are set up.") + kpBtn("first", "🎲 Roll for the first turn", "", "primary")};
  if (g.phase === "pick1") return {...C, h: kpWhy("You won the roll. Who takes the first turn?") + kpBtn("go1", "Go first", ` data-v="0"`, "primary") + kpBtn("go1", "Go second", ` data-v="1"`)};
  if (g.phase === "over") return {...C, h: kpWhy(`<b>Game over.</b> ${esc(g.res.txt)}`) + kpBtn("newgame", "↺ New game") + kpBtn("close", "⏏ Exit")};
  if (g.side !== kpMe() || KP.auto) return null;
  const u = KP.sel && kpUnit(KP.sel), mine = u && u.side === kpMe() && kpIn(u), at = (x, y) => ({x, y, r: kpRad(u) + 0.4});
  if (g.phase === "move" || g.phase === "vang") {
    const O = KP.ord;
    if (mine && O && O.o === "ch") {
      const c = O.L.find(x => x.t === O.t);
      if (!O.L.length) return {...at(u.x, u.y), h: kpWhy("No enemy can be charged from here.") + kpBtn("ocancel", "✕ Back")};
      if (!c) return {...at(u.x, u.y), h: O.L.map(x => { const t = kpUnit(x.t); return kpBtn("cht", `⚔ ${esc(kpNm(t))} <small>${KP_FACE[x.face]}${x.ctr ? ", counter-charge" : ""}${x.hin ? ", hindered" : ""}</small>`, ` data-t="${x.t}"`); }).join("") + kpBtn("ocancel", "✕")};
      const t = kpUnit(c.t), S = kpStrike(u, t, c, true);
      return {x: t.x, y: t.y, r: kpRad(t) + 0.4, h: kpWhy(`${c.ctr ? "Counter-charge" : "Charge"} the ${KP_FACE[c.face]} of ${esc(kpNm(t))}${c.hin ? " (hindered, −1 to hit)" : ""}: about ${Math.round(S.avg)} dice, hit on ${S.need}+, damage on ${S.dn > 6 ? "nothing" : S.dn + "+"}.`) + kpBtn("ogo", "⚔ Charge", "", "primary") + (O.L.length > 1 ? kpBtn("cht", "Other target", ` data-t=""`) : "") + kpBtn("ocancel", "✕")};
    }
    if (mine && O) {
      const r = O.r, turn = O.o === "face" || O.o === "adv" || kpNimble(u);
      return {...at(r.x, r.y), h: `${r.why ? kpWhy(esc(r.why)) : O.o === "face" ? kpWhy("Tap where it should look, or turn it:") : ""}${turn ? kpBtn("orot", "↺", ` data-d="-15" aria-label="Turn left 15 degrees"`) + kpBtn("orot", "↻", ` data-d="15" aria-label="Turn right 15 degrees"`) : ""}${kpBtn("ogo", `✓ ${KP_ON[O.o]}`, r.why ? " disabled" : "", "primary")}${kpBtn("ocancel", "✕")}`};
    }
    if (g.phase === "vang") {
      if (mine && kpVangL(kpMe()).includes(u)) return {...at(u.x, u.y), h: kpWhy(`Vanguard: one free move for ${esc(kpNm(u))}.`) + kpBtn("ord", "⬆ Advance", ` data-o="adv"`, "primary") + (kpEng(u) ? "" : kpBtn("ord", "⏫ Double", ` data-o="dbl"`)) + kpBtn("vskip", "Stay")};
      return {dock: 1, h: kpWhy(`Vanguard: tap a marked unit to move it. ${kpVangL(kpMe()).length} left.`) + kpBtn("vend", "Done")};
    }
    const lt = mine && u.loot && u.loot.length ? (kpAtEdge(u) ? kpBtn("leave", "💰 Leave with the loot", "", "primary") : "") + (u.ord ? "" : kpBtn("drop", "Drop loot")) : "";
    if (mine && u.ord && kpAtEdge(u) && lt) return {...at(u.x, u.y), h: lt};
    if (mine && !u.ord) {
      const L = kpOrders(u), nc = kpCharges(u).length, b = (o, i) => L.includes(o) ? kpBtn("ord", `${i} ${KP_ON[o]}`, ` data-o="${o}"`) : "";
      return {...at(u.x, u.y), h: `${u.wav ? kpWhy("Wavering: only Halt, Change Facing or Back.") : u.guns.length && u.guns.every(q => q.rel) ? kpWhy("Reload!: it can only shoot if it Halts.") : ""}${nc ? kpBtn("chlist", `⚔ Charge${nc > 1 ? ` (${nc})` : ""}`, "", "primary") : ""}${b("adv", "⬆")}${b("dbl", "⏫")}${b("side", "↔")}${b("back", "⬇")}${b("face", "⟳")}${b("halt", "✋")}${lt}`};
    }
    const n = g.units.filter(x => x.side === kpMe() && kpIn(x) && !x.ord).length;
    return {dock: 1, h: kpWhy(n ? `Move phase: tap a unit to give it an order. ${n} left.` : "Every unit has its order.") + (n ? kpBtn("nextu", "Next unit") : "") + (KP.undo ? kpBtn("undo", "↶ Undo") : "") + kpBtn("endmove", "Shoot phase ▶", "", n ? "" : "primary")};
  }
  if (g.phase === "shoot") {
    if (mine && kpCanShoot(u)) {
      const S = kpShots(u).sort((p, q) => q.e - p.e);
      const Z = kpSpells(u).map(s => kpBtn("cast", `✨ ${esc(u.guns[s.q].n)}: ${esc(kpNm(kpUnit(s.v)))} <small>${u.guns[s.q].n1} on 4+</small>`, ` data-v="${s.v}" data-q="${s.q}"`)).join("");
      return {...at(u.x, u.y), h: Z || S.length ? Z + S.slice(0, 8).map(s => { const v = kpUnit(s.v); return kpBtn("fire", `🏹 ${esc(kpNm(v))} <small>${u.guns.length > 1 ? esc(u.guns[s.q].n) + ", " : ""}${s.d6 ? "D6+" : ""}${s.n} on ${s.need}+, then ${s.dn > 6 ? "no damage" : s.dn + "+"}${s.cov ? ", cover" : ""}</small>`, ` data-v="${s.v}" data-q="${s.q}"`); }).join("") : kpWhy("No target in range and sight.")};
    }
    const n = kpShooters().length;
    return {dock: 1, h: kpWhy(`Shoot phase: tap a unit to shoot. ${n} can shoot.`) + kpBtn("nexts", "Next shooter") + kpBtn("endshoot", "Test Nerve and end shooting ▶", "", n ? "" : "primary")};
  }
  if (g.phase === "melee") {
    if (g.rg && mine) return {...at(u.x, u.y), h: kpWhy(`The enemy routed. ${esc(kpNm(u))} regroups:`) + kpBtn("rgrot", "↺", ` data-d="-15" aria-label="Turn left"`) + kpBtn("rgrot", "↻", ` data-d="15" aria-label="Turn right"`) + kpBtn("rgface", KP.rgA === u.a ? "✓ Stay" : "✓ Turn", kpRestWhy(u, u.x, u.y, KP.rgA) && KP.rgA !== u.a ? " disabled" : "", "primary") + kpBtn("rgfwd", `⬆ Forward D6"`) + kpBtn("rgback", `⬇ Back D3"`)};
    return {dock: 1, h: kpWhy("Melee phase: pick the next combat.") + g.fights.map(id => kpBtn("fight", `⚔ ${esc(kpNm(kpUnit(id)))} <small>charged by ${g.units.filter(x => kpIn(x) && x.ch && x.ch.t === id).map(x => esc(x.lbl)).join(", ")}</small>`, ` data-t="${id}"`, "primary")).join("")};
  }
  return null;
}
function kpFloat() {
  const el = document.getElementById("kp"), svg = document.getElementById("kpSvg"), board = el && el.querySelector(".sk-board");
  if (!board || !svg || KP.meas) return;
  const f = kpFloatSpec(), m = svg.getScreenCTM();
  if (!f || !m) return;
  if (f.dock) { const e = document.createElement("div"); e.className = "sk-float kp-dock"; e.innerHTML = f.h; board.appendChild(e); pcPlace(board, svg, e, f.h); return; }
  const br = board.getBoundingClientRect(), d = document.createElement("div");
  d.className = "sk-float";
  d.innerHTML = f.h;
  board.appendChild(d);
  const w = d.offsetWidth, h = d.offsetHeight, px = m.a * f.x + m.e - br.left;
  let top = m.d * (f.y + f.r) + m.f - br.top + 6;
  if (top + h > board.clientHeight - 4) top = m.d * (f.y - f.r) + m.f - br.top - h - 6;
  pcPlace(board, svg, d, f.h, px - w / 2, top);
}

function kpCardHtml(u) {
  const c = [];
  if (u.dead) c.push(["Routed", 1]);
  if (u.wav) c.push(["Wavering: Halt, Change Facing or Back only", 1]);
  if (u.dis || u.wav) c.push(["Disordered: no shooting", 1]);
  if (u.ord) c.push([KP_ORD[u.ord] || u.ord]);
  if (u.loot && u.loot.length) c.push([`💰 Loot ${u.loot.length}`]);
  return `<div class="sk-lsu">${pcBig(u.img, u.side)}<div><b class="s${u.side}">${esc(u.lbl)}</b> ${esc(u.nm)}<small>${esc(pcOwnT(KP.g, u.side))} · ${u.sz ? esc(u.sz) + " · " : ""}${esc(u.type)} · ${u.pts} pts</small></div></div>
    <div class="sk-stats sm">${[["Sp", u.sp || "-"], ["Me", u.me ? u.me + "+" : "-"], ["Ra", u.guns.length ? u.guns[0].ra + "+" : "-"], ["De", u.de + "+"], ["Att", u.ad6 ? `D6+${u.att}` : u.att], ["Ne", u.ne]].map(([n, v]) => `<div>${n}<b>${esc(v)}</b></div>`).join("")}</div>
    <div class="sk-conds"><span class="sk-cond${u.dmg ? " bad" : ""}">Damage ${u.dmg}</span><span class="sk-cond">Height ${u.ht}</span>${c.map(x => `<span class="sk-cond${x[1] ? " bad" : ""}">${esc(x[0])}</span>`).join("")}</div>
    ${u.R.length ? `<p class="kp-sp"><b>Special:</b> ${esc(u.R.join(", "))}</p>` : ""}${u.vet ? `<p class="kp-sp"><b>Veteran:</b> ${esc(u.vet)}</p>` : ""}
    ${u.guns.map(q => `<p class="kp-sp"><b>${esc(q.n)}:</b> ${q.r}", ${q.d6 ? "D6+" : ""}${q.n1} ${q.n1 === 1 ? "die" : "dice"}, hits on ${q.ra}+${q.bl ? `, Blast (${q.bl})` : ""}${q.pi ? `, Piercing (${q.pi})` : ""}</p>`).join("")}`;
}
const KP_ORD = {halt: "Halted", face: "Changed facing", adv: "Advanced", back: "Went back", side: "Sidestepped", dbl: "At the Double", ch: "Charged"};
function kpLeftHtml() {
  const g = KP.g, u = KP.sel && kpUnit(KP.sel);
  const a = `<div class="sk-lh">Selected unit</div>${u ? kpCardHtml(u) : `<p class="sk-muted">Tap a unit on the map to see it here.</p>`}`;
  let mid;
  if (["roll", "zone", "obj", "deploy"].includes(g.phase)) {
    const L = kpToDeploy(kpMe());
    mid = `<div class="sk-lh">Still to place <small>${L.length}</small></div>${L.length ? `<div class="sk-lact">${L.map(x => `<button class="sk-lu ${KP.place && KP.place.id === x.id ? "on" : ""}" data-kpdep="${x.id}" ${g.phase === "deploy" && g.depSide === kpMe() ? "" : "disabled"}>${pcPic(x.img, x.side)}<span><b>${esc(x.lbl)}</b> ${esc(x.nm)}<small>${x.sz ? esc(x.sz) + " · " : ""}${esc(x.type)}</small></span></button>`).join("")}</div>` : `<p class="sk-muted">All your units are placed.</p>`}`;
  } else mid = kpRosterHtml();
  const c = `<div class="sk-lh">Battle log</div><ol class="sk-llog">${g.log.slice(-150).reverse().map(l => `<li class="ls${l.s}">${l.r ? `<small>T${l.r}</small> ` : ""}${esc(l.t)}</li>`).join("")}</ol>`;
  return `<aside class="sk-left"><section class="sk-lb sk-lb1">${a}</section><section class="sk-lb sk-lb2">${mid}</section><section class="sk-lb sk-lb3">${c}</section></aside>`;
}
function kpRosterHtml() {
  const g = KP.g;
  return [0, 1].map(s => `<div class="sk-lh">${esc(pcNar(g, s ? "AI army" : "Your army"))} <small>${g.units.filter(x => x.side === s && kpIn(x)).length}</small></div><div class="sk-lact">${g.units.filter(x => x.side === s && kpIn(x)).map(x => `<button class="sk-lu${KP.sel === x.id ? " on" : ""}" data-kpsel="${x.id}">${pcPic(x.img, s)}<span><b class="s${s}">${esc(x.lbl)}</b> ${esc(x.nm)}<small>${x.sz ? esc(x.sz) + " · " : ""}Nerve ${esc(x.ne)} · damage ${x.dmg}${x.wav ? " · wavering" : x.dis ? " · disordered" : ""}</small></span></button>`).join("")}</div>`).join("");
}
function kpLeftFit() {
  const b = document.querySelector("#kp .sk-game .sk-body");
  if (!b) return;
  const W = b.clientWidth, H = b.clientHeight, small = H < 520, g = KP.g;
  b.style.setProperty("--skl", Math.round(Math.max(small ? 170 : 240, Math.min(small ? 260 : 380, pcRoom(W, H * (g.W + 1) / (g.H + 1))))) + "px");
}
function kpMenuHtml() {
  const fs = !!document.fullscreenElement, canFs = !!document.documentElement.requestFullscreen, mi = (k, t, c) => `<button class="sk-mi${c ? " " + c : ""}" role="menuitem" data-kp="${k}">${t}</button>`;
  if (KP.menu === "surr") return `<div class="sk-menu" role="menu"><p class="sk-muted">Surrender this battle? ${esc(pcPr(KP.g, "The AI wins."))}</p>${mi("surryes", "🏳 Yes, surrender", "exit")}${mi("menuback", "Cancel")}</div>`;
  if (KP.menu === "updates") return `<div class="sk-menu wide" role="menu">${mi("menuback", "‹ Settings")}<h4>Updates</h4><div class="sk-upd">${KP_PLANNED.length ? `<b>Coming next</b><ul>${KP_PLANNED.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}<b>Done</b><ul>${KP_UPDATES.slice().reverse().map(([v, t]) => `<li><b>${esc(v)}</b> ${esc(t)}</li>`).join("")}</ul></div></div>`;
  return `<div class="sk-menu" role="menu">${canFs ? mi("fs", fs ? "⤡ Exit full screen" : "⛶ Full screen") : ""}${pcSkipRow(KP.g)}<label class="sk-mck"><input type="checkbox" id="kpDice" ${KP.show ? "checked" : ""}><span>3D dice<small>Off: results appear at once in the log</small></span></label>${mi("msave", "💾 Save match")}${mi("mload", "📂 Load match")}<div class="sk-msec">Info</div>${mi("mrules", "📖 Historical rules")}${mi("mupd", "🆕 Updates")}${KP.g && KP.g.phase !== "over" && KP.g.turn ? mi("msurr", "🏳 Surrender") : ""}${mi("newgame", "↺ New game")}${mi("close", "⏏ Exit to builder", "exit")}</div>`;
}
const KP_ON = {halt: "Halt", face: "Turn", adv: "Advance", back: "Back", side: "Sidestep", dbl: "Double"};
const KP_PH = {obj: "Markers", redep: "Redeployment", vang: "Vanguard", pick1: "First turn", roll: "Table edges", zone: "Pick an edge", deploy: "Set-up", ready: "Ready", first: "Who goes first", move: "Move", shoot: "Shoot", melee: "Melee", over: "Game over"};
function kpTurnTxt() {
  const g = KP.g;
  if (g.phase === "deploy") return g.depSide === 0 ? "Your unit to place" : "AI is placing";
  if (g.phase === "redep" || g.phase === "vang") return g.side ? "AI" : "You";
  if (g.phase === "obj") return g.objS ? "AI is placing" : "Your marker to place";
  if (g.turn && g.phase !== "over") return g.side ? "AI turn" : "Your turn";
  return "";
}
function kpSetupHtml() {
  pcNetSet("kh", KP.setup);
  const ls = kpLists();
  if (!ls.length) return pcEmpty(verName("kh"), "Build and save an army first. Then come back here to pick it and an opponent.", kpBtn("mload", "📂 Load a saved match") + kpBtn("close", "Back to the builder"), pcMode(KP.setup, kpRender, "", "kh", true));
  const S = KP.setup, P0 = pcSetG(S, "kh"), sv = KP.saved;
  if (!ls.some(l => l.id === S.p)) { const c = store(true, KH_CUR); S.p = ls.some(l => l.id === c) ? c : ls[0].id; }
  if (!pcNetPick(ls, S.o)) S.o = (ls.find(l => l.id !== S.p) || ls[0]).id;
  const opt = id => ls.map(l => `<option value="${esc(l.id)}" ${l.id === id ? "selected" : ""}>${esc(l.name)} · ${esc(khFacName(l.faction))} · ${khPts(l)} pts</option>`).join("");
  const pl = ls.find(l => l.id === S.p), ol = pcNetPick(ls, S.o), scn = KP_SCN_OK.includes(+S.scn) ? +S.scn : S.scn === "r" ? "r" : 1;
  const size = Math.max(khLimitOf(pl), khLimitOf(ol)), dif = Math.abs(khPts(pl) - khPts(ol));
  const pics = l => l.units.map(e => { const p = khProfile(l, e); return p && p.b.img; }), inf = l => `${esc(khFacName(l.faction))} · ${l.units.length} units · ${khPts(l)} pts`;
  return `<div class="sk-setup">${pcHero(verName("kh"), "Play", "Line up two armies of the ancient and medieval world and fight a full battle by the Kings of War: Historical rules in this app.")}
    ${sv ? `<div class="sk-resume"><b>Game in progress</b>: ${esc(sv.names[0])} vs ${esc(sv.names[1])}. ${kpBtn("resume", "Resume", "", "primary")} ${kpBtn("discard", "Discard")}</div>` : ""}
    ${pcMode(S, kpRender, "", "kh")}
    ${pcVs(pcArmy(0, pcNar(P0, "Your army"), `<select id="kpP">${opt(S.p)}</select>`, inf(pl), pics(pl), true), pcArmy(1, pcNar(P0, "AI opponent's army"), `<select id="kpO">${opt(S.o)}</select>`, inf(ol), pics(ol), true))}
    <div class="sk-pick">
      <label>Scenario<select id="kpScn">${KP_SCN_OK.map(n => `<option value="${n}" ${scn === n ? "selected" : ""}>${n}. ${esc(KP_SCN[n])}</option>`).join("")}${KP_SCN_OK.length > 1 ? `<option value="r" ${scn === "r" ? "selected" : ""}>Roll on the Scenario Charts</option>` : ""}</select></label>
      <label>Terrain<select id="kpTer">${[["l", "Light"], ["n", "Normal"], ["h", "Heavy"]].map(([k, t]) => `<option value="${k}" ${(S.ter || "n") === k ? "selected" : ""}>${t}</option>`).join("")}</select></label>
      ${scn === 7 || scn === 8 || scn === "r" ? `<label>${esc(pcNar(P0, scn === "r" ? "In scenarios 7 and 8 you" : "You"))}<select id="kpRole">${[["", "Take the side that fits the points"], ["a", "Attack"], ["d", "Defend"]].map(([k, t]) => `<option value="${k}" ${(S.role || "") === k ? "selected" : ""}>${t}</option>`).join("")}</select></label>` : ""}
      ${P0.pnp ? "" : kpDifHtml()}</div>
    <p class="sk-muted">Table: ${scn > 6 ? Math.max(72, kpBoardW(size)) : kpBoardW(size)}" × 48" for ${size} points. You can pick the same army for both sides.</p>
    ${scn > 6 ? `<p class="sk-muted">The book gives the ${scn === 7 ? "defender" : "attacker"} 75% of the other army's points.</p>` : ""}
    ${kpFlags(pl).concat(kpFlags(ol)).length ? `<p class="sk-warnline">Not used in Play yet: ${esc([...new Set(kpFlags(pl).concat(kpFlags(ol)))].join(", "))}.</p>` : ""}
    ${!(scn > 6) && dif > size * 0.1 ? `<p class="sk-warnline">These armies are ${dif} points apart, so the fight will not be even.</p>` : ""}
    <div class="pc-go">${kpBtn("start", "Set up the battle", "", "primary sk-big")}${kpBtn("mload", "📂 Load a saved match")}${kpBtn("close", "Back to the builder")}</div>
    ${pcSec("khscn", "The scenario", `<p class="sk-muted">${scn === "r" ? "Rolled on the book's two Scenario Charts." : `<b>${scn}. ${esc(KP_SCN[scn])}</b> ${esc(KP_SCN_TXT[scn])}`}</p>`, true)}
    ${P0.pnp ? "" : pcSec("khsim", "Win-rate simulator", kpSimSetup(), !!KP.sim)}</div>`;
}
const kpDifHtml = () => `<label>AI skill<select id="kpDif">${Object.keys(SK_DIF).map(k => `<option value="${k}" ${(KP.setup.dif || "n") === k ? "selected" : ""}>${SK_DIF[k][0]}: ${SK_DIF[k][2]}</option>`).join("")}</select></label>`;
const kpSimSetup = () => `<p class="sk-muted">The AI plays both armies against each other at the skill picked above. Who sets up first swaps every game. Use it to see how your army does against the opponent before you play.</p>
    <div class="sk-pick"><label>Games<select id="kpSimN" ${KP.sim ? "disabled" : ""}>${[10, 20, 50, 100].map(n => `<option value="${n}" ${(KP.setup.simN || 20) === n ? "selected" : ""}>${n}</option>`).join("")}</select></label></div>
    <p>${KP.sim ? kpBtn("simstop", "■ Stop") : kpBtn("simrun", "▶ Run simulation")}</p><div id="kpSimOut">${kpSimHtml()}</div>`;
function kpSimRun(n) {
  const ls = kpLists(), S = KP.setup, pl = ls.find(l => l.id === S.p), ol = ls.find(l => l.id === S.o);
  if (!pl || !ol || KP.sim) return;
  KP.sim = {n, i: 0, r: [0, 0, 0], pts: [0, 0], first: [0, 0], lost: [{}, {}], names: [pl.name, ol.name], pl, ol, scn: S.scn, role: S.role, ter: S.ter, dif: SK_DIF[S.dif] ? S.dif : "n", t0: Date.now()};
  Object.assign(KP, {simRes: null, g: null, q: null});
  kpRender();
  Object.assign(KP, {auto: true, fast: true, nosave: true});
  KP.sim.tm = setTimeout(kpSimNext, 30);
}
function kpSimGame(m) {
  kpNew(m.pl, m.ol, {scn: m.scn, role: m.role, dif: m.dif, ter: m.ter});
  const g = KP.g, D = SK_DIF[m.dif];
  g.ai = [D[3], D[3]]; g.err = [D[1], D[1]];
  if (g.scn < 7) { if (Math.random() < 0.5) kpMirror(); if (g.scn < 4) kpStartDeploy(m.i % 2); else kpObjStart(); } else kpStartRoll();
}
function kpSimNext() {
  const m = KP.sim;
  if (!m) return;
  if (m.i >= m.n) { kpSimEnd(); return; }
  if (!KP.g) kpSimGame(m);
  kpPump(60);
  const g = KP.g;
  if (g.phase === "ready" && !KP.q) kpFirst();
  else if (g.phase === "over") {
    const sc = g.res;
    m.r[sc.w < 0 ? 2 : sc.w]++;
    if (sc.w >= 0) m.first[sc.w === g.first ? 0 : 1]++;
    m.pts[0] += sc.pts[0]; m.pts[1] += sc.pts[1];
    g.units.forEach(u => { if (u.dead) { const L = m.lost[u.side]; L[kpNm(u)] = (L[kpNm(u)] || 0) + 1; } });
    m.i++; KP.g = null; KP.q = null;
    kpSimUI();
  }
  m.tm = setTimeout(kpSimNext, 0);
}
function kpSimEnd() {
  const m = KP.sim;
  if (!m) return;
  clearTimeout(m.tm);
  Object.assign(KP, {auto: false, fast: false, nosave: false, g: null, q: null, sim: null, simRes: m});
  kpRender();
}
function kpSimHtml() {
  const m = KP.sim || KP.simRes;
  if (!m) return "";
  const n = m.i, pc = x => n ? Math.round(x * 100 / n) : 0;
  const head = KP.sim ? `<p><b>Playing game ${Math.min(n + 1, m.n)} of ${m.n}…</b> <small>${Math.round((Date.now() - m.t0) / 1000)}s</small></p>` : `<p><b>${n} game${n === 1 ? "" : "s"} played</b>${n < m.n ? " (stopped early)" : ""}</p>`;
  if (!n) return head;
  const top = k => Object.entries(m.lost[k]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([t, c]) => `${esc(t)} (${pc(c)}%)`).join(", ");
  return `${head}<div class="kp-simres"><span><b class="s0">${esc(m.names[0])}</b> won ${m.r[0]} (${pc(m.r[0])}%)</span><span><b class="s1">${esc(m.names[1])}</b> won ${m.r[1]} (${pc(m.r[1])}%)</span><span>Draws ${m.r[2]} (${pc(m.r[2])}%)</span></div><p class="sk-muted">Average score: ${esc(m.names[0])} ${Math.round(m.pts[0] / n)}, ${esc(m.names[1])} ${Math.round(m.pts[1] / n)}. The army with the first turn won ${m.first[0]}, the other ${m.first[1]}.</p><p class="sk-muted">Lost most often by ${esc(m.names[0])}: ${top(0) || "none"}. By ${esc(m.names[1])}: ${top(1) || "none"}.</p>`;
}
function kpSimUI() { const e = document.getElementById("kpSimOut"); if (e) e.innerHTML = kpSimHtml(); }
const kpRollScn = () => { const a = kpRoll(6); return a < 6 ? a : 5 + Math.ceil(kpRoll(6) / 2); };
function kpNotesHtml() {
  const L = KP.notes.filter(n => Date.now() - n.at < 4300).slice(-4);
  KP.notes = L;
  return L.length ? `<div class="sk-notes">${L.map(n => `<div class="sk-note ${n.i === "💀" ? "d" : "p"} s${n.s}" style="animation-delay:-${Date.now() - n.at}ms"><span class="sk-note-i">${n.i}</span>${esc(n.t)}</div>`).join("")}</div>` : "";
}
function kpMeasNote(a, b) {
  const u = a.u && kpUnit(a.u), v = b.u && kpUnit(b.u);
  if (!u || !kpIn(u) || u === v) return "";
  const L = kpLead(u), d = v && kpIn(v) ? kpLD(u, v) : Math.hypot(L[0] - b.x, L[1] - b.y);
  return ` (${d.toFixed(1)}" from its leader point)`;
}
function kpNow() {
  const g = KP.g, p = g.phase, me = pcMe0(g), T = {s: g.side, why: "Your turn.", key: "t" + g.turn};
  if (p === "over") return null;
  if (p === "roll" || p === "ready") return {s: me, why: "Set up the battle.", ask: p};
  if (p === "zone" || p === "pick1") return {s: p === "zone" ? g.rollWin : g.pw, why: "You won the roll.", ask: p};
  if (p === "obj") return {s: g.objS, why: "Place a marker.", ask: p + g.objN};
  if (p === "deploy") return {s: g.depSide, why: "Place a unit.", ask: p + kpToDeploy(g.depSide).length};
  if (p === "redep" || p === "vang") return {s: g.side, why: p === "vang" ? "Make a Vanguard move." : "Redeploy.", ask: p + g.units.filter(u => u.vg || u.red).length};
  return T;
}
function kpTimeUp() {
  const g = KP.g, p = g.phase, s = g.side;
  Object.assign(KP, {menu: null, sel: null, ord: null, mk: null, undo: null, fx: null});
  if (p === "roll") kpStartRoll();
  else if (p === "ready") kpFirst();
  else if (p === "zone") kpStartDeploy(g.rollWin);
  else if (p === "pick1") kpGoFirst(g.pw);
  else if (p === "obj") { const S = kpObjSpots(), q = S[Math.floor(Math.random() * S.length)]; if (q) kpObjPut(q[0], q[1]); else kpObjNext(); }
  else if (p === "deploy") { KP.place = null; kpAIDeployFor(g.depSide); kpDepDone(); }
  else if (p === "redep") { KP.place = null; g.redN[s] = 0; kpRedepNext(); }
  else if (p === "vang") { const u = kpVangL(s)[0]; if (u) kpVangEnd(u); else kpVangNext(); }
  else if (p === "move") kpToShoot();
  else if (p === "shoot") kpEndShoot();
  else if (p === "melee" && g.rg) { const u = g.rg.q.map(kpUnit).find(x => kpIn(x)); if (u) { kpRegroup(u, "face", u.a); g.rg.q = g.rg.q.filter(i => i !== u.id); } kpShow(kpRgNext, "Regroup", ""); }
  else if (p === "melee" && g.fights.length) kpDoFight(g.fights[0]);
}
function kpRender() {
  const el = document.getElementById("kp");
  if (!el || !el.classList.contains("open") || KP.nosave) return;
  PNP.save = kpSave; pcAuto(KP, kpNow, kpTimeUp); pcPnpOn(KP.g, el, KP);
  const g = KP.g, keep = [".sk-lb1", ".sk-lb2"].map(s => { const e = el.querySelector(s); return e ? e.scrollTop : 0; });
  const rot = `<div class="sk-rot"><div><div class="sk-rot-i">📱↻</div><b>Turn your phone sideways</b><p>The game only works in landscape.</p>${kpBtn("close", "⏏ Exit to builder")}</div></div>`;
  const top = g ? `<div class="sk-tbar"><b class="sk-tname">⚔ <i class="s0">${esc(g.names[0])}</i> <span>vs</span> <i class="s1">${esc(g.names[1])}</i></b><span class="sk-tvp"><i class="s0">${g.vp[0]}</i> – <i class="s1">${g.vp[1]}</i> ${kpVpUnit()}</span><span class="sk-tsp"></span>${pcMeasBtn(KP)}<button class="tbtn${KP.menu ? " on" : ""}" data-kp="menu" aria-haspopup="menu" aria-expanded="${KP.menu ? "true" : "false"}">⚙ Settings ▾</button></div>` : "";
  const bot = g ? `<div class="sk-bbar"><span class="sk-bround">${g.phase === "over" ? "Game over" : g.turn ? `Turn ${g.turn} of ${g.maxTurn}` : "Setup"} · ${esc(KP_SCN[g.scn])}</span>${["move", "shoot", "melee"].includes(g.phase) ? pcTrack([["move", "Move"], ["shoot", "Shoot"], ["melee", "Melee"]], g.phase) : `<span class="sk-bphase">${KP_PH[g.phase] || ""}</span>`}<span class="sk-bturn s${pcP(g) && !g.turn ? kpMe() : g.side}">${esc(pcNar(g, kpTurnTxt()))}</span><span class="sk-tsp"></span><button class="tbtn sk-vreset" data-kp="vreset" ${KP.view ? "" : "hidden"} title="Show the whole table">⟲ Whole table</button></div>` : "";
  el.innerHTML = `<input type="file" id="kpFile" accept=".json,application/json" hidden>` + (g ? `<div class="sk-game">${top}<div class="sk-body">${kpLeftHtml()}<div class="sk-board">${kpSvg()}${kpNotesHtml()}</div></div>${bot}${KP.menu ? kpMenuHtml() : ""}</div>` : `<div class="sk-body setup"><div class="sk-panel">${kpSetupHtml()}</div></div>`) + rot;
  kpLeftFit();
  [".sk-lb1", ".sk-lb2"].forEach((s, i) => { const e = el.querySelector(s); if (e && keep[i]) e.scrollTop = keep[i]; });
  const svg = el.querySelector("#kpSvg");
  if (svg) {
    svg.addEventListener("click", kpBoardClick);
    pcZoomBind(svg, KP, {W: g.W, H: g.H, zoom: kpZoomAt, pick: kpDragPick, dragMove: kpDragMove, dragEnd: kpDragEnd, apply: kpApplyView});
    pcMeas(svg, KP, {W: g.W, H: g.H, units: () => KP.g.units.filter(kpIn), shape: u => ({p: kpCorners(u)}), name: u => u ? `${u.lbl} ${u.nm}` : "unit", note: kpMeasNote, render: kpRender});
    kpFloat();
  }
}
const kpVpUnit = () => KP.g.scn === 4 ? "markers" : KP.g.scn === 5 ? "loot" : "pts";

function kpStart() {
  const ls = kpLists(), S = KP.setup, pl = ls.find(l => l.id === S.p), ol = pcNetPick(ls, S.o);
  if (!pl || !ol) return;
  KP.saved = null;
  kpNew(pl, ol, {pnp: pcPnpNew(S), dif: S.dif, scn: S.scn || 1, ter: S.ter, role: S.role});
  if (pcNetStart(KP)) return;
  kpRender();
}
function kpExport() {
  const g = KP.g, a = document.createElement("a");
  if (!g) return;
  a.href = URL.createObjectURL(new Blob([JSON.stringify({kind: "kh-play", g})], {type: "application/json"}));
  a.download = `historical-${g.names.join("-vs-").replace(/[^\w-]+/g, "_").slice(0, 60)}-turn${g.turn}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function kpImport(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result), g = d && d.kind === "kh-play" ? d.g : null;
      if (!g || g.v !== 1 || !g.units) throw new Error("bad");
      clearTimeout(KP.timer);
      pcNetDrop(KP); KP.saved = g; KP.menu = null; kpResume(); toast("Match loaded");
    } catch (e) { toast("That file is not a saved Historical match"); }
  };
  r.readAsText(file);
}
function kpClick(ev) {
  const t = ev.target.closest("[data-kp],[data-kpdep],[data-kpsel]"), g = KP.g;
  if (!t) return;
  if (t.dataset.kpdep) {
    if (g && g.phase === "deploy" && g.depSide === kpMe()) { const o = KP.place; KP.place = {id: t.dataset.kpdep, x: o ? o.x : null, y: o ? o.y : null, a: o ? o.a : kpDefA(kpUnit(t.dataset.kpdep), kpZones(kpMe())[0])}; KP.sel = t.dataset.kpdep; if (KP.place.x != null) kpPlaceTap(KP.place); else kpRender(); }
    return;
  }
  if (t.dataset.kpsel) { kpSelect(t.dataset.kpsel); return; }
  const k = t.dataset.kp;
  const A = {
    close: kpClose, start: () => { if (!KP.sim) kpStart(); }, resume: () => { if (!KP.sim) kpResume(); }, simrun: () => kpSimRun(KP.setup.simN || 20), simstop: kpSimEnd, rolloff: kpStartRoll, place: kpPlaceDone,
    discard: () => { pcNetDrop(KP); KP.saved = null; try { localStorage.removeItem(KP_LS); } catch (e) {} kpRender(); },
    menu: () => { KP.menu = KP.menu ? null : "main"; kpRender(); },
    menuback: () => { KP.menu = "main"; kpRender(); },
    mupd: () => { KP.menu = "updates"; kpRender(); },
    msurr: () => { KP.menu = "surr"; kpRender(); },
    fs: () => { KP.menu = null; pcFull(!document.fullscreenElement); setTimeout(kpRender, 300); },
    msave: () => { KP.menu = null; kpExport(); kpRender(); },
    mload: () => { const f = document.getElementById("kpFile"); if (f) f.click(); },
    mrules: () => { KP.menu = null; kpRender(); openRules(); },
    newgame: () => { pcNetDrop(KP); clearTimeout(KP.timer); Object.assign(KP, {menu: null, g: null, place: null, ord: null}); try { localStorage.removeItem(KP_LS); } catch (e) {} kpRender(); },
    vreset: () => { KP.view = null; kpApplyView(); },
    zone: () => { if (g.phase !== "zone") return; if (t.dataset.z === "n") kpMirror(); kpLog(`${g.rollWin ? "The AI" : "You"} picked the table edge.`, g.rollWin); kpStartDeploy(g.rollWin); },
    rot: () => kpPlaceRot(+t.dataset.d)
  };
  if (A[k]) { A[k](); return; }
  kpAct(k, t.dataset);
}
function kpAct(k, d) {
  const g = KP.g, u = KP.sel && kpUnit(KP.sel);
  if (!g) return;
  if (k === "mkput" && g.phase === "obj" && !kpAI(g.objS) && KP.mk && !KP.mk.why) { kpObjPut(KP.mk.x, KP.mk.y); return; }
  if (k === "noroom" && KP.place) { const v = kpUnit(KP.place.id); v.dead = true; v.nodep = true; KP.place = null; kpLog(`${kpNm(v)} does not fit and is left out.`, v.side); kpDepDone(); return; }
  if (g.phase === "redep" && g.side === kpMe()) {
    if (k === "redo" && u && u.side === kpMe()) { KP.place = {id: u.id, x: u.x, y: u.y, a: u.a}; kpRender(); }
    if (k === "redend") { g.redN[kpMe()] = 0; kpRedepNext(); }
    return;
  }
  if (k === "first" && g.phase === "ready") { kpFirst(); return; }
  if (k === "go1" && g.phase === "pick1") { kpLog(`${g.pw ? "The AI takes" : "You take"} the ${d.v === "0" ? "first" : "second"} turn.`, g.pw || 0); kpGoFirst(d.v === "0" ? g.pw || 0 : 1 - (g.pw || 0)); return; }
  if (k === "surryes") { KP.menu = null; if (g.phase !== "over") { clearTimeout(KP.timer); g.gaveUp = pcQuitT(g) || true; g.quit = kpMe(); kpOver(pcP(g) ? "" : "You surrender the battle."); } return; }
  if (g.side !== kpMe() || KP.auto || KP.busy) return;
  if (g.phase === "vang") {
    if (k === "vend") { kpVangL(kpMe()).forEach(x => { x.vg = 1; }); KP.sel = null; KP.ord = null; g.side = 1 - g.side; kpVangNext(); return; }
    if (!u || u.side !== kpMe() || !kpVangL(kpMe()).includes(u)) return;
    if (k === "vskip") { kpVangEnd(u); return; }
    if (k === "ord") { kpOrdStart(u, d.o); return; }
    if (k === "ogo" && KP.ord) { if (kpDoOrder(u, KP.ord.o, KP.ord.legs)) return; u.ord = null; KP.fx = null; kpVangEnd(u); return; }
  }
  if (g.phase === "move" || (g.phase === "vang" && (k === "orot" || k === "ocancel"))) {
    if (u && u.side === kpMe() && u.loot && u.loot.length && (k === "leave" || k === "drop")) {
      KP.undo = null; KP.ord = null;
      if (k === "leave" && kpAtEdge(u)) { kpLeave(u); KP.sel = null; }
      if (k === "drop" && !u.ord) { const F = apFwd(u.a); kpLog(`${kpNm(u)} drops the loot.`, u.side); kpDropLoot(u, Math.max(1, Math.min(g.W - 1, u.x - F[0] * (u.d / 2 + 0.6))), Math.max(1, Math.min(g.H - 1, u.y - F[1] * (u.d / 2 + 0.6)))); kpScoreNow(); }
      kpSave(); kpRender(); return;
    }
    if (k === "undo" && KP.undo) { g.units = JSON.parse(KP.undo); KP.undo = null; KP.ord = null; g.log.pop(); kpSave(); kpRender(); return; }
    if (k === "endmove") { kpToShoot(); return; }
    if (k === "nextu") { const L = g.units.filter(x => x.side === kpMe() && kpIn(x) && !x.ord), i = L.findIndex(x => x.id === KP.sel); if (L.length) kpSelect(L[(i + 1) % L.length].id); return; }
    if (!u || u.side !== kpMe() || u.ord) return;
    if (k === "ord") { kpOrdStart(u, d.o); return; }
    if (k === "chlist") { KP.ord = {id: u.id, o: "ch", L: kpCharges(u), t: null}; if (KP.ord.L.length === 1) KP.ord.t = KP.ord.L[0].t; kpRender(); return; }
    if (k === "cht" && KP.ord) { KP.ord.t = d.t; kpRender(); return; }
    if (k === "ocancel") { KP.ord = null; kpRender(); return; }
    if (k === "orot" && KP.ord) { const O = KP.ord, r = kpTry(u, O.legs, O.o); O.fa = (Math.round(((O.fa != null ? O.fa : r.a) + +d.d) / 15) * 15 + 360) % 360; kpOrdSet(u); kpRender(); return; }
    if (k === "ogo" && KP.ord) {
      const O = KP.ord, snap = JSON.stringify(g.units), n = KP.rq.length;
      if (O.o === "ch") { const c = O.L.find(x => x.t === O.t); if (!c) return; kpDoCharge(u, c); }
      else if (kpDoOrder(u, O.o, O.legs)) return;
      KP.undo = KP.rq.length > n || (kpHas(u, "Yellow Bellied") && O.o === "ch") || u.R.some(s => /^Regeneration/.test(s)) ? null : snap;
      KP.ord = null; KP.fx = null;
      const nx = g.units.find(x => x.side === kpMe() && kpIn(x) && !x.ord);
      KP.sel = null;
      kpShow(() => { kpSave(); kpRender(); }, kpNm(u), nx ? "" : "All units have orders");
    }
    return;
  }
  if (g.phase === "shoot") {
    if (k === "endshoot") { kpEndShoot(); return; }
    if (k === "nexts") { const L = kpShooters(), i = L.findIndex(x => x.id === KP.sel); if (L.length) kpSelect(L[(i + 1) % L.length].id); return; }
    if (k === "cast" && u && u.side === kpMe() && kpCanShoot(u)) {
      const c = kpSpells(u).find(x => x.v === d.v && String(x.q) === d.q);
      if (!c) return;
      const t = kpCast(u, c);
      KP.sel = null;
      kpShow(() => { kpSave(); if (!kpShooters().length) kpEndShoot(); else kpRender(); }, t, "");
      return;
    }
    if (k === "fire" && u && u.side === kpMe() && kpCanShoot(u)) {
      const s = kpShots(u).find(x => x.v === d.v && String(x.q) === d.q);
      if (!s) return;
      const v = kpUnit(s.v), b = v.dmg;
      kpFire(u, s);
      KP.sel = null;
      kpShow(() => { kpSave(); if (!kpShooters().length) kpEndShoot(); else kpRender(); }, `${kpNm(v)}: ${v.dmg - b} damage`, `${v.dmg} in total. Nerve is tested at the end of the phase.`);
    }
    return;
  }
  if (g.phase === "melee") {
    if (k === "fight" && !g.rg) { kpDoFight(d.t); return; }
    if (g.rg && u) {
      if (k === "rgrot") { KP.rgA = (KP.rgA + +d.d + 360) % 360; kpRender(); return; }
      if (["rgface", "rgfwd", "rgback"].includes(k)) { kpRegroup(u, k === "rgface" ? "face" : k === "rgfwd" ? "fwd" : "back", KP.rgA); g.rg.q = g.rg.q.filter(i => i !== u.id); KP.sel = null; kpShow(kpRgNext, "Regroup", kpNm(u)); }
    }
  }
}
function kpOrdStart(u, o) {
  const F = apFwd(u.a), R = apRt(u.a), M = kpMax(u, o);
  KP.ord = {id: u.id, o, fa: null, px: u.x, py: u.y};
  if (o === "adv" || o === "dbl") { KP.ord.px += F[0] * M; KP.ord.py += F[1] * M; }
  if (o === "back") { KP.ord.px -= F[0] * M; KP.ord.py -= F[1] * M; }
  if (o === "side") { KP.ord.px += R[0] * M; KP.ord.py += R[1] * M; }
  const O = KP.ord, dx = O.px - u.x, dy = O.py - u.y;
  for (let k = 20; k >= 0; k--) { O.px = u.x + dx * k / 20; O.py = u.y + dy * k / 20; kpOrdSet(u); if (!O.r.why) break; }
  kpRender();
}
function kpOrdSet(u) { const O = KP.ord; O.legs = kpTo(u, O.o, O.px, O.py, O.fa); const r = kpTry(u, O.legs, O.o); O.r = r; }
function kpOrdTap(p) { const O = KP.ord, u = kpUnit(O.id); O.px = p.x; O.py = p.y; if (O.o === "face") O.fa = null; kpOrdSet(u); kpRender(); }
function kpSelect(id) {
  const g = KP.g, u = kpUnit(id), my = g.side === kpMe() && !KP.auto;
  if (g.rg && my) { return; }
  if (my && u && u.side !== kpMe() && KP.sel) {
    const s = kpUnit(KP.sel);
    if (g.phase === "move" && s && s.side === kpMe() && !s.ord) { const L = kpCharges(s); if (L.some(c => c.t === id)) { KP.ord = {id: s.id, o: "ch", L, t: id}; kpRender(); return; } }
  }
  KP.sel = id; KP.ord = null;
  kpRender();
}
function kpOrdPick(p) {
  const O = KP.ord;
  if (!O || O.o === "ch" || !O.r) return null;
  const u = kpUnit(O.id);
  return apInPoly([p.x, p.y], kpCorners(u, O.r.x, O.r.y, O.r.a)) || Math.hypot(p.x - O.r.x, p.y - O.r.y) < 1.3 ? u : null;
}
function kpChange(ev) {
  const t = ev.target, m = {kpP: "p", kpO: "o", kpScn: "scn", kpTer: "ter", kpRole: "role", kpDif: "dif"};
  if (t.id === "kpFile") { if (t.files && t.files[0]) kpImport(t.files[0]); t.value = ""; return; }
  if (t.id === "kpDice") { KP.show = t.checked; try { localStorage.setItem(KP_LS + ":dice", t.checked ? "1" : "0"); } catch (e) {} return; }
  if (t.id === "kpSimN") { KP.setup.simN = +t.value; return; }
  if (m[t.id]) { KP.setup[m[t.id]] = t.value; kpRender(); }
}

const kpPl = (n, w) => `${n} ${w === "dice" ? (n === 1 ? "die" : w) : n === 1 ? w : w.endsWith("s") ? w : w + "s"}`;
const kpFoes = u => KP.g.units.filter(v => v.side !== u.side && kpIn(v));
const kpPals = u => KP.g.units.filter(v => v !== u && v.side === u.side && kpIn(v));
const kpAura = (u, rule, r) => !u.ally && kpPals(u).some(v => kpHas(v, rule) && kpDist(u, v) <= r);
function kpEff(u, r) {
  if (kpHas(u, r)) return true;
  if (r === "Brutal") return kpAura(u, "Warrior King", 9);
  if (r === "Fury") return kpAura(u, "The Lionheart", 9) || kpAura(u, "Battle Prayer", 6);
  if (r === "Headstrong") return /^Janissary/.test(u.nm) && kpAura(u, "Sultan", 9);
  if (r === "Elite") return kpEng(u) && kpPals(u).some(v => kpHas(v, "Engineer") && kpDist(u, v) <= 3);
  return false;
}
const kpTC = u => { const n = kpNum(u, "Thunderous Charge"); return n + (kpAura(u, "Freedom!", 6) ? 1 : 0); };
function kpRally(u) {
  if (u.ally) return 0;
  return Math.min(2, kpPals(u).reduce((s, v) => { const n = kpNum(v, "Rallying"); if (n && kpDist(u, v) <= 6) return s + n; return kpHas(v, "Greater Rallying") && kpDist(u, v) <= 9 ? s + 2 : s; }, 0));
}
function kpInspired(u) {
  const dread = KP.g.units.some(v => v.side !== u.side && kpIn(v) && kpHas(v, "Dread") && kpDist(u, v) <= 6);
  if (dread) return "";
  const own = u.R.some(s => /^(Very )?Inspiring/.test(s));
  if (own) return u.nm;
  const s = kpPals(u).find(v => { if (u.ally !== v.ally && !(u.ally && kpHas(v, "Mercenary Commander"))) return false; const r = kpHas(v, "Very Inspiring") ? 9 : kpHas(v, "Inspiring") ? 6 : v.R.includes(`Inspiring (${u.nm})`) ? 6 : 0; return r && kpDist(u, v) <= r; });
  return s ? s.nm : "";
}

function kpLocal(t, p) { const F = apFwd(t.a), R = apRt(t.a), dx = p[0] - t.x, dy = p[1] - t.y; return [dx * R[0] + dy * R[1], dx * F[0] + dy * F[1]]; }
function kpFaceOf(t, p) {
  if (kpHas(t, "Individual")) return "front";
  const [s, f] = kpLocal(t, p), out = Math.max(0, Math.abs(s) - t.w / 2);
  if (f - t.d / 2 >= out - 1e-6) return "front";
  if (-f - t.d / 2 >= out - 1e-6) return "rear";
  return s > 0 ? "right" : "left";
}
const KP_FACE = {front: "front", left: "flank", right: "flank", rear: "rear"};
function kpInArc(u, p) { const [s, f] = kpLocal(u, p), hw = kpEng(u) ? Math.min(u.w / 2, 25 / KP_MM) : u.w / 2; return f - u.d / 2 >= Math.max(0, Math.abs(s) - hw) - 1e-6; }
function kpPerim(P, st) {
  const o = [];
  P.forEach((a, i) => { const b = P[(i + 1) % P.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / st)); for (let k = 0; k < n; k++) o.push([kpMix(a[0], b[0], k / n), kpMix(a[1], b[1], k / n)]); });
  return o;
}
function kpShare(u, t) {
  if (Math.hypot(u.x - t.x, u.y - t.y) > kpRad(u) + 12) return 0;
  let n = 0;
  const F = apFwd(u.a), R = apRt(u.a);
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const s = i * u.w * 0.2, f = j * u.d * 0.2; if (apInPoly([u.x + R[0] * s + F[0] * f, u.y + R[1] * s + F[1] * f], t.p)) n++; }
  return n / 25;
}
const kpHill = u => KP.g.ter.find(t => t.k === "hill" && kpShare(u, t) > 0.5);
const kpHt = u => u.ht + (kpHill(u) ? 2 : 0);
const kpTouch = (u, t) => apPolyD(kpCorners(u), t.p) < 0.05;
function kpBlockers(u, v, cov) {
  const g = KP.g, hu = kpHt(u), hv = kpHt(v), H = Math.max(hu, hv), on = kpHill(u), B = [];
  g.units.forEach(w => {
    if (w === u || w === v || !kpIn(w) || kpInd(w)) return;
    const h = kpHt(w);
    if (cov ? h <= H - 3 || (on && h <= 2) : h < H) return;
    const P = kpCorners(w);
    B.push({P, bb: apBB(P)});
  });
  g.ter.forEach(t => {
    const k = kpTk(t), h = KP_TER[t.k][2];
    if (t.k === "road") return;
    if (cov) {
      if (h <= H - 3 || (on && h <= 2)) return;
      if (kpTouch(u, t) && !kpTouch(v, t)) return;
      if (t.k === "hill" && (kpHill(v) === t || on === t)) return;
    } else {
      if (h < H || k === "obstacle") return;
      if (k === "difficult" && (kpTouch(u, t) || apOverlap(kpCorners(v), t.p))) return;
      if (t.k === "hill" && (kpHill(v) === t || on === t)) return;
    }
    B.push({P: t.p, bb: t.bb});
  });
  return B;
}
const kpFree = (a, b, B) => !B.some(o => apSegPoly(a, b, o.P, o.bb));
function kpSees(u, v, any) {
  const P = kpCorners(v), L = kpLead(u);
  let pts = kpPerim(P, 1);
  if (!any) pts = pts.filter(p => kpInArc(u, p));
  if (!pts.length) return 0;
  const B = kpBlockers(u, v);
  return pts.some(p => kpFree(L, p, B)) ? 1 : 0;
}
const kpLD = (u, v) => { const L = kpLead(u), P = kpCorners(v); return apInPoly(L, P) ? 0 : Math.min(...P.map((a, i) => apSegD(L, a, P[(i + 1) % 4]))); };
function kpCover(u, v) {
  if (KP.g.ter.some(t => kpTk(t) === "difficult" && kpShare(v, t) >= 0.5)) return true;
  const L = kpLead(u), f = kpFacing(v, kpFaceOf(v, L)), B = kpBlockers(u, v, 1);
  if (!B.length) return false;
  let n = 0;
  for (let i = 0; i < 9; i++) { const s = f.h * (i - 4) / 4.05; if (!kpFree(L, [f.E[0] + f.T[0] * s + f.n[0] * 0.02, f.E[1] + f.T[1] * s + f.n[1] * 0.02], B)) n++; }
  return n >= 5;
}
function kpFacing(t, face) {
  const F = apFwd(t.a), R = apRt(t.a), fr = face === "front" || face === "rear";
  const n = face === "front" ? F : face === "rear" ? [-F[0], -F[1]] : face === "right" ? R : [-R[0], -R[1]], off = fr ? t.d / 2 : t.w / 2;
  return {n, T: [-n[1], n[0]], E: [t.x + n[0] * off, t.y + n[1] * off], h: fr ? t.w / 2 : t.d / 2, a: kpDir(-n[0], -n[1])};
}

function kpTry(u, legs, ord) {
  const g = KP.g, dbl = ord === "dbl", fly = kpFly(u), path = kpHas(u, "Pathfinder");
  let x = u.x, y = u.y, a = u.a, why = "";
  const foes = kpFoes(u);
  for (const l of legs) {
    if (l.a != null) { a = l.a; continue; }
    if (Math.abs(l.d) < 0.01) continue;
    const F = apFwd(a), R = apRt(a), hw = u.w / 2, hd = u.d / 2, V = l.side ? R : F;
    const nx = x + V[0] * l.d, ny = y + V[1] * l.d;
    if (!fly && !why) {
      const S = l.side ? kpRectC((x + nx) / 2, (y + ny) / 2, a, hw + Math.abs(l.d) / 2, hd, hd) : kpRectC(x, y, a, hw, hd + Math.max(0, l.d), hd + Math.max(0, -l.d)), sb = apBB(S);
      if (kpOff(S)) why = "Leaves the table";
      for (const t of g.ter) {
        if (why) break;
        if (t.bb[0] > sb[2] || t.bb[2] < sb[0] || t.bb[1] > sb[3] || t.bb[3] < sb[1]) continue;
        const k = kpTk(t), stop = k === "blocking" || (k === "obstacle" && (dbl || kpEng(u))) || (k === "difficult" && dbl && !path);
        if (stop && apOverlap(S, t.p, -0.01)) why = `${KP_TER[t.k][0]} in the way`;
      }
      for (const v of foes) {
        if (why) break;
        if (Math.hypot(v.x - (x + nx) / 2, v.y - (y + ny) / 2) > kpRad(v) + kpRad(u) + Math.abs(l.d) / 2 + 1.1) continue;
        const Q = kpCorners(v), d = apPolyD(S, Q);
        if (d < 0.985) { const d0 = apPolyD(kpCorners(u, x, y, a), Q), d1 = apPolyD(kpCorners(u, nx, ny, a), Q); if (d < 0.01 || d1 < d0 - 0.01) why = `Too close to ${v.nm}`; }
      }
    }
    x = nx; y = ny;
  }
  return {x, y, a, why: why || (ord === "halt" ? "" : kpRestWhy(u, x, y, a)), legs};
}
const kpMax = (u, o) => o === "dbl" ? u.sp * 2 : o === "adv" ? u.sp : u.sp / 2;
function kpTo(u, o, px, py, fa) {
  const M = kpMax(u, o), nim = kpNimble(u), ind = kpInd(u), dx = px - u.x, dy = py - u.y, D = Math.hypot(dx, dy);
  const lim = (a, b, m) => { const r = kpNorm(a - b); return (b + Math.max(-m, Math.min(m, r)) + 360) % 360; };
  if (o === "face") return [{a: fa != null ? fa : D > 0.3 ? kpDir(dx, dy) : u.a}];
  if (o === "halt") return [];
  if (o === "adv" || o === "dbl") {
    const turn = o === "adv" || nim, F0 = apFwd(u.a), R0 = apRt(u.a), f = dx * F0[0] + dy * F0[1], r = dx * R0[0] + dy * R0[1];
    if (!turn) return [{d: Math.max(0, Math.min(M, f))}];
    let dir = D < 0.05 ? u.a : lim(kpDir(dx, dy), u.a, ind ? 180 : 90);
    if (Math.abs(kpNorm(dir - u.a)) < 2) dir = u.a;
    const go = Math.max(0, Math.min(M, D * Math.max(0, Math.cos(kpNorm(kpDir(dx, dy) - dir) * Math.PI / 180))));
    if (fa == null) return [{a: dir}, {d: go}];
    if (nim && (o === "adv" || ind)) return [{a: dir}, {d: go}, {a: lim(fa, dir, ind ? 180 : 90)}];
    const f1 = lim(fa, u.a, 90), rel = kpNorm(f1 - u.a) * Math.PI / 180;
    if (Math.abs(Math.sin(rel)) < 0.02) return [{a: f1}, {d: Math.max(0, Math.min(M, f))}];
    let d2 = Math.max(0, r / Math.sin(rel)), d1 = Math.max(0, f - d2 * Math.cos(rel));
    if (d1 + d2 > M) { const k = M / (d1 + d2); d1 *= k; d2 *= k; }
    return [{d: d1}, {a: f1}, {d: d2}];
  }
  const base = ind && fa != null ? fa : u.a, F = apFwd(base), R = apRt(base), end = nim && fa != null && !ind ? [{a: lim(fa, u.a, 90)}] : [], pre = ind ? [{a: base}] : [];
  if (o === "back") return pre.concat([{d: -Math.max(0, Math.min(M, -(dx * F[0] + dy * F[1])))}], end);
  return pre.concat([{d: Math.max(-M, Math.min(M, dx * R[0] + dy * R[1])), side: 1}], end);
}
function kpOrders(u) {
  if (u.ord || !kpIn(u)) return [];
  const o = ["halt", "face"];
  if (u.sp) { if (!u.wav) o.push("adv", "side"); o.push("back"); if (!u.wav && !kpEng(u) && !kpHas(u, "Shambling")) o.push("dbl"); }
  return o;
}

function kpChRest(u, x, y, a, t, ign) {
  const P = kpCorners(u, x, y, a);
  if (kpOff(P)) return false;
  if (KP.g.ter.some(q => kpTk(q) === "blocking" && apOverlap(P, q.p, -0.02))) return false;
  return !KP.g.units.some(v => v !== u && v !== t && kpIn(v) && !ign.includes(v) && Math.hypot(v.x - x, v.y - y) < kpRad(v) + kpRad(u) && apOverlap(P, kpCorners(v), -0.03));
}
function kpFit(u, t, face) {
  const fc = kpFacing(t, face), co = KP.g.units.filter(v => v !== u && kpIn(v) && v.ch && v.ch.t === t.id && v.ch.face === face);
  if (co.length > 2) return null;
  const lat = v => { const s = v === u ? [u.x, u.y] : v.ch.from; return (s[0] - fc.E[0]) * fc.T[0] + (s[1] - fc.E[1]) * fc.T[1]; };
  const it = co.concat([u]).sort((p, q) => lat(p) - lat(q)), min = 0.35, G = 0.03;
  if (it.length === 3 && it[1].w > fc.h * 2 - min * 2) return null;
  const top = it.length === 1 ? fc.h + it[0].w / 2 - min : it.length === 2 ? fc.h - min : fc.h - it[1].w / 2 - min;
  for (let s = 0; s <= top + 1e-6; s += 0.25) for (const sg of s ? [1, -1] : [1]) {
    const o = s * sg, c = it.length === 1 ? [o] : it.length === 2 ? [o - it[0].w / 2 - G, o + it[1].w / 2 + G] : [o - it[1].w / 2 - it[0].w / 2 - G, o, o + it[1].w / 2 + it[2].w / 2 + G];
    const L = it.map((v, i) => ({u: v, x: fc.E[0] + fc.T[0] * c[i] + fc.n[0] * (v.d / 2 + 0.02), y: fc.E[1] + fc.T[1] * c[i] + fc.n[1] * (v.d / 2 + 0.02), a: fc.a}));
    if (L.every(p => kpChRest(p.u, p.x, p.y, p.a, t, it))) return L;
  }
  return null;
}
function kpChPath(u, F, t, ctr) {
  const g = KP.g, max = u.sp * 2, hw = u.w / 2, hd = u.d / 2, fly = kpFly(u), ind = kpInd(u), Q = kpCorners(t);
  const near = v => Math.hypot(v.x - u.x, v.y - u.y) < max + 6 + kpRad(v) + kpRad(u);
  const B = fly ? [] : g.units.filter(v => v !== u && v !== t && kpIn(v) && near(v) && !(v.ch && v.ch.t === t.id)).map(v => kpCorners(v)).concat(g.ter.filter(q => kpTk(q) === "blocking").map(q => q.p));
  const swp = (x, y, a, d) => kpRectC(x, y, a, hw - 0.02, hd + d, hd - 0.02), clear = S => !B.some(b => apOverlap(S, b, -0.02));
  const st = [{x: u.x, y: u.y, a: u.a, l: 0, S: []}];
  const ext = (a, stp) => { for (let d = stp; d <= max; d += stp) { const S = swp(u.x, u.y, a, d); if (!clear(S)) break; const V = apFwd(a); st.push({x: u.x + V[0] * d, y: u.y + V[1] * d, a, l: d, S: [S]}); } };
  if (!ctr) { ext(u.a, 1.5); if (kpNimble(u)) [30, -30, 60, -60, 90, -90].forEach(r => ext(u.a + r, 3)); }
  let best = null;
  st.forEach(s => {
    const D = Math.hypot(F.x - s.x, F.y - s.y);
    if (best && s.l + D * 0.5 >= best.l) return;
    const dir = D < 0.2 ? F.a : kpDir(F.x - s.x, F.y - s.y);
    if (!ctr && !ind && !fly && Math.abs(kpNorm(dir - s.a)) > 90.5) return;
    let L = 0;
    const V = apFwd(dir);
    while (L < D && !apOverlap(kpCorners(u, s.x + V[0] * L, s.y + V[1] * L, dir), Q)) L += 0.4;
    L = Math.max(0, Math.min(D, L) - 0.2);
    const S = swp(s.x, s.y, dir, L);
    if (!clear(S)) return;
    if (!best || s.l + L < best.l) best = {l: s.l + L, S: s.S.concat([S])};
  });
  return best;
}
function kpHindered(u, F, S) {
  if (kpHas(u, "Strider")) return false;
  const P = kpCorners(u, F.x, F.y, F.a), all = kpFly(u) ? [P] : S.concat([P]), path = kpHas(u, "Pathfinder"), on = kpHill(u);
  return KP.g.ter.some(t => { const k = kpTk(t); if (k === "blocking" || k === "road") return false; if (path && k !== "obstacle") return false; if (t === on) return false; return all.some(q => apOverlap(q, t.p, -0.02)); });
}
function kpCharge1(u, t) {
  if (!u.sp || kpEng(u) || u.ord || !u.me) return null;
  const ctr = (u.chBy || []).includes(t.id);
  if (u.wav && !(ctr && kpEff(u, "Fury"))) return null;
  if (Math.hypot(u.x - t.x, u.y - t.y) > u.sp * 2 + kpRad(u) + kpRad(t)) return null;
  const a0 = u.a, ta = t.a, ind = kpInd(u);
  if (ind || ctr) u.a = kpDir(t.x - u.x, t.y - u.y);
  let r = null;
  if (kpLD(u, t) <= u.sp * 2 + 0.001 && (ctr || kpSees(u, t))) {
    const L = kpLead(u), turned = kpHas(t, "Individual");
    if (turned && !KP.g.units.some(v => v.ch && v.ch.t === t.id && kpIn(v))) t.a = kpDir(u.x - t.x, u.y - t.y);
    const face = ctr ? "front" : kpFaceOf(t, L), fit = kpFit(u, t, face);
    if (fit) {
      const F = fit.find(q => q.u === u);
      if (!ind) u.a = a0;
      const p = kpChPath(u, F, t, ctr);
      if (p) r = {t: t.id, face, x: F.x, y: F.y, a: F.a, ta: t.a, hin: !ctr && kpHindered(u, F, p.S), ctr, mv: fit.filter(q => q.u !== u).map(q => [q.u.id, q.x, q.y]), l: p.l};
    }
  }
  u.a = a0; t.a = ta;
  return r;
}
const kpCharges = u => kpFoes(u).map(t => kpCharge1(u, t)).filter(Boolean);

function kpDoOrder(u, o, legs) {
  const r = kpTry(u, legs, o);
  if (r.why) return r.why;
  KP.fx = {id: u.id, x: u.x, y: u.y, to: [r.x, r.y]};
  kpRegen(u);
  Object.assign(u, {x: r.x, y: r.y, a: (r.a % 360 + 360) % 360, ord: o});
  const d = legs.reduce((s, l) => s + Math.abs(l.d || 0), 0);
  kpLog(`${kpNm(u)}: ${({halt: "Halt", face: "Change Facing", adv: "Advance", back: "Back", side: "Sidestep", dbl: "At the Double"})[o]}${d > 0.05 ? ` ${d.toFixed(1)}"` : ""}.`, u.side);
  return "";
}
function kpRegen(u) {
  const s = u.R.map(x => x.match(/^Regeneration \((\d)\+\)$/)).find(Boolean);
  if (!s || !u.dmg) return;
  const D = Array.from({length: u.dmg}, () => kpRoll(6)), n = D.filter(v => v >= +s[1]).length;
  kpQ(`${kpNm(u)} regenerates on ${s[1]}+`, D.map(v => pcDie("d6", v, u.side ? "A" : "S", v >= +s[1])), null, [u.id]);
  u.dmg -= n;
  kpLog(`${kpNm(u)} regenerates ${n} damage.`, u.side);
}
function kpDoCharge(u, c) {
  const t = kpUnit(c.t);
  if (kpHas(u, "Yellow Bellied") && c.face === "front" && !c.ctr && !kpInd(t) && !kpEng(t)) {
    const r = kpRoll(6);
    kpQ(`${kpNm(u)}, Yellow Bellied: a 1 stops the charge`, [pcDie("d6", r, u.side ? "A" : "S", r > 1)], null, [u.id, t.id]);
    if (r === 1) { u.ord = "halt"; kpLog(`${kpNm(u)} loses its nerve and Halts instead of charging.`, u.side); return; }
  }
  kpRegen(u);
  KP.fx = {id: u.id, x: u.x, y: u.y, to: [c.x, c.y]};
  t.a = c.ta;
  u.ch = {t: t.id, face: c.face, hin: c.hin, from: [u.x, u.y]};
  Object.assign(u, {x: c.x, y: c.y, a: c.a, ord: "ch"});
  c.mv.forEach(([id, x, y]) => Object.assign(kpUnit(id), {x, y}));
  t.chBy = (t.chBy || []).concat(u.id);
  kpLog(`${kpNm(u)} ${c.ctr ? "counter-charges" : "charges"} ${kpNm(t)} in the ${KP_FACE[c.face]}${c.hin ? " (hindered)" : ""}.`, u.side);
}

const kpNeedDmg = (de, plus, nat6) => { const n = de - plus; return n > 6 ? (nat6 ? 6 : 9) : Math.max(2, n); };
const kpHitNeed = n => ({need: Math.min(6, Math.max(2, n)), half: n > 6});
const kpBlastAvg = b => { if (!b) return 1; const m = b.match(/^D(\d)(?:\+(\d))?$/); return (m[1] === "3" ? 2 : 3.5) + +(m[2] || 0); };
function kpBlast(b) { const m = b.match(/^D(\d)(?:\+(\d))?$/), r = kpRoll(6); return [r, (m[1] === "3" ? Math.ceil(r / 2) : r) + +(m[2] || 0)]; }
function kpRollHits(who, S, col, pr) {
  const H = [];
  for (let i = 0; i < S.n; i++) H.push(kpRoll(6));
  let ok = H.filter(v => v >= S.need).length;
  if (S.n) kpQ(`${who}: hit on ${S.need}+`, H.map(v => pcDie("d6", v, col, v >= S.need)), null, pr);
  const rr = S.el ? H.filter(v => v === 1).length : S.r1 && ok < H.length ? 1 : 0;
  if (rr) { const R = Array.from({length: rr}, () => kpRoll(6)); kpQ(`${who}: ${S.el ? "Elite re-rolls 1s" : "one re-roll"}`, R.map(v => pcDie("d6", v, col, v >= S.need)), null, pr); ok += R.filter(v => v >= S.need).length; }
  let hits = ok;
  if (S.bl && ok) { const B = Array.from({length: ok}, () => kpBlast(S.bl)); hits = B.reduce((s, b) => s + b[1], 0); kpQ(`${who}: Blast (${S.bl}) for each hit`, B.map(b => pcDie("d6", b[0], "W")), kpPl(hits, "hit"), pr); }
  if (!hits || S.dn > 6) return {hits, dmg: 0};
  const D = Array.from({length: hits}, () => kpRoll(6));
  let dmg = D.filter(v => v >= S.dn).length;
  kpQ(`${who}: ${kpPl(hits, "hit")}, damage on ${S.dn}+`, D.map(v => pcDie("d6", v, col, v >= S.dn)), null, pr);
  const vr = S.vi ? D.filter(v => v === 1).length : S.d1 && dmg < hits ? 1 : 0;
  if (vr) { const R = Array.from({length: vr}, () => kpRoll(6)); kpQ(`${who}: ${S.vi ? "Vicious re-rolls 1s" : "one re-roll"}`, R.map(v => pcDie("d6", v, col, v >= S.dn)), null, pr); dmg += R.filter(v => v >= S.dn).length; }
  return {hits, dmg};
}
function kpExp(S) {
  let ph = (7 - S.need) / 6, pd = S.dn > 6 ? 0 : (7 - S.dn) / 6;
  const n = S.avg != null ? S.avg : S.n;
  let h = n * (ph + (S.el ? ph / 6 : 0)) + (S.r1 ? ph * 0.9 : 0);
  h *= kpBlastAvg(S.bl);
  return h * (pd + (S.vi ? pd / 6 : 0));
}

const kpBusy = u => !!u.ch || KP.g.units.some(v => v.ch && v.ch.t === u.id && kpIn(v));
function kpCanShoot(u) { return kpIn(u) && u.guns.length && !u.shot && !u.dis && !u.wav && !kpBusy(u) && (u.ord !== "dbl" || u.vet === "Parthian Shot"); }
function kpShot(u, q, v, ord) {
  const o = ord === undefined ? u.ord : ord, par = u.vet === "Parthian Shot", still = !o || o === "halt" || (par && o === "adv");
  if (q.once && u.used[q.n]) return null;
  if (q.rel && !still) return null;
  if (o === "dbl" && !par) return null;
  const a0 = u.a;
  if (kpInd(u)) u.a = kpDir(v.x - u.x, v.y - u.y);
  let r = null;
  const d = kpLD(u, v);
  if (d <= q.r + 0.001 && !(q.ind && d <= 12) && kpSees(u, v)) {
    const cov = !q.fix && !q.ind && kpCover(u, v), big = kpHas(v, "Big Shield") && kpInArc(v, kpLead(u));
    let m = 0;
    if (!q.fix) { if (!still && !q.nomv && !kpNimble(u)) m--; if (cov) m--; if (kpInd(v)) m--; if (kpHas(v, "Stealthy")) m--; }
    const h = kpHitNeed(q.ra - m), fk = kpNum(v, "Foulkon"), dn = kpNeedDmg(big ? 6 : v.de, q.pi + (u.bane ? 1 : 0) - fk, q.pi < 0 || fk > 0);
    r = {d, cov, need: h.need, half: h.half, dn, el: q.el || kpEff(u, "Elite"), vi: q.vi, bl: q.bl, n: h.half ? Math.floor(q.n1 / 2) : q.n1, d6: q.d6, avg: (q.n1 + (q.d6 ? 3.5 : 0)) * (h.half ? 0.5 : 1), v: v.id};
  }
  u.a = a0;
  return r;
}
function kpShots(u, ord) {
  const out = [];
  kpFoes(u).filter(v => !kpBusy(v)).forEach(v => u.guns.forEach((q, i) => { if (q.sp) return; const s = kpShot(u, q, v, ord); if (s) out.push(Object.assign(s, {q: i, e: kpExp(s)})); }));
  return out;
}
function kpFire(u, s) {
  const g = KP.g, q = u.guns[s.q], v = kpUnit(s.v), col = u.side ? "A" : "S";
  if (kpInd(u)) { const a = kpDir(v.x - u.x, v.y - u.y); if (!kpRestWhy(u, u.x, u.y, a)) u.a = a; }
  let n = q.n1;
  if (q.d6) { const r = kpRoll(6); n += r; kpQ(`${kpNm(u)}: D6 extra attacks`, [pcDie("d6", r, "W")], null, [u.id, v.id]); }
  if (s.half) n = Math.floor(n / 2);
  const r = kpRollHits(kpNm(u), Object.assign({}, s, {n}), col, [u.id, v.id]);
  u.shot = true;
  if (!u.ord) u.ord = "halt";
  if (q.once) u.used[q.n] = 1;
  v.dmg += r.dmg;
  g.shotAt = g.shotAt || {};
  if (r.dmg) { const e = g.shotAt[v.id] = g.shotAt[v.id] || {dev: 0, n: 0}; e.n += r.dmg; if (q.dev) e.dev = 1; }
  kpLog(`${kpNm(u)} shoots ${kpNm(v)} with ${q.n.toLowerCase()} at ${s.d.toFixed(1)}": ${kpPl(n, "dice")} on ${s.need}+${s.cov ? " (cover)" : ""}, ${kpPl(r.hits, "hit")}, ${r.dmg} damage.`, u.side);
}

function kpNerveMod(v, by, melee, dev) {
  let m = 0;
  if (melee && by.some(u => kpEff(u, "Brutal"))) m++;
  if (dev) m++;
  if (v.vet === "Hardy Veteran") m--;
  if (KP.g.units.some(u => u.side !== v.side && kpIn(u) && kpHas(u, "Carnyx Horn") && kpDist(u, v) <= 9)) m++;
  return m;
}
function kpNerve(v, by, melee, dev) {
  const m = kpNerveMod(v, by, melee, dev), ral = kpRally(v), ro = v.ro + ral, wa = v.wa == null ? null : v.wa + ral, col = v.side ? "S" : "A";
  const one = lab => {
    const a = kpRoll(6), b = kpRoll(6), t = a + b + v.dmg + m;
    let r = t >= ro ? 2 : wa != null && t >= wa ? 1 : 0;
    if (a + b === 12 && r < 1 && wa != null) r = 1;
    if (a + b === 2) r = 0;
    const need = Math.max(3, ro - v.dmg - m);
    kpQ(`${lab}: ${need > 12 ? "cannot rout" : `routs on ${need}+`}`, [pcDie("d6", a, col), pcDie("d6", b, col)], `${a} + ${b} = ${a + b}: ${["Steady", "Wavering", "Routed"][r]}`, [null, v.id]);
    kpLog(`${lab}: 2D6 ${a + b} + ${v.dmg} damage${m ? ` ${m > 0 ? "+" : "−"} ${Math.abs(m)}` : ""} = ${t} against ${wa == null ? "-" : wa}/${ro}: ${["Steady", "Wavering", "Rout"][r]}.`, v.side);
    return r;
  };
  let r = one(`Nerve test, ${kpNm(v)}`);
  const ins = r === 2 && (v.vet === "Revered Standard" ? "Revered Standard" : kpInspired(v));
  if (ins) r = one(`Re-roll (${ins === "Revered Standard" ? ins : "Inspiring, " + ins}), ${kpNm(v)}`);
  if (r === 2) { kpRout(v, melee ? by : []); kpNote(`${kpNm(v)} routed`, v.side, "💀"); }
  else if (r === 1) { v.wav = true; v.dis = true; kpNote(`${kpNm(v)} wavers`, v.side, "〰"); }
  else if (kpHas(v, "Iron Resolve") && v.dmg) { v.dmg--; kpLog(`${kpNm(v)} regains 1 damage (Iron Resolve).`, v.side); }
  return r;
}
function kpRout(v, by) {
  v.dead = true; v.deadT = KP.g.turn;
  const n = (v.loot || []).length, C = (by || []).filter(kpCarry);
  if (n && C.length) { for (let i = 0; i < n; i++) kpTakeLoot(C[i % C.length], 1); v.loot = []; kpLog(`${C.slice(0, n).map(kpNm).join(" and ")} take${n > 1 && C.length > 1 ? "" : "s"} the loot of ${kpNm(v)}.`, C[0].side); }
  else if (n) kpDropLoot(v, v.x, v.y);
  kpScoreNow();
}
function kpScoreNow() { const s = kpScore(); KP.g.vp = s.pts; }
function kpKilled() { const o = [0, 0]; KP.g.units.forEach(u => { if (u.dead && !u.nodep) o[1 - u.side] += u.pts; }); return o; }
function kpTally() {
  const g = KP.g, o = [0, 0], c = g.W / 2, h = g.H / 2;
  if (g.scn === 2 || g.scn === 3) g.units.forEach(u => { if (kpIn(u) && kpCorners(u).every(p => g.scn === 2 ? (u.side ? p[1] >= h - 0.01 : p[1] <= h + 0.01) : Math.hypot(p[0] - c, p[1] - h) <= 12.01)) o[u.side] += u.pts; });
  else if (g.scn === 5) { g.units.forEach(u => { if (kpIn(u)) o[u.side] += (u.loot || []).length; }); o[0] += g.safe[0]; o[1] += g.safe[1]; }
  else {
    if (g.scn !== 4) { const k = kpKilled(); o[0] = k[0]; o[1] = k[1]; }
    if (g.scn === 4 || g.scn === 6) g.obj.forEach(m => { const w = kpHolds(m); if (w >= 0) o[w] += g.scn === 4 ? 1 : g.size / 10; });
  }
  return o;
}
function kpScore() {
  const g = KP.g, pts = kpTally(), d = pts[0] - pts[1], un = kpVpUnit() === "loot" ? "loot counters" : kpVpUnit() === "pts" ? "points" : "markers";
  if (g.gaveUp) return {pts, w: 1 - (g.quit || 0), txt: pcP(g) ? g.gaveUp : "You surrendered, the AI wins."};
  if (g.scn > 6) {
    const m = (g.scn === 7 ? g.lim[g.att] : g.lim[1 - g.att]) / 10, w = (g.att ? -d : d) >= m ? g.att : 1 - g.att;
    return {pts, w, txt: `${pcNar(g, w ? "The AI wins" : "You win")} as the ${w === g.att ? "attacker" : "defender"}: ${pts[0]} to ${pts[1]} points (the attacker needs ${m} more than the defender).`};
  }
  const m = g.scn === 4 || g.scn === 5 ? 1 : g.size / 10, w = Math.abs(d) >= m ? (d > 0 ? 0 : 1) : -1;
  return {pts, w, txt: `${w < 0 ? "A draw" : pcNar(g, w ? "The AI wins" : "You win")}: ${pts[0]} to ${pts[1]} ${un}${m > 1 ? ` (a win needs ${m} more)` : ""}.`};
}

function kpSpells(u) {
  if (!kpCanShoot(u)) return [];
  const g = KP.g, out = [], a0 = u.a;
  u.guns.forEach((q, i) => {
    if (!q.sp) return;
    g.units.forEach(v => {
      if (v === u || !kpIn(v)) return;
      if (q.sp === "wind" ? v.side === u.side || kpBusy(v) || (v.loot || []).length : v.side !== u.side || v.ally !== u.ally) return;
      if (q.sp === "heal" && !v.dmg) return;
      if (q.sp === "bane" && (v.bane || !(v.ch || (kpCanShoot(v) && v.guns.some(x => !x.sp))))) return;
      if (q.sp === "surge" && (!kpHas(v, "Shambling") || (v.loot || []).length || v.ch)) return;
      if (kpInd(u)) u.a = kpDir(v.x - u.x, v.y - u.y);
      if (kpLD(u, v) <= q.r && kpSees(u, v)) out.push({q: i, v: v.id, sp: q.sp});
      u.a = a0;
    });
  });
  return out;
}
function kpPush(v, V, n) {
  const x0 = v.x, y0 = v.y;
  let d = 0;
  for (let k = 0.25; k <= n + 1e-6; k += 0.25) { if (kpRestWhy(v, x0 + V[0] * k, y0 + V[1] * k, v.a)) break; d = k; }
  v.x = x0 + V[0] * d; v.y = y0 + V[1] * d;
  return d;
}
function kpSurge(v, n) {
  const g = KP.g, F = apFwd(v.a), S = k => kpRectC(v.x, v.y, v.a, v.w / 2 - 0.02, v.d / 2 + k, 0);
  for (let k = 0.25; k <= n + 1e-6; k += 0.25) {
    const P = S(k), e = kpFoes(v).find(f => apOverlap(P, kpCorners(f), -0.01));
    if (e) {
      if (kpHas(e, "Individual")) e.a = kpDir(v.x - e.x, v.y - e.y);
      const face = kpFaceOf(e, kpLead(v)), fit = kpFit(v, e, face);
      if (!fit) break;
      const hin = kpHindered(v, fit.find(q => q.u === v), [P]), from = [v.x, v.y];
      fit.forEach(q => Object.assign(q.u, {x: q.x, y: q.y, a: q.a}));
      v.ch = {t: e.id, face, hin, from}; e.chBy = (e.chBy || []).concat(v.id); v.shot = true;
      if (g.shotAt) delete g.shotAt[e.id];
      return `surges into the ${KP_FACE[face]} of ${kpNm(e)}`;
    }
    if (kpPals(v).some(f => apOverlap(P, kpCorners(f), -0.01)) || kpOff(P) || g.ter.some(t => kpTk(t) === "blocking" && apOverlap(P, t.p, -0.01))) { n = k - 0.25; break; }
  }
  while (n > 0 && kpRestWhy(v, v.x + F[0] * n, v.y + F[1] * n, v.a)) n -= 0.25;
  if (n > 0) { v.x += F[0] * n; v.y += F[1] * n; }
  return `surges ${Math.max(0, n)}" forward`;
}
function kpCast(u, c) {
  const q = u.guns[c.q], v = kpUnit(c.v), col = u.side ? "A" : "S";
  if (kpInd(u)) { const a = kpDir(v.x - u.x, v.y - u.y); if (!kpRestWhy(u, u.x, u.y, a)) u.a = a; }
  const h = kpRollHits(`${kpNm(u)}, ${q.n}`, {n: q.n1, need: 4, el: kpEff(u, "Elite"), dn: 9}, col, [u.id, v.id]).hits;
  u.shot = true;
  if (!u.ord) u.ord = "halt";
  let t = "no effect";
  if (h && q.sp === "heal") { const n = Math.min(h, v.dmg); v.dmg -= n; t = `${n} damage healed`; }
  if (h && q.sp === "bane") { v.bane = true; t = "+1 to damage rolls this turn"; }
  if (h && q.sp === "wind") { const f = kpFaceOf(v, kpLead(u)), F = apFwd(v.a), R = apRt(v.a), V = f === "front" ? [-F[0], -F[1]] : f === "rear" ? F : f === "right" ? [-R[0], -R[1]] : R; t = `pushed ${kpPush(v, V, h)}"`; }
  if (h && q.sp === "surge") t = kpSurge(v, h);
  kpLog(`${kpNm(u)} casts ${q.n} on ${kpNm(v)}: ${kpPl(h, "hit")}, ${t}.`, u.side);
  return `${kpNm(v)}: ${t}`;
}
function kpSpellVal(u, c) {
  const q = u.guns[c.q], v = kpUnit(c.v), n = q.n1 / 2;
  if (c.sp === "heal") return Math.min(n, v.dmg) * kpWorth(v) / v.ro * (1 + v.dmg / v.ro);
  if (c.sp === "bane") return v.ch ? kpWorth(kpUnit(v.ch.t)) * 0.14 * (1 - 0.5 ** q.n1) : 1.5;
  if (c.sp === "surge") { const e = kpFoes(v).find(f => apOverlap(kpRectC(v.x, v.y, v.a, v.w / 2 - 0.1, v.d / 2 + n, 0), kpCorners(f))); return e ? 30 : 0.3; }
  return 0.4;
}

function kpStrike(u, t, c, alone) {
  const ind = kpInd(u) || kpInd(t), f = kpEng(t) ? 3 : ind ? 1 : c.face === "rear" ? 3 : c.face === "front" ? 1 : 2, fr = c.face === "front";
  const k = f * (kpHas(u, "Valhalla!") && alone && t.big ? 2 : 1);
  let m = 0;
  if (c.hin) m--;
  if (fr && kpHas(t, "Ensnare") && !kpHas(u, "Zweihander")) m--;
  if (u.vet === "Rondel Dagger" && kpInd(t)) m++;
  const h = kpHitNeed(u.me - m);
  const cs = kpNum(u, "Crushing Strength") + (u.R.includes("Crushing Strength (1) vs Cavalry") && /Cav/.test(t.type) ? 1 : 0) + (u.bane ? 1 : 0);
  const tc = u.dis || c.hin || (fr && kpHas(t, "Phalanx")) ? 0 : kpTC(u);
  return {need: h.need, half: h.half, dn: kpNeedDmg(fr && kpHas(t, "Big Shield") ? 6 : t.de, cs + tc), el: kpHas(u, "Elite"), vi: kpHas(u, "Vicious"), r1: u.vet === "Damascus Steel Blade", d1: u.vet === "Massive Warhammer", k, avg: (u.att + (u.ad6 ? 3.5 : 0)) * k * (h.half ? 0.5 : 1)};
}
function kpFight(tid) {
  const g = KP.g, t = kpUnit(tid), L = g.units.filter(u => kpIn(u) && u.ch && u.ch.t === tid);
  let tot = 0;
  L.forEach(u => {
    const S = kpStrike(u, t, u.ch, L.length === 1), col = u.side ? "A" : "S";
    let n = u.att;
    if (u.ad6) { const r = kpRoll(6); n += r; kpQ(`${kpNm(u)}: D6 extra attacks`, [pcDie("d6", r, "W")], null, [u.id, tid]); }
    n *= S.k;
    if (S.half) n = Math.floor(n / 2);
    const r = kpRollHits(kpNm(u), Object.assign(S, {n}), col, [u.id, tid]);
    tot += r.dmg;
    const ll = Math.min(kpNum(u, "Lifeleech"), r.dmg, u.dmg);
    if (ll) u.dmg -= ll;
    kpLog(`${kpNm(u)} strikes the ${KP_FACE[u.ch.face]} of ${kpNm(t)}: ${kpPl(n, "dice")} on ${S.need}+, ${kpPl(r.hits, "hit")}, ${r.dmg} damage${ll ? `, regains ${ll} (Lifeleech)` : ""}.`, u.side);
  });
  t.dmg += tot;
  let r = 0;
  if (tot) { t.dis = true; r = kpNerve(t, L, true); }
  g.fights = g.fights.filter(x => x !== tid);
  if (r === 2) { g.rg = {q: L.map(u => u.id), ind: kpHas(t, "Individual"), t: tid}; L.forEach(u => { u.ch = null; }); }
  else L.forEach(u => { const from = [u.x, u.y]; u.ch = null; kpBackOff(u, t, from); });
  return r;
}
function kpBackOff(u, t) {
  const F = apFwd(u.a), x = u.x - F[0] * 0.98, y = u.y - F[1] * 0.98;
  if (!kpRestWhy(u, x, y, u.a)) { u.x = x; u.y = y; return; }
  const tx = t.x + F[0] * 0.98, ty = t.y + F[1] * 0.98;
  if (!KP.g.units.some(v => v.ch && v.ch.t === t.id && kpIn(v))) { const ox = t.x, oy = t.y; t.x = tx; t.y = ty; if (!kpRestWhy(t, tx, ty, t.a) && !kpRestWhy(u, u.x, u.y, u.a)) return; t.x = ox; t.y = oy; }
  kpNudge(u);
}
function kpNudge(u) {
  if (!kpRestWhy(u, u.x, u.y, u.a)) return true;
  for (let r = 0.25; r <= 9; r += 0.25) for (let i = 0; i < 24; i++) {
    const t = (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 15 + u.a + 180, V = apFwd(t), x = u.x + V[0] * r, y = u.y + V[1] * r;
    if (!kpRestWhy(u, x, y, u.a)) { u.x = x; u.y = y; return true; }
  }
  return false;
}
function kpRegroup(u, how, arg) {
  const g = KP.g, col = u.side ? "A" : "S";
  if (how === "face") { u.a = arg; kpNudge(u); kpLog(`${kpNm(u)} regroups and ${arg === u.a0 ? "holds" : "turns"}.`, u.side); return null; }
  const r = kpRoll(6), d = how === "fwd" ? r : Math.ceil(r / 2), F = apFwd(u.a), s = how === "fwd" ? 1 : -1;
  kpQ(`${kpNm(u)} regroups ${how === "fwd" ? "forward D6" : "back D3"}`, [pcDie("d6", r, col)], `${d}"`, [u.id]);
  kpLog(`${kpNm(u)} regroups ${how === "fwd" ? "forward" : "back"} ${d}".`, u.side);
  if (how === "fwd" && g.rg && g.rg.ind) {
    const S = kpRectC(u.x, u.y, u.a, u.w / 2, u.d / 2 + d, 0), e = kpFoes(u).filter(v => apOverlap(S, kpCorners(v), -0.02)).sort((p, q) => kpLD(u, p) - kpLD(u, q))[0];
    if (e) {
      if (kpHas(e, "Individual")) e.a = kpDir(u.x - e.x, u.y - e.y);
      const face = kpFaceOf(e, kpLead(u)), fit = kpFit(u, e, face);
      if (fit) {
        const me = fit.find(q => q.u === u), P = [S];
        const hin = kpHindered(u, me, P);
        fit.forEach(q => Object.assign(q.u, {x: q.x, y: q.y, a: q.a}));
        u.ch = {t: e.id, face, hin, from: [u.x, u.y]};
        e.chBy = (e.chBy || []).concat(u.id);
        if (!g.fights.includes(e.id)) g.fights.unshift(e.id);
        kpLog(`${kpNm(u)} runs on into ${kpNm(e)}${hin ? " (hindered)" : ""} and fights again.`, u.side);
        return e.id;
      }
    }
  }
  let k = d;
  for (; k > 0; k -= 0.25) { const x = u.x + F[0] * k * s, y = u.y + F[1] * k * s, S = kpRectC(u.x, u.y, u.a, u.w / 2 - 0.05, u.d / 2 + (s > 0 ? k : 0), u.d / 2 + (s < 0 ? k : 0)); if (!kpRestWhy(u, x, y, u.a) && !g.units.some(v => v !== u && kpIn(v) && apOverlap(S, kpCorners(v), -0.03))) { u.x = x; u.y = y; break; } }
  if (k <= 0) kpNudge(u);
  return null;
}

function kpLater(f, ms) { clearTimeout(KP.timer); if (KP.fast) { KP.q = f; return; } KP.busy = true; kpSave(); kpRender(); KP.timer = setTimeout(() => { KP.busy = false; f(); }, ms); }
function kpPump(ms) { const t = Date.now(); while (KP.q && Date.now() - t < ms) { const f = KP.q; KP.q = null; f(); } return !!KP.q; }
const kpAI = side => side === 1 && !pcP(KP.g) || KP.auto;
const kpFirst7 = () => KP.g.scn === 7 ? 1 - KP.g.att : KP.g.att;
function kpFirst() {
  const g = KP.g;
  if (g.scn > 6) { kpGoFirst(kpFirst7()); return; }
  const r = kpRollOff("Who takes the first turn?"); g.pw = r.win;
  kpLog(`Roll for the first turn: you ${r.a}, AI ${r.b}.`, r.win);
  kpShow(() => { if (kpAI(r.win)) { const t = g.scn > 1 && (g.ai || [1, 1])[r.win] ? 1 - r.win : r.win; kpLog(`${r.win ? "The AI" : "You"} won. ${t ? "The AI takes" : "You take"} the first turn.`, r.win); kpGoFirst(t); } else { g.phase = "pick1"; kpSave(); kpRender(); } }, r.win ? "The AI won the roll" : "You won the roll", "");
}
function kpGoFirst(s) { const g = KP.g; g.first = s; g.turn = 1; kpTurn(s); }
function kpTurn(side) {
  const g = KP.g;
  Object.assign(g, {side, phase: "move", shotAt: {}, fights: [], rg: null});
  KP.ord = null; KP.undo = null; KP.fx = null; KP.sel = null;
  g.units.forEach(u => { if (u.side === side) { u.ord = null; u.ch = null; u.shot = false; u.bane = false; } });
  kpLog(`${side ? "AI" : "Your"} turn ${g.turn}.`, side);
  g.units.filter(u => u.side === side && kpIn(u) && u.wav && kpEff(u, "Headstrong")).forEach(u => {
    const r = kpRoll(6);
    kpQ(`${kpNm(u)}, Headstrong: 4+ stops wavering`, [pcDie("d6", r, side ? "A" : "S", r >= 4)], null, [u.id]);
    if (r >= 4) u.wav = false;
    kpLog(`${kpNm(u)} Headstrong: rolled ${r}, ${r >= 4 ? "only Disordered" : "still Wavering"}.`, side);
  });
  kpShow(() => { if (kpAI(side)) kpAIMove(); else { kpSave(); kpRender(); } }, "Headstrong", "");
}
function kpToShoot() {
  const g = KP.g;
  kpPickup(g.side); kpScoreNow();
  g.phase = "shoot"; KP.ord = null; KP.undo = null; KP.sel = null; KP.fx = null;
  if (kpAI(g.side)) { kpAIShoot(); return; }
  if (!kpShooters().length) { kpLog("No unit can shoot.", g.side); kpEndShoot(); return; }
  kpSave(); kpRender();
}
function kpShooters() { const g = KP.g; if (KP.shC && KP.shC.k === kpKey()) return KP.shC.v; const v = g.units.filter(u => u.side === g.side && kpCanShoot(u) && (kpShots(u).length || kpSpells(u).length)); KP.shC = {k: kpKey(), v}; return v; }
const kpKey = () => KP.g.turn + ":" + KP.g.side + ":" + KP.g.phase + ":" + KP.g.log.length + ":" + KP.g.units.filter(u => u.shot).length;
function kpEndShoot() {
  const g = KP.g, L = Object.keys(g.shotAt || {});
  KP.sel = null;
  L.forEach(id => { const v = kpUnit(id); if (v && kpIn(v)) kpNerve(v, [], false, g.shotAt[id].dev); });
  g.shotAt = {};
  kpPickup(g.side);
  kpShow(kpToMelee, "Nerve tests after shooting", "");
}
function kpToMelee() {
  const g = KP.g;
  g.phase = "melee"; KP.fx = null;
  g.fights = [...new Set(g.units.filter(u => kpIn(u) && u.ch).map(u => u.ch.t))];
  kpMeleeNext();
}
function kpMeleeNext() {
  const g = KP.g;
  if (g.rg) { kpRgNext(); return; }
  g.fights = g.fights.filter(id => kpIn(kpUnit(id)) && g.units.some(u => kpIn(u) && u.ch && u.ch.t === id));
  if (!g.fights.length) { kpEndTurn(); return; }
  if (kpAI(g.side)) { const id = g.fights[0]; kpLater(() => kpDoFight(id), 350); return; }
  kpSave(); kpRender();
}
function kpDoFight(id) { const t = kpUnit(id); KP.sel = null; const r = kpFight(id); kpShow(kpMeleeNext, `${kpNm(t)}: ${["Steady", "Wavering", "Routed"][r]}`, `${t.dmg} damage, Nerve ${t.ne}`); }
function kpRgNext() {
  const g = KP.g, rg = g.rg, u = rg.q.map(kpUnit).find(x => kpIn(x));
  if (!u) { g.rg = null; kpMeleeNext(); return; }
  if (kpAI(g.side)) { kpAIRegroup(u); rg.q = rg.q.filter(i => i !== u.id); kpShow(kpRgNext, "Regroup", kpNm(u)); return; }
  KP.sel = u.id; KP.rgA = u.a; u.a0 = u.a;
  kpSave(); kpRender();
}
function kpEndTurn() {
  const g = KP.g, s = g.side;
  kpPickup(s);
  g.units.forEach(u => { if (u.side === s) { u.wav = false; u.dis = false; u.chBy = []; u.ch = null; } });
  kpScoreNow();
  if ([0, 1][g.scn > 1 && g.scn < 7 ? "every" : "some"](k => !g.units.some(u => u.side === k && kpIn(u)))) { kpOver(g.scn > 1 && g.scn < 7 ? "No units are left." : "One army has no units left."); return; }
  if (s === g.first) { kpTurn(1 - s); return; }
  if (g.turn >= g.maxTurn) {
    if (g.extra) { kpOver("The extra turn is over."); return; }
    const r = kpRoll(6);
    g.extra = true;
    if (r >= 4) g.maxTurn++;
    kpQ("One more turn on 4+", [pcDie("d6", r, "W", r >= 4)]);
    kpLog(`End of turn ${g.turn}: rolled ${r}, ${r >= 4 ? "both sides play one more turn" : "the battle ends"}.`);
    kpShow(() => { if (r >= 4) { g.turn++; kpTurn(g.first); } else kpOver(""); }, r >= 4 ? "One more turn" : "The battle ends", "");
    return;
  }
  g.turn++;
  kpTurn(g.first);
}
function kpOver(t) {
  const g = KP.g;
  KP.busy = false;
  if (t) kpLog(t);
  g.phase = "over"; g.res = kpScore(); g.vp = g.res.pts;
  kpLog(g.res.txt);
  Object.assign(KP, {ord: null, sel: null, undo: null, fx: null});
  kpSave(); kpRender();
}

const kpCDF = (() => { const c = {}; for (let n = 0; n <= 14; n++) { let k = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b >= n && a + b > 2) k++; c[n] = k / 36; } return n => n <= 3 ? c[3] : n > 12 ? 0 : c[n]; })();
function kpPRout(v, e, mod, ins) {
  if (e < 0.05) return 0;
  const sd = Math.sqrt(e * 0.7), ro = v.ro + kpRally(v) - v.dmg - (mod || 0);
  let p = 0;
  [[-1.2, 0.22], [0, 0.56], [1.2, 0.22]].forEach(([k, w]) => { p += w * kpCDF(Math.round(ro - Math.max(0, e + k * sd))); });
  return ins ? p * p : p;
}
function kpWorth(u) { return u.pts * (kpHas(u, "Very Inspiring") ? 1.3 : 1) + (u.loot || []).length * KP.g.size * 0.15; }
function kpAIObj(u, x, y, a) {
  const g = KP.g, n = g.scn;
  if (n === 1 || n > 6) return 0;
  const left = g.maxTurn - g.turn, w = left <= 0 ? 1 : left === 1 ? 0.7 : left === 2 ? 0.45 : 0.25, P = kpCorners(u, x, y, a);
  if (n === 2 || n === 3) {
    const o = Math.max(0, ...P.map(p => n === 3 ? Math.hypot(p[0] - g.W / 2, p[1] - g.H / 2) - 12 : u.side ? g.H / 2 - p[1] : p[1] - g.H / 2));
    return o < 0.01 ? u.pts * w : -o * u.pts * 0.014 * (0.4 + w);
  }
  if (!kpCarry(u)) return 0;
  const D = o => { const t = Object.assign({}, u, {x, y, a}); return kpPtD(t, o.x, o.y); };
  if (n === 5) {
    const V = g.size * 0.2;
    if ((u.loot || []).length) { const e = Math.max(0, u.side ? Math.min(...P.map(p => p[1])) : g.H - Math.max(...P.map(p => p[1]))); return u.loot.length * V * (1 - e / 30); }
    let b = 0;
    g.loot.forEach(o => { const d = D(o), fr = kpPals(u).some(p => kpCarry(p) && !(p.loot || []).length && kpPtD(p, o.x, o.y) < d - 0.5); b = Math.max(b, (d <= 0.5 ? V : V * 0.6 / (1 + d / 8)) * (fr ? 0.3 : 1)); });
    kpFoes(u).forEach(f => { if ((f.loot || []).length) b = Math.max(b, V * 0.45 / (1 + D(f) / 10)); });
    return b;
  }
  const V = g.size * (n === 6 ? 0.1 : 0.15);
  let s = 0, pull = 0;
  g.obj.forEach(o => {
    const d = D(o), fr = kpPals(u).filter(p => kpCarry(p) && kpPtD(p, o.x, o.y) <= 3).length, en = kpFoes(u).filter(p => kpCarry(p) && kpPtD(p, o.x, o.y) <= 3).length;
    if (d <= 3) s += V * (fr ? 0.08 : en ? 0.6 : 1) * (0.5 + w);
    else if (!fr) pull = Math.max(pull, V * 0.55 * (0.5 + w) / (1 + (d - 3) / 9));
  });
  return s + pull * (s ? 0.3 : 1);
}
function kpAIChargeVal(u, c, help) {
  const t = kpUnit(c.t), S = kpStrike(u, t, c, true), co = KP.g.units.filter(v => v !== u && kpIn(v) && v.ch && v.ch.t === t.id);
  const e = kpExp(S), pre = co.reduce((s, v) => s + kpExp(kpStrike(v, t, v.ch, false)), 0), tot = e + pre + (help || 0), br = kpEff(u, "Brutal") ? 1 : 0, ins = !!kpInspired(t);
  const p = kpPRout(t, tot, br, ins), p0 = pre ? kpPRout(t, pre, br, ins) : 0, back = t.me ? kpPRout(u, kpExp(kpStrike(t, u, {face: "front", hin: false}, true)), 0, !!kpInspired(u)) : 0;
  return (p - p0) * kpWorth(t) + Math.min(1, e / t.ro) * kpWorth(t) * 0.45 - (1 - p) * back * kpWorth(u) * 0.8 - (1 - p) * u.pts * 0.03;
}
function kpFrontLd(e, x, y) { const [s, f] = kpLocal(e, [x, y]); return f - e.d / 2 >= Math.max(0, Math.abs(s) - e.w / 2) - 2.2; }
function kpThreat(u, x, y, a) {
  const t = Object.assign({}, u, {x, y, a});
  let e = 0, n = 0;
  kpFoes(u).forEach(f => {
    if (!f.sp || kpEng(f) || !f.me || f.wav) return;
    const L = kpLead(f), d = Math.hypot(L[0] - x, L[1] - y) - Math.min(u.w, u.d) / 2;
    if (d > f.sp * 2 || !(kpInd(f) || kpFrontLd(f, x, y))) return;
    e += kpExp(kpStrike(f, t, {face: kpFaceOf(t, L), hin: false}, true)) * (n ? 0.6 : 1); n++;
  });
  return n ? kpPRout(u, e, 0, false) : 0;
}
function kpAIPos(u, x, y, a, o) {
  const g = KP.g, foes = kpFoes(u), role = kpRole(u), late = g.turn / g.maxTurn;
  if (!foes.length) return kpAIObj(u, x, y, a);
  let s = kpAIObj(u, x, y, a), best = 0;
  if (u.me && !kpEng(u) && role !== "shoot" && role !== "hero") foes.forEach(f => {
    const t = Object.assign({}, u, {x, y, a}), L = kpLead(t), d = Math.max(0, Math.hypot(f.x - L[0], f.y - L[1]) - Math.min(f.w, f.d) / 2), brg = Math.abs(kpNorm(kpDir(f.x - x, f.y - y) - a));
    const m = Math.min(1.1, kpExp(kpStrike(u, f, {face: kpFaceOf(f, L), hin: false}, true)) / Math.max(2, f.ro - f.dmg) + 0.25);
    const v = kpWorth(f) * m * (1 / (1 + d / 14)) * (brg < 50 ? 1 : brg < 95 ? 0.75 : 0.5) * (d <= u.sp * 2 && brg < 55 ? 1.25 : 1);
    best = Math.max(best, v); s += v * 0.06;
  });
  s += best * 1.1;
  if (role === "shoot" || role === "eng") {
    const ox = [u.x, u.y, u.a];
    Object.assign(u, {x, y, a});
    const sh = kpShots(u, o === "face" ? "face" : o), b = sh.reduce((m, q) => Math.max(m, q.e * kpWorth(kpUnit(q.v)) / Math.max(4, kpUnit(q.v).ro)), 0);
    [u.x, u.y, u.a] = ox;
    s += b * 2.2;
    const near = Math.min(...foes.map(f => Math.hypot(f.x - x, f.y - y)));
    s -= Math.abs(near - 19) * 0.6;
    if (!b) { const f = foes.slice().sort((p, q) => Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y))[0]; s -= Math.abs(kpNorm(kpDir(f.x - x, f.y - y) - a)) * 0.05; }
  }
  if (role === "hero") {
    kpPals(u).filter(v => !v.hero && !kpEng(v)).forEach(v => { const d = Math.hypot(v.x - x, v.y - y); s += d < 7 ? v.pts * 0.05 : -Math.min(20, d - 7) * v.pts * 0.0012; });
  }
  s -= kpThreat(u, x, y, a) * kpWorth(u) * (role === "hero" || role === "shoot" || role === "eng" ? 1 : 0.62 - 0.22 * late);
  const e = Math.min(x, y, g.W - x, g.H - y);
  if (e < 3) s -= (3 - e) * 2;
  if (role !== "hero") kpPals(u).forEach(v => { if (v.hero) return; const F = apFwd(a), ah = (v.x - x) * F[0] + (v.y - y) * F[1], lt = Math.abs((v.x - x) * F[1] - (v.y - y) * F[0]); if (ah > 0 && ah < 9 && lt < (v.w + u.w) / 2 - 0.4) s -= 5; });
  return s;
}
function kpAICands(u) {
  const O = kpOrders(u), C = [["halt", []]], sp = u.sp;
  const foes = kpFoes(u).slice().sort((p, q) => Math.hypot(p.x - u.x, p.y - u.y) - Math.hypot(q.x - u.x, q.y - u.y)).slice(0, 4), toF = foes.map(f => kpDir(f.x - u.x, f.y - u.y));
  toF.concat([u.a + 45, u.a - 45, u.a + 90, u.a - 90]).forEach(a => C.push(["face", [{a: (a + 360) % 360}]]));
  if (O.includes("adv")) {
    const A = kpInd(u) ? Array.from({length: 12}, (_, i) => i * 30) : [0, 12, -12, 25, -25, 40, -40, 60, -60, 85, -85];
    A.forEach(r => [1, 0.55].forEach(k => C.push(["adv", [{a: (u.a + r + 360) % 360}, {d: sp * k}]])));
    if (!kpInd(u)) [30, -30, 60, -60, 90, -90].forEach(r => C.push(["adv", [{d: sp}, {a: (u.a + r + 360) % 360}]]));
    if (kpNimble(u) && foes[0]) A.forEach(r => { const d = u.a + r, V = apFwd(d), nx = u.x + V[0] * sp, ny = u.y + V[1] * sp, f = kpDir(foes[0].x - nx, foes[0].y - ny); if (kpInd(u) || Math.abs(kpNorm(f - d)) <= 90) C.push(["adv", [{a: (d + 360) % 360}, {d: sp}, {a: f}]]); });
  }
  if (O.includes("dbl")) { [2, 1.5].forEach(k => C.push(["dbl", [{d: sp * k}]])); if (kpNimble(u)) (kpInd(u) ? [0, 45, 90, 135, 180, 225, 270, 315] : [20, -20, 45, -45, 75, -75]).forEach(r => C.push(["dbl", [{a: (u.a + r + 360) % 360}, {d: sp * 2}]])); }
  if (O.includes("back")) C.push(["back", [{d: -sp / 2}]]);
  if (O.includes("side")) C.push(["side", [{d: sp / 2, side: 1}]], ["side", [{d: -sp / 2, side: 1}]]);
  return C;
}
const kpH = k => pcErrH(`${KP.g.eSeed}:${KP.g.turn}:${KP.g.side}:${k}`);
const kpErr = k => kpH(k) < ((KP.g.err || [0, 0.2])[KP.g.side] || 0);
const kpTac = u => (KP.g.ai || [1, 1])[u.side];
function kpFuture(u, x, y, a) {
  const g = KP.g, S = [u.x, u.y, u.a, u.ord, u.ch], foes = kpFoes(u), k = kpKilled(), lead = (k[u.side] - k[1 - u.side]) / g.size, late = g.turn >= g.maxTurn - 1;
  const fo = foes.map(f => [f.ord, f.ch, f.wav]);
  foes.forEach(f => { f.ord = null; f.ch = null; });
  Object.assign(u, {x, y, a, ord: null, ch: null});
  let s = 0, best = 0;
  if (g.turn < g.maxTurn || u.side !== g.first) kpCharges(u).forEach(c => { best = Math.max(best, kpAIChargeVal(u, c, 0)); });
  s += best * (g.turn >= g.maxTurn ? 0.05 : 0.5);
  if (!(g.turn >= g.maxTurn && u.side !== g.first)) {
    const by = {};
    let av = 0;
    foes.forEach(f => {
      if (f.wav) return;
      const c = kpCharge1(f, u);
      if (!c) return;
      const e = kpExp(kpStrike(f, u, c, false)), n = by[c.face] || 0;
      if (n >= (c.face === "front" ? 2 : 1)) return;
      by[c.face] = n + 1;
      
      av += e * (Object.keys(by).length + n > 1 ? 0.65 : 1);
      if (kpPals(u).some(p => !p.hero && p.me && !kpEng(p) && Math.hypot(p.x - x, p.y - y) < p.sp * 2 + 3 && Math.abs(kpNorm(kpDir(f.x - p.x, f.y - p.y) - p.a)) < 60)) s += Math.min(f.pts, u.pts) * 0.12;
    });
    if (av) s -= kpPRout(u, av, 0, !!kpInspired(u)) * kpWorth(u) * (late && lead < 0 ? 0.35 : lead > 0.1 ? 1.1 : 0.8);
  }
  foes.forEach((f, i) => { [f.ord, f.ch, f.wav] = fo[i]; });
  [u.x, u.y, u.a, u.ord, u.ch] = S;
  return s;
}
function kpAIUnit(u) {
  const g = KP.g;
  const L = kpCandScores(u);
  if (kpTac(u)) { L.slice(0, 14).forEach(c => { c.s += kpFuture(u, c.x, c.y, c.a); }); const T = L.splice(0, 14).sort((p, q) => q.s - p.s); L.unshift(...T); }
  const b = kpErr("mv" + u.id) && L.length > 3 ? L[2 + Math.floor(kpH("mw" + u.id) * Math.min(12, L.length - 2))] : L[0];
  if (b) kpDoOrder(u, b.o, b.legs); else { u.ord = "halt"; }
}
function kpCandScores(u) {
  return kpAICands(u).map(([o, legs]) => { const r = kpTry(u, legs, o); return r.why && o !== "halt" ? null : {o, legs, x: r.x, y: r.y, a: r.a, s: kpAIPos(u, r.x, r.y, r.a, o) + (o === "halt" ? 0.2 : 0)}; }).filter(Boolean).sort((p, q) => q.s - p.s);
}
function kpAIMove() {
  const g = KP.g, side = g.side;
  const next = () => {
    const L = g.units.filter(u => u.side === side && kpIn(u) && !u.ord);
    if (!L.length) { KP.fx = null; kpToShoot(); return; }
    let best = null;
    if (!g.noCh) {
      const M = L.map(u => ({u, C: kpCharges(u)}));
      M.forEach(({u, C}) => C.forEach(c => {
        const help = Math.max(0, ...M.filter(q => q.u !== u).map(q => { const k = q.C.find(z => z.t === c.t); return k ? kpExp(kpStrike(q.u, kpUnit(c.t), k, false)) : 0; }));
        let v = kpAIChargeVal(u, c, help * 0.75) - (kpRole(u) === "shoot" ? 12 : 0) - (u.hero ? 6 : 0) + (g.scn > 1 && g.scn < 7 ? (kpAIObj(u, c.x, c.y, c.a) - kpAIObj(u, u.x, u.y, u.a)) * 0.5 : 0);
        if (kpErr("ch" + u.id)) v = v * (0.2 + 1.6 * kpH("cv" + u.id + c.t)) - 4 + 14 * kpH("cw" + u.id + c.t);
        if (v > 6 && (!best || v > best.v)) best = {v, u, c};
      }));
    }
    if (best) kpDoCharge(best.u, best.c);
    else {
      g.noCh = 1;
      const F = u => { const f = kpFoes(u); return Math.min(...f.map(v => Math.hypot(u.x - v.x, u.y - v.y))) + (u.hero ? 100 : 0); };
      const d = L.map(u => [u, F(u)]).sort((p, q) => p[1] - q[1])[0][0];
      kpAIUnit(d);
      if ((d.loot || []).length && kpAtEdge(d)) kpLeave(d);
    }
    kpShow(() => kpLater(next, 260), "The AI moves", "");
  };
  g.noCh = 0;
  kpLater(next, 400);
}
function kpAIShoot() {
  const g = KP.g, side = g.side;
  const next = () => {
    let b = null;
    g.units.filter(u => u.side === side && kpCanShoot(u)).forEach(u => {
      if (u.skipS === g.turn) return;
      const S = kpShots(u).map(s => ({u, s, v: kpShotVal(s)})).concat(kpSpells(u).map(c => ({u, c, s: {e: 1}, v: kpSpellVal(u, c)}))).sort((p, q) => q.v - p.v);
      if (!S.length || S[0].s.e < 0.02) { u.skipS = g.turn; return; }
      if (S.length > 1 && kpErr("sh" + u.id)) S.unshift(S.splice(1 + Math.floor(kpH("sw" + u.id) * (S.length - 1)), 1)[0]);
      if (!b || S[0].v > b.v) b = S[0];
    });
    if (!b) { kpEndShoot(); return; }
    if (b.c) kpCast(b.u, b.c); else kpFire(b.u, b.s);
    const v = kpUnit(b.c ? b.c.v : b.s.v);
    KP.fx = {id: b.u.id, x: b.u.x, y: b.u.y, to: [v.x, v.y], sh: 1};
    kpShow(() => kpLater(next, 260), "The AI shoots", `${kpNm(b.u)} at ${kpNm(v)}`);
  };
  kpLater(next, 300);
}
function kpShotVal(s) {
  const v = kpUnit(s.v), pre = (KP.g.shotAt[v.id] || {n: 0}).n;
  return (kpPRout(v, s.e + 0.01, 0, !!kpInspired(v)) - (pre ? kpPRout(v, 0.06, 0, !!kpInspired(v)) * 0.5 : 0)) * kpWorth(v) + s.e * kpWorth(v) / v.ro * 0.8 + pre * 0.5;
}
function kpAIRegroup(u) {
  const a0 = u.a, foes = kpFoes(u);
  u.a0 = a0;
  let b = null;
  [a0].concat(foes.map(f => kpDir(f.x - u.x, f.y - u.y))).forEach(a => { if (kpRestWhy(u, u.x, u.y, a)) return; const s = foes.length ? kpAIPos(u, u.x, u.y, a, "halt") + (kpTac(u) ? kpFuture(u, u.x, u.y, a) : 0) : 0; if (!b || s > b.s) b = {s, a}; });
  kpRegroup(u, "face", b && !kpErr("rg" + u.id) ? b.a : a0);
}
pcNetReg("kh", {X: KP, el: "kp", open: kpOpen, resume: kpResume, render: kpRender, get: () => kpLists().find(l => l.id === KP.setup.p), mir: 1, now: kpNow, at: "kp", ok: ["close", "menu", "menuback", "mupd", "msurr", "surryes", "fs", "msave", "mrules", "newgame", "vreset"], no: ["kpdep"], ui: ["fx"], off: () => Object.assign(KP, {place: null, ord: null, mk: null, undo: null, rq: []})});
