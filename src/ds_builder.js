const DS = __DSDATA__;
const DS_KINDS = [["hero", "Heroes", "--hq"], ["boss", "Bosses", "--sup"], ["minion", "Minions", "--troop"]];
const DS_COL = {hero: "#3f7fd0", boss: "#8d4bc0", minion: "#7c8a3a", party: "#3f7fd0", force: "#8d4bc0", cards: "#b8862f"};
const DS_LS = "ewp_ds_lists_v1";
const DS_CUR = "ewp_ds_current_v1";
const DS_MAX = 4;
const dsUnit = id => DS.units.find(u => u.id === id) || null;
const dsP = (n, s) => `${n} ${s}${n === 1 ? "" : "s"}`;
const dsImg = n => `images/dungeonsaga/${n}.webp`;
const dsOpenAdd = new Set();
const dsOpenUnits = new Set();
let dsLists = [];
try { dsLists = JSON.parse(store(true, DS_LS) || "[]"); } catch (e) { dsLists = []; }
if (!Array.isArray(dsLists)) dsLists = [];
const dsSaveLists = () => store(false, DS_LS, JSON.stringify(dsLists));
const dsFind = id => dsLists.find(l => l.id === id) || null;
const dsHomeNav = () => ({screen: "home"});
const dsCatNav = k => ({screen: "cat", k});
const dsListNav = l => ({screen: "list", list: l.id});
const dsResumeNav = () => { const l = dsFind(store(true, DS_CUR)); return l ? dsListNav(l) : dsHomeNav(); };
let dsNav = dsResumeNav();
const dsCurList = () => dsNav.screen === "list" ? dsFind(dsNav.list) : null;
function dsGo(nav) { dsNav = nav; store(false, DS_CUR, nav.screen === "list" ? nav.list : ""); renderDS(); window.scrollTo(0, 0); }

const dsParty = l => l.k === "party";
const dsKinds = l => DS_KINDS.filter(k => dsParty(l) ? k[0] === "hero" : k[0] !== "hero");
const dsNum = l => Object.values(l.u).reduce((a, b) => a + b, 0);
const dsUnits = l => DS.units.filter(u => l.u[u.id]);
const dsTop = u => u.k === "minion" ? 99 : 1;
const dsFull = (l, u) => (l.u[u.id] || 0) >= dsTop(u) || (dsParty(l) && dsNum(l) >= DS_MAX);
const dsCrew = l => dsParty(l) ? `${dsNum(l)} / ${DS_MAX} Heroes` : `${dsP(dsUnits(l).filter(u => u.k === "boss").length, "Boss").replace("Bosss", "Bosses")}, ${dsP(dsUnits(l).filter(u => u.k === "minion").reduce((a, u) => a + l.u[u.id], 0), "Minion")}`;
function dsStatus(l) {
  const n = dsNum(l), us = dsUnits(l);
  if (!n) return {cls: "warn", txt: dsParty(l) ? "No Heroes yet" : "No followers yet"};
  if (!dsParty(l)) return {cls: "ok", txt: dsCrew(l)};
  if (n < DS_MAX) return {cls: "warn", txt: `${dsP(DS_MAX - n, "Hero").replace("Heros", "Heroes")} missing`};
  return us.some(u => u.ab.includes("Spellcaster")) ? {cls: "ok", txt: "Full party"} : {cls: "warn", txt: "No Spellcaster, so no way past a ward"};
}
const dsWiki = u => u.wiki ? `<a class="dz-btn small" href="pannithor.html#${encodeURIComponent(u.wiki)}">📚 Wiki</a>` : "";
const dsThumb = u => u.img ? `<img class="thumb ds-th" src="${esc(u.img)}" alt="" loading="lazy" onerror="this.outerHTML='<span class=&quot;thumb none&quot;></span>'">` : `<span class="thumb none"></span>`;
const dsHearts = u => u.h ? u.h[0] + u.h[1] ? `<span class="ds-hearts" title="${u.h[0]} white, ${u.h[1]} red">${"<i></i>".repeat(u.h[0])}${`<i class="r"></i>`.repeat(u.h[1])}</span>` : "None, it cannot be hurt" : "";
const dsDice = u => u.sh ? `${u.cd} / ${u.sh} 🏹` : u.cd;
const dsDmg = u => { const d = DS.damage[u.dmg]; return d ? `<table class="vg-t ds-dmg"><thead><tr>${[1, 2, 3, 4].map(n => `<th>${dsP(n, "hit")}</th>`).join("")}</tr></thead><tbody><tr>${d.map(t => `<td>${esc(t)}</td>`).join("")}</tr></tbody></table>` : ""; };
const dsSub = u => [u.c].concat(u.ab, u.feat ? `Feat: ${u.feat[0]}` : []).join(" · ");

function dsBody(u) {
  return `${u.sh ? `<p><b>Shooting:</b> ${u.sh} dice, ${esc(u.rg)} range. ${u.cd} dice in a Fight and to defend.</p>` : ""}
    ${u.ab.map(a => `<p><b>${esc(a)}:</b> ${esc(DS.abilities[a])}</p>`).join("")}
    ${u.feat ? `<p><b>Feat, ${esc(u.feat[0])}</b> (once per game): ${esc(u.feat[1])}</p>` : ""}
    ${u.spells ? `<p><b>Spells:</b> ${esc(u.spells.join(", "))}${u.crystals ? `. ${esc(u.crystals)}` : ""}. Each adventure says which ones to take.</p>` : ""}
    ${u.dmg ? `<p><b>When it is hit:</b></p>${dsDmg(u)}` : ""}`;
}
function dsUnitHtml(u) {
  return `<article class="dz-unit kh-unit">${u.img ? `<div class="uimg ds-uimg"><img src="${esc(u.img)}" alt="${esc(u.n)}" loading="lazy" onerror="this.parentNode.remove()"></div>` : ""}<header><h4>${esc(u.n)}</h4><span class="dz-pts">${esc(u.c)}</span>${u.lvl ? `<span class="dz-pts">Level ${u.lvl}</span>` : ""}<span class="dz-pts">${esc(DS.sets[u.set])}</span></header>
    <div class="dz-stats ds-stats"><div><b>Movement</b><span>${u.mv}</span></div><div><b>Combat Dice</b><span>${dsDice(u)}</span></div><div><b>Armour</b><span>${u.ar}</span></div></div>
    ${u.h ? `<p class="ds-hl"><b>Hearts:</b> ${dsHearts(u)}</p>` : ""}${dsBody(u)}
    <p class="kc-lore">${esc(u.lore)}</p>
    <div class="kc-acts"><button class="dz-btn small" data-dscard="${esc(u.id)}">Card</button>${dsWiki(u)}</div></article>`;
}
function dsCardHtml(u) {
  const stat = (n, i, v) => `<div>${n}<span><img src="${dsImg(i)}" alt=""><b>${v}</b></span></div>`;
  return `<div class="ds-card"><div class="ds-ctop"><div><h3>${esc(u.n)}</h3><small>${esc(u.c)}</small></div>${u.h ? dsHearts(u) : `<small class="ds-min">Minion</small>`}</div>
    <div class="ds-cmid">${u.img ? `<img class="ds-cpic" src="${esc(u.img)}" alt="">` : ""}<div class="ds-ctxt">${dsBody(u) || `<p>No special abilities.</p>`}</div></div>
    <div class="ds-cbot">${stat("Movement", "s-move", u.mv)}${stat("Combat Dice", "s-combat", u.cd)}${u.sh ? stat(`Shooting, ${u.rg}`, "s-combat", u.sh) : ""}${stat("Armour", "s-armour", u.ar)}</div></div>`;
}
function dsShowCard(id) {
  const u = dsUnit(id);
  if (u) modal(u.n, `${dsCardHtml(u)}${u.card ? `<details class="ds-orig"><summary>Show the printed card</summary><img src="${esc(u.card)}" alt="${esc(u.n)}, printed Hero card" loading="lazy"></details>` : ""}`, o => o.classList.add("ds-modal"));
}

function dsRow(u, attr, open, right) {
  return `<details class="dz-addunit" ${attr}="${esc(u.id)}"${open ? " open" : ""}><summary class="prow">${dsThumb(u)}<div class="nm"><b>${esc(u.n)}</b><span class="sub">${esc(dsSub(u))}</span></div>${right}</summary><div class="dz-addbody">${dsUnitHtml(u)}</div></details>`;
}
function dsListCards(k) {
  const ls = dsLists.filter(l => !k || l.k === k);
  if (!ls.length) return `<p class="dz-note">Nothing saved yet.</p>`;
  return `<div class="dz-grid">${ls.map(l => `<button class="dz-card dz-fac" style="--c:${DS_COL[l.k]}" data-dslist="${esc(l.id)}"><b>${esc(l.name)}</b><span>${dsParty(l) ? "Heroes" : "Necromancer Overlord"}</span><span>${esc(dsCrew(l))}</span></button>`).join("")}</div>`;
}
const dsTile = (k, n, s, pic) => `<button class="dz-card dz-fac ds-tile" style="--c:${DS_COL[k]}" data-dscat="${k}"><img class="ds-timg" src="${dsImg(pic)}" alt="" loading="lazy" onerror="this.remove()"><b>${n}</b><span>${s}</span></button>`;
function dsHome() {
  const n = k => DS.units.filter(u => u.k === k).length;
  return `<div class="ds-hero"><img src="${dsImg("logo")}" alt="Dungeon Saga"><div><h2>${verName("ds")}</h2><p>Up to four Heroes go down into the dark. One player is the Overlord who waits for them. Adventures decide the forces, so there are no points to spend.</p></div></div>
    <div class="dz-actions"><button class="dz-btn primary" data-dsnewdlg>New party or force</button> <button class="dz-btn" data-openrules="getting started">📖 Rules</button> <a class="dz-btn" href="pannithor.html#dungeon-saga">📚 Pannithor wiki</a></div>
    <h3 class="dz-h3">My parties and forces</h3>${dsListCards()}
    <h3 class="dz-h3">Browse</h3>
    <div class="dz-grid">${dsTile("hero", "Heroes", `${n("hero")} Heroes`, "orlaf")}${dsTile("boss", "Bosses", `${n("boss")} Bosses`, "mortibris")}${dsTile("minion", "Minions", `${n("minion")} kinds of undead`, "skeleton-warrior")}${dsTile("cards", "Cards", `${DS.cards.length} spells, items and Overlord cards`, "i-book")}</div>`;
}
function dsCat(k) {
  const back = `<button class="dz-back" data-dsback>‹ Dungeon Saga</button>`;
  if (k === "cards") return `${back}<h2>Cards</h2><p class="k4-soon"><b>Only the cards the rulebook and FAQ explain are here.</b> The rest go in when pictures of them are uploaded.</p>
    ${[["Spell", "Spells", "k-spell"], ["Item", "Items", "k-item"], ["Overlord", "Overlord Command cards", "k-overlord"]].map(([t, n, p]) => `<h3 class="dz-h3">${n}</h3><div class="ds-cards"><img src="${dsImg(p)}" alt="" loading="lazy"><div>${DS.cards.filter(c => c.k === t).map(c => `<div class="ds-ci"><b>${esc(c.n)}</b><small>${esc(c.s)}</small><p>${esc(c.t)}</p><small class="ds-src">${esc(c.src)}</small></div>`).join("")}</div></div>`).join("")}`;
  const K = DS_KINDS.find(x => x[0] === k) || DS_KINDS[0];
  return `${back}<h2>${K[1]}</h2><p>${{hero: "Tap a Hero for the stats, abilities, Feat and card.", boss: "Heroes who work for the Overlord. They have hearts and abilities like any Hero.", minion: "The rabble. What a hit does to them is on the Overlord Panel, shown here under each one."}[K[0]]}</p>
    <div class="dz-actions"><button class="dz-btn primary" data-dsnew="${k === "hero" ? "party" : "force"}">New ${k === "hero" ? "party" : "Overlord force"}</button></div>
    ${DS.units.filter(u => u.k === K[0]).map(u => dsRow(u, "data-dsview", false, "")).join("")}`;
}
const DS_ONE = {hero: "Each Hero is in a party once", boss: "There is only one of each Boss"};
const dsStep = (l, u) => u.k === "minion" ? `<span class="ds-step"><button class="ibtn" data-dssub="${esc(u.id)}" aria-label="One ${esc(u.n)} fewer">−</button><b>${l.u[u.id]}</b><button class="ibtn" data-dsadd="${esc(u.id)}" aria-label="One more ${esc(u.n)}">+</button></span>` : `${dupBtn("dsdup", u.id, u.n, DS_ONE[u.k])}<button class="ibtn danger" data-dsrm="${esc(u.id)}" title="Remove" aria-label="Remove ${esc(u.n)}">✕</button>`;
function dsListPage(l) {
  const us = dsUnits(l), st = dsStatus(l), w = dsParty(l) ? "Heroes" : "followers";
  const groups = dsKinds(l).map(([k, n, v]) => { const g = us.filter(u => u.k === k); return g.length ? kcSwatch(n, v) + g.map(u => dsRow(u, "data-dsunit", dsOpenUnits.has(u.id), dsStep(l, u))).join("") : ""; }).join("");
  const empty = window.innerWidth <= 900 ? `No ${w} yet.<br><br><button class="tbtn primary" data-dsgoadd>Add ${w}</button>` : `No ${w} yet. Pick them from the list on the right.`;
  return `<div class="panel"><div class="ph"><h2>${dsParty(l) ? "Heroes" : "Overlord force"}</h2><span class="cpts">${esc(dsCrew(l))}</span></div><div class="dz-body">
    ${us.length && st.cls !== "ok" ? `<p class="dz-note">${esc(st.txt)}.</p>` : ""}
    ${us.length ? groups + `<p class="hint dz-pickhint">Tap one to show or hide its picture, stats and rules.</p>` : `<p class="dz-note">${empty}</p>`}
    <div class="dz-actions"><button class="dz-btn danger" data-dsdel="${esc(l.id)}">Delete ${dsParty(l) ? "party" : "force"}</button></div></div></div>`;
}
function dsAddHtml(l) {
  return dsKinds(l).map(([k, n, v]) => kcSwatch(n, v) + DS.units.filter(u => u.k === k).map(u => { const h = l.u[u.id] || 0, f = dsFull(l, u); return dsRow(u, "data-dsbase", dsOpenAdd.has(u.id), `<button class="add" data-dsadd="${esc(u.id)}"${f ? " disabled" : ""} title="${f ? h ? "Already in" : "The party is full" : "Add"}" aria-label="Add ${esc(u.n)}">${h ? u.k === "minion" ? `+<small>${h}</small>` : "✓" : "+"}</button>`); }).join("")).join("") + `<p class="hint dz-pickhint">${dsParty(l) ? "A party has up to four Heroes, each only once." : "The adventure sets the numbers. A Boss comes once, Minions as often as you need."}</p>`;
}
function dsSummaryHtml(l) {
  const us = dsUnits(l);
  return `${us.length ? `<div class="ff-wpwrap"><table class="dz-wp kh-tbl"><thead><tr><th>Model</th><th>Mv</th><th>CD</th><th>Ar</th><th>Hearts</th></tr></thead><tbody>${us.map(u => `<tr><td style="white-space:normal">${l.u[u.id] > 1 ? `${l.u[u.id]} × ` : ""}${esc(u.n)}</td><td>${u.mv}</td><td>${u.cd}${u.sh ? `/${u.sh}` : ""}</td><td>${u.ar}</td><td>${u.h && u.h[0] + u.h[1] ? dsHearts(u) : "-"}</td></tr>`).join("")}</tbody></table></div>` : ""}
    ${dsParty(l) ? "" : `<div class="side-sec ds-num"><h3>From the adventure</h3><label>Commands per Turn <input type="number" min="0" max="20" data-dsset="cmd" value="${l.cmd == null ? "" : l.cmd}"></label><label>Overlord cards <input type="number" min="0" max="60" data-dsset="deck" value="${l.deck == null ? "" : l.deck}"></label></div>`}
    ${dsParty(l) && us.some(u => u.feat) ? `<div class="side-sec"><h3>Feats</h3>${us.filter(u => u.feat).map(u => `<p><b>${esc(u.feat[0])}</b> (${esc(u.n)}): ${esc(u.feat[1])}</p>`).join("")}</div>` : ""}
    <div class="side-sec"><h3>Rules and lore</h3><div class="kc-acts"><button class="tbtn" data-openrules="getting started">📖 Rules</button> <button class="tbtn" data-openrules="quick reference">📖 Quick reference</button> <a class="tbtn" href="pannithor.html#dungeon-saga">📚 Wiki</a></div></div>`;
}
function dsBarHtml(l) {
  const n = dsNum(l), st = dsStatus(l);
  return `<div class="pts"><div class="ptsline"><span>${esc(dsCrew(l))}</span><span class="left">${dsParty(l) ? "Party" : "Overlord"}</span></div>
    <div class="meter"><i style="width:${dsParty(l) ? n / DS_MAX * 100 : n ? 100 : 0}%"></i></div></div><div class="status ${st.cls}"><span class="dot"></span>${esc(st.txt)}</div>`;
}
function renderDS() {
  const n = dsNav, l = dsCurList();
  if (l) Object.keys(l.u).forEach(k => { const u = dsUnit(k); if (!u || !dsKinds(l).some(q => q[0] === u.k) || !(l.u[k] > 0)) delete l.u[k]; });
  document.documentElement.style.setProperty("--fac", l ? DS_COL[l.k] : n.screen === "cat" ? DS_COL[n.k] : "#d98a2b");
  $("#app").classList.toggle("dz-nolist", !l);
  if (!l) tab = "list";
  const w = !l || dsParty(l) ? "Heroes" : "Force";
  $("#listName").disabled = !l;
  $("#listName").value = l ? l.name : "";
  $("#tabs [data-t=\"list\"]").innerHTML = l ? `${w}<small>${dsParty(l) ? `${dsNum(l)} / ${DS_MAX}` : dsNum(l)}</small>` : w;
  $("#tabs [data-t=\"add\"]").textContent = l && !dsParty(l) ? "Add followers" : "Add Heroes";
  $("#bar").innerHTML = l ? dsBarHtml(l) : "";
  $("#colAdd").innerHTML = l ? `<div class="panel picker"><div class="ph"><h2>Add ${dsParty(l) ? "Heroes" : "followers"}</h2></div><div class="dz-body">${dsAddHtml(l)}</div></div>` : "";
  $("#colInfo").innerHTML = l ? `<div class="panel"><div class="ph"><h2>Summary</h2></div><div class="dz-body">${dsSummaryHtml(l)}</div></div>` : "";
  $("#colList").innerHTML = l ? dsListPage(l) : `<div class="dz-wrap">${n.screen === "cat" ? dsCat(n.k) : dsHome()}</div>`;
  document.querySelectorAll(".col[data-tab]").forEach(c => c.classList.toggle("on", c.dataset.tab === tab));
  document.querySelectorAll("#tabs button[data-t]").forEach(b => b.classList.toggle("on", b.dataset.t === tab));
}
function dsTouch(l) { l.updated = Date.now(); dsSaveLists(); renderDS(); }
function dsCreate(k, p) {
  const l = {id: uidGen(), game: "ds", k, name: p ? p.n : k === "party" ? "New party" : "New Overlord force", u: p ? {...p.u} : {}, updated: Date.now()};
  if (k === "force") Object.assign(l, {cmd: p ? p.cmd : 2, deck: p ? p.deck : null});
  dsLists.unshift(l); dsSaveLists(); dsOpenUnits.clear(); dsOpenAdd.clear();
  return l;
}
function dsNewDialog() {
  const b = (k, p, n, s) => `<button class="facbtn" style="--c:${DS_COL[k]}" data-k="${k}" data-p="${p}"><b>${esc(n)}</b><small>${esc(s)}</small></button>`;
  return modal("New party or force", `<div class="dz-wrap"><h3 class="dz-h3">Start empty</h3><div class="facgrid">${b("party", "", "Party of Heroes", "Up to four Heroes")}${b("force", "", "Overlord force", "Bosses and Minions")}</div><h3 class="dz-h3">Ready made</h3><div class="facgrid">${DS.presets.map(p => b(p.k, p.id, p.n, Object.entries(p.u).map(([i, n]) => (n > 1 ? `${n} × ` : "") + dsUnit(i).n).join(", "))).join("")}</div></div>`, o => {
    o.querySelectorAll("[data-k]").forEach(x => x.onclick = () => { const l = dsCreate(x.dataset.k, DS.presets.find(p => p.id === x.dataset.p)); o.remove(); dsGo(dsListNav(l)); });
  });
}
function dsOpenLists() {
  const rows = dsLists.map(l => `<div class="lrow"><div class="nm" data-open="${esc(l.id)}"><b>${esc(l.name)}</b><small>${esc(dsCrew(l))}</small></div></div>`).join("");
  return modal("My parties and forces", `<button class="tbtn primary" data-new style="margin-bottom:12px">+ New</button>${rows || `<p class="hint">Nothing saved yet.</p>`}<p class="hint">They are saved in this browser automatically.</p>`, o => {
    o.querySelector("[data-new]").onclick = () => { o.remove(); dsNewDialog(); };
    o.querySelectorAll("[data-open]").forEach(b => b.onclick = () => { const l = dsFind(b.dataset.open); o.remove(); if (l) dsGo(dsListNav(l)); });
  });
}
const dsStatTxt = u => `Mv ${u.mv}, CD ${u.cd}${u.sh ? `, shooting ${u.sh}` : ""}, Ar ${u.ar}`;
const dsShareText = l => [`${l.name} (${verName("ds")})`].concat(dsUnits(l).map(u => `- ${l.u[u.id] > 1 ? `${l.u[u.id]} x ` : ""}${u.n}, ${u.c} (${dsStatTxt(u)})`), dsParty(l) ? [] : [`Commands: ${l.cmd == null ? "-" : l.cmd}, Overlord cards: ${l.deck == null ? "-" : l.deck}`]).join("\n");
function dsHeaderExport() { const l = dsCurList(); if (l) dzExport(l); else toast("Open a party or force, then press Export"); }
function dsHeaderShare() {
  const l = dsCurList();
  if (!l) { toast("Open a party or force, then press Share"); return; }
  navigator.clipboard.writeText(dsShareText(l)).then(() => toast("Text copied"), () => toast("Could not copy the text"));
}
function dsPrintHtml(l) {
  const line = (n, t) => `<div class="ex"><b>${esc(n)}:</b> ${esc(t)}</div>`;
  const body = dsKinds(l).map(([k, n]) => {
    const g = dsUnits(l).filter(u => u.k === k);
    return g.length ? `<h2>${n}</h2>${g.map(u => `<div class="pu"><div class="t"><b>${l.u[u.id] > 1 ? `${l.u[u.id]} × ` : ""}${esc(u.n)}</b><span>${esc(u.c)}</span></div><table><tr><th>Movement</th><th>Combat Dice</th>${u.sh ? `<th>Shooting (${esc(u.rg)})</th>` : ""}<th>Armour</th>${u.h ? "<th>Wounds</th>" : ""}</tr><tr><td>${u.mv}</td><td>${u.cd}</td>${u.sh ? `<td>${u.sh}</td>` : ""}<td>${u.ar}</td>${u.h ? `<td>${"☐ ".repeat(u.h[0])}${u.h[1] ? `| Injured: ${"☐ ".repeat(u.h[1])}` : ""}</td>` : ""}</tr></table>${u.ab.map(a => line(a, DS.abilities[a])).join("")}${u.feat ? line(`☐ ${u.feat[0]}`, u.feat[1]) : ""}${u.spells ? line("Spells", u.spells.join(", ")) : ""}${u.dmg ? line("Damage", DS.damage[u.dmg].map((t, i) => `${dsP(i + 1, "hit")}: ${t}`).join(". ")) : ""}</div>`).join("")}` : "";
  }).join("");
  return khPrintShell(l.name, verName("ds"), dsParty(l) ? dsCrew(l) : `${dsCrew(l)} · Commands ${l.cmd == null ? "-" : l.cmd} · Overlord cards ${l.deck == null ? "-" : l.deck}`, body, "Dungeon Saga Party Builder");
}
function dsHeaderPrint() {
  const l = dsCurList();
  if (!l) { toast("Open a party or force, then press Print"); return; }
  const w = window.open("", "_blank");
  if (!w) { toast("Allow pop-ups to print"); return; }
  w.document.write(dsPrintHtml(l));
  w.document.close();
  setTimeout(() => { w.focus(); w.print(); }, 300);
}
function dsClick(e) {
  const hit = k => e.target.closest(`[${k}]`), l = dsCurList();
  let x;
  if (hit("data-openrules")) return;
  if ((x = hit("data-dscard"))) return dsShowCard(x.dataset.dscard);
  if (hit("data-dsnewdlg")) return dsNewDialog();
  if (hit("data-dsback")) return dsGo(dsHomeNav());
  if ((x = hit("data-dscat"))) return dsGo(dsCatNav(x.dataset.dscat));
  if ((x = hit("data-dsnew"))) return dsGo(dsListNav(dsCreate(x.dataset.dsnew)));
  if ((x = hit("data-dslist"))) { const f = dsFind(x.dataset.dslist); if (f) return dsGo(dsListNav(f)); }
  if ((x = hit("data-dsadd"))) { e.preventDefault(); const u = l && dsUnit(x.dataset.dsadd); if (u && !dsFull(l, u)) { l.u[u.id] = (l.u[u.id] || 0) + 1; dsTouch(l); toast(`${u.n} added`); } return; }
  if ((x = hit("data-dssub"))) { e.preventDefault(); if (l) { l.u[x.dataset.dssub]--; dsTouch(l); } return; }
  if ((x = hit("data-dsdup"))) { e.preventDefault(); const u = dsUnit(x.dataset.dsdup); if (u) dupNo(u.n, DS_ONE[u.k]); return; }
  if ((x = hit("data-dsrm"))) { e.preventDefault(); if (l) { delete l.u[x.dataset.dsrm]; dsTouch(l); } return; }
  if (hit("data-dsgoadd")) { tab = "add"; renderDS(); window.scrollTo(0, 0); return; }
  if ((x = hit("data-dsdel"))) {
    if (!confirm("Delete this for good?")) return;
    dsLists = dsLists.filter(q => q.id !== x.dataset.dsdel); dsSaveLists();
    return dsGo(dsHomeNav());
  }
}
document.querySelector("main").addEventListener("change", e => {
  const k = e.target.dataset && e.target.dataset.dsset, l = dsCurList();
  if (!k || !l) return;
  const v = parseInt(e.target.value, 10);
  l[k] = isNaN(v) ? null : Math.max(0, Math.min(99, v));
  dsTouch(l);
});
document.querySelector("main").addEventListener("toggle", e => {
  const d = e.target;
  if (!d.matches) return;
  if (d.matches("details[data-dsunit]")) dsOpenUnits[d.open ? "add" : "delete"](d.dataset.dsunit);
  else if (d.matches("details[data-dsbase]")) dsOpenAdd[d.open ? "add" : "delete"](d.dataset.dsbase);
}, true);
