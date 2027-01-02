const K4P_TH = {wood: 8, bldg: 8, hill: 3, field: 1, rock: 1, wall: 1, hedge: 1, road: 0};
const K4P_FACE = {front: "front", left: "flank", right: "flank", rear: "rear"};
const K4P_PC = {}, K4P_RW = new WeakMap();
const k4pQ = (lab, dice, res, pr) => { P4.rolled = true; if (!P4.fast) P4.rq.push({lab, dice, res, pr, dm: pr && Object.fromEntries(P4.g.units.map(u => [u.id, u.dmg]))}); };
const k4pHp = (u, d) => { const n = k4pNeB(u); return [d == null ? u.dmg : d, n === 99 ? 0 : n]; };
const k4pChip = u => { const [d, m] = k4pHp(u); return `<span class="pc-hpc ${pcHpC(d, m)}">${pcHpT(d, m)}</span>`; };
const k4pNd = u => `${esc(k4pNm(u))} ${k4pChip(u)}`;
function k4pHpSay(u) {
  const m = k4pNvMod(u, "withdraw", []), n = k4pNe(u) - u.dmg - m;
  return k4pNeB(u) === 99 ? "" : n > 12 ? "A Nerve test in Combat cannot Rout it yet." : `Nerve test in Combat: Routed on ${Math.max(3, n)}+`;
}
const k4pCol = u => u.side ? "A" : "S";
const k4pPl = (n, w) => `${n} ${w === "dice" ? n === 1 ? "die" : w : n === 1 || w === "damage" ? w : w + "s"}`;

function k4pPr(s) {
  if (K4P_PC[s]) return K4P_PC[s];
  const sp = /^Sp ?\+(\d+)$/.exec(s);
  if (sp) return K4P_PC[s] = {raw: s, n: "Speed", v: sp[1], plus: true, ph: "", vs: "", self: false};
  const m = s.match(/^([^(]+?)(?: \((.*)\))?$/), o = {raw: s, n: m ? m[1].trim() : s, v: "", plus: false, ph: "", vs: "", self: false};
  let b = (m && m[2] || "").replace(/ - (\d+")$/, " $1");
  if (["Aura", "Battle Presence"].includes(o.n) && b) {
    const q = b.match(/^(.+?)(?: - ([^()]+?)(?: only)?)?(?:,? (\d+)")?$/);
    o.in = k4pPr(q[1]); o.only = (q[2] || "").replace(/ Traits?$/, ""); o.r = +q[3] || 6; o.cb = o.n !== "Aura";
  } else if (b) {
    const q = b.match(/^(.*?) ?vs\.? (.+)$/);
    if (q) { b = q[1].replace(/ ?-$/, ""); o.vs = q[2].replace(/ only$/i, "").replace(/ Traits?$/, ""); }
    b.split(" - ").filter(Boolean).forEach(t => {
      if (/^\+?\d*(D\d+)?(\+\d*)?$/.test(t)) { o.v = t.replace(/^\+/, ""); o.plus = t[0] === "+"; }
      else if (/^(ranged|shooting)$/i.test(t)) o.ph = "r";
      else if (/^(combat|melee)$/i.test(t)) o.ph = "c";
      else if (/^spells$/i.test(t)) o.ph = "s";
      else if (/^self$/i.test(t)) o.self = true;
      else o.vs = t.replace(/ only$/i, "").replace(/ Traits?$/, "");
    });
  }
  return K4P_PC[s] = o;
}
const k4pOwn = u => { let r = K4P_RW.get(u.R); if (!r) K4P_RW.set(u.R, r = u.R.map(k4pPr)); return r; };
function k4pIsT(t, vs) {
  return vs.split(/,| and | or /).map(x => x.trim()).filter(Boolean).some(x => {
    const k = x.replace(/ies$/, "y").replace(/s$/, "");
    return k === "Hero" ? t.hero : k === "War Engine" ? k4pEng(t) : t.cls.startsWith(k) || t.R.some(r => r.startsWith(k)) || (t.tr || []).includes(x);
  });
}
function k4pMelee(u) {
  const C = new Set([u]), Q = [u];
  while (Q.length) k4pLinks(Q.pop()).forEach(l => { if (!C.has(l.v)) { C.add(l.v); Q.push(l.v); } });
  return C;
}
const k4pReachA = (v, r) => r === 6 && v.R.includes("Sacred Horn") ? 9 : r;
const k4pFlyC = u => k4pFly(u) || u.R.includes("Heroic Leap");
const k4pFix = u => u.R.includes("Advanced Deployment");
const k4pAff = u => u.R.includes("Elemental Affinity") && kpIn(u) && !!P4.g && P4.g.units.some(v => v !== u && v.side === u.side && kpIn(v) && (v.tr || []).includes("Elemental") && kpDist(u, v) <= 6);
const k4pFuel = u => u.R.includes("Fuel for the Fire") && k4pPals(u).some(v => v.tr.includes("Flamebound") && kpDist(u, v) <= 6);
const k4pSpark = u => u.R.includes("Elemental Spark") ? Math.min(2, k4pPals(u).filter(v => v.tr.includes("Elemental") && kpDist(u, v) <= 6).length) : 0;
const k4pSpirit = u => u.R.includes("Unbreakable Spirit");
const k4pGlory = u => u.tr.includes("Defenders of Haelthorn") && k4pPals(u).some(v => v.R.includes("Glory of Old") && kpDist(u, v) <= 6);
const k4pPlus = u => (u.R.includes("Enraged") ? u.dmg : 0) + (k4pSt(u, "scream") ? 3 : 0);
const k4pMe = (u, m) => Math.min(parseInt(m || u.me), ...k4pAll(u).map(r => /^Me \d\+$/.test(r.n) ? parseInt(r.n.slice(3)) : 9));
const k4pThund = (u, ch) => u.R.includes("Rolling Thunder") && ch ? k4pSt(u, "rt") || (u.ch ? 0 : Math.round(k4pAvg(k4pVar(u, "Wild Charge", "c")))) : 0;
const k4pDogs = u => u.R.includes("Iron Resolve (n)") ? k4pPals(u).filter(v => v.tr.includes("Hetronburg Dogs") && kpDist(u, v) <= 6).length : 0;
function k4pAll(u) {
  const g = P4.g, st = [];
  if (k4pSt(u, "fast")) st.push("Wild Charge (1)", "Thunderous Charge (1)");
  if (k4pSt(u, "trail")) st.push("Strider");
  if (k4pSt(u, "will")) st.push("Headstrong", "Inspiring (Self)");
  if (k4pSt(u, "grn")) st.push("Sustained Attack (Combat)");
  if (k4pSt(u, "carn")) st.push(`Lifeleech (+${k4pSt(u, "carn")})`);
  if (k4pSt(u, "skul")) st.push(`Brutal (${k4pSt(u, "skul")})`);
  if (k4pSt(u, "upat")) st.push(`Wild Charge (${k4pSt(u, "upat")})`);
  if (k4pSt(u, "forc")) st.push(`Rampage (${k4pSt(u, "forc")} - Combat)`);
  if (k4pSt(u, "pots")) st.push("Ensnare");
  if (k4pSt(u, "juice")) st.push(`Wild Charge (+${k4pSt(u, "juice")})`);
  if (k4pSt(u, "fuel")) st.push(`Brutal (${k4pSt(u, "fuel")})`);
  if (k4pSt(u, "rais")) st.push(`Lifeleech (+${k4pSt(u, "rais")})`);
  if (k4pSt(u, "tonic")) st.push(`Lifeleech (+${k4pSt(u, "tonic")})`);
  if (k4pSt(u, "camo")) st.push("Stealthy");
  if (k4pSt(u, "fear")) st.push("Dread", "Mindthirst");
  if (k4pSt(u, "mad")) st.push("Rampage (+D3)");
  if (k4pSt(u, "tribe") || k4pSt(u, "rage")) st.push("Vicious (Combat)");
  if (k4pSt(u, "smok")) st.push("Stealthy");
  if (k4pSt(u, "snky")) st.push("Stealthy");
  if (k4pSt(u, "runa")) st.push("Feint");
  if (k4pSt(u, "ovch")) st.push("Cloak of Death");
  if (k4pSt(u, "chil")) st.push("Cloak of Death");
  if (k4pSt(u, "clar")) st.push("Headstrong");
  if (k4pSt(u, "cute") || k4pSt(u, "tala")) st.push("Vicious (Combat)");
  if (k4pAff(u)) st.push("Elite");
  if (k4pSt(u, "shard")) st.push(`Lifeleech (+${k4pSt(u, "shard")})`);
  if (k4pSt(u, "vis")) st.push("Inspiring");
  if (k4pSt(u, "pack")) st.push("Brutal (2)");
  if (k4pSt(u, "hound")) st.push(`Slayer (+${k4pSt(u, "hound")}D3 - Combat)`);
  if (k4pSt(u, "sicem")) st.push("Thunderous Charge (+1)");
  const own = st.length ? k4pOwn(u).concat(st.map(k4pPr)) : k4pOwn(u);
  if (!g || !g.aura || !kpIn(u)) return own;
  const B = {};
  g.units.forEach(v => {
    if (v.side !== u.side || !kpIn(v)) return;
    const L = k4pOwn(v).filter(r => r.in);
    if (k4pSt(v, "veil")) L.push(k4pPr("Aura (Stealthy)"));
    L.forEach(r => {
      if (r.only && !k4pIsT(u, r.only) && u.nm !== r.only) return;
      if (r.cb ? v === u || !k4pMelee(u).has(v) : v !== u && kpDist(u, v) > k4pReachA(v, r.r)) return;
      const k = r.in.n + r.in.plus + r.in.ph + r.in.vs;
      if (!B[k] || parseInt(r.in.v) > parseInt(B[k].v)) B[k] = r.in;
    });
  });
  const add = Object.values(B);
  return add.length ? own.concat(add) : own;
}
const k4pOn = (r, n, ph, t) => r.n === n && (!r.ph || !ph || r.ph === ph) && (!r.vs || (t && k4pIsT(t, r.vs)));
const k4pHas = (u, n, ph, t) => k4pAll(u).some(r => k4pOn(r, n, ph, t));
const k4pDv = s => { const m = String(s == null ? "" : s).replace(/^n\+/, "").match(/^(\d*)D(\d+)(?:\+(\d+))?$/); return m ? {f: +(m[3] || 0), k: +(m[1] || 1), d: +m[2]} : {f: parseInt(String(s).replace(/^n\+/, "")) || 0, k: 0, d: 0}; };
const k4pAvg = v => v.f + v.k * (v.d + 1) / 2;
const k4pTop = v => v.f + v.k * v.d;
function k4pVar(u, n, ph, t, extra) {
  let b = {f: 0, k: 0, d: 0}, f = 0;
  const P = [];
  k4pAll(u).concat(extra || []).forEach(r => { if (!k4pOn(r, n, ph, t)) return; const v = k4pDv(r.v || 1); if (!r.plus) { if (k4pAvg(v) > k4pAvg(b)) b = v; } else if (v.k) P.push(v); else f += v.f; });
  if (!b.k && P.length) { const p = P.shift(); b = {f: b.f + p.f, k: p.k, d: p.d}; }
  return {f: b.f + f, k: b.k, d: b.d};
}
const k4pNum = (u, n, ph, t, x) => Math.floor(k4pAvg(k4pVar(u, n, ph, t, x)));
function k4pRollV(v, lab, pr) {
  let n = v.f;
  if (v.k) { const D = Array.from({length: v.k}, () => kpRoll(6)), q = D.map(x => v.d === 3 ? Math.ceil(x / 2) : v.d === 2 ? Math.ceil(x / 3) : x); n += q.reduce((a, b) => a + b, 0); k4pQ(lab, D.map(x => pcDie("d6", x, "W")), String(n), pr); }
  return n;
}

const k4pSt = (u, k) => u.st && u.st[k] ? u.st[k][1] : 0;
const k4pSetSt = (u, k, v, next) => { (u.st = u.st || {})[k] = [P4.g.tc + (next ? 1 : 0), v]; };
const k4pSp = u => Math.max(0, u.sp - (k4pSt(u, "slim") ? Math.max(0, Math.min(u.sp - 3, k4pSt(u, "slim"))) : k4pSt(u, "frz") && u.sp > 4 ? 1 : 0) + k4pSt(u, "spr") + k4pSt(u, "great") + (u.sp && P4.g && P4.g.aura ? k4pTop(k4pVar(u, "Speed")) : 0));
const k4pNeB = u => { const n = parseInt(u.ne); return isNaN(n) ? 99 : n; };
const k4pDev = u => u.dmg > k4pNeB(u);
const k4pPals = u => P4.g.units.filter(v => v !== u && v.side === u.side && kpIn(v));
const k4pNe = u => k4pNeB(u) + (k4pSt(u, "bast") ? 1 : 0) + (k4pSt(u, "chefn") ? 1 : 0) + (k4pSt(u, "stub") ? 1 : 0) + (k4pSt(u, "embg") || k4pSt(u, "doc") ? 2 : 0) + (k4pPals(u).some(v => (k4pHas(v, "Rallying", "", u) || k4pSt(v, "bast") || k4pSt(v, "chef")) && kpDist(u, v) <= 6) ? 1 : 0);
const k4pHillOf = u => P4.g.ter.find(t => t.k === "hill" && apInPoly([u.x, u.y], t.p));
const k4pHt = u => u.ht + (k4pHillOf(u) ? 3 : 0);
const k4pShield = (v, ph, d0) => { const de = d0 + (k4pSt(v, "brace") && v.ord !== "ch" && v.ord !== "dbl" ? 1 : 0), L = k4pAll(v).filter(r => k4pOn(r, "Big Shield", ph)); return L.length ? Math.max(...L.map(r => r.v ? de + parseInt(r.v) : 6)) : de; };
const k4pDe = v => { const d = parseInt(v.de); return k4pSt(v, "ksh") ? Math.max(d, Math.min(6, d + 1)) : d; };
const k4pYield = u => u.R.includes("Yielding");

const k4pLinks = u => P4.g.links.filter(l => l.a === u.id || l.b === u.id).map(l => l.a === u.id ? {v: k4pUnit(l.b), f: l.fa, vf: l.fb, l} : {v: k4pUnit(l.a), f: l.fb, vf: l.fa, l});
const k4pBusy = u => P4.g.links.some(l => l.a === u.id || l.b === u.id);
const k4pUnlink = u => { P4.g.links = P4.g.links.filter(l => l.a !== u.id && l.b !== u.id); };
function k4pFaceOf(t, p) {
  const [s, f] = kpLocal(t, p), out = Math.max(0, Math.abs(s) - t.w / 2);
  if (f - t.d / 2 >= out - 1e-6) return "front";
  if (-f - t.d / 2 >= out - 1e-6) return "rear";
  return s > 0 ? "right" : "left";
}
const k4pInArc = (u, p) => { const [s, f] = kpLocal(u, p); return f - u.d / 2 >= Math.max(0, Math.abs(s) - u.w / 2) - 1e-6; };

function k4pBlockers(u, v, cov) {
  const g = P4.g, hu = k4pHt(u) + (!cov && u.R.includes("Leaper") ? 1 : 0), hv = k4pHt(v), H = Math.max(hu, hv), B = [], hills = [k4pHillOf(u), k4pHillOf(v)], L = cov ? kpRectC(u.x, u.y, u.a, u.w / 2, u.d / 2 + 0.05, -u.d / 2 + 0.05) : null;
  g.units.forEach(w => {
    if (w === u || w === v || !kpIn(w) || k4pYield(w)) return;
    const h = k4pHt(w);
    if (cov ? h <= H - 3 : h < H) return;
    const P = kpCorners(w);
    B.push({P, bb: apBB(P)});
  });
  g.ter.forEach(t => {
    const k = k4pTk(t), h = K4P_TH[t.k];
    if (t.k === "road" || hills.includes(t) || (cov ? h <= H - 3 : h < H)) return;
    if (cov) {
      if (k === "difficult" && apInPoly([u.x, u.y], t.p) && !apInPoly([v.x, v.y], t.p)) return;
      if (k === "obstacle" && apOverlap(L, t.p, 0)) return;
    }
    B.push({P: t.p, bb: t.bb, area: !cov && k !== "blocking"});
  });
  return B;
}
const k4pFree = (a, b, B) => !B.some(o => apSegPoly(a, b, o.P, o.bb) && !(o.area && (apInPoly(a, o.P) || apInPoly(b, o.P))));
function k4pSees(u, v) {
  const P = kpCorners(v), pts = kpPerim(P, 1).filter(p => k4pInArc(u, p));
  if (!pts.length) return false;
  const B = k4pBlockers(u, v);
  if (!B.length) return true;
  const L = kpLead(u), R = apRt(u.a), F = [0, 0.49, -0.49, 0.25, -0.25].map(k => [L[0] + R[0] * u.w * k, L[1] + R[1] * u.w * k]);
  return F.some(a => pts.some(p => k4pFree(a, p, B)));
}
function k4pCover(u, v) {
  const hv = k4pHt(v);
  if (P4.g.ter.some(t => k4pTk(t) === "difficult" && hv < K4P_TH[t.k] + 3 && apInPoly([v.x, v.y], t.p))) return true;
  const B = k4pBlockers(u, v, 1);
  if (!B.length) return false;
  const L = kpLead(u), f = kpFacing(v, k4pFaceOf(v, L));
  let n = 0;
  for (let i = 0; i < 9; i++) { const s = f.h * (i - 4) / 4.05; if (!k4pFree(L, [f.E[0] + f.T[0] * s + f.n[0] * 0.02, f.E[1] + f.T[1] * s + f.n[1] * 0.02], B)) n++; }
  return n >= 5;
}

function k4pClear(u, x, y, a, ign, touch) {
  const P = kpCorners(u, x, y, a), g = P4.g;
  if (k4pOff(P) || g.ter.some(q => k4pTk(q) === "blocking" && apOverlap(P, q.p, -0.02))) return false;
  return !g.units.some(v => v !== u && kpIn(v) && !ign.includes(v) && Math.hypot(v.x - x, v.y - y) < kpRad(v) + kpRad(u) + 0.1 && (apOverlap(P, kpCorners(v), -0.03) || (touch && v.side !== u.side && !k4pYield(v) && apPolyD(P, kpCorners(v)) < 0.02)));
}
function k4pFit(u, t, face) {
  const fc = kpFacing(t, face), on = P4.g.units.filter(v => v !== u && v.side === u.side && kpIn(v) && k4pLinks(v).some(l => l.v === t && l.vf === face));
  if (on.length > 1) return null;
  const co = on.filter(v => (v.ord === "ch" || v.ord === "reform") && v.side === P4.g.side && k4pLinks(v).length === 1);
  const lat = v => { const s = v === u || !v.from ? [v.x, v.y] : v.from; return (s[0] - fc.E[0]) * fc.T[0] + (s[1] - fc.E[1]) * fc.T[1]; };
  const it = co.concat([u]).sort((p, q) => lat(p) - lat(q)), min = 0.35, G = 0.03, top = it.length === 1 ? fc.h + it[0].w / 2 - min : fc.h - min;
  for (let s = 0; s <= top + 1e-6; s += 0.25) for (const sg of s ? [1, -1] : [1]) {
    const o = s * sg, c = it.length === 1 ? [o] : [o - it[0].w / 2 - G, o + it[1].w / 2 + G];
    const L = it.map((v, i) => ({u: v, x: fc.E[0] + fc.T[0] * c[i] + fc.n[0] * (v.d / 2 + 0.02), y: fc.E[1] + fc.T[1] * c[i] + fc.n[1] * (v.d / 2 + 0.02), a: fc.a}));
    if (L.every(p => k4pClear(p.u, p.x, p.y, p.a, [t].concat(it)))) return L;
  }
  return null;
}
function k4pChPath(u, F, t) {
  const g = P4.g, max = k4pChR(u).max, hw = u.w / 2, hd = u.d / 2, fly = k4pFlyC(u), ind = k4pInd(u), Q = kpCorners(t);
  const near = v => Math.hypot(v.x - u.x, v.y - u.y) < max + 6 + kpRad(v) + kpRad(u);
  const B = fly ? [] : g.units.filter(v => v !== u && v !== t && kpIn(v) && !k4pYield(v) && near(v) && !(v.ord === "ch" && v.side === u.side && k4pLinks(v).some(l => l.v === t))).map(v => kpCorners(v)).concat(g.ter.filter(q => k4pTk(q) === "blocking").map(q => q.p));
  const swp = (x, y, a, d) => kpRectC(x, y, a, hw - 0.02, hd + d, hd - 0.02), clear = S => !k4pOff(S) && !B.some(b => apOverlap(S, b, -0.02));
  const st = [{x: u.x, y: u.y, a: u.a, l: 0, S: []}];
  const ext = (a, stp) => { for (let d = stp; d <= max; d += stp) { const S = swp(u.x, u.y, a, d); if (!clear(S)) break; const V = apFwd(a); st.push({x: u.x + V[0] * d, y: u.y + V[1] * d, a, l: d, S: [S]}); } };
  ext(u.a, 1.5);
  if (ind || u.R.includes("Nimble") || k4pSt(u, "gwav")) [30, -30, 60, -60, 90, -90].concat(ind ? [120, -120, 150, -150, 180] : []).forEach(r => ext(u.a + r, 3));
  let best = null;
  st.forEach(s => {
    const D = Math.hypot(F.x - s.x, F.y - s.y);
    if (best && s.l + D * 0.5 >= best.l) return;
    const dir = D < 0.2 ? F.a : kpDir(F.x - s.x, F.y - s.y);
    if (!(ind && !s.l) && Math.abs(kpNorm(dir - s.a)) > 90.5) return;
    let L = 0;
    const V = apFwd(dir);
    while (L < D && !apOverlap(kpCorners(u, s.x + V[0] * L, s.y + V[1] * L, dir), Q)) L += 0.4;
    L = Math.max(0, Math.min(D, L) - 0.2);
    const S = swp(s.x, s.y, dir, L);
    if (!clear(S)) return;
    if (!best || s.l + L < best.l) best = {l: s.l + L, S: s.S.concat([S])};
  });
  return best;
}
const k4pRough = t => ["difficult", "obstacle"].includes(k4pTk(t));
function k4pHind(u, t, face, P0, F, S) {
  if (k4pSt(u, "scor")) return "scorched";
  if (face === "front" && k4pHas(t, "Phalanx", "c") && (/^(Large )?Cavalry/.test(u.cls) || k4pFlyC(u))) return "Phalanx";
  if (k4pHas(u, "Strider")) return "";
  const end = [P0, kpCorners(u, F.x, F.y, F.a)], all = k4pFlyC(u) ? end : S.concat(end), pad = k4pFlyC(u) ? 0.01 : -0.02;
  return P4.g.ter.some(q => k4pRough(q) && all.some(p => apOverlap(p, q.p, pad))) ? "terrain" : "";
}
const k4pChR = u => { const w = k4pVar(u, "Wild Charge", "c"), b = k4pSp(u) * 2; return {min: b + w.f, max: b + k4pTop(w), w}; };
function k4pCharge(u, t) {
  if (u.ord || k4pSt(u, "hate") || k4pSt(u, "spr") || k4pSt(u, "pf") || u.noCh || u.wav || !u.sp || k4pEng(u) || !kpIn(u) || !kpIn(t) || !parseInt(u.me) || k4pBusy(u)) return null;
  const R = k4pChR(u), d = kpDist(u, t);
  if (d > R.max + 0.001) return null;
  const a0 = u.a, ind = k4pInd(u);
  let r = null;
  if (ind) u.a = kpDir(t.x - u.x, t.y - u.y);
  if (k4pSees(u, t)) {
    const face = k4pFaceOf(t, kpLead(u)), fit = k4pFit(u, t, face);
    u.a = a0;
    if (fit) {
      const F = fit.find(q => q.u === u), p = k4pChPath(u, F, t);
      if (p) {
        let hin = k4pHind(u, t, face, kpCorners(u), F, p.S);
        const bt = hin === "terrain" && u.R.includes("Sir Jesse's Boots of Striding") && !(u.used || {}).boots;
        if (bt) hin = "";
        r = {t: t.id, face, x: F.x, y: F.y, a: F.a, d, hin, bt, rnd: d > R.min + 0.001 ? d - R.min : 0, mv: fit.filter(q => q.u !== u).map(q => [q.u.id, q.x, q.y]), l: p.l};
      }
    }
  }
  u.a = a0;
  return r;
}
const k4pCharges = u => k4pFoes(u).map(t => k4pCharge(u, t)).filter(Boolean);

function k4pReform(u, flat) {
  const L = k4pLinks(u);
  if (k4pFix(u) || !L.length || L.some(l => l.f !== L[0].f) || L.length > 2) return null;
  const own = kpFacing(u, L[0].f), foes = L.map(l => l.v), ok = (x, y, a) => k4pClear(u, x, y, a, foes, 1);
  if (L.length === 1) {
    const t = L[0].v, lead = kpLead(u), mid = apPolyD([lead, lead, lead], kpCorners(t)) < 0.06;
    const tries = [];
    if (L[0].f === "front" && !mid && !flat) { const f = k4pFaceOf(t, lead); if (f !== L[0].vf) tries.push([f, 1]); }
    tries.push([L[0].vf, 0]);
    for (const [face, wrap] of tries) {
      const fc = kpFacing(t, face), top = wrap ? fc.h : fc.h + u.w / 2 - 0.35;
      for (let s = 0; s <= top + 1e-6; s += 0.25) for (const sg of s ? [1, -1] : [1]) {
        const x = fc.E[0] + fc.T[0] * s * sg + fc.n[0] * (u.d / 2 + 0.02), y = fc.E[1] + fc.T[1] * s * sg + fc.n[1] * (u.d / 2 + 0.02);
        if (ok(x, y, fc.a)) return !wrap && Math.hypot(x - u.x, y - u.y) < 0.05 ? null : {x, y, a: fc.a, wrap, to: [[t.id, face]]};
      }
    }
    return null;
  }
  const iv = foes.map(v => { const q = kpCorners(v).map(p => (p[0] - own.E[0]) * own.T[0] + (p[1] - own.E[1]) * own.T[1]); return [Math.min(...q), Math.max(...q)]; }).sort((p, q) => p[0] - q[0]);
  const c = (iv[0][1] + iv[1][0]) / 2;
  if (u.w / 2 - Math.abs(iv[1][0] - iv[0][1]) / 2 < 0.35) return null;
  const x = own.E[0] + own.T[0] * c - own.n[0] * u.d / 2, y = own.E[1] + own.T[1] * c - own.n[1] * u.d / 2, a = kpDir(own.n[0], own.n[1]);
  return Math.hypot(x - u.x, y - u.y) < 0.05 && Math.abs(kpNorm(a - u.a)) < 1 || !ok(x, y, a) ? null : {x, y, a, to: L.map(l => [l.v.id, l.vf])};
}
function k4pWdPos(u) {
  const L = k4pLinks(u);
  if (k4pFix(u) || k4pSpirit(u) || !L.length || L.some(l => l.f !== L[0].f) || k4pHas(u, "Retaliate!") || k4pSt(u, "anc") || L.some(l => k4pSt(l.v, "hook"))) return null;
  const f = kpFacing(u, L[0].f), x = f.E[0] - f.n[0] * u.d / 2, y = f.E[1] - f.n[1] * u.d / 2, a = kpDir(f.n[0], f.n[1]), P = kpCorners(u, x, y, a);
  if (L[0].f !== "front" && (k4pOff(P) || P4.g.ter.some(t => k4pTk(t) === "blocking" && apOverlap(P, t.p, -0.02)) || k4pFoes(u).some(v => !k4pYield(v) && apOverlap(P, kpCorners(v), -0.04)))) return null;
  return {x, y, a, foes: L.map(l => l.v), free: k4pHas(u, "Feint") || (!k4pInd(u) && L.every(l => k4pInd(l.v)))};
}

const k4pNeed = n => ({need: Math.min(6, Math.max(2, n)), half: n > 6});
const k4pBigX = (u, t) => { const k = u.R.includes("The bigger they are…") || (u.R.includes("The Harder They Fall…") && u.sz !== "Regiment") ? 1 : u.R.includes("The Harder They Fall…") ? 2 : 0, n = k * k4pDe(t); return k4pDev(u) ? Math.floor(n / 2) : n; };
const k4pBane = (u, t) => u.R.includes("Bane of Magic") && ((t.tr || []).includes("Spellcaster") || t.na) ? 4 : 0;
const k4pExp = S => {
  const p0 = (7 - S.need) / 6, ph = S.strm ? p0 - 1 / 6 + p0 / 6 : p0, pd = (7 - S.dn) / 6 - (S.r6 ? (S.dn - 1) / 36 : 0), h = (S.avg * (ph + (S.el ? ph / 6 : 0)) + (S.su ? 1 / 6 : 0) * S.avg + (S.r1 ? ph * 0.9 : 0)) * (S.bl ? k4pAvg(k4pDv(S.bl)) : 1);
  return h * (pd + (S.vi ? pd / 6 : 0) + (S.db ? 1 / 6 : 0)) + (S.host ? S.host * 2 / 3 * (7 - Math.max(2, S.de - 3)) / 6 : 0) + (S.maw ? 3 * (7 - k4pNeed(S.de - 1).need) / 6 : 0);
};
const k4pMul = (u, t, face) => k4pEng(t) ? 3 : k4pInd(u) ? 1 : face === "front" ? 1 : face === "rear" ? 3 : 2;
function k4pExtra(u, t) {
  const o = [];
  if (/^(Infantry|Cavalry|War Engine)/.test(t.cls)) o.push(["Rampage", k4pVar(u, "Rampage", "c", t)]);
  if (/^(Large|Monster)/.test(t.cls)) o.push(["Slayer", k4pVar(u, "Slayer", "c", t)]);
  if (k4pBigX(u, t)) o.push(["The Defence of the enemy", {f: k4pBigX(u, t), k: 0, d: 0}]);
  if (t.hero && !k4pHas(t, "Duellist")) o.push(["Duellist", k4pVar(u, "Duellist", "c", t)]);
  return o.filter(e => k4pTop(e[1]) > 0);
}
const k4pMimic = v => v.dp || [v.me, v.att, v.R.filter(r => r.startsWith("Crushing Strength"))];
const k4pBestCS = (R, t) => R.map(k4pPr).reduce((m, r) => k4pOn(r, "Crushing Strength", "c", t) ? Math.max(m, Math.floor(k4pAvg(k4pDv(r.v || 1)))) : m, 0);
function k4pCopy(u, t, w) {
  const own = {me: u.me, att: u.att, cs: Math.max(k4pBane(u, t), k4pNum(u, "Crushing Strength", "c", t))};
  if (!w || !u.R.includes("Doppelganger")) return own;
  const [me, att, R] = k4pMimic(w);
  return parseInt(me) ? {me, att, cs: k4pBestCS(R, t) + Math.max(0, own.cs - k4pBestCS(k4pMimic(u)[2], t))} : own;
}
function k4pDopFor(u, L) {
  if (!u.R.includes("Doppelganger")) return null;
  const e = id => L.reduce((s, l) => s + k4pExp(k4pStrike(u, l.v, l.vf, {ch: u.ch, hin: u.hin, dop: id})), 0);
  return L.map(l => ({id: l.v.id, e: e(l.v.id)})).reduce((b, x) => x.e > b.e + 0.01 ? x : b, {id: "", e: e("")}).id;
}
const k4pArtCS = (u, t) => { const a = u.art && K4.artefacts.find(x => x.n === u.art); return a ? (a.fx.add || []).filter(x => x.startsWith("Crushing Strength (+")).map(k4pPr).filter(r => k4pOn(r, "Crushing Strength", "c", t)).reduce((s, r) => s + (parseInt(r.v) || 0), 0) : 0; };
function k4pBetr(u, t, o) {
  if (!parseInt(t.me) || (o.bt == null && !k4pSt(t, "betr"))) return false;
  if (o.bt != null) return !!o.bt;
  if (t.btr && t.btr[0] === P4.g.tc) return t.btr[1] === u.id;
  const L = k4pLinks(t);
  return L.length < 2 || k4pBetrPick(t) === u.id;
}
const k4pBetrPick = t => k4pLinks(t).map(l => { const q = {ch: l.v.ch, hin: l.v.hin}; return [l.v.id, k4pHits(l.v, t, l.f, Object.assign({bt: 0}, q)) - k4pHits(l.v, t, l.f, Object.assign({bt: 1}, q))]; }).sort((a, b) => a[1] - b[1])[0][0];
function k4pStrike(u, t, face, o) {
  if (u.R.includes("Doppelganger") && o.dop == null && u.dop == null) {
    const a = k4pStrike(u, t, face, {...o, dop: ""}), b = k4pStrike(u, t, face, {...o, dop: t.id});
    return k4pExp(b) > k4pExp(a) + 0.01 ? b : a;
  }
  const dp = o.dop != null ? o.dop : u.dop, me = k4pCopy(u, t, dp ? k4pUnit(dp) : null);
  const bt = k4pBetr(u, t, o);
  const ch = o.ch, hin = ch && o.hin, fr = face === "front", de = fr ? k4pShield(t, "c", k4pDe(t)) : k4pDe(t), as = t.hero && k4pHas(u, "Assassinate");
  const h = k4pNeed((bt ? k4pMe(t) : k4pMe(u, me.me)) + (hin ? 1 : 0) + (fr && k4pHas(t, "Ensnare", "c") ? 1 : 0) + k4pSt(u, "thun") - (u.R.includes("Brew of Sharpness") ? 1 : 0));
  const cs = Math.max(as ? 2 : 0, bt ? k4pNum(t, "Crushing Strength", "c", u) + k4pArtCS(u, t) : me.cs) + (ch && !hin ? Math.max(k4pNum(u, "Thunderous Charge", "c", t), k4pSt(u, "quak") ? 1 : 0) : 0) + (k4pSt(u, "bane") ? 1 : 0) + (o.ret ? 1 : 0) - (k4pSt(u, "weak") ? 1 : 0);
  const x = k4pExtra(u, t), base = o.n != null ? o.n : (k4pAvg(k4pDv(me.att)) + k4pThund(u, ch)) * (k4pDev(u) ? 0.5 : 1) + k4pPlus(u), mul = k4pMul(u, t, face), strm = !!k4pSt(u, "strm"), bl = k4pVar(u, "Blast", "c", t);
  const avg = (base + (o.noX ? 0 : x.reduce((s, e) => s + k4pAvg(e[1]), 0))) * mul * (h.half ? 0.5 : 1);
  return {t: t.id, face, mul, need: h.need, half: h.half, dn: u.R.includes("Hammer of Measured Force") || k4pSt(u, "ven") ? 4 : k4pNeed(de - cs).need, de, avg, x, bt, el: k4pHas(u, "Elite", "c", t) || !!k4pSt(u, "ref") || !!k4pSt(u, "bless"), vi: k4pHas(u, "Vicious", "c", t) || !!(k4pSt(u, "blud") && t.dmg) || !!k4pSt(u, "bless"), r1: u.R.includes("Blade of Slashing"), d1: u.R.includes("Mace of Crushing"), bl: k4pTop(bl) ? k4pDs(bl) : as ? "2" : "", su: k4pHas(u, "Sustained Attack", "c", t), db: k4pHas(u, "Deadly Blow", "c", t), host: k4pSt(u, "host"), maw: k4pSt(u, "mawp"), strm, hin};
}
const k4pDs = v => !v.k ? String(v.f) : `${v.k > 1 ? v.k : ""}D${v.d}${v.f ? "+" + v.f : ""}`;

const k4pCan = u => kpIn(u) && !u.shot && !u.wav && u.ord !== "dbl" && u.ord !== "ch" && !k4pBusy(u) && (u.guns.length || u.mag.length);
function k4pShot(u, i, v, ord) {
  const q = u.guns[i], o = ord === undefined ? u.ord : ord, still = !o || o === "halt", rules = (q.art ? [] : k4pOwn(u)).concat(q.R, k4pSt(u, "eye") && !q.art ? [k4pPr("Elite (Ranged)")] : []), has = n => rules.some(r => k4pOn(r, n, "r", v)), d = kpDist(u, v);
  if ((q.once && (u.used || {})[q.n]) || (q.att === "dmg" && !u.dmg) || d > q.r + 0.001 || k4pBusy(v) || (!still && has("Reload")) || (has("Indirect") && d <= 12 && !has("No minimum range") && !has("Bird's Eye View"))) return null;
  const a0 = u.a;
  if (k4pInd(u)) u.a = kpDir(v.x - u.x, v.y - u.y);
  let r = null;
  if (k4pSees(u, v)) {
    const cov = !has("Indirect") && k4pCover(u, v), fr = k4pFaceOf(v, kpLead(u)) === "front", bd = fr ? k4pShield(v, "r", k4pDe(v)) : k4pDe(v), hell = k4pSt(u, "hell") && !q.art;
    const h = q.fix ? {need: parseInt(q.sh), half: false} : k4pNeed(parseInt(q.sh) + (cov ? 1 : 0) + (k4pInd(v) ? 1 : 0) + (k4pHas(v, "Stealthy", "r") ? 1 : 0) + k4pSt(u, "thun") - (still ? 1 : 0));
    const nm = n => { let b = 0, p = 0; rules.forEach(x => { if (k4pOn(x, n, "r", v)) { const y = Math.round(k4pAvg(k4pDv(x.v || 1))); if (x.plus) p += y; else b = Math.max(b, y); } }); return b + p; };
    const A = q.att === "dmg" ? {f: u.dmg, k: 0, d: 0} : k4pDv(q.att), bl = rules.find(x => k4pOn(x, "Blast", "r", v)), sh = rules.filter(x => k4pOn(x, "Shattering", "r", v)).map(x => x.v || "1")[0] || "", s1 = k4pDv(sh || "0");
    r = {k: "gun", q: i, v: v.id, n0: q.n, d, cov, need: h.need, half: h.half, dn: k4pSt(u, "ven") ? 4 : k4pNeed(bd - nm("Piercing") + (k4pSt(u, "weak") ? 1 : 0)).need, A, avg: k4pAvg(A) * (k4pDev(u) ? 0.5 : 1) * (h.half ? 0.5 : 1), el: has("Elite"), vi: has("Vicious") || !!(k4pSt(u, "tri") && P4.g.shotAt[v.id] && P4.g.shotAt[v.id].n), bl: bl ? bl.v : "", sh: hell ? k4pDs({f: s1.f + 1, k: s1.k, d: s1.d}) : sh, hell, su: has("Sustained Attack"), db: has("Deadly Blow") || !!k4pSt(u, "expl"), strm: !!k4pSt(u, "strm"), r6: !!k4pSt(v, "rflx"), fb: has("Frostbite")};
    r.e = k4pExp(r);
  }
  u.a = a0;
  return r;
}
const k4pCuteO = u => (K4.orders[(P4.g.ords || [])[u.side]] || []).find(o => o.k === "mawpups");
function k4pShots(u, ord) {
  const out = [];
  if (u.guns.length) k4pFoes(u).forEach(v => u.guns.forEach((q, i) => { const s = k4pShot(u, i, v, ord); if (s) { out.push(s); if (u.R.includes("Harpoon") && v.sp) out.push(Object.assign({}, s, {pull: 1})); } }));
  if (u.R.includes("They look so cute") && ord !== "dbl") { const o = k4pCuteO(u); if (o) k4pPals(u).filter(v => v.tr.includes("Green Horde") && v.cmdT !== P4.g.tc && !k4pSt(v, "mawp") && kpDist(u, v) <= 36).forEach(v => out.push({k: "cute", q: 0, v: v.id, n0: o.n, d: kpDist(u, v), cov: false, need: o.tn, half: false, dn: 0, n: 3, avg: 3, e: 0})); }
  return out;
}
const k4pInTer = t => P4.g.units.filter(w => kpIn(w) && (apOverlap(kpCorners(w), t.p, 0) || apPolyD(kpCorners(w), t.p) < 0.05));
function k4pLifeAt(u, i, ti) {
  const m = u.mag[i], D = m && k4pSpDef(m.n), t = P4.g.ter[ti], C = kpCorners(u);
  if (!D || D.k !== "terrain" || !t || k4pTk(t) !== "difficult" || (!apOverlap(C, t.p, 0) && apPolyD(C, t.p) > D.r + 0.001)) return null;
  const on = k4pInTer(t), foe = on.filter(w => w.side !== u.side), pal = on.filter(w => w.side === u.side);
  if (!on.length) return null;
  const q = {x: t.x, y: t.y, ht: 0, R: []}, a0 = u.a;
  if (k4pInd(u)) u.a = kpDir(t.x - u.x, t.y - u.y);
  const B = k4pBlockers(u, q), L = kpLead(u), see = apInPoly(L, t.p) || kpPerim(t.p, 2).map(p => [kpMix(p[0], t.x, 0.1), kpMix(p[1], t.y, 0.1)]).concat([[t.x, t.y]]).some(p => k4pInArc(u, p) && k4pFree(L, p, B));
  u.a = a0;
  if (!see) return null;
  return {k: "spell", q: i, ter: ti, v: (foe[0] || pal[0]).id, n0: D.n, d: 0, cov: false, n: m.d, avg: m.d, need: 4, dn: 0, el: !m.art && (k4pAff(u) || k4pOwn(u).some(r => k4pOn(r, "Elite", "s"))), hits: m.d / 2, e: 0, foe: foe.map(w => w.id), pal: pal.map(w => w.id)};
}
const k4pTerNm = S => `the ${KP_TER[P4.g.ter[S.ter].k][0].toLowerCase()} (${k4pPl(S.foe.length, "enemy unit")}, ${k4pPl(S.pal.length, "friend")})`;
const k4pSings = (u, n) => u.R.includes("Screaming Symphony") && /^(Wind Blast|Enthral)$/.test(n) ? "Screaming Symphony" : u.R.includes("Siren's Call") && n === "Enthral" ? "Siren's Call" : "";
const K4P_PLAIN = {"Master of the Plains": ["Bane Chant", "Heal", "Lightning Bolt"], "Power of the Plains": ["Drain Life", "Fireball", "Lightning Bolt"], "Power of the Horde": ["Bane Chant", "Drain Life", "Fireball", "Heal", "Hex"]};
const k4pPlain = (u, m) => !m.art && Object.keys(K4P_PLAIN).some(r => u.R.includes(r) && K4P_PLAIN[r].includes(m.n)) ? Math.min(3, k4pPals(u).filter(v => v.tr.includes(u.R.includes("Power of the Horde") ? "Orc" : "Tribal Strength") && kpDist(u, v) <= 6).length) : 0;
const k4pSpDef = n => K4.spells.find(s => s.n === n);
const k4pSpellOn = (u, i, v, ord) => k4pSpellAt(u, i, v, ord) || (u.bond && u !== v ? k4pVia(u, w => w === v ? null : k4pSpellAt(u, i, v, ord)) : null);
function k4pSpellAt(u, i, v, ord) {
  const m = u.mag[i], D = k4pSpDef(m.n), K = D.k.split(" "), fr = K.includes("friend"), self = v === u, o = ord === undefined ? u.ord : ord, still = !o || o === "halt", mm = K.includes("mm");
  if (D.k === "terrain" || (D.n === "Barkskin" && k4pSt(v, "nobk"))) return null;
  const eat = D.n === "Drain Life" && !m.art && !self && v.side === u.side && u.R.includes("Eat the Weak") && (v.tr || []).some(t => t === "Ratpack" || t === "Vermin");
  if (D.k === "self only" || m.self) { if (!self) return null; } else if (eat) { if (!v.dmg && !u.dmg && !k4pPals(u).some(w => w !== v && w.dmg && kpDist(u, w) <= 6)) return null; } else if (self ? !K.includes("self") : fr !== (v.side === u.side)) return null;
  if (!self && k4pBusy(v) && !K.includes("cc")) return null;
  if (D.n === "The Dark Pit") {
    const d = kpDist(u, v), p = d <= 18 && (ord !== undefined || k4pPitSpot(u, v));
    return p ? {k: "spell", q: i, v: v.id, n0: D.n, d, n: m.d, avg: m.d, need: 4, half: false, dn: 0, bl: "", sh: "", el: k4pOwn(u).some(x => k4pOn(x, "Elite", "s", v)), dm: false, hits: m.d / 2, e: 0, L: p.L || [v.id]} : null;
  }
  const d = self ? 0 : kpDist(u, v), r = D.r + (fr && u.R.includes("Crown of the Wizard King") ? 6 : 0);
  if (!self && (d > r + 0.001 || (K.includes("indirect") && d <= 12))) return null;
  if (D.n === "Surge" && (!k4pSham(v) || !v.sp || v.ord === "with")) return null;
  if (D.n === "Host Shadowbeast" && !(v.hero && /^(Infantry|Cavalry)/.test(v.cls))) return null;
  if (/^(Wind Blast|Enthral|Slime them!)$/.test(D.n) && !v.sp) return null;
  if (u.sym && (D.n !== u.sym[0] || !u.sym[1].includes(v.id))) return null;
  if (D.n === "Bloodboil" && !v.dmg) return null;
  const a0 = u.a;
  if (k4pInd(u) && !self) u.a = kpDir(v.x - u.x, v.y - u.y);
  const see = self || k4pSees(u, v), cov = see && mm && k4pCover(u, v), fc = !self && k4pFaceOf(v, kpLead(u));
  u.a = a0;
  if (!see) return null;
  const ward = k4pHas(v, "Spellward"), base = D.n === "Barkskin" ? parseInt(v.de) : 4;
  const h = k4pNeed(base + (mm ? (cov ? 1 : 0) + (k4pInd(v) ? 1 : 0) + (k4pHas(v, "Stealthy", "r") ? 1 : 0) - (still ? 1 : 0) : 0)), ref = D.n === "Fireball" && u.R.includes("Refined Magic"), need = ref ? 4 : Math.min(6, h.need + (ward ? 1 : 0));
  const own = m.art ? [] : k4pOwn(u), has = n => own.some(x => k4pOn(x, n, "r", v) || k4pOn(x, n, "s", v)), pi = (D.pi || 0) + (D.n === "Fireball" && !m.art && u.R.includes("Conflagration of Pain") ? 1 : 0) + (D.d && !m.art ? k4pNum(u, "Piercing", "r", v) : 0), de = fc === "front" ? k4pShield(v, "r", k4pDe(v)) : k4pDe(v);
  let n = D.blood ? v.dmg : m.d * (eat ? 2 : 1) + (D.acid ? parseInt(v.de) : 0) + (D.n === "Surge" && k4pSt(v, "cask") ? 6 : 0) + k4pPlain(u, m) + (m.lib || m.art ? 0 : k4pSpark(u)) + (D.n === "Lightning Bolt" && !m.art && u.R.includes("Faith in Humanity") ? Math.min(3, k4pPals(u).filter(w => (w.tr || []).includes("Stoic") && kpDist(u, w) <= 6).length) : 0) + (u.xd || 0);
  if (m.stl) n = Math.min(n, 5);
  if (mm && k4pDev(u)) n = Math.floor(n / 2);
  if (mm && h.half && !ref) n = Math.floor(n / 2);
  const S = {k: "spell", q: i, v: v.id, n0: D.n, d, cov, n, avg: n, need, half: mm && h.half && !ref, dn: k4pNeed(de - pi + (k4pSt(u, "weak") ? 1 : 0)).need, el: (has("Elite") || (!m.art && (k4pAff(u) || (!m.lib && k4pFuel(u)) || (u.R.includes("Chilling Accuracy") && (v.side === u.side || k4pSt(v, "frz")))))) && !D.noel, vi: has("Vicious"), bl: D.bl || "", sh: D.sh || "", fb: D.fb || (D.n === "Lightning Bolt" && !m.art && u.R.includes("Bloodfreeze")), dm: !!D.d, eat, sy: !m.art && k4pSings(u, D.n), hits: n * (7 - need) / 6 * (D.bl ? 2 : 1)};
  const sc = !D.d && !S.sy && !m.art && v.side !== u.side && k4pOwn(u).find(x => x.n === "Arcane Scourge" && (!x.vs || x.vs.includes(D.n)));
  if (sc) { S.scg = 1; S.dn = k4pNeed(de - (parseInt(sc.v) || 0) + (k4pSt(u, "weak") ? 1 : 0)).need; }
  S.e = D.d || S.sy || sc ? k4pExp(S) : 0;
  return S;
}
const k4pVmOk = (u, v) => v.side === u.side && (v === u || v.tr.includes("Voidtouched"));
const K4P_HAG = ["Enthral", "Host Shadowbeast", "Weakness", "Wind Blast", "Maelstrom of Darkness"];
function k4pLeech(u, m) {
  const one = m.n === "Lightning Bolt" && u.R.includes("Crone Leech"), hag = K4P_HAG.includes(m.n) && u.R.includes("Crone Hag's Influence");
  if (m.art || (!one && !hag)) return null;
  const spare = v => Math.floor(k4pNeB(v) * 0.5) - v.dmg, L = k4pPals(u).filter(v => kpDist(u, v) <= 12 && spare(v) > 0 && v.tr.some(t => t === "Cronebound" || t === (one ? "Voidtouched" : "Spellcaster"))).sort((a, b) => Math.min(4, spare(b)) - Math.min(4, spare(a)) || a.pts / k4pNeB(a) - b.pts / k4pNeB(b));
  return !L.length ? null : one ? [[L[0].id, Math.min(4, spare(L[0]))]] : L.slice(0, 4).map(v => [v.id, 1]);
}
const k4pLeechN = S => S.leech.reduce((a, x) => a + x[1], 0);
const k4pLeechT = S => `${k4pLeechN(S)} damage on ${S.leech.map(x => k4pNm(k4pUnit(x[0]))).join(", ")}`;
function k4pSpells(u, ord) {
  const out = [];
  u.mag.forEach((m, i) => { if ((u.amu && u.amu === m.n) || (u.twL && m.lib)) return; const lc = k4pLeech(u, m); if (k4pSpDef(m.n).k === "terrain") { P4.g.ter.forEach((t, j) => { const s = k4pLifeAt(u, i, j); if (s) out.push(s); }); return; } P4.g.units.filter(kpIn).forEach(v => { if (u.amu && u.twN && !k4pVmOk(u, v)) return; const s = k4pSpellOn(u, i, v, ord); if (!s) return; out.push(s); if (!lc) return; u.xd = lc.reduce((a, x) => a + x[1], 0) * (m.n === "Lightning Bolt" ? 2 : 1); const q = k4pSpellOn(u, i, v, ord); u.xd = 0; if (q) { q.leech = lc; out.push(q); } }); });
  return out;
}

function k4pRollHits(who, S, n, col, pr) {
  let H = Array.from({length: n}, () => kpRoll(6));
  const st = S.strm ? H.filter(v => v === 6).length : 0;
  if (st) { k4pQ(`${who}: hit on ${S.need}+`, H.map(v => pcDie("d6", v, col, v >= S.need && v < 6)), "Steppe Storm re-rolls every 6", pr); H = H.filter(v => v < 6).concat(Array.from({length: st}, () => kpRoll(6))); }
  let ok = H.filter(v => v >= S.need).length;
  if (n) k4pQ(`${who}: hit on ${S.need}+${st ? ", after the re-roll" : ""}`, H.map(v => pcDie("d6", v, col, v >= S.need)), null, pr);
  const rr = S.el ? H.slice(0, n - st).filter(v => v === 1).length : S.r1 && ok < n ? 1 : 0;
  if (rr) { const R = Array.from({length: rr}, () => kpRoll(6)); k4pQ(`${who}: ${S.el ? "Elite re-rolls 1s" : "Blade of Slashing, one re-roll"}`, R.map(v => pcDie("d6", v, col, v >= S.need)), null, pr); H.push(...R); ok += R.filter(v => v >= S.need).length; }
  const mis = n - ok, xr = Math.min(mis, S.xr || 0);
  if (xr) { const R = Array.from({length: xr}, () => kpRoll(6)); k4pQ(`${who}: ${S.xn}, ${k4pPl(xr, "re-roll")}`, R.map(v => pcDie("d6", v, col, v >= S.need)), null, pr); H.push(...R); ok += R.filter(v => v >= S.need).length; }
  let hits = ok;
  const six = S.su ? H.filter(v => v === 6).length : 0;
  if (six) { hits += six; k4pQ(`${who}: Sustained Attack, ${k4pPl(six, "extra hit")}`, H.filter(v => v === 6).map(v => pcDie("d6", v, col, true)), null, pr); }
  if (S.bl && ok && !k4pDv(S.bl).k) hits *= k4pDv(S.bl).f;
  else if (S.bl && ok) { const V = k4pDv(S.bl), B = Array.from({length: ok}, () => kpRoll(6)); hits = B.reduce((s, b) => s + V.f + (V.d === 3 ? Math.ceil(b / 2) : b), 0); k4pQ(`${who}: Blast (${S.bl}) for each hit`, B.map(b => pcDie("d6", b, "W")), k4pPl(hits, "hit"), pr); }
  return {raw: ok, hits};
}
function k4pRollDmg(who, S, hits, col, pr) {
  if (!hits) return 0;
  let D = Array.from({length: hits}, () => kpRoll(6));
  const sx = S.r6 ? D.filter(v => v === 6).length : 0;
  if (sx) { k4pQ(`${who}: damage on ${S.dn}+`, D.map(v => pcDie("d6", v, col, v >= S.dn && v < 6)), "Lightning Reflexes re-rolls every 6", pr); D = D.filter(v => v < 6).concat(Array.from({length: sx}, () => kpRoll(6))); }
  let dmg = D.filter(v => v >= S.dn).length;
  k4pQ(`${who}: ${k4pPl(hits, "hit")}, damage on ${S.dn}+`, D.map(v => pcDie("d6", v, col, v >= S.dn)), null, pr);
  const vr = S.vi ? D.filter(v => v === 1).length : S.d1 && dmg < hits ? 1 : 0;
  if (vr) { const R = Array.from({length: vr}, () => kpRoll(6)); k4pQ(`${who}: ${S.vi ? "Vicious re-rolls 1s" : "Mace of Crushing, one re-roll"}`, R.map(v => pcDie("d6", v, col, v >= S.dn)), null, pr); dmg += R.filter(v => v >= S.dn).length; D.push(...R); }
  if (S.db) dmg += D.filter(v => v === 6).length;
  return dmg;
}
function k4pHurt(v, n) {
  const b = Math.min(n, k4pSt(v, "bark"));
  if (b) { v.st.bark[1] -= b; k4pLog(`${k4pNm(v)} loses ${k4pPl(b, "Barkskin token")} instead of taking damage.`, v.side); }
  v.dmg += n - b - (v.bond && P4.g.side !== v.side ? k4pShift(v, n - b) : 0);
  return n - b;
}
const k4pHeal = (v, n) => { const k = k4pSt(v, "sear") ? 0 : Math.min(n, v.dmg); v.dmg -= k; return k; };

function k4pInspired(v) {
  if (k4pAll(v).some(r => (r.n === "Inspiring" || r.n === "Very Inspiring") && (!r.vs || k4pIsT(v, r.vs)))) return v;
  return k4pPals(v).find(w => k4pAll(w).some(r => (r.n === "Inspiring" || r.n === "Very Inspiring") && !r.self && (!r.vs || k4pIsT(v, r.vs)) && kpDist(v, w) <= (r.n === "Inspiring" ? 6 : 9) - (k4pCorrupt(w) ? 3 : 0)));
}
const k4pMind = v => k4pHas(v, "Mindthirst") && k4pFoes(v).some(w => kpDist(v, w) <= 12 && k4pAll(w).some(r => r.n === "Inspiring" || r.n === "Very Inspiring"));
function k4pNvMod(v, af, by, sh) {
  if (v.R.includes("Liliana's Tear")) return 0;
  const dr = k4pFoes(v).some(w => k4pHas(w, "Dread") && kpDist(v, w) <= 6) || k4pPits(v).length ? 1 : 0, br = af === "combat" ? Math.max(0, ...by.map(u => k4pNum(u, "Brutal", "c", v))) : af === "ranged" ? sh || 0 : 0;
  return Math.max(dr, br);
}
const K4P_RES = ["Steady", "Wavering", "Routed"];
function k4pNerve(v, af, by, sh, low) {
  const m = k4pNvMod(v, af, by || [], sh), ne = k4pNe(v) - (low || 0), col = v.side ? "S" : "A", rg = af === "ranged", dev = k4pDev(v), low3 = k4pGlory(v);
  if (k4pSpirit(v) && !dev) { k4pLog(`${k4pNm(v)} takes no Nerve test (Unbreakable Spirit).`, v.side); return 0; }
  let doom = false;
  const one = lab => {
    const D = Array.from({length: low3 ? 3 : 2}, () => kpRoll(6)), [a, b] = low3 ? D.slice().sort((x, y) => x - y) : D, t = a + b + v.dmg + m, need = Math.max(3, ne - v.dmg - m);
    let r = a + b !== 2 && t >= ne ? rg ? 1 : 2 : 0;
    doom = !r && a + b === 12;
    if (doom && rg) r = 1;
    if (r === 1) r = dev ? 2 : k4pHas(v, "Fearless") ? 0 : 1;
    k4pQ(`${lab}: fails on ${need > 12 ? "nothing" : need + "+"}`, D.map(x => pcDie("d6", x, col)), `${low3 ? "Glory of Old, two lowest: " : ""}${a} + ${b} = ${a + b}: ${K4P_RES[r]}`, [null, v.id]);
    k4pLog(`${lab}: 2D6 ${a + b} + ${v.dmg} damage${m ? ` + ${m}` : ""} = ${t} against ${ne}+: ${K4P_RES[r]}.`, v.side);
    return r;
  };
  let r = one(`${af === "withdraw" ? "Withdraw test" : "Nerve test"}, ${k4pNm(v)}`);
  const ins = r && (k4pInspired(v) ? "Inspiring" : k4pMind(v) ? "Mindthirst" : "");
  if (ins) r = one(`${ins} re-roll, ${k4pNm(v)}`);
  if (r === 2) k4pRout(v);
  else if (r === 1) v.wav = true;
  else {
    const ir = Math.min(3, k4pNum(v, "Iron Resolve") + k4pDogs(v)), n = ir ? k4pHeal(v, ir) : 0;
    if (n) k4pLog(`${k4pNm(v)} regains ${n} damage (Iron Resolve).`, v.side);
    if (doom && !rg) { const x = kpRoll(6); k4pQ(`We Are Doomed! D6 more damage on ${k4pNm(v)}`, [pcDie("d6", x, "W")], String(x), [null, v.id]); k4pHurt(v, x); k4pLog(`Double 6: ${k4pNm(v)} takes ${x} more damage.`, v.side); }
  }
  return r;
}
function k4pRout(v) {
  const eng = k4pLinks(v).map(l => l.v), br = k4pSt(v, "breath"), near = eng.concat(k4pPals(v).filter(w => kpDist(v, w) < 0.05));
  v.dead = true; v.wav = false;
  if (k4pSt(v, "ent")) eng.forEach(w => { if (w.side !== v.side) { w.hld = P4.g.tc; k4pLog(`${k4pNm(w)} is held by thorns and may only Hold! (Entanglement of Thorns).`, v.side); } });
  k4pUnlink(v);
  k4pLog(`${k4pNm(v)} is Routed.`, v.side);
  if (br) k4pBreath(v, eng);
  if (v.R.includes("Incendiary") && P4.g.phase === "fight") eng.filter(w => w.side !== v.side && kpIn(w)).forEach(w => { const n = k4pRollV({f: 0, k: 1, d: 6}, `Incendiary: D6 damage on ${k4pNm(w)}`, [v.id, w.id]); k4pLog(`${k4pNm(v)} explodes: ${k4pNm(w)} takes ${k4pHurt(w, n)} damage (Incendiary).`, v.side); });
  if (!v.R.includes("Crystal Pendant of Retribution")) return;
  [...new Set(near)].filter(kpIn).forEach(w => {
    const n = k4pRollV({f: 0, k: 2, d: 6}, `Crystal Pendant: 2D6 hits on ${k4pNm(w)}`, [v.id, w.id]), d = k4pRollDmg("Crystal Pendant", {dn: k4pNeed(parseInt(w.de) - 3).need}, n, k4pCol(v), [v.id, w.id]);
    k4pLog(`The Crystal Pendant does ${k4pHurt(w, d)} damage to ${k4pNm(w)}.`, v.side);
  });
}
