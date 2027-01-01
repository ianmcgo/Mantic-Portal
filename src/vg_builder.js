const VG = __VGDATA__;
const VG_FACS = VG.fac;
const vgFac = id => VG_FACS.find(f => f.id === id) || VG_FACS[0];
const VG_BY = Object.fromEntries(VG.units.map(u => [u.id, u]));
const vgUnitsOf = fid => VG.units.filter(u => u.f === fid);
const VG_CLASSES = [["Command", "--hq"], ["Warrior", "--troop"], ["Grunt", "--troop"], ["Support", "--sup"], ["Spellcaster", "--spec"], ["Large", "--spec"]];
const VG_STATS = ["Sp", "Me", "Ra", "Ar", "Ne", "Wn", "H"];
const VG_LIMITS = [50, 75, 100, 150, 200, 250, 300, 400];
const VG_LIMIT = 200;
const VG_GIFTS = [{id: "warrior", n: "Brand of the Warrior", k: "Bloodlust", p: 4}, {id: "deceiver", n: "Guise of the Deceiver", k: "Headstrong", p: 3}, {id: "reaper", n: "Mask of the Reaper", k: "Regenerate (7+)", p: 5}];
const VG_PD = {R: ["Red", "#c8372d"], W: ["White", "#f1ead8"], B: ["Blue", "#2f6fc0"]};
const VG_LS = "ewp_vg_lists_v1";
const VG_CUR = "ewp_vg_current_v1";
const vgOpenAdd = new Set();
const vgOpenUnits = new Set();
let vgLists = [];
try { vgLists = JSON.parse(store(true, VG_LS) || "[]"); } catch (e) { vgLists = []; }
if (!Array.isArray(vgLists)) vgLists = [];
const vgSaveLists = () => store(false, VG_LS, JSON.stringify(vgLists));
const vgFind = id => vgLists.find(l => l.id === id) || null;
const vgHomeNav = () => ({screen: "home", fac: null, list: null});
const vgFacNav = id => ({screen: "faction", fac: id, list: null});
const vgListNav = l => ({screen: "list", fac: l.faction, list: l.id});
const vgResumeNav = () => { const l = vgFind(store(true, VG_CUR)); return l ? vgListNav(l) : vgHomeNav(); };
let vgNav = vgResumeNav();
const vgCurList = () => vgNav.screen === "list" ? vgFind(vgNav.list) : null;
function vgGo(nav) { vgNav = nav; store(false, VG_CUR, nav.screen === "list" ? nav.list : ""); renderVG(); window.scrollTo(0, 0); }

const vgLimitOf = l => (l && l.limit) || VG_LIMIT;
const vgGift = m => VG_GIFTS.find(g => g.id === m.gift) || null;
const vgOpts = m => (VG_BY[m.u].o || []).filter(o => (m.o || []).includes(o.n));
const vgModelPts = m => VG_BY[m.u].p + vgOpts(m).reduce((a, o) => a + o.p, 0) + (vgGift(m) ? vgGift(m).p : 0);
const vgPts = l => l.units.reduce((a, m) => a + vgModelPts(m), 0);
const vgIs = (u, c) => u.c.includes(c);
const vgPoolOf = us => { const p = {R: 3, W: 0, B: 0}; us.forEach(u => u.pd.split("").forEach(c => p[c]++)); return p; };
function vgCaps(l) {
  const us = l.units.map(m => VG_BY[m.u]), n = c => us.filter(u => vgIs(u, c)).length, lim = vgLimitOf(l), small = lim <= 100, ogre = l.faction === "ogres";
  const base = us.filter(u => vgIs(u, "Warrior") || vgIs(u, "Grunt")).length, unlock = Math.floor((ogre ? us.filter(u => vgIs(u, "Warrior")).length : base) / 3);
  const cmdLarge = us.some(u => vgIs(u, "Command") && vgIs(u, "Large")) ? 1 : 0;
  const water = us.some(u => u.id === "trident-mythican-aquamage") && us.some(u => u.id === "trident-water-elemental") ? 1 : 0;
  const large = us.filter(u => vgIs(u, "Large") && !(ogre && u.r.includes("Ogre"))).length;
  return {small, base, warriors: n("Warrior"), unlock, extra: ogre ? 1 : 0, cmd: n("Command"), sup: n("Support"), spell: n("Spellcaster"), large,
    largeMax: (small ? 1 : Math.floor(lim / 150)) + cmdLarge + water + (l.faction === "nalliance" ? 1 : 0), kind: Math.max(1, Math.floor(lim / 40)), stars: us.filter(u => u.star).length};
}
const vgKindMax = (l, u, c) => u.star ? 1 : u.lim ? u.lim : c.kind + (u.id === "goblins-mawbeast" && l.units.some(m => m.u === "goblins-magwa-jo-os") ? 2 : 0);
function vgIssues(l) {
  const out = [], c = vgCaps(l), pts = vgPts(l), lim = vgLimitOf(l);
  if (pts > lim) out.push(`${pts - lim} points over the limit`);
  if (!l.units.length) return out;
  if (c.small ? c.warriors < 2 : c.base < 5) out.push(c.small ? `A small game needs at least 2 Warriors, this Warband has ${c.warriors}` : `Needs at least 5 Grunts and Warriors, this Warband has ${c.base}`);
  if (!c.small && !c.cmd) out.push("Needs at least 1 Command model");
  const cap = Math.max(1, c.unlock);
  if (c.cmd > cap) out.push(`${c.cmd} Command models, but only ${cap} allowed: 1 per 3 ${c.extra ? "Warriors" : "Grunts and Warriors"}`);
  const so = Math.max(0, c.sup - c.unlock), sp = Math.max(0, c.spell - c.unlock);
  if (so + sp > c.extra) {
    if (so) out.push(`${c.sup} Support models, but only ${c.unlock} allowed: 1 per 3 ${c.extra ? "Warriors, plus 1 more Support or Spellcaster" : "Grunts and Warriors"}`);
    if (sp) out.push(`${c.spell} Spellcasters, but only ${c.unlock} allowed: 1 per 3 ${c.extra ? "Warriors, plus 1 more Support or Spellcaster" : "Grunts and Warriors"}`);
  }
  if (c.large > c.largeMax) out.push(`${c.large} Large models, but only ${c.largeMax} allowed at ${lim} points`);
  if (c.stars > 1) out.push(`${c.stars} named characters (*), but only 1 is allowed`);
  [...new Set(l.units.map(m => m.u))].forEach(id => {
    const u = VG_BY[id], n = l.units.filter(m => m.u === id).length, max = vgKindMax(l, u, c);
    if (n > max) out.push(`${n} x ${u.n}, but only ${max} allowed${u.star || u.lim ? "" : ` at ${lim} points`}`);
  });
  if (l.faction === "abyss" && l.units.some(m => m.u === "mercs-magnilde")) out.push("Magnilde does not fight for the Forces of the Abyss");
  return out;
}
function vgStatus(l) {
  if (!l.units.length) return {cls: "warn", txt: "No models yet"};
  const n = vgIssues(l).length;
  return n ? {cls: "bad", txt: n === 1 ? "1 thing to fix" : `${n} things to fix`} : {cls: "ok", txt: "Legal Warband"};
}

const vgStrip = s => s.replace(/ \(.*/, "");
function vgRuleText(r) {
  const k = Object.keys(VG.sr).find(x => vgStrip(x) === vgStrip(r)), v = /\((.+)\)$/.exec(r);
  if (!k) return "";
  if (vgStrip(k) === "Inspiring" && v) return `This model and any friends within 6" that the brackets name (${v[1]}) may re-roll failed Nerve tests. The model itself always benefits.`;
  return v && /\(n\+?\)/.test(k) ? VG.sr[k].replace(/\bn\b/g, v[1].replace("+", "")) : VG.sr[k];
}
const vgAbName = a => a.split("@")[0];
const vgAbs = (u, m) => (u.ab || []).filter(a => !m || !(u.o || []).some(o => o.n === vgAbName(a)) || (m.o || []).includes(vgAbName(a)));
const vgAbText = a => VG.ab[a] || "";
function vgSpellText(n, u) {
  const own = vgFac(u.f).s.concat(...VG_FACS.map(f => f.s)).find(s => vgStrip(s[0]) === n), k = Object.keys(VG.sp).find(x => vgStrip(x) === n), a = Object.keys(VG.ab).find(x => vgStrip(vgAbName(x)) === n);
  return k ? VG.sp[k] : own ? own[1] : a ? VG.ab[a] : "The text of this spell is not in Mantic's free documents. It comes with the full rulebook.";
}
const vgP = (n, t) => `<p><b>${esc(n)}:</b> ${esc(t)}</p>`;
const vgWeapons = u => (u.w || []).map(w => ({n: w.n, t: [`Range ${w.r}"`].concat(w.d ? `${w.d}D8` : [], w.k).join(", ")}));
const vgSpells = u => (u.sp || []).map(([n, l]) => ({n, l: l === "l" ? "long" : "short", t: vgSpellText(n, u)}));
const vgDice = n => n ? `${n}D8` : "none";
const vgPdHtml = p => p.split("").map(c => `<i class="vg-pd" style="--p:${VG_PD[c][1]}" title="${VG_PD[c][0]} Power Die"></i>`).join("");
const vgPdText = p => p.split("").map(c => VG_PD[c][0]).join(", ");
const vgName = u => u.n + (u.star ? " *" : "");
const vgImg = u => u.img ? `<div class="uimg"><img src="${esc(u.img)}" alt="${esc(u.n)} miniature" loading="lazy" onerror="this.parentNode.remove()"></div>${u.pn ? `<p class="hint vg-pn">${esc(u.pn)}</p>` : ""}` : `<p class="hint vg-pn">No picture of this model found yet.</p>`;
const vgThumb = u => u.img ? `<img class="thumb" src="${esc(u.img)}" alt="" loading="lazy" onerror="this.outerHTML='<span class=&quot;thumb none&quot;></span>'">` : `<span class="thumb none"></span>`;
const vgSwatch = (t, v) => `<div class="grp dz-grp"><i class="sw" style="background:var(${v})"></i>${esc(t)}</div>`;
const vgWiki = (slug, txt) => slug ? `<a class="dz-btn small" href="pannithor.html#${encodeURIComponent(slug)}">📚 ${esc(txt || "Wiki")}</a>` : "";

function vgUnitHtml(u, m) {
  const g = m && vgGift(m);
  return `<article class="dz-unit kh-unit">${vgImg(u)}<header><h4>${esc(vgName(u))}</h4><span class="dz-pts">${m ? vgModelPts(m) : u.p} pts</span><span class="dz-pts">Base ${esc(u.b)}</span></header>
    <p class="vg-line">${esc(u.c.join(", "))} · ${esc(u.r.join(", "))} · ${esc(u.al)}${u.pd ? ` · Power ${vgPdHtml(u.pd)}` : ""}</p>
    <div class="dz-stats kc-stats">${VG_STATS.map((n, i) => `<div><b>${n}</b><span>${esc(u.s[i])}</span></div>`).join("")}</div>
    <p><b>Ranged:</b> ${vgDice(u.ra)} · <b>Melee:</b> ${vgDice(u.me)}</p>
    ${vgWeapons(u).map(w => vgP(w.n, w.t)).join("")}${u.e ? vgP("Equipment", u.e.join(", ")) : ""}
    ${vgSpells(u).map(s => vgP(`${s.n} (${s.l} spell)`, s.t)).join("")}
    ${vgAbs(u, m).map(a => vgP(vgAbName(a), vgAbText(a))).join("")}
    ${g ? vgP(`${g.n}, ${g.k}`, vgRuleText(g.k)) : ""}
    ${u.k.map(k => vgP(k, vgRuleText(k))).join("")}
    ${m ? vgOptHtml(u, m) : u.o ? `<p class="hint">Can take: ${esc(u.o.map(o => `${o.n} (${o.p} pts)`).join(", "))}.</p>` : ""}
    ${u.lim ? `<p class="hint">At most ${u.lim} in a Warband.</p>` : ""}${u.star ? `<p class="hint">Named character. A Warband may have only one.</p>` : ""}
    <div class="kc-acts"><button class="dz-btn small" data-vgcard="${esc(u.id)}${m ? "|" + esc(m.id) : ""}">Card</button>${vgWiki(u.w0, u.n)}${vgWiki(vgFac(u.f).wiki, vgFac(u.f).n)}</div></article>`;
}
function vgOptHtml(u, m) {
  const l = vgCurList(), gifts = l && l.faction === "varangur";
  return `${u.o ? `<div class="kh-opts">${u.o.map(o => `<label class="kh-opt"><input type="checkbox" data-vgopt="${esc(m.id)}|${esc(o.n)}"${(m.o || []).includes(o.n) ? " checked" : ""}><span>${esc(o.n)}${o.rep ? " (in place of its weapon)" : ""}</span><b>${o.p} pts</b></label>`).join("")}</div>` : ""}
    ${gifts ? `<div class="kh-f"><b>Gift of Korgaan</b><select data-vggift="${esc(m.id)}"><option value="">None</option>${VG_GIFTS.map(g => `<option value="${g.id}"${m.gift === g.id ? " selected" : ""}>${esc(g.n)}: ${esc(g.k)} (${g.p} pts)</option>`).join("")}</select></div>` : ""}`;
}
function vgCardHtml(u, m) {
  const g = m && vgGift(m), os = m ? vgOpts(m) : [], f = vgFac(u.f), kw = u.k.concat(g ? [g.k] : []);
  const line = (n, t) => `<p><b>${esc(n)}</b> - ${esc(t)}</p>`;
  return `<div class="vg-card" style="--c:${f.color}"><div class="vg-ctop"><div class="vg-cpic">${u.img ? `<img src="${esc(u.img)}" alt="" onerror="this.remove()">` : ""}</div>
    <div class="vg-cinf"><div class="vg-cname"><h3>${esc(vgName(u))}</h3><small>${esc(u.b)}</small><b>${m ? vgModelPts(m) : u.p}</b></div>
    <div class="vg-ctype">${esc(u.r.concat(u.c).join(" • "))}</div>
    <table><tr>${VG_STATS.map(s => `<th>${s}</th>`).join("")}</tr><tr>${u.s.map(s => `<td>${esc(s)}</td>`).join("")}</tr></table>
    <div class="vg-ckw">${esc(kw.join(", ") || "No special rules")}</div></div></div>
    <div class="vg-cmid"><span><b>Ranged:</b> ${u.ra ? `${u.ra}d8` : "-"}</span><span><b>Melee:</b> ${u.me ? `${u.me}d8` : "-"}</span><span><b>Alignment:</b> ${esc(u.al)}</span>${u.pd ? `<span class="vg-cpd">${vgPdHtml(u.pd)}</span>` : ""}</div>
    <div class="vg-cbody">${vgWeapons(u).map(w => line(w.n, w.t)).join("")}${u.e || os.length ? line("Equipment", (u.e || []).concat(os.map(o => o.n)).join(", ")) : ""}${vgSpells(u).map(s => line(`${s.n} (${s.l})`, s.t)).join("")}${vgAbs(u, m).map(a => line(vgAbName(a), vgAbText(a))).join("") || (u.w || u.e || u.sp || os.length ? "" : `<p class="vg-cnone">No abilities. This one just fights.</p>`)}</div>
    <div class="vg-cfoot">${esc(f.n)}</div></div>`;
}
function vgShowCard(id, mid) {
  const u = VG_BY[id], l = vgCurList(), m = mid && l ? l.units.find(x => x.id === mid) : null;
  if (!u) return;
  const kw = u.k.concat(m && vgGift(m) ? [vgGift(m).k] : [], ...(u.w || []).map(w => w.k));
  modal(u.n, vgCardHtml(u, m) + (kw.length ? `<details class="kh-rules" open><summary>Special rules</summary>${[...new Set(kw)].map(k => vgP(k, vgRuleText(k))).join("")}</details>` : "") + (u.pn ? `<p class="hint">${esc(u.pn)}</p>` : ""), o => o.classList.add("vg-modal"));
}

function vgListCards(fid) {
  const ls = vgLists.filter(l => fid === null || l.faction === fid);
  if (!ls.length) return `<p class="dz-note">No saved Warbands yet.</p>`;
  return `<div class="dz-grid">${ls.map(l => `<button class="dz-card dz-fac" style="--c:${vgFac(l.faction).color}" data-vglist="${esc(l.id)}"><b>${esc(l.name)}</b><span>${esc(vgFac(l.faction).n)}</span><span>${vgPts(l)} / ${vgLimitOf(l)} pts · ${l.units.length} models</span></button>`).join("")}</div>`;
}
const vgFace = f => { const us = vgUnitsOf(f.id).filter(u => u.img && !u.pn); return us.find(u => vgIs(u, "Command") && !u.star) || us[0] || vgUnitsOf(f.id).find(u => u.img); };
function vgTile(f) {
  const p = vgFace(f);
  return `<button class="dz-card dz-fac kc-tile" style="--c:${f.color}" data-vgfac="${esc(f.id)}">${p ? `<img class="kh-fimg" src="${esc(p.img)}" alt="" loading="lazy" onerror="this.remove()">` : `<span class="kh-fimg none">No picture yet</span>`}<b>${esc(f.n)}</b><span>${vgUnitsOf(f.id).length} models</span></button>`;
}
function vgHome() {
  return `<img class="vg-banner" src="images/vanguard/rules/battle.webp" alt="Warbands meet in a village street" onerror="this.remove()"><h2>${verName("vg")}</h2>
    <p>Skirmish battles in Pannithor. Each player leads a Warband of about ten models, usually 200 points, on a 3 x 3 foot table.</p>
    <p class="k4-soon"><b>More is coming.</b> The equipment list, campaigns, ten more scenarios and the advanced spells are only in the full rulebook. They go in when it is uploaded.</p>
    <div class="dz-actions"><button class="dz-btn primary" data-vgnewdlg>New Warband</button> <button class="dz-btn" data-openrules="getting started">📖 Rules</button> <button class="dz-btn" data-openrules="tokens">🪙 Tokens</button> <a class="dz-btn" href="pannithor.html#kings-of-war-vanguard">📚 Pannithor wiki</a></div>
    <h3 class="dz-h3">My Warbands</h3>${vgListCards(null)}
    <h3 class="dz-h3">Factions</h3><div class="dz-grid">${VG_FACS.map(vgTile).join("")}</div>`;
}
const vgSub = u => [u.c.join(", ")].concat((u.w || []).map(w => `${w.n} ${w.r}"`), (u.sp || []).map(s => s[0]), u.k).join(" · ");
function vgRow(u, attr, id, open, right, m) {
  const ex = m ? vgOpts(m).map(o => o.n).concat(vgGift(m) ? [vgGift(m).n] : []) : [];
  return `<details class="dz-addunit" ${attr}="${esc(id)}"${open ? " open" : ""}><summary class="prow">${vgThumb(u)}<div class="nm"><b>${esc(vgName(u))}</b><span class="sub">${ex.length ? `<b>${esc(ex.join(", "))}</b> · ` : ""}${esc(vgSub(u))}</span></div><span class="cost">${m ? vgModelPts(m) : u.p} pts</span>${right}</summary>${open ? `<div class="dz-addbody">${vgUnitHtml(u, m)}</div>` : `<div class="dz-addbody" data-vglazy></div>`}</details>`;
}
const vgGroups = (us, row) => VG_CLASSES.map(([c, v]) => { const g = us.filter(x => vgMain(x.u ? VG_BY[x.u] : x) === c); return g.length ? vgSwatch(c, v) + g.map(row).join("") : ""; }).join("");
const vgMain = u => VG_CLASSES.map(c => c[0]).find(c => u.c.includes(c)) || u.c[0];
const vgFacRules = f => f.a.map(([n, t]) => vgP(n, t)).join("");
const vgFacSpells = f => f.s.map(([n, t]) => vgP(n, t)).join("");
function vgFacPage(id) {
  const f = vgFac(id), merc = id === "mercs";
  return `<button class="dz-back" data-vgback>‹ Factions</button><h2>${esc(f.n)}</h2><p>${esc(f.l)}</p>
    <div class="dz-actions">${merc ? "" : `<button class="dz-btn primary" data-vgnew="${esc(id)}">New Warband</button>`} ${f.wiki ? `<a class="dz-btn" href="pannithor.html#${encodeURIComponent(f.wiki)}">📚 ${esc(f.n)} in the Pannithor wiki</a>` : ""}</div>
    ${f.a.length ? `<h3 class="dz-h3">Warband rules</h3>${vgFacRules(f)}` : ""}${f.s.length ? `<details class="kh-rules"><summary>Faction spells</summary>${vgFacSpells(f)}</details>` : ""}
    ${merc ? "" : `<h3 class="dz-h3">My Warbands</h3>${vgListCards(id)}`}
    <h3 class="dz-h3">Models</h3>${vgGroups(vgUnitsOf(id), u => vgRow(u, "data-vgview", u.id, false, ""))}`;
}
function vgListPage(l) {
  const iss = vgIssues(l), empty = window.innerWidth <= 900 ? `No models yet.<br><br><button class="tbtn primary" data-vggoadd>Add models</button>` : "No models yet. Pick them from the Add Units list on the right.";
  return `<div class="panel"><div class="ph"><h2>Units</h2><span class="cpts">${l.units.length} models · ${vgPts(l)} pts</span></div><div class="dz-body">
    ${iss.map(t => `<p class="dz-note dz-over">${esc(t)}.</p>`).join("")}
    ${l.units.length ? vgGroups(l.units, m => vgRow(VG_BY[m.u], "data-vgunit", m.id, vgOpenUnits.has(m.id), `${dupBtn("vgdup", m.id, VG_BY[m.u].n, vgWhy(l, VG_BY[m.u], vgModelPts(m)))}<button class="ibtn danger" data-vgrm="${esc(m.id)}" title="Remove" aria-label="Remove ${esc(VG_BY[m.u].n)}">✕</button>`, m)) + `<p class="hint dz-pickhint">Tap a model for its picture, stats, options and rules. Card shows it as a unit card.</p>` : `<p class="dz-note">${empty}</p>`}
    <div class="dz-actions"><button class="dz-btn danger" data-vgdel="${esc(l.id)}">Delete Warband</button></div></div></div>`;
}
const vgHireable = l => vgUnitsOf("mercs").filter(u => !(l.faction === "abyss" && u.id === "mercs-magnilde") && !(l.faction === "salamanders" && u.id === "mercs-firebrand"));
function vgWhy(l, u, cost) {
  const left = vgLimitOf(l) - vgPts(l), c = vgCaps(l);
  return cost > left ? `Only ${Math.max(0, left)} points left` : l.units.filter(m => m.u === u.id).length >= vgKindMax(l, u, c) ? "You have the most allowed" : u.star && c.stars ? "Only one named character allowed" : "";
}
function vgAddHtml(l) {
  const row = u => {
    const why = vgWhy(l, u, u.p);
    return vgRow(u, "data-vgbase", u.id, vgOpenAdd.has(u.id), `<button class="add" data-vgadd="${esc(u.id)}"${why ? ` disabled title="${esc(why)}"` : ` title="Add to Warband"`} aria-label="Add ${esc(u.n)}">+</button>`);
  };
  return vgGroups(vgUnitsOf(l.faction), row) + `<details class="vg-mercs" data-vgmercs${vgOpenAdd.has("mercs") ? " open" : ""}><summary>Mercenaries</summary><p class="hint">The free documents do not say how mercenaries are hired. Here any Warband may take them inside the normal limits.</p>${vgHireable(l).map(row).join("")}</details>`;
}
function vgSummaryHtml(l) {
  const f = vgFac(l.faction), us = l.units.map(m => VG_BY[m.u]), c = vgCaps(l), p = vgPoolOf(us), kinds = [...new Set(us)], cap = Math.max(1, c.unlock);
  const rows = [["Grunts and Warriors", c.base, c.small ? "2 Warriors or more" : "5 or more"], ["Command", c.cmd, `${c.small ? "0" : "1"} to ${cap}`], ["Support", c.sup, `up to ${c.unlock}`], ["Spellcasters", c.spell, `up to ${c.unlock}`], [c.extra ? "Large, not Ogres" : "Large", c.large, `up to ${c.largeMax}`]];
  return `<p class="dz-note">${esc(f.n)} · ${vgPts(l)} / ${vgLimitOf(l)} pts · ${esc(vgStatus(l).txt)}</p>
    <div class="vg-tw"><table class="vg-t"><thead><tr><th>Class</th><th>Yours</th><th>Allowed</th></tr></thead><tbody>${rows.map(r => `<tr>${r.map(x => `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
    <p class="hint">Up to ${c.kind} of each kind of model.${c.extra ? " Ogres may take 1 more Support or Spellcaster." : ""}</p>
    <div class="side-sec"><h3>Power Dice each Round</h3><p>${vgPdHtml("R".repeat(p.R) + "W".repeat(p.W) + "B".repeat(p.B))}</p><p class="hint">${p.R} red, ${p.W} white, ${p.B} blue. ${c.cmd ? `Re-roll up to ${c.cmd}.` : "No re-rolls without a Command model."}</p></div>
    ${kinds.length ? `<div class="ff-wpwrap"><table class="dz-wp kh-tbl"><thead><tr><th>Model</th>${VG_STATS.map(s => `<th>${s}</th>`).join("")}</tr></thead><tbody>${kinds.map(u => `<tr><td style="white-space:normal">${esc(u.n)}</td>${u.s.map(s => `<td>${esc(s)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : ""}
    <div class="side-sec"><h3>${esc(f.n)} rules</h3>${vgFacRules(f)}</div>
    <div class="side-sec"><h3>Faction spells</h3><p class="hint">For campaigns, or a single game if both players agree.</p>${vgFacSpells(f)}</div>
    <div class="side-sec"><h3>Rules and lore</h3><div class="kc-acts"><button class="tbtn" data-openrules="getting started">📖 Rules</button> <button class="tbtn" data-openrules="building a warband">📖 Building a Warband</button> ${f.wiki ? `<a class="tbtn" href="pannithor.html#${encodeURIComponent(f.wiki)}">📚 ${esc(f.n)}</a>` : ""}</div></div>`;
}
function vgBarHtml(l) {
  const pts = vgPts(l), lim = vgLimitOf(l), left = lim - pts, st = vgStatus(l);
  return `<div class="field"><label for="vgLimit">Points</label><select id="vgLimit">${VG_LIMITS.map(v => `<option value="${v}"${v === lim ? " selected" : ""}>${v}</option>`).join("")}</select></div>
    <div class="pts"><div class="ptsline"><span>${pts} / ${lim} pts</span><span class="left">${left >= 0 ? left + " to spend" : (-left) + " over"}</span></div>
    <div class="meter ${pts > lim ? "over" : ""}"><i style="width:${Math.min(100, pts / lim * 100)}%"></i></div></div>
    <div class="status ${st.cls}"><span class="dot"></span>${esc(st.txt)}</div>`;
}
function renderVG() {
  const n = vgNav, l = vgCurList();
  if (l) l.units = l.units.filter(m => VG_BY[m.u]);
  document.documentElement.style.setProperty("--fac", l || n.fac ? vgFac(l ? l.faction : n.fac).color : "#d2a24a");
  $("#app").classList.toggle("dz-nolist", !l);
  if (!l) tab = "list";
  $("#listName").disabled = !l;
  $("#listName").value = l ? l.name : "";
  $("#tabs [data-t=\"list\"]").innerHTML = l ? `Units<small>${vgPts(l)} / ${vgLimitOf(l)}</small>` : "Units";
  $("#bar").innerHTML = l ? vgBarHtml(l) : "";
  $("#colAdd").innerHTML = l ? `<div class="panel picker"><div class="ph"><h2>Add Units</h2></div><div class="dz-body">${vgAddHtml(l)}</div></div>` : "";
  $("#colInfo").innerHTML = l ? `<div class="panel"><div class="ph"><h2>Summary</h2></div><div class="dz-body">${vgSummaryHtml(l)}</div></div>` : "";
  $("#colList").innerHTML = l ? vgListPage(l) : `<div class="dz-wrap">${n.screen === "faction" ? vgFacPage(n.fac) : vgHome()}</div>`;
  document.querySelectorAll(".col[data-tab]").forEach(c => c.classList.toggle("on", c.dataset.tab === tab));
  document.querySelectorAll("#tabs button[data-t]").forEach(b => b.classList.toggle("on", b.dataset.t === tab));
}
function vgTouch(l) { l.updated = Date.now(); vgSaveLists(); renderVG(); }
function vgCreate(fid) {
  const l = {id: uidGen(), name: `${vgFac(fid).n} Warband`, faction: fid, limit: VG_LIMIT, units: [], updated: Date.now()};
  vgLists.unshift(l); vgSaveLists(); vgOpenUnits.clear(); vgOpenAdd.clear();
  return l;
}
function vgNewDialog() {
  const fs = VG_FACS.filter(f => f.id !== "mercs").map(f => `<button class="facbtn" style="--c:${f.color}" data-f="${esc(f.id)}"><b>${esc(f.n)}</b><small>${vgUnitsOf(f.id).length} models</small></button>`).join("");
  return modal("New Warband", `<div class="dz-wrap"><h3 class="dz-h3">Choose a faction</h3><div class="facgrid">${fs}</div></div>`, o => {
    o.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { const l = vgCreate(b.dataset.f); o.remove(); vgGo(vgListNav(l)); });
  });
}
function vgOpenLists() {
  const rows = vgLists.map(l => `<div class="lrow"><div class="nm" data-open="${esc(l.id)}"><b>${esc(l.name)}</b><small>${esc(vgFac(l.faction).n)} · ${vgPts(l)} / ${vgLimitOf(l)} pts</small></div></div>`).join("");
  return modal("My Warbands", `<button class="tbtn primary" data-new style="margin-bottom:12px">+ New Warband</button>${rows || `<p class="hint">No saved Warbands yet.</p>`}<p class="hint">Warbands are saved in this browser automatically.</p>`, o => {
    o.querySelector("[data-new]").onclick = () => { o.remove(); vgNewDialog(); };
    o.querySelectorAll("[data-open]").forEach(b => b.onclick = () => { const l = vgFind(b.dataset.open); o.remove(); if (l) vgGo(vgListNav(l)); });
  });
}
const vgModelName = m => vgName(VG_BY[m.u]) + [...vgOpts(m).map(o => o.n), ...(vgGift(m) ? [vgGift(m).n] : [])].map((x, i) => (i ? ", " : ": ") + x).join("");
function vgShareText(l) {
  return [`${l.name} (${vgFac(l.faction).n}, Kings of War: Vanguard)`, `${vgPts(l)} / ${vgLimitOf(l)} pts, ${l.units.length} models`].concat(l.units.map(m => `- ${vgModelName(m)} (${vgModelPts(m)})`)).join("\n");
}
function vgHeaderExport() { const l = vgCurList(); if (l) dzExport(l); else toast("Open a Warband, then press Export"); }
function vgHeaderShare() {
  const l = vgCurList();
  if (!l) { toast("Open a Warband, then press Share"); return; }
  navigator.clipboard.writeText(vgShareText(l)).then(() => toast("Warband text copied"), () => toast("Could not copy the Warband"));
}
function vgPrintHtml(l) {
  const line = (n, t) => `<div class="ex"><b>${esc(n)}:</b> ${esc(t)}</div>`, seen = {}, f = vgFac(l.faction), p = vgPoolOf(l.units.map(m => VG_BY[m.u]));
  l.units.forEach(m => { const k = vgModelName(m); (seen[k] = seen[k] || {m, n: 0}).n++; });
  const ms = Object.values(seen), keys = [...new Set(ms.flatMap(({m}) => VG_BY[m.u].k.concat(vgGift(m) ? [vgGift(m).k] : [], ...(VG_BY[m.u].w || []).map(w => w.k))))].sort();
  const body = VG_CLASSES.map(([c]) => {
    const g = ms.filter(x => vgMain(VG_BY[x.m.u]) === c);
    return g.length ? `<h2>${esc(c)}</h2>${g.map(({m, n}) => { const u = VG_BY[m.u]; return `<div class="pu"><div class="t"><b>${n > 1 ? n + " x " : ""}${esc(vgModelName(m))}</b><span>${esc(u.c.concat(u.r).join(", "))} · Base ${esc(u.b)}${u.pd ? ` · Power Dice: ${esc(vgPdText(u.pd))}` : ""}</span><em>${vgModelPts(m)} pts</em></div><table><tr>${VG_STATS.concat("Ranged", "Melee").map(s => `<th>${s}</th>`).join("")}</tr><tr>${u.s.concat(u.ra ? `${u.ra}D8` : "-", u.me ? `${u.me}D8` : "-").map(s => `<td>${esc(s)}</td>`).join("")}</tr></table>${u.k.length || vgGift(m) ? line("Special rules", u.k.concat(vgGift(m) ? [vgGift(m).k] : []).join(", ")) : ""}${vgWeapons(u).map(w => line(w.n, w.t)).join("")}${vgSpells(u).map(s => line(`${s.n} (${s.l})`, s.t)).join("")}${vgAbs(u, m).map(a => line(vgAbName(a), vgAbText(a))).join("")}</div>`; }).join("")}` : "";
  }).join("") + `<h2>${esc(f.n)} rules</h2><div class="pu">${f.a.map(([n, t]) => line(n, t)).join("")}</div>` + (keys.length ? `<h2>Special rules</h2><div class="pu">${keys.map(k => line(k, vgRuleText(k))).join("")}</div>` : "");
  return khPrintShell(l.name, `${f.n} · ${verName("vg")}`, `${vgPts(l)} / ${vgLimitOf(l)} pts · ${l.units.length} models · Power Dice: ${p.R} red, ${p.W} white, ${p.B} blue`, body, "* named character · Kings of War: Vanguard Warband Builder");
}
function vgHeaderPrint() {
  const l = vgCurList();
  if (!l) { toast("Open a Warband, then press Print"); return; }
  const w = window.open("", "_blank");
  if (!w) { toast("Allow pop-ups to print the Warband"); return; }
  w.document.write(vgPrintHtml(l));
  w.document.close();
  setTimeout(() => { w.focus(); w.print(); }, 300);
}
function vgClick(e) {
  const hit = k => e.target.closest(`[${k}]`), l = vgCurList();
  let x;
  if (hit("data-openrules")) return;
  if ((x = hit("data-vgcard"))) return vgShowCard(...x.dataset.vgcard.split("|"));
  if (hit("data-vgnewdlg")) return vgNewDialog();
  if ((x = hit("data-vgfac"))) return vgGo(vgFacNav(x.dataset.vgfac));
  if (hit("data-vgback")) return vgGo(vgHomeNav());
  if ((x = hit("data-vgnew"))) return vgGo(vgListNav(vgCreate(x.dataset.vgnew)));
  if ((x = hit("data-vglist"))) { const f = vgFind(x.dataset.vglist); if (f) return vgGo(vgListNav(f)); }
  if ((x = hit("data-vgadd"))) {
    e.preventDefault();
    if (!l || x.disabled) return;
    l.units.push({id: uidGen(), u: x.dataset.vgadd, o: []}); vgTouch(l); toast(`${VG_BY[x.dataset.vgadd].n} added`);
    return;
  }
  if ((x = hit("data-vgdup"))) {
    e.preventDefault();
    const i = l ? l.units.findIndex(m => m.id === x.dataset.vgdup) : -1, m = l && l.units[i];
    if (!m) return;
    const n = VG_BY[m.u].n, why = vgWhy(l, VG_BY[m.u], vgModelPts(m)), was = vgIssues(l);
    if (why) { dupNo(n, why); return; }
    l.units.splice(i + 1, 0, Object.assign(JSON.parse(JSON.stringify(m)), {id: uidGen()})); vgTouch(l); dupOk(n, [], dupNew(was, vgIssues(l)));
    return;
  }
  if ((x = hit("data-vgrm"))) { e.preventDefault(); if (l) { l.units = l.units.filter(m => m.id !== x.dataset.vgrm); vgTouch(l); } return; }
  if (hit("data-vggoadd")) { tab = "add"; renderVG(); window.scrollTo(0, 0); return; }
  if ((x = hit("data-vgdel"))) {
    if (!confirm("Delete this Warband?")) return;
    vgLists = vgLists.filter(q => q.id !== x.dataset.vgdel); vgSaveLists();
    return vgGo(vgHomeNav());
  }
}
document.querySelector("main").addEventListener("toggle", e => {
  const d = e.target;
  if (!d.matches) return;
  const set = (s, k) => s[d.open ? "add" : "delete"](k);
  if (d.matches("details[data-vgmercs]")) set(vgOpenAdd, "mercs");
  const box = d.querySelector(":scope > [data-vglazy]"), l = vgCurList();
  if (d.matches("details[data-vgunit]")) set(vgOpenUnits, d.dataset.vgunit);
  else if (d.matches("details[data-vgbase]")) set(vgOpenAdd, d.dataset.vgbase);
  if (d.open && box) {
    const m = d.dataset.vgunit && l ? l.units.find(q => q.id === d.dataset.vgunit) : null, u = m ? VG_BY[m.u] : VG_BY[d.dataset.vgbase || d.dataset.vgview];
    if (u) { box.innerHTML = vgUnitHtml(u, m); box.removeAttribute("data-vglazy"); }
  }
}, true);
document.addEventListener("change", e => {
  if (game !== "vg") return;
  const l = vgCurList(), t = e.target;
  if (!l) return;
  if (t.id === "vgLimit") { l.limit = +t.value; vgTouch(l); return; }
  if (t.dataset.vgopt) {
    const [id, n] = t.dataset.vgopt.split("|"), m = l.units.find(q => q.id === id);
    if (m) { m.o = (m.o || []).filter(q => q !== n).concat(t.checked ? [n] : []); vgTouch(l); }
  } else if (t.dataset.vggift !== undefined) {
    const m = l.units.find(q => q.id === t.dataset.vggift);
    if (m) { m.gift = t.value; vgTouch(l); }
  }
});
