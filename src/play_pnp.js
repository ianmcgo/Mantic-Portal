const PNP = {g: null, cur: null, skip: false, mode: null, tl: 0, names: ["Player 1", "Player 2"], want: false};
try { PNP.skip = localStorage.getItem("mantic_pnp_skip") === "1"; PNP.want = localStorage.getItem("mantic_pnp_on") === "1"; PNP.tl = +localStorage.getItem("mantic_pnp_time") || 0; const n = JSON.parse(localStorage.getItem("mantic_pnp_names")); if (Array.isArray(n) && n.length === 2) PNP.names = n.map(String); } catch (e) {}
const PC_TIMES = [[0, "No limit"], [30, "30 seconds"], [60, "1 minute"], [120, "2 minutes"], [180, "3 minutes"], [300, "5 minutes"], [600, "10 minutes"], [900, "15 minutes"], [1800, "30 minutes"], [3600, "1 hour"], [7200, "2 hours"], [21600, "6 hours"], [43200, "12 hours"], [86400, "1 day"]];
const pcName1 = (t, i) => String(t || "").replace(/[^\p{L}\p{N} .'-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 14) || `Player ${i + 1}`;
function pcPnpNew(S) {
  if (!S || !pcPnpWant(S)) return null;
  const n = PNP.names.map(pcName1);
  if (n[0] === n[1]) n[1] += " 2";
  return {n, seat: -1, tl: PC_TIMES.some(q => q[0] === PNP.tl) ? PNP.tl : 0, ck: null, tk: null};
}
function pcPnpWant(S) { return S.pnp == null ? PNP.want : !!S.pnp; }
const pcP = g => !!(g && g.pnp);
const pcMe = g => pcP(g) ? g.pnp.seat === 1 ? 1 : 0 : 0;
const pcMe0 = g => pcNetG(g) ? 0 : pcMe(g);
const pcPN = (g, s) => pcP(g) ? g.pnp.n[s] : s ? "The AI" : "You";
const pcFoeN = g => pcPN(g, 1 - pcMe(g));

const PC_V1 = {have: "has", are: "is", do: "does", go: "goes", pass: "passes", "re-roll": "re-rolls"};
const PC_V2 = "win surrender place take hold score roll deploy choose play attack pick defend lose add control spend reach leave keep use start draw answer buy act need send fight capture stand look move drop rout redeploy concede clear guard activate declare aim switch destroy want remove put build hide bring discard gain call set finish shoot race board sail open support turn redraw charge give lead get repair steal throw".split(" ");
const pcConj = v => PC_V1[v] || (PC_V2.includes(v) ? v + (/(s|x|sh|ch)$/.test(v) ? "es" : "s") : v);
const PC_GRP = "(?=(?:Command|Recon|Turn|turn|set-up|unit|marker|opponent|Strike|group|army|Warband|fleet|Fireteam|team|deployment|zone|Mercenaries|Nexus|Crew|crew|side|units|models|Warship|Fort|list|cards|Rush|Overlord)\\b)";
const PC_AIG = new RegExp("\\b(?:[Tt]he )?AI " + PC_GRP, "g");
function pcAIto(t, n) {
  return t.replace(/\b[Tt]he AI(?:'|’|&#39;)s\b|\bAI(?:'|’|&#39;)s\b/g, n + "'s").replace(/\b[Tt]he AI opponent(?:'|’|&#39;)s\b|\bAI opponent(?:'|’|&#39;)s\b/g, n + "'s").replace(PC_AIG, n + "'s ").replace(/\b[Tt]he AI\b(?! skill)|\bAI\b(?! skill)/g, n);
}
function pcNar(g, t) {
  if (!pcP(g) || t == null || typeof t !== "string") return t;
  const a = g.pnp.n[0], b = g.pnp.n[1];
  return pcAIto(t, b)
    .replace(/\b[Yy]ou(?:'|’)re\b/g, a + " is").replace(/\b[Yy]ou(?:'|’)ve\b/g, a + " has")
    .replace(/\b[Dd]o you\b/g, "Does " + a).replace(/\b[Yy]ours\b/g, a + "'s")
    .replace(/\b[Yy]our\b/g, a + "'s").replace(/\b[Yy]ou (re-roll|[a-z]+)\b/g, (m, v) => `${a} ${pcConj(v)}`).replace(/\b[Yy]ou\b/g, a);
}
function pcPr(g, t) { return pcP(g) && typeof t === "string" ? pcAIto(t, pcFoeN(g)) : t; }
function pcLeg(g, t) {
  if (!pcP(g) || typeof t !== "string") return t;
  const a = g.pnp.n[0];
  return pcAIto(t, g.pnp.n[1]).replace(/\b(Blue(?: ring| end)?) is you(rs?)?\b/g, (m, x, r) => `${x} is ${a}${r ? "'s" : ""}`);
}
function pcWinT(g, w, other) { return pcP(g) ? `${esc(g.pnp.n[w])} wins!` : w ? other || "The AI wins" : "You win!"; }
function pcLoser(g) { return pcP(g) ? pcMe(g) : 0; }
function pcQuitT(g) { return pcP(g) ? `${g.pnp.n[pcMe(g)]} surrenders. ${g.pnp.n[1 - pcMe(g)]} wins.` : null; }

function pcPnpOn(g, el, X) {
  if (!g && !el) pcNetLeave();
  if (X) pcNetAsk(X);
  PNP.g = pcP(g) ? g : null;
  if (!PNP.g) { pcCoverOff(); if (el) { el.removeAttribute("data-seat"); el.style.removeProperty("--seatn"); } return; }
  if (el) { el.dataset.seat = pcMe(g); el.style.setProperty("--seatn", JSON.stringify(g.pnp.n[pcMe(g)])); }
  if (g.pnp.tl) queueMicrotask(pcClockDraw);
}
function pcAuto(X, now, up) {
  const g = X.g;
  if (!pcP(g)) return;
  const n = X.busy ? null : now();
  if (!n) { pcClockStop(g); return; }
  pcSeat(g, n.s, {...n, up});
}
function pcCoverOff() { const e = document.getElementById("pcPass"); if (e) e.remove(); PNP.cur = null; clearInterval(PNP.tick); PNP.tick = 0; PNP.up = null; }
function pcClockOf(g) { const c = pcP(g) && g.pnp.ck; return !c ? null : c.turn ? g.pnp.tk : c; }
function pcClockLeft(g) { const c = pcClockOf(g); return c ? c.left - (c.at ? Date.now() - c.at : 0) : 0; }
function pcClockSet(g, s, o, wait) {
  const P = g.pnp;
  PNP.up = null; PNP.armed = null;
  if (!P.tl) return;
  pcClockStop(g);
  const ms = P.tl * 1000;
  if (o.key != null) { const k = `${s}|${o.key}`; if (!P.tk || P.tk.key !== k) P.tk = {key: k, s, left: ms, at: 0, n: 0}; P.ck = {turn: 1}; }
  else if (o.act && P.tk && P.tk.s === s) P.ck = {turn: 1};
  else { const k = o.ask ? `${s}|${o.ask}` : null; if (!k || !P.ck || P.ck.key !== k) P.ck = {key: k, s, left: ms, at: 0, n: 0}; }
  PNP.up = o.up || null; PNP.armed = g;
  if (!wait) pcClockGo();
}
function pcClockGo() {
  const g = PNP.armed, c = pcClockOf(g);
  if (!c || c.at || document.querySelector("#pcPass button")) return;
  if (pcNetG(g) && c.s === g.pnp.seat && !NET.up) return;
  c.at = Date.now();
  if (PNP.save) PNP.save();
  if (!PNP.tick) PNP.tick = setInterval(pcClockTick, 250);
  pcClockDraw();
}
function pcClockStop(g) {
  if (!pcP(g) || !g.pnp.tl) return;
  const c = pcClockOf(g);
  if (c && c.at) { c.left = Math.max(0, c.left - (Date.now() - c.at)); c.at = 0; }
  if (PNP.armed === g) { PNP.armed = null; PNP.up = null; }
}
function pcClockTick() {
  const g = PNP.armed;
  let c = pcClockOf(g);
  if (!c || !c.at) return;
  pcClockDraw();
  if (pcClockLeft(g) > 0 || !PNP.up || (pcNetG(g) && !pcNetMayUp(c))) return;
  if (pcNetG(g)) { pcNetTake(); if (PNP.armed !== g || !PNP.up) return; c = pcClockOf(g); }
  const up = PNP.up, n = c.n++;
  PNP.armed = null; PNP.up = null;
  c.left = 0; c.at = 0;
  const e = document.getElementById("pcPass"); if (e) e.remove();
  if (!n) toast(`Time is up for ${g.pnp.n[c.s]}.`);
  if (pcNetG(g)) pcNetUp(up, n); else up(n);
}
function pcClockTxt(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, p = x => String(x).padStart(2, "0");
  return h ? `${h}:${p(m)}:${p(s % 60)}` : `${m}:${p(s % 60)}`;
}
function pcClockDraw() {
  const g = PNP.g, c = pcClockOf(g), bar = document.querySelector(".sk.open .sk-tbar");
  if (!bar) return;
  let e = bar.querySelector(".pc-clock");
  if (!c || !g.pnp.tl || g.phase === "over") { if (e) e.remove(); return; }
  if (!e) { e = document.createElement("span"); const m = bar.querySelector(".sk-tsp"); if (m) m.after(e); else bar.appendChild(e); }
  const L = pcClockLeft(g);
  e.className = `pc-clock s${c.s}${L <= 10000 ? " low" : ""}${c.at ? "" : " off"}`;
  e.title = `Time left for ${g.pnp.n[c.s]}`;
  const x = `⏱ ${pcClockTxt(L)}`;
  if (e.textContent !== x) e.textContent = x;
}
function pcSeat(g, s, o) {
  if (!pcP(g)) return false;
  o = o || {};
  if (pcNetG(g)) { NET.s = s; PNP.cur = g; pcClockSet(g, s, o); return false; }
  const same = g.pnp.seat === s && (PNP.cur === g || !o.hide), skip = PNP.skip && !o.hide;
  g.pnp.seat = s;
  PNP.cur = g;
  pcClockSet(g, s, o, !same && !skip);
  if (same) return false;
  const old = document.getElementById("pcPass");
  if (old) old.remove();
  const e = document.createElement("div");
  e.id = "pcPass";
  e.className = `pc-pass s${s}${o.hide ? " hide" : ""}${skip ? " flash" : ""}`;
  e.innerHTML = skip ? `<div class="pc-pb"><small>${esc(o.why || "Your turn")}</small><b>${esc(g.pnp.n[s])}</b></div>` :
    `<div class="pc-pb" role="dialog" aria-modal="true" aria-label="Pass the device"><small>Pass the device to</small><b>${esc(g.pnp.n[s])}</b><p>${esc(o.why || "It is your turn.")}</p><button class="tbtn primary" data-pcpass="go">I am ${esc(g.pnp.n[s])}</button>${o.hide ? `<p class="pc-ps">${esc(o.hide === 1 ? "The other player should not see this screen." : o.hide)}</p>` : `<label><input type="checkbox" data-pcpass="skip"> Do not stop here again, just show whose go it is</label>`}</div>`;
  document.body.appendChild(e);
  if (skip) setTimeout(() => e.remove(), 1500);
  else { const b = e.querySelector("button"); if (b) b.focus({preventScroll: true}); }
  return true;
}
document.addEventListener("click", ev => {
  const b = ev.target.closest && ev.target.closest("[data-pcpass]"), m = ev.target.closest && ev.target.closest("[data-pcmode]");
  if (b && b.dataset.pcpass === "go") {
    const c = document.querySelector("#pcPass input");
    if (c && c.checked) pcSkipSet(true);
    const e = document.getElementById("pcPass"); if (e) e.remove();
    pcClockGo();
    return;
  }
  if (m && PNP.mode) {
    const net = m.dataset.pcmode === "net";
    PNP.want = m.dataset.pcmode !== "ai";
    if (PNP.mode.k) { NET.want = net; netLS("mantic_net_on", net ? "1" : "0"); if (!net && NET.pc) pcNetLeave(); }
    PNP.mode.S.pnp = PNP.want;
    try { localStorage.setItem("mantic_pnp_on", PNP.want ? "1" : "0"); } catch (e) {}
    PNP.mode.render();
  }
});
document.addEventListener("change", ev => {
  const d = ev.target.dataset;
  if (!d) return;
  if (d.pcskip != null) { pcSkipSet(!ev.target.checked); return; }
  if (d.pctime != null) { PNP.tl = +ev.target.value || 0; try { localStorage.setItem("mantic_pnp_time", String(PNP.tl)); } catch (e) {} return; }
  if (d.pcname == null) return;
  PNP.names[+d.pcname] = ev.target.value = pcName1(ev.target.value, +d.pcname);
  try { localStorage.setItem("mantic_pnp_names", JSON.stringify(PNP.names)); } catch (e) {}
  if (PNP.mode) PNP.mode.render();
});
function pcSkipSet(v) { PNP.skip = !!v; try { localStorage.setItem("mantic_pnp_skip", v ? "1" : "0"); } catch (e) {} }
function pcSkipRow(g) { return pcP(g) && !pcNetG(g) ? `<label class="sk-mck"><input type="checkbox" data-pcskip="1" ${PNP.skip ? "" : "checked"}><span>Pass screens<small>Off: no stop between players, except to hide cards</small></span></label>` : ""; }
function pcSetG(S, k) { return pcPnpWant(S) && pcNetWant(k) ? {pnp: {n: [netMy(), NET.up ? netFoe() : "Player 2"], seat: 0}} : pcPnpWant(S) ? {pnp: pcPnpNew(S)} : {pnp: null}; }
function pcModeAi(S) { PNP.want = false; S.pnp = false; NET.want = false; netLS("mantic_net_on", "0"); try { localStorage.setItem("mantic_pnp_on", "0"); } catch (e) {} }
function pcMode(S, render, note, k, bare) {
  PNP.mode = {S, render, k};
  const any = pcPnpWant(S), net = any && pcNetWant(k), on = any && !net, b = (k, t, d, a) => `<button type="button" role="radio" aria-checked="${a}" class="pc-mb${a ? " on" : ""}" data-pcmode="${k}"><b>${t}</b><small>${d}</small></button>`;
  return `<div class="pc-mode${k ? " n3" : ""}${net ? pcNetCls(k) : ""}" role="radiogroup" aria-label="How do you want to play?"><h3>How do you want to play?</h3>${b("ai", "🤖 Against the AI", "You take one side, the AI takes the other", !any)}${b("pnp", "👥 Pass and play", "Two players share this device", on)}${k ? b("net", "🌐 Online", "Two players, each on their own device", net) : ""}</div>${net && !bare ? pcNetModeHtml(k) : ""}${on && !bare ? `<div class="pc-names">${[0, 1].map(i => `<label class="s${i}">${i ? "Red" : "Blue"} player<input type="text" maxlength="14" data-pcname="${i}" value="${esc(PNP.names[i])}" autocomplete="off"></label>`).join("")}<label class="t">Time for each go<select data-pctime="1">${PC_TIMES.map(([v, t]) => `<option value="${v}" ${PNP.tl === v ? "selected" : ""}>${t}</option>`).join("")}</select></label><p>A player who runs out of time passes that activation or Turn. A choice they had to make is made for them.</p>${note ? `<p>${esc(note)}</p>` : ""}</div>` : ""}`;
}
function pcOwnT(g, s) { return pcP(g) ? g.pnp.n[s] : s ? "AI" : "Yours"; }
