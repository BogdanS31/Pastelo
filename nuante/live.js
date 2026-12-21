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
  window.__liveGame = {
    game: "nuante", lobby: "pastelo-nuduel-lobby", room: "pastelo-nuduel-", rsKey: "pastelo_live_rs_nu", race: true, tx: TX,
    ready: function () { return !!(window.__nuApi && window.PDUELUI); },
    get ui() { return window.PDUELUI; },
    addButton: function (b) { var f = document.getElementById("mFree"); if (f) f.parentNode.insertBefore(b, f.nextSibling); },
    start: function (sd) { api().startDuel(sd); },
    lock: function (on) { api().lock(on); },
    state: function () {
      var g = G(); if (!g || api().mode() !== "duel") return null;
      return { score: g.done ? g.mov : correct(g), total: g.mov, solved: !!g.done, view: g.pos.join(",") };
    },
    stopGame: function () { api().stop(); },
    onGameScreen: function () { return !api().inMenu(); },
    resume: function (seed) { var g = G(); if (!(g && api().mode() === "duel" && g.duel === seed && !g.done && !api().inMenu())) api().startDuel(seed); api().lock(false); },
    onEnd: function (cb) { window.__nuDuelEnd = function () { var st = window.__liveGame.state(); cb(st ? st.score : 0, null); }; },
    home: function () { api().menu(); },
    fmtScore: function (n) { var g = G(); return (n || 0) + "/" + (g ? g.mov : "?"); },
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
