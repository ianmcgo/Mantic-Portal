const DGP_LS = "ewp_ds_play_v1", DGP_W = 23, DGP_H = 10, DGP_D = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const DGP_RULE = {
  short: 4.5, long: 8.5, ward: 2, breakWard: 1,
  deck: [["ex", 1, 3], ["ex", 2, 2], ["dbl", 0, 2], ["int", 1, 3], ["int", 2, 2], ["int", 3, 1], ["rd", 1, 3], ["rd", 2, 3], ["rd", 3, 1], ["dm", 0, 2]],
  notes: [
    ["Break Ward", "Minor spell, target next to the caster. Takes 1 off a ward. The real card has a number we have not seen."],
    ["Arcane Pillars", "Each one needs 2 taken off before it shines again. The adventure sheet does not print the number."],
    ["Steady Recovery", "Major spell, Short range, no line of sight needed. Heals 1 wound."],
    ["Transfusion", "Minor spell, target next to the caster. The target heals 1 wound and the caster takes 1."],
    ["Battle Potion", "One Use. One extra die in one Fight."],
    ["Haste Potion", "One Use. Doubles Movement for one Turn."],
    ["Forgebreaker", "Does nothing here. We do not know what it does."],
    ["Slam", "Instead of a normal Fight, shove an enemy in the front arc one square straight or diagonally away. It works without a roll and does no damage. The square must be free."],
    ["Overlord deck", "The adventure asks for 13 standard and 9 Necromancer cards. We made up the mix: 5 Extra Commands, 2 Double Commands, 6 Interrupts, 7 Raise Dead and 2 Danse Macabre."],
    ["Danse Macabre", "Every Minion on the board that is not in a Hero's front arc may step one square and Fight. The game moves them for whoever plays the card."],
    ["Short and Long range", "4.5 and 8.5 squares, measured between the nearest edges. The rulebook shows the rulers without a length."],
    ["Pillars and chests", "They block movement and can be shot over at -1 die, like low furniture."],
    ["Danor's crystals", "Left out, with every spell but Break Ward and Burn. He is not part of this adventure, so the match-up is ours, and the Overlord wins by crippling him."],
    ["Free Strikes", "Always taken, because the one who strikes risks nothing."]
  ]
};
const DGP_ROOM = {
  hall: Array.from({length: 21}, (_, r) => [[4, r], [5, r]]).flat(),
  tl: [0, 1, 2, 3].flatMap(r => [[0, r], [1, r], [2, r]]),
  tr: [[7, 0], [9, 0], [7, 1], [8, 1], [9, 1], [8, 2]],
  l9: [[1, 9], [2, 9]],
  r9: [[7, 8], [8, 8], [7, 9], [8, 9]],
  l11: [[1, 11], [2, 11], [1, 12], [2, 12]],
  r11: [[7, 11], [8, 11]],
  l19: [[1, 18], [2, 18], [1, 19], [2, 19]],
  r19: [17, 18, 19, 20, 21, 22].flatMap(r => [[7, r], [8, r], [9, r]])
};
const DGP_DOORS = [["tl", 3, 1], ["tr", 6, 1], ["l9", 3, 9], ["r9", 6, 9], ["l11", 3, 11], ["r11", 6, 11], ["l19", 3, 19], ["r19", 6, 19]];
const DGP_NEED = ["tl", "tr", "l11", "r19"];
const DGP_FOLK = [["dwarf-revenant", "tl", 1, 2, 3], ["skeleton-warrior", "tr", 8, 2, 2], ["armoured-zombie", "l9", 1, 9, 3], ["armoured-zombie", "l11", 1, 11, 3], ["grund", "r19", 9, 19, 1]];
const DGP = {g: null, gen: null, ask: null, rq: [], notes: [], show: true, view: null, drag: null, dragT: 0, menu: null, sel: null, mode: null, to: null, tgt: null, opt: null, setup: {}, saved: null, fx: null, way: null, memo: new Map()};
try { DGP.show = localStorage.getItem(DGP_LS + ":dice") !== "0"; } catch (e) {}
const dgpXY = (c, r) => ({x: r, y: DGP_H - 1 - c}), dgpK = (x, y) => y * DGP_W + x;
const DGP_CELL = (() => { const M = {}; Object.entries(DGP_ROOM).forEach(([k, L]) => L.forEach(([c, r]) => { const p = dgpXY(c, r); M[dgpK(p.x, p.y)] = k; })); DGP_DOORS.forEach(([k, c, r]) => { const p = dgpXY(c, r); M[dgpK(p.x, p.y)] = "d:" + k; }); return M; })();
const dgpCell = (x, y) => x < 0 || y < 0 || x >= DGP_W || y >= DGP_H ? null : DGP_CELL[dgpK(x, y)] || null;
const dgpRoom = (x, y) => { const c = dgpCell(x, y); return c ? c.replace("d:", "") : null; };
const DGP_CN = {ex: "Extra Commands", dbl: "Double Commands", int: "Interrupt", rd: "Raise Dead", dm: "Danse Macabre"};
const DGP_CT = {ex: n => `${n} more model${n > 1 ? "s" : ""} may Move and Act this Turn.`, dbl: () => "2 more Commands this Turn.", int: n => `Between two Hero Turns, ${n} model${n > 1 ? "s" : ""} Move and Act at once.`, rd: n => `Raise the dead ${n} more time${n > 1 ? "s" : ""} this Turn.`, dm: () => "Minions step one square and Fight, unless a Hero is facing them."};
const dgpCN = c => DGP_CN[c.k] + (c.n ? ` ${c.n}` : "");
const DGP_IT = {heal: "Healing Potion", haste: "Haste Potion", battle: "Battle Potion"};
const DGP_SP = {
  ward: {n: "Break Ward", r: "adj", k: "minor"}, steady: {n: "Steady Recovery", r: "short", k: "major"}, trans: {n: "Transfusion", r: "adj", k: "minor"}, burn: {n: "Burn", r: "short", k: "major", d: 4}
};
const DGP_FEAT = {ibrahim: "bless", venetia: "aura", orlaf: "whirl", rordin: "pass", madriga: "hail", danor: "focus"};
const DGP_IMG = {venetia: "art-venetia", josef: "hegemon-guard", yohan: "hegemon-guard"};

const dgpU = id => DGP.g.units.find(u => u.id === id);
const dgpOn = u => !u.dead && !u.hid;
const dgpLive = t => DGP.g.units.filter(u => dgpOn(u) && (t == null || u.team === t));
const dgpFoes = u => dgpLive(1 - u.team);
const dgpAt = (x, y) => DGP.g.units.find(u => dgpOn(u) && u.x === x && u.y === y) || null;
const dgpDoor = (x, y) => DGP.g.doors.find(d => d.x === x && d.y === y && !d.open) || null;
const dgpFurn = (x, y) => DGP.g.pillars.find(p => p.x === x && p.y === y && !dgpHid(p)) || DGP.g.chests.find(p => p.x === x && p.y === y && !dgpHid(p)) || null;
const dgpHid = p => p.room !== "hall" && !DGP.g.doors.find(d => d.room === p.room).open;
const dgpSeen = (x, y) => { const c = dgpCell(x, y); return !!c && (c === "hall" || c[1] === ":" || DGP.g.doors.find(d => d.room === c).open); };
const dgpFloor = (x, y) => dgpSeen(x, y) && !dgpDoor(x, y) && !dgpFurn(x, y);
const dgpBones = (x, y) => DGP.g.bones.find(b => b.x === x && b.y === y) || null;
const dgpNm = u => u.lb;
const dgpAdj = (a, b) => a !== b && Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) === 1;
function dgpArc(u, x, y) {
  const dx = x - u.x, dy = y - u.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) !== 1) return "";
  return dx * DGP_D[u.f][0] + dy * DGP_D[u.f][1] >= 0 ? "f" : "r";
}
const dgpFront = (u, x, y) => dgpArc(u, x, y) === "f";
const dgpEng = (u, x, y) => dgpFoes(u).filter(e => dgpFront(e, x == null ? u.x : x, y == null ? u.y : y));
const dgpEdge = (a, b) => Math.hypot(Math.max(0, Math.abs(a.x - b.x) - 1), Math.max(0, Math.abs(a.y - b.y) - 1));
const dgpInj = u => !!u.h && u.h[1] > 0 && u.wd >= u.h[0];
const dgpLeft = u => u.h ? u.h[0] + u.h[1] - u.wd : 1;
const dgpMv = u => u.mv * (u.haste ? 2 : 1);
const dgpAI = t => DGP.auto || !pcP(DGP.g) && DGP.g.hs !== t;
const dgpMeT = () => pcMe(DGP.g) ? 1 - DGP.g.hs : DGP.g.hs;
const dgpWho = t => DGP.g.hs === t || DGP.auto && t === 0 ? 0 : 1;

function dgpRoll() { const g = DGP.g; g.rs = (g.rs + 0x6D2B79F5) | 0; let t = Math.imul(g.rs ^ g.rs >>> 15, 1 | g.rs); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return 1 + Math.floor(((t ^ t >>> 14) >>> 0) / 4294967296 * 6); }
const dgpRolls = n => Array.from({length: n}, dgpRoll).sort((a, b) => b - a);
function dgpMs(n) {
  const M = DGP.ms || (DGP.ms = {});
  if (M[n]) return M[n];
  const F = [1, 1, 2, 6, 24, 120, 720, 5040, 40320, 362880], L = [], go = (v, a) => { if (v === 0) return; if (a.length === n) { let q = F[n], c = 1; for (let i = 1; i < n; i++) { if (a[i] === a[i - 1]) c++; else { q /= F[c]; c = 1; } } L.push([a, q / F[c]]); return; } for (let k = v; k > 0; k--) go(k, a.concat(k)); };
  go(6, []);
  const T = L.reduce((s, x) => s + x[1], 0);
  L.forEach(x => { x[1] /= T; });
  return M[n] = L;
}
const dgpHits = (A, D, ar) => A.filter(v => v > ar).reduce((s, v, i) => s + (D[i] == null || v > D[i] ? 1 : 0), 0);
function dgpOdds(a, d, ar) {
  const C = DGP.odds || (DGP.odds = {});
  a = Math.min(8, a); const k = a + "|" + d + "|" + ar;
  if (C[k]) return C[k];
  const P = [0, 0, 0, 0];
  dgpMs(a).forEach(([A, p]) => dgpMs(d).forEach(([D, q]) => { P[Math.min(3, dgpHits(A, D, ar))] += p * q; }));
  return C[k] = P;
}
const dgpAny = P => 1 - P[0];
function dgpCut(n, pen, ar) { let d = n - pen; if (d < 2) { ar = Math.max(1, ar - Math.max(0, 2 - Math.max(d, n < 2 ? n : d))); d = 2; } return {n: d, ar: Math.min(5, ar)}; }
function dgpSpec(a, t, o) {
  o = o || {};
  const at = o.at ? {...a, ...o.at} : a, notes = [], me = o.at ? {...a, ...o.at} : a;
  if (o.door) {
    let pen = 0; if (dgpInj(a)) { pen++; notes.push("Injured"); }
    if (dgpEng(a, at.x, at.y).length > 1) { pen++; notes.push("outnumbered"); }
    return {a: dgpCut(a.cd + (o.battle ? 1 : 0), pen, a.ar).n, d: t.cd, ar: t.ar, notes};
  }
  if (o.magic) return {a: o.magic, d: Math.max(1, t.cd), ar: t.ar, notes: ["magic: nothing changes the dice"]};
  let n = o.shoot ? a.sh : o.flat || a.cd, pa = 0, pd = 0;
  if (!o.flat) {
    if (o.battle) { n++; notes.push("Battle Potion"); }
    if (!o.shoot && a.ab.includes("Mob Rule")) { const m = dgpLive(a.team).filter(b => b !== a && b.id !== a.id && b.ab.includes("Mob Rule") && dgpFront(b, t.x, t.y)).length; if (m) { n += m; notes.push(`Mob Rule +${m}`); } }
    if (dgpInj(a)) { pa++; notes.push("attacker Injured"); }
    if (!o.shoot && dgpEng(a, at.x, at.y).length > 1) { pa++; notes.push("attacker outnumbered"); }
    if (o.cover) { pa++; notes.push("furniture in the way"); }
  }
  if (dgpInj(t)) { pd++; notes.push("defender Injured"); }
  if (!o.shoot) {
    const E = dgpFoes(t).filter(e => e.id !== a.id && dgpFront(e, t.x, t.y)).length + (dgpFront(me, t.x, t.y) ? 1 : 0);
    if (E > 1) { pd++; notes.push("defender outnumbered"); }
    if (dgpArc(t, at.x, at.y) === "r") { pd++; notes.push("from behind"); }
  } else if ((at.x - t.x) * DGP_D[t.f][0] + (at.y - t.y) * DGP_D[t.f][1] < 0) { pd++; notes.push("from behind"); }
  const D = dgpCut(t.cd, pd, t.ar);
  return {a: Math.max(o.flat ? 1 : 2, n - pa), d: D.n, ar: D.ar, notes};
}
function dgpSight(a, t) {
  const key = `L${a.x},${a.y}|${t.x},${t.y}`, had = DGP.memo.get(key);
  if (had !== undefined) return had;
  const S = [0.06, 0.5, 0.94], x0 = Math.min(a.x, t.x), x1 = Math.max(a.x, t.x), y0 = Math.min(a.y, t.y), y1 = Math.max(a.y, t.y), B = [];
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
    if ((x === a.x && y === a.y) || (x === t.x && y === t.y)) continue;
    const u = dgpAt(x, y), f = dgpSeen(x, y) && dgpFurn(x, y);
    if (!dgpSeen(x, y) || dgpDoor(x, y) || u) B.push([x, y, 2]); else if (f && !dgpAdj(a, f)) B.push([x, y, 1]);
  }
  const cut = (p, q, b) => { let lo = 0, hi = 1; for (const [s, e, m, M] of [[p[0], q[0], b[0], b[0] + 1], [p[1], q[1], b[1], b[1] + 1]]) { const d = e - s; if (Math.abs(d) < 1e-9) { if (s < m || s > M) return false; } else { const u = (m - s) / d, v = (M - s) / d; lo = Math.max(lo, Math.min(u, v)); hi = Math.min(hi, Math.max(u, v)); } } return lo <= hi; };
  let best = 0;
  for (const i of S) for (const j of S) for (const k of S) for (const l of S) {
    if (best === 2) break;
    const p = [a.x + i, a.y + j], q = [t.x + k, t.y + l]; let v = 2;
    for (const b of B) if (cut(p, q, b)) { if (b[2] === 2) { v = 0; break; } v = 1; }
    if (v > best) best = v;
  }
  DGP.memo.set(key, best);
  return best;
}
function dgpShotOK(a, t, at) {
  const p = at || a;
  if (!a.sh || dgpEng(a, p.x, p.y).length || dgpAdj(p, t)) return 0;
  if ((t.x - p.x) * DGP_D[p.f][0] + (t.y - p.y) * DGP_D[p.f][1] < 0 || dgpEdge(p, t) > (a.rg === "Short" ? DGP_RULE.short : DGP_RULE.long)) return 0;
  return dgpSight(p, t);
}

function dgpReach(u) {
  const key = `R${u.id}`, had = DGP.memo.get(key);
  if (had) return had;
  const M = new Map(), mv = dgpMv(u), S = {x: u.x, y: u.y, c: 0, p: null, stop: false}, eng = dgpEng(u).length > 0;
  M.set(dgpK(u.x, u.y), S);
  let F = [S];
  while (F.length) {
    const N = [];
    F.forEach(s => {
      if (s.c >= mv || (s.stop && s.p)) return;
      for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) {
        const x = s.x + dx, y = s.y + dy;
        if ((!dx && !dy) || M.has(dgpK(x, y)) || !dgpFloor(x, y) || dgpAt(x, y)) continue;
        if (dx && dy && !dgpStep(s.x + dx, s.y) && !dgpStep(s.x, s.y + dy)) continue;
        const stop = dgpEng(u, x, y).length > 0;
        if (eng && !s.p && stop) continue;
        const q = {x, y, c: s.c + 1, p: s, stop};
        M.set(dgpK(x, y), q); N.push(q);
      }
    });
    F = N;
  }
  const L = [...M.values()];
  L.brk = eng; L.at = (x, y) => M.get(dgpK(x, y));
  DGP.memo.set(key, L);
  return L;
}
const dgpStep = (x, y) => dgpFloor(x, y) && !dgpAt(x, y);
function dgpPath(q) { const P = []; for (let s = q; s; s = s.p) P.unshift([s.x, s.y]); return P; }
function dgpField(x, y) {
  const key = `F${x},${y}`, had = DGP.memo.get(key);
  if (had) return had;
  const D = new Float32Array(DGP_W * DGP_H).fill(99), Q = [[x, y]];
  D[dgpK(x, y)] = 0;
  for (let i = 0; i < Q.length; i++) {
    const [a, b] = Q[i], c = D[dgpK(a, b)];
    for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) { const p = a + dx, q = b + dy; if ((dx || dy) && dgpCell(p, q) && D[dgpK(p, q)] > 90 && dgpFloor(p, q) && !(dx && dy && !dgpFloor(p, b) && !dgpFloor(a, q))) { D[dgpK(p, q)] = c + 1; Q.push([p, q]); } }
  }
  DGP.memo.set(key, D);
  return D;
}
const dgpDist = (a, b) => dgpField(a.x, a.y)[dgpK(b.x, b.y)];
const dgpDirty = () => DGP.memo.clear();

function dgpParty(id) {
  const L = id === "path" || id === "quest" ? DS.presets.find(p => p.id === id) : dsFind(id);
  return L ? {id, n: L.n || L.name, u: Object.keys(L.u).filter(k => L.u[k] && dsUnit(k)).flatMap(k => Array(L.u[k]).fill(k))} : null;
}
function dgpMk(id, uid, team, x, y, f) {
  const u = dsUnit(uid);
  return {id, uid, team, n: u.n, lb: u.n, k: u.k, mv: u.mv, cd: u.cd, sh: u.sh || 0, rg: u.rg || "", ar: u.ar, h: u.h ? u.h.slice() : null, dmg: u.dmg || "", ab: u.ab.slice(), wd: 0, x, y, f, done: 0, feat: DGP_FEAT[uid] || "", it: {}, sp: {}, img: dsImg(DGP_IMG[uid] || uid), room: "hall"};
}
function dgpNew(o) {
  const seed = o.seed != null ? o.seed >>> 0 : crypto.getRandomValues(new Uint32Array(1))[0], P = dgpParty(o.p) || dgpParty("path"), R = pcRng(seed ^ 0x5bd1), D = SK_DIF[o.dif] || SK_DIF.n, hs = +o.hs || 0;
  const at = [[4, 0], [5, 0], [4, 1], [5, 1]].map(p => dgpXY(p[0], p[1])), rank = {ibrahim: 0, venetia: 1, danor: 0, madriga: 1, elshara: 1};
  const ids = P.u.slice(0, 4).sort((a, b) => (rank[a] == null ? 5 : rank[a]) - (rank[b] == null ? 5 : rank[b]));
  const U = ids.map((k, i) => dgpMk("h" + i, k, 0, at[i].x, at[i].y, 0));
  U.forEach(u => {
    if (u.uid === "josef" || u.uid === "yohan") u.it.battle = 1;
    if (u.uid === "venetia") u.spl = ["ward", "steady"]; else if (u.uid === "ibrahim") u.spl = ["trans"]; else if (u.uid === "danor") u.spl = ["ward", "burn"];
    u.key = u.uid === "venetia" || u.uid === "ibrahim" || u.uid === "danor" ? 1 : 0;
  });
  const g = DGP.g = {v: 1, rs: seed, seed, hs, pnp: o.pnp || null, dif: o.dif || "n", err: D[1], lvl: o.dif === "e" ? 0 : 1, party: P.n, names: hs ? ["the Overlord", P.n] : [P.n, "the Overlord"], units: U, log: [], round: 1, phase: "hero", n: 0, hn: 0, ib: 1, act: null, cmds: 0, rc: 0, card: 0, int: null, over: null, nid: 0,
    doors: DGP_DOORS.map(([room, c, r]) => ({room, ...dgpXY(c, r), cd: 3, ar: 3, open: 0})),
    chests: [["r9", 8, 8, "heal"], ["l19", 1, 18, "haste"]].map(([room, c, r, it]) => ({room, ...dgpXY(c, r), cd: 2, ar: 2, it, open: 0})),
    pillars: [["tl", 0, 3], ["tr", 9, 0], ["l11", 1, 12], ["r19", 9, 22]].map(([room, c, r]) => ({room, ...dgpXY(c, r), str: DGP_RULE.ward})),
    bones: [[4, 4], [5, 4], [4, 16], [5, 16]].map(p => ({...dgpXY(p[0], p[1]), n: 1})), deck: [], hand: []};
  DGP_FOLK.forEach(([k, room, c, r, f]) => { const p = dgpXY(c, r), u = dgpMk("o" + g.nid++, k, 1, p.x, p.y, f); u.room = room; u.hid = 1; U.push(u); });
  dgpLabel();
  DGP_RULE.deck.forEach(([k, n, c]) => { for (let i = 0; i < c; i++) g.deck.push({k, n}); });
  for (let i = g.deck.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [g.deck[i], g.deck[j]] = [g.deck[j], g.deck[i]]; }
  g.hand = g.deck.splice(0, 3);
  Object.assign(DGP, {view: null, meas: null, sel: null, mode: null, to: null, tgt: null, opt: null, rq: [], notes: [], fx: null, way: null, ask: null, gen: null, pend: null});
  dgpDirty();
  dgpLog("Round 1. The Heroes stand at the head of the hall.");
  return g;
}
function dgpLabel() {
  const g = DGP.g, C = {};
  g.units.forEach(u => { C[u.n] = (C[u.n] || 0) + 1; });
  g.units.forEach(u => { if (u.lbd) return; const s = {"Skeleton Warrior": "Skeleton", "Skeleton Archer": "Archer", "Dwarf Revenant": "Revenant", "Armoured Zombie": "Zombie"}[u.n] || u.n; if (u.k !== "minion" && C[u.n] < 2) { u.lb = s; u.lbd = 1; return; } const N = g.lbn || (g.lbn = {}); N[s] = (N[s] || 0) + 1; u.lb = `${s} ${N[s]}`; u.lbd = 1; });
}
function dgpLog(t, team) { const g = DGP.g; if (DGP.fast && !PNP.rep) return; g.log.push({r: g.round, s: team == null ? -1 : dgpWho(team), t}); if (g.log.length > 400) g.log.splice(0, g.log.length - 400); }
function dgpNote(t, team, i) { if (DGP.fast) return; DGP.notes.push({t, s: dgpWho(team), i: i || "", at: Date.now()}); }
function dgpSave() { if (DGP.nosave || !DGP.g) return; try { localStorage.setItem(DGP_LS, JSON.stringify(DGP.g)); } catch (e) {} }
function dgpLoadSaved() { try { const g = JSON.parse(localStorage.getItem(DGP_LS) || "null"); return g && g.v === 1 && g.units && g.doors ? g : null; } catch (e) { return null; } }
const dgpDie = (v, team, ok) => ({kind: "d6", face: v - 1, v, hit: ok === true, dim: ok === false, col: SK_DCOL[dgpWho(team)]});
function dgpQ(lab, mk, o) { if (!DGP.fast) DGP.rq.push({lab, mk, ...(o || {})}); }
function* dgpDiceY(title, sub) { yield {k: "dice", title, sub}; }
const dgpPace = ms => ({k: "wait", ms});
const dgpS = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

function dgpClash(a, t, S, lab) {
  const A = dgpRolls(S.a), D = dgpRolls(S.d), ok = A.filter(v => v > S.ar), h = dgpHits(A, D, S.ar), nm = t.room && !t.uid ? (t.it ? "The chest" : "The door") : dgpNm(t), pr = [a.id, t.uid ? t.id : null];
  dgpQ(`${dgpNm(a)} ${lab}: ${dgpS(S.a, "die").replace("dies", "dice")}, needs more than Armour ${S.ar}`, () => A.map(v => dgpDie(v, a.team, v > S.ar)), {pr, res: ok.length ? `${ok.join(", ")} get past Armour ${S.ar}` : `Nothing beats Armour ${S.ar}`});
  if (ok.length) dgpQ(`${nm} defends: ${dgpS(S.d, "die").replace("dies", "dice")}`, () => D.map((v, i) => dgpDie(v, 1 - a.team, i < ok.length ? v >= ok[i] : undefined)), {pr, res: `${pcShort() ? "" : ok.map((v, i) => `${v} against ${D[i] == null ? "nothing" : D[i]}`).join(", ") + ": "}<b>${h ? dgpS(h, "hit") : "no hit"}</b>`});
  return h;
}
function* dgpHurt(t, h, by) {
  const g = DGP.g;
  if (!h) return;
  if (t.inv) { dgpLog(`Nothing can hurt ${dgpNm(t)} this Round.`, t.team); dgpNote(`${dgpNm(t)} cannot be hurt`, t.team, "🛡"); return; }
  if (t.h) {
    if (dgpLeft(t) === 1 && t.it.heal) { t.it.heal = 0; dgpLog(`${dgpNm(t)} drinks the Healing Potion and shrugs off the last wound.`, t.team); dgpNote(`${dgpNm(t)}: Healing Potion!`, t.team, "🧪"); return; }
    t.wd++;
    if (dgpLeft(t) <= 0) {
      t.dead = 1; dgpDirty();
      dgpLog(`${dgpNm(t)} is ${t.team ? "destroyed" : "crippled"}.`, 1 - t.team); dgpNote(`${dgpNm(t)} is ${t.team ? "destroyed" : "crippled"}!`, t.team, "💀");
      if (t.key) dgpEnd(1, `${dgpNm(t)} is crippled.`);
      else if (!dgpLive(0).length) dgpEnd(1, "No Hero is left.");
    } else { const i = dgpInj(t); dgpLog(`${dgpNm(t)} takes a wound${i ? " and is Injured" : ""} (${dgpLeft(t)} left).`, 1 - t.team); dgpNote(`${dgpNm(t)}: 1 wound, ${dgpLeft(t)} left`, t.team, "🩸"); }
    return;
  }
  const lv = Math.min(3, h);
  if (t.dmg === "tough" ? lv < 3 : lv < 2) { dgpLog(`${dgpNm(t)} takes ${dgpS(h, "hit")} and does not care.`, t.team); dgpNote(`${dgpNm(t)} stays up`, t.team, "🛡"); return; }
  t.dead = 1; t.gone = g.round;
  if (t.dmg !== "tough" && lv === 2) { const b = dgpBones(t.x, t.y); if (b) b.n++; else g.bones.push({x: t.x, y: t.y, n: 1}); dgpLog(`${dgpNm(t)} falls into a Pile of Bones.`, 1 - t.team); dgpNote(`${dgpNm(t)} is boned`, t.team, "🦴"); }
  else { dgpLog(`${dgpNm(t)} is destroyed.`, 1 - t.team); dgpNote(`${dgpNm(t)} is destroyed`, t.team, "💀"); }
  dgpDirty();
}
function* dgpFight(a, t, o) {
  o = o || {};
  const S = dgpSpec(a, t, o), lab = o.shoot ? "shoots" : o.spell ? `casts ${o.spell}` : o.free ? "gets a Free Strike" : "attacks";
  DGP.fx = {id: a.id, t: t.id, s: dgpWho(a.team), sh: o.shoot || o.spell ? 1 : 0}; DGP.g.n++;
  const h = dgpClash(a, t, S, lab);
  dgpLog(`${dgpNm(a)} ${o.free ? "makes a Free Strike at" : o.shoot ? "shoots at" : o.spell ? `casts ${o.spell} at` : "attacks"} ${dgpNm(t)}: ${S.a} against ${S.d} dice, ${h ? dgpS(h, "hit") : "no hit"}.`, a.team);
  yield* dgpDiceY(`${dgpNm(a)} ${o.free ? "strikes at" : o.shoot ? "shoots at" : o.spell ? `burns` : "fights"} ${dgpNm(t)}`, S.notes.join(", "));
  DGP.fx = null;
  yield* dgpHurt(t, h, a);
}
function* dgpSmash(a, t, o) {
  const S = dgpSpec(a, t, {...(o || {}), door: 1}), nm = t.it ? "the chest" : "the door", g = DGP.g;
  DGP.fx = {id: a.id, p: t, s: dgpWho(a.team)}; g.n++;
  const h = dgpClash(a, t, S, "attacks " + nm);
  yield* dgpDiceY(`${dgpNm(a)} attacks ${nm}`, S.notes.join(", "));
  DGP.fx = null;
  dgpLog(`${dgpNm(a)} ${h ? "smashes open" : "fails to open"} ${nm}.`, a.team);
  if (!h) { dgpNote(`The ${t.it ? "chest" : "door"} holds`, 1, "🔒"); return; }
  t.open = 1; dgpDirty();
  if (t.it) { a.it[t.it] = (a.it[t.it] || 0) + 1; dgpLog(`${dgpNm(a)} finds a ${DGP_IT[t.it]}.`, 0); dgpNote(`${dgpNm(a)} finds a ${DGP_IT[t.it]}`, 0, "🧪"); return; }
  const L = g.units.filter(u => u.hid && u.room === t.room);
  L.forEach(u => { if (DGP_LIM[u.uid] && dgpRaiseLeft(u.uid) <= 0) { u.dead = 1; u.hid = 0; g.bones.push({x: u.x, y: u.y, n: 1}); dgpLog(`All ${DGP_LIM[u.uid]} ${u.n}s are already on the board, so a Pile of Bones lies here instead.`, 1); } else u.hid = 0; });
  dgpDirty();
  const P = g.pillars.some(p => p.room === t.room), C = g.chests.some(p => p.room === t.room);
  dgpLog(`Behind the door: ${[L.map(u => u.n).join(", "), P ? "an Arcane Pillar" : "", C ? "a chest" : ""].filter(Boolean).join(" and ") || "an empty room"}.`, 1);
  dgpNote(L.length ? `${L.map(u => u.n).join(", ")}!` : P ? "An Arcane Pillar" : C ? "A chest" : "The room is empty", 1, L.length ? "👁" : "🚪");
  for (const u of L) if (!u.dead) yield* dgpStrikes(u);
}
function* dgpStrikes(u) { for (const e of dgpEng(u)) { if (u.dead || DGP.g.over) return; if (dgpFront(e, u.x, u.y)) yield* dgpFight(e, u, {free: 1}); } }
function dgpEnd(w, txt) { const g = DGP.g; if (g.over) return; g.over = {w, txt}; g.phase = "over"; dgpLog(`${w ? "The Overlord wins" : "The Heroes win"}. ${txt}`, w); }

function dgpPinned(u) { const g = DGP.g; if (u.team && u.k === "minion" && !u.nsp && dgpLive(0).some(h => h.inv && dgpAdj(h, u))) u.nsp = g.round; return u.nsp === g.round; }
function dgpMay(u) {
  const g = DGP.g;
  if (!u || !dgpOn(u) || g.over) return false;
  if (g.act) return g.act.id === u.id;
  if (g.phase === "hero") return !u.team && !u.done;
  if (dgpPinned(u)) return false;
  if (g.phase === "ol") return !!u.team && !u.done && g.cmds > 0;
  if (g.phase === "int") return !!u.team && !!g.int && g.int.n > 0 && !g.int.used.includes(u.id);
  return false;
}
function dgpCan(u) {
  const g = DGP.g, A = g.act && g.act.id === u.id ? g.act : {}, act = !A.ac, eng = dgpEng(u).length > 0;
  const cast = !A.ac || (A.ac === "minor" && (A.cs || []).length < 2);
  return {A, move: !A.mv && !A.ac && !A.hail, act: act && !A.hail, shoot: u.sh > 0 && !eng && (act || A.hail > 0), cast: (u.spl || []).filter(s => !A.hail && !(A.cs || []).includes(s) && (DGP_SP[s].k === "major" ? !A.ac : cast) && !(u.sp[s] > 0)), feat: u.feat && !A.mv && !A.ac && !A.hail && dgpFeatOK(u)};
}
const dgpHurtF = u => dgpLive(u.team).filter(v => v.h && v.wd > 0);
function dgpFeatT(u) {
  if (u.feat === "bless") return dgpHurtF(u).filter(v => v !== u && dgpEdge(u, v) <= DGP_RULE.short);
  if (u.feat === "aura") return dgpHurtF(u).filter(v => dgpAdj(u, v));
  if (u.feat === "whirl") return dgpFoes(u).filter(v => dgpAdj(u, v)).concat(DGP.g.doors.filter(d => !d.open && dgpAdj(u, d)));
  if (u.feat === "pass") return dgpFoes(u).filter(v => dgpAdj(u, v));
  if (u.feat === "hail") return dgpFoes(u).filter(v => dgpShotOK(u, v));
  if (u.feat === "focus") return (u.spl || []).includes("burn") ? dgpFoes(u).filter(v => dgpEdge(u, v) <= DGP_RULE.short) : [];
  return [];
}
const dgpFeatOK = u => u.feat === "pass" || dgpFeatT(u).length > 0;
const DGP_FN = {bless: "Blessing", aura: "Blessed Aura", whirl: "Whirlwind", pass: "None Shall Pass!", hail: "Hail of Arrows", focus: "Focus"};
function dgpSpellT(u, s) {
  const g = DGP.g, S = DGP_SP[s], near = v => S.r === "adj" ? dgpAdj(u, v) : dgpEdge(u, v) <= DGP_RULE.short;
  if (s === "ward") return g.pillars.filter(p => !dgpHid(p) && p.str > 0 && near(p));
  if (s === "burn") return dgpFoes(u).filter(near);
  if (s === "trans") return dgpLeft(u) > 1 || u.it.heal ? dgpHurtF(u).filter(v => v !== u && near(v)) : [];
  return dgpHurtF(u).filter(v => v === u || near(v));
}
function dgpSlamTo(u, t) {
  const dx = t.x - u.x, dy = t.y - u.y, O = [];
  for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (a || b) { const x = t.x + a, y = t.y + b; if (Math.max(Math.abs(x - u.x), Math.abs(y - u.y)) === 2 && a * dx + b * dy > 0 && !(dx && dy && a * dx < 0) && !(dx && dy && b * dy < 0) && dgpStep(x, y)) O.push({x, y}); }
  return O;
}
const DGP_LIM = {"skeleton-warrior": 3, "skeleton-archer": 1};
const dgpRaiseLeft = k => DGP_LIM[k] - DGP.g.units.filter(u => u.uid === k && dgpOn(u)).length;
const dgpPiles = () => DGP.g.bones.filter(b => dgpSeen(b.x, b.y) && !dgpAt(b.x, b.y));
const dgpRaiseOK = () => (DGP.g.cmds > 0 || DGP.g.rc > 0) && !DGP.g.act && (dgpRaiseLeft("skeleton-warrior") > 0 || dgpRaiseLeft("skeleton-archer") > 0) && dgpPiles().length > 0;

function* dgpMove(u, m) {
  const g = DGP.g, R = dgpReach(u), q = R.at(m.x, m.y);
  if (!q) return;
  if (q.p && R.brk) {
    dgpLog(`${dgpNm(u)} Breaks Away.`, u.team);
    for (const e of dgpEng(u)) { if (u.dead || g.over) return; if (!e.dead) yield* dgpFight(e, u, {free: 1}); }
    if (u.dead || g.over) return;
  }
  if (q.p) { DGP.way = {id: u.id, P: dgpPath(q)}; if (!DGP.auto) dgpLog(`${dgpNm(u)} moves ${dgpS(q.c, "square")}.`, u.team); }
  u.x = m.x; u.y = m.y; u.f = m.f; dgpDirty();
  if (dgpAI(u.team)) yield dgpPace(550);
}
function* dgpDo(c) {
  const g = DGP.g;
  if (!c) return;
  g.n++;
  if (c.k === "raise") { yield* dgpRaise(c); return; }
  if (c.k === "card") { yield* dgpCard(c.i); return; }
  if (c.k === "endturn") { if (g.phase === "ol") g.phase = "end"; else if (g.phase === "int") { g.int = null; g.phase = "hero"; } return; }
  const u = dgpU(c.id);
  if (!dgpMay(u)) return;
  if (!g.act) { g.act = {id: u.id}; if (g.phase === "ol") g.cmds--; if (g.phase === "int") { g.int.n--; g.int.used.push(u.id); } }
  const A = g.act;
  if (c.it) {
    if (u.it[c.it]) {
      u.it[c.it]--;
      if (c.to) { const v = dgpU(c.to); v.it[c.it] = (v.it[c.it] || 0) + 1; dgpLog(`${dgpNm(u)} hands the ${DGP_IT[c.it]} to ${dgpNm(v)}.`, u.team); }
      else { if (c.it === "heal") u.wd = Math.max(0, u.wd - 1); if (c.it === "haste") u.haste = 1; if (c.it === "battle") A.battle = 1; dgpLog(`${dgpNm(u)} drinks a ${DGP_IT[c.it]}.`, u.team); dgpNote(`${dgpNm(u)}: ${DGP_IT[c.it]}`, u.team, "🧪"); }
      dgpDirty();
    }
  }
  if (c.feat) { yield* dgpFeat(u); if (!g.act || !g.act.hail) return dgpDone(u); }
  if (c.mv && dgpCan(u).move) { A.mv = 1; yield* dgpMove(u, c.mv); if (u.dead || g.over) return dgpDone(u); }
  if (c.a) yield* dgpAct(u, c.a);
  if (u.dead || g.over || c.end) return dgpDone(u);
  const K = dgpCan(u);
  if (A.ac && !(A.ac === "minor" && K.cast.some(s => dgpSpellT(u, s).length))) return dgpDone(u);
  if (A.hail != null && A.hail <= 0) return dgpDone(u);
}
function dgpDone(u) { const g = DGP.g; if (!g.act) return; g.act = null; u.haste = 0; if (g.phase === "hero") { u.done = 1; g.hn++; g.ib = 0; } else if (g.phase === "ol") u.done = 1; dgpDirty(); }
function* dgpAct(u, a) {
  const g = DGP.g, A = g.act, K = dgpCan(u);
  if (a.k === "fight" || a.k === "slam") {
    if (!K.act) return;
    const t = a.d != null ? g.doors[a.d] : a.c != null ? g.chests[a.c] : dgpU(a.t);
    if (!t || t.dead || t.hid || !dgpFront(u, t.x, t.y)) return;
    A.ac = "fight";
    if (a.d != null || a.c != null) { if (!t.open && !u.team) yield* dgpSmash(u, t, {battle: A.battle}); return; }
    if (a.k === "slam") { const L = dgpSlamTo(u, t), p = L.find(q => q.x === a.x && q.y === a.y) || L[0]; if (!u.ab.includes("Slam") || !p) return; t.x = p.x; t.y = p.y; dgpDirty(); dgpLog(`${dgpNm(u)} Slams ${dgpNm(t)} back a square.`, u.team); dgpNote(`${dgpNm(t)} is shoved back`, u.team, "💥"); if (dgpAI(u.team)) yield dgpPace(500); return; }
    yield* dgpFight(u, t, {battle: A.battle}); return;
  }
  if (a.k === "shoot") {
    const t = dgpU(a.t), v = K.shoot && t && dgpOn(t) ? dgpShotOK(u, t) : 0;
    if (!v) return;
    if (A.hail > 0) A.hail--; else A.ac = "shoot";
    yield* dgpFight(u, t, {shoot: 1, cover: v === 1}); return;
  }
  if (a.k === "cast") {
    const S = DGP_SP[a.s], T = K.cast.includes(a.s) ? dgpSpellT(u, a.s) : [], t = a.s === "ward" ? T.find(p => g.pillars.indexOf(p) === a.p) : T.find(v => v.id === a.t);
    if (!t) return;
    A.ac = S.k; (A.cs = A.cs || []).push(a.s); u.sp[a.s] = S.k === "major" ? 2 : 1;
    if (a.s === "ward") {
      t.str = Math.max(0, t.str - DGP_RULE.breakWard);
      const n = g.pillars.filter(p => !p.str).length;
      dgpLog(`${dgpNm(u)} casts Break Ward. ${t.str ? `The Arcane Pillar needs ${t.str} more.` : `An Arcane Pillar shines again (${n} of 4).`}`, u.team);
      dgpNote(t.str ? `Pillar: ${t.str} more` : `Pillar restored: ${n} of 4`, u.team, "✨");
      if (n === g.pillars.length) dgpEnd(0, "All four Arcane Pillars shine again.");
      if (dgpAI(u.team)) yield dgpPace(700);
      return;
    }
    if (a.s === "burn") { yield* dgpFight(u, t, {magic: 4, spell: "Burn"}); return; }
    t.wd = Math.max(0, t.wd - 1);
    dgpLog(`${dgpNm(u)} casts ${S.n}. ${dgpNm(t)} heals 1 wound.`, u.team); dgpNote(`${dgpNm(t)} heals 1`, u.team, "💚");
    if (a.s === "trans") yield* dgpHurt(u, 1, u);
    if (dgpAI(u.team)) yield dgpPace(500);
  }
}
function* dgpFeat(u) {
  const g = DGP.g, T = dgpFeatT(u), f = u.feat;
  if (!dgpCan(u).feat) return;
  u.feat = ""; u.fused = f;
  dgpLog(`${dgpNm(u)} uses ${DGP_FN[f]}.`, u.team); dgpNote(`${dgpNm(u)}: ${DGP_FN[f]}`, u.team, "⭐");
  if (f === "bless" || f === "aura") { T.forEach(v => { v.wd--; }); if (T.length) dgpLog(`${T.map(dgpNm).join(", ")} heal${T.length === 1 ? "s" : ""} 1 wound.`, u.team); }
  if (f === "pass") { u.inv = 1; dgpLive(1).forEach(dgpPinned); }
  if (f === "hail") { g.act.hail = 3; return; }
  if (f === "whirl") for (const t of T) { if (g.over) return; if (t.uid) { if (!t.dead) yield* dgpFight(u, t, {flat: 4}); } else if (!t.open) yield* dgpSmash(u, t, {}); }
  if (f === "focus") { u.sp.burn = 2; const t = T.map(v => [v, dgpVal(u, v, dgpSpec(u, v, {magic: 4}))]).sort((a, b) => b[1] - a[1])[0]; if (t) yield* dgpFight(u, t[0], {magic: 4, spell: "Burn"}); }
}
function* dgpRaise(c) {
  const g = DGP.g, b = dgpBones(c.x, c.y);
  if (!b || !dgpRaiseOK() || dgpAt(c.x, c.y) || !(dgpRaiseLeft(c.t) > 0)) return;
  if (g.rc > 0) g.rc--; else g.cmds--;
  if (--b.n <= 0) g.bones.splice(g.bones.indexOf(b), 1);
  const u = dgpMk("o" + g.nid++, c.t, 1, c.x, c.y, c.f);
  u.done = 1; g.units.push(u); dgpLabel(); dgpDirty();
  dgpLog(`${dgpNm(u)} rises from a Pile of Bones.`, 1); dgpNote(`${dgpNm(u)} rises`, 1, "🦴");
  if (dgpAI(1)) yield dgpPace(600);
  yield* dgpStrikes(u);
}
function* dgpCard(i) {
  const g = DGP.g, c = g.hand[i];
  if (!c || g.card || g.phase !== "ol" || g.act || c.k === "int") return;
  g.card = 1; g.hand.splice(i, 1);
  dgpLog(`The Overlord plays ${dgpCN(c)}.`, 1); dgpNote(dgpCN(c), 1, "🂠");
  if (c.k === "ex") g.cmds += c.n; if (c.k === "dbl") g.cmds += 2; if (c.k === "rd") g.rc += c.n;
  if (c.k === "dm") {
    for (const u of dgpLive(1).filter(v => v.k === "minion")) {
      if (g.over || u.dead || dgpEng(u).length || dgpPinned(u)) continue;
      const p = dgpDanse(u);
      if (!p) continue;
      u.x = p.x; u.y = p.y; u.f = p.f; dgpDirty();
      if (p.t) yield* dgpFight(u, dgpU(p.t));
    }
  }
  if (dgpAI(1)) yield dgpPace(700);
}
function dgpDanse(u) {
  let b = null;
  const key = dgpLive(0).filter(h => h.key);
  dgpReach(u).filter(q => q.c <= 1).forEach(q => { for (let f = 0; f < 4; f++) {
    const at = {x: q.x, y: q.y, f}, T = dgpFoes(u).filter(t => dgpFront({...u, ...at}, t.x, t.y)).map(t => [t, dgpVal(u, t, dgpSpec(u, t, {at}))]).sort((x, y) => y[1] - x[1])[0];
    const v = (T ? T[1] : 0) - 0.02 * Math.min(...key.map(h => dgpDist(h, at)), 40) - (q.c ? 0.001 : 0);
    if (!b || v > b.v) b = {...at, v, t: T ? T[0].id : null};
  } });
  return b && (b.t || b.x !== u.x || b.y !== u.y) ? b : null;
}

function* dgpMain() {
  const g = DGP.g;
  while (!g.over) {
    if (g.phase === "hero") {
      const L = dgpLive(0).filter(u => !u.done);
      if (!g.act && !L.length) { Object.assign(g, {phase: "ol", cmds: 2, rc: 0, card: 0}); dgpDirty(); if (!DGP.fast) { dgpLog("The Overlord Turn.", 1); if (dgpAI(1)) yield dgpPace(400); } continue; }
      if (!g.act && g.hn && !g.ib) {
        g.ib = 1;
        const I = g.hand.map((c, i) => [c, i]).filter(x => x[0].k === "int"), M = dgpLive(1).filter(u => !dgpPinned(u));
        if (I.length && M.length) {
          const p = yield {k: "ask", team: 1, intr: 1, q: "Play an Interrupt before the next Hero?", opts: I.map(([c, i]) => ({t: `Play ${dgpCN(c)}`, v: i, cls: ""})).concat({t: "No", v: -1, cls: "primary"}), ai: () => dgpAIInt(I)};
          if (p >= 0 && g.hand[p] && g.hand[p].k === "int") { const c = g.hand.splice(p, 1)[0]; g.int = {n: c.n, used: []}; g.phase = "int"; dgpLog(`The Overlord plays ${dgpCN(c)}.`, 1); dgpNote(dgpCN(c), 1, "⚡"); if (dgpAI(1)) yield dgpPace(700); continue; }
        }
      }
      yield* dgpDo(yield {k: "turn", team: 0});
      continue;
    }
    if (g.phase === "int") {
      if (!g.act && (!g.int || g.int.n <= 0 || !dgpLive(1).some(dgpMay))) { g.int = null; g.phase = "hero"; continue; }
      yield* dgpDo(yield {k: "turn", team: 1});
      continue;
    }
    if (g.phase === "ol") {
      if (!g.act && !dgpRaiseOK() && !dgpLive(1).some(dgpMay) && (g.card || !g.hand.some(c => c.k !== "int" && dgpCardOK(c)))) { g.phase = "end"; continue; }
      yield* dgpDo(yield {k: "turn", team: 1});
      continue;
    }
    if (g.phase === "end") {
      g.units.forEach(u => { u.done = 0; u.inv = 0; u.haste = 0; u.nsp = 0; Object.keys(u.sp).forEach(k => { if (u.sp[k] > 0) u.sp[k]--; }); });
      for (const u of dgpLive()) if (u.ab.includes("Tough") && u.wd > 0) { const v = dgpRoll(); dgpQ(`${dgpNm(u)} is Tough: heals on a 6`, () => [dgpDie(v, u.team, v === 6)], {pr: [u.id, null]}); g.n++; if (v === 6) { u.wd--; dgpLog(`${dgpNm(u)} heals 1 wound.`, u.team); } yield* dgpDiceY("End of the Round", ""); }
      if (!g.deck.length) { dgpEnd(1, "The draw pile is empty and time has run out."); break; }
      g.hand.push(g.deck.shift());
      Object.assign(g, {round: g.round + 1, phase: "hero", hn: 0, ib: 1, act: null, int: null}); dgpDirty();
      dgpLog(`Round ${g.round}. ${dgpS(g.deck.length, "card")} left in the draw pile.`);
      continue;
    }
    break;
  }
}
function dgpCardOK(c) {
  if (c.k === "int") return false;
  if (c.k === "rd") return dgpPiles().length > 0 && (dgpRaiseLeft("skeleton-warrior") > 0 || dgpRaiseLeft("skeleton-archer") > 0);
  if (c.k === "dm") return dgpLive(1).some(u => u.k === "minion" && !dgpEng(u).length);
  return dgpLive(1).some(u => !u.done && !dgpPinned(u)) || dgpPiles().length > 0;
}
function dgpRun(v) {
  pcClockStop(DGP.g);
  for (;;) {
    if (!DGP.gen) return;
    if (DGP.budget && Date.now() > DGP.budget) { DGP.pend = {v}; return; }
    const r = DGP.gen.next(v);
    v = undefined;
    if (r.done) { DGP.gen = null; DGP.ask = null; dgpSave(); dgpRender(); return; }
    const y = r.value;
    if (y.k === "ask") {
      if (dgpAI(y.team)) { v = y.ai(); continue; }
      Object.assign(DGP, {ask: y, to: null, tgt: null, mode: null, sel: null}); dgpSeat(y); dgpRender(); return;
    }
    if (y.k === "turn") {
      if (dgpAI(y.team)) {
        if (DGP.fast) { v = dgpAIPick(y.team); continue; }
        clearTimeout(DGP.timer); dgpRender();
        DGP.timer = setTimeout(() => { if (DGP.gen) dgpRun(dgpAIPick(y.team)); }, 30); return;
      }
      Object.assign(DGP, {ask: y, more: 0, mode: null, to: null, tgt: null, opt: null});
      dgpSeat(y);
      if (DGP.g.act) DGP.sel = DGP.g.act.id; else if (DGP.sel && !dgpMay(dgpU(DGP.sel))) { DGP.sel = null; dgpZoomOff(); }
      dgpSave(); dgpRender(); return;
    }
    if (y.k === "wait") {
      if (DGP.fast) continue;
      dgpRender(); clearTimeout(DGP.timer); DGP.timer = setTimeout(() => dgpRun(), y.ms); return;
    }
    if (y.k === "dice") {
      const rq = DGP.rq.slice(); DGP.rq = [];
      if (DGP.fast || !rq.length) continue;
      if (!DGP.show) { dgpRender(); clearTimeout(DGP.timer); DGP.timer = setTimeout(() => dgpRun(), 550); return; }
      dgpRender();
      let gone = false;
      const n = DGP.g.n, go = () => { if (gone) return; gone = true; dgpRun(); };
      const pics = pcSides(rq, id => { const u = dgpU(id); return u && {img: u.img, side: dgpWho(u.team), lbl: u.lb, nm: u.n, cls: "pc-t"}; });
      if (!pcDice(() => rq.map((q, i) => ({label: q.lab, dice: q.mk(), who: q.who, res: q.res, pics: pics[i]})).filter(q => q.dice.length), `<b>${esc(y.title || "Dice")}</b><small>${esc(y.sub || "")}</small>`, null, () => { if (DGP.g && DGP.g.n === n) go(); }, "ds")) { clearTimeout(DGP.timer); DGP.timer = setTimeout(go, 550); }
      return;
    }
  }
}
function dgpSeat(y) {
  const g = DGP.g, tn = y.k === "turn", who = y.team ? "The Overlord" : "The Heroes";
  pcSeat(g, dgpWho(y.team), {why: tn ? `${who} ${y.team ? "takes" : "take"} a Turn.` : "You have a choice to make.", key: tn ? `${g.round}|${g.phase}|${g.hn}` : null, ask: tn ? null : "int" + g.round + g.hn, hide: y.team ? 1 : 0, up: n => dgpTimeUp(y, n)});
}
function dgpTimeUp(y, n) {
  if (DGP.ask !== y) return;
  const g = DGP.g;
  DGP.menu = null; DGP.sel = null; dgpZoomOff();
  if (y.k === "ask") { dgpAnswer(-1); return; }
  const u = g.act ? dgpU(g.act.id) : y.team ? null : dgpLive(0).find(dgpMay);
  dgpAnswer(n > 6 ? dgpAIPick(y.team) : u ? {id: u.id, end: 1} : {k: "endturn"});
}
function dgpAnswer(v) { if (!DGP.ask) return; v = pcNetOut(DGP, v); Object.assign(DGP, {ask: null, mode: null, to: null, tgt: null, opt: null, way: null}); dgpRun(v); }
function dgpPump(ms) { DGP.budget = Date.now() + ms; const p = DGP.pend; DGP.pend = null; dgpRun(p ? p.v : undefined); DGP.budget = 0; return !!DGP.gen; }
function dgpGo() { clearTimeout(DGP.timer); DGP.gen = dgpMain(); DGP.pend = null; dgpRun(); }
