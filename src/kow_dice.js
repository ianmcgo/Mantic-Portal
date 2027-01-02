const K4D_LS = "ewp_k4_dice_v1";
const K4D_BLAST = ["", "D3", "D3+1", "D3+2", "D6", "D6+1", "D6+2", "D6+3"];
const K4D_TOWER = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M11 43V8h5v5h5V8h6v5h5V8h5v35Z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M19 43v-9a5 5 0 0 1 10 0v9" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M11 21h26" stroke="currentColor" stroke-width="2"/></svg>`;
const K4D_MENU = [
  ["shoot", "Shoot", "Hits, Blast, damage", "shoot"],
  ["melee", "Combat", "Charge, flank, rear", "board"],
  ["nerve", "Nerve", "2D6 + damage", "crit"],
  ["magic", "Magic", "All 25 spells", "magic"],
  ["tests", "Tests and Moves", "Headstrong, Withdraw!", "skill"],
  ["game", "Game", "Sides, first Turn, Round 7", "scn"],
  ["siege", "Siege (Beta)", "Rams, traps, artillery", ""],
  ["quick", "Dice", "D3, D6, 2D6, D6+2", "quick"]
];
const k4dSpell = n => K4.spells.find(s => s.n === n) || K4.spells.find(s => s.n === "Fireball");
const K4D_SIEGE = {
  ram: {n: "Log Rams", s: "8 attacks, 3+, Crushing Strength (3)", att: 8, need: 3, plus: 3, fort: "Only works against a Fortification."},
  bram: {n: "Wheeled Battering Ram", s: "D6+8 attacks, 3+ or 6+, Crushing Strength (4)", att: 8, dx: true, need: 6, fneed: 3, plus: 4},
  arty: {n: "Siege Artillery", s: "2 attacks, 6+, Blast (D3+1), Piercing (3)", att: 2, need: 6, fneed: 5, plus: 3, bl: "D3+1", rng: true},
  bomb: {n: "Bomb Wagon", s: "3 attacks, 3+, Blast (D6), Crushing Strength (3)", att: 3, need: 3, plus: 3, bl: "D6", after: "If it hit at least once, the Bomb Wagon is Routed and removed at the end of the Turn."},
  oil: {n: "Boiling Oil", s: "12 attacks, 4+, 6\" range", att: 12, need: 4, plus: 0, rng: true, after: "Shattering (D3): roll a D3 and add it in the Nerve test."},
  rock: {n: "Throwing Rocks", s: "6 attacks, 4+, Crushing Strength (1), once", att: 6, need: 4, plus: 1},
  gate: {n: "Gate Trap", s: "2D6 hits, Piercing (3), once per enemy unit", hits: true, plus: 3, after: "No Nerve test follows. Roll again for each other unit that is Engaged with the Gate."},
  wall: {n: "Wall Trap", s: "2D6 hits, Crushing Strength (3), once per enemy unit", hits: true, plus: 3, after: "Roll again for each other unit that charged this section in the previous Turn."}
};
let k4d = {
  de: 4,
  sh: {u: "", att: 10, dx: false, need: 5, halt: true, cov: false, ind: false, ste: false, om: 0, pi: 0, bl: "", el: false, vi: false, dev: false, bs: false, wk: false},
  ml: {u: "", att: 12, dx: false, need: 4, face: 1, we: false, me: false, hin: false, ens: false, om: 0, cs: 0, tc: 0, bl: "", bane: false, ra: 0, el: false, vi: false, bos: false, dev: false, br: 0, bs: false, wk: false},
  nv: {u: "", dmg: 3, ne: 14, af: "combat", br: 0, sh: 0, dr: false, fl: false, om: 0, ins: false, iron: 0},
  mg: {sp: "Fireball", n: 6, pi: 0, halt: true, cov: false, ind: false, ste: false, sw: false, hx: false, dev: false, vi: false},
  sg: {k: "ram", ft: 1, sw: false, bu: false, halt: true, cov: false},
  qn: 1, res: null, spec: null, last: null
};
try {
  const sv = JSON.parse(store(true, K4D_LS) || "null");
  if (sv) Object.keys(k4d).forEach(k => { if (sv[k] !== undefined && sv[k] !== null) k4d[k] = typeof k4d[k] === "object" && k4d[k] ? Object.assign(k4d[k], sv[k]) : sv[k]; });
  ["sh", "ml", "nv"].forEach(k => { k4d[k].u = ""; });
} catch (e) {}
const k4dSave = () => store(false, K4D_LS, JSON.stringify(Object.assign({}, k4d, {res: null, spec: null, last: null})));
const k4dGet = key => key.split(".").reduce((o, k) => o[k], k4d);
function k4dPut(key, v) { const p = key.split("."), l = p.pop(); p.reduce((o, k) => o[k], k4d)[l] = v; }
const k4dStep = (key, lo, hi, lab, fmt) => `<div class="drow"><span class="hint">${lab}</span><span class="stepper"><button data-k4dstep="${key}" data-d="-1" data-lo="${lo}" data-hi="${hi}" aria-label="${esc(lab)} down">−</button><b style="min-width:30px;text-align:center">${fmt ? fmt(k4dGet(key)) : k4dGet(key)}</b><button data-k4dstep="${key}" data-d="1" data-lo="${lo}" data-hi="${hi}" aria-label="${esc(lab)} up">+</button></span></div>`;
const k4dChk = (key, lab) => `<label class="ct ar-ck"><input type="checkbox" data-k4dchk="${key}" ${k4dGet(key) ? "checked" : ""}> ${lab}</label>`;
const k4dPick = (key, lab, vals, fmt) => `<div class="drow"><span class="hint">${lab}</span>${vals.map(v => `<button class="qn ${k4dGet(key) === v ? "on" : ""}" data-k4dset="${key}" data-v="${v}">${fmt ? fmt(v) : v + "+"}</button>`).join("")}</div>`;
const k4dBlastSel = key => `<div class="drow"><span class="hint">Blast</span><select data-k4dsel="${key}">${K4D_BLAST.map(b => `<option value="${b}" ${k4dGet(key) === b ? "selected" : ""}>${b ? "Blast (" + b + ")" : "None"}</option>`).join("")}</select></div>`;
const k4dList = () => k4CurList() || k4Find(store(true, K4_CUR));
function k4dUnits(k) {
  const l = k4dList();
  if (!l) return [];
  return l.units.map((u, i) => ({i, p: k4Profile(l, u)})).filter(x => x.p && x.p.r && (k === "sh" ? /\d/.test(x.p.r.sh) : k === "ml" ? /\d/.test(x.p.r.me) : /\d/.test(x.p.r.ne)));
}
function k4dUnitSel(k, lab) {
  const L = k4dUnits(k), l = k4dList();
  if (!L.length) return "";
  return `<div class="drow"><span class="hint">${lab}</span><select data-k4dunit="${k}"><option value="">${esc(l.name || "My army")}: pick a unit</option>${L.map(x => `<option value="${x.i}" ${String(k4d[k].u) === String(x.i) ? "selected" : ""}>${esc(x.p.b.name)}${k4SizeName(x.p.r) ? ", " + esc(k4SizeName(x.p.r)) : ""}</option>`).join("")}</select></div>`;
}
function k4dLoad(k, i) {
  const x = k4dUnits(k).find(q => String(q.i) === String(i));
  k4d[k].u = x ? String(i) : "";
  if (!x) return;
  const sp = x.p.sp, r = x.p.r, all = sp.join(", "), art = x.p.art ? x.p.art.n : "";
  const has = n => sp.some(s => s === n), num = rx => { const m = all.match(rx); return m ? +m[1] : 0; };
  if (k === "nv") { const N = k4d.nv; N.ne = parseInt(r.ne) || 14; N.iron = num(/Iron Resolve \((\d)\)/); N.ins = /Inspiring/.test(all); N.fl = has("Fearless"); N.om = N.br = N.sh = 0; N.dr = false; return; }
  const S = k4d[k];
  [S.att, S.dx] = k4dAtt(r.att);
  S.need = parseInt(k === "sh" ? r.sh : r.me);
  S.el = has("Elite") || has(k === "sh" ? "Elite (Ranged)" : "Elite (Combat)");
  S.vi = has("Vicious") || has(k === "sh" ? "Vicious (Ranged)" : "Vicious (Combat)");
  S.dev = S.bs = S.wk = false; S.om = 0; S.ind = S.cov = S.ste = S.hin = S.ens = false;
  S.bl = (all.match(k === "sh" ? /Blast \((D\d(?:\+\d)?)\)/ : /Blast \((D\d(?:\+\d)?)(?: - Combat)?\)/) || [0, ""])[1];
  if (k === "sh") { S.pi = num(/Piercing \((\d+)\)/); return; }
  S.tc = num(/Thunderous Charge \((\d+)\)/);
  S.cs = num(/Crushing Strength \((\d+)\)/); S.br = num(/Brutal \((\d+)\)/); S.ra = 0; S.face = 1; S.we = S.bane = false;
  S.me = has("Individual"); S.bos = art === "Blade of Slashing";
}
const k4dTo = raw => ({raw, need: raw > 6 ? 6 : Math.max(2, raw), half: raw > 6});
const k4dShNeed = S => k4dTo(S.need - (S.halt ? 1 : 0) + (S.cov ? 1 : 0) + (S.ind ? 1 : 0) + (S.ste ? 1 : 0) - S.om);
const k4dMlNeed = S => k4dTo(S.need + (S.hin ? 1 : 0) + (S.ens ? 1 : 0) - S.om);
const k4dMul = S => S.we ? 3 : S.me ? 1 : S.face;
const k4dDmgNeed = (de, plus) => Math.min(6, Math.max(2, de - plus));
const k4dCount = (base, S, mul, half) => { let n = (S.dev ? Math.floor(base / 2) : base) + (S.ra || 0); n *= mul; return half ? Math.floor(n / 2) : n; };
const k4dDeOf = S => S.bs ? 6 : k4d.de;
const k4dDe = () => k4dPick("de", "Target's Defence", [2, 3, 4, 5, 6, 7, 8]);
const k4dLink = (ch, t) => `<p class="hint" style="margin:8px 0 0"><a href="#" data-openrules="${ch}">Read ${t}</a></p>`;
const k4dHitTxt = (N, plus, de) => `<p class="hint" style="margin:0 0 10px">Hits on <b>${N.need}+</b>${N.half ? " with <b>half the dice</b>, because it needs more than 6" : ""}, damage on <b>${k4dDmgNeed(de, plus)}+</b>. A natural 1 always fails, a natural 6 always damages.</p>`;
const k4dCs = () => k4d.ml.cs + (k4d.ml.bane ? 1 : 0) + (k4d.ml.hin ? 0 : k4d.ml.tc) - (k4d.ml.wk ? 1 : 0);
const k4dPi = () => k4d.sh.pi - (k4d.sh.wk ? 1 : 0);
const k4dNvAdd = () => { const N = k4d.nv; return N.dmg + N.om + Math.max(N.af === "ranged" ? N.sh : N.br, N.dr ? 1 : 0); };
const k4dForts = () => K4.forts || [];
function k4dFort() {
  const G = k4d.sg, f = G.ft >= 0 ? k4dForts()[G.ft] : null;
  if (!f) return null;
  const gate = /Gate$/.test(f[0]);
  return {n: f[0], gate, de: f[2] + (G.sw && !gate ? 1 : 0), ne: f[3] + (G.bu && !gate ? 2 : 0)};
}
function k4dSiegeSet() {
  const G = k4d.sg, W = K4D_SIEGE[G.k], F = k4dFort(), de = F ? F.de : k4d.de;
  const base = F && W.fneed ? W.fneed : W.need;
  return {W, F, de, N: W.hits ? null : k4dTo(base - (W.rng && G.halt ? 1 : 0) + (W.rng && G.cov ? 1 : 0))};
}
function k4dMgSet() {
  const G = k4d.mg, S = k4dSpell(G.sp), mm = S.k.includes("mm"), base = S.n === "Barkskin" ? k4d.de : 4;
  const N = mm ? k4dShNeed({need: 4 + (G.sw ? 1 : 0), om: 0, halt: G.halt, cov: G.cov, ind: G.ind, ste: G.ste}) : k4dTo(base + (G.sw ? 1 : 0));
  if (!mm) N.half = false;
  const n0 = G.n + (S.acid ? k4d.de : 0), dev = mm && G.dev ? Math.floor(n0 / 2) : n0;
  return {G, S, mm, N, n0, n: N.half ? Math.floor(dev / 2) : dev, pi: (S.pi || 0) + G.pi};
}
function k4dPanel(v) {
  if (v === "shoot") {
    const S = k4d.sh, N = k4dShNeed(S), n = k4dCount(S.att, S, 1, N.half);
    return `${k4dUnitSel("sh", "Shooter")}${k4dStep("sh.att", 0, 150, "Attacks", x => x + k4dDx(S))}
    ${k4dPick("sh.need", "Shooting value", [2, 3, 4, 5, 6])}
    <div class="ar-cks">${k4dChk("sh.halt", "Aiming: it Halted this Turn <b>+1</b>")}${k4dChk("sh.cov", "Target in cover <b>−1</b>")}${k4dChk("sh.ind", "Target is an Individual <b>−1</b>")}${k4dChk("sh.ste", "Target has Stealthy (or is a Garrison) <b>−1</b>")}${k4dChk("sh.dev", "Shooter is Devastated: half its Attacks")}${k4dChk("sh.el", "Elite (re-roll 1s to hit)")}${k4dChk("sh.vi", "Vicious (re-roll 1s to damage)")}${k4dChk("sh.bs", "Target has Big Shield, hit in its front: De 6+")}${k4dChk("sh.wk", "Shooter is Weakened: <b>−1</b> to damage")}</div>
    ${k4dStep("sh.om", -4, 4, "Other to-hit modifier", arSg)}${k4dBlastSel("sh.bl")}${k4dStep("sh.pi", 0, 6, "Piercing", x => x ? "+" + x : 0)}${k4dDe()}
    ${k4dHitTxt(N, k4dPi(), k4dDeOf(S))}
    <button class="rollbtn wide" data-k4droll="shoot" ${n || S.dx ? "" : "disabled"}>Shoot with ${S.dx ? S.att + k4dDx(S) : n} dice</button>
    ${k4dLink("ranged phase", "the Ranged Phase")}`;
  }
  if (v === "melee") {
    const M = k4d.ml, N = k4dMlNeed(M), mul = k4dMul(M), n = k4dCount(M.att, M, mul, N.half);
    return `${k4dUnitSel("ml", "Attacker")}${k4dStep("ml.att", 0, 80, "Attacks", x => x + k4dDx(M))}${k4dStep("ml.ra", 0, 20, "Extra attacks (Rampage, Slayer, Duellist)", x => x ? "+" + x : 0)}
    ${k4dPick("ml.need", "Melee value", [2, 3, 4, 5, 6])}
    ${k4dPick("ml.face", "Attacking the", [1, 2, 3], x => ["Front", "Flank ×2", "Rear ×3"][x - 1])}
    <div class="ar-cks">${k4dChk("ml.we", "Target is a War Engine: always <b>×3</b>")}${k4dChk("ml.me", "Attacker is an Individual: no ×2 or ×3, except against War Engines")}${k4dChk("ml.hin", "Hindered charge <b>−1</b>")}${k4dChk("ml.ens", "Target has Ensnare (or is a Garrison) <b>−1</b>")}${k4dChk("ml.bane", "Bane Chant: Crushing Strength <b>(+1)</b>")}${k4dChk("ml.dev", "Attacker is Devastated: half its Attacks")}${k4dChk("ml.bos", "Blade of Slashing: re-roll one miss")}${k4dChk("ml.el", "Elite (re-roll 1s to hit)")}${k4dChk("ml.vi", "Vicious (re-roll 1s to damage)")}${k4dChk("ml.bs", "Target has Big Shield, hit in its front: De 6+")}${k4dChk("ml.wk", "Attacker is Weakened: <b>−1</b> to damage")}</div>
    ${k4dStep("ml.om", -4, 4, "Other to-hit modifier", arSg)}${k4dStep("ml.cs", 0, 6, "Crushing Strength")}${k4dStep("ml.tc", 0, 4, "Thunderous Charge (charged, not Hindered)", x => x ? "+" + x : 0)}${k4dBlastSel("ml.bl")}${k4dDe()}
    ${k4dHitTxt(N, k4dCs(), k4dDeOf(M))}
    <button class="rollbtn wide" data-k4droll="melee" ${n || M.dx ? "" : "disabled"}>Strike with ${M.dx ? `${M.att}${k4dDx(M)}${mul > 1 ? " ×" + mul : ""}` : n} dice</button>
    <p class="hint" style="margin:8px 0 0">Several enemies? Share out all attacks first, then roll once per target.</p>
    ${k4dLink("combat phase", "the Combat Phase")}`;
  }
  if (v === "nerve") {
    const N = k4d.nv, dv = N.dmg > N.ne, bad = N.af === "ranged" ? (dv ? "is Routed (Devastated)" : "is Wavering") : "is Routed";
    return `${k4dUnitSel("nv", "Tested unit")}
    <div class="drow"><span class="hint">Test after</span>${[["ranged", "Shooting"], ["combat", "Combat"], ["withdraw", "Withdraw!"]].map(([k, t]) => `<button class="qn ${N.af === k ? "on" : ""}" data-k4daf="${k}">${t}</button>`).join("")}</div>
    ${k4dStep("nv.dmg", 0, 60, "Damage on the unit")}${k4dStep("nv.ne", 5, 45, "Nerve", x => x + "+")}
    ${N.af === "ranged" ? k4dStep("nv.sh", 0, 4, "Shattering", x => x ? "+" + x : 0) : k4dStep("nv.br", 0, 4, "Attacker's Brutal", x => x ? "+" + x : 0)}${k4dStep("nv.om", -6, 6, "Other modifier", arSg)}${k4dStep("nv.iron", 0, 3, "Iron Resolve")}
    <div class="ar-cks">${k4dChk("nv.ins", "Inspiring nearby: re-roll a Wavering or Rout result once")}${k4dChk("nv.dr", "Enemy Dread within 6\": the best of Dread, Brutal and Shattering counts")}${k4dChk("nv.fl", "Fearless: Wavering counts as Steady")}</div>
    <p class="hint" style="margin:0 0 10px">2D6 + ${k4dNvAdd()}. On <b>${N.ne}+</b> it ${bad}. Double 1 always passes. A double 6 that still passes: ${N.af === "ranged" ? "Wavering" : "D6 more damage"}.${dv ? " The unit is Devastated." : ""}</p>
    <button class="rollbtn wide" data-k4droll="nerve">Test Nerve (2D6)</button>
    ${k4dLink("nerve", "the Nerve rules")}`;
  }
  if (v === "magic") {
    const G = k4d.mg, S = k4dSpell(G.sp), mm = S.k.includes("mm"), Q = k4dMgSet();
    return `<div class="drow"><span class="hint">Spell</span><select data-k4dsel="mg.sp">${K4.spells.map(s => `<option value="${esc(s.n)}" ${S === s ? "selected" : ""}>${esc(s.n)}</option>`).join("")}</select></div>
    <p class="hint" style="margin:0 0 10px">${S.r ? S.r + '". ' : ""}${esc(S.t)}</p>
    ${k4dStep("mg.n", 1, 40, S.blood ? "Damage on the target" : "Dice (n)")}
    <div class="ar-cks">${mm ? k4dChk("mg.halt", "Aiming: the caster Halted <b>+1</b>") + k4dChk("mg.cov", "Target in cover <b>−1</b>") + k4dChk("mg.ind", "Target is an Individual <b>−1</b>") + k4dChk("mg.ste", "Target has Stealthy <b>−1</b>") + k4dChk("mg.dev", "Caster is Devastated: half the dice") : ""}${k4dChk("mg.sw", "Target has Spellward <b>−1</b>")}${k4dChk("mg.hx", "Caster is Hexed: 2 damage for each hit")}${S.d ? k4dChk("mg.vi", "Vicious (re-roll 1s to damage)") : ""}</div>
    ${S.d ? k4dStep("mg.pi", 0, 5, "Extra Piercing", x => x ? "+" + x : 0) : ""}${S.d || S.n === "Barkskin" ? k4dDe() : ""}
    ${S.d ? k4dHitTxt(Q.N, Q.pi, k4d.de) : `<p class="hint" style="margin:0 0 10px">Hits on <b>${Q.N.need}+</b>${mm || S.n === "Barkskin" ? "" : ". Cover and other shooting modifiers do not matter"}.</p>`}
    <button class="rollbtn wide" data-k4droll="magic">Cast ${esc(S.n)} (${Q.n} dice)</button>
    ${k4dLink("magic", "the Magic rules")}`;
  }
  if (v === "tests") return `<div class="ar-qgrid">
      <button class="tbtn" data-k4droll="head"><b>Headstrong</b><small>4+ stops Wavering</small></button>
      <button class="tbtn" data-k4droll="cover"><b>Not sure about cover</b><small>4+ no cover</small></button>
      <button class="tbtn" data-k4droll="wd"><b>Withdraw!</b><small>2D6" back, after the Nerve test</small></button>
      <button class="tbtn" data-k4droll="fb"><b>Fall Back!</b><small>D3" after a won Combat</small></button>
      <button class="tbtn" data-k4droll="sd"><b>Sideways!</b><small>D3" after a won Combat</small></button>
      <button class="tbtn" data-k4droll="fw"><b>Forward!</b><small>D6" after a won Combat</small></button></div>
    ${k4dLink("combat phase", "the Combat Phase")}`;
  if (v === "game") return `<div class="ar-qgrid">
      <button class="tbtn" data-k4droll="side"><b>Pick sides</b><small>The winner picks an edge and deploys first</small></button>
      <button class="tbtn" data-k4droll="first"><b>First Turn</b><small>The winner chooses</small></button>
      <button class="tbtn" data-k4droll="extra"><b>Round 7?</b><small>End of Round 6, 4+ plays on</small></button></div>
    ${k4dLink("playing a game", "Playing a Game")}`;
  if (v === "siege") {
    const G = k4d.sg, Q = k4dSiegeSet(), W = Q.W;
    return `<div class="drow"><span class="hint">Roll for</span><select data-k4dsel="sg.k">${Object.keys(K4D_SIEGE).map(k => `<option value="${k}" ${G.k === k ? "selected" : ""}>${K4D_SIEGE[k].n}</option>`).join("")}</select></div>
    <p class="hint" style="margin:0 0 10px">${esc(W.s)}</p>
    <div class="drow"><span class="hint">Target</span><select data-k4dsel="sg.ft">${k4dForts().map((f, i) => `<option value="${i}" ${+G.ft === i ? "selected" : ""}>${esc(f[0])}: De ${f[2]}+, Ne ${f[3]}+</option>`).join("")}<option value="-1" ${+G.ft < 0 ? "selected" : ""}>A unit</option></select></div>
    ${Q.F ? `<div class="ar-cks">${Q.F.gate ? "" : k4dChk("sg.sw", "Sturdy Walls: +1 De") + k4dChk("sg.bu", "Buttresses: +2 Ne")}</div>` : k4dDe()}
    ${W.rng ? `<div class="ar-cks">${k4dChk("sg.halt", "Aiming: it Halted this Turn <b>+1</b>")}${k4dChk("sg.cov", "Target in cover <b>−1</b>")}</div>` : ""}
    ${W.hits ? `<p class="hint" style="margin:0 0 10px">2D6 hits, damage on <b>${k4dDmgNeed(Q.de, W.plus)}+</b>.</p>` : k4dHitTxt(Q.N, W.plus, Q.de)}
    ${W.fort && !Q.F ? `<p class="hint" style="margin:0 0 10px"><b>${W.fort}</b></p>` : ""}
    <button class="rollbtn wide" data-k4droll="siege" ${W.fort && !Q.F ? "disabled" : ""}>Roll ${esc(W.n)}</button>
    <div class="ar-qgrid" style="margin-top:10px"><button class="tbtn" data-k4droll="debris"><b>Falling debris</b><small>D6+2 per unit inside</small></button>
    ${Q.F ? `<button class="tbtn" data-k4dfnv="1"><b>Fortification Nerve</b><small>${esc(Q.F.n)}, Ne ${Q.F.ne}+</small></button>` : ""}</div>
    ${k4dLink("siege (beta)", "the Siege rules")}`;
  }
  return `${k4dStep("qn", 1, 40, "How many")}
    <div class="ar-qgrid">${["D3", "D6", "2D6", "D6+2"].map(k => `<button class="tbtn" data-k4droll="q:${k}"><b>${k4d.qn > 1 ? k4d.qn + "× " : ""}${k}</b><small>${{D3: "1 to 3", D6: "1 to 6", "2D6": "Nerve, Withdraw!", "D6+2": "Falling debris"}[k]}</small></button>`).join("")}</div>`;
}
function renderK4Dice() {
  const v = K4D_MENU.some(x => x[0] === dview) ? dview : "menu";
  dview = v;
  let h = "";
  if (v === "menu") {
    h += `<div class="dsec"><div class="dmenu ar5">${K4D_MENU.map(([k, b, s, ic]) => `<button class="dbig" data-view="${k}">${ic ? AR_ICO[ic] : K4D_TOWER}<b>${b}</b><small>${s}</small></button>`).join("")}</div>
    <div class="drow" style="margin:12px 0 0;gap:16px"><label class="ct" style="color:var(--text)"><input type="checkbox" id="d3d" ${dice.anim3d ? "checked" : ""}> 3D dice</label><label class="ct" style="color:var(--text)"><input type="checkbox" id="dsnd" ${dice.sound ? "checked" : ""}> Sound</label></div></div>`;
  } else {
    h += `<div class="dsec dback"><button class="ibtn" data-view="menu">‹ Back</button><h3 style="margin:0">${K4D_MENU.find(x => x[0] === v)[1]}</h3></div><div class="dsec ar-p">${k4dPanel(v)}</div>`;
    if (k4d.res && k4d.res.v === v) h += `<div class="dsec ar-res"><h3>Result</h3>${k4d.res.h}</div>`;
  }
  $("#diceBody").innerHTML = h + logHtml();
}
function k4dFinish(v, title, total, waves, sum, good, h) {
  const W = waves.filter(w => w.dice.length), all = W.flatMap(w => w.dice);
  k4d.res = {v, h};
  k4d.spec = {waves: W, sum, good};
  dlog.unshift({id: uidGen(), t: Date.now(), kind: "k4", title, total, arc: all.slice(0, 40).map(x => ({v: x.v, h: x.hit ? 1 : 0, m: x.dim ? 1 : 0, c: x.col[0], f: x.col[1]}))});
  dlog = dlog.slice(0, 60); saveLog();
  k4dSave(); renderDice();
  if (W.length && all.length <= KHD_MAX3D) play3D("k4");
}
const k4dUl = notes => notes.length ? `<ul class="ar-ul">${notes.map(x => `<li>${x}</li>`).join("")}</ul>` : "";
const k4dNvBtn = (n, k) => n ? `<button class="tbtn wide" data-k4dnv="${n}" data-k="${k}" style="margin-top:10px">Test Nerve with ${n} damage</button><p class="hint" style="margin:6px 0 0">Add any damage already on the unit first.</p>` : "";
function k4dBlast(bl, n, waves, notes) {
  if (!bl || !n) return n;
  const m = bl.match(/D(\d)(?:\+(\d))?/), r = arRollExpr(`${n}D${m[1]}`, "C"), t = r.t + n * +(m[2] || 0);
  waves.push({label: `Blast (${bl}) on ${arPl(n, "hit")} = ${t} hits`, dice: r.dice});
  notes.push(`Blast (${bl}) turns ${arPl(n, "hit")} into ${t}`);
  return t;
}
function k4dHits(att, N, o, waves, notes) {
  const H = khdRollPool(att, N.need, o.el, "S", `${arPl(att, "Attack")}, hit on ${N.need}+`, waves);
  let hits = H.hits;
  if (N.half) notes.push(`Needs more than 6: half the dice (${att}), hits on 6`);
  if (H.ones) notes.push(`${arPl(H.ones, "natural 1")} re-rolled to hit (Elite)`);
  if (o.bos && hits < att) {
    const r = d(6), ok = r > 1 && r >= N.need;
    waves.push({label: "Blade of Slashing: one miss re-rolled", dice: [arDie("d6", r, "S", ok)]});
    notes.push(`Blade of Slashing: rolled ${r}, ${ok ? "a hit" : "still a miss"}`);
    if (ok) hits++;
  }
  return hits;
}
function k4dDamage(n, de, plus, vi, waves, notes) {
  if (!n) return 0;
  const need = k4dDmgNeed(de, plus), r = khdRollPool(n, need, vi, "A", `Damage: ${arPl(n, "die", "dice")}, ${need}+`, waves);
  notes.push(`Damage on ${need}+${r.ones ? `, ${arPl(r.ones, "natural 1")} re-rolled (Vicious)` : ""}`);
  return r.hits;
}
const k4dDx = S => S.dx ? ` + D${S.dx === 3 ? 3 : 6}` : "";
const k4dAtt = a => { const m = /^D3\+(\d+)$/.exec(a); return m ? [+m[1], 3] : khdAtt(String(a).replace(/^n\+/, "")); };
function k4dD6Att(S, waves, notes) {
  if (!S.dx) return S.att;
  const q = d(6), r = S.dx === 3 ? Math.ceil(q / 2) : q, t = `Attacks: ${S.att}${k4dDx(S)} = ${S.att + r}`;
  waves.push({label: t, dice: [arDie("d6", q, "W")]});
  notes.push(t);
  return S.att + r;
}
function k4dShow(v, title, dmg, hits, att, waves, notes, k) {
  const big = `<b>${dmg}</b> damage<small>${arPl(hits, "hit")}${att === null ? "" : " from " + arPl(att, "die", "dice")}</small>`;
  k4dFinish(v, title, `${dmg} dmg · ${arPl(hits, "hit")}`, waves, big, dmg > 0, `<div class="ar-big">${big}</div>${k4dUl(notes)}${k ? k4dNvBtn(dmg, k) : ""}`);
}
function k4dAttack(k) {
  const S = k4d[k], ml = k === "ml", N = ml ? k4dMlNeed(S) : k4dShNeed(S), mul = ml ? k4dMul(S) : 1, waves = [], notes = [];
  const base = k4dD6Att(S, waves, notes), att = k4dCount(base, S, mul, N.half);
  if (S.dev) notes.push(`Devastated: ${base} Attacks become ${Math.floor(base / 2)}`);
  if (ml && S.ra) notes.push(`${S.ra} extra attacks`);
  if (mul > 1) notes.push(S.we ? "War Engine: attacks ×3" : S.face === 2 ? "Flank: attacks doubled" : "Rear: attacks trebled");
  let n = k4dHits(att, N, S, waves, notes);
  n = k4dBlast(S.bl, n, waves, notes);
  const D = k4dDamage(n, k4dDeOf(S), ml ? k4dCs() : k4dPi(), S.vi, waves, notes);
  if (D) notes.push(ml ? "Test Nerve once all your units in this Combat have attacked." : "Test Nerve at the end of the Ranged Phase, once per damaged unit.");
  k4dShow(ml ? "melee" : "shoot", `${ml ? "Combat" : "Shoot"} · ${att} dice ${N.need}+ vs De ${k4dDeOf(S)}+`, D, n, att, waves, notes, k);
}
function k4dNerveRes(a, b, N, add) {
  const t = a + b + add, rg = N.af === "ranged", dev = N.dmg > N.ne;
  if (a + b === 2) return {t, res: "Steady", why: "double 1, Hold Your Ground!"};
  if (N.fl && rg && !dev && (t >= N.ne || a + b === 12)) return {t, res: "Steady", why: "Fearless"};
  if (t >= N.ne) return {t, res: rg && !dev ? "Wavering" : "Routed", why: rg && dev ? "Devastated, so Wavering becomes a Rout" : ""};
  if (a + b === 12) return rg ? {t, res: "Wavering", why: "double 6, We Are Doomed!"} : {t, res: "Steady", why: "double 6, We Are Doomed!", doom: true};
  return {t, res: "Steady", why: ""};
}
function k4dNerve() {
  const N = k4d.nv, add = k4dNvAdd(), waves = [], lines = [];
  const once = lab => {
    const a = d(6), b = d(6), R = k4dNerveRes(a, b, N, add), f = R.res !== "Steady" ? true : undefined;
    waves.push({label: `${lab}: ${a + b} + ${add} = ${R.t}, ${R.res}`, dice: [arDie("d6", a, "W", f), arDie("d6", b, "W", f)]});
    lines.push(`${lab}: ${a} + ${b} + ${add} = <b>${R.t}</b> against ${N.ne}+, ${R.res}${R.why ? ` (${R.why})` : ""}`);
    return R;
  };
  let R = once("Nerve");
  if (R.res !== "Steady" && N.ins) R = once("Inspiring re-roll");
  let extra = 0;
  if (R.doom) { extra = d(6); waves.push({label: `We Are Doomed! ${extra} more damage`, dice: [arDie("d6", extra, "A", true)]}); lines.push(`We Are Doomed! ${extra} more damage, with no new Nerve test. Inspiring cannot re-roll this.`); }
  if (R.res === "Steady" && N.iron && N.dmg) lines.push(`Iron Resolve: remove ${Math.min(N.iron, N.dmg + extra)} damage.`);
  const txt = R.doom ? `It holds, but takes ${extra} more damage.` : {Steady: N.af === "withdraw" ? "It withdraws: roll 2D6\" back." : "No effect.", Wavering: "Until the end of its next Turn it can only Halt!, Change Facing! or go Back!, and it cannot shoot.", Routed: "Remove the unit."}[R.res];
  k4dFinish("nerve", `Nerve ${N.ne}+, ${N.dmg} damage`, R.res + (extra ? ` · +${extra} dmg` : ""), waves, `<b>${R.res.toUpperCase()}</b><small>${txt}</small>`, R.res !== "Steady", `<div class="ar-big ${R.res === "Steady" ? "ok" : R.res === "Routed" ? "no" : ""}"><b>${R.res}</b><small>${txt}</small></div>${k4dUl(lines)}`);
}
function k4dMagic() {
  const {G, S, N, n0, n: att, pi} = k4dMgSet(), waves = [], notes = [];
  if (S.acid) notes.push(`${G.n} dice + Defence ${k4d.de} = ${n0}`);
  if (S.k.includes("mm") && G.dev) notes.push("Devastated: half the dice");
  const raw = k4dHits(att, N, {}, waves, notes), hx = () => { if (G.hx && raw) notes.push(`Hexed: the caster takes ${raw * 2} damage, with no Nerve test.`); };
  if (S.d) {
    const n = k4dBlast(S.bl, raw, waves, notes), D = k4dDamage(n, k4d.de, pi, G.vi, waves, notes);
    if (S.fb && D) notes.push("Frostbite: the target is Frozen, -1 Speed until the end of its next Turn.");
    if (S.sh && D) notes.push(`Shattering (${S.sh}): add ${S.sh} in the Nerve test.`);
    if (S.n === "Drain Life" && D) notes.push(`Remove ${D} damage from the caster or a friend within 6".`);
    if (S.n === "Wither and Perish" && raw) notes.push("The target is at -1 to damage until the end of its next Turn.");
    hx();
    if (S.sh) k4d.nv.sh = +S.sh || 0;
    k4dShow("magic", `${S.n} (${G.n}) vs De ${k4d.de}+`, D, n, att, waves, notes, "sh");
    return;
  }
  const n = k4dBlast(S.bl, raw, waves, notes), heal = /^(Heal|Celestial|Martyr)/.test(S.n), inch = /^(Wind|Enthral|Surge)/.test(S.n), each = heal || inch || /^(Barkskin|Host)/.test(S.n);
  hx();
  const big = heal ? `<b>${n}</b> healed` : inch ? `<b>${n}"</b>` : each ? `<b>${n}</b> ${S.n === "Barkskin" ? "tokens" : "extra attacks"}` : `<b>${n ? "Worked" : "Failed"}</b>`;
  k4dFinish("magic", `${S.n} (${G.n})`, arPl(n, "hit"), waves, `${big}<small>${arPl(n, "hit")}</small>`, n > 0, `<div class="ar-big ${n ? "ok" : "no"}">${big}<small>${n ? esc(S.t) : "No hits."}</small></div>${k4dUl(notes)}`);
}
function k4dSiege() {
  const Q = k4dSiegeSet(), W = Q.W, waves = [], notes = [];
  if (W.fort && !Q.F) return;
  let n, att = null;
  if (W.hits) {
    const a = d(6), b = d(6);
    n = a + b;
    waves.push({label: `2D6 hits = ${n}`, dice: [arDie("d6", a, "W"), arDie("d6", b, "W")]});
  } else {
    const base = k4dD6Att(W, waves, notes);
    att = Q.N.half ? Math.floor(base / 2) : base;
    n = k4dBlast(W.bl, k4dHits(att, Q.N, {}, waves, notes), waves, notes);
  }
  const D = k4dDamage(n, Q.de, W.plus, false, waves, notes);
  if (W.after) notes.push(W.after);
  k4dShow("siege", `${W.n} vs ${Q.F ? Q.F.n : "De " + Q.de + "+"}`, D, n, att, waves, notes, k4d.sg.k === "gate" ? "" : Q.F ? (W.rng ? "fr" : "fc") : W.rng ? "sh" : "sg");
}
function k4dMove(v, title, two, what) {
  const r = d(6), r2 = two === "2D6" ? d(6) : 0, t = two === "D3" ? arD3(r) : r + r2;
  k4dFinish(v, title, t + '"', [{label: `${title} ${two} = ${t}"`, dice: [arDie(two === "D3" ? "d3" : "d6", r, "W")].concat(r2 ? [arDie("d6", r2, "W")] : [])}], `<b>${t}"</b><small>${title}</small>`, true, `<div class="ar-big ok"><b>${t}"</b><small>${what}</small></div>`);
}
function k4dOne(v, title, need, yes, no) {
  const r = d(6), ok = r >= need, x = ok ? yes : no;
  k4dFinish(v, title, `${x[0]} · ${r}`, [{label: `${title}: ${need}+`, dice: [arDie("d6", r, "W", ok)]}], `<b>${x[0]}</b><small>Rolled ${r}. ${x[1]}</small>`, ok, `<div class="ar-big ${ok ? "ok" : "no"}"><b>${x[0]}</b><small>Rolled ${r}, needed ${need}+. ${x[1]}</small></div>`);
}
function k4dRollOff(title, what) {
  const waves = [];
  let a, b;
  do { a = d(6); b = d(6); waves.push({label: a === b ? `Both rolled ${a}: roll again` : `Me ${a}, opponent ${b}`, dice: [arDie("d6", a, "S", a === b ? undefined : a > b), arDie("d6", b, "A", a === b ? undefined : b > a)]}); } while (a === b);
  const w = a > b ? "I win" : "Opponent wins";
  k4dFinish("game", title, `${w} · ${a}-${b}`, waves, `<b>${w}</b><small>${a} against ${b}. ${what}</small>`, a > b, `<div class="ar-big ok"><b>${w}</b><small>${a} against ${b} (blue is me, red is the opponent). ${what}</small></div>`);
}
const K4D_DO = {
  shoot: () => k4dAttack("sh"), melee: () => k4dAttack("ml"), nerve: k4dNerve, magic: k4dMagic, siege: k4dSiege,
  head: () => k4dOne("tests", "Headstrong", 4, ["Recovers", "The unit is no longer Wavering."], ["Wavering", "The unit stays Wavering."]),
  cover: () => k4dOne("tests", "Cover", 4, ["No cover", "The target is in the open."], ["In cover", "−1 to hit."]),
  wd: () => k4dMove("tests", "Withdraw!", "2D6", "Straight back, after passing the Withdraw! Nerve test."),
  fb: () => k4dMove("tests", "Fall Back!", "D3", "Straight back, the full distance."),
  sd: () => k4dMove("tests", "Sideways!", "D3", "Straight left or right, the full distance."),
  fw: () => k4dMove("tests", "Forward!", "D6", "Straight forward, the full distance. Stop before touching an enemy."),
  side: () => k4dRollOff("Pick sides", "The winner picks a long table edge and places the first unit."),
  first: () => k4dRollOff("First Turn", "The winner takes the first Turn or gives it away."),
  extra: () => k4dOne("game", "Round 7", 4, ["Play on", "Play one more Round."], ["Game ends", "The most units left on the table wins."]),
  debris: () => { const r = d(6); k4dFinish("siege", "Falling debris", `${r + 2} dmg`, [{label: `D6+2 = ${r + 2}`, dice: [arDie("d6", r, "A", true)]}], `<b>${r + 2}</b> damage<small>to one Garrisoned unit</small>`, true, `<div class="ar-big"><b>${r + 2}</b> damage<small>To one Garrisoned unit. Roll again for a second one.</small></div>`); }
};
function k4dQuick(x) {
  const m = x.match(/^(\d?)D(\d)(?:\+(\d))?$/), per = +(m[1] || 1), s = +m[2], add = +(m[3] || 0), D = [], out = [];
  for (let i = 0; i < k4d.qn; i++) { let t = add; for (let j = 0; j < per; j++) { const r = d(6); D.push(arDie(s === 3 ? "d3" : "d6", r, "W")); t += s === 3 ? arD3(r) : r; } out.push(t); }
  const tot = out.reduce((a, b) => a + b, 0), lab = `${k4d.qn > 1 ? k4d.qn + "× " : ""}${x}`, each = out.length > 1 ? out.join(", ") : lab;
  k4dFinish("quick", lab, String(tot), [{label: `${lab} = ${tot}`, dice: D}], `<b>${tot}</b><small>${each}</small>`, true, `<div class="ar-big"><b>${tot}</b><small>${out.length > 1 ? "Each: " : ""}${each}${s === 3 ? ". A D3 is a D6 halved, rounding up" : ""}</small></div>`);
}
function k4dDo(k) { k4d.last = k; if (k.slice(0, 2) === "q:") k4dQuick(k.slice(2)); else K4D_DO[k](); }
function k4DiceClick(e) {
  const b = e.target.closest("[data-k4droll],[data-k4dstep],[data-k4dset],[data-k4dnv],[data-k4daf],[data-k4dfnv]");
  if (!b) return false;
  const x = b.dataset;
  if (x.k4droll) { if (!b.disabled) k4dDo(x.k4droll); return true; }
  if (x.k4dnv || x.k4dfnv) {
    const N = k4d.nv, F = k4dFort(), fort = x.k4dfnv || x.k === "fr" || x.k === "fc";
    N.dmg = x.k4dnv ? +x.k4dnv : 0; N.u = ""; N.om = 0; N.af = x.k === "sh" || x.k === "fr" || x.k4dfnv ? "ranged" : "combat"; N.br = x.k === "ml" ? k4d.ml.br : 0; if (x.k !== "sh" || dview !== "magic") N.sh = 0;
    if (fort && F) { N.ne = F.ne; N.ins = false; N.iron = 0; }
    dview = "nerve"; k4dSave(); renderDice(); $("#diceBody").scrollTop = 0;
    return true;
  }
  if (x.k4daf) k4d.nv.af = x.k4daf;
  else if (x.k4dstep) k4dPut(x.k4dstep, Math.max(+x.lo, Math.min(+x.hi, k4dGet(x.k4dstep) + +x.d)));
  else k4dPut(x.k4dset, +x.v);
  k4dSave(); renderDice();
  return true;
}
function k4DiceChange(e) {
  const x = e.target.dataset;
  if (x.k4dchk) k4dPut(x.k4dchk, e.target.checked);
  else if (x.k4dsel) k4dPut(x.k4dsel, x.k4dsel === "sg.ft" ? +e.target.value : e.target.value);
  else if (x.k4dunit) k4dLoad(x.k4dunit, e.target.value);
  else return false;
  k4dSave(); renderDice();
  return true;
}
