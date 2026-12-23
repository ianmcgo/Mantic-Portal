const vpNear = (u, r, f) => VP.g.units.filter(v => !v.dead && v.x != null && !v.wag && f(v) && (v === u || vpIn(u, v, r)));
const vpAura = (u, n, r, self) => VP.g.units.some(v => v.side === u.side && !v.dead && v.x != null && (self || v !== u) && v.A.includes(n) && (v === u || vpIn(u, v, r)));
const vpFoeAura = (u, n, r) => VP.g.units.some(v => v.side !== u.side && !v.dead && v.x != null && v.A.includes(n) && vpIn(u, v, r));
const vpRace = (u, r) => u.races.includes(r);
const vpPd = u => vpHgt(u) + vpElev(u.x, u.y);
function vpCostOf(u, n, c) { return Math.max(0, c - (vpA(u, "Elemental Fuel") && VP.g.units.some(v => v.side === u.side && vpOn(v) && v.n.includes("Fire Elemental") && v !== u && vpIn(u, v, 6)) && u.A.includes(n) ? 1 : 0)); }
function vpCanPay(s, c) { return VP.g.pw[s] >= c && !(VP.g.dark && VP.g.dark[s] && VP.g.side === s); }
function vpUse(u, n, c) { const g = VP.g, k = vpCostOf(u, n, c); g.pw[u.side] = Math.max(0, g.pw[u.side] - k); u.used[n] = 1; g.n++; vpLog(`${vpNm(u)} uses ${n}${k ? ` (${k} Power)` : ""}.`, u.side); vpNote(n, u.side, "✦"); }
const vpHasAb = (u, n, c) => vpA(u, n) && !u.used[n] && !u.once[n] && vpCanPay(u.side, vpCostOf(u, n, c));
const vpVic = u => u.vic || u.eff.vic || (vpRace(u, "Nightstalker") && vpAura(u, "Bane Chant", 6)) || (vpFacIs(u.side, "tkin") && VP.g.eff[u.side].bitter && vpRace(u, "Elf"));
const vpParry = u => u.parry || u.eff.parry || (vpIs(u, "Warrior") && vpAura(u, "Fluid Defence", 2)) || (VP.g.eff[u.side].agile && vpRace(u, "Elf")) ? 1 : 0;
const vpDodge = u => u.dodge || u.eff.dodge || (VP.g.eff[u.side].agile && vpRace(u, "Elf")) ? 1 : 0;
const vpIs = (u, c) => u.c.includes(c);
const vpBlood = u => u.blood || u.eff.blood || vpAura(u, "Kraken's Call", 6, true) || (vpA(u, "Rekindle the Embers") && VP.g.units.some(v => v !== u && v.side === u.side && vpOn(v) && /Fire Elemental|Mage-Priest/.test(v.n) && vpIn(u, v, 6))) || ((vpIs(u, "Grunt") || vpIs(u, "Warrior")) && vpAura(u, "Inspire Fear", 3));
const vpUnbreak = u => u.unbreak || vpAura(u, "Kraken's Call", 6, true);
const vpHostNear = (u, t) => vpA(u, "Exemplary Host") && (vpIs(t, "Command") || vpIs(t, "Support"));
function vpArBase(t, front, o) {
  let b = (t.eff.ar || 0) + (t.eff.armx || 0);
  if (t.br && front) b++;
  if (vpA(t, "Kyron's Blessing") && VP.g.units.some(v => v !== t && v.side === t.side && vpOn(v) && v.n.includes("Water Elemental") && vpIn(t, v, 6))) b++;
  if (vpFoeAura(t, "Screech Song", 6)) b--;
  b -= t.eff.curse || 0;
  return b;
}
function vpOut(a, t, o) {
  if (o && o.noout) return 0;
  let k = 0;
  VP.g.units.forEach(v => { if (v !== a && v.side === a.side && !v.dead && v.x != null && !v.wag && !v.kd && !v.fat && vpTouch(v, t)) k = Math.max(k, v.swarm || (vpA(v, "Hammer and Anvil") && vpPals(v).some(q => q.n.includes("Shieldbreaker") && vpTouch(q, t))) ? 2 : 1); });
  return k;
}
function vpMelSpec(a, t, o) {
  o = o || {};
  const ab = o.ab || [], has = n => ab.includes(n), rear = !t.wag && (t.kd || o.rear || (a.rearOf || []).includes(t.id)) && !(t.sense && !t.kd && !vpEng(t).some(v => v !== a)), nt = [];
  let n = a.md + (a.eff.md || 0), need = o.me7 ? 7 : a.me, mod = 0, cs = a.cs + (a.eff.cs || 0);
  if (o.ch && !o.hz) { n++; nt.push("charge"); }
  const out = vpOut(a, t, o);
  if (out) { n += out; nt.push("outnumbering"); }
  if (!t.wag && VP.g.units.some(v => v.side === a.side && v !== a && vpOn(v) && v.spear && !v.kd && !vpEng(v).length && vpIn(a, v, 2) && vpLos(v, t))) { n++; nt.push("spear"); }
  if (t.wd > 0 && !t.wag && (vpBlood(a) || has("Gore") || vpHostNear(a, t))) { n += has("Gore") ? 2 : 1; nt.push("Bloodlust"); }
  if (o.ret && vpA(a, "Reactive Bite")) n++;
  if (o.ret && has("Fury")) n += 2;
  if (has("Frenzy")) n += 2;
  if (o.brk && vpA(a, "Net")) n++;
  if (t.bounty && vpRace(a, "Ogre")) n++;
  if (a.eff.soul) n++;
  if (o.grp && VP.g.units.some(v => v.side === a.side && vpA(v, "Directed Effort") && o.grp.includes(v.id)) && /Skeleton|Revenant/.test(a.n)) n++;
  if (o.wall && vpA(a, "Brothers in Arms")) n++;
  if (a.mawp === t.id) n++;
  if (o.add) n++;
  if (t.kd) mod++;
  const lc = a.cav && (vpHgt(t) < a.h || (vpA(a, "Expert Rider") && vpHgt(t) <= a.h)) && !(vpHalb(t) && !rear);
  if (lc) mod++;
  if (!t.wag && VP.g.units.some(v => v.side !== a.side && vpOn(v) && vpA(v, "Fatal Attraction") && vpIn(a, v, 3))) mod--;
  if (vpA(t, "Ensnare") && !rear) mod--;
  if (vpA(t, "Whirlwind of Steel") || (vpA(t, "Fancy Swordplay"))) mod--;
  mod -= (a.eff.curse || 0) + (a.eff.weak || 0) + (o.wret || 0);
  if (rear) cs++;
  if (has("Smite!")) cs = Math.max(4, cs);
  if (has("Wild Attack")) cs++;
  if (o.ch && vpHalb(a)) cs++;
  if (o.ch && a.os.includes("Devastating Charge")) cs += 2;
  if (o.ch && vpA(a, "Devastating Charge")) cs = Math.max(cs, 2);
  if (o.ch && vpA(a, "Death from Above") && a.eff.bound) cs = Math.max(cs, 2);
  if (vpA(a, "Simmering Rage")) cs += a.wd;
  if (o.mob && a.mob) cs += o.mob;
  if (o.gcs && vpRace(a, "Orc")) cs++;
  if (o.ret && has("Slamback")) cs = a.n.includes("Battle-Captain") ? cs + 1 : Math.max(2, cs);
  if (has("Kthorlaq's Hand")) nt.push("Kthorlaq's Hand");
  cs = Math.max(0, cs - (o.csm || 0));
  let sneaky = rear && (a.sneaky || (VP.g.eff[a.side].weakd && vpRace(a, "Ratkin")));
  const S = {n: Math.max(1, n), need: vpA(a, "Battledrill") && !o.ret ? 5 : vgNeed(need, mod), rr1: vpVic(a) || vpHostNear(a, t) || a.mawp === t.id || (o.ch && vpHalb(a)) ? 1 : 0, ex7: sneaky ? 1 : 0, allx: vpA(a, "Tenacious") || (vpA(a, "Battledrill") && !o.ret) ? 1 : 0, miss: vpA(a, "Shieldbreaker Hammer") ? "Shieldbreaker Hammer" : has("Kthorlaq's Hand") ? "Kthorlaq's Hand" : "", parry: !t.wag && (vpParry(t) || o.parry) ? "Parry" : ""};
  const ob = vpBehind(a, t) && !rear ? 1 : 0;
  S.ap = cs; S.rear = rear; S.nt = nt; S.pound = a.pound || (o.ch && (a.smash || o.fury3)) || a.eff.pound ? 1 : 0;
  S.arm = vpArmNeed(t, cs, !rear, {ob, brk: o.brk && a, me: a});
  return S;
}
const vpHalb = u => u.os.includes("Halberd") || vpA(u, "Halberd");
function vpArmNeed(t, ap, front, o) {
  o = o || {};
  if (t.wag) return Math.max(2, Math.min(8, 4 + ap));
  let m = vpArBase(t, front) + (o.ob || 0);
  if (o.brk) { if (vpA(o.brk, "Vicious Swipe")) m--; if (vpA(t, "Disengage")) m += 3; }
  if (t.eff.might) ap = Math.min(1, ap);
  return vgNeed(t.ar, m - ap);
}
function vpShotSpec(a, w, t, o) {
  o = o || {};
  const ab = o.ab || [], has = n => ab.includes(n), los = o.los == null ? vpLos(a, t) : o.los, rear = !t.wag && vpRear(a, t, o.C), nt = [];
  let n = w.d + (w.x || 0), mod = 0, p = w.p, clear = los === 2 || (los && vpPals(a).concat(a).some(v => vpA(v, "Eye in the Sky") && v !== a && vpIn(v, t, 9)));
  if (clear && !w.fxd) { n++; nt.push("Clear"); }
  if (o.add) n++;
  if (o.grp && vpA(a, "Combined Fire") && o.same) n++;
  if (t.stealth || t.eff.stealth) mod--;
  if (vpHgt(a) + vpElev(o.x == null ? a.x : o.x, o.y == null ? a.y : o.y) - vpHgt(t) - vpElev(t.x, t.y) >= 3 && vpElev(o.x == null ? a.x : o.x, o.y == null ? a.y : o.y) > 0) { mod++; nt.push("high ground"); }
  if (o.half) { mod--; nt.push("quick shot"); }
  if (a.eff.tink && vpRace(a, "Halfling")) mod++;
  mod -= (a.eff.curse || 0) + (a.eff.weak || 0);
  if (rear) p++;
  if (has("Sharp Shooter") || has("Poison Blades") || has("Nature's Inferno") || has("Death's Embrace")) p = Math.max(p, 1);
  if (has("Go Long")) mod--;
  if (w.pp) p = w.pp;
  const mark = w.mark || (vpA(a, "Pup and Over") && VP.g.units.some(v => v.side === a.side && vpOn(v) && v.n.includes("Winggit") && vpIn(v, t, 9)));
  const S = {n: Math.max(1, n + (o.xd || 0)), need: w.fix ? w.fix : vgNeed(w.ra || a.ra || 7, mod), rr1: mark ? 1 : 0, rrn: "Marksman", miss: has("Kthorlaq's Hand") ? "Kthorlaq's Hand" : has("Famulus") ? "Famulus" : "", parry: !t.wag && vpDodge(t) ? "Dodge" : "", ap: p, px: w.px, pound: w.pound, rear, nt};
  S.arm = vpArmNeed(t, p, !rear, {});
  return S;
}
function vpEv(S, t, o) {
  o = o || {};
  const p = Math.max(1, 9 - S.need) / 8, p1 = p + (S.rr1 ? p / 8 : 0) + (S.miss ? (1 - p) * p / Math.max(1, S.n) : 0), x = S.allx ? p : S.ex7 ? 0.25 : 0.125;
  let h = S.n * p1 / (1 - x * (S.noex ? 0 : 1));
  if (S.parry) h -= Math.min(0.75, h * 0.8) * (1 - p);
  if (o.nowd) return {h, w: 0, k: 0, d: 0, any: 1 - Math.pow(1 - p1, S.n)};
  const ap = S.px ? S.n * (1 - p) : 0, arm = Math.min(8, S.arm + ap), q = S.noar ? 0 : (9 - arm) / 8 * 1.12, w = h * Math.max(0.03, 1 - q), R = t.wn - t.wd;
  let c = 0, f = Math.exp(-w);
  for (let i = 0; i < R; i++) { c += f; f *= w / (i + 1); }
  const pk = 1 - c;
  if (t.wag) return {h, w: Math.min(w, R), k: pk, d: 0, any: 1};
  const sure = t.grunt || (o.mel && t.kd), nf = sure ? 1 : Math.min(1, Math.max(0.12, (t.ne - 1 + 0.6) / 8)) * (t.stub || t.insp ? Math.min(1, (t.ne + 0.6) / 8) : 1);
  return {h, w: Math.min(w, R), k: pk * nf, d: pk * (1 - nf), any: 1 - Math.pow(1 - p1, S.n)};
}
const vpWorth = t => t.wag ? 14 : t.pts * (vpIs(t, "Command") ? 1.15 : 1) + (t.sum ? 0 : 1);
function vpGain(e, t) {
  if (t.wag) return e.w * VP_VPV + e.k * VP_VPV * 2;
  return e.k * vpWorth(t) + e.d * vpWorth(t) * 0.55 + Math.max(0, e.w - (e.k + e.d) * (t.wn - t.wd)) / t.wn * vpWorth(t) * 0.45;
}
const VP_VPV = 9;

function* vpNerve(t, mod, why, o) {
  const g = VP.g;
  if (vpA(t, "Stay in Line!") && VP.g.units.some(v => v.side === t.side && vpOn(v) && v.n.includes("Slave Driver") && vpIn(t, v, 6))) { vpLog(`${vpNm(t)} passes the Nerve test: Stay in Line!`, t.side); return true; }
  const ne = t.ne - (vpRace(t, "Goblin") && vpAura(t, "Rabble Rouser", 6) ? 1 : 0) - (t.eff.ne || 0), m = mod - (t.eff.curse || 0), need = Math.max(2, Math.min(9, ne - m)), T = v => v === 8 || (v !== 1 && v >= need), pr = [t.id, o && o.by ? o.by.id : null];
  let v = vpRoll(8), ok = T(v);
  const v0 = v;
  vpQ(`${vpNm(t)}: Nerve test${why ? ` (${why})` : ""}, ${Math.min(8, need)}+`, () => [vpD8(v0, t.side, T(v0))], {pr});
  const insp = o && o.norr ? null : t.stub || t.eff.stub ? "Stubborn" : (vpA(t, "Blazing Brands") && VP.g.units.some(q => q.side === t.side && !q.dead && /Firebrand/.test(q.n))) ? "Blazing Brands" : vpInsp(t);
  let rr = 0;
  if (!ok && insp) { const w = vpRoll(8); ok = T(w); rr = 1; vpQ(`${vpNm(t)}: re-roll (${insp}), ${Math.min(8, need)}+`, () => [vpD8(w, t.side, T(w))], {pr}); }
  if (!ok && !rr && vpFacIs(t.side, "kom") && vpCanPay(t.side, 1)) {
    if (yield* vpAskDo(t.side, `${vpNm(t)} failed a Nerve test.`, "Strength of Men, re-roll (1 Power)", vpWorth(t) > 7, "Strength of Men: re-roll?")) { g.pw[t.side]--; const w = vpRoll(8); ok = T(w); vpQ(`${vpNm(t)}: Strength of Men re-roll, ${Math.min(8, need)}+`, () => [vpD8(w, t.side, T(w))], {pr}); if (ok && vpInsp(t)) t.eff.cs = (t.eff.cs || 0) + 1; rr = 1; }
  }
  if (ok && !rr) {
    const b = vpFoes(t).find(q => vpHasAb(q, "Melodius Mellifluence", 1) && vpIn(q, t, 3));
    if (b && (yield* vpAskDo(b.side, `${vpNm(t)} passed a Nerve test.`, "Melodius Mellifluence, make it re-roll (1 Power)", true))) { vpUse(b, "Melodius Mellifluence", 1); const w = vpRoll(8); ok = T(w); vpQ(`${vpNm(t)}: forced re-roll, ${Math.min(8, need)}+`, () => [vpD8(w, t.side, T(w))], {pr}); }
  }
  vpLog(`${vpNm(t)} ${ok ? "passes" : "fails"} a Nerve test${why ? ` (${why})` : ""}.`, t.side);
  return ok;
}
function vpInsp(t) {
  if (t.insp || t.inspW) return "Inspiring";
  for (const v of vpPals(t)) {
    if (!v.insp || !vpIn(t, v, v.insp)) continue;
    const w = v.inspW;
    if (!w || (w.includes("Grunts and Warriors") ? vpIs(t, "Grunt") || vpIs(t, "Warrior") : t.races.some(r => w.startsWith(r)) || t.n.startsWith(w.replace(/s?( \(.*)?$/, "")) || (w.startsWith("Berserker") && t.n.includes("Berserker Brave")))) return "Inspiring";
  }
  return "";
}
function* vpAskDo(side, q, yes, ai, q2) {
  return yield {k: "ask", side, dock: 1, q: q2 ? `${q}` : q, opts: [{t: `✦ ${yes}`, v: 1, cls: "primary"}, {t: "No", v: 0}], ai: typeof ai === "function" ? () => ai() ? 1 : 0 : ai ? 1 : 0};
}
function* vpKill(t, by, why) {
  const g = VP.g;
  if (vpA(t, "The Beast Awakes") && !t.once.beast) {
    const b = vpModel({u: "undead-werewolf", o: []}, t.side, t.id);
    if (b) { t.once.beast = 1; const keep = {c: t.c, al: t.al, x: t.x, y: t.y, a: t.a, lb: "The Beast", side: t.side, id: t.id, once: {beast: 1}, w: t.w, l: t.l, r: t.r, done: t.done, pts: t.pts}; Object.assign(t, b, keep); vpDirty(); vpLog(`The Beast of Wulfrik's Deep awakes!`, t.side); vpNote("The Beast awakes", t.side, "🐺"); return; }
  }
  const eng = vpFoes(t).filter(v => vpTouch(t, v)), near = vpA(t, "Djinn Unleashed") ? VP.g.units.filter(v => v !== t && vpOn(v) && !v.wag && vpIn(t, v, 3)) : [];
  t.dead = 1; t.kd = 0; t.ov = [];
  VP.g.units.forEach(v => { v.ov = v.ov.filter(i => i !== t.id); });
  if (t.wag) { vpLog("A wagon burns.", 1 - t.side); vpNote("Wagon destroyed", 1 - t.side, "🔥"); vpDirty(); return; }
  if (!t.sum && !vpA(t, "Worthless")) g.lost[t.side] += t.pts;
  vpDirty();
  vpLog(`${vpNm(t)} is removed${why ? ` (${why})` : ""}.`, 1 - t.side);
  vpNote(`${vpNm(t)} removed`, t.side, "💀");
  if (vpA(t, "Vengeful Spirits")) for (const v of eng) if (!v.dead && !(yield* vpNerve(v, 0, "Vengeful Spirits"))) yield* vpHurt(v, 1, {});
  for (const v of near) if (!v.dead) { const r = vpOne(`${vpNm(v)}: Armour roll (Djinn Unleashed)`, v.ar, v.side, [v.id, null]); if (!r.ok) yield* vpHurt(v, 1, {}); }
}
function vpFat(t) { if (!t.wag && !t.dead) t.fat = 1; }
function* vpKD(t, why, o) {
  if (t.wag || t.dead || t.kd) return false;
  if (vpA(t, "Implacable")) { vpLog(`${vpNm(t)} cannot be Knocked-down.`, t.side); return false; }
  if (!(o && o.sure)) {
    let st = t.steady || t.eff.steady ? 1 : 0;
    if (vpFacIs(t.side, "nalliance") && vpCanPay(t.side, 1) && (yield* vpAskDo(t.side, `${vpNm(t)} is about to be Knocked-down.`, `Hardy Veterans, ${st ? "re-roll Steady" : "stay up on a 5+"} (1 Power)`, () => vpWorth(t) >= 14))) { VP.g.pw[t.side]--; st++; }
    for (let i = 0; i < st; i++) if (vpOne(`${vpNm(t)}: Steady`, 5, t.side, [t.id, null]).ok) { vpLog(`${vpNm(t)} stays on its feet.`, t.side); return false; }
    if (vpHasAb(t, "Strength of Korgaan", 2) && (yield* vpAskDo(t.side, `${vpNm(t)} is about to be Knocked-down.`, "Strength of Korgaan, stay up (2 Power)", true))) { vpUse(t, "Strength of Korgaan", 2); return false; }
  }
  t.kd = 1; t.br = 0; t.ov = []; VP.g.units.forEach(v => { v.ov = v.ov.filter(i => i !== t.id); });
  vpDirty();
  vpLog(`${vpNm(t)} is Knocked-down${why ? ` (${why})` : ""}.`, 1 - t.side);
  vpNote(`${vpNm(t)} down`, t.side, "⬇");
  return true;
}
function* vpHurt(t, w, o) {
  if (!w || t.dead) return;
  const g = VP.g;
  o = o || {};
  if (t.wag) {
    const q = Math.min(w, t.wn - t.wd);
    t.wd += q; g.vp[1 - t.side] += q;
    vpLog(`A wagon takes ${q} damage.`, 1 - t.side);
    if (t.wd >= t.wn) { g.vp[1 - t.side] += 2; yield* vpKill(t, o.by); }
    vpWin();
    return;
  }
  if (vpRace(t, "Abyssal Dwarf") && vpIs(t, "Command")) {
    const s = vpPals(t).find(v => vpHasAb(v, "Ratkin Shield", 1) && vpIn(v, t, 3));
    if (s && (yield* vpAskDo(t.side, `${vpNm(t)} takes ${w} wound${w > 1 ? "s" : ""}.`, `Ratkin Shield: ${vpNm(s)} dies for one wound (1 Power)`, () => t.wd + w >= t.wn || t.pts > 30))) { vpUse(s, "Ratkin Shield", 1); yield* vpKill(s, null, "Ratkin Shield"); w--; if (!w) return; }
  }
  if (vpRace(t, "Elf")) {
    const s = vpPals(t).find(v => vpHasAb(v, "Protect", 1) && vpIn(v, t, 3) && v.wn - v.wd > 1);
    if (s && (yield* vpAskDo(t.side, `${vpNm(t)} takes ${w} wound${w > 1 ? "s" : ""}.`, `Protect: ${vpNm(s)} takes one of them (1 Power)`, () => t.wd + w >= t.wn && w - 1 < t.wn - t.wd))) { vpUse(s, "Protect", 1); w--; yield* vpHurt(s, 1, {}); if (!w) return; }
  }
  t.wd += w;
  vpDirty();
  vpLog(`${vpNm(t)} takes ${w} wound${w > 1 ? "s" : ""}.`, 1 - t.side);
  if (o.by && vpHasAb(t, "Curse", 1) && !o.by.eff.curse && (yield* vpAskDo(t.side, `${vpNm(o.by)} wounded ${vpNm(t)}.`, "Curse, -1 on all its rolls this Round (1 Power)", true))) { vpUse(t, "Curse", 1); o.by.eff.curse = 1; }
  if (t.wd < t.wn) { vpNote(`${vpNm(t)} -${w}`, t.side, "🩸"); return; }
  const x = t.wd - t.wn, und = vpRace(t, "Undead") || vpRace(t, "Empire of Dust"), bond = vpFacIs(t.side, "undead") || vpFacIs(t.side, "dust");
  if (o.mel && t.kd) { yield* vpKill(t, o.by, "already down"); return; }
  const back = bond && und && !g.brk[t.side] && !t.kd && vpPals(t).some(v => vpIs(v, "Command") && vpIn(t, v, 6)), pt = vpA(t, "Point to Prove") && vpPals(t).some(v => v.n.includes("Centaur Chief") && vpIn(t, v, 6));
  if (bond && und && g.brk[t.side]) { yield* vpKill(t, o.by, "the bond is broken"); return; }
  if (!back && !pt) {
    if (t.grunt) { yield* vpKill(t, o.by); return; }
    if (!(yield* vpNerve(t, -x - (o.mel && o.by && vpA(o.by, "Messy Eater") ? 1 : 0), "0 wounds", {by: o.by}))) { yield* vpKill(t, o.by, "too much damage"); return; }
  }
  t.wd = t.wn - 1; vpFat(t);
  vpLog(`${vpNm(t)} is Down But Not Out.`, t.side);
  vpNote(`${vpNm(t)}: Down But Not Out`, t.side, "💢");
  yield* vpKD(t, "", {sure: 1});
}
const vpPct = x => Math.round(Math.max(0, Math.min(1, x)) * 100) + "%";
function* vpArmour(a, t, hits, S, o) {
  const g = VP.g, s = t.side, opts = [], pr = [a ? a.id : null, t.id];
  let need = S.arm, n = hits, fix = 0;
  if (S.noar) return hits;
  if (!t.wag) {
    if (vpFacIs(s, "ogres") && g.eff[s].defy && vpRace(t, "Ogre")) n++;
    n += t.eff.xar || 0;
    const pen = Math.max(0, 1 - (9 - need) / 8 * 1.1), risk = hits * pen, lethal = risk / (t.wn - t.wd);
    const base = () => Math.min(1.2, lethal) * vpWorth(t);
    if (vpCanPay(s, 1)) opts.push({t: "+1 die (1 Power)", v: "add", val: () => need < 8 ? base() * (9 - need) / 8 / Math.max(1, hits) * 1.1 - 2 : -1});
    if (vpFacIs(s, "basilea") && (vpRace(t, "Basilean")) && !t.eff.iron && need > 3 && vpCanPay(s, 2)) opts.push({t: "Iron Resolve, save on 3+ (2 Power)", v: "iron", val: () => base() * ((9 - 3) - (9 - need)) / 8 - 4});
    if (o.mel && vpHasAb(t, "Runic Armour", 1)) opts.push({t: "Runic Armour, +1 Armour (1 Power)", v: "runic", val: () => base() * 0.2 - 1});
  }
  if (opts.length) {
    const pick = yield {k: "ask", side: s, dock: 1, q: `${vpNm(t)} takes ${hits} hit${hits > 1 ? "s" : ""}. ${n} Armour ${n > 1 ? "dice" : "die"}, saves on ${Math.min(8, need)}+.`, opts: [{t: "🎲 Roll Armour", v: "", cls: "primary"}].concat(opts), ai: () => { const L = opts.map(q => [q.v, q.val()]).sort((p, q) => q[1] - p[1])[0]; return L[1] > 0 ? L[0] : ""; }};
    if (pick === "add") { g.pw[s]--; n++; }
    if (pick === "iron") { g.pw[s] -= 2; t.eff.iron = 1; fix = 3; vpLog(`${vpNm(t)}: Iron Resolve.`, s); }
    if (pick === "runic") { vpUse(t, "Runic Armour", 1); need = Math.max(2, need - 1); }
  }
  if (fix) need = fix;
  const r = vpRS(`${t.wag ? "Wagon" : vpNm(t)} to save`, {n, need}, s, pr);
  let sv = r.s, miss = Math.max(0, hits - sv);
  const re = function* (lab, k, nd) { const L = Array.from({length: k}, () => vpRoll(8)), ok = v => v !== 1 && (v === 8 || v >= nd); vpQ(`${vpNm(t)}: ${lab}, ${nd}+ to save`, () => L.map(v => vpD8(v, s, ok(v))), {pr}); return L.filter(ok).length; };
  if (o.relent && sv) {
    const G = Math.min(3, r.st[0].vals.filter(v => v !== 8 && r.ok(v)).length);
    if (G) { const back2 = yield* re("Relentless, re-roll saves", G, need); sv = sv - G + back2; miss = Math.max(0, hits - sv); }
  }
  if (miss && !t.wag) {
    if (t.eff.might && r.miss) { miss = Math.max(0, miss - (yield* re("re-roll failed saves", r.miss, need))); }
    if (miss && vpHasAb(t, "Hard as Nails", 2) && (yield* vpAskDo(s, `${vpNm(t)} failed ${miss} save${miss > 1 ? "s" : ""}.`, "Hard as Nails, re-roll on 5+ (2 Power)", () => miss / (t.wn - t.wd) * vpWorth(t) > 9))) { vpUse(t, "Hard as Nails", 2); miss = Math.max(0, miss - (yield* re("Hard as Nails", r.miss, 5))); }
    if (miss && vpFacIs(s, "rhordia") && vpRace(t, "Human") && vpCanPay(s, 2) && (yield* vpAskDo(s, `${vpNm(t)} failed ${miss} save${miss > 1 ? "s" : ""}.`, "In Rhor's Name!, re-roll (2 Power)", () => miss / (t.wn - t.wd) * vpWorth(t) * (9 - need) / 8 > 4.5))) { g.pw[s] -= 2; t.fat = 0; miss = Math.max(0, miss - (yield* re("In Rhor's Name!", r.miss, need))); }
    if (miss && vpHasAb(t, "Gift of Immortality", 1) && (yield* vpAskDo(s, `${vpNm(t)} failed ${miss} save${miss > 1 ? "s" : ""}.`, "Gift of Immortality, re-roll one die (1 Power)", true))) { vpUse(t, "Gift of Immortality", 1); miss = Math.max(0, miss - (yield* re("Gift of Immortality", 1, need))); }
  }
  return miss;
}
function* vpMelee(a, t, o) {
  o = o || {}; o.ab = o.ab || [];
  const g = VP.g, s = t.side;
  g.n++;
  if (!t.wag && !t.kd && !o.nopre) {
    const D = [];
    if (vpHasAb(t, "Entangle", 1) && !vpParry(t)) D.push({t: "Entangle, Parry (1 Power)", v: "Entangle", c: 1, f: () => { o.parry = 1; }});
    if (vpHasAb(t, "Demonic Roar", 1)) D.push({t: "Demonic Roar (1 Power)", v: "Demonic Roar", c: 1, f: null});
    if (vpHasAb(t, "Savage Roar", 2) && a.cs > 0) D.push({t: "Savage Roar, -1 Crushing Strength (2 Power)", v: "Savage Roar", c: 2, f: () => { o.csm = 1; }});
    if (vpHasAb(t, "Confuse", 1) && vpOut(a, t, o)) D.push({t: "Confuse, no outnumbering (1 Power)", v: "Confuse", c: 1, f: () => { o.noout = 1; }});
    if (D.length) {
      const v = yield {k: "ask", side: s, dock: 1, q: `${vpNm(a)} attacks ${vpNm(t)}.`, opts: [{t: "Carry on", v: "", cls: "primary"}].concat(D), ai: () => { const e = vpGain(vpEv(vpMelSpec(a, t, o), t, {mel: 1}), t); return e > 7 ? D[0].v : ""; }};
      const d = D.find(q => q.v === v);
      if (d) { vpUse(t, d.v, d.c); if (d.f) d.f(); else if (!(yield* vpNerve(a, -1, "Demonic Roar"))) { o.me7 = 1; a.eff.me7 = 1; } }
    }
  }
  if (a.eff.me7) o.me7 = 1;
  if (o.ab.includes("Head Swing")) {
    for (const v of vpFoes(a).filter(q => vpTouch(a, q))) if (!(yield* vpNerve(v, -1, "Head Swing", {by: a}))) { yield* vpKD(v, "Head Swing"); vpFat(v); }
    vpDirty();
    return {hits: 0, w: 0, dead: t.dead};
  }
  const S = vpMelSpec(a, t, o), pr = [a.id, t.id], w0 = t.wd;
  VP.fx = {id: a.id, t: t.id, s: a.side, cc: 1};
  vpLog(`${vpNm(a)} ${o.ret ? "retaliates against" : o.brk ? "strikes at the fleeing" : o.ch ? "charges" : "attacks"} ${vpNm(t)}: ${S.n} dice on ${S.need}+${S.nt.length ? ` (${S.nt.join(", ")})` : ""}.`, a.side);
  const r = vpRS(`${vpNm(a)} to hit`, S, a.side, pr);
  let hits = r.s;
  const res = {hits, w: 0, S};
  if (!hits) { vpNote("Miss", a.side, "⚔"); return Object.assign(res, {none: 1, dead: t.dead}); }
  if (vpA(t, "Trident") && 0) return res;
  if (vpA(a, "Trident")) vpFat(t);
  if (vpA(a, "Gobble") && hits >= 4 && (t.grunt || vpIs(t, "Warrior")) && t.h <= 2) { yield* vpKill(t, a, "eaten whole"); return Object.assign(res, {dead: 1}); }
  if (vpHasAb(a, "They're Inside My Armour!", 2) && (yield* vpAskDo(a.side, `${vpNm(a)} scored ${hits} hit${hits > 1 ? "s" : ""}.`, "They're Inside My Armour!, no saves (2 Power)", () => hits / (t.wn - t.wd) * vpWorth(t) * (9 - S.arm) / 8 > 5))) { vpUse(a, "They're Inside My Armour!", 2); S.noar = 1; }
  let relent = 0;
  if (vpFacIs(a.side, "halflings") && vpRace(a, "Halfling") && w0 > 0 && !t.wag && !S.noar && vpCanPay(a.side, 1) && (yield* vpAskDo(a.side, `${vpNm(a)} hit ${vpNm(t)}, who is already wounded.`, "Relentless, it re-rolls saves (1 Power)", () => vpWorth(t) > 12))) { g.pw[a.side]--; relent = 1; }
  let w = yield* vpArmour(a, t, hits, S, {mel: 1, relent});
  if (o.ab.includes("Frost")) w = w;
  res.w = w;
  const wasUp = !t.kd;
  yield* vpHurt(t, w, {mel: 1, by: a});
  if (!t.dead && !t.wag) {
    if (S.pound && hits >= 3) yield* vpKD(t, "Pound");
    if (w) {
      if (vpA(a, "Frost-Trident")) { t.eff.pin = 1; t.pinT = 1; }
      if (vpA(a, "Skullhunter")) vpFat(t);
      if (vpHasAb(a, "Debilitate", 1) && !t.fat && (yield* vpAskDo(a.side, `${vpNm(t)} is wounded.`, "Debilitate, Fatigue it (1 Power)", true))) { vpUse(a, "Debilitate", 1); vpFat(t); }
    }
    if (hits && vpHasAb(a, "Savage", 2) && !vpIs(t, "Large") && !t.kd && (yield* vpAskDo(a.side, `${vpNm(t)} survived.`, "Savage, knock it down (2 Power)", () => vpWorth(t) > 14))) { vpUse(a, "Savage", 2); yield* vpKD(t, "Savage"); }
    if (t.kd && wasUp && vpHasAb(a, "Ice Blast", 1) && !t.fat && (yield* vpAskDo(a.side, `${vpNm(t)} is Knocked-down.`, "Ice Blast (1 Power)", true))) { vpUse(a, "Ice Blast", 1); if (!(yield* vpNerve(t, 0, "Ice Blast"))) vpFat(t); }
  }
  if (t.dead && !t.wag) yield* vpSlew(a, t);
  res.dead = t.dead;
  return res;
}
function* vpSlew(a, t) {
  if (a.dead) return;
  if (vpA(a, "Bounty Hunter")) a.fat = 0;
  if (a.wd > 0 && vpHasAb(a, "Leech", 2) && (yield* vpAskDo(a.side, `${vpNm(a)} killed ${vpNm(t)}.`, "Leech, recover wounds (2 Power)", true))) { vpUse(a, "Leech", 2); a.wd = Math.max(0, a.wd - (vpIs(t, "Command") || vpIs(t, "Large") ? 2 : 1)); }
  if (vpHasAb(a, "Lead by Example", 2)) { const L = vpPals(a).filter(v => vpRace(v, "Human") && /Knight/.test(v.n) && v.fat && vpIn(a, v, 6)); if (L.length && (yield* vpAskDo(a.side, `${vpNm(a)} killed ${vpNm(t)}.`, `Lead by Example: ${L.length} Knight${L.length > 1 ? "s" : ""} lose Fatigue (2 Power)`, () => L.length > 1))) { vpUse(a, "Lead by Example", 2); L.forEach(v => { v.fat = 0; }); } }
  if (vpA(a, "Blaaaaainzzzz") && vpIs(t, "Warrior") && vpOne("Blaaaaainzzzz", 4, a.side, [a.id, null]).ok) vpSpawn(a.side, "undead-zombie", t.x, t.y, 2, {done: 1});
}
function vpSpawn(side, uid, x, y, r, o) {
  const g = VP.g, u = vpModel({u: uid, o: []}, side, `${side}s${g.n}${g.units.length}`);
  if (!u) return null;
  u.sum = 1;
  g.units.push(u);
  for (let d = 0; d <= r + 0.01; d += 0.4) for (let i = 0; i < (d ? 16 : 1); i++) {
    const px = x + Math.cos(i * Math.PI / 8) * d, py = y + Math.sin(i * Math.PI / 8) * d;
    if (vpFits(u, px, py, u.a) && !vpInTer(px, py, "imp")) {
      Object.assign(u, {x: px, y: py}, o || {});
      const L = g.units.filter(v => v.side === side && v.sh === u.sh);
      u.lb = `${u.sh} ${L.length}`;
      vpDirty(); vpLog(`${vpNm(u)} joins ${side ? "the AI" : "your Warband"}.`, side); vpNote(vpNm(u), side, "✚");
      return u;
    }
  }
  g.units.pop();
  return null;
}
function vpFace(u, x, y, force) {
  const a = Math.atan2(y - u.y, x - u.x);
  if (force || vpFits(u, u.x, u.y, a, {eng: 1})) { u.a = a; vpDirty(); return true; }
  return false;
}
function vpTurnTo(u, t) {
  if (vpFront(u, t, u.x, u.y, u.a) && Math.cos(Math.atan2(t.y - u.y, t.x - u.x) - u.a) > 0.4) return;
  const w = Math.atan2(t.y - u.y, t.x - u.x), q = [0, 1, 2, 3].map(k => u.a + k * Math.PI / 2).sort((p, r) => Math.cos(r - w) - Math.cos(p - w))[0];
  if (vpFits(u, u.x, u.y, q, {eng: 1})) { u.a = q; vpDirty(); }
}
function vpRetOK(t, a) { return !t.wag && !t.dead && !a.dead && !t.kd && !(t.fat && t.done && !vpFury(t)) && vpTouch(t, a) && t.md > 0; }
const vpFury = t => vpFacIs(t.side, "abyss") && vpRace(t, "Abyssal") && vpCanPay(t.side, 1);
function* vpRetaliate(t, a, o) {
  if (!vpRetOK(t, a) || (o && o.noret)) return null;
  const both = t.fat && t.done, O = [];
  const mk = ab => ({ret: 1, ab, wret: o && o.wall ? 2 : 0});
  if (!both) O.push({t: "⚔ Retaliate", v: "r", cls: "primary"});
  if (vpFury(t)) O.push({t: both ? "Fury, Retaliate (1 Power)" : "Retaliate with Fury, +2 dice (1 Power)", v: "f"});
  if (!both && vpHasAb(t, "Slamback", 1)) O.push({t: "Retaliate with Slamback (1 Power)", v: "s"});
  if (!both && vpCanPay(t.side, 1) && !(o && vpA(a, "Nemesis"))) O.push({t: "Retaliate, +1 die (1 Power)", v: "p"});
  if (!O.length) return null;
  const e = vpEv(vpMelSpec(t, a, mk([])), a, {mel: 1});
  O.push({t: "Don't", v: ""});
  const v = yield {k: "ask", side: t.side, dock: 1, q: `${vpNm(t)} may Retaliate: ${vpPct(e.k + e.d)} to bring ${vpNm(a)} down, ${e.w.toFixed(1)} wounds on average.${both ? "" : t.fat ? " It then counts as Activated." : " It becomes Fatigued."}`, opts: O, ai: () => {
    const gv = vpGain(e, a), cost = both ? 1 : t.fat ? (t.done ? 0 : 4) : t.done ? 1.2 : 2;
    const x = VP.g.pw[t.side];
    if (!both && gv < cost * 0.6 && gv < 2) return "";
    if (x >= 1 && O.some(q => q.v === "f") && gv > (both ? 2.5 : 2)) return "f";
    if (O.some(q => q.v === "s") && gv > 4) return "s";
    if (x >= 2 && O.some(q => q.v === "p") && gv > 7) return "p";
    return both ? "" : "r";
  }};
  if (!v) return null;
  if (v === "s") vpUse(t, "Slamback", 1);
  if (v === "f") { VP.g.pw[t.side]--; vpLog(`${vpNm(t)}: Fury!`, t.side); }
  if (v === "p") VP.g.pw[t.side]--;
  vpTurnTo(t, a);
  const q = mk(v === "f" && !both ? ["Fury"] : v === "s" ? ["Slamback"] : []);
  if (v === "p") q.add = 1;
  if (!both) { if (t.fat) t.done = 1; else t.fat = 1; }
  const r = yield* vpMelee(t, a, q);
  if (r.none) yield* vpRiposte(a, t);
  if (!a.dead && !t.dead && vpHasAb(a, "Ankle Biter", 1) && (yield* vpAskDo(a.side, `${vpNm(t)} retaliated.`, "Ankle Biter, 1 automatic hit (1 Power)", true))) { vpUse(a, "Ankle Biter", 1); const w = yield* vpArmour(a, t, 1, {arm: vpArmNeed(t, 2, 1)}, {mel: 1}); yield* vpHurt(t, w, {mel: 1, by: a}); }
  return r;
}
function* vpRiposte(d, a) {
  if (vpA(d, "Riposte") && !d.dead && !d.kd && !a.dead && vpTouch(d, a) && (yield* vpAskDo(d.side, `Every die of ${vpNm(a)} missed.`, "Riposte, strike back for free", true))) yield* vpMelee(d, a, {ret: 1});
}
function* vpFight(a, t, o) {
  const r = yield* vpMelee(a, t, o);
  if (r.none && !t.dead) { if (vpA(t, "Riposte")) yield* vpRiposte(t, a); else yield* vpRetaliate(t, a, o); }
  else if (!t.dead) yield* vpRetaliate(t, a, {...o, noret: o.noret || (o.ab || []).includes("Defensive Slam")});
  yield* vpDice(`${vpNm(a)} against ${t.wag ? "a wagon" : vpNm(t)}`, t.dead ? "The target is gone" : "");
  VP.fx = null;
  if (t.dead && !a.dead && !(o && o.hold)) yield* vpFollow(a);
  return r;
}
function* vpFollow(a) {
  if (a.dead || a.kd || vpEng(a).length) return;
  yield* vpFree(a, 3, `${vpNm(a)} may follow up 3" to its front.`, {front: 1, near: 1});
}
function* vpFree(u, d, q, o) {
  o = o || {};
  if (u.dead || u.kd || u.x == null) return false;
  vpDirty();
  const ax = u.x, ay = u.y, an = u.a, T = [];
  if (o.engage) vpFoesW(u).forEach(t => { const s = vpGoTo(u, t, d); if (s) T.push({t: t.id, s}); });
  const v = yield {k: "ask", side: u.side, unit: u.id, move: d, front: o.front ? an : null, foes: T.map(x => x.t), q: `${q} Tap a spot${T.length ? " or an enemy" : ""}, or stay.`, opts: [{t: "Stay", v: null}], ai: () => {
    let b = null, bv = vpPos(u, u.x, u.y, u.a) + 0.3;
    T.forEach(x => { const t = vpU(x.t), e = vpGain(vpEv(vpMelSpec(u, t, {}), t, {mel: 1}), t) * 0.4; if (e > bv + 1) { bv = e; b = {eng: x.t}; } });
    vpSpread(u, d, 14, o.front ? an : null).forEach(p => { const w = vpPos(u, p.x, p.y, p.a); if (w > bv) { bv = w; b = p; } });
    return b;
  }};
  if (!v) return false;
  if (v.eng) { const s = T.find(x => x.t === v.eng).s; u.ov = s.ov ? [v.eng] : []; Object.assign(u, {x: s.x, y: s.y, a: s.a}); vpDirty(); vpLog(`${vpNm(u)} moves in on ${vpNm(vpU(v.eng))}.`, u.side); return true; }
  yield* vpStep(u, v.x, v.y, v.a, vpField(u, d));
  return Math.hypot(u.x - ax, u.y - ay) > 0.1;
}
function* vpStep(u, x, y, a, F) {
  if (!VP.fast && F) { VP.way = {id: u.id, P: vpWay(F, x, y)}; }
  u.x = x; u.y = y; if (a != null) u.a = a;
  u.ov = []; VP.g.units.forEach(v => { v.ov = v.ov.filter(i => i !== u.id); });
  VP.g.n++; vpDirty();
}
function vpSpread(u, d, n, front) {
  const F = vpField(u, d), N = VP_N, L = [], st = d > 7 ? 3 : 2, foe = vpFoes(u);
  const i0 = Math.max(0, Math.floor((u.x - d) * VP_Q)), i1 = Math.min(N - 1, Math.ceil((u.x + d) * VP_Q)), j0 = Math.max(0, Math.floor((u.y - d) * VP_Q)), j1 = Math.min(N - 1, Math.ceil((u.y + d) * VP_Q));
  for (let j = j0 + (VP.g.n % st); j <= j1; j += st) for (let i = i0 + (VP.g.n % st); i <= i1; i += st) {
    if (F.c[j * N + i] > d || (F.fly && F.blk[j * N + i])) continue;
    const x = i / VP_Q, y = j / VP_Q;
    if (front != null && vpFwd(u, x, y, front) < 0) continue;
    L.push([x, y]);
  }
  VP.g.obj.forEach(o => { for (let k = 0; k < 6; k++) { const x = o.x + Math.cos(k * Math.PI / 3) * (u.r + 0.4), y = o.y + Math.sin(k * Math.PI / 3) * (u.r + 0.4); if (vpCostAt(F, x, y) <= d && (front == null || vpFwd(u, x, y, front) >= 0)) L.unshift([x, y]); } });
  const V = L.map(([x, y]) => { let c = foe[0], bd = 1e9; foe.forEach(t => { const q = Math.hypot(t.x - x, t.y - y); if (q < bd) { bd = q; c = t; } }); const a = c ? Math.atan2(c.y - y, c.x - x) : u.a; return {x, y, a, v: vpPos(u, x, y, a)}; }).sort((p, q) => q.v - p.v);
  const out = [];
  for (const p of V) { if (out.length >= n) break; if (vpFits(u, p.x, p.y, p.a)) out.push(p); }
  return out;
}
function vpShove(t, dx, dy, dist, o) {
  const L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  let k = 0, hit = null;
  const st = 0.25;
  while (k < dist - 1e-6) {
    const x = t.x + ux * st, y = t.y + uy * st, C = vpC(t, x, y);
    if (C.some(p => p[0] < 0 || p[1] < 0 || p[0] > VP_W || p[1] > VP_W)) break;
    if (VP.g.T.some(f => VP_TER[f.k].t === "imp" && apOverlap(C, f.p, -0.03))) break;
    const b = VP.g.units.find(v => v !== t && !v.dead && v.x != null && Math.hypot(v.x - x, v.y - y) < 4 && apOverlap(C, vpC(v), o && o.gap && v.side !== t.side ? 0.99 : -0.02));
    if (b) { hit = b; break; }
    t.x = x; t.y = y; k += st;
  }
  if (k) { t.ov = []; VP.g.units.forEach(v => { v.ov = v.ov.filter(i => i !== t.id); }); }
  vpDirty();
  return {k, hit};
}
function vpShotOK(u, w, t, o) {
  o = o || {};
  if (t.dead || t.x == null || (t.wag && 0)) return 0;
  const x = o.x == null ? u.x : o.x, y = o.y == null ? u.y : o.y, a = o.a == null ? u.a : o.a, R = w.r + (o.rx || 0), h = Math.hypot(t.x - x, t.y - y);
  if (h - vpBig(u) - vpBig(t) > R || vpDAt(u, x, y, a, t) > R) return 0;
  if (!o.eng && vpEng(t).length && !t.wag) return 0;
  if (w.blind) return vpLos(u, t, x, y, a) || 1;
  return vpLos(u, t, x, y, a);
}
function vpStrip(u, t, R, wide) {
  const an = u.a, d = [0, Math.PI / 2, -Math.PI / 2].map(k => an + k).sort((p, q) => Math.cos(q - Math.atan2(t.y - u.y, t.x - u.x)) - Math.cos(p - Math.atan2(t.y - u.y, t.x - u.x)))[0];
  const mk = b => { const c = Math.cos(b), s = Math.sin(b), h = (wide || u.w) / 2, e = u.l / 2; return [[u.x + c * e - s * h, u.y + s * e + c * h], [u.x + c * (e + R) - s * h, u.y + s * (e + R) + c * h], [u.x + c * (e + R) + s * h, u.y + s * (e + R) - c * h], [u.x + c * e + s * h, u.y + s * e - c * h]]; };
  for (const b of [Math.atan2(t.y - u.y, t.x - u.x), d]) { const P = mk(b); if (apOverlap(P, vpC(t))) return {P, L: VP.g.units.filter(v => v !== u && vpOn(v) && apOverlap(P, vpC(v)) && (v === t || !v.wag))}; }
  return {P: mk(d), L: [t]};
}
function* vpShoot(u, w, t, o) {
  o = o || {}; o.ab = o.ab || [];
  const g = VP.g, L0 = o.sp ? o.sp.n : w.n;
  g.n++;
  if (!vpFront(u, t, u.x, u.y, u.a) || Math.cos(Math.atan2(t.y - u.y, t.x - u.x) - u.a) < 0.2) vpFace(u, t.x, t.y);
  VP.fx = {id: u.id, t: t.id, s: u.side};
  let extra = [], ar = null;
  if (w.breath) extra = vpStrip(u, t, w.r + (o.rx || 0)).L.filter(v => v !== t && vpLos(u, v));
  if (w.area) ar = {x: t.x, y: t.y};
  const S = vpShotSpec(u, w, t, o);
  vpLog(`${vpNm(u)} ${o.sp ? "casts" : "fires"} ${L0} at ${t.wag ? "a wagon" : vpNm(t)}: ${S.n} dice on ${S.need}+${S.nt.length ? ` (${S.nt.join(", ")})` : ""}.`, u.side);
  const hitOne = function* (v, S2, lab) {
    const w0 = v.wd, r = vpRS(lab, S2, u.side, [u.id, v.id]);
    if (r.s && S2.px) { S2.arm = vpArmNeed(v, r.miss + (S2.rear ? 1 : 0), !S2.rear); }
    let wd = 0;
    if (r.s && !o.nowd) {
      wd = yield* vpArmour(u, v, r.s, S2, {});
      if (wd && vpA(u, "Weak Point") && /Star/.test(w.n) && vpOne("Weak Point", 8, u.side, [u.id, v.id]).ok) wd++;
      yield* vpHurt(v, wd, {by: u});
      if (!v.dead && !v.wag) {
        if (S2.pound && r.s >= 3) yield* vpKD(v, "Pound");
        if (wd && w.wf) vpFat(v);
        if (wd && vpA(u, "Chilling Strike") && vpHasAb(u, "Chilling Strike", 1) && !o.sp && (yield* vpAskDo(u.side, `${vpNm(v)} is wounded.`, "Chilling Strike (1 Power)", true))) { vpUse(u, "Chilling Strike", 1); if (!(yield* vpNerve(v, 0, "Chilling Strike"))) { vpShove(v, v.x - u.x, v.y - u.y, 2); vpFat(v); } }
        if (wd && !v.fat && vpHasAb(u, "Debilitate", 1) && (yield* vpAskDo(u.side, `${vpNm(v)} is wounded.`, "Debilitate, Fatigue it (1 Power)", true))) { vpUse(u, "Debilitate", 1); vpFat(v); }
        if (wd && w.whip && !v.fat && vpOne("Slaver's Whip: Fatigued on", 4, u.side, [u.id, v.id]).ok) vpFat(v);
      }
      if (v.dead && vpA(u, "Bounty Hunter") && w0 < v.wn) u.fat = 0;
    }
    return {h: r.s, w: wd};
  };
  const res = yield* hitOne(t, S, `${vpNm(u)}: ${L0} to hit ${t.wag ? "a wagon" : vpNm(t)}`);
  for (const v of extra) if (!v.dead) yield* hitOne(v, vpShotSpec(u, {...w, fxd: 1}, v, {los: 1}), `${L0} also reaches ${vpNm(v)}, to hit`);
  if (ar) for (const v of g.units.filter(q => q !== t && vpOn(q) && !q.wag && vpRectD(ar.x, ar.y, q) <= w.area.r + t.r)) { const S3 = vpShotSpec(u, {n: w.n, d: w.area.d, p: w.area.p || 0, fxd: 1, k: [], fix: 0}, v, {los: 1}); if (!v.dead) yield* hitOne(v, S3, `The blast catches ${vpNm(v)}, to hit`); }
  if (!res.h) vpNote("Miss", u.side, "🏹");
  yield* vpDice(`${vpNm(u)}: ${L0}`, t.dead ? "The target is gone" : `${res.h} hit${res.h === 1 ? "" : "s"}, ${res.w} wound${res.w === 1 ? "" : "s"}`);
  VP.fx = null;
  return res;
}
