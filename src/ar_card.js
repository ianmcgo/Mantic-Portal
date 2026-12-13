const AR_DESC = __ARDESC__;
const ARC_SIZE = {T: "Tiny", S: "Small", M: "Medium", L: "Large", XL: "Extra Large"};
const ARC_WPN = {H: "Heavy", L: "Light", C: "Close", IDW: "Indirect"};
const ARC_STAT = {M: "Speed", Nv: "Nerve", SP: "Structure", CS: "Crew", Att: "Attacks"};
const arcEsc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[c]);
function arDesc(name) {
  const e = AR_DESC.items[name];
  return e ? {t: e[0], s: AR_DESC._src[e[1]] || "", known: true} : {t: AR_DESC._none, s: "", known: false};
}
function arcDice(list) {
  return (list || []).map(w => { const [n, c] = w.split(" "); return `<span class="arc-d arc-d-${arcEsc(c)}">${arcEsc(n)} ${arcEsc(ARC_WPN[c] || c)}</span>`; }).join("");
}
function arcArcs(b) {
  const a = b.arcs || {};
  if (a.all && a.all.length) return `<div class="arc-all"><b>Weapons</b>${arcDice(a.all)}</div>`;
  if (!a.front && !a.broadside && !a.rear) return `<div class="arc-all"><b>Weapons</b><span class="arc-none">None</span></div>`;
  const side2 = a.broadside2 || a.broadside;
  const cell = (cls, t, l) => `<div class="arc-c ${cls}"><b>${t}</b>${l && l.length ? arcDice(l) : `<span class="arc-none">-</span>`}</div>`;
  return `<div class="arc-grid">${cell("arc-f", "Front", a.front)}${cell("arc-l", "Broadside", a.broadside)}<div class="arc-ship"><svg viewBox="0 0 40 90" aria-hidden="true"><path d="M20 2 C31 18 34 34 33 58 L31 84 Q20 89 9 84 L7 58 C6 34 9 18 20 2Z"/><line x1="20" y1="22" x2="20" y2="72"/></svg></div>${cell("arc-r", a.broadside2 ? "Other broadside" : "Broadside", side2)}${cell("arc-b", "Rear", a.rear)}</div>`;
}
function arCardHtml(b, o) {
  o = o || {};
  const tag = n => o.btn ? `<button type="button" class="arc-k" data-ardesc="${arcEsc(n)}">${arcEsc(n)}</button>` : `<span class="arc-k">${arcEsc(n)}</span>`;
  const sub = [o.fac, b.type + (b.sq ? " squadron" : ""), ARC_SIZE[b.size] || b.size].filter(Boolean).join(" · ");
  const stats = Object.entries(b.stats || {}).map(([k, v]) => `<div><span>${arcEsc(ARC_STAT[k] || k)}</span><b>${arcEsc(v)}</b></div>`).join("");
  const foot = [];
  if (b.turn) foot.push(`<span class="arc-turn arc-turn-${arcEsc(b.turn)}">Turn template: ${b.turn === "yellow" ? "Yellow" : "Red"}</span>`);
  if (b.limit !== undefined) foot.push(`<span>Up to ${b.limit} upgrade${b.limit === 1 ? "" : "s"}</span>`);
  if (b.max) foot.push(`<span>Limit ${b.max} per fleet</span>`);
  const ex = (o.extras || []).filter(x => x[1]).map(([l, n]) => `<div><span class="arc-lbl">${arcEsc(l)}</span>${(Array.isArray(n) ? n : [n]).map(tag).join(" ")}</div>`).join("");
  const name = o.cn ? `${arcEsc(o.cn)} <small>(${arcEsc(b.name)})</small>` : arcEsc(b.name);
  return `<div class="arc"${o.c ? ` style="--arc:${arcEsc(o.c)}"` : ""}><div class="arc-h"><b>${name}</b><span class="arc-pts">${o.cost ?? b.pts} pts</span></div><div class="arc-sub">${arcEsc(sub)}</div>
    ${o.img && b.img ? `<div class="arc-img"><img src="${arcEsc(b.img)}" alt="${arcEsc(b.name)} model" loading="lazy" onerror="this.parentNode.remove()"></div>` : ""}
    <div class="arc-stats">${stats}</div>${arcArcs(b)}
    ${b.special && b.special.length ? `<div class="arc-spec"><span class="arc-lbl">Special rules</span>${b.special.map(tag).join(" ")}</div>` : ""}
    ${ex ? `<div class="arc-ex">${ex}</div>` : ""}
    ${foot.length ? `<div class="arc-foot">${foot.join("")}</div>` : ""}</div>`;
}
function arDescList(names) {
  return names.map(n => { const d = arDesc(n); return `<div class="arc-dl${d.known ? "" : " arc-unk"}"><b>${arcEsc(n)}</b><span>${arcEsc(d.t)}</span>${d.s ? `<small>Source: ${arcEsc(d.s)}</small>` : ""}</div>`; }).join("");
}
