const VP_MT = {
  "Smite!": 2, "Frenzy": 1, "Head Swing": 1, "Wild Attack": 1, "Defensive Slam": 2, "Gore": 1
};
const VP_RT = {"Leaping Firebolt": 1, "Sharp Shooter": 1, "Poison Blades": 1, "Nature's Inferno": 2, "Death's Embrace": 2, "Gun Smoke": 1, "Go Long": 1};
const VP_ST = {"Range Boost": 0, "Lash": 1, "Draw Dark Power": 1, "Nature's Boon": 1, "Famulus": 2, "Extend Protection": 1};
const VP_XW = {
  "Icy Breath": {n: "Icy Breath", r: 9, d: 3, p: 1, breath: 1, ra: 5, cost: 2},
  "He Slimed Me": {n: "Ectoplasmic Blast", r: 9, d: 1, p: 1, breath: 1, ra: 5, cost: 2},
  "Slaver's Whip": {n: "Slaver's Whip", r: 6, d: 3, p: 1, whip: 1, free: 1, cost: 1},
  "Concentrated Fire": {n: "Concentrated Fire", r: 9, d: 0, p: 2, breath: 1, long: 1, one: 1, tire: 1, cost: 0},
  "Magma Blast": {n: "Magma Blast", r: 6, d: 3, p: 1, breath: 1, one: 1, tire: 1, cost: 0},
  "Tongue Lash": {n: "Tongue Lash", r: 9, d: 2, p: 0, free: 1, pull: 1, cost: 2},
  "Dodgy Grenades": {n: "Dodgy Grenades", r: 6, d: 0, p: 1, area: {r: 2, d: 1, p: 1}, dodgy: 1, cost: 1}
};
const VP_PASS = ["Firebolt", "Acid Spit", "Harpoon-gun", "Skullhunter", "Korgaan's Lash", "Elemental Fire", "Unnatural Fire", "Bow", "Musket", "Poisoned Throwing Weapon", "Heavy Weapon", "Two-handed Weapon", "Frosthammer", "Large Shield", "Poison Darts", "Heavy Crossbow", "Halberd",
  "Fatal Attraction", "Expert Rider", "Spear", "Helping Hand", "Reactive Bite", "Combined Fire", "Hammer and Anvil", "Shieldbreaker Hammer", "Cumbersome", "Battledrill", "Vicious Swipe", "Frost-Trident", "Trident", "Net", "Ensnare", "Centaur Bow", "Point to Prove", "Rabble Rouser", "Implacable", "Pack Leader", "Elemental Mastery", "Pup and Over", "Eye in the Sky", "Death from Above", "Kyron's Blessing", "Defensive Toxins", "Fluid Defence", "Kraken's Call", "Bane Chant", "All-seeing", "Chilling Presence", "Lust for Power", "Stay in Line!", "Tenacious", "Power Hex", "Unnatural Immunity", "Worthless", "Through the Legs", "Screech Song", "Inspire Fear", "Will of the Brood", "Rekindle the Embers", "Brothers in Arms", "Blazing Brands", "Simmering Rage", "Elemental Fuel", "Riposte", "Fancy Swordplay", "Salamander Legend", "Sure Grip", "Messy Eater", "Delicate Constitution", "Quick Learner", "Limited Capability", "Exemplary Host", "Weak Point", "The Beast Awakes", "Disengage", "Forgebreaker", "Gobble", "Bounty Hunter", "Cold Hatred", "Nemesis", "Directed Effort", "Djinn Unleashed", "Vengeful Spirits", "Devastating Charge", "Whirlwind of Steel", "Blaaaaainzzzz", "Raise Dead",
  "Demonic Roar", "Confuse", "Entangle", "Savage Roar", "Runic Armour", "Hard as Nails", "Gift of Immortality", "Ratkin Shield", "Protect", "Curse", "Strength of Korgaan", "Melodius Mellifluence", "Escape!", "Slamback", "Ankle Biter", "Nature's Defence", "They're Inside My Armour!", "Leech", "Savage", "Ice Blast", "Chilling Strike", "Debilitate", "Lead by Example", "Evade", "Tormentor Flails", "The Binding", "Seize the Moment", "Alpha Howl!", "Shield Wall", "Sick 'em"];
const VP_GRP = {"Alpha Howl!": ["Alpha Howl!, Bloodlust", {blood: 1}], "Shield Wall": ["Shield Wall, -2 for those who Retaliate", {wall: 1}]};
const vpMine = (u, r, f) => VP.g.units.filter(v => v.side === u.side && vpOn(v) && !v.wag && f(v) && (v === u || vpIn(u, v, r)));
const vpTheirs = (u, r, f) => vpFoes(u).filter(v => (!f || f(v)) && vpIn(u, v, r));
const vpSum = L => L.reduce((a, b) => a + b, 0);
const vpThreat = u => vpSum(vpFoes(u).filter(f => vpHyp(f, u) < 2 * f.sp + 2).map(f => vpRaw(f, u).m).sort((a, b) => b - a).slice(0, 3));
const VP_T = {
  "Evasion": {c: 1, first: 1, t: "Dodge and Parry this Round", run: function* (u) { u.eff.dodge = u.eff.parry = 1; }, ai: u => vpThreat(u) * 0.22 - 2},
  "Shifting Scales": {c: 1, first: 1, t: "Dodge and Parry this Round", run: function* (u) { u.eff.dodge = u.eff.parry = 1; }, ai: u => vpThreat(u) * 0.22 - 2},
  "Bounder": {c: 1, first: 1, t: "Fly this Round", run: function* (u) { u.eff.fly = 1; u.eff.bound = 1; }, ai: () => 0.4},
  "Herja's Legacy": {c: 1, first: 1, t: "+2 Speed and Fly this Turn", run: function* (u) { u.eff.fly = 1; u.eff.sp = (u.eff.sp || 0) + 2; }, ai: () => 0.5},
  "Inner Fire": {c: 2, first: 1, t: "Armour 2 better this Round, 3+ at best", run: function* (u) { u.eff.ar = Math.min(2, Math.max(0, u.ar - 3)); }, ai: u => vpThreat(u) * 0.3 - 3.4},
  "Fragstim": {c: 2, first: 1, race: "Abyssal Dwarf", fac: "adwarfs", many: 1, t: "Run as a short action this Turn", run: function* (u) { VP.g.act.frag = 1; }, ai: () => 0.3},
  "Rising Tides": {c: 1, first: 1, fac: "trident", many: 1, t: "+2 Speed this Round, or stand up for free", run: function* (u) { if (u.kd) u.kd = 0; else u.eff.sp = (u.eff.sp || 0) + 2; vpDirty(); }, ai: u => u.kd ? 4 : 0.7},
  "Impetuous": {c: 2, first: 1, fac: "brotherhood", cls: "Command", t: "Knights near it get +2 Speed this Round", run: function* (u) { VP.g.eff[u.side].imp = u.id; vpMine(u, 6, v => /Knight/.test(v.n) || vpRace(v, "Knight")).forEach(v => { v.eff.sp10 = 1; }); }, ai: u => vpMine(u, 6, v => (/Knight/.test(v.n) || vpRace(v, "Knight")) && !v.done).length * 1.1 - 2.4},
  "Forest Dwellers": {c: 1, first: 1, fac: "nature", war: 1, t: "The whole Warband has Pathfinder this Round", run: function* (u) { vpSide(u.side).forEach(v => { v.eff.path = 1; }); }, ai: u => vpSide(u.side).filter(v => !v.done && vpOn(v) && !v.path && !v.fly && VP.g.T.some(f => VP_TER[f.k].t === "dif" && Math.hypot(f.x - v.x, f.y - v.y) < 7)).length * 0.5 - 1.4},
  "Preternatural Agility": {c: 3, fac: "elves", war: 1, t: "Every Elf has Parry and Dodge this Round", run: function* (u) { VP.g.eff[u.side].agile = 1; }, ai: u => vpSum(vpSide(u.side).filter(vpOn).map(v => vpThreat(v) * 0.09)) - 6},
  "Bitter and Twisted": {c: 2, fac: "tkin", war: 1, t: "Every Elf has Vicious this Round", run: function* (u) { VP.g.eff[u.side].bitter = 1; }, ai: u => vpSide(u.side).filter(v => vpOn(v) && vpRace(v, "Elf") && !v.vic && (vpEng(v).length || vpFoes(v).some(f => vpHyp(f, v) < 11 && !v.done))).length * 0.7 - 2.6},
  "Display of Weakness": {c: 2, fac: "ratkin", war: 1, t: "Every Ratkin has Sneaky this Round", run: function* (u) { VP.g.eff[u.side].weakd = 1; }, ai: () => -1},
  "Tribal Defiance": {c: 2, fac: "ogres", war: 1, t: "Ogres roll 1 more Armour die this Round", run: function* (u) { VP.g.eff[u.side].defy = 1; }, ai: u => vpSum(vpSide(u.side).filter(vpOn).map(v => vpThreat(v) * 0.05)) - 3},
  "Dread": {c: 1, fac: "nightstalkers", turn: 1, any: 1, can: u => vpRace(u, "Nightstalker") && !u.fat && vpTheirs(u, 3, v => !v.done).length, pick: u => vpTheirs(u, 3, v => !v.done), t: "An enemy within 3\" takes a Nerve test at -1. Fail: Activated", run: function* (u, t) { if (!(yield* vpNerve(t, -1, "Dread"))) t.done = 1; }, ai: (u, t) => vpWorth(t) * 0.16 * (t.ne / 8) - 1},
  "Dread Presence": {c: 1, first: 1, pick: u => vpTheirs(u, 4, v => !v.done), t: "An enemy within 4\" takes a Nerve test at -1. Fail: Activated", run: function* (u, t) { if (!(yield* vpNerve(t, -1, "Dread Presence"))) t.done = 1; }, ai: (u, t) => vpWorth(t) * 0.16 * (t.ne / 8) - 1},
  "Cause Fear": {c: 2, first: 1, can: u => vpTheirs(u, 6, v => !v.fat).length, t: "Enemies within 6\" take a Nerve test. Fail: Fatigued", run: function* (u) { for (const v of vpTheirs(u, 6)) if (!(yield* vpNerve(v, 0, "Cause Fear"))) vpFat(v); }, ai: u => vpSum(vpTheirs(u, 6, v => !v.fat).map(v => vpWorth(v) * 0.07)) - 3},
  "Wail": {c: 2, first: 1, can: u => vpTheirs(u, 6, v => !v.kd && !vpEng(v).length).length, t: "Enemies within 6\" take a Nerve test. Fail: they Walk away", run: function* (u) { for (const v of vpTheirs(u, 6, q => !q.kd && !vpEng(q).length)) if (!(yield* vpNerve(v, 0, "Wail"))) yield* vpFlee(v, u, vpSp(v)); }, ai: u => vpTheirs(u, 6, v => !v.kd && !vpEng(v).length).length * 0.8 - 2.8},
  "Infernal Aura": {c: 1, first: 1, can: u => VP.g.pw[1 - u.side] > 0, t: "The enemy loses 1 Power", run: function* (u) { VP.g.pw[1 - u.side] = Math.max(0, VP.g.pw[1 - u.side] - 1); }, ai: () => 0.2},
  "Dark Magic": {c: 1, first: 1, t: "The enemy cannot spend Power in its next Turn", run: function* (u) { VP.g.darkN = 1 - u.side; }, ai: u => VP.g.pw[1 - u.side] > 1 ? 1 : -1},
  "Crafty Tactics": {c: 1, any: 1, can: u => !u.fat && vpMine(u, 6, v => v !== u && v.fat).length, pick: u => vpMine(u, 6, v => v !== u && v.fat), t: "A friend within 6\" loses its Fatigue", run: function* (u, t) { t.fat = 0; }, ai: (u, t) => !t.done ? 2.5 : -0.5},
  "Siege Mentality": {c: 1, t: "Friends within 3\" have Dodge this Round", run: function* (u) { vpMine(u, 3, () => true).forEach(v => { v.eff.dodge = 1; }); }, ai: u => vpMine(u, 3, v => !v.dodge).length * 0.6 - 1.2},
  "Ballad of Bulwell": {c: 1, t: "Every model within 3\" is Fatigued", can: u => vpNear(u, 3, v => v !== u && !v.fat).length, run: function* (u) { vpNear(u, 3, v => v !== u).forEach(vpFat); }, ai: u => vpSum(vpNear(u, 3, v => v !== u && !v.fat).map(v => (v.side === u.side ? -3 : 2.5))) - 1.5},
  "Healing Flame": {c: 3, long: 1, can: u => vpMine(u, 6, v => v.wd > 0).length, t: "A die for each friend within 6\": on 6+ it recovers a wound", run: function* (u) { for (const v of vpMine(u, 6, q => q.wd > 0)) if (vpOne(`Healing Flame on ${vpNm(v)}`, 6, u.side, [u.id, v.id]).ok) v.wd--; }, ai: u => vpSum(vpMine(u, 6, v => v.wd > 0).map(v => vpWorth(v) / v.wn * 0.16)) - 5},
  "Ordeal of Fire": {c: 2, once: 1, eng: 1, can: u => vpNear(u, 2, v => v !== u).length, t: "Every model within 2\" takes 2 hits with Piercing (1)", run: function* (u) { for (const v of vpNear(u, 2, q => q !== u && !(q.side === u.side && (vpRace(q, "Salamander") || q.n.includes("Fire Elemental"))))) { const w = yield* vpArmour(u, v, 2, {arm: vpArmNeed(v, 1, 1)}, {}); yield* vpHurt(v, w, {by: u}); } }, ai: u => vpSum(vpNear(u, 2, v => v !== u && !(v.side === u.side && vpRace(v, "Salamander"))).map(v => (v.side === u.side ? -1 : 1) * vpWorth(v) / v.wn * 0.5)) - 3.5},
  "Tremor Stomp": {c: 2, short: 1, eng: 1, can: u => !u.kd, t: "Every model of Height 2 or less within 3\" is pushed 3\" away", run: function* (u) { yield* vpWave(u, 2); }, ai: u => (vpEng(u).length > 1 ? 3 : 0) - 2.5},
  "Soul Thirst": {c: 0, short: 1, t: "Friendly Nightstalkers within 6\" roll 1 more Melee die this Round", run: function* (u) { vpMine(u, 6, v => v !== u && vpRace(v, "Nightstalker")).forEach(v => { v.eff.soul = 1; }); }, ai: u => vpMine(u, 6, v => v !== u && vpRace(v, "Nightstalker") && !v.eff.soul && (!v.done || vpEng(v).length)).length * 0.9 - 0.8},
  "Blessing of the Gods": {c: 2, first: 1, once: 1, ends: 1, can: u => vpMine(u, 6, v => v !== u && v.done && !v.fat && vpRace(v, "Basilean")).length, t: "This model is done and Fatigued. Up to 3 Basileans within 6\" may act again", run: function* (u) { vpMine(u, 6, v => v !== u && v.done && !v.fat && vpRace(v, "Basilean")).sort((a, b) => b.pts - a.pts).slice(0, 3).forEach(v => { v.done = 0; v.used = {}; vpNote(`${vpNm(v)} may act again`, v.side, "✦"); }); vpFat(u); }, ai: u => { const L = vpMine(u, 6, v => v !== u && v.done && !v.fat && vpRace(v, "Basilean")); return L.length > 1 ? L.length * 2.6 - 4.5 : -5; }},
  "Bounty": {c: 2, long: 1, once: 1, pick: u => vpTheirs(u, 12, v => !v.bounty && vpLos(u, v)), t: "Mark an enemy: every Ogre rolls 1 more Melee die against it for the rest of the game", run: function* (u, t) { t.bounty = 1; }, ai: (u, t) => vpWorth(t) * 0.12 - 3},
  "Tinker": {c: 1, short: 1, pick: u => vpMine(u, 3, v => v.W.length && vpRace(v, "Halfling") && !v.eff.tink && !v.done), t: "A friend has +1 to hit with its Halfling weapon this Round", run: function* (u, t) { t.eff.tink = 1; }, ai: (u, t) => vpFoes(t).some(f => vpHyp(f, t) < t.W[0].r + t.sp) ? 1.2 : -0.5},
  "Gun Smoke": {c: 1, t: "", hid: 1},
  "Surge": {c: 2, fac: "undead", cls: "Command", war: 1, can: u => vpMine(u, 9, v => vpSurge(v)).length, t: "Undead Warriors and Grunts within 9\" each make a free Walk", run: function* (u) { for (const v of vpMine(u, 9, vpSurge)) yield* vpFree(v, vpSp(v), `Surge: ${vpNm(v)} may Walk.`, {engage: 1}); }, ai: u => vpMine(u, 9, vpSurge).length * 0.55 - 2.2},
  "Infernal Influence": {c: 1, can: u => vpMine(u, 6, v => vpRace(v, "Abyssal Dwarf") && !v.kd && !vpEng(v).length).length, t: "Abyssal Dwarfs within 6\" may each move 2\"", run: function* (u) { for (const v of vpMine(u, 6, q => vpRace(q, "Abyssal Dwarf") && !q.kd && !vpEng(q).length)) yield* vpFree(v, 2, `Infernal Influence: ${vpNm(v)} may move 2".`); }, ai: u => vpMine(u, 6, v => vpRace(v, "Abyssal Dwarf") && !v.kd && !vpEng(v).length).length * 0.25 - 1},
  "Tactical Redeployment": {c: 2, fac: "dwarfs", cls: "Command", war: 1, can: u => vpMine(u, 9, v => vpRace(v, "Dwarf") && !v.kd && !vpEng(v).length).length, t: "Dwarfs within 9\" may each move 3\" and then Brace", run: function* (u) { for (const v of vpMine(u, 9, q => vpRace(q, "Dwarf") && !q.kd && !vpEng(q).length)) { yield* vpFree(v, 3, `Tactical Redeployment: ${vpNm(v)} may move 3", then it Braces.`); v.br = 1; } }, ai: u => vpSum(vpMine(u, 9, v => vpRace(v, "Dwarf") && !v.kd && !v.br && !vpEng(v).length).map(v => 0.2 + vpThreat(v) * 0.05)) - 2.6},
  "For the Kingdom!": {c: 1, war: 1, can: u => vpMine(u, 9, v => v !== u && vpRace(v, "Human") && !v.kd && !vpEng(v).length).length, t: "Humans within 9\" may each Walk straight towards this model", run: function* (u) { for (const v of vpMine(u, 9, q => q !== u && vpRace(q, "Human") && !q.kd && !vpEng(q).length)) if (yield* vpAskDo(u.side, `For the Kingdom!: ${vpNm(v)} may Walk towards ${vpNm(u)}.`, "Walk", () => vpHyp(u, v) > 5 && !v.done && 0)) vpShove(v, u.x - v.x, u.y - v.y, vpSp(v), {gap: 1}); }, ai: () => -1},
  "Howl!": {c: 1, can: u => vpMine(u, 6, vpHowl).length, t: "Mawbeasts within 6\" may each Walk straight towards it", run: function* (u) { for (const v of vpMine(u, 6, q => q !== u && vpHowl(q))) if (yield* vpAskDo(u.side, `Howl!: ${vpNm(v)} may Walk towards ${vpNm(u)}.`, "Walk", () => vpPos(v, v.x, v.y, v.a) < vpPos(u, u.x, u.y, u.a))) { v.used.howl = 1; vpShove(v, u.x - v.x, u.y - v.y, vpSp(v), {gap: 1}); } }, ai: () => -1},
  "Unleash the Dogs of War": {c: 3, first: 1, t: "A new House Guard joins within 3\"", run: function* (u) { vpSpawn(u.side, "rhordia-house-guard", u.x, u.y, 3, {done: 1}); }, ai: () => 2.5},
  "Cackle!": {c: 1, first: 1, t: "It may cast the same spell twice this Turn", run: function* (u) { VP.g.act.cack = 1; }, ai: u => u.S.some(s => !s.long && s.d && vpFoes(u).some(t => vpHyp(u, t) < s.r && vpLos(u, t) && !vpEng(t).length)) && !vpEng(u).length ? 1.2 : -1},
  "Unstable Magic": {c: 1, first: 1, t: "Its first spell rolls 1 more die for each Power. It is then Fatigued and may be hurt", num: 1, run: function* (u, t, n) { VP.g.act.unst = n || 1; }, ai: () => -0.5},
  "Ancient Fury": {c: 2, first: 1, t: "Its Run this Turn goes 3 times its Speed, and a Charge has Smash", run: function* (u) { VP.g.act.fury3 = 1; }, ai: u => !vpEng(u).length && !vpFoesW(u).some(t => vpGoTo(u, t, vpSp(u) * 2)) && vpFoesW(u).some(t => vpHyp(t, u) < vpSp(u) * 3 && vpLos(u, t)) ? 2 : -1}
};
const vpSurge = v => vpRace(v, "Undead") && (vpIs(v, "Warrior") || vpIs(v, "Grunt")) && !v.kd && !vpEng(v).length;
const vpHowl = v => v.n === "Mawbeast" && !v.fat && !v.done && !v.kd && !v.used.howl && !vpEng(v).length;
const VP_FACOK = {
  abyss: ["Fury"], basilea: ["Iron Resolve"], dwarfs: ["Tactical Redeployment", "Bullheaded"], nalliance: ["Hardy Veterans", "Talannar's Pack"], nature: ["Forest Dwellers"], goblins: ["Flee!"], trident: ["Rising Tides"], nightstalkers: ["Dread"], undead: ["Surge", "Deathless Bond", "Back from the Grave"], adwarfs: ["Fragstim", "Feet Firmly on the Ground", "Enslaved"], ogres: ["Tribal Defiance", "High & Mighty"], ratkin: ["Pack Mentality", "Display of Weakness"], salamanders: ["Building Inferno", "Kthorlaq's Hand", "Efficient Command"], halflings: ["Spellward", "Relentless"], elves: ["Preternatural Agility"], dust: ["Deathless Bond", "Back from the Grave"], orcs: ["Green Tide"], tkin: ["Bitter and Twisted"], rhordia: ["In Rhor's Name!"], brotherhood: ["Knightly Valour", "Impetuous"], kom: ["Strength of Men"], varangur: ["Gifts of Korgaan"], herd: []
};
const vpAbOK = n => VP_PASS.includes(n) || n in VP_MT || n in VP_RT || n in VP_ST || n in VP_XW || n in VP_T;
const VP_SPX = {
  "Riptide": {r: 9, l: 1, foe: 1, anyE: 1}, "Slave to the Flame": {r: 6, l: 1, foe: 1}, "Godfuel": {r: 6, l: 0, self: "god"}, "Gastromancy": {r: 6, l: 0, pal: 1}, "Raise Dead": {l: 1, self: "raise"}
};
const vpSpOK = n => n in vgSpell0 || n in VP_SPX;
function vpUnused(l) {
  const out = new Set();
  l.units.forEach(m => { const p = vgProf(m); if (!p) return; p.A.forEach(n => { if (!vpAbOK(n)) out.add(`${n} (${p.n})`); }); p.S.forEach(s => { if (!vpSpOK(s.n)) out.add(`the spell ${s.n} (${p.n})`); }); p.os.forEach(n => { if (!vpAbOK(n)) out.add(`${n} (${p.n})`); }); });
  (vgFac(l.faction).a || []).forEach(([n]) => { const k = vgStrip(n); if (!(VP_FACOK[l.faction] || []).includes(k)) out.add(`${k} (Warband rule)`); });
  return [...out];
}

function vpGuns(u) {
  const out = u.W.map((w, i) => ({...w, i: "w" + i}));
  u.A.forEach(n => { const x = VP_XW[n]; if (!x || u.used[n] || u.once[n] || !vpCanPay(u.side, vpCostOf(u, n, x.cost))) return; const w = {px: 0, mark: 0, reload: 0, pound: 0, area: null, fix: 0, ...x, ab: n, i: "x" + n}; if (n === "Concentrated Fire") { const b = u.W.find(q => /Flame/.test(q.n)); if (!b) return; w.d = b.d; } if (n === "Dodgy Grenades") w.d = u.rd; out.push(w); });
  return out;
}
const vpGun = (u, i) => vpGuns(u).find(w => w.i === i);
function vpSpec1(u, s, b) {
  const k = (s.k || []).concat(b ? s.bk || [] : []);
  return {n: s.n, r: s.r, d: s.d, p: vgVal(k, "Piercing"), px: 0, mark: k.includes("Marksman") || u.mark ? 1 : 0, breath: k.includes("Breath") ? 1 : 0, area: b && s.n === "Lightning Bolt" ? {r: 2, d: 2} : null, blind: s.blind || 0, pound: 0, fix: 0};
}
function vpSpell(u, n) { const s = u.S.find(q => q.n === n); return s ? {...s, ...(VP_SPX[n] || {})} : null; }
const vpBCost = s => typeof s.b === "number" ? s.b : 0;
function vpSpLong(s, b, ab) { const l = s.long || (b && s.b === "long"); return l && !((ab || []).some(x => x === "Draw Dark Power" || x === "Nature's Boon" || (x === "Lash" && s.n === "Lightning Bolt"))); }
function vpSpT(u, s, b, ab, o) {
  o = o || {};
  const x = o.x == null ? u.x : o.x, y = o.y == null ? u.y : o.y, a = o.a == null ? u.a : o.a, R = (s.r || 0) + ((ab || []).includes("Range Boost") ? vpRB(u)[1] : 0);
  if (s.self === "god" || s.self === "shield" || s.self === "wave" || s.self === "raise") return [];
  if (s.heal || s.pal) return vpPals(u).filter(v => (s.heal ? v.wd > 0 : vpRace(v, "Halfling")) && vpDAt(u, x, y, a, v) <= R && vpLos(u, v, x, y, vpFront(u, v, x, y, a) ? a : Math.atan2(v.y - y, v.x - x)));
  return vpFoesW(u).filter(t => !(t.wag && !s.d) && !(s.fx && t.wag) && vpShotOK(u, {r: R, blind: s.blind}, t, {x, y, a, eng: s.anyE}));
}
const vpRB = u => vgBig(u) ? [2, 6] : [1, 3];
const vgBig = u => (VG_BY[u.uid].ab || []).includes("Range Boost (2)");
function* vpWave(u, h) {
  const L = VP.g.units.filter(v => v !== u && vpOn(v) && !v.wag && v.h <= h && vpIn(u, v, 3)).sort((a, b) => vpHyp(b, u) - vpHyp(a, u));
  L.forEach(v => vpShove(v, v.x - u.x, v.y - u.y, 3, {gap: 1}));
  vpLog(`The wave pushes ${L.length} model${L.length === 1 ? "" : "s"} back.`, u.side);
}
function* vpFlee(v, from, d) {
  const F = vpField(v, d); let b = null, bd = vpHyp(v, from) + 0.2;
  for (let i = 0; i < 24; i++) for (const q of [1, 0.75, 0.5]) { const a = i * Math.PI / 12, x = v.x + Math.cos(a) * d * q, y = v.y + Math.sin(a) * d * q, e = Math.hypot(x - from.x, y - from.y) - 0.8 * Math.abs(Math.sin(a - Math.atan2(v.y - from.y, v.x - from.x))); if (e > bd && x > 0 && y > 0 && x < 36 && y < 36 && vpCostAt(F, x, y) <= d + 0.01 && vpFits(v, x, y, a)) { bd = e; b = {x, y, a}; } }
  if (b) { yield* vpStep(v, b.x, b.y, b.a, F); vpLog(`${vpNm(v)} runs from ${vpNm(from)}.`, v.side); }
}
function* vpCast(u, c) {
  const g = VP.g, s = vpSpell(u, c.s), ab = c.ab || [], b = c.b ? 1 : 0, t = c.t ? vpU(c.t) : null, A = g.act;
  g.n++;
  if (b && vpBCost(s)) g.pw[u.side] -= vpBCost(s);
  if (ab.includes("Range Boost")) vpUse(u, "Range Boost", vpRB(u)[0]);
  ["Lash", "Draw Dark Power", "Nature's Boon", "Famulus"].forEach(n => { if (ab.includes(n)) vpUse(u, n, VP_ST[n]); });
  if (t && (s.long || b) && !vpA(u, "All-seeing")) vpFace(u, t.x, t.y);
  const nd = vpFoes(u).find(v => vpHasAb(v, "Nature's Defence", 2) && vpIn(v, u, 9));
  if (nd && (yield* vpAskDo(nd.side, `${vpNm(u)} casts ${s.n}.`, "Nature's Defence, it fails on a 5+ (2 Power)", () => s.d && t && vpWorth(t) > 12))) { vpUse(nd, "Nature's Defence", 2); const r = vpOne("Nature's Defence", 5, nd.side, [nd.id, u.id]); yield* vpDice("Nature's Defence", r.ok ? "The spell fails" : "The spell goes on"); if (r.ok) return; }
  const xd = A && A.unst ? A.unst : 0;
  const o = {sp: s, add: c.add, ab, xd, rx: ab.includes("Range Boost") ? vpRB(u)[1] : 0};
  vpNote(s.n, u.side, "✨");
  if (s.d) {
    const w = vpSpec1(u, s, b), sw = t.wag || !vpFacIs(t.side, "halflings") || !vpRace(t, "Halfling") ? 0 : 1;
    if (sw) t.eff.stealth0 = 1;
    if (s.fx) {
      const r = yield* vpShoot(u, w, t, {...o, nowd: 1, sward: sw});
      if (r.h && !t.dead) {
        if (s.fx === "kd") yield* vpKD(t, s.n);
        if (s.fx === "fat") { vpFat(t); vpLog(`${vpNm(t)} is Fatigued.`, u.side); }
        if (s.fx === "push") { const q = vpShove(t, t.x - u.x, t.y - u.y, 3 * r.h); vpLog(`${vpNm(t)} is blown ${q.k.toFixed(1)}" back.`, u.side); }
      }
    } else yield* vpShoot(u, w, t, o);
  } else if (s.heal) {
    const need = b ? 5 : 6, L = [1, 2, 3].map(() => vpRoll(8)), k = L.filter(v => v >= need).length;
    vpQ(`Heal on ${vpNm(t)}: 3 dice, ${need}+`, () => L.map(v => vpD8(v, u.side, v >= need)), {pr: [u.id, t.id]});
    const q = Math.min(t.wd, k); t.wd -= q;
    vpLog(`${vpNm(u)} heals ${vpNm(t)} of ${q} wound${q === 1 ? "" : "s"}.`, u.side);
    yield* vpDice("Heal", `${q} wound${q === 1 ? "" : "s"} recovered`);
  } else if (s.self === "shield") {
    const L = [u];
    if (ab.includes("Extend Protection")) { const f = vpMine(u, 6, v => v !== u).sort((p, q) => vpThreat(q) - vpThreat(p))[0]; if (f) { vpUse(u, "Extend Protection", 1); L.push(f); } }
    L.forEach(v => { v.eff.stealth = 1; v.eff.armx = 1; vpLog(`${vpNm(v)} is shielded this Round.`, u.side); });
  } else if (s.self === "wave") yield* vpWave(u, b ? 3 : 2);
  else if (s.self === "god") {
    const L = [1, 2, 3, 4].map(() => vpRoll(8)); let k = L.filter(v => v >= 5).length;
    vpQ("Godfuel: 4 dice, 5+", () => L.map(v => vpD8(v, u.side, v >= 5)), {pr: [u.id, null]});
    vpMine(u, 6, v => v !== u && v.fat).sort((p, q) => (p.done - q.done) || q.pts - p.pts).slice(0, k).forEach(v => { v.fat = 0; vpLog(`${vpNm(v)} loses its Fatigue.`, u.side); });
    A.tire = 1;
    yield* vpDice("Godfuel", "");
  } else if (s.self === "raise") vpSpawn(u.side, "undead-skeleton", u.x, u.y, 3, {done: 1});
  else if (s.n === "Slave to the Flame") {
    const w = yield* vpArmour(u, t, 1, {arm: vpArmNeed(t, 3, 1)}, {});
    yield* vpHurt(t, w, {by: u});
    if (!t.dead) g.mustN = t.id;
    A.tire = 1;
    yield* vpDice("Slave to the Flame", "");
  } else if (s.n === "Riptide") {
    for (const e of vpEng(t)) if (!t.dead && !vpRear(t, e)) yield* vpMelee(e, t, {brk: 1, nopre: 1});
    if (!t.dead) { vpShove(t, t.x - u.x, t.y - u.y, 3); if (!(yield* vpNerve(t, 0, "Riptide"))) yield* vpKD(t, "Riptide"); }
    yield* vpDice("Riptide", "");
  } else if (s.n === "Gastromancy") {
    const S = {n: 3 + (c.add ? 1 : 0), need: vgNeed(u.ra, -1)}, r = vpRS(`Gastromancy on ${vpNm(t)}, to hit`, S, u.side, [u.id, t.id]);
    const way = yield {k: "ask", side: u.side, dock: 1, q: `${r.s} hit${r.s === 1 ? "" : "s"} on ${vpNm(t)}. Which effect?`, opts: [{t: `+${r.s} Speed`, v: "a", cls: "primary"}, {t: r.s > 1 ? "Very Inspiring" : "Inspiring", v: "c"}], ai: () => t.done ? "c" : "a"};
    if (r.s) { if (way === "a") t.eff.sp = (t.eff.sp || 0) + r.s; else t.insp = Math.max(t.insp, r.s > 1 ? 9 : 6); }
    if (vpA(u, "Delicate Constitution")) { const k = r.st.flatMap(x => x.vals).filter(v => v === 1).length; if (k) { const w = yield* vpArmour(null, t, k, {arm: vpArmNeed(t, 0, 1)}, {}); yield* vpHurt(t, w, {}); } }
    yield* vpDice("Gastromancy", "");
  }
  if (xd) { A.unst = 0; A.tire = 1; for (let i = 0; i < xd; i++) if (vpOne("Unstable Magic, a wound on", 6, u.side, [u.id, null]).ok) yield* vpHurt(u, 1, {}); }
}

function vpAct(u) { const g = VP.g; return g.act && g.act.id === u.id ? g.act : {id: u.id, u: [], n: 0, lg: 0, fs: u.fat && !u.done ? 1 : 0, her: u.done ? 1 : 0, fake: 1}; }
function vpNeedStart(u) { const g = VP.g; if ((g.act && g.act.id === u.id) || u.done) return ""; if (g.brk[u.side] && !vpEng(u).length && !u.fbk) return "It must pass a Fallback Check first."; if (vpFoeAura(u, "Chilling Presence", 3) && !u.fbk && !vpEng(u).length) return "Chilling Presence: it must pass a Fallback Check first."; if (u.fat && u.head) return `Headstrong: it loses its Fatigue on a ${vpFacIs(u.side, "dwarfs") && vpRace(u, "Dwarf") ? 5 : 6}+.`; if (u.regen && u.wd && !u.rgn) return `Regenerate: it recovers a wound on a ${u.regen}+.`; return ""; }
function vpCan(u) {
  const A = vpAct(u), K = {A}, eng = vpEng(u), en = eng.length > 0, sl = A.fs || A.her ? 1 : 2, sh = !A.lg && A.n < sl, lo = !A.lg && !A.n && !A.fs && !A.her, fo = !A.fs && !A.her && !A.grp && !A.fa && !A.tire && !A.nofat && (A.lg || A.n >= 2), g = VP.g;
  const S = k => (sh || fo) && !A.u.includes(k), G = A.grp ? A.grp.k : "";
  K.fo = fo; K.sh = sh; K.lo = lo; K.eng = en;
  if (!vpOn(u) || A.end || A.tire) return K;
  if (u.kd) { K.stand = S("stand"); return K; }
  if (G === "def") { K.walk = !en && S("walk") && A.n < 1; K.brace = 1; return K; }
  const sp = vpSp(u);
  K.walk = !en && S("walk") && sp > 0;
  K.touch = vpFoesW(u).filter(t => vpTouch(u, t));
  if (G === "shoot") { K.shoot = !en && !A.u.includes("shoot"); if (A.gl) K.walk = false; return K; }
  K.run = !en && sp > 0 && (A.frag ? S("run") : lo);
  K.runR = A.fury3 ? 3 : 2;
  K.shoot = !en && S("shoot") && vpGuns(u).length > 0;
  K.cast = !en && u.S.length > 0 && (sh || (fo && !A.u.includes("cast")));
  K.melee = K.touch.length > 0 && S("melee") && u.md > 0;
  K.brace = (u.defend ? S("brace") : lo) && !u.br;
  K.brk = en && lo && !u.eff.pin && sp > 0;
  return K;
}
function vpLongOK(K) { return K.lo; }
function vpAbs1(u) {
  const g = VP.g, A = vpAct(u), out = [], fresh = !A.n && !A.lg && !A.her, tr = g.act && g.act.id === u.id;
  if (A.grp || A.tire || !vpOn(u)) return out;
  Object.entries(VP_T).forEach(([n, d]) => {
    if (d.hid || (d.fac ? !(vpFacIs(u.side, d.fac) && (!d.race || vpRace(u, d.race)) && (!d.cls || vpIs(u, d.cls)) && u.f !== "mercs") : !vpA(u, n))) return;
    if (d.war && d.fac && g.eff[u.side][n]) return;
    if (d.turn && g.tab === n) return;
    if (!d.turn && !d.many && u.used[n]) return;
    if (d.many && A["m" + n]) return;
    if (u.once[n] || !vpCanPay(u.side, vpCostOf(u, n, d.c))) return;
    if (d.first && (!fresh || A.fa)) return;
    if (d.long && !(!A.lg && !A.n && !A.fs && !A.her)) return;
    if ((d.long || d.short) && !d.eng && vpEng(u).length) return;
    if (d.short && !((!A.lg && A.n < (A.fs || A.her ? 1 : 2)) || vpCan(u).fo)) return;
    if (u.kd && !(n === "Rising Tides" || n === "Ordeal of Fire")) return;
    if (d.can && !d.can(u)) return;
    const T = d.pick ? d.pick(u) : null;
    if (T && !T.length) return;
    out.push({n, d, c: vpCostOf(u, n, d.c), T});
  });
  return out;
}
