const DB = __DBDATA__;
const DB_T = DB.teams;
const dbTeam = id => DB_T.find(t => t.id === id) || DB_T[0];
const DB_PEOPLE = Object.fromEntries(DB.people.map(p => [p.id, p]));
const DB_STATS = ["Strength", "Agility", "Speed", "Skill", "Armour"];
const DB_KEY = {S: 0, A: 1, Sp: 2, Sk: 3, Ar: 4};
const DB_ROLES = [["Guard", "--hq"], ["Jack", "--troop"], ["Striker", "--spec"]];
const DB_EXTRA = [{k: "cards", n: "DreadBall Cards", c: 75}, {k: "dice", n: "Coaching Dice", c: 50}, {k: "asst", n: "Coaching Assistants", c: 80}, {k: "cheer", n: "Cheerleaders", c: 60}];
const DB_LIMITS = [600, 800, 1000, 1200, 1500, 2000];
const DB_LIMIT = 1000;
const DB_LS = "ewp_db_lists_v1";
const DB_CUR = "ewp_db_current_v1";
const dbOpenAdd = new Set();
const dbOpenUnits = new Set();
let dbLists = [];
try { dbLists = JSON.parse(store(true, DB_LS) || "[]"); } catch (e) { dbLists = []; }
if (!Array.isArray(dbLists)) dbLists = [];
const dbSaveLists = () => store(false, DB_LS, JSON.stringify(dbLists));
const dbFind = id => dbLists.find(l => l.id === id) || null;
const dbHomeNav = () => ({screen: "home", team: null, list: null});
const dbTeamNav = id => ({screen: "team", team: id, list: null});
const dbListNav = l => ({screen: "list", team: l.team, list: l.id});
const dbResumeNav = () => { const l = dbFind(store(true, DB_CUR)); return l ? dbListNav(l) : dbHomeNav(); };
let dbNav = dbResumeNav();
const dbCurList = () => dbNav.screen === "list" ? dbFind(dbNav.list) : null;
function dbGo(nav) { dbNav = nav; store(false, DB_CUR, nav.screen === "list" ? nav.list : ""); renderDB(); window.scrollTo(0, 0); }

const dbPic = n => `images/dreadball/${n}.webp`;
const dbLimitOf = l => (l && l.limit) || DB_LIMIT;
const dbPart = (b, ref) => { const [s, o] = ref.split(":"), sl = b.sl.find(x => x.k === s); return sl && sl.o.find(x => x.k === o); };
const dbBase = u => { const [t, k] = u.split(":"); return k ? {t: DB_T.find(x => x.id === t), k} : null; };
const dbKnown = u => { const b = dbBase(u); return b ? !!b.t && !!(b.t.b ? DB.parts[b.t.b].r : b.t.p).some(p => p.k === b.k) : !!DB_PEOPLE[u]; };
function dbApply(o, e) {
  if (e === "Mv") o.m++;
  else if (e in DB_KEY) o.s[DB_KEY[e]] = Math.max(3, o.s[DB_KEY[e]] - 1);
  else if (!o.a.includes(e)) o.a.push(e);
}
function dbPlayer(l, m) {
  const b = dbBase(m.u);
  if (!b) {
    const p = DB_PEOPLE[m.u];
    return {n: p.n, role: p.role, m: p.m, s: p.s.slice(), a: p.a.slice(), c: p.c, img: p.g[0], cap: p.t === "C", mvp: p.t === "M", giant: !!p.giant, alt: p.alt, lore: p.l, pg: p.pg, type: p.t === "C" ? `Captain, ${dbTeam(p.team).n}` : p.giant ? "Giant MVP" : "MVP", wiki: p.w};
  }
  const from = b.t, away = l && l.team !== from.id, cy = away && l.team === "revenants";
  let o;
  if (from.b) {
    const g = DB.parts[from.b], r = g.r.find(x => x.k === b.k), ex = g.ex.filter(x => x.k === b.k);
    o = {n: r.n, role: r.n, m: g.m, s: g.s.slice(), a: [], c: g.c + r.c, img: (ex[0] || g.ex[0]).g, build: from.b, parts: []};
    if (r.u) dbApply(o, r.u);
    (m.o || []).forEach(ref => { const q = dbPart(g, ref); if (q) { q.e.forEach(e => dbApply(o, e)); o.c += q.c; o.parts.push(q.n); } });
    const same = ex.find(x => x.o.map(y => y.join(":")).sort().join() === (m.o || []).slice().sort().join());
    if (same) o.img = same.g;
    if (o.a.includes("Keeper")) o.keep = true;
  } else {
    const p = from.p.find(x => x.k === b.k);
    o = {n: p.n, role: p.role, m: p.m, s: p.s.slice(), a: p.a.slice(), c: p.c, img: p.g[(m.v || 0) % p.g.length], form: !p.q && !p.c};
  }
  if (cy) { o.m--; o.s[1]++; o.a = o.a.filter(a => a !== "Pacifist" && a !== "Honourable").concat(["Quick Recovery", "Won't Stay Down"].filter(a => !o.a.includes(a))); }
  else if (away) o.c += l.team === "rebs" ? 20 : 60;
  o.type = `${from.n}${away ? (cy ? ", rebuilt" : ", transfer") : ""}`;
  o.away = away;
  o.wiki = from.w;
  return o;
}
const dbUnitCost = (l, m) => dbPlayer(l, m).c;
const dbExtras = l => DB_EXTRA.reduce((a, x) => a + (l.x[x.k] || 0) * x.c, 0);
const dbPts = l => l.units.reduce((a, m) => a + dbUnitCost(l, m), 0) + dbExtras(l);
const dbHeads = l => l.units.reduce((a, m) => a + (m.u === "gemini" ? 2 : 1), 0);
const dbTeamMax = (l, u) => { const b = dbBase(u); if (!b) return 1; if (b.t.b) return b.t.b === "kryptics" ? {g: 4, j: 6, s: 4}[b.k] : 14; const p = b.t.p.find(x => x.k === b.k); return l.team === b.t.id ? p.q * 2 : l.team === "revenants" ? p.q : 14; };
function dbIssues(l) {
  const out = [], pts = dbPts(l), lim = dbLimitOf(l), t = dbTeam(l.team);
  if (pts > lim) out.push(`${pts - lim} mc over the budget`);
  if (!l.units.length) return out;
  if (dbHeads(l) > 14) out.push(`${dbHeads(l)} Players, but a team may have only 14`);
  [...new Set(l.units.map(m => m.u))].forEach(u => { const n = l.units.filter(m => m.u === u).length, max = dbTeamMax(l, u); if (n > max) out.push(`${n} x ${dbPlayer(l, {u}).n}, but only ${max} allowed`); });
  const caps = l.units.filter(m => DB_PEOPLE[m.u] && DB_PEOPLE[m.u].t === "C");
  if (caps.length > 1) out.push(`${caps.length} Captains, but only 1 is allowed`);
  if (t.id === "kolossals" && l.x.dice) out.push("The Kolossals cannot buy Coaching Dice");
  l.units.forEach(m => {
    const b = dbBase(m.u);
    if (!b || !b.t.b) return;
    const g = DB.parts[b.t.b], o = m.o || [], nm = dbPlayer(l, m).n;
    g.sl.filter(s => s.q).forEach(s => { const n = o.filter(x => x.startsWith(s.k + ":")).length; if (n < s.x) out.push(`${nm} needs ${s.x === 1 ? "one" : "two"} ${s.k === "legs" ? "set of legs" : s.n.toLowerCase()}`); });
    if (b.t.b === "kryptics" && !o.length) out.push(`${nm} needs a mutation`);
    if (b.t.b === "brutes" && b.k !== "g" && o.filter(x => x.startsWith("arms:")).length === 2 && !o.some(x => { const q = dbPart(g, x); return q && q.st; })) out.push(`${nm} needs a Hand, Claw, Launcher or Glove`);
  });
  if (t.b === "kryptics") {
    DB_ROLES.forEach(([r]) => { const n = l.units.filter(m => dbPlayer(l, m).role === r && dbBase(m.u)).length; if (n < 2) out.push(`Needs at least 2 ${r}s, this team has ${n}`); });
    const seen = new Set();
    l.units.filter(m => dbBase(m.u) && (m.o || []).length).forEach(m => { const k = m.u + (m.o || []).slice().sort().join(); if (seen.has(k)) out.push("Two Mutants are exactly alike"); seen.add(k); });
  }
  return [...new Set(out)];
}
function dbStatus(l) {
  if (!l.units.length) return {cls: "warn", txt: "No Players yet"};
  const n = dbIssues(l).length;
  return n ? {cls: "bad", txt: n === 1 ? "1 thing to fix" : `${n} things to fix`} : {cls: "ok", txt: "Legal team"};
}

const dbP = (n, t) => `<p><b>${esc(n)}:</b> ${esc(t)}</p>`;
const dbThumb = p => `<img class="thumb" src="${esc(dbPic(p.img))}" alt="" loading="lazy" onerror="this.outerHTML='<span class=&quot;thumb none&quot;></span>'">`;
const dbStatRow = p => `<div class="dz-stats kc-stats db-stats"><div><b>Move</b><span>${p.m}</span></div>${DB_STATS.map((n, i) => `<div><b>${n}</b><span>${p.s[i]}+</span></div>`).join("")}</div>`;
const dbWiki = (slug, txt) => slug ? `<a class="dz-btn small" href="wiki.html#${encodeURIComponent(slug)}">📚 ${esc(txt || "Wiki")}</a>` : "";
const DB_BONUS = {Guard: "+1 on Strength and Armour tests", Jack: "+1 on Speed tests", Striker: "+1 on Agility and Skill tests"};
function dbUnitHtml(p, m, u) {
  const more = m && dbBase(m.u) && !p.build && dbBase(m.u).t.p.find(x => x.k === dbBase(m.u).k).g.length > 1;
  return `<article class="dz-unit kh-unit"><div class="uimg"><img src="${esc(dbPic(p.img))}" alt="${esc(p.n)} miniature" loading="lazy" onerror="this.parentNode.remove()"></div><header><h4>${esc(p.n)}</h4><span class="dz-pts">${p.form ? "form" : p.c + " mc"}</span><span class="dz-pts">${esc(p.role)}</span></header>
    <p class="vg-line">${esc(p.type)} · ${esc(DB_BONUS[p.role])}</p>${dbStatRow(p)}
    ${(p.alt || []).map(a => `<p class="vg-line">${esc(a.n)} (${esc(a.role)})</p>${dbStatRow(a)}`).join("")}
    ${p.a.map(a => dbP(a, DB.ab[a])).join("")}${p.lore ? `<p class="hint">${esc(p.lore)}</p>` : ""}${m && p.build ? dbPartsHtml(p, m) : ""}
    <div class="kc-acts"><button class="dz-btn small" data-dbcard="${esc(u)}${m ? "|" + esc(m.id) : ""}">Card</button>${more ? `<button class="dz-btn small" data-dbpose="${esc(m.id)}">Next picture</button>` : ""}${dbWiki(p.wiki)}</div></article>`;
}
function dbPartsHtml(p, m) {
  const g = DB.parts[p.build], k = dbBase(m.u).k, eff = q => q.e.map(e => e === "Mv" ? "Move" : e in DB_KEY ? DB_STATS[DB_KEY[e]] : e).join(", ") || "no change";
  return g.sl.map(s => {
    const mine = (m.o || []).filter(x => x.startsWith(s.k + ":")), os = s.o.filter(q => !q.for || q.for.includes(k));
    return Array.from({length: s.x}, (_, i) => `<div class="kh-f"><b>${esc(s.n)}${s.x > 1 ? " " + (i + 1) : ""}</b><select data-dbpart="${esc(m.id)}|${esc(s.k)}|${i}"><option value="">None</option>${os.map(q => `<option value="${esc(s.k + ":" + q.k)}"${mine[i] === s.k + ":" + q.k ? " selected" : ""}>${esc(q.n)}${q.st ? " *" : ""}: ${esc(eff(q))} (${q.c} mc)</option>`).join("")}</select></div>`).join("");
  }).join("") + `<p class="hint">${esc(g.note)}</p>`;
}
function dbCardHtml(p, col) {
  return `<div class="db-card" style="--c:${col}"><div class="db-ctop"><div class="db-cpic"><img src="${esc(dbPic(p.img))}" alt="" onerror="this.remove()"></div><div class="db-cinf"><h3>${esc(p.n)}</h3><div class="db-crole">${esc(p.role)}${p.cap ? " · Captain" : p.mvp ? " · MVP" : ""}<b>${p.form ? "" : p.c + " mc"}</b></div>
    <table><tr><th>Mv</th>${["Str", "Agi", "Spd", "Skl", "Arm"].map(s => `<th>${s}</th>`).join("")}</tr><tr><td>${p.m}</td>${p.s.map(s => `<td>${s}+</td>`).join("")}</tr></table><p>${esc(p.a.join(", ") || "No special abilities")}</p></div></div>
    <div class="db-cbody"><p><b>${esc(p.role)}</b> - ${esc(DB_BONUS[p.role])}.</p>${p.parts && p.parts.length ? `<p><b>Built with</b> - ${esc(p.parts.join(", "))}</p>` : ""}${p.a.map(a => `<p><b>${esc(a)}</b> - ${esc(DB.ab[a])}</p>`).join("")}</div><div class="db-cfoot">${esc(p.type)}</div></div>`;
}
function dbShowCard(u, mid) {
  const l = mid ? dbCurList() : null, m = l ? l.units.find(x => x.id === mid) : {u};
  if (!m || !dbKnown(m.u)) return;
  const p = dbPlayer(l, m), b = dbBase(m.u), t = b ? b.t : DB_PEOPLE[m.u].team ? dbTeam(DB_PEOPLE[m.u].team) : null;
  modal(p.n, dbCardHtml(p, t ? t.c : "#c9a227"), o => o.classList.add("vg-modal"));
}
const dbSwatch = (t, v) => `<div class="grp dz-grp"><i class="sw" style="background:var(${v})"></i>${esc(t)}</div>`;
const dbSub = p => [p.role, `Move ${p.m}`, p.s.map(s => s + "+").join(" ")].concat(p.parts && p.parts.length ? p.parts.join(", ") : [], p.a).join(" · ");
function dbRow(p, u, attr, id, open, right, m) {
  return `<details class="dz-addunit" ${attr}="${esc(id)}"${open ? " open" : ""}><summary class="prow">${dbThumb(p)}<div class="nm"><b>${esc(p.n)}</b><span class="sub">${esc(dbSub(p))}</span></div><span class="cost">${p.form ? "" : p.c + " mc"}</span>${right}</summary>${open ? `<div class="dz-addbody">${dbUnitHtml(p, m, u)}</div>` : `<div class="dz-addbody" data-dblazy></div>`}</details>`;
}
const dbTeamUnits = t => (t.b ? DB.parts[t.b].r : t.p).map(p => `${t.id}:${p.k}`);
const dbCapOf = tid => DB.people.find(p => p.team === tid);
function dbGroups(xs, row, l) {
  return DB_ROLES.map(([r, v]) => { const g = xs.filter(x => dbPlayer(l, x.u ? x : {u: x}).role === r); return g.length ? dbSwatch(r + "s", v) + g.map(row).join("") : ""; }).join("");
}
function dbListCards(tid) {
  const ls = dbLists.filter(l => tid === null || l.team === tid);
  if (!ls.length) return `<p class="dz-note">No saved teams yet.</p>`;
  return `<div class="dz-grid">${ls.map(l => `<button class="dz-card dz-fac" style="--c:${dbTeam(l.team).c}" data-dblist="${esc(l.id)}"><b>${esc(l.name)}</b><span>${esc(dbTeam(l.team).n)}</span><span>${dbPts(l)} / ${dbLimitOf(l)} mc · ${dbHeads(l)} Players</span></button>`).join("")}</div>`;
}
const dbFace = t => t.b ? DB.parts[t.b].ex[0].g : t.p[0].g[0];
const dbTile = t => `<button class="dz-card dz-fac kc-tile" style="--c:${t.c}" data-dbteam="${esc(t.id)}"><img class="kh-fimg" src="${esc(dbPic(dbFace(t)))}" alt="" loading="lazy" onerror="this.remove()"><b>${esc(t.n)}</b><span>${esc(t.r)}</span></button>`;
function dbHome() {
  return `<img class="vg-banner" src="${dbPic("team-allstars")}" alt="Neo-bots on the pitch" onerror="this.remove()"><h2>${verName("db")}</h2>
    <p>The hardest-hitting sport in the galaxy. Pick a team of Guards, Jacks and Strikers, and get the ball into the Strike Zone.</p>
    <p class="k4-soon"><b>Not in the free documents:</b> the league rules, most event cards and the abilities of Coaching Assistants. They can be added when the full books are uploaded.</p>
    <div class="dz-actions"><button class="dz-btn primary" data-dbnewdlg>New team</button> <button class="dz-btn" data-openrules="getting started">📖 Rules</button> <button class="dz-btn" data-openrules="player abilities">📖 Abilities</button> <a class="dz-btn" href="wiki.html#dreadball">📚 Warpath Wiki</a></div>
    <h3 class="dz-h3">My teams</h3>${dbListCards(null)}
    <h3 class="dz-h3">Teams</h3><div class="dz-grid">${DB_T.map(dbTile).join("")}</div>
    <h3 class="dz-h3">MVPs for hire</h3><p class="hint">Stars that any team may hire. Giants are too big for one hex.</p>${dbGroups(DB.people.filter(p => p.t === "M").map(p => p.id), u => dbRow(dbPlayer(null, {u}), u, "data-dbview", u, false, ""))}`;
}
const dbAdvHtml = t => `<div class="db-advs">${t.v.map(([n, v]) => `<div class="vg-tw"><table class="vg-t"><thead><tr><th>Die</th><th>${esc(n)}</th></tr></thead><tbody>${v.map((x, i) => `<tr><td>${i + 1}</td><td>${esc(x === "Choose" ? "Choose from this list" : /^(Strength|Agility|Speed|Skill|Move)/.test(x) ? x + " bonus" : x)}</td></tr>`).join("")}</tbody></table></div>`).join("")}</div>`;
function dbRecText(t) {
  if (t.b) return "Build your own Players from the parts below.";
  const x = t.x;
  return t.p.filter(p => p.q).map(p => `${p.q} x ${p.n}`).concat(DB_EXTRA.map((e, i) => x[i] ? `${x[i]} x ${x[i] === 1 ? e.n.replace(/s$/, "").replace("Dice", "Die") : e.n}` : "").filter(Boolean)).join(", ");
}
function dbTeamPage(id) {
  const t = dbTeam(id), cap = dbCapOf(id), g = t.b && DB.parts[t.b], eff = q => q.e.map(e => e === "Mv" ? "Move" : e in DB_KEY ? DB_STATS[DB_KEY[e]] : e).join(", ") || "No change";
  return `<button class="dz-back" data-dbback>‹ Teams</button>${t.img ? `<img class="vg-banner" src="${dbPic(t.img)}" alt="${esc(t.n)}" onerror="this.remove()">` : ""}<h2>${esc(t.n)}</h2><p class="vg-line">${esc(t.r)}</p><p>${esc(t.y)}</p><p>${esc(t.l)}</p>
    <div class="dz-actions"><button class="dz-btn primary" data-dbrec="${esc(id)}">${t.b ? "Team from the examples" : "Recommended team"}</button> <button class="dz-btn" data-dbnew="${esc(id)}">Empty team</button> ${t.w ? `<a class="dz-btn" href="wiki.html#${encodeURIComponent(t.w)}">📚 ${esc(t.n)} in the wiki</a>` : ""}</div>
    <p class="hint">${t.b ? "" : "Recommended: "}${esc(dbRecText(t))}</p>
    ${t.t ? `<h3 class="dz-h3">Team rule</h3>${dbP(...t.t)}` : ""}
    <h3 class="dz-h3">My teams</h3>${dbListCards(id)}
    <h3 class="dz-h3">Players</h3>${dbGroups(dbTeamUnits(t), u => dbRow(dbPlayer(null, {u}), u, "data-dbview", u, false, ""))}
    ${g ? `<p>${esc(g.note)}</p>${g.sl.map(s => `<h4>${esc(s.n)}</h4><div class="vg-tw"><table class="vg-t db-parts"><thead><tr><th></th><th>Part</th><th>Gives</th><th>Cost</th></tr></thead><tbody>${s.o.map(q => `<tr><td>${q.g ? `<img src="${dbPic(q.g)}" alt="" loading="lazy">` : ""}</td><td>${esc(q.n)}${q.st ? " *" : ""}</td><td>${esc(eff(q))}</td><td>${q.c}</td></tr>`).join("")}</tbody></table></div>`).join("")}
    <h4>Example Players</h4><div class="db-exs">${g.ex.map(x => `<figure><img src="${dbPic(x.g)}" alt="" loading="lazy"><figcaption><b>${esc(g.r.find(r => r.k === x.k).n)}</b> ${esc(x.o.map(o => dbPart(g, o.join(":")).n).join(", "))}</figcaption></figure>`).join("")}</div>` : ""}
    ${cap ? `<h3 class="dz-h3">Captain</h3>${dbRow(dbPlayer(null, {u: cap.id}), cap.id, "data-dbview", cap.id, false, "")}` : ""}
    <h3 class="dz-h3">Advancement tables</h3>${dbAdvHtml(t)}`;
}
function dbListPage(l) {
  const iss = dbIssues(l), empty = window.innerWidth <= 900 ? `No Players yet.<br><br><button class="tbtn primary" data-dbgoadd>Add Players</button>` : "No Players yet. Pick them from the Add Units list on the right.";
  return `<div class="panel"><div class="ph"><h2>Players</h2><span class="cpts">${dbHeads(l)} Players · ${dbPts(l)} mc</span></div><div class="dz-body">
    ${iss.map(t => `<p class="dz-note dz-over">${esc(t)}.</p>`).join("")}
    ${l.units.length ? dbGroups(l.units, m => { const p = dbPlayer(l, m); return dbRow(p, m.u, "data-dbunit", m.id, dbOpenUnits.has(m.id), `${p.form ? "" : dupBtn("dbdup", m.id, p.n, dbWhy(l, m))}<button class="ibtn danger" data-dbrm="${esc(m.id)}" title="Remove" aria-label="Remove ${esc(p.n)}">✕</button>`, m); }, l) + `<p class="hint dz-pickhint">Tap a Player for the picture, stats and abilities.</p>` : `<p class="dz-note">${empty}</p>`}
    ${dbSwatch("Coaching and support", "--sup")}${DB_EXTRA.map(x => `<div class="db-ex"><span><b>${esc(x.n)}</b><small>${x.c} mc each</small></span><button class="ibtn" data-dbx="${x.k}|-1" aria-label="One less"${l.x[x.k] ? "" : " disabled"}>−</button><b>${l.x[x.k] || 0}</b><button class="ibtn" data-dbx="${x.k}|1" aria-label="One more">+</button></div>`).join("")}
    <div class="dz-actions"><button class="dz-btn danger" data-dbdel="${esc(l.id)}">Delete team</button></div></div></div>`;
}
let dbXfer = "";
function dbWhy(l, m) {
  const p = dbPlayer(l, m), left = dbLimitOf(l) - dbPts(l);
  return p.c > left ? `Only ${Math.max(0, left)} mc left` : dbHeads(l) >= 14 ? "A team may have only 14 Players" : l.units.filter(q => q.u === m.u).length >= dbTeamMax(l, m.u) ? "You have the most allowed" : p.cap && l.units.some(q => DB_PEOPLE[q.u] && DB_PEOPLE[q.u].t === "C") ? "Only one Captain allowed" : "";
}
function dbAddHtml(l) {
  const cap = dbCapOf(l.team), t = dbTeam(l.team);
  const row = u => {
    const p = dbPlayer(l, {u});
    if (p.form) return "";
    const why = dbWhy(l, {u});
    return dbRow(p, u, "data-dbbase", u, dbOpenAdd.has(u), `<button class="add" data-dbadd="${esc(u)}"${why ? ` disabled title="${esc(why)}"` : ` title="Add to team"`} aria-label="Add ${esc(p.n)}">+</button>`);
  };
  const x = DB_T.find(q => q.id === dbXfer && q.id !== l.team);
  return dbGroups(dbTeamUnits(t), row, l) + (cap ? dbSwatch("Captain", "--hq") + row(cap.id) : "") +
    `<details class="vg-mercs" data-dbopen="mvps"${dbOpenAdd.has("mvps") ? " open" : ""}><summary>MVPs</summary><p class="hint">Each MVP can be hired once.</p>${dbGroups(DB.people.filter(p => p.t === "M").map(p => p.id), row, l)}</details>
    <details class="vg-mercs" data-dbopen="xfer"${dbOpenAdd.has("xfer") ? " open" : ""}><summary>${l.team === "revenants" ? "Players from other teams" : "Transfers"}</summary><p class="hint">${l.team === "revenants" ? "Rebuilt Players cost no more, but lose 1 Move and 1 Agility." : `A Player from another team costs ${l.team === "rebs" ? 20 : 60} mc extra.`}</p><select id="dbXfer"><option value="">Choose a team</option>${DB_T.filter(q => q.id !== l.team && !q.b).map(q => `<option value="${q.id}"${q.id === dbXfer ? " selected" : ""}>${esc(q.n)} (${esc(q.r)})</option>`).join("")}</select>${x ? dbTeamUnits(x).map(row).join("") : ""}</details>`;
}
function dbSummaryHtml(l) {
  const t = dbTeam(l.team), ps = l.units.map(m => dbPlayer(l, m)), kinds = [], keys = new Set();
  ps.forEach(p => { const k = p.n + p.c + p.a.join() + p.s.join(); if (!keys.has(k)) { keys.add(k); kinds.push(p); } });
  return `<p class="dz-note">${esc(t.n)} · ${dbPts(l)} / ${dbLimitOf(l)} mc · ${esc(dbStatus(l).txt)}</p>
    <div class="vg-tw"><table class="vg-t"><thead><tr><th>Role</th><th>Players</th></tr></thead><tbody>${DB_ROLES.map(([r]) => `<tr><td>${r}s</td><td>${ps.filter(p => p.role === r).length}</td></tr>`).join("")}</tbody></table></div>
    <p class="hint">Only six are on the pitch at once. The rest wait on the Subs' Bench.</p>
    ${kinds.length ? `<div class="ff-wpwrap"><table class="dz-wp kh-tbl"><thead><tr><th>Player</th>${["Mv", "Str", "Agi", "Spd", "Skl", "Arm"].map(s => `<th>${s}</th>`).join("")}</tr></thead><tbody>${kinds.map(p => `<tr><td style="white-space:normal">${esc(p.n)}</td><td>${p.m}</td>${p.s.map(s => `<td>${s}+</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : ""}
    ${t.t ? `<div class="side-sec"><h3>Team rule</h3>${dbP(...t.t)}</div>` : ""}
    <details class="kh-rules"><summary>Advancement tables</summary>${dbAdvHtml(t)}</details>
    <div class="side-sec"><h3>Rules and lore</h3><div class="kc-acts"><button class="tbtn" data-openrules="getting started">📖 Rules</button> <button class="tbtn" data-openrules="building a team">📖 Building a team</button> ${t.w ? `<a class="tbtn" href="wiki.html#${encodeURIComponent(t.w)}">📚 ${esc(t.n)}</a>` : ""}</div></div>`;
}
function dbBarHtml(l) {
  const pts = dbPts(l), lim = dbLimitOf(l), left = lim - pts, st = dbStatus(l);
  return `<div class="field"><label for="dbLimit">Budget</label><select id="dbLimit">${DB_LIMITS.map(v => `<option value="${v}"${v === lim ? " selected" : ""}>${v}</option>`).join("")}</select></div>
    <div class="pts"><div class="ptsline"><span>${pts} / ${lim} mc</span><span class="left">${left >= 0 ? left + " to spend" : (-left) + " over"}</span></div>
    <div class="meter ${pts > lim ? "over" : ""}"><i style="width:${Math.min(100, pts / lim * 100)}%"></i></div></div>
    <div class="status ${st.cls}"><span class="dot"></span>${esc(st.txt)}</div>`;
}
function dbClean(l) {
  l.units = (l.units || []).filter(m => m && dbKnown(m.u));
  l.x = l.x || {};
}
function renderDB() {
  const n = dbNav, l = dbCurList();
  dbLists.forEach(dbClean);
  document.documentElement.style.setProperty("--fac", l || n.team ? dbTeam(l ? l.team : n.team).c : "#37b7c9");
  $("#app").classList.toggle("dz-nolist", !l);
  if (!l) tab = "list";
  $("#listName").disabled = !l;
  $("#listName").value = l ? l.name : "";
  $("#tabs [data-t=\"list\"]").innerHTML = l ? `Players<small>${dbPts(l)} / ${dbLimitOf(l)}</small>` : "Units";
  $("#bar").innerHTML = l ? dbBarHtml(l) : "";
  $("#colAdd").innerHTML = l ? `<div class="panel picker"><div class="ph"><h2>Add Units</h2></div><div class="dz-body">${dbAddHtml(l)}</div></div>` : "";
  $("#colInfo").innerHTML = l ? `<div class="panel"><div class="ph"><h2>Summary</h2></div><div class="dz-body">${dbSummaryHtml(l)}</div></div>` : "";
  $("#colList").innerHTML = l ? dbListPage(l) : `<div class="dz-wrap">${n.screen === "team" ? dbTeamPage(n.team) : dbHome()}</div>`;
  document.querySelectorAll(".col[data-tab]").forEach(c => c.classList.toggle("on", c.dataset.tab === tab));
  document.querySelectorAll("#tabs button[data-t]").forEach(b => b.classList.toggle("on", b.dataset.t === tab));
}
function dbTouch(l) { l.updated = Date.now(); dbSaveLists(); renderDB(); }
function dbRecommended(id) {
  const t = dbTeam(id), units = [], x = {};
  if (t.b) {
    const l = {team: id, units: [], x: {}}, ex = DB.parts[t.b].ex, add = q => ({id: uidGen(), u: `${id}:${q.k}`, o: q.o.map(o => o.join(":"))});
    ex.forEach(q => l.units.push(add(q)));
    if (t.b === "brutes") ["s", "j", "g"].forEach(k => { const c = ex.filter(q => q.k === k).map(add).sort((a, b) => dbUnitCost(l, a) - dbUnitCost(l, b))[0]; if (dbPts(l) + dbUnitCost(l, c) <= DB_LIMIT) l.units.push(c); });
    x.dice = Math.min(3, Math.floor((DB_LIMIT - dbPts(l)) / 50));
    if (x.dice < 0) x.dice = 0;
    return {units: l.units, x};
  }
  t.p.forEach(p => { for (let i = 0; i < p.q; i++) units.push({id: uidGen(), u: `${id}:${p.k}`, v: i}); });
  DB_EXTRA.forEach((e, i) => { if (t.x[i]) x[e.k] = t.x[i]; });
  return {units, x};
}
function dbCreate(id, rec) {
  const l = Object.assign({id: uidGen(), name: rec ? dbTeam(id).n : `My ${dbTeam(id).n}`, team: id, limit: DB_LIMIT, units: [], x: {}, updated: Date.now()}, rec ? dbRecommended(id) : {});
  dbLists.unshift(l); dbSaveLists(); dbOpenUnits.clear(); dbOpenAdd.clear();
  return l;
}
function dbNewDialog() {
  return modal("New team", `<div class="dz-wrap"><label class="kh-opt"><input type="checkbox" data-rec checked><span>Start with the recommended Players</span></label><h3 class="dz-h3">Choose a team</h3><div class="facgrid">${DB_T.map(t => `<button class="facbtn" style="--c:${t.c}" data-f="${esc(t.id)}"><b>${esc(t.n)}</b><small>${esc(t.r)}</small></button>`).join("")}</div></div>`, o => {
    o.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { const l = dbCreate(b.dataset.f, o.querySelector("[data-rec]").checked); o.remove(); dbGo(dbListNav(l)); });
  });
}
function dbOpenLists() {
  const rows = dbLists.map(l => `<div class="lrow"><div class="nm" data-open="${esc(l.id)}"><b>${esc(l.name)}</b><small>${esc(dbTeam(l.team).n)} · ${dbPts(l)} / ${dbLimitOf(l)} mc</small></div></div>`).join("");
  return modal("My teams", `<button class="tbtn primary" data-new style="margin-bottom:12px">+ New team</button>${rows || `<p class="hint">No saved teams yet.</p>`}<p class="hint">Teams are saved in this browser automatically.</p>`, o => {
    o.querySelector("[data-new]").onclick = () => { o.remove(); dbNewDialog(); };
    o.querySelectorAll("[data-open]").forEach(b => b.onclick = () => { const l = dbFind(b.dataset.open); o.remove(); if (l) dbGo(dbListNav(l)); });
  });
}
const dbExtraLines = l => DB_EXTRA.filter(x => l.x[x.k]).map(x => `${l.x[x.k]} x ${x.n} (${l.x[x.k] * x.c})`);
function dbShareText(l) {
  return [`${l.name} (${dbTeam(l.team).n}, DreadBall)`, `${dbPts(l)} / ${dbLimitOf(l)} mc, ${dbHeads(l)} Players`].concat(l.units.map(m => { const p = dbPlayer(l, m); return `- ${p.n}${p.n === p.role ? "" : `, ${p.role}`}${p.parts && p.parts.length ? `: ${p.parts.join(", ")}` : ""} (${p.c})`; }), dbExtraLines(l).map(x => "- " + x)).join("\n");
}
function dbHeaderExport() { const l = dbCurList(); if (l) dzExport(l); else toast("Open a team, then press Export"); }
function dbHeaderShare() {
  const l = dbCurList();
  if (!l) { toast("Open a team, then press Share"); return; }
  navigator.clipboard.writeText(dbShareText(l)).then(() => toast("Team text copied"), () => toast("Could not copy the team"));
}
function dbPrintHtml(l) {
  const line = (n, t) => `<div class="ex"><b>${esc(n)}:</b> ${esc(t)}</div>`, ps = l.units.map(m => dbPlayer(l, m)), t = dbTeam(l.team), seen = {};
  ps.forEach(p => { const k = [p.n, p.c, p.a, p.s, p.parts].join("|"); (seen[k] = seen[k] || {p, n: 0}).n++; });
  const abs = [...new Set(ps.flatMap(p => p.a))].sort();
  const body = DB_ROLES.map(([r]) => { const g = Object.values(seen).filter(x => x.p.role === r); return g.length ? `<h2>${r}s</h2>${g.map(({p, n}) => `<div class="pu"><div class="t"><b>${n > 1 ? n + " x " : ""}${esc(p.n)}</b><span>${esc(p.type)}</span><em>${p.c} mc</em></div><table><tr><th>Move</th>${DB_STATS.map(s => `<th>${s}</th>`).join("")}</tr><tr><td>${p.m}</td>${p.s.map(s => `<td>${s}+</td>`).join("")}</tr></table>${p.parts && p.parts.length ? line("Built with", p.parts.join(", ")) : ""}${p.a.length ? line("Abilities", p.a.join(", ")) : ""}</div>`).join("")}` : ""; }).join("") +
    (dbExtraLines(l).length ? `<h2>Coaching and support</h2><div class="pu">${dbExtraLines(l).map(x => `<div class="ex">${esc(x)} mc</div>`).join("")}</div>` : "") + (t.t ? `<h2>Team rule</h2><div class="pu">${line(...t.t)}</div>` : "") + (abs.length ? `<h2>Abilities</h2><div class="pu">${abs.map(a => line(a, DB.ab[a])).join("")}</div>` : "");
  return khPrintShell(l.name, `${t.n} · ${verName("db")}`, `${dbPts(l)} / ${dbLimitOf(l)} mc · ${dbHeads(l)} Players`, body, "DreadBall Team Builder");
}
function dbHeaderPrint() {
  const l = dbCurList();
  if (!l) { toast("Open a team, then press Print"); return; }
  const w = window.open("", "_blank");
  if (!w) { toast("Allow pop-ups to print the team"); return; }
  w.document.write(dbPrintHtml(l));
  w.document.close();
  setTimeout(() => { w.focus(); w.print(); }, 300);
}
function dbClick(e) {
  const hit = k => e.target.closest(`[${k}]`), l = dbCurList();
  let x;
  if (hit("data-openrules")) return;
  if ((x = hit("data-dbcard"))) return dbShowCard(...x.dataset.dbcard.split("|"));
  if (hit("data-dbnewdlg")) return dbNewDialog();
  if ((x = hit("data-dbteam"))) return dbGo(dbTeamNav(x.dataset.dbteam));
  if (hit("data-dbback")) return dbGo(dbHomeNav());
  if ((x = hit("data-dbrec"))) return dbGo(dbListNav(dbCreate(x.dataset.dbrec, true)));
  if ((x = hit("data-dbnew"))) return dbGo(dbListNav(dbCreate(x.dataset.dbnew, false)));
  if ((x = hit("data-dblist"))) { const f = dbFind(x.dataset.dblist); if (f) return dbGo(dbListNav(f)); }
  if ((x = hit("data-dbadd"))) {
    e.preventDefault();
    if (!l || x.disabled) return;
    const u = x.dataset.dbadd, m = {id: uidGen(), u, v: l.units.filter(q => q.u === u).length};
    if (dbPlayer(l, m).build) { m.o = []; dbOpenUnits.add(m.id); }
    l.units.push(m); dbTouch(l); toast(`${dbPlayer(l, m).n} added`);
    return;
  }
  if ((x = hit("data-dbdup"))) {
    e.preventDefault();
    const i = l ? l.units.findIndex(m => m.id === x.dataset.dbdup) : -1, m = l && l.units[i];
    if (!m) return;
    const n = dbPlayer(l, m).n, why = dbWhy(l, m), was = dbIssues(l);
    if (why) { dupNo(n, why); return; }
    l.units.splice(i + 1, 0, Object.assign(JSON.parse(JSON.stringify(m)), {id: uidGen()}, dbPlayer(l, m).build ? {} : {v: l.units.filter(q => q.u === m.u).length})); dbTouch(l); dupOk(n, [], dupNew(was, dbIssues(l)));
    return;
  }
  if ((x = hit("data-dbrm"))) { e.preventDefault(); if (l) { l.units = l.units.filter(m => m.id !== x.dataset.dbrm); dbTouch(l); } return; }
  if ((x = hit("data-dbx"))) { if (l) { const [k, d] = x.dataset.dbx.split("|"); l.x[k] = Math.max(0, Math.min(9, (l.x[k] || 0) + +d)); dbTouch(l); } return; }
  if ((x = hit("data-dbpose"))) { const m = l && l.units.find(q => q.id === x.dataset.dbpose); if (m) { m.v = (m.v || 0) + 1; dbTouch(l); } return; }
  if (hit("data-dbgoadd")) { tab = "add"; renderDB(); window.scrollTo(0, 0); return; }
  if ((x = hit("data-dbdel"))) {
    if (!confirm("Delete this team?")) return;
    dbLists = dbLists.filter(q => q.id !== x.dataset.dbdel); dbSaveLists();
    return dbGo(dbHomeNav());
  }
}
document.querySelector("main").addEventListener("toggle", e => {
  const d = e.target;
  if (!d.matches) return;
  const set = (s, k) => s[d.open ? "add" : "delete"](k);
  if (d.matches("details[data-dbopen]")) set(dbOpenAdd, d.dataset.dbopen);
  const box = d.querySelector(":scope > [data-dblazy]"), l = dbCurList();
  if (d.matches("details[data-dbunit]")) set(dbOpenUnits, d.dataset.dbunit);
  else if (d.matches("details[data-dbbase]")) set(dbOpenAdd, d.dataset.dbbase);
  if (d.open && box) {
    const m = d.dataset.dbunit && l ? l.units.find(q => q.id === d.dataset.dbunit) : null, u = m ? m.u : d.dataset.dbbase || d.dataset.dbview;
    if (u) { box.innerHTML = dbUnitHtml(dbPlayer(l, m || {u}), m, u); box.removeAttribute("data-dblazy"); }
  }
}, true);
document.addEventListener("change", e => {
  if (game !== "db") return;
  const l = dbCurList(), t = e.target;
  if (!l) return;
  if (t.id === "dbLimit") { l.limit = +t.value; dbTouch(l); return; }
  if (t.id === "dbXfer") { dbXfer = t.value; dbOpenAdd.add("xfer"); renderDB(); return; }
  if (t.dataset.dbpart) {
    const [id, s, i] = t.dataset.dbpart.split("|"), m = l.units.find(q => q.id === id);
    if (!m) return;
    const mine = (m.o || []).filter(x => x.startsWith(s + ":"));
    mine[+i] = t.value;
    const keep = mine.filter(Boolean), uniq = s === "arms" ? keep : [...new Set(keep)];
    m.o = (m.o || []).filter(x => !x.startsWith(s + ":")).concat(uniq);
    dbTouch(l);
  }
});
