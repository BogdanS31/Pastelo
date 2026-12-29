/* Pastelo – XO (X și 0 clasic, 3 × 3). Regulile sunt în motor.js, duelul live în net.js, textele în texte.js.
   Chei: pst_xo_niv (0 ușor … 2 greu, 3 = doi pe același telefon), pst_xo_semn (1 = X, 2 = O), pst_xo_sc { t0, t1, t2, doi: [eu, el, remize] }, pst_xo_g (partida începută), pst_xo_nume (numele din duel), pst_xo_games (câte partide).
   sessionStorage pst_xo_net: duelul în curs, ca o reîncărcare să te aducă înapoi în el. Fără provocare zilnică, misiuni sau clasament. */
(function () {
  "use strict";
  if (!window.XO || XO.API !== 1 || !window.XON || !window.XOTX) {   // pagină și fișiere din versiuni diferite: luăm totul din nou
    try { var nr = +sessionStorage.getItem("pst_mix") || 0; if (nr < 3) { sessionStorage.setItem("pst_mix", nr + 1); fetch("../version.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) { return Promise.all(["motor.js", "net.js", "texte.js", "joc.js", "stil.css"].map(function (f) { return fetch(f + "?v=" + j.v, { cache: "reload" }); })).then(function () { var u = new URL(location.href); u.searchParams.set("v", j.v); location.replace(u.href); }); }).catch(function () {}); } } catch (e) {}
    return;
  }
  try { sessionStorage.removeItem("pst_mix"); } catch (e) {}
  var $ = function (id) { return document.getElementById(id); }, X = window.XO, N = window.XON, L = XOTX[(window.PL && PL.code) || "ro"] || XOTX.en, TIMP = 30;
  window.XOL = L; document.title = L.title;
  function get(k, d) { try { var v = localStorage.getItem("pst_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem("pst_" + k, JSON.stringify(v)); } catch (e) {} }
  var th = get("uitheme", "auto"); if (th !== "auto") document.documentElement.setAttribute("data-theme", th);
  var RM = (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) || get("lite", false) === true;
  function f(s, o) { return s.replace(/\{(\w)\}/g, function (m, k) { return k in o ? o[k] : m; }); }
  function nivl(l) { return window.PL && PL.code === "de" ? L.lv[l] : L.lv[l].toLowerCase(); }
  function toast(s) { var t = $("toast"); t.textContent = s; t.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(function () { t.classList.remove("on"); }, 2200); }
  var IC = { undo: '<path d="M8.5 5 4 9.5 8.5 14M4.5 9.5H14a5 5 0 0 1 0 10h-3.5"/>' };
  function ic(k) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + IC[k] + "</svg>"; }
  // semnele, desenate ca dintr-o trăsătură de cariocă groasă: umbra, culoarea, luciul
  var LX = ["M17 19C36 36 62 64 83 82", "M82 17C64 37 36 62 18 83"], LO = "M52 13C27 12 13 30 13 51C13 73 30 87 50 87C72 87 87 71 87 50C87 28 73 14 52 13";
  function semn(c, cls) {
    var t = c === 1 ? LX : [LO], h = '<svg class="sm ' + (c === 1 ? "sx " : "so ") + (cls || "") + '" viewBox="0 0 100 100" aria-hidden="true">';
    ["u", "f"].forEach(function (k) { t.forEach(function (d, i) { h += '<path class="' + k + '" pathLength="1" style="--dl:' + i * .15 + 's" d="' + d + '"/>'; }); });
    return h + '<path class="l" pathLength="1" style="--dl:.16s" d="' + (c === 1 ? "M20 17C25 21 31 27 36 32" : "M24 29C31 20 39 17 47 17") + '"/></svg>';
  }

  // ---------- memoria ----------
  var D = { niv: [0, 1, 2, 3].indexOf(get("xo_niv", 1)) < 0 ? 1 : get("xo_niv", 1), semn: get("xo_semn", 1) === 2 ? 2 : 1, sc: get("xo_sc", {}) || {}, partida: get("xo_g", null) };
  function save() { set("xo_niv", D.niv); set("xo_semn", D.semn); set("xo_sc", D.sc); set("xo_g", D.partida); }

  // ---------- sunete și muzică (la fel ca în celelalte jocuri) ----------
  var SND = (function () {
    var ac = null, sfxG, musG, calm = null, P = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86, 88];
    function vol(k) { var v = get(k, 1); return typeof v === "number" ? Math.max(0, Math.min(1, v)) : 1; }
    function ok(k) { return get(k, true) !== false; }
    function ctx() { if (ac) return ac; var A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); var c = ac.createDynamicsCompressor(); c.connect(ac.destination); sfxG = ac.createGain(); sfxG.connect(c); musG = ac.createGain(); musG.gain.value = 0; musG.connect(c); if (window.PCALM) calm = PCALM.create(ac, musG); levels(); return ac; }
    function levels() { if (!ac) return; sfxG.gain.setTargetAtTime(ok("sfx") ? .5 * vol("sfxVol") : 0, ac.currentTime, .02); musG.gain.setTargetAtTime(ok("mus") ? .9 * vol("musVol") : 0, ac.currentTime, .3); }
    function tone(m, t, g, len, part) { (part || [[1, 1], [3, .12]]).forEach(function (p) { var o = ac.createOscillator(), a = ac.createGain(); o.type = "sine"; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12) * p[0]; a.gain.setValueAtTime(.01, t); a.gain.exponentialRampToValueAtTime(Math.max(.011, g * p[1]), t + .008); a.gain.exponentialRampToValueAtTime(.01, t + len / (p[0] > 1 ? 2.5 : 1)); o.connect(a); a.connect(sfxG); o.start(t); o.stop(t + len + .05); }); }
    function bowl(m, t, g) { tone(m, t, g, 3.2, [[1, 1], [2.71, .3], [5.15, .1], [1.004, .5]]); }
    function sfx(fn) { if (!ok("sfx") || vol("sfxVol") === 0 || !ctx()) return; if (ac.state === "suspended") ac.resume(); fn(ac.currentTime); }
    // X: două trăsături scurte; O: un ton care urcă, ca un cerc
    function luneca(m1, m2, t, g, len) { var o = ac.createOscillator(), a = ac.createGain(), h = function (m) { return 440 * Math.pow(2, (m - 69) / 12); }; o.type = "triangle"; o.frequency.setValueAtTime(h(m1), t); o.frequency.exponentialRampToValueAtTime(h(m2), t + len); a.gain.setValueAtTime(.001, t); a.gain.exponentialRampToValueAtTime(g, t + .012); a.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(a); a.connect(sfxG); o.start(t); o.stop(t + len + .03); }
    return {
      pune: function (c) { sfx(function (t) { if (c === 1) { luneca(76, 69, t, .16, .11); luneca(79, 71, t + .14, .16, .14); } else luneca(62, 69, t, .2, .32); }); }, tic: function () { sfx(function (t) { tone(78, t, .035, .08, [[1, 1]]); }); },
      sosit: function () { sfx(function (t) { tone(74, t, .1, .25); tone(81, t + .12, .1, .4); }); }, pierd: function () { sfx(function (t) { tone(66, t + .2, .09, .4); tone(62, t + .36, .09, .4); tone(59, t + .52, .09, .6); }); }, remiza: function () { sfx(function (t) { tone(67, t + .1, .09, .4); tone(67, t + .3, .08, .5); }); },
      bine: function () { sfx(function (t) { [0, 3, 5, 7, 8].forEach(function (k, i) { bowl(P[k], t + .15 + i * .1, .1); }); }); },
      levels: levels, music: function () { var want = ok("mus") && vol("musVol") > 0 && !document.hidden; if (want) { if (!ctx()) return; if (ac.state === "suspended") ac.resume(); if (calm) calm.start(); } else if (calm) calm.stop(); levels(); },
      wake: function () { if (ac && ac.state === "suspended" && !document.hidden) ac.resume(); }, hide: function () { if (!ac) return; if (document.hidden) { if (calm) calm.stop(); ac.suspend(); } else { ac.resume(); SND.music(); } }
    };
  })();
  function bzz(p) { if (navigator.vibrate && get("vib", true) !== false) try { navigator.vibrate(p); } catch (e) {} }
  function firstGesture() { SND.music(); removeEventListener("pointerdown", firstGesture); removeEventListener("keydown", firstGesture); }
  addEventListener("pastelo-audio", function () { if (get("mus", true) !== false) SND.music(); }); addEventListener("pointerdown", firstGesture); addEventListener("keydown", firstGesture); addEventListener("pointerup", function () { SND.wake(); }); document.addEventListener("visibilitychange", function () { SND.hide(); });
  var S = SND;

  // ---------- tabla ----------
  function Tabla(host, joaca) {
    var h = '<svg class="gr" viewBox="0 0 300 300" aria-hidden="true"><g transform="scale(3)">' + ["M33.3 3C33 30 33.700 68 33.200 97", "M66.700 3C67 32 66.300 66 66.800 97", "M3 33.300C34 33 66 33.800 97 33.200", "M3 66.700C32 67.100 68 66.200 97 66.800"].map(function (d, i) { return '<path pathLength="1" style="--i:' + i + '" d="' + d + '"/>'; }).join("") + '</g></svg><svg class="win" viewBox="0 0 300 300" aria-hidden="true"></svg>', i;
    for (i = 0; i < 9; i++) h += joaca ? '<button type="button" class="cs" data-i="' + i + '"></button>' : '<span class="cs"></span>'; host.innerHTML = h; var c = [].slice.call(host.querySelectorAll(".cs")), w = host.querySelector(".win");
    return { c: c, pune: function (i, s, nou) { c[i].innerHTML = semn(s); c[i].classList.remove("nou", "nu"); if (nou) { void c[i].offsetWidth; c[i].classList.add("nou"); } },
      fin: function (f) { var bun = {}; f.linii.forEach(function (l) { var P = function (i) { return [i % 3 * 100 + 50, Math.floor(i / 3) * 100 + 50]; }, a = P(l[0]), b = P(l[2]), dx = Math.sign(b[0] - a[0]) * 24, dy = Math.sign(b[1] - a[1]) * 24; w.innerHTML += '<line pathLength="1" x1="' + (a[0] - dx) + '" y1="' + (a[1] - dy) + '" x2="' + (b[0] + dx) + '" y2="' + (b[1] + dy) + '" stroke="var(--' + (f.w === 1 ? "xf" : "of") + ')"/>'; l.forEach(function (j, k) { bun[j] = k + 1; }); }); c.forEach(function (e, i) { if (bun[i]) { e.style.setProperty("--w", bun[i]); setTimeout(function () { e.classList.remove("nou"); e.classList.add("tare"); }, 230); } else e.classList.add("sters"); }); } };
  }

  // ---------- partida ----------
  // P: { fel: "tel" | "doi" | "net", m: șirul mutărilor, eu: 1 sau 2 (semnul meu; la „doi” 0) }
  var P = null, T = null, gen = 0, ocup = 0, jucam = false, ceas = 0, tRand = 0, legat = null;
  function chei() { return P.fel === "doi" ? "doi" : "t" + D.niv; }
  function scor() { return P.fel === "net" ? N.st().sc : D.sc[chei()] || (D.sc[chei()] = [0, 0, 0]); }   // [eu sau X, celălalt sau 0, remize]
  function rand() { return X.stare(P.m).rand; }
  function alMeu() { var s = X.stare(P.m); return !s.fin && !ocup && (P.fel === "doi" || s.rand === P.eu) && !(P.fel === "net" && N.st() && N.st().plecat); }

  function start(fel, nou) {
    $("vbW").hidden = true;
    gen++; ocup = 0;
    if (fel === "net") { var s = N.st(); P = { fel: "net", m: s.m, eu: s.semn }; legat = null; mod("netMod", false); }
    else { var v = D.partida; P = !nou && v && v.fel === fel && v.niv === D.niv && (fel === "doi" || v.eu === D.semn) && X.valid(v.m) && !X.stare(v.m).fin ? v : { fel: fel, niv: D.niv, m: "", eu: fel === "doi" ? 0 : D.semn }; D.partida = P; save(); }
    arata("joc"); T = Tabla($("tb"), true); for (var i = 0; i < P.m.length; i++) T.pune(+P.m[i], i % 2 + 1); masura(); tRand = Date.now(); vezi(); if (X.stare(P.m).fin) gata(true); else randul();
  }
  function nume() { return P.fel === "doi" ? ["X", "O"] : P.fel === "net" ? [N.st().eu || L.you, N.st().el] : [L.you, L.tel]; }
  function vezi(creste) {
    var s = X.stare(P.m), n = nume(), sc = scor(), se = P.fel === "doi" ? [1, 2] : [P.eu, 3 - P.eu], h = $("scor"); h.innerHTML = "";
    [0, 1].forEach(function (p) {
      var e = document.createElement("div"), t = document.createElement("span"), b = document.createElement("b"); e.className = "ju" + (!s.fin && s.rand === se[p] ? " on" : ""); e.style.setProperty("--cc", se[p] === 1 ? "var(--x)" : "var(--o)"); e.style.setProperty("--cf", se[p] === 1 ? "var(--xf)" : "var(--of)"); e.innerHTML = semn(se[p]); t.textContent = P.fel === "doi" ? "" : n[p]; b.textContent = sc[p]; if (creste === p) b.className = "cr"; e.appendChild(t); e.appendChild(b); h.appendChild(e);
      if (!p) { var r = document.createElement("div"); r.className = "rem"; r.innerHTML = "<b>" + sc[2] + "</b><i></i>"; r.lastChild.textContent = sc[2] === 1 ? L.d1 : L.dn; h.appendChild(r); }
    });
    $("jS").textContent = P.fel === "net" ? f(L.mOn, { k: N.st().cod }) : P.fel === "doi" ? L.dT : f(L.mT, { l: nivl(P.niv) });
    var am = alMeu(); T.c.forEach(function (e, i) { var c = s.b[i]; e.classList.toggle("pot", am && !c); e.style.setProperty("--cf", s.rand === 1 ? "var(--xf)" : "var(--of)"); e.setAttribute("aria-label", f(L.cell, { r: Math.floor(i / 3) + 1, o: i % 3 + 1, v: c === 1 ? "X" : c === 2 ? "O" : L.free })); });
    butoane();
  }
  function buton(t, cls, f, k) { var b = document.createElement("button"); b.type = "button"; b.className = "big " + (cls || ""); if (k) b.innerHTML = ic(k); b.appendChild(document.createTextNode(t)); b.addEventListener("click", f); $("bt").appendChild(b); return b; }
  function butoane() {
    $("bt").innerHTML = ""; if (!P) return; var z = X.stare(P.m).fin;
    if (P.fel === "net") { if (!z) return; var s = N.st(), b = buton(s.cer ? L.wait : s.vrea ? L.acc : L.again, s.cer ? "neu" : "", function () { S.tic(); N.inca(); if (P && X.stare(P.m).fin) butoane(); }); b.disabled = s.cer; b.style.margin = 0; return; }
    if (z) return void buton(L.again, "", function () { S.tic(); start(P.fel, true); });
    if (P.m.length > (P.fel === "tel" && P.eu === 2 ? 1 : 0) && alMeu()) buton(L.undo, "neu sec", inapoi, "undo");
  }
  function spune(t, mare) { $("spune").textContent = t; $("spune").className = "spune" + (mare ? " mare" : ""); }
  function randul() {
    var s = X.stare(P.m); clearInterval(ceas);
    if (P.fel === "doi") return spune(f(L.mv, { n: s.rand === 1 ? "X" : "O" }));
    if (P.fel === "net") { tRand = Date.now(); bate(); ceas = setInterval(bate, 250); return; }
    if (s.rand === P.eu) return spune(P.m.length ? L.turn : L.first);
    var g = gen; ocup = 1; vezi(); spune(L.think); setTimeout(function () { if (g !== gen) return; ocup = 0; mut(X.ai(P.m, P.niv)); }, P.m.length ? 560 : 420);
  }
  // online: 30 de secunde pentru o mutare; dacă trec, telefonul pune el semnul într-un loc liber
  function bate() {
    if (!P || P.fel !== "net" || !N.st()) return clearInterval(ceas); var s = X.stare(P.m), st = N.st(); if (s.fin) return clearInterval(ceas);
    if (st.plecat) { tRand = Date.now(); return; } var r = Math.max(0, TIMP - Math.floor((Date.now() - tRand) / 1000)), am = s.rand === P.eu, t = r > 10 ? "" : " (" + r + ")"; t = (am ? L.turn : f(L.mv, { n: st.el })) + t; if ($("spune").textContent !== t) spune(t);
    if (!r && am) { tRand = Date.now(); var l = s.b.map(function (c, i) { return c ? -1 : i; }).filter(function (i) { return i >= 0; }); N.muta(l[Math.floor(Math.random() * l.length)]); }
  }
  function apas(i) { if (!P) return; if (X.stare(P.m).b[i]) { var e = T.c[i]; if (!X.stare(P.m).fin) { e.classList.remove("nou", "nu"); void e.offsetWidth; e.classList.add("nu"); } return; } if (!alMeu()) return; if (P.fel === "net") N.muta(i); else mut(i); }
  function mut(i) { if (!X.poate(P.m, i)) return; var c = rand(); P.m += i; save(); arat(i, c); }
  function arat(i, c) { T.pune(i, c, true); S.pune(c); bzz(8); if (X.stare(P.m).fin) gata(); else { vezi(); randul(); } }
  function gata(vechi) {
    var z = X.stare(P.m).fin, p = !z.w ? 2 : P.fel === "doi" ? z.w - 1 : z.w === P.eu ? 0 : 1; clearInterval(ceas);
    if (!vechi && P.fel !== "net") { scor()[p]++; D.partida = null; save(); } if (!vechi) set("xo_games", (get("xo_games", 0) || 0) + 1); vezi(vechi ? -1 : p); if (z.w) T.fin(z);
    spune(p === 2 ? L.draw : P.fel === "doi" ? f(L.wins, { n: z.w === 1 ? "X" : "O" }) : p ? (P.fel === "net" ? f(L.wins, { n: N.st().el }) : L.telW) : L.win, true); if (vechi) return;
    if (P.fel === "net" && window.PVORBE) PVORBE.pune($("vbW"), "xo", N.vorba);
    if (p === 2) S.remiza(); else if (p === 1 && P.fel !== "doi") S.pierd(); else { S.bine(); bzz([12, 50, 18]); var g = gen; setTimeout(function () { if (g === gen) confeti(z.w); }, 420); }
  }
  function inapoi() { if (!alMeu() || P.fel === "net") return; P.m = P.m.slice(0, P.fel === "doi" ? -1 : -2); S.tic(); start(P.fel); }
  function confeti(w) { if (RM) return; var r = Math.random, cu = w === 1 ? ["#f58ea0", "#ffc2cc", "#ffd9a8"] : ["#74b9ee", "#bfe0fa", "#c9bff5"], u = $("tb").clientWidth; for (var i = 0; i < 26; i++) { var c = document.createElement("i"), a = r() * 6.28, d = u * (.35 + r() * .35); c.className = "conf" + (i % 2 ? " r" : ""); c.style.cssText = "background:" + cu[i % 3] + ";--x1:" + Math.round(Math.cos(a) * d) + "px;--y1:" + Math.round(Math.sin(a) * d) + "px;--ro:" + Math.round(r() * 500 - 250) + "deg;--dl:" + (r() * .2).toFixed(2) + "s"; $("loc").appendChild(c); setTimeout(function (e) { e.remove(); }, 1900, c); } }

  // ---------- online ----------
  var CB = {
    start: function () { if (window.PVORBE) PVORBE.gata(); S.sosit(); start("net"); },
    vorba: function (i) { if (window.PVORBE && N.st()) PVORBE.vine(i, N.st().el, "xo"); },
    mutare: function (i, c) { if (!P || P.fel !== "net") return; P.m = N.st().m; arat(i, c); },
    vrea: function () { if (P && P.fel === "net" && !N.st().cer) { if ($("spune").dataset.r !== P.m + N.st().g) { $("spune").dataset.r = P.m + N.st().g; S.sosit(); spune(f(L.wants, { n: N.st().el })); } butoane(); } },
    legat: function (da, s) { if (!P || P.fel !== "net") return; if (da) { tRand = Date.now(); vezi(); if (!X.stare(P.m).fin) randul(); else spune(f(L.back, { n: N.st().el })); } else { if (legat !== false) vezi(); spune(f(L.lost, { s: s })); } legat = da; },
    gata: function (de) { var eraJoc = P && P.fel === "net" && jucam; clearInterval(ceas); gen++; if (eraJoc) { P = null; meniu(); arata("menu"); } mod("exMod", false); net("mesaj", de === "plin" ? L.full : de === "plecat" ? L.left : L.drop); }
  };
  var ntm = 0;
  function el(t, cls, txt) { var e = document.createElement(t); if (cls) e.className = cls; if (txt) e.textContent = txt; $("nF").appendChild(e); return e; }
  function bnet(t, cls, f) { var b = el("button", "big " + (cls || ""), t); b.type = "button"; b.addEventListener("click", function () { S.tic(); f(b); }); return b; }
  function inchide() { clearInterval(ntm); N.stopCauta(); N.iesi(); mod("netMod", false); }
  function asteapta() { el("div", "astept").innerHTML = semn(1) + semn(2); }
  // prietenii (shared/friends.js) pornesc duelul prin aceeași ușă ca la jocurile cu shared/live.js
  var nv = "", prv = null;   // fereastra de duel deschisă acum; provocarea către un prieten: { h: ce scrie, w: pe cine așteptăm, x: la „Anulează” }
  window.__live = {
    host: function (c, w, h, f0) { prv = { h: h, w: w, x: f0 }; camera(c, "h"); }, join: function (c, h) { prv = { h: h }; camera(c, "g"); },
    room: function () { prv = null; camera(N.cod(), "h"); }, stop: function () { prv = null; inchide(); }, code: N.cod, open: function () { net("acasa"); },
    busy: function () { return !!N.st() || ($("netMod").classList.contains("on") && /^(leg|caut|camera)$/.test(nv)); }
  };
  function net(ce, x) {
    nv = ce; if (ce === "acasa" || ce === "mesaj" || ce === "caut") prv = null;
    clearInterval(ntm); var fe = $("nF"); fe.innerHTML = ""; mod("netMod", true);
    if (ce === "acasa") {
      if (window.PFRIENDS) el("div", "dIg").innerHTML = PFRIENDS.icon(); el("h3", "", L.nT); if (window.PFRIENDS) el("div").innerHTML = PFRIENDS.how(); el("p", "err", x || ""); 
      bnet(L.find, "", cauta); bnet(window.PFRIENDS ? PFRIENDS.label() : L.room, "", function () { if (!window.PFRIENDS) return camera(N.cod(), "h"); inchide(); PFRIENDS.duel(); }); if (window.PFRIENDS) PFRIENDS.semn();
      var r = el("div", "cu"), c = document.createElement("input"), b = document.createElement("button"), go = function () { var v = c.value.toUpperCase().replace(/[^A-Z]/g, ""); if (!N.okCod(v)) { net("acasa", L.bad); $("nC").value = v; return; } S.tic(); camera(v, "g"); };
      c.id = "nC"; c.maxLength = 6; c.placeholder = L.cQ; c.autocomplete = "off"; c.setAttribute("autocapitalize", "characters"); c.setAttribute("aria-label", L.cQ); c.spellcheck = false; c.addEventListener("keydown", function (e) { if (e.key === "Enter") go(); }); b.type = "button"; b.className = "big neu"; b.textContent = L.enter; b.addEventListener("click", go); r.appendChild(c); r.appendChild(b);
      bnet(L.close, "ghost", inchide);
    } else if (prv && (ce === "leg" || ce === "camera")) {
      el("div").innerHTML = prv.h; asteapta(); if (prv.w) el("p", "", prv.w); bnet(L.cancel, "ghost", function () { var q = prv; prv = null; inchide(); if (q && q.x) q.x(); });
    } else if (ce === "leg") { el("h3", "", x || L.conn); asteapta(); bnet(L.cancel, "ghost", function () { inchide(); }); }
    else if (ce === "caut") { el("h3", "", L.seek); var t0 = Date.now(), p = el("p", "", L.seekP); asteapta(); var bt = null; ntm = setInterval(function () { if (Date.now() - t0 > 15e3 && !bt) { p.textContent = L.none; bt = bnet(L.bot, "", function () { inchide(); if (D.niv === 3) D.niv = 1; start("tel"); }); fe.insertBefore(bt, fe.lastChild.previousSibling); } }, 500); bnet(L.cancel, "ghost", function () { N.stopCauta(); net("acasa"); }); }
    else if (ce === "camera") {
      el("h3", "", L.rT); el("p", "", L.rP); var k = el("div", "cod"); k.setAttribute("aria-label", x.split("").join(" ")); x.split("").forEach(function (q) { var e = document.createElement("b"); e.textContent = q; k.appendChild(e); });
      asteapta(); bnet(L.send, "", function () { var u = new URL("index.html?live=" + x, location.href).href.replace("index.html", ""), t = f(L.inv, { k: x }); if (navigator.share && matchMedia("(pointer: coarse)").matches) return void navigator.share({ text: t, url: u }).catch(function () {}); try { navigator.clipboard.writeText(t + "\n" + u).then(function () { toast(L.copied); }, function () { toast(L.nocopy); }); } catch (e) { toast(L.nocopy); } }); bnet(L.cancel, "ghost", function () { N.iesi(); net("acasa"); });
    } else if (ce === "mesaj") { el("h3", "", x[0]); el("p", "", x[1]); bnet(L.nB, "", function () { net("acasa"); }); bnet(L.menu, "ghost", inchide); }
  }
  function camera(c, rol, vechi, gasit) {
    net("leg", vechi ? L.resume : gasit ? L.found : ""); var g = gen;
    N.intra(c, rol, numeMeu(), CB, vechi).then(function (ok) { if (gen !== g || !$("netMod").classList.contains("on") || (P && P.fel === "net")) return; if (!ok) { if (!N.st()) net("acasa", L.off); return; } if (vechi) return; if (rol === "h" && !gasit) return net("camera", c); if (!gasit) net("leg", f(L.look, { k: c })); ntm = setTimeout(function () { if (N.st() && !(P && P.fel === "net")) { N.iesi(); net("acasa", gasit ? L.gone : f(L.nob, { k: c })); } }, 15000); });
  }
  function numeMeu() { return String(get("lbName", "") || get("xo_nume", "") || "").slice(0, 14); }   // numele din profil; xo_nume a rămas de când îl cerea fereastra de duel
  function cauta() { net("caut"); N.cauta(numeMeu(), function (c, rol) { S.sosit(); camera(c, rol, null, true); }, function () { net("acasa", L.off); }); }
  function invitat() { var m = /[?&]live=([A-Za-z]{4})\b/.exec(location.search); if (!m) return; var c = m[1].toUpperCase(); try { var u = new URL(location.href); u.searchParams.delete("live"); history.replaceState(null, "", u.href); } catch (e) {} var pq = location.search, pg = /[?&]host=1/.test(pq) && /[?&]fw=([^&]+)/.exec(pq);
    if (N.okCod(c) && window.PFRIENDS && (pg || /[?&]jn=/.test(pq))) { try { history.replaceState(null, "", location.pathname); } catch (e) {} setTimeout(function () { var n = ""; if (pg) { try { n = N.nume(decodeURIComponent(pg[1])); } catch (e) {} PFRIENDS_HOST(c, n); } else PFRIENDS_JOIN(c); }, 300); return; }   // provocare pornită de pe altă pagină Pastelo
    if (N.okCod(c) && !N.st()) { net("acasa"); $("nC").value = c; } }

  // ---------- ecranele ----------
  function arata(e) { $("menu").classList.toggle("on", e === "menu"); jucam = e === "joc"; if (!jucam) { clearInterval(ceas); $("menu").scrollTop = 0; erou(); } }
  function mod(id, on) { $(id).classList.toggle("on", on); }
  function deschis() { return !!document.querySelector(".mod.on, .psMod.on, .accM.on"); }
  function acasa() { if (P && P.fel === "net" && N.st()) return mod("exMod", true); gen++; P = null; meniu(); arata("menu"); }
  function meniu() {
    [].forEach.call($("lvls").children, function (b, i) { b.classList.toggle("on", i === D.niv); b.setAttribute("aria-pressed", i === D.niv); }); var doi = D.niv === 3, v = D.partida, sc = D.sc[doi ? "doi" : "t" + D.niv];
    $("alege").hidden = doi; $("alege").innerHTML = [1, 2].map(function (s) { return '<button type="button" data-s="' + s + '" aria-pressed="' + (D.semn === s) + '">' + semn(s) + "<span></span></button>"; }).join(""); $("alege").children[0].lastChild.textContent = L.eu; $("alege").children[1].lastChild.textContent = L.el;
    $("cTt").textContent = doi ? L.dT : L.tT; $("cTp").textContent = sc && sc[0] + sc[1] + sc[2] ? f(doi ? L.sD : L.sT, { a: sc[0], b: sc[1], c: sc[2] }) : L.lvP[D.niv];
    $("cTgo").textContent = v && v.m && v.niv === D.niv && (doi || v.eu === D.semn) && X.valid(v.m) && !X.stare(v.m).fin ? L.cont : L.play;
  }
  var eT = null, eM = "", eP = 0; function erou() { if (RM) { eT = Tabla($("mini")); [0, 4, 8, 1, 3].forEach(function (i, k) { eT.pune(i, k < 3 ? 1 : 2); }); eT.fin({ w: 1, linii: [[0, 4, 8]] }); eT = null; return; } eT = Tabla($("mini")); eM = ""; eP = 0; }
  setInterval(function () { if (jucam || document.hidden || deschis() || !eT) return; if (X.stare(eM).fin) { if (++eP > 2) erou(); return; } var i = X.ai(eM, eM.length % 2 ? 0 : 1); eT.pune(i, eM.length % 2 + 1, true); eM += i; var z = X.stare(eM).fin; if (z && z.w) eT.fin(z); }, 950);
  function masura() { var l = $("loc"); $("tb").style.setProperty("--d", Math.max(170, Math.floor(Math.min(l.clientWidth, l.clientHeight, 540))) + "px"); }

  // ---------- butoane și texte ----------
  function on(id, g) { $(id).addEventListener("click", g); }
  $("h1t").textContent = L.name; $("mTitle").textContent = L.name; $("mSub").textContent = L.sub; $("cNt").textContent = L.nT; $("cNp").textContent = L.nP; $("cNgo").textContent = L.nB; $("mHelp").textContent = "? " + L.helpT; $("helpT").textContent = L.helpT; $("helpOk").textContent = L.ok; $("exT").textContent = L.ex[0]; $("exP").textContent = L.ex[1]; $("exN").textContent = L.ex[2]; $("exY").textContent = L.ex[3];
  $("mSet").setAttribute("aria-label", L.set); $("setBtn").setAttribute("aria-label", L.set); $("mBack").setAttribute("aria-label", L.all); $("home").setAttribute("aria-label", L.menu); $("helpBtn").setAttribute("aria-label", L.helpT);
  $("thN").innerHTML = '<svg viewBox="0 0 88 88"><rect x="9" y="14" width="32" height="60" rx="9" fill="#fff"/><rect x="47" y="14" width="32" height="60" rx="9" fill="#fff"/><g fill="#d9d0ee"><rect x="20" y="66" width="10" height="3" rx="1.5"/><rect x="58" y="66" width="10" height="3" rx="1.5"/></g><svg x="14" y="29" width="22" height="22" viewBox="0 0 100 100">' + semn(1) + '</svg><svg x="52" y="29" width="22" height="22" viewBox="0 0 100 100">' + semn(2) + "</svg></svg>";
  $("thT").innerHTML = '<svg viewBox="0 0 88 88"><path d="M34 12V76M54 12V76M12 34H76M12 54H76" stroke="#cdbff0" stroke-width="4" stroke-linecap="round"/>' + [[14, 14, 1], [36, 36, 1], [58, 14, 2], [14, 58, 2]].map(function (q) { return '<svg x="' + q[0] + '" y="' + q[1] + '" width="16" height="16" viewBox="0 0 100 100">' + semn(q[2]) + "</svg>"; }).join("") + "</svg>";
  L.lv.forEach(function (x, i) { var b = document.createElement("button"); b.type = "button"; b.textContent = x; b.onclick = function () { D.niv = i; S.tic(); save(); meniu(); }; $("lvls").appendChild(b); });
  [semn(1) + semn(2), '<svg viewBox="0 0 60 60"><path d="M10 10 50 50" stroke="var(--xf)" stroke-width="15" stroke-linecap="round"/>' + [2, 21, 40].map(function (v) { return '<svg x="' + (v + 1) + '" y="' + (v + 1) + '" width="17" height="17" viewBox="0 0 100 100">' + semn(1) + "</svg>"; }).join("") + "</svg>", '<svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.6 2M9.5 2.8h5"/></svg>', '<svg class="ic" viewBox="0 0 24 24"><path d="M4.5 9.5a11 11 0 0 1 15 0M7.5 13a6.6 6.6 0 0 1 9 0M10.500 16.300a2.400 2.400 0 0 1 3 0"/></svg>'].forEach(function (x, i) { var li = document.createElement("li"); li.innerHTML = '<span aria-hidden="true">' + x + "</span><div></div>"; li.lastChild.textContent = L.h[i]; $("helpL").appendChild(li); });
  on("cTgo", function () { S.tic(); start(D.niv === 3 ? "doi" : "tel"); }); on("cNgo", function () { S.tic(); net("acasa"); }); on("home", function (e) { e.preventDefault(); acasa(); }); on("exN", function () { mod("exMod", false); }); on("exY", function () { mod("exMod", false); N.iesi(); acasa(); });
  on("alege", function (e) { var b = e.target.closest("button"); if (b) { D.semn = +b.dataset.s; S.pune(D.semn); save(); meniu(); } }); on("helpBtn", function () { mod("helpMod", true); }); on("mHelp", function () { mod("helpMod", true); });
  $("exMod").addEventListener("click", function (e) { if (e.target === $("exMod")) mod("exMod", false); }); $("helpMod").addEventListener("click", function (e) { if (e.target === $("helpMod") || e.target.id === "helpOk") mod("helpMod", false); });
  $("tb").addEventListener("pointerdown", function (e) { var b = e.target.closest(".cs"); if (b) b.classList.add("ap"); }); ["pointerup", "pointercancel", "pointerleave"].forEach(function (t) { $("tb").addEventListener(t, function () { T && T.c.forEach(function (e) { e.classList.remove("ap"); }); }); });
  $("tb").addEventListener("click", function (e) { var b = e.target.closest(".cs"); if (b && !deschis()) apas(+b.dataset.i); });
  addEventListener("keydown", function (e) {
    if (e.key === "Escape") { ["exMod", "helpMod"].forEach(function (m) { mod(m, false); }); return; } if (!jucam || deschis() || !T) return; var a = { ArrowUp: -3, ArrowDown: 3, ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (a) { e.preventDefault(); var i = T.c.indexOf(document.activeElement); T.c[i < 0 ? 4 : (i + a + 9) % 9].focus(); }
  });
  addEventListener("resize", masura); if (window.ResizeObserver) new ResizeObserver(masura).observe($("loc")); addEventListener("pagehide", save);
  if (window.PSHOP) {
    PSHOP.init({ getLang: function () { return window.PL ? PL.base : "ro"; }, setLang: function (v) { if (window.PL && PL.set) PL.set(v); else { set("lang", v); location.reload(); } }, toast: toast, audio: true, onAudio: function (k) { if (k === "mus") SND.music(); else SND.levels(); }, onChange: function () {}, dots: ["setBtn", "mSet"], home: "../index.html", onMenu: acasa, inGame: function () { return jucam; }, onRestart: function () { start(P.fel, true); }, canRestart: function () { return !!(P && P.fel !== "net" && P.m && !X.stare(P.m).fin); } });
    $("setBtn").onclick = $("mSet").onclick = function () { PSHOP.openSettings(); };
  }
  meniu(); arata("menu"); var ve = N.vechi(); if (ve) camera(ve.c, ve.rol, ve); else invitat();
})();
