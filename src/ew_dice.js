const EWD_LS = "ewp_ew_dice_v1";
const EWD_MAX3D = 80;
const EWD_ORD_SH = [
  ["hl", "Hold the Line!: Shoot value improved by 1", "gcps", 0],
  ["dc", "Deadly Crossfire <b>+1</b> to hit and to damage", "marauders", 0],
  ["hva", "High Velocity Ammo vs Vehicle, Walker or Super-heavy: AP <b>+1</b>", "enforcers", 0],
  ["noh", "Noh Charger: AP <b>+1</b>", "asterians", 0],
  ["tri", "Triclinic Shards on the target <b>+1</b>", "nameless", 0],
  ["bur", "Overwatch fire at a Burrowing Attack <b>−1</b>", "veer-myn", 1],
  ["scr", "‘Tis but a Scratch: Save 6+, or re-roll failed Saves", "forge-fathers", 1],
  ["inf", "Infection: target has Save 6+", "plague", 1]
];
const EWD_ORD_AS = [
  ["nar", "Narcotic Frenzy <b>+1</b>", "veer-myn", 0],
  ["bur", "Burrowing Attack: ignores Hindered, exploding 8s to hit", "veer-myn", 0],
  ["tear", "Tear Apart: AP <b>+1</b>", "plague", 0],
  ["tri", "Triclinic Shards on the target <b>+1</b>", "nameless", 0],
  ["ship", "Assault Ship: disembarked from the Drakon <b>+1</b>", "enforcers", 0],
  ["vib", "Vibroshield on the attacker: half the dice", "asterians", 1],
  ["scr", "‘Tis but a Scratch: Save 6+, or re-roll failed Saves", "forge-fathers", 1],
  ["inf", "Infection: target has Save 6+", "plague", 1]
];
const EWD_MENU = [
  ["ewsh", "Shoot", "Hit, damage, save", "shoot"],
  ["ewas", "Assault", "Close combat", "board"],
  ["ewsc", "Scatter", "Blast, Orbital", "tgt"],
  ["ewnv", "Nerve", "Pins, lost assaults", "crit"],
  ["cmd", "Command", "Command Dice", "cmd"],
  ["ewin", "Initiative", "D8 roll-off", "coll"],
  ["ewpr", "Set-up", "Recon, Intel, objectives", "skill"],
  ["scn", "Scenario", "Charts, Round 6", "scn"],
  ["ewts", "Other Rolls", "Buildings, transports, 5+", "quick"],
  ["d8", "D8", "Any number of dice", "d8"]
];
const EWD_BLANK = {
  auto: false,
  sh: {f: "my", u: "", w: "", wn: "", rng: 0, n: 6, ad: 1, need: 5, ap: 0, sus: false, vic: false, ic: false, aa: false, pinK: false, dem: false, cor: false, bl: 0, ind: false, indO: false, ts: false, cb: 3, fl: false, pin: false, cov: false, eng: false, eb: false, el: 0, om: 0, hl: false, dc: false, hva: false, noh: false, tri: false, bur: false, scr: false, inf: false},
  as: {f: "my", u: "", w: "", wn: "", inft: false, bike: false, n: 6, ad: 1, need: 5, ap: 0, sus: false, vic: false, dem: false, cor: false, hin: false, pin: false, rsv: false, dis: false, tb: false, om: 0, nar: false, bur: false, tear: false, tri: false, ship: false, vib: false, scr: false, inf: false},
  tg: {f: "asterians", u: "", ar: 5, sv: 0, res: 0, bases: 6, hvy: false, stl: false, fly: false, big: false, apc: false, unf: false, vw: false, inb: false, cap: 0},
  sc: {n: 1, bl: 1, ind: true, ts: false, hb: false},
  nv: {mode: "pin", who: 0, ne: [5, 5], n: 1, two: false, unn: false, saf: 0, om: 0, bld: false, tow: false, blood: false, wiped: false, l: [0, 0]},
  ini: {r1: true, b: [{q: false, a: false, s: false}, {q: false, a: false, s: false}], last: 0, id: ""},
  pr: {m: null, e: {Black: 3, Orange: 0, Green: 0}, iv: 1, dy: 3},
  ts: {bap: 1, td: 1, tc: 2, tar: 5, tsv: 0, car: 5, csv: 0, con: 1, n: 1}
};
let ewd = Object.assign(JSON.parse(JSON.stringify(EWD_BLANK)), {res: null, spec: null, last: null, fl: null});
try {
  const sv = JSON.parse(store(true, EWD_LS) || "null");
  if (sv) Object.keys(EWD_BLANK).forEach(k => { if (sv[k] !== undefined && sv[k] !== null) ewd[k] = typeof EWD_BLANK[k] === "object" ? Object.assign(ewd[k], sv[k]) : sv[k]; });
  ["sh", "as", "tg"].forEach(k => { ewd[k].u = ""; if (k !== "tg") ewd[k].w = ""; });
} catch (e) {}
const ewdSave = () => store(false, EWD_LS, JSON.stringify(Object.assign({}, ewd, {res: null, spec: null, last: null, fl: null})));
const ewdGet = key => key.split(".").reduce((o, k) => o[k], ewd);
function ewdPut(key, v) { const p = key.split("."), l = p.pop(); p.reduce((o, k) => o[k], ewd)[l] = v; }
const ewdStep = (key, lo, hi, lab, fmt) => `<div class="drow"><span class="hint">${lab}</span><span class="stepper"><button data-ewdstep="${key}" data-d="-1" data-lo="${lo}" data-hi="${hi}" aria-label="${esc(lab)} down">−</button><b style="min-width:30px;text-align:center">${fmt ? fmt(ewdGet(key)) : ewdGet(key)}</b><button data-ewdstep="${key}" data-d="1" data-lo="${lo}" data-hi="${hi}" aria-label="${esc(lab)} up">+</button></span></div>`;
const ewdChk = (key, lab, off) => `<label class="ct ar-ck"${off ? ' style="opacity:.55"' : ""}><input type="checkbox" data-ewdchk="${key}" ${!off && ewdGet(key) ? "checked" : ""} ${off ? "disabled" : ""}> <span>${lab}</span></label>`;
const ewdPick = (key, lab, vals, fmt) => `<div class="drow"><span class="hint">${lab}</span>${vals.map(v => `<button class="qn ${ewdGet(key) === v ? "on" : ""}" data-ewdset="${key}" data-v="${v}">${fmt ? fmt(v) : v + "+"}</button>`).join("")}</div>`;
const ewdBtn = (k, lab, off) => `<button class="rollbtn wide" data-ewdroll="${k}" ${off ? "disabled" : ""}>${lab}</button>`;
const ewdRule = (ch, lab) => `<p class="hint" style="margin:8px 0 0"><a href="#" data-openrules="${ch}">Read ${lab}</a></p>`;
const ewdSide = s => s ? "Enemy" : "You";
const EWD_ICO = k => k === "tgt" ? ICON_TGT : k === "cmd" ? ICON_CMD : k === "scn" ? ICON_SCN : k === "d8" ? ICON_D8 : AR_ICO[k] || ICON_D8;

function ewdFacId(f) { return f === "my" ? (cur ? cur.faction : "") : f; }
function ewdUnits(f) {
  if (f !== "my") return FAC[f] ? FAC[f].units : [];
  if (!cur) return [];
  const seen = {};
  cur.companies.forEach(c => c.units.forEach(e => { const u = unitOf(e); if (u) seen[u.id] = u; }));
  return Object.values(seen);
}
function ewdProf(p) {
  const st = x => { const m = String(x).match(/(\d+)/); return m ? +m[1] : 0; };
  const type = p.t === "Command" ? (p.st || "Infantry") : p.t, k = p.k || [];
  const has = n => k.some(x => x.toLowerCase().startsWith(n.toLowerCase()));
  const num = n => { const m = (k.find(x => x.startsWith(n)) || "").match(/(\d+)/); return m ? +m[1] : 0; };
  const au = skAuraParse(k) || [], aura = (n, ao) => au.some(x => x.k === n && (ao || !x.ao)), as = au.find(x => x.k === "Save");
  const big = p.c === "Super-Heavy" || /super/i.test(type), sv = st(p.s[4]);
  return {type, big, vw: type === "Vehicle" || type === "Walker" || big, inft: type === "Infantry" || type === "Heavy Infantry", bike: type === "Bike", cmd: p.t === "Command",
    SH: st(p.s[1]), AS: st(p.s[2]), AR: st(p.s[3]), SV: as && as.sv ? (sv ? Math.min(sv, as.sv) : as.sv) : sv, res: num("Resilience"), cap: num("Capacity"),
    hvy: has("Heavy Armour"), stl: has("Stealthy") || aura("Stealthy"), fly: has("Fly"), apc: has("APC"), unf: has("Unflinching") || aura("Unflinching"), aura};
}
function ewdWeps(p, fid, melee) {
  const q = ewdProf(p), L = skWeapons(p).filter(w => w.a === !!melee && w.d > 0);
  const add = (n, r, a, k) => L.push(skWeapons({w: [["", n, r, String(a), k, 0]]})[0]);
  if (!melee) {
    if (fid === "forge-fathers" && q.inft) add("Born of Fire! (1 CP): Incendiary Grenades", "9", 1, "AP1, Ignores Cover, Pinning");
    if (fid === "gcps") L.filter(w => /Laser Rifle/i.test(w.n)).forEach(w => L.push(Object.assign({}, w, {n: `Blaze Away (1 CP): ${w.n}`, mx: Math.floor(w.mx / 2), d: w.d + 1})));
    if (q.cmd) add("Bombardment Fire stratagem", "999", 1, "AP1, Blast (4), Indirect (only), Pinning");
  } else if ((p.r || []).some(r => r[0] === "Thunderstomp")) add("Thunderstomp (vs a building)", "A", 1, "AP3, Demolisher");
  return L;
}
const ewdUnit = k => ewdUnits(ewd[k].f).find(u => String(u.id) === String(ewd[k].u));
function ewdSel(k, lab) {
  const S = ewd[k];
  if (S.f === "my" && !cur) S.f = k === "tg" ? "asterians" : "enforcers";
  const U = ewdUnits(S.f), p = ewdUnit(k);
  let h = `<div class="drow ew-sel"><span class="hint">${lab}</span><select data-ewdfac="${k}" aria-label="${lab} army">${cur ? `<option value="my" ${S.f === "my" ? "selected" : ""}>My list</option>` : ""}${DATA.factions.map(f => `<option value="${f.id}" ${S.f === f.id ? "selected" : ""}>${esc(f.n)}</option>`).join("")}</select>
    <select data-ewdunit="${k}" aria-label="${lab} unit"><option value="">Pick a unit (or set the numbers below)</option>${U.map(u => `<option value="${esc(u.id)}" ${String(S.u) === String(u.id) ? "selected" : ""}>${esc(u.n)}</option>`).join("")}</select></div>`;
  if (k !== "tg" && p) {
    const W = ewdWeps(p, ewdFacId(S.f), k === "as");
    h += W.length ? `<div class="drow ew-sel"><span class="hint">Weapon</span><select data-ewdwep="${k}">${W.map((w, i) => `<option value="${i}" ${String(S.w) === String(i) ? "selected" : ""}>${esc(w.n)}${w.a ? "" : ` (${w.mx > 900 ? "any range" : (w.mn ? w.mn + "-" : "") + w.mx + '"'})`}, ${w.d}D${w.k ? ", " + esc(w.k) : ""}</option>`).join("")}</select></div>` : `<p class="hint">${esc(p.n)} has no ${k === "as" ? "assault" : "ranged"} weapon.</p>`;
  }
  return h;
}
function ewdLoad(k, id) {
  ewd[k].u = id;
  const p = ewdUnit(k);
  if (!p) { ewd[k].u = ""; if (k !== "tg") { ewd[k].w = ""; ewd[k].wn = ""; ewd[k].rng = 0; ewd[k].inft = false; ewd[k].bike = false; } return; }
  const q = ewdProf(p);
  if (k === "tg") {
    Object.assign(ewd.tg, {ar: q.AR || 5, sv: q.SV, res: q.res, bases: p.b || 1, hvy: q.hvy, stl: q.stl, fly: q.fly, big: q.big, apc: q.apc, unf: q.unf, vw: q.vw, inb: false, cap: q.cap});
    return;
  }
  const S = ewd[k];
  S.n = p.b || 1; S.need = (k === "sh" ? q.SH : q.AS) || S.need; S.om = 0; S.pin = false;
  if (k === "sh") Object.assign(S, {fl: q.fly, cov: false, eng: false, eb: false, el: 0});
  else Object.assign(S, {inft: q.inft, bike: q.bike, hin: false, rsv: false, dis: false, tb: false});
  (k === "sh" ? EWD_ORD_SH : EWD_ORD_AS).forEach(o => { S[o[0]] = false; });
  ewdWep(k, 0);
}
function ewdWep(k, i) {
  const S = ewd[k], p = ewdUnit(k), w = p && ewdWeps(p, ewdFacId(S.f), k === "as")[i];
  if (!w) { S.w = ""; S.wn = ""; return; }
  const q = ewdProf(p), ml = k === "as";
  Object.assign(S, {w: String(i), wn: w.n, ad: w.d, ap: w.ap, sus: w.sus || q.aura("Sustained Attack", ml), vic: w.vic || q.aura("Vicious", ml), dem: w.dem, cor: w.cor});
  if (!ml) Object.assign(S, {rng: w.mx, ic: w.ic, aa: w.aa, pinK: w.pin, bl: w.blast, ind: w.indOnly, indO: w.indOnly, ts: w.ts});
  else S.tb = /^Thunderstomp/.test(w.n);
}

function ewdCalc(k) {
  const S = ewd[k], T = ewd.tg, m = [];
  let base = S.need, ap = S.ap, no = "";
  if (k === "sh") {
    const ind = !!S.bl && S.ind;
    if (ind) base = 5; else if (S.hl) base -= 1;
    if (!S.eb) {
      if ((S.cov || T.inb) && !S.ic && (!ind || T.inb)) m.push(["In Cover", -1]);
      if (T.fly && !S.aa) m.push(T.big ? ["Super-heavy flier", -1] : ["Flier", -2]);
      if (T.stl) m.push(["Stealthy", -1]);
      if (S.eng && T.big && !S.bl) m.push(["Super-heavy in an assault", -1]);
      if (S.dc) m.push(["Deadly Crossfire", 1]);
      if (S.tri) m.push(["Triclinic Shards", 1]);
      if (S.bur) m.push(["Burrowing Attack", -1]);
      if (T.fly && ind) no = "Indirect fire can't hit fliers.";
      if (T.fly && !S.fl && S.rng && S.rng <= 15) no = 'Weapons with a range of 15" or less can\'t shoot at fliers.';
    }
    if (S.pin) m.push(["Shooter pinned", -1]);
    if (S.hva) ap++;
    if (S.noh) ap++;
    if (S.eb && !S.dem) no = "Only Demolisher weapons can damage a building.";
  } else {
    const inb = T.inb && !S.tb;
    if ((S.hin || inb) && !S.bur) m.push([inb && !S.hin ? "Hindered (target in a building)" : "Hindered, Combat (-1)", -1]);
    if (S.bike && inb) m.push(["Bikes assaulting a building", -1]);
    if (S.pin) m.push(["Pinned", -1]);
    if (S.rsv) m.push(["Arrived from Reserve", -1]);
    if (S.ship) m.push(["Assault Ship", 1]); else if (S.dis) m.push(["Disembarked into the assault", -1]);
    if (S.tb) m.push(["Attacking the building", 1]);
    if (T.apc && S.inft && !S.tb) { m.push(["Infantry vs APC", 1]); ap++; }
    if (S.nar) m.push(["Narcotic Frenzy", 1]);
    if (S.tri && !S.tb) m.push(["Triclinic Shards", 1]);
    if (S.tear) ap++;
    if (S.tb && !S.dem) no = "Only Demolisher weapons can damage a building.";
  }
  if (S.om) m.push(["Other", S.om]);
  const mod = m.reduce((a, x) => a + x[1], 0), raw = base - mod;
  const nat8 = !(k === "sh" && !S.eb && T.fly && !S.fl && !S.aa && raw > 8);
  if (!nat8 && !no) no = "It needs more than 8, and a natural 8 doesn't hit a flier.";
  const sus = S.sus || (k === "sh" ? S.ic || !!S.bl : S.bur);
  let n = (k === "sh" && S.bl ? S.cb : S.n) * S.ad;
  if (k === "as" && S.vib) n = Math.floor(n / 2);
  return {m, mod, raw, need: Math.max(2, raw), nat8, sus, n, ap, no};
}
function ewdDmg(k, ap, dc) {
  const T = ewd.tg, sh = k === "sh", need = T.ar + (sh && T.inb ? 1 : 0) - ap - (dc ? 1 : 0);
  return {need: Math.max(2, need), no: need > 8, halve: sh && T.hvy && ap <= 0};
}
function ewdSaveVal(k, ener) {
  let v = ewd.tg.sv;
  if (ewd[k].inf) v = v ? Math.min(v, 6) : 6;
  const own = v;
  if (ewd[k].scr && !v) v = 6;
  if (ener && v) v = Math.max(2, v - 1);
  return {v, rr: !!(ewd[k].scr && own)};
}

const ewdD8 = (v, hit, who) => ({kind: "d8", v, hit: !!hit, dim: hit === false, col: who === undefined ? undefined : SK_DCOL[who]});
function ewdPool(n, need, ex, nat8) {
  const L = [];
  let q = n, b = 0;
  while (q > 0 && L.length < 400) {
    let nx = 0;
    for (let i = 0; i < q; i++) { const v = d(8), ok = v !== 1 && (v >= need || (nat8 && v === 8)); L.push({v, ok, b, rr: 0}); if (ex && ok && v === 8) nx++; }
    q = nx; b++;
  }
  return {L, need, ex, nat8};
}
const ewdOk = P => P.L.filter(x => x.ok).length;
const ewdFails = P => P.L.filter(x => !x.ok && !x.rr);
function ewdRe(P, max) {
  const F = ewdFails(P).slice(0, max), extra = [];
  F.forEach(x => { const v = d(8); x.v = v; x.ok = v !== 1 && (v >= P.need || (P.nat8 && v === 8)); x.rr = 1; });
  const ex = P.ex ? F.filter(x => x.ok && x.v === 8).length : 0;
  if (ex) { const B = ewdPool(ex, P.need, true, P.nat8); B.L.forEach(x => { x.b++; }); extra.push(...B.L); P.L.push(...B.L); }
  return {F, extra};
}
const ewdWv = (label, L) => ({label, dice: L.map(x => ewdD8(x.v, x.ok)).sort((a, b) => b.v - a.v)});
function ewdWaves(label, P) {
  const W = [ewdWv(label, P.L.filter(x => !x.b))], B = P.L.filter(x => x.b);
  if (B.length) W.push(ewdWv(`Exploding 8s! +${B.length} bonus ${B.length === 1 ? "die" : "dice"}`, B));
  return W;
}
const ewdChips = P => `<div class="lchips ew-ch">${P.L.slice().sort((a, b) => b.v - a.v).map(x => `<span class="lc ${x.ok ? "hit" : ""} ${x.b ? "bonus" : ""} ${x.ok && x.v === 8 && P.ex ? "ex" : ""} ${x.rr ? "lrr" : ""}">${x.v}</span>`).join("")}</div>`;

function ewdFinish(v, title, total, waves, sum, good, h, o = {}) {
  const W = waves.filter(w => w.dice.length), all = W.flatMap(w => w.dice);
  ewd.res = h ? {v, h} : null;
  ewd.spec = {waves: W, sum, good, again: o.again !== false, extra: o.next ? {txt: o.next[1], fn: () => setTimeout(() => ewdDo(o.next[0]), 0)} : null};
  const e = {id: uidGen(), t: Date.now(), kind: "ew", title, total};
  if (all.every(x => x.kind === "d8" && !x.col)) e.chips = all.slice(0, 60).map(x => ({v: x.v, hit: x.hit ? 1 : 0}));
  else e.arc = all.slice(0, 60).map(x => { const c = x.kind === "cmd" ? DIE_COL[x.color] : x.col || ["#2a2f38", "#f2f2f2"]; return {v: x.kind === "tgt" ? (x.hit ? "◎" : x.dist + '"') : x.v, h: x.hit ? 1 : 0, m: x.dim ? 1 : 0, c: c[0], f: c[1]}; });
  dlog.unshift(e);
  dlog = dlog.slice(0, 60); saveLog();
  ewdSave(); renderDice();
  if (W.length && all.length <= EWD_MAX3D) play3D("ew");
  else if (all.length > EWD_MAX3D) toast(`${all.length} dice: too many for the 3D view, the result is below`);
  const r = $("#diceBody .ar-res"); if (r && r.scrollIntoView) r.scrollIntoView({block: "nearest"});
}
function ewdRollSpec() {
  ewd.spec.waves.forEach(w => w.dice.forEach(x => {
    if (x.kind === "d8") x.face = R3.geo.d8vals.indexOf(x.v);
    if (x.kind === "tgt") { const o = TGT_FACES.map((v, i) => [v, i]).filter(([v]) => x.hit ? v === "hit" : v === x.dist); x.face = o[Math.floor(Math.random() * o.length)][1]; }
  }));
  return Object.assign({nosort: 1}, ewd.spec);
}

function ewdNext(F) {
  const H = ewdOk(F.hit);
  if (F.st === "hit") {
    if (F.bldOnly) return H && F.dem ? "bld" : "done";
    if (F.k === "sh" && ewd.tg.inb && F.dem && H) return "bld";
    return H && !ewdFD(F).no ? "dmg" : "done";
  }
  if (F.st === "bld") return F.col || F.bldOnly || ewdFD(F).no ? "done" : "dmg";
  if (F.st === "dmg") return ewdOk(F.dmg) && ewdSaveVal(F.k, F.ener).v ? "save" : "done";
  return "done";
}
const ewdFD = F => ewdDmg(F.k, Math.max(0, F.ap - (F.shock && F.ap > 0 ? 1 : 0)), F.dc);
function ewdStart(k) {
  const S = ewd[k], C = ewdCalc(k);
  if (C.no || !C.n) return;
  const F = ewd.fl = {k, st: "hit", ap: C.ap, dc: k === "sh" && S.dc, dem: S.dem, pinK: k === "sh" && S.pinK, cor: S.cor, vic: S.vic, bldOnly: k === "sh" ? S.eb : S.tb, bases: ewd.tg.bases, res: ewd.tg.res, cap: k === "sh" ? (S.bl ? S.cb : S.el || ewd.tg.bases) : ewd.tg.bases, hit: ewdPool(C.n, C.need, C.sus, C.nat8), nm: S.wn, tn: (ewdUnit("tg") || {}).n || "the target"};
  const w = ewdWaves(`${C.n}D8 to hit on ${C.raw > 8 ? "a natural 8" : C.need + "+"}`, F.hit);
  if (ewd.auto) { ewdAuto(F, w); return; }
  ewdShow(F, w, true);
}
function ewdStage(F, st) {
  if (st === "bld") {
    F.st = "bld";
    const need = 9 - F.ap, v = d(8);
    F.bv = v; F.bneed = need; F.col = v !== 1 && v >= need;
    return [{label: need > 8 ? "The building can't be damaged without AP" : `Demolisher: damage the building on ${Math.max(2, need)}+`, dice: [ewdD8(v, F.col)]}];
  }
  if (st === "dmg") {
    const D = ewdFD(F), h = ewdOk(F.hit), n = D.halve ? Math.ceil(h / 2) : h;
    F.st = "dmg"; F.half = D.halve; F.dmg = ewdPool(n, D.need, F.vic, false);
    return ewdWaves(`${n}D8 to damage on ${D.need}+${D.halve ? " (Heavy Armour: half the dice)" : ""}`, F.dmg);
  }
  const V = ewdSaveVal(F.k, F.ener), n = ewdOk(F.dmg);
  F.st = "save"; F.sv = ewdPool(n, V.v, false, false);
  const W = ewdWaves(`${n} Save ${n === 1 ? "die" : "dice"} on ${V.v}+`, F.sv);
  if (V.rr && ewdFails(F.sv).length) { const r = ewdRe(F.sv, 999); W.push(ewdWv("‘Tis but a Scratch: failed Saves re-rolled", r.F)); }
  return W;
}
function ewdAuto(F, W) {
  let g = 0, n;
  while ((n = ewdNext(F)) !== "done" && g++ < 5) W.push(...ewdStage(F, n));
  ewdShow(F, W, true);
}
function ewdOut(F) {
  if (F.bldOnly) return {rem: 0, use: 0, left: 0};
  if (F.col) return {rem: F.bases, use: 0, left: F.bases, all: 1};
  const left = (F.dmg ? ewdOk(F.dmg) : 0) - (F.sv ? ewdOk(F.sv) : 0), use = Math.min(F.res, Math.ceil(left / 2));
  const l2 = Math.max(0, left - use * 2);
  return {left: l2, use, rem: Math.min(l2, F.cap, F.bases)};
}
const EWD_NXT = {dmg: "Roll to damage", save: "Roll Saves", bld: "Roll for the building"};
function ewdSum(F) {
  const nx = ewdNext(F), H = ewdOk(F.hit);
  if (nx === "done") {
    if (F.bldOnly || F.col) return [F.col ? "Building collapses" : H ? "Building stands" : "No hits", F.col ? "It becomes Ruins and everyone inside is destroyed, with no Saves" : F.bv ? `Rolled ${F.bv}, needed ${F.bneed > 8 ? "more than 8" : Math.max(2, F.bneed) + "+"}` : ""];
    const O = ewdOut(F);
    return [`${O.rem} base${O.rem === 1 ? "" : "s"} removed`, `${arPl(H, "hit")}${F.dmg ? `, ${ewdOk(F.dmg)} damage` : ""}${F.sv ? `, ${ewdOk(F.sv)} saved` : ""}${O.use ? `, ${arPl(O.use, "Resilience token")} spent` : ""}`];
  }
  if (F.st === "dmg") return [`${ewdOk(F.dmg)} damage`, `from ${arPl(H, "hit")}`];
  if (F.st === "bld") return ["Building stands", `Rolled ${F.bv}. Now resolve the hits on the unit inside`];
  return [arPl(H, "hit"), `from ${F.hit.L.length} dice`];
}
function ewdShow(F, W, first) {
  const nx = ewdNext(F), [a, b] = ewdSum(F), t = F.k === "sh" ? "Shoot" : "Assault", v = F.k === "sh" ? "ewsh" : "ewas";
  if (nx === "done") { ewd.ts.car = ewd.tg.ar; ewd.ts.csv = ewd.tg.sv; }
  ewdFinish(v, `${t}${F.nm ? " · " + F.nm : ""} · ${ewd.auto ? "all steps" : {hit: "to hit", bld: "building", dmg: "to damage", save: "Saves"}[F.st]}`, a, W, `<b>${esc(a)}</b><small>${esc(b)}</small>`, nx === "done" ? !!(ewdOut(F).rem || F.col) : F.st === "bld" || !!ewdOk(F[F.st === "dmg" ? "dmg" : "hit"]), "", {again: first, next: nx === "done" ? null : ["next", EWD_NXT[nx] + " ▸"]});
}
function ewdFlowHtml(v) {
  const F = ewd.fl;
  if (!F || (v === "ewsh") !== (F.k === "sh")) return "";
  const nx = ewdNext(F), [a, b] = ewdSum(F), T = ewd.tg, tf = ewdUnit("tg") ? ewdFacId(T.f) : "";
  const row = (t, P, r) => `<div class="ew-st"><b>${t}</b><span>${r}</span></div>${ewdChips(P)}`;
  let h = `<div class="dsec ar-res"><h3>Result</h3><div class="ar-big ${nx === "done" ? (ewdOut(F).rem || F.col ? "ok" : "no") : ""}"><b>${esc(a)}</b><small>${esc(b)}</small></div>`;
  h += row(`To hit on ${F.hit.need > 8 ? "a natural 8" : F.hit.need + "+"}`, F.hit, arPl(ewdOk(F.hit), "hit"));
  if (F.bv) h += `<div class="ew-st"><b>Building, AR 9+${F.ap ? ", AP" + F.ap : ""}</b><span>${F.col ? "collapses" : "stands"}</span></div><div class="lchips ew-ch"><span class="lc ${F.col ? "hit" : ""}">${F.bv}</span></div>`;
  if (F.dmg) h += row(`To damage on ${F.dmg.need}+${F.half ? " (Heavy Armour: half the dice)" : ""}`, F.dmg, `${ewdOk(F.dmg)} damage`);
  if (F.sv) h += row(`Saves on ${F.sv.need}+`, F.sv, `${ewdOk(F.sv)} saved`);
  const P = F.st === "hit" ? F.hit : F.st === "dmg" ? F.dmg : null, fk = F.st === "hit" ? "foH" : "foD", nf = P ? Math.min(2, ewdFails(P).length) : 0;
  h += `<div class="ew-act">`;
  if (P && nf && !F[fk] && !F.app) h += `<button class="tbtn" data-ewdroll="fo">Fight On! Re-roll ${nf} failed ${nf === 1 ? "die" : "dice"} (1 CP)</button>`;
  if (nx !== "done") {
    if (nx === "dmg" || nx === "bld") {
      if (F.ap > 0 && !F.bldOnly && T.vw && (!tf || tf === "enforcers")) h += ewdChk("fl.shock", "Shock-Resistant Armour (target's order): AP <b>−1</b>");
      if (!F.bldOnly && T.sv && (!tf || tf === "asterians")) h += ewdChk("fl.ener", "Energise (target's order): Save improved by 1");
    }
    const D = ewdFD(F), H = ewdOk(F.hit), V = ewdSaveVal(F.k, F.ener);
    h += `<button class="rollbtn wide" data-ewdroll="next">${nx === "dmg" ? `Roll to damage: ${D.halve ? Math.ceil(H / 2) : H} dice on ${D.need}+` : nx === "save" ? `Roll ${arPl(ewdOk(F.dmg), "Save")} on ${V.v}+` : `Demolisher: roll for the building, ${9 - F.ap > 8 ? "can't be damaged" : Math.max(2, 9 - F.ap) + "+"}`}</button></div>`;
    return h + `</div>`;
  }
  const O = ewdOut(F), li = [], gone = O.rem >= F.bases, hits = ewdOk(F.hit);
  if (!F.bldOnly) {
    if (hits && !F.dmg && !F.col) li.push(`AR ${T.ar}+${F.k === "sh" && T.inb ? " (+1 in a building)" : ""} needs more than 8, so the target can't be damaged.`);
    if (O.left > O.rem && !O.all) li.push(`${O.left - O.rem} more damage is wasted: only ${arPl(Math.min(F.cap, F.bases), "base")} could be hit.`);
    if (gone) li.push("The unit is destroyed.");
    else {
      if (F.k === "sh") {
        const why = F.pinK && hits ? "hit by a Pinning weapon" : O.rem && O.rem * 2 >= F.bases ? "lost half or more of its bases" : "";
        if (why) li.push(T.unf ? `Unflinching: no Pin marker (${why}).` : `<b>Pinned</b>: ${why}.${!tf || tf === "forge-fathers" ? ' Forge Fathers: <a href="#" data-ewdgo="far">Farangir Overcomes roll</a>.' : ""}`);
      }
      if (F.cor && O.rem) li.push('Corrosive: <a href="#" data-ewdgo="cor">roll in the End Phase</a>.');
    }
    if (T.cap && O.rem) li.push(`Loaded transport? <a href="#" data-ewdgo="pax">Roll the ${O.rem * T.cap} hits on the passengers</a>.`);
  }
  if (!F.app && (O.rem || O.use)) {
    if (F.k === "sh") h += `<button class="tbtn" data-ewdgo="app">Take ${arPl(O.rem, "base")} off the target</button>`;
    else h += `<button class="tbtn" data-ewdgo="tal1">Count ${O.rem} as enemy losses</button><button class="tbtn" data-ewdgo="tal0">Count ${O.rem} as your losses</button>`;
  }
  h += `</div>`;
  if (F.app) li.push(F.k === "sh" ? `Taken off. The target now has ${arPl(T.bases, "base")}.` : `Counted. This assault so far: you lost ${ewd.nv.l[0]}, the enemy lost ${ewd.nv.l[1]}. <a href="#" data-ewdgo="nerve">Go to the Nerve tests</a>.`);
  if (F.k === "sh" && !F.bldOnly && !gone) li.push("More weapons on this target? Roll each one, then count all the losses together for the half-the-bases Pin.");
  if (F.k === "as" && !F.bldOnly && !F.app) li.push("Both sides attack at the same time: roll the other side with its full number of bases before removing any.");
  return h + `<ul class="ar-ul">${li.map(x => `<li>${x}</li>`).join("")}</ul></div>`;
}

function ewdOrd(k) {
  const af = ewdUnit(k) || ewd[k].f === "my" ? ewdFacId(ewd[k].f) : "", tf = ewdUnit("tg") ? ewdFacId(ewd.tg.f) : "";
  const L = (k === "sh" ? EWD_ORD_SH : EWD_ORD_AS).filter(o => { const f = o[3] ? tf : af; return ewd[k][o[0]] || !f || f === o[2]; });
  if (!L.length) return "";
  const on = L.filter(o => ewd[k][o[0]]).length;
  return `<details class="ew-fold" data-ewdfold="ord${k}" ${ewd["o_ord" + k] || on ? "open" : ""}><summary>Orders and army rules${on ? ` (${on} on)` : ""}</summary><div class="ar-cks">${L.map(o => ewdChk(k + "." + o[0], o[1])).join("")}</div></details>`;
}
function ewdTarget(k) {
  const sh = k === "sh";
  return `<h3 class="ew-h">Target</h3>${ewdSel("tg", "Target")}
    ${ewdPick("tg.ar", "Armour", [3, 4, 5, 6, 7, 8, 9, 10])}${ewdPick("tg.sv", "Save", [0, 5, 6, 7, 8], v => v ? v + "+" : "–")}
    ${ewdStep("tg.bases", 1, 20, "Bases in the unit")}${ewdStep("tg.res", 0, 9, "Resilience tokens left")}
    <div class="ar-cks">${sh ? ewdChk("sh.cov", ewd.sh.ic ? "In Cover: ignored by this weapon" : ewd.sh.bl && ewd.sh.ind ? "In Cover: ignored by Indirect fire" : "In Cover (also Hunker down, Inkmist) <b>−1</b>", ewd.sh.ic || (!!ewd.sh.bl && ewd.sh.ind)) : ""}${ewdChk("tg.inb", sh ? "Inside a building: In Cover and Armour +1" : "Inside a building: always Hindered <b>−1</b>")}${sh ? ewdChk("tg.hvy", "Heavy Armour (halves damage dice without AP)") + ewdChk("tg.stl", "Stealthy <b>−1</b>") + ewdChk("tg.fly", `Flier <b>${ewd.sh.aa ? "no penalty, Anti-Aircraft" : ewd.tg.big ? "−1" : "−2"}</b>`) + ewdChk("tg.big", "Super-heavy") + (ewd.tg.big ? ewdChk("sh.eng", "Super-heavy is engaged in an assault <b>−1</b>") : "") + ewdChk("tg.unf", "Unflinching") : ewdChk("tg.apc", "APC (Infantry get +1 to hit and AP +1)")}</div>`;
}
function ewdHint(k) {
  const C = ewdCalc(k), D = ewdDmg(k, C.ap, k === "sh" && ewd.sh.dc), V = ewdSaveVal(k, false), S = ewd[k], b = k === "sh" ? S.eb : S.tb;
  const mods = C.m.length ? ` (${C.m.map(x => `${x[0]} ${arSg(x[1])}`).join(", ")})` : "";
  if (C.no) return `<p class="hint ew-no">${C.no}</p>`;
  return `<p class="hint" style="margin:0 0 10px">Hits on <b>${C.raw > 8 ? "a natural 8" : C.need + "+"}</b>${mods}${C.sus ? ", exploding 8s" : ""}. ${b ? `One hit is enough to roll for the building: <b>${9 - C.ap > 8 ? "can't be damaged without AP" : Math.max(2, 9 - C.ap) + "+"}</b>.` : D.no ? "<b>Can't damage this target.</b>" : `Damage on <b>${D.need}+</b>${D.halve ? " with half the dice" : ""}${S.vic ? ", exploding 8s" : ""}${V.v ? `. Save <b>${V.v}+</b>` : ""}.`} A natural 1 always fails.</p>`;
}
const ewdAutoChk = () => ewdChk("auto", "Roll every step in one go (no re-rolls in between)");
const ewdAdj = l => l ? l.split(", ").length : 0;

function ewdPanel(v) {
  if (v === "ewsh") {
    const S = ewd.sh, C = ewdCalc("sh"), kw = ewdAdj([S.sus, S.vic, S.ic, S.aa, S.pinK, S.dem, S.cor].filter(Boolean).join(", "));
    return `<h3 class="ew-h first">Shooter</h3>${ewdSel("sh", "Shooter")}
    ${S.bl ? ewdStep("sh.cb", 0, 40, "Target bases under the templates") : ewdStep("sh.n", 1, 40, "Bases that can fire")}${ewdStep("sh.ad", 1, 20, "Attack Dice per base")}
    ${ewdPick("sh.need", "Shoot value", [3, 4, 5, 6, 7])}${ewdStep("sh.ap", 0, 6, "Armour Penetration (AP)")}
    <div class="ar-cks">${ewdChk("sh.pin", "Shooter has a Pin marker <b>−1</b>")}${S.bl ? ewdChk("sh.ind", S.indO ? "Indirect only: hits on 5+" : "Fired Indirectly: hits on 5+ (Overwatch Phase only)", false) : ""}</div>
    <details class="ew-fold" data-ewdfold="kwsh" ${ewd.o_kwsh ? "open" : ""}><summary>Weapon keywords${kw ? ` (${kw} on)` : ""}</summary><div class="ar-cks">${ewdChk("sh.sus", "Sustained Attack (exploding 8s to hit)")}${ewdChk("sh.vic", "Vicious (exploding 8s to damage)")}${ewdChk("sh.ic", "Ignores Cover (also exploding 8s to hit)")}<label class="ct ar-ck"><input type="checkbox" data-ewdchk="blast" ${S.bl ? "checked" : ""}> <span>Blast (exploding 8s to hit, dice from the bases covered)</span></label>${ewdChk("sh.pinK", "Pinning")}${ewdChk("sh.dem", "Demolisher")}${ewdChk("sh.cor", "Corrosive")}${ewdChk("sh.aa", "Anti-Aircraft")}${ewdChk("sh.fl", "Shooter is a flier")}</div></details>
    ${S.bl ? `<p class="hint">Place the templates first with <a href="#" data-ewdgo="sct">Scatter</a>.</p>` : ewdStep("sh.el", 0, 20, "Target bases in sight and range", x => x || "all")}
    ${ewdTarget("sh")}${S.dem ? `<div class="ar-cks">${ewdChk("sh.eb", "Shooting at an empty building")}</div>` : ""}
    ${ewdOrd("sh")}${ewdStep("sh.om", -4, 4, "Other to-hit modifier", arSg)}
    ${ewdHint("sh")}<div class="ar-cks">${ewdAutoChk()}</div>
    ${ewdBtn("shoot", `Shoot with ${C.n} dice`, C.no || !C.n)}${ewdRule("overwatch phase", "the shooting rules")}`;
  }
  if (v === "ewas") {
    const S = ewd.as, C = ewdCalc("as"), kw = ewdAdj([S.sus, S.vic, S.dem, S.cor].filter(Boolean).join(", "));
    return `<h3 class="ew-h first">Attacker</h3>${ewdSel("as", "Attacker")}
    ${ewdStep("as.n", 1, 40, "Bases in contact or support")}${ewdStep("as.ad", 1, 20, "Attack Dice per base")}
    ${ewdPick("as.need", "Assault value", [3, 4, 5, 6, 7, 8])}${ewdStep("as.ap", 0, 6, "Armour Penetration (AP)")}
    <div class="ar-cks">${ewdChk("as.hin", "Combat (-1) token, Hindered <b>−1</b>")}${ewdChk("as.pin", "Pin marker <b>−1</b>")}${ewdChk("as.rsv", "Arrived from Reserve this Round <b>−1</b>")}${ewdChk("as.dis", "Disembarked into the assault this Round <b>−1</b>")}${ewdChk("as.inft", "Infantry or Heavy Infantry")}${ewdChk("as.bike", "Bikes (−1 more against a building)")}</div>
    <details class="ew-fold" data-ewdfold="kwas" ${ewd.o_kwas ? "open" : ""}><summary>Weapon keywords${kw ? ` (${kw} on)` : ""}</summary><div class="ar-cks">${ewdChk("as.sus", "Sustained Attack (exploding 8s to hit)")}${ewdChk("as.vic", "Vicious (exploding 8s to damage)")}${ewdChk("as.dem", "Demolisher")}${ewdChk("as.cor", "Corrosive")}</div></details>
    ${ewdTarget("as")}${S.dem ? `<div class="ar-cks">${ewdChk("as.tb", "Attack the building itself <b>+1</b>")}</div>` : ""}
    ${ewdOrd("as")}${ewdStep("as.om", -4, 4, "Other to-hit modifier", arSg)}
    ${ewdHint("as")}<div class="ar-cks">${ewdAutoChk()}</div>
    ${ewdBtn("assault", `Attack with ${C.n} dice`, C.no || !C.n)}
    <p class="hint" style="margin:8px 0 0">This assault so far: you lost ${ewd.nv.l[0]}, the enemy lost ${ewd.nv.l[1]}. <a href="#" data-ewdgo="nerve">Nerve tests</a> · <a href="#" data-ewdgo="tal">New assault</a></p>${ewdRule("combat phase", "the assault rules")}`;
  }
  if (v === "ewsc") {
    const S = ewd.sc, n = S.n * S.bl;
    return `${ewdStep("sc.n", 1, 20, "Bases firing")}${ewdStep("sc.bl", 1, 6, "Blast (n), templates each")}
    <div class="ar-cks">${ewdChk("sc.ind", "Indirect fire: the first template can scatter")}${ewdChk("sc.ts", "Targeting Systems: re-roll the first scatter", !S.ind)}</div>
    ${ewdBtn("tpl", `Place ${arPl(n, "template")}`)}
    <div class="ar-qgrid ew-g2" style="margin-top:10px">
      <button class="tbtn" data-ewdroll="bomb"><b>Bombardment</b><small>Stratagem, 4 templates</small></button>
      <button class="tbtn" data-ewdroll="tgt1"><b>Targeting Die</b><small>One die</small></button>
      <button class="tbtn" data-ewdroll="orb"><b>Deployment</b><small>Orbital, Subterranean</small></button></div>
    <div class="ar-cks" style="margin-top:8px">${ewdChk("sc.hb", 'Homing Beacon: Deployment scatters 3" at most')}</div>${ewdRule("overwatch phase", "the Blast rules")}`;
  }
  if (v === "ewnv") {
    const N = ewd.nv, L = N.l, lo = L[0] === L[1] ? -1 : L[0] > L[1] ? 0 : 1, md = ewdNvMod(), t = Math.abs(L[0] - L[1]) * (N.blood ? 2 : 1), who = N.mode === "as" ? Math.max(0, lo) : N.who;
    const mods = `<div class="ar-cks">${ewdChk("nv.unn", "Nameless enemy within 12\" (Unnerving Presence) <b>−1</b>")}${N.mode === "as" ? ewdChk("nv.bld", "Defending a building <b>+2</b>") : ewdChk("nv.two", "Command unit, or inside Command Radius: roll two dice, keep the best")}${ewdChk("nv.tow", "Plague Colossus within 12\" (Tower of Terror): re-roll passes")}</div>${ewdPick("nv.saf", "Veer-Myn Safety in Numbers", [0, 1, 2], v => "+" + v)}${ewdStep("nv.om", -4, 4, "Other modifier", arSg)}`;
    let h = ewdPick("nv.mode", "Test for", ["pin", "as", "sc"], v => ({pin: "Pin markers", as: "Lost assault", sc: "Army (scoring)"})[v]);
    if (N.mode !== "as") h += ewdPick("nv.who", "Side", [0, 1], ewdSide);
    if (N.mode === "as") h += ewdStep("nv.l.0", 0, 60, "Bases you lost") + ewdStep("nv.l.1", 0, 60, "Bases the enemy lost");
    h += ewdPick("nv.ne." + who, `${who ? "Enemy" : "Your"} Army Nerve`, [4, 5, 6, 7, 8]);
    if (cur && !who && parseInt(FAC[cur.faction].nerve) !== N.ne[0]) h += `<div class="drow"><button class="tbtn" data-ewdset="nv.ne.0" data-v="${parseInt(FAC[cur.faction].nerve)}">Use my list (${esc(FAC[cur.faction].nerve)})</button></div>`;
    if (N.mode === "pin") h += ewdStep("nv.n", 1, 20, "Pinned units") + mods + `<p class="hint" style="margin:0 0 10px">A pass removes the Pin marker. Spend Courage! (1 CP each) before rolling. Also use this for a pinned unit boarding a transport.</p>` + ewdBtn("npin", `Test ${arPl(N.n, "unit")} on ${N.ne[N.who]}+${md ? " with " + arSg(md) : ""}`);
    else if (N.mode === "as") h += `<div class="ar-cks">${ewdChk("nv.blood", "Blood in the Water (Nameless order): double the tests")}${ewdChk("nv.wiped", "One side was wiped out: it loses, no tests")}</div>` + mods + `<p class="hint" style="margin:0 0 10px">${N.wiped ? "The wiped-out side is the Loser. There is nobody left to test." : lo < 0 ? "Equal losses: a draw, no tests." : `${lo ? "The enemy loses" : "You lose"} the assault by ${Math.abs(L[0] - L[1])}. All its units in the fight get a Pin marker, then it takes ${arPl(t, "Nerve test")}. Each fail removes a base (never one with To the Death).`}</p>` + ewdBtn("nas", `Roll ${arPl(N.wiped ? 0 : t, "Nerve test")}`, N.wiped || !t);
    else h += `<p class="hint" style="margin:0 0 10px">Scoring chart 3-4: at the end of each Round, the player with the most Pin markers takes one test with no modifiers. A fail loses 1 VP.</p>` + ewdBtn("nsc", `Test on ${N.ne[N.who]}+`);
    return h + ewdRule(N.mode === "as" ? "combat phase" : N.mode === "sc" ? "scenarios" : "end phase", "the rule");
  }
  if (v === "ewin") {
    const I = ewd.ini;
    const cks = s => `<div class="ar-bs ${s ? "a" : "s"}"><b>${ewdSide(s)}</b>${ewdChk(`ini.b.${s}.q`, "The Upper Hand <b>+2</b>")}${ewdChk(`ini.b.${s}.a`, "Won Recon with Advanced Reconnaissance <b>+1</b>")}${ewdChk(`ini.b.${s}.s`, "Asterians, The Sight <b>+1</b>")}</div>`;
    return `${ewdPick("ini.r1", "Round", [true, false], v => v ? "Round 1" : "Round 2+")}
    ${I.r1 ? `<div class="ar-board">${cks(0)}${cks(1)}</div>` : ewdPick("ini.last", "Had it last Round", [0, 1], ewdSide)}
    <p class="hint" style="margin:0 0 10px">Both sides roll a D8, highest wins. ${I.r1 ? "Ties are re-rolled in Round 1." : "On a tie, the side that did not have the Initiative last Round gets it."}</p>
    ${ewdBtn("init", "Roll for Initiative")}${ewdRule("command phase", "the Command Phase")}`;
  }
  if (v === "ewpr") {
    const P = ewd.pr, M = ewdMyRecon(), row = (w, D) => `<div class="drow">${["Black", "Orange", "Green"].map(c => `<span class="die"><i class="${c}"></i>${c}<span class="stepper"><button data-ewdrec="${w}" data-c="${c}" data-d="-1" aria-label="${w} ${c} down">−</button><b>${D[c]}</b><button data-ewdrec="${w}" data-c="${c}" data-d="1" aria-label="${w} ${c} up">+</button></span></span>`).join("")}</div>`;
    return `<h3 class="ew-h first">Covert Intel</h3>${ewdPick("pr.iv", "Intel chances", [1, 2, 3], v => v)}
    ${ewdBtn("intel", `Roll ${arPl(P.iv, "chance")}: 1 VP on each 5+`)}
    <h3 class="ew-h">Recon Roll</h3><p class="hint">Your dice: 3 Black, plus Tacticians and Advanced Reconnaissance</p>${row("m", M)}${P.m && cur ? `<div class="drow"><button class="tbtn" data-ewdgo="recauto">Use my list</button></div>` : ""}
    <p class="hint">Enemy dice</p>${row("e", P.e)}${ewdBtn("recon", "Roll Recon for both sides")}
    <p class="hint" style="margin:6px 0 0">The winner picks the Deployment Zone and deploys first. Draws are re-rolled.</p>
    <h3 class="ew-h">Objectives and random picks</h3>${ewdStep("pr.dy", 1, 5, "Dynamic Objectives")}
    ${ewdBtn("dyn", `Flip ${arPl(P.dy, "Dynamic Objective")}`)}
    <div class="ar-qgrid" style="margin-top:10px">
      <button class="tbtn" data-ewdroll="pcor"><b>Corners</b><small>Zones chart 5-6</small></button>
      <button class="tbtn" data-ewdroll="pedge"><b>Table edge</b><small>Objectives chart 7-8</small></button>
      <button class="tbtn" data-ewdroll="pobj"><b>Extra</b><small>Who places it</small></button></div>${ewdRule("scenarios", "the Scenarios chapter")}`;
  }
  const T = ewd.ts, b = (k, t, s) => `<button class="tbtn" data-ewdroll="${k}"><b>${t}</b><small>${s}</small></button>`;
  return `<h3 class="ew-h first">One D8</h3><div class="ar-qgrid">
      ${b("o_cover", "In Cover?", "Unclear: 5+ not in cover")}${b("o_r6", "Round 6", "After Round 5, 5+ plays on")}${b("o_hold", "Take and Hold", "5+ stays Active")}
      ${b("o_far", "Farangir", "Forge Fathers, 5+ no Pin")}${b("o_dc", "Damage Control", "Maul Battleship, 3+")}${b("o_spawn", "The Spawning", "Technonest, 5+")}</div>
    <h3 class="ew-h">Corrosive (End Phase)</h3>${ewdPick("ts.car", "Armour", [3, 4, 5, 6, 7, 8, 9, 10])}${ewdPick("ts.csv", "Save", [0, 5, 6, 7, 8], v => v ? v + "+" : "–")}${ewdBtn("cor", T.car > 7 ? "Armour 8+ can't be beaten" : `Roll: ${T.car + 1}+ causes 1 damage`, T.car > 7)}
    <h3 class="ew-h">Passengers of destroyed transports</h3>${ewdStep("ts.td", 1, 12, "Transports destroyed")}${ewdStep("ts.tc", 1, 20, "Capacity of each")}${ewdPick("ts.tar", "Passengers' Armour", [3, 4, 5, 6, 7, 8])}${ewdPick("ts.tsv", "Save", [0, 5, 6, 7, 8], v => v ? v + "+" : "–")}${ewdBtn("pax", `Roll ${arPl(T.td * T.tc, "hit")} on ${T.tar}+`)}
    <h3 class="ew-h">Damage a building</h3>${ewdPick("ts.bap", "Demolisher weapon's AP", [0, 1, 2, 3, 4, 5], v => v)}${ewdBtn("bld", T.bap ? `Roll one D8 on ${Math.max(2, 9 - T.bap)}+` : "AR 9+ can't be damaged without AP", !T.bap)}
    <h3 class="ew-h">Contagion (Plague)</h3>${ewdStep("ts.con", 1, 40, "Enemy bases removed")}${ewdBtn("con", `Roll ${arPl(T.con, "die", "dice")}: a base back on each 7+`)}
    <h3 class="ew-h">D4 and D2</h3>${ewdStep("ts.n", 1, 20, "How many")}<div class="ar-qgrid ew-g2">${b("q4", "D4", "D8: 1-2, 3-4, 5-6, 7-8")}${b("q2", "D2", "D8: 1-4, 5-8")}</div>`;
}
function ewdMyRecon() {
  if (ewd.pr.m) return ewd.pr.m;
  const a = armyDice(), r = cur && cur.strat && cur.strat.recon || {};
  return {Black: a.Black + (r.Black || 0), Orange: a.Orange + (r.Orange || 0), Green: a.Green + (r.Green || 0)};
}
const ewdNvMod = () => (ewd.nv.unn ? -1 : 0) + ewd.nv.saf + ewd.nv.om + (ewd.nv.mode === "as" && ewd.nv.bld ? 2 : 0);
function ewdSync(v) {
  if (!cur) return;
  if (v === "ewin" && ewd.ini.id !== cur.id) { ewd.ini.id = cur.id; ewd.ini.b[0] = {q: !!(cur.strat && cur.strat.quick), a: false, s: cur.faction === "asterians"}; ewd.nv.ne[0] = parseInt(FAC[cur.faction].nerve) || 5; }
  if (v === "ewnv" && ewd.nv.id !== cur.id) { ewd.nv.id = cur.id; ewd.nv.ne[0] = parseInt(FAC[cur.faction].nerve) || 5; }
  if (v === "ewpr" && ewd.pr.id !== cur.id) { ewd.pr.id = cur.id; ewd.pr.m = null; if (cur.strat && cur.strat.intel) ewd.pr.iv = cur.strat.intel; }
}
function renderEwDice() {
  if (dview === "d8" || dview === "cmd" || dview === "scn") return false;
  const v = EWD_MENU.some(x => x[0] === dview) ? dview : "menu";
  dview = v;
  let h = "";
  if (v === "menu") {
    h += `<div class="dsec"><div class="dmenu ar5 ew5">${EWD_MENU.map(([k, b, s, ic]) => `<button class="dbig" data-view="${k}">${EWD_ICO(ic)}<b>${b}</b><small>${s}</small></button>`).join("")}</div>
    <div class="drow" style="margin:12px 0 0;gap:16px"><label class="ct" style="color:var(--text)"><input type="checkbox" id="d3d" ${dice.anim3d ? "checked" : ""}> 3D dice</label><label class="ct" style="color:var(--text)"><input type="checkbox" id="dsnd" ${dice.sound ? "checked" : ""}> Sound</label></div></div>`;
  } else {
    ewdSync(v);
    h += `<div class="dsec dback"><button class="ibtn" data-view="menu">‹ Back</button><h3 style="margin:0">${EWD_MENU.find(x => x[0] === v)[1]}</h3></div><div class="dsec ar-p ew-p">${ewdPanel(v)}</div>`;
    if (v === "ewsh" || v === "ewas") h += ewdFlowHtml(v);
    else if (ewd.res && ewd.res.v === v) h += `<div class="dsec ar-res"><h3>Result</h3>${ewd.res.h}</div>`;
  }
  $("#diceBody").innerHTML = h + logHtml();
  return true;
}

function ewdTgt(max) {
  const f = d(8), rot = d(179) * (d(2) === 1 ? 1 : -1);
  return f <= 3 ? {kind: "tgt", hit: true, rot: 0} : {kind: "tgt", hit: false, dist: [3, 3, 4, 5, 6][f - 4], rot, go: Math.min(max || 99, [3, 3, 4, 5, 6][f - 4])};
}
const ewdArr = r => `<i class="ew-ar" style="transform:rotate(${r}deg)">↑</i>`;
function ewdMap(first, adds) {
  const D = 2.36, R = D / 2, at = (o, r, l) => [o[0] + Math.sin(r * Math.PI / 180) * l, o[1] - Math.cos(r * Math.PI / 180) * l];
  const a = first && !first.hit ? at([0, 0], first.rot, first.go) : [0, 0], P = adds.map(x => x.hit ? null : at(a, x.rot, D));
  const all = [[0, 0], a, ...P.filter(Boolean)], x0 = Math.min(...all.map(p => p[0])) - R - .4, x1 = Math.max(...all.map(p => p[0])) + R + .4, y0 = Math.min(...all.map(p => p[1])) - R - .4, y1 = Math.max(...all.map(p => p[1])) + R + .4;
  const c = (p, t, k) => `<circle cx="${p[0].toFixed(2)}" cy="${p[1].toFixed(2)}" r="${R}" class="${k}"/><text x="${p[0].toFixed(2)}" y="${(p[1] + .3).toFixed(2)}">${t}</text>`;
  return `<svg class="ew-map" viewBox="${x0.toFixed(2)} ${y0.toFixed(2)} ${(x1 - x0).toFixed(2)} ${(y1 - y0).toFixed(2)}" role="img" aria-label="Where the templates land">${P.map((p, i) => p ? c(p, i + 2, "") : "").join("")}${c(a, 1, "f")}${a[0] || a[1] ? `<path d="M0 0L${a[0].toFixed(2)} ${a[1].toFixed(2)}"/>` : ""}${a[0] || a[1] ? '<path d="M-.35 0H.35M0-.35V.35"/>' : ""}</svg>`;
}
function ewdTemplates(n, ind, ts, title, bomb) {
  const W = [], li = [];
  let first = null;
  if (ind) {
    first = ewdTgt();
    W.push({label: "First template: potential scatter", dice: [first]});
    if (!first.hit && ts) { li.push(`Targeting Systems re-rolled a ${first.dist}" scatter.`); first = ewdTgt(); W.push({label: "Targeting Systems re-roll", dice: [first]}); }
  }
  const adds = Array.from({length: n - 1}, () => ewdTgt());
  if (adds.length) W.push({label: `${arPl(adds.length, "additional template")}`, dice: adds});
  li.unshift(!ind ? "Template 1: lands on the point you picked (direct fire)." : first.hit ? "Template 1: <b>On Target</b>." : `Template 1: scatters <b>${first.dist}"</b> ${ewdArr(first.rot)}`);
  adds.forEach((x, i) => li.push(`Template ${i + 2}: ${x.hit ? "<b>On Target</b>, place it anywhere touching template 1" : `edge to edge with template 1, direction ${ewdArr(x.rot)}`}`));
  li.push("A template touching the table edge is removed. If it is the first one, they all are.");
  li.push("Chained Barrage: each new template may touch any template already placed, not just the first.");
  li.push('Count the bases touched in each unit, then <a href="#" data-ewdgo="' + (bomb ? "bombhit" : "sh") + '">roll to hit</a> once per unit.');
  const s = first && !first.hit ? `First scatters ${first.dist}"` : "First on target";
  if (!W.length) { ewd.res = {v: "ewsc", h: `<div class="ar-big ok"><b>On the spot</b><small>Direct fire with one template needs no Targeting Die.</small></div>`}; renderDice(); return; }
  ewdFinish("ewsc", title, s, W, `<b>${s}</b><small>${adds.length ? arPl(adds.length, "more template") + " placed by the arrows. " : ""}Up is away from you</small>`, !first || first.hit, `<div class="ar-big ${!first || first.hit ? "ok" : ""}"><b>${esc(s)}</b><small>The arrows are drawn with the top of the screen pointing away from you.</small></div>${ewdMap(first, adds)}<ul class="ar-ul">${li.map(x => `<li>${x}</li>`).join("")}</ul>`);
}
function ewdOne(v, name, need, ok, no) {
  const r = d(8), g = r !== 1 && r >= need, x = g ? ok : no;
  ewdFinish(v, `${name} (${need}+)`, x[0], [{label: `${name}: ${need}+`, dice: [ewdD8(r, g)]}], `<b>${x[0]}</b><small>Rolled ${r}, needed ${need}+. ${x[1]}</small>`, g, `<div class="ar-big ${g ? "ok" : "no"}"><b>${x[0]}</b><small>Rolled ${r}, needed ${need}+. ${x[1]}</small></div>`);
}
function ewdNerve(mode) {
  const N = ewd.nv, as = mode === "as", sc = mode === "sc", lo = N.l[0] > N.l[1] ? 0 : 1, who = as ? lo : N.who, need = N.ne[who], md = sc ? 0 : ewdNvMod(), two = mode === "pin" && N.two;
  const n = sc ? 1 : as ? Math.abs(N.l[0] - N.l[1]) * (N.blood ? 2 : 1) : N.n, W = [], ok = v => v !== 1 && v + md >= need, li = [];
  const once = () => { const r = two ? [d(8), d(8)] : [d(8)], b = Math.max(...r); return {r, b, ok: ok(b)}; };
  const dc = T => T.flatMap(t => t.r.map((v, i) => ewdD8(v, t.ok && v === t.b && t.r.indexOf(v) === i)));
  let T = Array.from({length: n}, once);
  const lab = `${arPl(n, "Nerve test")} on ${need}+${md ? ` with ${arSg(md)}` : ""}${two ? ", two dice each" : ""}`;
  W.push({label: lab, dice: dc(T)});
  const txt = T.map(t => t.r.join("/"));
  if (!sc && N.tow && T.some(t => t.ok)) { const R = []; T = T.map((t, i) => { if (!t.ok) return t; const x = once(); R.push(x); txt[i] += " → " + x.r.join("/"); return x; }); W.push({label: `Tower of Terror: ${arPl(R.length, "pass", "passes")} re-rolled`, dice: dc(R)}); }
  const p = T.filter(t => t.ok).length, f = n - p, side = who ? "The enemy" : "You";
  let big, sm;
  if (sc) { big = p ? "Passed" : "Failed"; sm = p ? "No VP lost." : `${side} lose${who ? "s" : ""} 1 VP (never below 0).`; }
  else if (as) { big = `${arPl(f, "base")} lost`; sm = `${f} of ${arPl(n, "test")} failed. ${side} pick${who ? "s" : ""} which bases, from any unit in the fight. No Saves or Resilience.`; li.push("Every unit on the losing side also gets a Pin marker."); if (f) li.push("Bases with To the Death can't be removed this way."); }
  else { big = n === 1 ? (p ? "Pin removed" : "Still pinned") : `${p} of ${n} pins removed`; sm = `${p} passed, ${f} failed.`; }
  li.push(`Rolled ${txt.join(", ")}${md ? ` with ${arSg(md)}` : ""}, needing ${need}+.`);
  if (as) {
    const mine = cur && cur.faction === "plague", en = ewd.tg.f === "plague";
    if (mine || en) { const s = mine ? 1 : 0; ewd.ts.con = Math.max(1, N.l[s] + (s === who ? f : 0)); li.push('Plague: <a href="#" data-ewdgo="con">roll Contagion for the bases removed</a>.'); }
  }
  ewdFinish("ewnv", as ? "Nerve · lost assault" : sc ? "Nerve · Army" : "Nerve · Pin markers", big, W, `<b>${big}</b><small>${sm}</small>`, as ? !f : p > 0, `<div class="ar-big ${(as ? !f : p) ? "ok" : "no"}"><b>${big}</b><small>${sm}</small></div><ul class="ar-ul">${li.map(x => `<li>${x}</li>`).join("")}</ul>`);
}
function ewdOff(roll, tie) {
  const W = [];
  let a, b, g = 0;
  do { a = roll(0); b = roll(1); W.push({label: g ? "Tie: roll again" : "You (blue) and the enemy (red)", split: a.dice.length, dice: a.dice.concat(b.dice)}); g++; } while (a.t === b.t && tie && g < 30);
  return {a, b, W};
}
function ewdInit() {
  const I = ewd.ini, bn = [0, 1].map(s => I.r1 ? (I.b[s].q ? 2 : 0) + (I.b[s].a ? 1 : 0) + (I.b[s].s ? 1 : 0) : 0);
  const R = ewdOff(s => { const v = d(8); return {t: v + bn[s], v, dice: [ewdD8(v, undefined, s)]}; }, I.r1), tie = R.a.t === R.b.t, w = tie ? 1 - I.last : R.a.t > R.b.t ? 0 : 1;
  const nm = w ? "The enemy has it" : "You have it", f = (x, s) => bn[s] ? `${x.v} + ${bn[s]} = ${x.t}` : x.t;
  R.W[R.W.length - 1].dice.forEach((x, i) => { x.hit = i === w; });
  const tx = `You ${f(R.a, 0)}, the enemy ${f(R.b, 1)}.${tie ? " A tie goes to the side that did not have it last Round." : ""}`;
  I.last = w; I.r1 = false;
  ewdFinish("ewin", "Initiative", w ? "Enemy" : "You", R.W, `<b>${nm}</b><small>${tx}</small>`, !w, `<div class="ar-big ${w ? "no" : "ok"}"><b>${nm}</b><small>${tx} The Initiative player decides who goes first in each Phase.</small></div>`);
}
function ewdRecon() {
  const D = [ewdMyRecon(), ewd.pr.e];
  if (!["Black", "Orange", "Green"].some(c => D[0][c] || D[1][c])) return;
  const R = ewdOff(s => { const L = []; ["Black", "Orange", "Green"].forEach(c => { for (let i = 0; i < D[s][c]; i++) { const x = cmdRoll(c); L.push({kind: "cmd", color: c, face: x.i, v: x.v, hit: false}); } }); return {t: L.reduce((a, x) => a + x.v, 0), dice: L}; }, true);
  R.W.forEach((w, i) => { w.label = `${i ? "Draw, roll again" : "Recon Roll"}: you in the first row, enemy below`; });
  if (R.a.t === R.b.t) { toast("Still a draw: roll again"); return; }
  const w = R.a.t > R.b.t ? 0 : 1, nm = w ? "Enemy wins Recon" : "You win Recon", tx = `You ${R.a.t}, the enemy ${R.b.t}${R.W.length > 1 ? `, after ${arPl(R.W.length - 1, "draw")}` : ""}.`;
  if (cur && cur.strat && cur.strat.recon) { ewd.ini.id = ""; ewdSync("ewin"); ewd.ini.b[0].a = !w && Object.values(cur.strat.recon).some(n => n > 0); }
  ewdFinish("ewpr", "Recon Roll", `${R.a.t} to ${R.b.t}`, R.W, `<b>${nm}</b><small>${tx}</small>`, !w, `<div class="ar-big ${w ? "no" : "ok"}"><b>${nm}</b><small>${tx}</small></div><ul class="ar-ul"><li>The winner picks the Deployment Zone(s), declares Reserves and transports first, and deploys the first unit.</li><li>HQ units deploy last, all together.</li><li>If the winner used Advanced Reconnaissance, add +1 to their Initiative roll in Round 1.</li></ul>`);
}
function ewdMany(v, title, n, need, name, tail) {
  const P = ewdPool(n, need, false, false), k = ewdOk(P), t = name(k);
  ewdFinish(v, title, t, ewdWaves(`${n}D8 on ${need}+`, P), `<b>${t}</b><small>${tail(k)}</small>`, k > 0, `<div class="ar-big ${k ? "ok" : "no"}"><b>${t}</b><small>${tail(k)}</small></div>${ewdChips(P)}`);
}
function ewdDo(k) {
  const F = ewd.fl, T = ewd.ts;
  if (k !== "next" && k !== "fo") ewd.last = k;
  if (k === "shoot") ewdStart("sh");
  else if (k === "assault") ewdStart("as");
  else if (k === "next") { if (!F) return; const n = ewdNext(F); if (n !== "done") ewdShow(F, ewdStage(F, n), false); }
  else if (k === "fo") {
    const P = F && (F.st === "hit" ? F.hit : F.st === "dmg" ? F.dmg : null), fk = F && F.st === "hit" ? "foH" : "foD";
    if (!P || F[fk] || !ewdFails(P).length) return;
    F[fk] = 1;
    const r = ewdRe(P, 2), W = [ewdWv(`Fight On! ${arPl(r.F.length, "die", "dice")} re-rolled on ${P.need > 8 ? "a natural 8" : P.need + "+"}`, r.F)];
    if (r.extra.length) W.push(ewdWv("Exploding 8s!", r.extra));
    ewdShow(F, W, false);
  }
  else if (k === "tpl") ewdTemplates(ewd.sc.n * ewd.sc.bl, ewd.sc.ind, ewd.sc.ts, `Blast · ${arPl(ewd.sc.n * ewd.sc.bl, "template")}`);
  else if (k === "bomb") ewdTemplates(4, true, false, "Bombardment Fire · 4 templates", true);
  else if (k === "tgt1" || k === "orb") {
    const o = k === "orb", x = ewdTgt(o && ewd.sc.hb ? 3 : 0), t = x.hit ? "On Target" : `Scatter ${x.go}"`;
    const li = o ? ["Stop early if the template reaches another unit, a building, the table edge or Impassable terrain. If it stopped early, the unit gets a Pin marker.", 'Place every base on the template, in coherency and more than 1" from enemies. Bases that don\'t fit are destroyed.', "Assaulting in the same Round has −1 to hit."] : [];
    ewdFinish("ewsc", o ? "Orbital or Subterranean Deployment" : "Targeting Die", t, [{label: o ? "Deployment scatter" : "Targeting Die", dice: [x]}], `<b>${t}</b><small>${x.hit ? "Lands where you want it" : `The arrow points ${Math.abs(x.rot)}° ${x.rot >= 0 ? "clockwise" : "counter-clockwise"} from the top of the screen`}</small>`, x.hit, `<div class="ar-big ${x.hit ? "ok" : ""}"><b>${t}</b><small>${x.hit ? "Lands where you want it." : `Direction ${ewdArr(x.rot)}${x.go < x.dist ? ` (rolled ${x.dist}", Homing Beacon limits it to 3")` : ""}`}</small></div>${x.hit ? "" : ewdMap(x, [])}${li.length ? `<ul class="ar-ul">${li.map(y => `<li>${y}</li>`).join("")}</ul>` : ""}`);
  }
  else if (k === "npin") ewdNerve("pin");
  else if (k === "nas") ewdNerve("as");
  else if (k === "nsc") ewdNerve("sc");
  else if (k === "init") ewdInit();
  else if (k === "recon") ewdRecon();
  else if (k === "intel") ewdMany("ewpr", "Covert Intel", ewd.pr.iv, 5, n => `${n} VP`, n => n ? `You start the game with ${n} VP.` : "The intel was no use.");
  else if (k === "dyn") {
    const R = Array.from({length: ewd.pr.dy}, () => d(8)), A = R.map(v => v <= 4), fx = A.length === 5 && !A.slice(0, 4).some(Boolean);
    if (fx) A[4] = true;
    const n = A.filter(Boolean).length, t = `${n} Active, ${A.length - n} Inactive`;
    ewdFinish("ewpr", "Dynamic Objectives", t, [{label: "1-4 Active, 5-8 Inactive", dice: R.map((v, i) => ewdD8(v, A[i]))}], `<b>${t}</b><small>In the order placed: ${A.map(x => x ? "Active" : "Inactive").join(", ")}</small>`, n > 0, `<div class="ar-big ok"><b>${t}</b><small>In the order you place them.</small></div><ul class="ar-ul">${A.map((x, i) => `<li>Objective ${i + 1}: <b>${x ? "Active" : "Inactive"}</b> (rolled ${R[i]}${fx && i === 4 ? ", but the fifth is always Active when the first four are Inactive" : ""})</li>`).join("")}</ul>`);
  }
  else if (k === "pcor" || k === "pedge" || k === "pobj") {
    const v = d(8), O = {pcor: ["Deployment corners", ["Top-left and bottom-right", "Top-right and bottom-left"]], pedge: ["Table edge", ["North (top)", "East (right)", "South (bottom)", "West (left)"]], pobj: ["Extra objective", ["You place it", "The enemy places it"]]}[k], t = O[1][Math.ceil(v / (8 / O[1].length)) - 1];
    ewdFinish("ewpr", O[0], t, [{label: O[0], dice: [ewdD8(v)]}], `<b>${t}</b><small>Rolled ${v}</small>`, true, `<div class="ar-big ok"><b>${t}</b><small>Rolled ${v}, seen from your side of the table.</small></div>`);
  }
  else if (k === "o_cover") ewdOne("ewts", "In Cover?", 5, ["Not in cover", "Shoot with no penalty."], ["In Cover", "−1 to hit."]);
  else if (k === "o_r6") ewdOne("ewts", "Round 6", 5, ["Play Round 6", "The game ends after it."], ["Game ends", "Work out the winner."]);
  else if (k === "o_hold") ewdOne("ewts", "Take and Hold", 5, ["Active", "The Objective starts the next Round Active."], ["No effect", "The Objective flips as normal."]);
  else if (k === "o_far") ewdOne("ewts", "Farangir Overcomes", 5, ["Pin discarded", "The unit is not pinned."], ["Pinned", "The Pin marker stays."]);
  else if (k === "o_dc") ewdOne("ewts", "Damage Control", 3, ["+1 Resilience", "Up to 3 tokens. It may move its Advance Speed and gains a Combat Token."], ["No repair", "It may not move and only gains a Combat Token."]);
  else if (k === "o_spawn") ewdOne("ewts", "The Spawning", 5, ["Crawlers hatch", "A new unit of Crawlers starts embarked in the Nest, if there is room."], ["Nothing hatches", "The activation ends."]);
  else if (k === "bld") ewdOne("ewts", "Demolisher vs building", Math.max(2, 9 - T.bap), ["Building collapses", "It becomes Ruins of half the Height. Every base inside is destroyed, with no Saves or Resilience."], ["Building stands", "Now resolve the hits on the unit inside."]);
  else if (k === "con") ewdMany("ewts", "Contagion", T.con, 7, n => `${arPl(n, "base")} added`, n => n ? "Add them to your Infantry or Heavy Infantry units from that assault, up to their starting size." : "No bases come back.");
  else if (k === "cor") {
    const v = d(8), hit = v > T.car, W = [{label: `Corrosive: beat Armour ${T.car}`, dice: [ewdD8(v, hit)]}];
    let t = hit ? "1 damage" : "No damage", x = `Rolled ${v}, needed ${T.car + 1}+.`;
    if (hit && T.csv) { const s = d(8), ok = s !== 1 && s >= T.csv; W.push({label: `Save on ${T.csv}+`, dice: [ewdD8(s, ok)]}); x += ` Save rolled ${s}.`; if (ok) t = "Saved"; }
    if (t === "1 damage") x += " A Resilience token can stop it, otherwise remove a base.";
    ewdFinish("ewts", "Corrosive", t, W, `<b>${t}</b><small>${x}</small>`, t === "1 damage", `<div class="ar-big"><b>${t}</b><small>${x}</small></div>`);
  }
  else if (k === "pax") {
    const n = T.td * T.tc, P = ewdPool(n, T.tar, false, false), W = ewdWaves(`${arPl(n, "hit")}, damage on ${T.tar}+`, P), dm = ewdOk(P);
    let sv = 0, S = null;
    if (dm && T.tsv) { S = ewdPool(dm, T.tsv, false, false); sv = ewdOk(S); W.push(...ewdWaves(`${arPl(dm, "Save")} on ${T.tsv}+`, S)); }
    const t = `${dm - sv} damage`, x = `${arPl(n, "hit")}, ${dm} damaged${S ? `, ${sv} saved` : ""}.`;
    ewdFinish("ewts", "Passengers", t, W, `<b>${t}</b><small>${x}</small>`, !(dm - sv), `<div class="ar-big"><b>${t}</b><small>${x} No AP, modifiers or special rules apply.</small></div>${ewdChips(P)}${S ? ewdChips(S) : ""}<ul class="ar-ul"><li>Too many bases left for the surviving transports? Remove the extra bases, or make an emergency disembarkation: place them by the transports, pinned and with no token.</li></ul>`);
  }
  else if (k === "q4" || k === "q2") {
    const s = +k[1], R = Array.from({length: T.n}, () => d(8)), O = R.map(v => Math.ceil(v / (8 / s))), t = O.reduce((a, b) => a + b, 0);
    ewdFinish("ewts", `${T.n > 1 ? T.n + "× " : ""}D${s}`, String(t), [{label: `D${s}, read from a D8`, dice: R.map(v => ewdD8(v))}], `<b>${t}</b><small>${O.length > 1 ? "Each: " + O.join(", ") : `D8 showed ${R[0]}`}</small>`, true, `<div class="ar-big"><b>${t}</b><small>${O.length > 1 ? "Each: " + O.join(", ") : `The D8 showed ${R[0]}`}</small></div>`);
  }
}
function ewdView(v) { dview = v; ewdSave(); renderDice(); $("#diceBody").scrollTop = 0; }
function ewdGo(g) {
  const F = ewd.fl, T = ewd.ts;
  if (g === "sct") { ewd.sc.ind = ewd.sh.ind; ewd.sc.ts = ewd.sh.ts; ewd.sc.n = ewd.sh.n; ewd.sc.bl = Math.max(1, ewd.sh.bl); ewdView("ewsc"); }
  else if (g === "sh") { if (!ewd.sh.bl) { ewd.sh.bl = ewd.sc.bl; ewd.sh.wn = ""; } ewd.sh.ind = ewd.sc.ind; ewdView("ewsh"); }
  else if (g === "bombhit") { Object.assign(ewd.sh, {u: "", w: "", wn: "Bombardment Fire", rng: 0, ad: 1, ap: 1, bl: 4, ind: true, indO: true, sus: true, vic: false, ic: false, aa: false, pinK: true, dem: false, cor: false, pin: false, om: 0}); EWD_ORD_SH.forEach(o => { ewd.sh[o[0]] = false; }); ewdView("ewsh"); }
  else if (g === "far" || g === "cor") ewdView("ewts");
  else if (g === "con") ewdView("ewts");
  else if (g === "pax") { T.td = Math.max(1, F ? ewdOut(F).rem : 1); T.tc = Math.max(1, ewd.tg.cap); ewdView("ewts"); }
  else if (g === "nerve") { ewd.nv.mode = "as"; const tf = ewdFacId(ewd.tg.f), af = ewdFacId(ewd.as.f), me = cur ? cur.faction : "", en = tf !== me ? tf : af; if (FAC[en] && (ewdUnit("tg") || ewdUnit("as"))) ewd.nv.ne[1] = parseInt(FAC[en].nerve) || 5; ewdView("ewnv"); }
  else if (g === "tal") { ewd.nv.l = [0, 0]; ewd.nv.wiped = false; if (F && F.k === "as") ewd.fl = null; ewdSave(); renderDice(); }
  else if (g === "recauto") { ewd.pr.m = null; ewdSave(); renderDice(); }
  else if (F && !F.app && (g === "app" || g === "tal0" || g === "tal1")) {
    const O = ewdOut(F);
    F.app = 1;
    if (g === "app") { ewd.tg.bases = Math.max(0, ewd.tg.bases - O.rem); if (ewd.sh.el) ewd.sh.el = Math.max(1, ewd.sh.el - O.rem); }
    else ewd.nv.l[g === "tal1" ? 1 : 0] += O.rem;
    ewd.tg.res = Math.max(0, ewd.tg.res - O.use);
    ewdSave(); renderDice();
  }
}
function ewDiceClick(e) {
  const f = e.target.closest("[data-ewdfold]>summary");
  if (f) { const k = "o_" + f.parentNode.dataset.ewdfold; ewd[k] = !f.parentNode.open; return true; }
  const b = e.target.closest("[data-ewdroll],[data-ewdstep],[data-ewdset],[data-ewdgo],[data-ewdrec]");
  if (!b) return false;
  const x = b.dataset;
  if (x.ewdgo) { e.preventDefault(); ewdGo(x.ewdgo); return true; }
  if (x.ewdroll) { if (!b.disabled) ewdDo(x.ewdroll); return true; }
  if (x.ewdrec) {
    if (x.ewdrec === "m" && !ewd.pr.m) ewd.pr.m = Object.assign({}, ewdMyRecon());
    const D = ewd.pr[x.ewdrec]; D[x.c] = Math.max(0, Math.min(20, D[x.c] + +x.d));
  } else if (x.ewdstep) ewdPut(x.ewdstep, Math.max(+x.lo, Math.min(+x.hi, ewdGet(x.ewdstep) + +x.d)));
  else ewdPut(x.ewdset, x.v === "true" ? true : x.v === "false" ? false : isNaN(+x.v) ? x.v : +x.v);
  ewdStale(x.ewdstep || x.ewdset || "");
  ewdSave(); renderDice();
  return true;
}
function ewdStale(key) {
  if (/^(sh|as|tg)\./.test(key) && ewd.fl) ewd.fl = null;
  if (/^(sc|nv|ini|pr|ts)\./.test(key)) ewd.res = null;
}
function ewDiceChange(e) {
  const x = e.target.dataset, v = e.target.value;
  if (x.ewdchk === "blast") { ewd.sh.bl = e.target.checked ? 1 : 0; if (!ewd.sh.bl) { ewd.sh.ind = false; ewd.sh.indO = false; } ewdStale("sh."); }
  else if (x.ewdchk) { ewdPut(x.ewdchk, e.target.checked); ewdStale(x.ewdchk); }
  else if (x.ewdfac) { ewd[x.ewdfac].f = v; ewdLoad(x.ewdfac, ""); ewdStale("sh."); }
  else if (x.ewdunit) { ewdLoad(x.ewdunit, v); ewdStale("sh."); }
  else if (x.ewdwep) { ewdWep(x.ewdwep, +v); ewdStale("sh."); }
  else return false;
  ewdSave(); renderDice();
  return true;
}
