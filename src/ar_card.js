const AR_DESC = __ARDESC__;
const ARC_SIZE = {T: "Tiny", S: "Small", M: "Medium", L: "Large", XL: "Extra Large"};
const ARC_WPN = {H: "Heavy", L: "Light", C: "Close", IDW: "Indirect"};
const ARC_ICON = {
  H: `<svg viewBox="0 0 64 36" class="arc-ic arc-ic-H" aria-hidden="true"><path d="M2 6h6l2 2h34l4-3h4l-2 6 2 2-3 3h-5v4l3 2a7 7 0 0 1 3 6h-7a7 7 0 0 0-14 0H24a7 7 0 0 0-14 0l1-8 6-1v-4H10l-2 2H2z"/><circle cx="17" cy="29" r="5.5"/><circle cx="44" cy="29" r="5.5"/><g class="arc-hub"><circle cx="17" cy="29" r="1.6"/><circle cx="44" cy="29" r="1.6"/></g></svg>`,
  L: `<svg viewBox="0 0 64 36" class="arc-ic arc-ic-L" aria-hidden="true"><path d="M2 9h6l2 2h36l3-3h4v12l-3 2-3-3v4l5 4v7h-9v-5l-4-3-4 3v5h-9V24l5-4v-3H10l-2 2H2z"/></svg>`,
  C: `<svg viewBox="0 0 64 36" class="arc-ic arc-ic-C" aria-hidden="true"><path d="M3 13l3 1 14-1 2-1 2 1h12l2-1 2 1h9l3-3 9 8-9 8-3-3h-9l-2 1-2-1H24l-2 1-2-1-14-1-3 1z"/></svg>`,
  IDW: `<svg viewBox="0 0 64 36" class="arc-ic arc-ic-IDW" aria-hidden="true"><path d="M20 34l-1-9c3-5 4-8 8-11l14-6 5-5 4 9-3 3-1 8-9 2-2 4 2 5z"/></svg>`
};
const ARC_MARK = c => `<svg viewBox="0 0 40 60" class="arc-mark arc-mark-${c}" aria-hidden="true"><path d="M36 3L5 30l31 27" class="arc-mk1"/><path d="M8 30h21" class="arc-mk2"/><circle cx="32" cy="30" r="4" class="arc-mk2"/><path d="M14 25c2-6 9-7 9-2s-5 4-4 1M14 35c2 6 9 7 9 2s-5-4-4-1M18 21c3-5 9-4 8 0M18 39c3 5 9 4 8 0" class="arc-mk3"/></svg>`;
const ARC_HULL = `<svg viewBox="0 0 120 50" class="arc-hull" aria-hidden="true"><path d="M4 25C10 12 30 6 60 6h30c12 0 22 8 28 19-6 11-16 19-28 19H60C30 44 10 38 4 25Z"/><path d="M24 25h80M50 12v26M80 12v26"/></svg>`;
const arcEsc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[c]);
function arDesc(name) {
  const e = AR_DESC.items[name];
  return e ? {t: e[0], s: AR_DESC._src[e[1]] || "", known: true} : {t: AR_DESC._none, s: "", known: false};
}
function arcWpn(list, where) {
  return (list || []).map(w => {
    const [n, c] = w.split(" ");
    return `<div class="arc-w" title="${arcEsc(where)}: ${arcEsc(n)} ${arcEsc(ARC_WPN[c] || c)}"><b>${arcEsc(n)} ${arcEsc(c)}</b>${ARC_ICON[c] || ""}</div>`;
  }).join("");
}
function arCardHtml(b, o) {
  o = o || {};
  const a = b.arcs || {};
  const tag = n => o.btn ? `<button type="button" class="arc-k" data-ardesc="${arcEsc(n)}">${arcEsc(n)}</button>` : `<span class="arc-k">${arcEsc(n)}</span>`;
  const cost = o.cost ?? b.pts;
  const kind = `${arcEsc(b.type)}${b.sq ? " squadron" : ""} (${arcEsc(b.size)})`;
  const stats = Object.entries(b.stats || {}).map(([k, v]) => `<div><b>${arcEsc(k)}</b><span>${arcEsc(v)}</span></div>`).join("");
  const spec = b.special && b.special.length ? b.special.map(tag).join(", ") : "-";
  const name = o.cn ? `${arcEsc(o.cn)} <small>(${arcEsc(b.name)})</small>` : arcEsc(b.name);
  const pic = b.cut || b.img;
  const ship = o.img !== false && pic ? `<img src="${arcEsc(pic)}" alt="${arcEsc(b.name)} model" loading="lazy" onerror="this.outerHTML=ARC_HULL">` : ARC_HULL;
  let top = "", bot = "", left = "", right = "", all = "";
  if (a.all && a.all.length) all = `<div class="arc-allw"><small>All arcs</small><div class="arc-row">${arcWpn(a.all, "All arcs")}</div></div>`;
  else {
    top = arcWpn(a.broadside, "Broadside");
    bot = arcWpn(a.broadside2 || a.broadside, a.broadside2 ? "Other broadside" : "Broadside");
    left = arcWpn(a.rear, "Rear");
    right = arcWpn(a.front, "Front");
  }
  const add = o.add !== undefined ? `<button type="button" class="arc-plus" data-arcadd="${arcEsc(o.add)}" aria-label="Add ${arcEsc(b.name)} to fleet" title="Add to fleet">+</button>` : "";
  const upg = o.upg !== undefined ? `<button type="button" class="arc-upg" data-arupg="${arcEsc(o.upg)}">Upgrade</button>` : "";
  const ex = (o.extras || []).filter(x => x[1]).map(([l, n]) => `<div><span class="arc-lbl">${arcEsc(l)}</span>${(Array.isArray(n) ? n : [n]).map(tag).join(" ")}</div>`).join("");
  const foot = [];
  if (b.limit) foot.push(`Up to ${b.limit} upgrade${b.limit === 1 ? "" : "s"}`);
  if (b.max) foot.push(`Limit ${b.max} per fleet`);
  if (o.fac) foot.push(arcEsc(o.fac));
  return `<div class="arc">
    <div class="arc-h"><b class="arc-n">${name}</b><span class="arc-t">${kind} <b>[${cost}${o.cost === undefined ? "+" : ""}]</b></span>${add}</div>
    <div class="arc-stats"><div class="arc-stat">${stats}</div><div class="arc-sp"><b>Special</b><span>${spec}</span></div></div>
    <div class="arc-map">
      <div class="arc-g">
        <div class="arc-mk">${b.turn ? `<span title="${b.turn === "yellow" ? "Yellow" : "Red"} turn template">${ARC_MARK(b.turn)}</span>` : ""}</div>
        <div class="arc-row arc-top">${top}</div><div></div>
        <div class="arc-col">${left}</div>
        <div class="arc-ship">${ship}${all}</div>
        <div class="arc-col">${right}</div>
        <div class="arc-pb"><span>${cost}</span></div>
        <div class="arc-row arc-bot">${bot}</div>
        <div class="arc-ub">${upg}</div>
      </div>
    </div>
    ${ex ? `<div class="arc-ex">${ex}</div>` : ""}
    ${foot.length ? `<div class="arc-foot">${foot.join(" · ")}</div>` : ""}</div>`;
}
function arDescList(names) {
  return names.map(n => { const d = arDesc(n); return `<div class="arc-dl${d.known ? "" : " arc-unk"}"><b>${arcEsc(n)}</b><span>${arcEsc(d.t)}</span>${d.s ? `<small>Source: ${arcEsc(d.s)}</small>` : ""}</div>`; }).join("");
}
