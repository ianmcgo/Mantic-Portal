const SS = __SSDATA__;
const SS_BY = Object.fromEntries(SS.units.map(u => [u.id, u]));
const SS_SIDES = [{id: "crew", n: "Mercenaries", kind: "Crew", color: "#3fa7d6", img: "rules/crew", l: "Six specialists hired by Blaine for one job: break into the Mazon Labs base on Eiras, take the research and get out alive."}, {id: "nexus", n: "The Nexus", kind: "Nexus force", color: "#cf4037", img: "rules/bosses", l: "The base fights back. Guards, corporate soldiers, escaped test subjects and the people who run the labs."}];
const ssSide = id => SS_SIDES.find(s => s.id === id) || SS_SIDES[0];
const SS_KINDS = {merc: ["Mercenaries", "--hq"], minion: ["Minions", "--troop"], boss: ["Bosses", "--super"], deploy: ["Deployable equipment", "--sup"]};
const ssUnitsOf = side => SS.units.filter(u => side === "crew" ? u.t === "merc" || u.t === "deploy" : u.t === "minion" || u.t === "boss");
const SS_STAT = ["Move", "Shoot", "Assault", "Defence"];
const SS_LIMITS = [250, 350, 460, 600, 750, 1000];
const SS_LIMIT = 460;
const SS_LS = "ewp_ss_lists_v1";
const SS_CUR = "ewp_ss_current_v1";
const ssOpenAdd = new Set();
const ssOpenUnits = new Set();
let ssLists = [];
try { ssLists = JSON.parse(store(true, SS_LS) || "[]"); } catch (e) { ssLists = []; }
if (!Array.isArray(ssLists)) ssLists = [];
const ssSaveLists = () => store(false, SS_LS, JSON.stringify(ssLists));
const ssFind = id => ssLists.find(l => l.id === id) || null;
const ssHomeNav = () => ({screen: "home", side: null, list: null});
const ssSideNav = id => ({screen: "side", side: id, list: null});
const ssListNav = l => ({screen: "list", side: l.faction, list: l.id});
const ssResumeNav = () => { const l = ssFind(store(true, SS_CUR)); return l ? ssListNav(l) : ssHomeNav(); };
let ssNav = ssResumeNav();
const ssCurList = () => ssNav.screen === "list" ? ssFind(ssNav.list) : null;
function ssGo(nav) { ssNav = nav; store(false, SS_CUR, nav.screen === "list" ? nav.list : ""); renderSS(); window.scrollTo(0, 0); }

const ssGear = id => SS.gear.find(g => g.id === id);
const ssSkill = n => SS.skills.find(s => s.n === n);
const ssGearOf = m => (m.g || []).map(ssGear).filter(Boolean);
const ssSkillsOf = m => (m.k || []).map(ssSkill).filter(Boolean);
const ssModelPts = m => (SS_BY[m.u].c || 0) + ssGearOf(m).reduce((a, g) => a + (g.c || 0), 0) + ssSkillsOf(m).reduce((a, s) => a + (s.c || 0), 0);
const ssPts = l => l.units.reduce((a, m) => a + ssModelPts(m), 0);
const ssLimitOf = l => l.limit || SS_LIMIT;
const ssWord = l => l.faction === "crew" ? "credits" : "value";
function ssIssues(l) {
  const out = [], crew = l.faction === "crew", over = ssPts(l) - ssLimitOf(l);
  if (crew && over > 0) out.push(`${over} credits over the limit`);
  if (!crew) [...new Set(l.units.map(m => m.u))].forEach(id => { const u = SS_BY[id], n = l.units.filter(m => m.u === id).length; if (n > (u.num || 1)) out.push(`${n} x ${u.n}, but the box has ${u.num || 1}`); });
  return out;
}
function ssStatus(l) {
  if (!l.units.length) return {cls: "warn", txt: "No models yet"};
  const n = ssIssues(l).length;
  return n ? {cls: "bad", txt: n === 1 ? "1 thing to fix" : `${n} things to fix`} : {cls: "ok", txt: l.faction === "crew" ? "Crew ready" : "Force ready"};
}
const ssCost = u => u.t === "merc" ? `${u.c} credits` : u.t === "minion" ? `Cost ${u.c}` : u.t === "boss" ? "Boss" : "Ogan’s kit";
const ssTrack = (u, extra) => u.h ? `<div class="ss-track" title="Health track">${"b".repeat(u.h[0] + (extra || 0)).concat("g".repeat(u.h[1]), "r".repeat(u.h[2])).split("").map(c => `<i class="${c}"></i>`).join("")}</div>` : "";
const ssTrackText = u => u.h ? [u.h[0] && `${u.h[0]} shield`, u.h[1] && `${u.h[1]} green`, u.h[2] && `${u.h[2]} red`].filter(Boolean).join(", ") : "";
const ssCells = u => u.s ? SS_STAT.concat(u.t === "merc" ? ["Tech"] : u.s.length > 4 ? ["Health"] : []).map((n, i) => [n, u.s[i] || "-"]) : [];
const ssP = (n, t) => `<p><b>${esc(n)}:</b> ${esc(t)}</p>`;
const ssImg = u => `<div class="uimg"><img src="${esc(u.img)}" alt="${esc(u.n)} model" loading="lazy" onerror="this.parentNode.remove()"></div>`;
const ssThumb = u => `<img class="thumb" src="${esc(u.img)}" alt="" loading="lazy" onerror="this.outerHTML='<span class=&quot;thumb none&quot;></span>'">`;
const ssWiki = u => u.wiki ? `<a class="dz-btn small" href="wiki.html#${encodeURIComponent(u.wiki)}">📚 Wiki</a>` : "";
const ssName = u => u.n;

function ssUnitHtml(u, m) {
  return `<article class="dz-unit kh-unit ss-unit">${ssImg(u)}<header><h4>${esc(u.n)}</h4><span class="dz-pts">${m && m.g ? `${ssModelPts(m)} credits` : esc(ssCost(u))}</span>${u.large ? `<span class="dz-pts">Large, 2 x 2</span>` : ""}</header>
    ${u.a ? `<p class="vg-line">${esc(u.a.join(", "))}</p>` : ""}
    ${u.s ? `<div class="dz-stats ss-stats" style="grid-template-columns:repeat(${ssCells(u).length},minmax(0,1fr))">${ssCells(u).map(([n, v]) => `<div><b>${n}</b><span>${v}</span></div>`).join("")}</div>${u.h ? `<p class="ss-hl">Health ${ssTrack(u, m && (m.g || []).includes("shield") ? 1 : 0)}</p>` : u.hb ? `<p class="ss-hl">Shield spaces: ${u.hb}</p>` : ""}` : ""}
    ${(u.w || []).map(([n, r]) => ssP(n, `Ranged Weapon, ${r}.`)).join("")}${(u.r || []).map(([n, t]) => ssP(n, t)).join("")}
    ${u.f ? `<div class="ss-feat"><b>Feat: ${esc(u.f[0])}</b><p>${esc(u.f[1])}</p></div>` : ""}
    ${u.note ? `<p class="k4-soon">${esc(u.note)}</p>` : ""}${m && u.t === "merc" ? ssOptHtml(m) : ""}
    <p class="hint">${u.num ? `The box has ${u.num}. ` : ""}Rulebook page ${esc(u.p)}.</p>
    <div class="kc-acts">${u.s ? `<button class="dz-btn small" data-sscard="${esc(u.id)}${m ? "|" + esc(m.id) : ""}">Card</button>` : ""}${ssWiki(u)}</div></article>`;
}
function ssOptHtml(m) {
  const row = (k, id, n, c, t, own) => `<label class="kh-opt ss-opt"><input type="checkbox" data-ssopt="${esc(m.id)}|${k}|${esc(id)}"${own.includes(id) ? " checked" : ""}><span><b>${esc(n)}</b><small>${esc(t)}</small></span><b>${c}</b></label>`;
  const attr = SS_BY[m.u].a;
  return `<details class="ss-more"${(m.g || []).length ? " open" : ""}><summary>Equipment</summary><div class="kh-opts">${SS.gear.filter(g => g.c).map(g => row("g", g.id, g.n, g.c, g.t, m.g || [])).join("")}</div></details>
    <details class="ss-more"${(m.k || []).length ? " open" : ""}><summary>Skills</summary><div class="kh-opts">${SS.skills.filter(s => s.t).map(s => row("k", s.n, `${s.n} (${s.a}${attr.includes(s.a) ? ", matches" : ""})`, s.c, s.t, m.k || [])).join("")}</div><p class="hint">A new team pays the printed cost. In a campaign a skill costs double if its attribute matches and triple if not.</p></details>`;
}
function ssCardHtml(u, m) {
  const line = (n, t) => `<p><b>${esc(n)}:</b> ${esc(t)}</p>`, red = u.t !== "merc" && u.t !== "deploy";
  return `<div class="ss-card${red ? " red" : ""}"><div class="ss-ctop"><b class="ss-cc">${u.t === "boss" ? "★" : u.c || ""}</b><div><h3>${esc(u.n)}</h3><small>${esc(u.a ? u.a.join(", ") : u.t === "boss" ? u.large ? "Boss, Large" : "Boss" : u.t === "minion" ? "Minion" : "Equipment")}</small></div></div>
    <div class="ss-cmid"><img src="${esc(u.art || u.img)}" alt="" onerror="this.remove()"><div class="ss-cst">${ssCells(u).map(([n, v]) => `<div><span>${n}</span><b>${v}</b></div>`).join("")}</div></div>
    ${u.h ? `<div class="ss-ctr">${ssTrack(u, m && (m.g || []).includes("shield") ? 1 : 0)}</div>` : ""}
    <div class="ss-cbody">${(u.w || []).map(([n, r]) => line(n, `Ranged Weapon, ${r}.`)).join("")}${(u.r || []).map(([n, t]) => line(n, t)).join("") || (u.w ? "" : "<p>No weapon and no special rules.</p>")}${m ? ssGearOf(m).concat(ssSkillsOf(m)).map(g => line(g.n, g.t)).join("") : ""}</div>
    ${u.f ? `<div class="ss-cfeat">${line(u.f[0], u.f[1])}</div>` : ""}</div>`;
}
function ssShowCard(id, mid) {
  const u = SS_BY[id], l = ssCurList(), m = mid && l ? l.units.find(x => x.id === mid) : null;
  if (u) modal(u.n, ssCardHtml(u, m) + (u.note ? `<p class="hint">${esc(u.note)}</p>` : ""), o => o.classList.add("vg-modal"));
}

function ssListCards(side) {
  const ls = ssLists.filter(l => side === null || l.faction === side);
  if (!ls.length) return `<p class="dz-note">Nothing saved yet.</p>`;
  return `<div class="dz-grid">${ls.map(l => `<button class="dz-card dz-fac" style="--c:${ssSide(l.faction).color}" data-sslist="${esc(l.id)}"><b>${esc(l.name)}</b><span>${esc(ssSide(l.faction).n)}</span><span>${ssPts(l)}${l.faction === "crew" ? ` / ${ssLimitOf(l)}` : ""} ${ssWord(l)} · ${l.units.length} models</span></button>`).join("")}</div>`;
}
function ssHome() {
  return `<img class="vg-banner ss-banner" src="images/starsaga/rules/crew.webp" alt="The mercenaries of Star Saga" onerror="this.remove()"><h2>${verName("ss")}</h2>
    <p>A science fiction dungeon crawl. A team of mercenaries breaks into a secret base, and the Nexus that runs it sends everything it has to stop them.</p>
    <p class="k4-soon"><b>From the core rulebook.</b> The Mission Book and the full card decks are not in the app yet. Everything here was read from the rulebook and the cards shown in its pictures.</p>
    <div class="dz-actions"><button class="dz-btn primary" data-ssnewdlg>New crew</button> <button class="dz-btn" data-openrules="getting started">📖 Rules</button> <button class="dz-btn" data-openrules="missions">🗺 Missions</button> <button class="dz-btn" data-openrules="cards">🃏 Cards</button> <a class="dz-btn" href="wiki.html#star-saga">📚 Warpath wiki</a></div>
    <h3 class="dz-h3">My crews and forces</h3>${ssListCards(null)}
    <h3 class="dz-h3">Rosters</h3><div class="dz-grid">${SS_SIDES.map(s => `<button class="dz-card dz-fac kc-tile" style="--c:${s.color}" data-ssside="${s.id}"><img class="kh-fimg ss-fimg" src="images/starsaga/${s.img}.webp" alt="" loading="lazy" onerror="this.remove()"><b>${esc(s.n)}</b><span>${ssUnitsOf(s.id).length} entries</span></button>`).join("")}</div>`;
}
const ssSub = u => (u.a || []).concat((u.w || []).map(([n, r]) => `${n}, ${r}`), (u.r || []).map(r => r[0]).filter(n => !(u.w || []).some(w => w[0] === n)), u.f ? [u.f[0]] : []).join(" · ") || "Close assault only";
function ssRow(u, attr, id, open, right, m) {
  const ex = m ? ssGearOf(m).concat(ssSkillsOf(m)).map(x => x.n) : [];
  return `<details class="dz-addunit" ${attr}="${esc(id)}"${open ? " open" : ""}><summary class="prow">${ssThumb(u)}<div class="nm"><b>${esc(u.n)}</b><span class="sub">${ex.length ? `<b>${esc(ex.join(", "))}</b> · ` : ""}${esc(ssSub(u))}</span></div><span class="cost">${m && u.t === "merc" ? ssModelPts(m) : esc(u.t === "merc" ? u.c : ssCost(u))}</span>${right}</summary>${open ? `<div class="dz-addbody">${ssUnitHtml(u, m)}</div>` : `<div class="dz-addbody" data-sslazy></div>`}</details>`;
}
const ssGroups = (us, row) => Object.entries(SS_KINDS).map(([k, [n, v]]) => { const g = us.filter(x => (x.u ? SS_BY[x.u] : x).t === k); return g.length ? vgSwatch(n, v) + g.map(row).join("") : ""; }).join("");
function ssSidePage(id) {
  const s = ssSide(id), crew = id === "crew";
  return `<button class="dz-back" data-ssback>‹ Star Saga</button><h2>${esc(s.n)}</h2><img class="vg-banner ss-banner ss-wide" src="images/starsaga/${crew ? "rules/mercs" : "rules/bosses"}.webp" alt="" onerror="this.remove()"><p>${esc(s.l)}</p>
    <div class="dz-actions"><button class="dz-btn primary" data-ssnew="${id}">New ${esc(s.kind)}</button> <button class="dz-btn" data-openrules="${crew ? "campaigns" : "bosses and large models"}">📖 ${crew ? "Campaigns" : "Bosses"}</button></div>
    <h3 class="dz-h3">Saved</h3>${ssListCards(id)}<h3 class="dz-h3">Roster</h3>${ssGroups(ssUnitsOf(id), u => ssRow(u, "data-ssview", u.id, false, ""))}
    ${crew ? `<h3 class="dz-h3">Equipment</h3><div class="ss-gear">${SS.gear.map(g => `<div>${g.img ? `<img src="${esc(g.img)}" alt="" loading="lazy" onerror="this.remove()">` : ""}<p><b>${esc(g.n)}</b><small>${esc(g.k)}${g.c ? `, ${g.c} credits` : ""}</small>${esc(g.t)}</p></div>`).join("")}</div>` : ""}`;
}
function ssListPage(l) {
  const iss = ssIssues(l), crew = l.faction === "crew", empty = window.innerWidth <= 900 ? `No models yet.<br><br><button class="tbtn primary" data-ssgoadd>Add models</button>` : "No models yet. Pick them from the Add Units list on the right.";
  return `<div class="panel"><div class="ph"><h2>${crew ? "Crew" : "Force"}</h2><span class="cpts">${l.units.length} models · ${ssPts(l)} ${ssWord(l)}</span></div><div class="dz-body">
    ${iss.map(t => `<p class="dz-note dz-over">${esc(t)}.</p>`).join("")}
    ${l.units.length ? ssGroups(l.units, m => ssRow(SS_BY[m.u], "data-ssunit", m.id, ssOpenUnits.has(m.id), `${dupBtn("ssdup", m.id, SS_BY[m.u].n, ssWhy(l, SS_BY[m.u]))}<button class="ibtn danger" data-ssrm="${esc(m.id)}" title="Remove" aria-label="Remove ${esc(SS_BY[m.u].n)}">✕</button>`, m)) + `<p class="hint dz-pickhint">Tap a model for its picture, stats and rules${crew ? ", and to buy equipment and skills" : ""}.</p>` : `<p class="dz-note">${empty}</p>`}
    <div class="dz-actions"><button class="dz-btn danger" data-ssdel="${esc(l.id)}">Delete ${crew ? "crew" : "force"}</button></div></div></div>`;
}
function ssWhy(l, u) {
  const left = ssLimitOf(l) - ssPts(l), n = l.units.filter(m => m.u === u.id).length;
  return l.faction === "crew" ? n ? "Already in the crew" : u.c > left ? `Only ${Math.max(0, left)} credits left` : "" : n >= (u.num || 1) ? "The box has no more" : "";
}
function ssAddHtml(l) {
  return ssGroups(ssUnitsOf(l.faction).filter(u => u.t !== "deploy"), u => {
    const why = ssWhy(l, u);
    return ssRow(u, "data-ssbase", u.id, ssOpenAdd.has(u.id), `<button class="add" data-ssadd="${esc(u.id)}"${why ? ` disabled title="${esc(why)}"` : ` title="Add"`} aria-label="Add ${esc(u.n)}">+</button>`);
  });
}
function ssSummaryHtml(l) {
  const crew = l.faction === "crew", us = l.units.map(m => SS_BY[m.u]), kinds = [...new Set(us)], turns = Math.max(0, us.length), has = a => us.some(u => u.a && u.a.includes(a));
  return `<p class="dz-note">${esc(ssSide(l.faction).n)} · ${ssPts(l)}${crew ? ` / ${ssLimitOf(l)}` : ""} ${ssWord(l)} · ${esc(ssStatus(l).txt)}</p>
    ${crew && us.length ? `<div class="side-sec"><h3>The team</h3><p class="hint">4 Mercenary turns each round${turns < 4 ? ", so some models act more than once" : turns > 4 ? ", so not everyone acts each round" : ", one for each model"}.${has("Tech") ? "" : " Nobody here has the Tech attribute, so terminals will be hard work."}</p></div>` : ""}
    ${kinds.length ? `<div class="ff-wpwrap"><table class="dz-wp kh-tbl"><thead><tr><th>Model</th>${SS_STAT.map(s => `<th>${s}</th>`).join("")}<th>${crew ? "Tech" : "Health"}</th></tr></thead><tbody>${kinds.map(u => `<tr><td style="white-space:normal">${esc(u.n)}</td>${u.s ? u.s.slice(0, 4).map(s => `<td>${s || "-"}</td>`).join("") + `<td>${u.s[4] || (u.h ? u.h[0] + u.h[1] + u.h[2] : "-")}</td>` : `<td colspan="5">unknown</td>`}</tr>`).join("")}</tbody></table></div>` : ""}
    <div class="side-sec"><h3>Rules and lore</h3><div class="kc-acts"><button class="tbtn" data-openrules="playing the game">📖 Rules</button> <button class="tbtn" data-openrules="${crew ? "campaigns" : "the artificial nexus"}">📖 ${crew ? "Campaigns" : "Artificial Nexus"}</button> <a class="tbtn" href="wiki.html#star-saga">📚 Star Saga</a></div></div>`;
}
function ssBarHtml(l) {
  const st = ssStatus(l), pts = ssPts(l), lim = ssLimitOf(l), left = lim - pts;
  if (l.faction !== "crew") return `<div class="pts"><div class="ptsline"><span>${l.units.length} models</span><span class="left">Reinforcement cost ${pts}</span></div></div><div class="status ${st.cls}"><span class="dot"></span>${esc(st.txt)}</div>`;
  return `<div class="field"><label for="ssLimit">Credits</label><select id="ssLimit">${SS_LIMITS.map(v => `<option value="${v}"${v === lim ? " selected" : ""}>${v}${v === 460 ? " (Mission 1)" : ""}</option>`).join("")}</select></div>
    <div class="pts"><div class="ptsline"><span>${pts} / ${lim} credits</span><span class="left">${left >= 0 ? left + " to spend" : (-left) + " over"}</span></div><div class="meter ${pts > lim ? "over" : ""}"><i style="width:${Math.min(100, pts / lim * 100)}%"></i></div></div>
    <div class="status ${st.cls}"><span class="dot"></span>${esc(st.txt)}</div>`;
}
function renderSS() {
  const n = ssNav, l = ssCurList(), side = l ? l.faction : n.side;
  if (l) l.units = l.units.filter(m => SS_BY[m.u]);
  document.documentElement.style.setProperty("--fac", side ? ssSide(side).color : "#3fa7d6");
  $("#app").classList.toggle("dz-nolist", !l);
  if (!l) tab = "list";
  $("#listName").disabled = !l;
  $("#listName").value = l ? l.name : "";
  $("#tabs [data-t=\"list\"]").innerHTML = l ? `Units<small>${ssPts(l)}${l.faction === "crew" ? ` / ${ssLimitOf(l)}` : ""}</small>` : "Units";
  $("#bar").innerHTML = l ? ssBarHtml(l) : "";
  $("#colAdd").innerHTML = l ? `<div class="panel picker"><div class="ph"><h2>Add Units</h2></div><div class="dz-body">${ssAddHtml(l)}</div></div>` : "";
  $("#colInfo").innerHTML = l ? `<div class="panel"><div class="ph"><h2>Summary</h2></div><div class="dz-body">${ssSummaryHtml(l)}</div></div>` : "";
  $("#colList").innerHTML = l ? ssListPage(l) : `<div class="dz-wrap">${n.screen === "side" ? ssSidePage(n.side) : ssHome()}</div>`;
  document.querySelectorAll(".col[data-tab]").forEach(c => c.classList.toggle("on", c.dataset.tab === tab));
  document.querySelectorAll("#tabs button[data-t]").forEach(b => b.classList.toggle("on", b.dataset.t === tab));
}
function ssTouch(l) { l.updated = Date.now(); ssSaveLists(); renderSS(); }
function ssCreate(side) {
  const l = {id: uidGen(), name: `My ${ssSide(side).kind}`, faction: side, limit: SS_LIMIT, units: [], updated: Date.now()};
  ssLists.unshift(l); ssSaveLists(); ssOpenUnits.clear(); ssOpenAdd.clear();
  return l;
}
function ssNewDialog() {
  return modal("New crew or force", `<div class="dz-wrap"><div class="facgrid">${SS_SIDES.map(s => `<button class="facbtn" style="--c:${s.color}" data-f="${s.id}"><b>${esc(s.kind)}</b><small>${esc(s.n)}</small></button>`).join("")}</div></div>`, o => {
    o.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { const l = ssCreate(b.dataset.f); o.remove(); ssGo(ssListNav(l)); });
  });
}
function ssOpenLists() {
  const rows = ssLists.map(l => `<div class="lrow"><div class="nm" data-open="${esc(l.id)}"><b>${esc(l.name)}</b><small>${esc(ssSide(l.faction).n)} · ${ssPts(l)} ${ssWord(l)}</small></div></div>`).join("");
  return modal("My crews and forces", `<button class="tbtn primary" data-new style="margin-bottom:12px">+ New</button>${rows || `<p class="hint">Nothing saved yet.</p>`}<p class="hint">Saved in this browser automatically.</p>`, o => {
    o.querySelector("[data-new]").onclick = () => { o.remove(); ssNewDialog(); };
    o.querySelectorAll("[data-open]").forEach(b => b.onclick = () => { const l = ssFind(b.dataset.open); o.remove(); if (l) ssGo(ssListNav(l)); });
  });
}
const ssModelName = m => { const x = ssGearOf(m).concat(ssSkillsOf(m)).map(g => g.n); return SS_BY[m.u].n + (x.length ? ": " + x.join(", ") : ""); };
const ssShareText = l => [`${l.name} (${ssSide(l.faction).n}, Star Saga)`, `${ssPts(l)}${l.faction === "crew" ? ` / ${ssLimitOf(l)}` : ""} ${ssWord(l)}, ${l.units.length} models`].concat(l.units.map(m => `- ${ssModelName(m)}${SS_BY[m.u].c ? ` (${ssModelPts(m)})` : ""}`)).join("\n");
function ssHeaderExport() { const l = ssCurList(); if (l) dzExport(l); else toast("Open a crew, then press Export"); }
function ssHeaderShare() {
  const l = ssCurList();
  if (!l) { toast("Open a crew, then press Share"); return; }
  navigator.clipboard.writeText(ssShareText(l)).then(() => toast("Text copied"), () => toast("Could not copy the text"));
}
function ssPrintHtml(l) {
  const line = (n, t) => `<div class="ex"><b>${esc(n)}:</b> ${esc(t)}</div>`, seen = {};
  l.units.forEach(m => { const k = ssModelName(m); (seen[k] = seen[k] || {m, n: 0}).n++; });
  const body = Object.values(seen).map(({m, n}) => { const u = SS_BY[m.u]; return `<div class="pu"><div class="t"><b>${n > 1 ? n + " x " : ""}${esc(u.n)}</b><span>${esc((u.a || []).join(", "))}</span><em>${esc(u.t === "merc" ? `${ssModelPts(m)} credits` : ssCost(u))}</em></div>${u.s ? `<table><tr>${ssCells(u).map(c => `<th>${c[0]}</th>`).join("")}</tr><tr>${ssCells(u).map(c => `<td>${c[1]}</td>`).join("")}</tr></table>` : ""}${u.h ? line("Health track", ssTrackText(u)) : ""}${(u.w || []).map(([a, r]) => line(a, `Ranged Weapon, ${r}.`)).join("")}${(u.r || []).map(([a, t]) => line(a, t)).join("")}${u.f ? line(`Feat, ${u.f[0]}`, u.f[1]) : ""}${ssGearOf(m).concat(ssSkillsOf(m)).map(g => line(g.n, g.t)).join("")}</div>`; }).join("");
  return khPrintShell(l.name, `${ssSide(l.faction).n} · ${verName("ss")}`, `${ssPts(l)}${l.faction === "crew" ? ` / ${ssLimitOf(l)}` : ""} ${ssWord(l)} · ${l.units.length} models`, body, "Star Saga Crew Builder");
}
function ssHeaderPrint() {
  const l = ssCurList();
  if (!l) { toast("Open a crew, then press Print"); return; }
  const w = window.open("", "_blank");
  if (!w) { toast("Allow pop-ups to print"); return; }
  w.document.write(ssPrintHtml(l));
  w.document.close();
  setTimeout(() => { w.focus(); w.print(); }, 300);
}
function ssClick(e) {
  const hit = k => e.target.closest(`[${k}]`), l = ssCurList();
  let x;
  if (hit("data-openrules")) return;
  if ((x = hit("data-sscard"))) return ssShowCard(...x.dataset.sscard.split("|"));
  if (hit("data-ssnewdlg")) return ssNewDialog();
  if ((x = hit("data-ssside"))) return ssGo(ssSideNav(x.dataset.ssside));
  if (hit("data-ssback")) return ssGo(ssHomeNav());
  if ((x = hit("data-ssnew"))) return ssGo(ssListNav(ssCreate(x.dataset.ssnew)));
  if ((x = hit("data-sslist"))) { const f = ssFind(x.dataset.sslist); if (f) return ssGo(ssListNav(f)); }
  if ((x = hit("data-ssadd"))) {
    e.preventDefault();
    if (!l || x.disabled) return;
    const u = SS_BY[x.dataset.ssadd];
    l.units.push(u.t === "merc" ? {id: uidGen(), u: u.id, g: [], k: []} : {id: uidGen(), u: u.id}); ssTouch(l); toast(`${u.n} added`);
    return;
  }
  if ((x = hit("data-ssdup"))) {
    e.preventDefault();
    const i = l ? l.units.findIndex(m => m.id === x.dataset.ssdup) : -1, m = l && l.units[i];
    if (!m) return;
    const n = SS_BY[m.u].n, why = ssWhy(l, SS_BY[m.u]), was = ssIssues(l);
    if (why) { dupNo(n, why); return; }
    l.units.splice(i + 1, 0, Object.assign(JSON.parse(JSON.stringify(m)), {id: uidGen()})); ssTouch(l); dupOk(n, [], dupNew(was, ssIssues(l)));
    return;
  }
  if ((x = hit("data-ssrm"))) { e.preventDefault(); if (l) { l.units = l.units.filter(m => m.id !== x.dataset.ssrm); ssTouch(l); } return; }
  if (hit("data-ssgoadd")) { tab = "add"; renderSS(); window.scrollTo(0, 0); return; }
  if ((x = hit("data-ssdel"))) {
    if (!confirm("Delete this list?")) return;
    ssLists = ssLists.filter(q => q.id !== x.dataset.ssdel); ssSaveLists();
    return ssGo(ssHomeNav());
  }
}
document.querySelector("main").addEventListener("toggle", e => {
  const d = e.target;
  if (!d.matches || !d.matches("details[data-ssunit],details[data-ssbase],details[data-ssview]")) return;
  const box = d.querySelector(":scope > [data-sslazy]"), l = ssCurList(), x = d.dataset;
  if (x.ssunit) ssOpenUnits[d.open ? "add" : "delete"](x.ssunit);
  if (x.ssbase) ssOpenAdd[d.open ? "add" : "delete"](x.ssbase);
  if (d.open && box) {
    const m = x.ssunit && l ? l.units.find(q => q.id === x.ssunit) : null, u = m ? SS_BY[m.u] : SS_BY[x.ssbase || x.ssview];
    if (u) { box.innerHTML = ssUnitHtml(u, m); box.removeAttribute("data-sslazy"); }
  }
}, true);
document.addEventListener("change", e => {
  if (game !== "ss") return;
  const l = ssCurList(), t = e.target;
  if (!l) return;
  if (t.id === "ssLimit") { l.limit = +t.value; ssTouch(l); return; }
  if (t.dataset.ssopt) {
    const [id, k, v] = t.dataset.ssopt.split("|"), m = l.units.find(q => q.id === id);
    if (m) { m[k] = (m[k] || []).filter(q => q !== v).concat(t.checked ? [v] : []); ssTouch(l); }
  }
});
