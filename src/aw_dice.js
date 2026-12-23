const AW_PF = Object.fromEntries(Object.entries(AW.faces).map(([c, L]) => [c, L]));
const AWD_LS = "ewp_aw_dice_v1";
const AW_BANDS = [["All Quiet", 1, 3], ["Low", 4, 8], ["Medium", 9, 13], ["High", 14, 17], ["Maximum", 18, 18]];
const awBand = t => t <= 3 ? 0 : t <= 8 ? 1 : t <= 13 ? 2 : 3;
const awNerveMax = {Low: 8, Medium: 13, High: 17};
const AW_PANIC = {"Flee!": "Run 8\" straight away from the nearest enemy. No more actions.", "Terrified!": "Only one action this turn.", "Quiet!": "Only one action, and it may not make NOISE or MAYHEM.", "Scream!": "Make NOISE, then take one more action. The Threat goes up by 1.", "Berserk!": "Act normally, with 1 more red die in melee attacks. The Threat goes up by 1."};
const AW_WD = [0, 1, 3, 6, 10, 15];
const awVal = x => parseInt(AW_PF[x.c][x.i], 10) || 0;
const awHs = x => /!$/.test(AW_PF[x.c][x.i]) && x.c !== "Y";
const awShield = x => AW_PF.K[x.i] === "S";
const awRollP = (s, rnd) => s.split("").sort((a, b) => "BWRKY".indexOf(a) - "BWRKY".indexOf(b)).map(c => ({c, i: rnd(6) - 1}));
const awSum = L => L.reduce((a, x) => a + awVal(x), 0);
const awHsN = L => L.filter(awHs).length;
const awDie = x => ({kind: "aw" + x.c, face: x.i, v: AW_PF[x.c][x.i] || " ", hit: false, dim: false, col: AW_PCOL[x.c]});
const AW_SPLAT = (() => { let d = ""; for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9, r = i % 2 ? [6.4, 7.2, 6.8][i % 3] : [11, 9.4, 12.2, 10][i % 4]; d += `${i ? "L" : "M"}${(24 + Math.cos(a) * r).toFixed(1)} ${(24 + Math.sin(a) * r).toFixed(1)}`; } return d + "Z"; })();
const AW_SHIELD = "M24 4 28 9 34 7 35 13 42 14 39 20 44 24 41 30C39 38 32 42 24 45 16 42 9 38 7 30L4 24 9 20 6 14 13 13 14 7 20 9ZM24 13 21.6 20.4H14L20.2 25 17.8 32.4 24 27.8 30.2 32.4 27.8 25 34 20.4H26.4Z";
const awSpots = n => n === 1 ? [[0, 0, 1.15]] : n === 2 ? [[-10, -10, .85], [10, 10, .85]] : [[-12, -12, .8], [0, 0, .8], [12, 12, .8]];
function awFaceSvg(c, v) {
  if (c === "Y") return `<span class="aw-yt">${esc(v)}</span>`;
  const n = parseInt(v, 10) || 0, hs = /!$/.test(v), o = [];
  if (v === "S") o.push(`<path fill="currentColor" fill-rule="evenodd" d="${AW_SHIELD}"/>`);
  else if (n) awSpots(n).forEach(([x, y, s]) => o.push(`<path fill="currentColor" transform="translate(${24 + x} ${24 + y}) scale(${s}) translate(-24 -24)" d="${AW_SPLAT}"/>`));
  if (hs) o.push(`<text x="${n === 3 ? 36 : 35}" y="20" font-size="24" font-weight="900" text-anchor="middle" fill="currentColor" font-family="Arial,sans-serif">!</text>`);
  return `<svg class="hfsym" viewBox="0 0 48 48" aria-hidden="true">${o.join("")}</svg>`;
}
function awPaintF(x, c, v, ink) {
  const n = parseInt(v, 10) || 0;
  x.save();
  x.fillStyle = ink; x.textAlign = "center"; x.textBaseline = "middle";
  if (c === "Y") { x.font = "bold 50px Barlow Condensed, Arial Narrow, sans-serif"; x.fillText(v.toUpperCase(), 128, 132, 220); x.restore(); return; }
  x.translate(128, 128); x.scale(3.9, 3.9); x.translate(-24, -24);
  if (v === "S") x.fill(new Path2D(AW_SHIELD), "evenodd");
  else if (n) awSpots(n).forEach(([a, b, s]) => { x.save(); x.translate(24 + a, 24 + b); x.scale(s, s); x.translate(-24, -24); x.fill(new Path2D(AW_SPLAT)); x.restore(); });
  if (/!$/.test(v)) { x.font = "900 24px Arial, sans-serif"; x.fillText("!", n === 3 ? 36 : 35, 13); }
  x.restore();
}
const awChip = x => `<i class="aw-chipd${x.c === "Y" ? " w" : ""}" style="background:${AW_PCOL[x.c][0]};color:${AW_PCOL[x.c][1]}">${awFaceSvg(x.c, AW_PF[x.c][x.i])}</i>`;

const AWD_MENU = [["melee", "Melee", "Two sides, winner and damage"], ["shoot", "Shooting", "Shoot against Defense, with cover"], ["panic", "Panic", "Threat against Nerve"], ["black", "Black dice", "Walkers stand up, Bitten, Hold Your Nerve"], ["any", "Any dice", "Your own pool"], ["threat", "Threat Tracker", "Keep the Threat here"]];
let awd = {threat: 1, nerve: "Medium", bn: 1, bk: "stand", an: {R: 1, W: 0, B: 0},
  melee: [{f: "", R: 0, W: 1, B: 0, d: 0, wk: 0}, {f: "w1", R: 1, W: 0, B: 0, d: 0, wk: 1}], shoot: [{f: "", R: 2, W: 0, B: 1, d: 0, wk: 0}, {f: "w", R: 1, W: 0, B: 0, d: 1, wk: 1}], bar: 0, car: 0, ini: 0, res: null, spec: null, last: null};
try { const sv = JSON.parse(store(true, AWD_LS) || "null"); if (sv) Object.assign(awd, sv, {res: null, spec: null, last: null}); } catch (e) {}
const awdSave = () => store(false, AWD_LS, JSON.stringify(Object.assign({}, awd, {res: null, spec: null, last: null})));
const awdGet = k => k.split(".").reduce((o, x) => o[x], awd);
function awdPut(k, v) { const p = k.split("."), l = p.pop(); p.reduce((o, x) => o[x], awd)[l] = v; }
const awdStep = (key, lo, hi, lab) => `<div class="drow"><span class="hint">${lab}</span><span class="stepper"><button data-awdstep="${key}" data-d="-1" data-lo="${lo}" data-hi="${hi}" aria-label="${esc(stripTags(lab))} down">−</button><b style="min-width:30px;text-align:center">${awdGet(key)}</b><button data-awdstep="${key}" data-d="1" data-lo="${lo}" data-hi="${hi}" aria-label="${esc(stripTags(lab))} up">+</button></span></div>`;
const awdSet = (key, lab, L) => `<div class="drow"><span class="hint">${lab}</span>${L.map(([v, t]) => `<button class="qn ${awdGet(key) === v ? "on" : ""}" data-awdset="${key}" data-v="${v}">${t}</button>`).join("")}</div>`;
const awdPips = c => `<i class="aw-pip" style="--p:${AW_PCOL[c][0]}"></i> ${AW_PN[c][0].toUpperCase() + AW_PN[c].slice(1)}`;
const awdRead = (ch, t) => `<p class="hint" style="margin:8px 0 0"><a href="#" data-openrules="${ch}">Read the ${t} rules</a></p>`;
const awdPool = S => "B".repeat(S.B) + "W".repeat(S.W) + "R".repeat(S.R);
function awdFighters() {
  const l = awCurList() || awLists[0], L = [];
  if (l) awClean(l).units.forEach(m => L.push([m.id, awChar(m.u).n, awChar(m.u), m.e]));
  AW.chars.concat(awOwn).forEach(c => L.push([c.id, c.n, c, []]));
  return {l, L};
}
function awdLoad(v, k) {
  const S = awd[v][k], sh = v === "shoot", w = /^w(\d?)$/.exec(S.f);
  let p = "";
  if (w) { S.wk = +w[1] || 1; S.d = sh ? 1 : 0; p = "R".repeat(sh || S.d ? 1 : AW_WD[S.wk]); }
  else {
    const f = awdFighters().L.find(x => x[0] === S.f);
    if (!f) return;
    S.wk = 0;
    const eq = f[3].map(id => AW_EQ[id]), best = key => eq.map(q => q[key] || "").sort((a, b) => b.length - a.length || (b > a ? 1 : -1))[0] || "";
    if (!sh && !f[2].m) S.d = 1;
    p = sh && !k ? f[2].s + best("s") : S.d || sh ? f[2].d : f[2].m + best("m");
  }
  ["R", "W", "B"].forEach(c => { S[c] = p.split(c).length - 1; });
}
function awdSide(v, k) {
  const S = awd[v][k], F = awdFighters(), sh = v === "shoot", nm = sh ? ["Shooter", "Target"][k] : ["Side A", "Side B"][k];
  const o = (id, n) => `<option value="${esc(id)}"${S.f === id ? " selected" : ""}>${esc(n)}</option>`, nG = F.l ? F.l.units.length : 0;
  return `<h3 class="hfd-h">${nm}</h3><div class="drow"><select data-awdf="${v}.${k}" aria-label="${nm}">${o("", "Set the dice myself")}${sh && !k ? "" : `<optgroup label="Walkers">${sh ? o("w", "Walker") : [1, 2, 3, 4, 5].map(n => o("w" + n, `${n} Walker${n > 1 ? "s" : ""}`)).join("")}</optgroup>`}${nG ? `<optgroup label="${esc(F.l.name)}">${F.L.slice(0, nG).map(x => o(x[0], x[1])).join("")}</optgroup>` : ""}<optgroup label="Survivors">${F.L.slice(nG).map(x => o(x[0], x[1])).join("")}</optgroup></select></div>
    ${sh || S.wk ? "" : awdSet(`${v}.${k}.d`, "", [[0, "Attack"], [1, "Defend"]])}${["B", "W", "R"].map(c => awdStep(`${v}.${k}.${c}`, 0, 15, awdPips(c))).join("")}${S.f ? "" : `<label class="ct ar-ck"><input type="checkbox" data-awdchk="${v}.${k}.wk" ${S.wk ? "checked" : ""}> <span>This side is Walkers</span></label>`}`;
}
function awdPanel(v) {
  if (v === "melee") return `${awdSide(v, 0)}${awdSide(v, 1)}${awd.melee[0].wk || awd.melee[1].wk ? "" : awdSet("ini", "Initiative", [[0, "Side A"], [1, "Side B"]])}<button class="rollbtn wide" data-awdroll="melee">Fight</button>${awdRead("melee", "Melee")}`;
  if (v === "shoot") return `${awdSide(v, 0)}${awdSide(v, 1)}${awdStep("bar", 0, 6, "Barriers in the way (+1 red each)")}${awdStep("car", 0, 4, "Cars in the way (+1 white each)")}<button class="rollbtn wide" data-awdroll="shoot">Shoot</button>${awdRead("shooting", "Shooting")}`;
  if (v === "panic") return `${awdStep("threat", 1, 18, "Threat")}${awdSet("nerve", "Nerve", AW.nerve.map(n => [n, n]))}<p>${awd.threat > awNerveMax[awd.nerve] ? `<b>The Threat is above ${awd.nerve}: roll for Panic.</b>` : `The Threat is not above ${awd.nerve}. No Panic.`}</p><button class="rollbtn wide" data-awdroll="panic">Roll the Panic die</button><p class="hint">The guide shows five results for this die. The sixth face is a guess: Terrified!</p>${awdRead("actions", "Panic")}`;
  if (v === "black") return `${awdSet("bk", "Roll for", [["stand", "Prone Walkers"], ["bite", "Bitten"], ["nerve", "Hold Your Nerve"], ["ammo", "Out of ammo"]])}${awd.bk === "nerve" || awd.bk === "ammo" ? "" : awdStep("bn", 1, 15, "How many")}<button class="rollbtn wide" data-awdroll="black">Roll</button>${awdRead("the turn", "End phase")}`;
  if (v === "threat") { const b = awd.threat > 17 ? 4 : awBand(awd.threat); return `<div class="aw-dial b${b}"><button class="tbtn" data-awdstep="threat" data-d="-1" data-lo="1" data-hi="18" aria-label="Threat down">−</button><div><b>${awd.threat}</b><span>${AW_BANDS[b][0]}</span></div><button class="tbtn" data-awdstep="threat" data-d="1" data-lo="1" data-hi="18" aria-label="Threat up">+</button></div><div class="aw-dialb">${AW_BANDS.map(([n, a, z], i) => `<span class="b${i}${i === b ? " on" : ""}">${n}<small>${a}${z > a ? "–" + z : ""}</small></span>`).join("")}</div>${awdRead("the turn", "Threat")}`; }
  return `${["B", "W", "R"].map(c => awdStep(`an.${c}`, 0, 15, awdPips(c))).join("")}<button class="rollbtn wide" data-awdroll="any" ${awdPool(awd.an) ? "" : "disabled"}>Roll</button><p class="hint">Use a blue or white die for Walkers that move or enter in the Event phase.</p>`;
}
const AWD_ICO = k => k === "threat" ? `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19" fill="none" stroke="currentColor" stroke-width="3"/><path d="M24 24 36 14M24 5v6M5 24h6M37 24h6M24 37v6" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="24" r="4" fill="currentColor"/></svg>` : {melee: VGD_ICO.melee, shoot: ICON_TGT, panic: VGD_ICO.nerve, black: awFaceSvg("K", "S"), any: awFaceSvg("R", "3!")}[k];
function renderAwDice() {
  const v = AWD_MENU.some(x => x[0] === dview) ? dview : "menu";
  dview = v;
  let h = "";
  if (v === "menu") h += `<div class="dsec"><div class="dmenu ar5 hfd-m">${AWD_MENU.map(([k, b, s]) => `<button class="dbig" data-view="${k}">${AWD_ICO(k)}<b>${esc(b)}</b><small>${s}</small></button>`).join("")}</div>
    <div class="drow" style="margin:12px 0 0;gap:16px"><label class="ct" style="color:var(--text)"><input type="checkbox" id="d3d" ${dice.anim3d ? "checked" : ""}> 3D dice</label><label class="ct" style="color:var(--text)"><input type="checkbox" id="dsnd" ${dice.sound ? "checked" : ""}> Sound</label></div></div>`;
  else {
    h += `<div class="dsec dback"><button class="ibtn" data-view="menu">‹ Back</button><h3 style="margin:0">${esc(AWD_MENU.find(x => x[0] === v)[1])}</h3></div><div class="dsec ar-p hfd-p">${awdPanel(v)}</div>`;
    if (awd.res && awd.res.v === v) h += `<div class="dsec ar-res"><h3>Result</h3>${awd.res.h}</div>`;
  }
  $("#diceBody").innerHTML = h + logHtml();
}
function awdFinish(v, title, big, small, good, waves, list, names) {
  const W = waves.filter(w => w.dice.length), all = W.flatMap(w => w.dice);
  if (W.length === 1) W[0].res = "";
  awd.res = {v, h: `<div class="ar-big ${good === true ? "ok" : good === false ? "no" : ""}"><b>${big}</b><small>${small}</small></div>${W.map(w => `<p class="aw-dr">${w.label ? `<span>${esc(w.label)}</span>` : ""}${w.dice.map(awChip).join("")}</p>`).join("")}${list && list.length ? `<ul class="ar-ul">${list.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}`};
  awd.spec = {waves: W, good: good !== false, sum: `<b>${big}</b><small>${small}</small>`};
  dlog.unshift({id: uidGen(), t: Date.now(), kind: "aw", title, total: big, arc: all.slice(0, 40).map(x => ({v: x.c === "K" ? awShield(x) ? "★" : "–" : x.c === "Y" ? AW_PF.Y[x.i].slice(0, 4) : AW_PF[x.c][x.i], h: 0, m: 0, c: AW_PCOL[x.c][0], f: AW_PCOL[x.c][1]}))});
  dlog = dlog.slice(0, 60); saveLog(); awdSave(); renderDice();
  const again = awd.last;
  if (W.length) play3D("sk", {theme: "aw", names: names || ["", ""], again: () => awdDo(again), build: () => ({good: awd.spec.good, sum: awd.spec.sum, waves: W.map(w => ({label: w.label, who: w.who, res: w.res, dice: w.dice.map(awDie)}))})});
}
const awTot = L => `${awSum(L)}${awHsN(L) ? ` <small>${awHsN(L)} Headshot${awHsN(L) > 1 ? "s" : ""}</small>` : ""}`;
const awPl = (n, a, b) => `${n} ${n === 1 ? a : b || a + "s"}`;
function awdDo(k) {
  awd.last = k;
  const waves = [], list = [];
  if (k === "melee" || k === "shoot") {
    const sh = k === "shoot", [A, B] = awd[k], a = awRollP(awdPool(A), d), b = awRollP(awdPool(B) + (sh ? "R".repeat(awd.bar) + "W".repeat(awd.car) : ""), d), na = awSum(a), nb = awSum(b);
    const N = sh ? ["Shooter", "Target"] : ["Side A", "Side B"].map((n, i) => [A, B][i].wk ? "Walkers" : n);
    waves.push({label: sh ? "Shoot" : `${N[0]} ${A.d ? "defend" : "attack"}`, who: 0, dice: a, res: awTot(a)}, {label: sh ? "Defense" : `${N[1]} ${B.d ? "defend" : "attack"}`, who: 1, dice: b, res: awTot(b)});
    const w = na > nb ? 0 : nb > na ? 1 : sh ? 1 : A.wk && !B.wk ? 1 : B.wk && !A.wk ? 0 : awd.ini, W = [A, B][w], L = [A, B][1 - w], wd = w ? b : a, diff = Math.abs(na - nb), hs = awHsN(wd);
    let big, small = `${na} against ${nb}`;
    if (sh && w) big = "No damage";
    else if (W.d) { big = `${N[w]} hold`; list.push("The winners defended, so there is no damage", "The losers are pushed back 1\""); }
    else {
      const dm = diff ? diff + (L.wk ? 0 : hs) : 0;
      big = sh ? dm ? awPl(dm, "damage", "damage") : "No damage" : `${N[w]} win`;
      if (!sh) list.push("The losers are pushed back 1\"");
      if (dm && !sh) list.push(L.wk ? `${awPl(dm, "damage", "damage")} to share out. Each damaged Walker is laid prone` : `${awPl(dm, "damage", "damage")}`);
      if (dm && L.wk && hs) list.push(sh ? "Headshot: the Walker is removed" : `${awPl(hs, "Headshot")}: that many damaged Walkers are removed`);
      if (dm && !L.wk && hs) list.push(`${hs} of it comes from Headshots. If this kills, no Walker is placed`);
      if (dm && W.wk && hs) list.push("The Survivor is Bitten");
      if (!dm && !sh) list.push("A draw: no damage");
    }
    if (hs && sh || sh && awHsN(a)) { const m = awRollP("K", d); waves.push({label: "Out of ammo?", who: 0, dice: m, res: awShield(m[0]) ? "Still loaded" : "Out of ammo"}); list.push(awShield(m[0]) ? "The weapon is still loaded" : "Out of ammo: reload before the next shot"); }
    if (sh) list.push("Handguns make MAYHEM: +1 Threat, then every eligible Walker within 10\" moves");
    return awdFinish(k, sh ? "Shooting" : "Melee", big, small, sh ? !w : undefined, waves, list, N);
  }
  if (k === "panic") { const y = awRollP("Y", d), n = AW_PF.Y[y[0].i]; return awdFinish(k, "Panic", n, AW_PANIC[n], n === "Berserk!" ? undefined : false, [{label: "Panic die", who: -1, dice: y, res: n}]); }
  if (k === "black") {
    const one = awd.bk === "nerve" || awd.bk === "ammo", L = awRollP("K".repeat(one ? 1 : awd.bn), d), s = L.filter(awShield).length, f = L.length - s;
    const T = {stand: [`${s} stand up`, `${f} stay down`, "Prone Walkers"], bite: [f ? `${f} lose 1 health` : "Nobody loses health", awPl(s, "shield"), "Bitten"], nerve: [s ? "Threat goes down by 1" : "No change", s ? "Shield" : "Blank", "Hold Your Nerve"], ammo: [s ? "Still loaded" : "Out of ammo", s ? "Shield" : "Blank", "Out of ammo?"]}[awd.bk];
    return awdFinish(k, T[2], T[0], T[1], one ? !!s : undefined, [{label: T[2], who: -1, dice: L, res: T[0]}]);
  }
  const L = awRollP(awdPool(awd.an), d);
  awdFinish("any", "Dice", String(awSum(L)), awHsN(L) ? awPl(awHsN(L), "Headshot") : "No Headshots", undefined, [{label: "Roll", who: -1, dice: L, res: awTot(L)}]);
}
function awDiceClick(e) {
  const b = e.target.closest("[data-awdroll],[data-awdstep],[data-awdset]");
  if (!b) return false;
  const x = b.dataset;
  if (x.awdroll) { if (!b.disabled) awdDo(x.awdroll); return true; }
  if (x.awdstep) { awdPut(x.awdstep, Math.max(+x.lo, Math.min(+x.hi, awdGet(x.awdstep) + +x.d))); }
  else { awdPut(x.awdset, isNaN(+x.v) ? x.v : +x.v); const m = /^(melee|shoot)\.(\d)\.d$/.exec(x.awdset); if (m) awdLoad(m[1], +m[2]); }
  awdSave(); renderDice();
  return true;
}
function awDiceChange(e) {
  const x = e.target.dataset;
  if (x.awdf) { const [v, k] = x.awdf.split("."); awd[v][k].f = e.target.value; if (e.target.value) awdLoad(v, +k); }
  else if (x.awdchk) awdPut(x.awdchk, e.target.checked ? 1 : 0);
  else return false;
  awdSave(); renderDice();
  return true;
}
