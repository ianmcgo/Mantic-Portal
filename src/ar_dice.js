const AR_WT = {H: ["Heavy", 2], L: ["Light", 1], C: ["Close quarter", 3], IDW: ["Indirect", 0]};
const ARD_CREW = {i: ["Inexperienced", 6], r: ["Regular", 5], v: ["Veteran", 4]};
const ARD_SIZE = ["", "Tiny", "Small", "Medium", "Large", "Extra large"];
const AR_WAB = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
const AR_WIND = ["North", "North-east", "East", "South-east", "South", "South-west", "West", "North-west"];
const AR_SCN = ["Maritime Patrol", "Capture the Kraken", "The Vortex", "X Marks the Spot", "Hunt the Flagship", "A Storm is Brewing", "Attack Waves", "Flotsam and Jetsam", "Treaty and Treachery", "Plant the Flag"];
const AR_SCN_SA = ["Blockade", "Smugglers' Run", "Prize Salvage", "Trapped!", "A Daring Rescue", "Capture the Fort", "Coastal Raid", "In Hot Water", "The Hunt for Dread Orctober", "The Haunted Isles"];
const AR_SCB = [["core", "Rulebook"], ["sa", "Seas Aflame"], ["both", "Both books"]];
const AR_SHOTMOD = [
  ["far", "Target more than 10\" away (not indirect)", -1],
  ["pb", "Target within 3\" (point blank, double damage)", 2],
  ["anc", "Shooter or target anchored or grounded", 1],
  ["sfs", "Shooting ship at full speed", -1],
  ["tfs", "Target at full speed", -1],
  ["part", "Target partially visible", -1],
  ["bear", "Firing as she bears", -2],
  ["ev", "Shooting ship rolled to evade this activation", -1]
];
const AR_TSZ = [-2, -1, 0, 1, 1];
const AR_CRIT = [
  [3, "Sails or engines hit", "D6+2", "drops one speed level (anchored or grounded: +D3 damage instead)"],
  [5, "Heavy structural damage", "D6+2", ""],
  [8, "Light structural damage", "D3+1", ""],
  [10, "Heavy structural damage", "D6+2", ""],
  [12, "Crippling damage", "D6+4", "catches fire: place a blaze marker, D3 damage now"]
];
const AR_TESTS = {
  skill: ["Skill test", 0],
  nerve: ["Nerve test", 0],
  nervb: ["Nerve test after losing a boarding action", -1],
  fire: ["Fight the fire", 0],
  evade: ["Evade a collision", 1],
  sand: ["Cross a sandbank", 0]
};
let ard = {crew: "r", size: 3, w: {H: 2, L: 2, C: 0, IDW: 0}, sm: {}, tsz: 3, smod: 0, test: "skill", tmod: 0, conc: false, smaller: false, speed: 1, bd: [{n: 4, half: false, sur: false, m: 0}, {n: 4, half: false, sur: false, m: 0}], ca: 3, cb: 3, cfs: false, tier: 1, cn: 1, scb: "core", fa: 3, fcs: 4, fe: 3, fsz: 3, fgr: false, cv: 4, wind: -1, full: false, qn: 1, res: null, spec: null, lastRoll: null};
try { const sa = JSON.parse(store(true, "ewp_ar_dice_v1") || "null"); if (sa) ard = Object.assign(ard, sa, {res: null, spec: null, lastRoll: null}); } catch (e) {}
const arSave = () => store(false, "ewp_ar_dice_v1", JSON.stringify(Object.assign({}, ard, {res: null, spec: null, lastRoll: null})));
const arDie = (k, v, c, h) => pcDie(k === "d3" ? "d6" : k, v, c, h);
const arD3 = v => Math.ceil(v / 2);
const arSg = n => n > 0 ? "+" + n : n < 0 ? "−" + -n : "±0";
const arPl = (n, a, b) => n + " " + (n === 1 ? a : b || a + "s");
function arRollExpr(ex, col) {
  const m = ex.match(/^(\d*)D(\d+)(?:\+(\d+))?$/), n = +(m[1] || 1), s = +m[2], add = +(m[3] || 0), dice = [];
  let t = add;
  for (let i = 0; i < n; i++) { const r = d(s === 3 ? 6 : s); dice.push(arDie(s === 3 ? "d3" : "d" + s, r, col || "W")); t += s === 3 ? arD3(r) : r; }
  return {t, dice};
}
function arCrewSel() {
  return `<div class="drow"><span class="hint">Crew</span>${Object.keys(ARD_CREW).map(k => `<button class="qn ${ard.crew === k ? "on" : ""}" data-arcrew="${k}">${ARD_CREW[k][0]}</button>`).join("")}</div>`;
}
function arSizeSel(key, lab, terr) {
  return `<div class="drow"><span class="hint">${lab}</span>${[1, 2, 3, 4, 5].map(n => `<button class="qn ${ard[key] === n ? "on" : ""}" data-arset="${key}" data-v="${n}">${ARD_SIZE[n]}</button>`).join("")}${terr ? `<button class="qn ${ard[key] === 0 ? "on" : ""}" data-arset="${key}" data-v="0">Terrain</button>` : ""}</div>`;
}
const arStep = (key, lo, hi, lab, fmt) => `<div class="drow"><span class="hint">${lab}</span><span class="stepper"><button data-arstep="${key}" data-d="-1" data-lo="${lo}" data-hi="${hi}">−</button><b style="min-width:30px;text-align:center">${fmt ? fmt(arGet(key)) : arGet(key)}</b><button data-arstep="${key}" data-d="1" data-lo="${lo}" data-hi="${hi}">+</button></span></div>`;
function arGet(key) { return key.split(".").reduce((o, k) => o[k], ard); }
function arPut(key, v) { const p = key.split("."), l = p.pop(); p.reduce((o, k) => o[k], ard)[l] = v; }
const arChk = (key, lab) => `<label class="ct ar-ck"><input type="checkbox" data-archk="${key}" ${arGet(key) ? "checked" : ""}> ${lab}</label>`;
const AR_ICO = {
  shoot: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4 42 18 35 42H13L6 18Z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M6 18 24 24 42 18M24 24v-20M24 24 13 42M24 24l11 18" fill="none" stroke="currentColor" stroke-width="1.6" opacity=".55"/><text x="24" y="32" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor" font-family="Barlow Condensed,sans-serif">10</text></svg>`,
  crit: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3 29 17 44 13 33 24 44 35 29 31 24 45 19 31 4 35 15 24 4 13 19 17Z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><circle cx="24" cy="24" r="4" fill="currentColor"/></svg>`,
  wind: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M24 5 28 24 24 43 20 24Z" fill="currentColor"/><path d="M5 24 24 20 43 24 24 28Z" fill="none" stroke="currentColor" stroke-width="2"/></svg>`,
  skill: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="8" y="8" width="32" height="32" rx="6" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="17" cy="17" r="3" fill="currentColor"/><circle cx="31" cy="17" r="3" fill="currentColor"/><circle cx="24" cy="24" r="3" fill="currentColor"/><circle cx="17" cy="31" r="3" fill="currentColor"/><circle cx="31" cy="31" r="3" fill="currentColor"/></svg>`,
  board: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 40 36 12M12 44 4 36M36 12l6-6 2 4-4 6Z" stroke="currentColor" stroke-width="3" fill="none" stroke-linejoin="round"/><path d="M40 40 12 12M36 44l8-8M12 12 6 6l-2 4 4 6Z" stroke="currentColor" stroke-width="3" fill="none" stroke-linejoin="round"/></svg>`,
  coll: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M3 30h14l4-8H7Z M45 30H31l-4-8h14Z" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/><path d="M24 8v8M18 11l3 6M30 11l-3 6" stroke="currentColor" stroke-width="2.6"/><path d="M4 38c5-3 9 3 14 0s9 3 14 0 9 3 14 0" fill="none" stroke="currentColor" stroke-width="2"/></svg>`,
  repair: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M30 6a10 10 0 0 0-9 14L6 35l7 7 15-15a10 10 0 0 0 14-9l-6 6-6-2-2-6Z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>`,
  magic: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 42 30 20" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><path d="M34 4l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z M14 10l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z M40 28l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" fill="currentColor"/></svg>`,
  flier: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 30 4 14c8 0 14 3 20 10 6-7 12-10 20-10Z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M24 24v18M18 38l6 4 6-4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/></svg>`,
  scn: ICON_SCN,
  quick: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="16" width="22" height="22" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M33 6 44 15 40 30H26" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><circle cx="16" cy="27" r="3" fill="currentColor"/></svg>`
};
const AR_MENU = [
  ["shoot", "Shoot", "Weapons, hits, damage"],
  ["crit", "Critical", "2D6 critical hit"],
  ["wind", "Wind", "Wind roll and rose"],
  ["skill", "Skill Test", "Nerve, fire, evade"],
  ["board", "Boarding", "Crew Strength D10s"],
  ["coll", "Collision", "Ship or terrain"],
  ["repair", "Repair", "D6 repair action"],
  ["magic", "Magic", "Cast or dispel"],
  ["flier", "Flier", "Hit-and-run, dogfight"],
  ["scn", "Scenario", "D10 scenario"],
  ["quick", "Dice", "D3, D6, 2D6, D10"]
];
function arShotMod() {
  let m = ARD_CREW[ard.crew][1] === 4 ? 1 : ARD_CREW[ard.crew][1] === 6 ? -1 : 0;
  m += AR_TSZ[ard.tsz - 1];
  AR_SHOTMOD.forEach(([k, , v]) => { if (ard.sm[k] && k !== "far") m += v; });
  return m + ard.smod;
}
function arRose(sel) {
  const pts = AR_WIND.map((n, i) => { const a = i * Math.PI / 4; return [50 + 38 * Math.sin(a), 50 - 38 * Math.cos(a), n]; });
  const arr = ard.wind >= 0 ? (() => { const a = ard.wind * Math.PI / 4 + Math.PI, sx = Math.sin(a), cy = Math.cos(a); return `<path d="M${50 + 30 * sx} ${50 - 30 * cy} L${50 - 26 * sx + 7 * cy} ${50 + 26 * cy + 7 * sx} L${50 - 18 * sx} ${50 + 18 * cy} L${50 - 26 * sx - 7 * cy} ${50 + 26 * cy - 7 * sx}Z" fill="var(--fac)"/>`; })() : "";
  return `<svg class="ar-rose" viewBox="0 0 100 100" aria-label="Wind rose">${pts.map(([x, y, n], i) => `<g ${sel ? `data-arwind="${i}" class="ar-rp"` : ""}><circle cx="${x}" cy="${y}" r="9" class="${ard.wind === i ? "on" : ""}"/><text x="${x}" y="${y + 3.5}" text-anchor="middle">${AR_WAB[i]}</text></g>`).join("")}<circle cx="50" cy="50" r="22" fill="none" stroke="var(--line2)"/>${arr}</svg>`;
}
function renderArDice() {
  const back = t => `<div class="dsec dback"><button class="ibtn" data-view="menu">‹ Back</button><h3 style="margin:0">${t}</h3></div>`;
  const v = AR_MENU.some(x => x[0] === dview) ? dview : "menu";
  dview = v;
  let h = "";
  if (v === "menu") {
    h += `<div class="dsec"><div class="dmenu ar5">${AR_MENU.map(([k, b, s]) => `<button class="dbig" data-view="${k}">${AR_ICO[k]}<b>${b}</b><small>${k === "wind" && ard.wind >= 0 ? "From the " + AR_WIND[ard.wind].toLowerCase() : s}</small></button>`).join("")}</div>
    <div class="drow" style="margin:12px 0 0;gap:16px"><label class="ct" style="color:var(--text)"><input type="checkbox" id="d3d" ${dice.anim3d ? "checked" : ""}> 3D dice</label><label class="ct" style="color:var(--text)"><input type="checkbox" id="dsnd" ${dice.sound ? "checked" : ""}> Sound</label></div></div>`;
  } else {
    const M = AR_MENU.find(x => x[0] === v);
    h += back(M[1] === "Dice" ? "Dice" : M[1]) + `<div class="dsec ar-p">` + arPanel(v) + `</div>`;
    if (ard.res && ard.res.v === v) h += `<div class="dsec ar-res"><h3>Result</h3>${ard.res.h}</div>`;
  }
  h += logHtml();
  $("#diceBody").innerHTML = h;
}
function arPanel(v) {
  if (v === "shoot") {
    const m = arShotMod(), n = Object.values(ard.w).reduce((a, b) => a + b, 0);
    return `<div class="hint" style="margin-bottom:4px">Weapon dice in range (one D10 each)</div>
    <div class="ar-wgrid">${Object.keys(AR_WT).map(k => `<span class="die ar-w"><i style="background:${PC_DCOL[k][0]}"></i>${AR_WT[k][0]}<small>${k === "IDW" ? "D6 dmg" : AR_WT[k][1] + " dmg"}</small><span class="stepper"><button data-arstep="w.${k}" data-d="-1" data-lo="0" data-hi="30">−</button><b>${ard.w[k]}</b><button data-arstep="w.${k}" data-d="1" data-lo="0" data-hi="30">+</button></span></span>`).join("")}</div>
    ${arCrewSel()}${arSizeSel("tsz", "Target")}
    <div class="ar-cks">${AR_SHOTMOD.map(([k, l, x]) => arChk("sm." + k, `${l} <b>${arSg(x)}</b>`)).join("")}</div>
    ${arStep("smod", -6, 6, "Other modifier", arSg)}
    <p class="hint" style="margin:0 0 10px">Hit on a modified 6+, natural 1 always misses. Natural 10 is a critical hit (indirect: 9 or 10). Modifier now <b>${arSg(m)}</b>${ard.w.IDW ? `, indirect dice <b>${arSg(m - 2)}</b>` : ""}${ard.sm.far ? `, direct dice beyond 10" <b>${arSg(m - 1)}</b>` : ""}.</p>
    <button class="rollbtn wide" data-arroll="shoot" ${n ? "" : "disabled"}>Fire ${n} D10</button>
    <p class="hint" style="margin:8px 0 0"><a href="#" data-openrules="shooting">Read the Shooting rules</a></p>`;
  }
  if (v === "crit") return `<p class="hint">Roll 2D6 for each critical hit and add the extra damage to the normal hit damage.</p>
    <div class="ar-tab">${AR_CRIT.map((c, i) => `<div><b>${i ? AR_CRIT[i - 1][0] + 1 : 2}-${c[0]}</b><span>${c[1]}: +${c[2]}${c[3] ? ", " + c[3] : ""}</span></div>`).join("")}</div>
    ${arStep("cn", 1, 10, "Critical hits")}
    <button class="rollbtn wide" data-arroll="crit">Roll ${ard.cn} critical hit${ard.cn === 1 ? "" : "s"}</button>`;
  if (v === "wind") return `<div class="ar-wind">${arRose(true)}<div><p class="hint" style="margin:0 0 6px">Wind blows from: <b style="color:var(--text)">${ard.wind >= 0 ? AR_WIND[ard.wind] : "not set"}</b>. Tap a point to set it.</p>
    <div class="drow">${arChk("full", "Full Wind Rules")}</div>
    <div class="ar-tab sm">${ard.full ? `<div><b>2</b><span>Becalmed: all ships −2 Movement this turn</span></div><div><b>3</b><span>Shifts one point clockwise</span></div><div><b>4-10</b><span>No change</span></div><div><b>11</b><span>Shifts one point anti-clockwise</span></div><div><b>12</b><span>Wind swells: all ships +1 Movement this turn</span></div>` : `<div><b>2-4</b><span>Shifts one point clockwise</span></div><div><b>5-9</b><span>No change</span></div><div><b>10-12</b><span>Shifts one point anti-clockwise</span></div>`}</div></div></div>
    <button class="rollbtn wide" data-arroll="wind" ${ard.wind >= 0 ? "" : "disabled"}>Roll for wind (2D6)</button>
    <button class="tbtn wide" data-arroll="wind0" style="margin-top:8px">Roll starting wind (D6: 1-3 west, 4-6 east)</button>
    <p class="hint" style="margin:8px 0 0">Roll from turn 2 onwards${ard.full ? ", at the start of each turn" : ""}, unless the scenario sets the wind.</p>`;
  if (v === "skill") {
    const T = AR_TESTS[ard.test], t = ARD_CREW[ard.crew][1];
    return `<div class="drow"><span class="hint">Test</span><select data-arsel="test">${Object.keys(AR_TESTS).map(k => `<option value="${k}" ${ard.test === k ? "selected" : ""}>${AR_TESTS[k][0]}</option>`).join("")}</select></div>
    ${arCrewSel()}
    ${ard.test === "fire" || ard.test === "sand" ? arSizeSel("size", "Ship size") : ""}
    ${ard.test === "fire" ? arChk("conc", "Concentrating on the fire (not grappled, no fired marker) <b>+2</b>") : ""}
    ${ard.test === "evade" ? arChk("smaller", "Two or more sizes smaller than the other ship <b>+2</b>") : ""}
    ${ard.test === "sand" ? `<div class="drow"><span class="hint">Speed</span>${["Steady", "Battle", "Full"].map((s, i) => `<button class="qn ${ard.speed === i ? "on" : ""}" data-arset="speed" data-v="${i}">${s}</button>`).join("")}</div>` : ""}
    ${arStep("tmod", -6, 6, "Other modifier", arSg)}
    <p class="hint" style="margin:0 0 10px">D6, pass on ${t}+ for ${ARD_CREW[ard.crew][0].toLowerCase()} crew${T[1] ? `, ${arSg(T[1])} for this test` : ""}. A natural 1 always fails and a 6 is not an automatic pass.</p>
    <button class="rollbtn wide" data-arroll="skill">Roll ${T[0]}</button>`;
  }
  if (v === "board") {
    const side = (i, lab) => { const b = ard.bd[i], n = b.half || b.sur ? Math.ceil(b.n / 2) : b.n; return `<div class="ar-bs ${i ? "a" : "s"}"><b>${lab}</b>${arStep("bd." + i + ".n", 0, 40, "Crew Strength")}${arChk("bd." + i + ".half", "Crippled (halve)")}${arChk("bd." + i + ".sur", "Surrendered (halve, −1)")}${arStep("bd." + i + ".m", -4, 4, "Modifier", arSg)}<small>${arPl(n, "D10")}</small></div>`; };
    return `<div class="ar-board">${side(0, "My ship")}${side(1, "Enemy ship")}</div>
    <p class="hint" style="margin:0 0 10px">Every 6+ deals 2 damage, a natural 10 is a crushing blow for 4. The ship that takes more damage loses.</p>
    <button class="rollbtn wide" data-arroll="board">Fight the boarding action</button>
    <p class="hint" style="margin:8px 0 0"><a href="#" data-openrules="boarding actions">Read the Boarding rules</a></p>`;
  }
  if (v === "coll") return `${arSizeSel("ca", "Moving ship")}${arSizeSel("cb", "Hits", true)}${arChk("cfs", "Moving ship at full speed (+5 to both)")}
    <p class="hint" style="margin:0 0 10px">Roll this when both ships failed to evade (use Skill Test, Evade). ${ard.cb ? "Each ship rolls one D10, plus one for each size it is bigger. Tiny ships deal half." : "Terrain deals one D10 per size point of the ship and takes no damage."} Survivors drop one speed level (anchored or grounded: D3 damage instead).</p>
    <button class="rollbtn wide" data-arroll="coll">Roll collision</button>`;
  if (v === "repair") {
    const b = (ard.crew === "v" ? 2 : 0) + (ard.size >= 4 ? 2 : 0);
    return `${arCrewSel()}${arSizeSel("size", "Ship size")}
    <p class="hint" style="margin:0 0 10px">Not while burning, disengaging, or after firing as she bears. No shooting, grappling or boarding this activation. Remove D6${b ? "+" + b : ""} damage.</p>
    <button class="rollbtn wide" data-arroll="repair">Roll repair (D6${b ? "+" + b : ""})</button>`;
  }
  if (v === "magic") return `${arStep("tier", 0, 6, "Spellcaster tier")}${arStep("cv", 2, 12, "Casting value / dispel power")}
    <p class="hint" style="margin:0 0 10px">Cast: D6 + tier, meet the casting value. Natural 1 fails, natural 6 always works and cannot be dispelled. Dispel: D6 with no tier bonus, meet the dispel power. A card can be discarded to re-roll a failed cast or dispel once.</p>
    <div class="drow"><button class="rollbtn" data-arroll="cast">Cast</button><button class="tbtn" data-arroll="dispel">Dispel</button></div>`;
  if (v === "flier") return `${arStep("fa", 1, 12, "Flier Attacks")}${arSizeSel("fsz", "Target ship")}${arStep("fcs", 0, 40, "Retaliating CS (target + ships within 3\")")}${arStep("fe", 1, 12, "Enemy flier Attacks")}
    <div class="ar-cks">${arChk("fgr", "Target ship is grappled (halve Attacks and CS)")}</div>
    <p class="hint" style="margin:0 0 10px">Flier hits on 5+ (+1 against large and extra large, −1 against tiny). Retaliation hits on 7+. Each hit does 2 damage, a natural 10 does 4. A crippled flier halves its Attacks: lower the number first.</p>
    <div class="drow"><button class="rollbtn" data-arroll="fship">Attack ship</button><button class="tbtn" data-arroll="ffight">Fight flier</button><button class="tbtn" data-arroll="fdodge">Enemy dodges</button></div>
    <p class="hint" style="margin:8px 0 0"><a href="#" data-openrules="fliers">Read the Fliers rules</a></p>`;
  if (v === "scn") { const L = ard.scb === "sa" ? AR_SCN_SA : AR_SCN; return `<div class="drow"><span class="hint">Table</span>${AR_SCB.map(([k, n]) => `<button class="qn ${ard.scb === k ? "on" : ""}" data-arscb="${k}">${n}</button>`).join("")}</div>${ard.scb === "both" ? `<p class="hint" style="margin:0 0 8px">Roll a D6: 1-3 the rulebook table, 4-6 the Seas Aflame table, then a D10.</p>` : ""}<div class="ar-tab sm">${L.map((s, i) => `<div><b>${i + 1}</b><span>${s}</span></div>`).join("")}${ard.scb === "both" ? AR_SCN_SA.map((s, i) => `<div><b>${i + 1}</b><span>${s} (SA)</span></div>`).join("") : ""}</div>
    <button class="rollbtn wide" data-arroll="scn">Roll scenario (${ard.scb === "both" ? "D6 + D10" : "D10"})</button>
    <p class="hint" style="margin:8px 0 0"><a href="#" data-openrules="scenarios">Read the Scenarios</a></p>`; }
  return `${arStep("qn", 1, 20, "How many")}
    <div class="ar-qgrid">${[["D3", "Fire on small ships"], ["D6", "Repairs, fire, drift"], ["D10", "Explosions, direction"], ["2D6", "Wind, criticals"], ["D6+2", "Indirect drift"], ["D10 dir", "1 = north, clockwise"]].map(([k, s]) => `<button class="tbtn" data-arroll="q:${k}"><b>${ard.qn > 1 && k !== "D10 dir" ? ard.qn + "× " : ""}${k}</b><small>${s}</small></button>`).join("")}</div>`;
}
function arFinish(v, title, total, waves, sum, good, h, chips) {
  ard.res = {v, h};
  ard.spec = {waves: waves.filter(w => w.dice.length), sum, good};
  const e = {id: uidGen(), t: Date.now(), kind: "ar", title, total, arc: chips || waves.flatMap(w => w.dice).slice(0, 40).map(x => ({v: x.v, h: x.hit ? 1 : 0, m: x.dim ? 1 : 0, c: x.col[0], f: x.col[1]}))};
  dlog.unshift(e); dlog = dlog.slice(0, 60); saveLog();
  arSave(); renderDice();
  if (ard.spec.waves.length) play3D("ar");
}
function arCritRoll(i, waves) {
  const a = d(6), b = d(6), s = a + b, c = AR_CRIT.find(x => s <= x[0]), r = arRollExpr(c[2], "W");
  waves.push({label: `Critical ${i + 1}: 2D6 = ${s}, ${c[1]}`, dice: [arDie("d6", a, "C"), arDie("d6", b, "C")]});
  waves.push({label: `${c[1]}: +${c[2]} = ${r.t} damage`, dice: r.dice});
  let fire = 0, extra = "";
  if (s >= 11) { const f = arRollExpr("D3", "W"); fire = f.t; waves.push({label: `On fire: D3 = ${f.t} damage`, dice: f.dice}); extra = `, on fire (+${f.t})`; }
  return {s, c, dmg: r.t + fire, txt: `2D6 ${s}: ${c[1]} +${r.t}${c[3] && s <= 3 ? ", drops one speed level" : ""}${extra}`};
}
function arDo(k) {
  ard.lastRoll = k;
  const waves = [];
  if (k === "shoot") {
    const m = arShotMod(), D = [];
    Object.keys(AR_WT).forEach(t => { for (let i = 0; i < ard.w[t]; i++) { const r = d(10), mm = m + (t === "IDW" ? -2 : ard.sm.far ? -1 : 0), hit = r !== 1 && r + mm >= 6; D.push({t, r, hit, crit: hit && (r === 10 || (t === "IDW" && r === 9)), mm}); } });
    waves.push({label: `Firing ${D.length} D10, hit on 6+ (${arSg(m)})`, dice: D.map(x => arDie("d10", x.r, x.t, x.hit))});
    let dmg = 0;
    const per = {}, lines = [];
    D.filter(x => x.hit && x.t !== "IDW").forEach(x => { per[x.t] = (per[x.t] || 0) + 1; dmg += AR_WT[x.t][1]; });
    const idw = D.filter(x => x.hit && x.t === "IDW");
    let idd = 0;
    if (idw.length) { const r = arRollExpr(idw.length + "D6", "IDW"); idd = r.t; waves.push({label: `Indirect damage: ${idw.length}D6 = ${r.t}`, dice: r.dice}); }
    const pb = ard.sm.pb && dmg > 0;
    if (pb) dmg *= 2;
    Object.keys(per).forEach(t => lines.push(`${arPl(per[t], AR_WT[t][0].toLowerCase() + " hit")} × ${AR_WT[t][1]}`));
    if (idw.length) lines.push(`${arPl(idw.length, "indirect hit")}: ${idd} (D6 each)`);
    dmg += idd;
    const crits = D.filter(x => x.crit).map((x, i) => arCritRoll(i, waves));
    const cd = crits.reduce((a, c) => a + c.dmg, 0);
    const drift = D.filter(x => x.t === "IDW" && !x.hit).map(() => { const a = d(6), b = d(10); waves.push({label: `Indirect miss drifts D6+2 = ${a + 2}" towards ${b}`, dice: [arDie("d6", a, "W"), arDie("d10", b, "W")]}); return `${a + 2}" towards D10 ${b}`; });
    const hits = D.filter(x => x.hit).length, tot = dmg + cd;
    const h = `<div class="ar-big"><b>${tot}</b> damage<small>${arPl(hits, "hit")} from ${D.length} D10${crits.length ? `, ${arPl(crits.length, "critical")}` : ""}</small></div>
      <ul class="ar-ul">${lines.map(l => `<li>${l}</li>`).join("")}${pb ? `<li>Point blank: direct damage doubled</li>` : ""}${crits.map(c => `<li>Critical, ${c.txt}</li>`).join("")}${drift.map(x => `<li>Missed indirect shot drifts ${x} (1 = north, clockwise). Hits whatever is under it; still on the target = dud.</li>`).join("")}</ul>`;
    arFinish(k, `Shoot · ${D.length} D10 ${arSg(m)}`, `${tot} dmg · ${hits} hit${hits === 1 ? "" : "s"}`, waves, `<b>${tot}</b> damage<small>${hits} of ${D.length} hit${crits.length ? `, ${crits.length} critical` : ""}${pb ? ", point blank ×2" : ""}</small>`, hits > 0, h, waves[0].dice.map(x => ({v: x.v, h: x.hit ? 1 : 0, m: x.dim ? 1 : 0, c: x.col[0], f: x.col[1]})));
  } else if (k === "crit") {
    const C = [];
    for (let i = 0; i < ard.cn; i++) C.push(arCritRoll(i, waves));
    const t = C.reduce((a, c) => a + c.dmg, 0);
    arFinish(k, `Critical hit${C.length > 1 ? "s ×" + C.length : ""}`, `+${t} dmg`, waves, `<b>+${t}</b> damage<small>${C.map(c => c.c[1]).join(", ")}</small>`, true, `<div class="ar-big"><b>+${t}</b> extra damage</div><ul class="ar-ul">${C.map(c => `<li>${c.txt}</li>`).join("")}</ul>`, waves.filter((w, i) => w.label.startsWith("Critical")).flatMap(w => w.dice).map(x => ({v: x.v, h: 0, m: 0, c: x.col[0], f: x.col[1]})));
  } else if (k === "wind" || k === "wind0") {
    if (k === "wind0") {
      const r = d(6); ard.wind = r <= 3 ? 6 : 2;
      waves.push({label: `Starting wind: D6 = ${r}`, dice: [arDie("d6", r, "W")]});
      arFinish("wind", "Starting wind", "From the " + AR_WIND[ard.wind].toLowerCase(), waves, `<b>${AR_WIND[ard.wind]}</b><small>The wind starts from the ${AR_WIND[ard.wind].toLowerCase()} (rolled ${r})</small>`, true, `<div class="ar-big"><b>${AR_WIND[ard.wind]}</b><small>Rolled ${r}: the wind starts from the ${AR_WIND[ard.wind].toLowerCase()}. Place the wind rose there.</small></div>`);
      return;
    }
    const a = d(6), b = d(6), s = a + b, was = ard.wind;
    let res = "No change", sh = 0;
    if (ard.full) { if (s === 2) res = "Becalmed: all ships −2 Movement this turn (minimum 0)"; else if (s === 3) sh = 1; else if (s === 11) sh = -1; else if (s === 12) res = "Wind swells: all ships +1 Movement this turn"; }
    else { if (s <= 4) sh = 1; else if (s >= 10) sh = -1; }
    if (sh) { ard.wind = (ard.wind + sh + 8) % 8; res = `Shifts one point ${sh > 0 ? "clockwise" : "anti-clockwise"}`; }
    waves.push({label: `Wind roll: 2D6 = ${s}`, dice: [arDie("d6", a, "W"), arDie("d6", b, "W")]});
    arFinish("wind", "Wind · 2D6 " + s, sh ? AR_WIND[was] + " → " + AR_WIND[ard.wind] : res.split(":")[0], waves, `<b>${res.split(":")[0]}</b><small>${sh ? `Now from the ${AR_WIND[ard.wind].toLowerCase()} (was ${AR_WIND[was].toLowerCase()})` : res.includes(":") ? res.split(": ")[1] : `Still from the ${AR_WIND[ard.wind].toLowerCase()}`}</small>`, true, `<div class="ar-big"><b>${res.split(":")[0]}</b><small>2D6 = ${s}. ${res.includes(":") ? res.split(": ")[1] + ". " : ""}The wind blows from the ${AR_WIND[ard.wind].toLowerCase()}${sh ? ` (was ${AR_WIND[was].toLowerCase()}): move the wind rose` : ""}.</small></div>`);
  } else if (k === "skill") {
    const T = AR_TESTS[ard.test], need = ARD_CREW[ard.crew][1];
    let m = T[1] + ard.tmod;
    if (ard.test === "fire" && ard.conc) m += 2;
    if (ard.test === "evade" && ard.smaller) m += 2;
    if (ard.test === "sand" && ard.size <= 3) m += 2;
    const r = d(6), pass = r !== 1 && r + m >= need;
    waves.push({label: `${T[0]}: D6${m ? " " + arSg(m) : ""}, pass on ${need}+`, dice: [arDie("d6", r, "W", pass)]});
    const out = [];
    if (ard.test === "nerve" || ard.test === "nervb") out.push(pass ? "The ship holds." : "The ship surrenders: place a surrendered marker.");
    if (ard.test === "evade") out.push(pass ? "Passed: the moving ship slips past (only one ship needs to pass)." : "Failed: if the other ship also fails, roll a collision.");
    if (ard.test === "fire") {
      if (pass) out.push("The fire is out: remove the blaze marker.");
      else if (r === 1 && !ard.conc) out.push("Natural 1: the ship explodes. Every other ship within 4\" takes D10 damage and the burning ship is removed.");
      else { const ex = ard.size <= 2 ? "D3" : ard.size === 3 ? "D6" : "D10", f = arRollExpr(ex, "W"); waves.push({label: `Fire damage: ${ex} = ${f.t}`, dice: f.dice}); out.push(`Still burning: ${ex} = <b>${f.t}</b> damage.${ard.conc ? " Concentrating: no change of speed, turn, repair, grapple or shooting this activation." : ""}`); }
    }
    if (ard.test === "sand") {
      if (pass) out.push("Crossed safely.");
      else { const ex = ["D3", "2D3", "3D3"][ard.speed], f = arRollExpr(ex, "W"); waves.push({label: `Sandbank damage: ${ex} = ${f.t}`, dice: f.dice}); out.push(`Takes ${ex} = <b>${f.t}</b> damage${ard.size >= 4 ? " and runs aground" : ""}.`); }
    }
    arFinish(k, T[0], (pass ? "Pass" : "Fail") + " · " + r + (m ? arSg(m) : ""), waves, `<b>${pass ? "PASSED" : "FAILED"}</b><small>Rolled ${r}${m ? ` ${arSg(m)} = ${r + m}` : ""}, needed ${need}+${r === 1 ? " (natural 1)" : ""}${out.length ? ". " + out.join(" ").replace(/<[^>]+>/g, "") : ""}</small>`, pass, `<div class="ar-big ${pass ? "ok" : "no"}"><b>${pass ? "Passed" : "Failed"}</b><small>Rolled ${r}${m ? ` ${arSg(m)} = ${r + m}` : ""}, needed ${need}+${r === 1 ? ", natural 1 always fails" : ""}</small></div>${out.length ? `<ul class="ar-ul">${out.map(o => `<li>${o}</li>`).join("")}</ul>` : ""}`);
  } else if (k === "board") {
    const R = ard.bd.map((b, i) => { const n = b.half || b.sur ? Math.ceil(b.n / 2) : b.n, m = b.m - (b.sur ? 1 : 0), v = []; let dm = 0; for (let j = 0; j < n; j++) { const r = d(10), hit = r + m >= 6; if (hit) dm += r === 10 ? 4 : 2; v.push(arDie("d10", r, i ? "A" : "S", hit)); } return {n, m, v, dm}; });
    R.forEach((x, i) => waves.push({label: `${i ? "Enemy" : "My ship"}: ${arPl(x.n, "D10")}${x.m ? " " + arSg(x.m) : ""}, deals ${x.dm} damage`, dice: x.v}));
    const res = R[0].dm === R[1].dm ? "Draw: nothing more happens" : R[0].dm > R[1].dm ? "My ship wins" : "Enemy ship wins";
    arFinish(k, "Boarding action", `${R[0].dm} – ${R[1].dm}`, waves, `<b>${res.split(":")[0]}</b><small>My ship deals ${R[0].dm}, the enemy deals ${R[1].dm}</small>`, R[0].dm >= R[1].dm, `<div class="ar-big"><b>${res.split(":")[0]}</b><small>My ship deals <b>${R[0].dm}</b> damage, the enemy deals <b>${R[1].dm}</b>.</small></div><ul class="ar-ul">${R[0].dm !== R[1].dm ? `<li>The ship that took more damage loses. If it is crippled it takes a nerve test at −1 and surrenders if it fails.</li>` : ""}<li>A ship whose damage reaches its Structure Points has lost its whole crew.</li></ul>`);
  } else if (k === "coll") {
    const fs = ard.cfs ? 5 : 0;
    if (!ard.cb) {
      const r = arRollExpr(ard.ca + "D10", "W");
      waves.push({label: `Hits terrain: ${ard.ca}D10${fs ? " +5" : ""} = ${r.t + fs}`, dice: r.dice});
      arFinish(k, "Collision with terrain", `${r.t + fs} dmg`, waves, `<b>${r.t + fs}</b> damage<small>${ARD_SIZE[ard.ca]} ship takes ${ard.ca}D10${fs ? " +5" : ""}</small>`, false, `<div class="ar-big"><b>${r.t + fs}</b> damage to the ship<small>${ard.ca}D10${fs ? " + 5 for full speed" : ""}. Terrain takes none.</small></div><ul class="ar-ul"><li>If it survives it drops one speed level (anchored or grounded: D3 damage instead), turns the minimum to clear the obstacle with its next move, and its activation ends.</li></ul>`);
      return;
    }
    const nA = 1 + Math.max(0, ard.ca - ard.cb), nB = 1 + Math.max(0, ard.cb - ard.ca), A = arRollExpr(nA + "D10", "S"), B = arRollExpr(nB + "D10", "A");
    const dA = Math.floor((A.t + fs) / (ard.ca === 1 ? 2 : 1)), dB = Math.floor((B.t + fs) / (ard.cb === 1 ? 2 : 1));
    waves.push({label: `Moving ship (${ARD_SIZE[ard.ca]}): ${nA}D10${fs ? " +5" : ""}${ard.ca === 1 ? ", halved" : ""} = ${dA} to the other ship`, dice: A.dice});
    waves.push({label: `Other ship (${ARD_SIZE[ard.cb]}): ${nB}D10${fs ? " +5" : ""}${ard.cb === 1 ? ", halved" : ""} = ${dB} to the moving ship`, dice: B.dice});
    arFinish(k, "Collision", `${dB} / ${dA} dmg`, waves, `<b>${dB} – ${dA}</b><small>Moving ship takes ${dB}, the other ship takes ${dA}</small>`, true, `<div class="ar-big"><b>${dB}</b> to the moving ship · <b>${dA}</b> to the other ship</div><ul class="ar-ul"><li>Damage is applied to both at the same time.</li><li>Survivors drop one speed level (anchored or grounded: D3 damage instead). The moving ship turns the minimum to clear and its activation ends.</li></ul>`);
  } else if (k === "repair") {
    const b = (ard.crew === "v" ? 2 : 0) + (ard.size >= 4 ? 2 : 0), r = d(6);
    waves.push({label: `Repair: D6${b ? " +" + b : ""} = ${r + b}`, dice: [arDie("d6", r, "W", true)]});
    arFinish(k, "Repair", `−${r + b} dmg`, waves, `<b>${r + b}</b> damage repaired<small>Rolled ${r}${b ? ` +${b}` : ""}</small>`, true, `<div class="ar-big ok"><b>${r + b}</b> damage removed<small>Rolled ${r}${b ? ` +${b}` : ""}</small></div>`);
  } else if (k === "cast" || k === "dispel") {
    const r = d(6), add = k === "cast" ? ard.tier : 0, ok = r !== 1 && (r + add >= ard.cv || (k === "cast" && r === 6));
    waves.push({label: `${k === "cast" ? "Casting" : "Dispel"}: D6${add ? " +" + add : ""}, need ${ard.cv}`, dice: [arDie("d6", r, k === "cast" ? "S" : "A", ok)]});
    const note = k === "cast" && r === 6 ? "Natural 6: it works and cannot be dispelled." : r === 1 ? "Natural 1 always fails." : "";
    arFinish("magic", k === "cast" ? "Cast spell" : "Dispel", (ok ? "Success" : "Fail") + " · " + (r + add), waves, `<b>${ok ? (k === "cast" ? "CAST" : "DISPELLED") : "FAILED"}</b><small>Rolled ${r}${add ? ` +${add} = ${r + add}` : ""}, needed ${ard.cv}. ${note}</small>`, ok, `<div class="ar-big ${ok ? "ok" : "no"}"><b>${ok ? (k === "cast" ? "Spell cast" : "Spell dispelled") : "Failed"}</b><small>Rolled ${r}${add ? ` +${add} = ${r + add}` : ""}, needed ${ard.cv}. ${note}</small></div>`);
  } else if (k === "scn") {
    let sa = ard.scb === "sa", pre = "";
    if (ard.scb === "both") { const b = d(6); sa = b >= 4; pre = `D6 ${b}: ${sa ? "Seas Aflame" : "rulebook"} table. `; waves.push({label: `Which book: D6 = ${b}`, dice: [arDie("d6", b, "W", true)]}); }
    const r = d(10), L = sa ? AR_SCN_SA : AR_SCN;
    waves.push({label: "Scenario: D10", dice: [arDie("d10", r, "W", true)]});
    arFinish(k, "Scenario", L[r - 1], waves, `<b>${L[r - 1]}</b><small>${pre}Rolled ${r}</small>`, true, `<div class="ar-big ok"><b>${L[r - 1]}</b><small>${pre}Rolled ${r}${sa ? " on the Seas Aflame table" : ""}. <a href="#" data-openrules="scenarios">Open the Scenarios rules</a></small></div>`);
  } else if (k === "fship" || k === "ffight" || k === "fdodge") {
    const roll = (n, need, col) => { const v = []; let dm = 0, h = 0; for (let j = 0; j < n; j++) { const r = d(10), hit = r >= need || r === 10; if (hit) { h++; dm += r === 10 ? 4 : 2; } v.push(arDie("d10", r, col, hit)); } return {n, v, dm, h}; };
    if (k === "fship") {
      const mod = ard.fsz >= 4 ? 1 : ard.fsz === 1 ? -1 : 0, na = ard.fgr ? Math.ceil(ard.fa / 2) : ard.fa, nc = ard.fgr ? Math.ceil(ard.fcs / 2) : ard.fcs;
      const A = roll(na, 5 - mod, "S"), B = roll(nc, 7, "A");
      waves.push({label: `Flier: ${arPl(na, "D10")}, hits on ${5 - mod}+, ${A.dm} damage to the ship`, dice: A.v});
      waves.push({label: `Retaliation: ${arPl(nc, "D10")}, hits on 7+, ${B.dm} damage to the flier`, dice: B.v});
      arFinish("flier", "Flier attack", `${A.dm} – ${B.dm}`, waves, `<b>${A.dm}</b> to the ship, <b>${B.dm}</b> to the flier`, A.dm >= B.dm, `<div class="ar-big"><b>${A.dm} damage to the ship</b><small>${A.h} hits. Retaliation does <b>${B.dm}</b> to the flier (${B.h} hits).</small></div><ul class="ar-ul"><li>Apply damage to both. If the flier survives it may finish its move.</li><li>Boarding bonuses do not apply to retaliation.</li></ul>`);
    } else if (k === "ffight") {
      const A = roll(ard.fa, 5, "S"), B = roll(ard.fe, 5, "A");
      waves.push({label: `My flier: ${arPl(ard.fa, "D10")}, hits on 5+, ${A.dm} damage`, dice: A.v});
      waves.push({label: `Enemy flier: ${arPl(ard.fe, "D10")}, hits on 5+, ${B.dm} damage`, dice: B.v});
      arFinish("flier", "Flier fight", `${A.dm} – ${B.dm}`, waves, `I deal <b>${A.dm}</b>, enemy deals <b>${B.dm}</b>`, A.dm >= B.dm, `<div class="ar-big"><b>${A.dm} – ${B.dm}</b><small>My flier deals ${A.dm} damage, the enemy flier deals ${B.dm}.</small></div>`);
    } else {
      const A = roll(ard.fa, 7, "S");
      waves.push({label: `My flier: ${arPl(ard.fa, "D10")}, hits on 7+, ${A.dm} damage`, dice: A.v});
      arFinish("flier", "Flier vs dodge", `${A.dm} dmg`, waves, `<b>${A.dm}</b> damage to the dodging flier`, A.dm > 0, `<div class="ar-big"><b>${A.dm} damage</b><small>${A.h} hits on 7+. The dodging flier halves its Movement (round up) in its next activation.</small></div>`);
    }
  } else if (k.startsWith("q:")) {
    const t = k.slice(2);
    if (t === "D10 dir") { const r = d(10); waves.push({label: "Direction: D10", dice: [arDie("d10", r, "W")]}); arFinish("quick", "Direction D10", String(r), waves, `<b>${r}</b><small>1 points north, then clockwise around the rose</small>`, true, `<div class="ar-big"><b>${r}</b><small>Direction die: 1 points north, then clockwise.</small></div>`); return; }
    const ex = t === "2D6" ? (ard.qn * 2) + "D6" : t === "D6+2" ? "D6+2" : ard.qn + t, rows = [];
    let sum = 0;
    if (t === "D6+2" || t === "2D6") { for (let i = 0; i < ard.qn; i++) { const r = arRollExpr(t, "W"); sum += r.t; rows.push(r.t); waves.push({label: `${t} = ${r.t}`, dice: r.dice}); } }
    else { const r = arRollExpr(ex, "W"); sum = r.t; waves.push({label: `${ex}${t === "D3" ? " (D6 halved)" : ""} = ${r.t}`, dice: r.dice}); }
    arFinish("quick", (ard.qn > 1 ? ard.qn + "× " : "") + t, rows.length > 1 ? rows.join(", ") : String(sum), waves, `<b>${sum}</b><small>${rows.length > 1 ? "Each: " + rows.join(", ") : ex}</small>`, true, `<div class="ar-big"><b>${sum}</b><small>${rows.length > 1 ? "Each roll: " + rows.join(", ") + ". " : ""}${t === "D3" ? "D3 is a D6 halved, rounding up." : ""}</small></div>`);
  }
}
function arDiceClick(e) {
  const b = e.target.closest("[data-arroll],[data-arstep],[data-arset],[data-arcrew],[data-arwind],[data-arscb]");
  if (!b) return false;
  if (b.dataset.arroll) { if (b.disabled) return true; arDo(b.dataset.arroll); return true; }
  if (b.dataset.arstep) { const k = b.dataset.arstep; arPut(k, Math.max(+b.dataset.lo, Math.min(+b.dataset.hi, arGet(k) + +b.dataset.d))); }
  else if (b.dataset.arset) ard[b.dataset.arset] = +b.dataset.v;
  else if (b.dataset.arcrew) ard.crew = b.dataset.arcrew;
  else if (b.dataset.arwind) ard.wind = +b.dataset.arwind;
  else if (b.dataset.arscb) { ard.scb = b.dataset.arscb; ard.res = null; }
  arSave(); renderDice();
  return true;
}
function arDiceChange(e) {
  const t = e.target;
  if (t.dataset.archk) { arPut(t.dataset.archk, t.checked); if (t.dataset.archk === "sm.pb" && t.checked) ard.sm.far = false; if (t.dataset.archk === "sm.far" && t.checked) ard.sm.pb = false; }
  else if (t.dataset.arsel) ard[t.dataset.arsel] = t.value;
  else return false;
  arSave(); renderDice();
  return true;
}
