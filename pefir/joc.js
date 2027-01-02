/* Pastelo – Pe fir. Ghicești țara din povești despre trecutul ei și o atingi pe glob; o greșeală lasă un fir roșu spre țara corectă. „Firul timpului”: pui evenimente în ordine.
   Chei: pst_pf_Z, pst_pf_F și pst_pf_U (drumul zilei, cel liber și cel ușor, începute): { d, l țările, i, p puncte, r [puncte pe țară], ind indicii deschise, fr din ele gratis, vede, gr [greșite], t secunde, u câte din primul indiciu },
   pf_day { d, a puncte, t secunde, g ghicite, l, r }, pf_days, pf_games, pf_alb { țară: puncte }, pf_rec, pf_recs, pf_unu câte din primul indiciu, pf_vf / pf_vs ce s-a văzut de curând, pf_help, pst_bk_pefir (indicii din misiuni și cadouri). */
(function () {
  "use strict";
  function innoieste() { try { var n = +sessionStorage.getItem("pst_mix") || 0; if (n < 3) { sessionStorage.setItem("pst_mix", n + 1); fetch("../version.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) { return Promise.all(["harta.js", "date.js", "motor.js", "texte.js", "forme.js", "earcut.js", "glob3d.js", "glob.js", "joc.js", "stil.css"].map(function (f) { return fetch(f + "?v=" + j.v, { cache: "reload" }); })).then(function () { var u = new URL(location.href); u.searchParams.set("v", j.v); location.replace(u.href); }); }); } } catch (e) {} }
  if (!window.PFM || PFM.API !== 2 || !window.PFTX || !window.PGLOB || !window.PFT || !window.FORME) return innoieste();   // pagină și fișiere din versiuni diferite: luăm totul din nou
  var $ = function (i) { return document.getElementById(i); }, M = PFM, LG = (window.PL && PL.code) || "ro", LOC = (window.PL && PL.loc) || "ro-RO"; if (!PFTX[LG]) LG = "en"; var L = PFTX[LG];
  function get(k, d) { try { var v = localStorage.getItem("pst_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem("pst_" + k, JSON.stringify(v)); } catch (e) {} }
  function del(k) { try { localStorage.removeItem("pst_" + k); } catch (e) {} }
  var th = get("uitheme", "auto"); if (th !== "auto") document.documentElement.setAttribute("data-theme", th);
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches || get("lite", false) === true, H = M.H, PV, GL, J = null, F = null, gen = 0, st = { ales: null, bun: null, gr: [], tinta: null, zona: null };
  function f(s, o) { return s.replace(/\{(\w)\}/g, function (m, k) { return k in o ? o[k] : m; }); }
  function dayKey() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function mmss(s) { s = Math.floor(s); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  function buzz(p) { if (navigator.vibrate && get("vib", true) !== false) try { navigator.vibrate(p); } catch (e) {} }
  function toast(s) { var t = $("toast"); t.textContent = s; t.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(function () { t.classList.remove("on"); }, 2200); }
  function modal(i, on) { $(i).classList.toggle("on", on); }
  function lista(k) { var a = get(k, []); return Array.isArray(a) ? a : []; }
  function album() { var o = get("pf_alb", {}), r = {}; if (o && typeof o === "object") PFT.forEach(function (t) { if (o[t[0]] > 0) r[t[0]] = o[t[0]]; }); return r; }
  function anul(i) { var a = PFA[i]; return a < 0 ? f(L.bc, { n: -a }) : "" + a; }
  function esc(s) { var d = document.createElement("i"); d.textContent = s; return d.innerHTML; }

  // ---------- sunetele: note din scara comună, ca muzica de fundal să se potrivească ----------
  var SND = (function () {
    var ac, sfxG, musG, calm, P = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86, 88];   // aceleași note ca PCALM.PENTA, cu încă două
    function vol(k) { var v = get(k, 1); return typeof v === "number" ? Math.max(0, Math.min(1, v)) : 1; }
    function ok(k) { return get(k, true) !== false; }
    function ctx() { if (ac) return ac; var A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); var c = ac.createDynamicsCompressor(); c.connect(ac.destination); sfxG = ac.createGain(); sfxG.connect(c); musG = ac.createGain(); musG.gain.value = 0; musG.connect(c); if (window.PCALM) calm = PCALM.create(ac, musG); levels(); return ac; }
    function levels() { if (!ac) return; sfxG.gain.setTargetAtTime(ok("sfx") ? .5 * vol("sfxVol") : 0, ac.currentTime, .02); musG.gain.setTargetAtTime(ok("mus") ? .9 * vol("musVol") : 0, ac.currentTime, .3); }
    function tone(m, t, g, len, part) { (part || [[1, 1], [3, .12]]).forEach(function (p) { var o = ac.createOscillator(), a = ac.createGain(); o.type = "sine"; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12) * p[0]; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g * p[1], t + .008); a.gain.exponentialRampToValueAtTime(.0004, t + len); o.connect(a); a.connect(sfxG); o.start(t); o.stop(t + len + .05); }); }
    function sfx(fn) { if (!ok("sfx") || vol("sfxVol") === 0 || !ctx()) return; if (ac.state === "suspended") ac.resume(); fn(ac.currentTime); }
    return {
      tic: function () { sfx(function (t) { tone(P[7], t, .1, .12); }); }, foaie: function () { sfx(function (t) { tone(P[4], t, .12, .22); tone(P[6], t + .06, .12, .3); }); },
      bun: function () { sfx(function (t) { [4, 6, 8, 10].forEach(function (k, i) { tone(P[k], t + i * .075, .17, .8); }); }); }, rau: function () { sfx(function (t) { tone(P[2] - 12, t, .24, .3); tone(P[0] - 12, t + .11, .24, .42); }); },
      win: function () { sfx(function (t) { [2, 4, 5, 7, 9, 11].forEach(function (k, i) { tone(P[k], t + i * .1, .15, 1.4); }); }); },
      levels: levels, music: function () { var want = ok("mus") && vol("musVol") > 0 && !document.hidden; if (want) { if (!ctx()) return; if (ac.state === "suspended") ac.resume(); levels(); if (calm) calm.start(); } else if (calm) { levels(); calm.stop(); } },
      wake: function () { if (ac && ac.state === "suspended" && !document.hidden) ac.resume(); }, hide: function () { if (!ac) return; if (document.hidden) { if (calm) calm.stop(); ac.suspend && ac.suspend(); } else { ac.resume && ac.resume(); SND.music(); } }
    };
  })();
  function primul() { SND.music(); removeEventListener("pointerdown", primul); removeEventListener("keydown", primul); }
  addEventListener("pastelo-audio", function () { if (get("mus", true) !== false) SND.music(); }); addEventListener("pointerdown", primul); addEventListener("keydown", primul); addEventListener("pointerup", SND.wake); document.addEventListener("visibilitychange", SND.hide);

  // ---------- timbrele ----------
  var FT = ["#cfeadb", "#d9d6f3", "#f3e7b8", "#cfe3f5", "#f7d9d6"], FI = ["#3f9c78", "#6b65b8", "#a8842a", "#3f82b0", "#c06478"], TN = 0;
  function timbru(c, gol) {
    var i = PFT.findIndex(function (t) { return t[0] === c; }) % 5, z = "", k, id = "tm" + TN++, n = H[c].n, mr = n.length > 14 ? 9 : n.length > 11 ? 10.5 : 13; for (k = 0; k < 11; k++) z += '<circle cx="' + k * 12 + '" cy="0" r="3.6"/><circle cx="' + k * 12 + '" cy="144" r="3.6"/>'; for (k = 0; k < 13; k++) z += '<circle cx="0" cy="' + k * 12 + '" r="3.6"/><circle cx="120" cy="' + k * 12 + '" r="3.6"/>';
    return '<svg class="timbru' + (gol ? " gol" : "") + '" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 144" aria-hidden="true"><mask id="' + id + '"><path fill="#fff" d="M0 0h120v144H0z"/><g fill="#000">' + z + '</g></mask><g mask="url(#' + id + ')"><path fill="' + (gol ? "var(--cell)" : "#fff") + '" d="M0 0h120v144H0z"/>' + (gol ? '<text x="60" y="86" text-anchor="middle" font-size="40" font-weight="900" fill="var(--mut)">?</text>' : '<rect x="9" y="9" width="102" height="126" rx="4" fill="' + FT[i] + '"/><path transform="translate(16 18) scale(.1)" d="' + FORME[c] + '" fill="' + FI[i] + '"/><text x="60" y="126" text-anchor="middle" font-size="' + mr + '" font-weight="900" fill="#4a4458">' + esc(n) + "</text>") + "</g></svg>";
  }

  // ---------- drumul ----------
  var CH = { z: "pf_Z", f: "pf_F", u: "pf_U" };   // u = drumul ușor: continentul e arătat de la început, punctele sunt pe jumătate și au recordul lor
  function rec() { return J.m === "u" ? "pf_recU" : "pf_rec"; }
  function cheia() { return CH[J.m]; }
  function salveaza() { if (J && !J.gata) set(cheia(), { d: J.d, l: J.l, i: J.i, p: J.p, r: J.r, ind: J.ind, fr: J.fr, vede: J.vede, gr: J.gr, t: Math.floor(J.t), u: J.u }); }
  function bun(v) { return v && Array.isArray(v.l) && v.l.length === 5 && v.l.every(function (c) { return PV.t[c] && H[c]; }) && v.i >= 0 && v.i < 5 && v.ind >= 1 && v.ind <= 4 && Array.isArray(v.gr) && v.gr.every(function (c) { return H[c]; }) && Array.isArray(v.r) && Number.isFinite(v.p) && Number.isFinite(v.t); }
  function nou(m, l) { return { m: m, d: dayKey(), l: l, i: 0, p: 0, r: [], ind: 1, fr: 0, vede: 0, gr: [], t: 0, u: 0 }; }
  function inceputa(m) { var v = get(CH[m], null); return bun(v) && (m !== "z" || v.d === dayKey()) ? v : null; }
  function incepe(m) {
    gen++; F = null; var v = inceputa(m), o = get("pf_day", null); if (m === "z" && o && o.d === dayKey() && Array.isArray(o.l)) { ecran("tara"); $("zona").hidden = true; st.zona = null; J = { m: "z", d: o.d, l: o.l, r: o.r || [], p: o.a, t: o.t, i: 5, gata: true, gr: [] }; pasi(); st.ales = st.bun = st.tinta = null; st.gr = []; return rezultat(true); }
    J = v || nou(m, m === "z" ? M.zi(dayKey()) : M.drum(lista("pf_vf"), m === "u")); J.m = m; J.fr = J.fr || 0; J.u = J.u || 0; ecran("tara"); glob(); intrebare(); try { sessionStorage.setItem("pst_scr_pf", JSON.stringify({ m: m, d: dayKey() })); } catch (e) {}
  }
  function ecran(n) { $("tara").hidden = n !== "tara"; $("fir").hidden = n !== "fir"; $("pasi").hidden = n !== "tara"; $("gheme").hidden = n === "tara"; $("menu").classList.remove("on"); ["winMod", "gataMod", "cautaMod"].forEach(function (i) { modal(i, false); }); }
  function glob() { if (!GL) { GL = PGLOB({ cv: $("cv"), cg: $("cg"), host: $("harta"), H: H, st: st, tap: function (c) { if (c) alege(c); else { st.ales = null; buton(); } } }); window.dispatchEvent(new Event("resize")); } GL.marime(); }
  function pasi() { $("pasi").innerHTML = J.l.map(function (_, i) { return '<i class="' + (i < J.i ? (J.r[i] ? "f" : "x") : i === J.i ? "a" : "") + '"></i>'; }).join(""); $("pct").textContent = J.p; }
  function intrebare() { st.ales = st.bun = null; st.gr = J.gr; st.tinta = J.l[J.i]; spune(""); pasi(); continent(); poveste(J.vede); buton(); salveaza(); }
  function continent() {
    var z = J.m === "u" ? M.continent(J.l[J.i]) : null, e = $("zona"); st.zona = z && z.t; st.zi = z; e.hidden = !z; if (!z) return; e.textContent = L.zone[z.i]; GL.marime(); GL.zboara(z.v[0], z.v[1], GL.rbaza() * z.v[2], 0, RM ? 1 : 900);
  }
  function poveste(k) {
    J.vede = k; var e = $("pov"); e.textContent = PV.t[J.l[J.i]][k]; e.classList.remove("nou"); void e.offsetWidth; e.classList.add("nou"); var n = $("nr"); n.textContent = "";
    [0, 1, 2, 3].forEach(function (i) { if (i > J.ind) return; var b = document.createElement("button"); b.type = "button"; if (i < J.ind) { b.textContent = i + 1; b.className = i === k ? "s" : "d"; b.setAttribute("aria-label", L.more + " " + (i + 1)); b.onclick = function () { SND.tic(); poveste(i); }; } else { var g = PCH.bank() > 0; b.className = "alt"; b.innerHTML = "<span></span> <small></small>"; b.firstChild.textContent = L.more; b.lastChild.textContent = g ? L.free : J.m === "u" ? "−10" : "−20"; b.onclick = function () { if (st.bun) return; SND.foaie(); if (PCH.bank() > 0 && PCH.take()) J.fr++; J.ind++; poveste(i); salveaza(); }; } n.appendChild(b); });
  }
  function alege(c) { if (!J || st.bun) return; if (st.zona && !st.zona[c]) { st.ales = null; buton(); return spune(L.zone[st.zi.i]); }   // pe alt continent: îi amintim unde să caute, fără să coste
    if (J.gr.indexOf(c) >= 0) return spune(f(L.tried, { n: H[c].n })); SND.tic(); st.ales = c; spune(""); buton(); }
  function buton() { var b = $("alege"); b.disabled = !st.ales || !!st.bun; b.textContent = st.ales ? f(L.pick, { n: H[st.ales].n }) : L.tap; if (GL) GL.cere(); }
  function spune(t) { $("spune").textContent = ""; if (t) { var s = document.createElement("span"); s.textContent = t; $("spune").appendChild(s); } }
  function ghiceste() {
    var c = J && J.l[J.i], a = st.ales; if (!a || st.bun || !J || J.gata) return;
    if (a === c) { var pl = J.ind - 1 - J.fr, p = Math.round(M.puncte(Math.max(0, pl), J.gr.length) / (J.m === "u" ? 2 : 1)), un = J.ind === 1 && !J.gr.length; J.p += p; J.r.push(p); if (un && J.m !== "u") { J.u++; set("pf_unu", (get("pf_unu", 0) || 0) + 1); } SND.bun(); buzz([12, 40, 16]); PCH.ev({ ct: 1, un: un ? 1 : 0 }); return gata(c, p, un); }
    SND.rau(); buzz(30); J.gr.push(a); st.ales = null; if (J.gr.length >= 5) { J.r.push(0); return gata(c, 0); }
    if (GL) { GL.firNou(a); GL.zboara(H[a].lo, H[a].la, GL.V.R, 0, 420); } spune(M.vecini(a, c) ? f(L.near, { n: H[a].n }) : f(L.nope, { n: H[a].n, d: L.dir[M.spre(a, c).k] })); if (J.ind < 4) { J.ind++; poveste(J.ind - 1); } buton(); salveaza();
  }
  function gata(c, p, un) {
    var me = gen, i = J.i, alb = album(), nouT = p && !alb[c], ult = J.ind === 4, l = GL.LC[c], g = $("gataC"), h; st.bun = c; st.ales = null; spune(""); buton(); if (p) { alb[c] = Math.max(alb[c] || 0, p); set("pf_alb", alb); }
    if (J.m !== "z") { var v = lista("pf_vf").filter(function (x) { return x !== c; }); v.push(c); set("pf_vf", v); }
    var alta = un ? PV.t[c][3] : PV.t[c][Math.min(3, J.ind)] || ""; J.i++; J.ind = 1; J.fr = 0; J.vede = 0; J.gr = []; pasi(); $("pasi").children[i].className = p ? "f" : "x"; var fin = J.i >= 5; if (fin) termina(); else salveaza();
    g.innerHTML = timbru(c).replace('"timbru"', '"timbru' + (nouT ? " nou" : "") + '"') + "<h3></h3><p></p><button class='big' type='button'></button>"; h = g.querySelector("h3"); h.textContent = p ? H[c].n : f(L.was, { n: H[c].n }); if (p) { var b = document.createElement("b"); b.className = "pl"; b.textContent = "+" + p; h.appendChild(b); }
    g.querySelector("p").textContent = !p ? L.left : ult ? L.last : (un ? L.first + " " : "") + alta; var bt = g.querySelector("button"); bt.textContent = fin ? L.res : L.nx; bt.onclick = function () { SND.tic(); modal("gataMod", false); if (fin) rezultat(false); else { GL.acasa(); intrebare(); } };
    // țara găsită rămâne la vedere deasupra foii de jos
    var hr = $("harta").getBoundingClientRect(), W = hr.width, Hh = hr.height, sus = innerHeight - g.offsetHeight - hr.top, lb = innerWidth > innerHeight && innerHeight < 560 ? Math.max(70, sus) : Math.max(90, Math.min(Hh, sus)); GL.zboara(l.lon, l.lat, Math.max(Math.min(GL.rbaza(), lb * .8), Math.min(1300, Math.min(W * .6 / l.w, lb * .66 / l.h))), lb / 2 - Hh / 2, 650);
    setTimeout(function () { if (me === gen && !$("menu").classList.contains("on")) { modal("gataMod", true); bt.focus({ preventScroll: true }); } }, RM ? 60 : 640);
  }
  function termina() {
    J.gata = true; var n = J.r.filter(Boolean).length; J.g = n; set("pf_games", (get("pf_games", 0) || 0) + 1); J.nou = J.p > (get(rec(), 0) || 0); if (J.nou) set(rec(), J.p); del(cheia()); PCH.ev({ won: 1, pts: J.p, h: 0, t: Math.floor(J.t), cur: J.r.every(function (x) { return x === 100; }) ? 1 : 0, tot: n === 5 ? 1 : 0 });
    if (J.m === "z") { set("pf_day", { d: J.d, a: J.p, t: Math.floor(J.t), g: n, l: J.l, r: J.r }); set("pf_days", (get("pf_days", 0) || 0) + 1); var hh = lista("hist"); if (hh.indexOf(J.d) < 0) { hh.push(J.d); set("hist", hh.sort().slice(-60)); } }
  }
  function stat(l) { l.forEach(function (x, k) { $("w" + (k + 1) + "L").textContent = x[0]; $("w" + (k + 1)).textContent = x[1]; }); }
  function rezultat(vechi) {
    var n = J.r.filter(Boolean).length; $("winT").textContent = J.p + (J.m === "u" ? " / 250" : " / 500"); $("winPic").innerHTML = J.l.map(function (c, i) { return J.r[i] ? timbru(c) : timbru(c, true); }).join(""); $("winP").textContent = vechi ? "" : J.nou ? L.best : f(L.rec, { n: get(rec(), 0) }); $("winS").innerHTML = "";
    stat([[L.pts, J.p], [L.hit, n + "/5"], [L.time, mmss(J.t)]]); $("againBtn").textContent = J.m === "z" ? L.fT : L.redo; $("againBtn").onclick = (function (m) { return function () { incepe(m); }; })(J.m === "u" ? "u" : "f"); $("retryBtn").hidden = true; $("shareBtn").style.display = ""; $("pdRes").className = ""; $("pdRes").innerHTML = ""; if (J.m === "z" && window.PDAY) PDAY.result($("pdRes"), { g: "pefir", v: "", a: J.p, b: Math.max(5, Math.floor(J.t)), d: J.d });
    share = { m: J.m === "u" ? "f" : J.m, us: J.m === "u", p: J.p, g: n, l: J.l.filter(function (_, i) { return J.r[i]; }) }; shareP = shareBlob = null; modal("winMod", true); if (!vechi) SND.win(); try { prepShare(); } catch (e) {}
  }
  $("alege").onclick = ghiceste; $("zP").onclick = function () { GL.plus(); }; $("zM").onclick = function () { GL.minus(); };

  // ---------- caută după nume ----------
  function arataLista() { var l = $("lista"), a = M.cauta($("q").value); l.textContent = ""; a.forEach(function (c) { var b = document.createElement("button"); b.type = "button"; b.textContent = H[c].n; b.onclick = function () { $("q").blur(); modal("cautaMod", false); alege(c); var k = GL.LC[c]; GL.zboara(k.lon, k.lat, Math.min(1200, Math.max(GL.rbaza(), GL.latime() * .3 / Math.max(k.w, k.h))), 0, 650); }; l.appendChild(b); }); if (!a.length) { var p = document.createElement("p"); p.textContent = L.none; l.appendChild(p); } }
  $("cautaB").onclick = function () { if (!J || st.bun) return; SND.tic(); $("q").value = ""; arataLista(); modal("cautaMod", true); $("lista").scrollTop = 0; $("q").focus({ preventScroll: true }); }; $("q").oninput = arataLista; $("q").onkeydown = function (e) { if (e.key === "Enter") { var b = $("lista").querySelector("button"); if (b && $("q").value.trim()) b.click(); } };

  // ---------- firul timpului ----------
  var GH = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="var(--firl)"/><path d="M4 9c5-3 11-2 16 3M3 13c6-3 12-1 15 6M8 3.5c5 2 9 7 9 15M6 18C7 12 12 6 19 6" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.4" stroke-linecap="round"/></svg>';
  function incepeFir() { gen++; J = null; var l = M.sir(lista("pf_vs")); F = { a: [l[0]], r: l.slice(1), v: 3, p: 0, n: l.length - 1, blo: false }; ecran("fir"); sirul(); $("sir").scrollTop = 0; try { sessionStorage.setItem("pst_scr_pf", JSON.stringify({ m: "s", d: dayKey() })); } catch (e) {} }
  function sirul(nw, ok) {
    var o = $("sir").firstElementChild, viu = F.r.length && F.v; o.textContent = ""; function gol(k) { var li = document.createElement("li"), b = document.createElement("button"), t = document.createElement("span"); b.type = "button"; b.className = "golB"; b.innerHTML = "<i>+</i>"; t.textContent = F.a.length < 3 ? (k === 0 ? L.bef : k === F.a.length ? L.aft : L.mid) : ""; b.appendChild(t); b.setAttribute("aria-label", (k === 0 ? L.bef : L.aft) + ": " + PV.e[F.a[Math.max(0, k - 1)]]); b.onclick = function () { aseaza(k); }; li.appendChild(b); o.appendChild(li); }
    if (viu) gol(0); F.a.forEach(function (i, k) { var li = document.createElement("li"), d = document.createElement("div"), b = document.createElement("b"); li.className = "ev" + (i === nw ? (ok ? " bun" : " rau") : ""); b.textContent = anul(i); d.append(b, PV.e[i]); li.appendChild(d); o.appendChild(li); if (viu) gol(k + 1); });
    $("gheme").innerHTML = [0, 1, 2].map(function (k) { return k < F.v ? GH : GH.replace("<svg", '<svg class="g"'); }).join(""); $("pct").textContent = F.p + "/" + F.n; if (F.r.length) $("evT").textContent = PV.e[F.r[0]]; $("carte").style.visibility = viu ? "" : "hidden"; if (nw != null) { var e = o.querySelector(".bun, .rau"), s = $("sir"); s.scrollTo({ top: e.offsetTop - s.clientHeight / 2 + 30, behavior: RM ? "auto" : "smooth" }); }
  }
  function aseaza(k) {
    if (!F || F.blo || !F.r.length || !F.v) return; var i = F.r.shift(), b = M.locul(F.a, i), ok = k === b, me = gen, v = lista("pf_vs").filter(function (x) { return x !== i; }); F.a.splice(b, 0, i); v.push(i); set("pf_vs", v); if (ok) { F.p++; SND.bun(); PCH.ev({ tl: 1 }); } else { F.v--; SND.rau(); buzz(30); } sirul(i, ok);
    if (!F.r.length || !F.v) { F.blo = true; set("pf_games", (get("pf_games", 0) || 0) + 1); setTimeout(function () { if (me === gen) firGata(); }, 1300); }
  }
  function firGata() { var rec = F.p > (get("pf_recs", 0) || 0); if (rec) set("pf_recs", F.p); $("winT").textContent = f(L.okN, { a: F.p, b: F.n }); $("winPic").innerHTML = GH; $("winP").textContent = F.p === F.n ? L.full : rec ? L.best : f(L.rec, { n: get("pf_recs", 0) }); $("winS").innerHTML = ""; stat([[L.hit, F.p], ["−", 3 - F.v], ["", ""]]); $("againBtn").textContent = L.redo; $("againBtn").onclick = incepeFir; $("retryBtn").hidden = true; $("shareBtn").style.display = ""; $("pdRes").className = ""; $("pdRes").innerHTML = ""; share = { m: "s", p: F.p }; shareP = shareBlob = null; modal("winMod", true); SND.win(); try { prepShare(); } catch (e) {} }

  // ---------- trimiterea rezultatului: la provocarea zilei nu se vede ce țări au fost ----------
  var share = null, shareP = null, shareBlob = null; function here() { return new URL("./", location.href).href.replace(/index\.html$/, ""); }
  function prepShare() {
    if (!window.PSHARE || !share) return null; var s0 = share, im = new Image(), zi = s0.m === "z", l = s0.m === "f" ? s0.l : [], svg; if (l.length) svg = '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="560" viewBox="0 0 450 280">' + l.map(function (c, i) { return '<svg x="' + (i < 3 ? 27 + i * 136 : 95 + (i - 3) * 136) + '" y="' + (i < 3 ? 0 : 144) + '" width="112" height="134" viewBox="0 0 120 144">' + timbru(c).replace(/^<svg[^>]*>|<\/svg>$/g, "") + "</svg>"; }).join("") + "</svg>"; else { var cs = getComputedStyle(document.body); svg = ('<svg xmlns="http://www.w3.org/2000/svg" width="900" height="560" viewBox="0 0 400 249">' + $("mini").innerHTML + "</svg>").replace('viewBox="0 0 400 249"', 'viewBox="0 20 400 249"').replace(/var\((--[a-z0-9]+)\)/g, function (_, k) { return cs.getPropertyValue(k).trim(); }); }
    shareP = new Promise(function (ok, no) { im.onload = ok; im.onerror = no; im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); }).then(function () { return PSHARE.card({ sub: L.name + " · " + (zi ? L.day : s0.m === "s" ? L.sT : s0.us ? L.uT : L.fT), bodyH: 540, draw: function (g, x, y, W0) { g.drawImage(im, x + (W0 - 836) / 2, y, 836, 520); }, big: s0.m === "s" ? s0.p + "/10" : "" + s0.p, unit: s0.m === "s" ? "" : L.pts, q: L.q, link: here() }); }); shareP.then(function (b) { if (share === s0) shareBlob = b; }, function () { shareP = null; }); return shareP;
  }
  $("shareBtn").onclick = function () { if (!share) return; var x = f(share.m === "z" ? L.inD : share.m === "s" ? L.inS : L.inF, { n: share.p, g: share.g }) + "\n" + here(); if (window.PSHARE) PSHARE.send({ blob: shareBlob || shareP || prepShare(), text: x, name: "pastelo-pe-fir.png" }); else if (navigator.clipboard) navigator.clipboard.writeText(x).then(function () { toast(L.copied); }); };

  // ---------- meniul ----------
  function mini() {   // un ghem care își lasă firul peste harta întinsă
    var A = [1.340264, -.081106, .000893, .003796], G = Math.PI / 180, d = ""; function ee(lo, la) { var t = Math.asin(Math.sqrt(3) / 2 * Math.sin(la * G)), u = t * t, v = u * u * u; return [2 * Math.sqrt(3) * (lo - 11) * G * Math.cos(t) / (3 * (9 * A[3] * v * u + 7 * A[2] * v + 3 * A[1] * u + A[0])), t * (A[3] * v * u + A[2] * v + A[1] * u + A[0])]; } var k = 196 / ee(191, 0)[0];
    HARTA.t.forEach(function (t) { if (t[0] === "AQ") return; t[8].forEach(function (r) { var x = 0, y = 0; for (var i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; var q = ee(x * .01, y * .01); d += (i ? "L" : "M") + (200 + q[0] * k).toFixed(1) + " " + (137.4 - q[1] * k).toFixed(1); } d += "Z"; }); });
    $("mini").innerHTML = '<defs><clipPath id="cp"><rect x="6" y="36" width="388" height="200" rx="30"/></clipPath></defs><g clip-path="url(#cp)"><rect x="6" y="36" width="388" height="200" fill="var(--mare)"/><path d="' + d + '" fill="var(--t1)" stroke="var(--mare)" stroke-width=".4"/></g><path d="M84 112C120 40 150 170 196 104s50-26 62 14 70 50 60 92" fill="none" stroke="var(--firl)" stroke-width="5" stroke-linecap="round"/><circle cx="84" cy="112" r="8" fill="var(--firl)"/><circle cx="196" cy="104" r="8" fill="var(--firl)"/><g transform="translate(282 178) scale(3)">' + GH.replace(/<svg[^>]*>|<\/svg>/g, "") + "</g>";
  }
  function poze() {
    $("thF").innerHTML = timbru("IT"); $("thU").innerHTML = '<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="25" fill="var(--mare2)"/><path d="M7 20c3-6 8-10 14-12l3 5-5 7-3 9-7 2c-2-3-3-7-2-11zM41 9c7 4 12 11 13 19l-6 1-5-7-5-6z" fill="var(--stins)"/><path d="M24 21c6-3 13-2 17 2l4 6-5 5c-2 6-4 12-8 15-4-3-5-8-5-13-5-1-8-4-8-8 0-3 2-6 5-7z" fill="var(--t1)" stroke="var(--okf)" stroke-width="2.6" stroke-linejoin="round"/></svg>'; $("thS").innerHTML = '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M14 8v44" stroke="var(--firl)" stroke-width="3.4" stroke-linecap="round"/><circle cx="14" cy="15" r="5" fill="var(--firl)"/><circle cx="14" cy="45" r="5" fill="var(--firl)"/><circle cx="14" cy="30" r="6" fill="var(--bg)" stroke="var(--firl)" stroke-width="2.6" stroke-dasharray="4 3"/><rect x="25" y="7" width="28" height="15" rx="5" fill="#cfe3f5"/><rect x="25" y="37" width="28" height="15" rx="5" fill="#d9d6f3"/></svg>'; $("thZ").innerHTML = '<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="25" fill="var(--mare2)"/><path d="M9 20c8-10 17-10 22-7 3 4-5 6-6 10s7 3 8 8-6 8-7 14c-7-2-6-9-9-13S5 27 9 20zM38 12c7 2 13 9 14 16-6 1-9-2-12-6s-5-6-2-10zM40 36c5-1 8 1 9 3-2 5-5 7-8 9-3-3-5-9-1-12z" fill="var(--t1)"/><path d="M16 27c7-9 15 9 26 1" fill="none" stroke="var(--firl)" stroke-width="3.4" stroke-linecap="round"/><circle cx="16" cy="27" r="4" fill="var(--firl)"/><circle cx="42" cy="28" r="4" fill="var(--firl)"/></svg>';
  }
  function timbre() {
    var a = album(), g = $("alb"), n = Object.keys(a).length; g.textContent = ""; $("cBl").textContent = f(L.stN, { n: n, m: PFT.length }); $("thB").innerHTML = timbru(Object.keys(a)[0] || "GR", !n);
    PFT.map(function (t) { return t[0]; }).sort(function (x, y) { return !!a[y] - !!a[x] || H[x].n.localeCompare(H[y].n, LOC); }).forEach(function (c) { var b = document.createElement("button"); b.type = "button"; b.innerHTML = timbru(c, !a[c]); b.disabled = !a[c]; b.setAttribute("aria-label", a[c] ? H[c].n : "?"); b.onclick = function () { SND.foaie(); var t = $("timbC"), x = document.createElement("button"); t.innerHTML = timbru(c) + "<h3></h3>"; t.querySelector("h3").textContent = H[c].n; PV.t[c].forEach(function (y) { var p = document.createElement("p"); p.textContent = y; t.appendChild(p); }); x.type = "button"; x.className = "big"; x.textContent = L.cl; x.onclick = function () { modal("timbMod", false); }; t.appendChild(x); modal("timbMod", true); }; g.appendChild(b); });
  }
  function showMenu() {
    salveaza(); gen++; J = F = null; st.ales = st.bun = st.tinta = st.zona = null; st.gr = []; try { sessionStorage.removeItem("pst_scr_pf"); } catch (e) {} ["winMod", "gataMod", "cautaMod"].forEach(function (i) { modal(i, false); }); var d = dayKey(), o = get("pf_day", null), r = get("pf_recs", 0) || 0; if (o && o.d !== d) o = null; $("cZl").textContent = o ? L.pts + ": " + o.a : ""; $("cZgo").textContent = o ? L.see : inceputa("z") ? L.cont : L.play; $("cFgo").textContent = inceputa("f") ? L.cont : L.play; $("cUgo").textContent = inceputa("u") ? L.cont : L.play; $("cSgo").textContent = L.play; $("cFl").textContent = ""; $("cSl").textContent = r ? r + "/10" : "";
    timbre(); $("mHelp").textContent = "? " + L.helpT; PCH.paint(); $("menu").classList.add("on"); $("menu").scrollTop = 0;
  }

  // ---------- pornirea ----------
  function hai() {
    PV = window.PFPV; if (!PV || !PV.t || PV.e.length !== PFA.length) return innoieste(); try { sessionStorage.removeItem("pst_mix"); } catch (e) {} M.start(PV, LOC); document.title = L.title;
    [["mTitle", "name"], ["mSub", "sub"], ["shareBtn", "share"], ["helpT", "helpT"], ["helpOk", "ok"], ["cZt", "day"], ["cZp", "dayP"], ["cFt", "fT"], ["cFp", "fP"], ["cUt", "uT"], ["cUp", "uP"], ["cSt", "sT"], ["cSp", "sP"], ["cBt", "alT"], ["cBp", "alP"], ["evP", "put"]].forEach(function (x) { $(x[0]).textContent = L[x[1]]; }); [["mSet", "set"], ["setBtn", "set"], ["mBack", "all"], ["home", "menu"], ["helpBtn", "helpT"], ["homeBtn2", "menu"], ["cautaB", "find"]].forEach(function (x) { $(x[0]).setAttribute("aria-label", L[x[1]]); $(x[0]).title = L[x[1]]; }); $("cv").setAttribute("aria-label", L.name); $("q").placeholder = L.findP; $("q").setAttribute("aria-label", L.findP); $("cautaMod").setAttribute("aria-label", L.find);
    mini(); poze(); L.h.forEach(function (x, i) { var li = document.createElement("li"), s = document.createElement("span"), d = document.createElement("div"); s.innerHTML = ['<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M12 10h36a6 6 0 0 1 6 6v22a6 6 0 0 1-6 6H29l-11 9v-9h-6a6 6 0 0 1-6-6V16a6 6 0 0 1 6-6z" fill="#f3e7b8" stroke="#d6bf6a" stroke-width="2" stroke-linejoin="round"/><path d="M15 20h30M15 27.500h30M15 35h17" stroke="#a8842a" stroke-width="3.2" stroke-linecap="round"/></svg>', $("thZ").innerHTML.replace(/<path d="M16.*$/, "</svg>"), $("thZ").innerHTML, timbru("JP"), $("thS").innerHTML][i]; d.textContent = x; li.append(s, d); $("helpL").appendChild(li); });
    function ajutor() { modal("helpMod", true); } $("helpBtn").onclick = $("mHelp").onclick = ajutor; ["helpMod", "cautaMod", "timbMod"].forEach(function (i) { $(i).addEventListener("click", function (e) { if (e.target === $(i) || e.target.hasAttribute("data-close")) modal(i, false); }); }); $("winMod").addEventListener("click", function (e) { if (e.target === $("winMod")) showMenu(); });
    $("home").onclick = function (e) { e.preventDefault(); showMenu(); }; $("homeBtn2").onclick = showMenu; $("cZgo").onclick = function () { SND.tic(); incepe("z"); }; $("cFgo").onclick = function () { SND.tic(); incepe("f"); }; $("cUgo").onclick = function () { SND.tic(); incepe("u"); }; $("cSgo").onclick = function () { SND.tic(); incepeFir(); };
    if (window.PSHOP) { PSHOP.init({ getLang: function () { return window.PL ? PL.base : "ro"; }, setLang: function (v) { if (window.PL && PL.set) PL.set(v); else { set("lang", v); location.reload(); } }, toast: toast, audio: true, onAudio: function (k) { if (k === "mus") SND.music(); else SND.levels(); }, onChange: function () { setTimeout(function () { if (GL) GL.culori(); }, 60); }, dots: ["setBtn", "mSet"], home: "../index.html", onMenu: showMenu, inGame: function () { return !$("menu").classList.contains("on"); }, onRestart: function () { incepeFir(); }, canRestart: function () { return !!F && F.a.length > 1; } }); $("setBtn").onclick = $("mSet").onclick = function () { PSHOP.openSettings(); }; }
    PCH.init({ g: "pefir", after: $("cZ"), won: function () { if (J && !J.gata && !st.bun) poveste(J.vede); }, go: function (m) { if (m.k === "day") incepe("z"); else if (m.k === "pft") incepeFir(); else incepe("f"); } });
    if (window.PDAY) PDAY.pill($("cZgo"), function () { return PDAY.open({ g: "pefir", v: "" }); });
    setInterval(function () { if (J && !J.gata && !document.hidden && !$("menu").classList.contains("on") && !document.querySelector(".mod.on, .psMod.on, .accM.on, .pdMod")) { J.t++; if (J.t % 10 === 0) salveaza(); } }, 1000); addEventListener("pagehide", salveaza); document.addEventListener("visibilitychange", function () { if (document.hidden) salveaza(); });
    addEventListener("keydown", function (e) { if (e.key === "Escape") modal("cautaMod", false); else if (e.key === "Enter" && e.target === document.body && !document.querySelector(".mod.on, #menu.on")) ghiceste(); });
    var qm = (location.search.match(/[?&]m=(day|free)\b/) || [])[1], scr = null; try { scr = JSON.parse(sessionStorage.getItem("pst_scr_pf") || "null"); } catch (e) {} if (qm) incepe(qm === "day" ? "z" : "f"); else if (scr && scr.d === dayKey() && /^[zfus]$/.test(scr.m)) { if (scr.m === "s") incepeFir(); else incepe(scr.m); } else showMenu();
    if (!get("pf_help", false)) { set("pf_help", true); setTimeout(ajutor, 400); } if (/[?&]test\b/.test(location.search)) window.__pf = { J: function () { return J; }, F: function () { return F; }, st: st, GL: function () { return GL; }, M: M, incepe: incepe, incepeFir: incepeFir, alege: alege, ghiceste: ghiceste, aseaza: aseaza, L: L };
  }
  // poveștile: doar limba jucătorului
  var sc = document.createElement("script"), me = document.currentScript, v = me && (me.src.match(/\?v=\d+/) || [""])[0]; sc.src = "liste/" + LG + ".js" + v; sc.onload = hai; sc.onerror = innoieste; document.head.appendChild(sc);
})();
