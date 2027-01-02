const NET_K = ["vg", "ff", "aw", "db", "ds", "hf", "dz", "ss", "k4", "kh", "ar", "ew"], NET_R = {};
const NET = {want: false, far: false, name: "", k: null, up: false, pc: null, dc: null, hi: null, step: null, code: "", err: "", foe: null, sent: "", gid: null, side: 0, n: 0, base: null, ans: [], X: null, seen: null, askS: 0, s: 0, inq: [], buf: "", lost: 0, cam: null, oid: 0, fixes: 0, end: null, over: null, app: false};
const NET_STUN = [{urls: ["stun:stun.l.google.com:19302", "stun:stun.cloudflare.com:3478"]}];
const NET_CUT = 12000, NET_LATE = 30000;
try { NET.want = localStorage.getItem("mantic_net_on") === "1"; NET.far = localStorage.getItem("mantic_net_far") === "1"; NET.name = localStorage.getItem("mantic_net_name") || ""; } catch (e) {}
const netLS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; };
const pcNetG = g => !!(g && g.pnp && g.pnp.net);
const pcNetWant = k => !!(NET.want && NET_R[k]);
const netFoe = () => NET.hi ? NET.hi.name : "the other player";
const netMy = () => pcName1(NET.name, 0);
const netRec = k => { try { return JSON.parse(netLS("mantic_net_" + k) || "null"); } catch (e) { return null; } };

function pcNetReg(k, r) { NET_R[k] = r; }

function netB64(u) { return btoa(String.fromCharCode(...u)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
function netUn64(s) { return Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)); }
function netPack(sdp, ans, k, oid) {
  const f = (r, e) => { const m = sdp.match(r); if (!m) throw new Error(e); return m[1]; }, str = s => [s.length, ...[...s].map(c => c.charCodeAt(0))];
  const fp = f(/a=fingerprint:sha-256 (\S+)/i, "fp").split(":").map(x => parseInt(x, 16)), C = [];
  for (const m of sdp.matchAll(/a=candidate:\S+ 1 udp \d+ (\S+) (\d+) typ (host|srflx)/gi)) {
    const a = m[1], p = +m[2], t = m[3] === "srflx" ? 16 : 0, pt = [p >> 8, p & 255];
    if (/\.local$/.test(a)) { const h = a.replace(/\.local$|-/g, ""); if (/^[0-9a-f]{32}$/i.test(h)) C.push([t, ...h.match(/../g).map(x => parseInt(x, 16)), ...pt]); }
    else if (/^\d+(\.\d+){3}$/.test(a)) C.push([t | 1, ...a.split(".").map(Number), ...pt]);
    else if (a.includes(":") && !/^fe80/i.test(a)) { const [l, r] = a.split("::"), L = l ? l.split(":") : [], R = r ? r.split(":") : [], W = r == null ? L : L.concat(Array(8 - L.length - R.length).fill("0"), R); if (W.length === 8) C.push([t | 2, ...W.flatMap(x => { const n = parseInt(x, 16) || 0; return [n >> 8, n & 255]; }), ...pt]); }
  }
  if (!C.length) throw new Error("none");
  C.sort((a, b) => (b[0] & 16) - (a[0] & 16));
  const keep = C.filter(c => c[0] & 16).slice(0, 2).concat(C.filter(c => !(c[0] & 16)).slice(0, 5));
  const b = [(1 << 4) | NET_K.indexOf(k), (ans ? 1 : 0) | (NET.far ? 2 : 0), oid, ...fp, ...str(f(/a=ice-ufrag:(\S+)/, "u")), ...str(f(/a=ice-pwd:(\S+)/, "p")), keep.length, ...keep.flat()];
  b.push(b.reduce((s, x) => (s * 31 + x) & 255, 7));
  return netB64(b);
}
function netUnpack(code) {
  const b = [...netUn64(code)];
  let i = 0;
  const chk = b.pop();
  if (b.length < 60 || b.reduce((s, x) => (s * 31 + x) & 255, 7) !== chk || b[0] >> 4 !== 1) throw new Error("code");
  const k = NET_K[b[0] & 15], fl = b[1], oid = b[2];
  i = 3;
  const take = n => b.slice(i, i += n), str = () => String.fromCharCode(...take(b[i++])), hx = x => x.toString(16).padStart(2, "0");
  const fp = take(32).map(x => hx(x).toUpperCase()).join(":"), uf = str(), pw = str(), n = b[i++], C = [];
  if (!/^[\w+/-]+$/.test(uf) || !/^[\w+/-]+$/.test(pw)) throw new Error("code");
  for (let j = 0; j < n; j++) {
    const t = b[i++], y = t & 15, a = take(y === 1 ? 4 : 16), p = take(2), port = p[0] * 256 + p[1], h = a.map(hx).join("");
    const ip = y === 1 ? a.join(".") : y === 2 ? h.match(/..../g).join(":") : `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}.local`;
    C.push(`a=candidate:${j + 1} 1 udp ${(t & 16 ? 1677729535 : 2113937151) - j} ${ip} ${port} typ ${t & 16 ? `srflx raddr ${y === 2 ? "::" : "0.0.0.0"} rport 0` : "host"}`);
  }
  const ans = !!(fl & 1);
  return {k, ans, far: !!(fl & 2), oid, sdp: ["v=0", `o=- ${1e9 + oid} 2 IN IP4 127.0.0.1`, "s=-", "t=0 0", "a=group:BUNDLE 0", "m=application 9 UDP/DTLS/SCTP webrtc-datachannel", "c=IN IP4 0.0.0.0", ...C, `a=ice-ufrag:${uf}`, `a=ice-pwd:${pw}`, `a=fingerprint:sha-256 ${fp}`, `a=setup:${ans ? "passive" : "active"}`, "a=mid:0", "a=sctp-port:5000", "a=max-message-size:262144", ""].join("\r\n")};
}
function netFind(t) {
  const s = String(t || ""), ok = c => { try { return !!netUnpack(c); } catch (e) { return false; } };
  const L = [/#(?:join|reply)=([\w-]{80,})/.exec(s), ...s.matchAll(/(?:^|\s)([\w-]{80,})(?=\s|$)/g), s.replace(/\s+/g, "").match(/(?:#(?:join|reply)=)?([\w-]{80,})$/)].filter(Boolean).map(m => m[1]);
  return L.find(ok) || L[L.length - 1] || null;
}

function netClose() {
  netCamOff();
  const pc = NET.pc;
  Object.assign(NET, {pc: null, dc: null, up: false, buf: "", inq: [], hi: null, sent: "", foe: null, lost: 0});
  clearInterval(NET.beat); NET.beat = 0;
  if (pc) { pc.onconnectionstatechange = null; try { pc.close(); } catch (e) {} }
  if (NET.wl) { NET.wl.release().catch(() => {}); NET.wl = null; }
}
function netPc() {
  netClose();
  const pc = NET.pc = new RTCPeerConnection({iceServers: NET.far ? NET_STUN : []}), dc = NET.dc = pc.createDataChannel("m", {negotiated: true, id: 0});
  dc.onopen = () => { if (NET.pc === pc) netOpen(); };
  dc.onclose = () => { if (NET.pc === pc) netLost(1); };
  dc.onmessage = ev => { if (NET.pc === pc) netIn(ev.data); };
  pc.onconnectionstatechange = () => { if (NET.pc === pc && /failed|closed/.test(pc.connectionState) && !(NET.step === "reply" && pc.connectionState === "failed")) netLost(1); };
  return pc;
}
function netGather(pc) {
  return new Promise(r => {
    const t = setTimeout(r, NET.far ? 6000 : 3000);
    const f = () => { if (pc.iceGatheringState === "complete") { clearTimeout(t); r(); } };
    pc.addEventListener("icegatheringstatechange", f); f();
  });
}
function netRole(r) { if (r != null) NET.role = r; if (!NET.gid) NET.side = NET.role || 0; }
async function netHost(again) {
  NET.step = "wait"; NET.err = ""; netDraw();
  netRole(0);
  try {
    const pc = netPc();
    await pc.setLocalDescription();
    await netGather(pc);
    if (NET.pc !== pc) return;
    NET.oid = crypto.getRandomValues(new Uint8Array(1))[0];
    NET.code = netPack(pc.localDescription.sdp, 0, NET.k, NET.oid);
    netLS("mantic_net_reply", null);
    NET.step = "host";
  } catch (e) { if (again !== 1 && e && e.message !== "none") { await netHost(1); return; } netFail(e); return; }
  netDraw();
}
async function netUse(text) {
  const c = netFind(text);
  let d;
  try { if (!c) throw 0; d = netUnpack(c); } catch (e) { NET.err = "That is not a complete code. Copy all of it and try again."; netDraw(); return; }
  if (!d.k || !NET_R[d.k]) { NET.err = "That code is for a game this version cannot play online. Reload the page on both devices."; netDraw(); return; }
  netCamOff();
  if (d.ans) {
    if (NET.step !== "host" || !NET.pc) { NET.err = "That is a reply code. It goes into the device that is hosting."; netDraw(); return; }
    if (d.oid !== NET.oid || d.k !== NET.k) { NET.err = "That reply belongs to an older invitation. Ask the other player to open the newest one."; netDraw(); return; }
    try { await NET.pc.setRemoteDescription({type: "answer", sdp: d.sdp}); NET.step = "link"; NET.err = ""; netSlow(NET.pc); } catch (e) { netFail(e); return; }
    netDraw(); return;
  }
  if (NET.step === "host" && d.oid === NET.oid) { NET.err = "That is your own invitation. Paste the code the other player sends back."; netDraw(); return; }
  if (d.k !== NET.k) { netGame(d.k, "#join=" + c); return; }
  NET.far = d.far; NET.step = "wait"; NET.err = ""; netDraw();
  netRole(1);
  try {
    const pc = netPc();
    await pc.setRemoteDescription({type: "offer", sdp: d.sdp});
    await pc.setLocalDescription();
    await netGather(pc);
    if (NET.pc !== pc) return;
    NET.code = netPack(pc.localDescription.sdp, 1, NET.k, d.oid);
    NET.step = "reply";
    netHold(pc, d.sdp);
  } catch (e) { netFail(e); return; }
  netDraw();
}
function netHold(pc, sdp) {
  const L = sdp.match(/candidate:.*/g) || [], t = setInterval(() => {
    if (NET.pc !== pc || NET.up || NET.step !== "reply") { clearInterval(t); return; }
    L.forEach(c => pc.addIceCandidate({candidate: c, sdpMid: "0"}).catch(() => {}));
  }, 5000);
}
function netSlow(pc) { setTimeout(() => { if (NET.pc === pc && !NET.up && NET.step === "link") { NET.err = NET.far ? "No link yet. One of the two networks may block direct connections. Try the same Wi-Fi, or a phone hotspot." : "No link yet. Check that both devices are on the same Wi-Fi, and that it is not a guest network."; netDraw(); } }, 15000); }
function netFail(e) {
  netClose();
  NET.step = "start";
  NET.err = typeof RTCPeerConnection === "undefined" ? "This browser cannot make a direct connection." : e && e.message === "none" ? "This device found no network to use. Check the Wi-Fi and try again." : "The connection could not be set up. Try again.";
  netDraw();
}
function netGame(k, hash) { store(false, "ewp.game", k); location.hash = hash; location.reload(); }

function netOpen() {
  clearInterval(NET.beat);
  NET.last = Date.now();
  NET.beat = setInterval(netBeat, 2500);
  netHi();
  netWake();
}
function netWake() { if (navigator.wakeLock && NET.pc && document.visibilityState === "visible") navigator.wakeLock.request("screen").then(w => { NET.wl = w; }).catch(() => {}); }
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") { if (NET.up) netWake(); netMail(); if (NET.beat) netBeat(); } });
function netBeat() {
  netSend({t: "p"});
  if (NET.up && Date.now() - NET.last > NET_CUT) netLost(0);
}
function netSend(m) {
  const dc = NET.dc;
  if (!dc || dc.readyState !== "open") return false;
  const s = JSON.stringify(m);
  try { for (let i = 0; i < s.length; i += 12000) dc.send((i + 12000 < s.length ? "+" : ".") + s.slice(i, i + 12000)); } catch (e) { return false; }
  return true;
}
function netClean(v) {
  if (typeof v === "string") return v.replace(/[<>]/g, "").replace(/"(?=\s*\w+\s*=)/g, "");
  if (Array.isArray(v)) return v.map(netClean);
  if (v && typeof v === "object") { const o = {}; Object.keys(v).forEach(k => { if (k !== "__proto__") o[netClean(k)] = netClean(v[k]); }); return o; }
  return v;
}
function netIn(d) {
  NET.last = Date.now();
  if (typeof d !== "string") return;
  NET.buf += d.slice(1);
  if (d[0] === "+") { if (NET.buf.length > 2e7) netClose(); return; }
  let m;
  try { const {base, g, l, ...o} = JSON.parse(NET.buf); m = {...netClean(o), base, g, l}; } catch (e) { m = null; }
  NET.buf = "";
  if (!m) return;
  if (!NET.up && NET.hi && m.t !== "hi") { NET.up = true; netHi(); netUpd(); }
  const f = {m: netGotMir, d: netGotMir, qa: netGotQa, hi: netGotHi, l: netGotList, a: netGotAns, s: netGotSync, q: () => netSync(), o: netGotOver, x: netGotBye}[m.t];
  if (f) f(m);
}
function netHi() {
  const r = NET.gid ? null : NET.rec;
  if (r) { NET.gid = r.gid; NET.side = r.side; NET.n = r.n; NET.base = r.base; NET.ans = r.ans; }
  const g = NET.X && NET.X.g, live = !!(NET.gid && pcNetG(g) && g.pnp.net.gid === NET.gid);
  netSend({t: "hi", ver: APP_VERSION, name: netMy(), k: NET.k, gid: NET.gid, side: NET.side, n: NET.n, live, ck: live ? netCk(g) : null});
}
function netCk(g) { const c = pcClockOf(g); return c ? [c.s, pcClockLeft(g)] : null; }
function netGotHi(m) {
  if (m.ver !== APP_VERSION) { netClose(); NET.step = "start"; NET.err = "The two devices run different versions of the portal. Reload the page on both, then connect again."; NET.show = true; netDraw(); return; }
  const was = NET.up, X = NET.X = NET_R[NET.k].X, live = !!(NET.gid && pcNetG(X.g));
  NET.hi = {name: pcName1(m.name, 1)};
  NET.up = true; NET.lost = 0; NET.step = null; NET.err = "";
  if (!was) { NET.show = false; toast(`Connected to ${netFoe()}.`); }
  if (NET.gid || m.gid) {
    const mine = NET.gid && (!m.gid || m.gid === NET.gid);
    if (NET.gid && m.gid && m.gid !== NET.gid) { NET.gid = null; NET.rec = null; netRole(); toast("These two devices hold different games. Start a new one."); if (X.g) netLobby0(X); }
    else if (mine) {
      const lead = !m.gid || NET.n > m.n || (NET.n === m.n && (live !== m.live ? live : NET.side === 0));
      if (lead) { if (!live) netLoad(NET.rec || netRec(NET.k)); if (!m.live || NET.n !== m.n) netSync(); }
      if (live && m.ck && NET.n === m.n) { const c = pcClockOf(X.g); if (c && c.s === m.ck[0]) { const d = pcClockLeft(X.g) - m.ck[1]; if (d > 0) c.left -= d; } }
    }
  }
  netUpd();
}
function netUpd() {
  const r = NET_R[NET.k];
  netDraw();
  if (!r) return;
  if (NET.up && pcNetG(r.X.g)) pcClockGo();
  if (r.mir && NET.up && NET.drv && r.q && r.q()) NET.mlast = "";
  if (r.mir && NET.up && pcNetG(r.X.g) && !NET.drv && !NET.q && NET.s === NET.side && r.X.g.phase !== "over") { netMirLoad(r.X.g, 1); return; }
  r.render();
}
function netLost(hard) {
  const was = NET.up;
  NET.up = false;
  if (!NET.lost) NET.lost = Date.now();
  if (hard) { clearInterval(NET.beat); NET.beat = 0; const pc = NET.pc; NET.pc = NET.dc = null; NET.sent = ""; if (pc) { pc.onconnectionstatechange = null; pc.close(); } }
  if (NET.wl) { NET.wl.release().catch(() => {}); NET.wl = null; }
  if (was || hard) {
    const r = NET_R[NET.k], g = r && r.X.g;
    if (pcNetG(g) && g.phase !== "over") { NET.show = true; NET.step = hard ? "start" : "pause"; }
    else if (hard) { NET.foe = null; NET.hi = null; NET.step = "start"; if (was) toast("The connection ended."); else if (NET.show) NET.err = "The link did not come up. Make a new invitation and try again."; }
    netUpd();
  }
}

function pcNetLobby(k) {
  const r = NET_R[k];
  if (!NET.up || NET.k !== k || NET.side !== 1 || r.X.g) return;
  const l = JSON.stringify(r.get());
  if (l !== NET.sent) { NET.sent = l; netSend({t: "l", l}); }
}
function netGotList(m) {
  const r = NET_R[NET.k];
  try { NET.foe = netClean(JSON.parse(m.l)); if (!r.X.g) r.render(); } catch (e) { NET.foe = null; if (!r.X.g) r.render(); }
}
function pcNetStart(X) {
  const g = X.g;
  if (!pcNetWant(NET.k) || !NET_R[NET.k] || NET_R[NET.k].X !== X) return false;
  if (!NET.up || !g.pnp) return false;
  pcCoverOff();
  NET.gid = netB64(crypto.getRandomValues(new Uint8Array(9)));
  Object.assign(NET, {X, side: 0, n: 0, ans: [], seen: null, inq: [], end: null, over: null, rec: null});
  g.pnp = {n: [netMy(), netFoe()], seat: 0, tl: g.pnp ? g.pnp.tl : 0, ck: null, tk: null, net: {gid: NET.gid}};
  if (g.pnp.n[0] === g.pnp.n[1]) g.pnp.n[1] += " 2";
  NET.base = JSON.stringify(g);
  netSync();
  netLoad(NET);
  return true;
}
function netPn(g) {
  const p = JSON.parse(JSON.stringify(g.pnp));
  ["tk", "ck"].forEach(k => { const c = g.pnp[k]; if (c && c.at) { p[k].left = Math.max(0, c.left - (Date.now() - c.at)); p[k].at = 0; } });
  return p;
}
function netSync() {
  const g = NET.X && NET.X.g;
  netSend({t: "s", gid: NET.gid, side: 1 - NET.side, n: NET.n, base: NET.base, ans: NET.ans, over: g && g.phase === "over" ? 1 : 0, p: pcNetG(g) ? netPn(g) : null});
}
function netGotSync(m) {
  if (typeof m.base !== "string" || (m.side !== 0 && m.side !== 1)) return;
  Object.assign(NET, {gid: m.gid, side: m.side, rec: null, end: null});
  netLoad(m);
}
function netLoad(d) {
  if (!d) return;
  const r = NET_R[NET.k], X = NET.X = r.X, g = netClean(JSON.parse(d.base)), p = d.p || (X.g && X.g.pnp && X.g.pnp.net && X.g.pnp.net.gid === NET.gid ? netPn(X.g) : g.pnp);
  g.pnp = {...p, seat: NET.side, net: {gid: NET.gid}};
  if (r.mir) {
    Object.assign(NET, {n: d.n, base: d.base, ans: [], mq: [], mshow: false});
    const el = document.getElementById(r.el);
    if (!el || !el.classList.contains("open")) r.open();
    netMirLoad(g);
    netKeep();
    return;
  }
  Object.assign(NET, {n: d.n - d.ans.length, base: d.base, ans: [], seen: null, inq: NET.inq.filter(q => q.n >= d.n), over: null});
  const el = document.getElementById(r.el);
  if (!el || !el.classList.contains("open")) r.open();
  if (X.timer) clearTimeout(X.timer);
  Object.assign(X, {menu: null, wait: null, ask: null, gen: null, saved: g});
  const L = d.ans.slice(), fast = X.fast;
  if (L.length) { X.fast = true; PNP.rep = true; }
  try {
    r.resume();
    NET.app = true;
    L.forEach(v => { const a = X.ask || X.wait; if (!a) return; X.ask = a; X.wait = null; NET.n++; NET.ans.push(v); r.answer(v); });
  } finally { NET.app = false; PNP.rep = false; X.fast = fast; }
  X.notes = []; X.rq = [];
  netKeep();
  if (r.fix) r.fix();
  r.render();
}
function netKeep() { if (NET.gid) netLS("mantic_net_" + NET.k, JSON.stringify({gid: NET.gid, side: NET.side, n: NET.n, base: NET.base, ans: NET.ans})); }
function netHash(g) {
  const {pnp, log, ...o} = g, r = NET_R[NET.k];
  (r.skip || []).forEach(k => delete o[k]);
  return pcHash(JSON.stringify(o, (k, v) => typeof v === "number" ? Math.round(v * 99.0371) : v));
}

function pcNetAsk(X) {
  const g = X.g;
  if (!pcNetG(g) || NET.X !== X || g.pnp.net.gid !== NET.gid) {
    if (pcNetG(g) && X.ask && !X.ask.local) { X.wait = X.ask; X.ask = null; }
    if (pcNetG(g) && g.phase !== "over" && !PNP.rep) setTimeout(() => netBack(X, g), 0);
    queueMicrotask(netChip); return;
  }
  const r = NET_R[NET.k];
  if (r.mir) { setTimeout(netMir, 0); queueMicrotask(netMirUi); return; }
  if (g.phase === "over") {
    X.wait = null;
    if (NET.over !== g) { NET.over = g; NET.n++; NET.base = JSON.stringify(g); NET.ans = []; netKeep(); netSend({t: "o", gid: NET.gid, g: NET.base}); }
    queueMicrotask(netChip); return;
  }
  if (X.ask && !X.ask.local && X.ask !== NET.seen) {
    NET.seen = X.ask; NET.askS = NET.s; NET.rs = g.rs;
    NET.h0 = X.ask.k === "dep" && r.dep ? netHash(g) : 0;
    if (r.cp ? r.cp(X.ask) : X.ask.k === "turn" || X.ask.k === "dep") { NET.base = JSON.stringify(g); NET.ans = []; netKeep(); }
  }
  if (X.ask && !X.ask.local && (NET.askS !== NET.side || !NET.up)) { X.wait = X.ask; X.ask = null; }
  else if (!X.ask && X.wait && NET.up && NET.askS === NET.side) { X.ask = X.wait; X.wait = null; }
  if ((NET.inq.length && X.wait) || (NET.end && (X.wait || X.ask))) setTimeout(netDrain, 0);
  queueMicrotask(netChip);
}
function pcNetOut(X, v) {
  if (!pcNetG(X.g) || (X.ask && X.ask.local)) return v;
  const r = NET_R[NET.k], dep = X.ask && X.ask.k === "dep" && r.dep;
  if (dep && NET.app) { r.undep(X.ask.side, v.d); v = v.v; }
  else if (dep) v = {d: r.dep(X.ask.side), v};
  v = v === undefined ? null : JSON.parse(JSON.stringify(v));
  if (NET.rs !== undefined) X.g.rs = NET.rs;
  if (NET.app) return v;
  netSend({t: "a", n: NET.n, v, h: NET.h0 || netHash(X.g), c: netCk(X.g)});
  NET.ans.push(v); NET.n++;
  netKeep();
  return dep ? v.v : v;
}
function netGotAns(m) { if (m.n >= NET.n) { NET.inq.push(m); netDrain(); } else if (NET.side === 0) netSync(); }
function netDrain() {
  const X = NET.X;
  if (!X || !pcNetG(X.g)) return;
  if (NET.end && (X.wait || X.ask)) { const e = NET.end; NET.end = null; netEnd(X, e); return; }
  if (!X.wait) { if (X.ask && NET.inq.length && !X.ask.local) { const q = NET.inq[0]; if (q.n <= NET.n) { NET.inq = []; netFix(); } } return; }
  const m = NET.inq.shift();
  if (!m) return;
  if (m.n < NET.n) { netDrain(); return; }
  if (m.n > NET.n || NET.askS === NET.side || m.h !== netHash(X.g)) { NET.inq = []; netFix(); return; }
  const c = pcClockOf(X.g);
  if (c && m.c && m.c[0] === c.s) { c.left = m.c[1]; if (c.at) c.at = Date.now(); }
  X.ask = X.wait; X.wait = null;
  NET.ans.push(m.v); NET.n++;
  netKeep();
  NET.app = true;
  try { NET_R[NET.k].answer(m.v); } finally { NET.app = false; }
}
function netFix() {
  NET.fixes++;
  if (NET.side) { netSend({t: "q"}); return; }
  netSync();
  netLoad({n: NET.n, base: NET.base, ans: NET.ans});
}
function netMirOff() {
  const r = NET_R[NET.k], g = r && r.mir && NET.X === r.X && r.X.g;
  return !!(g && pcNetG(g) && g.phase !== "over" && !(NET.up && (NET.drv || NET.q) && NET.s === NET.side));
}
function netMirUi() {
  const r = NET_R[NET.k], el = document.getElementById(r.el), off = netMirOff();
  if (!el) return;
  el.classList.toggle("pc-noff", off);
  if (off) el.querySelectorAll(".sk-left button, .sk-bbar button").forEach(b => { if (!netMirFree(b)) b.disabled = true; });
  queueMicrotask(netChip);
}
function netMirFree(b) {
  const r = NET_R[NET.k], d = b.dataset;
  if (r.at in d) return r.ok.includes(d[r.at]);
  return !(r.no || []).some(q => q in d);
}
function netMirStrip(g) { const {pnp, ...o} = g; return JSON.stringify(o); }
function netMir() {
  const X = NET.X, r = NET_R[NET.k], g = X && X.g;
  if (!r || !r.mir || !pcNetG(g) || g.pnp.net.gid !== NET.gid || X.fast) return;
  const over = g.phase === "over", w = X.busy || over ? null : r.now();
  if (over) { X.timer && clearTimeout(X.timer); NET.q = 0; if (NET.over === g) return; NET.over = g; }
  else {
    if (!w) return;
    NET.s = w.s;
    if (!NET.drv) { netMirUi(); return; }
  }
  const q = !over && r.q && w.s !== NET.side ? r.q() : null, j = netMirStrip(g) + (q ? `|${JSON.stringify(q)}` : "");
  if (j !== NET.mlast || over) {
    NET.mlast = j; NET.n++; NET.base = JSON.stringify(g); NET.ans = [];
    netKeep();
    const u = {};
    (r.ui || []).forEach(k => { u[k] = X[k] == null ? null : X[k]; });
    netSend({t: "m", gid: NET.gid, n: NET.n, g: NET.base, p: netPn(g), u, q, o: over ? 1 : 0});
  }
  if (!over && w.s !== NET.side && NET.up && !q) { NET.drv = false; r.off(); r.render(); }
  else netMirUi();
}
function netMirLoad(g, keep, q) {
  const r = NET_R[NET.k], X = r.X, view = pcNetG(X.g) ? X.view : null;
  NET.X = X; NET.q = q ? NET.n : 0;
  if (!keep) { clearTimeout(X.timer); X.busy = false; }
  X.g = g; X.saved = null;
  if (r.q) r.qs(q || null);
  NET.mlast = netMirStrip(g);
  NET.over = g.phase === "over" ? g : null;
  const w = NET.over ? null : r.now();
  NET.s = w ? w.s : NET.side;
  NET.drv = !!w && w.s === NET.side && !NET.q;
  if (NET.drv) { X.saved = g; r.resume(); X.view = view; if (view) r.render(); }
  else { r.off(); r.render(); }
}
function netGotMir(m) {
  if (m.gid !== NET.gid || !NET.X) return;
  NET.mq = NET.mq || [];
  NET.mq.push(m);
  netMirRun();
}
function netMirRun() {
  const X = NET.X, r = NET_R[NET.k];
  while (!NET.mshow && NET.mq && NET.mq.length) {
    const m = NET.mq.shift();
    if (m.t === "d") {
      if (!X.show || document.hidden || NET.mq.filter(q => q.t === "d").length > 2 || !Array.isArray(m.w)) continue;
      NET.mshow = true;
      const done = () => { NET.mshow = false; netMirRun(); };
      if (!pcDice(() => m.w.map(w => ({...w, dice: w.dice.map(x => x.kind === "d8" && R3.geo.d8vals ? {...x, face: R3.geo.d8vals.indexOf(x.v)} : x), pics: netPicIn(w.pics)})), `<b>${esc(m.h || "Dice")}</b><small>${esc(m.b || "")}</small>`, null, done, m.th, 1)) NET.mshow = false;
      continue;
    }
    const g0 = X.g, over = pcNetG(g0) && g0.phase === "over";
    if (!m.o && (over || m.n < NET.n || (m.n === NET.n && NET.side === 0))) { if (over) NET.n = Math.max(NET.n, m.n + 1); netSync(); continue; }
    if (m.o && over) continue;
    let g;
    try { g = netClean(JSON.parse(m.g)); } catch (e) { netSend({t: "q"}); continue; }
    g.pnp = {...(m.p || g.pnp), seat: NET.side, net: {gid: NET.gid}};
    Object.assign(NET, {n: Math.max(NET.n, m.n), base: m.g, ans: []});
    netKeep();
    (r.ui || []).forEach(k => { X[k] = m.u && m.u[k] != null ? m.u[k] : null; });
    netMirLoad(g, 0, m.q);
  }
}
function pcNetAns(v) {
  const r = NET_R[NET.k];
  netSend({t: "qa", gid: NET.gid, n: NET.q, v});
  NET.q = 0; r.qs(null);
  pcClockStop(r.X.g);
  NET.s = 1 - NET.side;
  r.render();
}
function netGotQa(m) {
  const r = NET_R[NET.k];
  if (m.gid === NET.gid && NET.X && NET.drv && m.n === NET.n && r.q && r.q()) { NET.mlast = ""; r.qa(m.v); }
}
function pcNetDice(waves, sum, theme) {
  const r = NET_R[NET.k], X = NET.X;
  if (!r || !r.mir || !X || !pcNetG(X.g) || !NET.drv || !NET.up) return;
  const N = x => pcNar(X.g, x), P = /<b>(.*?)<\/b>(?:<small>(.*?)<\/small>)?/.exec(N(sum)) || [], T = x => { const e = new DOMParser().parseFromString(String(x || ""), "text/html"); return e.body.textContent; };
  netSend({t: "d", gid: NET.gid, th: theme, h: T(P[1]), b: T(P[2]), w: waves().map(w => ({label: T(N(w.label)), dice: w.dice, res: T(w.res == null ? N(pcWaveRes(w)) : N(w.res)), who: pcWho(w), pics: netPicOut(w.pics)}))});
}
function netPicOut(L) {
  if (!Array.isArray(L)) return null;
  return L.map(h => {
    const d = h && new DOMParser().parseFromString(String(h), "text/html"), r = d && d.querySelector(".sk-rpic"), q = s => r.querySelector(s), b = r && q("b");
    if (!r || !b) return null;
    const i = q("img"), p = i && i.parentNode, n = q("small");
    return {k: r.classList.contains("def") ? "def" : "att", i: i ? i.getAttribute("src") : "", c: p && p !== r ? p.className : "", j: i ? i.className : "", l: b.textContent, s: b.className, n: n ? n.textContent : "", h: q(".pc-hp") ? [+q(".pc-hp").dataset.d, +q(".pc-hp").dataset.m] : 0};
  });
}
function netPicIn(L) {
  if (!Array.isArray(L)) return null;
  const c = x => esc(String(x || "").replace(/[^\w -]/g, ""));
  return L.map(p => p && typeof p === "object" ? `<div class="sk-rpic ${p.k === "def" ? "def" : "att"}">${/^(images\/|https:\/\/)/.test(p.i || "") ? `<span class="${c(p.c)}"><img class="${c(p.j)}" src="${esc(p.i)}" alt="" onerror="this.remove()"></span>` : ""}<b class="${c(p.s)}">${esc(p.l || "")}</b>${p.n ? `<small>${esc(p.n)}</small>` : ""}${Array.isArray(p.h) ? pcHp(+p.h[0] || 0, +p.h[1] || 0) : ""}</div>` : "");
}
function pcNetTake(X) {
  const r = NET_R[NET.k];
  if (!r || !r.mir || NET.drv) return;
  if (NET.mq && NET.mq.length) { NET.mq = NET.mq.filter(m => m.t !== "d"); NET.mshow = false; netMirRun(); return; }
  NET.drv = true;
  const g = NET.X.g;
  NET.X.saved = g;
  r.resume();
}
document.addEventListener("click", ev => {
  if (!NET.X || !(netMirOff() || NET.q)) return;
  const r = NET_R[NET.k], el = document.getElementById(r.el), b = ev.target.closest && ev.target.closest("button, [data-" + r.at + "]");
  if (!el || !b || !el.contains(b) || b.closest("svg") || netMirFree(b) || (!netMirOff() && r.qok.includes(b.dataset[r.at]))) return;
  ev.stopPropagation(); ev.preventDefault();
  toast(NET.up && !netMirOff() ? "Answer the question first." : NET.up ? `It is ${netFoe()}'s go.` : "Not connected.");
}, true);
function netGotOver(m) { if (m.gid !== NET.gid || !NET.X) return; const g = NET.X.g; if (!pcNetG(g) || g.phase === "over") return; NET.end = m.g; netDrain(); }
function netEnd(X, s) {
  const g = JSON.parse(s);
  netLoad({n: NET.n, base: JSON.stringify(netClean(g)), ans: [], p: netPn(X.g)});
}
function netLobby0(X) { clearTimeout(X.timer); Object.assign(X, {menu: null, g: null, gen: null, ask: null, wait: null, sel: null, view: null}); pcCoverOff(); }
function netGotBye() {
  const X = NET.X, g = X && X.g;
  NET.sent = "";
  if (!pcNetG(g)) return;
  toast(`${netFoe()} left the game.`);
  if (g.phase !== "over") { netLS("mantic_net_" + NET.k, null); NET.gid = null; NET.n = NET.q = 0; netRole(); netLobby0(X); NET_R[NET.k].render(); }
}
function pcNetDrop(X) {
  if (!pcNetG(X.g) && !pcNetG(X.saved)) return;
  X.wait = null;
  const k = Object.keys(NET_R).find(q => NET_R[q].X === X);
  netLS("mantic_net_" + k, null);
  if (NET.X === X) { netSend({t: "x"}); Object.assign(NET, {gid: null, n: 0, q: 0, ans: [], base: null, sent: "", rec: null}); netRole(); }
}
function pcNetLeave() {
  const X = NET.X;
  if (X) X.wait = null;
  if (NET.pc || NET.step) { netClose(); }
  Object.assign(NET, {gid: null, X: null, q: 0, rec: null, show: false, step: null, n: 0, seen: null});
  netDraw();
}
function pcNetResume(X) {
  const g = X.saved;
  if (!pcNetG(g) || PNP.rep || NET.gid === g.pnp.net.gid) return false;
  const k = Object.keys(NET_R).find(q => NET_R[q].X === X), r = netRec(k);
  if (!r || r.gid !== g.pnp.net.gid) { g.pnp.net = null; g.pnp.seat = -1; return false; }
  Object.assign(NET, {k, want: true, gid: r.gid, side: r.side, n: r.n, base: r.base, ans: r.ans, rec: r, lost: Date.now() - NET_CUT, hi: {name: g.pnp.n[1 - r.side]}, show: true, step: "start", err: ""});
  netLoad(r);
  NET.hi = {name: g.pnp.n[1 - r.side]};
  netDraw();
  return true;
}
function netBack(X, g) {
  const r = Object.values(NET_R).find(q => q.X === X), el = r && document.getElementById(r.el);
  if (X.g !== g || !pcNetG(g) || NET.gid === g.pnp.net.gid || !el || !el.classList.contains("open")) return;
  X.saved = g;
  if (!pcNetResume(X)) { X.saved = null; r.render(); }
}
function pcNetMayUp(c) {
  if (c.s === NET.side) return NET.up;
  if (NET.drv && NET_R[NET.k].mir) return true;
  return NET.up ? pcClockLeft(PNP.armed) < -NET_LATE : !!NET.lost && Date.now() - NET.lost > NET_CUT;
}
function pcNetUp(up, n) { const X = NET.X, r = NET_R[NET.k]; if (r && r.mir) { up(n); return; } if (X && X.wait) { X.ask = X.wait; X.wait = null; } up(n); }

function netChip() {
  const X = NET.X, g = PNP.g, bar = document.querySelector(".sk.open .sk-tbar");
  if (!bar) return;
  let e = bar.querySelector(".pc-net");
  if (!pcNetG(g)) { if (e) e.remove(); return; }
  if (!e) { e = document.createElement("button"); e.dataset.pcnet = "show"; const m = bar.querySelector(".sk-tsp"); if (m) m.after(e); else bar.appendChild(e); }
  const r = NET_R[NET.k], mir = r && r.mir, mine = mir ? NET.up && NET.s === NET.side : X && X.ask, t = g.phase === "over" ? NET.up ? "Online" : "Offline" : !NET.up ? "Not connected" : mine ? "Your go" : X && (X.wait || mir) ? `Waiting for ${g.pnp.n[1 - g.pnp.seat]}` : "Online";
  e.className = `pc-net${NET.up ? "" : " off"}${mine ? " me" : ""}`;
  if (e.textContent !== t) e.textContent = t;
}
function netQr(t) {
  const q = qrcode(0, "L");
  q.addData(t); q.make();
  const n = q.getModuleCount();
  let d = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + 4} ${y + 4}h1v1h-1z`;
  return `<svg class="pc-qr" viewBox="0 0 ${n + 8} ${n + 8}" role="img" aria-label="QR code" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n + 8}v${n + 8}H0z"/><path d="${d}"/></svg>`;
}
const netWeb = () => /^https?:$/.test(location.protocol);
const netLink = () => netWeb() ? `${location.origin}${location.pathname}#${NET.step === "host" ? "join" : "reply"}=${NET.code}` : NET.code;
const NET_IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1), NET_MAC = /Mac/.test(navigator.platform) && !NET_IOS, NET_PHONE = NET_IOS || /Android/i.test(navigator.userAgent);
function netSay() {
  const n = GAMES[NET.k].name, host = NET.step === "host", web = netWeb();
  return {s: host ? `Play ${n} with me` : `My reply for our ${n} game`, t: host ? web ? `Play ${n} with me. Open this link, then send me the reply it shows:` : `Play ${n} with me. Open Mantic Portal, choose Play, Online, Connect, and paste this code:` : web ? "Here is my reply. Open this link on the device you are hosting from:" : "Here is my reply. Paste this code on the device you are hosting from:"};
}
function netSendTo(k) {
  const m = netSay(), b = encodeURIComponent(`${m.t}${k === "mail" ? "\r\n\r\n" : "\n"}${netLink()}${k === "mail" ? "\r\n" : ""}`);
  return k === "mail" ? `mailto:?subject=${encodeURIComponent(m.s)}&body=${b}` : `sms:${NET_IOS || NET_MAC ? "&" : "?"}body=${b}`;
}
function netDraw() {
  let e = document.getElementById("pcNet");
  if (!NET.show) { if (e) { netCamOff(); e.remove(); } return; }
  if (!e) { e = document.createElement("div"); e.id = "pcNet"; e.className = "pc-pass pc-netd"; document.body.appendChild(e); }
  const b = (k, t, c) => `<button class="tbtn ${c || ""}" data-pcnet="${k}">${t}</button>`, old = e.querySelector("textarea"), txt = old ? old.value : "", X = NET.X, ing = !!(X && pcNetG(X.g) && X.g.phase !== "over"), st = NET.up ? "up" : NET.step || "start";
  const to = (k, t) => `<a class="tbtn primary" href="${esc(netSendTo(k))}"${NET_PHONE ? "" : ' target="_blank" rel="noopener"'}>${t}</a>`;
  const give = w => `<div class="pc-nq">${netQr(netLink())}<div><p>${w}</p><div class="pc-nb">${to("sms", "Text")}${to("mail", "Email")}${navigator.share ? b("share", "Share") : ""}${b("copy", netWeb() ? "Copy link" : "Copy code")}${netWeb() ? b("copyc", "Copy code only") : ""}</div></div></div><p class="pc-ps">Text and Email open your own app with the message written. You pick who gets it. ${NET_PHONE ? "Come back to this page after you send it." : "If nothing opens, use Copy."}${NET.step === "host" && !NET.far ? " This invitation only works on the same Wi-Fi. For someone elsewhere, cancel and pick Somewhere else first." : ""}</p>`;
  const take = (w, go) => `<p>${w}</p>${navigator.mediaDevices && navigator.mediaDevices.getUserMedia ? b("scan", NET.cam ? "Stop the camera" : "Scan their QR code") : ""}<div class="pc-cam"></div><textarea rows="2" aria-label="Code from the other player" placeholder="or paste their link or code here" autocomplete="off" spellcheck="false"></textarea>${b("use", go, "primary")}`;
  const H = {
    start: [ing ? "Link the devices again" : "Play on two devices", `<p>${ing ? `This game is saved on both devices. To go on, link the two devices again. Either of you can make the invitation.` : "One player makes an invitation, the other answers it. The two devices then talk to each other directly, with no account and no game server."}</p><div class="pc-nw" role="radiogroup" aria-label="Where is the other player">${[[0, "Same Wi-Fi", "Nothing leaves your network"], [1, "Somewhere else", "Asks a free Google or Cloudflare service for your internet address. Some networks block this"]].map(([v, t, s]) => `<button role="radio" aria-checked="${!!v === NET.far}" class="pc-mb${!!v === NET.far ? " on" : ""}" data-pcnet="far${v}"><b>${t}</b><small>${s}</small></button>`).join("")}</div>${b("host", "Make an invitation", "primary")}<h4>Or answer one</h4>${take("Got an invitation? Scan it, or paste it here.", "Answer it")}`],
    wait: ["Play on two devices", "<p>Getting this device ready. This takes a few seconds.</p>"],
    host: ["Invite the other player", `<h4>1. Show or send this</h4>${give("They scan it with their phone camera, or open the link you send.")}<h4>2. Take their reply</h4>${take("Their device then shows a reply for you. Keep this page open until you have it.", "Connect")}`],
    reply: ["Send this reply back", `${give("The host scans this or gets it from you as a message. Keep this page open. The game links up as soon as they have it.")}`],
    link: ["Linking up", "<p>Looking for the other device.</p>"],
    pause: ["Connection lost", `<p>${esc(netFoe())} cannot be reached right now. The game goes on by itself if the link comes back. Keep this page open, or link again with a new invitation.</p>${b("again", "Link again", "primary")}`],
    up: ["Connected", `<p>You are linked to ${esc(netFoe())}.</p>${b("cut", "Disconnect")}`]
  }[st];
  e.innerHTML = `<div class="pc-pb" role="dialog" aria-modal="true" aria-label="${H[0]}"><div class="pc-nh"><b>${H[0]}</b>${b("hide", "✕")}</div>${NET.err ? `<p class="pc-ne" role="alert">${esc(NET.err)}</p>` : ""}${H[1]}${ing && !NET.up && PNP.g && PNP.g.pnp.tl && st !== "host" && st !== "reply" ? `<p class="pc-ps">The clock of the player whose go it is keeps running.</p>` : ""}${st === "host" || st === "start" ? b("back", st === "host" ? "Cancel" : "Close") : st === "reply" || st === "link" ? b("back", "Cancel") : ""}</div>`;
  const t = e.querySelector("textarea");
  if (t) t.value = txt;
  if (NET.cam && NET.cam.v) { const c = e.querySelector(".pc-cam"); if (c) { c.appendChild(NET.cam.v); NET.cam.v.play().catch(() => {}); } else netCamOff(); }
}
async function netScan() {
  if (NET.cam) { netCamOff(); netDraw(); return; }
  const C = NET.cam = {};
  try { C.s = await navigator.mediaDevices.getUserMedia({video: {facingMode: "environment"}}); } catch (e) { NET.cam = null; NET.err = "The camera could not be used. Paste the code instead."; netDraw(); return; }
  if (NET.cam !== C) { C.s.getTracks().forEach(t => t.stop()); return; }
  C.v = document.createElement("video"); C.v.playsInline = true; C.v.muted = true; C.v.srcObject = C.s;
  NET.err = ""; netDraw();
  const cv = document.createElement("canvas"), x = cv.getContext("2d", {willReadFrequently: true});
  C.t = setInterval(() => {
    const v = C.v, W = v.videoWidth, H = v.videoHeight;
    if (!W) return;
    const k = Math.min(1, 720 / Math.max(W, H)); cv.width = W * k; cv.height = H * k;
    x.drawImage(v, 0, 0, cv.width, cv.height);
    const q = jsQR(x.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height), c = q && netFind(q.data);
    if (c && !(NET.step === "host" && c === NET.code)) { netCamOff(); netUse(c); }
  }, 180);
}
function netCamOff() { const C = NET.cam; NET.cam = null; if (!C) return; clearInterval(C.t); if (C.s) C.s.getTracks().forEach(t => t.stop()); if (C.v) C.v.remove(); }
function netCopy(t) {
  const ok = () => toast("Copied"), bad = () => { const a = document.createElement("textarea"); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); ok(); } catch (e) { toast("Could not copy"); } a.remove(); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, bad); else bad();
}
document.addEventListener("click", ev => {
  const b = ev.target.closest && ev.target.closest("[data-pcnet]");
  if (!b) return;
  const a = b.dataset.pcnet, e = document.getElementById("pcNet"), t = e && e.querySelector("textarea");
  if (a === "open" || a === "show") { NET.show = true; if (a === "open") { NET.k = b.dataset.k; } if (!NET.up && !NET.step) NET.step = "start"; NET.err = ""; netDraw(); }
  else if (a === "hide") { NET.show = false; netDraw(); }
  else if (a === "back") { if (NET.step === "start" || !NET.step) NET.show = false; else { const h = NET.hi; netClose(); NET.hi = h; NET.lost = Date.now(); NET.step = "start"; } NET.err = ""; netDraw(); }
  else if (a === "again") { const h = NET.hi; netClose(); NET.hi = h; NET.lost = Date.now(); NET.step = "start"; netDraw(); }
  else if (a === "cut") { NET.show = false; const h = NET.hi; netClose(); NET.lost = Date.now(); if (NET.gid) NET.hi = h; NET.step = "start"; netUpd(); }
  else if (/^far/.test(a)) { NET.far = a === "far1"; netLS("mantic_net_far", NET.far ? "1" : "0"); netDraw(); }
  else if (a === "host") netHost();
  else if (a === "scan") netScan();
  else if (a === "use") netUse(t ? t.value : "");
  else if (a === "copy") netCopy(netLink());
  else if (a === "copyc") netCopy(NET.code);
  else if (a === "share") navigator.share(netWeb() ? {title: "Mantic Portal", text: netSay().t, url: netLink()} : {text: `${netSay().t}\n${NET.code}`}).catch(() => {});
});
document.addEventListener("change", ev => {
  if (!ev.target.dataset || ev.target.dataset.pcnname == null) return;
  NET.name = ev.target.value = pcName1(ev.target.value, 0);
  netLS("mantic_net_name", NET.name);
});
function netMail() {
  const c = netLS("mantic_net_reply");
  if (c && NET.step === "host") { netLS("mantic_net_reply", null); netUse(c); }
}
window.addEventListener("storage", ev => { if (ev.key === "mantic_net_reply") netMail(); });
function netArrive(h) {
  const j = /^#join=([\w-]+)/.exec(h), r = /^#reply=([\w-]+)/.exec(h);
  if (!j && !r) return;
  history.replaceState(null, "", location.pathname + location.search);
  if (r) {
    if (NET.step === "host") { netUse(r[1]); return; }
    netLS("mantic_net_reply", r[1]);
    const e = document.createElement("div");
    e.className = "pc-pass"; e.innerHTML = `<div class="pc-pb" role="dialog"><b>Reply received</b><p>Go back to the tab where you made the invitation. It links up by itself. You can close this tab.</p><p>If it does not, this link opened in a different browser. Copy the reply and paste it into the page with the invitation.</p><button class="tbtn">Copy the reply</button><button class="tbtn primary" style="margin-top:8px">OK</button></div>`;
    const [cp, ok] = e.querySelectorAll("button");
    cp.onclick = () => netCopy(r[1]); ok.onclick = () => e.remove();
    document.body.appendChild(e);
    return;
  }
  let d; try { d = netUnpack(j[1]); } catch (e) { toast("That invitation link is not complete. Ask for it again."); return; }
  const R = NET_R[d.k];
  if (!R) { toast("This version cannot play that game online. Reload the page."); return; }
  NET.want = true; NET.k = d.k; netLS("mantic_net_on", "1");
  if (game !== d.k) { netGame(d.k, j[0]); return; }
  const a = netLS("mantic_net_" + d.k) ? 1 : 0;
  if (R.X.setup) R.X.setup.pnp = true;
  R.open();
  if (a && R.X.saved && pcNetG(R.X.saved) && R.X.saved.phase !== "over") R.resume();
  NET.show = true; netUse(j[1]);
}
window.addEventListener("hashchange", () => netArrive(location.hash));
if (/^#(join|reply)=/.test(location.hash)) { const h = location.hash; window.addEventListener("load", () => setTimeout(() => netArrive(h), 150)); }

function pcNetModeHtml(k) {
  const host = NET.side === 0 || !NET.up, up = NET.up && NET.k === k, solo = NET_R[k].solo;
  queueMicrotask(() => pcNetLobby(k));
  return `<div class="pc-names"><label class="s0">Your name<input type="text" maxlength="14" data-pcnname="1" value="${esc(NET.name)}" placeholder="Player 1" autocomplete="off"></label>${!up || host ? `<label class="t">Time for each go<select data-pctime="1">${PC_TIMES.map(([v, t]) => `<option value="${v}" ${PNP.tl === v ? "selected" : ""}>${t}</option>`).join("")}</select></label>` : ""}<div class="pc-nst${up ? " ok" : ""}"><b>${up ? `Connected to ${esc(netFoe())}` : "Not connected yet"}</b><span>${!up ? solo ? "Link the two devices first. Then the host picks the sides and starts." : "Link the two devices first. Then each of you picks an army on your own device." : host ? NET.foe ? `${esc(netFoe())} is ready. Pick ${solo ? "who plays which side" : "your army and the battle"}, then start.` : `Waiting for ${esc(netFoe())}.` : solo ? `${esc(netFoe())} picks the sides and starts the game. You join by yourself when it begins.` : `Pick your army below. ${esc(netFoe())} picks the battle and starts it.`}</span><button class="tbtn${up ? "" : " primary"}" data-pcnet="open" data-k="${k}">${up ? "Connection" : "Connect"}</button></div><p>A player who runs out of time passes that activation or Turn. If the link drops, the game is saved on both devices and you can link up again.</p></div>`;
}
function pcNetPick(ls, id) { return id === "net-foe" ? NET.foe : ls.find(l => l.id === id); }
function pcNetSet(k, S) { if (pcNetWant(k) && NET.up && NET.side === 0 && NET.foe) S.o = "net-foe"; else if (S.o === "net-foe") S.o = null; }
const pcNetCls = k => !pcNetWant(k) ? "" : ` net${NET.up && NET.k === k ? NET.side === 0 ? NET.foe ? " nhost" : " nfoe" : NET_R[k].solo ? " njoin nsolo" : " njoin" : " nfoe"}`;
