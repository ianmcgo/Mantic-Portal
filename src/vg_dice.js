const VGD_LS = "ewp_vg_dice_v1";
const VGD_ICO = {
  power: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${VG_SWORD}" fill="currentColor"/></svg>`,
  shoot: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 4c16 8 24 24 24 40M12 4l24 40" fill="none" stroke="currentColor" stroke-width="3"/><path d="M4 34 40 12M32 11l9 0-3 8" fill="none" stroke="currentColor" stroke-width="3"/></svg>`,
  melee: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 40 38 8M40 40 10 8M5 32l11 11M43 32 32 43" stroke="currentColor" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>`,
  armour: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4 41 10v14c0 10-7 16-17 20C14 40 7 34 7 24V10Z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>`,
  nerve: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 42S6 31 6 18a9 9 0 0 1 18-3 9 9 0 0 1 18 3c0 13-18 24-18 24Z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>`,
  check: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4 42 25 24 44 6 25Z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="m16 25 6 6 11-12" fill="none" stroke="currentColor" stroke-width="3"/></svg>`,
  fall: HFD_ICO.fall
};
const VGD_MENU = [["power", "Power Dice", "Roll, re-roll and spend"], ["shoot", "Ranged", "Shots and spells, with Armour"], ["melee", "Melee", "Attacks, with Armour"], ["armour", "Armour", "Any number of hits"], ["nerve", "Nerve", "Down, out or Fallback"], ["check", "Checks", "Heal, Headstrong, Steady"], ["fall", "Falls & Jumps", "Drops and gaps"], ["setup", "Setup", "Sides, first Turn, Round 6"], ["any", "Any D8s", "Your own pool"]];
let vgd = {
  sh: {m: "", w: 0, d: 2, ra: 5, p: 0, mark: false, clr: true, high: false, quick: false, rear: false, pow: 0, x: 0, pound: false, b: false, px: 0},
  ml: {m: "", d: 2, me: 5, cs: 0, vic: false, chg: true, out: false, swarm: false, spear: false, cav: false, rear: false, sneaky: false, pow: 0, x: 0, pound: false},
  tg: {m: "", ar: 5, ne: 5, wn: 2, wleft: 2, kind: "w", brace: false, kd: false, stealth: false, dodge: false, parry: false, shield: false, obst: false, pow: 0, rr: false, x: 0},
  ar: {n: 2, k: "none", kn: 1}, nv: {k: "zero", over: 0},
  pw: {R: 3, W: 0, B: 0, auto: true, rolled: [], phase: "", sel: [], cmd: 1, left: 0},
  ck: {rg: 6, big: false}, fa: {dist: 6, h: 2, sp: 5, rr: false}, an: {n: 4, need: 5, ex: true, rr1: false},
  res: null, spec: null, last: null
};
try { const sv = JSON.parse(store(true, VGD_LS) || "null"); if (sv) Object.keys(vgd).forEach(k => { if (sv[k]) Object.assign(vgd[k] || {}, sv[k]); }); } catch (e) {}
const vgdSave = () => store(false, VGD_LS, JSON.stringify(Object.assign({}, vgd, {res: null, spec: null, last: null})));
const vgdGet = key => key.split(".").reduce((o, k) => o[k], vgd);
function vgdPut(key, v) { const p = key.split("."), l = p.pop(); p.reduce((o, k) => o[k], vgd)[l] = v; }
const vgdStep = (key, lo, hi, lab, fmt) => `<div class="drow"><span class="hint">${lab}</span><span class="stepper"><button data-vgdstep="${key}" data-d="-1" data-lo="${lo}" data-hi="${hi}" aria-label="${esc(lab)} down">−</button><b style="min-width:30px;text-align:center">${fmt ? fmt(vgdGet(key)) : vgdGet(key)}</b><button data-vgdstep="${key}" data-d="1" data-lo="${lo}" data-hi="${hi}" aria-label="${esc(lab)} up">+</button></span></div>`;
const vgdChk = (key, lab) => `<label class="ct ar-ck"><input type="checkbox" data-vgdchk="${key}" ${vgdGet(key) ? "checked" : ""}> <span>${lab}</span></label>`;
const vgdPick = (key, lab, vals, fmt) => `<div class="drow"><span class="hint">${lab}</span>${vals.map(v => `<button class="qn ${vgdGet(key) === v ? "on" : ""}" data-vgdset="${key}" data-v="${v}">${fmt ? fmt(v) : v + "+"}</button>`).join("")}</div>`;
const VGD_ST = [2, 3, 4, 5, 6, 7, 8];
const vgdRead = (ch, t) => `<p class="hint" style="margin:8px 0 0"><a href="#" data-openrules="${ch}">Read the ${t} rules</a></p>`;
const vgdList = () => vgCurList() || vgFind(store(true, VG_CUR)) || vgLists[0] || null;
const vgdKey = m => [m.u, (m.o || []).join("+"), m.gift || ""].join("|");
const vgdProf = k => { if (!k) return null; const [u, o, g] = k.split("|"); return vgProf({u, o: o ? o.split("+") : [], gift: g || ""}); };
const vgdShots = P => P ? P.W.concat(P.S.filter(s => s.d).map(s => Object.assign(vgWep(s.n, s.r, s.d, (s.k || []).slice(), {fx: s.fx, spell: 1, bk: s.bk, b: s.b})))) : [];
function vgdModelSel(k, lab) {
  const l = vgdList(), cur = vgd[k].m, seen = new Set();
  const good = p => k === "tg" || (k === "sh" ? vgdShots(p).length : p.md);
  const opt = (v, n) => { if (seen.has(v) || !good(vgdProf(v))) return ""; seen.add(v); return `<option value="${esc(v)}" ${v === cur ? "selected" : ""}>${esc(n)}</option>`; };
  const mine = l ? l.units.map(m => opt(vgdKey(m), vgModelName(m))).join("") : "";
  return `<div class="drow"><span class="hint">${lab}</span><select data-vgdmodel="${k}" aria-label="${lab}"><option value="">Set the numbers myself</option>${mine ? `<optgroup label="${esc(l.name)}">${mine}</optgroup>` : ""}${VG_FACS.map(f => { const o = vgUnitsOf(f.id).map(u => opt(vgdKey({u: u.id}), u.n)).join(""); return o ? `<optgroup label="${esc(f.n)}">${o}</optgroup>` : ""; }).join("")}</select></div>`;
}
function vgdLoadWep(i) {
  const S = vgd.sh, P = vgdProf(S.m), w = vgdShots(P)[i];
  if (!w) return;
  Object.assign(S, {w: i, d: w.d, p: w.p, mark: !!w.mark, pound: !!w.pound, ra: w.fix || P.ra || 5, b: false, quick: false, px: w.px});
}
function vgdLoad(k, v) {
  const S = vgd[k], P = vgdProf(v);
  S.m = P ? v : "";
  if (!P) return;
  if (k === "sh") vgdLoadWep(0);
  else if (k === "ml") Object.assign(S, {d: P.md, me: P.me, cs: P.cs, vic: P.vic, cav: P.cav, sneaky: P.sneaky, pound: P.pound || P.smash});
  else Object.assign(S, {ar: P.ar, ne: P.ne, wn: P.wn, wleft: P.wn, kind: P.grunt ? "g" : "w", stealth: P.stealth, dodge: P.dodge, parry: P.parry, rr: !!(P.stub || P.insp), kd: false, brace: false, shield: false, x: 0});
}
function vgdShot() {
  const S = vgd.sh, T = vgd.tg, w = vgdShots(vgdProf(S.m))[S.w] || {}, N = [["Weapon", S.d]], M = [], A = [];
  const n = (t, v) => v && N.push([t, v]), m = (t, v) => v && M.push([t, v]), a = (t, v) => v && A.push([t, v]);
  n("Clear", S.clr ? 1 : 0); n("Power", S.pow); n("Other", S.x);
  if (!w.fix) { m("High ground", S.high ? 1 : 0); m("Stealthy", T.stealth || T.shield ? -1 : 0); m("Quick shot with Reload", S.quick ? -1 : 0); }
  const bp = S.b && w.bk ? vgVal(w.bk, "Piercing") : 0;
  a("Piercing", -(S.p + bp)); a("Shot from behind", S.rear || T.kd ? -1 : 0); a("Braced", T.brace && !S.rear && !T.kd ? 1 : 0); a("Shield spell", T.shield ? 1 : 0); a("Other", T.x);
  return {w, N, M, A, n: Math.max(0, vgdSum(N)), need: w.fix ? w.fix : vgNeed(S.ra, vgdSum(M)), rr1: S.mark, parry: T.dodge ? "Dodge" : "", pound: S.pound, px: S.px};
}
const vgdSum = L => L.reduce((a, x) => a + x[1], 0);
function vgdFight() {
  const S = vgd.ml, T = vgd.tg, N = [["Melee", S.d]], M = [], A = [];
  const n = (t, v) => v && N.push([t, v]), m = (t, v) => v && M.push([t, v]), a = (t, v) => v && A.push([t, v]);
  n("Charge", S.chg ? 1 : 0); n("Outnumbering", S.out ? S.swarm ? 2 : 1 : 0); n("Spear", S.spear ? 1 : 0); n("Power", S.pow); n("Other", S.x);
  m("Knocked-down", T.kd ? 1 : 0); m("Cavalry", S.cav ? 1 : 0);
  a("Crushing Strength", -S.cs); a("From behind", S.rear || T.kd ? -1 : 0); a("Braced", T.brace && !S.rear && !T.kd ? 1 : 0); a("Behind an obstacle", T.obst && !S.rear ? 1 : 0); a("Shield spell", T.shield ? 1 : 0); a("Other", T.x);
  return {N, M, A, n: Math.max(0, vgdSum(N)), need: vgNeed(S.me, vgdSum(M)), rr1: S.vic, parry: T.parry ? "Parry" : "", ex7: S.sneaky && (S.rear || T.kd), pound: S.pound};
}
const vgdLine = X => `<p class="hint hfd-sum"><i class="s0">Attack</i><span><b>${arPl(X.n, "die", "dice")}</b>, hits on <b>${X.need}+</b><small>${X.N.concat(X.M.map(([t, v]) => [t + " (to hit)", v])).map(([t, v], i) => `${esc(t)} ${i ? arSg(v) : v}`).join(", ")}</small></span><i class="s1">Armour</i><span>saves on <b>${vgNeed(vgd.tg.ar, vgdSum(X.A))}+</b><small>${X.A.map(([t, v]) => `${esc(t)} ${arSg(v)}`).join(", ") || "No modifiers"}</small></span></p>`;
function vgdTarget(mel) {
  return `<h3 class="hfd-h">Target</h3>${vgdModelSel("tg", "Target")}${vgdPick("tg.ar", "Armour", VGD_ST)}${vgdPick("tg.ne", "Nerve", VGD_ST)}${vgdPick("tg.kind", "Class", ["g", "w", "o"], x => ({g: "Grunt", w: "Not a Grunt", o: "Wagon"}[x]))}${vgdStep("tg.wleft", 1, 12, "Wounds left")}
    <div class="ar-cks">${vgdChk("tg.kd", `Knocked-down${mel ? " <b>+1 to hit</b>" : ""}`)}${vgdChk("tg.brace", "Braced, and hit from the front <b>+1 Ar</b>")}${mel ? vgdChk("tg.obst", "Behind an obstacle <b>+1 Ar</b>") + vgdChk("tg.parry", "Parry: one hit re-rolled") : vgdChk("tg.stealth", "Stealthy <b>−1 to hit</b>") + vgdChk("tg.dodge", "Dodge: one hit re-rolled")}${vgdChk("tg.shield", `Shield spell <b>+1 Ar${mel ? "" : ", −1 to hit"}</b>`)}${vgdChk("tg.rr", "Stubborn or Inspired: re-roll failed Nerve")}</div>
    ${vgdStep("tg.pow", 0, 1, "Power for 1 more Armour die")}${vgdStep("tg.x", -3, 3, "Other Armour modifier", arSg)}`;
}
function vgdPanel(v) {
  if (v === "shoot") {
    const S = vgd.sh, W = vgdShots(vgdProf(S.m)), X = vgdShot(), w = X.w;
    return `${vgdModelSel("sh", "Shooter")}${W.length ? `<div class="drow"><span class="hint">Weapon or spell</span><select data-vgdwep aria-label="Weapon or spell">${W.map((x, i) => `<option value="${i}" ${i === S.w ? "selected" : ""}>${esc(x.n)}${x.spell ? " (spell)" : ""}, ${x.r}"</option>`).join("")}</select></div>` : ""}
      ${vgdStep("sh.d", 1, 12, "Ranged dice")}${vgdPick("sh.ra", w.fix ? "Always hits on" : "Ranged stat", VGD_ST)}${vgdStep("sh.p", 0, 5, "Piercing")}
      <div class="ar-cks">${vgdChk("sh.clr", "Clear line of sight <b>+1 die</b>")}${vgdChk("sh.high", "3 Heights above the target <b>+1 to hit</b>")}${vgdChk("sh.rear", "Wholly from behind <b>Piercing +1</b>")}${vgdChk("sh.quick", "Reload weapon as a short action <b>−1 to hit</b>")}${vgdChk("sh.mark", "Marksman: re-roll 1s")}${vgdChk("sh.pound", "Pound: 3 hits knock down")}${w.bk ? vgdChk("sh.b", `Boosted spell: ${esc(w.bk.join(", "))}`) : ""}</div>
      ${vgdStep("sh.pow", 0, 1, "Power for 1 more die")}${vgdStep("sh.x", -4, 6, "Other dice", arSg)}${vgdTarget(false)}${vgdLine(X)}
      ${w.fx ? `<p class="k4-soon">${esc({kd: "Hammer causes no wounds: any hit knocks the target down.", fat: "Stun causes no wounds: any hit makes the target Fatigued.", push: "Windblast causes no wounds: 3\" push for each hit."}[w.fx])}</p>` : ""}
      <button class="rollbtn wide" data-vgdroll="shoot">Roll ${arPl(X.n, "die", "dice")}, then Armour</button>${vgdRead("fighting", "Ranged Attack")}`;
  }
  if (v === "melee") {
    const X = vgdFight();
    return `${vgdModelSel("ml", "Attacker")}${vgdStep("ml.d", 1, 12, "Melee dice")}${vgdPick("ml.me", "Melee stat", VGD_ST)}${vgdStep("ml.cs", 0, 5, "Crushing Strength")}
      <div class="ar-cks">${vgdChk("ml.chg", "Charge, not hindered <b>+1 die</b>")}${vgdChk("ml.out", `Outnumbering <b>+${vgd.ml.swarm ? 2 : 1}</b>`)}${vgdChk("ml.swarm", "The helping friend has Swarm")}${vgdChk("ml.spear", "Friendly spear within 2\" <b>+1 die</b>")}${vgdChk("ml.cav", "Cavalry against a lower model <b>+1 to hit</b>")}${vgdChk("ml.rear", "From behind <b>CS +1</b>")}${vgdChk("ml.vic", "Vicious: re-roll 1s")}${vgdChk("ml.sneaky", "Sneaky: 7s explode from behind")}${vgdChk("ml.pound", "Pound, or Smash on a charge")}</div>
      ${vgdStep("ml.pow", 0, 1, "Power for 1 more die")}${vgdStep("ml.x", -4, 6, "Other dice", arSg)}${vgdTarget(true)}${vgdLine(X)}
      <button class="rollbtn wide" data-vgdroll="melee">Roll ${arPl(X.n, "die", "dice")}, then Armour</button>${vgdRead("fighting", "Melee")}`;
  }
  if (v === "armour") return `${vgdStep("ar.n", 1, 20, "Hits")}${vgdPick("tg.ar", "Armour", VGD_ST)}${vgdStep("tg.x", -5, 3, "Modifier (Piercing 1 = −1)", arSg)}
    <button class="rollbtn wide" data-vgdroll="armour">Roll ${arPl(vgd.ar.n, "Armour die", "Armour dice")} on ${vgNeed(vgd.tg.ar, vgd.tg.x)}+</button>${vgdRead("fighting", "Armour")}`;
  if (v === "nerve") return `${vgdModelSel("tg", "Model")}${vgdPick("tg.ne", "Nerve", VGD_ST)}${vgdPick("nv.k", "Test", ["zero", "fall", "any"], x => ({zero: "At 0 wounds", fall: "Fallback Check", any: "Other"}[x]))}
    ${vgd.nv.k === "zero" ? vgdStep("nv.over", 0, 8, "Wounds beyond 0") : vgdStep("nv.over", -3, 8, "Penalty")}<div class="ar-cks">${vgdChk("tg.rr", "Stubborn or Inspired: re-roll if it fails")}</div>
    <button class="rollbtn wide" data-vgdroll="nerve">Roll Nerve on ${Math.max(2, Math.min(8, vgd.tg.ne + vgd.nv.over))}+</button>${vgdRead("fighting", "Nerve")}`;
  if (v === "check") return `<div class="ar-qgrid"><button class="tbtn" data-vgdroll="heal"><b>Heal</b><small>3D8, 1 wound for each 6+</small></button><button class="tbtn" data-vgdroll="heal5"><b>Heal, boosted</b><small>3D8, 5+</small></button><button class="tbtn" data-vgdroll="head"><b>Headstrong</b><small>6+ clears Fatigue</small></button><button class="tbtn" data-vgdroll="steady"><b>Steady</b><small>5+ stays standing</small></button><button class="tbtn" data-vgdroll="regen"><b>Regenerate</b><small>${vgd.ck.rg}+ heals 1 wound</small></button></div>
    ${vgdPick("ck.rg", "Regenerate on", [4, 5, 6, 7, 8])}${vgdRead("special rules", "Special Rules")}`;
  if (v === "fall") { const F = vgd.fa, n = Math.max(0, Math.floor(F.dist - F.h)); return `<h3 class="hfd-h">Fall</h3>${vgdStep("fa.dist", 1, 20, "Drop in inches")}${vgdStep("fa.h", 1, 5, "Model's Height")}${vgdPick("tg.ar", "Armour", VGD_ST)}
    <button class="rollbtn wide" data-vgdroll="fall" ${n ? "" : "disabled"}>${n ? `Fall: ${arPl(n, "hit")}, Crushing Strength (${n})` : "No harm from this drop"}</button><h3 class="hfd-h">Jump</h3>${vgdStep("fa.sp", 1, 12, "Speed")}<p class="hint">The gap may be at most ${F.sp / 2}".</p><button class="rollbtn wide" data-vgdroll="jump">Jump: D8 + ${F.sp}, 9 needed</button>${vgdRead("movement and line of sight", "Climbing and Jumping")}`; }
  if (v === "setup") return `<div class="ar-qgrid"><button class="tbtn" data-vgdroll="side"><b>Pick a side</b><small>Highest D8</small></button><button class="tbtn" data-vgdroll="first1"><b>First Turn</b><small>You deployed first, +1</small></button><button class="tbtn" data-vgdroll="first2"><b>First Turn</b><small>They deployed first, +1</small></button><button class="tbtn" data-vgdroll="six"><b>Sixth Round</b><small>Played on a 6+</small></button><button class="tbtn" data-vgdroll="scn"><b>Scenario</b><small>One of the two</small></button></div><p class="hint" style="margin-top:10px">The scenario roll is this app's own: the free rules have two scenarios and no table.</p>${vgdRead("scenarios", "Scenario")}`;
  if (v === "power") return vgdPower();
  const N = vgd.an;
  return `${vgdStep("an.n", 1, 30, "Dice")}${vgdPick("an.need", "Success on", VGD_ST)}<div class="ar-cks">${vgdChk("an.ex", "8s explode")}${vgdChk("an.rr1", "Re-roll 1s")}</div><button class="rollbtn wide" data-vgdroll="any">Roll ${N.n}D8</button><button class="tbtn wide" data-vgdroll="one" style="margin-top:8px">One plain D8</button>`;
}
function vgdPool() {
  const P = vgd.pw, l = vgdList();
  if (!P.auto || !l) return {R: P.R, W: P.W, B: P.B, cmd: P.cmd};
  const us = l.units.map(m => VG_BY[m.u]);
  return Object.assign(vgPoolOf(us), {cmd: us.filter(u => vgIs(u, "Command")).length});
}
function vgdPower() {
  const P = vgd.pw, l = vgdList(), q = vgdPool(), set = !P.auto || !l, st = (k, n, hi) => set ? vgdStep("pw." + k, 0, hi, n) : "";
  const n = q.R + q.W + q.B;
  let h = `${l ? `<div class="ar-cks">${vgdChk("pw.auto", `Use the dice of ${esc(l.name)}`)}</div>` : ""}${st("R", "Red dice", 20)}${st("W", "White dice", 20)}${st("B", "Blue dice", 20)}${st("cmd", "Command models (re-rolls)", 8)}
    ${set ? "" : `<p>${vgPdHtml("R".repeat(q.R) + "W".repeat(q.W) + "B".repeat(q.B))}</p><p class="hint">${q.R} red, ${q.W} white, ${q.B} blue. ${arPl(q.cmd, "Command model")}. Switch this off to leave out models that are lost.</p>`}`;
  if (P.phase) {
    const rr = P.phase === "rr" && q.cmd;
    h += `<h3 class="hfd-h">${rr ? "Re-roll" : "Power this Round"}</h3>${rr ? `<p class="hint">Tap up to ${q.cmd} to re-roll, one for each Command model.</p>` : ""}<div class="vg-pfs">${P.rolled.map((x, i) => `<button class="vg-pfb${P.sel.includes(i) ? " on" : ""}" data-vgdp="${i}" ${rr ? "" : "disabled"} aria-label="${VG_PF[x.c][x.i]} swords">${vgPChip(x.c, x.i)}</button>`).join("")}</div>`;
    h += rr ? `<button class="rollbtn wide" data-vgdroll="prr" ${P.sel.length ? "" : "disabled"}>Re-roll ${P.sel.length || ""}</button><button class="tbtn wide" data-vgdpk style="margin-top:8px">Keep all</button>`
      : `<div class="vg-pwr"><button class="tbtn" data-vgdstep="pw.left" data-d="-1" data-lo="0" data-hi="99">− 1</button><b>${P.left}<small>Power left</small></b><button class="tbtn" data-vgdstep="pw.left" data-d="1" data-lo="0" data-hi="99">+ 1</button></div>`;
  }
  return h + `<button class="${P.phase ? "tbtn" : "rollbtn"} wide" data-vgdroll="pow" style="margin-top:12px">${P.phase ? "New Round: roll" : "Roll"} ${arPl(n, "Power Die", "Power Dice")}</button>
    <div class="vg-tw"><table class="vg-t"><tbody><tr><td>1</td><td>Activate one more model this Turn</td></tr><tr><td>1</td><td>1 more die on an attack or Armour roll</td></tr><tr><td>1</td><td>Heroic Effort: a short action for a model that has acted</td></tr><tr><td>1</td><td>Clear a Fatigue token in the End Phase</td></tr><tr><td>2</td><td>Group Defence, Group Shoot or Group Assault</td></tr></tbody></table></div>
    <p class="hint">The rules do not list the six faces of each Power Die. The app uses red 0 0 1 1 1 2, white 0 1 1 1 2 2, blue 0 1 1 2 2 3, which is a guess.</p>${vgdRead("playing the game", "Power")}`;
}
function renderVgDice() {
  const v = VGD_MENU.some(x => x[0] === dview) ? dview : "menu";
  dview = v;
  let h = "";
  if (v === "menu") h += `<div class="dsec"><div class="dmenu ar5 hfd-m">${VGD_MENU.map(([k, b, s]) => `<button class="dbig" data-view="${k}">${VGD_ICO[k] || (k === "setup" ? ICON_SCN : pcHfSym("D"))}<b>${esc(b)}</b><small>${s}</small></button>`).join("")}</div>
    <div class="drow" style="margin:12px 0 0;gap:16px"><label class="ct" style="color:var(--text)"><input type="checkbox" id="d3d" ${dice.anim3d ? "checked" : ""}> 3D dice</label><label class="ct" style="color:var(--text)"><input type="checkbox" id="dsnd" ${dice.sound ? "checked" : ""}> Sound</label></div></div>`;
  else {
    h += `<div class="dsec dback"><button class="ibtn" data-view="menu">‹ Back</button><h3 style="margin:0">${esc(VGD_MENU.find(x => x[0] === v)[1])}</h3></div><div class="dsec ar-p hfd-p">${vgdPanel(v)}</div>`;
    if (vgd.res && vgd.res.v === v) h += `<div class="dsec ar-res"><h3>Result</h3>${vgd.res.h}</div>`;
  }
  $("#diceBody").innerHTML = h + logHtml();
}
const vgdWave = (label, vals, who, ok, res) => ({label, who, res, dice: vals.slice().sort((a, b) => b - a).map(v => ({kind: "d8", v, who, ok: ok ? ok(v) : undefined}))});
function vgdBuild(S) {
  return {good: S.good, sum: S.sum, waves: S.waves.map(w => ({label: w.label, who: w.who, res: w.res, dice: w.dice.map(x => x.c ? vgPDie(x.c, x.i) : {kind: "d8", face: R3.geo.d8vals.indexOf(x.v), v: x.v, hit: !!x.ok, dim: x.ok === false, col: SK_DCOL[x.who || 0]})}))};
}
function vgdFinish(v, title, total, waves, big, small, good, list, o) {
  const W = waves.filter(w => w.dice.length), all = W.flatMap(w => w.dice);
  if (W.length === 1) W[0].res = "";
  vgd.res = {v, h: `<div class="ar-big ${good === true ? "ok" : good === false ? "no" : ""}"><b>${big}</b><small>${small}</small></div>${list && list.length ? `<ul class="ar-ul">${list.map(x => `<li>${x}</li>`).join("")}</ul>` : ""}`};
  vgd.spec = {waves: W, good: good !== false, sum: `<b>${big}</b><small>${small}</small>`};
  dlog.unshift({id: uidGen(), t: Date.now(), kind: "vg", title, total, arc: all.slice(0, 40).map(x => x.c ? {v: VG_PF[x.c][x.i], h: 0, m: 0, c: VG_PCOL[x.c][0], f: VG_PCOL[x.c][1]} : {v: x.v, h: x.ok ? 1 : 0, m: x.ok === false ? 1 : 0, c: SK_DCOL[x.who || 0][0], f: "#ffffff"})});
  dlog = dlog.slice(0, 60); saveLog(); vgdSave(); renderDice();
  const again = vgd.last;
  if (W.length) play3D("sk", {theme: "vg", names: o && o.names || ["Attacker", "Target"], again: o && o.once ? null : () => vgdDo(again), build: () => vgdBuild(vgd.spec)});
}
function vgdPoolRoll(lab, S, who, waves, word) {
  const r = vgRollSet(S, d);
  r.st.forEach((s, i) => waves.push(vgdWave(`${lab}: ${s.t || `${arPl(s.vals.length, "die", "dice")}, ${S.need}+`}`, s.vals, who, r.ok, i === r.st.length - 1 ? `${r.s} <small>${r.s === 1 ? word : word + "s"}</small>` : "")));
  return r;
}
function vgdAttack(mel) {
  const X = mel ? vgdFight() : vgdShot(), T = vgd.tg, waves = [], list = [], fx = X.w && X.w.fx;
  const a = vgdPoolRoll(mel ? "Melee" : "Ranged", {n: X.n, need: X.need, rr1: X.rr1, rrn: mel ? "Vicious" : "Marksman", parry: X.parry, ex7: X.ex7}, 0, waves, "hit");
  list.push(`Attack: <b>${arPl(a.s, "hit")}</b> from ${arPl(X.n, "die", "dice")}`);
  let big = arPl(a.s, "hit"), small = "", good = a.s > 0, w = 0;
  if (fx) {
    big = a.s ? {kd: "Knocked-down", fat: "Fatigued", push: `Pushed ${a.s * 3}"`}[fx] : "No effect"; small = arPl(a.s, "hit");
  } else if (a.s) {
    if (X.px) X.A.push(["Centaur Bow", -a.miss]);
    const need = vgNeed(T.ar, vgdSum(X.A)), s = vgdPoolRoll("Armour", {n: a.s + T.pow, need}, 1, waves, "save");
    w = Math.max(0, a.s - s.s);
    list.push(`Armour on ${need}+: <b>${arPl(s.s, "save")}</b>`);
    big = w ? arPl(w, "wound") : "All saved"; good = w > 0;
    const left = T.wleft - w;
    if (!w) small = `${a.s} against ${s.s}`;
    else if (left > 0) small = `${arPl(left, "wound")} left`;
    else if (T.kind === "o") { small = "The wagon is destroyed"; list.push(`${arPl(T.wleft + 2, "Victory Point")} for this`); }
    else if (T.kind === "g") small = "Grunt removed";
    else if (mel && T.kd) small = "It was already Knocked-down, so it is removed";
    else {
      const N = vgNerve(T.ne, left, T.rr, d);
      N.a.forEach((q, i) => waves.push(vgdWave(i ? "Nerve: re-roll" : `Nerve on ${N.need}+${left ? `, ${left} for extra wounds` : ""}`, [q], 1, () => i === N.a.length - 1 ? N.ok : false, i === N.a.length - 1 ? N.ok ? "Passed" : "Failed" : "")));
      small = N.ok ? "Down But Not Out: 1 wound left, Fatigued and Knocked-down" : "Too Much Damage: removed";
      list.push(`Nerve ${N.a.join(", then ")} on ${N.need}+: <b>${N.ok ? "passed" : "failed"}</b>`);
    }
    if (X.pound && a.s >= 3) list.push("Pound: the target is Knocked-down if it lives");
  } else small = "Every die missed";
  if (X.w && (X.w.area || (vgd.sh.b && X.w.bk && vgHas(X.w.bk, "Area Effect")))) list.push(`Area Effect: roll ${X.w.area ? X.w.area.d : 2}D8 against every other model within 2", with no bonuses`);
  if (X.w && (X.w.breath || (vgd.sh.b && X.w.bk && X.w.bk.includes("Breath")))) list.push("Breath: roll again for each other model in the strip, without the Clear and Power dice");
  if (mel && w < T.wleft) list.push("If the target lives and is not Knocked-down, it may Retaliate");
  const nm = mel ? vgdProf(vgd.ml.m) : null;
  vgdFinish(mel ? "melee" : "shoot", `${mel ? nm ? nm.n : "Melee" : X.w.n || "Ranged"} · ${X.n} dice ${X.need}+`, fx ? big : w ? arPl(w, "wound") : big, waves, big, small, good, list);
}
function vgdDo(k) {
  vgd.last = k;
  const waves = [], T = vgd.tg, one = (v, title, need, y, n, sub) => { const r = d(8), ok = r === 8 || (r !== 1 && r >= need); waves.push(vgdWave(`${title}, ${need}+`, [r], 0, () => ok, ok ? y : n)); vgdFinish(v, title, `${r}, ${ok ? y : n}`, waves, ok ? y : n, sub || `Rolled ${r}, ${need}+ needed`, ok, null, {names: ["", ""]}); };
  if (k === "shoot" || k === "melee") return vgdAttack(k === "melee");
  if (k === "armour" || k === "fall") {
    const n = k === "fall" ? Math.floor(vgd.fa.dist - vgd.fa.h) : vgd.ar.n, need = vgNeed(T.ar, k === "fall" ? -n : T.x), s = vgdPoolRoll("Armour", {n, need}, 1, waves, "save"), w = Math.max(0, n - s.s);
    return vgdFinish(k, k === "fall" ? `Fall, ${arPl(n, "hit")}` : `Armour · ${arPl(n, "hit")}`, w ? arPl(w, "wound") : "All saved", waves, w ? arPl(w, "wound") : "All saved", k === "fall" ? w ? "Its action ends and it is Knocked-down" : "It lands on its feet" : `${n} against ${s.s} on ${need}+`, !w, null, {names: ["", "Model"]});
  }
  if (k === "nerve") {
    const Z = vgd.nv, N = vgNerve(T.ne, -Z.over, T.rr, d), R = {zero: ["Down But Not Out", "Removed"], fall: ["Holds", "Falls back"], any: ["Passed", "Failed"]}[Z.k][N.ok ? 0 : 1];
    N.a.forEach((q, i) => waves.push(vgdWave(i ? "Nerve: re-roll" : `Nerve on ${N.need}+`, [q], 0, () => i === N.a.length - 1 && N.ok, i ? R : "")));
    return vgdFinish("nerve", `Nerve ${N.need}+`, R, waves, R, `Rolled ${N.a.join(", then ")}${Z.k === "zero" && N.ok ? ". 1 wound left, Fatigued and Knocked-down" : Z.k === "fall" && !N.ok ? ". It Runs to its own table edge and is Activated" : ""}`, N.ok, null, {names: ["", ""]});
  }
  if (k === "heal" || k === "heal5") {
    const need = k === "heal" ? 6 : 5, r = vgdPoolRoll("Heal", {n: 3, need, noex: 1}, 0, waves, "wound");
    return vgdFinish("check", "Heal", `${arPl(r.s, "wound")} back`, waves, `${arPl(r.s, "wound")} back`, `3D8 on ${need}+. Never more than it started with`, r.s > 0, null, {names: ["", ""]});
  }
  if (k === "head") return one("check", "Headstrong", 6, "Fatigue gone", "Still Fatigued");
  if (k === "steady") return one("check", "Steady", 5, "Stays up", "Knocked-down");
  if (k === "regen") return one("check", "Regenerate", vgd.ck.rg, "1 wound back", "No change");
  if (k === "six") return one("setup", "Sixth Round", 6, "Play on", "The game ends");
  if (k === "jump") return one("fall", "Jump", vgNeed(9 - vgd.fa.sp, 0), "It lands", "It falls");
  if (k === "side" || k === "first1" || k === "first2") {
    let a, b, i = 0; const x = k === "first1" ? 1 : 0, y = k === "first2" ? 1 : 0;
    do { a = d(8); b = d(8); const t = i++ ? "Tied, roll again" : k === "side" ? "Pick a side" : "First Turn"; waves.push(vgdWave(`${t}: you${x ? ", +1" : ""}`, [a], 0, null, String(a + x)), vgdWave(`${t}: opponent${y ? ", +1" : ""}`, [b], 1, null, String(b + y))); } while (a + x === b + y);
    const w = a + x > b + y;
    return vgdFinish("setup", k === "side" ? "Pick a side" : "First Turn", `${w ? "You" : "Opponent"} · ${a + x}-${b + y}`, waves, w ? "You win" : "Opponent wins", k === "side" ? "The winner picks a side and deploys first" : "The winner chooses who takes the first Turn", w, null, {names: ["You", "Opponent"]});
  }
  if (k === "scn") { const r = d(8), n = r < 5 ? "Supply Grab" : "Destroy the Baggage Train"; waves.push(vgdWave("Scenario", [r], 0, null, n)); return vgdFinish("setup", "Scenario", n, waves, n, `Rolled ${r}`, undefined, null, {names: ["", ""]}); }
  if (k === "one") { const r = d(8); waves.push(vgdWave("One D8", [r], 0, null, String(r))); return vgdFinish("any", "D8", String(r), waves, String(r), "One plain die", undefined, null, {names: ["", ""]}); }
  if (k === "any") { const N = vgd.an, r = vgdPoolRoll("Roll", {n: N.n, need: N.need, rr1: N.rr1, rrn: "Special rule", noex: !N.ex}, 0, waves, "success").s; return vgdFinish("any", `${N.n}D8 on ${N.need}+`, String(r), waves, arPl(r, "success", "successes"), `${N.need}+${N.ex ? ", exploding 8s" : ""}`, undefined, null, {names: ["", ""]}); }
  const P = vgd.pw, q = vgdPool(), sum = () => P.rolled.reduce((a, x) => a + VG_PF[x.c][x.i], 0), done = (t, L) => { P.left = sum(); vgdFinish("power", t, `${P.left} Power`, [{label: t, who: 0, res: `${P.left}`, dice: L}], `${P.left} Power`, P.phase === "rr" ? "You may re-roll now" : "Ready to spend", undefined, null, {names: ["", ""], once: 1}); };
  if (k === "pow") {
    P.rolled = ["R", "W", "B"].flatMap(c => Array.from({length: q[c]}, () => ({c, i: d(6) - 1}))); P.sel = []; P.phase = q.cmd && P.rolled.length ? "rr" : "ok";
    if (P.rolled.length) done("Power Dice", P.rolled.slice());
  } else if (k === "prr" && P.sel.length) {
    const L = P.sel.map(i => P.rolled[i] = {c: P.rolled[i].c, i: d(6) - 1}); P.sel = []; P.phase = "ok"; done("Power re-roll", L);
  }
}
function vgDiceClick(e) {
  const b = e.target.closest("[data-vgdroll],[data-vgdstep],[data-vgdset],[data-vgdp],[data-vgdpk]");
  if (!b) return false;
  const x = b.dataset, P = vgd.pw;
  if (x.vgdroll) { if (!b.disabled) vgdDo(x.vgdroll); return true; }
  if (x.vgdstep) vgdPut(x.vgdstep, Math.max(+x.lo, Math.min(+x.hi, vgdGet(x.vgdstep) + +x.d)));
  else if (x.vgdset) vgdPut(x.vgdset, isNaN(+x.v) ? x.v : +x.v);
  else if (x.vgdpk !== undefined) { P.phase = "ok"; P.sel = []; }
  else { const i = +x.vgdp, m = vgdPool().cmd; if (P.sel.includes(i)) P.sel = P.sel.filter(q => q !== i); else if (P.sel.length < m) P.sel.push(i); else toast(`${arPl(m, "re-roll")} at most`); }
  vgdSave(); renderDice();
  return true;
}
function vgDiceChange(e) {
  const x = e.target.dataset;
  if (x.vgdchk) vgdPut(x.vgdchk, e.target.checked);
  else if (x.vgdmodel) vgdLoad(x.vgdmodel, e.target.value);
  else if (x.vgdwep !== undefined) vgdLoadWep(+e.target.value);
  else return false;
  vgdSave(); renderDice();
  return true;
}
