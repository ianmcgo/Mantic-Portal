const PLAY_GAMES = ["ew", "ar", "kh", "k4", "hf", "vg", "dz", "aw", "ss", "ds", "db", "ff"];
const ghTool = ([icon, name, text, go]) => {
  const inner = `<i aria-hidden="true">${icon}</i><span><b>${esc(name)}</b><small>${esc(text)}</small></span>`;
  return go.startsWith("href:") ? `<a class="gh-tool" href="${esc(go.slice(5))}">${inner}</a>` : go.startsWith("rules:") ? `<button class="gh-tool" data-openrules="${esc(go.slice(6))}">${inner}</button>` : go.startsWith("data-") ? `<button class="gh-tool" ${go}>${inner}</button>` : `<button class="gh-tool" data-ghgo="${go}">${inner}</button>`;
};
const ghSec = (title, html, cls) => `<section class="gh-sec${cls ? " " + cls : ""}"><h3>${esc(title)}</h3>${html}</section>`;
function gameHome(o) {
  const g = GAMES[game], wl = g.wiki || ["wiki.html", "Warpath Wiki"];
  const tools = [];
  if (PLAY_GAMES.includes(game)) tools.push(["⚔", "Play", "Against the AI, pass and play, or online", "play"]);
  tools.push(["📖", "Rules", "Read and search the rules", "rules"]);
  if (g.dice !== false) tools.push(["🎲", "Dice", "Roll for this game", "dice"]);
  tools.push(...(o.tools || []));
  if (g.wiki !== false) tools.push(["📚", wl[1], "Lore, factions and units", "href:" + (o.wiki || wl[0])]);
  return `<div class="gh">
    <header class="gh-hero${o.logo ? " logo" : ""}"><div class="gh-intro"><h2>${esc(g.name)} <small>${esc(verTag(game))}</small></h2><p>${esc(o.intro)}</p><div class="dz-actions">${o.start}</div></div>${o.img ? `<img src="${esc(o.img)}" alt="${esc(o.alt || "")}"${o.pos ? ` style="object-position:${o.pos}"` : ""} onerror="this.remove()">` : ""}</header>
    ${ghSec("Play and look up", `<div class="gh-tools">${tools.map(ghTool).join("")}</div>`)}
    <div class="gh-body">
      <div class="gh-side">${ghSec(o.mine[0], o.mine[1], "gh-mine")}${o.note ? `<p class="k4-soon gh-note">${o.note}</p>` : ""}</div>
      <div class="gh-main">${o.main.map(s => ghSec(...s)).join("")}</div>
    </div></div>`;
}
const GH_GO = {
  dz: () => dzGo(dzHomeNav()), ff: () => ffGo(ffHomeNav()), hf: () => hfGo(hfHomeNav()), ar: () => arGo(arHomeNav()), kh: () => khGo(khHomeNav()), k4: () => k4Go(k4HomeNav()),
  kc: () => kcGo(kcHomeNav()), vg: () => vgGo(vgHomeNav()), db: () => dbGo(dbHomeNav()), ss: () => ssGo(ssHomeNav()), ds: () => dsGo(dsHomeNav()), aw: () => awGo({screen: "home"}),
  ew: () => { ewHome = true; render(); window.scrollTo(0, 0); }
};
let ewHome = false;
function ewOpen(l) { cur = l; ewHome = false; activeCompany = 0; openCards.clear(); save(); render(); window.scrollTo(0, 0); }
function ewNew(fid) { const l = newList(fid); lists.unshift(l); ewOpen(l); }
function ewHomeHtml() {
  const mine = lists.length ? `<div class="dz-grid">${lists.map(l => `<button class="dz-card dz-fac" style="--c:${FAC_COLORS[l.faction]}" data-ewlist="${esc(l.id)}"><b>${esc(l.name)}</b><span>${esc(FAC[l.faction] ? FAC[l.faction].n : "?")}</span><span>${listPts(l)} / ${l.limit} pts</span></button>`).join("")}</div>` : `<p class="dz-note">No saved lists yet.</p>`;
  return gameHome({
    img: "images/firefight/ff-art-tunnel-runner.webp", alt: "Tunnel Runners break through the enemy line", pos: "50% 45%",
    intro: "Whole companies of infantry, walkers and tanks fight over the Warpath galaxy. Choose a faction to build a list.",
    start: `<button class="dz-btn primary" data-ghgo="ewnew">New list</button>`,
    tools: [["🗺", "Scenarios", "Missions and deployment", "rules:scenarios"]],
    mine: ["My lists", mine],
    main: [["Factions", `<div class="dz-grid">${DATA.factions.map(f => `<button class="dz-card dz-fac" style="--c:${FAC_COLORS[f.id]}" data-ewfac="${esc(f.id)}"><b>${esc(f.n)}</b><span>${f.units.length} units · Nerve ${esc(f.nerve)}</span></button>`).join("")}</div>`]]
  });
}
function renderEWHome() {
  tab = "list";
  document.documentElement.style.setProperty("--fac", "#e0a63a");
  $("#app").classList.add("dz-nolist");
  $("#listName").disabled = true;
  $("#listName").value = "";
  $("#bar").innerHTML = "";
  $("#colAdd").innerHTML = "";
  $("#colInfo").innerHTML = "";
  $("#colList").innerHTML = `<div class="dz-wrap">${ewHomeHtml()}</div>`;
  $("#tabs [data-t=\"list\"]").innerHTML = "Units";
  document.querySelectorAll(".col[data-tab]").forEach(c => c.classList.toggle("on", c.dataset.tab === tab));
  document.querySelectorAll("#tabs button[data-t]").forEach(b => b.classList.toggle("on", b.dataset.t === tab));
}
document.querySelector("main").addEventListener("click", e => {
  const b = e.target.closest("[data-ghgo],[data-ewlist],[data-ewfac]");
  if (!b) return;
  if (b.dataset.ewfac) return ewNew(b.dataset.ewfac);
  if (b.dataset.ewlist) { const l = lists.find(x => x.id === b.dataset.ewlist); if (l) ewOpen(l); return; }
  const k = b.dataset.ghgo;
  if (k === "ewnew") factionPicker(ewNew, "New list");
  else $(k === "play" ? "#btnSkirm" : k === "dice" ? "#btnDice" : "#btnRules").click();
});
$("#btnHome").onclick = () => GH_GO[game]();
