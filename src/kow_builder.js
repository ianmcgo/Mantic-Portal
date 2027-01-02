const K4 = __K4DATA__;
const K4_ARMIES = K4.armies;
const k4Army = id => K4_ARMIES.find(a => a.id === id) || K4_ARMIES[0];
const k4All = id => K4.units[id] || [];
const k4Units = id => k4All(id).filter(b => !b.form);
const k4Ready = id => k4Units(id).some(b => !b.soon);
const k4Color = id => { const i = K4_ARMIES.findIndex(a => a.id === id); return i < 0 ? "#e0a63a" : `hsl(${((i + 1) * 47 + 8) % 360} 52% 63%)`; };
const K4_CATS = [["core", "Core", "--troop"], ["aux", "Auxiliary", "--spec"], ["spec", "Specialist", "--trans"], ["sup", "Support", "--sup"], ["cmd", "Commanders", "--hq"]];
const k4CatName = k => (K4_CATS.find(c => c[0] === k) || K4_CATS[0])[1];
const K4_STATS = [["sp", "Sp"], ["me", "Me"], ["sh", "Sh"], ["de", "De"], ["us", "US"], ["att", "Att"], ["ne", "Ne"], ["ht", "Ht"]];
const K4_LIMIT = 1000;
const K4_LIMITS = [500, 750, 1000, 1250, 1500, 1750, 2000, 2250, 2500, 3000];
const K4_LS = "ewp_k4_lists_v1";
const K4_CUR = "ewp_k4_current_v1";
const k4OpenAdd = new Set();
const k4OpenUnits = new WeakSet();
const k4OpenForms = new Set();
let k4Lists = [];
try { k4Lists = JSON.parse(store(true, K4_LS) || "[]").filter(l => l.faction !== "samples" && l.faction !== "varangur"); } catch (e) { k4Lists = []; }
const k4SaveLists = () => store(false, K4_LS, JSON.stringify(k4Lists));
const k4LimitOf = l => (l && l.limit) || K4_LIMIT;
const k4Find = id => k4Lists.find(l => l.id === id) || null;
const k4HomeNav = () => ({screen: "home", fac: null, list: null});
const k4FacNav = fid => ({screen: "faction", fac: fid, list: null});
const k4ListNav = l => ({screen: "list", fac: l.faction, list: l.id});
const k4ResumeNav = () => { const l = k4Find(store(true, K4_CUR)); return l ? k4ListNav(l) : k4HomeNav(); };
let k4Nav = k4ResumeNav();
const k4CurList = () => k4Nav.screen === "list" ? k4Find(k4Nav.list) : null;
function k4Go(nav) { k4Nav = nav; if (nav.screen === "list") store(false, K4_CUR, nav.list); renderK4(); window.scrollTo(0, 0); }

const k4Base = (fid, id) => k4All(fid).find(b => b.id === id && !b.soon) || null;
const k4Row = (b, s) => b.rows.find(r => r.s === s) || b.rows[0];
const k4SizeName = r => r.size || K4.sizes[r.s] || "";
const k4Pic = b => b.img ? `images/kow4/${b.img}.webp` : "";
const k4OptPts = (o, s) => typeof o.p === "object" ? o.p[s] || 0 : o.p;
function k4AddRule(sp, r) {
  const m = /^(.*) \(\+(\d+)\)$/.exec(r);
  if (!m) { if (!sp.includes(r)) sp.push(r); return; }
  const i = sp.findIndex(x => x.replace(/ \(\d+\)$/, "") === m[1]);
  if (i < 0) { sp.push(`${m[1]} (${m[2]})`); return; }
  const n = /\((\d+)\)$/.exec(sp[i]);
  if (n) sp[i] = `${m[1]} (${+n[1] + +m[2]})`;
}
const k4Warlords = l => l.units.filter(u => (k4Base(l.faction, u.u) || {}).warlord);
const k4General = l => { const w = k4Warlords(l); return w.find(u => u.gen) || w[0] || null; };
const k4GenB = l => { const u = k4General(l); return u ? k4Base(l.faction, u.u) : null; };
function k4CatMap(l) {
  const M = new Map(), g = k4GenB(l);
  l.units.forEach(u => { const b = k4Base(l.faction, u.u); if (b) M.set(u, k4Row(b, u.s).cat); });
  const on = c => l.units.filter(u => u.u === c.u && (c.no === undefined || !(u.o || []).includes(c.no)) && (!c.s || c.s.includes(u.s)) && M.get(u) !== c.to).slice(0, c.n || 99).forEach(u => M.set(u, c.to));
  (g && g.gen && g.gen.cat || []).forEach(on);
  l.units.forEach(u => {
    const b = k4Base(l.faction, u.u);
    if (!b) return;
    (u.o || []).map(i => b.opts[i]).forEach(o => { if (o && o.cat && (!o.need || (g && g.id === o.need))) o.cat.forEach(on); });
    (b.cat || []).forEach(on);
  });
  return M;
}
const k4Num = (l, id) => { const f = ((k4GenB(l) || {}).gen || {}).free || {}; return l.units.filter(u => u.u === id && !(f[id] && f[id].includes(u.s))).length; };
function k4LimOf(l, b) {
  const q = (k4GenB(l) || {}).gen || {}, x = b.lim || "";
  if (q.lim1 && q.lim1.includes(b.id) && !q.lim1.some(id => id !== b.id && k4Num(l, id) > k4LimMax(l, x))) return x + "+1";
  const w = l.units.map(u => k4Base(l.faction, u.u)).find(c => c && c.unl && c.unl[b.id]);
  return q.lim && q.lim[b.id] || (w ? w.unl[b.id] : x);
}
const k4LimMax = (l, x) => { const q = /^(U|R)?(?:\+?(\d+))?$/.exec(x); return x === "" || !q ? 99 : (q[1] === "U" ? 1 : q[1] === "R" ? Math.ceil(k4LimitOf(l) / 1000) : 0) + (+q[2] || 0); };
const k4Lib = fid => K4.lib.filter(x => !x[2] || x[2] === fid);
const k4LibPts = (n, d) => { const r = (K4.lib.find(x => x[0] === n) || [0, []])[1].find(x => x[0] === d); return r ? r[1] : 0; };
const k4LibBy = (l, u, n) => l.units.some(q => q !== u && ((q.lb || []).some(z => z.startsWith(n + "|")) || (q.o || []).some(i => ((k4Base(l.faction, q.u) || {opts: []}).opts[i] || {}).one1 === n)));
const k4LibName = k => { const [n, d] = k.split("|"); return +d ? `${n} (${d})` : n; };
const k4Plus = (v, n) => /^\d+/.test(v) ? `${parseInt(v) + n}+` : v;
const k4SpellOf = x => K4.spells.find(s => x === s.n || x.startsWith(s.n + " (")) || null;
function k4AddSpell(sp, [n, base, inc]) {
  const i = sp.findIndex(x => x.startsWith(n + " ("));
  if (i < 0) { sp.push(`${n} (${base})`); return; }
  sp[i] = `${n} (${parseInt(sp[i].slice(n.length + 2)) + inc})`;
}
function k4ArtWhy(l, u, a) {
  const b = k4Base(l.faction, u.u), P = k4Profile(l, Object.assign({}, u, {art: ""})), t = P.type, hero = /^Hero/.test(t), x = t.replace(/^Hero\//, ""), ind = P.sp.includes("Individual");
  if (b.uniq) return "unique units cannot carry artefacts";
  if (!hero && /^(Monster|Mon\/|Mon$|Titan|War Eng)/i.test(t)) return "this unit type cannot carry artefacts";
  if (a.hero && !hero) return "Heroes only";
  if (a.only === "i" && !/^(Inf|Heavy)/i.test(x)) return "Infantry only";
  if (a.only === "ic" && !/^(Inf|Heavy|Cav)/i.test(x)) return "Infantry and Cavalry only";
  if ((a.only === "ni" || a.only === "nif") && ind) return "not for Individuals";
  if (a.only === "nif" && P.sp.includes("Fly")) return "not for units with Fly";
  return l.units.some(q => q !== u && q.art === a.n) ? "already in this army" : "";
}
function k4Profile(l, u) {
  const b = k4Base(l.faction, u.u);
  if (!b) return null;
  const r = Object.assign({}, k4Row(b, u.s)), ri = b.rows.findIndex(x => x.s === r.s), sp = b.rules.flatMap(x => { const q = /^(.+?) \(Only when (\w+) Unit Size is chosen\)$/.exec(x); return !q ? [x] : K4.sizes[r.s] === q[2] ? [q[1]] : []; }).map(x => x.replace(/Att: (\d+(?:\/\d+)+)/, (m, v) => `Att: ${v.split("/")[ri] || v}`)), gt = ((k4GenB(l) || {}).gen || {}).trait, tr = (gt && gt[b.id] || b.traits).slice(), on = (u.o || []).map(i => b.opts[i]).filter(o => o && (!o.sz || o.sz.includes(u.s)));
  const art = K4.artefacts.find(a => a.n === u.art) || null;
  let type = b.type, pts = r.pts, base = b.base || "";
  if (b.warlord && k4General(l) === u) { const ga = b.gen && b.gen.add || []; sp.push("Command Specialist"); if (!ga.some(x => x.startsWith("Command Projection"))) sp.push('Command Projection (15")'); (b.gen && b.gen.drop || []).forEach(x => { const i = sp.indexOf(x); if (i >= 0) sp.splice(i, 1); }); ga.forEach(x => k4AddRule(sp, x)); }
  on.concat(art || []).forEach(o => {
    const fx = o.fx || {};
    pts += k4OptPts(o, r.s);
    (fx.drop || []).forEach(x => { const i = sp.indexOf(x); if (i >= 0) sp.splice(i, 1); });
    (fx.add || []).concat(fx.addz && fx.addz[r.s] || []).forEach(x => k4AddRule(sp, x));
    ["me", "sh", "de", "att", "ne", "ht", "size"].forEach(k => { if (fx[k]) r[k] = fx[k]; });
    if (fx.rz && fx.rz[r.s]) Object.assign(r, fx.rz[r.s]);
    if (fx.spd) r.sp = fx.spd;
    if (fx.sp) r.sp += fx.sp;
    if (fx.us) r.us += fx.us;
    if (fx.attp) r.att = String(parseInt(r.att) + fx.attp);
    if (fx.base) base = fx.base;
    if (fx.nep) r.ne = k4Plus(r.ne, fx.nep);
    if (fx.dep) r.de = `${Math.max(2, parseInt(r.de) + fx.dep)}+`;
    if (fx.spell) k4AddSpell(sp, fx.spell);
    if (fx.type) type = fx.type;
    (fx.trait || []).forEach(x => { if (!tr.includes(x)) tr.push(x); });
  });
  const lib = b.lib ? (u.lb || []).filter(k => k4LibPts(k.split("|")[0], +k.split("|")[1])) : [];
  lib.forEach(k => { pts += k4LibPts(k.split("|")[0], +k.split("|")[1]); sp.push(k4LibName(k)); });
  return {b, r, sp, tr, type, pts, on, art, lib, base, cat: k4CatMap(l).get(u) || r.cat, form: on.flatMap(o => o.form || []).map(id => k4Base(l.faction, id)).filter(Boolean)};
}
const k4FormPts = p => p.on.reduce((a, o) => a + (o.form ? o.p : 0), 0);
const k4FormList = fid => k4Units(fid).flatMap(c => c.opts.map((o, i) => o.form ? {id: `${c.id}|${i}`, c, o, i, us: o.form.map(x => k4Base(fid, x)).filter(Boolean)} : null).filter(Boolean));
const k4FormIn = (l, f) => l.units.find(u => u.u === f.c.id && (u.o || []).includes(f.i)) || null;
const k4FormHost = (l, f) => l.units.find(u => u.u === f.c.id) || null;
const k4FormCost = (l, f) => f.o.p + (k4FormHost(l, f) ? 0 : f.c.rows[0].pts);
const k4FormWhy = (l, f) => k4FormIn(l, f) ? "Already in this army" : k4Pts(l) + k4FormCost(l, f) > k4LimitOf(l) ? `Over the ${k4LimitOf(l)} point limit` : "";
const k4UnitN = l => l.units.reduce((a, u) => { const p = k4Profile(l, u); return a + (p ? 1 + p.form.length : 0); }, 0);
const k4Pts = l => l.units.reduce((a, u) => { const p = k4Profile(l, u); return a + (p ? p.pts : 0); }, 0);
const k4Extras = p => p.on.filter(o => !o.form).map(o => o.n || o.t).concat(p.lib.map(k4LibName), p.art ? [p.art.n] : []);

function k4Counts(l) {
  const c = {core: 0, aux: 0, spec: 0, sup: 0, cmd: 0, war: 0, us: 0, form: 0};
  l.units.forEach(u => { const p = k4Profile(l, u); if (!p) return; c[p.cat]++; c.us += p.r.us || 0; if (p.b.warlord) c.war++; if (p.form.length) { c.core++; c.form++; p.form.forEach(b => { c.us += b.rows[0].us; }); } });
  return c;
}
const k4Caps = (l, c) => ({core: 99, aux: c.core, spec: c.core, sup: Math.floor((c.core + c.spec) / 2), cmd: Math.floor((c.core + c.spec) / 2), war: Math.floor(k4LimitOf(l) / 1000)});
function k4Issues(l) {
  const out = [], c = k4Counts(l), m = k4Caps(l, c), pts = k4Pts(l), lim = k4LimitOf(l), n = {}, one = {}, many = {}, lb = {}, gb = k4GenB(l);
  if (pts > lim) out.push(`${pts - lim} points over the limit`);
  l.units.forEach((u, i) => { const a = K4.artefacts.find(x => x.n === u.art), w = a && (l.units.findIndex(q => q.art === u.art) < i ? "only one per army" : k4ArtWhy({faction: l.faction, units: [u]}, u, a)); if (w) out.push(`${k4Base(l.faction, u.u).name} with ${a.n}: ${w}`); });
  if (!l.units.length) return out;
  l.units.forEach(u => {
    const p = k4Profile(l, u);
    if (!p) return;
    n[p.b.id] = k4Num(l, p.b.id);
    p.on.forEach(o => {
      if (o.one || o.form) one[o.n] = (one[o.n] || 0) + 1;
      if (o.one1) lb[o.one1] = (lb[o.one1] || 0) + 1;
      if (o.lim) many[o.n] = [((many[o.n] || [0])[0]) + 1, o.lim];
      if (o.need && (!gb || gb.id !== o.need)) out.push(`${o.n} needs ${k4Base(l.faction, o.need).name} as the General`);
      if (o.gopt && !(((k4General(l) || {}).o || []).some(i => (gb.opts[i] || {}).n === o.gopt))) out.push(`${o.n} needs ${o.gopt} on the General`);
      if (o.with && !l.units.some(q => q.u === o.with)) out.push(`${o.n} needs ${k4Base(l.faction, o.with).name} in the army`);
    });
    p.lib.forEach(k => { const q = k.split("|")[0]; lb[q] = (lb[q] || 0) + 1; });
  });
  Object.keys(n).forEach(id => {
    const b = k4Base(l.faction, id), x = k4LimOf(l, b), q = k4LimMax(l, x);
    if (n[id] <= q) return;
    if (x === "0") { const U = k4Units(l.faction), g = U.filter(w => w.gen && w.gen.lim && w.gen.lim[id]).map(w => `${w.name} is the General`).concat(U.filter(w => w.unl && w.unl[id]).map(w => `${w.name} is in the army`)); out.push(`${b.name} [0] may not be taken${g.length ? `, unless ${g.join(" or ")}` : ""}`); }
    else out.push(`${n[id]} units of ${b.name} [${x}], but only ${q} allowed`);
  });
  Object.keys(many).forEach(k => { const [q, x] = many[k], m = k4LimMax(l, x); if (q > m) out.push(`${q} units with ${k} [${x}], but only ${m} allowed`); });
  if (gb && gb.gen && gb.gen.pick && !k4Profile(l, k4General(l)).on.some(o => o.ex === gb.gen.pick)) out.push(`${gb.name} as the General must take one of ${gb.opts.filter(o => o.ex === gb.gen.pick).map(o => o.n).join(", ")}`);
  Object.keys(one).forEach(k => { if (one[k] > 1) out.push(`${k} [U] may be taken once`); });
  Object.keys(lb).forEach(k => { if (lb[k] > 1) out.push(`${k} from the Arcane Library may be taken once in the army`); });
  if (c.core < 2) out.push(`An army needs 2 Core units, this one has ${c.core}`);
  if (!c.cmd) out.push("An army needs a Commander");
  if (c.aux > m.aux) out.push(`${c.aux} Auxiliary units, but only 1 per Core unit (${m.aux})`);
  if (c.spec > m.spec) out.push(`${c.spec} Specialist units, but only 1 per Core unit (${m.spec})`);
  if (c.sup > m.sup) out.push(`${c.sup} Support units, but ${m.sup} allowed: 1 per 2 Core or Specialist units`);
  if (c.cmd > m.cmd) out.push(`${c.cmd} Commanders, but ${m.cmd} allowed: 1 per 2 Core or Specialist units`);
  if (c.war > m.war) out.push(`${c.war} Warlords, but ${m.war} allowed: 1 per full 1,000 points`);
  return out;
}
function k4Status(l) {
  const iss = k4Issues(l);
  if (iss.length) return {cls: "bad", txt: iss.length > 1 ? `${iss.length} things to fix` : iss[0], iss};
  return l.units.length ? {cls: "ok", txt: "Valid army", iss} : {cls: "warn", txt: "No units yet", iss};
}
const k4AddBlock = (l, r) => k4Pts(l) + r.pts > k4LimitOf(l) ? `Over the ${k4LimitOf(l)} point limit` : "";

function k4Dup(l, u) {
  const b = k4Base(l.faction, u.u), c = JSON.parse(JSON.stringify(u)), once = i => b.opts[i] && (b.opts[i].one || b.opts[i].one1 || b.opts[i].form), lost = (c.o || []).filter(once).map(i => b.opts[i].n || b.opts[i].t).concat((c.lb || []).map(k4LibName), c.art || []);
  delete c.gen;
  delete c.lb;
  c.o = (c.o || []).filter(i => !once(i));
  c.art = "";
  return {c, lost, why: k4AddBlock(l, {pts: k4Profile(l, c).pts})};
}

function k4ListCards(fid) {
  const ls = k4Lists.filter(l => fid === null || l.faction === fid);
  if (!ls.length) return `<p class="dz-note">No saved armies yet.</p>`;
  return `<div class="dz-grid">${ls.map(l => `<button class="dz-card dz-fac" style="--c:${k4Color(l.faction)}" data-k4list="${esc(l.id)}"><b>${esc(l.name)}</b><span>${esc(k4Army(l.faction).name)}</span><span>${k4Pts(l)} / ${k4LimitOf(l)} pts</span></button>`).join("")}</div>`;
}
const k4Soon = `<p class="k4-soon"><b>Units are coming.</b> This army list is not in the app yet. Its units go in when their stats are available.</p>`;
const k4HomeNote = () => { const r = K4_ARMIES.filter(a => k4Ready(a.id)).map(a => a.name); return `<p class="k4-soon"><b>Army lists so far:</b> ${esc(r.join(", "))}. The others go in when their stats are available.</p>`; };
function k4Home() {
  return `<h2>${verName("k4")} army builder</h2>
    <img class="kh-banner k4-banner" src="images/kow4/cover-battle.webp" alt="Two armies fighting on a beach" onerror="this.remove()">
    <p class="dz-note">4th edition, with FAQ v1.2, all special rules, spells and artefacts.</p>
    ${k4HomeNote()}
    <div class="dz-actions"><button class="dz-btn" data-openrules="getting started">📖 Rules</button> <button class="dz-btn" data-openrules="army building">📖 Army Building</button> <a class="dz-btn" href="pannithor.html#kings-of-war">📚 Lore in the Pannithor wiki</a></div>
    <h3 class="dz-h3">My armies</h3>${k4ListCards(null)}
    <h3 class="dz-h3">Armies</h3>
    <div class="dz-grid">${K4_ARMIES.map(a => `<button class="dz-card dz-fac" style="--c:${k4Color(a.id)}" data-k4fac="${esc(a.id)}"><b>${esc(a.name)}</b><span>${k4Ready(a.id) ? `${k4Units(a.id).length} units` : "Units coming"}</span></button>`).join("")}</div>`;
}
const k4Img = b => k4Pic(b) ? `<div class="uimg"><img src="${esc(k4Pic(b))}" alt="${esc(b.name)} miniatures" loading="lazy" onerror="this.parentNode.remove()"></div>` : "";
const k4Thumb = b => k4Pic(b) ? `<img class="thumb" src="${esc(k4Pic(b))}" alt="" loading="lazy" onerror="this.outerHTML='<span class=&quot;thumb none&quot;></span>'">` : `<span class="thumb none"></span>`;
const k4WikiBtn = a => `<a class="dz-btn" href="pannithor.html#${esc(a.id)}">📚 ${esc(a.name)} in the Pannithor wiki</a>`;
const k4FormName = (fid, b) => (k4All(fid).flatMap(u => u.opts || []).find(o => o.form && o.form.includes(b.id)) || {}).n || "";
const k4OrdWho = o => [o.who.length ? `${o.who.join(" or ")} only.` : "", o.inf ? "Infantry only." : "", o.no ? `Not for units with the ${o.no} Trait.` : "", o.min ? `Needs ${o.min} successful dice.` : ""].filter(Boolean).join(" ");
function k4OrdersHtml(fid) {
  const L = K4.orders[fid];
  return L && L.length ? `<h3 class="dz-h3">Command Orders</h3><div class="ff-wpwrap"><table class="dz-wp k4-ord"><thead><tr><th>Order</th><th>Needs</th><th>Effect</th></tr></thead><tbody>${L.map(o => `<tr><td><b>${esc(o.n)}</b></td><td>${o.tn}+</td><td>${k4OrdWho(o) ? `<i>${esc(k4OrdWho(o))}</i> ` : ""}${esc(o.t)}</td></tr>`).join("")}</tbody></table></div>` : "";
}
function k4FactionPage(fid) {
  const a = k4Army(fid), us = k4All(fid), ready = k4Ready(fid);
  return `<button class="dz-back" data-k4back>‹ Armies</button>
    <h2>${esc(a.name)}</h2>
    ${a.note ? `<p>${esc(a.note)}</p>` : ""}
    ${ready ? `<div class="dz-actions"><button class="dz-btn primary" data-k4new="${esc(fid)}">New army</button> ${k4WikiBtn(a)}</div>` : `${k4Soon}<div class="dz-actions">${k4WikiBtn(a)}</div>`}
    ${ready ? `<h3 class="dz-h3">My armies</h3>${k4ListCards(fid)}` : ""}
    ${us.length ? `<h3 class="dz-h3">${ready ? "Units" : "Units pictured in the mini rulebook"}</h3><div class="k4-gal">${us.map(b => `<figure>${k4Img(b)}<figcaption><b>${esc(b.name)}</b><span>${[esc(b.type), b.lim ? `[${b.lim}]` : "", b.page ? `book page ${b.page}` : "", b.soon ? "stats coming" : "", b.form ? esc(k4FormName(fid, b)) : ""].filter(Boolean).join(" · ")}</span>${b.stand ? `<span class="k4-stand">${esc(b.stand)}</span>` : ""}</figcaption></figure>`).join("")}</div>` : ""}
    ${k4OrdersHtml(fid)}`;
}

function k4Explain(sp) {
  const rows = [], miss = [];
  sp.forEach(x => {
    const mg = k4SpellOf(x);
    if (mg) { rows.push(`<p><b>${esc(x)}, spell:</b> ${mg.r ? mg.r + '". ' : ""}${esc(mg.t)}</p>`); return; }
    if (/: \d+"/.test(x)) return;
    const n = x.replace(/\s*\(.*$/, ""), hit = K4.gloss.find(g => g[0].replace(/\s*\(.*$/, "") === n), art = K4.artefacts.find(a => a.n === x);
    if (n === "Aura" && hit) { const q = /^Aura \((.+?)(?: - (.+))?\)$/.exec(x), r = q && q[1].replace(/\s*\(.*$/, ""), h2 = r && K4.gloss.find(g => g[0].replace(/\s*\(.*$/, "") === r); rows.push(`<p><b>${esc(x)}:</b> ${esc(hit[1])}${h2 ? ` <b>${esc(h2[0])}:</b> ${esc(h2[1])}` : ""}</p>`); }
    else if (hit) rows.push(`<p><b>${esc(hit[0])}:</b> ${esc(hit[1])}</p>`);
    else if (art) rows.push(`<p><b>${esc(art.n)}:</b> ${esc(art.t)}</p>`);
    else miss.push(n);
  });
  if (miss.length) rows.push(`<p class="k4-miss">Not explained in the rules the app has: ${esc(miss.join(", "))}.</p>`);
  return rows.length ? `<details class="kh-rules"><summary>Special rules explained</summary>${rows.join("")}</details>` : "";
}
const k4MiniHtml = b => `<div class="k4-mini">${k4Img(b)}<p><b>${esc(b.name)}</b> · ${esc([K4.sizes[b.rows[0].s], b.type].filter(Boolean).join(", "))}</p><div class="dz-stats">${K4_STATS.map(([k, n]) => `<div><b>${n}</b><span>${esc(b.rows[0][k])}</span></div>`).join("")}</div><p><b>Special:</b> ${esc(b.rules.join(", "))}</p><p><b>Traits:</b> ${esc(b.traits.join(", "))}</p></div>`;
const k4FormText = f => `One choice for the whole army [U]. ${f.c.name} leads it and is a Commander. The formation counts as one Core choice and its units need no slots of their own.${f.o.note ? " " + f.o.note : ""}`;
function k4FormHtml(l, f, add) {
  const why = add ? k4FormWhy(l, f) : "", host = k4FormHost(l, f);
  return `<article class="dz-unit kh-unit"><header><h4>${esc(f.o.n)} [U]</h4><span class="dz-pts">Formation · Core</span><span class="dz-pts">[${add ? f.c.rows[0].pts + f.o.p : f.o.p}]</span></header>
    <p>${esc(k4FormText(f))}</p>
    ${add ? `<p><b>Cost:</b> ${esc(f.c.name)} ${f.c.rows[0].pts} + formation ${f.o.p} = ${f.c.rows[0].pts + f.o.p} pts.${host && !k4FormIn(l, f) ? ` ${esc(f.c.name)} is already in this army, so adding it costs ${f.o.p} pts.` : ""}</p><button class="dz-btn primary" data-k4form="${esc(f.id)}"${why ? ` disabled title="${esc(why)}"` : ""}>Add formation</button>` : ""}
    ${(add ? [f.c] : []).concat(f.us).map(k4MiniHtml).join("")}
    ${k4Explain((add ? f.c.rules : []).concat(f.us.flatMap(b => b.rules)).filter((x, i, A) => A.indexOf(x) === i))}</article>`;
}
function k4FormRow(l, f) {
  const u = k4FormIn(l, f), idx = l.units.indexOf(u), k = f.id;
  return `<details class="dz-addunit" data-k4formrow="${esc(k)}"${k4OpenForms.has(l.id + k) ? " open" : ""}><summary class="prow">${k4Thumb(f.us[0])}<div class="nm"><b>${esc(f.o.n)}</b><span class="sub">${esc(f.us.map(b => b.name).join(" · "))}</span><span class="sub">Led by ${esc(f.c.name)}</span></div><span class="p">${f.o.p}</span><button class="ibtn danger" data-k4formrm="${idx}:${f.i}" title="Remove the formation, keep ${esc(f.c.name)}" aria-label="Remove ${esc(f.o.n)}">✕</button></summary><div class="dz-addbody">${k4FormHtml(l, f, false)}</div></details>`;
}
function k4UnitHtml(l, u, idx) {
  const p = k4Profile(l, u), b = p.b;
  const size = b.rows.length > 1 ? `<label class="kh-f"><b>Size</b> <select class="dz-input" data-k4size="${idx}">${b.rows.map(r => `<option value="${r.s}"${r.s === p.r.s ? " selected" : ""}>${k4SizeName(r)} (${k4CatName(r.cat)}), ${r.pts} pts</option>`).join("")}</select></label>` : "";
  const optRow = (o, i) => { const c = k4OptPts(o, p.r.s); return o.sz && !o.sz.includes(u.s) ? "" : `<label class="kh-opt"><input type="checkbox" data-k4opt="${idx}:${i}"${(u.o || []).includes(i) ? " checked" : ""}> <span>${esc(o.t)}</span> <b>${c ? `+${c}` : "free"}</b></label>`; };
  const pick = g => b.opts.map((o, i) => (o.g || "") === g ? optRow(o, i) : "").join(""), opts = pick(""), sps = pick("sp"), isG = b.warlord && k4General(l) === u;
  const gen = b.warlord ? `<div class="k4-gen"><label class="kh-opt"><input type="checkbox" data-k4gen="${idx}"${isG ? " checked" : ""}> <span><b>Army General</b></span></label>${b.gen ? `<p>${esc(b.gen.t)}</p>` : ""}</div>` : "";
  const libr = b.lib ? `<details class="kh-rules"${(u.lb || []).length ? " open" : ""}><summary>Arcane Library spells${p.lib.length ? ` (${p.lib.length})` : ""}</summary><p class="dz-note">Each spell may be taken once in the army.</p><div class="kh-opts">${k4Lib(l.faction).flatMap(([n, c]) => c.map(([d, pt]) => { const k = `${n}|${d}`, by = k4LibBy(l, u, n); return `<label class="kh-opt${by ? " off" : ""}"><input type="checkbox" data-k4lib="${idx}:${esc(k)}"${(u.lb || []).includes(k) ? " checked" : by ? " disabled" : ""}> <span>${esc(k4LibName(k))}</span> <b>+${pt}</b></label>`; })).join("")}</div></details>` : "";
  const form = p.form.length ? `<p class="dz-note">${esc(k4FormName(l.faction, p.form[0]))} stands under Formations in this army.</p>` : "";
  const art = `<label class="kh-f"><b>Magical artefact</b> <select class="dz-input" data-k4art="${idx}"><option value="">None</option>${[["Common", 0], ["Heroic", 1]].map(([t, h]) => { const L = K4.artefacts.filter(a => !!a.hero === !!h && (u.art === a.n || !k4ArtWhy(l, u, a))).sort((x, y) => x.p - y.p || x.n.localeCompare(y.n)); return L.length ? `<optgroup label="${t}">${L.map(a => `<option value="${esc(a.n)}"${u.art === a.n ? " selected" : ""}>${esc(a.n)} (+${a.p})</option>`).join("")}</optgroup>` : ""; }).join("")}</select></label>${p.art ? `<p class="dz-note">${esc(p.art.n)}: ${esc(p.art.t)}</p>` : ""}`;
  return `<article class="dz-unit kh-unit">${k4Img(b)}<header><h4>${esc(b.name)}</h4><span class="dz-pts">${esc(p.type)} · ${k4CatName(p.cat)}</span><span class="dz-pts">[${p.pts - k4FormPts(p)}]</span></header>
    ${size}
    <div class="dz-stats">${K4_STATS.map(([k, n]) => `<div><b>${n}</b><span>${esc(p.r[k])}</span></div>`).join("")}</div>
    ${p.sp.length ? `<p><b>Special:</b> ${esc(p.sp.join(", "))}</p>` : ""}
    ${p.tr.length ? `<p><b>Traits:</b> ${esc(p.tr.join(", "))}</p>` : ""}
    ${b.note ? `<p class="dz-note">${esc(b.note)}</p>` : ""}${b.stand ? `<p class="dz-note k4-stand">${esc(b.stand)}.</p>` : ""}
    ${gen}${opts ? `<div class="kh-opts">${opts}</div>` : ""}${sps ? `<p><b>Spells</b></p><div class="kh-opts">${sps}</div>` : ""}${libr}${form}${b.uniq || !K4.artefacts.some(a => !k4ArtWhy({faction: l.faction, units: [u]}, u, a)) ? "" : art}${k4Explain(p.sp)}</article>`;
}
function k4UnitRow(l, u, idx) {
  const p = k4Profile(l, u), b = p.b, sub = [k4SizeName(p.r), p.type].concat(k4Extras(p).filter(x => x !== p.r.size)).filter(Boolean).map(esc).join(" · ");
  return `<details class="dz-addunit" data-k4unit="${idx}"${k4OpenUnits.has(u) ? " open" : ""}><summary class="prow">${k4Thumb(b)}<div class="nm"><b>${esc(b.name)}${b.warlord && k4General(l) === u ? " ★" : ""}</b><span class="sub">${sub}</span></div><span class="p">${p.pts - k4FormPts(p)}</span>${dupBtn("k4dup", idx, b.name, k4Dup(l, u).why)}<button class="ibtn danger" data-k4rm="${idx}" title="Remove" aria-label="Remove ${esc(b.name)}">✕</button></summary><div class="dz-addbody">${k4UnitHtml(l, u, idx)}</div></details>`;
}
function k4AddUnitHtml(l, b) {
  return `<article class="dz-unit kh-unit">${k4Img(b)}<header><h4>${esc(b.name)}${b.lim ? ` [${b.lim}]` : ""}</h4><span class="dz-pts">${esc(b.type)}</span></header>
    <div class="ff-wpwrap"><table class="dz-wp kh-tbl"><thead><tr><th>Size</th>${K4_STATS.map(s => `<th>${s[1]}</th>`).join("")}<th>Pts</th><th></th></tr></thead><tbody>${b.rows.map(r => { const w = k4AddBlock(l, r); return `<tr><td>${k4SizeName(r) || "1"}<br><small>${k4CatName(r.cat)}</small></td>${K4_STATS.map(([k]) => `<td>${esc(r[k])}</td>`).join("")}<td>${r.pts}</td><td><button class="dz-btn small primary" data-k4add="${esc(b.id)}|${r.s}"${w ? ` disabled title="${esc(w)}"` : ""} aria-label="Add ${esc(b.name)} ${k4SizeName(r)}">Add</button></td></tr>`; }).join("")}</tbody></table></div>
    ${b.rules.length ? `<p><b>Special:</b> ${esc(b.rules.join(", "))}</p>` : ""}
    ${b.traits.length ? `<p><b>Traits:</b> ${esc(b.traits.join(", "))}</p>` : ""}
    ${b.gen ? `<p><b>As the General:</b> ${esc(b.gen.t)}</p>` : ""}${b.note ? `<p class="dz-note">${esc(b.note)}</p>` : ""}${b.stand ? `<p class="dz-note k4-stand">${esc(b.stand)}.</p>` : ""}
    ${b.opts.length ? `<p><b>Options:</b></p><ul>${b.opts.map(o => `<li>${esc(o.t)} (${typeof o.p === "object" ? Object.keys(o.p).map(k => `${K4.sizes[k]} +${o.p[k]}`).join(", ") + " pts" : o.p ? `+${o.p} pts` : "free"})</li>`).join("")}</ul>` : ""}${b.lib ? `<p class="dz-note">May buy spells from the Arcane Library.</p>` : ""}
    ${k4Explain(b.rules)}</article>`;
}
function k4ListPage(l) {
  const pts = k4Pts(l), lim = k4LimitOf(l), st = k4Status(l);
  const groups = K4_CATS.map(([g, name, v]) => {
    const rows = l.units.map((u, i) => [u, i]).filter(([u]) => { const p = k4Profile(l, u); return p && p.cat === g; });
    return rows.length ? `<div class="grp dz-grp"><i class="sw" style="background:var(${v})"></i>${name}</div>${rows.map(([u, i]) => k4UnitRow(l, u, i)).join("")}` : "";
  }).join("");
  const forms = k4FormList(l.faction).filter(f => k4FormIn(l, f)), fg = forms.length ? `<div class="grp dz-grp"><i class="sw" style="background:var(--fac)"></i>Formations</div>${forms.map(f => k4FormRow(l, f)).join("")}` : "";
  const empty = window.innerWidth <= 900 ? `No units yet.<br><br><button class="tbtn primary" data-k4goadd>Add units</button>` : "No units yet. Pick units from the Add Units list on the right.";
  return `<div class="panel"><div class="ph"><h2>Units</h2><span class="cpts">${pts} / ${lim} pts</span></div><div class="dz-body">
    <p class="dz-note">${esc(k4Army(l.faction).name)} · ${k4UnitN(l)} units</p>
    ${st.iss.map(x => `<p class="dz-note dz-over">${esc(x)}.</p>`).join("")}
    ${l.units.length ? groups + fg + `<p class="hint dz-pickhint">Tap a unit to show or hide its picture, stats, size and options.</p>` : `<p class="dz-note">${empty}</p>`}
    <div class="dz-actions"><button class="dz-btn danger" data-k4del="${esc(l.id)}">Delete army</button></div></div></div>`;
}
function k4AddHtml(l) {
  const cat = k4Units(l.faction).filter(b => !b.soon);
  const row = b => {
    const why = k4AddBlock(l, b.rows[0]);
    return `<details class="dz-addunit" data-k4base="${esc(b.id)}"${k4OpenAdd.has(b.id) ? " open" : ""}><summary class="prow${why ? " off" : ""}">${k4Thumb(b)}<div class="nm"><b>${esc(b.name)}${b.lim ? ` <small>[${k4LimOf(l, b)}]</small>` : ""}</b><span class="sub">${b.rows[0].s === "1" ? esc(b.type) : b.rows.map(k4SizeName).join(", ")}</span><span class="why">${esc(why)}</span></div><span class="p">${b.rows[0].pts}${b.rows.length > 1 ? "+" : ""}</span><button class="add" data-k4add="${esc(b.id)}|${b.rows[0].s}"${why ? ` disabled title="${esc(why)}"` : ` title="Add to army"`} aria-label="Add ${esc(b.name)}">+</button></summary><div class="dz-addbody">${k4OpenAdd.has(b.id) ? k4AddUnitHtml(l, b) : ""}</div></details>`;
  };
  const forms = k4FormList(l.faction), fRow = f => {
    const why = k4FormWhy(l, f), k = "form:" + f.id;
    return `<details class="dz-addunit" data-k4base="${esc(k)}"${k4OpenAdd.has(k) ? " open" : ""}><summary class="prow${why ? " off" : ""}">${k4Thumb(f.c)}<div class="nm"><b>${esc(f.o.n)} <small>[U]</small></b><span class="sub">${esc([f.c.name].concat(f.us.map(b => b.name)).join(", "))}</span><span class="why">${esc(why)}</span></div><span class="p">${k4FormCost(l, f)}</span><button class="add" data-k4form="${esc(f.id)}"${why ? ` disabled title="${esc(why)}"` : ` title="Add to army"`} aria-label="Add ${esc(f.o.n)}">+</button></summary><div class="dz-addbody">${k4OpenAdd.has(k) ? k4FormHtml(l, f, true) : ""}</div></details>`;
  };
  const main = b => b.rows.some(r => r.cat === "core") ? "core" : b.rows[0].cat;
  return (forms.length ? `<div class="grp dz-grp"><i class="sw" style="background:var(--fac)"></i>Formations</div>${forms.map(fRow).join("")}` : "") + K4_CATS.map(([g, n, v]) => { const bs = cat.filter(b => main(b) === g); return bs.length ? `<div class="grp dz-grp"><i class="sw" style="background:var(${v})"></i>${n}</div>${bs.map(row).join("")}` : ""; }).join("")
    + `<p class="hint dz-pickhint">Tap a unit to see every size. + adds the smallest size. ★ marks your General. [R] is one per 1,000 points or part of it, [U] once per army, [0] only when a General allows it.</p>`;
}
function k4SummaryHtml(l) {
  const c = k4Counts(l), st = k4Status(l), m = k4Caps(l, c), g = k4General(l), gb = k4GenB(l);
  const rows = [["Core", c.core, "2 or more"], ["Auxiliary", c.aux, `up to ${m.aux}`], ["Specialist", c.spec, `up to ${m.spec}`], ["Support", c.sup, `up to ${m.sup}`], ["Commanders", c.cmd, m.cmd > 1 ? `1 to ${m.cmd}` : "1"], ["of them Warlords", c.war, m.war ? `up to ${m.war}` : "none below 1,000 pts"]], fl = k4FormList(l.faction);
  if (fl.length) rows.push(["Formations", c.form, `${fl.map(f => f.o.n).join(", ")}: once, counts as 1 Core`]);
  return `<p class="dz-note">${esc(k4Army(l.faction).name)} · ${k4Pts(l)} / ${k4LimitOf(l)} pts · ${k4UnitN(l)} units · Unit Strength ${c.us}</p>
    ${st.iss.length ? st.iss.map(x => `<p class="dz-note dz-over">${esc(x)}.</p>`).join("") : `<p class="dz-note">${esc(st.txt)}.</p>`}
    <table class="dz-wp"><thead><tr><th>Army</th><th>In army</th><th>Allowed</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</tbody></table>
    ${g ? `<p class="dz-note" style="margin-top:10px"><b>General: ${esc(gb.name)}.</b> ${gb.gen ? esc(gb.gen.t) : ""}</p>` : ""}
    <p class="dz-note" style="margin-top:10px">Army structure of the Arrogance book (December 2026).</p>
    ${k4OrdersHtml(l.faction)}
    <div class="side-sec"><h3>Rules</h3><button class="tbtn" data-openrules="army building">📖 Army Building</button> <button class="tbtn" data-openrules="special rules">📖 Special Rules</button> <button class="tbtn" data-openrules="playing a game">📖 Playing a Game</button></div>`;
}
function k4BarHtml(l) {
  const pts = k4Pts(l), lim = k4LimitOf(l), left = lim - pts, st = k4Status(l);
  return `<div class="field"><label for="k4Limit">Points</label><select id="k4Limit">${K4_LIMITS.map(v => `<option value="${v}"${v === lim ? " selected" : ""}>${v}</option>`).join("")}</select></div>
    <div class="pts"><div class="ptsline"><span>${pts} / ${lim} pts</span><span class="left">${left >= 0 ? left + " to spend" : (-left) + " over"}</span></div>
    <div class="meter ${pts > lim ? "over" : ""}"><i style="width:${Math.min(100, pts / lim * 100)}%"></i></div></div>
    <div class="status ${st.cls}"><span class="dot"></span>${esc(st.txt)}</div>`;
}
function renderK4() {
  const n = k4Nav, l = k4CurList();
  if (l) l.units = l.units.filter(u => k4Base(l.faction, u.u));
  document.documentElement.style.setProperty("--fac", k4Color(l ? l.faction : n.fac));
  $("#app").classList.toggle("dz-nolist", !l);
  if (!l) tab = "list";
  $("#listName").disabled = !l;
  $("#listName").value = l ? l.name : "";
  $("#tabs [data-t=\"list\"]").innerHTML = l ? `Units<small>${k4Pts(l)} / ${k4LimitOf(l)}</small>` : "Units";
  $("#bar").innerHTML = l ? k4BarHtml(l) : "";
  $("#colAdd").innerHTML = l ? `<div class="panel picker"><div class="ph"><h2>Add Units</h2></div><div class="dz-body">${k4AddHtml(l)}</div></div>` : "";
  $("#colInfo").innerHTML = l ? `<div class="panel"><div class="ph"><h2>Summary</h2></div><div class="dz-body">${k4SummaryHtml(l)}</div></div>` : "";
  $("#colList").innerHTML = l ? k4ListPage(l) : `<div class="dz-wrap">${n.screen === "faction" ? k4FactionPage(n.fac) : k4Home()}</div>`;
  document.querySelectorAll(".col[data-tab]").forEach(c => c.classList.toggle("on", c.dataset.tab === tab));
  document.querySelectorAll("#tabs button[data-t]").forEach(b => b.classList.toggle("on", b.dataset.t === tab));
}
function k4Touch(l) { l.updated = Date.now(); k4SaveLists(); renderK4(); }
function k4Create(fid) {
  const l = {id: uidGen(), name: `${k4Army(fid).name} Army`, faction: fid, limit: K4_LIMIT, units: [], updated: Date.now()};
  k4Lists.unshift(l); k4SaveLists();
  return l;
}
function k4NewDialog() {
  const facs = K4_ARMIES.filter(a => k4Ready(a.id)).map(a => `<button class="facbtn" style="--c:${k4Color(a.id)}" data-f="${esc(a.id)}"><b>${esc(a.name)}</b><small>${k4Units(a.id).length} units</small></button>`).join("");
  return modal("New Kings of War army", `<div class="dz-wrap"><h3 class="dz-h3">Choose an army</h3><div class="facgrid">${facs}</div><p class="hint">The other armies open when their units are added.</p></div>`, o => {
    o.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { const l = k4Create(b.dataset.f); o.remove(); k4Go(k4ListNav(l)); });
  });
}
function k4OpenLists() {
  const rows = k4Lists.map(l => `<div class="lrow"><div class="nm" data-open="${esc(l.id)}"><b>${esc(l.name)}</b><small>${esc(k4Army(l.faction).name)} · ${k4Pts(l)} / ${k4LimitOf(l)} pts</small></div></div>`).join("");
  return modal("Kings of War Armies", `<button class="tbtn primary" data-new style="margin-bottom:12px">+ New army</button>${rows || `<p class="hint">No saved armies yet.</p>`}<p class="hint">Armies are saved in this browser automatically.</p>`, o => {
    o.querySelector("[data-new]").onclick = () => { o.remove(); k4NewDialog(); };
    o.querySelectorAll("[data-open]").forEach(b => b.onclick = () => { const l = k4Find(b.dataset.open); o.remove(); if (l) k4Go(k4ListNav(l)); });
  });
}
function k4ShareText(l) {
  const lines = [`${l.name} (${k4Army(l.faction).name}, Kings of War)`, `${k4Pts(l)} / ${k4LimitOf(l)} pts`];
  K4_CATS.forEach(([g, n]) => l.units.forEach(u => {
    const p = k4Profile(l, u);
    if (!p || p.cat !== g) return;
    const ex = k4Extras(p);
    lines.push(`- ${n}: ${p.b.name}${k4SizeName(p.r) ? ", " + k4SizeName(p.r) : ""} ${p.pts - k4FormPts(p)} pts${ex.length ? ` (${ex.join("; ")})` : ""}`);
  }));
  k4FormList(l.faction).filter(f => k4FormIn(l, f)).forEach(f => lines.push(`- Formation: ${f.o.n} ${f.o.p} pts (${f.us.map(b => b.name).join("; ")})`));
  return lines.join("\n");
}
function k4HeaderExport() { const l = k4CurList(); if (l) dzExport(l); else toast("Open an army, then press Export"); }
function k4HeaderShare() {
  const l = k4CurList();
  if (!l) { toast("Open an army, then press Share"); return; }
  navigator.clipboard.writeText(k4ShareText(l)).then(() => toast("Army text copied"), () => toast("Could not copy the army"));
}
function k4PrintHtml(l) {
  const body = K4_CATS.map(([g, name]) => {
    const us = l.units.map(u => k4Profile(l, u)).filter(p => p && p.cat === g);
    return us.length ? `<h2>${name}</h2>${us.map(p => `<div class="pu"><div class="t"><b>${esc(p.b.name)}</b><span>${esc([k4SizeName(p.r), p.type].filter(Boolean).join(" · "))}</span><em>${p.pts - k4FormPts(p)} pts</em></div><table><tr>${K4_STATS.map(s => `<th>${s[1]}</th>`).join("")}</tr><tr>${K4_STATS.map(([k]) => `<td>${esc(p.r[k])}</td>`).join("")}</tr></table>${p.sp.length ? `<div class="kw">${esc(p.sp.join(", "))}</div>` : ""}${p.tr.length ? `<div class="kw">Traits: ${esc(p.tr.join(", "))}</div>` : ""}${p.b.warlord && l.units[0] && k4GenB(l) === p.b && p.sp.includes("Command Specialist") ? `<div class="ex">General. ${p.b.gen ? esc(p.b.gen.t) : ""}</div>` : ""}${k4Extras(p).length ? `<div class="ex">${esc(k4Extras(p).join("; "))}</div>` : ""}</div>`).join("")}` : "";
  }).join("");
  const fm = k4FormList(l.faction).filter(f => k4FormIn(l, f)).map(f => `<div class="pu"><div class="t"><b>${esc(f.o.n)}</b><span>Led by ${esc(f.c.name)} · counts as one Core choice</span><em>${f.o.p} pts</em></div>${f.o.note ? `<div class="ex">${esc(f.o.note)}</div>` : ""}</div>${f.us.map(b => `<div class="pu"><div class="t"><b>${esc(b.name)}</b><span>${esc([K4.sizes[b.rows[0].s], b.type].filter(Boolean).join(" · "))}</span></div><table><tr>${K4_STATS.map(s => `<th>${s[1]}</th>`).join("")}</tr><tr>${K4_STATS.map(([k]) => `<td>${esc(b.rows[0][k])}</td>`).join("")}</tr></table><div class="kw">${esc(b.rules.join(", "))}</div><div class="kw">Traits: ${esc(b.traits.join(", "))}</div></div>`).join("")}`).join("");
  const od = (K4.orders[l.faction] || []).map(o => `<div class="kw"><b>${esc(o.n)} ${o.tn}+</b> ${esc(k4OrdWho(o))} ${esc(o.t)}</div>`).join("");
  return khPrintShell(l.name, `${k4Army(l.faction).name} · ${verName("k4")}`, `${k4Pts(l)} / ${k4LimitOf(l)} pts · ${k4UnitN(l)} units`, body + (fm ? `<h2>Formations</h2>${fm}` : "") + (od ? `<h2>Command Orders</h2>${od}` : ""), "Kings of War Army Builder");
}
function k4HeaderPrint() {
  const l = k4CurList();
  if (!l) { toast("Open an army, then press Print"); return; }
  const w = window.open("", "_blank");
  if (!w) { toast("Allow pop-ups to print the army"); return; }
  w.document.write(k4PrintHtml(l));
  w.document.close();
  setTimeout(() => { w.focus(); w.print(); }, 300);
}

function k4Click(e) {
  const hit = k => e.target.closest(`[${k}]`), l = k4CurList();
  let x;
  if (hit("data-openrules")) return;
  if ((x = hit("data-k4fac"))) return k4Go(k4FacNav(x.dataset.k4fac));
  if (hit("data-k4back")) return k4Go(k4HomeNav());
  if ((x = hit("data-k4new"))) return k4Go(k4ListNav(k4Create(x.dataset.k4new)));
  if ((x = hit("data-k4list"))) { const f = k4Find(x.dataset.k4list); if (f) return k4Go(k4ListNav(f)); }
  if ((x = hit("data-k4add"))) {
    e.preventDefault();
    if (!l) return;
    const [id, s] = x.dataset.k4add.split("|"), b = k4Base(l.faction, id);
    if (!b) return;
    const why = k4AddBlock(l, k4Row(b, s));
    if (why) { toast(why); return; }
    l.units.push({u: id, s, o: [], art: ""}); k4Touch(l); toast(`${b.name} added`);
    return;
  }
  if ((x = hit("data-k4form"))) {
    e.preventDefault();
    const f = l && k4FormList(l.faction).find(q => q.id === x.dataset.k4form);
    if (!f) return;
    const why = k4FormWhy(l, f), h = k4FormHost(l, f);
    if (why) { toast(why); return; }
    if (h) h.o = (h.o || []).concat(f.i); else l.units.push({u: f.c.id, s: f.c.rows[0].s, o: [f.i], art: ""});
    k4Touch(l); toast(h ? `${f.o.n} added to ${f.c.name}` : `${f.o.n} added with ${f.c.name}`);
    return;
  }
  if ((x = hit("data-k4formrm"))) {
    e.preventDefault();
    const [i, o] = x.dataset.k4formrm.split(":").map(Number), u = l && l.units[i];
    if (u) { u.o = (u.o || []).filter(y => y !== o); k4Touch(l); toast(`${k4Base(l.faction, u.u).opts[o].n} removed, ${k4Base(l.faction, u.u).name} stays`); }
    return;
  }
  if ((x = hit("data-k4dup"))) {
    e.preventDefault();
    const i = +x.dataset.k4dup, u = l && l.units[i];
    if (!u) return;
    const d = k4Dup(l, u), n = k4Base(l.faction, u.u).name, was = k4Issues(l);
    if (d.why) { dupNo(n, d.why); return; }
    l.units.splice(i + 1, 0, d.c); k4Touch(l); dupOk(n, d.lost, dupNew(was, k4Issues(l)));
    return;
  }
  if ((x = hit("data-k4rm"))) { e.preventDefault(); if (l) { const u = l.units[+x.dataset.k4rm], p = u && k4Profile(l, u); l.units.splice(+x.dataset.k4rm, 1); k4Touch(l); if (p && p.form.length) toast(`${p.b.name} removed, and ${k4FormName(l.faction, p.form[0])} with them`); } return; }
  if (hit("data-k4goadd")) { tab = "add"; renderK4(); window.scrollTo(0, 0); return; }
  if ((x = hit("data-k4del"))) {
    if (!confirm("Delete this army?")) return;
    k4Lists = k4Lists.filter(q => q.id !== x.dataset.k4del); k4SaveLists();
    return k4Go(k4HomeNav());
  }
}
function k4Change(l, u, fn) {
  const old = JSON.stringify(u), was = k4Pts(l);
  fn(u);
  const now = k4Pts(l);
  if (now > k4LimitOf(l) && now > was) { Object.assign(u, JSON.parse(old)); toast(`Over the ${k4LimitOf(l)} point limit`); }
  k4Touch(l);
}
$("#bar").addEventListener("change", e => {
  if (e.target.id !== "k4Limit") return;
  const l = k4CurList();
  if (l) { l.limit = +e.target.value; k4Touch(l); }
});
document.querySelector("main").addEventListener("change", e => {
  if (game !== "k4") return;
  const l = k4CurList(), t = e.target;
  if (!l) return;
  if (t.matches("[data-k4size]")) { const u = l.units[+t.dataset.k4size]; if (u) k4Change(l, u, x => { x.s = t.value; }); return; }
  if (t.matches("[data-k4art]")) { const u = l.units[+t.dataset.k4art]; if (u) k4Change(l, u, x => { x.art = t.value; }); return; }
  if (t.matches("[data-k4gen]")) { const u = l.units[+t.dataset.k4gen]; l.units.forEach(x => { delete x.gen; }); if (u && t.checked) u.gen = 1; k4Touch(l); return; }
  if (t.matches("[data-k4lib]")) {
    const i = t.dataset.k4lib.indexOf(":"), k = t.dataset.k4lib.slice(i + 1), u = l.units[+t.dataset.k4lib.slice(0, i)], n = k.split("|")[0] + "|";
    if (u) k4Change(l, u, x => { x.lb = (x.lb || []).filter(y => !y.startsWith(n)).concat(t.checked ? [k] : []); });
    return;
  }
  if (t.matches("[data-k4opt]")) {
    const [i, o] = t.dataset.k4opt.split(":").map(Number), u = l.units[i];
    if (u) k4Change(l, u, x => { const b = k4Base(l.faction, x.u), ex = b.opts[o].ex; x.o = (x.o || []).filter(y => y !== o && !(ex && b.opts[y] && b.opts[y].ex === ex)).concat(t.checked ? [o] : []); });
  }
});
document.querySelector("main").addEventListener("toggle", e => {
  const d = e.target;
  if (!d.matches) return;
  if (d.matches("details[data-k4unit]")) {
    const l = k4CurList(), u = l && l.units[+d.dataset.k4unit];
    if (u) k4OpenUnits[d.open ? "add" : "delete"](u);
  } else if (d.matches(".dz-addunit[data-k4base]")) {
    if (!d.open) { k4OpenAdd.delete(d.dataset.k4base); return; }
    k4OpenAdd.add(d.dataset.k4base);
    const body = d.querySelector(".dz-addbody"), l = k4CurList();
    if (!body.innerHTML && l) { const k = d.dataset.k4base, f = k.startsWith("form:") && k4FormList(l.faction).find(q => q.id === k.slice(5)); body.innerHTML = f ? k4FormHtml(l, f, true) : k4AddUnitHtml(l, k4Base(l.faction, k)); }
  } else if (d.matches("details[data-k4formrow]")) {
    const l = k4CurList();
    if (l) k4OpenForms[d.open ? "add" : "delete"](l.id + d.dataset.k4formrow);
  }
}, true);
