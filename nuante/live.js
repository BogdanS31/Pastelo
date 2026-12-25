/* Pastelo Nuanțe – adaptorul pentru Duel live (logica comună e în shared/live.js).
   Cursă: amândoi primesc aceeași grilă (mărime medie, fără „Vezi grila” și fără indicii). Câștigă cine o aranjează primul.
   Dacă trec 3 minute, câștigă cine are mai multe pătrățele la locul lor. Jos: timpul, adversarul, câte are la locul lor
   și grila lui în mic, în culorile voastre (aceeași grilă). */
(function () {
  function api() { return window.__nuApi; }
  function G() { return api() && api().G(); }
  function correct(g) { var n = 0; for (var c = 0; c < g.pos.length; c++) if (!g.fixed[c] && g.pos[c] === c) n++; return n; }
  var TX = {
    ro: { p: "Aceeași grilă pentru amândoi, în același timp. Câștigă cine o aranjează primul. Vezi în direct cât a rezolvat adversarul.", shTxt: "Hai la un duel live pe Pastelo Nuanțe! Codul camerei: {c}" },
    en: { p: "The same grid for both of you, at the same time. Whoever sorts it first wins. See your opponent's progress live.", shTxt: "Join me for a live duel on Pastelo Shades! Room code: {c}" },
    ru: { p: "Одна и та же сетка для обоих, одновременно. Побеждает тот, кто соберёт её первым. Прогресс соперника виден вживую.", shTxt: "Давай сыграем живую дуэль в Pastelo Оттенки! Код комнаты: {c}" },
    es: { p: "La misma cuadrícula para los dos, a la vez. Gana quien la ordene primero. Ves en directo el avance del rival.", shTxt: "¡Juguemos un duelo en vivo en Pastelo Tonos! Código: {c}" },
    pt: { p: "A mesma grade para os dois, ao mesmo tempo. Vence quem organizar primeiro. Veja ao vivo o progresso do rival.", shTxt: "Vamos jogar um duelo ao vivo no Pastelo Tons! Código: {c}" },
    fr: { p: "La même grille pour vous deux, en même temps. Le premier qui la range gagne. Tu vois en direct où en est l'adversaire.", shTxt: "Viens faire un duel en direct sur Pastelo Nuances ! Code : {c}" },
    de: { p: "Dasselbe Gitter für beide, gleichzeitig. Wer es zuerst ordnet, gewinnt. Du siehst den Fortschritt des Gegners live.", shTxt: "Lass uns ein Live-Duell in Pastelo Farbtöne spielen! Code: {c}" },
    it: { p: "La stessa griglia per tutti e due, nello stesso momento. Vince chi la ordina per primo. Vedi in diretta i progressi dell'avversario.", shTxt: "Facciamo un duello dal vivo su Pastelo Tonalità! Codice: {c}" }
  };
  // tema duelului: una dintre temele Pastelo (și cele din magazin), aleasă din sămânța camerei → aceeași pentru amândoi,
  // alta la fiecare duel nou și la revanșă. Doar grila o folosește; restul ecranului rămâne în tema fiecăruia.
  var THL = { ro: "Tema duelului", en: "Duel theme", ru: "Тема дуэли", es: "Tema del duelo", pt: "Tema do duelo", fr: "Thème du duel", de: "Duell-Thema", it: "Tema del duello" };
  var SAME = { ro: "aceeași pentru amândoi", en: "the same for both of you", ru: "одинаковая для обоих", es: "la misma para los dos", pt: "a mesma para os dois", fr: "la même pour vous deux", de: "für beide gleich", it: "la stessa per tutti e due" };
  function pickTheme(sd) {
    var T = (window.PSHOP && PSHOP.themes) || [], h = 0; sd = String(sd || "");
    for (var i = 0; i < sd.length; i++) h = (h * 31 + sd.charCodeAt(i)) >>> 0;
    var th = T.length ? T[h % T.length] : null;
    window.__duelPal = th ? th.colors : null;
    return th;
  }
  function themeName(th) {
    var P = window.PL, c = (P && P.code) || "ro";
    if (c === "ro" || c === "en") return th[c] || th.ro;
    var N = window.PI18N && PI18N.themes; return (th.id && N && N[th.id]) || th.en || th.ro;
  }
  function showTheme(th) {
    if (!th) return;
    var c = (window.PL && PL.code) || "ro", el = document.getElementById("nuDuelTh");
    if (!el) {
      el = document.createElement("div"); el.id = "nuDuelTh";
      el.style.cssText = "position:fixed;left:50%;top:max(14px,env(safe-area-inset-top));transform:translate(-50%,-140%);z-index:45;background:var(--card,#fff);color:var(--ink,#3d3550);border-radius:18px;padding:10px 16px;box-shadow:0 8px 24px rgba(40,30,55,.2);text-align:center;font-weight:800;transition:transform .45s cubic-bezier(.2,.9,.3,1.2);max-width:92vw";
      document.body.appendChild(el);
    }
    el.innerHTML = '<div style="font-size:12px;color:var(--mut,#8a8398)"></div><b style="display:block;font-size:18px;font-weight:900;margin:1px 0 6px"></b><div style="display:flex;gap:4px;justify-content:center"></div><div style="font-size:11px;color:var(--mut,#8a8398);margin-top:5px"></div>';
    el.children[0].textContent = THL[c] || THL.en; el.children[1].textContent = themeName(th); el.children[3].textContent = SAME[c] || SAME.en;
    th.colors.forEach(function (col) { var i = document.createElement("i"); i.style.cssText = "width:18px;height:18px;border-radius:6px;background:" + col; el.children[2].appendChild(i); });
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.style.transform = "translate(-50%,0)"; }); });
    clearTimeout(showTheme.h); showTheme.h = setTimeout(function () { el.style.transform = "translate(-50%,-140%)"; }, 4200);
  }
  var CARD = {
    ro: { h: "Duel live", p: "Aceeași grilă pentru amândoi. Câștigă cine o aranjează primul.", btn: "Intră în duel" },
    en: { h: "Live duel", p: "The same grid for both of you. Whoever sorts it first wins.", btn: "Start a duel" },
    ru: { h: "Живая дуэль", p: "Одна сетка на двоих. Побеждает тот, кто соберёт её первым.", btn: "Начать дуэль" },
    es: { h: "Duelo en vivo", p: "La misma cuadrícula para los dos. Gana quien la ordene primero.", btn: "Empezar un duelo" },
    pt: { h: "Duelo ao vivo", p: "A mesma grade para os dois. Vence quem organizar primeiro.", btn: "Começar um duelo" },
    fr: { h: "Duel en direct", p: "La même grille pour vous deux. Le premier qui la range gagne.", btn: "Lancer un duel" },
    de: { h: "Live-Duell", p: "Dasselbe Gitter für beide. Wer es zuerst ordnet, gewinnt.", btn: "Duell starten" },
    it: { h: "Duello dal vivo", p: "La stessa griglia per tutti e due. Vince chi la ordina per primo.", btn: "Inizia un duello" }
  };
  window.__liveGame = {
    game: "nuante", lobby: "pastelo-nuduel-lobby", room: "pastelo-nuduel-", rsKey: "pastelo_live_rs_nu", race: true, tx: TX,
    ready: function () { return !!(window.__nuApi && window.PDUELUI); },
    // experiența în Nuanțe: treapta de dificultate atinsă + grile rezolvate
    skill: function () { var k = null, g = 0; try { k = JSON.parse(localStorage.getItem("pst_nu_skill") || "null"); g = +JSON.parse(localStorage.getItem("pst_nu_games") || "0") || 0; } catch (e) {} return Math.round(((k && k.x) || 0) * 90) + Math.min(300, g * 3); },
    get ui() { return window.PDUELUI; },
    // în meniul Nuanțe: un card propriu, ca „Provocarea zilei” și „Joc liber”, în culorile temei
    addButton: function (b) {
      var f = document.getElementById("mFree"); if (!f) return;
      var c = (window.PL && PL.code) || "ro", t = CARD[c] || CARD.en;
      if (!document.getElementById("mLiveCss")) {
        var st = document.createElement("style"); st.id = "mLiveCss";
        st.textContent =
          "#mLive .badge{background:linear-gradient(90deg,var(--p0),var(--p2));color:#3d3550}" +
          "#mLive .lvs{display:flex;align-items:center;justify-content:center;gap:14px;margin:2px 0 14px}" +
          "#mLive .lvs .g{display:grid;grid-template-columns:repeat(3,14px);gap:3px;padding:6px;border-radius:12px;background:var(--bg)}" +
          "#mLive .lvs .g i{width:14px;height:14px;border-radius:4px}" +
          "#mLive .lvs .g.b i{animation:lvShuf 3.2s ease-in-out infinite}" +
          "@keyframes lvShuf{0%,60%,100%{transform:none}70%{transform:translateY(-3px)}}" +
          "#mLive .lvs b{font-weight:900;color:var(--mut);font-size:15px}" +
          "#mLive #bLive{margin:0;width:100%;background:linear-gradient(100deg,var(--p0),var(--p1),var(--p2),var(--p3),var(--p4),var(--p5),var(--p0))!important;background-size:240% 100%!important;color:#3d3550;animation:lvFlow 7s linear infinite;box-shadow:0 4px 0 rgba(61,53,80,.12)}" +
          "#mLive #bLive .duelIc{width:22px;height:22px}#mLive #bLive small{font-weight:800;opacity:.85}" +
          "@keyframes lvFlow{to{background-position:240% 0}}@media (prefers-reduced-motion:reduce){#mLive #bLive,#mLive .lvs .g.b i{animation:none}}";
        document.head.appendChild(st);
      }
      var card = document.createElement("div"); card.className = "card mCard"; card.id = "mLive";
      card.innerHTML = '<span class="badge">1 vs 1</span><h3></h3><p></p><div class="lvs"><div class="g a"></div><b>vs</b><div class="g b"></div></div>';
      card.querySelector("h3").textContent = t.h; card.querySelector("p").textContent = t.p;
      // două grile mici: a ta, în ordine; a adversarului, care se mai amestecă (culorile temei)
      var A = ["--p0", "--p1", "--p2", "--p3", "--p4", "--p5"], ga = card.querySelector(".g.a"), gb = card.querySelector(".g.b"), mix = [3, 0, 5, 1, 4, 2];
      for (var i = 0; i < 6; i++) { var x = document.createElement("i"); x.style.background = "var(" + A[i] + ")"; ga.appendChild(x); var y = document.createElement("i"); y.style.background = "var(" + A[mix[i]] + ")"; y.style.animationDelay = (i * 0.12) + "s"; gb.appendChild(y); }
      b.querySelector(".lt span").textContent = t.btn;
      card.appendChild(b);
      f.parentNode.insertBefore(card, f.nextSibling);
    },
    start: function (sd) { var th = pickTheme(sd); api().startDuel(sd); showTheme(th); },
    lock: function (on) { api().lock(on); },
    state: function () {
      var g = G(); if (!g || api().mode() !== "duel") return null;
      return { score: g.done ? g.mov : correct(g), total: g.mov, solved: !!g.done, view: g.pos.join(",") };
    },
    stopGame: function () { api().stop(); },
    onGameScreen: function () { return !api().inMenu(); },
    resume: function (seed) { pickTheme(seed); var g = G(); if (!(g && api().mode() === "duel" && g.duel === seed && !g.done && !api().inMenu())) api().startDuel(seed); api().lock(false); },
    onEnd: function (cb) { window.__nuDuelEnd = function () { var st = window.__liveGame.state(); cb(st ? st.score : 0, null); }; },
    home: function () { api().menu(); },
    fmtScore: function (n) { var g = G(); return (+n || 0) + "/" + (g ? g.mov : "?"); },
    // grila adversarului în mic: aceeași grilă, deci o colorăm cu culorile noastre după pozițiile primite
    miniInit: function (mb) { mb.innerHTML = ""; },
    drawMini: function (mb, view) {
      var g = G(); if (!g) return;
      if (mb.childNodes.length !== g.pos.length) {
        mb.innerHTML = ""; mb.style.gridTemplateColumns = "repeat(" + g.W + "," + Math.max(4, Math.min(7, Math.floor(44 / g.H))) + "px)";
        for (var i = 0; i < g.pos.length; i++) { var c = document.createElement("i"); var sz = Math.max(4, Math.min(7, Math.floor(44 / g.H))) + "px"; c.style.width = c.style.height = sz; mb.appendChild(c); }
      }
      var pos = view ? view.split(",").map(Number) : null, cells = mb.childNodes;
      for (var k = 0; k < cells.length; k++) {
        var p = pos && pos.length === cells.length ? pos[k] : k;
        cells[k].style.background = pos ? g.cols[p] : "var(--cell,#efe9f5)";
        cells[k].style.opacity = pos && p === k ? "1" : ".55";
      }
    },
    // răsturnare: ai fost în urmă cu cel puțin o treime din pătrățelele de mutat
    comeback: function () { var g = G(); return g ? Math.ceil(g.mov / 3) : 8; },
    // Botul Pastelo: rezolvă grila în 70–160 s, cu viteză neregulată
    botInit: function (S) { S.btarget = 70 + Math.random() * 90; S.bt0 = 0; },
    bot: function (S, DUR, now) {
      var g = G(); if (!g) return;
      S.bnext = now + 1200 + Math.random() * 2200;
      if (!S.bt0) S.bt0 = now;
      var fr = Math.min(1, (now - S.bt0) / 1000 / S.btarget), n = Math.min(g.mov, Math.round(g.mov * Math.pow(fr, 0.85) * (0.92 + Math.random() * 0.08)));
      if (fr >= 1) { n = g.mov; S.botDone = true; }
      S.oppS = Math.max(S.oppS || 0, n);
      var pos = g.start.slice(), mov = []; for (var c = 0; c < pos.length; c++) if (!g.fixed[c]) mov.push(c);
      for (var i = 0; i < S.oppS && i < mov.length; i++) pos[mov[i]] = mov[i];
      S.oppG = pos.join(",");
    }
  };
})();
