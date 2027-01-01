const K4 = __K4DATA__;
const K4_ARMIES = K4.armies;
const k4Army = id => K4_ARMIES.find(a => a.id === id) || K4_ARMIES[0];
const k4Units = id => K4.units[id] || [];
const k4Ready = id => k4Units(id).some(b => !b.soon);
const k4Color = id => { const i = K4_ARMIES.findIndex(a => a.id === id); return i < 1 ? "#e0a63a" : `hsl(${(i * 47 + 8) % 360} 52% 63%)`; };
const K4_CATS = [["core", "Core", "--troop"], ["aux", "Auxiliary", "--spec"], ["spec", "Specialist", "--trans"], ["sup", "Support", "--sup"], ["cmd", "Commanders", "--hq"]];
const k4CatName = k => (K4_CATS.find(c => c[0] === k) || K4_CATS[0])[1];
const K4_STATS = [["sp", "Sp"], ["me", "Me"], ["sh", "Sh"], ["de", "De"], ["att", "Att"], ["ne", "Ne"]];
const K4_LIMIT = 1000;
const K4_LIMITS = [500, 750, 1000, 1250, 1500, 1750, 2000, 2250, 2500, 3000];
const K4_LS = "ewp_k4_lists_v1";
const K4_CUR = "ewp_k4_current_v1";
const k4OpenAdd = new Set();
const k4OpenUnits = new WeakSet();
let k4Lists = [];
try { k4Lists = JSON.parse(store(true, K4_LS) || "[]"); } catch (e) { k4Lists = []; }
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

const k4Base = (fid, id) => k4Units(fid).find(b => b.id === id && !b.soon) || null;
const k4Row = (b, s) => b.rows.find(r => r.s === s) || b.rows[0];
const k4SizeName = r => K4.sizes[r.s] || "";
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
const k4Plus = (v, n) => /^\d+/.test(v) ? `${parseInt(v) + n}+` : v;
const k4SpellOf = x => K4.spells.find(s => x === s.n || x.startsWith(s.n + " (")) || null;
function k4AddSpell(sp, [n, base, inc]) {
  const i = sp.findIndex(x => x.startsWith(n + " ("));
  if (i < 0) { sp.push(`${n} (${base})`); return; }
  sp[i] = `${n} (${parseInt(sp[i].slice(n.length + 2)) + inc})`;
}
function k4ArtWhy(l, u, a) {
  const b = k4Base(l.faction, u.u), t = b.type, hero = /^Hero/.test(t), x = t.replace(/^Hero\//, ""), ind = b.rules.includes("Individual");
  if (b.uniq) return "unique units cannot carry artefacts";
  if (!hero && /^(Mon|War Eng)/i.test(t)) return "this unit type cannot carry artefacts";
  if (a.hero && !hero) return "Heroes only";
  if (a.only === "i" && !/^(Inf|Heavy)/i.test(x)) return "Infantry only";
  if (a.only === "ic" && !/^(Inf|Heavy|Cav)/i.test(x)) return "Infantry and Cavalry only";
  if ((a.only === "ni" || a.only === "nif") && ind) return "not for Individuals";
  if (a.only === "nif" && b.rules.includes("Fly")) return "not for units with Fly";
  return l.units.some(q => q !== u && q.art === a.n) ? "already in this army" : "";
}
function k4Profile(l, u) {
  const b = k4Base(l.faction, u.u);
  if (!b) return null;
  const r = Object.assign({}, k4Row(b, u.s)), sp = b.rules.slice(), on = (u.o || []).map(i => b.opts[i]).filter(Boolean);
  const art = K4.artefacts.find(a => a.n === u.art) || null;
  let type = b.type, pts = r.pts;
  on.concat(art || []).forEach(o => {
    const fx = o.fx || {};
    pts += k4OptPts(o, r.s);
    (fx.drop || []).forEach(x => { const i = sp.indexOf(x); if (i >= 0) sp.splice(i, 1); });
    (fx.add || []).forEach(x => k4AddRule(sp, x));
    ["me", "sh", "de", "att", "ne"].forEach(k => { if (fx[k]) r[k] = fx[k]; });
    if (fx.sp) r.sp += fx.sp;
    if (fx.nep) r.ne = k4Plus(r.ne, fx.nep);
    if (fx.dep) r.de = `${Math.max(2, parseInt(r.de) + fx.dep)}+`;
    if (fx.spell) k4AddSpell(sp, fx.spell);
    if (fx.type) type = fx.type;
  });
  return {b, r, sp, type, pts, on, art, cat: r.cat};
}
const k4Pts = l => l.units.reduce((a, u) => { const p = k4Profile(l, u); return a + (p ? p.pts : 0); }, 0);
const k4Extras = p => p.on.map(o => o.n || o.t).concat(p.art ? [p.art.n] : []);

function k4Counts(l) {
  const c = {core: 0, aux: 0, spec: 0, sup: 0, cmd: 0, war: 0};
  l.units.forEach(u => { const p = k4Profile(l, u); if (p) { c[p.cat]++; if (p.b.warlord) c.war++; } });
  return c;
}
function k4Unlock(core, spec, n) {
  let st = {"0,0": 0};
  for (let i = 0; i < n; i++) {
    const nx = {}, lo = i < n - 1 ? 4 : 2;
    Object.keys(st).forEach(k => {
      const [a, b] = k.split(",").map(Number);
      for (let c = lo; a + c <= core; c++) for (let s = 0; s <= Math.min(4, c, spec - b); s++) {
        const q = `${a + c},${b + s}`, v = st[k] + Math.min(4, Math.floor((c + s) / 2));
        if (nx[q] === undefined || nx[q] < v) nx[q] = v;
      }
    });
    st = nx;
  }
  const v = st[`${core},${spec}`];
  return v === undefined ? -1 : v;
}
const k4MaxBat = c => c.core < 2 ? 0 : 1 + Math.floor((c.core - 2) / 4);
function k4Battalions(c) {
  for (let n = 1; n <= k4MaxBat(c); n++) {
    const cap = k4Unlock(c.core, c.spec, n);
    if (cap >= 0 && c.aux <= c.core && c.sup <= cap && c.cmd >= n && c.cmd <= cap && c.war <= n) return {n, cap};
  }
  return null;
}
function k4Issues(l) {
  const out = [], c = k4Counts(l), pts = k4Pts(l), lim = k4LimitOf(l);
  if (pts > lim) out.push(`${pts - lim} points over the limit`);
  l.units.forEach((u, i) => { const a = K4.artefacts.find(x => x.n === u.art), w = a && (l.units.findIndex(q => q.art === u.art) < i ? "only one per army" : k4ArtWhy({faction: l.faction, units: [u]}, u, a)); if (w) out.push(`${k4Base(l.faction, u.u).name} with ${a.n}: ${w}`); });
  if (!l.units.length || k4Battalions(c)) return out;
  const n0 = out.length;
  if (c.core < 2) out.push(`A Battalion needs 2 Core units, this army has ${c.core}`);
  if (!c.cmd) out.push("A Battalion needs a Commander");
  if (c.aux > c.core) out.push(`${c.aux} Auxiliary units, but only 1 per Core unit (${c.core})`);
  if (c.spec > Math.min(c.core, 4 * Math.max(1, k4MaxBat(c)))) out.push("Too many Specialist units: 1 per Core unit, at most 4 per Battalion");
  const cap = Math.max(0, ...[...Array(k4MaxBat(c))].map((_, i) => k4Unlock(c.core, c.spec, i + 1)));
  if (c.core >= 2 && c.sup > cap) out.push(`${c.sup} Support units, but ${cap} unlocked: 1 per 2 Core or Specialist units, at most 4 per Battalion`);
  if (c.core >= 2 && c.cmd > cap) out.push(`${c.cmd} Commanders, but ${cap} unlocked: 1 per 2 Core or Specialist units, at most 4 per Battalion`);
  if (c.war > Math.max(1, k4MaxBat(c))) out.push("Only one Warlord per Battalion");
  if (out.length === n0) out.push("The units do not fit into legal Battalions");
  return out;
}
function k4Status(l) {
  const iss = k4Issues(l);
  if (iss.length) return {cls: "bad", txt: iss.length > 1 ? `${iss.length} things to fix` : iss[0], iss};
  return l.units.length ? {cls: "ok", txt: "Valid army", iss} : {cls: "warn", txt: "No units yet", iss};
}
const k4AddBlock = (l, r) => k4Pts(l) + r.pts > k4LimitOf(l) ? `Over the ${k4LimitOf(l)} point limit` : "";

function k4ListCards(fid) {
  const ls = k4Lists.filter(l => fid === null || l.faction === fid);
  if (!ls.length) return `<p class="dz-note">No saved armies yet.</p>`;
  return `<div class="dz-grid">${ls.map(l => `<button class="dz-card dz-fac" style="--c:${k4Color(l.faction)}" data-k4list="${esc(l.id)}"><b>${esc(l.name)}</b><span>${esc(k4Army(l.faction).name)}</span><span>${k4Pts(l)} / ${k4LimitOf(l)} pts</span></button>`).join("")}</div>`;
}
const k4Soon = `<p class="k4-soon"><b>Units are coming.</b> The rules are in, but the army lists are not. The units go in when their stats are available.</p>`;
function k4Home() {
  return `<h2>${verName("k4")} army builder</h2>
    <img class="kh-banner k4-banner" src="images/kow4/cover-battle.webp" alt="Two armies fighting on a beach" onerror="this.remove()">
    <p class="dz-note">4th edition, with FAQ v1.2, all special rules, spells and artefacts.</p>
    ${k4Soon}
    <div class="dz-actions"><button class="dz-btn primary" data-k4new="samples">Try it with the sample units</button> <button class="dz-btn" data-openrules="getting started">📖 Rules</button> <button class="dz-btn" data-openrules="army building">📖 Army Building</button> <a class="dz-btn" href="pannithor.html#kings-of-war">📚 Lore in the Pannithor wiki</a></div>
    <h3 class="dz-h3">My armies</h3>${k4ListCards(null)}
    <h3 class="dz-h3">Armies</h3>
    <div class="dz-grid">${K4_ARMIES.map(a => `<button class="dz-card dz-fac" style="--c:${k4Color(a.id)}" data-k4fac="${esc(a.id)}"><b>${esc(a.name)}</b><span>${k4Ready(a.id) ? `${k4Units(a.id).length} units` : "Units coming"}</span></button>`).join("")}</div>`;
}
const k4Img = b => k4Pic(b) ? `<div class="uimg"><img src="${esc(k4Pic(b))}" alt="${esc(b.name)} miniatures" loading="lazy" onerror="this.parentNode.remove()"></div>` : "";
const k4Thumb = b => k4Pic(b) ? `<img class="thumb" src="${esc(k4Pic(b))}" alt="" loading="lazy" onerror="this.outerHTML='<span class=&quot;thumb none&quot;></span>'">` : `<span class="thumb none"></span>`;
const K4_WIKI = {samples: "kings-of-war"};
const k4WikiBtn = a => `<a class="dz-btn" href="pannithor.html#${esc(K4_WIKI[a.id] || a.id)}">📚 ${a.id === "samples" ? "Lore" : esc(a.name)} in the Pannithor wiki</a>`;
function k4FactionPage(fid) {
  const a = k4Army(fid), us = k4Units(fid), ready = k4Ready(fid);
  return `<button class="dz-back" data-k4back>‹ Armies</button>
    <h2>${esc(a.name)}</h2>
    ${a.note ? `<p>${esc(a.note)}</p>` : ""}
    ${ready ? `<div class="dz-actions"><button class="dz-btn primary" data-k4new="${esc(fid)}">New army</button> ${k4WikiBtn(a)}</div>` : `${k4Soon}<div class="dz-actions">${k4WikiBtn(a)}</div>`}
    ${us.length ? `<h3 class="dz-h3">${ready ? "Units" : "Units pictured in the mini rulebook"}</h3><div class="k4-gal">${us.map(b => `<figure>${k4Img(b)}<figcaption><b>${esc(b.name)}</b><span>${esc(b.type)} · book page ${b.page}${b.soon ? " · stats coming" : ""}</span></figcaption></figure>`).join("")}</div>` : ""}
    ${ready ? `<h3 class="dz-h3">My armies</h3>${k4ListCards(fid)}` : ""}`;
}

function k4Explain(sp) {
  const rows = [], miss = [];
  sp.forEach(x => {
    const mg = k4SpellOf(x);
    if (mg) { rows.push(`<p><b>${esc(x)}, spell:</b> ${mg.r ? mg.r + '". ' : ""}${esc(mg.t)}</p>`); return; }
    if (/: \d+"/.test(x)) return;
    const n = x.replace(/\s*\(.*$/, ""), hit = K4.gloss.find(g => g[0].replace(/\s*\(.*$/, "") === n), art = K4.artefacts.find(a => a.n === x);
    if (hit) rows.push(`<p><b>${esc(hit[0])}:</b> ${esc(hit[1])}</p>`);
    else if (art) rows.push(`<p><b>${esc(art.n)}:</b> ${esc(art.t)}</p>`);
    else miss.push(n);
  });
  if (miss.length) rows.push(`<p class="k4-miss">Not explained in the rules the app has: ${esc(miss.join(", "))}.</p>`);
  return rows.length ? `<details class="kh-rules"><summary>Special rules explained</summary>${rows.join("")}</details>` : "";
}
function k4UnitHtml(l, u, idx) {
  const p = k4Profile(l, u), b = p.b;
  const size = b.rows.length > 1 ? `<label class="kh-f"><b>Size</b> <select class="dz-input" data-k4size="${idx}">${b.rows.map(r => `<option value="${r.s}"${r.s === p.r.s ? " selected" : ""}>${k4SizeName(r)} (${k4CatName(r.cat)}), ${r.pts} pts</option>`).join("")}</select></label>` : "";
  const opts = b.opts.map((o, i) => { const c = k4OptPts(o, p.r.s); return `<label class="kh-opt"><input type="checkbox" data-k4opt="${idx}:${i}"${(u.o || []).includes(i) ? " checked" : ""}> <span>${esc(o.t)}</span> <b>${c ? `+${c}` : "free"}</b></label>`; }).join("");
  const art = `<label class="kh-f"><b>Magical artefact</b> <select class="dz-input" data-k4art="${idx}"><option value="">None</option>${[["Common", 0], ["Heroic", 1]].map(([t, h]) => { const L = K4.artefacts.filter(a => !!a.hero === !!h && (u.art === a.n || !k4ArtWhy(l, u, a))).sort((x, y) => x.p - y.p || x.n.localeCompare(y.n)); return L.length ? `<optgroup label="${t}">${L.map(a => `<option value="${esc(a.n)}"${u.art === a.n ? " selected" : ""}>${esc(a.n)} (+${a.p})</option>`).join("")}</optgroup>` : ""; }).join("")}</select></label>${p.art ? `<p class="dz-note">${esc(p.art.n)}: ${esc(p.art.t)}</p>` : ""}`;
  return `<article class="dz-unit kh-unit">${k4Img(b)}<header><h4>${esc(b.name)}</h4><span class="dz-pts">${esc(p.type)} · ${k4CatName(p.cat)}</span><span class="dz-pts">[${p.pts}]</span></header>
    ${size}
    <div class="dz-stats kh-stats">${K4_STATS.map(([k, n]) => `<div><b>${n}</b><span>${esc(p.r[k])}</span></div>`).join("")}</div>
    ${p.sp.length ? `<p><b>Special:</b> ${esc(p.sp.join(", "))}</p>` : ""}
    ${b.traits.length ? `<p><b>Traits:</b> ${esc(b.traits.join(", "))}</p>` : ""}
    ${opts ? `<div class="kh-opts">${opts}</div>` : ""}${art}${k4Explain(p.sp)}</article>`;
}
function k4UnitRow(l, u, idx) {
  const p = k4Profile(l, u), b = p.b, sub = [k4SizeName(p.r), p.type].concat(k4Extras(p)).filter(Boolean).map(esc).join(" · ");
  return `<details class="dz-addunit" data-k4unit="${idx}"${k4OpenUnits.has(u) ? " open" : ""}><summary class="prow">${k4Thumb(b)}<div class="nm"><b>${esc(b.name)}</b><span class="sub">${sub}</span></div><span class="p">${p.pts}</span><button class="ibtn danger" data-k4rm="${idx}" title="Remove" aria-label="Remove ${esc(b.name)}">✕</button></summary><div class="dz-addbody">${k4UnitHtml(l, u, idx)}</div></details>`;
}
function k4AddUnitHtml(l, b) {
  return `<article class="dz-unit kh-unit">${k4Img(b)}<header><h4>${esc(b.name)}</h4><span class="dz-pts">${esc(b.type)}</span></header>
    <div class="ff-wpwrap"><table class="dz-wp kh-tbl"><thead><tr><th>Size</th>${K4_STATS.map(s => `<th>${s[1]}</th>`).join("")}<th>Pts</th><th></th></tr></thead><tbody>${b.rows.map(r => { const w = k4AddBlock(l, r); return `<tr><td>${k4SizeName(r) || "1"}<br><small>${k4CatName(r.cat)}</small></td>${K4_STATS.map(([k]) => `<td>${esc(r[k])}</td>`).join("")}<td>${r.pts}</td><td><button class="dz-btn small primary" data-k4add="${esc(b.id)}|${r.s}"${w ? ` disabled title="${esc(w)}"` : ""} aria-label="Add ${esc(b.name)} ${k4SizeName(r)}">Add</button></td></tr>`; }).join("")}</tbody></table></div>
    ${b.rules.length ? `<p><b>Special:</b> ${esc(b.rules.join(", "))}</p>` : ""}
    ${b.traits.length ? `<p><b>Traits:</b> ${esc(b.traits.join(", "))}</p>` : ""}
    ${b.opts.length ? `<p><b>Options:</b></p><ul>${b.opts.map(o => `<li>${esc(o.t)} (${typeof o.p === "object" ? Object.keys(o.p).map(k => `${K4.sizes[k]} +${o.p[k]}`).join(", ") + " pts" : o.p ? `+${o.p} pts` : "free"})</li>`).join("")}</ul>` : ""}
    ${k4Explain(b.rules)}</article>`;
}
function k4ListPage(l) {
  const pts = k4Pts(l), lim = k4LimitOf(l), st = k4Status(l);
  const groups = K4_CATS.map(([g, name, v]) => {
    const rows = l.units.map((u, i) => [u, i]).filter(([u]) => { const p = k4Profile(l, u); return p && p.cat === g; });
    return rows.length ? `<div class="grp dz-grp"><i class="sw" style="background:var(${v})"></i>${name}</div>${rows.map(([u, i]) => k4UnitRow(l, u, i)).join("")}` : "";
  }).join("");
  const empty = window.innerWidth <= 900 ? `No units yet.<br><br><button class="tbtn primary" data-k4goadd>Add units</button>` : "No units yet. Pick units from the Add Units list on the right.";
  return `<div class="panel"><div class="ph"><h2>Units</h2><span class="cpts">${pts} / ${lim} pts</span></div><div class="dz-body">
    <p class="dz-note">${esc(k4Army(l.faction).name)} · ${l.units.length} units</p>
    ${st.iss.map(x => `<p class="dz-note dz-over">${esc(x)}.</p>`).join("")}
    ${l.units.length ? groups + `<p class="hint dz-pickhint">Tap a unit to show or hide its picture, stats, size and options.</p>` : `<p class="dz-note">${empty}</p>`}
    <div class="dz-actions"><button class="dz-btn danger" data-k4del="${esc(l.id)}">Delete army</button></div></div></div>`;
}
function k4AddHtml(l) {
  const cat = k4Units(l.faction).filter(b => !b.soon);
  const row = b => {
    const why = k4AddBlock(l, b.rows[0]);
    return `<details class="dz-addunit" data-k4base="${esc(b.id)}"${k4OpenAdd.has(b.id) ? " open" : ""}><summary class="prow${why ? " off" : ""}">${k4Thumb(b)}<div class="nm"><b>${esc(b.name)}</b><span class="sub">${b.rows[0].s === "1" ? esc(b.type) : b.rows.map(k4SizeName).join(", ")}</span><span class="why">${esc(why)}</span></div><span class="p">${b.rows[0].pts}${b.rows.length > 1 ? "+" : ""}</span><button class="add" data-k4add="${esc(b.id)}|${b.rows[0].s}"${why ? ` disabled title="${esc(why)}"` : ` title="Add to army"`} aria-label="Add ${esc(b.name)}">+</button></summary><div class="dz-addbody">${k4OpenAdd.has(b.id) ? k4AddUnitHtml(l, b) : ""}</div></details>`;
  };
  const main = b => b.rows.some(r => r.cat === "core") ? "core" : b.rows[0].cat;
  return K4_CATS.map(([g, n, v]) => { const bs = cat.filter(b => main(b) === g); return bs.length ? `<div class="grp dz-grp"><i class="sw" style="background:var(${v})"></i>${n}</div>${bs.map(row).join("")}` : ""; }).join("")
    + `<p class="hint dz-pickhint">Tap a unit to see every size. + adds the smallest size. More units come with the army lists.</p>`;
}
function k4SummaryHtml(l) {
  const c = k4Counts(l), st = k4Status(l), bt = k4Battalions(c);
  const cap = c.core < 2 ? 0 : Math.max(...[...Array(k4MaxBat(c))].map((_, i) => k4Unlock(c.core, c.spec, i + 1)), 0);
  const rows = [["Core", c.core, "2 or more"], ["Auxiliary", c.aux, `up to ${c.core}`], ["Specialist", c.spec, `up to ${Math.min(c.core, 4 * Math.max(1, k4MaxBat(c)))}`], ["Support", c.sup, `up to ${cap}`], ["Commanders", c.cmd, cap ? `1 to ${cap}` : "1"]];
  return `<p class="dz-note">${esc(k4Army(l.faction).name)} · ${k4Pts(l)} / ${k4LimitOf(l)} pts · ${l.units.length} units${bt ? ` · ${bt.n} Battalion${bt.n > 1 ? "s" : ""}` : ""}</p>
    ${st.iss.length ? st.iss.map(x => `<p class="dz-note dz-over">${esc(x)}.</p>`).join("") : `<p class="dz-note">${esc(st.txt)}.</p>`}
    <table class="dz-wp"><thead><tr><th>Battalion</th><th>In army</th><th>Allowed</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</tbody></table>
    <p class="dz-note" style="margin-top:10px">These are the Battalion rules of the 4th edition rulebook. Mantic's Arrogance book (December 2026) replaces them with other limits, which are not in the app yet.</p>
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
  const l = {id: uidGen(), name: fid === "samples" ? "Sample Army" : `${k4Army(fid).name} Army`, faction: fid, limit: K4_LIMIT, units: [], updated: Date.now()};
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
    lines.push(`- ${n}: ${p.b.name}${k4SizeName(p.r) ? ", " + k4SizeName(p.r) : ""} ${p.pts} pts${ex.length ? ` (${ex.join("; ")})` : ""}`);
  }));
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
    return us.length ? `<h2>${name}</h2>${us.map(p => `<div class="pu"><div class="t"><b>${esc(p.b.name)}</b><span>${esc([k4SizeName(p.r), p.type].filter(Boolean).join(" · "))}</span><em>${p.pts} pts</em></div><table><tr>${K4_STATS.map(s => `<th>${s[1]}</th>`).join("")}</tr><tr>${K4_STATS.map(([k]) => `<td>${esc(p.r[k])}</td>`).join("")}</tr></table>${p.sp.length ? `<div class="kw">${esc(p.sp.join(", "))}</div>` : ""}${k4Extras(p).length ? `<div class="ex">${esc(k4Extras(p).join("; "))}</div>` : ""}</div>`).join("")}` : "";
  }).join("");
  return khPrintShell(l.name, `${k4Army(l.faction).name} · ${verName("k4")}`, `${k4Pts(l)} / ${k4LimitOf(l)} pts · ${l.units.length} units`, body, "Kings of War Army Builder");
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
  if ((x = hit("data-k4rm"))) { e.preventDefault(); if (l) { l.units.splice(+x.dataset.k4rm, 1); k4Touch(l); } return; }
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
  if (t.matches("[data-k4opt]")) {
    const [i, o] = t.dataset.k4opt.split(":").map(Number), u = l.units[i];
    if (u) k4Change(l, u, x => { x.o = (x.o || []).filter(y => y !== o).concat(t.checked ? [o] : []); });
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
    if (!body.innerHTML && l) body.innerHTML = k4AddUnitHtml(l, k4Base(l.faction, d.dataset.k4base));
  }
}, true);
