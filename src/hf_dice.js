const HFD_LS = "ewp_hf_dice_v1";
const HFD_ICO = {
  blast: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="22" cy="29" r="14" fill="none" stroke="currentColor" stroke-width="3"/><path d="M17 15v-6h10v6M27 10h7l6 9" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M14 29h16M22 21v16" stroke="currentColor" stroke-width="2"/></svg>`,
  fall: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M5 8h15v13M5 43h38" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M31 6v26M23 25l8 9 8-9" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/></svg>`,
  scatter: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="5" width="38" height="38" rx="3" fill="none" stroke="currentColor" stroke-width="3"/><path d="M17.7 5v38M30.3 5v38M5 17.7h38M5 30.3h38" stroke="currentColor" stroke-width="1.8"/><circle cx="24" cy="24" r="3.5" fill="currentColor"/><path d="M27 21l11-11M31 10h7v7" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>`,
  recon: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M3 24c6-10 13-14 21-14s15 4 21 14c-6 10-13 14-21 14S9 34 3 24Z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><circle cx="24" cy="24" r="6.5" fill="currentColor"/></svg>`
};
const HFD_MENU = [
  ["shoot", "Shoot", "Ranged against Survive", "S"],
  ["melee", "Assault", "Fight against Survive", "F"],
  ["blast", "Grenades", "Throw, Frag, Implosion", "blast"],
  ["cmd", "Command", "Command Dice", "O"],
  ["fall", "Falls & Walls", "Gravity and slams", "fall"],
  ["scatter", "Scatter", "Direction D8", "scatter"],
  ["recon", "Recon", "Recon test and effects", "recon"],
  ["setup", "Setup", "Scenario, Items, drops", "scn"],
  ["test", "Any Test", "Your own D8 pool", "D"]
];
const HFD_FT = {
  M: "Activate a second model after your first one finishes, from your second Turn of the Round on (2 models at most per Turn). Or spend it in the End Phase to take the first Turn of the next Round.",
  D: "Add 1 die to any Ranged, Fight or Survive test, also in your opponent's Turn. Choose how many to spend before rolling.",
  A: "The active model makes a free Advance of exactly 1 cube. One per activation.",
  S: "The active model makes a free Shoot action, short or long. One per activation.",
  F: "The active model makes a free Assault against an enemy in its cube. One per activation.",
  O: "Use your Fireteam's Special Order. One per activation, yours or your opponent's."
};
const HFD_FALL = {w: ["Slammed into a wall", 4], 2: ["Falls 2 cubes", 4], 3: ["Falls 3 cubes", 5], 4: ["Falls 4 or more cubes", 6]};
const HFD_DIRN = ["", "up and left", "up", "up and right", "right", "down and right", "down", "down and left", "left"];
const HFD_SCN = ["Oddball", "Capture the Flag", "Strongholds", "Stockpile"];
const HFD_WIN = ["", "Secretly look at 3 Item Tokens, then put them back face down.", "Draw a random Weapon Token, look at it and place it in a Weapon Drop cube of your choice.", "Place an extra random Item Token face down in a cube of your choice, not in a deployment zone.", "Give one of your models a Fragmentation Grenade.", "2 friendly models may each make a one-cube Advance, not into an enemy's cube.", "Choose one cube: every model in it becomes Pinned.", "2 friendly models may take a Crouch action.", "Choose one cube: it gets an Energy Shield Barrier (2) for the first Round."];
const HFD_LOSE = ["Secretly look at 1 Item Token, then put it back face down.", "1 friendly model may make a one-cube Advance, not into an enemy's cube.", "1 friendly model may take a Crouch action.", "Give one of your models an Explosive Ammo Item."];
let hfd = {
  sh: {m: "", w: "", ra: 4, sv: 5, mode: "n", clr: false, high: false, cr: false, ff: false, cd: 0, om: 0, opt: false, scope: false, rapid: false, lunge: false, plat: 0, wof: 0, cont: false, ammo: false, sup: false, ap: 0, esd: 0, leth: 0, kn: false, supp: false, blast: false},
  ml: {m: "", w: "", fi: 4, mv: true, uns: false, fr: false, inj: false, pin: false, imp: false, horde: 0, smash: 0, cd: 0, om: 0, ap: 0, esd: 0, leth: 0, kn: false, dfr: false, dinj: false},
  tg: {m: "", sv: 5, cr: false, ste: false, camo: false, gua: false, imp: false, horde: 0, cd: 0, es: 2, ar: 1, hp: 3},
  bl: {m: "", w: "", ra: 4, k: "frag", n: 5, stick: false, blast: false, ap: 1, esd: 0, leth: 0, c: 1, sv: [5, 5, 5, 5]},
  fl: {k: "w"},
  cm: {t: null, rolled: [], phase: "", sel: []},
  ts: {n: 3, need: 4, x: 1, hs: 8, rr: 0, vs: false, vn: 3, vneed: 5},
  res: null, spec: null, last: null
};
try {
  const sv = JSON.parse(store(true, HFD_LS) || "null");
  if (sv) Object.keys(hfd).forEach(k => { if (sv[k]) Object.assign(hfd[k] || {}, sv[k]); });
} catch (e) {}
const hfdSave = () => store(false, HFD_LS, JSON.stringify(Object.assign({}, hfd, {res: null, spec: null, last: null})));
const hfdGet = key => key.split(".").reduce((o, k) => o[k], hfd);
function hfdPut(key, v) { const p = key.split("."), l = p.pop(); p.reduce((o, k) => o[k], hfd)[l] = v; }
const hfdStep = (key, lo, hi, lab, fmt) => `<div class="drow"><span class="hint">${lab}</span><span class="stepper"><button data-hfdstep="${key}" data-d="-1" data-lo="${lo}" data-hi="${hi}" aria-label="${esc(lab)} down">−</button><b style="min-width:30px;text-align:center">${fmt ? fmt(hfdGet(key)) : hfdGet(key)}</b><button data-hfdstep="${key}" data-d="1" data-lo="${lo}" data-hi="${hi}" aria-label="${esc(lab)} up">+</button></span></div>`;
const hfdChk = (key, lab, off) => `<label class="ct ar-ck"${off ? ' style="opacity:.5"' : ""}><input type="checkbox" data-hfdchk="${key}" ${!off && hfdGet(key) ? "checked" : ""} ${off ? "disabled" : ""}> <span>${lab}</span></label>`;
const hfdPick = (key, lab, vals, fmt) => `<div class="drow"><span class="hint">${lab}</span>${vals.map(v => `<button class="qn ${hfdGet(key) === v ? "on" : ""}" data-hfdset="${key}" data-v="${v}">${fmt ? fmt(v) : v ? v + "+" : "−"}</button>`).join("")}</div>`;
const HFD_STAT = [0, 2, 3, 4, 5, 6, 7, 8];
const hfdRead = (ch, t) => `<p class="hint" style="margin:8px 0 0"><a href="#" data-openrules="${ch}">Read the ${t} rules</a></p>`;
const hfdList = () => hfCurList() || hfFindList(store(true, HF_CUR));

function hfdProf(m) { const p = String(m || "").split("|"); return p.length === 3 ? fpProfile(p[0], {u: p[1], lo: +p[2]}) : null; }
function hfdWeps(k, p) {
  if (!p) return [];
  if (k === "sh") return p.w.filter(w => !w.cc && !fpArea(w));
  if (k === "ml") return p.w.filter(w => w.cc);
  return p.w.filter(fpArea).concat(["Frag Grenade", "Plasma Grenade", "Spike Grenade"].filter(n => !p.w.some(w => w.n === n)).map(fpWeapon));
}
function hfdModelSel(k, lab) {
  const l = hfdList(), seen = new Set(), cur = hfd[k].m;
  let hit = false;
  const opt = (fid, u, lo) => {
    const v = `${fid}|${u}|${lo}`, b = hfBase(fid, u);
    if (!b || !b.lo[lo] && lo) return "";
    if (k === "bl" ? !hfdProf(v) : k !== "tg" && !hfdWeps(k, hfdProf(v)).length) return "";
    const on = !hit && v === cur; hit = hit || on;
    return `<option value="${esc(v)}" ${on ? "selected" : ""}>${esc(b.name)}${b.lo.length > 1 ? ", " + esc(hfLo(b, lo).w) : ""}</option>`;
  };
  const mine = l ? l.units.filter(e => { const v = `${l.faction}|${e.u}|${e.lo || 0}`; if (seen.has(v)) return false; seen.add(v); return true; }).map(e => opt(l.faction, e.u, e.lo || 0)).join("") : "";
  const all = HF_FACTIONS.map(f => { const o = hfCat(f.id).map(b => b.lo.map((_, i) => opt(f.id, b.id, i)).join("")).join(""); return o ? `<optgroup label="${esc(f.name)}">${o}</optgroup>` : ""; }).join("");
  return `<div class="drow"><span class="hint">${lab}</span><select data-hfdmodel="${k}" aria-label="${lab}"><option value="">Set the numbers myself</option>${mine ? `<optgroup label="${esc(l.name || "My Fireteam")}">${mine}</optgroup>` : ""}${all}</select></div>`;
}
function hfdWepSel(k) {
  const W = hfdWeps(k, hfdProf(hfd[k].m));
  return W.length ? `<div class="drow"><span class="hint">Weapon</span><select data-hfdwep="${k}" aria-label="Weapon">${W.map(w => `<option value="${esc(w.n)}" ${hfd[k].w === w.n ? "selected" : ""}>${esc(w.n)}</option>`).join("")}</select></div>` : "";
}
function hfdEst(keys) {
  const est = keys.some(k => { const p = hfdProf(hfd[k].m); if (!p) return false; const w = k === "tg" ? null : hfdWeps(k, p).find(x => x.n === hfd[k].w); return (p.src !== "card" && p.src !== "own") || (w && w.est); });
  return est ? `<p class="hint" style="margin:0 0 10px">Some of these numbers are estimates, because Mantic does not publish every card. Check them against your card and change them here if needed.</p>` : "";
}
function hfdLoadWep(k, n) {
  const p = hfdProf(hfd[k].m), W = hfdWeps(k, p), w = W.find(x => x.n === n) || W[0], S = hfd[k];
  S.w = w ? w.n : "";
  if (!w) return;
  const K = w.K;
  Object.assign(S, {ap: w.ap, esd: K.esd || 0, leth: K.leth || 0});
  if (k === "sh") { Object.assign(S, {opt: !!K.opt, scope: !!K.scope, rapid: !!K.rapid, lunge: !!K.lunge, plat: K.plat || 0, wof: K.wof || 0, cont: !!K.cont, kn: !!K.knock, supp: !!K.supp, blast: !!K.blast, ammo: false, mode: "n"}); S.ra = K.lunge ? p.s[2] : p.s[1]; }
  if (k === "ml") { S.smash = (K.smash || 0) + fpNum({R: hfdKeys(p)}, "Smash"); S.kn = !!K.knock; }
  if (k === "bl") Object.assign(S, {k: K.impl ? "impl" : "frag", n: K.impl || K.frag || 4, stick: !!K.stick, blast: !!K.blast});
}
const hfdKeys = p => String(p.s[7]).split(",").map(x => x.trim()).filter(Boolean);
function hfdLoad(k, v) {
  const S = hfd[k];
  S.m = v; S.w = "";
  const p = hfdProf(v);
  if (!p) { S.m = ""; return; }
  const s = p.s, R = hfdKeys(p), has = n => R.includes(n);
  if (k === "tg") { Object.assign(S, {sv: s[3], ar: s[4], hp: s[5], es: s[6], ste: has("Stealthy"), camo: has("Active Camouflage"), gua: has("Guarded"), imp: has("Imposing"), horde: 0, cr: false, cd: 0}); return; }
  if (k === "sh") Object.assign(S, {ra: s[1], sv: s[3], clr: false, high: false, cr: false, ff: false, cd: 0, om: 0});
  if (k === "ml") Object.assign(S, {fi: s[2], uns: has("Unstoppable"), imp: has("Imposing"), horde: 0, fr: false, inj: false, pin: false, dfr: false, dinj: false, cd: 0, om: 0});
  if (k === "bl") S.ra = s[1];
  hfdLoadWep(k);
}

function hfdMode() { const S = hfd.sh; return S.lunge ? "n" : S.mode === "blaze" && S.rapid ? "blaze" : S.mode === "scope" && S.scope ? "scope" : "n"; }
function hfdShot() {
  const S = hfd.sh, T = hfd.tg, mode = hfdMode(), bl = mode === "blaze", P = [[bl ? "Blaze Away" : "Base", bl ? 4 : 3]], D = [["Base", 3]], add = (t, v) => { if (v) P.push([t, v]); };
  if (S.clr && !T.camo) add("Clear Shot", T.ste ? 1 : 2);
  if (S.high && !T.camo) add("High Ground", 1);
  if (S.cr && !bl && !S.lunge && !T.camo) add("Crouched", 1);
  if (S.ff && !S.lunge) add("Friendly Fire", -2);
  if (!S.lunge) {
    if (S.opt && !bl) add("Optics", 1);
    if (mode === "scope") add("Sniper Scope", 2);
    add("Firing Platform", S.plat);
    if (S.ammo) add("Explosive Ammo", 1);
  }
  add("Dice Symbols", S.cd); add("Other", S.om);
  if (T.cr && !bl) D.push(["Crouched", 1]);
  if (T.cd) D.push(["Dice Symbols", T.cd]);
  const hs = T.gua ? 9 : (S.opt && !bl && !S.lunge) || mode === "scope" ? 7 : 8;
  return {A: hfdSpecOf(P, S.ra, hs, S.wof + (S.cont ? 2 : 0)), D: hfdSpecOf(D, T.sv, 8, 0), P, DP: D, bl};
}
function hfdFight() {
  const S = hfd.ml, T = hfd.tg, P = [["Base", 3]], D = [["Base", 3]], add = (t, v) => { if (v) P.push([t, v]); }, ad = (t, v) => { if (v) D.push([t, v]); };
  if (S.mv) add(S.uns ? "Moved in, Unstoppable" : "Moved in", S.uns ? 3 : 2);
  add("Friend in cube", S.fr ? 1 : 0); add("Injured target", S.inj ? 1 : 0); add("Pinned target", S.pin ? 1 : 0);
  add("Imposing", S.imp ? 1 : 0); add("Horde", S.fr ? S.horde : 0); add("Smash", S.smash); add("Dice Symbols", S.cd); add("Other", S.om);
  ad("Friend in cube", S.dfr ? 1 : 0); ad("Injured attacker", S.dinj ? 1 : 0); ad("Imposing", T.imp ? 1 : 0); ad("Horde", S.dfr ? T.horde : 0); ad("Dice Symbols", T.cd);
  return {A: hfdSpecOf(P, S.fi, 8, 0), D: hfdSpecOf(D, T.sv, 8, 0), P, DP: D};
}
function hfdSpecOf(P, need, hs, rr) { return {n: need ? Math.max(0, P.reduce((a, p) => a + p[1], 0)) : 0, need: need || 9, hs, rr}; }
const hfdSum = P => P.map((p, i) => `${esc(p[0])} ${i ? arSg(p[1]) : p[1]}`).join(", ");
const hfdLine = X => `<p class="hint hfd-sum"><i class="s0">Attacker</i><span>${X.A.n ? `<b>${arPl(X.A.n, "die", "dice")}</b>, success on <b>${X.A.need}+</b>` : "<b>no dice</b>"}<small>${hfdSum(X.P)}</small></span><i class="s1">Target</i><span>${X.D.n ? `<b>${arPl(X.D.n, "die", "dice")}</b>, Survive on <b>${X.D.need}+</b>` : "<b>no dice</b>"} <small>${hfdSum(X.DP)}</small></span></p>`;
const hfdHsTxt = hs => hs > 8 ? "No Headshots against this target." : `Each ${hs === 7 ? "7 or 8" : "8"} is a Headshot: a success and 1 more die.`;

function hfdDmgHtml(k) {
  return pcSec("hfd-d-" + k, "Shields, Armour and weapon damage", `${hfdStep("tg.es", 0, 9, "Target's charged Energy Shields")}${hfdStep("tg.ar", 0, 6, "Target's Armour")}${hfdStep("tg.hp", 1, 9, "Target's Health left")}${hfdStep(k + ".ap", 0, 6, "Weapon AP")}${hfdStep(k + ".esd", 0, 4, "Energy Shield Depleter (ESD)")}${hfdStep(k + ".leth", 0, 4, "Lethal")}`, false);
}
function hfdPanel(v) {
  if (v === "shoot") {
    const S = hfd.sh, T = hfd.tg, X = hfdShot(), md = hfdMode(), bl = md === "blaze", sc = S.lunge;
    return `${hfdModelSel("sh", "Shooter")}${hfdWepSel("sh")}
    ${hfdPick("sh.ra", S.lunge ? "Fight value (Lunge)" : "Ranged value", HFD_STAT)}
    ${!sc && (S.rapid || S.scope) ? hfdPick("sh.mode", "Fire mode", ["n"].concat(S.scope ? ["scope"] : [], S.rapid ? ["blaze"] : []), x => ({n: "Normal", scope: "Sniper Scope (long)", blaze: "Blaze Away"}[x])) : ""}
    <div class="ar-cks">${hfdChk("sh.clr", `Clear Shot <b>${T.camo ? "ignored" : T.ste ? "+1" : "+2"}</b>`, T.camo)}${hfdChk("sh.high", `High Ground <b>${T.camo ? "ignored" : "+1"}</b>`, T.camo)}${hfdChk("sh.cr", `Shooter is Crouched <b>${bl || sc || T.camo ? "ignored" : "+1"}</b>`, bl || sc || T.camo)}${hfdChk("sh.ff", `Friendly model in the target's cube <b>${sc ? "ignored" : "−2"}</b>`, sc)}</div>
    ${hfdStep("sh.cd", 0, 8, "Dice Symbols you spend")}
    ${pcSec("hfd-w", "Weapon keywords", `<div class="ar-cks">${hfdChk("sh.opt", "Optics: +1 die, Headshots on 7 and 8")}${hfdChk("sh.scope", "Sniper Scope: +2 dice as a long action")}${hfdChk("sh.rapid", "Rapid Fire: may Blaze Away to Pin")}${hfdChk("sh.lunge", "Lunge: uses the Fight value")}${hfdChk("sh.cont", "Continuous Fire: Weight of Fire (2), then a Survive test")}${hfdChk("sh.ammo", "Explosive Ammo Item: +1 die, Lethal (1)", sc)}${hfdChk("sh.kn", "Knockback")}${hfdChk("sh.supp", "Suppression")}</div>${hfdStep("sh.plat", 0, 4, "Firing Platform")}${hfdStep("sh.wof", 0, 6, "Weight of Fire (re-rolls)")}${S.cont ? hfdPick("sh.sv", "Shooter's Survive", HFD_STAT) : ""}${hfdStep("sh.om", -4, 6, "Other dice", arSg)}`, false)}
    <h3 class="hfd-h">Target</h3>${hfdModelSel("tg", "Target")}
    ${hfdPick("tg.sv", "Survive value", HFD_STAT)}
    <div class="ar-cks">${hfdChk("tg.cr", `Target is Crouched <b>${bl ? "ignored" : "+1"}</b>`, bl)}${hfdChk("tg.ste", "Stealthy: Clear Shot gives only +1")}${hfdChk("tg.camo", "Active Camouflage with full Energy Shields")}${hfdChk("tg.gua", "Guarded: no Headshots against it")}</div>
    ${hfdStep("tg.cd", 0, 8, "Dice Symbols the target spends")}
    ${bl ? "" : hfdDmgHtml("sh")}
    ${hfdLine(X)}<p class="hint" style="margin:0 0 10px">${hfdHsTxt(X.A.hs)}</p>${hfdEst(["sh", "tg"])}
    <button class="rollbtn wide" data-hfdroll="shoot">${bl ? "Blaze Away" : "Shoot"}: ${X.A.n} against ${X.D.n} dice</button>${hfdRead("actions and damage", "Shoot and Damage")}`;
  }
  if (v === "melee") {
    const S = hfd.ml, X = hfdFight();
    return `${hfdModelSel("ml", "Attacker")}${hfdWepSel("ml")}
    ${hfdPick("ml.fi", "Fight value", HFD_STAT)}
    <div class="ar-cks">${hfdChk("ml.mv", `Moved into the cube to start this Assault <b>${S.uns ? "+3" : "+2"}</b>`)}${hfdChk("ml.uns", "Unstoppable: +3 for moving in, not +2")}${hfdChk("ml.fr", "Another friendly model in the cube <b>+1</b>")}${hfdChk("ml.inj", "Target is Injured <b>+1</b>")}${hfdChk("ml.pin", "Target was Pinned <b>+1</b>")}${hfdChk("ml.imp", "Imposing <b>+1</b>")}${hfdChk("ml.kn", "Knockback weapon")}</div>
    ${S.fr ? hfdStep("ml.horde", 0, 3, "Horde: other friends with Horde") : ""}${hfdStep("ml.smash", 0, 4, "Smash")}${hfdStep("ml.cd", 0, 8, "Dice Symbols you spend")}${hfdStep("ml.om", -4, 6, "Other dice", arSg)}
    <h3 class="hfd-h">Target</h3>${hfdModelSel("tg", "Target")}
    ${hfdPick("tg.sv", "Survive value", HFD_STAT)}
    <div class="ar-cks">${hfdChk("ml.dfr", "Target has a friend in the cube <b>+1</b>")}${hfdChk("ml.dinj", "Attacker is Injured <b>+1</b>")}${hfdChk("tg.imp", "Imposing <b>+1</b>")}</div>
    ${S.dfr ? hfdStep("tg.horde", 0, 3, "Horde: other friends with Horde") : ""}${hfdStep("tg.cd", 0, 8, "Dice Symbols the target spends")}
    ${hfdDmgHtml("ml")}
    ${hfdLine(X)}<p class="hint" style="margin:0 0 10px">${hfdHsTxt(8)}</p>${hfdEst(["ml", "tg"])}
    <button class="rollbtn wide" data-hfdroll="melee">Fight: ${X.A.n} against ${X.D.n} dice</button>${hfdRead("actions and damage", "Assault and Damage")}`;
  }
  if (v === "blast") {
    const B = hfd.bl, nm = B.k === "frag" ? "Frag" : "Implosion";
    return `${hfdModelSel("bl", "Model")}${hfdWepSel("bl")}
    <h3 class="hfd-h">1. Land it</h3>${hfdPick("bl.ra", "Ranged value", HFD_STAT)}
    <p class="hint" style="margin:0 0 10px">3 dice, 1 success lands it. No modifiers or re-rolls, but Headshots count. A miss Scatters.</p>
    <button class="rollbtn wide" data-hfdroll="throw">Roll 3 dice to land it</button>
    <h3 class="hfd-h">2. The blast</h3>${hfdPick("bl.k", "Type", ["frag", "impl"], x => x === "frag" ? "Frag" : "Implosion")}
    ${hfdStep("bl.n", 1, 10, nm + " dice")}${hfdPick("bl.c", "Models in the cube", [1, 2, 3, 4], x => x)}
    ${Array.from({length: B.c}, (_, i) => hfdPick("bl.sv." + i, `Model ${i + 1} Survive`, HFD_STAT)).join("")}
    ${hfdEst(["bl"])}<p class="hint" style="margin:0 0 10px">One ${nm} roll on <b>4+</b>, and every model, friend and foe, rolls 3 Survive dice against it.${B.k === "frag" ? " Each survivor is then thrown 1 cube and Pinned." : ""}</p>
    <button class="rollbtn wide" data-hfdroll="blast">Roll ${nm} (${B.n})</button>${hfdRead("keywords", "Frag, Grenade and Implosion")}`;
  }
  if (v === "fall") {
    const F = HFD_FALL[hfd.fl.k], w = hfd.fl.k === "w";
    return `${hfdPick("fl.k", "What happened", ["w", "2", "3", "4"], x => ({w: "Hit a wall", 2: "Fell 2 cubes", 3: "Fell 3", 4: "Fell 4+"}[x]))}
    ${hfdModelSel("tg", "Model")}${hfdPick("tg.sv", "Survive value", HFD_STAT)}${hfdStep("tg.cd", 0, 8, "Dice Symbols it spends")}
    ${hfdStep("tg.es", 0, 9, "Charged Energy Shields")}${hfdStep("tg.ar", 0, 6, "Armour")}${hfdStep("tg.hp", 1, 9, "Health left")}
    <p class="hint" style="margin:0 0 10px">${w ? "The wall" : "Gravity"} rolls <b>${F[1]} dice</b> on <b>4+</b>, the model <b>${hfd.tg.sv ? 3 + hfd.tg.cd : 0}</b> Survive dice. A fall of 1 cube needs no roll. Flight and Jump Pack models take no harm from a fall.</p>${hfdEst(["tg"])}
    <button class="rollbtn wide" data-hfdroll="fall">Roll ${F[0].toLowerCase()}</button>${hfdRead("additional rules", "Falling and Walls")}`;
  }
  if (v === "scatter") return `${hfdGrid(hfd.res && hfd.res.v === "scatter" ? hfd.res.d || 0 : 0)}
    <p class="hint" style="margin:0 0 10px">Agree first which way is up. One die, no Headshots. A solid wall or the board edge keeps it in its cube, except for Explosive weapons.</p>
    <button class="rollbtn wide" data-hfdroll="scatter">Roll Scatter (D8)</button>
    <button class="tbtn wide" data-hfdroll="floor" style="margin-top:10px">Half-width floor: 5+ lands on it</button>${hfdRead("additional rules", "Scatter")}`;
  if (v === "recon") return `<p class="hint" style="margin:0 0 10px">Both players roll <b>5 dice</b> on <b>5+</b>, again if tied. The winner then rolls 1 effect for each success they won by, up to 2, and the loser rolls 1.</p>
    <button class="rollbtn wide" data-hfdroll="recon">Roll the Recon test</button>${hfdRead("advanced rules", "Recon")}`;
  if (v === "setup") return `<div class="ar-tab sm">${HFD_SCN.map((n, i) => `<div><b>${i * 2 + 1}-${i * 2 + 2}</b><span>${n}</span></div>`).join("")}</div>
    <button class="rollbtn wide" data-hfdroll="scn">Roll scenario (D8)</button>
    <div class="ar-qgrid" style="margin-top:10px">
      <button class="tbtn" data-hfdroll="first"><b>Who starts</b><small>Highest D8</small></button>
      <button class="tbtn" data-hfdroll="items8"><b>8 Items</b><small>2D8 for each cube</small></button>
      <button class="tbtn" data-hfdroll="item"><b>1 Item</b><small>New one each Round</small></button>
      <button class="tbtn" data-hfdroll="drop"><b>Weapon Drop</b><small>Which marker</small></button></div>
    <p class="hint" style="margin:10px 0 0">Item cubes are given as column then row. Roll again for a cube in either deployment zone. Roll the Weapon Drop again if that marker already has a weapon, unless all four do.</p>${hfdRead("scenario setup and items", "Setup")}`;
  if (v === "cmd") return hfdCmdPanel();
  const T = hfd.ts;
  return `${hfdStep("ts.n", 1, 30, "Dice")}${hfdPick("ts.need", "Success on", [2, 3, 4, 5, 6, 7, 8])}
    ${hfdPick("ts.hs", "Headshots", [8, 7, 9], x => ({8: "8", 7: "7 and 8", 9: "None"}[x]))}${hfdStep("ts.rr", 0, 10, "Re-roll misses")}
    <div class="ar-cks">${hfdChk("ts.vs", "Opposed test (X): the other player rolls too")}</div>
    ${T.vs ? hfdStep("ts.vn", 1, 30, "Opponent's dice") + hfdPick("ts.vneed", "Opponent's success on", [2, 3, 4, 5, 6, 7, 8]) : hfdStep("ts.x", 1, 8, "Successes needed")}
    <button class="rollbtn wide" data-hfdroll="test">Roll ${T.n}${T.vs ? " against " + T.vn : ""} dice</button>
    <h3 class="hfd-h">Common tests</h3><div class="ar-qgrid"><button class="tbtn" data-hfdpre="seed"><b>Power Seed</b><small>Throw: 3 dice, 2 needed</small></button><button class="tbtn" data-hfdpre="heat"><b>Continuous Fire</b><small>Survive: 3 dice, 2 needed</small></button><button class="tbtn" data-hfdroll="one"><b>D8</b><small>One plain die</small></button></div>
    ${hfdRead("introduction", "Dice test")}`;
}

function hfdTac() { const l = hfdList(); return l ? l.units.reduce((a, e) => { const s = fpUStat(e.u); return a + fpNum({R: String(s[7]).split(",").map(x => x.trim())}, "Tactician"); }, 0) : 0; }
const hfdT = () => hfd.cm.t == null ? hfdTac() : hfd.cm.t;
const hfdCmdFresh = () => Math.max(0, 2 + hfdT() - (hfd.cm.phase === "keep" ? hfd.cm.sel.length : 0));
function hfdCmdPanel() {
  const C = hfd.cm, t = hfdT(), l = hfdList(), n = hfdCmdFresh(), rr = C.phase === "reroll", kp = C.phase === "keep", left = C.rolled.filter(x => !x.sp).length;
  let h = `<div class="drow"><span class="hint">Tactician total</span><span class="stepper"><button data-hfdtac="-1" aria-label="Tactician down">−</button><b style="min-width:30px;text-align:center">${t}</b><button data-hfdtac="1" aria-label="Tactician up">+</button></span>${C.t != null ? `<button class="tbtn" data-hfdtac="auto">Use my Fireteam</button>` : ""}</div>
    <p class="hint" style="margin:0 0 10px">2 dice + Tactician${C.t == null && l ? ` from ${esc(l.name)}` : ""}. Only count Tacticians that are on the board, not ones waiting to respawn.</p>`;
  if (!C.phase) return h + `<button class="rollbtn wide" data-hfdroll="cmd">Roll ${n} Command Dice</button>` + hfdFacesHtml();
  h += `<h3 class="hfd-h">${rr ? "Re-roll" : kp ? "Next Round" : "This Round's dice"}</h3><p class="hint" style="margin:0 0 8px">${rr ? `Tap up to ${t} dice to re-roll, all together, once.` : kp ? t ? `Tap up to ${t} unspent dice to keep. The rest are lost.` : "Unspent dice are lost." : "Tap a die when you spend it."}</p>
    <div class="dzrow">${C.rolled.map((x, i) => kp && x.sp ? "" : `<button class="dzt hfd-t ${(rr || kp) && C.sel.includes(i) ? "sel" : ""} ${x.sp ? "sp" : ""} ${x.rr ? "rr" : ""}" data-hfdt="${i}" aria-pressed="${(rr || kp) ? C.sel.includes(i) : !!x.sp}"><i class="hfd-die">${pcHfSym(x.f)}</i><small>${esc(FP_FACE[x.f][1])}</small></button>`).join("") || "<span class=\"hint\">No dice.</span>"}</div>`;
  if (rr) h += `<button class="rollbtn wide" data-hfdroll="cmdre" style="margin-top:12px" ${C.sel.length ? "" : "disabled"}>Re-roll ${C.sel.length || ""} selected</button><button class="tbtn wide" data-hfdcm="spend" style="margin-top:8px">Keep all</button>`;
  else if (kp) h += `<button class="rollbtn wide" data-hfdroll="cmd" style="margin-top:12px">${C.sel.length ? `Keep ${C.sel.length}, roll ${n}` : `Roll ${n} Command Dice`}</button><button class="tbtn wide" data-hfdcm="spend" style="margin-top:8px">Back to this Round</button>`;
  else h += `<button class="rollbtn wide" data-hfdcm="keep" style="margin-top:12px">Next Round${left ? ` (${left} unspent)` : ""}</button>`;
  return h + hfdFacesHtml([...new Set(C.rolled.map(x => x.f))]);
}
function hfdFacesHtml(on) {
  const l = hfdList(), od = l && l.units.length ? FP_ORD[fpOrder0(l)] : null;
  return `<div class="dzrules">${FP_CF.map(f => `<details><summary><i class="hfd-die sm${on && !on.includes(f) ? " off" : ""}">${pcHfSym(f)}</i><b>${esc(FP_FACE[f][1])}</b></summary><p>${esc(HFD_FT[f])}${f === "O" && od ? ` <b>${esc(od[0])}</b>: ${esc(od[1])}` : ""}</p></details>`).join("")}</div>
    <p class="hint">A model may use only one of Advance, Shoot and Assault in its activation.</p>${hfdRead("rounds and command dice", "Command Dice")}`;
}
function hfdGrid(on) {
  const at = [1, 2, 3, 8, 0, 4, 7, 6, 5];
  return `<div class="hfd-grid" role="img" aria-label="${on ? `Rolled ${on}: ${HFD_DIRN[on]}` : "Scatter directions 1 to 8, clockwise from the top left"}">${at.map(v => `<span class="${v && v === on ? "on" : ""}">${v || "✛"}</span>`).join("")}</div>`;
}

function renderHfDice() {
  const v = HFD_MENU.some(x => x[0] === dview) ? dview : "menu";
  dview = v;
  let h = "";
  if (v === "menu") {
    h += `<div class="dsec"><div class="dmenu ar5 hfd-m">${HFD_MENU.map(([k, b, s, ic]) => `<button class="dbig" data-view="${k}">${HFD_ICO[ic] || (ic === "scn" ? ICON_SCN : pcHfSym(ic))}<b>${esc(b)}</b><small>${s}</small></button>`).join("")}</div>
    <div class="drow" style="margin:12px 0 0;gap:16px"><label class="ct" style="color:var(--text)"><input type="checkbox" id="d3d" ${dice.anim3d ? "checked" : ""}> 3D dice</label><label class="ct" style="color:var(--text)"><input type="checkbox" id="dsnd" ${dice.sound ? "checked" : ""}> Sound</label></div></div>`;
  } else {
    h += `<div class="dsec dback"><button class="ibtn" data-view="menu">‹ Back</button><h3 style="margin:0">${esc(HFD_MENU.find(x => x[0] === v)[1])}</h3></div><div class="dsec ar-p hfd-p">${hfdPanel(v)}</div>`;
    if (hfd.res && hfd.res.v === v && hfd.res.h) h += `<div class="dsec ar-res"><h3>Result</h3>${hfd.res.h}</div>`;
  }
  $("#diceBody").innerHTML = h + logHtml();
}

const hfdDie = (v, who, ok) => ({kind: "d8", v, who, ok});
const hfdWave = (label, vals, who, need, res) => ({label, who, res, dice: vals.slice().sort((a, b) => b - a).map(v => hfdDie(v, who, need == null ? undefined : v >= need))});
function hfdBuild(S) {
  return {good: S.good, sum: S.sum, waves: S.waves.map(w => ({label: w.label, who: w.who, res: w.res, dice: w.dice.map(x => x.kind === "hfc" ? {kind: "hfc", face: FP_CF.indexOf(x.v), v: x.v, hit: false, dim: false, col: SK_DCOL[x.who || 0]} : {kind: "d8", face: R3.geo.d8vals.indexOf(x.v), v: x.v, hit: !!x.ok, dim: x.ok === false, col: SK_DCOL[x.who || 0]})}))};
}
function hfdFinish(v, title, total, waves, big, small, good, list, o) {
  const W = waves.filter(w => w.dice.length), all = W.flatMap(w => w.dice), names = o && o.names || ["Attacker", "Target"];
  if (W.length === 1) W[0].res = "";
  hfd.res = Object.assign({v, h: `<div class="ar-big ${good === true ? "ok" : good === false ? "no" : ""}"><b>${big}</b><small>${small}</small></div>${list && list.length ? `<ul class="ar-ul">${list.map(x => `<li>${x}</li>`).join("")}</ul>` : ""}`}, o && o.keep);
  hfd.spec = {waves: W, good: good !== false, sum: `<b>${big}</b><small>${small}</small>`};
  dlog.unshift({id: uidGen(), t: Date.now(), kind: "hf", title, total, arc: all.slice(0, 40).map(x => ({v: x.v, y: x.kind === "hfc" ? 1 : 0, h: x.ok ? 1 : 0, m: x.ok === false ? 1 : 0, c: SK_DCOL[x.who || 0][0], f: "#ffffff"}))});
  dlog = dlog.slice(0, 60); saveLog();
  hfdSave(); renderDice();
  const again = hfd.last;
  if (W.length) play3D("sk", {theme: "hf", names, again: o && o.once ? null : () => hfdDo(again), build: () => hfdBuild(hfd.spec)});
}
function hfdPool(lab, S, who, waves) {
  const r = fpRollSet(S, d), s = n => `${n} <small>${n === 1 ? "success" : "successes"}</small>`, c = L => L.filter(v => v >= S.need).length;
  if (S.n) waves.push(hfdWave(`${lab}: ${arPl(S.n, "die", "dice")}, ${S.need}+`, r.base, who, S.need, s(c(r.base))));
  if (r.re.length) waves.push(hfdWave(`${lab}: re-roll ${r.re.length}, ${S.need}+`, r.re, who, S.need, s(c(r.re))));
  if (r.heads.length) waves.push(hfdWave(`${lab}: ${arPl(r.heads.length, "extra die", "extra dice")} from Headshots, ${S.need}+`, r.heads, who, S.need, s(c(r.heads))));
  return r;
}
const hfdPoolTxt = (nm, r, n) => `${nm}: <b>${arPl(r.s, "success", "successes")}</b>${n ? ` from ${arPl(n, "die", "dice")}` : ", no dice to roll"}${r.re.length ? `, ${r.re.length} re-rolled` : ""}${r.heads.length ? `, ${r.heads.length} extra from Headshots` : ""}`;
function hfdWounds(hits, W, T) {
  const L = [];
  let es = T.es, h = hits;
  if (h && W.esd && es) { const k = Math.min(W.esd, es); es -= k; L.push(`ESD depletes ${arPl(k, "shield")}`); }
  const s = Math.min(es, h); es -= s; h -= s;
  if (s) L.push(`Shields stop ${s}`);
  const b = Math.min(Math.max(0, T.ar - W.ap), h); h -= b;
  if (b) L.push(`Armour stops ${b}${W.ap ? ` (${T.ar}, less AP ${W.ap})` : ""}`);
  if (h && W.leth) { h += W.leth; L.push(`Lethal adds ${W.leth}`); }
  return {w: h, kill: h >= T.hp, es, L};
}
const hfdWTxt = R => R.kill ? "killed" : R.w ? arPl(R.w, "wound") : "no wounds";
function hfdOpp(k) {
  const sh = k === "shoot", X = sh ? hfdShot() : hfdFight(), S = sh ? hfd.sh : hfd.ml, T = hfd.tg, waves = [], list = [];
  const a = hfdPool(sh ? X.bl ? "Blaze Away" : S.lunge ? "Lunge, Fight test" : "Ranged test" : "Fight test", X.A, 0, waves), b = hfdPool("Survive test", X.D, 1, waves), hits = Math.max(0, a.s - b.s);
  list.push(hfdPoolTxt("Attacker", a, X.A.n), hfdPoolTxt("Target", b, X.D.n));
  let big, small, tot;
  if (X.bl) {
    big = hits ? "Pinned" : "No effect"; tot = big;
    small = hits ? `${a.s} against ${b.s}. The target is Pinned and loses 1 Energy Shield if it has one` : `${a.s} against ${b.s}. A tie or better keeps the target safe`;
  } else {
    const R = hfdWounds(hits, {ap: S.ap, esd: S.esd, leth: S.leth + (sh && S.ammo && !S.lunge ? 1 : 0)}, T);
    big = arPl(hits, "Hit"); tot = `${arPl(hits, "hit")}${hits ? ", " + hfdWTxt(R) : ""}`;
    small = `${a.s} against ${b.s}${hits ? `: ${hfdWTxt(R)}` : ". A tie or better means no Hits"}`;
    if (hits) list.push(`${R.L.length ? R.L.join(", ") + ". " : ""}<b>${R.w ? arPl(R.w, "wound") : "No wounds"}</b>${R.kill ? ", enough to kill it" : `, ${T.hp - R.w} Health and ${arPl(R.es, "shield")} left`}`);
    if (hits && S.kn && !R.kill) list.push(`Knockback: push the target 1 cube ${sh ? "directly away" : "to any neighbouring cube on the same level"}`);
    if (sh && S.supp) list.push("Suppression: every model in the target's cube is Pinned, whatever the result");
    if (sh && S.blast) list.push("Blast: every model in the cubes next to it loses 1 Energy Shield first");
  }
  if (sh && S.cont) {
    const c = hfdPool("Continuous Fire, shooter's Survive test", hfdSpecOf([["", 3]], S.sv, 8, 0), 0, waves);
    list.push(`Continuous Fire: ${arPl(c.s, "success", "successes")}, 2 needed. ${c.s >= 2 ? "The weapon holds" : "<b>The shooter takes 1 wound</b>, past shields and Armour"}`);
  }
  const nm = S.w || (sh ? X.bl ? "Blaze Away" : "Shoot" : "Assault");
  hfdFinish(k, `${nm} · ${X.A.n} dice ${X.A.need > 8 ? "" : X.A.need + "+"} vs ${X.D.n}`, tot, waves, big, small, hits > 0, list);
}
function hfdScat(waves, lab, who, sfx) { const r = d(8); waves.push(hfdWave(lab, [r], who, null, `${r} <small>${HFD_DIRN[r]}</small>`)); return r; }
function hfdDo(k) {
  hfd.last = k;
  const waves = [];
  if (k === "shoot" || k === "melee") { hfdOpp(k); return; }
  if (k === "throw") {
    const B = hfd.bl, r = hfdPool("Land it, 1 success needed", hfdSpecOf([["", 3]], B.ra, 8, 0), 0, waves), ok = r.s > 0, list = [hfdPoolTxt("Ranged test", r, B.ra ? 3 : 0)];
    let dir = 0;
    if (!ok) { dir = hfdScat(waves, "Scatter direction", 0); list.push(`Scatters to <b>${dir}</b>, ${HFD_DIRN[dir]}. A Grenade bounces back off a wall or the board edge and stays. An Explosive shot off the board misses.`); }
    if (ok && r.s > 1 && B.stick) list.push("Sticky: strip all Energy Shields from 1 model you can see in the cube");
    if (B.blast) list.push("Blast: every model in the cubes next to the explosion loses 1 Energy Shield first");
    hfdFinish("blast", `${B.w || "Grenade"} · 3 dice ${B.ra ? B.ra + "+" : ""}`, ok ? "On target" : `Scatter ${dir}`, waves, ok ? "On target" : "Scatters", ok ? "It lands in the target cube. Now roll the blast" : `Direction ${dir}, ${HFD_DIRN[dir]}. Then roll the blast there`, ok, list);
    return;
  }
  if (k === "blast") {
    const B = hfd.bl, nm = B.k === "frag" ? "Frag" : "Implosion", a = hfdPool(`${nm} (${B.n})`, {n: B.n, need: 4, hs: 8, rr: 0}, 0, waves), out = [];
    for (let i = 0; i < B.c; i++) { const b = hfdPool(`Model ${i + 1} Survive test`, hfdSpecOf([["", 3]], B.sv[i], 8, 0), 1, waves); out.push({s: b.s, h: Math.max(0, a.s - b.s)}); }
    if (B.k === "frag") out.forEach((x, i) => { x.dir = hfdScat(waves, `Model ${i + 1} is thrown: direction`, 1); });
    const list = [hfdPoolTxt(nm, a, B.n)].concat(out.map((x, i) => `Model ${i + 1}: ${arPl(x.s, "success", "successes")}, <b>${arPl(x.h, "Hit")}</b>${x.dir ? `. If it survives: thrown to ${x.dir} (${HFD_DIRN[x.dir]}) and Pinned` : ""}`));
    list.push(`Then resolve Hits against shields and Armour${B.ap ? `, AP ${B.ap}` : ""}${B.esd ? `, ESD (${B.esd})` : ""}${B.leth ? `, Lethal (${B.leth})` : ""}`);
    const hs = out.map(x => x.h), any = hs.some(x => x);
    hfdFinish("blast", `${nm} (${B.n}) · ${arPl(B.c, "model")}`, hs.join(" / ") + " hits", waves, hs.length > 1 ? `${hs.join(" / ")} Hits` : arPl(hs[0], "Hit"), `${arPl(a.s, "blast success", "blast successes")}${hs.length > 1 ? ". Hits listed model by model" : ""}`, any, list, {names: ["Blast", "Model"]});
    return;
  }
  if (k === "fall") {
    const F = HFD_FALL[hfd.fl.k], w = hfd.fl.k === "w", T = hfd.tg, a = hfdPool(w ? "The wall" : "Gravity", {n: F[1], need: 4, hs: 8, rr: 0}, 0, waves), X = hfdSpecOf([["", 3], ["", T.cd]], T.sv, 8, 0), b = hfdPool("Survive test", X, 1, waves), hits = Math.max(0, a.s - b.s), R = hfdWounds(hits, {ap: 0, esd: 0, leth: 0}, T);
    const list = [hfdPoolTxt(w ? "Wall" : "Gravity", a, F[1]), hfdPoolTxt("Model", b, X.n)];
    if (hits) list.push(`${R.L.length ? R.L.join(", ") + ". " : ""}<b>${R.w ? arPl(R.w, "wound") : "No wounds"}</b>${R.kill ? ", enough to kill it" : ""}`);
    list.push(hits || !w ? "The model is Pinned" : "The model stays in its cube, not Pinned");
    hfdFinish("fall", F[0], hits ? `${arPl(hits, "hit")}, ${hfdWTxt(R)}` : w ? "No effect" : "Pinned", waves, hits ? arPl(hits, "Hit") : w ? "No effect" : "Pinned, unhurt", `${a.s} against ${b.s}${hits ? `: ${hfdWTxt(R)}, and Pinned` : ""}`, !hits, list, {names: [w ? "Wall" : "Gravity", "Model"]});
    return;
  }
  if (k === "scatter") {
    const r = hfdScat(waves, "Scatter direction", 0);
    hfdFinish("scatter", "Scatter", `${r}, ${HFD_DIRN[r]}`, waves, `${r}`, `Moves 1 cube ${HFD_DIRN[r]}, on the same level`, undefined, null, {names: ["", ""], keep: {d: r}});
    return;
  }
  if (k === "floor") {
    const r = d(8), ok = r >= 5;
    waves.push(hfdWave("Half-width floor: 5+ lands on it", [r], 0, 5, ok ? "Lands" : "Falls"));
    hfdFinish("scatter", "Half-width floor", `${r}, ${ok ? "lands" : "falls"}`, waves, ok ? "Lands on it" : "Keeps falling", `Rolled ${r}, 5+ needed`, ok, null, {names: ["", ""]});
    return;
  }
  if (k === "recon") {
    let a, b, i = 0;
    do { const t = i++ ? "Tied, roll again" : "Recon test"; a = hfdPool(`${t}, you`, {n: 5, need: 5, hs: 8, rr: 0}, 0, waves).s; b = hfdPool(`${t}, opponent`, {n: 5, need: 5, hs: 8, rr: 0}, 1, waves).s; } while (a === b);
    const w = a > b ? 0 : 1, n = Math.min(2, Math.abs(a - b)), E = [], nm = ["You", "Opponent"];
    while (E.length < n) { const r = d(8); if (!E.includes(r)) E.push(r); }
    const l = d(8);
    waves.push(hfdWave(`Winner's Recon effects: ${n}`, E, w, null, E.join(" and ")), hfdWave("Loser's Recon effect", [l], 1 - w, null, String(l)));
    hfdFinish("recon", "Recon test", `${w ? "Opponent wins" : "You win"} ${a}-${b}`, waves, w ? "Opponent wins" : "You win", `${a} against ${b}. The winner decides who starts`, !w, E.map(e => `<b>${nm[w]}, ${e}:</b> ${HFD_WIN[e]}`).concat(`<b>${nm[1 - w]}, ${l}:</b> ${HFD_LOSE[Math.ceil(l / 2) - 1]}`, "Carry the effects out after deployment, winner first."), {names: nm});
    return;
  }
  if (k === "scn") {
    const r = d(8), n = HFD_SCN[Math.ceil(r / 2) - 1];
    waves.push(hfdWave("Scenario", [r], 0, null, n));
    hfdFinish("setup", "Scenario", n, waves, n, `Rolled ${r}. <a href="#" data-openrules="scenarios">Open the Scenarios</a>`, undefined, null, {names: ["", ""]});
    hfd.spec.sum = `<b>${n}</b><small>Rolled ${r}</small>`;
    return;
  }
  if (k === "first") {
    let a, b, i = 0;
    do { a = d(8); b = d(8); const t = i++ ? "Tied, roll again" : "Who starts"; waves.push(hfdWave(`${t}: you`, [a], 0, null, String(a)), hfdWave(`${t}: opponent`, [b], 1, null, String(b))); } while (a === b);
    hfdFinish("setup", "Who starts", `${a > b ? "You" : "Opponent"} · ${a}-${b}`, waves, a > b ? "You start" : "Opponent starts", `${a} against ${b}. The starting player picks a zone, deploys first and takes the first Turn`, a > b, null, {names: ["You", "Opponent"]});
    return;
  }
  if (k === "item" || k === "items8") {
    const L = [];
    for (let i = 0; i < (k === "item" ? 1 : 8); i++) { const a = d(8), b = d(8); L.push(`${a}, ${b}`); waves.push({label: `Item ${i + 1}: column, then row`, who: 0, res: `Column ${a}, row ${b}`, dice: [hfdDie(a, 0), hfdDie(b, 0)]}); }
    hfdFinish("setup", k === "item" ? "Item cube" : "8 Item cubes", k === "item" ? L[0] : "Column, row", waves, k === "item" ? `Column ${L[0].replace(", ", ", row ")}` : "8 Items placed", "Place face down, on the top level if there is a building. Roll again for a cube in a deployment zone", undefined, k === "item" ? null : L.map((x, i) => `Item ${i + 1}: column <b>${x.replace(", ", "</b>, row <b>")}</b>`), {names: ["", ""]});
    return;
  }
  if (k === "drop") {
    const r = d(8), m = Math.ceil(r / 2) * 2;
    waves.push(hfdWave("Weapon Drop marker", [r], 0, null, `Marker ${m - 1}-${m}`));
    hfdFinish("setup", "Weapon Drop", `Marker ${m - 1}-${m}`, waves, `Marker ${m - 1}-${m}`, `Rolled ${r}. Put the new weapon there face up. If it is full, roll again unless all four are full`, undefined, null, {names: ["", ""]});
    return;
  }
  if (k === "one") {
    const r = d(8);
    waves.push(hfdWave("One D8", [r], 0, null, String(r)));
    hfdFinish("test", "D8", String(r), waves, String(r), "One plain die, no Headshots", undefined, null, {names: ["", ""]});
    return;
  }
  if (k === "test") {
    const T = hfd.ts, a = hfdPool("Test", {n: T.n, need: T.need, hs: T.hs, rr: T.rr}, 0, waves);
    if (T.vs) {
      const b = hfdPool("Opponent", {n: T.vn, need: T.vneed, hs: 8, rr: 0}, 1, waves), x = a.s - b.s;
      hfdFinish("test", `${T.n} dice ${T.need}+ vs ${T.vn} dice ${T.vneed}+`, `${a.s} against ${b.s}`, waves, x > 0 ? "You win" : x ? "Opponent wins" : "Tie", `${a.s} against ${b.s}${x ? `, by ${Math.abs(x)}` : ""}`, x > 0, [hfdPoolTxt("You", a, T.n), hfdPoolTxt("Opponent", b, T.vn)], {names: ["You", "Opponent"]});
    } else hfdFinish("test", `${T.n} dice ${T.need}+ (${T.x})`, `${arPl(a.s, "success", "successes")}`, waves, a.s >= T.x ? "Passed" : "Failed", `${arPl(a.s, "success", "successes")}, ${T.x} needed`, a.s >= T.x, [hfdPoolTxt("Test", a, T.n)], {names: ["", ""]});
    return;
  }
  const C = hfd.cm, roll = () => FP_CF[d(6) - 1], cw = (lab, L) => ({label: lab, who: 0, res: esc(L.map(f => FP_FACE[f][1]).join(", ")), dice: L.map(f => ({kind: "hfc", v: f, who: 0}))}), done = (t, w) => hfdFinish("cmd", t, arPl(C.rolled.length, "die", "dice"), w, arPl(C.rolled.length, "Command Die", "Command Dice"), esc([...new Set(C.rolled.map(x => x.f))].map(f => `${C.rolled.filter(x => x.f === f).length} × ${FP_FACE[f][1]}`).join(", ")), undefined, null, {names: ["", ""], once: 1});
  if (k === "cmd") {
    const kept = C.phase === "keep" ? C.sel.map(i => ({f: C.rolled[i].f})) : [], n = hfdCmdFresh(), F = Array.from({length: n}, roll);
    C.rolled = kept.concat(F.map(f => ({f}))); C.sel = []; C.phase = hfdT() && C.rolled.length ? "reroll" : "spend";
    done(kept.length ? `Command Dice, ${kept.length} kept` : "Command Dice", [cw("Command Dice", F)]);
  } else if (k === "cmdre" && C.phase === "reroll" && C.sel.length) {
    const F = C.sel.map(i => { const f = roll(); C.rolled[i] = {f, rr: 1}; return f; });
    C.sel = []; C.phase = "spend";
    done(`Command Dice, ${F.length} re-rolled`, [cw(`Tactician re-roll: ${arPl(F.length, "die", "dice")}`, F)]);
  }
}
function hfDiceClick(e) {
  const b = e.target.closest("[data-hfdroll],[data-hfdstep],[data-hfdset],[data-hfdpre],[data-hfdtac],[data-hfdt],[data-hfdcm]");
  if (!b) return false;
  const x = b.dataset, C = hfd.cm;
  if (x.hfdroll) { if (!b.disabled) hfdDo(x.hfdroll); return true; }
  if (x.hfdstep) hfdPut(x.hfdstep, Math.max(+x.lo, Math.min(+x.hi, hfdGet(x.hfdstep) + +x.d)));
  else if (x.hfdset) hfdPut(x.hfdset, isNaN(+x.v) || x.hfdset === "fl.k" ? x.v : +x.v);
  else if (x.hfdpre) { Object.assign(hfd.ts, {n: 3, x: 2, hs: 8, rr: 0, vs: false, need: (x.hfdpre === "seed" ? hfd.sh.ra : hfd.sh.sv) || 4}); toast(`Set to 3 dice, 2 successes needed. Check the ${x.hfdpre === "seed" ? "Ranged" : "Survive"} value`); }
  else if (x.hfdtac) { C.t = x.hfdtac === "auto" ? null : Math.max(0, Math.min(8, hfdT() + +x.hfdtac)); if (C.sel.length > hfdT()) C.sel = []; }
  else if (x.hfdcm) { C.phase = x.hfdcm; C.sel = []; }
  else {
    const i = +x.hfdt;
    if (C.phase === "spend") C.rolled[i].sp = C.rolled[i].sp ? 0 : 1;
    else if (C.sel.includes(i)) C.sel = C.sel.filter(q => q !== i);
    else if (C.sel.length < hfdT()) C.sel.push(i);
    else toast(`Tactician (${hfdT()}): ${arPl(hfdT(), "die", "dice")} at most`);
  }
  hfdSave(); renderDice();
  return true;
}
function hfDiceChange(e) {
  const x = e.target.dataset;
  if (x.hfdchk) hfdPut(x.hfdchk, e.target.checked);
  else if (x.hfdmodel) hfdLoad(x.hfdmodel, e.target.value);
  else if (x.hfdwep) hfdLoadWep(x.hfdwep, e.target.value);
  else return false;
  hfdSave(); renderDice();
  return true;
}
