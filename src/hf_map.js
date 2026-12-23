const HM_IMG = __HFMAPIMG__;
const HM_LS = "ewp_hf_map_v1";
const HM_P = {
  b_blue: {n: "Blue container", t: "L", top: "t_container", h: 1, flat: 1},
  b_black: {n: "Black container", t: "L", top: "t_container", h: 1, flat: 1},
  b_low: {n: "Red-striped block", t: "L", top: "t_container", h: 1, flat: 1},
  b_low2: {n: "Panelled block", t: "L", top: "t_container", h: 1, flat: 1},
  b_fort: {n: "Banished stronghold", t: "L", top: "t_fort", h: 1, flat: 1, flap: 1},
  b_hangar: {n: "Banished bunker", t: "L", h: 1},
  b_base: {n: "UNSC base", t: "L", h: 2},
  b_watch: {n: "Watchtower", t: "L", h: 2},
  b_block: {n: "Tall UNSC block", t: "L", h: 2, flat: 1},
  p_crate: {n: "Panelled cube", t: "S", top: "t_roof", h: 1, flat: 1},
  p_crate2: {n: "Red-striped cube", t: "S", top: "t_roof", h: 1, flat: 1},
  p_outpost: {n: "Banished outpost", t: "S", top: "t_outpost", h: 1, flat: 1},
  p_bunker: {n: "Open bunker", t: "S", h: 1},
  p_tower: {n: "UNSC turret", t: "S", h: 1},
  p_wall: {n: "L-shaped wall", t: "S", h: 0, wall: 1},
  s_barrier: {n: "Banished barricade", t: "T", z: 1.25, bar: 1},
  s_cross: {n: "Cross barricade", t: "T", z: 1.3, bar: 1},
  s_blast: {n: "UNSC barriers", t: "T", z: 1, bar: 1},
  s_barblue: {n: "Blue barricade", t: "T", z: 0.95, bar: 1},
  s_barwhite: {n: "White barricade", t: "T", z: 0.95, bar: 1},
  s_ramp: {n: "Banished ramp", t: "T", z: 1.05, bar: 1},
  s_bridge: {n: "Bridge", t: "T", z: 1.6},
  s_steps: {n: "Steps", t: "T", z: 1},
  s_steps2: {n: "Panelled steps", t: "T", z: 1},
  s_cube: {n: "Banished crate", t: "T", z: 0.62, bar: 1},
  s_boxblue: {n: "Blue crate", t: "T", z: 0.6, bar: 1},
  s_boxyellow: {n: "Yellow crate", t: "T", z: 0.6, bar: 1},
  s_redcrate: {n: "Red supply crate", t: "T", z: 0.48},
  s_case: {n: "Small red case", t: "T", z: 0.45},
  s_case2: {n: "Large red case", t: "T", z: 0.6},
  s_cargo: {n: "Cargo stack", t: "T", z: 0.95, bar: 1},
  s_reactor: {n: "Reactor", t: "T", z: 0.95, bar: 1},
  s_pod: {n: "Drop pod", t: "T", z: 0.9, bar: 1},
  s_mata: {n: "Sign, scenery", t: "T", z: 0.62},
  s_detour: {n: "Sign, Detour", t: "T", z: 0.62},
  s_alert: {n: "Sign, Alert Zone", t: "T", z: 0.62},
  s_unsc: {n: "Sign, UNSC", t: "T", z: 0.62}
};
const HM_KIND = {L: "Large Building", S: "Small Building", T: "Scatter Terrain"};
const HM_KINDS = {L: "Large Buildings", S: "Small Buildings", T: "Scatter Terrain"};
const hmKit = (o, not) => { const k = {}; Object.keys(HM_P).forEach(id => { if (HM_P[id].t === "T" && !not.includes(id)) k[id] = 1; }); return Object.assign(k, o); };
const HM_KITS = {
  ex1: ["Example map 1", hmKit({b_blue: 1, b_black: 1, b_fort: 2, p_crate: 1, p_outpost: 1, p_wall: 2}, ["s_blast", "s_bridge", "s_cargo", "s_reactor", "s_unsc"])],
  ex2: ["Example map 2", hmKit({b_blue: 2, b_black: 2, p_crate: 2, p_wall: 2}, ["s_blast", "s_bridge", "s_cargo", "s_reactor"])],
  all: ["One of each", Object.fromEntries(Object.keys(HM_P).map(k => [k, 1]))]
};
const hmRect = (x, y, w, h) => Array.from({length: w * h}, (_, i) => [x + i % w, y + Math.floor(i / w)]);
const HM_OP = {
  illusion: {n: "Illusion", z: [hmRect(2, 0, 4, 1), hmRect(2, 7, 4, 1)], r: [[[2, 0, "t"], [4, 0, "t"], [7, 4, "r"]], [[2, 7, "b"], [4, 7, "b"], [7, 3, "r"]]], w: [[3, 2], [3, 5], [6, 2], [6, 5]], a: hmRect(3, 2, 1, 4), m: [[3, 0, "Flag", 0], [3, 7, "Flag", 1]],
    b: [["C", 2, 2, 1], ["C", 2, 4, 1], ["C", 4, 2, 1], ["C", 4, 4, 1], ["W", 6, 2, 3], ["W", 6, 5, 0]]},
  oddball: {n: "Husky Oddball", z: [[[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [0, 2]], [[7, 5], [6, 6], [7, 6], [5, 7], [6, 7], [7, 7]]], r: [[[3, 0, "t"], [0, 3, "l"], [0, 7, "b"]], [[7, 0, "t"], [7, 4, "r"], [4, 7, "b"]]], w: [[3, 2], [5, 2], [5, 4], [2, 5]], m: [[3, 4, "Ball"]],
    b: [["C", 3, 1, 0], ["C", 7, 2, 1], ["C", 0, 4, 1], ["C", 3, 6, 0], ["R", 6, 0], ["R", 1, 7], ["W", 5, 2, 1], ["W", 2, 5, 3]]},
  extraction: {n: "Husky Extraction", z: [[[5, 0], [6, 0], [7, 0], [7, 1], [7, 2]], [[0, 5], [0, 6], [0, 7], [1, 7], [2, 7]]], r: [[[0, 2, "l"], [5, 7, "b"]], [[2, 0, "t"], [7, 5, "r"]]], w: [[1, 1], [3, 3], [4, 4], [6, 6]], m: [[0, 0, "ES 1-2"], [2, 2, "ES 3-4"], [5, 5, "ES 5-6"], [7, 7, "ES 7-8"]],
    b: [["C", 5, 1, 1], ["C", 1, 3, 0], ["C", 5, 4, 0], ["C", 2, 5, 1], ["R", 0, 1], ["R", 7, 6], ["W", 3, 1, 0], ["W", 4, 6, 2]]},
  strongholds: {n: "Husky Strongholds", z: [[[4, 0], [5, 0], [6, 0], [7, 0], [7, 1], [7, 2], [7, 3]], [[0, 4], [0, 5], [0, 6], [0, 7], [1, 7], [2, 7], [3, 7]]], r: [[[5, 0, "t"], [7, 0, "t"], [7, 2, "r"]], [[0, 5, "l"], [0, 7, "b"], [2, 7, "b"]]], w: [[3, 2], [2, 3], [6, 5], [5, 6]], m: [[1, 1, "2 VP"], [4, 4, "4 VP"], [7, 7, "3 VP"]],
    b: [["C", 1, 0, 1], ["C", 4, 2, 0], ["C", 2, 5, 0], ["C", 7, 6, 1], ["R", 0, 3], ["R", 7, 4], ["W", 6, 1, 1], ["W", 1, 6, 3]]},
  headhunter: {n: "Headhunter OP", z: [[[0, 0], [1, 0], [6, 0], [7, 0]], [[0, 7], [1, 7], [6, 7], [7, 7]]], r: [[[0, 1, "l"], [7, 2, "r"], [3, 7, "b"]], [[4, 0, "t"], [0, 5, "l"], [7, 6, "r"]]], w: [[2, 2], [6, 2], [1, 5], [5, 5]], m: [[4, 0, "DZ"], [0, 3, "DZ"], [7, 4, "DZ"], [3, 7, "DZ"]],
    b: [["C", 4, 1, 1], ["C", 0, 2, 0], ["C", 3, 5, 1], ["C", 6, 5, 0], ["R", 7, 3], ["R", 0, 4], ["W", 2, 1, 2], ["W", 5, 6, 0]]},
  koth: {n: "Husky King of the Hill", z: [hmRect(0, 2, 1, 4), hmRect(7, 2, 1, 4)], r: [[[2, 0, "t"], [7, 2, "r"], [0, 5, "l"], [5, 7, "b"]], [[5, 0, "t"], [0, 2, "l"], [2, 7, "b"], [7, 5, "r"]]], w: [[2, 2], [5, 2], [2, 5], [5, 5]], hill: [["A", 3, 3], ["B", 6, 0], ["C", 0, 0], ["D", 6, 6], ["E", 0, 6]],
    b: [["C", 3, 1, 0], ["C", 3, 3, 1], ["C", 4, 3, 1], ["C", 3, 3, 0, 1], ["R", 6, 1], ["R", 1, 6], ["W", 1, 1, 2], ["W", 6, 6, 0]]},
  vip: {n: "VIP - OP", z: [[...hmRect(2, 7, 4, 1), [3, 6], [4, 6]], [...hmRect(2, 0, 4, 1), [3, 1], [4, 1]]], r: [[[0, 1, "l"], [7, 2, "r"], [3, 7, "b"]], [[4, 0, "t"], [0, 5, "l"], [7, 6, "r"]]], w: [[1, 3], [4, 3], [3, 4], [6, 4]],
    b: [["C", 4, 2, 0], ["C", 0, 3, 0], ["C", 6, 4, 0], ["C", 2, 5, 0], ["R", 2, 1], ["R", 5, 6], ["W", 7, 1, 3], ["W", 0, 6, 1]]},
  siege: {n: "Husky Siege", z: [[[7, 5], [7, 6], [7, 7], [6, 7]], [[0, 5], [0, 6], [0, 7], [1, 7]]], r: [[[0, 2, "l"], [7, 3, "r"], [6, 7, "b"]], [[7, 2, "r"], [0, 3, "l"], [1, 7, "b"]]], w: [[1, 2], [6, 2], [2, 3], [5, 3]], a: [[3, 1], [4, 1]], m: [[3, 1, "1-4"], [4, 1, "5-8"], [2, 7, "Score", 1], [5, 7, "Score", 0]],
    b: [["C", 2, 1, 1], ["C", 5, 1, 1], ["C", 3, 4, 0], ["C", 3, 7, 0], ["R", 0, 1], ["R", 7, 1], ["W", 1, 6, 3], ["W", 6, 6, 2]]}
};
const HM_SC = {};
Object.entries({1: "Slayer", 2: "Oddball", 3: "Capture the Flag", 4: "Strongholds", 5: "Stockpile"}).forEach(([k, n]) => {
  const M = FP_MAP[k];
  HM_SC["b" + k] = {n, book: +k, z: M.z, r: M.r, w: M.w, m: (M.o || []).map(p => [p[0], p[1], +k === 2 ? "Ball" : "VP"]).concat((M.f || []).map((p, i) => [p[0], p[1], "Flag", i]), (M.s || []).map(p => [p[0], p[1], "Seed"]), (M.ps || []).map((p, i) => [p[0], p[1], "Station", i]))};
});
Object.assign(HM_SC, HM_OP);
const HM = {el: null, sel: null, pick: null, rot: 0, busy: false};
const hmRnd = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
const hmGrid = (x, y) => "ABCDEFGH"[x] + (y + 1);
const hmBlank = sc => ({sc, roll: null, first: 0, pc: [], hand: false, op: false, skip: {}});
function hmLoad() {
  try { const s = JSON.parse(localStorage.getItem(HM_LS) || "null"); if (s && s.v === 1 && s.maps.length && s.maps.every(m => m.pc.every(p => HM_P[p.k]))) { HM.s = s; HM.s.maps.forEach(m => { if (m.sc && !HM_SC[m.sc]) m.sc = ""; }); return; } } catch (e) {}
  HM.s = {v: 1, kit: {...HM_KITS.ex1[1]}, maps: [hmBlank("oddball")], cur: 0, dice: true};
}
function hmSave() { try { localStorage.setItem(HM_LS, JSON.stringify(HM.s)); } catch (e) {} }
const hmMap = () => HM.s.maps[HM.s.cur];
const hmTeam = s => s ? "Blue" : "Red";
const hmWho = s => `<b class="${s ? "hm-blue" : "hm-red"}">${hmTeam(s)}</b>`;

const hmCells = (k, x, y, r) => HM_P[k].t === "L" ? (r % 2 ? [[x, y], [x, y + 1]] : [[x, y], [x + 1, y]]) : [[x, y]];
function hmFlaps(k, x, y, r) {
  if (!HM_P[k].flap) return [];
  return r % 2 ? [[x - 1, y], [x - 1, y + 1], [x + 1, y], [x + 1, y + 1]] : [[x, y - 1], [x + 1, y - 1], [x, y + 1], [x + 1, y + 1]];
}
const hmSeg = (x, y) => (x > 3 ? 1 : 0) + (y > 3 ? 2 : 0);
const hmSegs = C => [...new Set(C.map(c => hmSeg(c[0], c[1])))];
const hmHas = (C, x, y) => C.some(c => c[0] === x && c[1] === y);
const hmOnCell = (m, x, y) => m.pc.filter(p => hmHas(hmCells(p.k, p.x, p.y, p.r), x, y));
const hmHeight = p => HM_P[p.k].h || 0;
const hmResp = m => m.sc ? HM_SC[m.sc].r[0].concat(HM_SC[m.sc].r[1]) : [];
function hmTopZ(m, x, y) {
  const b = hmOnCell(m, x, y).filter(p => HM_P[p.k].t !== "T");
  return b.reduce((a, p) => Math.max(a, (p.z || 0) + hmHeight(p)), 0);
}
function hmWhy(m, k, x, y, r) {
  const P = HM_P[k], C = hmCells(k, x, y, r), F = hmFlaps(k, x, y, r);
  if (C.concat(F).some(c => c[0] < 0 || c[1] < 0 || c[0] > 7 || c[1] > 7)) return "It would hang off the board.";
  if (hmResp(m).some(p => hmHas(C.concat(F), p[0], p[1]))) return "Respawn Points must stay clear.";
  if (P.t === "T") {
    const here = hmOnCell(m, x, y);
    if (here.some(p => HM_P[p.k].t === "T")) return "Only 1 piece of Scatter per cube.";
    if (here.some(p => HM_P[p.k].t !== "T" && !HM_P[p.k].flat && !HM_P[p.k].wall)) return "That building has no flat roof.";
    if (m.pc.some(p => hmHas(hmFlaps(p.k, p.x, p.y, p.r), x, y))) return "The stronghold's side platforms are in the way.";
    return "";
  }
  const B = m.pc.filter(p => HM_P[p.k].t !== "T"), S = hmSegs(C);
  if (m.pc.some(p => HM_P[p.k].t === "T" && hmHas(C.concat(F), p.x, p.y))) return "Scatter is already there.";
  if (B.some(p => hmFlaps(p.k, p.x, p.y, p.r).some(f => hmHas(C, f[0], f[1])) || F.some(f => hmHas(hmCells(p.k, p.x, p.y, p.r), f[0], f[1])))) return "The stronghold's side platforms need room.";
  if (P.t === "L") {
    if (B.some(p => hmCells(p.k, p.x, p.y, p.r).some(c => hmHas(C, c[0], c[1])))) return "Another building is there.";
    const L = B.filter(p => HM_P[p.k].t === "L").map(p => hmCells(p.k, p.x, p.y, p.r));
    if (S.some(s => L.filter(q => hmSegs(q).includes(s)).length >= 2)) return "That Segment already has 2 Large Buildings.";
    if (L.some(q => hmSegs(q).some(s => S.includes(s)) && q.some(a => C.some(b => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) < 2)))) return "Keep 1 clear cube between Large Buildings in the same Segment.";
    return "";
  }
  if (x < 1 || y < 1 || x > 6 || y > 6) return "Small Buildings stay 1 clear cube from the board edge.";
  if (B.filter(p => HM_P[p.k].t === "S" && hmSeg(p.x, p.y) === S[0]).length >= 2) return "That Segment already has 2 Small Buildings.";
  const here = hmOnCell(m, x, y).filter(p => HM_P[p.k].t !== "T");
  if (here.some(p => HM_P[p.k].t === "S")) return "Another Small Building is there.";
  if (here.some(p => !HM_P[p.k].flat)) return "That building has no flat roof.";
  return "";
}
function hmSpots(m, k) {
  const P = HM_P[k], out = [], R = P.t === "L" ? [0, 1] : P.wall ? [0, 1, 2, 3] : [0];
  R.forEach(r => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (!hmWhy(m, k, x, y, r)) out.push([x, y, r]); });
  return out;
}
function hmPut(m, k, x, y, r) {
  const p = {k, x, y, r, z: HM_P[k].t === "L" ? 0 : hmTopZ(m, x, y), by: (m.first + m.pc.filter(q => !q.o).length) % 2};
  m.pc.push(p);
  return p;
}
function hmTray(m) {
  const used = {};
  m.pc.forEach(p => { if (!p.o) used[p.k] = (used[p.k] || 0) + 1; });
  const out = [];
  Object.keys(HM_P).forEach(k => { if (m.op && HM_P[k].t !== "T") return; const n = (HM.s.kit[k] || 0) - (used[k] || 0); if (n > 0) out.push([k, n]); });
  return out;
}
function hmPhase(m) {
  const T = hmTray(m);
  return ["L", "S", "T"].find(t => !m.skip[t] && T.some(([k]) => HM_P[k].t === t && hmSpots(m, k).length)) || null;
}
function hmShuffle(L) { for (let i = L.length - 1; i > 0; i--) { const j = hmRnd(i + 1); [L[i], L[j]] = [L[j], L[i]]; } return L; }
function hmAuto(m) {
  const mk = m.sc ? HM_SC[m.sc] : {w: [], m: []}, busy = (mk.w || []).concat(mk.m || []);
  ["L", "S", "T"].forEach(t => {
    const L = [];
    hmTray(m).forEach(([k, n]) => { if (HM_P[k].t === t) for (let i = 0; i < n; i++) L.push(k); });
    hmShuffle(L).forEach(k => {
      const S = hmSpots(m, k);
      if (!S.length) return;
      const same = m.pc.filter(p => HM_P[p.k].t === t), stack = t === "S" && HM_P[k].t === "S" && hmRnd(100) < 40;
      let best = null, bs = -1e9;
      S.forEach(([x, y, r]) => {
        const C = hmCells(k, x, y, r);
        let v = hmRnd(100) / 50;
        const seg = hmSegs(C).reduce((a, s) => a + same.filter(p => hmSegs(hmCells(p.k, p.x, p.y, p.r)).includes(s)).length, 0) / hmSegs(C).length;
        v -= seg * (t === "T" ? 0.35 : 1.2);
        const d = same.reduce((a, p) => Math.min(a, Math.hypot(p.x - x, p.y - y)), 5);
        v += Math.min(d, t === "T" ? 2.2 : 4) * (t === "T" ? 0.8 : 0.35);
        if (t === "S" && stack === hmTopZ(m, x, y) > 0) v += 2;
        if (busy.some(b => hmHas(C, b[0], b[1]))) v -= t === "T" ? 2.5 : 1.2;
        if (v > bs) { bs = v; best = [x, y, r]; }
      });
      hmPut(m, k, best[0], best[1], best[2]);
    });
  });
}
function hmOfficial(m) {
  const D = HM_SC[m.sc], cont = ["b_blue", "b_black", "b_low2"], roof = ["p_crate", "p_crate2"];
  let c = 0, r = 0;
  m.pc = D.b.map(([t, x, y, rot, z]) => ({k: t === "C" ? cont[c++ % 3] : t === "R" ? roof[r++ % 2] : "p_wall", x, y, r: rot || 0, z: z || 0, by: -1, o: 1}));
  m.op = true;
}
function hmIssues(m) {
  const out = [];
  m.pc.forEach((p, i) => { if (!p.o && HM_P[p.k].t !== "T" && hmResp(m).some(q => hmHas(hmCells(p.k, p.x, p.y, p.r).concat(hmFlaps(p.k, p.x, p.y, p.r)), q[0], q[1]))) out.push(i); });
  return out;
}
function hmTerrain(m) {
  const H = new Array(64).fill(0), E = {};
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) H[y * 8 + x] = Math.min(2, hmTopZ(m, x, y));
  hmResp(m).forEach(p => { H[p[1] * 8 + p[0]] = 0; });
  const edge = (x, y, s, t) => {
    const [d, ex, ey, a, b] = s === "l" ? ["v", x, y, x - 1, y] : s === "r" ? ["v", x + 1, y, x + 1, y] : s === "t" ? ["h", x, y, x, y - 1] : ["h", x, y + 1, x, y + 1];
    if (a < 0 || b < 0 || a > 7 || b > 7 || H[y * 8 + x] || H[b * 8 + a]) return;
    const k = `${d}:${ex}:${ey}`;
    E[k] = Math.max(E[k] || 0, t);
  };
  m.pc.forEach(p => {
    if (p.z) return;
    if (HM_P[p.k].wall) hmWallSides(p.r).forEach(s => edge(p.x, p.y, s, 2));
    else if (HM_P[p.k].bar) edge(p.x, p.y, Math.abs(p.x - 3.5) > Math.abs(p.y - 3.5) ? (p.x > 3 ? "l" : "r") : (p.y > 3 ? "t" : "b"), 1);
  });
  return {H, E};
}
const hmWallSides = r => [["l", "t"], ["t", "r"], ["r", "b"], ["b", "l"]][r % 4];

const HM_C = ["#e0463c", "#2f7ff0"];
function hmPieceSvg(p, i, bad) {
  const P = HM_P[p.k], x = p.x * 100, y = p.y * 100, sel = HM.sel === i, w = P.t === "L" ? (p.r % 2 ? 100 : 200) : 100, h = P.t === "L" ? (p.r % 2 ? 200 : 100) : 100;
  const cx = x + w / 2, cy = y + h / 2, up = (p.z || 0) * 7;
  let g = "";
  const box = (c, sw) => `<rect x="${x + 3}" y="${y + 3 - up}" width="${w - 6}" height="${h - 6}" rx="3" fill="none" stroke="${c}" stroke-width="${sw}"/>`;
  if (P.wall) {
    const S = hmWallSides(p.r), ln = {l: [x + 7, y + 3, x + 7, y + 97], r: [x + 93, y + 3, x + 93, y + 97], t: [x + 3, y + 7, x + 97, y + 7], b: [x + 3, y + 93, x + 97, y + 93]};
    const L = (c, sw) => S.map(s => { const q = ln[s]; return `<line x1="${q[0]}" y1="${q[1] - up}" x2="${q[2]}" y2="${q[3] - up}" stroke="${c}" stroke-width="${sw}" stroke-linecap="square"/>`; }).join("");
    g = `<rect x="${x}" y="${y - up}" width="100" height="100" fill="#fff" opacity="0"/>` + L("#000a", 20) + L("#fff", 15) + L("#7d8a4a", 8);
  } else if (P.t === "T") {
    const s = 88 * P.z;
    g = `<ellipse cx="${cx}" cy="${cy + s * 0.3 - up}" rx="${s * 0.42}" ry="${s * 0.16}" fill="#000" opacity=".45"/><image href="${HM_IMG[p.k]}" x="${cx - s / 2}" y="${cy - s / 2 - up}" width="${s}" height="${s}" preserveAspectRatio="xMidYMid meet"/>`;
  } else {
    const sh = 5 + 6 * hmHeight(p);
    g = `<rect x="${x + 4 + sh}" y="${y + 4 + sh - up}" width="${w - 8}" height="${h - 8}" rx="4" fill="#000" opacity=".5"/>`;
    if (P.top) {
      const [iw, ih, tr] = P.top === "t_container" ? [100, 200, p.r % 2 ? 0 : -90] : P.top === "t_fort" ? [200, 200, p.r % 2 ? 90 : 0] : P.top === "t_outpost" ? [152, 102, 0] : [102, 104, 0];
      g += `<image href="${HM_IMG[P.top]}" x="${cx - iw / 2}" y="${cy - ih / 2 - up}" width="${iw}" height="${ih}" preserveAspectRatio="none" transform="rotate(${tr} ${cx} ${cy - up})"/>`;
    } else {
      const s = Math.min(w, h) === 100 && P.t === "L" ? 150 : 92;
      g += `<rect x="${x + 4}" y="${y + 4 - up}" width="${w - 8}" height="${h - 8}" rx="4" fill="#39434d" stroke="#fff" stroke-width="4"/><path d="M${x + 14} ${y + 14 - up}h${w - 28}v${h - 28}h-${w - 28}z" fill="none" stroke="#66737f" stroke-width="2"/><image href="${HM_IMG[p.k]}" x="${cx - Math.min(s, w - 8) / 2}" y="${cy - Math.min(s, h - 6) / 2 - up}" width="${Math.min(s, w - 8)}" height="${Math.min(s, h - 6)}" preserveAspectRatio="xMidYMid meet"/>`;
    }
    const top = (p.z || 0) + hmHeight(p);
    if (top > 1) g += `<g transform="translate(${x + 18} ${y + 18 - up})"><circle r="13" fill="#0c141d" stroke="#ffd75e" stroke-width="2"/><text y="6" text-anchor="middle" font-size="17" font-weight="700" fill="#ffd75e">${top}</text></g>`;
  }
  if (sel) g += box("#ffd75e", 6);
  if (bad) g += box("#ff4c3b", 6);
  const where = hmGrid(p.x, p.y);
  return `<g data-pc="${i}" style="cursor:pointer" role="button" aria-label="${esc(P.n)} at ${where}">${g}</g>`;
}
function hmMarks(m, print) {
  if (!m.sc) return {under: "", over: ""};
  const D = HM_SC[m.sc], F = `font-family="Barlow Condensed,Arial,sans-serif" font-weight="700" text-anchor="middle"`;
  let u = "", o = "";
  D.z.forEach((Z, s) => Z.forEach(c => { u += `<rect x="${c[0] * 100}" y="${c[1] * 100}" width="100" height="100" fill="${HM_C[s]}" opacity="${print ? 0.25 : 0.42}"/>`; }));
  (D.a || []).forEach(c => { u += `<rect x="${c[0] * 100}" y="${c[1] * 100}" width="100" height="100" fill="#f1dc1e" opacity=".5"/>`; });
  (D.hill || []).forEach(([n, x, y]) => { u += `<rect x="${x * 100 + 3}" y="${y * 100 + 3}" width="194" height="194" fill="#fff" opacity=".22" stroke="#fff" stroke-width="4"/>`; o += `<text x="${x * 100 + 100}" y="${y * 100 + 116}" font-size="46" fill="#fff" stroke="#000" stroke-width="6" paint-order="stroke" ${F}>${n}</text>`; });
  D.r.forEach((R, s) => R.forEach(([x, y, d]) => {
    const px = d === "l" ? 0 : d === "r" ? 800 : x * 100 + 50, py = d === "t" ? 0 : d === "b" ? 800 : y * 100 + 50, a = {t: 0, r: 90, b: 180, l: 270}[d];
    o += `<g transform="translate(${px} ${py})"><path transform="rotate(${a})" d="M0 -4L-34 -44H34Z" fill="${HM_C[s]}" stroke="#fff" stroke-width="2"/><text x="${d === "l" ? -30 : d === "r" ? 30 : 0}" y="${d === "t" ? -21 : d === "b" ? 40 : 9}" font-size="25" fill="#fff" ${F}>R</text></g>`;
  }));
  (D.w || []).forEach(([x, y]) => { o += `<g transform="translate(${x * 100 + 78} ${y * 100 + 24})"><circle r="17" fill="#0c141d" stroke="#fff" stroke-width="2"/><text y="8" font-size="23" fill="#fff" ${F}>W</text></g>`; });
  (D.m || []).forEach(([x, y, t, s]) => { const w = 18 + t.length * 11; o += `<g transform="translate(${x * 100 + 50} ${y * 100 + 81})"><rect x="${-w / 2}" y="-15" width="${w}" height="30" rx="8" fill="${s == null ? "#c77f14" : HM_C[s]}" stroke="#fff" stroke-width="2"/><text y="8" font-size="22" fill="#fff" ${F}>${t}</text></g>`; });
  return {under: u, over: o};
}
function hmSvg(m) {
  const bad = hmIssues(m), M = hmMarks(m), k = HM.pick || (HM.sel != null && m.pc[HM.sel] ? m.pc[HM.sel].k : null);
  const L = m.pc.map((p, i) => [p, i]).sort((a, b) => (a[0].z - b[0].z) || ("LST".indexOf(HM_P[a[0].k].t) - "LST".indexOf(HM_P[b[0].k].t)) || a[0].y - b[0].y);
  let sp = "";
  if (k && (HM.pick || !m.pc[HM.sel].o)) {
    const mm = HM.pick ? m : {...m, pc: m.pc.filter((_, i) => i !== HM.sel)}, seen = {};
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (!hmWhy(mm, k, x, y, HM.rot)) seen[`${x},${y}`] = 1;
    sp = Object.keys(seen).map(c => { const [x, y] = c.split(",").map(Number); return `<rect data-cell="${c}" x="${x * 100 + 8}" y="${y * 100 + 8}" width="84" height="84" rx="8" fill="#53e08a" fill-opacity=".22" stroke="#53e08a" stroke-width="4" style="cursor:pointer"/>`; }).join("");
  }
  const ax = Array.from({length: 8}, (_, i) => `<text x="${i * 100 + 50}" y="-52">${"ABCDEFGH"[i]}</text><text x="-60" y="${i * 100 + 58}">${i + 1}</text>`).join("");
  return `<svg viewBox="-76 -76 928 928" role="img" aria-label="Halo: Flashpoint map"><rect x="-6" y="-6" width="812" height="812" fill="#0a0f15" stroke="#5f7f99" stroke-width="3"/><image href="${HM_IMG.board}" width="800" height="800"/>
    <path d="${Array.from({length: 7}, (_, i) => `M${i * 100 + 100} 0V800M0 ${i * 100 + 100}H800`).join("")}" stroke="#bfe6ff" stroke-opacity=".22" stroke-width="1.5"/><path d="M400 0V800M0 400H800" stroke="#ffd75e" stroke-opacity=".75" stroke-width="4" stroke-dasharray="16 12"/>
    ${M.under}${L.map(([p, i]) => hmPieceSvg(p, i, bad.includes(i))).join("")}<g pointer-events="none">${M.over}</g>${sp}<g font-family="Barlow,Arial,sans-serif" font-size="20" font-weight="600" fill="#8fb0c8" text-anchor="middle">${ax}</g></svg>`;
}

function hmActHtml(m) {
  const b = (a, t, c, d) => `<button class="hm-b ${c || ""}" data-hm="${a}"${d ? " disabled" : ""}>${t}</button>`;
  const turn = (m.first + m.pc.filter(q => !q.o).length) % 2, ph = m.hand ? hmPhase(m) : null;
  if (HM.pick) return `<span>${m.hand ? hmWho(turn) + ": " : ""}tap a green cube to place the <b>${esc(HM_P[HM.pick].n)}</b>${HM_P[HM.pick].t === "L" ? (HM.rot ? " (its top cube)" : " (its left cube)") : ""}.</span>${HM_P[HM.pick].t === "L" || HM_P[HM.pick].wall ? b("rot", "⟳ Rotate") : ""}${b("desel", "Cancel")}`;
  const p = HM.sel != null ? m.pc[HM.sel] : null;
  if (p) return `<span><b>${esc(HM_P[p.k].n)}</b> at ${hmGrid(p.x, p.y)}${p.z ? `, on level ${p.z + 1}` : ""}. ${p.o ? "Part of the official layout." : "Tap a green cube to move it."}</span>${!p.o && (HM_P[p.k].t === "L" || HM_P[p.k].wall) ? b("rot", "⟳ Rotate") : ""}${p.o ? "" : b("del", "Remove")}${b("desel", "Done")}`;
  if (m.hand && ph) return `<span>${hmWho(turn)} places a <b>${HM_KIND[ph]}</b>. Pick one from the list.</span>${b("undo", "Undo", "", !m.pc.some(q => !q.o))}${b("skip", ph === "T" ? "Finish" : "Next step")}${b("rest", "Place the rest for us")}`;
  if (m.pc.length) return `<span>${m.roll ? `Red rolled ${m.roll[0]}, Blue rolled ${m.roll[1]}: ${hmWho(m.first)} placed first. ` : ""}Tap a piece to move it.</span>`;
  return `<span>Pick a scenario and your terrain, then make a map.</span>`;
}
function hmHtml() {
  const s = HM.s, m = hmMap(), tray = hmTray(m), ph = m.hand ? hmPhase(m) : null, bad = hmIssues(m);
  const opt = (L, v) => L.map(([k, t]) => `<option value="${k}"${k === v ? " selected" : ""}>${esc(t)}</option>`).join("");
  const step = k => `<div class="hm-pc"><img src="${HM_IMG[k]}" alt=""><span>${esc(HM_P[k].n)}</span><div class="hm-step"><button data-hmk="${k}:-1" aria-label="Fewer: ${esc(HM_P[k].n)}">−</button><b>${s.kit[k] || 0}</b><button data-hmk="${k}:1" aria-label="More: ${esc(HM_P[k].n)}">+</button></div></div>`;
  const kinds = f => ["L", "S", "T"].map(t => f(t)).join("");
  const isOp = m.sc && HM_SC[m.sc].b;
  const log = m.pc.map(p => `<li>${p.by < 0 ? "Layout" : hmWho(p.by)}: ${esc(HM_P[p.k].n)}, ${hmGrid(p.x, p.y)}${p.z ? `, level ${p.z + 1}` : ""}</li>`).join("");
  return `<div class="hm-top"><h2>Map Generator</h2><button class="hm-b" data-hm="rules">📖 Guide</button><button class="hm-b" data-hm="print"${m.pc.length ? "" : " disabled"}>Print</button><button class="hm-b" data-hm="close" aria-label="Close">✕</button></div>
  <div class="hm-main"><div class="hm-left"><div class="hm-board">${hmSvg(m)}</div><div class="hm-act">${hmActHtml(m)}</div></div>
  <div class="hm-side">
    <h3>Make a map</h3>
    <label>Games to plan<select id="hmN">${opt([1, 2, 3, 4, 5, 6, 7, 8].map(n => [n, n === 1 ? "1 map" : `${n} maps, one for each round`]), s.maps.length)}</select></label>
    ${s.maps.length > 1 ? `<div class="hm-row">${s.maps.map((x, i) => `<button class="hm-b${i === s.cur ? " on" : ""}" data-hmcur="${i}">Game ${i + 1}</button>`).join("")}</div>` : ""}
    <label>Scenario${s.maps.length > 1 ? ` for game ${s.cur + 1}` : ""}<select id="hmSc"><option value="">No scenario (empty board)</option><optgroup label="Tournament (Season 1)">${opt(Object.entries(HM_OP).map(([k, d]) => [k, d.n]), m.sc)}</optgroup><optgroup label="2024 rulebook">${opt([1, 2, 3, 4, 5].map(k => ["b" + k, HM_SC["b" + k].n]), m.sc)}</optgroup></select></label>
    <div class="hm-row"><button class="hm-b go" data-hm="gen">🎲 Make a random map</button><button class="hm-b" data-hm="hand">Take turns by hand</button>${isOp ? `<button class="hm-b" data-hm="op">Official layout</button>` : ""}</div>
    ${s.maps.length > 1 ? `<div class="hm-row"><button class="hm-b" data-hm="all">🎲 Random scenario and map for every game</button></div>` : ""}
    <label class="hm-chk"><input type="checkbox" id="hmDice"${s.dice ? " checked" : ""}> Show the D8 roll for who places first</label>
    ${bad.length ? `<p class="hm-warn">A building outlined in red stands on a Respawn Point of this scenario. Move it or make a new map.</p>` : ""}
    ${m.pc.length && HM_SC[m.sc] && HM_SC[m.sc].book ? `<div class="hm-row"><button class="hm-b" data-hm="play">⚔ Play AI on this map</button></div>` : ""}
    ${tray.length && (m.pc.length || m.hand) ? `<h3>${m.hand && ph ? HM_KINDS[ph] : "Not placed"}</h3><p>${m.hand && ph ? "Tap a piece, then a green cube." : "These did not fit, or were taken off. Tap one to add it."}</p><div class="hm-tray">${tray.filter(([k]) => !ph || HM_P[k].t === ph).map(([k, n]) => `<button class="hm-pc${HM.pick === k ? " on" : ""}" data-hmpick="${k}"${hmSpots(m, k).length ? "" : " disabled"}><img src="${HM_IMG[k]}" alt=""><span>${esc(HM_P[k].n)}</span>${n > 1 ? `<i>x${n}</i>` : ""}</button>`).join("")}</div>` : ""}
    <details${HM.kitOpen ? " open" : ""} id="hmKit"><summary>Your terrain</summary><p>Set how many of each piece you own.</p><div class="hm-row">${Object.entries(HM_KITS).map(([k, v]) => `<button class="hm-b" data-hmkit="${k}">${v[0]}</button>`).join("")}</div>
      ${kinds(t => `<div class="hm-kind">${HM_KINDS[t]}</div><div class="hm-tray">${Object.keys(HM_P).filter(k => HM_P[k].t === t).map(step).join("")}</div>`)}</details>
    ${log ? `<details${HM.logOpen ? " open" : ""} id="hmLog"><summary>Placing order</summary><ol>${log}</ol></details>` : ""}
    <details${HM.limOpen ? " open" : ""} id="hmLim"><summary>Placement limits</summary><p>Place all Large Buildings, then Small Buildings, then Scatter, taking turns.</p><ol><li>Up to 2 Large and 2 Small Buildings per Segment (the yellow lines).</li><li>1 clear cube between Large Buildings in the same Segment.</li><li>Small Buildings can stand on Large ones, and stay 1 clear cube from the board edge.</li><li>1 piece of Scatter per cube, on any level.</li><li>Respawn Points stay clear.</li></ol><p>A number in a yellow ring is how many cubes high the stack is. The official tournament layouts do not follow all of these limits.</p></details>
  </div></div>`;
}
function hmRender() {
  const e = HM.el, a = e.querySelector(".hm-side"), b = e.querySelector(".hm-main"), y = a ? a.scrollTop : 0, z = b ? b.scrollTop : 0;
  e.innerHTML = hmHtml();
  e.querySelector(".hm-side").scrollTop = y; e.querySelector(".hm-main").scrollTop = z;
  hmSave();
}
function hmReset(m) { Object.assign(m, hmBlank(m.sc)); HM.sel = null; HM.pick = null; HM.rot = 0; }
function hmRollOff(m) {
  let a, b;
  const W = [];
  do { a = hmRnd(8) + 1; b = hmRnd(8) + 1; W.push([a, b]); } while (a === b);
  m.roll = [a, b]; m.first = a > b ? 0 : 1;
  return W;
}
function hmStart(kind) {
  if (HM.busy) return;
  const m = hmMap();
  if (kind !== "op" && !Object.values(HM.s.kit).some(n => n > 0)) { toast("Add some terrain first"); return; }
  hmReset(m);
  const W = hmRollOff(m);
  if (kind === "op") hmOfficial(m);
  const go = () => { HM.busy = false; if (kind === "gen") hmAuto(m); else m.hand = true; hmRender(); };
  HM.busy = true;
  if (!HM.s.dice || !pcDice(() => W.map(([a, b], i) => ({label: i ? "Tied, roll again" : "Who places first?", dice: [fpD8(a, 1, a > b), fpD8(b, 0, b > a)], who: -1, res: a === b ? "Tied" : `${a > b ? "Red" : "Blue"} places first`})), `<b>${hmTeam(m.first)} places first</b><small>Red rolled ${m.roll[0]}, Blue rolled ${m.roll[1]}</small>`, null, go, "hf")) go();
  else hmRender();
}
function hmAll() {
  const S = hmShuffle(Object.keys(HM_OP));
  HM.s.maps.forEach((m, i) => { m.sc = S[i % S.length]; hmReset(m); hmRollOff(m); hmAuto(m); });
}
function hmTake(m, i) {
  const p = m.pc[i], C = hmCells(p.k, p.x, p.y, p.r);
  m.pc = m.pc.filter(q => q !== p && !(HM_P[p.k].t !== "T" && !q.o && "LST".indexOf(HM_P[q.k].t) > "LST".indexOf(HM_P[p.k].t) && hmHas(C, q.x, q.y)));
}
function hmPrint() {
  const m = hmMap(), M = hmMarks(m, true), w = window.open("", "_blank");
  if (!w) { toast("Allow pop-ups to print the map"); return; }
  const L = m.pc.map((p, i) => ({p, i})).sort((a, b) => a.p.z - b.p.z), F = `font-family="Arial,sans-serif" text-anchor="middle"`;
  const shp = L.map(({p, i}) => {
    const P = HM_P[p.k], x = p.x * 100, y = p.y * 100, W = P.t === "L" ? (p.r % 2 ? 100 : 200) : 100, H = P.t === "L" ? (p.r % 2 ? 200 : 100) : 100;
    if (P.wall) return hmWallSides(p.r).map(s => { const q = {l: [7, 3, 7, 97], r: [93, 3, 93, 97], t: [3, 7, 97, 7], b: [3, 93, 97, 93]}[s]; return `<line x1="${x + q[0]}" y1="${y + q[1]}" x2="${x + q[2]}" y2="${y + q[3]}" stroke="#222" stroke-width="10"/>`; }).join("") + `<text x="${x + [p.z ? 58 : 24, 76, 76, 24][p.r % 4]}" y="${y + (p.r % 4 < 2 ? 36 : 84)}" font-size="22" ${F}>${i + 1}</text>`;
    if (P.t === "T") return `<circle cx="${x + 50}" cy="${y + 50}" r="21" fill="#fff" stroke="#222" stroke-width="3"/><text x="${x + 50}" y="${y + 58}" font-size="24" ${F}>${i + 1}</text>`;
    const d = p.z ? 14 : 4;
    return `<rect x="${x + d}" y="${y + d}" width="${W - 2 * d}" height="${H - 2 * d}" fill="${P.t === "L" ? "#bbb" : "#ddd"}" stroke="#222" stroke-width="5"/><text x="${x + 26}" y="${y + 38}" font-size="24" font-weight="700" ${F}>${i + 1}</text>`;
  }).join("");
  const n = m.sc ? HM_SC[m.sc].n : "Empty board";
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(n)} map</title><style>@page{margin:.4in}body{font:12px/1.4 Arial,sans-serif;color:#111;margin:0}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}h1{font-size:20px;text-align:center;margin:0 0 6px}svg{display:block;width:6.4in;margin:0 auto}ol{columns:3;margin:10px 0;padding-left:26px}.foot{text-align:center;color:#888;font-size:9px}</style></head><body><h1>Halo: Flashpoint map${HM.s.maps.length > 1 ? `, game ${HM.s.cur + 1}` : ""}: ${esc(n)}</h1>
  <svg viewBox="-76 -76 928 928"><rect width="800" height="800" fill="#fff" stroke="#111" stroke-width="4"/>${M.under}<path d="${Array.from({length: 7}, (_, i) => `M${i * 100 + 100} 0V800M0 ${i * 100 + 100}H800`).join("")}" stroke="#aaa"/><path d="M400 0V800M0 400H800" stroke="#555" stroke-width="3" stroke-dasharray="14 10"/>${shp}${M.over}<g font-size="20" ${F}>${Array.from({length: 8}, (_, i) => `<text x="${i * 100 + 50}" y="-52">${"ABCDEFGH"[i]}</text><text x="-60" y="${i * 100 + 58}">${i + 1}</text>`).join("")}</g></svg>
  <ol>${m.pc.map(p => `<li>${esc(HM_P[p.k].n)}, ${hmGrid(p.x, p.y)}${p.z ? `, level ${p.z + 1}` : ""}</li>`).join("")}</ol><div class="foot">Created by Ian McGonigal · Halo: Flashpoint © Mantic Games and Microsoft</div></body></html>`);
  w.document.close();
  setTimeout(() => { w.focus(); w.print(); }, 300);
}
function hmClose() { HM.el.classList.remove("open"); document.body.classList.remove("noscroll"); }
function hmClick(e) {
  if (HM.busy) return;
  const q = a => e.target.closest(`[${a}]`), m = hmMap(), s = HM.s;
  let x;
  if ((x = q("data-hmcur"))) { s.cur = +x.dataset.hmcur; HM.sel = HM.pick = null; hmRender(); return; }
  if ((x = q("data-hmkit"))) { s.kit = {...HM_KITS[x.dataset.hmkit][1]}; hmRender(); return; }
  if ((x = q("data-hmk"))) { const [k, d] = x.dataset.hmk.split(":"); s.kit[k] = Math.max(0, Math.min(12, (s.kit[k] || 0) + +d)); hmRender(); const b = HM.el.querySelector(`[data-hmk="${k}:${d}"]`); if (b) b.focus({preventScroll: true}); return; }
  if ((x = q("data-hmpick"))) {
    const k = x.dataset.hmpick;
    HM.sel = null; HM.pick = HM.pick === k ? null : k;
    if (HM.pick) { const S = hmSpots(m, k); HM.rot = S.length ? S[0][2] : 0; }
    hmRender(); return;
  }
  if ((x = q("data-cell"))) {
    const [cx, cy] = x.dataset.cell.split(",").map(Number);
    if (HM.pick) { hmPut(m, HM.pick, cx, cy, HM.rot); HM.pick = null; }
    else if (m.pc[HM.sel]) {
      const p = m.pc[HM.sel], n = m.pc.length, at = HM.sel;
      if (p.x === cx && p.y === cy && p.r === HM.rot) { HM.sel = null; hmRender(); return; }
      hmTake(m, at);
      if (n - m.pc.length > 1) toast("Pieces standing on it went back to the list");
      const q2 = {...p, x: cx, y: cy, r: HM.rot, z: HM_P[p.k].t === "L" ? 0 : hmTopZ(m, cx, cy)};
      m.pc.splice(Math.min(at, m.pc.length), 0, q2);
      HM.sel = null;
    }
    hmRender(); return;
  }
  if ((x = q("data-pc"))) { const i = +x.dataset.pc; if (HM.pick) return; HM.sel = HM.sel === i ? null : i; HM.rot = m.pc[i].r; hmRender(); return; }
  if (!(x = q("data-hm"))) return;
  const A = {
    close: hmClose, rules: () => openRules(RCH.findIndex(c => c.t === "Map Generator Guide")), print: hmPrint,
    gen: () => hmStart("gen"), hand: () => hmStart("hand"), op: () => hmStart("op"), all: () => { hmAll(); hmRender(); },
    desel: () => { HM.sel = HM.pick = null; hmRender(); },
    del: () => { hmTake(m, HM.sel); HM.sel = null; hmRender(); },
    undo: () => { if (m.pc.length && !m.pc[m.pc.length - 1].o) m.pc.pop(); hmRender(); },
    skip: () => { const p = hmPhase(m); if (p) m.skip[p] = 1; hmRender(); },
    rest: () => { hmAutoRest(m, m.skip); m.hand = false; hmRender(); },
    rot: () => {
      const n = HM_P[HM.pick || m.pc[HM.sel].k].wall ? 4 : 2;
      HM.rot = (HM.rot + 1) % n;
      if (HM.sel != null) { const p = m.pc[HM.sel], mm = {...m, pc: m.pc.filter(o => o !== p)}; if (!hmWhy(mm, p.k, p.x, p.y, HM.rot) && !m.pc.some(o => o !== p && o.z > p.z && hmHas(hmCells(p.k, p.x, p.y, p.r), o.x, o.y))) p.r = HM.rot; }
      hmRender();
    },
    play: () => { FP.setup.ter = "m"; FP.setup.scn = String(HM_SC[m.sc].book); if (FP.g && FP.g.phase !== "over") toast("Finish or leave the current battle to use this map"); fpOpen(); }
  };
  if (A[x.dataset.hm]) A[x.dataset.hm]();
}
function hmAutoRest(m, skip) {
  const kit = HM.s.kit;
  HM.s.kit = Object.fromEntries(Object.entries(kit).map(([k, n]) => [k, skip[HM_P[k].t] ? 0 : n]));
  hmAuto(m);
  HM.s.kit = kit;
}
function hmChange(e) {
  const t = e.target, s = HM.s;
  if (t.id === "hmN") { const n = +t.value; while (s.maps.length < n) s.maps.push(hmBlank(Object.keys(HM_OP)[s.maps.length % 8])); s.maps.length = n; s.cur = Math.min(s.cur, n - 1); HM.sel = HM.pick = null; hmRender(); }
  if (t.id === "hmSc") { const m = hmMap(); m.sc = t.value; HM.sel = HM.pick = null; if (m.op) hmReset(m); hmRender(); }
  if (t.id === "hmDice") { s.dice = t.checked; hmSave(); }
}
function hmOpen() {
  if (!HM.el) {
    const el = HM.el = document.createElement("div");
    el.className = "hm"; el.id = "hm";
    el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Halo: Flashpoint map generator");
    document.body.appendChild(el);
    el.addEventListener("click", hmClick);
    el.addEventListener("change", hmChange);
    el.addEventListener("toggle", e => { const k = {hmKit: "kitOpen", hmLog: "logOpen", hmLim: "limOpen"}[e.target.id]; if (k) HM[k] = e.target.open; }, true);
  }
  if (!HM.s) hmLoad();
  hmRender();
  HM.el.classList.add("open");
  document.body.classList.add("noscroll");
}
function hmPlayMap() {
  if (!HM.s) hmLoad();
  const m = hmMap();
  return m && m.pc.length ? hmTerrain(m) : null;
}
