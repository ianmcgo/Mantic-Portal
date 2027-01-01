const AW = __AWDATA__;
const AW_PCOL = {R: ["#c8231f", "#ffffff"], W: ["#f1ede2", "#1a1a1a"], B: ["#2c55b8", "#ffffff"], K: ["#17181a", "#ffffff"], Y: ["#e6b81f", "#1a1a1a"]};
const AW_PN = {R: "red", W: "white", B: "blue", K: "black", Y: "yellow"};
const AW_EQ = Object.fromEntries(AW.eq.concat(AW.sup).map(q => [q.id, q]));
const AW_SLOTS = {head: ["Head", 1], body: ["Body", 1], item: ["Items", 2], pack: ["Pack", 1]};
const AW_POOLS = ["", "R", "RR", "RRR", "W", "WR", "WW", "B", "BR", "BW"];
const AW_LIMITS = [50, 75, 100, 125, 150, 200, 250, 300];
const AW_LS = "ewp_aw_lists_v1";
const AW_CUR = "ewp_aw_current_v1";
const AW_OWN = "ewp_aw_own_v1";
const awRead = (k, d) => { try { const v = JSON.parse(store(true, k) || "null"); return Array.isArray(v) ? v : d; } catch (e) { return d; } };
let awLists = awRead(AW_LS, []);
let awOwn = awRead(AW_OWN, []);
const awOpenU = new Set();
const awOpenA = new Set();
const awSaveLists = () => store(false, AW_LS, JSON.stringify(awLists));
const awSaveOwn = () => store(false, AW_OWN, JSON.stringify(awOwn));
const awChars = () => AW.chars.concat(awOwn);
const awChar = id => AW.chars.find(c => c.id === id) || awOwn.find(c => c.id === id) || (AWP.g && AWP.g.oc || []).concat(NET.foe && NET.foe.oc || []).find(c => c.id === id) || null;
const awFind = id => awLists.find(l => l.id === id) || null;
const awListNav = l => ({screen: "list", list: l.id});
const awResumeNav = () => { const l = awFind(store(true, AW_CUR)); return l ? awListNav(l) : {screen: "home"}; };
let awNav = awResumeNav();
const awCurList = () => awNav.screen === "list" ? awFind(awNav.list) : null;
function awGo(nav) { awNav = nav; store(false, AW_CUR, nav.screen === "list" ? nav.list : ""); renderAW(); window.scrollTo(0, 0); }

const awModelPts = m => awChar(m.u).p + (m.e || []).reduce((a, id) => a + AW_EQ[id].p, 0);
const awPts = l => l.units.reduce((a, m) => a + awModelPts(m), 0);
const awLeader = l => l.units.find(m => m.id === l.lead) || l.units[0] || null;
const awEqOk = (c, id) => !AW_EQ[id].only || AW_EQ[id].only === c.id;
function awClean(l) {
  l.units = (l.units || []).filter(m => awChar(m.u));
  l.units.forEach(m => { m.e = (m.e || []).filter(id => AW_EQ[id] && awEqOk(awChar(m.u), id)); });
  return l;
}
function awIssues(l) {
  const o = [], pts = awPts(l), seen = {};
  if (pts > l.limit) o.push(`${pts - l.limit} points over the limit`);
  l.units.forEach(m => { seen[m.u] = (seen[m.u] || 0) + 1; });
  Object.entries(seen).forEach(([id, n]) => { if (n > 1) o.push(`${awChar(id).n} is in the group ${n} times, but there is only one`); });
  l.units.forEach(m => Object.entries(AW_SLOTS).forEach(([s, [n, max]]) => { const k = (m.e || []).filter(id => AW_EQ[id].sl === s).length; if (k > max) o.push(`${awChar(m.u).n} has ${k} cards for ${max} ${n} slot${max > 1 ? "s" : ""}`); }));
  return o;
}
function awStatus(l) {
  if (!l.units.length) return {cls: "warn", txt: "No Survivors yet"};
  const n = awIssues(l).length;
  return n ? {cls: "bad", txt: n === 1 ? "1 thing to fix" : `${n} things to fix`} : {cls: "ok", txt: "Ready to play"};
}
const awPool = s => s ? s.split("").map(c => `<i class="aw-pip" style="--p:${AW_PCOL[c][0]}" title="${AW_PN[c]} die"></i>`).join("") : "-";
const awPoolTxt = s => s ? ["B", "W", "R"].map(c => [s.split(c).length - 1, c]).filter(x => x[0]).map(([n, c]) => `${n} ${AW_PN[c]}`).join(" + ") : "none";
const awEqTxt = q => `${q.kw ? q.kw.join(", ") + ". " : ""}${q.r ? `Range ${q.r}". ` : ""}${q.t}${q.loud ? " MAYHEM." : ""}`;
const awP = (n, t) => `<p><b>${esc(n)}:</b> ${esc(t)}</p>`;
const awSrc = c => c.img || "";
const awThumb = c => awSrc(c) ? `<img class="thumb" src="${esc(awSrc(c))}" alt="" loading="lazy" onerror="this.outerHTML='<span class=&quot;thumb none&quot;></span>'">` : `<span class="thumb none"></span>`;
const awStat = (n, v) => `<div><b>${n}</b><span>${v}</span></div>`;
const awHalf = c => ["Melee", c.m, "Shoot", c.s, "Defense", c.d];
function awUnitHtml(c, m) {
  const l = m && awCurList(), lead = l && awLeader(l) === m;
  return `<article class="dz-unit kh-unit">${awSrc(c) ? `<div class="uimg"><img src="${esc(awSrc(c))}" alt="${esc(c.n)} miniature" loading="lazy" onerror="this.parentNode.remove()"></div>` : ""}<header><h4>${esc(c.n)}</h4><span class="dz-pts">${m ? awModelPts(m) : c.p} pts</span></header>
    <p class="vg-line">${esc([c.t, c.ty, c.own ? "Your own Survivor" : ""].filter(Boolean).join(" · "))}</p>
    <div class="dz-stats aw-stats">${awStat("Melee", awPool(c.m))}${awStat("Shoot", awPool(c.s))}${awStat("Defense", awPool(c.d))}${awStat("Nerve", esc(c.nv))}${awStat("Health", c.h)}</div>
    ${(c.sr || []).map(([n, t]) => awP(n, t)).join("")}${c.ld ? awP(`${c.ld[0]} (Leader Ability)`, c.ld[1]) : ""}${c.q ? `<p class="aw-q">“${esc(c.q)}”</p>` : ""}
    ${m ? awGearHtml(c, m) : ""}
    <div class="kc-acts">${m && !lead ? `<button class="dz-btn small" data-awlead="${esc(m.id)}">Make leader</button>` : ""}<button class="dz-btn small" data-awcard="${esc(c.id)}${m ? "|" + esc(m.id) : ""}">Card</button>${c.own && !m ? `<button class="dz-btn small" data-awedit="${esc(c.id)}">Edit</button>` : ""}</div></article>`;
}
function awGearHtml(c, m) {
  const has = m.e || [], used = s => has.filter(id => AW_EQ[id].sl === s).length;
  return `<h4 class="aw-gh">Equipment</h4><div class="kh-opts">${AW.eq.filter(q => awEqOk(c, q.id)).map(q => { const on = has.includes(q.id), full = !on && used(q.sl) >= AW_SLOTS[q.sl][1]; return `<label class="kh-opt"${full ? ` title="No free ${esc(AW_SLOTS[q.sl][0])} slot"` : ""}><input type="checkbox" data-aweq="${esc(m.id)}|${q.id}"${on ? " checked" : ""}${full ? " disabled" : ""}><span>${esc(q.n)}<small class="aw-et">${esc(q.k)}. ${esc(awEqTxt(q))}</small></span><b>${q.np ? "? pts" : q.p + " pts"}</b></label>`; }).join("")}</div>`;
}
function awCardHtml(c, m) {
  const eq = m ? (m.e || []).map(id => AW_EQ[id]) : [], sl = s => esc(eq.filter(q => q.sl === s).map(q => q.n).join(", ")), it = eq.filter(q => q.sl === "item").map(q => q.n);
  const st = (n, v) => `<div class="aw-cst"><b>${n}</b><span>${awPool(v)}</span></div>`;
  return `<div class="aw-card"><span class="aw-slot t l">${sl("head") || "Head"}</span><span class="aw-slot t r">${sl("body") || "Body"}</span><span class="aw-slot b l">${esc(it[0] || "Item")}</span><span class="aw-slot b r">${esc(it[1] || "Item")}</span>
    <div class="aw-cin"><div class="aw-ctop"><div class="aw-cpic"><span class="aw-cpt"><b>${c.p}</b>points</span>${awSrc(c) ? `<img src="${esc(awSrc(c))}" alt="" onerror="this.remove()">` : ""}</div>
    <div class="aw-cinf"><h3>${esc(c.n)}</h3><small>${esc(c.t || "")}</small><em>${esc(c.ty)}</em><div class="aw-csts">${st("Melee", c.m)}${st("Shoot", c.s)}${st("Defense", c.d)}</div><div class="aw-cnv"><b>Nerve</b>${esc(c.nv)}</div></div></div>
    <div class="aw-chp"><b>Health</b><span>${Array.from({length: c.h}, (_, i) => `<i>${c.h - i}</i>`).join("")}<i class="d">☠</i></span></div>
    <div class="aw-ctx${c.ld ? " two" : ""}"><div>${(c.sr || []).map(([n, t]) => `<p><b>${esc(n)}:</b> ${esc(t)}</p>`).join("")}${c.q ? `<p class="aw-q">“${esc(c.q)}”</p>` : ""}${!c.q && !(c.sr || []).length ? `<p class="aw-q">No special rules.</p>` : ""}</div>${c.ld ? `<div class="aw-cld"><p><b>${esc(c.ld[0])}:</b> ${esc(c.ld[1])}</p></div>` : ""}</div></div>
    <span class="aw-slot p">Pack</span></div>`;
}
function awItemCard(q) {
  const pts = q.p != null ? `<span class="aw-cpt"><b>${q.np ? "?" : q.p}</b>points</span>` : "";
  return `<div class="aw-icard">${pts}<h4>${esc(q.n)}</h4><small>${esc(q.k)}${q.r ? ` · ${q.r}"` : ""}</small>${q.m || q.s ? `<div class="aw-id">${awPool(q.m || q.s)}</div>` : ""}<p>${q.kw ? `<b>${esc(q.kw.join(", "))}.</b> ` : ""}${esc(q.t)}</p>${q.loud || q.id === "trap" ? `<span class="aw-may">MAYHEM</span>` : ""}</div>`;
}
const awEvCard = v => `<div class="aw-icard ev">${v.up ? `<span class="aw-cpt"><b>+${v.up}</b>threat</span>` : ""}<h4>${esc(v.n)}</h4>${v.L.map(([a, t], i) => `<p class="aw-l${v.L.length === 1 ? 3 : v.L.length === 2 ? i * 2 : i}"><b>${esc(a)}:</b> ${esc(t)}</p>`).join("")}</div>`;
const AW_WALK = () => `<div class="aw-icard wk"><span class="aw-cpt"><b>${AW.walker.p}</b>points</span><h4>Walker</h4><img src="${AW.walkers[14]}" alt="" loading="lazy"><div class="aw-id">Melee ${awPool(AW.walker.m)} · Defense ${awPool(AW.walker.d)}</div><p><b>${AW.walker.sr[0]}:</b> ${esc(AW.walker.sr[1])}</p></div>`;
function awShowCard(id, mid) {
  const c = awChar(id), l = awCurList(), m = mid && l ? l.units.find(x => x.id === mid) : null;
  if (!c) return;
  modal(c.n, awCardHtml(c, m) + (m && m.e.length ? `<div class="aw-cards">${m.e.map(e => awItemCard(AW_EQ[e])).join("")}</div>` : ""), o => o.classList.add("vg-modal"));
}
function awListCards() {
  if (!awLists.length) return `<p class="dz-note">No saved groups yet.</p>`;
  return `<div class="dz-grid">${awLists.map(l => { awClean(l); const h = awLeader(l), c = h && awChar(h.u); return `<button class="dz-card dz-fac kc-tile" style="--c:#8f1712" data-awlist="${esc(l.id)}">${c && awSrc(c) ? `<img class="kh-fimg" src="${esc(awSrc(c))}" alt="" loading="lazy" onerror="this.remove()">` : ""}<b>${esc(l.name)}</b><span>${awPts(l)} / ${l.limit} pts · ${l.units.length} Survivor${l.units.length === 1 ? "" : "s"}</span></button>`; }).join("")}</div>`;
}
function awRow(c, attr, id, open, right, m) {
  const l = m && awCurList(), lead = l && awLeader(l) === m, sub = m && m.e.length ? `<b>${esc(m.e.map(e => AW_EQ[e].n).join(", "))}</b> · ` : "";
  return `<details class="dz-addunit" ${attr}="${esc(id)}"${open ? " open" : ""}><summary class="prow">${awThumb(c)}<div class="nm"><b>${esc(c.n)}${lead ? ` <span class="aw-lead">Leader</span>` : ""}</b><span class="sub">${sub}${esc(c.ty)} · Melee ${awPool(c.m)} Shoot ${awPool(c.s)} Defense ${awPool(c.d)} · ${esc(c.nv)} · ${c.h} health</span></div><span class="cost">${m ? awModelPts(m) : c.p} pts</span>${right}</summary>${open ? `<div class="dz-addbody">${awUnitHtml(c, m)}</div>` : `<div class="dz-addbody" data-awlazy></div>`}</details>`;
}
function awHome() {
  return `<img class="vg-banner aw-banner" src="images/aow/scene.webp" alt="Rick and Carl face Derek's scavengers in the street" onerror="this.remove()"><h2>${verName("aw")}</h2>
    <p>Small groups of Survivors fight over supplies while the dead close in. Every gunshot brings more Walkers.</p>
    <p class="k4-soon"><b>From the Quick Start Guide.</b> It holds six Survivors and part of the cards. More characters, equipment and the full rules go in when their cards and the rulebook are uploaded.</p>
    <div class="dz-actions"><button class="dz-btn primary" data-awnew>New group</button> <button class="dz-btn" data-awgang>Ready-made groups</button> <button class="dz-btn" data-openrules="getting started">📖 Rules</button></div>
    <h3 class="dz-h3">My groups</h3>${awListCards()}
    <h3 class="dz-h3">Survivors</h3>${AW.chars.map(c => awRow(c, "data-awview", c.id, false, "")).join("")}
    <h3 class="dz-h3">My own Survivors</h3>${awOwn.map(c => awRow(c, "data-awview", c.id, false, "")).join("")}<p class="hint">Fill in the blank Survivor card with your own character.</p><div class="dz-actions"><button class="dz-btn" data-awedit="">+ Blank Survivor card</button></div>
    <h3 class="dz-h3">Cards</h3>
    <details class="kh-rules"><summary>Walker</summary><div class="aw-cards">${AW_WALK()}</div></details>
    <details class="kh-rules"><summary>Equipment (${AW.eq.length})</summary><div class="aw-cards">${AW.eq.map(awItemCard).join("")}</div></details>
    <details class="kh-rules"><summary>Supplies (${AW.sup.length})</summary><div class="aw-cards">${AW.sup.map(awItemCard).join("")}</div></details>
    <details class="kh-rules"><summary>Events (${AW.ev.length})</summary><div class="aw-cards">${AW.ev.map(awEvCard).join("")}</div></details>`;
}
const AW_ONE = "There is only one of each Survivor";
function awListPage(l) {
  const iss = awIssues(l), empty = window.innerWidth <= 900 ? `No Survivors yet.<br><br><button class="tbtn primary" data-awgoadd>Add Survivors</button>` : "No Survivors yet. Pick them from the list on the right.";
  return `<div class="panel"><div class="ph"><h2>Survivors</h2><span class="cpts">${l.units.length} · ${awPts(l)} pts</span></div><div class="dz-body">${iss.map(t => `<p class="dz-note dz-over">${esc(t)}.</p>`).join("")}
    ${l.units.length ? l.units.map(m => awRow(awChar(m.u), "data-awunit", m.id, awOpenU.has(m.id), `${dupBtn("awdup", awChar(m.u).n, awChar(m.u).n, AW_ONE)}<button class="ibtn danger" data-awrm="${esc(m.id)}" title="Remove" aria-label="Remove ${esc(awChar(m.u).n)}">✕</button>`, m)).join("") + `<p class="hint dz-pickhint">Tap a Survivor to give it equipment, make it the leader or see its card.</p>` : `<p class="dz-note">${empty}</p>`}
    <div class="dz-actions"><button class="dz-btn danger" data-awdel="${esc(l.id)}">Delete group</button></div></div></div>`;
}
function awAddHtml(l) {
  const left = l.limit - awPts(l), row = c => { const why = l.units.some(m => m.u === c.id) ? "Already in the group" : c.p > left ? `Only ${Math.max(0, left)} points left` : ""; return awRow(c, "data-awbase", c.id, awOpenA.has(c.id), `<button class="add" data-awadd="${esc(c.id)}"${why ? ` disabled title="${esc(why)}"` : ` title="Add to the group"`} aria-label="Add ${esc(c.n)}">+</button>`); };
  return AW.chars.map(row).join("") + (awOwn.length ? `<div class="grp dz-grp">My own Survivors</div>${awOwn.map(row).join("")}` : "") + `<div class="dz-actions"><button class="dz-btn small" data-awedit="">+ Blank Survivor card</button></div>`;
}
function awSummaryHtml(l) {
  const h = awLeader(l), c = h && awChar(h.u), np = l.units.flatMap(m => m.e).filter(e => AW_EQ[e].np).map(e => AW_EQ[e].n);
  return `<p class="dz-note">${awPts(l)} / ${l.limit} pts · ${esc(awStatus(l).txt)}</p>
    ${c ? `<div class="side-sec"><h3>Leader</h3><p><b>${esc(c.n)}</b></p>${c.ld ? awP(c.ld[0], c.ld[1]) : `<p class="hint">This Survivor has no Leader Ability.</p>`}</div>` : ""}
    ${l.units.length ? `<div class="ff-wpwrap"><table class="dz-wp kh-tbl"><thead><tr><th>Survivor</th><th>Melee</th><th>Shoot</th><th>Def</th><th>Nerve</th><th>HP</th></tr></thead><tbody>${l.units.map(m => { const u = awChar(m.u); return `<tr><td style="white-space:normal">${esc(u.n)}</td><td>${awPool(u.m)}</td><td>${awPool(u.s)}</td><td>${awPool(u.d)}</td><td>${esc(u.nv)}</td><td>${u.h}</td></tr>`; }).join("")}</tbody></table></div>` : ""}
    ${np.length ? `<p class="hint">${esc([...new Set(np)].join(" and "))}: the points cannot be read in the guide, so they count as 0 here.</p>` : ""}
    <p class="hint">The guide has no rules for building a group. The points limit is your choice, and each character can be in once.</p>
    <div class="side-sec"><h3>Rules</h3><div class="kc-acts"><button class="tbtn" data-openrules="getting started">📖 Rules</button> <button class="tbtn" data-openrules="groups and equipment">📖 Groups and Equipment</button></div></div>`;
}
function awBarHtml(l) {
  const pts = awPts(l), lim = l.limit, left = lim - pts, st = awStatus(l);
  return `<div class="field"><label for="awLimit">Points</label><select id="awLimit">${[...new Set(AW_LIMITS.concat(lim))].sort((a, b) => a - b).map(v => `<option value="${v}"${v === lim ? " selected" : ""}>${v}</option>`).join("")}</select></div>
    <div class="pts"><div class="ptsline"><span>${pts} / ${lim} pts</span><span class="left">${left >= 0 ? left + " to spend" : (-left) + " over"}</span></div><div class="meter ${pts > lim ? "over" : ""}"><i style="width:${Math.min(100, pts / lim * 100)}%"></i></div></div>
    <div class="status ${st.cls}"><span class="dot"></span>${esc(st.txt)}</div>`;
}
function renderAW() {
  const l = awCurList();
  if (l) awClean(l);
  document.documentElement.style.setProperty("--fac", "#c8231f");
  $("#app").classList.toggle("dz-nolist", !l);
  if (!l) tab = "list";
  $("#listName").disabled = !l;
  $("#listName").value = l ? l.name : "";
  $("#tabs [data-t=\"list\"]").innerHTML = l ? `Group<small>${awPts(l)} / ${l.limit}</small>` : "Units";
  $("#tabs [data-t=\"add\"]").textContent = "Add Survivors";
  $("#bar").innerHTML = l ? awBarHtml(l) : "";
  $("#colAdd").innerHTML = l ? `<div class="panel picker"><div class="ph"><h2>Add Survivors</h2></div><div class="dz-body">${awAddHtml(l)}</div></div>` : "";
  $("#colInfo").innerHTML = l ? `<div class="panel"><div class="ph"><h2>Summary</h2></div><div class="dz-body">${awSummaryHtml(l)}</div></div>` : "";
  $("#colList").innerHTML = l ? awListPage(l) : `<div class="dz-wrap">${awHome()}</div>`;
  document.querySelectorAll(".col[data-tab]").forEach(c => c.classList.toggle("on", c.dataset.tab === tab));
  document.querySelectorAll("#tabs button[data-t]").forEach(b => b.classList.toggle("on", b.dataset.t === tab));
}
function awTouch(l) { l.updated = Date.now(); awSaveLists(); renderAW(); }
const AW_GANGS = [
  {id: "pre-rick", name: "Rick and Carl", units: [["rick", ["p9"]], ["carl", ["r22", "hat"]]]},
  {id: "pre-derek", name: "Derek's Scavengers", units: [["derek", ["r38"]], ["sandra", []], ["patrick", ["bat"]]]},
  {id: "pre-liam", name: "Derek's Whole Crew", units: [["derek", ["p9"]], ["sandra", ["hatchet"]], ["patrick", ["bat"]], ["liam", []]]}
];
const awGang = g => ({id: g.id, name: g.name, limit: 150, units: g.units.map(([u, e], i) => ({id: `${g.id}-${i}`, u, e: e.slice()})), lead: g.id + "-0"});
function awCreate(src) {
  const l = {id: uidGen(), name: src ? src.name : "My Group", limit: 100, units: src ? awGang(src).units.map(m => ({...m, id: uidGen()})) : [], updated: Date.now()};
  if (l.units.length) { l.lead = l.units[0].id; l.limit = AW_LIMITS.find(v => v >= awPts(l)) || 300; }
  awLists.unshift(l); awSaveLists(); awOpenU.clear(); awOpenA.clear();
  awGo(awListNav(l));
}
function awGangDialog() {
  modal("Ready-made groups", `<div class="dz-wrap"><p class="hint">The first two are the sides of the guide's second tutorial.</p><div class="facgrid">${AW_GANGS.map((g, i) => `<button class="facbtn" style="--c:#8f1712" data-g="${i}"><b>${esc(g.name)}</b><small>${awPts(awGang(g))} pts · ${esc(g.units.map(([u]) => awChar(u).n).join(", "))}</small></button>`).join("")}</div></div>`, o => o.querySelectorAll("[data-g]").forEach(b => { b.onclick = () => { o.remove(); awCreate(AW_GANGS[+b.dataset.g]); }; }));
}
function awOpenLists() {
  const rows = awLists.map(l => `<div class="lrow"><div class="nm" data-open="${esc(l.id)}"><b>${esc(l.name)}</b><small>${awPts(awClean(l))} / ${l.limit} pts · ${l.units.length} Survivors</small></div></div>`).join("");
  return modal("My groups", `<button class="tbtn primary" data-new style="margin-bottom:12px">+ New group</button>${rows || `<p class="hint">No saved groups yet.</p>`}<p class="hint">Groups are saved in this browser automatically.</p>`, o => {
    o.querySelector("[data-new]").onclick = () => { o.remove(); awCreate(); };
    o.querySelectorAll("[data-open]").forEach(b => { b.onclick = () => { const l = awFind(b.dataset.open); o.remove(); if (l) awGo(awListNav(l)); }; });
  });
}
function awEditDialog(id) {
  const c = awOwn.find(x => x.id === id) || {n: "", t: "", ty: "Support", p: 20, m: "R", s: "R", d: "R", nv: "Medium", h: 4, sr: [], ld: null, q: "", img: ""};
  const inp = (k, lab, v, x) => `<label class="aw-f"><b>${lab}</b><input data-k="${k}" value="${esc(v)}" ${x || `maxlength="60"`}></label>`, sel = (k, lab, L, v, f) => `<label class="aw-f"><b>${lab}</b><select data-k="${k}">${L.map(o => `<option value="${esc(o)}"${o === v ? " selected" : ""}>${esc(f ? f(o) : o)}</option>`).join("")}</select></label>`;
  const pics = [["", "No picture"]].concat(AW.chars.map(x => [x.img, x.n]));
  modal(id ? "Edit Survivor" : "Blank Survivor card", `<div class="aw-form">${inp("n", "Name", c.n)}${inp("t", "Title", c.t || "")}${sel("ty", "Type", AW.types, c.ty)}${inp("p", "Points", c.p, `type="number" min="0" max="200" inputmode="numeric"`)}${sel("m", "Melee", AW_POOLS, c.m, awPoolTxt)}${sel("s", "Shoot", AW_POOLS, c.s, awPoolTxt)}${sel("d", "Defense", AW_POOLS.slice(1), c.d, awPoolTxt)}${sel("nv", "Nerve", AW.nerve, c.nv)}${inp("h", "Health", c.h, `type="number" min="1" max="8" inputmode="numeric"`)}<label class="aw-f"><b>Picture</b><select data-k="img">${pics.map(([v, n]) => `<option value="${esc(v)}"${v === c.img ? " selected" : ""}>${esc(n)}</option>`).join("")}</select></label>
    <label class="aw-f w"><b>Special rules</b><textarea data-k="sr" rows="3" maxlength="400" placeholder="Name: text, one on each line">${esc((c.sr || []).map(x => x.join(": ")).join("\n"))}</textarea></label><label class="aw-f w"><b>Leader Ability</b><textarea data-k="ld" rows="2" maxlength="300" placeholder="Name: text">${esc(c.ld ? c.ld.join(": ") : "")}</textarea></label></div>
    <p class="hint">Mantic has rules for making characters, but they are not in these documents. The points are your own call. Play uses the dice, Nerve and health, not the text of your special rules.</p>
    <div class="dz-actions"><button class="dz-btn primary" data-ok>Save</button>${id ? ` <button class="dz-btn danger" data-del>Delete</button>` : ""}</div>`, o => {
    const g = k => o.querySelector(`[data-k="${k}"]`).value.trim(), split = s => { const i = s.indexOf(":"); return i > 0 ? [s.slice(0, i).trim(), s.slice(i + 1).trim()] : ["Special rule", s]; }, num = (k, a, b) => Math.max(a, Math.min(b, Math.round(+g(k)) || a));
    o.querySelector("[data-ok]").onclick = () => {
      if (!g("n")) { toast("Give the Survivor a name"); return; }
      const x = {id: id || "own-" + uidGen(), own: 1, n: g("n"), t: g("t"), ty: g("ty"), p: num("p", 0, 200), m: g("m"), s: g("s"), d: g("d"), nv: g("nv"), h: num("h", 1, 8), img: g("img"), sr: g("sr").split("\n").map(q => q.trim()).filter(Boolean).map(split), ld: g("ld") ? split(g("ld")) : null}, i = awOwn.findIndex(q => q.id === x.id);
      if (i >= 0) awOwn[i] = x; else awOwn.push(x);
      awSaveOwn(); o.remove(); renderAW(); toast(`${x.n} saved`);
    };
    const del = o.querySelector("[data-del]");
    if (del) del.onclick = () => { if (!confirm("Delete this Survivor? It also leaves your groups.")) return; awOwn = awOwn.filter(q => q.id !== id); awSaveOwn(); awLists.forEach(awClean); awSaveLists(); o.remove(); renderAW(); };
  });
}
function awHeaderExport() { const l = awCurList(); if (l) dzExport(l); else toast("Open a group, then press Export"); }
function awShareText(l) {
  return [`${l.name} (The Walking Dead: All Out War)`, `${awPts(l)} / ${l.limit} pts, ${l.units.length} Survivors`].concat(l.units.map(m => `- ${awChar(m.u).n}${awLeader(l) === m ? " (Leader)" : ""}${m.e.length ? ": " + m.e.map(e => AW_EQ[e].n).join(", ") : ""} (${awModelPts(m)})`)).join("\n");
}
function awHeaderShare() {
  const l = awCurList();
  if (!l) { toast("Open a group, then press Share"); return; }
  navigator.clipboard.writeText(awShareText(l)).then(() => toast("Group text copied"), () => toast("Could not copy the group"));
}
function awPrintHtml(l) {
  const line = (n, t) => `<div class="ex"><b>${esc(n)}:</b> ${esc(t)}</div>`;
  const body = `<h2>Survivors</h2>${l.units.map(m => { const c = awChar(m.u), lead = awLeader(l) === m; return `<div class="pu"><div class="t"><b>${esc(c.n)}${lead ? " (Leader)" : ""}</b><span>${esc([c.t, c.ty].filter(Boolean).join(", "))}</span><em>${awModelPts(m)} pts</em></div><table><tr><th>Melee</th><th>Shoot</th><th>Defense</th><th>Nerve</th><th>Health</th></tr><tr><td>${awPoolTxt(c.m)}</td><td>${awPoolTxt(c.s)}</td><td>${awPoolTxt(c.d)}</td><td>${esc(c.nv)}</td><td>${"☐ ".repeat(c.h)}</td></tr></table>${(c.sr || []).map(([n, t]) => line(n, t)).join("")}${c.ld && lead ? line(c.ld[0] + " (Leader Ability)", c.ld[1]) : ""}${m.e.map(e => line(`${AW_EQ[e].n} (${AW_EQ[e].k})`, awEqTxt(AW_EQ[e]))).join("")}</div>`; }).join("")}<h2>Walkers</h2><div class="pu">${line("Walker", "Melee 1 red, Defense 1 red")}${line(...AW.walker.sr)}</div>`;
  return khPrintShell(l.name, verName("aw"), `${awPts(l)} / ${l.limit} pts · ${l.units.length} Survivors`, body, "The Walking Dead: All Out War Group Builder");
}
function awHeaderPrint() {
  const l = awCurList();
  if (!l) { toast("Open a group, then press Print"); return; }
  const w = window.open("", "_blank");
  if (!w) { toast("Allow pop-ups to print the group"); return; }
  w.document.write(awPrintHtml(l));
  w.document.close();
  setTimeout(() => { w.focus(); w.print(); }, 300);
}
function awClick(e) {
  const hit = k => e.target.closest(`[${k}]`), l = awCurList();
  let x;
  if (hit("data-openrules")) return;
  if ((x = hit("data-awcard"))) return awShowCard(...x.dataset.awcard.split("|"));
  if ((x = hit("data-awedit"))) return awEditDialog(x.dataset.awedit);
  if (hit("data-awnew")) return awCreate();
  if (hit("data-awgang")) return awGangDialog();
  if ((x = hit("data-awlist"))) { const f = awFind(x.dataset.awlist); if (f) awGo(awListNav(f)); return; }
  if (!l) return;
  if ((x = hit("data-awadd"))) { e.preventDefault(); if (!x.disabled) { l.units.push({id: uidGen(), u: x.dataset.awadd, e: []}); toast(`${awChar(x.dataset.awadd).n} added`); awTouch(l); } return; }
  if ((x = hit("data-awdup"))) { e.preventDefault(); dupNo(x.dataset.awdup, AW_ONE); return; }
  if ((x = hit("data-awrm"))) { e.preventDefault(); l.units = l.units.filter(m => m.id !== x.dataset.awrm); awTouch(l); return; }
  if ((x = hit("data-awlead"))) { l.lead = x.dataset.awlead; awTouch(l); return; }
  if (hit("data-awgoadd")) { tab = "add"; renderAW(); window.scrollTo(0, 0); return; }
  if ((x = hit("data-awdel"))) { if (!confirm("Delete this group?")) return; awLists = awLists.filter(q => q.id !== x.dataset.awdel); awSaveLists(); awGo({screen: "home"}); }
}
document.querySelector("main").addEventListener("toggle", e => {
  const d = e.target;
  if (!d.matches || !d.matches("details[data-awunit],details[data-awbase],details[data-awview]")) return;
  const l = awCurList(), box = d.querySelector(":scope > [data-awlazy]");
  if (d.dataset.awunit) awOpenU[d.open ? "add" : "delete"](d.dataset.awunit);
  else if (d.dataset.awbase) awOpenA[d.open ? "add" : "delete"](d.dataset.awbase);
  if (d.open && box) {
    const m = d.dataset.awunit && l ? l.units.find(q => q.id === d.dataset.awunit) : null, c = awChar(m ? m.u : d.dataset.awbase || d.dataset.awview);
    if (c) { box.innerHTML = awUnitHtml(c, m); box.removeAttribute("data-awlazy"); }
  }
}, true);
document.addEventListener("change", e => {
  const l = game === "aw" ? awCurList() : null, t = e.target;
  if (!l) return;
  if (t.id === "awLimit") { l.limit = +t.value; awTouch(l); }
  else if (t.dataset.aweq) {
    const [id, q] = t.dataset.aweq.split("|"), m = l.units.find(u => u.id === id);
    if (m) { m.e = m.e.filter(x => x !== q).concat(t.checked ? [q] : []); awTouch(l); }
  }
});
