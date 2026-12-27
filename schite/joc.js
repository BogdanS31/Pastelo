/* Pastelo – Schițe (nonogram). Regula e cunoscută: numerele spun câte căsuțe pline sunt la rând. Ideea noastră: umpli cu hașură de creion, fiecare linie terminată își primește culorile,
   iar la final pătrățelele se topesc în desenul întreg, care devine abțibild în album.
   Chei: pst_sc_Z (provocarea începută), pst_sc_F0…F4 (desenele libere începute, pe mărimi), pst_sc_day { d, t, e, h, st, k }, sc_days, sc_games, sc_alb (numele desenelor terminate),
   sc_rec { mărime: secunde }, sc_exp (câte la Expert), sc_clean (unul de cel puțin 10 × 10 fără greșeli și indicii), sc_l mărimea aleasă, sc_gre false = nu arăta greșelile, sc_help, sc_zm true = joacă pe tabla mărită, pst_bk_schite (indicii din premii și cadouri). */
(function () {
  "use strict";
  if (!window.PAT || PAT.API !== 1 || !window.SCTX || !window.GRL || !window.PTD) {   // pagină și fișiere din versiuni diferite: luăm totul din nou
    try { var nr = +sessionStorage.getItem("pst_mix") || 0; if (nr < 3) { sessionStorage.setItem("pst_mix", nr + 1); fetch("../version.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) { return Promise.all(["motor.js", "desene.js", "grile.js", "texte.js", "joc.js", "stil.css"].map(function (f) { return fetch(f + "?v=" + j.v, { cache: "reload" }); })).then(function () { var u = new URL(location.href); u.searchParams.set("v", j.v); location.replace(u.href); }); }); } } catch (e) {}
    return;
  }
  try { sessionStorage.removeItem("pst_mix"); } catch (e) {}
  var $ = function (id) { return document.getElementById(id); }, M = window.PAT;
  function get(k, d) { try { var v = localStorage.getItem("pst_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem("pst_" + k, JSON.stringify(v)); } catch (e) {} }
  function del(k) { try { localStorage.removeItem("pst_" + k); } catch (e) {} }
  function obj(k) { var o = get(k, {}); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; }
  var th = get("uitheme", "auto"); if (th !== "auto") document.documentElement.setAttribute("data-theme", th);
  var RM = (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) || get("lite", false) === true;
  var L = SCTX[(window.PL && PL.code) || "ro"] || SCTX.en, LOC = (window.PL && PL.loc) || "ro-RO", LOW = !(window.PL && PL.code === "de");
  document.title = L.title;
  function f(s, o) { return s.replace(/\{(\w)\}/g, function (m, k) { return k in o ? o[k] : m; }); }
  function dayKey() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function dayNo(k) { var p = k.split("-"); return Math.round(Date.UTC(+p[0], p[1] - 1, +p[2]) / 864e5); }
  function mmss(s) { s = Math.floor(s); return s >= 3600 ? Math.floor(s / 3600) + ":" + String(Math.floor(s / 60) % 60).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0") : Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  function buzz(p) { if (navigator.vibrate && get("vib", true) !== false) try { navigator.vibrate(p); } catch (e) {} }
  function lname(l) { return LOW ? L.lv[l].toLowerCase() : L.lv[l]; }
  function toast(s) { var t = $("toast"); t.textContent = s; t.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(function () { t.classList.remove("on"); }, 2200); }

  var SZ = [5, 8, 10, 12, 15], WEEK = [4, 1, 2, 3, 2, 3, 2];   // mărimea provocării, de duminică până sâmbătă
  var DS = {}, DK = []; PTD.forEach(function (d) { DS[d.k] = d; DK.push(d.k); });
  var IC = {
    undo: '<path d="M8.5 5 4 9.5 8.5 14M4.5 9.5H14a5 5 0 0 1 0 10h-3.5"/>', bec: '<path d="M9 17.5h6M10.3 20.5h3.4M12 3.5a5.8 5.8 0 0 0-3.6 10.4c.7.6 1 1.2 1 2h5.2c0-.8.3-1.4 1-2A5.8 5.8 0 0 0 12 3.5z"/>', play: '<rect x="3" y="5" width="18" height="14" rx="4"/><path class="p" d="M10.5 9.3v5.4l4.4-2.7z"/>',
    mare: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.4 15.4 20 20M10.5 7.9v5.2M7.9 10.5h5.2"/>', mic: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.4 15.4 20 20M7.9 10.5h5.2"/>', muta: '<path d="M12 3.5v17M3.5 12h17M9.4 6.1 12 3.5l2.6 2.6M9.4 17.9l2.6 2.6 2.6-2.6M6.1 9.4 3.5 12l2.6 2.6M17.9 9.4l2.6 2.6-2.6 2.6"/>'
  };
  function ic(k) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + IC[k] + "</svg>"; }
  function star(on, i) { return '<svg class="st5' + (on ? "" : " nu") + '" style="--i:' + (i || 0) + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l2.4 5 5.4.7-4 3.8 1 5.4L12 16.3l-4.8 2.6 1-5.4-4-3.8 5.4-.7z"/></svg>'; }
  function starsT(n) { return star(n > 0, 0) + star(n > 1, 1) + star(n > 2, 2); }

  // ---------- desenele: abțibild (cu margine albă), tablou (pe fundal) și varianta din pătrățele ----------
  var ST = {};
  function edge(b) { return b.replace(/<(path|circle|ellipse|rect)([^>]*?)\/>/g, function (m, t, a) { return /fill="none"/.test(a) ? m.replace(/stroke="[^"]+"/, 'stroke="#fff"').replace(/stroke-width="([\d.]+)"/, function (q, w) { return 'stroke-width="' + (+w + 11) + '"'; }) : "<" + t + a.replace(/fill="[^"]+"/, 'fill="#fff"').replace(/ stroke(-\w+)?="[^"]+"/g, "") + ' stroke="#fff" stroke-width="11" stroke-linejoin="round"/>'; }); }
  function sticker(k) { return ST[k] || (ST[k] = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="248" height="248" viewBox="-12 -12 124 124">' + edge(DS[k].b) + DS[k].b + DS[k].t + "</svg>").replace(/'/g, "%27")); }
  var SQ = [[-14, -12, 13], [101, -9, 9], [-12, 98, 9], [99, 99, 14], [-17, 20, 7], [109, 66, 7]].map(function (p) { return '<rect x="' + p[0] + '" y="' + p[1] + '" width="' + p[2] + '" height="' + p[2] + '" rx="' + p[2] * .26 + '" fill="#fff" opacity=".38"/>'; }).join("");
  function picture(k) { var d = DS[k]; return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -20 140 140"><rect x="-20" y="-20" width="140" height="140" fill="' + d.bg + '"/>' + SQ + d.b + d.t + "</svg>"; }
  function squares(k, n, some) { var g = GRL[n][k], pl = g[1].split(" "), s = "", j = 0; for (var i = 0; i < n * n; i++) if (g[0][i] !== "." && (!some || some(i))) s += '<rect x="' + (i % n + .06).toFixed(2) + '" y="' + (Math.floor(i / n) + .06).toFixed(2) + '" width=".88" height=".88" rx=".22" fill="#' + pl[g[0].charCodeAt(i) - 97] + '" style="--i:' + j++ + '"/>'; return s; }
  function album() { var a = get("sc_alb", []); return Array.isArray(a) ? a.filter(function (k) { return DS[k]; }) : []; }
  function dayPic(d, n) { var l = M.mix(Object.keys(GRL[n]).sort(), M.rng(M.hash("schite" + n))); return l[dayNo(d) % l.length]; }
  function nextPic(l) {   // un desen pe care nu-l ai, nici cel de la provocarea de azi, nici unul început la altă mărime
    var n = SZ[l], a = album(), no = [dayPic(dayKey(), SZ[WEEK[new Date().getDay()]])]; SZ.forEach(function (_, x) { var v = saved("sc_F" + x); if (v) no.push(v.k); }); no.push(get("sc_ult", ""));
    var all = M.mix(Object.keys(GRL[n]), Math.random).filter(function (k) { return no.indexOf(k) < 0; }), q = all.filter(function (k) { return a.indexOf(k) < 0; }), r = (q.length ? q : all)[0]; set("sc_ult", r); return r;
  }

  // ---------- starea ----------
  // mod: "zi" sau "liber". G: k desenul, v[i] = 0 neatinsă, 1 plină, 2 X; und pașii înapoi, el secundele (cu cele 30 pentru fiecare greșeală sau indiciu), er greșeli, h indicii, hb indicii în plus, dg liniile și căsuțele deja numărate la misiuni
  var mod = "zi", G = null, SOL = null, CL = null, LN = null, el = [], ne = [], tool = 1, H = null, T = null, cur = -1, U = 0, gen = 0;   // tool: 1 umple, 2 pune X, 3 mută (numai pe tabla mărită)
  function build(m, l, d) { var n = SZ[l], v = []; for (var i = 0; i < n * n; i++) v.push(0); return { d: d, l: l, n: n, k: m === "zi" ? dayPic(d, n) : nextPic(l), v: v, und: [], el: 0, er: 0, h: 0, hb: 0, dg: {}, mv: 0, bad: {} }; }
  function key() { return mod === "zi" ? "sc_Z" : "sc_F" + G.l; }
  function saved(k) { var v = get(k, null); return v && v.v1 === 1 && SZ[v.l] === v.n && GRL[v.n][v.k] && typeof v.v === "string" && v.v.length === v.n * v.n && /^[012]+$/.test(v.v) ? v : null; }
  function save() { if (!G || G.done) return; set(key(), { v1: 1, d: G.d, l: G.l, n: G.n, k: G.k, v: G.v.join(""), und: G.und.slice(-30), el: G.el, er: G.er, h: G.h, hb: G.hb, dg: Object.keys(G.dg).join(), mv: G.mv }); }
  function row(i) { return Math.floor(i / G.n); } function col(i) { return i % G.n; }
  function showE() { return get("sc_gre", true) !== false; }
  function line(u) { return LN[u].map(function (i) { return G.v[i]; }); }
  function lineOk(u) { return showE() ? LN[u].every(function (i) { return !SOL[i] || G.v[i] === 1; }) : M.runs(line(u)).join() === CL[u].join(); }
  function okLines() { var o = []; for (var u = 0; u < 2 * G.n; u++) if (CL[u].length && lineOk(u)) o.push(u); return o; }
  function wrongs() { var o = []; G.v.forEach(function (v, i) { if (v === 1 && !SOL[i] || v === 2 && SOL[i]) o.push(i); }); return o; }
  function stars() { return G.er <= 1 && !G.h ? 3 : G.er + G.h <= 4 ? 2 : 1; }
  function live() { return G && !G.done && !H && !$("menu").classList.contains("on"); }
  function hint(s, big) { var h = $("hint"); h.textContent = s || ""; h.classList.toggle("mare", !!big); }
  function anim(i, c, ms) { if (RM && c === "val") return; var e = el[i]; clearTimeout(e._t); if (e._a) e.classList.remove(e._a); void e.offsetWidth; e._a = c; e.classList.add(c); e._t = setTimeout(function () { e.classList.remove(c); e._a = ""; }, ms || 1300); }

  function begin(m, o) {
    o = o || {}; gen++; clearInterval(adH); clue(false, true); T = null; ["winMod", "adMod", "giveMod", "albMod", "picMod"].forEach(function (i) { $(i).classList.remove("on"); }); mod = m;
    var d = dayKey(), l = m === "zi" ? WEEK[new Date().getDay()] : o.lv === undefined ? lvl() : o.lv, dn = m === "zi" ? get("sc_day", null) : null; if (dn && dn.d !== d) dn = null;
    var v = o.fresh || dn ? null : saved(m === "zi" ? "sc_Z" : "sc_F" + l); if (v && m === "zi" && (v.d !== d || v.k !== dayPic(d, SZ[l]))) v = null;
    G = v ? { d: v.d, l: v.l, n: v.n, k: v.k, v: v.v.split("").map(Number), und: v.und || [], el: v.el || 0, er: v.er || 0, h: v.h || 0, hb: v.hb || 0, dg: {}, mv: v.mv || 0, bad: {} } : build(m, l, d); if (v && v.dg) v.dg.split(",").forEach(function (x) { if (x) G.dg[x] = 1; });
    try { sessionStorage.setItem("pst_scr_sc", JSON.stringify({ m: m, d: d, lv: l })); } catch (e) {}
    SOL = GRL[G.n][G.k][0].split("").map(function (c) { return c === "." ? 0 : 1; }); CL = M.clues(SOL, G.n); LN = M.lines(G.n); tool = 1; cur = -1; Z.u = Z.x = Z.y = 0; Z.l = -1; $("modeT").textContent = (m === "zi" ? L.day : L.free) + " · " + G.n + "\u00a0×\u00a0" + G.n; board(); layout();
    if (dn) { G.v = SOL.map(function (x) { return x ? 1 : 0; }); G.done = true; G.el = dn.t; G.er = dn.e; G.h = dn.h; G.st = dn.st; layout(); paint(); melt(true); $("foaie").classList.add("gat", "fin"); $("man").classList.add("gol"); hint(L.pics[G.k], true); showEnd(false, false); return; }
    paint(); hint(G.mv ? L.sBack : L.s0); save();
  }
  function lvl() { var l = get("sc_l", 1); return l >= 0 && l < 5 ? l : 1; }

  function board() {
    var s = $("foaie"), n = G.n, g = GRL[n][G.k], pl = g[1].split(" "), h = "", r = "", i, u;
    for (i = 0; i <= n; i++) r += "<path" + (i && i < n && (n > 8 && i % 5 === 0 || n === 8 && i === 4) ? ' class="g5"' : "") + ' d="M0 ' + i + "H" + n + "M" + i + " 0V" + n + '" vector-effect="non-scaling-stroke"/>';
    for (u = 0; u < 2 * n; u++) h += (u % n ? "" : (u ? "</div></div>" : "") + '<div class="ben ' + (u ? "k" : "r") + '" id="' + (u ? "vK" : "vR") + '"><div>') + '<div class="nr ' + (u < n ? "r" : "k") + '" role="note" aria-label="' + f(u < n ? L.row : L.colm, { n: u < n ? u + 1 : u - n + 1 }) + ": " + (CL[u].join(", ") || "0") + '">' + (CL[u].length ? CL[u] : [0]).map(function (x) { return "<b" + (x > 9 ? ' class="d2"' : "") + ">" + x + "</b>"; }).join("") + "</div>";
    h += '</div></div><div class="vp" id="vp"><div class="pan" id="pan"><i class="bar" id="bR"></i><i class="bar" id="bC"></i><div class="gr" id="gr">'; for (i = 0; i < n * n; i++) h += '<div class="c" data-i="' + i + '"' + (g[0][i] === "." ? "" : ' style="--c:#' + pl[g[0].charCodeAt(i) - 97] + '"') + "><i></i></div>";
    s.innerHTML = h + '</div><svg class="retea" viewBox="0 0 ' + n + " " + n + '" aria-hidden="true">' + r + '</svg></div><i class="unde x" id="uX"></i><i class="unde y" id="uY"></i></div><div class="des" id="des"></div><div class="cat" id="cat"></div><button class="zm" id="zmBtn" type="button"></button>'; s.className = "foaie"; s.setAttribute("role", "group"); s.setAttribute("aria-label", L.name);
    el = [].slice.call(s.querySelectorAll(".c")); ne = [].slice.call(s.querySelectorAll(".nr")); el.forEach(function (e) { e._k = "c"; }); $("man").className = "man l" + G.l; $("scS")._k = 0; $("zmBtn").onclick = function () { if (live() && !T) zoom(!Z.on); };
  }
  // Tabla mărită: numerele rămân pe loc, pătrățelele se plimbă sub ele. Z: on = o vrea mărită, can = are rost (căsuțe mici), u0 = căsuța cu care încape toată, u = căsuța mărită (0 = cea obișnuită), x și y = cât e mutată, l = ultima căsuță atinsă
  var Z = { on: get("sc_zm", false) === true, can: false, u0: 0, u: 0, x: 0, y: 0, l: -1 }, FSZ = 17, UMAX = 56;
  function zoomed() { return Z.can && Z.on && !H && !!G && !G.done; }
  function layout(c) {   // cea mai mare căsuță cu care încape foaia; c = căsuța adusă la mijloc pe tabla mărită
    if (!G) return; var b = $("loc").getBoundingClientRect(), s = $("foaie"), n = G.n, W = Math.floor(b.width), Hh = Math.floor(b.height) - 4, u, fs, l, t, m, z; if (W < 120 || Hh < 90) return;
    function mas(u, mx) { fs = Math.max(10.5, Math.min(mx, u * .62)); l = 0; t = 0; CL.forEach(function (c, i) { if (i < n) l = Math.max(l, (c.length ? c : [0]).reduce(function (q, y) { return q + (y > 9 ? 1.48 : .94) * fs; }, u * .22)); else t = Math.max(t, Math.max(1, c.length) * fs * 1.06 + u * .3); }); return [l + n * u + 18, t + n * u + 18]; }
    for (u = 62; u > 9; u -= .5) { m = mas(u, 24); if (m[0] <= W && m[1] <= Hh) break; } Z.u0 = u; Z.can = u < 34; z = zoomed(); if (z) { u = Z.u ? Math.max(u, Math.min(UMAX, Z.u)) : Math.max(36, Math.min(44, u * 1.6)); mas(u, FSZ); } if (tool === 3 && !z) tool = 1;
    l = Math.ceil(l); t = Math.ceil(t); U = u; var x = l + 8, y = t + 8, nu = n * u; s._L = x; s._T = y; s._W = z ? Math.min(W, x + nu + 8) : x + nu + 8; s._H = z ? Math.min(Hh, y + nu + 8) : y + nu + 8;
    s.style.cssText = "--n:" + n + ";--u:" + u + "px;--l:" + l + "px;--t:" + t + "px;--p:8px;--fs:" + fs.toFixed(1) + "px;width:" + s._W + "px;height:" + s._H + "px"; s.classList.toggle("mar", z);
    var r = s.querySelector(".retea"); r.style.width = r.style.height = nu + "px"; $("vp").style.cssText = "left:" + (x - 3) + "px;top:" + (y - 3) + "px"; $("vR").style.cssText = "top:" + (y - 3) + "px;width:" + (x - 3) + "px"; $("vK").style.cssText = "left:" + (x - 3) + "px;height:" + (y - 3) + "px";
    ne.forEach(function (e, i) { if (i < n) e.style.top = 3 + i * u + u * .06 + "px"; else e.style.left = 3 + (i - n) * u + u * .06 + "px"; }); $("bR").style.cssText = "left:0;width:" + nu + "px;height:" + u + "px;top:0"; $("bC").style.cssText = "top:0;height:" + nu + "px;width:" + u + "px;left:0";
    var k = $("zmBtn"), q = Math.max(32, Math.min(48, Math.min(x, y) - 8)); k.hidden = !Z.can || !!G.done; k.style.cssText = "width:" + q + "px;height:" + q + "px;left:" + Math.max(4, (x - q) / 2) + "px;top:" + Math.max(4, (y - q) / 2) + "px"; k.innerHTML = ic(z ? "mic" : "mare"); k.setAttribute("aria-label", z ? L.zmO : L.zmI); k.title = z ? L.zmO : L.zmI; $("alege").classList.toggle("trei", z); $("moveBtn").hidden = !z;
    if (z && typeof c === "number" && c >= 0) { Z.x = (s._W - x) / 2 - (col(c) + .5) * u; Z.y = (s._H - y) / 2 - (row(c) + .5) * u; } move(Z.x, Z.y); if (G.done && $("des").firstChild) melt(true);
  }
  function move(x, y) {   // mută pătrățelele, cu tot cu numerele lor; întoarce true dacă s-a mișcat ceva
    var s = $("foaie"), z = zoomed(), nu = G.n * U, mx = z ? Math.min(0, s._W - 8 - s._L - nu) : 0, my = z ? Math.min(0, s._H - 8 - s._T - nu) : 0, X = Math.max(mx, Math.min(0, x)), Y = Math.max(my, Math.min(0, y)), d = X !== Z.px || Y !== Z.py; if (z || !Z.on) { Z.x = X; Z.y = Y; } Z.px = X; Z.py = Y;
    $("pan").style.transform = "translate(" + X + "px," + Y + "px)"; $("vR").firstChild.style.transform = "translateY(" + Y + "px)"; $("vK").firstChild.style.transform = "translateX(" + X + "px)";
    [["uX", mx, X, s._W - s._L - 8], ["uY", my, Y, s._H - s._T - 8]].forEach(function (a) { var e = $(a[0]), k = a[0] === "uX" ? ["width", "left"] : ["height", "top"], q = a[3] * a[3] / (a[3] - a[1]); e.hidden = !a[1]; if (a[1]) { e.style[k[0]] = q + "px"; e.style[k[1]] = 3 + (a[3] - q) * a[2] / a[1] + "px"; } }); return d;
  }
  // trecerea lină între cele două mărimi: pătrățelele pleacă de unde erau
  function rezoom(c) {
    var g0 = $("gr").getBoundingClientRect(), u0 = U, p, v; layout(c); if (RM || !$("pan").animate || U === u0) return; p = $("pan"); v = $("vp").getBoundingClientRect();
    p.animate([{ transform: "translate(" + (g0.left - v.left - 3) + "px," + (g0.top - v.top - 3) + "px) scale(" + u0 / U + ")" }, { transform: p.style.transform }], { duration: 260, easing: "cubic-bezier(.3,.8,.4,1)" }); [$("vR"), $("vK")].forEach(function (e) { e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 }); });
  }
  function zoom(on, quiet) { Z.on = on; Z.u = 0; set("sc_zm", on); if (!on) tool = 1; if (!quiet) SND.tic(); rezoom(Z.l); paint(); hint(on ? L.zmH : ""); }
  function seen(i) {   // aduce căsuța i în partea care se vede
    if (!zoomed() || i < 0) return; var s = $("foaie"), a = col(i) * U, b = row(i) * U, w = s._W - s._L - 8, h = s._H - s._T - 8, m = U * .6; function f1(p, z, len) { return p + z < m ? m - p : p + U + z > len - m ? len - m - U - p : z; } move(f1(a, Z.x, w), f1(b, Z.y, h));
  }

  function paint() {
    var n = G.n, ok = [], pr = {}, px = {}, i, u; for (u = 0; u < 2 * n; u++) ok.push(lineOk(u)); if (T) T.l.forEach(function (i) { if (T.put === 1) pr[i] = 1; else if (T.put === 2) px[i] = 1; });
    for (i = 0; i < n * n; i++) { var v = G.v[i], a = ok[row(i)] || ok[n + col(i)], c = "c" + (v === 1 ? " pl" + (a && SOL[i] ? " col" : "") : v === 2 ? " go" + (G.bad[i] ? " rau" : "") : a ? " go aut" : "") + (pr[i] && !v ? " pre" : "") + (px[i] && !v ? " prx" : "") + (i === cur ? " cur" : ""), e = el[i]; if (e._k !== c) { e.className = c + (e._a ? " " + e._a : ""); e._k = c; } }
    ne.forEach(function (e, u) { var d = ok[u] ? null : M.done(CL[u], line(u)), k = d ? d.join() : "ok"; if (e._d === k) return; e._d = k; e.classList.toggle("ok", !d); [].forEach.call(e.children, function (b, j) { b.classList.toggle("g", !d || !!d[j]); }); });
    $("fillBtn").setAttribute("aria-pressed", tool === 1); $("markBtn").setAttribute("aria-pressed", tool === 2); $("moveBtn").setAttribute("aria-pressed", tool === 3); $("foaie").classList.toggle("mana", tool === 3); $("undoBtn").disabled = !G.und.length || !!G.done; status();
  }
  function status() {
    clock(); var s = G.st || stars(), e = $("scS"), h = hintsLeft(), ad = h <= 0 && window.PADS && PADS.offer(), b = $("hintBtn"); if (e._k !== s) { e._k = s; e.innerHTML = starsT(s); e.setAttribute("aria-label", s + " " + L.stL); }
    b.classList.toggle("ad", !!ad); b.disabled = !!G.done || h <= 0 && !ad && !wrongs().length; b.innerHTML = ic(ad ? "play" : "bec") + "<span></span>" + (ad ? "" : "<b>" + h + "</b>"); b.children[1].textContent = ad ? L.hintAd : L.hint;
  }
  function clock() { var t = $("scT"), s = mmss(G.el); if (t.firstChild && t.firstChild.nodeType === 3) t.firstChild.nodeValue = s; else t.insertBefore(document.createTextNode(s), t.firstChild); }
  function plus30() { G.el += 30; var e = document.createElement("i"); e.className = "p30"; e.textContent = "+0:30"; $("scT").appendChild(e); setTimeout(function () { e.remove(); }, 1300); }
  function light(i) { var a = $("bR"), b = $("bC"), on = i >= 0 && !G.done && !H; if (!a) return; a.classList.toggle("on", on); b.classList.toggle("on", on); ne.forEach(function (e, u) { e.classList.toggle("lin", on && (u === row(i) || u === G.n + col(i))); }); if (on) { a.style.top = row(i) * U + "px"; b.style.left = col(i) * U + "px"; } }

  // ---------- trasul: apeși, tragi pe rând sau pe coloană, dai drumul; abia atunci se umple ----------
  function at(e) { var r = $("gr").getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / U), y = Math.floor((e.clientY - r.top) / U); return { x: x, y: y, i: x >= 0 && y >= 0 && x < G.n && y < G.n && inside(e) ? y * G.n + x : -1 }; }
  function inside(e) { if (!zoomed()) return true; var v = $("vp").getBoundingClientRect(); return e.clientX >= v.left && e.clientY >= v.top && e.clientX < v.right && e.clientY < v.bottom; }   // nu și pătrățelele de sub numere
  function press(i, other) { var m = other ? 3 - tool : tool, v = G.v[i], put = m === 1 ? (v ? 0 : 1) : v === 2 ? 0 : v === 1 ? -1 : 2; if (put === 0 && v === 1 && showE()) put = -1; T = { a: i, b: i, ax: "", put: put, from: v, l: [i] }; pull(i, true); }
  function pull(i, first) {
    var n = G.n, x0 = col(T.a), y0 = row(T.a), x = col(i), y = row(i); if (i === T.a) T.ax = ""; else if (!T.ax) T.ax = Math.abs(x - x0) >= Math.abs(y - y0) ? "x" : "y"; if (T.ax === "x") y = y0; else x = x0; var b = y * n + x; if (b === T.b && !first) return; T.b = b; T.l = [];
    var st = T.ax === "x" ? (x > x0 ? 1 : -1) : y > y0 ? n : -n; for (var j = T.a; ; j += st) { T.l.push(j); if (j === b) break; }
    if (T.put > 0) SND.drag(T.l.length); else if (T.put === 0) SND.tic(); if (!first) buzz(5); light(b); paint(); var c = $("cat"), s = $("foaie"), on = T.l.length > 1 && T.put >= 0; if (on) { c.textContent = T.l.length; c.style.left = Math.max(26, Math.min(s._W - 26, s._L + Z.px + (x + .5) * U)) + "px"; c.style.top = Math.max(40, s._T + Z.py + y * U - 12) + "px"; } c.classList.toggle("on", on);
  }
  function drop(no) { var t = T; if (!t) return; T = null; $("cat").classList.remove("on"); if (no || t.put < 0) { light(-1); return paint(); } apply(t.l, t.put, t.from); if (G && !G.done) setTimeout(function () { if (!T && G) light(cur); }, 350); }
  // la ștergere atinge doar ce era la fel ca prima căsuță
  function apply(l, x, from, byHint) {
    if (!G || G.done) return; var was = okLines(), ch = [], bad = [], last = l[l.length - 1];
    l.forEach(function (i) { var v = G.v[i]; if (x === 0 ? v !== from || v === 1 && showE() : v !== 0) return; if (x === 1 && !SOL[i]) { bad.push(i); if (showE()) { ch.push([i, 0, 2]); return; } } ch.push([i, v, x]); }); if (l.length) Z.l = last; if (!ch.length) return paint();
    ch.forEach(function (s) { G.v[s[0]] = s[2]; delete G.bad[s[0]]; }); G.und.push(ch.map(function (s) { return [s[0], s[1]]; })); if (G.und.length > 150) G.und.shift(); G.mv++;
    if (bad.length) { G.er++; if (showE()) { plus30(); SND.no(); buzz(30); bad.forEach(function (i) { G.bad[i] = 1; anim(i, "nu"); }); } else G.el += 30; } else if (x === 2) SND.tic();
    paint(); var now = okLines(), nw = now.filter(function (u) { return was.indexOf(u) < 0; }), end = G.v.every(function (v, i) { return (v === 1) === !!SOL[i]; }), nl = 0, nc = 0;
    // la misiuni, o linie și o căsuță se numără o singură dată pe desen, oricâte „Înapoi” s-ar da
    nw.forEach(function (u) { if (!G.dg["u" + u] && LN[u].every(function (i) { return !SOL[i] || G.v[i] === 1; })) { G.dg["u" + u] = 1; nl++; } }); if (x === 1) l.forEach(function (i) { if (SOL[i] && G.v[i] === 1 && !G.dg[i]) { G.dg[i] = 1; if (!byHint) nc++; } });
    if (end) return finish(last, nl, nc); if (nl || nc) PCH.ev({ ln: nl, cl: nc });
    if (nw.length) { SND.line(); nw.forEach(function (u) { var q = LN[u].indexOf(last); LN[u].forEach(function (i, k) { if (G.v[i] === 1) { el[i].style.setProperty("--w", Math.abs(k - (q < 0 ? 0 : q))); anim(i, "val", 1100); } }); }); }
    if (bad.length && showE()) hint(l.length === 1 ? L.sE1 : L.sE); else if (nw.length) { var left = CL.filter(function (c) { return c.length; }).length - now.length; hint(left <= 3 ? L.sNear : now.length <= 2 && !(get("sc_games", 0) > 1) ? L.sCol : ""); } else if (!byHint) hint(""); save();
  }
  function undo() { if (!live() || !G.und.length || T) return; G.und.pop().forEach(function (x) { G.v[x[0]] = x[1]; delete G.bad[x[0]]; }); SND.back(); paint(); hint(""); save(); }

  // ---------- indiciul explicat ----------
  // trei la fiecare desen, apoi cele strânse din misiuni și cadouri
  function baseH() { return 3 + (G.hb || 0) - (G.h || 0); }
  function hintsLeft() { return Math.max(0, baseH()) + PCH.bank(); }
  function list(a) { return a.length < 2 ? "" + a[0] : a.slice(0, -1).join(", ") + L.and + a[a.length - 1]; }
  function explain(h) {
    var c = h.c, n = G.n, k = h.pl.length, o = { n: n, a: c[0], b: h.nevoie, k: k, s: c.join(" + "), l: list(c) };
    if (h.t === "zero") return L.zero; if (h.t === "rest") { o.n = c.reduce(function (a, b) { return a + b; }, 0); return f(L.rest, o); } if (h.t === "exact") return f(c.length === 1 ? L.ex1 : L.ex, o); if (h.t === "tot") return L.tot;
    if (h.t === "mijloc") return f(k === 1 ? L.mid1 : L.mid, o); if (h.t === "mijlocuri") return f(L.mids, o); return f(k ? (h.go.length ? L.legx : L.leg) : L.loc, o);
  }
  function ask() {
    if (!live() || T) return; var r = wrongs(); light(-1);
    if (r.length) { H = { r: r }; sheet(L.wT, r.length > 1 ? L.wPn : G.v[r[0]] === 1 ? L.wP1 : L.wP2, r.length > 1 ? L.wYn : L.wY1, L.wN); r.forEach(function (i) { el[i].classList.add("dr"); }); return; }
    if (hintsLeft() <= 0) { showAd(); return; } var ok = [], u; for (u = 0; u < 2 * G.n; u++) ok.push(lineOk(u)); var h = M.hint(G.v.map(function (v, i) { return v || (ok[row(i)] || ok[G.n + col(i)] ? 2 : 0); }), CL, G.n); if (!h) return;
    if (baseH() <= 0 && PCH.take()) G.hb++; G.h++; plus30(); H = h; cur = -1; SND.step(2); paint(); sheet(f(h.u < G.n ? L.row : L.colm, { n: h.u < G.n ? h.u + 1 : h.u - G.n + 1 }), explain(h), h.pl.length ? L.fill : L.mark, L.hN);
    LN[h.u].forEach(function (i) { el[i].classList.add("lum"); }); ne[h.u].classList.add("lum"); h.pl.forEach(function (i) { el[i].classList.add("dp"); }); h.go.forEach(function (i) { el[i].classList.add("dg"); }); save();
  }
  function sheet(t, p, y, n) { hint(""); $("pT").textContent = t; $("pX").textContent = p; $("pY").textContent = y; $("pN").textContent = n; $("panou").hidden = false; $("panou").setAttribute("aria-label", t); $("man").classList.add("pan"); if (Z.on) rezoom(); $("foaie").classList.add("ind"); }   // cât citești indiciul, se vede toată tabla
  function clue(yes, quiet) {   // închide fereastra indiciului; yes = pune ce arată (sau golește ce e greșit)
    var h = H; if (!h) return; H = null; $("panou").hidden = true; $("man").classList.remove("pan"); $("foaie").classList.remove("ind"); el.concat(ne).forEach(function (e) { e.classList.remove("lum", "dp", "dg", "dr"); }); if (quiet) return; hint(""); if (Z.on && Z.can) rezoom(h.r ? h.r[0] : h.pl.concat(h.go)[0]);
    if (h.r) { if (yes) { G.und.push(h.r.map(function (i) { return [i, G.v[i]]; })); h.r.forEach(function (i) { G.v[i] = 0; delete G.bad[i]; }); G.mv++; save(); } return paint(); } if (!yes) return paint();
    if (h.go.length) { G.und.push(h.go.map(function (i) { return [i, G.v[i]]; })); h.go.forEach(function (i) { G.v[i] = 2; }); G.mv++; } if (h.pl.length) { SND.drag(Math.min(8, h.pl.length + 2)); apply(h.pl, 1, 0, true); } else { SND.tic(); paint(); save(); }
  }
  var adH = null;
  function showAd() { var g = G; PADS.reward("indicii", { demo: function () { demoAd(g); }, done: function () { adDone(g); } }); }
  function adDone(g) { if (g !== G || !G) return; G.hb += 2; save(); status(); toast(L.adOk); }
  function demoAd(g) { var n = 5, m = $("adMod"), b = $("adGet"); $("adT").textContent = L.adT; $("adP").textContent = L.adP; $("adX").textContent = L.adClose; b.disabled = true; b.textContent = L.adWait.replace("{s}", n); m.classList.add("on"); clearInterval(adH); adH = setInterval(function () { n--; if (n > 0) { b.textContent = L.adWait.replace("{s}", n); return; } clearInterval(adH); m.classList.remove("on"); adDone(g); }, 1000); }
  $("adX").onclick = function () { clearInterval(adH); $("adMod").classList.remove("on"); };

  // ---------- finalul: pătrățelele se topesc în desen ----------
  function melt(now) {
    var s = $("foaie"), d = DS[G.k], vb = GRL[G.n][G.k][2], q = vb[2] / (G.n * U), x = vb[0] - s._L * q, y = vb[1] - s._T * q, w = s._W * q, h = s._H * q, m = Math.min(w, h) * .82 / 100, dx = x + w / 2 - 50 * m, dy = y + h / 2 - 50 * m;
    $("des").innerHTML = '<svg viewBox="' + [x, y, w, h].map(function (a) { return a.toFixed(2); }).join(" ") + '" aria-hidden="true"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + d.bg + '"/><g class="mut">' + d.b + d.t + "</g></svg>"; var g = $("des").querySelector(".mut"), tr = "translate(" + dx.toFixed(2) + "px," + dy.toFixed(2) + "px) scale(" + m.toFixed(3) + ")"; if (now) { g.style.transition = "none"; g.style.transform = tr; } else { g.style.transform = "translate(0px,0px) scale(1)"; void g.getBoundingClientRect(); g.style.transform = tr; }
  }
  function confetti() { if (RM) return; var o = $("loc"), R = Math.random, c = GRL[G.n][G.k][1].split(" "), b = $("foaie").getBoundingClientRect(), p = o.getBoundingClientRect(); for (var i = 0; i < 26; i++) { var e = document.createElement("i"), a = R() * 6.28, r = 90 + R() * 150; e.className = "conf"; e.style.cssText = "left:" + (b.left - p.left + b.width / 2) + "px;top:" + (b.top - p.top + b.height / 2) + "px;background:#" + c[i % c.length] + ";--x:" + (Math.cos(a) * r).toFixed(0) + "px;--y:" + (Math.sin(a) * r - 30).toFixed(0) + "px;--ro:" + (R() * 500 - 250).toFixed(0) + "deg;--dl:" + (1.25 + R() * .2).toFixed(2) + "s"; o.appendChild(e); setTimeout(function (e) { e.remove(); }, 3200, e); } }
  function finish(i, nl, nc) {
    if (G.done) return; G.done = true; if (Z.on && Z.can) rezoom(); else layout(); var me = gen, a = album(), nw = a.indexOf(G.k) < 0, r = obj("sc_rec"), best = !!r[G.l] && G.el < r[G.l]; cur = -1; G.st = stars(); del(key()); if (nw) { a.push(G.k); set("sc_alb", a); } if (!r[G.l] || best) { r[G.l] = G.el; set("sc_rec", r); }
    set("sc_games", (get("sc_games", 0) || 0) + 1); if (G.l === 4) set("sc_exp", (get("sc_exp", 0) || 0) + 1); if (G.n >= 10 && !G.er && !G.h) set("sc_clean", (get("sc_clean", 0) || 0) + 1);
    if (mod === "zi") { set("sc_day", { d: G.d, t: G.el, e: G.er, h: G.h, st: G.st, k: G.k }); set("sc_days", (get("sc_days", 0) || 0) + 1); var hh = get("hist", []); if (!Array.isArray(hh)) hh = []; if (hh.indexOf(G.d) < 0) { hh.push(G.d); set("hist", hh.sort().slice(-60)); } }
    PCH.ev({ won: 1, n: G.n, lvl: G.l, t: G.el, h: G.h, e: G.er, ln: nl, cl: nc }); light(-1); paint(); el.forEach(function (e, j) { e.style.setProperty("--w", Math.abs(row(i) - row(j)) + Math.abs(col(i) - col(j))); if (G.v[j] === 1) anim(j, "val", 1100); }); hint(L.sEnd); SND.win(); buzz([15, 50, 25]);
    setTimeout(function () { if (me !== gen) return; melt(RM); $("foaie").classList.add("fin"); $("man").classList.add("gol"); confetti(); }, RM ? 60 : 620); setTimeout(function () { if (me === gen) hint(L.pics[G.k], true); }, RM ? 300 : 1500);
    setTimeout(function () { if (me === gen && !$("menu").classList.contains("on")) showEnd(nw, best); }, RM ? 1100 : 3500);
  }
  function showEnd(nw, best) {
    $("winT").textContent = L.pics[G.k]; $("winPic").innerHTML = picture(G.k); $("winPic").setAttribute("aria-label", L.pics[G.k]); $("winP").textContent = (mod === "zi" ? L.day : L.free) + ", " + G.n + " × " + G.n; $("winS").innerHTML = starsT(G.st); $("winS").setAttribute("aria-label", G.st + " " + L.stL); $("winN").innerHTML = (nw ? "<i></i>" : "") + (best ? "<i></i>" : ""); if (nw) $("winN").firstChild.textContent = L.newP; if (best) $("winN").lastChild.textContent = L.recN;
    [[L.time, mmss(G.el)], [L.err, G.er], [L.hin, G.h]].forEach(function (x, k) { $("w" + (k + 1) + "L").textContent = x[0]; $("w" + (k + 1)).textContent = x[1]; }); $("againBtn").textContent = mod === "zi" ? L.free : L.again;
    $("pdRes").className = ""; $("pdRes").innerHTML = ""; if (mod === "zi" && window.PDAY) PDAY.result($("pdRes"), { g: "schite", v: "", a: G.el, b: G.er + G.h, d: G.d }); $("winMod").classList.add("on"); shareP = shareBlob = null; try { prepShare(); } catch (e) {}
  }
  $("againBtn").onclick = function () { begin("liber", mod === "zi" ? {} : { fresh: true, lv: G.l }); }; $("winPic").onclick = function () { $("winMod").classList.remove("on"); };
  function redo() { var g = G; g.v = g.v.map(function () { return 0; }); g.und = []; g.bad = {}; if (mod !== "zi") { g.el = g.er = 0; g.h = 0; g.hb = 0; } g.mv = 0; cur = -1; tool = 1; Z.l = -1; paint(); hint(L.s0); save(); }   // la provocarea zilei timpul și greșelile rămân, ca să fie cinstit
  function askRedo() { if (!G || G.done || !G.mv) return; $("giveP").textContent = L.redoP; $("giveMod").classList.add("on"); }
  $("giveN").onclick = function () { $("giveMod").classList.remove("on"); }; $("giveY").onclick = function () { $("giveMod").classList.remove("on"); clue(false, true); redo(); layout(); };

  // ---------- trimiterea rezultatului ----------
  var shareP = null, shareBlob = null;
  function here() { return new URL("./", location.href).href.replace(/index\.html$/, ""); }
  function prepShare() {   // la provocarea zilei, doar jumătate din pătrățele: nu stricăm surpriza nimănui
    if (!window.PSHARE || !G) return null; var g0 = G, zi = mod === "zi", im = new Image(), n = G.n, half = '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900" viewBox="-.7 -.7 ' + (n + 1.4) + " " + (n + 1.4) + '"><rect x="-1" y="-1" width="' + (n + 2) + '" height="' + (n + 2) + '" fill="' + DS[G.k].bg + '"/>' + squares(G.k, n, function (i) { return M.hash("p" + i) % 5 < 2; }).replace(/ style="[^"]*"/g, "") + "</svg>";
    shareP = new Promise(function (ok, no) { im.onload = ok; im.onerror = no; im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(zi ? half : picture(G.k).replace("<svg ", '<svg width="900" height="900" ')); }).then(function () {
      var Z = 560; return PSHARE.card({ sub: L.name + " · " + (zi ? L.day : L.free), bodyH: Z + 20, draw: function (g, x, y, W0) { var X = x + (W0 - Z) / 2, Y = y + 10, r = 34; g.save(); g.beginPath(); g.moveTo(X + r, Y); g.arcTo(X + Z, Y, X + Z, Y + Z, r); g.arcTo(X + Z, Y + Z, X, Y + Z, r); g.arcTo(X, Y + Z, X, Y, r); g.arcTo(X, Y, X + Z, Y, r); g.closePath(); g.clip(); g.drawImage(im, X, Y, Z, Z); g.restore(); }, big: zi ? mmss(g0.el) : L.pics[g0.k], unit: zi ? "" : n + " × " + n, q: L.q, link: here() }); }); shareP.then(function (b) { if (shareP) shareBlob = b; }, function () { shareP = null; }); return shareP;
  }
  $("shareBtn").onclick = function () { var x = f(mod === "zi" ? L.inviteD : L.inviteF, { t: mmss(G.el) }) + "\n" + here(); if (window.PSHARE) PSHARE.send({ blob: shareBlob || shareP || prepShare(), text: x, name: "pastelo-schite.png" }); else if (navigator.clipboard) navigator.clipboard.writeText(x).then(function () { toast(L.copied); }); };

  // ---------- sunet: note scurte, făcute aici; muzica e cea comună (shared/calm.js) ----------
  var SND = (function () {
    var ac = null, sfxG, musG, calm = null, P = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86, 88];
    function vol(k) { var v = get(k, 1); return typeof v === "number" ? Math.max(0, Math.min(1, v)) : 1; }
    function ok(k) { return get(k, true) !== false; }
    function ctx() { if (ac) return ac; var A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); var c = ac.createDynamicsCompressor(); c.connect(ac.destination); sfxG = ac.createGain(); sfxG.connect(c); musG = ac.createGain(); musG.gain.value = 0; musG.connect(c); if (window.PCALM) calm = PCALM.create(ac, musG); levels(); return ac; }
    function levels() { if (!ac) return; sfxG.gain.setTargetAtTime(ok("sfx") ? .5 * vol("sfxVol") : 0, ac.currentTime, .02); musG.gain.setTargetAtTime(ok("mus") ? .9 * vol("musVol") : 0, ac.currentTime, .3); }
    function tone(m, t, g, len, part) { (part || [[1, 1], [3, .12]]).forEach(function (p) { var o = ac.createOscillator(), a = ac.createGain(); o.type = "sine"; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12) * p[0]; a.gain.setValueAtTime(.01, t); a.gain.exponentialRampToValueAtTime(Math.max(.011, g * p[1]), t + .008); a.gain.exponentialRampToValueAtTime(.01, t + len / (p[0] > 1 ? 2.5 : 1)); o.connect(a); a.connect(sfxG); o.start(t); o.stop(t + len + .05); }); }
    function bowl(m, t, g) { tone(m, t, g, 3.2, [[1, 1], [2.71, .3], [5.15, .1], [1.004, .5]]); }
    function sfx(fn) { if (!ok("sfx") || vol("sfxVol") === 0 || !ctx()) return; if (ac.state === "suspended") ac.resume(); fn(ac.currentTime); }
    return {
      drag: function (k) { sfx(function (t) { tone(P[Math.min(11, k)], t, .085, .22); }); }, step: function (n) { sfx(function (t) { tone(P[Math.min(11, 2 + n)], t, .11, .35); }); }, tic: function () { sfx(function (t) { tone(78, t, .035, .08, [[1, 1]]); }); }, back: function () { sfx(function (t) { tone(69, t, .08, .25); tone(64, t + .07, .07, .3); }); }, no: function () { sfx(function (t) { tone(57, t, .12, .22); tone(54, t + .09, .12, .3); }); },
      line: function () { sfx(function (t) { [5, 7, 9].forEach(function (k, i) { tone(P[k], t + .05 + i * .07, .1, .5); }); }); }, win: function () { sfx(function (t) { [0, 2, 3, 5, 7, 9].forEach(function (k, i) { bowl(P[k], t + .1 + i * .14, .11); }); bowl(P[0] - 12, t + 1.1, .12); }); },
      levels: levels, music: function () { var want = ok("mus") && vol("musVol") > 0 && !document.hidden; if (want) { if (!ctx()) return; if (ac.state === "suspended") ac.resume(); if (calm) calm.start(); } else if (calm) calm.stop(); levels(); },
      wake: function () { if (ac && ac.state === "suspended" && !document.hidden) ac.resume(); }, hide: function () { if (!ac) return; if (document.hidden) { if (calm) calm.stop(); ac.suspend(); } else { ac.resume(); SND.music(); } }
    };
  })();
  function firstGesture() { SND.music(); removeEventListener("pointerdown", firstGesture); removeEventListener("keydown", firstGesture); }
  addEventListener("pastelo-audio", function () { if (get("mus", true) !== false) SND.music(); }); addEventListener("pointerdown", firstGesture); addEventListener("keydown", firstGesture); addEventListener("pointerup", function () { SND.wake(); }); document.addEventListener("visibilitychange", function () { SND.hide(); });

  // ---------- atingeri și taste ----------
  // un deget desenează; două degete măresc și mută tabla; pe tabla mărită, un deget tras de numere (sau cu „Mută”) o plimbă
  var pid = null, fo = $("foaie"), F = {}, ges = null, pt = null, raf = 0;
  function fingers() { return Object.keys(F).map(function (k) { return F[k]; }); }
  function pinch() { var a = fingers(), g = $("gr").getBoundingClientRect(), x = (a[0].x + a[1].x) / 2, y = (a[0].y + a[1].y) / 2; ges = { t: "doi", d: Math.max(30, Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y)), u: U, gx: (x - g.left) / U, gy: (y - g.top) / U, z: zoomed() }; }
  function pinching() {
    raf = 0; var a = fingers(); if (!ges || ges.t !== "doi" || a.length < 2 || !live()) return; var d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y), x = (a[0].x + a[1].x) / 2, y = (a[0].y + a[1].y) / 2, u = Math.max(Z.u0, Math.min(UMAX, ges.u * d / ges.d));
    if (!ges.on && Math.abs(d - ges.d) < 14) { if (!ges.z) return; u = ges.u; } else { ges.on = true; if (!ges.z && u < Z.u0 * 1.06) return; if (Math.abs(u - U) > .2 || !zoomed()) { Z.on = true; Z.u = u; layout(); paint(); } }
    var r = fo.getBoundingClientRect(); move(x - r.left - fo._L - ges.gx * U, y - r.top - fo._T - ges.gy * U);
  }
  function edge2() {   // când tragi spre margine, tabla mărită vine singură
    if (!T || !T.ax || !pt || !zoomed()) return; var v = $("vp").getBoundingClientRect(), q = 30, h = T.ax === "x", p = h ? pt.x : pt.y, a = h ? v.left : v.top, b = h ? v.right : v.bottom, k = p > b - q ? Math.min(1, (p - b + q) / q) : p < a + q ? -Math.min(1, (a + q - p) / q) : 0; if (k && move(Z.x - (h ? k * 6 : 0), Z.y - (h ? 0 : k * 6))) follow(pt); requestAnimationFrame(edge2);
  }
  function follow(p) { var d = at({ clientX: p.x, clientY: p.y }), n = G.n; pull(Math.max(0, Math.min(n - 1, d.y)) * n + Math.max(0, Math.min(n - 1, d.x))); }
  fo.addEventListener("pointerdown", function (e) {
    if (e.target.closest(".zm") || !live() || e.pointerType === "mouse" && e.button === 1) return; if (e.pointerType !== "mouse") { if (e.isPrimary) { F = {}; ges = null; } F[e.pointerId] = { x: e.clientX, y: e.clientY }; if (fingers().length > 2) return; if (fingers().length === 2 && Z.can) { e.preventDefault(); drop(true); pid = null; pinch(); return; } }
    if (T || ges) return; var d = at(e); if (zoomed() && (d.i < 0 || tool === 3)) { e.preventDefault(); try { fo.setPointerCapture(e.pointerId); } catch (x) {} ges = { t: "unu", id: e.pointerId, x: e.clientX - Z.x, y: e.clientY - Z.y }; fo.classList.add("trag"); return; }
    if (d.i < 0) return; e.preventDefault(); pid = e.pointerId; pt = { x: e.clientX, y: e.clientY }; try { fo.setPointerCapture(pid); } catch (x) {} cur = -1; press(d.i, e.button === 2 || e.shiftKey);
  });
  fo.addEventListener("pointermove", function (e) {
    if (F[e.pointerId]) F[e.pointerId] = { x: e.clientX, y: e.clientY }; if (ges) { if (ges.t === "doi") { if (!raf) raf = requestAnimationFrame(pinching); } else if (ges.id === e.pointerId) move(e.clientX - ges.x, e.clientY - ges.y); return; }
    if (T && e.pointerId === pid) { pt = { x: e.clientX, y: e.clientY }; var was = T.ax; follow(pt); if (T.ax && !was && zoomed()) requestAnimationFrame(edge2); } else if (!T && live() && e.pointerType === "mouse") light(tool === 3 ? -1 : at(e).i);
  });
  function lift(e, no) {
    delete F[e.pointerId]; if (ges) { if (ges.t === "doi" ? fingers().length : ges.id !== e.pointerId) return; var g = ges; ges = null; fo.classList.remove("trag"); if (g.on) { if (zoomed() && U < Z.u0 * 1.15) zoom(false, true); else { set("sc_zm", Z.on); if (!g.z && zoomed()) hint(L.zmH); } } return; }
    if (T && e.pointerId === pid) drop(no);
  }
  addEventListener("pointerup", function (e) { lift(e); }); addEventListener("pointercancel", function (e) { lift(e, true); }); addEventListener("blur", function () { F = {}; ges = null; fo.classList.remove("trag"); drop(true); });
  fo.addEventListener("wheel", function (e) {   // rotița mută tabla mărită; cu Ctrl (sau ciupit pe trackpad) o mărește
    if (!live() || T || !Z.can || !zoomed() && !e.ctrlKey) return; e.preventDefault(); if (!e.ctrlKey) { move(Z.x - (e.shiftKey ? e.deltaY : e.deltaX), Z.y - (e.shiftKey ? 0 : e.deltaY)); return; }
    var g = $("gr").getBoundingClientRect(), r = fo.getBoundingClientRect(), gx = (e.clientX - g.left) / U, gy = (e.clientY - g.top) / U, u = Math.min(UMAX, U * Math.exp(-Math.max(-40, Math.min(40, e.deltaY)) * .01)), was = zoomed(); if (u < Z.u0 * 1.03) { if (was) zoom(false, true); return; } Z.on = true; Z.u = u; set("sc_zm", true); layout(); paint(); if (!was) hint(L.zmH); move(e.clientX - r.left - fo._L - gx * U, e.clientY - r.top - fo._T - gy * U);
  }, { passive: false });
  fo.addEventListener("pointerleave", function (e) { if (!T && G && e.pointerType === "mouse") light(-1); }); fo.addEventListener("contextmenu", function (e) { e.preventDefault(); }); fo.addEventListener("click", function () { if (G && G.done && fo.classList.contains("fin")) $("winMod").classList.add("on"); });
  $("moveBtn").onclick = function () { if (!live()) return; tool = tool === 3 ? 1 : 3; SND.tic(); paint(); };
  $("fillBtn").onclick = function () { if (!live()) return; tool = 1; SND.tic(); paint(); }; $("markBtn").onclick = function () { if (!live()) return; tool = 2; SND.tic(); paint(); };
  $("undoBtn").onclick = undo; $("hintBtn").onclick = ask; $("pY").onclick = function () { clue(true); }; $("pN").onclick = function () { clue(false); };
  addEventListener("keydown", function (e) {
    if (e.key === "Escape" && H) return clue(false); if (!live() || T || anyMenu()) return; if ((e.ctrlKey || e.metaKey) && e.key === "z") { e.preventDefault(); return undo(); } if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || "")) return;
    var k = e.key, n = G.n, d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[k], b = (e.target || {}).tagName === "BUTTON";
    if ((k === "+" || k === "=" || k === "-") && Z.can) { e.preventDefault(); if (Z.on !== (k !== "-")) { if (cur >= 0) Z.l = cur; zoom(k !== "-"); } return; } if (d) { e.preventDefault(); if (b) e.target.blur(); if (tool === 3) tool = 1; cur = cur < 0 ? 0 : (row(cur) + d[1] + n) % n * n + (col(cur) + d[0] + n) % n; seen(cur); paint(); light(cur); } else if (k === "Escape") { cur = -1; light(-1); paint(); } else if (cur >= 0 && !b && (k === " " || k === "Enter" || k === "x" || k === "X")) { e.preventDefault(); var v = G.v[cur], x = k === "x" || k === "X"; if (v === 1 && (showE() || x)) return; apply([cur], v ? 0 : x ? 2 : 1, v); }
  });

  // ---------- texte ----------
  $("h1t").textContent = $("mTitle").textContent = L.name; $("giveT").textContent = L.redo + "?"; $("giveY").textContent = L.redo; $("giveN").textContent = L.no; $("shareBtn").textContent = L.share; $("homeBtn2").setAttribute("aria-label", L.menu); $("homeBtn2").title = L.menu; $("helpT").textContent = L.helpT; $("helpOk").textContent = L.ok; $("abX").textContent = L.close; $("pzX").textContent = L.back; $("abT").textContent = L.alb;
  $("mSet").setAttribute("aria-label", L.set); $("setBtn").setAttribute("aria-label", L.set); $("mBack").setAttribute("aria-label", L.all); $("home").setAttribute("aria-label", L.menu); $("helpBtn").setAttribute("aria-label", L.helpT);
  $("undoBtn").innerHTML = ic("undo") + "<span></span>"; $("undoBtn").lastChild.textContent = L.undo; $("fillBtn").innerHTML = '<span class="q"></span><span></span>'; $("fillBtn").lastChild.textContent = L.fill; $("markBtn").innerHTML = '<span class="q x"></span><span></span>'; $("markBtn").lastChild.textContent = L.mark; $("moveBtn").innerHTML = ic("muta") + "<span></span>"; $("moveBtn").lastChild.textContent = L.mv;
  var CR = "#9b98b3";
  (function () {
    function bar(c, t) { return '<svg viewBox="0 0 52 50">' + t + c.map(function (x, i) { return '<rect x="' + (3.5 + i * 9.2) + '" y="25" width="8" height="8" rx="2.4" fill="' + (x || "var(--card)") + '"/>'; }).join("") + "</svg>"; } function tx(x, t) { return '<text x="' + x + '" y="20" font-size="14" font-weight="900" fill="currentColor" text-anchor="middle" font-family="Nunito, sans-serif">' + t + "</text>"; }
    [bar([CR, CR, "", CR, CR], tx(12, 2) + tx(40, 2)), bar([CR, CR, CR, "", ""], '<path d="M7 40H27M22 36l5 4-5 4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' + tx(17, 3)), bar(["#f7a8bd", "#f7a8bd", "#ffdc80", "#a5e0c4", "#a5e0c4"], ""), ic("mare"), ic("bec"), star(true)].forEach(function (x, i) { var li = document.createElement("li"); li.innerHTML = "<span aria-hidden='true'>" + x + "</span><div></div>"; li.lastChild.textContent = L.h[i]; $("helpL").appendChild(li); });
  })();
  document.querySelectorAll(".mod").forEach(function (m) { if (/^(adMod|winMod)$/.test(m.id)) return; m.addEventListener("click", function (e) { if (e.target === m || e.target.hasAttribute("data-close")) m.classList.remove("on"); }); });
  function openHelp() { $("helpMod").classList.add("on"); } $("helpBtn").onclick = $("mHelp").onclick = openHelp;

  // ---------- setări; ceasul stă cât e deschis un meniu ----------
  function anyMenu() { return !!document.querySelector(".psMod.on, .mod.on, .plMod.on, #menu.on, .pdMod, .pchM.on, body.adOn"); }
  setInterval(function () { if (!G || G.done || document.hidden || anyMenu()) return; G.el++; clock(); if (G.el % 5 === 0) save(); }, 1000);
  if (window.PSHOP) {
    PSHOP.init({ getLang: function () { return window.PL ? PL.base : "ro"; }, setLang: function (v) { if (window.PL && PL.set) PL.set(v); else { set("lang", v); location.reload(); } }, toast: toast, audio: true, onAudio: function (k) { if (k === "mus") SND.music(); else SND.levels(); }, onChange: function () {}, dots: ["setBtn", "mSet"], home: "../index.html", onMenu: function () { showMenu(); }, inGame: function () { return !$("menu").classList.contains("on"); }, onRestart: askRedo, canRestart: function () { return G && !G.done && G.mv > 0; } });
    $("setBtn").onclick = $("mSet").onclick = function () { PSHOP.openSettings(); };
    // un rând numai al jocului: „Arată greșelile”
    var vr = $("psVib") && $("psVib").closest(".row"); if (vr) { var er = document.createElement("div"); er.className = "row"; er.innerHTML = '<span></span><button class="psTg" id="psGre" type="button"></button>'; er.firstChild.textContent = L.showE; er.lastChild.setAttribute("aria-label", L.showE); vr.insertAdjacentElement("beforebegin", er); var pg = function () { $("psGre").classList.toggle("on", showE()); $("psGre").setAttribute("aria-pressed", showE()); }; $("psGre").onclick = function () { set("sc_gre", !showE()); pg(); if (G) paint(); }; pg(); }
  }

  // ---------- meniul jocului ----------
  var ART = (function () {
    function sheetA(num, cel, x) { var s = '<svg viewBox="0 0 88 88"><rect x="8" y="8" width="72" height="72" rx="14" fill="#fff"/>', i; num.forEach(function (q) { s += '<text x="' + q[0] + '" y="' + q[1] + '" font-size="12" font-weight="900" fill="#4a4458" text-anchor="middle" font-family="Nunito, sans-serif">' + q[2] + "</text>"; }); for (i = 0; i <= 3; i++) s += '<path d="M26 ' + (26 + i * 16) + "H74M" + (26 + i * 16) + ' 26V74" stroke="#dfe3f3" stroke-width="1.3" stroke-linecap="round"/>'; cel.forEach(function (c) { s += '<rect x="' + (27.3 + c[0] * 16) + '" y="' + (27.3 + c[1] * 16) + '" width="13.4" height="13.4" rx="4" fill="' + c[2] + '"/>'; }); return s + x + "</svg>"; } function X(x, y) { return '<path d="M' + x + " " + y + 'l6 6m0-6l-6 6" stroke="#b9b0cf" stroke-width="2" stroke-linecap="round"/>'; }
    return { zi: sheetA([[34, 22, 2], [50, 22, 3], [66, 22, 2], [18, 38, 1], [18, 54, 3], [18, 70, 1]], [[0, 1, CR], [1, 1, CR], [2, 1, CR], [1, 0, "#f28a9c"], [1, 2, "#7ccb9f"]], X(31, 63) + X(63, 63) + X(31, 31) + X(63, 31)),
      lib: '<svg viewBox="0 0 88 88">' + [[10, 10, "#f7a8bd"], [34, 10], [58, 10, "#ffdc80"], [10, 34], [34, 34, "#9d8fe3"], [58, 34, "#a5e0c4"], [10, 58, "#9fcaf7"], [34, 58, "#ffc8a2"], [58, 58]].map(function (p) { return '<rect x="' + p[0] + '" y="' + p[1] + '" width="20" height="20" rx="6" fill="' + (p[2] || "#fff") + '"/>'; }).join("") + "</svg>",
      alb: '<svg viewBox="0 0 88 88">' + [[10, 12, -8], [34, 34, 7]].map(function (p) { return '<rect x="' + p[0] + '" y="' + p[1] + '" width="42" height="42" rx="11" fill="#fff" stroke="#f3c9a4" stroke-width="2.2" stroke-dasharray="5 4.5" transform="rotate(' + p[2] + " " + (p[0] + 21) + " " + (p[1] + 21) + ')"/>'; }).join("") + "</svg>" };
  })();
  (function () { var vb = GRL[12].ciuperca[2], q = vb[2] / 12; $("mini").innerHTML = '<svg class="px" viewBox="-.8 -.8 13.6 13.6">' + squares("ciuperca", 12) + '</svg><svg class="ds" viewBox="' + [vb[0] - .8 * q, vb[1] - .8 * q, 13.6 * q, 13.6 * q].map(function (x) { return x.toFixed(2); }).join(" ") + '"><rect x="-50" y="-50" width="220" height="220" fill="' + DS.ciuperca.bg + '"/>' + DS.ciuperca.b + DS.ciuperca.t + "</svg>"; })();
  $("thF").innerHTML = ART.lib; L.lv.forEach(function (x, l) { var b = document.createElement("button"); b.type = "button"; b.textContent = x; b.onclick = function () { set("sc_l", l); free(); }; $("lvls").appendChild(b); });
  function done(v) { var s = GRL[v.n][v.k][0], t = 0, a = 0; for (var i = 0; i < s.length; i++) if (s[i] !== ".") { t++; if (v.v[i] === "1") a++; } return Math.floor(a / t * 100) + "%"; }
  function free() { var l = lvl(), v = saved("sc_F" + l), r = obj("sc_rec")[l]; if (v && !v.mv) v = null; $("cF").className = "card mCard l" + l; $("cFp").textContent = L.lvP[l]; $("cFl").textContent = r ? f(L.rec, { t: mmss(r) }) : ""; [].forEach.call($("lvls").children, function (b, i) { b.classList.toggle("on", i === l); b.setAttribute("aria-pressed", i === l); }); $("cFgo").textContent = v ? L.cont + " · " + done(v) : L.play; $("cFnew").hidden = !v; $("cFnew").textContent = L.fresh; }
  function img(k) { var e = document.createElement("img"); e.alt = ""; e.src = sticker(k); return e; }
  function showMenu() {
    try { sessionStorage.removeItem("pst_scr_sc"); } catch (e) {} drop(true); clue(false, true); if (G && !G.done) save(); ["giveMod", "winMod", "albMod", "picMod"].forEach(function (i) { $(i).classList.remove("on"); });
    var d = dayKey(), o = get("sc_day", null), v = saved("sc_Z"), a = album(), n = SZ[WEEK[new Date().getDay()]]; if (o && o.d !== d) o = null; if (v && (v.d !== d || !v.mv)) v = null; $("mSub").textContent = L.sub; $("cZt").textContent = L.day; $("cZp").textContent = f(L.dayP, { n: n }).replace(/ × /g, "\u00a0×\u00a0"); $("cZl").innerHTML = o ? starsT(o.st) + "<span></span>" : ""; if (o) $("cZl").lastChild.textContent = mmss(o.t); $("cZgo").textContent = o ? L.see : v ? L.cont + " · " + done(v) : L.play;
    $("thZ").innerHTML = o && DS[o.k] ? "" : ART.zi; if (o && DS[o.k]) $("thZ").appendChild(img(o.k)); $("cFt").textContent = L.free; free(); $("cAt").textContent = L.alb; $("cAp").textContent = a.length ? L.albP : L.albP0; $("cAl").textContent = f(L.albN, { n: a.length, m: DK.length }); $("cAgo").textContent = L.albO; $("thA").innerHTML = a.length ? "" : ART.alb; a.slice(-2).forEach(function (k) { $("thA").appendChild(img(k)); });
    $("mHelp").textContent = "? " + L.helpT; PCH.paint(); $("menu").classList.add("on"); $("menu").scrollTop = 0;
  }
  function hideMenu() { $("menu").classList.remove("on"); layout(); }
  $("cAgo").onclick = function () {
    var a = album(), g = $("gal"); $("abP").textContent = a.length === DK.length ? L.albA : a.length ? L.albT : L.albE; g.textContent = "";
    ["fructe", "natura", "animale", "lucruri"].forEach(function (gr, q) { var l = DK.filter(function (k) { return DS[k].gr === gr; }), s = document.createElement("section"), n = 0; s.className = "pag"; s.innerHTML = '<h4><b></b><span></span></h4><div class="stk"></div>'; l.forEach(function (k) { var e; if (a.indexOf(k) < 0) { e = document.createElement("span"); e.innerHTML = '<i class="lip"></i>'; } else { n++; e = document.createElement("button"); e.type = "button"; e.style.setProperty("--r", M.hash(k) % 13 - 6 + "deg"); e.setAttribute("aria-label", L.pics[k]); e.appendChild(img(k)); e.onclick = function () { $("pzP").innerHTML = picture(k); $("pzT").textContent = L.pics[k]; $("picMod").classList.add("on"); }; } s.lastChild.appendChild(e); }); s.querySelector("b").textContent = L.gr[q]; s.querySelector("h4 span").textContent = n + " / " + l.length; g.appendChild(s); }); $("albMod").classList.add("on");
  };
  document.addEventListener("DOMContentLoaded", function () { if (window.PDAY) PDAY.pill($("cZgo"), function () { PDAY.open({ g: "schite", v: "" }); }); });
  PCH.init({ g: "schite", after: $("cZ"), won: function () { if (G && !G.done) status(); }, go: function (m) { hideMenu(); if (m.k === "day") return begin("zi"); var l = m.k === "mini5" ? 0 : m.lv !== undefined ? m.lv + 1 : lvl(); set("sc_l", l); begin("liber", { lv: l }); } });
  $("cZgo").onclick = function () { hideMenu(); begin("zi"); }; $("cFgo").onclick = function () { hideMenu(); begin("liber"); }; $("cFnew").onclick = function () { hideMenu(); begin("liber", { fresh: true }); };
  $("home").onclick = function (e) { e.preventDefault(); showMenu(); }; $("homeBtn2").onclick = showMenu;

  addEventListener("resize", layout); if (window.ResizeObserver) new ResizeObserver(layout).observe($("loc")); addEventListener("pagehide", save); document.addEventListener("visibilitychange", function () { if (document.hidden) save(); });
  var qm = (location.search.match(/[?&]m=(day|free)\b/) || [])[1], scr = null; try { scr = JSON.parse(sessionStorage.getItem("pst_scr_sc") || "null"); } catch (e) {}
  if (qm) begin(qm === "day" ? "zi" : "liber"); else if (scr && scr.d === dayKey() && /^(zi|liber)$/.test(scr.m)) begin(scr.m, { lv: scr.lv }); else showMenu();
  if (!get("sc_help", false)) { set("sc_help", true); setTimeout(openHelp, 400); }
  if (/[?&]test\b/.test(location.search)) window.__sc = { G: function () { return G; }, SOL: function () { return SOL; }, CL: function () { return CL; }, apply: apply, begin: begin, explain: explain, ask: ask, clue: clue, dayPic: dayPic, L: L, set: function (l, k) { mod = "liber"; G = build("liber", l, dayKey()); G.k = k; SOL = GRL[G.n][k][0].split("").map(function (c) { return c === "." ? 0 : 1; }); CL = M.clues(SOL, G.n); LN = M.lines(G.n); board(); layout(); paint(); } };
})();
