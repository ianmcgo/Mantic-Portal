const KHD_LS = "ewp_kh_dice_v1";
const KHD_MAX3D = 80;
const KHD_BLAST = ["", "D3", "D6", "D6+1", "D6+2", "D6+3", "D6+4", "D6+5", "D6+6"];
const KHD_SPELLS = {
  fire: ["Fireball", 0, "dmg"],
  bolt: ["Lightning Bolt", 1, "dmg"],
  breath: ["Breath Attack", 0, "dmg"],
  bane: ["Bane-chant", 0, "bane"],
  wind: ["Wind Blast", 0, "wind"],
  heal: ["Heal", 0, "heal"],
  surge: ["Surge", 0, "surge"]
};
const KHD_SC1 = ["Kill!", "Invade!", "Dominate!", "Pillage!", "Loot!", "Roll on Chart 2"];
const KHD_SC2 = ["Kill and Pillage!", "Hilltop Defence", "Forest Ambush"];
const KHD_MENU = [
  ["shoot", "Shoot", "Hits, Blast, damage", "shoot"],
  ["melee", "Melee", "Charge, flank, rear", "board"],
  ["nerve", "Nerve", "2D6 + damage", "crit"],
  ["magic", "Magic", "Spells and breath", "magic"],
  ["tests", "Unit Tests", "Headstrong, regenerate", "skill"],
  ["scn", "Scenario", "Charts, sides, turns", "scn"],
  ["quick", "Dice", "D3, D6, 2D6, D6+1", "quick"]
];
let khd = {
  de: 4, fk: 0,
  sh: {u: "", att: 10, dx: false, need: 5, mv: false, cov: false, ste: false, ind: false, om: 0, pi: 0, el: false, vi: false, bl: "", nm: false, ic: false, dev: false},
  ml: {u: "", att: 15, dx: false, need: 4, face: 1, hin: false, ens: false, om: 0, cs: 0, tc: 0, ph: false, el: false, vi: false, br: false},
  nv: {u: "", dmg: 3, wa: 13, ro: 15, ral: 0, br: false, dev: false, om: 0, ins: false, iron: false},
  mg: {sp: "fire", n: 5, pi: 0, el: false, vi: false},
  ts: {rd: 3, rn: 5}, qn: 1, res: null, spec: null, last: null
};
try {
  const sv = JSON.parse(store(true, KHD_LS) || "null");
  if (sv) Object.keys(khd).forEach(k => { if (sv[k] !== undefined && sv[k] !== null) khd[k] = typeof khd[k] === "object" && khd[k] ? Object.assign(khd[k], sv[k]) : sv[k]; });
  ["sh", "ml", "nv"].forEach(k => { khd[k].u = ""; });
} catch (e) {}
const khdSave = () => store(false, KHD_LS, JSON.stringify(Object.assign({}, khd, {res: null, spec: null, last: null})));
const khdGet = key => key.split(".").reduce((o, k) => o[k], khd);
function khdPut(key, v) { const p = key.split("."), l = p.pop(); p.reduce((o, k) => o[k], khd)[l] = v; }
const khdStep = (key, lo, hi, lab, fmt) => `<div class="drow"><span class="hint">${lab}</span><span class="stepper"><button data-khdstep="${key}" data-d="-1" data-lo="${lo}" data-hi="${hi}" aria-label="${esc(lab)} down">−</button><b style="min-width:30px;text-align:center">${fmt ? fmt(khdGet(key)) : khdGet(key)}</b><button data-khdstep="${key}" data-d="1" data-lo="${lo}" data-hi="${hi}" aria-label="${esc(lab)} up">+</button></span></div>`;
const khdChk = (key, lab, off) => `<label class="ct ar-ck"${off ? ' style="opacity:.55"' : ""}><input type="checkbox" data-khdchk="${key}" ${!off && khdGet(key) ? "checked" : ""} ${off ? "disabled" : ""}> ${lab}</label>`;
const khdPick = (key, lab, vals, fmt) => `<div class="drow"><span class="hint">${lab}</span>${vals.map(v => `<button class="qn ${khdGet(key) === v ? "on" : ""}" data-khdset="${key}" data-v="${v}">${fmt ? fmt(v) : v + "+"}</button>`).join("")}</div>`;
const khdList = () => khCurList() || khFindList(store(true, KH_CUR));
function khdUnits(k) {
  const l = khdList();
  if (!l) return [];
  return l.units.map((u, i) => ({i, u, p: khProfile(l, u)})).filter(x => x.p && (k === "sh" ? /\d/.test(x.p.r.ra) : k === "ml" ? /\d/.test(x.p.r.me) : true));
}
function khdUnitSel(k, lab) {
  const L = khdUnits(k), l = khdList();
  if (!L.length) return "";
  return `<div class="drow"><span class="hint">${lab}</span><select data-khdunit="${k}"><option value="">${esc(l.name || "My army")}: pick a unit</option>${L.map(x => `<option value="${x.i}" ${String(khd[k].u) === String(x.i) ? "selected" : ""}>${esc(x.p.b.name)}${khSizeName(x.p.b, x.p.r) ? ", " + esc(khSizeName(x.p.b, x.p.r)) : ""}</option>`).join("")}</select></div>`;
}
const khdNum = (sp, rx) => sp.reduce((a, s) => { const m = s.match(rx); return m ? a + +m[1] : a; }, 0);
function khdAtt(s) { const m = String(s).match(/^D6\+(\d+)$/); return m ? [+m[1], true] : [parseInt(s) || 0, false]; }
function khdLoad(k, i) {
  const x = khdUnits(k).find(q => String(q.i) === String(i));
  khd[k].u = x ? String(i) : "";
  if (!x) return;
  const sp = x.p.sp, r = x.p.r, all = sp.join(", ");
  const only = n => sp.some(s => s === n);
  if (k === "sh") {
    const S = khd.sh, one = all.match(/\((?:[^()]*, ?)?\(?(\d+) Attacks\)?/), per = all.match(new RegExp(KH.sizes[r.s] + ": (\\d+) Attacks"));
    [S.att, S.dx] = khdAtt(r.att);
    if (per) { S.att = +per[1]; S.dx = false; } else if (one) { S.att = +one[1]; S.dx = false; }
    S.need = parseInt(r.ra);
    S.pi = khdNum(sp, /Piercing \(([+-]?\d+)\)/);
    S.el = only("Elite"); S.vi = sp.some(s => /^Vicious( \(ranged attacks only\))?$/.test(s)); S.dev = only("Devastating");
    S.bl = (all.match(/Blast \((D\d(?:\+\d)?)\)/) || [0, ""])[1];
    S.nm = sp.some(s => /^(Nimble|Individual|Skirmisher|Fly)$/.test(s)) || /Thrown Weapon|Throwing Weapon|Pistol|Atlatl/i.test(all);
    S.ic = only("Indirect Fire");
    S.mv = S.cov = S.ste = S.ind = false; S.om = 0;
  } else if (k === "ml") {
    const M = khd.ml;
    [M.att, M.dx] = khdAtt(r.att);
    M.need = parseInt(r.me);
    M.cs = khdNum(sp.filter(s => /^Crushing Strength/.test(s)), /\((\d+)\)$/); M.tc = khdNum(sp, /^Thunderous Charge \((\d+)\)/);
    M.el = only("Elite"); M.vi = only("Vicious"); M.br = only("Brutal");
    M.face = 1; M.hin = M.ens = M.ph = false; M.om = 0;
  } else {
    const N = khd.nv, v = String(r.ne).split("/");
    N.wa = parseInt(v[0]) || 0; N.ro = parseInt(v[1]) || 15; N.ral = 0; N.om = 0;
    N.iron = only("Iron Resolve"); N.ins = sp.some(s => /Inspiring/.test(s));
  }
}
function khdNeed(k) {
  const S = khd[k];
  const m = k === "sh" ? (S.mv && !S.nm ? -1 : 0) + (S.cov && !S.ic ? -1 : 0) + (S.ste ? -1 : 0) + (S.ind ? -1 : 0) + S.om : (S.hin ? -1 : 0) + (S.ens ? -1 : 0) + S.om;
  const raw = S.need - m;
  return {m, raw, need: raw > 6 ? 6 : Math.max(2, raw), half: raw > 6};
}
function khdDmgInfo(plus, nat6) {
  const raw = khd.de - plus;
  return {need: Math.max(2, raw), no: raw > 6 && !nat6, six: raw > 6 && nat6};
}
const khdTcOff = () => khd.ml.hin || khd.ml.ph;
const khdShPlus = () => khd.sh.pi - khd.fk;
const khdMlPlus = () => khd.ml.cs + (khdTcOff() ? 0 : khd.ml.tc);
const khdDmgTxt = (plus, nat6) => { const i = khdDmgInfo(plus, nat6); return i.no ? "<b>cannot be damaged</b>" : i.six ? "damage only on a natural <b>6</b>" : `damage on <b>${i.need}+</b>`; };
const khdDe = () => khdPick("de", "Target's Defence", [2, 3, 4, 5, 6]);
const khdNat6 = () => khd.sh.pi < 0 || khd.fk > 0;
function khdDiceN(k) { const S = khd[k], n = S.att * (k === "ml" ? S.face : 1); return khdNeed(k).half ? Math.floor(n / 2) : n; }
function khdPanel(v) {
  if (v === "shoot") {
    const S = khd.sh, N = khdNeed("sh"), n = khdDiceN("sh");
    return `${khdUnitSel("sh", "Shooter")}${khdStep("sh.att", 0, 150, "Attacks", x => x + (S.dx ? " + D6" : ""))}
    ${khdPick("sh.need", "Ranged value", [2, 3, 4, 5, 6])}
    <div class="ar-cks">${khdChk("sh.mv", S.nm ? "Moved: no penalty for this unit" : "Unit moved (not pistols, javelins, thrown weapons or Nimble) <b>−1</b>", S.nm)}${khdChk("sh.cov", S.ic ? "Cover: ignored by Indirect Fire" : "Target in cover <b>−1</b>", S.ic)}${khdChk("sh.ste", "Target is Stealthy <b>−1</b>")}${khdChk("sh.ind", "Target is an Individual <b>−1</b>")}${khdChk("sh.el", "Elite (re-roll 1s to hit)")}${khdChk("sh.vi", "Vicious (re-roll 1s to damage)")}</div>
    ${khdStep("sh.om", -4, 4, "Other to-hit modifier", arSg)}
    <div class="drow"><span class="hint">Blast</span><select data-khdsel="sh.bl">${KHD_BLAST.map(b => `<option value="${b}" ${S.bl === b ? "selected" : ""}>${b ? "Blast (" + b + ")" : "None"}</option>`).join("")}</select></div>
    ${khdStep("sh.pi", -2, 6, "Piercing", arSg)}
    ${khdDe()}${khdStep("fk", 0, 3, "Target's Foulkon")}
    <p class="hint" style="margin:0 0 10px">Hits on <b>${N.need}+</b>${N.half ? " with <b>half the Attacks</b>, because it needs more than 6" : ""}, ${khdDmgTxt(khdShPlus(), khdNat6())}. A natural 1 always fails.</p>
    <button class="rollbtn wide" data-khdroll="shoot" ${n || S.dx ? "" : "disabled"}>Shoot with ${S.dx ? S.att + " + D6" : n} dice</button>
    <p class="hint" style="margin:8px 0 0"><a href="#" data-openrules="shoot">Read the Shoot rules</a></p>`;
  }
  if (v === "melee") {
    const M = khd.ml, N = khdNeed("ml"), n = khdDiceN("ml");
    return `${khdUnitSel("ml", "Attacker")}${khdStep("ml.att", 0, 80, "Attacks", x => x + (M.dx ? " + D6" : ""))}
    ${khdPick("ml.need", "Melee value", [2, 3, 4, 5, 6])}
    ${khdPick("ml.face", "Charging the", [1, 2, 3], x => ["Front", "Flank ×2", "Rear ×3"][x - 1])}
    <div class="ar-cks">${khdChk("ml.hin", "Hindered charge <b>−1</b>, no Thunderous Charge")}${khdChk("ml.ens", "Target has Ensnare (its front) <b>−1</b>")}${khdChk("ml.ph", "No Thunderous Charge (Phalanx front, or Disordered)")}${khdChk("ml.el", "Elite (re-roll 1s to hit)")}${khdChk("ml.vi", "Vicious (re-roll 1s to damage)")}</div>
    ${khdStep("ml.om", -4, 4, "Other to-hit modifier", arSg)}
    ${khdStep("ml.cs", 0, 6, "Crushing Strength")}${khdStep("ml.tc", 0, 4, "Thunderous Charge")}
    ${khdDe()}
    <p class="hint" style="margin:0 0 10px">Hits on <b>${N.need}+</b>${N.half ? " with <b>half the Attacks</b>, because it needs more than 6" : ""}, ${khdDmgTxt(khdMlPlus(), false)}. War Engines always count as ×3. Attacks by or against an Individual are never doubled or trebled.</p>
    <button class="rollbtn wide" data-khdroll="melee" ${n || M.dx ? "" : "disabled"}>Strike with ${M.dx ? `${M.att} + D6${M.face > 1 ? " ×" + M.face : ""}` : n} dice</button>
    <p class="hint" style="margin:8px 0 0"><a href="#" data-openrules="melee">Read the Melee rules</a></p>`;
  }
  if (v === "nerve") {
    const N = khd.nv;
    return `${khdUnitSel("nv", "Tested unit")}${khdStep("nv.dmg", 0, 60, "Damage on the unit")}
    ${khdStep("nv.wa", 0, 40, "Wavering limit", x => x || "−")}${khdStep("nv.ro", 5, 45, "Routing limit")}
    ${khdStep("nv.ral", 0, 2, "Rallying (adds to its Nerve)", arSg)}
    <div class="ar-cks">${khdChk("nv.br", "Brutal attacker in the melee <b>+1</b>")}${khdChk("nv.dev", "Devastating shooter damaged it <b>+1</b>")}${khdChk("nv.ins", "Inspiring: re-roll a Rout once")}${khdChk("nv.iron", "Iron Resolve: regain 1 damage if Steady")}</div>
    ${khdStep("nv.om", -6, 6, "Other modifier", arSg)}
    <p class="hint" style="margin:0 0 10px">2D6 + ${khdNvAdd()}. ${N.wa ? `Wavers on <b>${N.wa + N.ral}+</b>, routs` : "Fearless, routs"} on <b>${N.ro + N.ral}+</b>. Double 1 is always Steady, double 6 at least Wavering.</p>
    <button class="rollbtn wide" data-khdroll="nerve">Test Nerve (2D6)</button>
    <p class="hint" style="margin:8px 0 0"><a href="#" data-openrules="nerve">Read the Nerve rules</a></p>`;
  }
  if (v === "magic") {
    const G = khd.mg, S = KHD_SPELLS[G.sp], dm = S[2] === "dmg";
    return `<div class="drow"><span class="hint">Spell</span><select data-khdsel="mg.sp">${Object.keys(KHD_SPELLS).map(k => `<option value="${k}" ${G.sp === k ? "selected" : ""}>${KHD_SPELLS[k][0]}</option>`).join("")}</select></div>
    ${khdStep("mg.n", 1, 40, "Dice (n)")}
    ${dm ? khdStep("mg.pi", 0, 5, G.sp === "bolt" ? "Extra Piercing (has 1)" : "Piercing", arSg) + khdDe() + khdStep("fk", 0, 3, "Target's Foulkon") : ""}
    <div class="ar-cks">${khdChk("mg.el", "Elite (re-roll 1s to hit)")}${dm ? khdChk("mg.vi", "Vicious (re-roll 1s to damage)") : ""}</div>
    <p class="hint" style="margin:0 0 10px">Always hits on 4+, whatever the modifiers${dm ? `, ${khdDmgTxt(G.pi + S[1] - khd.fk, khd.fk > 0)}` : ""}.</p>
    <button class="rollbtn wide" data-khdroll="magic">Roll ${S[0]} (${G.n})</button>
    <p class="hint" style="margin:8px 0 0"><a href="#" data-openrules="magical spells">Read the Magical Spells</a></p>`;
  }
  if (v === "tests") return `<div class="ar-qgrid">
      <button class="tbtn" data-khdroll="head"><b>Headstrong</b><small>4+ stops wavering</small></button>
      <button class="tbtn" data-khdroll="yellow"><b>Yellow Bellied</b><small>1 refuses to charge</small></button>
      <button class="tbtn" data-khdroll="cover"><b>Unsure cover</b><small>4+ not in cover</small></button></div>
    <h3 style="margin:16px 0 6px">Regeneration</h3>
    ${khdStep("ts.rd", 1, 40, "Damage on the unit")}${khdPick("ts.rn", "Regeneration", [3, 4, 5, 6])}
    <button class="rollbtn wide" data-khdroll="regen">Roll ${khd.ts.rd} dice, heal on ${khd.ts.rn}+</button>
    <p class="hint" style="margin:8px 0 0"><a href="#" data-openrules="special rules">Read the Special Rules</a></p>`;
  if (v === "scn") return `<div class="ar-tab sm">${KHD_SC1.map((n, i) => `<div><b>${i + 1}</b><span>${n}${i === 5 ? ": " + KHD_SC2.map((x, j) => `${j * 2 + 1}-${j * 2 + 2} ${x}`).join(", ") : ""}</span></div>`).join("")}</div>
    <button class="rollbtn wide" data-khdroll="scn">Roll scenario</button>
    <div class="ar-qgrid" style="margin-top:10px">
      <button class="tbtn" data-khdroll="obj"><b>Objectives</b><small>D3+4 for Pillage</small></button>
      <button class="tbtn" data-khdroll="side"><b>Pick sides</b><small>Highest chooses edge</small></button>
      <button class="tbtn" data-khdroll="first"><b>First turn</b><small>Highest chooses</small></button>
      <button class="tbtn" data-khdroll="extra"><b>Extra turn?</b><small>After the last turn, 4+</small></button></div>
    <p class="hint" style="margin:8px 0 0"><a href="#" data-openrules="game scenarios">Read the Game Scenarios</a></p>`;
  return `${khdStep("qn", 1, 40, "How many")}
    <div class="ar-qgrid">${["D3", "D6", "2D6", "D6+1"].map(k => `<button class="tbtn" data-khdroll="q:${k}"><b>${khd.qn > 1 ? khd.qn + "× " : ""}${k}</b><small>${{D3: "1 to 3", D6: "1 to 6", "2D6": "Nerve style total", "D6+1": "2 to 7"}[k]}</small></button>`).join("")}</div>`;
}
const khdNvAdd = () => khd.nv.dmg + (khd.nv.br ? 1 : 0) + (khd.nv.dev ? 1 : 0) + khd.nv.om;
function renderKhDice() {
  const v = KHD_MENU.some(x => x[0] === dview) ? dview : "menu";
  dview = v;
  let h = "";
  if (v === "menu") {
    h += `<div class="dsec"><div class="dmenu ar5">${KHD_MENU.map(([k, b, s, ic]) => `<button class="dbig" data-view="${k}">${AR_ICO[ic]}<b>${b}</b><small>${s}</small></button>`).join("")}</div>
    <div class="drow" style="margin:12px 0 0;gap:16px"><label class="ct" style="color:var(--text)"><input type="checkbox" id="d3d" ${dice.anim3d ? "checked" : ""}> 3D dice</label><label class="ct" style="color:var(--text)"><input type="checkbox" id="dsnd" ${dice.sound ? "checked" : ""}> Sound</label></div></div>`;
  } else {
    h += `<div class="dsec dback"><button class="ibtn" data-view="menu">‹ Back</button><h3 style="margin:0">${KHD_MENU.find(x => x[0] === v)[1]}</h3></div><div class="dsec ar-p">${khdPanel(v)}</div>`;
    if (khd.res && khd.res.v === v) h += `<div class="dsec ar-res"><h3>Result</h3>${khd.res.h}</div>`;
  }
  $("#diceBody").innerHTML = h + logHtml();
}
function khdFinish(v, title, total, waves, sum, good, h) {
  const W = waves.filter(w => w.dice.length), all = W.flatMap(w => w.dice);
  khd.res = {v, h};
  khd.spec = {waves: W, sum, good};
  dlog.unshift({id: uidGen(), t: Date.now(), kind: "kh", title, total, arc: all.slice(0, 40).map(x => ({v: x.v, h: x.hit ? 1 : 0, m: x.dim ? 1 : 0, c: x.col[0], f: x.col[1]}))});
  dlog = dlog.slice(0, 60); saveLog();
  khdSave(); renderDice();
  if (W.length && all.length <= KHD_MAX3D) play3D("kh");
}
function khdRollPool(n, need, reroll, col, label, waves, no) {
  let R = [];
  for (let i = 0; i < n; i++) R.push(d(6));
  const ok = r => !no && r !== 1 && r >= need, ones = reroll && !no ? R.filter(r => r === 1).length : 0;
  waves.push({label, dice: R.map(r => arDie("d6", r, col, ok(r))).sort((a, b) => b.v - a.v)});
  let hits = R.filter(ok).length;
  if (ones) {
    const R2 = []; for (let i = 0; i < ones; i++) R2.push(d(6));
    waves.push({label: `${arPl(ones, "natural 1")} re-rolled`, dice: R2.map(r => arDie("d6", r, col, ok(r))).sort((a, b) => b.v - a.v)});
    hits += R2.filter(ok).length;
  }
  return {hits, ones};
}
function khdDamage(n, plus, nat6, vi, waves) {
  const i = khdDmgInfo(plus, nat6);
  if (!n || i.no) return {dmg: 0, note: n && i.no ? "The target cannot be damaged: it would need more than 6." : ""};
  const need = i.six ? 6 : i.need, r = khdRollPool(n, need, vi, "A", `Damage: ${arPl(n, "die", "dice")}, ${i.six ? "natural 6 only" : need + "+"}`, waves);
  return {dmg: r.hits, note: `Damage on ${i.six ? "a natural 6" : need + "+"}${r.ones ? `, ${arPl(r.ones, "natural 1")} re-rolled (Vicious)` : ""}`};
}
const khdNvBtn = (n, k) => n ? `<button class="tbtn wide" data-khdnv="${n}" data-k="${k}" style="margin-top:10px">Test Nerve with ${n} damage</button><p class="hint" style="margin:6px 0 0">Add any damage already on the unit first.</p>` : "";
function khdAttack(k) {
  const S = khd[k], N = khdNeed(k), waves = [], notes = [];
  let att = S.att;
  if (S.dx) { const r = d(6); att += r; waves.push({label: `Attacks: ${S.att} + D6 = ${att}`, dice: [arDie("d6", r, "W")]}); notes.push(`Attacks: ${S.att} + D6 = ${att}`); }
  if (k === "ml" && S.face > 1) { att *= S.face; notes.push(`${S.face === 2 ? "Flank: Attacks doubled" : "Rear: Attacks trebled"} to ${att}`); }
  if (N.half) { att = Math.floor(att / 2); notes.push(`Needs more than 6: half the Attacks (${att}), hits on 6`); }
  const H = khdRollPool(att, N.need, S.el, "S", `${arPl(att, "Attack")}, hit on ${N.need}+`, waves);
  if (H.ones) notes.push(`${arPl(H.ones, "natural 1")} re-rolled to hit (Elite)`);
  let n = H.hits;
  if (k === "sh" && S.bl && n) { const m = S.bl.match(/D(\d)(?:\+(\d))?/), r = arRollExpr(`${n}D${m[1]}`, "C"), t = r.t + n * +(m[2] || 0); waves.push({label: `Blast (${S.bl}) on ${arPl(n, "hit")} = ${t} hits`, dice: r.dice}); notes.push(`Blast (${S.bl}) turns ${arPl(n, "hit")} into ${t}`); n = t; }
  const D = khdDamage(n, k === "sh" ? khdShPlus() : khdMlPlus(), k === "sh" && khdNat6(), S.vi, waves);
  if (D.note) notes.push(D.note);
  const t = k === "sh" ? "Shoot" : "Melee";
  khdFinish(k === "sh" ? "shoot" : "melee", `${t} · ${att} dice ${N.need}+ vs De ${khd.de}+`, `${D.dmg} dmg · ${arPl(n, "hit")}`, waves, `<b>${D.dmg}</b> damage<small>${arPl(n, "hit")} from ${arPl(att, "Attack")}</small>`, D.dmg > 0,
    `<div class="ar-big"><b>${D.dmg}</b> damage<small>${arPl(n, "hit")} from ${arPl(att, "Attack")}</small></div><ul class="ar-ul">${notes.map(x => `<li>${x}</li>`).join("")}${k === "sh" && D.dmg ? "<li>Test Nerve at the end of the Shoot phase, once per damaged unit.</li>" : ""}</ul>${khdNvBtn(D.dmg, k)}`);
}
function khdNerve() {
  const N = khd.nv, add = khdNvAdd(), wa = N.wa ? N.wa + N.ral : 0, ro = N.ro + N.ral, waves = [], lines = [];
  const once = lab => {
    const a = d(6), b = d(6), t = a + b + add;
    const res = a + b === 2 ? "Steady" : t >= ro ? "Rout" : wa && (t >= wa || a + b === 12) ? "Wavering" : "Steady";
    waves.push({label: `${lab}: ${a + b} + ${add} = ${t}, ${res}`, dice: [arDie("d6", a, "W", res !== "Steady" ? true : undefined), arDie("d6", b, "W", res !== "Steady" ? true : undefined)]});
    lines.push(`${lab}: ${a} + ${b} + ${add} = <b>${t}</b>, ${res}${a + b === 2 ? " (double 1)" : a + b === 12 && res === "Wavering" ? " (double 6)" : ""}`);
    return res;
  };
  let res = once("Nerve");
  if (res === "Rout" && N.ins) res = once("Inspiring re-roll");
  const txt = {Steady: "No effect.", Wavering: "In its next Move phase it can only Halt, Change Facing or go Back. It is also Disordered.", Rout: "Remove the unit."}[res];
  if (res === "Steady" && N.iron && N.dmg) lines.push("Iron Resolve: remove 1 damage.");
  khdFinish("nerve", `Nerve ${N.wa || "−"}/${N.ro}, ${N.dmg} damage`, res, waves, `<b>${res.toUpperCase()}</b><small>${txt}</small>`, res !== "Steady", `<div class="ar-big ${res === "Steady" ? "ok" : res === "Rout" ? "no" : ""}"><b>${res}</b><small>${txt}</small></div><ul class="ar-ul">${lines.map(x => `<li>${x}</li>`).join("")}</ul>`);
}
function khdMagic() {
  const G = khd.mg, S = KHD_SPELLS[G.sp], waves = [], notes = [];
  const H = khdRollPool(G.n, 4, G.el, "S", `${S[0]} (${G.n}), hit on 4+`, waves), n = H.hits;
  if (H.ones) notes.push(`${arPl(H.ones, "natural 1")} re-rolled to hit (Elite)`);
  let big, small, good = n > 0;
  if (S[2] === "dmg") {
    const D = khdDamage(n, G.pi + S[1] - khd.fk, khd.fk > 0, G.vi, waves);
    if (D.note) notes.push(D.note);
    big = `<b>${D.dmg}</b> damage`; small = arPl(n, "hit") + ` from ${G.n} dice`; good = D.dmg > 0;
    khdFinish("magic", `${S[0]} (${G.n}) vs De ${khd.de}+`, `${D.dmg} dmg`, waves, `${big}<small>${small}</small>`, good, `<div class="ar-big">${big}<small>${small}</small></div><ul class="ar-ul">${notes.map(x => `<li>${x}</li>`).join("")}</ul>${khdNvBtn(D.dmg, "mg")}`);
    return;
  }
  if (S[2] === "bane") { big = `<b>${n ? "Worked" : "Failed"}</b>`; small = n ? "+1 Piercing and +1 Crushing Strength for the unit's attacks this turn. Several do not stack." : "No hits"; }
  if (S[2] === "wind") { big = `<b>${n}"</b> push`; small = "Straight back, or sideways or forwards if the caster is in a flank or rear arc. Stops 1\" from enemies."; }
  if (S[2] === "heal") { big = `<b>${n}</b> healed`; small = "Remove that much damage from the friendly unit."; }
  if (S[2] === "surge") { big = `<b>${n}"</b> forward`; small = "Contact with an enemy counts as a successful charge."; }
  khdFinish("magic", `${S[0]} (${G.n})`, arPl(n, "hit"), waves, `${big}<small>${arPl(n, "hit")}</small>`, good, `<div class="ar-big ${n ? "ok" : "no"}">${big}<small>${small}</small></div>${notes.length ? `<ul class="ar-ul">${notes.map(x => `<li>${x}</li>`).join("")}</ul>` : ""}`);
}
function khdOne(v, title, need, yes, no, col) {
  const r = d(6), ok = r >= need;
  khdFinish(v, title, `${ok ? yes[0] : no[0]} · ${r}`, [{label: `${title}: ${need}+`, dice: [arDie("d6", r, col || "W", ok)]}], `<b>${ok ? yes[0] : no[0]}</b><small>Rolled ${r}. ${ok ? yes[1] : no[1]}</small>`, ok, `<div class="ar-big ${ok ? "ok" : "no"}"><b>${ok ? yes[0] : no[0]}</b><small>Rolled ${r}, needed ${need}+. ${ok ? yes[1] : no[1]}</small></div>`);
}
function khdRollOff(title, what) {
  const waves = [];
  let a, b;
  do { a = d(6); b = d(6); waves.push({label: a === b ? `Both rolled ${a}: roll again` : `Me ${a}, opponent ${b}`, dice: [arDie("d6", a, "S", a === b ? undefined : a > b), arDie("d6", b, "A", a === b ? undefined : b > a)]}); } while (a === b);
  const w = a > b ? "I win" : "Opponent wins";
  khdFinish("scn", title, `${w} · ${a}-${b}`, waves, `<b>${w}</b><small>${a} against ${b}. ${what}</small>`, a > b, `<div class="ar-big ok"><b>${w}</b><small>${a} against ${b} (blue is me, red is the opponent). ${what}</small></div>`);
}
function khdDo(k) {
  khd.last = k;
  if (k === "shoot") khdAttack("sh");
  else if (k === "melee") khdAttack("ml");
  else if (k === "nerve") khdNerve();
  else if (k === "magic") khdMagic();
  else if (k === "head") khdOne("tests", "Headstrong", 4, ["Holds", "The unit is only Disordered instead of Wavering."], ["Wavering", "The unit stays Wavering."]);
  else if (k === "yellow") khdOne("tests", "Yellow Bellied", 2, ["Charges", "The unit charges as ordered."], ["Refuses", "The unit Halts instead of charging."]);
  else if (k === "cover") khdOne("tests", "Unsure cover", 4, ["No cover", "The target is not in cover."], ["In cover", "The target is in cover: −1 to hit."]);
  else if (k === "extra") khdOne("scn", "Extra turn", 4, ["Play on", "Both players take one extra turn."], ["Game ends", "The game is over: work out the winner."]);
  else if (k === "regen") {
    const waves = [], r = khdRollPool(khd.ts.rd, khd.ts.rn, false, "IDW", `Regeneration: ${khd.ts.rd} dice, ${khd.ts.rn}+`, waves).hits;
    khdFinish("tests", `Regeneration (${khd.ts.rn}+)`, `−${r} dmg`, waves, `<b>${r}</b> damage removed<small>${khd.ts.rd - r} left</small>`, r > 0, `<div class="ar-big ok"><b>${r}</b> damage removed<small>${khd.ts.rd - r} left on the unit</small></div>`);
  } else if (k === "scn") {
    const a = d(6), waves = [{label: `Scenario Chart 1: ${a}`, dice: [arDie("d6", a, "W", true)]}];
    let n = KHD_SC1[a - 1], t = `Rolled ${a} on Chart 1`;
    if (a === 6) { const b = d(6); n = KHD_SC2[Math.ceil(b / 2) - 1]; t += `, then ${b} on Chart 2`; waves.push({label: `Scenario Chart 2: ${b}`, dice: [arDie("d6", b, "W", true)]}); }
    khdFinish("scn", "Scenario", n, waves, `<b>${n}</b><small>${t}</small>`, true, `<div class="ar-big ok"><b>${n}</b><small>${t}. <a href="#" data-openrules="game scenarios">Open the Game Scenarios</a></small></div>`);
  } else if (k === "obj") {
    const r = d(6), n = arD3(r) + 4;
    khdFinish("scn", "Objective markers", String(n), [{label: `D3+4 = ${n}`, dice: [arDie("d3", r, "W")]}], `<b>${n}</b> objectives<small>D3 (${arD3(r)}) + 4</small>`, true, `<div class="ar-big ok"><b>${n}</b> objective markers<small>D3 (${arD3(r)}, a D6 of ${r}) + 4, for Pillage! and Kill and Pillage!</small></div>`);
  } else if (k === "side") khdRollOff("Pick sides", "The winner picks a long table edge and places the first unit.");
  else if (k === "first") khdRollOff("First turn", "The winner chooses who takes the first turn.");
  else if (k.slice(0, 2) === "q:") {
    const x = k.slice(2), m = x.match(/^(\d?)D(\d)(?:\+(\d))?$/), per = +(m[1] || 1), s = +m[2], add = +(m[3] || 0), D = [], out = [];
    for (let i = 0; i < khd.qn; i++) { let t = add; for (let j = 0; j < per; j++) { const r = d(6); D.push(arDie(s === 3 ? "d3" : "d6", r, "W")); t += s === 3 ? arD3(r) : r; } out.push(t); }
    const tot = out.reduce((a, b) => a + b, 0), lab = `${khd.qn > 1 ? khd.qn + "× " : ""}${x}`;
    khdFinish("quick", lab, String(tot), [{label: `${lab} = ${tot}`, dice: D}], `<b>${tot}</b><small>${out.length > 1 ? out.join(", ") : lab}</small>`, true, `<div class="ar-big"><b>${tot}</b><small>${out.length > 1 ? "Each: " + out.join(", ") : lab}${s === 3 ? ". A D3 is a D6 halved, rounding up" : ""}</small></div>`);
  }
}
function khDiceClick(e) {
  const b = e.target.closest("[data-khdroll],[data-khdstep],[data-khdset],[data-khdnv]");
  if (!b) return false;
  const x = b.dataset;
  if (x.khdroll) { if (!b.disabled) khdDo(x.khdroll); return true; }
  if (x.khdnv) {
    khd.nv.dmg = +x.khdnv; khd.nv.u = ""; khd.nv.br = x.k === "ml" && khd.ml.br; khd.nv.dev = x.k === "sh" && khd.sh.dev;
    dview = "nerve"; khdSave(); renderDice(); $("#diceBody").scrollTop = 0;
    return true;
  }
  if (x.khdstep) khdPut(x.khdstep, Math.max(+x.lo, Math.min(+x.hi, khdGet(x.khdstep) + +x.d)));
  else khdPut(x.khdset, +x.v);
  khdSave(); renderDice();
  return true;
}
function khDiceChange(e) {
  const x = e.target.dataset;
  if (x.khdchk) khdPut(x.khdchk, e.target.checked);
  else if (x.khdsel) khdPut(x.khdsel, e.target.value);
  else if (x.khdunit) khdLoad(x.khdunit, e.target.value);
  else return false;
  khdSave(); renderDice();
  return true;
}
