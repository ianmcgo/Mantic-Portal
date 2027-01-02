const KH = __KHDATA__;
const KH_THEMES = [{id: "master", name: "Master List", page: 52, era: "Any era", intro: "Build straight from the Master list, with no Theme. Take the units that suit the battle you want to fight.", allow: null, merc: [], units: [], opts: [], rules: [], notes: []}].concat(KH.themes);
const khTheme = id => KH_THEMES.find(t => t.id === id) || KH_THEMES[0];
const khFacName = id => id ? khTheme(id).name : "Unassigned";
const khFacColor = id => { const i = KH_THEMES.findIndex(t => t.id === id); return i < 1 ? "#e0a63a" : `hsl(${(i * 47 + 8) % 360} 52% 63%)`; };
const KH_GROUPS = [["inf", "Infantry", "--troop"], ["cav", "Cavalry", "--spec"], ["eng", "War Engines", "--sup"], ["mon", "Monsters", "--super"], ["hero", "Heroes", "--hq"]];
const KH_SRC = {m: "Master list", t: "Theme unit", c: "Mercenary", y: "Mythical", a: "Ally"};
const KH_STATS = [["sp", "Sp"], ["me", "Me"], ["ra", "Ra"], ["de", "De"], ["att", "Att"], ["ne", "Ne"]];
const KH_LIMIT = 2000;
const KH_LIMITS = [500, 750, 1000, 1250, 1500, 1750, 2000, 2250, 2500, 3000, 4000];
const KH_LS = "ewp_kh_lists_v1";
const KH_CUR = "ewp_kh_current_v1";
const KH_ALLY = {
  "Hannibal Barca": {theme: "barbarians", max: 0, inf: false, text: "Up to 50% of the points from the Barbarian and Mercenary lists together"},
  "Alexander the Great": {theme: "persians", max: 2, inf: false, text: "Up to 2 Persian units, no Living Legends"},
  "Gaius Julius Caesar": {theme: "barbarians", max: 2, inf: false, text: "Up to 2 Barbarian units, no Living Legends"},
  "Hernan Cortes": {theme: "aztecs", max: 4, inf: true, text: "Up to 4 infantry units from the Aztec list"}
};
const KH_VET_FX = {"Bloodlust": {add: "Fury"}, "Disciplined": {add: "Headstrong"}, "Fleet of Foot": {sp: 1}, "Shock Troops": {add: "Brutal"}, "Ambushers": {add: "Pathfinder"}, "Pavises": {add: "Foulkon (2)", sp: -1}, "Weapon Masters": {add: "Elite"}, "Poisoned Weapons": {add: "Vicious"}, "Claymores": {cs: 1}, "Rangers": {add: "Vanguard"}, "Ornate Toughened Armour": {de: 1}, "Schiltrom": {add: "Phalanx"}};
const khOpenAdd = new Set();
const khOpenUnits = new WeakSet();
let khLists = [];
try { khLists = JSON.parse(store(true, KH_LS) || "[]"); } catch (e) { khLists = []; }
const khSaveLists = () => store(false, KH_LS, JSON.stringify(khLists));
const khLimitOf = l => (l && l.limit) || KH_LIMIT;
const khFindList = id => khLists.find(l => l.id === id) || null;
const khListsOf = fid => khLists.filter(l => fid === null || l.faction === fid);
const khHomeNav = () => ({screen: "home", fac: null, list: null});
const khFacNav = fid => ({screen: "faction", fac: fid, list: null});
const khListNav = l => ({screen: "list", fac: l.faction, list: l.id});
const khResumeNav = () => { const l = khFindList(store(true, KH_CUR)); return l ? khListNav(l) : khHomeNav(); };
let khNav = khResumeNav();
const khCurList = () => khNav.screen === "list" ? khFindList(khNav.list) : null;
function khGo(nav) { khNav = nav; if (nav.screen === "list") store(false, KH_CUR, nav.list); renderKH(); window.scrollTo(0, 0); }

const khGroupOf = b => /^Hero/.test(b.type) ? "hero" : b.type === "War Engine" ? "eng" : b.type === "Monster" ? "mon" : /Cavalry/.test(b.type) ? "cav" : "inf";
const khUnitName = n => KH.alias[n] || n;
function khThemeUnits(t, pre) {
  const own = t.units.map(u => Object.assign({}, u, {key: `${pre}t:${u.id || u.name}`, src: pre ? "a" : "t"}));
  const allow = t.allow || KH.master.map(u => u.name + (u.irr ? "*" : ""));
  const out = [];
  allow.forEach(a => {
    const name = khUnitName(a.replace(/\*$/, ""));
    const m = KH.master.find(u => u.name === name);
    if (!m || out.some(u => u.name === name)) return;
    const extra = own.find(u => u.name === name);
    const u = Object.assign({}, m, {key: `${pre}m:${name}`, src: pre ? "a" : "m", irr: /\*$/.test(a)});
    if (extra) { u.rows = m.rows.concat(extra.rows.filter(r => !m.rows.some(x => x.s === r.s))); own.splice(own.indexOf(extra), 1); }
    out.push(u);
  });
  return own.concat(out).map(u => Object.assign(u, {img: khPic(t.id, u.name)}));
}
const khPic = (fid, name) => { const n = (KH.pics[fid] || {})[name] || KH.pics[""][name]; return n ? `images/kowh/${n}.webp` : ""; };
const khCatCache = {};
function khCat(fid) {
  if (khCatCache[fid]) return khCatCache[fid];
  const t = khTheme(fid);
  const cat = khThemeUnits(t, "");
  const han = t.units.some(u => u.name === "Hannibal Barca");
  const ownMerc = t.merc.map(x => x.replace(/\*$/, ""));
  KH.mercs.forEach(m => {
    const own = ownMerc.includes(m.name);
    if (own || han) cat.push(Object.assign({}, m, {key: `c:${m.name}`, src: "c", img: khPic("", m.name), irr: !(m.name === "Thracian Peltasts" && fid === "thracians"), need: own ? "" : "Hannibal Barca"}));
  });
  t.units.forEach(h => {
    const al = KH_ALLY[h.name];
    if (!al) return;
    khThemeUnits(khTheme(al.theme), "a:").forEach(u => {
      if (al.max && !al.inf && u.lim === 1) return;
      if (al.inf && !/Infantry$/.test(u.type)) return;
      cat.push(Object.assign({}, u, {need: h.name}));
    });
  });
  KH.mythic.forEach(m => cat.push(Object.assign({}, m, {key: `y:${m.name}`, src: "y", img: khPic("", m.name)})));
  return khCatCache[fid] = cat;
}
const khBase = (fid, key) => khCat(fid).find(b => b.key === key) || null;
const khB = (l, u) => khBase(l.faction, u.u);
const khRow = (b, s) => b.rows.find(r => r.s === s) || b.rows[0];
const khSplit = s => s ? s.split(/,\s*(?![^(]*\))/).map(x => x.trim()).filter(Boolean) : [];
const khRoot = s => s.replace(/\s*\([+-]?\d.*\)$/, "");
function khAddRule(list, r) {
  const n = /\((\d+)\)$/.exec(r), i = list.findIndex(x => khRoot(x) === khRoot(r));
  if (i < 0) { list.push(r); return; }
  const o = /\((\d+)\)$/.exec(list[i]);
  if (n && o && +n[1] > +o[1]) list[i] = r;
}
function khVetOf(u) { return KH.veteran.find(v => v.n === u.v) || null; }
function khProfile(l, u) {
  const b = khB(l, u);
  if (!b) return null;
  const r = Object.assign({}, khRow(b, u.s));
  const on = (u.o || []).map(i => b.opts[i]).filter(Boolean);
  let type = b.type, raw = b.sp, pts = r.pts;
  on.forEach(o => { if (o.swap) raw = raw.replace(o.swap[0], o.swap[1]); });
  let sp = khSplit(raw);
  on.forEach(o => {
    pts += o.p;
    if (o.lose) sp = sp.filter(x => x !== o.lose);
    if (o.add) khSplit(o.add).forEach(x => khAddRule(sp, x));
    if (o.de) r.de = o.de;
    if (o.mount) { r.sp = String(o.mount[0]); type = o.mount[1]; }
  });
  khTheme(l.faction).opts.forEach(o => {
    if (!(u.a || []).includes(o.n)) return;
    pts += o.p;
    if (o.who === "shortbow") sp = sp.map(x => x.replace(/^\(?Short ?bows/i, m => m[0] === "(" ? "(Bows" : "Bows"));
    else khSplit(o.add).forEach(x => khAddRule(sp, x));
  });
  const v = khVetOf(u);
  if (v) {
    pts += v.p;
    const fx = KH_VET_FX[v.n] || {};
    if (fx.add) khAddRule(sp, fx.add);
    if (fx.sp && /^\d+$/.test(r.sp)) r.sp = String(+r.sp + fx.sp);
    if (fx.de) r.de = `${Math.min(6, parseInt(r.de) + fx.de)}+`;
    if (fx.cs) { const i = sp.findIndex(x => /^Crushing Strength \(\d+\)$/.test(x)); if (i < 0) sp.push("Crushing Strength (1)"); else sp[i] = `Crushing Strength (${+/\d+/.exec(sp[i])[0] + 1})`; }
  }
  return {b, r, sp, type, pts, vet: v, on};
}
const khUnitCost = (l, u) => { const p = khProfile(l, u); return p ? p.pts : 0; };
const khPts = l => l.units.reduce((a, u) => a + khUnitCost(l, u), 0);
const khSizeName = (b, r) => r.s === "1" ? "" : `${KH.sizes[r.s]} (${r.n})`;

function khArmyOptsFor(l, u) {
  const p = khProfile(l, u);
  if (!p || p.b.src === "a") return [];
  return khTheme(l.faction).opts.filter(o => {
    if ((u.a || []).includes(o.n)) return true;
    if (o.who === "shortbow") return p.sp.some(x => /short ?bows?/i.test(x));
    if (o.who === "bow") return p.sp.some(x => /(^|\(| |short)bows?\b/i.test(x) && !/crossbow/i.test(x)) && !p.sp.includes(o.add);
    if (o.who !== "all") {
      const [names, sizes] = o.who.split(";");
      if (!names.split(",").includes(p.b.name)) return false;
      if (sizes && !sizes.includes(p.r.s)) return false;
      if (o.n === "Atlatl" && !p.sp.some(x => /thrown weapons/i.test(x))) return false;
    }
    return !khSplit(o.add).every(x => p.sp.includes(x));
  });
}
function khVetWhy(l, u, v, idx) {
  const p = khProfile(l, u);
  if (!p) return "";
  if (v.w === "shooters" && (p.b.type !== "Infantry" || p.r.ra === "-")) return "Infantry with ranged attacks only";
  if (v.w === "inftr" && (p.b.type !== "Infantry" || !/[TR]/.test(p.r.s))) return "Infantry Troops and Regiments only";
  if (v.w === "hero" && !/^Hero/.test(p.b.type)) return "Heroes only";
  if (v.w === "cav" && p.type !== "Cavalry") return "Cavalry only";
  if (l.units.some((x, i) => i !== idx && x.v === v.n)) return "Already in this army";
  return "";
}
const khVetOk = b => !b.lim && b.type !== "War Engine" && b.type !== "Monster";

function khCounts(l) {
  const c = {T: 0, R: 0, H: 0, L: 0, irr: 0, eng: 0, mon: 0, hero: 0, merc: 0, ally: 0, myth: 0, allyN: 0};
  l.units.forEach(u => {
    const p = khProfile(l, u);
    if (!p) return;
    const g = khGroupOf(p.b);
    if (p.b.src === "c") c.merc += p.pts;
    if (p.b.src === "a") { c.ally += p.pts; c.allyN++; }
    if (p.b.src === "y") c.myth += p.pts;
    if (p.b.irr) c.irr++;
    else if (g === "inf" || g === "cav") c[p.r.s]++;
    else c[g]++;
  });
  c.reg = c.R; c.big = c.H + c.L; c.small = c.T + c.irr;
  c.smallMax = 2 * c.reg + 4 * c.big;
  c.need = ["eng", "mon", "hero"].reduce((a, k) => a + Math.max(0, c[k] - c.big), 0);
  return c;
}
const khHas = (l, name) => l.units.some(u => { const b = khB(l, u); return b && b.name === name && b.src === "t"; });
const khAllyHero = l => khTheme(l.faction).units.map(u => u.name).find(n => KH_ALLY[n]) || "";
const khSmall = l => khLimitOf(l) < 750 && l.small !== false;
function khIssues(l) {
  const out = [], c = khCounts(l), pts = khPts(l), lim = khLimitOf(l), pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  if (pts > lim) out.push(`${pts - lim} points over the limit`);
  if (!khSmall(l) && c.small > c.smallMax) out.push(`${pl(c.small, "Troop or irregular unit", "Troops and irregular units")}, but only ${c.smallMax} unlocked. Add a regular Regiment (2 more) or Horde (4 more)`);
  if (c.need > c.reg) out.push(`${pl(c.need - c.reg, "Hero, War Engine or Monster is", "Heroes, War Engines or Monsters are")} not unlocked. Add a regular Regiment or Horde`);
  if (c.myth && !l.myth) out.push("Mythical units are in the army but switched off");
  if (c.myth > lim / 4) out.push(`Mythical units cost ${c.myth} points, over 25% (${lim / 4})`);
  const hero = khAllyHero(l), al = KH_ALLY[hero], on = hero && khHas(l, hero);
  if (hero === "Hannibal Barca" && on) { if (c.merc + c.ally > lim / 2) out.push(`Allies and Mercenaries cost ${c.merc + c.ally} points, over 50% (${lim / 2})`); }
  else if (c.merc > lim / 4) out.push(`Mercenaries cost ${c.merc} points, over 25% (${lim / 4})`);
  if (c.allyN && al && al.max && c.allyN > al.max) out.push(`${c.allyN} allied units, but ${hero} allows ${al.max}`);
  const lims = {}, vets = {};
  let eagles = 0;
  l.units.forEach((u, i) => {
    const p = khProfile(l, u);
    if (!p) return;
    if (p.b.need && !khHas(l, p.b.need)) out.push(`${p.b.name} needs ${p.b.need} in the army`);
    if (p.b.lim) { lims[u.u] = (lims[u.u] || 0) + 1; if (lims[u.u] === p.b.lim + 1) out.push(`Only ${p.b.lim} ${p.b.name} allowed`); }
    if (p.vet) { vets[u.v] = (vets[u.v] || 0) + 1; if (vets[u.v] === 2) out.push(`${u.v} can only be taken once`); else { const w = khVetWhy(l, u, p.vet, i); if (w && w !== "Already in this army") out.push(`${u.v} on ${p.b.name}: ${w}`); } }
    if (p.on.some(o => o.eagle)) eagles++;
  });
  if (eagles && !khHas(l, "Montezuma II")) out.push("The Eagle Warriors Vanguard upgrade needs Montezuma II");
  if (eagles > Math.ceil(lim / 1000)) out.push(`Only ${Math.ceil(lim / 1000)} Eagle Warriors unit${lim > 1000 ? "s" : ""} may take Vanguard`);
  return [...new Set(out)];
}
function khStatus(l) {
  const iss = khIssues(l);
  if (iss.length) return {cls: "bad", txt: iss.length > 1 ? `${iss.length} things to fix` : iss[0], iss};
  return l.units.length ? {cls: "ok", txt: "Valid army", iss} : {cls: "warn", txt: "No units yet", iss};
}
function khAddBlock(l, b, r) {
  if (!l || !b) return "";
  if (b.need && !khHas(l, b.need)) return `Needs ${b.need} in the army`;
  if (b.lim && l.units.filter(u => u.u === b.key).length >= b.lim) return `Limited to ${b.lim} per army`;
  const al = b.src === "a" && KH_ALLY[b.need];
  if (al && al.max && khCounts(l).allyN >= al.max) return `${b.need} allows ${al.max} allied units`;
  if (khPts(l) + r.pts > khLimitOf(l)) return `Over the ${khLimitOf(l)} point limit`;
  return "";
}

const khDup = u => Object.assign(JSON.parse(JSON.stringify(u)), {v: ""});
const khDupWhy = (l, u) => khAddBlock(l, khB(l, u), {pts: khUnitCost(l, khDup(u))});

function khListCards(fid) {
  const ls = khListsOf(fid);
  if (!ls.length) return `<p class="dz-note">No saved armies yet.</p>`;
  return `<div class="dz-grid">${ls.map(l => `<button class="dz-card dz-fac" style="--c:${khFacColor(l.faction)}" data-khlist="${esc(l.id)}"><b>${esc(l.name)}</b><span>${esc(khFacName(l.faction))}</span><span>${khPts(l)} / ${khLimitOf(l)} pts</span></button>`).join("")}</div>`;
}
const khFacPic = id => { const n = id === "master" ? "legion" : (KH.pics[id] || {})["*"]; return n ? `images/kowh/${n}.webp` : ""; };
const khFacImg = f => khFacPic(f.id) ? `<img class="kh-fimg" src="${khFacPic(f.id)}" alt="" loading="lazy" onerror="this.remove()">` : `<span class="kh-fimg none">No picture in the book</span>`;
function khHome() {
  return gameHome({
    img: "images/kowh/viking-line.webp",
    alt: "A line of Viking warriors",
    intro: "Armies of the ancient and medieval world. Choose one of the 30 Themes, or build from the Master list.",
    start: `<button class="dz-btn primary" data-khnew>New army</button>`,
    tools: [["🛡", "Picking a Force", "How to build an army", "rules:picking a force"], ["🗺", "Scenarios", "Ways to play a battle", "rules:game scenarios"]],
    mine: ["My armies", khListCards(null)],
    main: [["Armies", `<div class="dz-grid">${KH_THEMES.map(f => `<button class="dz-card dz-fac" style="--c:${khFacColor(f.id)}" data-khfac="${esc(f.id)}">${khFacImg(f)}<b>${esc(f.name)}</b><span>${esc(f.era)}</span><span>${khListsOf(f.id).length} armies</span></button>`).join("")}</div>`]]
  });
}
function khFactionPage(fid) {
  const t = khTheme(fid), notes = t.notes.filter(n => !/^ally:/.test(n));
  const own = khCat(fid).filter(b => b.src === "t");
  return `<button class="dz-back" data-khback>‹ Armies</button>
    <h2>${esc(t.name)}</h2>
    ${khFacPic(fid) ? `<img class="kh-banner" src="${khFacPic(fid)}" alt="${esc(t.name)} miniatures" onerror="this.remove()">` : ""}
    <p class="dz-note"><b>${esc(t.era)}</b> · book page ${t.page}</p>
    <p>${esc(t.intro)}</p>
    <div class="dz-actions"><button class="dz-btn primary" data-khnew="${esc(fid)}">New army</button></div>
    ${own.length ? `<h3 class="dz-h3">Units of this Theme</h3><p>${own.map(b => esc(b.name) + (b.lim ? ` [${b.lim}]` : "") + (b.irr ? "*" : "")).join(", ")}</p>` : ""}
    ${t.allow ? `<h3 class="dz-h3">From the Master list</h3><p>${esc(t.allow.join(", "))}</p>` : ""}
    ${t.merc.length ? `<h3 class="dz-h3">Mercenaries</h3><p>${esc(t.merc.join(", "))}</p>` : t.allow ? `<h3 class="dz-h3">Mercenaries</h3><p>None allowed.</p>` : ""}
    ${t.opts.length ? `<h3 class="dz-h3">Army options</h3>${t.opts.map(o => `<p><b>${esc(o.n)} (+${o.p} pts):</b> ${esc(o.t)}</p>`).join("")}` : ""}
    ${t.allow ? `<p class="dz-note">* irregular: counts as a Troop for army selection. [n] is the most you can take.</p>` : ""}
    ${notes.map(n => `<p class="dz-note">${esc(n)}</p>`).join("")}
    <h3 class="dz-h3">My armies</h3>${khListCards(fid)}`;
}

function khExplain(b, sp, l) {
  const seen = new Set(), rows = [], own = (b.rules || []).concat(l ? khTheme(l.faction).rules : []);
  sp.join(", ").replace(/[()]/g, m => m === "(" ? " (" : ")").split(/,| (?=\()/).concat(sp.map(khRoot)).forEach(x => {
    const n = x.replace(/^[\s(]+|[\s)]+$/g, "").replace(/\s*\(.*$/, "").trim().toLowerCase();
    if (!n || seen.has(n)) return;
    seen.add(n);
    const hit = own.find(r => r[0].toLowerCase() === n) || KH.gloss.find(r => r[0].replace(/\s*\(.*$/, "").toLowerCase() === n);
    if (hit) rows.push(`<p><b>${esc(hit[0])}:</b> ${esc(hit[1])}</p>`);
  });
  return rows.length ? `<details class="kh-rules"><summary>Special rules explained</summary>${rows.join("")}</details>` : "";
}
const khImg = b => b.img ? `<div class="uimg"><img src="${esc(b.img)}" alt="${esc(b.name)} miniatures" loading="lazy" onerror="this.parentNode.remove()"></div>` : "";
const khTags = b => `${b.irr ? "Irregular · " : ""}${b.lim ? (b.lim === 1 ? "Living Legend [1] · " : `Max ${b.lim} · `) : ""}`;
function khUnitHtml(l, u, idx) {
  const p = khProfile(l, u), b = p.b;
  const size = b.rows.length > 1 ? `<label class="kh-f"><b>Size</b> <select class="dz-input" data-khsize="${idx}">${b.rows.map(r => `<option value="${r.s}"${r.s === p.r.s ? " selected" : ""}>${khSizeName(b, r)}, ${r.pts} pts</option>`).join("")}</select></label>` : "";
  const box = (kind, val, on, text, pts) => `<label class="kh-opt"><input type="checkbox" data-khopt="${idx}:${kind}:${esc(val)}"${on ? " checked" : ""}> <span>${esc(text)}</span> <b>${pts ? `+${pts}` : "free"}</b></label>`;
  const opts = b.opts.map((o, i) => box("o", i, (u.o || []).includes(i), o.t, o.p)).join("");
  const army = khArmyOptsFor(l, u).map(o => box("a", o.n, (u.a || []).includes(o.n), `${o.n}: ${o.t}`, o.p)).join("");
  const vet = khVetOk(b) ? `<label class="kh-f"><b>Veteran Ability</b> <select class="dz-input" data-khvet="${idx}"><option value="">None</option>${KH.veteran.map(v => { const w = khVetWhy(l, u, v, idx); return w && u.v !== v.n ? "" : `<option value="${esc(v.n)}"${u.v === v.n ? " selected" : ""}>${esc(v.n)} (+${v.p})</option>`; }).join("")}</select></label>${p.vet ? `<p class="dz-note">${esc(p.vet.n)}: ${esc(p.vet.t)}</p>` : ""}` : "";
  return `<article class="dz-unit kh-unit">${khImg(b)}<header><h4>${esc(b.name)}</h4><span class="dz-pts">${khTags(b)}${esc(p.type)}${b.src !== "m" && b.src !== "t" ? " · " + KH_SRC[b.src] : ""}</span><span class="dz-pts">[${p.pts}]</span></header>
    ${size}
    <div class="dz-stats kh-stats">${KH_STATS.map(([k, n]) => `<div><b>${n}</b><span>${esc(p.r[k])}</span></div>`).join("")}</div>
    ${p.sp.length ? `<p><b>Special:</b> ${esc(p.sp.join(", "))}</p>` : ""}
    ${b.note ? `<p class="dz-note">${esc(b.note)}</p>` : ""}
    ${opts || army ? `<div class="kh-opts">${opts}${army}</div>` : ""}${vet}${khExplain(b, p.sp, l)}</article>`;
}
const khThumb = b => b.img ? `<img class="thumb" src="${esc(b.img)}" alt="" loading="lazy" onerror="this.outerHTML='<span class=&quot;thumb none&quot;></span>'">` : `<span class="thumb none"></span>`;
function khUnitRow(l, u, idx) {
  const p = khProfile(l, u), b = p.b;
  const sub = [khSizeName(b, p.r), p.type].concat(khExtras(p), u.a || [], p.vet ? [p.vet.n] : []).filter(Boolean).map(esc).join(" · ");
  return `<details class="dz-addunit" data-khunit="${idx}"${khOpenUnits.has(u) ? " open" : ""}><summary class="prow">${khThumb(b)}<div class="nm"><b>${esc(b.name)}</b><span class="sub">${sub}</span></div><span class="p">${p.pts}</span>${dupBtn("khdup", idx, b.name, khDupWhy(l, u))}<button class="ibtn danger" data-khrm="${idx}" title="Remove" aria-label="Remove ${esc(b.name)}">✕</button></summary><div class="dz-addbody">${khUnitHtml(l, u, idx)}</div></details>`;
}
function khAddUnitHtml(l, b) {
  return `<article class="dz-unit kh-unit">${khImg(b)}<header><h4>${esc(b.name)}</h4><span class="dz-pts">${khTags(b)}${esc(b.type)}</span></header>
    <div class="ff-wpwrap"><table class="dz-wp kh-tbl"><thead><tr><th>Size</th>${KH_STATS.map(s => `<th>${s[1]}</th>`).join("")}<th>Pts</th><th></th></tr></thead><tbody>${b.rows.map(r => { const w = khAddBlock(l, b, r); return `<tr><td>${khSizeName(b, r) || "1"}</td>${KH_STATS.map(([k]) => `<td>${esc(r[k])}</td>`).join("")}<td>${r.pts}</td><td><button class="dz-btn small primary" data-khadd="${esc(b.key)}|${r.s}"${w ? ` disabled title="${esc(w)}"` : ""} aria-label="Add ${esc(b.name)} ${khSizeName(b, r)}">Add</button></td></tr>`; }).join("")}</tbody></table></div>
    ${b.sp ? `<p><b>Special:</b> ${esc(b.sp)}</p>` : ""}
    ${b.note ? `<p class="dz-note">${esc(b.note)}</p>` : ""}
    ${b.opts.length ? `<p><b>Options:</b></p><ul>${b.opts.map(o => `<li>${esc(o.t)} (${o.p ? `+${o.p} pts` : "free"})</li>`).join("")}</ul>` : ""}
    ${khExplain(b, khSplit(b.sp), l)}</article>`;
}
function khListPage(l) {
  const pts = khPts(l), lim = khLimitOf(l), st = khStatus(l);
  const groups = KH_GROUPS.map(([g, name, v]) => {
    const rows = l.units.map((u, i) => [u, i]).filter(([u]) => { const b = khB(l, u); return b && khGroupOf(b) === g; });
    return rows.length ? `<div class="grp dz-grp"><i class="sw" style="background:var(${v})"></i>${name}</div>${rows.map(([u, i]) => khUnitRow(l, u, i)).join("")}` : "";
  }).join("");
  const empty = tab === "list" && window.innerWidth <= 900 ? `No units yet.<br><br><button class="tbtn primary" data-khgoadd>Add units</button>` : "No units yet. Pick units from the Add Units list on the right.";
  return `<div class="panel"><div class="ph"><h2>Units</h2><span class="cpts">${pts} / ${lim} pts</span></div><div class="dz-body">
    <p class="dz-note">${esc(khFacName(l.faction))} · ${l.units.length} units</p>
    ${st.iss.map(x => `<p class="dz-note dz-over">${esc(x)}.</p>`).join("")}
    ${l.units.length ? groups + `<p class="hint dz-pickhint">Tap a unit to show or hide its picture, stats, size and options.</p>` : `<p class="dz-note">${empty}</p>`}
    <div class="dz-actions"><button class="dz-btn danger" data-khdel="${esc(l.id)}">Delete army</button></div></div></div>`;
}
function khAddHtml(l) {
  const cat = khCat(l.faction);
  const row = b => {
    const why = khAddBlock(l, b, b.rows[0]);
    const sub = `${b.src === "t" ? "Theme unit · " : ""}${khTags(b)}${b.rows[0].s === "1" ? esc(b.type) : b.rows.map(r => KH.sizes[r.s]).join(", ")}`;
    return `<details class="dz-addunit" data-khbase="${esc(b.key)}"${khOpenAdd.has(b.key) ? " open" : ""}><summary class="prow${why ? " off" : ""}">${khThumb(b)}<div class="nm"><b>${esc(b.name)}</b><span class="sub">${sub}</span><span class="why">${esc(why)}</span></div><span class="p">${b.rows[0].pts}${b.rows.length > 1 ? "+" : ""}</span><button class="add" data-khadd="${esc(b.key)}|${b.rows[0].s}"${why ? ` disabled title="${esc(why)}"` : ` title="Add to army"`} aria-label="Add ${esc(b.name)}">+</button></summary><div class="dz-addbody">${khOpenAdd.has(b.key) ? khAddUnitHtml(l, b) : ""}</div></details>`;
  };
  const sec = (name, v, bs, note) => bs.length ? `<div class="grp dz-grp"><i class="sw" style="background:var(${v})"></i>${name}</div>${note ? `<p class="dz-note">${esc(note)}</p>` : ""}${bs.map(row).join("")}` : "";
  const main = cat.filter(b => b.src === "t" || b.src === "m");
  const hero = khAllyHero(l), al = KH_ALLY[hero], on = hero && khHas(l, hero);
  return KH_GROUPS.map(([g, n, v]) => sec(n, v, main.filter(b => khGroupOf(b) === g))).join("")
    + sec("Mercenaries", "--spec", cat.filter(b => b.src === "c" && (!b.need || on)), on && hero === "Hannibal Barca" ? al.text : "At most 25% of the points. All irregular unless noted.")
    + (hero ? on ? sec(`Allies (${esc(khFacName(al.theme))})`, "--sup", cat.filter(b => b.src === "a"), al.text) : `<p class="hint dz-pickhint">Add ${esc(hero)} to unlock allies: ${esc(al.text[0].toLowerCase() + al.text.slice(1))}.</p>` : "")
    + `<div class="grp dz-grp"><i class="sw" style="background:var(--super)"></i>Mythical units</div><label class="kh-opt"><input type="checkbox" data-khmyth${l.myth ? " checked" : ""}> <span>Use Mythical units (only if your opponent agrees, at most 25% of the points)</span></label>`
    + (l.myth ? cat.filter(b => b.src === "y").map(row).join("") : "")
    + `<p class="hint dz-pickhint">Tap a unit to see every size. + adds the smallest size; to change the size and options, tap the unit on the Units tab.</p>`;
}
function khSummaryHtml(l) {
  const c = khCounts(l), st = khStatus(l), lim = khLimitOf(l);
  const rows = [["Regiments", c.reg, "any"], ["Hordes and Legions", c.big, "any"], ["Troops and irregular units", c.small, khSmall(l) ? "any" : c.smallMax], ["Heroes", c.hero, ""], ["War Engines", c.eng, ""], ["Monsters", c.mon, ""]];
  return `<p class="dz-note">${esc(khFacName(l.faction))} · ${khPts(l)} / ${lim} pts · ${l.units.length} units</p>
    ${st.iss.length ? st.iss.map(x => `<p class="dz-note dz-over">${esc(x)}.</p>`).join("") : `<p class="dz-note">${esc(st.txt)}.</p>`}
    <table class="dz-wp"><thead><tr><th>Army selection</th><th>In army</th><th>Allowed</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</tbody></table>
    <p class="dz-note" style="margin-top:10px">Each regular Regiment unlocks 2 Troops and one Hero, War Engine or Monster. Each Horde or Legion unlocks 4 Troops and one of each.</p>
    ${lim < 750 ? `<label class="kh-opt"><input type="checkbox" data-khsmall${khSmall(l) ? " checked" : ""}> <span>Small game: allow any number of Troops (book page 35)</span></label>` : ""}
    ${c.merc ? `<p class="dz-note">Mercenaries: ${c.merc} pts.</p>` : ""}${c.ally ? `<p class="dz-note">Allies: ${c.ally} pts.</p>` : ""}${c.myth ? `<p class="dz-note">Mythical units: ${c.myth} pts.</p>` : ""}
    <div class="side-sec"><h3>Rules</h3><button class="tbtn" data-openrules="picking a force">📖 Picking a Force</button> <button class="tbtn" data-openrules="veteran abilities">📖 Veteran Abilities</button> <button class="tbtn" data-openrules="game scenarios">📖 Scenarios</button></div>`;
}
function khBarHtml(l) {
  const pts = khPts(l), lim = khLimitOf(l), left = lim - pts, pct = Math.min(100, pts / lim * 100), st = khStatus(l);
  return `<div class="field"><label for="khLimit">Points</label><select id="khLimit">${KH_LIMITS.map(v => `<option value="${v}"${v === lim ? " selected" : ""}>${v}</option>`).join("")}</select></div>
    <div class="pts"><div class="ptsline"><span>${pts} / ${lim} pts</span><span class="left">${left >= 0 ? left + " to spend" : (-left) + " over"}</span></div>
    <div class="meter ${pts > lim ? "over" : ""}"><i style="width:${pct}%"></i></div></div>
    <div class="status ${st.cls}"><span class="dot"></span>${esc(st.txt)}</div>`;
}
function renderKH() {
  const n = khNav, l = khCurList();
  if (l) l.units = l.units.filter(u => khB(l, u));
  document.documentElement.style.setProperty("--fac", khFacColor(l ? l.faction : n.fac));
  $("#app").classList.toggle("dz-nolist", !l);
  if (!l) tab = "list";
  $("#listName").disabled = !l;
  $("#listName").value = l ? l.name : "";
  $("#tabs [data-t=\"list\"]").innerHTML = l ? `Units<small>${khPts(l)} / ${khLimitOf(l)}</small>` : "Units";
  $("#bar").innerHTML = l ? khBarHtml(l) : "";
  $("#colAdd").innerHTML = l ? `<div class="panel picker"><div class="ph"><h2>Add Units</h2></div><div class="dz-body">${khAddHtml(l)}</div></div>` : "";
  $("#colInfo").innerHTML = l ? `<div class="panel"><div class="ph"><h2>Summary</h2></div><div class="dz-body">${khSummaryHtml(l)}</div></div>` : "";
  const h = n.screen === "faction" ? khFactionPage(n.fac) : l ? khListPage(l) : khHome();
  $("#colList").innerHTML = l ? h : `<div class="dz-wrap">${h}</div>`;
  document.querySelectorAll(".col[data-tab]").forEach(c => c.classList.toggle("on", c.dataset.tab === tab));
  document.querySelectorAll("#tabs button[data-t]").forEach(b => b.classList.toggle("on", b.dataset.t === tab));
}
function khTouch(l) { l.updated = Date.now(); khSaveLists(); renderKH(); }

function khCreateList(fid) {
  const l = {id: uidGen(), name: `${khFacName(fid)} Army`, faction: fid, limit: KH_LIMIT, units: [], updated: Date.now()};
  khLists.unshift(l); khSaveLists();
  return l;
}
function khNewListDialog() {
  const facs = KH_THEMES.map(f => `<button class="facbtn" style="--c:${khFacColor(f.id)}" data-f="${esc(f.id)}"><b>${esc(f.name)}</b><small>${esc(f.era)}</small></button>`).join("");
  return modal("New Historical army", `<div class="dz-wrap"><h3 class="dz-h3">Choose an army</h3><div class="facgrid">${facs}</div></div>`, o => {
    o.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { const l = khCreateList(b.dataset.f); o.remove(); khGo(khListNav(l)); });
  });
}
function khOpenLists() {
  const rows = khLists.map(l => `<div class="lrow"><div class="nm" data-open="${esc(l.id)}"><b>${esc(l.name)}</b><small>${esc(khFacName(l.faction))} · ${khPts(l)} / ${khLimitOf(l)} pts</small></div></div>`).join("");
  return modal("Historical Armies", `<button class="tbtn primary" data-new style="margin-bottom:12px">+ New army</button>${rows || `<p class="hint">No saved armies yet.</p>`}<p class="hint">Armies are saved in this browser automatically.</p>`, o => {
    o.querySelector("[data-new]").onclick = () => { o.remove(); khNewListDialog(); };
    o.querySelectorAll("[data-open]").forEach(b => b.onclick = () => { const l = khFindList(b.dataset.open); o.remove(); if (l) khGo(khListNav(l)); });
  });
}
const khExtras = p => p.on.map(o => o.t.split(":")[0]);
function khShareText(l) {
  const lines = [`${l.name} (${khFacName(l.faction)}, Kings of War: Historical)`, `${khPts(l)} / ${khLimitOf(l)} pts`];
  KH_GROUPS.forEach(([g]) => l.units.forEach(u => {
    const p = khProfile(l, u);
    if (!p || khGroupOf(p.b) !== g) return;
    const ex = khExtras(p).concat(u.a || [], p.vet ? [p.vet.n] : []);
    lines.push(`- ${p.b.name}${p.b.irr ? "*" : ""}${p.r.s === "1" ? "" : `, ${khSizeName(p.b, p.r)}`} ${p.pts} pts${ex.length ? ` (${ex.join("; ")})` : ""}`);
  }));
  return lines.join("\n");
}
function khHeaderExport() { const l = khCurList(); if (l) dzExport(l); else toast("Open an army, then press Export"); }
function khHeaderShare() {
  const l = khCurList();
  if (!l) { toast("Open an army, then press Share"); return; }
  navigator.clipboard.writeText(khShareText(l)).then(() => toast("Army text copied"), () => toast("Could not copy the army"));
}
function khPrintHtml(l) {
  const body = KH_GROUPS.map(([g, name]) => {
    const us = l.units.map(u => [u, khProfile(l, u)]).filter(([, p]) => p && khGroupOf(p.b) === g);
    return us.length ? `<h2>${name}</h2>${us.map(([u, p]) => `<div class="pu"><div class="t"><b>${esc(p.b.name)}${p.b.irr ? "*" : ""}</b><span>${esc([khSizeName(p.b, p.r), p.type].filter(Boolean).join(" · "))}</span><em>${p.pts} pts</em></div><table><tr>${KH_STATS.map(s => `<th>${s[1]}</th>`).join("")}</tr><tr>${KH_STATS.map(([k]) => `<td>${esc(p.r[k])}</td>`).join("")}</tr></table><div class="kw">${esc(p.sp.join(", "))}</div>${khExtras(p).concat(u.a || []).length ? `<div class="ex">Options: ${esc(khExtras(p).concat(u.a || []).join(", "))}</div>` : ""}${p.vet ? `<div class="ex"><b>${esc(p.vet.n)}</b>: ${esc(p.vet.t)}</div>` : ""}</div>`).join("")}` : "";
  }).join("");
  return khPrintShell(l.name, `${khFacName(l.faction)} · ${verName("kh")}`, `${khPts(l)} / ${khLimitOf(l)} pts · ${l.units.length} units`, body, "* irregular unit · Kings of War: Historical Army Builder");
}
function khPrintShell(name, fac, sum, body, foot) {
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(name)}</title><style>
  @page{margin:.3in}
  body{font:11px/1.35 Arial,Helvetica,sans-serif;color:#111;margin:0}
  .head{text-align:center;padding-bottom:6px;border-bottom:2px solid #111;margin-bottom:8px}
  .head h1{font:700 22px Georgia,serif;letter-spacing:.04em;text-transform:uppercase;margin:0}
  .head .fac{font:700 13px Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#555;margin:2px 0 6px}
  h2{font:700 14px Georgia,serif;letter-spacing:.1em;text-transform:uppercase;margin:10px 0 4px}
  .pu{break-inside:avoid;border:1px solid #999;border-radius:5px;overflow:hidden;margin-bottom:6px}
  .pu .t{display:flex;align-items:baseline;gap:8px;background:#222;color:#fff;padding:3px 6px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .pu .t b{font:700 13px Georgia,serif}
  .pu .t span{font-size:9px;color:#ccc}
  .pu .t em{font-style:normal;font-weight:700;margin-left:auto}
  table{border-collapse:collapse;width:100%;table-layout:fixed}
  th,td{border:1px solid #ddd;padding:1.5px 4px;text-align:center;font-size:10px}
  th{background:#ececec;font-size:8px;letter-spacing:.06em;text-transform:uppercase}
  .kw{text-align:center;font-style:italic;padding:2px 6px;font-size:9.5px}
  .ex{padding:1px 6px 3px;font-size:9px}
  .foot{text-align:center;color:#888;font-size:8px;margin-top:12px}
  </style></head><body><div class="head"><h1>${esc(name)}</h1><div class="fac">${esc(fac)}</div><b>${esc(sum)}</b></div>${body}
  <div class="foot">${esc(foot)} · Created by Ian McGonigal · Rules © Mantic Games</div></body></html>`;
}
function khHeaderPrint() {
  const l = khCurList();
  if (!l) { toast("Open an army, then press Print"); return; }
  const w = window.open("", "_blank");
  if (!w) { toast("Allow pop-ups to print the army"); return; }
  w.document.write(khPrintHtml(l));
  w.document.close();
  setTimeout(() => { w.focus(); w.print(); }, 300);
}

function khClick(e) {
  const hit = k => e.target.closest(`[${k}]`);
  const l = khCurList();
  let x;
  if (hit("data-openrules")) return;
  if ((x = hit("data-khfac"))) return khGo(khFacNav(x.dataset.khfac));
  if (hit("data-khback")) return khGo(khHomeNav());
  if ((x = hit("data-khnew"))) { if (x.dataset.khnew) return khGo(khListNav(khCreateList(x.dataset.khnew))); return khNewListDialog(); }
  if ((x = hit("data-khlist"))) { const f = khFindList(x.dataset.khlist); if (f) return khGo(khListNav(f)); }
  if ((x = hit("data-khadd"))) {
    e.preventDefault();
    if (!l) return;
    const [key, s] = x.dataset.khadd.split("|"), b = khBase(l.faction, key);
    if (!b) return;
    const why = khAddBlock(l, b, khRow(b, s));
    if (why) { toast(why); return; }
    l.units.push({u: key, s, o: [], a: [], v: ""}); khTouch(l); toast(`${b.name} added`);
    return;
  }
  if ((x = hit("data-khdup"))) {
    e.preventDefault();
    const i = +x.dataset.khdup, u = l && l.units[i];
    if (!u) return;
    const why = khDupWhy(l, u), n = khB(l, u).name, was = khIssues(l);
    if (why) { dupNo(n, why); return; }
    l.units.splice(i + 1, 0, khDup(u)); khTouch(l); dupOk(n, u.v ? [u.v] : [], dupNew(was, khIssues(l)));
    return;
  }
  if ((x = hit("data-khrm"))) { e.preventDefault(); if (l) { l.units.splice(+x.dataset.khrm, 1); khTouch(l); } return; }
  if (hit("data-khgoadd")) { tab = "add"; renderKH(); window.scrollTo(0, 0); return; }
  if ((x = hit("data-khdel"))) {
    if (!confirm("Delete this army?")) return;
    khLists = khLists.filter(q => q.id !== x.dataset.khdel); khSaveLists();
    return khGo(khNav.fac ? khFacNav(khNav.fac) : khHomeNav());
  }
}
function khChange(l, u, fn) {
  const old = JSON.stringify(u), was = khPts(l);
  fn(u);
  const p = khProfile(l, u);
  const ok = khArmyOptsFor(l, u).map(o => o.n);
  u.a = (u.a || []).filter(n => ok.includes(n) && (khTheme(l.faction).opts.find(o => o.n === n).who.split(";")[1] || p.r.s).includes(p.r.s));
  const now = khPts(l);
  if (now > khLimitOf(l) && now > was) { const o = JSON.parse(old); Object.assign(u, o); toast(`Over the ${khLimitOf(l)} point limit`); }
  khTouch(l);
}
$("#bar").addEventListener("change", e => {
  if (e.target.id !== "khLimit") return;
  const l = khCurList();
  if (l) { l.limit = +e.target.value; khTouch(l); }
});
document.querySelector("main").addEventListener("change", e => {
  if (game !== "kh") return;
  const l = khCurList(), t = e.target;
  if (!l) return;
  if (t.matches("[data-khmyth]")) { l.myth = t.checked; khTouch(l); return; }
  if (t.matches("[data-khsmall]")) { l.small = t.checked; khTouch(l); return; }
  if (t.matches("[data-khsize]")) { const u = l.units[+t.dataset.khsize]; if (u) khChange(l, u, x => { x.s = t.value; }); return; }
  if (t.matches("[data-khvet]")) { const u = l.units[+t.dataset.khvet]; if (u) khChange(l, u, x => { x.v = t.value; }); return; }
  if (t.matches("[data-khopt]")) {
    const m = /^(\d+):([oa]):(.*)$/.exec(t.dataset.khopt), u = m && l.units[+m[1]];
    if (!u) return;
    khChange(l, u, x => {
      const k = m[2], v = k === "o" ? +m[3] : m[3];
      x[k] = (x[k] || []).filter(y => y !== v);
      if (!t.checked) return;
      if (k === "o") {
        const os = khB(l, x).opts;
        x.o = x.o.filter(y => !(os[y].mount && os[v].mount));
      }
      x[k].push(v);
    });
  }
});
document.querySelector("main").addEventListener("toggle", e => {
  const d = e.target;
  if (d.matches && d.matches("details[data-khunit]")) {
    const l = khCurList(), u = l && l.units[+d.dataset.khunit];
    if (u) khOpenUnits[d.open ? "add" : "delete"](u);
    return;
  }
  if (!d.matches || !d.matches(".dz-addunit[data-khbase]")) return;
  if (d.open) {
    khOpenAdd.add(d.dataset.khbase);
    const body = d.querySelector(".dz-addbody"), l = khCurList();
    if (!body.innerHTML && l) body.innerHTML = khAddUnitHtml(l, khBase(l.faction, d.dataset.khbase));
  } else khOpenAdd.delete(d.dataset.khbase);
}, true);
