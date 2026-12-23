const SS_FACES = [0, 1, 1, 2, 2, 3];
const SS_FNAME = ["blank", "small", "big", "critical"];
const SS_BLAST = "M24 2 28.5 13.5 37 6.5 36 17 47 17.5 39 25 45.5 33.5 34.5 33.5 34 44.5 26 37 19 46 16.5 35 5.5 38.5 10 28.5 1.5 23 12 20 8.5 9.5 18.5 14.5Z";
const SS_SHIELD = "M24 3C31 8 37 9.5 43 9.5V23C43 34 35 41.5 24 46 13 41.5 5 34 5 23V9.5C11 9.5 17 8 24 3Z";
const SS_COL = {ssA: ["#c4231c", "#ffffff"], ssD: ["#1c62b5", "#ffffff"]};
const ssAtkVals = a => a.map(i => SS_FACES[i]);
function ssBlock(att, def) {
  const A = att.slice().filter(v => v).sort((a, b) => a - b);
  def.filter(v => v).sort((a, b) => a - b).forEach(s => { for (let i = A.length - 1; i >= 0; i--) if (A[i] <= s) { A.splice(i, 1); break; } });
  return A;
}
const ssRollN = (n, rnd) => Array.from({length: n}, () => Math.floor((rnd || Math.random)() * 6));
function ssFacePath(x, kind, v) {
  if (!v) return;
  const k = v === 1 ? 2.3 : 4.1;
  x.save(); x.translate(128, 128); x.scale(k, k); x.translate(-24, -24);
  x.fillStyle = "#ffffff"; x.strokeStyle = "#ffffff"; x.lineWidth = 3.5;
  const p = new Path2D(kind === "ssA" ? SS_BLAST : SS_SHIELD);
  if (v === 1) x.stroke(p); else x.fill(p);
  x.restore();
  if (v === 3) { x.fillStyle = SS_COL[kind][0]; x.fillRect(120, 84, 16, 56); x.fillRect(120, 152, 16, 16); }
}
function ssSym(kind, v) {
  const c = SS_COL[kind][0];
  return `<svg class="ss-f ${kind}" viewBox="0 0 48 48" role="img" aria-label="${SS_FNAME[v]}"><rect width="48" height="48" rx="8" fill="${c}"/>${v ? `<g transform="translate(24 24) scale(${v === 1 ? .42 : .76}) translate(-24 -24)"><path d="${kind === "ssA" ? SS_BLAST : SS_SHIELD}" ${v === 1 ? 'fill="none" stroke="#fff" stroke-width="5"' : 'fill="#fff"'}/></g>` : ""}${v === 3 ? `<path d="M24 15v12M24 30.5v3.5" stroke="${c}" stroke-width="4"/>` : ""}</svg>`;
}
const ssDie = (kind, i, dim) => ({kind, face: i, v: SS_FACES[i], hit: !dim && SS_FACES[i] > 0, dim: !!dim, col: SS_COL[kind]});
function ssSplit(att, def) {
  const used = ssBlock(ssAtkVals(att), ssAtkVals(def)), rest = used.slice();
  return {left: used, live: att.map(i => { const v = SS_FACES[i], k = v ? rest.indexOf(v) : -1; if (k < 0) return false; rest.splice(k, 1); return true; })};
}
