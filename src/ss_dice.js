const SSD_LS = "ewp_ss_dice_v1";
const SSD_MENU = [["shoot", "Shoot", "Attack against Defence"], ["assault", "Close Assault", "Attack against Defence"], ["hack", "Terminal", "Tech against the Firewall"], ["scen", "Destroy scenery", "Crates, doors and the rest"], ["loot", "Search", "One die for Loot"], ["heal", "Injuries", "After a campaign mission"], ["any", "Any dice", "Your own pool"]];
let ssd = {at: {m: "", n: 3, inj: false, out: false, x: 0, rr: false}, df: {m: "", n: 2, inj: false, cov: false, beh: false, out: false, dark: false, x: 0, hl: 2}, hk: {n: 2, f: 1, need: 1, lock: true}, sc: {k: 2, n: 4}, hl: {n: 3}, an: {a: 3, d: 2}, res: null, last: null};
try { const sv = JSON.parse(store(true, SSD_LS) || "null"); if (sv) Object.keys(ssd).forEach(k => { if (sv[k]) Object.assign(ssd[k] || {}, sv[k]); }); } catch (e) {}
const ssdSave = () => store(false, SSD_LS, JSON.stringify(Object.assign({}, ssd, {res: null, last: null})));
const ssdGet = key => key.split(".").reduce((o, k) => o[k], ssd);
function ssdPut(key, v) { const [a, b] = key.split("."); ssd[a][b] = v; }
const ssdStep = (key, lo, hi, lab, fmt) => `<div class="drow"><span class="hint">${lab}</span><span class="stepper"><button data-ssdstep="${key}" data-d="-1" data-lo="${lo}" data-hi="${hi}" aria-label="${esc(lab)} down">−</button><b style="min-width:30px;text-align:center">${fmt ? fmt(ssdGet(key)) : ssdGet(key)}</b><button data-ssdstep="${key}" data-d="1" data-lo="${lo}" data-hi="${hi}" aria-label="${esc(lab)} up">+</button></span></div>`;
const ssdChk = (key, lab) => `<label class="ct ar-ck"><input type="checkbox" data-ssdchk="${key}" ${ssdGet(key) ? "checked" : ""}> <span>${lab}</span></label>`;
const ssdRead = (ch, t) => `<p class="hint" style="margin:8px 0 0"><a href="#" data-openrules="${ch}">Read the ${t} rules</a></p>`;
function ssdSel(k, lab, ok) {
  const cur = ssd[k].m;
  return `<div class="drow"><span class="hint">${lab}</span><select data-ssdmodel="${k}" aria-label="${lab}"><option value="">Set the numbers myself</option>${Object.entries(SS_KINDS).map(([t, [n]]) => { const g = SS.units.filter(u => u.t === t && u.s && ok(u)); return g.length ? `<optgroup label="${n}">${g.map(u => `<option value="${u.id}" ${u.id === cur ? "selected" : ""}>${esc(u.n)}</option>`).join("")}</optgroup>` : ""; }).join("")}</select></div>`;
}
const ssdAtk = mel => Math.max(1, ssd.at.n + ssd.at.x - (ssd.at.inj ? 1 : 0) - (mel && ssd.at.out ? 1 : 0) - (ssd.df.dark ? 1 : 0));
const ssdDef = mel => Math.max(1, ssd.df.n + ssd.df.x - (ssd.df.inj ? 1 : 0) - (ssd.df.beh ? 1 : 0) + (!mel && ssd.df.cov ? 1 : 0) - (mel && ssd.df.out ? 1 : 0));
function ssdPanel(v) {
  if (v === "shoot" || v === "assault") {
    const mel = v === "assault", a = ssdAtk(mel), d2 = ssdDef(mel);
    return `<h3 class="hfd-h">Attacker</h3>${ssdSel("at", "Model", u => u.s[mel ? 2 : 1])}${ssdStep("at.n", 1, 10, mel ? "Assault" : "Shoot")}<div class="ar-cks">${ssdChk("at.inj", "Injured <b>−1 die</b>")}${mel ? ssdChk("at.out", "Outnumbered <b>−1 die</b>") : ""}${ssdChk("df.dark", "Target in the dark <b>−1 die</b>")}</div>${ssdStep("at.x", -3, 6, "Other dice", arSg)}
      <h3 class="hfd-h">Defender</h3>${ssdSel("df", "Model", () => true)}${ssdStep("df.n", 1, 10, "Defence")}<div class="ar-cks">${ssdChk("df.inj", "Injured <b>−1 die</b>")}${ssdChk("df.beh", "Attacked from behind <b>−1 die</b>")}${mel ? ssdChk("df.out", "Outnumbered <b>−1 die</b>") : ssdChk("df.cov", "In cover <b>+1 die</b>")}</div>${ssdStep("df.x", -3, 6, "Other dice", arSg)}
      <p class="hint hfd-sum"><i class="s1">Attack</i><span><b>${arPl(a, "die", "dice")}</b></span><i class="s0">Defence</i><span><b>${arPl(d2, "die", "dice")}</b></span></p>
      <button class="rollbtn wide" data-ssdroll="${v}">Roll ${a} against ${d2}</button>${ssdRead("fighting", "Fighting")}`;
  }
  if (v === "hack") return `${ssdStep("hk.n", 1, 8, "Tech")}${ssdStep("hk.f", 0, 6, "Firewall Strength")}<div class="ar-cks">${ssdChk("hk.lock", "Unlocking a door")}</div>${ssdStep("hk.need", 1, 5, ssd.hk.lock ? "Lock strength" : "Complexity")}<button class="rollbtn wide" data-ssdroll="hack">Roll ${ssd.hk.n} against ${ssd.hk.f}</button>${ssdRead("the base", "Terminals")}`;
  if (v === "scen") return `${ssdStep("sc.n", 1, 10, "Attack dice")}<div class="drow"><span class="hint">Scenery</span>${[[2, "Crate"], [5, "Door"], [3, "Other"]].map(([n, t]) => `<button class="qn ${ssd.sc.k === n ? "on" : ""}" data-ssdset="sc.k" data-v="${n}">${t}</button>`).join("")}</div><button class="rollbtn wide" data-ssdroll="scen">Roll ${ssd.sc.n} against ${ssd.sc.k}</button>${ssdRead("the base", "Destroying scenery")}`;
  if (v === "loot") return `<p class="hint">A critical finds 2 cards, a big or small success 1, a blank nothing.</p><button class="rollbtn wide" data-ssdroll="loot">Search</button>${ssdRead("the base", "Searching")}`;
  if (v === "heal") return `${ssdStep("hl.n", 1, 8, "Damage counters")}<p class="hint">Any shield removes a counter. A blank leaves it for the next mission.</p><button class="rollbtn wide" data-ssdroll="heal">Roll ${arPl(ssd.hl.n, "defence die", "defence dice")}</button>${ssdRead("campaigns", "Injuries")}`;
  return `${ssdStep("an.a", 0, 12, "Attack dice")}${ssdStep("an.d", 0, 12, "Defence dice")}<button class="rollbtn wide" data-ssdroll="any" ${ssd.an.a + ssd.an.d ? "" : "disabled"}>Roll</button>`;
}
function renderSsDice() {
  const v = SSD_MENU.some(x => x[0] === dview) ? dview : "menu";
  dview = v;
  const icon = k => ({shoot: ssSym("ssA", 3), assault: ssSym("ssA", 2), hack: `<img class="ss-mi" src="images/starsaga/play/term.webp" alt="">`, scen: `<img class="ss-mi" src="images/starsaga/play/crate.webp" alt="">`, loot: `<img class="ss-mi" src="images/starsaga/play/cabinet.webp" alt="">`, heal: `<img class="ss-mi" src="images/starsaga/gear/medipack.webp" alt="">`, any: ssSym("ssD", 3)}[k]);
  let h = "";
  if (v === "menu") h += `<div class="dsec"><div class="dmenu ar5 hfd-m ss-m">${SSD_MENU.map(([k, b, s]) => `<button class="dbig" data-view="${k}">${icon(k)}<b>${esc(b)}</b><small>${s}</small></button>`).join("")}</div>
    <div class="drow" style="margin:12px 0 0;gap:16px"><label class="ct" style="color:var(--text)"><input type="checkbox" id="d3d" ${dice.anim3d ? "checked" : ""}> 3D dice</label><label class="ct" style="color:var(--text)"><input type="checkbox" id="dsnd" ${dice.sound ? "checked" : ""}> Sound</label></div>
    <p class="hint" style="margin-top:10px">Each die has 1 blank, 2 small, 2 big and 1 critical. The faces come from Mantic's Kickstarter alpha rules, because the rulebook does not list them.</p></div>`;
  else {
    h += `<div class="dsec dback"><button class="ibtn" data-view="menu">‹ Back</button><h3 style="margin:0">${esc(SSD_MENU.find(x => x[0] === v)[1])}</h3></div><div class="dsec ar-p hfd-p">${ssdPanel(v)}</div>`;
    if (ssd.res && ssd.res.v === v) h += `<div class="dsec ar-res"><h3>Result</h3>${ssd.res.h}</div>`;
  }
  $("#diceBody").innerHTML = h + logHtml();
}
function ssdFinish(v, title, A, D, big, small, good, live, names) {
  const waves = [];
  if (A.length) waves.push({label: names[0], who: 1, res: "", dice: A.map((i, k) => ssDie("ssA", i, live && !live[k]))});
  if (D.length) waves.push({label: names[1], who: 0, res: "", dice: D.map(i => ssDie("ssD", i))});
  const syms = (k, R) => R.length ? `<div class="ss-fs">${R.map(i => ssSym(k, SS_FACES[i])).join("")}</div>` : "";
  ssd.res = {v, h: `<div class="ar-big ${good === true ? "ok" : good === false ? "no" : ""}"><b>${big}</b><small>${small}</small></div>${syms("ssA", A)}${syms("ssD", D)}`};
  dlog.unshift({id: uidGen(), t: Date.now(), kind: "ss", title, total: big, arc: A.map(i => ({v: ["-", "s", "B", "!"][SS_FACES[i]], h: 0, m: 0, c: SS_COL.ssA[0], f: "#ffffff"})).concat(D.map(i => ({v: ["-", "s", "B", "!"][SS_FACES[i]], h: 0, m: 0, c: SS_COL.ssD[0], f: "#ffffff"})))});
  dlog = dlog.slice(0, 60); saveLog(); ssdSave(); renderDice();
  const k = ssd.last;
  play3D("sk", {theme: "ss", names: [names[1], names[0]], again: () => ssdDo(k), build: () => ({waves, good: good !== false, sum: `<b>${big}</b><small>${small}</small>`})});
}
function ssdDo(k) {
  ssd.last = k;
  const vs = (n, m) => { const A = ssRollN(n), D = ssRollN(m); return {A, D, r: ssSplit(A, D)}; };
  if (k === "shoot" || k === "assault") {
    const mel = k === "assault", X = vs(ssdAtk(mel), ssdDef(mel)), n = X.r.left.length, u = SS_BY[ssd.df.m], hp = u && u.s[4] && u.t !== "merc" ? u.s[4] : 0;
    return ssdFinish(k, `${mel ? "Close assault" : "Shoot"} · ${X.A.length} against ${X.D.length}`, X.A, X.D, n ? `${n} damage` : "Blocked", n ? hp && n >= hp ? `Enough to cripple a fresh ${u.n}` : "Every blast that was not blocked" : "No damage", n > 0, X.r.live, ["Attack", "Defence"]);
  }
  if (k === "hack") {
    const H = ssd.hk, X = vs(H.n, H.f), n = X.r.left.length, ok = n >= H.need;
    return ssdFinish(k, `Terminal · ${H.n} against ${H.f}`, X.A, X.D, H.lock ? ok ? "Unlocked" : n ? `Lock down to ${H.need - n}` : "No progress" : ok ? "Hacked" : "Failed", `${arPl(n, "success", "successes")}, ${H.need} needed`, H.lock ? n > 0 : ok, X.r.live, ["Tech", "Firewall"]);
  }
  if (k === "scen") { const X = vs(ssd.sc.n, ssd.sc.k), n = X.r.left.length; return ssdFinish(k, `Scenery · ${X.A.length} against ${X.D.length}`, X.A, X.D, n ? "Destroyed" : "It holds", n ? "1 damage is enough" : "No damage", n > 0, X.r.live, ["Attack", "Scenery"]); }
  if (k === "loot") { const A = ssRollN(1), v = SS_FACES[A[0]]; return ssdFinish(k, "Search", A, [], v === 3 ? "2 Loot cards" : v ? "1 Loot card" : "Nothing found", `A ${SS_FNAME[v]}`, v > 0, null, ["Search", ""]); }
  if (k === "heal") { const D = ssRollN(ssd.hl.n), n = D.filter(i => SS_FACES[i]).length; return ssdFinish(k, `Injuries · ${D.length} dice`, [], D, `${n} healed`, `${arPl(D.length - n, "counter")} left`, n > 0, null, ["", "Defence"]); }
  const X = vs(ssd.an.a, ssd.an.d), n = X.r.left.length;
  return ssdFinish("any", `${ssd.an.a} attack, ${ssd.an.d} defence`, X.A, X.D, ssd.an.a && ssd.an.d ? `${n} left` : `${X.A.concat(X.D).filter(i => SS_FACES[i]).length} hits`, ssd.an.a && ssd.an.d ? "Attack dice that were not blocked" : "Dice that are not blank", undefined, ssd.an.d ? X.r.live : null, ["Attack", "Defence"]);
}
function ssDiceClick(e) {
  const b = e.target.closest("[data-ssdroll],[data-ssdstep],[data-ssdset]");
  if (!b) return false;
  const x = b.dataset;
  if (x.ssdroll) { if (!b.disabled) ssdDo(x.ssdroll); return true; }
  if (x.ssdstep) ssdPut(x.ssdstep, Math.max(+x.lo, Math.min(+x.hi, ssdGet(x.ssdstep) + +x.d)));
  else ssdPut(x.ssdset, +x.v);
  ssdSave(); renderDice();
  return true;
}
function ssDiceChange(e) {
  const x = e.target.dataset;
  if (x.ssdchk) ssdPut(x.ssdchk, e.target.checked);
  else if (x.ssdmodel) {
    const S = ssd[x.ssdmodel], u = SS_BY[e.target.value];
    S.m = u ? u.id : "";
    if (u) S.n = Math.max(1, x.ssdmodel === "df" ? u.s[3] : u.s[dview === "assault" ? 2 : 1]);
  } else return false;
  ssdSave(); renderDice();
  return true;
}
