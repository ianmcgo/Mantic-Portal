const KC = __KCDATA__;
const KC_ALL = KC.companies;
const kcCo = id => KC_ALL.find(c => c.id === id) || KC_ALL[0];
const kcReady = c => c.units.length > 0;
const kcUnit = (cid, id) => kcCo(cid).units.find(u => u.id === id) || null;
const KC_TYPES = [["Champion", "--hq"], ["Core", "--troop"], ["Support", "--sup"]];
const kcTypes = us => KC_TYPES.concat([...new Set(us.map(u => u.type))].filter(t => !KC_TYPES.some(k => k[0] === t)).map(t => [t, "--spec"]));
const KC_STATS = [["sp", "Sp"], ["me", "Me"], ["sh", "Sh"], ["de", "De"], ["us", "US"], ["att", "Att"], ["ne", "Ne"]];
const KC_LS = "ewp_kc_lists_v1";
const KC_CUR = "ewp_kc_current_v1";
const kcOpenAdd = new Set();
const kcOpenUnits = new Set();
let kcLists = [];
try { kcLists = JSON.parse(store(true, KC_LS) || "[]"); } catch (e) { kcLists = []; }
if (!Array.isArray(kcLists)) kcLists = [];
const kcSaveLists = () => store(false, KC_LS, JSON.stringify(kcLists));
const kcFind = id => kcLists.find(l => l.id === id) || null;
const kcHomeNav = () => ({screen: "home", co: null, list: null});
const kcCoNav = id => ({screen: "company", co: id, list: null});
const kcListNav = l => ({screen: "list", co: l.company, list: l.id});
const kcResumeNav = () => { const l = kcFind(store(true, KC_CUR)); return l ? kcListNav(l) : kcHomeNav(); };
let kcNav = kcResumeNav();
const kcCurList = () => kcNav.screen === "list" ? kcFind(kcNav.list) : null;
function kcGo(nav) { kcNav = nav; store(false, KC_CUR, nav.screen === "list" ? nav.list : ""); renderKC(); window.scrollTo(0, 0); }

const kcUnits = l => kcCo(l.company).units.filter(u => l.units.includes(u.id));
const kcMissing = l => kcCo(l.company).units.filter(u => !l.units.includes(u.id));
function kcStatus(l) {
  const m = kcMissing(l), n = l.units.length;
  if (!n) return {cls: "warn", txt: "No units yet"};
  if (m.some(u => u.type === "Champion")) return {cls: "bad", txt: "Champion missing"};
  return m.length ? {cls: "warn", txt: `${m.length} unit${m.length > 1 ? "s" : ""} missing`} : {cls: "ok", txt: "Full Company"};
}
const kcWiki = (slug, txt) => slug ? `<a class="dz-btn small" href="pannithor.html#${encodeURIComponent(slug)}">📚 ${esc(txt || "Wiki")}</a>` : "";
const kcImg = u => u.img ? `<div class="uimg"><img src="${esc(u.img)}" alt="${esc(u.name)} miniatures" loading="lazy" onerror="this.parentNode.remove()"></div>` : "";
const kcThumb = u => u.img ? `<img class="thumb" src="${esc(u.img)}" alt="" loading="lazy" onerror="this.outerHTML='<span class=&quot;thumb none&quot;></span>'">` : `<span class="thumb none"></span>`;
const kcSwatch = (t, v) => `<div class="grp dz-grp"><i class="sw" style="background:var(${v})"></i>${esc(t)}</div>`;
function kcRuleText(r) {
  const m = /^(.*?)(?: \((.+)\))?$/.exec(r), t = KC.gloss[m[2] ? `${m[1]} (n)` : m[1]] || "";
  return m[2] ? t.replace(/\bn\b/g, m[2]) : t;
}
const kcRuleP = r => `<p><b>${esc(r)}:</b> ${esc(kcRuleText(r))}</p>`;
const kcRanged = u => (u.ranged || []).map(w => `${w.n} (${[w.r].concat(w.k).join(", ")})`);

function kcUnitHtml(cid, u) {
  return `<article class="dz-unit kh-unit">${kcImg(u)}<header><h4>${esc(u.name)}</h4><span class="dz-pts">${esc(u.type)}</span><span class="dz-pts">Base ${esc(u.base)} mm</span></header>
    <div class="dz-stats kc-stats">${KC_STATS.map(([k, n]) => `<div><b>${n}</b><span>${esc(u[k])}</span></div>`).join("")}</div>
    ${u.champ ? `<p><b>Champion Rule, ${esc(u.champ.n)}:</b> ${esc(u.champ.t)}</p>` : ""}
    ${(u.ranged || []).map(w => `<p><b>Ranged Attack, ${esc(w.n)}:</b> range ${esc(w.r)}.</p>${w.k.map(kcRuleP).join("")}`).join("")}
    ${u.rules.map(kcRuleP).join("")}
    <p class="kc-lore">${esc(u.lore)}</p>
    <div class="kc-acts">${u.card ? `<button class="dz-btn small" data-kccard="${esc(cid)}|${esc(u.id)}">Card</button>` : ""}${kcWiki(u.wiki)}</div></article>`;
}
function kcShowCard(cid, id) {
  const c = kcCo(cid), u = id === "orders" ? {name: `${c.name}: Faction Orders`, f: `${cid}-orders`} : kcUnit(cid, id);
  if (!u) return;
  const f = u.f || u.id;
  modal(u.name, ["front", "back"].map(s => `<img class="kc-cimg" src="images/champions/${esc(f)}-${s}.webp" alt="${esc(u.name)} card, ${s}">`).join("") + (c.cards ? `<p class="hint">${esc(c.cards)}, front and back.</p>` : ""), o => o.classList.add("kc-modal"));
}
const kcOrders = c => c.orders.length ? `${c.orders.map(o => `<div class="kc-order">${o.icon ? `<img src="${esc(o.icon)}" alt="">` : ""}<div><b>${esc(o.n)}</b>${esc(o.t)}</div></div>`).join("")}${c.ordersCard ? `<button class="dz-btn small" data-kccard="${esc(c.id)}|orders">Card</button>` : ""}` : "";

function kcListCards(cid) {
  const ls = kcLists.filter(l => cid === null || l.company === cid);
  if (!ls.length) return `<p class="dz-note">No saved Companies yet.</p>`;
  return `<div class="dz-grid">${ls.map(l => `<button class="dz-card dz-fac" style="--c:${kcCo(l.company).color}" data-kclist="${esc(l.id)}"><b>${esc(l.name)}</b><span>${esc(kcCo(l.company).faction)}</span><span>${l.units.length} / ${kcCo(l.company).units.length} units</span></button>`).join("")}</div>`;
}
function kcTile(c) {
  const ch = c.units.find(u => u.type === "Champion"), pic = ch ? ch.img : c.pic;
  return `<button class="dz-card dz-fac kc-tile${kcReady(c) ? "" : " kc-off"}" style="--c:${c.color}" data-kcco="${esc(c.id)}">${pic ? `<img class="kh-fimg" src="${esc(pic)}" alt="" loading="lazy" onerror="this.remove()">` : `<span class="kh-fimg none">No picture yet</span>`}<b>${esc(c.name)}</b><span>${esc(c.faction)}</span><span>${kcReady(c) ? `${c.units.length} units` : "Unit cards coming"}</span></button>`;
}
function kcHome() {
  return `<h2>${verName("kc")}</h2>
    <p>One Champion, one small Company, about an hour a game. A Company has fixed units, so there are no points to spend.</p>
    <p class="k4-soon"><b>More is coming.</b> The full rules and the other Companies go in when their rules and cards are uploaded.</p>
    <div class="dz-actions"><button class="dz-btn primary" data-kcnewdlg>New Company</button> <button class="dz-btn" data-openrules="getting started">📖 Rules</button> <a class="dz-btn" href="pannithor.html#kings-of-war-champions">📚 Pannithor wiki</a></div>
    <h3 class="dz-h3">My Companies</h3>${kcListCards(null)}
    <h3 class="dz-h3">Companies</h3>
    <div class="dz-grid">${KC_ALL.filter(kcReady).concat(KC_ALL.filter(c => !kcReady(c))).map(kcTile).join("")}</div>`;
}
const KC_ONE = "Each unit is in a Company once";
function kcRow(cid, u, attr, open, right) {
  return `<details class="dz-addunit" ${attr}="${esc(u.id)}"${open ? " open" : ""}><summary class="prow">${kcThumb(u)}<div class="nm"><b>${esc(u.name)}</b><span class="sub">${esc([u.type].concat(kcRanged(u), u.rules).join(" · "))}</span></div>${right}</summary><div class="dz-addbody">${kcUnitHtml(cid, u)}</div></details>`;
}
function kcCoPage(id) {
  const c = kcCo(id);
  return `<button class="dz-back" data-kcback>‹ Companies</button>
    <h2>${esc(c.name)}</h2><p>${esc(c.faction)}</p>
    ${kcReady(c) ? "" : `<p class="k4-soon"><b>Unit cards are coming.</b> This Company's units go in when its cards are uploaded.</p>`}
    <div class="dz-actions">${kcReady(c) ? `<button class="dz-btn primary" data-kcnew="${esc(id)}">New Company</button>` : ""} ${c.wiki ? `<a class="dz-btn" href="pannithor.html#${encodeURIComponent(c.wiki)}">📚 ${esc(c.name)} in the Pannithor wiki</a>` : ""}</div>
    ${kcReady(c) ? `<h3 class="dz-h3">Units</h3>${c.units.map(u => kcRow(id, u, "data-kcview", false, "")).join("")}
    <h3 class="dz-h3">Faction Orders</h3>${kcOrders(c)}
    <h3 class="dz-h3">My Companies</h3>${kcListCards(id)}` : c.pic ? `<div class="uimg"><img src="${esc(c.pic)}" alt="${esc(c.name)} miniature" onerror="this.remove()"></div>` : ""}`;
}
function kcListPage(l) {
  const us = kcUnits(l), c = kcCo(l.company), st = kcStatus(l);
  const groups = kcTypes(us).map(([t, v]) => {
    const g = us.filter(u => u.type === t);
    return g.length ? kcSwatch(t, v) + g.map(u => kcRow(c.id, u, "data-kcunit", kcOpenUnits.has(u.id), `${dupBtn("kcdup", u.name, u.name, KC_ONE)}<button class="ibtn danger" data-kcrm="${esc(u.id)}" title="Remove" aria-label="Remove ${esc(u.name)}">✕</button>`)).join("") : "";
  }).join("");
  const empty = window.innerWidth <= 900 ? `No units yet.<br><br><button class="tbtn primary" data-kcgoadd>Add units</button>` : "No units yet. Pick units from the Add Units list on the right.";
  return `<div class="panel"><div class="ph"><h2>Units</h2><span class="cpts">${us.length} / ${c.units.length} units</span></div><div class="dz-body">
    <p class="dz-note">${esc(c.name)} · ${esc(c.faction)}</p>
    ${st.cls === "ok" ? "" : us.length ? `<p class="dz-note dz-over">Not in this Company yet: ${esc(kcMissing(l).map(u => u.name).join(", "))}.</p>` : ""}
    ${us.length ? groups + `<p class="hint dz-pickhint">Tap a unit to show or hide its picture, stats and rules. Card shows the printed unit card.</p>` : `<p class="dz-note">${empty}</p>`}
    <div class="dz-actions"><button class="dz-btn danger" data-kcdel="${esc(l.id)}">Delete Company</button></div></div></div>`;
}
function kcAddHtml(l) {
  const c = kcCo(l.company);
  return kcTypes(c.units).map(([t, v]) => {
    const g = c.units.filter(u => u.type === t);
    return g.length ? kcSwatch(t, v) + g.map(u => { const has = l.units.includes(u.id); return kcRow(c.id, u, "data-kcbase", kcOpenAdd.has(u.id), `<button class="add" data-kcadd="${esc(u.id)}"${has ? ` disabled title="Already in this Company"` : ` title="Add to Company"`} aria-label="Add ${esc(u.name)}">${has ? "✓" : "+"}</button>`); }).join("") : "";
  }).join("") + `<p class="hint dz-pickhint">Each unit comes once in a Company. A tick means it is already in yours.</p>`;
}
function kcSummaryHtml(l) {
  const c = kcCo(l.company), us = kcUnits(l), ch = us.find(u => u.champ);
  return `<p class="dz-note">${esc(c.name)} · ${esc(c.faction)} · ${us.length} / ${c.units.length} units · ${esc(kcStatus(l).txt)}</p>
    ${us.length ? `<div class="ff-wpwrap"><table class="dz-wp kh-tbl"><thead><tr><th>Unit</th>${KC_STATS.map(s => `<th>${s[1]}</th>`).join("")}</tr></thead><tbody>${us.map(u => `<tr><td style="white-space:normal">${esc(u.name)}</td>${KC_STATS.map(([k]) => `<td>${esc(u[k])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : ""}
    ${ch ? `<div class="side-sec"><h3>Champion Rule</h3><p><b>${esc(ch.champ.n)}:</b> ${esc(ch.champ.t)}</p></div>` : ""}
    <div class="side-sec"><h3>Faction Orders</h3>${kcOrders(c)}</div>
    <div class="side-sec"><h3>Rules and lore</h3><div class="kc-acts"><button class="tbtn" data-openrules="getting started">📖 Rules</button> <button class="tbtn" data-openrules="special rules">📖 Special Rules</button> ${c.wiki ? `<a class="tbtn" href="pannithor.html#${encodeURIComponent(c.wiki)}">📚 ${esc(c.name)}</a>` : ""}</div></div>`;
}
function kcBarHtml(l) {
  const n = l.units.length, m = kcCo(l.company).units.length, st = kcStatus(l);
  return `<div class="pts"><div class="ptsline"><span>${n} / ${m} units</span><span class="left">${esc(kcCo(l.company).faction)}</span></div>
    <div class="meter"><i style="width:${m ? n / m * 100 : 0}%"></i></div></div>
    <div class="status ${st.cls}"><span class="dot"></span>${esc(st.txt)}</div>`;
}
function renderKC() {
  const n = kcNav, l = kcCurList();
  if (l) l.units = l.units.filter((x, i, a) => kcUnit(l.company, x) && a.indexOf(x) === i);
  document.documentElement.style.setProperty("--fac", l || n.co ? kcCo(l ? l.company : n.co).color : "#e0a63a");
  $("#app").classList.toggle("dz-nolist", !l);
  if (!l) tab = "list";
  $("#listName").disabled = !l;
  $("#listName").value = l ? l.name : "";
  $("#tabs [data-t=\"list\"]").innerHTML = l ? `Units<small>${l.units.length} / ${kcCo(l.company).units.length}</small>` : "Units";
  $("#bar").innerHTML = l ? kcBarHtml(l) : "";
  $("#colAdd").innerHTML = l ? `<div class="panel picker"><div class="ph"><h2>Add Units</h2></div><div class="dz-body">${kcAddHtml(l)}</div></div>` : "";
  $("#colInfo").innerHTML = l ? `<div class="panel"><div class="ph"><h2>Summary</h2></div><div class="dz-body">${kcSummaryHtml(l)}</div></div>` : "";
  $("#colList").innerHTML = l ? kcListPage(l) : `<div class="dz-wrap">${n.screen === "company" ? kcCoPage(n.co) : kcHome()}</div>`;
  document.querySelectorAll(".col[data-tab]").forEach(c => c.classList.toggle("on", c.dataset.tab === tab));
  document.querySelectorAll("#tabs button[data-t]").forEach(b => b.classList.toggle("on", b.dataset.t === tab));
}
function kcTouch(l) { l.updated = Date.now(); kcSaveLists(); renderKC(); }
function kcCreate(id) {
  const c = kcCo(id), l = {id: uidGen(), name: `${c.name}'${/s$/.test(c.name) ? "" : "s"} Company`, company: id, units: c.units.map(u => u.id), updated: Date.now()};
  kcLists.unshift(l); kcSaveLists(); kcOpenUnits.clear(); kcOpenAdd.clear();
  return l;
}
function kcNewDialog() {
  const cs = KC_ALL.filter(kcReady).map(c => `<button class="facbtn" style="--c:${c.color}" data-f="${esc(c.id)}"><b>${esc(c.name)}</b><small>${esc(c.faction)} · ${c.units.length} units</small></button>`).join("");
  return modal("New Company", `<div class="dz-wrap"><h3 class="dz-h3">Choose a Champion</h3><div class="facgrid">${cs}</div><p class="hint">The Company starts with all its units. The other Champions open when their cards are added.</p></div>`, o => {
    o.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { const l = kcCreate(b.dataset.f); o.remove(); kcGo(kcListNav(l)); });
  });
}
function kcOpenLists() {
  const rows = kcLists.map(l => `<div class="lrow"><div class="nm" data-open="${esc(l.id)}"><b>${esc(l.name)}</b><small>${esc(kcCo(l.company).faction)} · ${l.units.length} / ${kcCo(l.company).units.length} units</small></div></div>`).join("");
  return modal("My Companies", `<button class="tbtn primary" data-new style="margin-bottom:12px">+ New Company</button>${rows || `<p class="hint">No saved Companies yet.</p>`}<p class="hint">Companies are saved in this browser automatically.</p>`, o => {
    o.querySelector("[data-new]").onclick = () => { o.remove(); kcNewDialog(); };
    o.querySelectorAll("[data-open]").forEach(b => b.onclick = () => { const l = kcFind(b.dataset.open); o.remove(); if (l) kcGo(kcListNav(l)); });
  });
}
function kcShareText(l) {
  const c = kcCo(l.company);
  return [`${l.name} (${c.faction}, Kings of War: Champions)`].concat(kcUnits(l).map(u => `- ${u.type}: ${u.name}`), `Faction Orders: ${c.orders.map(o => o.n).join(", ")}`).join("\n");
}
function kcHeaderExport() { const l = kcCurList(); if (l) dzExport(l); else toast("Open a Company, then press Export"); }
function kcHeaderShare() {
  const l = kcCurList();
  if (!l) { toast("Open a Company, then press Share"); return; }
  navigator.clipboard.writeText(kcShareText(l)).then(() => toast("Company text copied"), () => toast("Could not copy the Company"));
}
function kcPrintHtml(l) {
  const c = kcCo(l.company), us = kcUnits(l), line = (n, t) => `<div class="ex"><b>${esc(n)}:</b> ${esc(t)}</div>`;
  const body = kcTypes(us).map(([t]) => {
    const g = us.filter(u => u.type === t);
    return g.length ? `<h2>${esc(t)}</h2>${g.map(u => `<div class="pu"><div class="t"><b>${esc(u.name)}</b><span>Base ${esc(u.base)} mm</span></div><table><tr>${KC_STATS.map(s => `<th>${s[1]}</th>`).join("")}</tr><tr>${KC_STATS.map(([k]) => `<td>${esc(u[k])}</td>`).join("")}</tr></table>${u.champ ? line(u.champ.n, u.champ.t) : ""}${(u.ranged || []).map(w => line(`${w.n}, ${w.r}`, w.k.map(k => `${k}. ${kcRuleText(k)}`).join(" "))).join("")}${u.rules.map(r => line(r, kcRuleText(r))).join("")}</div>`).join("")}` : "";
  }).join("") + (c.orders.length ? `<h2>Faction Orders</h2><div class="pu">${c.orders.map(o => line(o.n, o.t)).join("")}</div>` : "");
  return khPrintShell(l.name, `${c.faction} · ${verName("kc")}`, `${us.length} units`, body, "Kings of War: Champions Company Builder");
}
function kcHeaderPrint() {
  const l = kcCurList();
  if (!l) { toast("Open a Company, then press Print"); return; }
  const w = window.open("", "_blank");
  if (!w) { toast("Allow pop-ups to print the Company"); return; }
  w.document.write(kcPrintHtml(l));
  w.document.close();
  setTimeout(() => { w.focus(); w.print(); }, 300);
}
function kcClick(e) {
  const hit = k => e.target.closest(`[${k}]`), l = kcCurList();
  let x;
  if (hit("data-openrules")) return;
  if ((x = hit("data-kccard"))) return kcShowCard(...x.dataset.kccard.split("|"));
  if (hit("data-kcnewdlg")) return kcNewDialog();
  if ((x = hit("data-kcco"))) return kcGo(kcCoNav(x.dataset.kcco));
  if (hit("data-kcback")) return kcGo(kcHomeNav());
  if ((x = hit("data-kcnew"))) return kcGo(kcListNav(kcCreate(x.dataset.kcnew)));
  if ((x = hit("data-kclist"))) { const f = kcFind(x.dataset.kclist); if (f) return kcGo(kcListNav(f)); }
  if ((x = hit("data-kcadd"))) {
    e.preventDefault();
    const u = l && kcUnit(l.company, x.dataset.kcadd);
    if (!u || l.units.includes(u.id)) return;
    l.units.push(u.id); kcTouch(l); toast(`${u.name} added`);
    return;
  }
  if ((x = hit("data-kcdup"))) { e.preventDefault(); dupNo(x.dataset.kcdup, KC_ONE); return; }
  if ((x = hit("data-kcrm"))) { e.preventDefault(); if (l) { l.units = l.units.filter(q => q !== x.dataset.kcrm); kcTouch(l); } return; }
  if (hit("data-kcgoadd")) { tab = "add"; renderKC(); window.scrollTo(0, 0); return; }
  if ((x = hit("data-kcdel"))) {
    if (!confirm("Delete this Company?")) return;
    kcLists = kcLists.filter(q => q.id !== x.dataset.kcdel); kcSaveLists();
    return kcGo(kcHomeNav());
  }
}
document.querySelector("main").addEventListener("toggle", e => {
  const d = e.target;
  if (!d.matches) return;
  if (d.matches("details[data-kcunit]")) kcOpenUnits[d.open ? "add" : "delete"](d.dataset.kcunit);
  else if (d.matches("details[data-kcbase]")) kcOpenAdd[d.open ? "add" : "delete"](d.dataset.kcbase);
}, true);
