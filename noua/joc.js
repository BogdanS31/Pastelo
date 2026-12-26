/* Pastelo – Cifre (sudoku). Regulile de pe hârtie, cu ideea noastră: fiecare careu terminat descoperă o bucată din desenul de sub cifre.
   Chei: pst_sd_Z (provocarea începută), pst_sd_F0…F4 (grilele libere începute, pe nivel), pst_sd_day { d, t, e, h, st }, sd_days, sd_games, sd_alb (desenele descoperite),
   sd_rec { nivel: secunde }, sd_exp (câte la Expert), sd_clean (una de 9 × 9 fără greșeli și indicii), sd_l nivelul ales, sd_gre false = nu arăta greșelile, sd_help, pst_bk_noua (indicii din premii și cadouri). */
(function () {
  "use strict";
  if (!window.NOUA || NOUA.API !== 1 || !window.SDTX || !window.GRILE || !window.PZD) {   // pagină și fișiere din versiuni diferite: luăm totul din nou
    try { var nr = +sessionStorage.getItem("pst_mix") || 0; if (nr < 3) { sessionStorage.setItem("pst_mix", nr + 1); fetch("../version.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) { return Promise.all(["motor.js", "grile.js", "texte.js", "joc.js", "stil.css", "../puzzle/desene.js"].map(function (f) { return fetch(f + "?v=" + j.v, { cache: "reload" }); })).then(function () { var u = new URL(location.href); u.searchParams.set("v", j.v); location.replace(u.href); }); }); } } catch (e) {}
    return;
  }
  try { sessionStorage.removeItem("pst_mix"); } catch (e) {}
  var $ = function (id) { return document.getElementById(id); }, M = window.NOUA;
  function get(k, d) { try { var v = localStorage.getItem("pst_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem("pst_" + k, JSON.stringify(v)); } catch (e) {} }
  function del(k) { try { localStorage.removeItem("pst_" + k); } catch (e) {} }
  function obj(k) { var o = get(k, {}); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; }
  var th = get("uitheme", "auto"); if (th !== "auto") document.documentElement.setAttribute("data-theme", th);
  var RM = (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) || get("lite", false) === true;
  var L = SDTX[(window.PL && PL.code) || "ro"] || SDTX.en, LOC = (window.PL && PL.loc) || "ro-RO", LOW = !(window.PL && PL.code === "de");
  document.title = L.title;
  function f(s, o) { return s.replace(/\{(\w)\}/g, function (m, k) { return k in o ? o[k] : m; }); }
  function dayKey() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function dayNo(k) { var p = k.split("-"); return Math.round(Date.UTC(+p[0], p[1] - 1, +p[2]) / 864e5); }
  function mmss(s) { s = Math.floor(s); return s >= 3600 ? Math.floor(s / 3600) + ":" + String(Math.floor(s / 60) % 60).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0") : Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  function buzz(p) { if (navigator.vibrate && get("vib", true) !== false) try { navigator.vibrate(p); } catch (e) {} }
  function Up(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function lname(l) { return LOW ? L.lv[l].toLowerCase() : L.lv[l]; }
  function toast(s) { var t = $("toast"); t.textContent = s; t.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(function () { t.classList.remove("on"); }, 2200); }

  var LV = ["mic", "usor", "mediu", "greu", "expert"], WEEK = [4, 1, 2, 3, 2, 3, 2];   // greutatea provocării, de duminică până sâmbătă
  var CUT = [62, 36, 100, 62, 52, 100, 100, 84, 100, 88, 48, 100, 92, 44, 94, 86, 72, 70, 76, 88, 34, 92, 92, 40];   // de unde se taie pătratul din fiecare tablou (puzzle/desene.js)
  var IC = {
    undo: '<path d="M8.5 5 4 9.5 8.5 14M4.5 9.500H14a5 5 0 0 1 0 10h-3.5"/>', pen: '<path d="M4.5 19.500l1.2-4.700L15.8 4.700a1.9 1.9 0 0 1 2.7 0l.8.8a1.9 1.9 0 0 1 0 2.700L9.2 18.300z"/><path d="M13.8 6.700l3.5 3.5"/>', nota: '<rect x="4" y="4" width="16" height="16" rx="4"/><circle class="p" cx="8.5" cy="8.5" r="1.3"/><circle class="p" cx="12" cy="12" r="1.3"/><circle class="p" cx="15.5" cy="15.5" r="1.3"/><circle class="p" cx="15.5" cy="8.5" r="1.3"/><circle class="p" cx="8.5" cy="15.5" r="1.3"/>',
    bec: '<path d="M9 17.500h6M10.3 20.500h3.400M12 3.500a5.8 5.8 0 0 0-3.6 10.400c.7.6 1 1.2 1 2h5.200c0-.8.3-1.4 1-2A5.8 5.8 0 0 0 12 3.500z"/>', play: '<rect x="3" y="5" width="18" height="14" rx="4"/><path class="p" d="M10.5 9.300v5.400l4.4-2.700z"/>', ster: '<path d="M8.5 19.500l-4-4a1.9 1.9 0 0 1 0-2.700l7.7-7.700a1.9 1.9 0 0 1 2.7 0l4 4a1.9 1.9 0 0 1 0 2.700l-7.7 7.700zM8.5 9l6.5 6.500M8.5 19.500h11"/>', bifa: '<path d="M5 12.500l4.5 4.500L19 7.5"/>'
  };
  function ic(k) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + IC[k] + "</svg>"; }
  function star(on, i) { return '<svg class="st5' + (on ? "" : " nu") + '" style="--i:' + (i || 0) + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l2.4 5 5.4.7-4 3.8 1 5.4L12 16.3l-4.8 2.6 1-5.4-4-3.8 5.4-.7z"/></svg>'; }
  function starsT(n) { return star(n > 0, 0) + star(n > 1, 1) + star(n > 2, 2); }

  // ---------- desenele: cele 24 de locuri desenate de noi la Puzzle ----------
  var PC = {};
  function svgOf(i) { return PZD.pic("t" + (i + 1)).svg.replace('width="900" height="1200" viewBox="0 0 300 400"', 'width="900" height="900" viewBox="0 ' + CUT[i] + ' 300 300"'); }
  function poza(i) { return PC[i] || (PC[i] = 'url("data:image/svg+xml,' + encodeURIComponent(svgOf(i)).replace(/'/g, "%27") + '")'); }
  function album() { var a = get("sd_alb", []); return Array.isArray(a) ? a.filter(function (i) { return i >= 0 && i < 24; }) : []; }
  function dayPic(d) { return dayNo(d) % 24; }
  function nextPic() {   // un desen pe care nu-l ai, nici la provocarea de azi, nici sub altă grilă începută; ordinea e alta pentru fiecare
    var sd = get("sd_seed", 0); if (!sd) { sd = 1 + Math.floor(Math.random() * 1e9); set("sd_seed", sd); } var a = album(), no = [dayPic(dayKey())]; LV.forEach(function (_, l) { var v = saved("sd_F" + l); if (v) no.push(v.pz); });
    var all = M.mix(CUT.map(function (_, i) { return i; }), M.rng(sd)), q = all.filter(function (i) { return a.indexOf(i) < 0 && no.indexOf(i) < 0; }); if (!q.length) q = all.filter(function (i) { return no.indexOf(i) < 0; }).slice(Math.floor(Math.random() * 12)); return q[0];
  }

  // ---------- starea ----------
  // mod: "zi" sau "liber". G: b grila dată, s soluția, v ce e pe tablă, nt notițele (biți), und pașii înapoi, el secundele (cu cele 30 pentru fiecare greșeală sau indiciu), er greșeli, h indicii, hb indicii în plus, dg cifrele deja numărate la misiuni
  var mod = "zi", G = null, E = null, el = [], ce = [], sel = -1, arm = 0, pen = false, H = null, gen = 0, stage = $("stage");
  function build(m, l, d) { var n = l ? 9 : 6, seed = m === "zi" ? "noua" + d : "l" + l + "." + Date.now() + Math.random(), R = M.rng(M.hash(seed)), Q = GRILE[LV[l]], q = M.shuffle(Q[Math.floor(R() * Q.length)], n, R); return { d: d, l: l, n: n, b: q.v.join(""), s: q.sol.join(""), v: q.v.slice(), nt: q.v.map(function () { return 0; }), und: [], el: 0, er: 0, h: 0, hb: 0, dg: {}, mv: 0, pz: m === "zi" ? dayPic(d) : nextPic() }; }
  function key() { return mod === "zi" ? "sd_Z" : "sd_F" + G.l; }
  function saved(k) { var v = get(k, null); return v && v.v1 === 1 && typeof v.b === "string" && typeof v.s === "string" && v.b.length === v.n * v.n && v.s.length === v.b.length && Array.isArray(v.v) && v.v.length === v.b.length && Array.isArray(v.nt) && v.pz >= 0 && v.pz < 24 ? v : null; }
  function save() { if (!G || G.done) return; set(key(), { v1: 1, d: G.d, l: G.l, n: G.n, b: G.b, s: G.s, v: G.v, nt: G.nt, und: G.und.slice(-40), el: G.el, er: G.er, h: G.h, hb: G.hb, dg: Object.keys(G.dg).join(), mv: G.mv, pz: G.pz }); }
  function sol(i) { return +G.s[i]; } function given(i) { return G.b[i] !== "0"; } function good(i) { return G.v[i] === sol(i); }
  function showE() { return get("sd_gre", true) !== false; }
  function wrong(i) { if (given(i) || !G.v[i] || good(i)) return false; return showE() || E.peers[i].some(function (j) { return G.v[j] === G.v[i]; }); }
  function fixed(i) { return given(i) || showE() && good(i); }
  function stars() { return G.er <= 1 && !G.h ? 3 : G.er + G.h <= 4 ? 2 : 1; }
  function live() { return G && !G.done && !H && !$("menu").classList.contains("on"); }
  function hint(s, big) { var h = $("hint"); h.textContent = s || ""; h.classList.toggle("mare", !!big); }
  function anim(e, c) { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); setTimeout(function () { e.classList.remove(c); }, 900); }

  function begin(m, o) {
    o = o || {}; gen++; clearInterval(adH); clue(false, true); ["winMod", "adMod", "giveMod", "albMod", "picMod"].forEach(function (i) { $(i).classList.remove("on"); }); mod = m;
    var d = dayKey(), l = m === "zi" ? WEEK[new Date().getDay()] : o.lv === undefined ? lvl() : o.lv, dn = m === "zi" ? get("sd_day", null) : null; if (dn && dn.d !== d) dn = null;
    var v = o.fresh || dn ? null : saved(m === "zi" ? "sd_Z" : "sd_F" + l); if (v && m === "zi" && (v.d !== d || v.b !== build("zi", l, d).b)) v = null;
    G = v ? { d: v.d, l: v.l, n: v.n, b: v.b, s: v.s, v: v.v, nt: v.nt, und: v.und || [], el: v.el || 0, er: v.er || 0, h: v.h || 0, hb: v.hb || 0, dg: {}, mv: v.mv || 0, pz: v.pz } : build(m, l, d); if (v && v.dg) v.dg.split(",").forEach(function (i) { if (i) G.dg[i] = 1; });
    try { sessionStorage.setItem("pst_scr_sd", JSON.stringify({ m: m, d: d, lv: l })); } catch (e) {}
    E = M.geo(G.n); sel = -1; arm = 0; pen = false; $("modeT").textContent = (m === "zi" ? L.day + " · " : L.free + " · ") + lname(l); board(); layout();
    if (dn) { G.v = G.s.split("").map(Number); G.done = true; G.el = dn.t; G.er = dn.e; G.h = dn.h; G.st = dn.st; paint(); $("tabla").classList.add("fin", "gat"); $("man").classList.add("gol"); hint(L.pics[G.pz], true); showEnd(false, false); return; }
    paint(); hint(G.mv ? L.sBack : L.s0); save();
  }
  function lvl() { var l = get("sd_l", 1); return l >= 0 && l < 5 ? l : 1; }

  function board() {
    var t = $("tabla"), h = "", b, d; t.className = "tabla"; t.style.gridTemplate = "repeat(" + E.by + ",1fr)/repeat(" + E.bx + ",1fr)"; t.style.setProperty("--f", G.n === 9 ? .064 : .088); t.style.setProperty("--pz", poza(G.pz)); t.setAttribute("aria-label", L.name);
    for (b = 0; b < G.n; b++) h += '<div class="careu" style="grid-template:repeat(' + E.bh + ",1fr)/repeat(" + E.bw + ',1fr)"><i class="poza" style="background-size:' + E.bx * 100 + "% " + E.by * 100 + "%;background-position:" + b % E.bx / (E.bx - 1) * 100 + "% " + Math.floor(b / E.bx) / (E.by - 1) * 100 + '%"></i>' + E.units[2 * G.n + b].map(function (i) { return '<button type="button" class="c" data-i="' + i + '" tabindex="-1"></button>'; }).join("") + "</div>";
    t.innerHTML = h + '<button type="button" class="intreg" id="intreg" tabindex="-1"></button>'; ce = [].slice.call(t.querySelectorAll(".careu")); el = []; [].forEach.call(t.querySelectorAll(".c"), function (c) { el[+c.dataset.i] = c; }); $("intreg").setAttribute("aria-label", L.pics[G.pz]);
    for (h = "", d = 1; d <= G.n; d++) h += '<button type="button" class="k" data-d="' + d + '"></button>'; $("taste").className = "taste" + (G.n === 6 ? " m6" : ""); $("taste").innerHTML = h + '<button type="button" class="k ster" data-d="0">' + ic("ster") + "</button>"; $("taste").lastChild.setAttribute("aria-label", L.erase); $("man").classList.remove("gol"); $("scS")._k = 0;
  }
  function layout() {   // --b = latura tablei, --kh = înălțimea tastelor
    var a = $("app"), W = a.clientWidth - 20, Hh = a.clientHeight; if (W < 200 || Hh < 200) return; var land = matchMedia("(orientation: landscape) and (max-height: 520px)").matches, small = Hh < 610, b, kh;
    if (land) { b = Math.min(Hh - 16, stageW(a)); kh = Math.max(40, Math.min(62, (Hh - 210) / 2)); } else { var fix = small ? 172 : 210; b = Math.min(W, 540, Hh - fix - (small ? 90 : 100)); kh = Math.max(small ? 42 : 48, Math.min(66, (Hh - fix - b - 20) / 2)); }
    a.style.setProperty("--b", Math.floor(b) + "px"); a.style.setProperty("--kh", Math.floor(kh) + "px");
  }
  function stageW(a) { return a.clientWidth - 28 - 18 - 330; }

  function paint() {
    var foc = arm || (sel >= 0 && G.v[sel] ? G.v[sel] : 0), vec = {}, i, d; if (sel >= 0) E.peers[sel].forEach(function (j) { vec[j] = 1; });
    for (i = 0; i < E.N; i++) {
      var v = G.v[i], r = wrong(i), c = "c" + (v && !given(i) ? " pus" : "") + (r ? " rau" : "") + (vec[i] ? " vec" : "") + (v && v === foc && !r ? " la" : "") + (i === sel ? " al" : ""), k = c + "|" + v + "|" + G.nt[i] + "|" + (G.nt[i] ? foc : 0), e = el[i]; if (e._k === k) continue;
      if (e._v !== v || G.nt[i] || e._n) e.innerHTML = v ? "<b>" + v + "</b>" : G.nt[i] ? '<span class="nt">' + notes(G.nt[i], foc) + "</span>" : "";
      e.className = c; if (v) e.dataset.d = v; else delete e.dataset.d; e._k = k; e._v = v; e._n = G.nt[i]; e.setAttribute("aria-label", f(L.cell, { r: E.row[i] + 1, c: E.col[i] + 1, v: v ? v + (r ? ", " + L.bad : "") : L.gol }));
    }
    for (i = 0; i < G.n; i++) ce[i].classList.toggle("gata", E.units[2 * G.n + i].every(good));
    [].forEach.call($("taste").children, function (b) { d = +b.dataset.d; if (!d) return; var n = 0; for (i = 0; i < E.N; i++) if (G.v[i] === d && (!showE() || good(i))) n++; n = Math.max(0, G.n - n); if (b._k !== n) { b._k = n; b.innerHTML = "<span>" + d + "</span>" + (n ? '<span class="pp">' + new Array(n + 1).join("<i></i>") + "</span>" : ic("bifa")); } b.classList.toggle("plin", !n); b.classList.toggle("on", arm === d); b.setAttribute("aria-pressed", arm === d); });
    $("taste").classList.toggle("cre", pen); $("penBtn").setAttribute("aria-pressed", pen); $("undoBtn").disabled = !G.und.length; status();
  }
  function notes(m, foc) { var o = "", x; for (x = 1; x <= G.n; x++) o += m >> x - 1 & 1 ? '<i data-d="' + x + '"' + (x === foc ? ' class="la"' : "") + ">" + x + "</i>" : "<i></i>"; return o; }
  function status() {
    clock(); var s = G.st || stars(), e = $("scS"), h = hintsLeft(), ad = h <= 0 && window.PADS && PADS.offer(), b = $("hintBtn"); if (e._k !== s) { e._k = s; e.innerHTML = starsT(s); e.setAttribute("aria-label", s + " " + L.stL); }
    b.classList.toggle("ad", ad); b.disabled = !!G.done || h <= 0 && !ad; b.innerHTML = ic(ad ? "play" : "bec") + "<span></span>" + (ad ? "" : "<b>" + h + "</b>"); b.children[1].textContent = ad ? L.hintAd : L.hint;
  }
  function clock() { var t = $("scT"), s = mmss(G.el); if (t.firstChild && t.firstChild.nodeType === 3) t.firstChild.nodeValue = s; else t.insertBefore(document.createTextNode(s), t.firstChild); }
  function plus30() { G.el += 30; var e = document.createElement("i"); e.className = "p30"; e.textContent = "+0:30"; $("scT").appendChild(e); setTimeout(function () { e.remove(); }, 1300); }

  // ---------- cifrele ----------
  function change(q) { G.und.push(q.map(function (x) { return [x[0], G.v[x[0]], G.nt[x[0]]]; })); if (G.und.length > 200) G.und.shift(); q.forEach(function (x) { G.v[x[0]] = x[1]; G.nt[x[0]] = x[2]; }); G.mv++; }
  function boxes() { var o = []; for (var b = 0; b < G.n; b++) if (E.units[2 * G.n + b].every(good)) o.push(b); return o; }
  function dist(a, b) { return Math.abs(E.row[a] - E.row[b]) + Math.abs(E.col[a] - E.col[b]); }
  function wave(i, q) { if (RM) return; q.forEach(function (j) { el[j].style.setProperty("--w", dist(i, j)); anim(el[j], "val"); }); }
  function put(i, d, byHint) {
    if (G.done || fixed(i)) return; var m = 1 << d - 1;
    if (pen && !byHint) { if (G.v[i]) return hint(L.sHas); change([[i, 0, G.nt[i] ^ m]]); SND.tic(); paint(); return save(); }
    if (G.v[i] === d) { change([[i, 0, 0]]); SND.tic(); paint(); return save(); }
    var ok = sol(i) === d, q = [[i, d, 0]], was = boxes(); if (ok || !showE()) E.peers[i].forEach(function (j) { if (G.nt[j] & m) q.push([j, G.v[j], G.nt[j] & ~m]); }); change(q); if (!ok) { G.er++; if (showE()) plus30(); else G.el += 30; } paint(); anim(el[i], "pop");
    if (!ok && showE()) { SND.no(); buzz(30); anim(el[i], "nu"); var by = E.peers[i].filter(function (j) { return G.v[j] === d && good(j); }); by.forEach(function (j) { anim(el[j], "bat"); }); hint(f(by.length ? L.sNear : L.sNo, { d: d })); return save(); }
    SND.put(d); if (!byHint) buzz(8); var now = boxes(), nw = now.filter(function (b) { return was.indexOf(b) < 0; }), full = G.v.every(function (_, j) { return good(j); }), nb = 0;
    // la misiuni, o cifră și un careu se numără o singură dată pe grilă, oricâte „Înapoi” s-ar da
    if (ok) { nw.forEach(function (b) { if (!G.dg["b" + b]) { G.dg["b" + b] = 1; nb++; } }); var n1 = byHint || G.dg[i] ? 0 : 1; G.dg[i] = 1; if (!full) { if (n1 || nb) PCH.ev({ dg: n1, bx: nb }); } else return finish(i, n1, nb); }
    if (nw.length) { SND.box(); wave(i, E.units[2 * G.n + nw[0]]); hint(now.length === 1 ? L.sBox1 : f(L.sBox, { a: now.length, b: G.n })); }
    else { [E.row[i], G.n + E.col[i]].forEach(function (u) { if (E.units[u].every(good)) wave(i, E.units[u]); }); var all = G.v.filter(function (x, j) { return x === d && good(j); }).length === G.n; hint(G.v.every(Boolean) ? L.sFull : all && showE() ? f(L.sAll, { d: d }) : arm ? f(L.sArm, { d: d }) : ""); if (all && arm === d) { arm = 0; paint(); } }
    save();
  }
  function erase() { if (sel < 0) return hint(L.sSel); if (fixed(sel)) return hint(given(sel) ? L.sGiven : L.sGood); if (!G.v[sel] && !G.nt[sel]) return; change([[sel, 0, 0]]); SND.tic(); paint(); hint(""); save(); }
  function undo() { if (!live() || !G.und.length) return; var q = G.und.pop(); q.forEach(function (x) { G.v[x[0]] = x[1]; G.nt[x[0]] = x[2]; }); sel = q[0][0]; arm = 0; SND.back(); paint(); hint(""); save(); }
  function allNotes() { if (!live()) return; var q = []; for (var i = 0; i < E.N; i++) if (!G.v[i]) { var m = E.full; E.peers[i].forEach(function (j) { if (G.v[j] && (!showE() || good(j))) m &= ~(1 << G.v[j] - 1); }); if (m !== G.nt[i]) q.push([i, 0, m]); } if (!q.length) return hint(L.sNotes0); change(q); SND.tic(); paint(); hint(L.sNotes); save(); }
  function tap(i) {
    if (!live()) return; if (arm && !fixed(i) && G.v[i] !== arm) { sel = i; put(i, arm); return; }
    if (arm && G.v[i] && G.v[i] !== arm) arm = 0; sel = sel === i && G.v[i] ? -1 : i; paint(); if (sel >= 0 && !G.v[i]) hint(pen ? L.sPen : G.mv ? "" : L.s0);
  }
  function press(d) {
    if (!live()) return; if (!d) return erase(); if (arm) { arm = arm === d ? 0 : d; sel = -1; paint(); return hint(arm ? f(pen ? L.sArmN : L.sArm, { d: d }) : ""); }
    if (sel >= 0 && !fixed(sel)) return put(sel, d); arm = d; sel = -1; SND.tic(); paint(); hint(f(pen ? L.sArmN : L.sArm, { d: d }));
  }

  // ---------- indiciul explicat ----------
  // trei la fiecare grilă, apoi cele strânse din misiuni și cadouri
  function baseH() { return 3 + (G.hb || 0) - (G.h || 0); }
  function hintsLeft() { return Math.max(0, baseH()) + PCH.bank(); }
  function list(a) { return a.length < 2 ? "" + a[0] : a.slice(0, -1).join(", ") + L.and + a[a.length - 1]; }
  function explain(h) {
    var s = h.s, d = s.d, K = { r: 0, c: 1, b: 2 }, lum = {}, dov = {}, per = {}, t, seen = {}; function say(x, o) { return Up(f(x, o)); } function un(u) { var w = L.on[K[E.kind[u]]]; return { u: w, U: Up(w) }; } function lit(u) { E.units[u].forEach(function (i) { lum[i] = 1; }); }
    if (h.st.length) {
      var x = h.st[0], a = x.ds, w = x.u === undefined ? {} : un(x.u); w.d = a[0]; w.l = list(a); if (x.u !== undefined) lit(x.u); x.cells.forEach(function (i) { per[i] = 1; });
      if (x.t === "lc") { lit(x.u2); t = say(E.kind[x.u2] === "b" ? L.ll : L.lb[K[E.kind[x.u2]]], w); } else if (x.t === "np" || x.t === "nt") t = say(L.np, w); else if (x.t === "hp" || x.t === "ht") t = say(L.hp, w);
      else if (x.t === "xw") { x.us.forEach(lit); t = say(L.xw[x.o ? 1 : 0], w); } else { delete per[x.piv]; dov[x.piv] = 1; t = say(L.xy, { a: a[0], b: a[1], c: a[2] }); }
      t += " " + f(h.st.length === 1 ? L.one : L.more, { d: d });
    } else if (s.t === "ns") { t = f(L.ns, { d: d }); E.peers[s.cell].forEach(function (j) { var v = G.v[j]; if (v && !seen[v]) { seen[v] = 1; dov[j] = 1; } else lum[j] = 1; }); }
    else { var q = un(s.u); q.d = d; lit(s.u); E.units[s.u].forEach(function (i) { if (i === s.cell || G.v[i]) return; var b = E.peers[i].filter(function (j) { return G.v[j] === d; })[0]; if (b !== undefined) dov[b] = 1; }); t = say(s.t === "fh" ? L.fh : L.hs, q); }
    return { t: t, lum: lum, dov: dov, per: per };
  }
  function ask() {
    if (!live()) return; for (var i = 0; i < E.N; i++) if (G.v[i] && !good(i)) { H = { r: i }; sheet(L.wT, f(L.wP, { d: G.v[i] }), L.wY, L.wN, {}, i); return; }
    if (hintsLeft() <= 0) { showAd(); return; } var h = M.hint(G.v, G.n, sel); if (!h) return; if (baseH() <= 0 && PCH.take()) G.hb++; G.h++; plus30(); var x = explain(h); H = h; arm = 0; sel = -1; SND.step(2); paint(); sheet(L.hint, x.t, f(L.hY, { d: h.s.d }), L.hN, x, h.s.cell); save();
  }
  function sheet(t, p, y, n, m, at) { $("pT").textContent = t; $("pX").textContent = p; $("pY").textContent = y; $("pN").textContent = n; $("panou").hidden = false; $("panou").setAttribute("aria-label", t); $("man").classList.add("pan"); $("tabla").classList.add("ind"); el.forEach(function (e, i) { e.classList.toggle("lum", !!(m.lum && m.lum[i])); e.classList.toggle("dov", !!(m.dov && m.dov[i])); e.classList.toggle("per", !!(m.per && m.per[i])); e.classList.toggle("tin", i === at); }); }
  function clue(yes, quiet) {   // închide fereastra indiciului; yes = pune cifra (sau o șterge pe cea greșită)
    var h = H; if (!h) return; H = null; $("panou").hidden = true; $("man").classList.remove("pan"); $("tabla").classList.remove("ind"); el.forEach(function (e) { e.classList.remove("lum", "dov", "per", "tin"); e._k = ""; }); if (quiet) return; hint("");
    if (h.r !== undefined) { sel = h.r; if (yes) { change([[h.r, 0, 0]]); save(); } paint(); return; } sel = h.s.cell; if (yes) put(h.s.cell, h.s.d, true); else paint();
  }
  var adH = null;
  function showAd() { var g = G; PADS.reward("indicii", { demo: function () { demoAd(g); }, done: function () { adDone(g); } }); }
  function adDone(g) { if (g !== G || !G) return; G.hb += 2; save(); status(); toast(L.adOk); }
  function demoAd(g) { var n = 5, m = $("adMod"), b = $("adGet"); $("adT").textContent = L.adT; $("adP").textContent = L.adP; $("adX").textContent = L.adClose; b.disabled = true; b.textContent = L.adWait.replace("{s}", n); m.classList.add("on"); clearInterval(adH); adH = setInterval(function () { n--; if (n > 0) { b.textContent = L.adWait.replace("{s}", n); return; } clearInterval(adH); m.classList.remove("on"); adDone(g); }, 1000); }
  $("adX").onclick = function () { clearInterval(adH); $("adMod").classList.remove("on"); };

  // ---------- finalul ----------
  function finish(i, n1, nb) {
    if (G.done) return; G.done = true; var me = gen, a = album(), nw = a.indexOf(G.pz) < 0, r = obj("sd_rec"), best = !!r[G.l] && G.el < r[G.l]; G.st = stars(); del(key()); if (nw) { a.push(G.pz); set("sd_alb", a); } if (!r[G.l] || best) { r[G.l] = G.el; set("sd_rec", r); }
    set("sd_games", (get("sd_games", 0) || 0) + 1); if (G.l === 4) set("sd_exp", (get("sd_exp", 0) || 0) + 1); if (G.n === 9 && !G.er && !G.h) set("sd_clean", (get("sd_clean", 0) || 0) + 1);
    if (mod === "zi") { set("sd_day", { d: G.d, t: G.el, e: G.er, h: G.h, st: G.st }); set("sd_days", (get("sd_days", 0) || 0) + 1); var hh = get("hist", []); if (!Array.isArray(hh)) hh = []; if (hh.indexOf(G.d) < 0) { hh.push(G.d); set("hist", hh.sort().slice(-60)); } }
    PCH.ev({ won: 1, n: G.n, lvl: G.l, t: G.el, h: G.h, e: G.er, dg: n1, bx: nb }); sel = -1; arm = 0; paint(); el.forEach(function (e, j) { e.style.setProperty("--w", dist(i, j)); }); hint(L.sEnd); SND.win(); buzz([15, 50, 25]);
    setTimeout(function () { if (me !== gen) return; $("tabla").classList.add("fin"); $("man").classList.add("gol"); hint(L.pics[G.pz], true); }, RM ? 100 : 650);
    setTimeout(function () { if (me === gen && !$("menu").classList.contains("on")) showEnd(nw, best); }, RM ? 900 : 2700);
  }
  function showEnd(nw, best) {
    $("winT").textContent = L.pics[G.pz]; $("winPic").style.backgroundImage = poza(G.pz); $("winPic").setAttribute("aria-label", L.pics[G.pz]); $("winP").textContent = (mod === "zi" ? L.day : L.free) + ", " + lname(G.l); $("winS").innerHTML = starsT(G.st); $("winS").setAttribute("aria-label", G.st + " " + L.stL); $("winN").innerHTML = (nw ? "<i></i>" : "") + (best ? "<i></i>" : ""); if (nw) $("winN").firstChild.textContent = L.newP; if (best) $("winN").lastChild.textContent = L.recN;
    [[L.time, mmss(G.el)], [L.err, G.er], [L.hin, G.h]].forEach(function (x, k) { $("w" + (k + 1) + "L").textContent = x[0]; $("w" + (k + 1)).textContent = x[1]; }); $("againBtn").textContent = mod === "zi" ? L.free : L.again;
    $("pdRes").className = ""; $("pdRes").innerHTML = ""; if (mod === "zi" && window.PDAY) PDAY.result($("pdRes"), { g: "noua", v: "", a: G.el, b: G.er + G.h, d: G.d }); $("winMod").classList.add("on"); shareP = shareBlob = null; try { prepShare(); } catch (e) {}
  }
  $("againBtn").onclick = function () { begin("liber", mod === "zi" ? {} : { fresh: true, lv: G.l }); }; $("winPic").onclick = function () { $("winMod").classList.remove("on"); };
  function redo() { var g = G; g.v = g.b.split("").map(Number); g.nt = g.nt.map(function () { return 0; }); g.und = []; if (mod !== "zi") { g.el = g.er = 0; g.h = 0; g.hb = 0; } g.mv = 0; sel = -1; arm = 0; pen = false; paint(); hint(L.s0); save(); }   // la provocarea zilei timpul și greșelile rămân, ca să fie cinstit
  function askRedo() { if (!G || G.done || !G.mv) return; $("giveP").textContent = L.redoP; $("giveMod").classList.add("on"); }
  $("giveN").onclick = function () { $("giveMod").classList.remove("on"); }; $("giveY").onclick = function () { $("giveMod").classList.remove("on"); clue(false, true); redo(); };

  // ---------- trimiterea rezultatului ----------
  var shareP = null, shareBlob = null;
  function here() { return new URL("./", location.href).href.replace(/index\.html$/, ""); }
  function prepShare() {   // desenul, cu câteva careuri încă acoperite de cifre: nu stricăm surpriza nimănui
    if (!window.PSHARE || !G) return null; var g0 = G, zi = mod === "zi", im = new Image(); shareP = new Promise(function (ok, no) { im.onload = ok; im.onerror = no; im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgOf(G.pz)); }).then(function () {
      var Z = 560, cs = getComputedStyle(document.documentElement); return PSHARE.card({ sub: L.name + " · " + (zi ? L.day : L.free), bodyH: Z + 20, draw: function (g, x, y, W0) {
        var X = x + (W0 - Z) / 2, Y = y + 10, S = Z / 3; function rr(a, b, w, r) { g.beginPath(); g.moveTo(a + r, b); g.arcTo(a + w, b, a + w, b + w, r); g.arcTo(a + w, b + w, a, b + w, r); g.arcTo(a, b + w, a, b, r); g.arcTo(a, b, a + w, b, r); g.closePath(); }
        g.save(); rr(X, Y, Z, 34); g.clip(); g.drawImage(im, X, Y, Z, Z); g.restore(); if (!zi) return; g.textAlign = "center"; g.textBaseline = "middle"; [[2, 8], [3, 1], [7, 5]].forEach(function (q) { var a = X + q[0] % 3 * S + 7, b = Y + Math.floor(q[0] / 3) * S + 7, w = S - 14; g.fillStyle = cs.getPropertyValue("--d" + q[1]).trim() || "#cbc6f9"; rr(a, b, w, 28); g.fill(); g.fillStyle = "#3d3550"; g.font = "900 92px Nunito, sans-serif"; g.fillText(q[1], a + w / 2, b + w / 2 + 6); });
      }, big: zi ? mmss(g0.el) : L.pics[g0.pz], unit: zi ? "" : lname(g0.l), q: L.q, link: here() }); }); shareP.then(function (b) { if (shareP) shareBlob = b; }, function () { shareP = null; }); return shareP;
  }
  $("shareBtn").onclick = function () { var x = f(mod === "zi" ? L.inviteD : L.inviteF, { t: mmss(G.el) }) + "\n" + here(); if (window.PSHARE) PSHARE.send({ blob: shareBlob || shareP || prepShare(), text: x, name: "pastelo-noua.png" }); else if (navigator.clipboard) navigator.clipboard.writeText(x).then(function () { toast(L.copied); }); };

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
      put: function (d) { sfx(function (t) { tone(P[d + 1], t, .13, .5); }); }, step: function (n) { sfx(function (t) { tone(P[Math.min(11, 2 + n)], t, .11, .35); }); }, tic: function () { sfx(function (t) { tone(78, t, .035, .08, [[1, 1]]); }); }, back: function () { sfx(function (t) { tone(69, t, .08, .25); tone(64, t + .07, .07, .3); }); }, no: function () { sfx(function (t) { tone(57, t, .12, .22); tone(54, t + .09, .12, .3); }); },
      box: function () { sfx(function (t) { [4, 6, 8, 10].forEach(function (k, i) { tone(P[k], t + .05 + i * .08, .11, .7); }); bowl(P[7], t + .3, .07); }); }, win: function () { sfx(function (t) { [0, 2, 3, 5, 7, 9].forEach(function (k, i) { bowl(P[k], t + .1 + i * .14, .11); }); bowl(P[0] - 12, t + 1.1, .12); }); },
      levels: levels, music: function () { var want = ok("mus") && vol("musVol") > 0 && !document.hidden; if (want) { if (!ctx()) return; if (ac.state === "suspended") ac.resume(); if (calm) calm.start(); } else if (calm) calm.stop(); levels(); },
      wake: function () { if (ac && ac.state === "suspended" && !document.hidden) ac.resume(); }, hide: function () { if (!ac) return; if (document.hidden) { if (calm) calm.stop(); ac.suspend(); } else { ac.resume(); SND.music(); } }
    };
  })();
  function firstGesture() { SND.music(); removeEventListener("pointerdown", firstGesture); removeEventListener("keydown", firstGesture); }
  addEventListener("pastelo-audio", function () { if (get("mus", true) !== false) SND.music(); }); addEventListener("pointerdown", firstGesture); addEventListener("keydown", firstGesture); addEventListener("pointerup", function () { SND.wake(); }); document.addEventListener("visibilitychange", function () { SND.hide(); });

  // ---------- atingeri și taste ----------
  $("tabla").addEventListener("click", function (e) { if (G && G.done) { if (e.target.id === "intreg") $("winMod").classList.add("on"); return; } var c = e.target.closest(".c"); if (c) tap(+c.dataset.i); });
  $("taste").addEventListener("click", function (e) { var k = e.target.closest(".k"); if (k) press(+k.dataset.d); });
  $("undoBtn").onclick = undo; $("noteBtn").onclick = allNotes; $("hintBtn").onclick = ask; $("pY").onclick = function () { clue(true); }; $("pN").onclick = function () { clue(false); };
  $("penBtn").onclick = function () { if (!live()) return; pen = !pen; SND.tic(); paint(); hint(pen ? L.sPen : ""); };
  addEventListener("keydown", function (e) {
    if (e.key === "Escape" && H) return clue(false); if (!live() || anyMenu()) return; if ((e.ctrlKey || e.metaKey) && e.key === "z") { e.preventDefault(); return undo(); } if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || "")) return;
    var k = e.key, d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[k], n = G.n;
    if (d) { e.preventDefault(); arm = 0; sel = sel < 0 ? 0 : (E.row[sel] + d[0] + n) % n * n + (E.col[sel] + d[1] + n) % n; paint(); } else if (/^[1-9]$/.test(k) && +k <= n) { if (sel >= 0) { if (!fixed(sel)) put(sel, +k); } else press(+k); } else if (k === "Backspace" || k === "Delete" || k === "0") { e.preventDefault(); erase(); } else if (k === "Escape") { sel = -1; arm = 0; paint(); } else if (k === "n" || k === "N") $("penBtn").click();
  });

  // ---------- texte ----------
  $("h1t").textContent = $("mTitle").textContent = L.name; $("giveT").textContent = L.redo + "?"; $("giveY").textContent = L.redo; $("giveN").textContent = L.no; $("shareBtn").textContent = L.share; $("homeBtn2").setAttribute("aria-label", L.menu); $("homeBtn2").title = L.menu; $("helpT").textContent = L.helpT; $("helpOk").textContent = L.ok; $("abX").textContent = L.close; $("pzX").textContent = L.back; $("abT").textContent = L.alb;
  $("mSet").setAttribute("aria-label", L.set); $("setBtn").setAttribute("aria-label", L.set); $("mBack").setAttribute("aria-label", L.all); $("home").setAttribute("aria-label", L.menu); $("helpBtn").setAttribute("aria-label", L.helpT); $("noteBtn").setAttribute("aria-label", L.notesL); $("noteBtn").title = L.notesL;
  [["undoBtn", "undo", L.undo], ["penBtn", "pen", L.pen], ["noteBtn", "nota", L.notes]].forEach(function (x) { $(x[0]).innerHTML = ic(x[1]) + "<span></span>"; $(x[0]).lastChild.textContent = x[2]; });
  (function () { var g3 = '<span class="g3">' + [4, 9, 2, 3, 5, 7, 8, 1, 6].map(function (d) { return '<i data-d="' + d + '"></i>'; }).join("") + "</span>"; [g3, "<em>7</em>", '<i class="pzm"></i>', ic("bec"), star(true)].forEach(function (x, i) { var li = document.createElement("li"); li.innerHTML = "<span aria-hidden='true'>" + x + "</span><div></div>"; li.lastChild.textContent = L.h[i]; $("helpL").appendChild(li); }); document.querySelector(".pzm").style.backgroundImage = poza(1); })();
  document.querySelectorAll(".mod").forEach(function (m) { if (/^(adMod|winMod)$/.test(m.id)) return; m.addEventListener("click", function (e) { if (e.target === m || e.target.hasAttribute("data-close")) m.classList.remove("on"); }); });
  function openHelp() { $("helpMod").classList.add("on"); } $("helpBtn").onclick = $("mHelp").onclick = openHelp;

  // ---------- setări; ceasul stă cât e deschis un meniu ----------
  function anyMenu() { return !!document.querySelector(".psMod.on, .mod.on, .plMod.on, #menu.on, .pdMod, .pchM.on, body.adOn"); }
  setInterval(function () { if (!G || G.done || document.hidden || anyMenu()) return; G.el++; clock(); if (G.el % 5 === 0) save(); }, 1000);
  if (window.PSHOP) {
    PSHOP.init({ getLang: function () { return window.PL ? PL.base : "ro"; }, setLang: function (v) { if (window.PL && PL.set) PL.set(v); else { set("lang", v); location.reload(); } }, toast: toast, audio: true, onAudio: function (k) { if (k === "mus") SND.music(); else SND.levels(); }, onChange: function () {}, dots: ["setBtn", "mSet"], home: "../index.html", onMenu: function () { showMenu(); }, inGame: function () { return !$("menu").classList.contains("on"); }, onRestart: askRedo, canRestart: function () { return G && !G.done && G.mv > 0; } });
    $("setBtn").onclick = $("mSet").onclick = function () { PSHOP.openSettings(); };
    // un rând numai al jocului: „Arată greșelile”
    var vr = $("psVib") && $("psVib").closest(".row"); if (vr) { var er = document.createElement("div"); er.className = "row"; er.innerHTML = '<span></span><button class="psTg" id="psGre" type="button"></button>'; er.firstChild.textContent = L.showE; er.lastChild.setAttribute("aria-label", L.showE); vr.insertAdjacentElement("beforebegin", er); var pg = function () { $("psGre").classList.toggle("on", showE()); $("psGre").setAttribute("aria-pressed", showE()); }; $("psGre").onclick = function () { set("sd_gre", !showE()); pg(); if (G) { el.forEach(function (e) { e._k = ""; }); paint(); } }; pg(); }
  }

  // ---------- meniul jocului ----------
  $("mini").style.backgroundImage = poza(1); [5, 3, 8, 1, 7, 4, 9, 6, 2].forEach(function (d, i) { var o = [1, 2, 0, 3, 4, 0, 0, 5, 0][i], e = document.createElement("i"); e.dataset.d = d; e.textContent = d; if (o) { e.className = "des"; e.style.setProperty("--i", o); } $("mini").appendChild(e); });
  $("thZ").innerHTML = '<span class="g3">' + M.mix([1, 2, 3, 4, 5, 6, 7, 8, 9], M.rng(M.hash("th" + dayKey()))).map(function (d, i) { return i % 4 === 1 || i === 6 ? "<i></i>" : '<i data-d="' + d + '">' + d + "</i>"; }).join("") + "</span>"; $("thF").innerHTML = '<span class="nota"><b>1</b><b></b><b></b><b>4</b><b></b><b></b><b></b><b>8</b><b></b></span>' + ic("pen");
  L.lv.forEach(function (x, l) { var b = document.createElement("button"); b.type = "button"; b.textContent = x; b.onclick = function () { set("sd_l", l); free(); }; $("lvls").appendChild(b); });
  function done(v) { var a = 0, t = 0, i; for (i = 0; i < v.b.length; i++) if (v.b[i] === "0") { t++; if (v.v[i]) a++; } return Math.floor(a / t * 100) + "%"; }
  function free() { var l = lvl(), v = saved("sd_F" + l), r = obj("sd_rec")[l]; if (v && !v.mv) v = null; $("cF").className = "card mCard l" + l; $("cFp").textContent = L.lvP[l]; $("cFl").textContent = r ? f(L.rec, { t: mmss(r) }) : ""; [].forEach.call($("lvls").children, function (b, i) { b.classList.toggle("on", i === l); b.setAttribute("aria-pressed", i === l); }); $("cFgo").textContent = v ? L.cont + " · " + done(v) : L.play; $("cFnew").hidden = !v; $("cFnew").textContent = L.fresh; }
  function showMenu() {
    try { sessionStorage.removeItem("pst_scr_sd"); } catch (e) {} clue(false, true); if (G && !G.done) save(); ["giveMod", "winMod", "albMod", "picMod"].forEach(function (i) { $(i).classList.remove("on"); });
    var d = dayKey(), o = get("sd_day", null), v = saved("sd_Z"), a = album(); if (o && o.d !== d) o = null; if (v && (v.d !== d || !v.mv)) v = null; $("mSub").textContent = L.sub; $("cZt").textContent = L.day; $("cZp").textContent = f(L.dayP, { l: lname(WEEK[new Date().getDay()]) }); $("cZl").innerHTML = o ? starsT(o.st) + "<span></span>" : ""; if (o) $("cZl").lastChild.textContent = mmss(o.t); $("cZgo").textContent = o ? L.see : v ? L.cont + " · " + done(v) : L.play;
    $("cFt").textContent = L.free; free(); $("cAt").textContent = L.alb; $("cAp").textContent = a.length ? L.albP : L.albP0; $("cAl").textContent = f(L.albN, { n: a.length }); $("cAgo").textContent = L.albO; $("thA").innerHTML = '<span class="rame"><i></i><i></i></span>'; [a[a.length - 2], a[a.length - 1]].forEach(function (i, k) { if (i !== undefined) $("thA").querySelectorAll("i")[k].style.backgroundImage = poza(i); });
    $("mHelp").textContent = "? " + L.helpT; PCH.paint(); $("menu").classList.add("on"); $("menu").scrollTop = 0;
  }
  function hideMenu() { $("menu").classList.remove("on"); layout(); }
  $("cAgo").onclick = function () { var a = album(), g = $("gal"); $("abP").textContent = a.length === 24 ? L.albA : a.length ? L.albT : L.albE; g.textContent = ""; CUT.forEach(function (_, i) { var e; if (a.indexOf(i) < 0) { e = document.createElement("span"); e.innerHTML = '<span class="g3">' + new Array(10).join("<i></i>") + "</span>"; } else { e = document.createElement("button"); e.type = "button"; e.style.backgroundImage = poza(i); e.setAttribute("aria-label", L.pics[i]); e.onclick = function () { $("pzP").style.backgroundImage = poza(i); $("pzT").textContent = L.pics[i]; $("picMod").classList.add("on"); }; } g.appendChild(e); }); $("albMod").classList.add("on"); };
  document.addEventListener("DOMContentLoaded", function () { if (window.PDAY) PDAY.pill($("cZgo"), function () { PDAY.open({ g: "noua", v: "" }); }); });
  PCH.init({ g: "noua", after: $("cZ"), won: function () { if (G && !G.done) status(); }, go: function (m) { hideMenu(); if (m.k === "day") return begin("zi"); var l = m.k === "mini" ? 0 : m.lv !== undefined ? m.lv + 1 : lvl(); set("sd_l", l); begin("liber", { lv: l }); } });
  $("cZgo").onclick = function () { hideMenu(); begin("zi"); }; $("cFgo").onclick = function () { hideMenu(); begin("liber"); }; $("cFnew").onclick = function () { hideMenu(); begin("liber", { fresh: true }); };
  $("home").onclick = function (e) { e.preventDefault(); showMenu(); }; $("homeBtn2").onclick = showMenu;

  addEventListener("resize", layout); if (window.ResizeObserver) new ResizeObserver(layout).observe($("app")); addEventListener("pagehide", save); document.addEventListener("visibilitychange", function () { if (document.hidden) save(); });
  var qm = (location.search.match(/[?&]m=(day|free)\b/) || [])[1], scr = null; try { scr = JSON.parse(sessionStorage.getItem("pst_scr_sd") || "null"); } catch (e) {}
  if (qm) begin(qm === "day" ? "zi" : "liber"); else if (scr && scr.d === dayKey() && /^(zi|liber)$/.test(scr.m)) begin(scr.m, { lv: scr.lv }); else showMenu();
  if (!get("sd_help", false)) { set("sd_help", true); setTimeout(openHelp, 400); }
  if (/[?&]test\b/.test(location.search)) window.__sd = { G: function () { return G; }, put: put, begin: begin, build: build, tap: tap, explain: explain, set: function (g) { G = g; E = M.geo(G.n); board(); paint(); }, L: L };
})();
