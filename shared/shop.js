/* Pastelo – setări, teme și magazin comune pentru jocurile noi (Cuvinte).
   Folosește aceleași chei ca Blocuri, deci cumpărările sunt comune pe tot site-ul:
   pst_theme (indexul temei), pst_themes (temele cumpărate), pst_plus, pst_noads,
   pst_life (linii șterse în Blocuri, deblochează temele gratuite), pst_fig / pst_figs.
   Lista temelor e aceeași, în aceeași ordine, ca în Blocuri.
   Plata e doar demonstrativă. */
(function () {
  function get(k, d) { try { var v = localStorage.getItem("pst_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem("pst_" + k, JSON.stringify(v)); } catch (e) {} }
  function $(id) { return document.getElementById(id); }

  // ok / near = culorile literelor din Cuvinte: aceleași în toate temele, ca să nu se schimbe înțelesul lor.
  // La locul ei = lavandă, pătrat; în alt loc = piersică, rotund (forma ajută și dacă nu se văd bine culorile)
  var THEMES = [
    { ro: "Ocean", en: "Ocean", unlock: 0, colors: ["#7ec8e3","#9de5c8","#c3d9ff","#5fa8d3","#a6a1e8","#e0f0a8"], ok: "#b9aef5", near: "#ffc9a6" },
    { ro: "Mentă", en: "Mint", unlock: 15, colors: ["#9fe0c4","#c9ec9a","#f1e88f","#7fd3d3","#f5b7c3","#b9c9f2"], ok: "#b9aef5", near: "#ffc9a6" },
    { ro: "Apus", en: "Sunset", unlock: 40, colors: ["#ff9aa2","#ffc285","#ffe58a","#f4a6d0","#d6a3ee","#ff8f6b"], ok: "#b9aef5", near: "#ffc9a6" },
    { ro: "Pastel", en: "Pastel", unlock: 90, colors: ["#f6a9bd","#ffd3a3","#f3e99a","#a9e5cc","#a3d4f0","#cbb5f2"], ok: "#b9aef5", near: "#ffc9a6" },
    { ro: "Lavandă", en: "Lavender", unlock: 180, colors: ["#c9b1f2","#e6b8f0","#f5b5d6","#b3bff5","#d9d2ff","#a8e0f0"], ok: "#b9aef5", near: "#ffc9a6" },
    { id: "retro", prem: 1, ro: "Retro", en: "Retro", colors: ["#e8b86d","#d98b6c","#a7c4a0","#7fb3b1","#c9a3c4","#f2d6a2"], ok: "#b9aef5", near: "#ffc9a6" },
    { id: "classic", prem: 1, ro: "Clasic", en: "Classic", colors: ["#f4a3a3","#f8c99a","#f7e59a","#a8dba8","#9cc9ef","#c3a8e6"], ok: "#b9aef5", near: "#ffc9a6" },
    { id: "sakura", prem: 1, ro: "Sakura", en: "Sakura", colors: ["#f4a7bf","#f9d27e","#e58fae","#a9d3a3","#f6c1a3","#c8aee6"], ok: "#b9aef5", near: "#ffc9a6" },
    { id: "autumn", prem: 1, ro: "Toamnă", en: "Autumn", colors: ["#e9a46f","#f2c879","#c98f6a","#b5c98e","#e7b3a0","#d4a5a5"], ok: "#b9aef5", near: "#ffc9a6" },
    { id: "winter", prem: 1, ro: "Iarnă", en: "Winter", colors: ["#8ec9ee","#b8e3e0","#c9c0f0","#7fb0dd","#e8b8d8","#a8d8f0"], ok: "#b9aef5", near: "#ffc9a6" },
    { id: "candy", prem: 1, ro: "Bomboane", en: "Candy", colors: ["#ff9ecf","#ffd36e","#8fe3d1","#b69cff","#ff9f8a","#9ad8ff"], ok: "#b9aef5", near: "#ffc9a6" },
    { id: "arcade", prem: 1, ro: "Arcade", en: "Arcade", colors: ["#7ee0f0","#f59fe0","#fff08a","#9af0a6","#b39cf5","#ff9f9f"], ok: "#b9aef5", near: "#ffc9a6" },
    { id: "garden", prem: 1, ro: "Grădină", en: "Garden", colors: ["#a8d8a0","#f5c6d6","#f8e29a","#9cc7a4","#d6b8e8","#c4e3b0"], ok: "#b9aef5", near: "#ffc9a6" }
  ];
  // „Culorile tale” (shared/mytheme.js): mereu ultima
  if (window.PMINE) THEMES.push({ id: "mine", prem: 1, ro: PMINE.name(), en: PMINE.name(), colors: PMINE.colors(), ok: "#b9aef5", near: "#ffc9a6" });

  var TX = {
    ro: { set: "Setări", lang: "Limbă", look: "Aspect", auto: "Automat", light: "Luminos", dark: "Întunecat", colors: "Temă culori", fig: "Figurină",
          vib: "Vibrații", sfx: "Sunete", mus: "Muzică", vol: "Volum", home: "Meniul jocului", restart: "Reîncepe", noads: "Fără reclame", close: "Închide", apply: "Aplică", applied: "Aplicată ✓",
          thT: "Teme", thP: "Alege culorile cu care joci. Unele se deblochează jucând, restul vin cu Pastelo Plus.",
          mine: "Temele tale", lockS: "Se deblochează jucând Blocuri (linii șterse)", more: "Cu Pastelo Plus",
          unlock: "Se deblochează la {u} linii șterse în Blocuri ({l}/{u})", plusAll: "Toate temele cu Pastelo Plus · 4,99 €", plusOn: "Pastelo Plus activ ✓",
          bonus: "Bonus: figurina ", bought: "Cumpărat ✓",
          fT: "Figurine", fP: "Accesorii pentru jeleul tău, pe tot site-ul. Vin cu Pastelo Plus, iar câteva se câștigă doar în Duel 1v1.",
          fMine: "Figurinele tale", fBuy: "De cumpărat", fTheme: "Vin cu temele", fDuel: "Doar din Duel 1v1", withT: "Cu tema ", choose: "Alege", chosen: "Aleasă ✓",
          shT: "Fără reclame", demo: "Variantă de probă: aici se va conecta plata reală din magazin.",
          o1T: "Fără reclame", o1P: "Nicio reclamă între partide și nicio întrerupere, pe tot site-ul. Reclamele pentru rotiri rămân opționale, doar dacă le alegi tu.",
          o2T: "Pastelo Plus", o2Tag: "Cea mai bună", o2P: "Tot ce e la „Fără reclame”, plus: toate temele deblocate, inclusiv cele 8 teme noi (Retro, Clasic, Sakura și altele), toate cele 14 figurine, +2 rotiri la începutul fiecărei partide de Blocuri (nu în Provocarea zilei) și insigna Plus pe profil.",
          buy: "Cumpără", on: "Activat ✓", inc: "Inclus ✓" },
    en: { set: "Settings", lang: "Language", look: "Appearance", auto: "Auto", light: "Light", dark: "Dark", colors: "Color theme", fig: "Figurine",
          vib: "Vibration", sfx: "Sounds", mus: "Music", vol: "Volume", home: "Game menu", restart: "Restart", noads: "No ads", close: "Close", apply: "Apply", applied: "Applied ✓",
          thT: "Themes", thP: "Pick the colors you play with. Some unlock as you play, the rest come with Pastelo Plus.",
          mine: "Your themes", lockS: "Unlock by playing Blocks (lines cleared)", more: "With Pastelo Plus",
          unlock: "Unlocks at {u} lines cleared in Blocks ({l}/{u})", plusAll: "All themes with Pastelo Plus · 4,99 €", plusOn: "Pastelo Plus active ✓",
          bonus: "Bonus figurine: ", bought: "Bought ✓",
          fT: "Figurines", fP: "Accessories for your jelly, across the site. They come with Pastelo Plus, and a few can only be won in Live duel.",
          fMine: "Your figurines", fBuy: "For sale", fTheme: "Come with themes", fDuel: "Live duel only", withT: "With the theme ", choose: "Pick", chosen: "Picked ✓",
          shT: "No ads", demo: "Demo: real store payment will be connected here.",
          o1T: "No ads", o1P: "No ads between games and no interruptions, across the whole site. Ads for rotations stay optional, only if you choose them.",
          o2T: "Pastelo Plus", o2Tag: "Best value", o2P: "Everything in “No ads”, plus: all themes unlocked, including the 8 new ones (Retro, Classic, Sakura and more), all 14 figurines, +2 rotations at the start of every Blocks game (not in the Daily challenge) and the Plus badge on your profile.",
          buy: "Buy", on: "Active ✓", inc: "Included ✓" }
  };

  // fereastra de teme în celelalte limbi (pagina principală, Nuanțe); restul vine din shared/i18n
  var TR = {
    ru: {"colors": "Тема цветов", "close": "Закрыть", "apply": "Применить", "applied": "Применена ✓", "thT": "Темы", "thP": "Выберите цвета для игры. Некоторые открываются в игре, остальные — с Pastelo Plus.", "mine": "Ваши темы", "lockS": "Открываются в игре «Блоки» (убранные линии)", "more": "С Pastelo Plus", "unlock": "Откроется после {u} убранных линий в «Блоках» ({l}/{u})", "plusAll": "Все темы с Pastelo Plus · 4,99 €", "plusOn": "Pastelo Plus активен ✓", "bonus": "Бонусная фигурка: ", "shT": "Без рекламы", "demo": "Пробная версия: здесь будет подключена настоящая оплата."},
    es: {"colors": "Tema de color", "close": "Cerrar", "apply": "Aplicar", "applied": "Aplicado ✓", "thT": "Temas", "thP": "Elige los colores con los que juegas. Algunos se desbloquean jugando; el resto viene con Pastelo Plus.", "mine": "Tus temas", "lockS": "Se desbloquean jugando a Bloques (líneas borradas)", "more": "Con Pastelo Plus", "unlock": "Se desbloquea con {u} líneas borradas en Bloques ({l}/{u})", "plusAll": "Todos los temas con Pastelo Plus · 4,99 €", "plusOn": "Pastelo Plus activo ✓", "bonus": "Figura de regalo: ", "shT": "Sin anuncios", "demo": "Versión de prueba: aquí se conectará el pago real."},
    pt: {"colors": "Tema de cores", "close": "Fechar", "apply": "Aplicar", "applied": "Aplicado ✓", "thT": "Temas", "thP": "Escolha as cores com que você joga. Alguns são desbloqueados jogando; os outros vêm com o Pastelo Plus.", "mine": "Seus temas", "lockS": "Desbloqueie jogando Blocos (linhas limpas)", "more": "Com o Pastelo Plus", "unlock": "Desbloqueia com {u} linhas limpas em Blocos ({l}/{u})", "plusAll": "Todos os temas com Pastelo Plus · 4,99 €", "plusOn": "Pastelo Plus ativo ✓", "bonus": "Figura de bônus: ", "shT": "Sem anúncios", "demo": "Versão de teste: o pagamento real será conectado aqui."},
    fr: {"colors": "Thème de couleurs", "close": "Fermer", "apply": "Appliquer", "applied": "Appliqué ✓", "thT": "Thèmes", "thP": "Choisis les couleurs avec lesquelles tu joues. Certains se débloquent en jouant, les autres viennent avec Pastelo Plus.", "mine": "Tes thèmes", "lockS": "À débloquer en jouant à Blocs (lignes effacées)", "more": "Avec Pastelo Plus", "unlock": "Se débloque à {u} lignes effacées dans Blocs ({l}/{u})", "plusAll": "Tous les thèmes avec Pastelo Plus · 4,99 €", "plusOn": "Pastelo Plus actif ✓", "bonus": "Figurine offerte : ", "shT": "Sans publicité", "demo": "Version d'essai : le vrai paiement sera connecté ici."},
    de: {"colors": "Farbthema", "close": "Schließen", "apply": "Anwenden", "applied": "Aktiv ✓", "thT": "Themen", "thP": "Wähle die Farben, mit denen du spielst. Einige schaltest du beim Spielen frei, die anderen gibt es mit Pastelo Plus.", "mine": "Deine Themen", "lockS": "Freischalten durch Spielen von Blöcke (gelöschte Reihen)", "more": "Mit Pastelo Plus", "unlock": "Wird bei {u} gelöschten Reihen in Blöcke freigeschaltet ({l}/{u})", "plusAll": "Alle Themen mit Pastelo Plus · 4,99 €", "plusOn": "Pastelo Plus aktiv ✓", "bonus": "Bonusfigur: ", "shT": "Ohne Werbung", "demo": "Testversion: Hier wird die echte Zahlung angebunden."},
    it: {"colors": "Tema colori", "close": "Chiudi", "apply": "Applica", "applied": "Applicato ✓", "thT": "Temi", "thP": "Scegli i colori con cui giochi. Alcuni si sbloccano giocando, gli altri arrivano con Pastelo Plus.", "mine": "I tuoi temi", "lockS": "Si sbloccano giocando a Blocchi (linee eliminate)", "more": "Con Pastelo Plus", "unlock": "Si sblocca con {u} linee eliminate in Blocchi ({l}/{u})", "plusAll": "Tutti i temi con Pastelo Plus · 4,99 €", "plusOn": "Pastelo Plus attivo ✓", "bonus": "Figurina in regalo: ", "shT": "Senza pubblicità", "demo": "Versione di prova: qui verrà collegato il pagamento reale."}
  };

  // restul ferestrei de setări și al magazinului (Cuvinte, Nuanțe)
  var KEYS = ["set", "lang", "look", "auto", "light", "dark", "fig", "vib", "sfx", "mus", "vol", "home", "restart", "noads", "fT", "fP", "fMine", "fBuy", "fTheme", "withT", "choose", "chosen"], MORE = {"ru": ["Настройки", "Язык", "Оформление", "Авто", "Светлое", "Тёмное", "Фигурка", "Вибрация", "Звуки", "Музыка", "Громкость", "Меню игры", "Заново", "Без рекламы", "Фигурки", "Аксессуары для вашего желе на всём сайте. Они входят в Pastelo Plus, а несколько можно выиграть только в живой дуэли.", "Ваши фигурки", "Можно купить", "Вместе с темами", "С темой ", "Выбрать", "Выбрана ✓"],
    "es": ["Ajustes", "Idioma", "Apariencia", "Auto", "Claro", "Oscuro", "Figura", "Vibración", "Sonidos", "Música", "Volumen", "Menú del juego", "Reiniciar", "Sin anuncios", "Figuras", "Accesorios para tu gelatina en todo el sitio. Vienen con Pastelo Plus, y algunos solo se ganan en el duelo en vivo.", "Tus figuras", "A la venta", "Vienen con los temas", "Con el tema ", "Elegir", "Elegida ✓"],
    "pt": ["Configurações", "Idioma", "Aparência", "Auto", "Claro", "Escuro", "Figura", "Vibração", "Sons", "Música", "Volume", "Menu do jogo", "Recomeçar", "Sem anúncios", "Figuras", "Acessórios para sua gelatina em todo o site. Vêm com o Pastelo Plus, e alguns só podem ser ganhos no duelo ao vivo.", "Suas figuras", "À venda", "Vêm com os temas", "Com o tema ", "Escolher", "Escolhida ✓"],
    "fr": ["Réglages", "Langue", "Apparence", "Auto", "Clair", "Sombre", "Figurine", "Vibrations", "Sons", "Musique", "Volume", "Menu du jeu", "Recommencer", "Sans publicité", "Figurines", "Des accessoires pour ta gelée sur tout le site. Ils viennent avec Pastelo Plus, et quelques-uns se gagnent seulement en duel en direct.", "Tes figurines", "À acheter", "Fournies avec les thèmes", "Avec le thème ", "Choisir", "Choisie ✓"],
    "de": ["Einstellungen", "Sprache", "Darstellung", "Auto", "Hell", "Dunkel", "Figur", "Vibration", "Töne", "Musik", "Lautstärke", "Spielmenü", "Neu starten", "Ohne Werbung", "Figuren", "Zubehör für dein Gelee auf der ganzen Seite. Es kommt mit Pastelo Plus, und einige Stücke gewinnst du nur im Live-Duell.", "Deine Figuren", "Zu kaufen", "Kommen mit Themen", "Mit dem Thema ", "Wählen", "Gewählt ✓"],
    "it": ["Impostazioni", "Lingua", "Aspetto", "Auto", "Chiaro", "Scuro", "Figurina", "Vibrazione", "Suoni", "Musica", "Volume", "Menu del gioco", "Ricomincia", "Senza pubblicità", "Figurine", "Accessori per la tua gelatina in tutto il sito. Arrivano con Pastelo Plus, e alcuni si vincono solo nel duello dal vivo.", "Le tue figurine", "In vendita", "Insieme ai temi", "Con il tema ", "Scegli", "Scelta ✓"]};
  Object.keys(MORE).forEach(function (l) { KEYS.forEach(function (k, i) { TR[l][k] = MORE[l][i]; }); });

  var opt = {};
  function L() { return opt.getLang ? opt.getLang() : window.PL ? PL.base : (get("lang", "ro") === "en" ? "en" : "ro"); }
  function lc() { var c = window.PL && PL.code; return c && TR[c] ? c : ""; }
  var XC = null;
  function x() {
    var c = lc(); if (!c) return TX[L()];
    if (!XC) { XC = {}; [TX.en, (window.PI18N && PI18N.shop) || {}, TR[c]].forEach(function (o) { for (var k in o) XC[k] = o[k]; }); }
    return XC;
  }
  function toast(m) { opt.toast && opt.toast(m, 2200); }
  function plus() { return get("plus", false) === true || get("free", false) === true; }
  function cur() { var n = get("theme", 0); return THEMES[n] ? n : 0; }
  function life() { return +get("life", 0) || 0; }
  function own(n) { var t = THEMES[n]; return !t.prem || plus() || (get("themes", []) || []).indexOf(t.id) >= 0; }
  function locked(n) { var t = THEMES[n]; return !t.prem && !plus() && life() < t.unlock && n !== cur(); }
  function tname(t) {
    var P = lc() && window.PI18N, n = P && (t.id ? P.themes && P.themes[t.id] : P.blk && P.blk["theme." + t.en.toLowerCase()]);
    return n || t[L()] || t.ro;
  }

  function applyTheme() {
    if (opt.hub) return;   // pagina principală își păstrează culorile; tema se aplică în jocuri
    var t = THEMES[cur()], r = document.documentElement.style;
    t.colors.forEach(function (c, i) { r.setProperty("--p" + i, c); });
    r.setProperty("--ok", t.ok); r.setProperty("--near", t.near);
    paintAvatar();
  }
  function paintAvatar() {
    var a = $("psAv"); if (!a || !window.PFIG) return;
    a.innerHTML = PFIG.svg(PFIG.selected().id, THEMES[cur()].colors[0]); if (PFIG.glow) PFIG.glow(a, PFIG.selected().id);
    a.title = PFIG.name(PFIG.selected(), L());
  }

  var CSS =
    ".psSet .row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid var(--cell);text-align:left;font-weight:800}" +
    ".psSet .row:last-of-type{border-bottom:0}" +
    ".psSeg{display:flex;background:var(--cell);border-radius:var(--r-pill);padding:3px}" +
    ".psSeg button{padding:6px 11px;border-radius:var(--r-pill);background:none;font-weight:800;font-size:13px;color:var(--mut)}" +
    ".psSeg button.on{background:var(--card);color:var(--ink);box-shadow:0 1px 4px var(--sh)}" +
    ".psTg{width:48px;height:28px;border-radius:99px;background:var(--cell);position:relative;transition:background .2s}" +
    ".psTg::after{content:'';position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.2);transition:transform .2s}" +
    ".psTg.on{background:var(--p1)}.psTg.on::after{transform:translateX(20px)}" +
    ".psPick{display:flex;align-items:center;gap:8px;background:var(--cell);border-radius:var(--r-pill);padding:6px 12px 6px 8px;font-weight:800;font-size:13px;color:var(--ink)}" +
    ".psPick i{width:10px;height:18px;border-radius:4px;display:inline-block}.psPick .sw{display:flex;gap:2px}" +
    ".psPick svg{width:26px;height:26px}" +
    ".psMod .card{max-height:88vh;overflow:auto}" +
    ".psSec{margin:14px 0 8px;text-align:left;font-size:13px;color:var(--mut);font-weight:900;text-transform:uppercase;letter-spacing:.04em}" +
    ".psGrid{display:grid;grid-template-columns:1fr 1fr;gap:10px}" +
    ".psCard{background:var(--bg);border-radius:16px;padding:10px;display:flex;flex-direction:column;gap:6px;align-items:center;border:2px solid transparent}" +
    ".psCard.on{border-color:var(--ink)}.psCard.lk{opacity:.7}" +
    ".psCard b{font-size:14px}.psCard .pv{display:grid;grid-template-columns:repeat(3,1fr);gap:3px;width:100%}" +
    ".psCard .pv i{height:16px;border-radius:5px}.psCard svg{width:54px;height:54px}" +
    ".psCard small{display:flex;align-items:center;gap:4px;font-size:11px;font-weight:800;color:var(--mut)}.psCard small svg{width:22px;height:22px}.psCard .big svg{width:14px;height:14px}" +
    ".psCard .big{margin-top:auto!important;width:100%;padding:8px;font-size:13px}" +
    ".psCard .big.buy{background:var(--p4);color:#3d3550}" +
    ".psOpt{background:var(--bg);border-radius:16px;padding:14px;margin:10px 0;text-align:left;position:relative;border:2px solid transparent}" +
    ".psOpt.best{border-color:var(--p4)}.psOpt .tag{position:absolute;top:-10px;right:12px;background:var(--p4);color:#3d3550;font-size:11px;font-weight:900;padding:3px 9px;border-radius:99px}" +
    ".psOpt .h{display:flex;justify-content:space-between;font-weight:900}.psOpt p{font-size:13px;margin:6px 0 10px}" +
    "#psAv{width:34px;height:34px;display:grid;place-items:center}#psAv svg{width:34px;height:34px;overflow:visible}" +
    ".psSet .row:has(+ .vrow){border-bottom:0}.psSet .vrow{padding-top:0;gap:10px}.psSet .vrow .vl{font-size:13px;color:var(--mut);min-width:48px}.psSet .vrow b{font-size:13px;min-width:40px;text-align:right}" +
    ".psVol{flex:1;-webkit-appearance:none;appearance:none;height:8px;border-radius:8px;background:linear-gradient(90deg,var(--p4) var(--v,100%),var(--cell) var(--v,100%));outline:none}" +
    ".psVol::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.25);cursor:pointer}" +
    ".psVol::-moz-range-thumb{width:22px;height:22px;border:0;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.25)}" +
    ".psVol.off{opacity:.4}" +
    ".psAct{display:flex;gap:10px;margin-top:12px;justify-content:center}.psAct .big{flex:0 0 auto;width:54px;height:44px;padding:0;display:grid;place-items:center;margin:0!important;border-radius:15px}.psAct .big svg{width:22px;height:22px}.psAct .big span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}#psHome{display:none!important}" +
    "#psRestart{background:var(--p1);color:#3d3550}#psHome{background:var(--p2);color:#3d3550}" +
    ".psAdsRow{display:flex;justify-content:center;padding:12px 0 4px}" +
    ".psAdsPill{padding:8px 18px;border-radius:999px;font-weight:800;font-size:14px;box-shadow:0 3px 0 rgba(0,0,0,.08);transition:transform .1s;background:linear-gradient(135deg,#ffcf6b,#ff9db3);color:#3d2a2a}" +
    ".psAdsPill:active{transform:translateY(2px);box-shadow:none}" +
    ".psAdsPill svg{width:16px;height:16px;vertical-align:-3px;fill:none;stroke:#c2364a;stroke-width:2.6;stroke-linecap:round;display:inline-block}" +
    ".psPick{position:relative}.psNew{position:absolute;top:-8px;right:-4px;font-style:normal;font-size:10px;font-weight:900;background:#ff6b8f;color:#fff;border-radius:7px;padding:2px 6px}" +
    ".psCard{position:relative}.psCard.isNew{box-shadow:0 0 0 3px #ff6b8f inset}.psCard.isNew::before{content:'\\2605';position:absolute;top:-9px;right:-6px;width:22px;height:22px;line-height:22px;text-align:center;border-radius:50%;background:#ff6b8f;color:#fff;font-size:12px}" +
    ".psDot{position:relative}.psDot::after{content:'';position:absolute;top:4px;right:4px;width:10px;height:10px;border-radius:50%;background:#ff6b8f;border:2px solid var(--bg)}" +
    ".psMod .ghost{background:var(--cell);color:var(--ink)}";

  var HTML =
    '<div class="mod psMod psSet" id="psSet"><div class="card"><h3 id="psSetT"></h3>' +
    '<div class="row"><span data-ps="lang"></span><select id="psLang" class="lsel" aria-label="Language"></select></div>' +
    '<div class="row"><span data-ps="colors"></span><button class="psPick" id="psThPick"></button></div>' +
    '<div class="row"><span data-ps="fig"></span><button class="psPick" id="psFigPick"></button></div>' +
    '<div class="row"><span data-ps="look"></span><div class="psSeg" id="psLook"><button data-v="auto" data-ps="auto"></button><button data-v="light" data-ps="light"></button><button data-v="dark" data-ps="dark"></button></div></div>' +
    '<div class="row psA"><span data-ps="sfx"></span><button class="psTg" id="psSfx"></button></div>' +
    '<div class="row vrow psA"><span class="vl" data-ps="vol"></span><input type="range" class="psVol" data-k="sfxVol" data-t="sfx" min="0" max="100" step="5"><b></b></div>' +
    '<div class="row psA"><span data-ps="mus"></span><button class="psTg" id="psMus"></button></div>' +
    '<div class="row vrow psA"><span class="vl" data-ps="vol"></span><input type="range" class="psVol" data-k="musVol" data-t="mus" min="0" max="100" step="5"><b></b></div>' +
    '<div class="row"><span data-ps="vib"></span><button class="psTg" id="psVib"></button></div>' +
    // „Fără reclame”: același buton ca în Blocuri (pastilă cu gradient și semnul interzis)
    '<div class="psAdsRow"><button class="psAdsPill" id="psAds"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.2"/><path d="M6.3 6.3l11.4 11.4"/></svg> <span data-ps="noads"></span><span id="psAdok"></span></button></div>' +
    '<div class="psAct" id="psAct"><button class="big" id="psRestart"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v5h-5"/></svg><span data-ps="restart"></span></button>' +
    '<button class="big" id="psHome"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12H5.5"/><path d="M11 6l-6 6 6 6"/></svg><span data-ps="home"></span></button></div>' +
    '<button class="big ghost" id="psSetX" data-ps="close"></button></div></div>' +
    '<div class="mod psMod" id="psTh"><div class="card"><h3 data-ps="thT"></h3><p data-ps="thP"></p><div id="psThG"></div>' +
    '<button class="big" id="psThPlus"></button><button class="big ghost" data-close="psTh" data-ps="close"></button></div></div>' +
    '<div class="mod psMod" id="psFig"><div class="card"><h3 data-ps="fT"></h3><p data-ps="fP"></p><div id="psFigG"></div>' +
    '<button class="big" id="psFigPlus"></button><button class="big ghost" data-close="psFig" data-ps="close"></button></div></div>' +
    '<div class="mod psMod" id="psShop"><div class="card"><h3 data-ps="shT"></h3>' +
    '<div class="psOpt"><div class="h"><span data-ps="o1T"></span><span>2,99 €</span></div><p data-ps="o1P"></p><button class="big" id="psBuy1"></button></div>' +
    '<div class="psOpt best"><span class="tag" data-ps="o2Tag"></span><div class="h"><span data-ps="o2T"></span><span>4,99 €</span></div><p data-ps="o2P"></p><button class="big" id="psBuy2"></button></div>' +
    '<p style="font-size:12px" data-ps="demo"></p><button class="big ghost" data-close="psShop" data-ps="close"></button></div></div>';

  function open(id) { $(id).classList.add("on"); }
  function close(id) { $(id).classList.remove("on"); }
  function texts() { var t = x(); document.querySelectorAll("[data-ps]").forEach(function (e) { e.textContent = t[e.getAttribute("data-ps")]; }); }
  function swatch(t, idx) { return '<span class="sw">' + idx.map(function (i) { return '<i style="background:' + t.colors[i] + '"></i>'; }).join("") + "</span>"; }

  function paintSet() {
    var t = x(), th = THEMES[cur()];
    texts(); $("psSetT").textContent = t.set;
    var look = get("uitheme", "auto");
    document.querySelectorAll("#psLook button").forEach(function (b) { b.classList.toggle("on", b.dataset.v === look); });
    $("psVib").classList.toggle("on", get("vib", true) !== false);
    $("psSfx").classList.toggle("on", get("sfx", true) !== false);
    $("psMus").classList.toggle("on", get("mus", true) !== false);
    document.querySelectorAll(".psA").forEach(function (r) { r.style.display = opt.audio ? "" : "none"; });
    document.querySelectorAll(".psVol").forEach(function (r) {
      var v = get(r.dataset.k, 1); v = Math.round((typeof v === "number" ? v : 1) * 100);
      r.value = v; r.style.setProperty("--v", v + "%"); r.nextElementSibling.textContent = v + "%";
      r.classList.toggle("off", get(r.dataset.t, true) === false);
      r.setAttribute("aria-label", t.vol + " " + (t[r.dataset.t] || r.dataset.n || "").toLowerCase());
    });
    $("psThPick").innerHTML = swatch(th, [0, 1, 3, 4]) + "<b></b> ›" + (window.PPLUS && PPLUS.isNew() ? '<em class="psNew">' + (window.PL ? PL.x("New", "Nou") : "Nou") + "</em>" : ""); $("psThPick").querySelector("b").textContent = tname(th);
    if (window.PFIG) { var f = PFIG.selected(); $("psFigPick").innerHTML = PFIG.svg(f.id, th.colors[0]) + "<b></b> ›"; $("psFigPick").querySelector("b").textContent = PFIG.name(f, L()); }
    // „Reîncepe” doar când se poate; săgeata spre meniul jocului apare mereu în joc (nu și când setările sunt deschise din meniu)
    var canR = !!opt.onRestart && (!opt.canRestart || opt.canRestart()), canM = !!opt.onMenu && (!opt.inGame || opt.inGame());
    // în setări rămâne doar „Reîncepe” (mic, centrat); întoarcerea la meniu se face din săgeata din joc
    $("psRestart").style.display = canR ? "" : "none";
    $("psAct").style.display = canR ? "" : "none";
    // după cumpărare (Fără reclame sau Plus), butonul dispare
    var noAds = plus() || get("noads", false) === true;
    $("psAdok").textContent = noAds ? " ✓" : "";
    document.querySelector("#psSet .psAdsRow, .psAdsRow").style.display = noAds ? "none" : "";
  }

  // temele și figurinele premium nu se vând separat, vin doar cu Pastelo Plus: butonul duce la fereastra Plus
  function toPlus(b) { b.className += " buy"; b.textContent = "Plus"; b.setAttribute("aria-label", "Pastelo Plus"); if (window.PIC) b.insertAdjacentHTML("afterbegin", PIC("sparkle") + " "); }
  function card(n) {
    var t = THEMES[n], tx = x(), d = document.createElement("div"), o = own(n), lk = locked(n), on = n === cur();
    d.className = "psCard" + (on ? " on" : "") + (lk ? " lk" : "") + (thNew && t.prem ? " isNew" : "");
    d.innerHTML = '<div class="pv">' + t.colors.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join("") + "</div><b></b>";
    d.querySelector("b").textContent = tname(t);
    var b = document.createElement("button"); b.className = "big";
    b.textContent = lk ? Math.min(life(), t.unlock) + "/" + t.unlock : on ? tx.applied : o ? tx.apply : "Plus";
    var mine = t.id === "mine" && o; if (t.id === "mine") d.className += " mineC"; if (mine) { b.textContent = PMINE.btn(); b.className += " mineB"; if (window.PIC) b.insertAdjacentHTML("afterbegin", PIC("pencil") + " "); }
    if (!o) toPlus(b); if (lk) b.className += " ghost";
    if (lk && window.PIC) b.insertAdjacentHTML("afterbegin", PIC("lock") + " ");
    b.onclick = function () {
      if (lk) { toast(tx.unlock.replace(/\{u\}/g, t.unlock).replace("{l}", life())); return; }
      if (!o) { paintShop(); open("psShop"); return; }
      if (mine) { PMINE.edit(function () { set("theme", n); applyTheme(); paintTh(); paintSet(); if (opt.onChange) opt.onChange(false); }); return; }
      set("theme", n); applyTheme(); paintTh(); paintSet(); if (opt.onChange) opt.onChange(false);
    };
    d.appendChild(b); return d;
  }
  function section(g, title, list, mk) {
    if (!list.length) return;
    var h = document.createElement("h4"); h.className = "psSec"; h.textContent = title + " · " + list.length; g.appendChild(h);
    var w = document.createElement("div"); w.className = "psGrid"; list.forEach(function (n) { w.appendChild(mk(n)); }); g.appendChild(w);
  }
  function plusBtn(b) { var t = x(); b.textContent = plus() ? t.plusOn : t.plusAll; b.disabled = plus(); }
  function paintTh() {
    var g = $("psThG"), t = x(), mine = [], lock = [], more = []; g.innerHTML = "";
    THEMES.forEach(function (_, n) { (!own(n) ? more : locked(n) ? lock : mine).push(n); });
    [mine, more].forEach(function (a) { if (a.length && THEMES[a[a.length - 1]].id === "mine") a.unshift(a.pop()); });   // „Culorile tale”: card lat, primul
    section(g, t.mine, mine, card); section(g, t.lockS, lock, card); section(g, t.more, more, card);
    plusBtn($("psThPlus"));
  }

  function figCard(f) {
    var t = x(), th = THEMES[cur()], d = document.createElement("div"), o = PFIG.owned(f.id), on = PFIG.selected().id === f.id;
    d.className = "psCard" + (on ? " on" : "");
    d.innerHTML = PFIG.svg(f.id, th.colors[0]) + "<b></b>";
    var rc = PFIG.rareClass && PFIG.rareClass(f); if (rc) d.classList.add(rc); d.querySelector("b").textContent = PFIG.name(f, L());
    var b = document.createElement("button"); b.className = "big";
    if (on) b.textContent = t.chosen;
    else if (o) b.textContent = t.choose;
    else if (f.type === "duel") { b.textContent = PFIG.needText(f); b.className += " ghost"; b.style.fontSize = "12px"; }
    else toPlus(b);
    b.onclick = function () {
      if (on) return;
      if (o) PFIG.choose(f.id);
      else if (f.type === "duel") { toast(PFIG.lockText(f)); return; }
      else { paintShop(); open("psShop"); return; }
      paintAvatar(); paintFig(); paintSet();
    };
    d.appendChild(b); return d;
  }
  function paintFig() {
    if (!window.PFIG) return;
    var g = $("psFigG"), t = x(), mine = [], pl = [], du = []; g.innerHTML = "";
    PFIG.list.forEach(function (f) { (PFIG.owned(f.id) ? mine : f.type === "duel" ? du : pl).push(f); });
    section(g, t.fMine, mine, figCard); section(g, t.more, pl, figCard); section(g, t.fDuel || "Live duel", du, figCard);
    plusBtn($("psFigPlus"));
  }

  function paintShop() {
    var t = x(), p = plus(), na = get("noads", false) === true;
    texts(); if (window.PLX) document.querySelectorAll('[data-ps="o2P"]').forEach(function (e) { e.dataset.p1 = 1; e.textContent = (window.PPAY && PPAY.plusText ? PPAY.plusText(t.o2P) : t.o2P) + " " + PLX.text().ex; });
    if (window.PPLUS) PPLUS.shop();
    $("psBuy1").textContent = p ? t.inc : na ? t.on : t.buy; $("psBuy1").disabled = p || na;
    $("psBuy2").textContent = p ? t.on : t.buy; $("psBuy2").disabled = p;
  }
  function buyPlus() {
    set("plus", true); set("noads", true);
    paintShop(); paintTh(); paintFig(); paintSet();
    if (window.PPLUS) {
      ["psShop", "psTh", "psFig"].forEach(close);
      PPLUS.bought({ lang: L(), onThemes: function () { if (!opt.hub) open("psSet"); openThemes(); } });
      paintSet(); dots();
    } else toast(x().plusOn);
    if (opt.onChange) opt.onChange(false);
  }
  // temele primite cu Plus sunt marcate „Nou” până la prima deschidere a meniului de teme
  var thNew = false;
  function openThemes() { thNew = !!(window.PPLUS && PPLUS.isNew()); if (thNew) PPLUS.seen(); paintTh(); open("psTh"); paintSet(); dots(); }
  function dots() { var on = !!(window.PPLUS && PPLUS.isNew()); (opt.dots || []).forEach(function (id) { var b = $(id); if (b) b.classList.toggle("psDot", on); }); }

  function init(o) {
    opt = o || {};
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    var w = document.createElement("div"); w.innerHTML = HTML; while (w.firstChild) document.body.appendChild(w.firstChild);
    document.querySelectorAll(".psMod").forEach(function (m) { m.addEventListener("click", function (e) { if (e.target === m) m.classList.remove("on"); }); });
    document.querySelectorAll(".psMod [data-close]").forEach(function (b) { var id = b.getAttribute("data-close"); if (id && $(id)) b.onclick = function () { close(id); }; });
    $("psSetX").onclick = function () { close("psSet"); };
    $("psAct").style.display = opt.onRestart ? "" : "none";
    $("psHome").onclick = function () { if (opt.onMenu) { document.querySelectorAll(".psMod.on").forEach(function (m) { m.classList.remove("on"); }); opt.onMenu(); } else (window.PLEAVE || function (u) { location.href = u; })(opt.home || "../index.html"); };
    $("psRestart").onclick = function () { close("psSet"); opt.onRestart && opt.onRestart(); };
    // aceeași listă cu toate limbile ca pe pagina principală (shared/lang.js); alegerea reîncarcă pagina
    if (window.PL && PL.pick) { PL.pick($("psLang")); $("psLang").value = PL.code; $("psLang").dispatchEvent(new Event("change")); $("psLang").addEventListener("change", function () { PL.set(this.value); }); }
    document.querySelectorAll("#psLook button").forEach(function (b) {
      b.onclick = function () {
        set("uitheme", b.dataset.v);
        if (b.dataset.v === "auto") document.documentElement.removeAttribute("data-theme"); else document.documentElement.setAttribute("data-theme", b.dataset.v);
        paintSet();
      };
    });
    $("psVib").onclick = function () { set("vib", !(get("vib", true) !== false)); paintSet(); };
    ["sfx", "mus"].forEach(function (k) {
      $(k === "sfx" ? "psSfx" : "psMus").onclick = function () { set(k, !(get(k, true) !== false)); paintSet(); opt.onAudio && opt.onAudio(k); };
    });
    document.querySelectorAll(".psVol").forEach(function (r) {
      r.addEventListener("input", function () {
        var v = +r.value; set(r.dataset.k, v / 100); r.style.setProperty("--v", v + "%"); r.nextElementSibling.textContent = v + "%";
        if (v > 0 && get(r.dataset.t, true) === false) { set(r.dataset.t, true); paintSet(); }
        opt.onAudio && opt.onAudio(r.dataset.t, true);
      });
    });
    $("psThPick").onclick = openThemes;
    $("psFigPick").onclick = function () { paintFig(); open("psFig"); };
    $("psAds").onclick = function () { paintShop(); open("psShop"); };
    $("psBuy1").onclick = function () { var go = function () { set("noads", true); toast(x().on); paintShop(); paintSet(); }; if (window.PPAY) PPAY.buy("noads", go); else go(); };
    $("psBuy2").onclick = function () { if (window.PPAY) PPAY.buy("plus", buyPlus); else buyPlus(); };
    $("psThPlus").onclick = function () { paintShop(); open("psShop"); };
    $("psFigPlus").onclick = function () { paintShop(); open("psShop"); };
    applyTheme(); dots();
  }

  // un rând de sunete doar al jocului (motorul la Parking, bilele la Biliard), sub muzică: buton și tărie separate. o = { k cheia butonului, v cheia tăriei, nume, schimba(), proba() }
  function sunet(o) {
    if (get(o.k, null) === null && get("sfx", true) === false) { set(o.k, false); o.schimba(); }   // cine avea sunetele oprite rămâne în liniște
    var u = $("psMus").closest(".row").nextElementSibling, a = document.createElement("div"), b = document.createElement("div"); a.className = "row psA"; a.innerHTML = '<span></span><button class="psTg" type="button"></button>'; a.firstChild.textContent = o.nume;
    b.className = "row vrow psA"; b.innerHTML = '<span class="vl" data-ps="vol"></span><input type="range" class="psVol" min="0" max="100" step="5"><b></b>'; b.firstChild.textContent = u.querySelector(".vl").textContent; u.parentNode.insertBefore(a, u.nextSibling); u.parentNode.insertBefore(b, a.nextSibling);
    var t = a.lastChild, r = b.querySelector("input"); r.dataset.k = o.v; r.dataset.t = o.k; r.dataset.n = o.nume; t.setAttribute("aria-label", o.nume);
    function arat() { var on = get(o.k, true) !== false, n = get(o.v, 1), v = Math.round((typeof n === "number" ? n : 1) * 100); t.classList.toggle("on", on); t.setAttribute("aria-pressed", on); r.classList.toggle("off", !on); r.value = v; r.style.setProperty("--v", v + "%"); r.nextElementSibling.textContent = v + "%"; }
    arat(); t.onclick = function () { set(o.k, get(o.k, true) === false); arat(); o.schimba(); o.proba(); };
    r.addEventListener("input", function () { set(o.v, r.value / 100); if (+r.value > 0 && get(o.k, true) === false) set(o.k, true); arat(); o.schimba(); }); r.addEventListener("change", function () { o.proba(); });
  }
  window.PSHOP = { sunet: sunet,
    init: init, openThemes: openThemes, theme: function () { var t = THEMES[cur()]; return { name: tname(t), colors: t.colors, label: x().colors }; }, themes: THEMES, applyTheme: applyTheme, paintAvatar: paintAvatar,
    openPlus: function () { paintShop(); open("psShop"); },
    openSettings: function () { paintSet(); open("psSet"); }
  };
})();
