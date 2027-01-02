/* Pastelo – aplicația instalabilă (PWA), pe pagina principală.
   - Butonul „Instalează aplicația” (în setări și jos pe pagină) apare doar dacă Pastelo nu e deja instalat.
   - Android / Chrome / Edge pe calculator: deschide fereastra de instalare a browserului.
   - iPhone / iPad: arată pașii (Partajează → Adaugă pe ecranul principal), cu pictograme desenate de noi.
   - Prima pornire a aplicației pe iPhone: aplicația are memoria ei separată de Safari, așa că invităm la conectare
     ca progresul din browser să vină și aici. Regula Pastelo: fără emoji. */
(function () {
  var T = {
    ro: { s1b: "Nu îl vezi? Apasă întâi pe <b>•••</b>, la adresa paginii.", am: "Am instalat-o", ia: "Ești în {a}. De aici nu se poate instala, dar durează doar puțin:", i1: "Apasă <b>•••</b> în colțul de sus", i2: "Alege <b>Deschide în browser</b>", i3: "Apasă din nou butonul de instalare, în Safari sau Chrome", cp: "Copiază linkul", cpd: "Link copiat", chr: "Deschide în Chrome", btn: "Instalează aplicația", t: "Instalează Pastelo", p: "Pastelo apare pe ecran ca o aplicație: se deschide dintr-o atingere, pe tot ecranul, și merge și fără internet.", s1: "Apasă butonul <b>Partajează</b>", s2: "Alege <b>Adaugă pe ecranul principal</b>", s3: "Apasă <b>Adaugă</b> sus în dreapta", other: "Deschide meniul browserului și alege <b>Instalează aplicația</b> sau <b>Adaugă pe ecranul principal</b>.", inapp: "Dacă ești în Telegram, Instagram sau Facebook, deschide întâi pagina în Safari sau Chrome.", ok: "Am înțeles", done: "Pastelo a fost instalat.", hiT: "Bun venit în aplicație", hiP: "Pe iPhone, aplicația are memoria ei. Dacă ai jucat înainte în browser, conectează-te cu același cont ca să-ți aduci progresul aici.", hiB: "Conectează-te", later: "Mai târziu" },
    en: { s1b: "Can't see it? Tap <b>•••</b> by the page address first.", am: "I've installed it", ia: "You're in {a}. You can't install from here, but it only takes a moment:", i1: "Tap <b>•••</b> in the top corner", i2: "Choose <b>Open in browser</b>", i3: "Tap the install button again, in Safari or Chrome", cp: "Copy the link", cpd: "Link copied", chr: "Open in Chrome", btn: "Install the app", t: "Install Pastelo", p: "Pastelo sits on your screen like an app: opens in one tap, full screen, and works offline too.", s1: "Tap the <b>Share</b> button", s2: "Choose <b>Add to Home Screen</b>", s3: "Tap <b>Add</b> in the top right", other: "Open your browser menu and choose <b>Install app</b> or <b>Add to Home screen</b>.", inapp: "If you're in Telegram, Instagram or Facebook, open the page in Safari or Chrome first.", ok: "Got it", done: "Pastelo is installed.", hiT: "Welcome to the app", hiP: "On iPhone, the app has its own storage. If you played in the browser before, sign in with the same account to bring your progress here.", hiB: "Sign in", later: "Later" },
    ru: { s1b: "Не видите её? Сначала нажмите <b>•••</b> у адреса страницы.", am: "Уже установлено", ia: "Вы в {a}. Отсюда установить нельзя, но это недолго:", i1: "Нажмите <b>•••</b> в верхнем углу", i2: "Выберите <b>Открыть в браузере</b>", i3: "Снова нажмите кнопку установки, уже в Safari или Chrome", cp: "Скопировать ссылку", cpd: "Ссылка скопирована", chr: "Открыть в Chrome", btn: "Установить приложение", t: "Установить Pastelo", p: "Pastelo появится на экране как приложение: открывается одним касанием, на весь экран и работает без интернета.", s1: "Нажмите кнопку <b>Поделиться</b>", s2: "Выберите <b>На экран «Домой»</b>", s3: "Нажмите <b>Добавить</b> справа вверху", other: "Откройте меню браузера и выберите <b>Установить приложение</b> или <b>Добавить на главный экран</b>.", inapp: "Если вы в Telegram, Instagram или Facebook, сначала откройте страницу в Safari или Chrome.", ok: "Понятно", done: "Pastelo установлено.", hiT: "Добро пожаловать", hiP: "На iPhone у приложения своя память. Если вы играли в браузере, войдите в тот же аккаунт, чтобы перенести прогресс.", hiB: "Войти", later: "Позже" },
    es: { s1b: "¿No lo ves? Toca antes <b>•••</b>, junto a la dirección.", am: "Ya la instalé", ia: "Estás en {a}. Desde aquí no se puede instalar, pero es solo un momento:", i1: "Toca <b>•••</b> en la esquina superior", i2: "Elige <b>Abrir en el navegador</b>", i3: "Toca otra vez el botón de instalar, en Safari o Chrome", cp: "Copiar el enlace", cpd: "Enlace copiado", chr: "Abrir en Chrome", btn: "Instalar la app", t: "Instala Pastelo", p: "Pastelo queda en tu pantalla como una app: se abre con un toque, a pantalla completa y funciona sin internet.", s1: "Toca el botón <b>Compartir</b>", s2: "Elige <b>Añadir a pantalla de inicio</b>", s3: "Toca <b>Añadir</b> arriba a la derecha", other: "Abre el menú del navegador y elige <b>Instalar app</b> o <b>Añadir a pantalla de inicio</b>.", inapp: "Si estás en Telegram, Instagram o Facebook, abre primero la página en Safari o Chrome.", ok: "Entendido", done: "Pastelo está instalado.", hiT: "Bienvenido a la app", hiP: "En iPhone, la app tiene su propia memoria. Si jugaste antes en el navegador, inicia sesión con la misma cuenta para traer tu progreso.", hiB: "Iniciar sesión", later: "Más tarde" },
    pt: { s1b: "Não aparece? Toque antes em <b>•••</b>, ao lado do endereço.", am: "Já instalei", ia: "Você está no {a}. Daqui não dá para instalar, mas é rapidinho:", i1: "Toque em <b>•••</b> no canto de cima", i2: "Escolha <b>Abrir no navegador</b>", i3: "Toque de novo no botão de instalar, no Safari ou Chrome", cp: "Copiar o link", cpd: "Link copiado", chr: "Abrir no Chrome", btn: "Instalar o app", t: "Instale o Pastelo", p: "O Pastelo fica na sua tela como um app: abre com um toque, em tela cheia, e funciona sem internet.", s1: "Toque no botão <b>Compartilhar</b>", s2: "Escolha <b>Adicionar à Tela de Início</b>", s3: "Toque em <b>Adicionar</b> no canto superior direito", other: "Abra o menu do navegador e escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.", inapp: "Se estiver no Telegram, Instagram ou Facebook, abra a página no Safari ou Chrome primeiro.", ok: "Entendi", done: "O Pastelo foi instalado.", hiT: "Bem-vindo ao app", hiP: "No iPhone, o app tem memória própria. Se você jogou antes no navegador, entre com a mesma conta para trazer seu progresso.", hiB: "Entrar", later: "Mais tarde" },
    fr: { s1b: "Tu ne le vois pas ? Touche d'abord <b>•••</b>, près de l'adresse.", am: "Je l'ai installée", ia: "Tu es dans {a}. On ne peut pas installer d'ici, mais c'est rapide :", i1: "Touche <b>•••</b> dans le coin en haut", i2: "Choisis <b>Ouvrir dans le navigateur</b>", i3: "Touche de nouveau le bouton d'installation, dans Safari ou Chrome", cp: "Copier le lien", cpd: "Lien copié", chr: "Ouvrir dans Chrome", btn: "Installer l'appli", t: "Installer Pastelo", p: "Pastelo s'affiche sur ton écran comme une appli : s'ouvre d'un geste, en plein écran, et marche aussi hors ligne.", s1: "Appuie sur le bouton <b>Partager</b>", s2: "Choisis <b>Sur l'écran d'accueil</b>", s3: "Appuie sur <b>Ajouter</b> en haut à droite", other: "Ouvre le menu du navigateur et choisis <b>Installer l'appli</b> ou <b>Ajouter à l'écran d'accueil</b>.", inapp: "Si tu es dans Telegram, Instagram ou Facebook, ouvre d'abord la page dans Safari ou Chrome.", ok: "Compris", done: "Pastelo est installé.", hiT: "Bienvenue dans l'appli", hiP: "Sur iPhone, l'appli a sa propre mémoire. Si tu as joué avant dans le navigateur, connecte-toi avec le même compte pour retrouver ta progression.", hiB: "Se connecter", later: "Plus tard" },
    de: { s1b: "Nicht zu sehen? Tippe zuerst auf <b>•••</b> bei der Adresse.", am: "Schon installiert", ia: "Du bist in {a}. Von hier geht es nicht, aber es dauert nur kurz:", i1: "Tippe oben in der Ecke auf <b>•••</b>", i2: "Wähle <b>Im Browser öffnen</b>", i3: "Tippe in Safari oder Chrome noch einmal auf Installieren", cp: "Link kopieren", cpd: "Link kopiert", chr: "In Chrome öffnen", btn: "App installieren", t: "Pastelo installieren", p: "Pastelo liegt wie eine App auf deinem Bildschirm: mit einem Tipp offen, im Vollbild und auch offline spielbar.", s1: "Tippe auf <b>Teilen</b>", s2: "Wähle <b>Zum Home-Bildschirm</b>", s3: "Tippe oben rechts auf <b>Hinzufügen</b>", other: "Öffne das Browsermenü und wähle <b>App installieren</b> oder <b>Zum Startbildschirm hinzufügen</b>.", inapp: "Wenn du in Telegram, Instagram oder Facebook bist, öffne die Seite zuerst in Safari oder Chrome.", ok: "Verstanden", done: "Pastelo ist installiert.", hiT: "Willkommen in der App", hiP: "Auf dem iPhone hat die App einen eigenen Speicher. Wenn du vorher im Browser gespielt hast, melde dich mit demselben Konto an, um deinen Fortschritt zu holen.", hiB: "Anmelden", later: "Später" },
    it: { s1b: "Non lo vedi? Tocca prima <b>•••</b>, vicino all'indirizzo.", am: "L'ho installata", ia: "Sei in {a}. Da qui non si può installare, ma ci vuole un attimo:", i1: "Tocca <b>•••</b> nell'angolo in alto", i2: "Scegli <b>Apri nel browser</b>", i3: "Tocca di nuovo il pulsante di installazione, in Safari o Chrome", cp: "Copia il link", cpd: "Link copiato", chr: "Apri in Chrome", btn: "Installa l'app", t: "Installa Pastelo", p: "Pastelo sta sul tuo schermo come un'app: si apre con un tocco, a schermo intero, e funziona anche offline.", s1: "Tocca il pulsante <b>Condividi</b>", s2: "Scegli <b>Aggiungi alla schermata Home</b>", s3: "Tocca <b>Aggiungi</b> in alto a destra", other: "Apri il menu del browser e scegli <b>Installa app</b> o <b>Aggiungi a schermata Home</b>.", inapp: "Se sei in Telegram, Instagram o Facebook, apri prima la pagina in Safari o Chrome.", ok: "Ho capito", done: "Pastelo è installato.", hiT: "Benvenuto nell'app", hiP: "Su iPhone l'app ha una memoria sua. Se hai giocato prima nel browser, accedi con lo stesso account per portare qui i progressi.", hiB: "Accedi", later: "Più tardi" }
  };
  function L() { var c = (window.PL && PL.code) || "en"; return T[c] || T.en; }
  var ua = navigator.userAgent || "";
  var IOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var STANDALONE = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  var deferred = null, INST = "pastelo_installed";
  // browserul din interiorul unei aplicații (Messenger, Instagram…): de acolo nu se poate instala
  var IA = (/Messenger|MessengerForiOS/i.test(ua) ? "Messenger" : /Instagram/i.test(ua) ? "Instagram" : /FBAN|FBAV|FB_IAB/.test(ua) ? "Facebook" : /TikTok|musical_ly|Bytedance/i.test(ua) ? "TikTok" : /Telegram/i.test(ua) ? "Telegram" : /Viber/i.test(ua) ? "Viber" : /Snapchat/i.test(ua) ? "Snapchat" : "");
  function inst() { try { return localStorage.getItem(INST) === "1"; } catch (e) { return false; } }

  // pictograme desenate (fără emoji)
  var IC_SHARE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>';
  var IC_ADD = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
  var IC_OK = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var IC_DOTS = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><circle cx="5.5" cy="12" r="2.1"/><circle cx="12" cy="12" r="2.1"/><circle cx="18.5" cy="12" r="2.1"/></svg>';
  var IC_OUT = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>';
  var IC_INST = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 3H8.5A2.5 2.5 0 0 0 6 5.5v13A2.5 2.5 0 0 0 8.5 21h7a2.5 2.5 0 0 0 2.5-2.5V14"/><path d="M18 3v7M15 7.3l3 3 3-3M11 18h2"/></svg>';
  var IC_PHONE = '<svg viewBox="0 0 64 64" width="64" height="64" style="display:block;margin:0 auto 8px"><rect x="18" y="6" width="28" height="52" rx="7" fill="var(--cell,#efe9f5)"/><rect x="22" y="14" width="9" height="9" rx="2.5" fill="#f4a7b9"/><rect x="33" y="14" width="9" height="9" rx="2.5" fill="#ffd3a5"/><rect x="22" y="25" width="9" height="9" rx="2.5" fill="#a8e0c5"/><rect x="33" y="25" width="9" height="9" rx="2.5" fill="#c9b8ef"/><rect x="28" y="50" width="8" height="2.5" rx="1.25" fill="var(--mut,#8a8399)"/></svg>';

  function css() {
    if (document.getElementById("pwaCss")) return;
    var s = document.createElement("style"); s.id = "pwaCss";
    s.textContent = ".pwaSteps{list-style:none;padding:0;margin:12px 0 4px;text-align:left;display:grid;gap:8px}.pwaSteps li{display:flex;align-items:center;gap:12px;background:var(--bg,#fbf7f2);border-radius:14px;padding:10px 12px;font-size:14px;color:var(--ink,#3d3550)}.pwaSteps .n{flex:none;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:var(--cell,#efe9f5);color:#5b8def}.pwaSteps small{display:block;font-size:12.5px;font-weight:600;color:var(--mut,#8a8399);margin-top:2px}.pwaA{display:block;text-decoration:none;text-align:center;box-sizing:border-box}.pwaNote{font-size:12px!important;opacity:.85}#instBtn[hidden],#instLink[hidden]{display:none!important}.instLink{display:block;margin:2px auto 0;background:none;border:0;font:inherit;font-size:12px;font-weight:800;color:var(--mut,#8a8399);cursor:pointer;padding:6px;opacity:.85}";
    document.head.appendChild(s);
  }
  function modal(html) {
    css();
    var m = document.getElementById("pwaMod");
    if (!m) {
      m = document.createElement("div"); m.className = "mod"; m.id = "pwaMod"; m.setAttribute("role", "dialog");
      m.innerHTML = '<div class="card"></div>';
      m.addEventListener("click", function (e) { if (e.target === m || e.target.hasAttribute("data-close")) m.classList.remove("on"); });
      document.body.appendChild(m);
    }
    m.firstChild.innerHTML = html; m.classList.add("on");
    var sm = document.getElementById("setMod"); if (sm) sm.classList.remove("on");
    return m;
  }
  function showHow() {
    var x = L();
    if (deferred) {
      var d = deferred; deferred = null;
      d.prompt();
      d.userChoice.then(function (c) { if (c && c.outcome === "accepted") hideBtns(); else refresh(); }).catch(function () {});
      return;
    }
    if (IA) {
      var li = function (i, t) { return '<li><span class="n">' + i + "</span><span>" + t + "</span></li>"; }, and = /Android/i.test(ua);
      var m = modal(IC_PHONE + "<h3>" + x.t + "</h3><p>" + x.ia.replace("{a}", IA) + '</p><ol class="pwaSteps">' + li(IC_DOTS, x.i1) + li(IC_OUT, x.i2) + li(IC_INST, x.i3) + "</ol>" + (and ? '<a class="big pwaA" href="intent://playpastelo.com/#Intent;scheme=https;package=com.android.chrome;end">' + x.chr + "</a>" : "") + '<button class="big' + (and ? " ghost" : "") + '" id="pwaCp">' + x.cp + '</button><button class="big ghost" data-close>' + x.ok + "</button>");
      document.getElementById("pwaCp").onclick = function () { var b = this, da = function () { b.textContent = x.cpd; }, alt = function () { var i = document.createElement("input"); i.value = "https://playpastelo.com/"; i.style.cssText = "position:fixed;opacity:0;font-size:16px"; m.appendChild(i); i.select(); try { if (document.execCommand("copy")) da(); } catch (e) {} i.remove(); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText("https://playpastelo.com/").then(da, alt); else alt(); };
      return;
    }
    var body = IOS
      ? '<ol class="pwaSteps"><li><span class="n">' + IC_SHARE + "</span><span>" + x.s1 + "<small>" + x.s1b + '</small></span></li><li><span class="n">' + IC_ADD + "</span><span>" + x.s2 + '</span></li><li><span class="n">' + IC_OK + "</span><span>" + x.s3 + "</span></li></ol>"
      : "<p>" + x.other + "</p>";
    modal(IC_PHONE + "<h3>" + x.t + "</h3><p>" + x.p + "</p>" + body + '<p class="pwaNote">' + x.inapp + '</p><button class="big" data-close>' + x.ok + '</button><button class="big ghost" id="pwaAm" data-close>' + x.am + "</button>");
    document.getElementById("pwaAm").onclick = function () { try { localStorage.setItem(INST, "1"); } catch (e) {} refresh(); };   // Safari nu poate afla singur că aplicația e pe ecran
  }
  function btns() { return [document.getElementById("instBtn"), document.getElementById("instLink")].filter(Boolean); }
  function hideBtns() { btns().concat(document.getElementById("instTop") || []).forEach(function (b) { b.hidden = true; }); }
  function refresh() {
    var can = !STANDALONE && (deferred || IOS || /Android/i.test(ua));
    btns().forEach(function (b) { b.textContent = L().btn; b.hidden = !can; b.onclick = showHow; });
    // butonul din bara de sus, lângă prieteni: dispare după instalare; în Setări rămâne, pentru cine a șters aplicația
    var tp = document.getElementById("instTop"); if (tp) { if (!tp.firstChild) tp.innerHTML = IC_INST; tp.setAttribute("aria-label", L().btn); tp.title = L().btn; tp.hidden = !can || inst(); tp.onclick = showHow; }
  }

  addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; try { localStorage.removeItem(INST); } catch (x) {} refresh(); });   // browserul îl oferă doar dacă nu e instalat
  addEventListener("appinstalled", function () { deferred = null; try { localStorage.setItem(INST, "1"); } catch (e) {} hideBtns(); });

  function start() {
    css(); refresh();
    // prima pornire ca aplicație pe iPhone, fără cont și fără progres: invitație la conectare
    try {
      if (STANDALONE && IOS && !localStorage.getItem("pastelo_pwaHi") && !localStorage.getItem("pastelo_sb_auth")) {
        var any = false;
        for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/^pst_(games|hist|w_stats|nu_games|s10_games|pz_games|pc_games|tr_games|sd_games|sc_games|pk_games|bl_games|gf_games|pf_games|sg_games|fo_games|mz_games|xo_games|wday|day)/.test(k)) { any = true; break; } }
        localStorage.setItem("pastelo_pwaHi", "1");
        if (!any) setTimeout(function () {
          var x = L();
          var m = modal(IC_PHONE + "<h3>" + x.hiT + "</h3><p>" + x.hiP + '</p><button class="big" id="pwaIn">' + x.hiB + '</button><button class="big ghost" data-close>' + x.later + "</button>");
          document.getElementById("pwaIn").onclick = function () { m.classList.remove("on"); if (window.PACC) PACC.open(); };
        }, 1200);
      }
    } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  window.PPWA = { refresh: refresh, show: showHow };
})();
