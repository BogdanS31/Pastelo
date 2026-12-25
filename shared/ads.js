/* Pastelo – o singură funcție de reclamă cu recompensă pentru toate jocurile (Google AdSense, H5 Games Ads).
   PADS.reward(nume, { demo: fn, done: fn, cancel: fn })
     demo   – reclama de probă (5 secunde), doar când CFG.on = false și CFG.demo = true
     done   – jucătorul a văzut reclama până la capăt (sau nu era nicio reclamă și primește cadoul zilei)
     cancel – a închis reclama mai devreme ori nu există reclamă și cadoul zilei e luat
   ACUM (din v276) nu există nicio reclamă în joc: nici reală, nici de probă (CFG.on = CFG.demo = false). PADS.offer() = false, deci butoanele nu mai
   propun reclame, a doua șansă („continua”) e gratuită, iar indiciile și rotirile în plus se câștigă la „Misiunile de azi” (shared/daily.js).
   PORNIRE, doar după: site aprobat + cererea H5 aprobată + mesajul de acord publicat în AdSense + confidențialitatea nouă + CSP lărgit (vezi NOTE.md):
     CFG.on = true. Fără anunțuri automate. Cât e false, nu se încarcă nimic de la Google. */
(function () {
  var CFG = { on: false, demo: false, client: "ca-pub-8649013647883429", perDay: 8, wait: 8000 };
  var TX = {
    ro: ["Nu e nicio reclamă acum. Primești recompensa cadou!", "Nu e nicio reclamă acum. Încearcă mai târziu.", "Ai văzut toate reclamele de azi. Revino mâine.", "Reclama a fost închisă prea devreme.", "Se încarcă reclama…"],
    en: ["No ad right now. The reward is on us!", "No ad right now. Try again later.", "You've watched all of today's ads. Come back tomorrow.", "The ad was closed too early.", "Loading the ad…"],
    ru: ["Сейчас рекламы нет. Награда в подарок!", "Сейчас рекламы нет. Попробуйте позже.", "На сегодня реклама закончилась. Возвращайтесь завтра.", "Реклама закрыта слишком рано.", "Загружаем рекламу…"],
    es: ["Ahora no hay anuncios. ¡Te regalamos la recompensa!", "Ahora no hay anuncios. Inténtalo más tarde.", "Ya has visto todos los anuncios de hoy. Vuelve mañana.", "Has cerrado el anuncio demasiado pronto.", "Cargando el anuncio…"],
    pt: ["Não há anúncio agora. A recompensa é um presente!", "Não há anúncio agora. Tente mais tarde.", "Você já viu todos os anúncios de hoje. Volte amanhã.", "O anúncio foi fechado cedo demais.", "Carregando o anúncio…"],
    fr: ["Pas de publicité pour l'instant. La récompense est offerte !", "Pas de publicité pour l'instant. Réessaie plus tard.", "Tu as vu toutes les publicités du jour. Reviens demain.", "La publicité a été fermée trop tôt.", "Chargement de la publicité…"],
    de: ["Gerade keine Werbung. Die Belohnung schenken wir dir!", "Gerade keine Werbung. Versuch es später noch einmal.", "Du hast heute alle Anzeigen gesehen. Komm morgen wieder.", "Die Anzeige wurde zu früh geschlossen.", "Werbung wird geladen…"],
    it: ["Nessun annuncio al momento. La ricompensa è in regalo!", "Nessun annuncio al momento. Riprova più tardi.", "Hai visto tutti gli annunci di oggi. Torna domani.", "L'annuncio è stato chiuso troppo presto.", "Caricamento dell'annuncio…"]
  };
  // fără reclame: ce spunem când s-a terminat ajutorul. [se câștigă la misiuni, doar atât pe partidă]
  var OUT = {
    ro: ["Nu mai ai. Câștigi altele la „Misiunile de azi”, în meniul jocului.", "Le-ai folosit pe toate în partida asta."],
    en: ["None left. Earn more with “Today's missions” in the game menu.", "You've used them all in this game."],
    ru: ["Больше нет. Новые можно получить в «Заданиях на сегодня» в меню игры.", "В этой игре вы использовали все."],
    es: ["No te quedan. Consigue más en «Misiones de hoy», en el menú del juego.", "Ya los has usado todos en esta partida."],
    pt: ["Acabaram. Ganhe mais em “Missões de hoje”, no menu do jogo.", "Você já usou todos nesta partida."],
    fr: ["Il n'y en a plus. Gagnes-en dans « Missions du jour », dans le menu du jeu.", "Tu as tout utilisé dans cette partie."],
    de: ["Keine mehr da. Neue gibt es bei „Heutige Missionen“ im Spielmenü.", "Du hast in diesem Spiel alle benutzt."],
    it: ["Non ne hai più. Ne ottieni altri con «Missioni di oggi», nel menu del gioco.", "In questa partita li hai usati tutti."]
  };
  function tx(i) { return (TX[(window.PL && PL.code) || "en"] || TX.en)[i]; }
  function day() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function st() { var s = null; try { s = JSON.parse(localStorage.getItem("pastelo_ads")); } catch (e) {} return s && s.d === day() ? s : { d: day(), n: 0, g: 0 }; }
  function put(s) { try { localStorage.setItem("pastelo_ads", JSON.stringify(s)); } catch (e) {} }
  function plus() { try { return localStorage.getItem("pst_plus") === "true"; } catch (e) { return false; } }
  function toast(s) { var t = document.getElementById("toast"); if (!t) return; t.textContent = s; t.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(function () { t.classList.remove("on"); }, 2600); }

  // sunetul se oprește cât ține reclama, orice motor audio ar folosi jocul
  var ctxs = [], quiet = [];
  if (CFG.on) ["AudioContext", "webkitAudioContext"].forEach(function (k) {
    var N = window[k]; if (!N) return;
    window[k] = class extends N { constructor(o) { super(o); ctxs.push(this); } };
  });
  function pause(on) {
    if (on) { quiet = ctxs.filter(function (c) { return c.state === "running"; }); quiet.forEach(function (c) { c.suspend(); }); }
    else { quiet.forEach(function (c) { c.resume(); }); quiet = []; }
    if (document.body) document.body.classList.toggle("adOn", on);   // Nuanțe oprește cronometrul cât e pusă clasa
  }

  var ready = false, busy = false;
  function load() {
    window.adsbygoogle = window.adsbygoogle || [];
    window.adBreak = window.adConfig = function (o) { window.adsbygoogle.push(o); };
    var s = document.createElement("script"); s.async = true; s.crossOrigin = "anonymous";
    s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + CFG.client;
    s.setAttribute("data-ad-client", CFG.client); s.setAttribute("data-ad-frequency-hint", "30s");
    document.head.appendChild(s);
    window.adConfig({ preloadAdBreaks: "on", sound: "on", onReady: function () { ready = true; } });
  }
  if (CFG.on && !plus()) load();

  function reward(name, o) {
    if (!CFG.on) {
      if (CFG.demo) return o.demo(); if (name === "continua") return o.done();   // a doua șansă, o dată pe partidă, e gratuită cât timp nu avem reclame
      toast((OUT[(window.PL && PL.code) || "ro"] || OUT.en)[name === "priviri" || name === "amestecare" ? 1 : 0]); return;
    }
    if (busy) return;
    var s = st(), end = false, shown = false, h = null;
    function fin(ok, msg) { if (end) return; end = true; busy = false; clearTimeout(h); if (msg) toast(msg); (ok ? o.done : o.cancel || function () {})(); }
    // rețeaua n-are reclamă (sau e blocată): o dată pe zi dăm recompensa cadou
    function none() { var q = st(); if (!q.g) { q.g = 1; put(q); fin(true, tx(0)); } else fin(false, tx(1)); }
    if (s.n >= CFG.perDay) return fin(false, tx(2));
    busy = true;
    if (typeof window.adBreak !== "function") return none();
    if (!ready) toast(tx(4));
    h = setTimeout(function () { if (!shown) none(); }, CFG.wait);
    window.adBreak({
      type: "reward", name: name,
      // jucătorul a apăsat deja pe butonul „vezi o reclamă”, deci reclama pornește direct
      beforeReward: function (show) { if (end) return; shown = true; clearTimeout(h); show(); },
      beforeAd: function () { pause(true); }, afterAd: function () { pause(false); },
      adViewed: function () { var q = st(); q.n++; put(q); fin(true); },
      adDismissed: function () { fin(false, tx(3)); },
      adBreakDone: function (i) { if (!shown && !end) none(); else if (shown && !end) fin(!!i && i.breakStatus === "viewed"); }
    });
  }
  window.PADS = { reward: reward, on: function () { return CFG.on; }, offer: function () { return CFG.on || CFG.demo; } };
})();
