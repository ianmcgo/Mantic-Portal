const VG_PF = {R: [0, 0, 1, 1, 1, 2], W: [0, 1, 1, 1, 2, 2], B: [0, 1, 1, 2, 2, 3]};
const VG_PCOL = {R: ["#c8372d", "#ffffff"], W: ["#f1ead8", "#1a1a1a"], B: ["#2f6fc0", "#ffffff"]};
const VG_CS = ["Crushing Strength", "Piercing", "Regenerate"];
const vgNum = s => { const m = /(\d+)/.exec(String(s)); return m ? +m[1] : 0; };
const vgHas = (L, k) => L.find(x => vgStrip(x) === k);
const vgVal = (L, k) => L.filter(x => vgStrip(x) === k).reduce((a, x) => a + (vgNum(x.replace(/^[^(]*/, "")) || 1), 0);
const vgSpell0 = {
  "Fireball": {r: 9, d: 2, l: 0, b: "long", bk: ["Breath"]},
  "Zap": {r: 12, d: 3, l: 0, b: "long", bk: ["Piercing (1)"]},
  "Lightning Bolt": {r: 12, d: 3, l: 1, k: ["Piercing (1)", "Marksman"], b: 2, bk: ["Area Effect (2\" / 2D8)"]},
  "Mind Storm": {r: 6, d: 2, l: 1, k: ["Piercing (1)"], blind: 1},
  "Hammer": {r: 12, d: 2, l: 1, fx: "kd"},
  "Stun": {r: 12, d: 2, l: 0, fx: "fat"},
  "Windblast": {r: 9, d: 3, l: 1, fx: "push"},
  "Heal": {r: 6, heal: 3, l: 0, b: "long"},
  "Shield": {self: "shield", l: 0},
  "Shockwave": {self: "wave", l: 1}
};
const VG_AWEP = {
  "Firebolt": {r: 9, k: ["Piercing (1)"]},
  "Acid Spit": {r: 9, k: ["Piercing (1)"]},
  "Harpoon-gun": {r: 9, k: ["Piercing (1)"]},
  "Skullhunter": {r: 6, k: ["Piercing (1)"], n: "Skullhunter, thrown"},
  "Korgaan's Lash": {r: 3, k: [], wf: 1},
  "Elemental Fire": {r: 9, d: 3, k: ["Breath"], fix: 5},
  "Unnatural Fire": {r: 9, d: 3, k: ["Breath"], fix: 5},
  "Bow": {r: 12, k: []},
  "Musket": {r: 12, k: ["Marksman", "Piercing (2)", "Reload"]},
  "Poisoned Throwing Weapon": {r: 6, k: ["Piercing (1)"]}
};
function vgWep(n, r, d, k, x) {
  const ar = vgHas(k, "Area Effect"), am = ar && /\((\d+)" \/ (\d+)D8/.exec(ar);
  return Object.assign({n, r, d, k, p: k.includes("Piercing (x)") ? 0 : vgVal(k, "Piercing"), px: k.includes("Piercing (x)") ? 1 : 0, mark: k.includes("Marksman") ? 1 : 0, reload: k.includes("Reload") ? 1 : 0, breath: k.includes("Breath") ? 1 : 0, pound: k.includes("Pound") ? 1 : 0, area: am ? {r: +am[1], d: +am[2]} : null}, x || {});
}
function vgProf(m) {
  if (typeof m === "string") m = {u: m, o: []};
  const u = VG_BY[m.u];
  if (!u) return null;
  const os = vgOpts(m).map(o => o.n), g = vgGift(m), A = vgAbs(u, m).map(a => vgStrip(vgAbName(a))), L = u.k.concat(g ? [g.k] : [], os.includes("Large Shield") ? ["Defender"] : []), s = u.s.map(vgNum), has = k => L.some(x => vgStrip(x) === k);
  const heavy = os.includes("Two-handed Weapon") || os.includes("Frosthammer"), hv = heavy || os.includes("Heavy Weapon");
  const P = {u: u.id, n: u.n, img: u.img, f: u.f, c: u.c, races: u.r, al: u.al, base: u.b, pts: vgModelPts(m), pd: u.pd, star: u.star || 0,
    sp: s[0], me: s[1], ra: s[2], ar: s[3] + (heavy ? 1 : 0), ne: s[4], wn: s[5], h: s[6], rd: u.ra, md: u.me, k: L, A, os,
    cs: vgVal(L, "Crushing Strength") + (hv ? 1 : 0), grunt: vgIs(u, "Grunt"), cmd: vgIs(u, "Command"), large: vgIs(u, "Large"),
    vic: has("Vicious"), mark: has("Marksman"), parry: has("Parry"), dodge: has("Dodge"), fly: has("Fly"), path: has("Pathfinder"), cav: has("Cavalry"), pound: has("Pound"), smash: has("Smash"), sneaky: has("Sneaky"), steady: has("Steady"), stub: has("Stubborn"), stealth: has("Stealthy"), swarm: has("Swarm"), unbreak: has("Unbreakable"), sense: has("6th Sense"), blood: has("Bloodlust"), defend: has("Defender"), head: has("Headstrong"), scout: has("Scout"), mob: has("Mob Assault"), regen: has("Regenerate") ? vgVal(L, "Regenerate") : 0,
    insp: has("Very Inspiring") ? 9 : has("Inspiring") ? 6 : 0, inspW: (/\((.+?)( only)?\)/.exec(L.find(x => vgStrip(x) === "Inspiring") || "") || [])[1] || "", spear: A.includes("Spear") || (u.e || []).includes("Spear")};
  P.W = (u.w || []).filter(() => !(u.o || []).some(o => o.rep && os.includes(o.n) && VG_AWEP[o.n])).map(w => vgWep(w.n, w.r, w.d, w.k.concat(P.mark ? ["Marksman"] : []), {wf: w.n === "Heavy Crossbow" || (w.n === "Blowpipe" && A.includes("Poison Darts")) ? 1 : 0}));
  Object.entries(VG_AWEP).forEach(([n, w]) => { if (A.includes(n) || os.includes(n)) P.W.push(vgWep(w.n || n, w.r, w.d || u.ra, w.k.concat(P.mark ? ["Marksman"] : []), {fix: w.fix || 0, wf: w.wf || 0})); });
  P.S = (u.sp || []).map(([n, l]) => Object.assign({n, long: l === "l" ? 1 : 0, t: vgSpellText(n, u)}, vgSpell0[n] || {no: 1}));
  return P;
}
const vgNeed = (stat, mod) => Math.max(2, Math.min(8, stat - mod));
function vgRollSet(S, roll) {
  const st = [], need = S.need, all = [];
  const rnd = n => Array.from({length: Math.max(0, n)}, () => roll(8));
  const ones = (L, lab) => {
    if (!S.rr1) return L.map(v => ({v, r: 0}));
    const n = L.filter(v => v === 1).length;
    if (!n) return L.map(v => ({v, r: 0}));
    const R = rnd(n);
    st.push({t: `${lab} re-rolls ${n} natural 1${n > 1 ? "s" : ""}`, vals: R, rr: 1});
    return L.filter(v => v !== 1).map(v => ({v, r: 0})).concat(R.map(v => ({v, r: 1})));
  };
  const ok = v => v !== 1 && (v === 8 || v >= need || (S.ex7 && v === 7));
  let D = rnd(S.n);
  st.push({t: "", vals: D});
  D = ones(D, S.rrn || "Vicious");
  if (S.miss) {
    const i = D.findIndex(x => !ok(x.v) && !x.r);
    if (i >= 0) { const r = roll(8); st.push({t: `${S.miss}: re-roll one miss`, vals: [r], rr: 1}); D[i] = {v: r, r: 1}; }
  }
  if (S.parry) {
    const i = [D.findIndex(x => x.v === 8 && !x.r), D.findIndex(x => ok(x.v) && !x.r)].find(j => j >= 0);
    if (i !== undefined) { const o = D[i].v, r = roll(8); st.push({t: `${S.parry}: re-roll one hit (a ${o})`, vals: [r], rr: 1}); D[i] = {v: r, r: 1}; }
  }
  all.push(...D.map(x => x.v));
  const x = L => L.filter(v => S.allx ? ok(v) : v === 8 || (S.ex7 && v === 7)).length;
  let k = S.noex ? 0 : x(D.map(q => q.v)), guard = 0;
  while (k > 0 && guard++ < 12) {
    const E = rnd(k);
    st.push({t: `${k} bonus ${k > 1 ? "dice" : "die"} from exploding ${S.allx ? "hits" : S.ex7 ? "7s and 8s" : "8s"}`, vals: E});
    const F = ones(E, S.rrn || "Vicious").map(q => q.v);
    all.push(...F); k = x(F);
  }
  return {st, s: all.filter(ok).length, miss: all.filter(v => !ok(v)).length, need, ok};
}
function vgNerve(ne, mod, rr, roll) {
  const need = Math.max(2, Math.min(9, ne - mod)), t = v => v === 8 || (v !== 1 && v >= need), a = [roll(8)];
  if (!t(a[0]) && rr) a.push(roll(8));
  return {a, need: Math.min(8, need), ok: t(a[a.length - 1])};
}
const vgAvg = (n, need, rr1) => { const p = (9 - need) / 8 + (rr1 ? (9 - need) / 64 : 0); return n * p / (1 - 1 / 8); };
const VG_SWORD = "M24 2 30 9V30H18V9ZM11 30H37V35H11ZM21 35H27V44H21Z";
function vgSwords(n) {
  const X = n === 1 ? [[0, 0, 1]] : n === 2 ? [[-9, 0, .85], [9, 0, .85]] : [[-14, 0, .72], [0, 0, .72], [14, 0, .72]];
  return `<svg class="hfsym" viewBox="0 0 48 48" aria-hidden="true">${n ? X.map(([x, , s]) => `<path fill="currentColor" transform="translate(${24 + x} 24) scale(${s}) translate(-24 -24)" d="${VG_SWORD}"/>`).join("") : ""}</svg>`;
}
function vgPaintP(x, n, ink) {
  const X = n === 1 ? [[0, 1]] : n === 2 ? [[-9, .85], [9, .85]] : n === 3 ? [[-14, .72], [0, .72], [14, .72]] : [];
  X.forEach(([dx, s]) => { x.save(); x.translate(128, 128); x.scale(3.7, 3.7); x.translate(dx, 0); x.scale(s, s); x.translate(-24, -24); x.fillStyle = ink; x.fill(new Path2D(VG_SWORD)); x.restore(); });
}
const vgPDie = (c, i, dim) => ({kind: "vg" + c, face: i, v: VG_PF[c][i], hit: false, dim: !!dim, col: VG_PCOL[c]});
const vgPChip = (c, i, cls) => `<i class="vg-pf ${cls || ""}" style="background:${VG_PCOL[c][0]};color:${VG_PCOL[c][1]}" title="${VG_PF[c][i]} swords">${vgSwords(VG_PF[c][i])}</i>`;
