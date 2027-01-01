const FQ_ORD = {
  enforcers: [
    {n: "Coordinated Fire", c: 1, t: "Genling weapons gain Marksman and 1 more AP in a Shoot action", s: 1, ok: u => fqWpn(u, /Genling/), fx: () => ({re: /Genling/, mark: 1, ap: 1})},
    {n: "Firestorm", c: 1, b: 1, t: "Weight of Fire (2) and Vicious in a Shoot action", tb: "ranged weapons also gain 1 more AP", s: 1, fx: b => ({wof: 2, vicS: 1, ap: b ? 1 : 0})},
    {n: "Go, Go, Go", c: 2, t: "As a long action: Advance, Shoot and Advance again", seq: ["adv", "shoot", "adv"], fx: () => ({})}
  ],
  marauders: [
    {n: "Gora Endures", c: 1, t: "Weight of Fire (1) and Vicious in a Shoot action. Rifles and shotguns gain 1 AP", s: 1, fx: () => ({wof: 1, vicS: 1, ap: 1, apre: /rifle|shotgun/i})},
    {n: "No Questions Asked", c: 1, b: 1, t: "Sprint 3\" farther and 1 more AP in Assault", tb: "1 more AP again and Vicious in Assault", a: 1, ok: u => /Commando|Brawler|Skyscraper|Mauler|Gruntbot/i.test(u.n), fx: b => ({spr: 3, apA: b ? 2 : 1, vicA: b ? 1 : 0})},
    {n: "Every Penny Counts", c: 1, t: "After it Blazes Away, it can Blaze Away again at once", bz: 1, ok: u => fqGuns(u).some(q => q.w.K["Blaze Away"]), fx: () => ({epc: 1})}
  ],
  asterians: [
    {n: "Energise", c: 2, t: "Gets back all the shields it has lost", ok: u => u.K.Shield && u.shl < fqNum(u.K.Shield), now: u => { u.shl = fqNum(u.K.Shield); }, fx: () => ({})},
    {n: "Noh Charger, extra die", c: 1, b: 1, t: "Noh Rifles gain 1 extra die in a Shoot action", tb: "and 1 more AP", s: 1, ok: u => fqWpn(u, /Noh Rifle/), fx: b => ({re: /Noh Rifle/, die: 1, ap: b ? 1 : 0})},
    {n: "Noh Charger, AP", c: 1, t: "Noh Rifles gain 1 more AP in a Shoot action", s: 1, ok: u => fqWpn(u, /Noh Rifle/), fx: () => ({re: /Noh Rifle/, ap: 1})},
    {n: "Reposition", c: 1, t: "Gains Teleport: it Sprints past terrain and units", ok: u => (fqK(u, "Construct") || fqK(u, "Walker")) && !fqK(u, "Teleport"), fx: () => ({tele: 1})}
  ],
  "forge-fathers": [
    {n: "For the Forge Star", c: 1, t: "Weight of Fire (2) and Marksman", s: 1, fx: () => ({wof: 2, mark: 1})},
    {n: "'Tis But a Scratch", c: 1, b: 1, t: "Hit the Dirt for free and Resilient (1) this Round", tb: "and Regeneration (6+) this Round", ok: u => !u.rx.resil, now: (u, b) => { u.rx.resil = 1; if (b) u.rx.regen = 6; if (fqDirtOK(u)) u.dirt = 1; }, fx: () => ({})},
    {n: "Hammer Time", c: 1, t: "Frenzy (2) and 1 more AP in Assault", a: 1, fx: () => ({frz: 2, apA: 1})}
  ],
  gcps: [
    {n: "Focus Fire", c: 1, t: "Weight of Fire (2) and Marksman", s: 1, fx: () => ({wof: 2, mark: 1})},
    {n: "Fire and Manoeuvre", c: 1, b: 1, t: "As a long action: Advance, Blaze Away and Hit the Dirt", tb: "the Blaze Away hits on 6+", seq: ["adv", "blaze", "dirt"], ok: u => fqGuns(u).some(q => q.w.K["Blaze Away"]), fx: b => ({blz: b ? 6 : 8})},
    {n: "Covering Fire", c: 1, t: "After it Blazes Away, a friend within 6\" can Advance at once", bz: 1, ok: u => fqGuns(u).some(q => q.w.K["Blaze Away"]), fx: () => ({cf: 1})}
  ],
  plague: [
    {n: "Infection", c: 2, t: "Gets back D4 Health Points", ok: u => (u.type === "Troop" || u.type === "Specialist") && fqHPs(u) < u.n0 * u.hp, now: u => { const v = Math.ceil(fqRoll(8) / 2); fqHeal(u, v, 1); }, fx: () => ({})},
    {n: "Transfixed by Fear", c: 2, t: "When it Charges, the target is Pinned first", a: 1, fx: () => ({terr: 2})},
    {n: "Thirst for Blood", c: 1, b: 1, t: "After winning an Assault it can move 3\" into another enemy and fight again", tb: "the second fight counts as a Hindered Charge", a: 1, fx: b => ({tfb: b ? 2 : 1})}
  ],
  "veer-myn": [
    {n: "Teeth and Claws", c: 1, t: "Frenzy (2) and Vicious in Assault", a: 1, fx: () => ({frz: 2, vicA: 1})},
    {n: "Protect the Nest", c: 1, b: 1, t: "It can Charge as a short action, but not also Advance", tb: "the Charge is never Hindered", a: 1, ptn: 1, fx: b => ({ptn: 1, nohz: b ? 1 : 0})},
    {n: "Burrowing Attack", c: 1, t: "A Hindered Charge counts as a normal Charge", a: 1, fx: () => ({nohz: 1})}
  ]
};
const FQ_CMD = {
  "Reconnect the Synapse": {t: "Cyphers, Black Talons and Marionettes in range gain Regeneration (7+)", re: /Cypher|Black Talon|Marionette/, fx: {regen: 7}},
  "Balance Through Death": {t: "Kalyshi in range move 3\" farther", re: /Kalyshi/, fx: {sp: 3}},
  "Silent Strike": {t: "One Black Talon unit in range Shoots at once", fire: 1, re: /Black Talon/},
  "Shield Boost": {t: "Units with shields in range gain 1, up to 4", ok: u => u.K.Shield && u.shl < 4, each: u => { u.shl++; }},
  "Target Acquired": {t: "Choose an enemy in sight. Genling and TAG weapons get +1 to hit it and Weight of Fire (1) this Round", mark: 1},
  "Rapid Advance": {t: "Friends in range that are not Pinned can move 6\"", move: 6},
  "For The Council": {t: "Troop units in range lose a Pin Marker or get 1 Health Point back", ok: u => u.type === "Troop" && (u.pin || u.wd), each: u => { if (u.pin) u.pin = 0; else fqHeal(u, 1); }},
  "Firestorm": {t: "Friends in range gain Weight of Fire (2) and Vicious in Shoot actions", g: 1, fx: {wof: 2, vicS: 1}},
  "The Star Realm Endures": {t: "Friends in range Hit the Dirt for free", ok: u => fqDirtOK(u) && !u.dirt, each: u => { u.dirt = 1; }},
  "Precision Optics": {t: "Friends in range gain Marksman and Weight of Fire (1)", fx: {mark: 1, wof: 1}},
  "Hammerstrike": {t: "Friends in range gain Blast (D2) in Assault", fx: {blA: 1}},
  "For the Money": {t: "Friends in range are not Pinned by Pinning weapons", fx: {nopin: 1}},
  "Mutation": {t: "Friends in range gain Resilient (1), Frenzy (1) and 1 more AP in Assault", fx: {resil: 1, frz: 1, apA: 1}},
  "Blood Lust": {t: "Friends in range that are not Pinned can move 3\" and gain Terrifying this Round", move: 3, rx: {terr: 1}},
  "Reinvigoration": {t: "Friends in range that are not Pinned can Blaze Away for free", fire: 2},
  "Exploding Rats": {t: "Troop units in range gain 1 more AP", trp: 1, fx: {ap: 1, apA: 1}},
  "Aura of Dread": {t: "Every enemy within 18\" takes a Nerve test or is Pinned", dread: 18},
  "Incite the Lair": {t: "Friends in range lose their Pin Markers", ok: u => u.pin, each: u => { u.pin = 0; }},
  "On Your Feet Soldier!": {t: "Two friends in range lose their Pin Markers", ok: u => u.pin, each: u => { u.pin = 0; }, max: 2}
};
const FQ_KNO = ["Mindthirst", "Mines", "Rapid Redeployment", "Special"];
const FQ_KG = {"Target Lock": "ignores one -1 to hit"};
const fqWpn = (u, re) => u.M.some(m => !m.d && u.C[m.c].w.some(w => !w.as && re.test(w.n)));
const fqDirtOK = u => !["Bulky", "Fly", "Wheeled", "Vehicle", "Walker", "Construct"].some(k => fqK(u, k)) && !u.in && !u.tr;
function fqUnused(l) {
  const S = new Set();
  l.units.forEach(q => {
    const u = fqMakeUnit(q, 0, "x");
    if (!u) return;
    u.cmd.forEach(c => { if (!FQ_CMD[c.n]) S.add(c.n); });
    const ks = u.kw.concat(...u.C.map(c => c.w.flatMap(w => ffSplit(w.kt))));
    ks.forEach(k => { const b = k.replace(/\s*\(.*$/, "").trim(); if (FQ_KNO.includes(b) && !/Chain Lightning|Cutting Edge/.test(k)) S.add(b); if (b === "Special" && /Defensive Shielding/.test(k)) S.add("Defensive Shielding"); });
  });
  S.delete("Special");
  return [...S];
}
function fqGuessed(L) {
  const S = new Set();
  L.forEach(l => l.units.forEach(q => { const u = fqMakeUnit(q, 0, "x"); if (u) u.kw.concat(...u.C.map(c => c.w.flatMap(w => ffSplit(w.kt)))).forEach(k => { const b = k.replace(/\s*\(.*$/, "").trim(); if (FQ_KG[b]) S.add(b); }); }));
  return [...S];
}

const fqBoxOK = (c, v) => !(c.in || c.tr) || (v.in || v.tr) === (c.in || c.tr);
const fqAuraOn = u => FQ.g.aura.filter(a => { if (a.s !== u.side) return false; const c = fqU(a.id), d = FQ_CMD[a.n]; if (!fqOn(c) || !d || (d.re && !d.re.test(u.n)) || (d.trp && u.type !== "Troop")) return false; return c === u || (fqBoxOK(c, u) && fqDist(c, u) <= a.r); });
function fqFx(u) {
  const g = FQ.g, key = "X" + u.id, had = FQ.memo.get(key);
  if (had) return had;
  const A = g.act;
  let f = {};
  if (u.nod) { FQ.memo.set(key, f); return f; }
  if (A && A.id === u.id && A.ord) f = {...FQ_ORD[u.fac][A.ord.i].fx(A.ord.b)};
  else if (u.x != null && g.aura.length) { const a = fqAuraOn(u)[0]; if (a) f = {...FQ_CMD[a.n].fx}; }
  for (const k in u.rx) if (u.rx[k]) f[k] = typeof u.rx[k] === "number" && f[k] ? Math.max(f[k], u.rx[k]) : u.rx[k];
  FQ.memo.set(key, f);
  return f;
}
function fqAur(u, n) {
  return fqPals(u).concat(u).some(v => (v.K.aur || []).some(a => a.startsWith(n) && (!/Construct or Vehicle/.test(a) || fqK(u, "Construct") || fqVeh(u)) && (!/Designation: (\w+)/.test(a) || (u.K.des || []).includes(a.match(/Designation: (\w+)/)[1])) && fqDist(v, u) <= +((a.match(/(\d+)\D*$/) || [0, 6])[1])));
}
const fqHas = (u, n) => fqK(u, n) || (u.x != null && fqAur(u, n));
function fqMedic(u) {
  if (u.type !== "Troop" && u.type !== "Specialist") return null;
  return fqPals(u).concat(u).find(v => { const m = v.K.Medic; if (m == null || v.tr) return false; const s = String(m); if (/self/i.test(s)) return v === u; if (/Black Wing/.test(s) && !(u.K.des || []).includes("Black Wing")) return false; if (/Lab Exp/.test(s) && !(u.K.des || []).some(d => /Lab|Exper/.test(d))) return false; return v === u || fqDist(v, u) <= (/12/.test(s) ? 12 : 9); }) || null;
}
function fqResil(t) {
  if (fqK(t, "Construct") || fqVeh(t)) return 0;
  return Math.min(3, fqKn(t, "Resilient") + (fqFx(t).resil || 0) + (t.x != null && fqMemo("M" + t.id, () => fqMedic(t) ? 1 : 0)));
}
const fqMemo = (k, f) => { const h = FQ.memo.get(k); if (h !== undefined) return h; const v = f(); FQ.memo.set(k, v); return v; };

function fqGuns(u) {
  return fqMemo("G" + u.id, () => {
    const L = [];
    u.M.forEach(m => {
      if (m.d) return;
      u.C[m.c].w.forEach(w => {
        if (w.as || !w.r || (w.K["One-Shot"] && u.os[w.n])) return;
        const k = `${w.n}|${w.d}|${w.ap}|${w.r}`, h = L.find(q => q.k === k);
        if (h) { h.n++; if (!h.cs.includes(m.c)) h.cs.push(m.c); } else L.push({k, w, n: 1, cs: [m.c]});
      });
    });
    return L;
  });
}
const fqTwin = (a, b) => a !== b && a.w.ch && b.w.ch && a.cs.some(c => b.cs.includes(c));
const fqDie = s => { s = String(s); const m = s.match(/^D(\d)(?:\+(\d))?$/); return m ? {d: +m[1], p: +m[2] || 0} : {d: 1, p: fqNum(s) - 1}; };
const fqDieAv = s => { const q = fqDie(s); return (q.d + 1) / 2 + q.p; };
const fqDevAv = (s, hp) => { const q = fqDie(s); let n = 0; for (let i = 1; i <= q.d; i++) n += Math.min(hp, i + q.p); return n / q.d; };
const fqSlowW = (u, w) => !!w.K["Slow Reload"] || (!w.as && fqK(u, "Slow Reload"));
const fqMoved = u => { const A = FQ.g.act; return !!A && A.id === u.id && A.used.some(k => k === "adv" || k === "spr"); };
const fqStl = t => fqK(t, "Stealthy") || t.sm;
function fqSpec(u, t, w, n, o) {
  o = o || {};
  const fx = o.fx || fqFx(u), hit = !fx.re || fx.re.test(w.n), nt = [], S = {n: w.n, w, u, t}, psy = w.K.Psychic, ind = w.K.Indirect;
  const kb = w.K.Knockback && (w.as || (!o.blz && o.d != null && o.d <= w.r / 2)) ? 1 : 0;
  let N = w.d + kb + (hit && fx.die && !o.blz && !w.as ? fx.die : 0), need, ap = w.ap;
  if (kb) nt.push("Knockback +1 die");
  if (w.as) {
    need = u.AS;
    if (!o.nomod) {
      if (o.ch && !o.hz) { need--; nt.push("charge +1"); }
      if (fqK(u, "Horde") && fqCnt(u) > 10) { need--; nt.push("Horde +1"); }
      if (o.cp) { need += 2; nt.push("Pinned on Overwatch -2"); } else if (u.pin) { need++; nt.push("Pinned -1"); }
      if (o.nl) { need++; nt.push("charged without sight -1"); }
      if (t.dirt && !o.bk) { need++; nt.push("Hit the Dirt -1"); }
    }
    ap += fx.apA || 0;
    N *= n;
  } else if (o.blz) {
    N = (w.d + (o.owp ? 0 : 1)) * n; need = fx.blz && !o.re ? fx.blz : 8;
  } else {
    N *= n; need = u.SH;
    let m = 0, b = 0;
    const slow = fqSlowW(u, w) && !o.long;
    if (!o.clear && !psy && (o.los < 2 || t.in || t.sm)) { m++; nt.push("cover -1"); }
    if (t.dirt && !psy) { m++; nt.push("Hit the Dirt -1"); }
    if (fqK(t, "Small Unit") && (t.K["Small Unit"] === 1 || fqLive(t).length <= fqNum(t.K["Small Unit"]))) { m++; nt.push("Small Unit -1"); }
    if (fqFlyV(t) && !w.K["Anti-Aircraft"]) { m++; nt.push("flyer -1"); }
    if (fqStl(t) && !psy) { m++; nt.push("Stealthy -1"); }
    if (o.ctl) { m++; nt.push("reaction -1"); }
    if (o.owp) { m++; nt.push("Pinned -1"); }
    if (FQ.g.ev === 3) { m++; nt.push("shaking ground -1"); }
    if (slow) { m++; nt.push("Slow Reload -1"); }
    if (w.K["Target Lock"] && m) { m--; nt.push("Target Lock +1"); }
    if (o.long && m) { m--; nt.push("Steady Aim +1"); }
    if (w.K["Sniper Scope"]) { b++; nt.push("Scope +1"); }
    if (t.ta === u.side + 1 && /Genling|TAG/.test(w.n)) { b++; nt.push("Target Acquired +1"); }
    need += m - b;
    if (slow && !fqVeh(u)) { need = 8; nt.length = 0; nt.push("Slow Reload, 8s only"); }
    else if (ind && !o.re && (!o.los || need > 7)) { need = 7; nt.length = 0; nt.push("Indirect, always 7+"); }
    if (hit && (!fx.apre || fx.apre.test(w.n))) ap += fx.ap || 0;
  }
  if (w.K["It Burns!"] && !w.as && !o.blz) { need = 4; nt.length = 0; }
  S.need = Math.max(2, Math.min(8, need)); S.N = N; S.nt = nt;
  const sh = !w.as && !o.blz, seis = w.K.Seismic, mach = fqVeh(t) || fqK(t, "Construct");
  if (seis && mach) ap++;
  S.r1 = (w.as ? w.K.Elite || fqK(u, "Elite") : w.K.Marksman || fqHas(u, "Marksman") || (sh && hit && fx.mark)) ? 1 : 0;
  S.frz = w.as ? fqKn(w, "Frenzy", 1) + fqKn(u, "Frenzy", 1) + (fx.frz || 0) + (o.inv ? 1 : 0) : fqKn(w, "Weight of Fire", 1) + (sh && hit ? fx.wof || 0 : 0) + (sh && t.ta === u.side + 1 && /Genling|TAG/.test(w.n) ? 1 : 0);
  S.bl = w.K.Blast ? w.K.Blast : w.as && fx.blA ? "D2" : null;
  const at = w.K["Anti-Tank"] ? 1 : 0, burn = w.K["It Burns!"] ? 1 : 0;
  S.dn = Math.max(2, Math.min(8, t.AR - ap)); S.ap = ap; S.at = at; S.burn = burn && sh;
  S.vic = (w.as ? w.K["Vicious (Assault)"] || fqK(u, "Vicious (Assault)") || fx.vicA : w.K["Vicious (Shoot)"] || fqK(u, "Vicious (Shoot)") || (sh && hit && fx.vicS)) ? 1 : 0;
  S.ha = fqK(t, "Heavy Armour") && !at ? (seis ? 4 : 5) : 0;
  S.dev = w.K.Devastating || null; S.tox = w.K.Toxic ? 1 : 0; S.hp = t.hp; S.dis = w.K.Disruption ? 1 : 0;
  S.pin = (w.K.Pinning && sh) || o.blz ? 1 : 0; S.snip = w.K["Sniper Scope"] && sh ? 1 : 0; S.aa = w.K["Anti-Aircraft"] ? 1 : 0;
  S.chain = /Chain Lightning/.test(w.kt) ? "Chain Lightning" : /Cutting Edge/.test(w.kt) ? "Cutting Edge" : "";
  return S;
}
function fqBudget(u, t, L, o) {
  const as = L[0] && L[0].w.as;
  return {frz: Math.max(0, ...L.map(S => S.frz)), el: as || t.dirt || (o && o.blz) ? 0 : fqKn(t, "Elusive", 1), res: fqResil(t), sh: t.shl || 0};
}
function fqEv(L, B) {
  let D = 0, H = 0, none = 1, pin = 0, burn = 0, pn = 1, at = 0, dis = 0;
  const b = {...B};
  for (const S of L) {
    const p = (9 - S.need) / 8, miss = S.N * (1 - p);
    let h = S.N * p * (S.chain ? 1.14 : 1);
    if (S.r1) h += S.N / 8 * p;
    const w = Math.min(b.frz, miss); h += w * p; b.frz -= w;
    const e = Math.min(b.el, h); h -= e * (1 - p); b.el -= e;
    const q = Math.pow(1 - p, S.N * (S.r1 ? 1.125 : 1) + w * 0.6);
    if (S.dis) { dis = Math.max(dis, 1 - q); continue; }
    none *= q;
    if (S.pin) pn *= q;
    if (S.burn) burn = Math.max(burn, 1 - q);
    if (S.bl) h *= fqDieAv(S.bl);
    const x = Math.min(b.sh, h); h -= x; b.sh -= x; H += h;
    let r = (9 - S.dn) / 8; const r0 = r;
    if (S.vic) r += r0 / 8;
    let d = h * r;
    const z = S.ap >= 3 ? 0 : Math.min(b.res, d); d -= z * (1 - r0); b.res -= z;
    if (S.ha) d *= (9 - S.ha) / 8;
    if (S.dev) d *= fqDevAv(S.dev, S.hp);
    if (S.tox) d *= 1.375;
    D += d;
    if (S.at) at += d;
  }
  return {d: D, h: H, any: 1 - none, pin: 1 - pn, burn, at, dis};
}
function fqShots(u, t, o) {
  o = o || {};
  const d = o.fd != null ? o.fd : o.pos ? fqDist(u, t, o.pos[0], o.pos[1]) : fqDist(u, t), los = o.fl != null ? o.fl : o.clear ? 2 : o.pos ? fqLos(u, t, o.pos[0], o.pos[1]) : fqLos(u, t);
  if (t.tr || u.tr || (!u.SH && !o.blz)) return null;
  const ok = q => {
    const w = q.w;
    if (w.K.Smoke != null || (!o.re && (d > w.r + 0.005 || d < w.rm))) return false;
    if (w.K.Indirect && (u.in || fqFly(t))) return false;
    if (w.K["It Burns!"] && !o.blz && fqFly(t)) return false;
    if (!los && !w.K.Psychic && !(w.K.Indirect && !o.blz && !(fqSlowW(u, w) && (o.pos || fqMoved(u))))) return false;
    if (o.blz && !w.K["Blaze Away"]) return false;
    if (o.only && !o.only.includes(q.k)) return false;
    return !o.ws || o.ws.includes(q.k);
  };
  let G = fqGuns(u).filter(ok).map(q => { const S = fqSpec(u, t, q.w, q.n, {...o, los, d}); S.g = q; return S; }).filter(S => S.N > 0 || S.g);
  if (!G.length) return null;
  const sc = S => { const e = fqEv([S], fqBudget(u, t, [S], o)); return e.d + e.pin * 0.3; };
  G = G.filter(S => !G.some(Z => fqTwin(S.g, Z.g) && (sc(Z) > sc(S) || (sc(Z) === sc(S) && Z.g.k < S.g.k))));
  const e = fqEv(G, fqBudget(u, t, G, o));
  return {L: G, e, d, los};
}
function fqMelW(u) {
  const L = [];
  u.M.forEach(m => {
    if (m.d) return;
    const W = u.C[m.c].w.filter(w => w.as && !(w.K["One-Shot"] && u.os[w.n]));
    if (!W.length) return;
    const b = W.length > 1 && W.every(w => !/Ramming|Appendages|Smash/.test(w.n)) ? [W.slice().sort((a, c) => c.d * (1 + c.ap * 0.3) - a.d * (1 + a.ap * 0.3))[0]] : W;
    b.forEach(w => { const h = L.find(q => q.w.n === w.n && q.w.d === w.d && q.w.ap === w.ap); if (h) h.n++; else L.push({w, n: 1}); });
  });
  return L;
}
function fqMel(u, t, o) {
  if (!u.AS) return null;
  const L = fqMelW(u).map(q => fqSpec(u, t, q.w, q.n, o));
  if (!L.length) return null;
  return {L, e: fqEv(L, fqBudget(u, t, L, o))};
}

const fqD8 = (v, side, ok) => ({kind: "d8", face: R3.geo.d8vals ? R3.geo.d8vals.indexOf(v) : v - 1, v, hit: !!ok, dim: ok === false, col: SK_DCOL[side]});
function fqQ(lab, dice, o) { if (!FQ.fast) FQ.rq.push({lab, mk: dice, ...(o || {})}); }
const fqDs = (V, side, ok) => { const s = V.slice().sort((a, b) => b - a); return () => s.map(v => fqD8(v, side, ok(v))); };
const fqRollN = n => Array.from({length: Math.max(0, n)}, () => fqRoll(8));
function* fqDice(title, sub) { yield {k: "dice", title, sub}; }
function fqAttack(u, t, L, o) {
  const B = fqBudget(u, t, L, o), pr = [u.id, t.id], s = u.side, R = {d: 0, h: 0, pin: 0, at: 0, aa: 0, burn: 0, snip: 0, dis: 0};
  let cw = t.wd;
  const eat = v => { const a = Math.min(v, t.hp - cw); cw = (cw + a) % t.hp; return a; };
  for (const S of L) {
    if (S.N <= 0) continue;
    const ok = v => v !== 1 && (v === 8 || v >= S.need), nm = L.length > 1 || S.N > 0 ? S.n : "";
    let V = fqRollN(S.N), ex = S.chain ? V.filter(v => v === 8).length : 0;
    fqQ(`${nm}: ${S.N} ${S.N === 1 ? "die" : "dice"} to hit, ${S.need}+`, fqDs(V, s, ok), {pr});
    while (ex > 0) { const X = fqRollN(ex); fqQ(`${S.chain}, more dice to hit, ${S.need}+`, fqDs(X, s, ok), {pr}); V = V.concat(X); ex = X.filter(v => v === 8).length; }
    let h = V.filter(ok).length;
    const miss = V.filter(v => !ok(v)), one = S.r1 ? miss.filter(v => v === 1).length : 0, more = Math.min(miss.length - one, B.frz);
    if (one + more > 0) { B.frz = Math.max(0, B.frz - more); const X = fqRollN(one + more); fqQ(`${nm}: re-roll ${one + more} missed, to hit ${S.need}+`, fqDs(X, s, ok), {pr}); h += X.filter(ok).length; }
    if (B.el && h) { const k = Math.min(B.el, h); B.el -= k; const X = fqRollN(k); fqQ(`Elusive: ${k} of the hits rolled again, ${S.need}+`, fqDs(X, s, ok), {pr}); h += X.filter(ok).length - k; }
    if (!h) continue;
    R.h += h;
    if (S.dis) { R.dis = 1; continue; }
    if (S.pin) R.pin = 1;
    if (S.burn) R.burn = 1;
    if (S.bl) { const q = fqDie(S.bl); if (q.d > 1) { const X = fqRollN(h), f = v => Math.ceil(v * q.d / 8) + q.p; h = fqSum(X.map(f)); fqQ(`Blast (${S.bl}): how many hits`, fqDs(X, s, () => undefined), {pr, res: `${h} hits`}); } else h *= q.p + 1; }
    if (B.sh) { const k = Math.min(B.sh, h); B.sh -= k; t.shl -= k; h -= k; fqLog(`${fqNm(t)}'s shields stop ${k} hit${k > 1 ? "s" : ""}.`, t.side); fqNote(`Shields stop ${k}`, t.side, "🛡"); if (!h) continue; }
    const dk = v => v !== 1 && (v === 8 || v >= S.dn);
    let X = fqRollN(h), d = X.filter(dk).length;
    fqQ(`${nm}: ${h} ${h === 1 ? "die" : "dice"} to damage, ${S.dn}+${S.ap ? ` (AP${S.ap})` : ""}`, fqDs(X, s, dk), {pr});
    if (S.vic) { const k = X.filter(v => v === 1).length; if (k) { const Y = fqRollN(k); fqQ(`Vicious: re-roll 1s to damage, ${S.dn}+`, fqDs(Y, s, dk), {pr}); d += Y.filter(dk).length; } }
    if (B.res && d && S.ap < 3) { const k = Math.min(B.res, d); B.res -= k; const Y = fqRollN(k); fqQ(`Resilient: ${k} damage rolled again, ${S.dn}+`, fqDs(Y, s, dk), {pr}); d += Y.filter(dk).length - k; }
    if (S.ha && d) { const Y = fqRollN(d), z = v => v >= S.ha; fqQ(`Heavy Armour: damage again on ${S.ha}+`, fqDs(Y, s, z), {pr}); d = Y.filter(z).length; }
    if (S.dev && d) { const q = fqDie(S.dev), Y = q.d > 1 ? fqRollN(d) : Array(d).fill(1), f = v => Math.ceil(v * q.d / 8) + q.p; d = fqSum(Y.map(v => eat(q.d > 1 ? f(v) : q.p + 1))); if (q.d > 1) fqQ(`Devastating (${S.dev}): damage from each`, fqDs(Y, s, () => undefined), {pr, res: `${d} damage`}); } else cw = (cw + d) % t.hp;
    if (S.tox && d) { const Y = fqRollN(d), z = v => v >= 6; fqQ(`Toxic: 1 more damage on 6+`, fqDs(Y, s, z), {pr}); const k = Y.filter(z).length; d += k; cw = (cw + k) % t.hp; }
    R.d += d;
    if (S.at) R.at += d;
    if (S.aa) R.aa += d;
    if (S.snip && d) R.snip = 1;
  }
  L.forEach(S => { if (S.w.K["One-Shot"]) u.os[S.w.n] = 1; });
  fqDirty();
  return R;
}
const fqMVal = (u, m) => fqSum(u.C[m.c].w.map(w => w.d * (1 + w.ap * 0.4) * (w.r > 20 ? 1.3 : 1) * (w.K["Anti-Tank"] ? 1.5 : 1)));
function fqHurt(t, d, o) {
  o = o || {};
  if (t.dead || d <= 0) return 0;
  const all = fqHPs(t), did = Math.min(d, all);
  if (o.prot !== 0 && fqK(t, "Protection") && !o.as) {
    const p = fqPals(t).filter(v => !v.tr && !v.in && !fqVeh(v) && fqDist(t, v) <= 6 && fqHPs(v) > 1).sort((a, b) => a.pts / (a.n0 * a.hp) - b.pts / (b.n0 * b.hp))[0];
    if (p) { fqLog(`Protection: ${fqNm(p)} takes 1 point of damage for ${fqNm(t)}.`, t.side); fqHurt(p, 1, {as: 1}); d--; if (!d) return did; }
  }
  t.wd += d;
  let lost = 0;
  FQ.lostM = 0;
  while (t.wd >= t.hp && !t.dead) {
    const L = t.M.filter(m => !m.d && !m.dr);
    let m = L.length > 1 ? L.slice(1).sort((a, b) => fqMVal(t, a) - fqMVal(t, b))[o.snip && !lost ? L.length - 2 : 0] : L[0];
    m.d = 1; t.wd -= t.hp; lost++; FQ.lostM++;
    if (L.length <= 1) fqKill(t);
  }
  if (!t.dead) { if (t.wd < 0) t.wd = 0; if (lost) { fqLog(`${fqNm(t)} loses ${lost} model${lost > 1 ? "s" : ""}, ${fqCnt(t)} left.`, t.side); fqNote(`${fqNm(t)} −${lost}`, t.side, "✖"); } else fqLog(`${fqNm(t)} takes ${d} damage.`, t.side); }
  fqDirty();
  return did;
}
function fqKill(t, why) {
  const g = FQ.g;
  if (t.dead) return;
  t.dead = 1; t.wd = 0; t.M.forEach(m => { m.d = 1; });
  g.lost[t.side] += t.pts;
  fqLog(`${fqNm(t)} is destroyed${why ? `: ${why}` : ""}.`, t.side); fqNote(`${fqNm(t)} destroyed`, t.side, "💀");
  fqDirty();
  fqInside(t.id).forEach(v => {
    if (v.tr !== t.id) return;
    if (fqFlyV(t) && !fqK(v, "Anti-Grav") && !fqFly(v)) { fqKill(v, "it was inside a flyer"); return; }
    v.tr = null;
    const q = fqNearForm(v, t.x, t.y, v.a, {gap: 0.1, far: 5});
    if (q) { fqPut(v, q.P); if (!fqK(v, "Construct")) v.pin = 1; v.done = 1; v.dirt = 0; v.ow = 0; } else fqKill(v, "there was no room to get out");
  });
}
function fqHeal(u, n, rev) {
  const a = fqHPs(u);
  for (let i = 0; i < n; i++) {
    if (u.wd > 0) { u.wd--; continue; }
    if (!rev) break;
    const m = u.M.find(q => q.d && !q.dr);
    if (!m) break;
    m.d = 0; u.wd = u.hp - 1;
    const P = fqForm(u, u.x, u.y, u.a, {gap: 0.05, hard: 1});
    if (u.in) fqSetIn(u, fqBox(u.in)); else if (P) { const x = u.tr; if (!x) fqPut(u, P); }
  }
  const b = fqHPs(u) - a;
  if (b > 0) { fqLog(`${fqNm(u)} gets ${b} Health Point${b > 1 ? "s" : ""} back.`, u.side); fqNote(`${fqNm(u)} +${b}`, u.side, "✚"); }
  fqDirty();
  return b;
}
function fqInspired(u) {
  if (fqK(u, "Inspiring") || fqK(u, "Very Inspiring")) return true;
  return fqPals(u).filter(v => fqBoxOK(v, u)).some(v => (fqK(v, "Very Inspiring") && fqDist(v, u) <= 9) || (v.K.Inspiring === 1 && fqDist(v, u) <= 6));
}
const fqNerveN = (u, flat) => u.ne + (flat ? 0 : (u.pin ? 1 : 0) + ((u.type === "Troop" || u.type === "Specialist") && u.n0 > 1 && fqCnt(u) === 1 ? 2 : 0) - (u.in ? 1 : 0));
const fqNerveP = (u, flat) => { const p = Math.max(1, Math.min(7, 9 - fqNerveN(u, flat))) / 8; return fqInspired(u) ? 1 - (1 - p) * (1 - p) : p; };
function fqNerve(u, why, flat) {
  const n = Math.max(2, Math.min(8, fqNerveN(u, flat))), ok = v => v !== 1 && (v === 8 || v >= n);
  let v = fqRoll(8);
  fqQ(`${fqNm(u)}: Nerve${why ? ", " + why : ""}, ${n}+`, fqDs([v], u.side, ok), {pr: [u.id, null]});
  if (!ok(v) && fqInspired(u)) { v = fqRoll(8); fqQ(`${fqNm(u)}: Inspiring, Nerve again, ${n}+`, fqDs([v], u.side, ok), {pr: [u.id, null]}); }
  return ok(v);
}
function fqPin(u, o) {
  o = o || {};
  if (u.dead || fqK(u, "Construct")) return false;
  if (o.wp && fqFx(u).nopin) return false;
  if (!u.pin) { u.pin = 1; fqLog(`${fqNm(u)} is Pinned.`, u.side); fqNote(`${fqNm(u)} Pinned`, u.side, "📌"); }
  if (!o.as && fqDirtOK(u) && !u.dirt && fqKn(u, "Elusive", 1) < 2) { u.dirt = 1; }
  fqDirty();
  return true;
}
function* fqAfterHit(u, t, R, o) {
  const did = fqHurt(t, R.d, {snip: R.snip, as: o && o.as}), gone = FQ.lostM;
  if (!t.dead) {
    if (!fqVeh(t)) { if (R.pin && !(o && o.as)) fqPin(t, {wp: 1}); else if (R.snip && did && gone) fqPin(t); }
    else if (R.at || (fqFly(t) && R.aa)) fqPin(t);
    if (R.dis && !t.nod) { t.nod = 1; t.rx = {}; fqDirty(); fqLog(`${fqNm(t)} is Disrupted: no Orders help it this Round.`, t.side); fqNote(`${fqNm(t)} Disrupted`, t.side, "📵"); }
    if (R.burn && !(o && o.as)) { if (!fqNerve(t, "on fire", 1) && (!t.done || t.ow)) { t.done = 1; t.ow = 0; fqLog(`${fqNm(t)} panics in the flames and counts as Activated.`, t.side); fqNote(`${fqNm(t)} Activated`, t.side, "🔥"); } }
  }
  return did;
}
const fqWorth = u => u.pts / 10 * (u.type === "Command" ? 1.25 : 1);
function fqGain(t, d, o) {
  const H = fqHPs(t) || 1, f = Math.min(1, d / H), W = fqWorth(t) * H / (t.n0 * t.hp);
  let v = W * (0.75 * f + 0.45 * f * f);
  if (o && o.pin && !t.pin && !fqVeh(t) && !fqK(t, "Construct")) v += o.pin * (1 - f) * (0.6 + fqWorth(t) * 0.1);
  if (o && o.dis && !t.nod && !t.done) v += o.dis * 0.6;
  if (o && o.burn && !t.done) v += o.burn * (1 - f) * (1 - fqNerveP(t, 1)) * fqWorth(t) * 0.22;
  return v;
}
