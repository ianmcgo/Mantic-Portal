const SSP_LS = "ewp_ss_play_v1", SSP_LONG = 8.75, SSP_SHORT = 4.75;
const SSP = {g: null, gen: null, ask: null, rq: [], notes: [], show: true, view: null, drag: null, dragT: 0, menu: null, sel: null, mode: null, to: null, tgt: null, opt: null, setup: {}, saved: null, fx: null, memo: new Map()};
try { SSP.show = localStorage.getItem(SSP_LS + ":dice") !== "0"; } catch (e) {}
const SSP_D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const SSP_N8 = [[0, -1], [1, 0], [0, 1], [-1, 0], [1, -1], [1, 1], [-1, 1], [-1, -1]];
const SSP_SC = {
  crate: {n: "Crate", d: 2, img: ["crate", "crate2", "crate3"], loot: 1}, table: {n: "Table", d: 3, img: ["table", "table2"]}, term: {n: "Terminal", d: 3, img: ["term", "term2", "term3"]},
  cab: {n: "Cabinet", d: 3, img: ["cabinet", "cabinet2"], tall: 1, loot: 1}, lock: {n: "Weapons locker", d: 3, img: ["locker"], tall: 1, loot: 1}, tank: {n: "Containment tank", d: 3, img: ["tank"], tall: 1, loot: 1}, wall: {n: "Thin wall", d: 3, img: [], tall: 1}
};
const SSP_MAPS = {
  a: {
    n: "Mission A: The Lone Operator", src: "Star Saga rulebook, page 5", turn: 1, act: 1, more: [0, 0, 1], fire: 1, rot: 1, crew: ["dulinsky"], ko: 1, re: ["guard", "tech"],
    rows: ["    XX    ", "   ....   ", "    ..    ", "R   ..   R", ".   ..   .", ".   ..   .", ".   ..   .", "..........", "  ......  ", "  ......  ", "  ......  ", "  ......  ", "  ......  ", "    ..    ", "   ....   ", "    ..    ", "   ....   ", "    ..    ", "    ..    ", "    ..    ", "    S.    "],
    doors: [{id: "X", c: [[4, 0], [5, 0]], lk: 1, exit: 1}],
    sc: [["term", [2, 9]], ["crate", [6, 9]], ["crate", [4, 11]]],
    en: [["guard", 5, 8, 2], ["tech", 3, 14, 1]],
    opt: [], noloot: 1,
    goal: "Open the door marked X. It has a lock of 1, and the terminal in the checkpoint can unlock it.", lose: "Captain Dulinsky is crippled.",
    intro: "You drop down from the ventilation system into a brightly-lit corridor. The door to security checkpoint B only opens from your side. Hack the terminal, then open the door.",
    say: {X: "The sounds of battle fill the room, and the rest of the team come running under heavy pursuit. \"Everyone in!\" you yell. \"Now or never!\""},
    deck: {o1: 8, s: ["patrol", "gang", "stealthy", "dress"]}
  },
  b: {
    n: "Mission B: Delta Complex", src: "Mantic's alpha rules, page 21", turn: 3, act: 2, fire: 1, rot: 1, crew: ["curby", "devil", "wrath"], ko: 2, out: 2, re: ["guard", "tech"],
    rows: ["    XX    ", "    ..    ", "    ..    ", "  ......  ", "R........R", "..........", "  ......  ", "  ......  ", "R........R", "    DD    ", "   ....   ", "    ..    ", "R.....C...", " .. .. ...", " .. .. ...", "R.....B...", "    AA ...", "...... ...", "...... ...", "......    ", "    .....S", "    ......"],
    doors: [{id: "X", c: [[4, 0], [5, 0]], lk: 9, exit: 1}, {id: "D", c: [[4, 9], [5, 9]], lk: 2}, {id: "C", c: [[6, 12]], lk: 0}, {id: "B", c: [[6, 15]], lk: 0}, {id: "A", c: [[4, 16], [5, 16]], lk: 0}],
    sc: [["lock", [2, 3], [3, 3]], ["term", [6, 3]], ["crate", [7, 3]], ["table", [3, 5], [3, 6]], ["table", [6, 5], [6, 6]], ["crate", [6, 10]], ["term", [9, 12]], ["cab", [7, 18], [8, 18]], ["cab", [9, 18]], ["table", [1, 17], [1, 18]], ["crate", [5, 18]], ["term", [4, 21]]],
    blue: 7, en: [["guard", 2, 5, 1], ["tech", 4, 5, 2], ["guard", 7, 5, 3], ["guard", 6, 8, 3], ["guard", 5, 10, 2], ["tech", 9, 14, 3], ["guard", 3, 15, 1], ["tech", 7, 17, 0], ["guard", 0, 17, 1], ["tech", 5, 17, 2], ["tech", 2, 18, 1]],
    wl: [[[7, 14], [7, 15]], [[8, 14], [8, 15]], [[9, 14], [9, 15]]],
    opt: ["lockdown"], xopen: 3,
    goal: "Move 2 Mercenaries off the board through the door marked X. It cannot be unlocked: Captain Dulinsky opens it from the other side during the third round after door D opens.", lose: "2 Mercenaries are crippled.",
    intro: "Your credentials have failed, so walking into the facility peacefully is out of the question. While Captain Dulinsky crawls through the ventilation, your team must fight its way to security checkpoint B.",
    say: {A: "The door slides open with a cold pneumatic hiss. Ahead lies a bright corridor, with doors to one side marked \"Storage\". An illuminated sign points to security checkpoint B at the far end.", D: "A large room full of workstations and guards. On the far side is a pair of heavy doors. One of the guards slams down a large red button, and a shrill alarm begins to sound.", X: "Captain Dulinsky has done it. Door X is open!"},
    alarm: "D", deck: {o1: 6, o2: 7, s1: 8, end: 2}
  },
  1: {
    n: "Mission 1: The Cargo Lift", src: "Mantic's alpha rules, page 23", turn: 4, act: 3, fire: 2, credits: 460, ko: 3, out: 2, re: ["guard", "tech"],
    rows: ["        RR         ", "        ..         ", "        ..         ", "     ...... ...    ", "     ......J...I...", "   R ......J...I...", "   . ......     ...", " ...     H  ...F.. ", ".......G..  ... .. ", " ..     ..  ..  .. ", "....E.  .. ...  DD ", " ..  .   . ... ....", "    ..UU . ...  .. ", "    ..UU . ... ....", "     A   B  C   .. ", "     .............R", "     .............R", "         ....   RR ", "          S.       "],
    doors: [{id: "A", c: [[5, 14]], lk: 1}, {id: "B", c: [[9, 14]], lk: 2}, {id: "C", c: [[12, 14]], lk: 2}, {id: "D", c: [[16, 10], [17, 10]], lk: 1}, {id: "E", c: [[4, 10]], lk: 0}, {id: "F", c: [[15, 7]], lk: 2}, {id: "G", c: [[7, 8]], lk: 0}, {id: "H", c: [[9, 7]], lk: 2}, {id: "I", c: [[15, 4], [15, 5]], lk: 0}, {id: "J", c: [[11, 4], [11, 5]], lk: 1}],
    sc: [["term", [6, 4]], ["term", [7, 4]], ["table", [6, 5], [7, 5]], ["crate", [12, 3]], ["table", [13, 3], [14, 3]], ["cab", [18, 4]], ["term", [18, 6]], ["crate", [8, 9]], ["crate", [8, 10]], ["cab", [1, 7], [2, 7]], ["term", [0, 10]], ["table", [1, 11], [2, 11]], ["crate", [4, 12]], ["crate", [4, 13]], ["cab", [12, 7]], ["lock", [11, 10], [11, 11]], ["table", [11, 12], [11, 13]], ["crate", [18, 13]], ["term", [12, 17]]],
    en: [["guard", 9, 3, 2], ["tech", 5, 4, 1], ["guard", 7, 6, 1], ["guard", 12, 4, 1], ["tech", 17, 4, 2], ["tech", 17, 6, 2], ["tech", 8, 8, 1], ["guard", 3, 7, 2], ["tech", 1, 8, 1], ["guard", 13, 10, 3], ["guard", 12, 12, 2], ["guard", 15, 11, 1], ["guard", 18, 11, 3], ["guard", 5, 15, 1], ["guard", 14, 16, 3]],
    opt: ["lockdown", "plan"], plan: [0, 1], shaft: 1,
    goal: "Find the cargo lift. The terminals of the server room show the floorplan. Then break through the thin wall and get 2 Mercenaries into the lift shaft.", lose: "3 Mercenaries are crippled.",
    intro: "You have breached the complex and locked your pursuers out. But the keycards do not work on the elevators. Somewhere on this floor is a cargo lift, and you will have to try the doors until you find it.",
    say: {C: "Before you lies a well-stocked weapons storage room. A squad of guards taking an unauthorised break jump to their feet and open fire.", E: "The room is a laboratory, small but filled with quietly whirring machinery. One phrase in the notes is clear: Egret's Disease.", G: "The room is a laboratory, small but filled with quietly whirring machinery. One phrase in the notes is clear: Egret's Disease.", H: "Behind smoked glass walls, electronic machinery hums ominously. It seems to be the server hub of this level. The terminals here may know where the cargo lift is.", J: "Behind smoked glass walls, electronic machinery hums ominously. It seems to be the server hub of this level. The terminals here may know where the cargo lift is.", plan: "Disaster! The service elevator does not even stop at this level. But the lift shaft is very close to the wall of corridor 319. If you could break through, you could climb down the shaft.", wall: "A light into the ragged hole shows the walls of the elevator shaft and the rungs of a maintenance ladder, running down into the dark."},
    deck: {o1: 8, o2: 8, o3: 8, s1: 8, s2: 6, end: 1}
  },
  s: {
    n: "Showdown", src: "made for this app, with the rulebook's rules", turn: 4, act: 2, fire: 2, credits: 460, ko: 3, boss: 1, re: ["ranger", "marine", "guard"],
    rows: [".....     ........R", "..... .R. .........", ".....A...B.........", ".....A...B.........", ".....     .........", "..S..     .........", ".....C...D.........", ".....C...D.........", "..... .R. .........", ".....     ........R"],
    doors: [{id: "A", c: [[5, 2], [5, 3]], lk: 0}, {id: "C", c: [[5, 6], [5, 7]], lk: 0}, {id: "B", c: [[9, 2], [9, 3]], lk: 1}, {id: "D", c: [[9, 6], [9, 7]], lk: 1}],
    sc: [["term", [0, 0]], ["crate", [0, 9]], ["cab", [0, 4], [0, 5]], ["crate", [12, 1]], ["crate", [12, 8]], ["table", [14, 2], [14, 3]], ["table", [14, 6], [14, 7]], ["tank", [17, 2]], ["tank", [17, 7]], ["lock", [18, 4], [18, 5]], ["term", [10, 0]], ["term", [10, 9]]],
    en: [["guard", 7, 2, 3], ["guard", 7, 7, 3], ["marine", 13, 3, 3], ["marine", 13, 6, 3], ["tech", 11, 1, 3], ["guard", 11, 8, 3], ["ranger", 13, 1, 3], ["ranger", 13, 8, 3], ["marine", 16, 1, 3], ["BOSS", 15, 4, 3]],
    opt: ["lockdown"],
    goal: "Break into the command centre and cripple the boss.", lose: "3 Mercenaries are crippled, or all of a smaller crew.",
    intro: "Two security halls lead to the command centre. Whoever runs this level of the complex is waiting behind the locked doors.",
    say: {B: "The heavy doors part. The command centre lies ahead, and somebody is already turning round to face you.", D: "The heavy doors part. The command centre lies ahead, and somebody is already turning round to face you."},
    deck: {o1: 6, o2: 6, s1: 6, s2: 5}
  }
};
const SSP_CARDS = {
  patrol: ["Returning Patrol", 1, 1, "Place a Reinforcement Point on a Mercenary start square."],
  gang: ["Gang Up", 1, 1, "Choose a Mercenary. All enemies that can fight it without moving do so."],
  stealthy: ["Stealthy Advance", 1, 0, "A minion may move."],
  dress: ["Field Dressings", 1, 1, "Remove one damage counter from any minion that is not in the front arc of a Mercenary."],
  target: ["Target Acquired", 1, 1, "Choose a Mercenary. All enemies that can shoot it without moving do so."],
  sysl: ["System Lockdown", 1, 1, "No terminals may be used until the next Nexus Phase."],
  surprise: ["Surprise Attack", 2, 2, "A deactivated Reinforcement Point becomes active again."],
  interrupt: ["Interrupt", 2, 4, "Make 1 activation between two Mercenary turns.", "int"],
  pass: ["You Cannot Pass", 2, 2, "Lock a closed but unlocked door. The lock is 1."],
  reorg: ["Reorganise Troops", 2, 2, "All minions may move 1 square."],
  booby: ["Booby Trap", 2, 3, "When a Mercenary is about to draw a Loot card, they suffer a 3 dice close assault attack and draw one card fewer.", "loot"],
  dint: ["Double Interrupt", 3, 5, "Make 2 activations between two Mercenary turns.", "int"],
  bribe: ["Bribery", 3, 7, "Choose a Mercenary. They may not move or act in their next turn."],
  compel: ["Compel", 2, 2, "Psychic. Move a Mercenary up to 2 squares."],
  storm: ["Mind Storm", 2, 2, "Psychic. A Mercenary suffers a 2 dice Ranged Attack with no modifiers."],
  siren: ["Warning Siren", 0, 0, "Event. Reinforcement values are 2 higher until the alarm is disarmed (Complexity 2).", "ev"],
  incoming: ["Enemies Incoming!", 0, 0, "Event. 1 more activation and 2 more Reinforcement for the rest of the game.", "ev"],
  escaped: ["Escaped Experiments", 0, 0, "Event. Two Plague Victims arrive next to a Reinforcement Point.", "ev"]
};
const SSP_ORD = {1: [0, 0, 0, 0, 1, 1, 2, 2], 2: [3, 3, 0, 2, 2, 1, 3, 3], 3: [0, 2, 2, 4, 4, 3, 5, 5]};
const SSP_SPEC = {1: ["patrol", "gang", "stealthy", "dress", "gang", "stealthy", "dress", "target", "target", "sysl"], 2: ["surprise", "interrupt", "pass", "reorg", "booby", "interrupt", "booby", "surprise"]};
const SSP_LOOT = [["medipack", 2], ["grenade", 2], ["adrenaline", 1], ["decoder", 1], ["ap", 2], ["shield", 1], ["rifle", 1], ["bar", 1]];
const SSP_GEAR = {
  grenade: ["Frag Grenade", "Action: Ranged Attack, Short, 3 dice, ignores cover and darkness. Hits the target square and every square next to it."],
  decoder: ["Decoder", "May re-roll one die when using a terminal."],
  ap: ["Armour Piercing Ammunition", "Discard before shooting: every small blast becomes a big one."],
  bar: ["Energy Bar", "Discard for 2 more Move until the end of the round."],
  blueprint: ["Blueprint of the Upper Levels", "Mission card for a later level. No effect here."]
};

const sspU = id => SSP.g ? SSP.g.units.find(u => u.id === id) : null;
const sspOn = u => !!u && !u.dead && u.x != null;
const sspLive = u => sspOn(u) && !u.off;
const sspAI = s => s === 1 - SSP.g.me && !pcP(SSP.g) || !!SSP.auto;
const sspMe = () => pcP(SSP.g) ? SSP.g.pnp.seat < 0 ? 0 : SSP.g.pnp.seat ? 1 - SSP.g.me : SSP.g.me : SSP.g.me;
const sspMercs = () => SSP.g.units.filter(u => u.k === "merc" && !u.dead && !u.off);
const sspEns = () => SSP.g.units.filter(u => u.side === 1 && !u.dead && !u.off);
const sspNm = u => u.lb;
const sspCap = s => s[0].toUpperCase() + s.slice(1);
const sspYou = s => pcP(SSP.g) ? `${pcPN(SSP.g, s === SSP.g.me ? 0 : 1)} (${s ? "the Nexus" : "the Mercenaries"})` : s === SSP.g.me ? "You" : s ? "The Nexus" : "The Mercenaries";
const sspGearN = id => SSP_GEAR[id] ? SSP_GEAR[id][0] : (ssGear(id) || {n: id}).n;
const sspGearT = id => SSP_GEAR[id] ? SSP_GEAR[id][1] : (ssGear(id) || {t: ""}).t;
const sspHas = (u, id) => (u.gear || []).includes(id);
const sspSk = (u, n) => (u.sk || []).includes(n);
function sspDrop(u, id) { const i = u.gear.indexOf(id); if (i >= 0) u.gear.splice(i, 1); }

function sspRnd() {
  const g = SSP.g;
  g.rs = (g.rs + 0x6D2B79F5) >>> 0;
  let t = g.rs;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const sspR = n => Math.floor(sspRnd() * n);
function sspShuf(L) { for (let i = L.length - 1; i > 0; i--) { const j = sspR(i + 1); [L[i], L[j]] = [L[j], L[i]]; } return L; }
function sspDirty() { SSP.memo.clear(); }
function sspMemo(k, f) { if (SSP.memo.has(k)) return SSP.memo.get(k); const v = f(); SSP.memo.set(k, v); return v; }

function sspBoard(key) {
  const M = SSP_MAPS[key], h0 = M.rows.length, w0 = Math.max(...M.rows.map(r => r.length)), rot = M.rot, W = rot ? h0 : w0, H = rot ? w0 : h0, tr = p => rot ? [h0 - 1 - p[1], p[0]] : [p[0], p[1]];
  const B = {W, H, c: Array(W * H).fill(0), re: [], start: null, doors: [], sc: [], en: [], shaft: [], we: {}}, at = p => p[1] * W + p[0];
  M.rows.forEach((r, y) => [...r].forEach((ch, x) => {
    if (ch === " ") return;
    const p = tr([x, y]);
    B.c[at(p)] = 1;
    if (ch === "R") B.re.push(p);
    if (ch === "S") B.start = p;
    if (ch === "U") B.shaft.push(p);
  }));
  M.doors.forEach(d => { const c = d.c.map(tr); c.forEach(p => { B.c[at(p)] = 2; }); B.doors.push({id: d.id, c, lk: d.lk, exit: d.exit ? 1 : 0}); });
  M.sc.forEach((s, i) => B.sc.push({id: "c" + i, k: s[0], c: s.slice(1).map(tr)}));
  M.en.forEach(e => { const p = tr([e[1], e[2]]); B.en.push([e[0], p[0], p[1], (e[3] + (rot ? 1 : 0)) % 4]); });
  (M.wl || []).forEach(([a, b]) => { const p = at(tr(a)), q = at(tr(b)); B.we[Math.min(p, q) + "|" + Math.max(p, q)] = 1; });
  B.zone = Array(W * H).fill(-1);
  let n = 0;
  const sh = new Set(B.shaft.map(at));
  for (let i = 0; i < W * H; i++) {
    if (B.c[i] !== 1 || B.zone[i] >= 0) continue;
    const Q = [i];
    B.zone[i] = n;
    while (Q.length) {
      const k = Q.pop(), x = k % W, y = (k - x) / W;
      SSP_D.forEach(([a, b]) => { const p = x + a, q = y + b, j = q * W + p; if (p < 0 || q < 0 || p >= W || q >= H || B.c[j] !== 1 || B.zone[j] >= 0 || sh.has(k) !== sh.has(j) || B.we[Math.min(k, j) + "|" + Math.max(k, j)]) return; B.zone[j] = n; Q.push(j); });
    }
    n++;
  }
  B.nz = n;
  B.doors.forEach(d => {
    const Z = new Set(), A = {h: 0, v: 0}, z = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? -1 : B.zone[y * W + x];
    d.c.forEach(([x, y]) => { if (z(x - 1, y) >= 0 || z(x + 1, y) >= 0) A.h++; if (z(x, y - 1) >= 0 || z(x, y + 1) >= 0) A.v++; });
    const two = d.c.length === 2 ? (d.c[0][0] === d.c[1][0] ? "h" : "v") : A.h >= A.v ? "h" : "v";
    d.ax = two;
    d.c.forEach(([x, y]) => (two === "h" ? [z(x - 1, y), z(x + 1, y)] : [z(x, y - 1), z(x, y + 1)]).forEach(v => { if (v >= 0) Z.add(v); }));
    d.z = [...Z];
  });
  return B;
}
