/* Pastelo – conturi (Supabase).
   - Conectare: link pe e-mail (merge acum); Google și Apple apar doar după ce sunt activate (CFG).
   - Progresul = toate cheile pst_* din localStorage, salvate ca un singur rând în tabelul public.progress.
   - Biblioteca Supabase (shared/vendor/supabase.js) se încarcă doar când e nevoie: dacă jucătorul e conectat, vine dintr-un link de conectare
     sau deschide fereastra de cont. Vizitatorii fără cont nu descarcă nimic în plus.
   - Pe pagina principală se rezolvă conflictele (progres și aici, și în cont); în jocuri doar salvăm.
   - Cheia de mai jos e cheia PUBLICĂ (publishable): e făcută să stea în site. Securitatea vine din regulile RLS.
   Regula Pastelo: fără emoji în interfață. */
(function () {
  var SB_URL = "https://mauemhmteazflyitiwzg.supabase.co";
  var SB_KEY = "sb_publishable_KUwR9UJUxF6gGnphZAk5vA_hm0ABMyX";
  var CFG = { google: true, apple: false }; // se pun pe true după configurarea în Supabase
  var AUTH_KEY = "pastelo_sb_auth", META_KEY = "pastelo_acc", PEND_KEY = "pastelo_acc_pending";
  var SKIP = { pst_langFix: 1 };

  var me = document.currentScript;
  var HUB = new URL("../", me ? me.src : location.href).href; // adresa paginii principale
  var IS_HUB = !!(me && me.hasAttribute("data-hub"));
  var CDN = new URL("vendor/supabase.js?v=2.120.1", me ? me.src : location.href).href; // biblioteca Supabase, păstrată în site

  // ---------- texte ----------
  var TX = {
    ro: { cancel: "Anulează", title: "Contul tău", pitch: "Salvează progresul și continuă pe orice dispozitiv.", google: "Continuă cu Google", apple: "Continuă cu Apple", or: "sau cu e-mailul", email: "adresa@exemplu.com", send: "Trimite codul pe e-mail", sent: "Gata! Ți-am trimis un link la {e}. Deschide-l pe acest dispozitiv.", bad: "Scrie o adresă de e-mail validă.", err: "Ceva n-a mers. Încearcă din nou peste un minut.", privacy: "Prin conectare accepți [T:Termenii]. Ce date păstrăm: [P:Confidențialitate]. Dacă ai sub 16 ani, cere acordul unui părinte.", inAs: "Conectat ca", saved: "Progres salvat", savedAt: "Salvat {t}", now: "acum", saveNow: "Salvează acum", out: "Deconectează-te", del: "Șterge contul", delQ: "Ștergi contul și progresul salvat în el? Progresul de pe acest dispozitiv rămâne.", delOk: "Contul a fost șters.", close: "Închide", btnOut: "Conectează-te și salvează progresul", btnIn: "Cont: {e}", pickT: "Ai progres în două locuri", pickP: "Pe acest dispozitiv și în cont există progres diferit. Pe care îl păstrezi?", pickCloud: "Din cont", pickLocal: "De pe acest dispozitiv", games: "{n} jocuri jucate", welcome: "Te-ai conectat. Progresul e salvat.", loaded: "Progresul din cont a fost încărcat.", offline: "Fără internet. Salvăm când revii online.", codeT: "Verifică e-mailul", codeP: "Ți-am trimis un e-mail la {e}. Ca să te conectezi în acest browser, ține apăsat pe linkul din e-mail, alege „Copiază” și lipește-l aici.", code: "Linkul sau codul din e-mail", verify: "Conectează-te", badCode: "Link sau cod greșit ori expirat. Folosește ultimul e-mail primit.", other: "Alt e-mail", resend: "Trimite din nou", resent: "Ți-am trimis un cod nou.", outOk: "Te-ai deconectat. Progresul e salvat în cont.", paste: "Lipește", busy: "Se încarcă..." },
    en: { cancel: "Cancel", title: "Your account", pitch: "Save your progress and continue on any device.", google: "Continue with Google", apple: "Continue with Apple", or: "or with email", email: "you@example.com", send: "Email me a code", sent: "Done! We sent a link to {e}. Open it on this device.", bad: "Enter a valid email address.", err: "Something went wrong. Try again in a minute.", privacy: "By signing in you accept the [T:Terms]. What data we keep: [P:Privacy]. If you are under 16, ask a parent for permission.", inAs: "Signed in as", saved: "Progress saved", savedAt: "Saved {t}", now: "just now", saveNow: "Save now", out: "Sign out", del: "Delete account", delQ: "Delete your account and the progress saved in it? Progress on this device stays.", delOk: "Your account was deleted.", close: "Close", btnOut: "Sign in and save your progress", btnIn: "Account: {e}", pickT: "Progress in two places", pickP: "This device and your account have different progress. Which one do you keep?", pickCloud: "From account", pickLocal: "From this device", games: "{n} games played", welcome: "You're signed in. Progress saved.", loaded: "Progress loaded from your account.", offline: "No internet. We'll save when you're back online.", codeT: "Check your email", codeP: "We sent an email to {e}. To sign in in this browser, press and hold the link in the email, choose “Copy” and paste it here.", code: "Link or code from the email", verify: "Sign in", badCode: "Wrong or expired link or code. Use the latest email.", other: "Different email", resend: "Send again", resent: "We sent you a new code.", outOk: "You're signed out. Your progress is saved in your account.", paste: "Paste", busy: "Loading..." },
    ru: { cancel: "Отмена", title: "Ваш аккаунт", pitch: "Сохраняйте прогресс и продолжайте на любом устройстве.", google: "Продолжить с Google", apple: "Продолжить с Apple", or: "или по эл. почте", email: "vy@primer.ru", send: "Прислать код на почту", sent: "Готово! Мы отправили ссылку на {e}. Откройте её на этом устройстве.", bad: "Введите правильный адрес эл. почты.", err: "Что-то пошло не так. Попробуйте через минуту.", privacy: "Входя, вы принимаете [T:Условия]. Какие данные мы храним: [P:Конфиденциальность]. Если вам нет 16 лет, спросите разрешения у родителей.", inAs: "Вы вошли как", saved: "Прогресс сохранён", savedAt: "Сохранено {t}", now: "только что", saveNow: "Сохранить сейчас", out: "Выйти", del: "Удалить аккаунт", delQ: "Удалить аккаунт и сохранённый в нём прогресс? Прогресс на этом устройстве останется.", delOk: "Аккаунт удалён.", close: "Закрыть", btnOut: "Войдите и сохраните прогресс", btnIn: "Аккаунт: {e}", pickT: "Прогресс в двух местах", pickP: "На этом устройстве и в аккаунте разный прогресс. Какой оставить?", pickCloud: "Из аккаунта", pickLocal: "С этого устройства", games: "Сыграно игр: {n}", welcome: "Вы вошли. Прогресс сохранён.", loaded: "Прогресс из аккаунта загружен.", offline: "Нет интернета. Сохраним, когда связь вернётся.", codeT: "Проверьте почту", codeP: "Мы отправили письмо на {e}. Чтобы войти в этом браузере, удерживайте ссылку в письме, выберите «Копировать» и вставьте её сюда.", code: "Ссылка или код из письма", verify: "Войти", badCode: "Неверная или устаревшая ссылка или код. Используйте последнее письмо.", other: "Другая почта", resend: "Отправить ещё раз", resent: "Мы отправили новый код.", outOk: "Вы вышли. Прогресс сохранён в аккаунте.", paste: "Вставить", busy: "Загрузка..." },
    es: { cancel: "Cancelar", title: "Tu cuenta", pitch: "Guarda tu progreso y sigue en cualquier dispositivo.", google: "Continuar con Google", apple: "Continuar con Apple", or: "o con tu correo", email: "tu@ejemplo.com", send: "Enviarme un código", sent: "¡Listo! Enviamos un enlace a {e}. Ábrelo en este dispositivo.", bad: "Escribe un correo válido.", err: "Algo salió mal. Inténtalo de nuevo en un minuto.", privacy: "Al iniciar sesión aceptas los [T:Términos]. Qué datos guardamos: [P:Privacidad]. Si tienes menos de 16 años, pide permiso a tus padres.", inAs: "Sesión iniciada como", saved: "Progreso guardado", savedAt: "Guardado {t}", now: "ahora", saveNow: "Guardar ahora", out: "Cerrar sesión", del: "Eliminar cuenta", delQ: "¿Eliminar tu cuenta y el progreso guardado en ella? El progreso de este dispositivo se queda.", delOk: "Tu cuenta se eliminó.", close: "Cerrar", btnOut: "Inicia sesión y guarda tu progreso", btnIn: "Cuenta: {e}", pickT: "Progreso en dos lugares", pickP: "Este dispositivo y tu cuenta tienen progresos distintos. ¿Cuál conservas?", pickCloud: "De la cuenta", pickLocal: "De este dispositivo", games: "{n} partidas jugadas", welcome: "Sesión iniciada. Progreso guardado.", loaded: "Progreso cargado desde tu cuenta.", offline: "Sin internet. Guardaremos cuando vuelvas a estar en línea.", codeT: "Revisa tu correo", codeP: "Enviamos un correo a {e}. Para entrar en este navegador, mantén pulsado el enlace del correo, elige «Copiar» y pégalo aquí.", code: "Enlace o código del correo", verify: "Entrar", badCode: "Enlace o código incorrecto o caducado. Usa el último correo.", other: "Otro correo", resend: "Enviar de nuevo", resent: "Te enviamos un código nuevo.", outOk: "Sesión cerrada. Tu progreso está guardado en tu cuenta.", paste: "Pegar", busy: "Cargando..." },
    pt: { cancel: "Cancelar", title: "Sua conta", pitch: "Salve seu progresso e continue em qualquer dispositivo.", google: "Continuar com Google", apple: "Continuar com Apple", or: "ou com seu e-mail", email: "voce@exemplo.com", send: "Enviar código por e-mail", sent: "Pronto! Enviamos um link para {e}. Abra-o neste dispositivo.", bad: "Digite um e-mail válido.", err: "Algo deu errado. Tente de novo em um minuto.", privacy: "Ao entrar, você aceita os [T:Termos]. Que dados guardamos: [P:Privacidade]. Se tiver menos de 16 anos, peça permissão aos seus pais.", inAs: "Conectado como", saved: "Progresso salvo", savedAt: "Salvo {t}", now: "agora", saveNow: "Salvar agora", out: "Sair", del: "Excluir conta", delQ: "Excluir sua conta e o progresso salvo nela? O progresso deste dispositivo continua.", delOk: "Sua conta foi excluída.", close: "Fechar", btnOut: "Entre e salve seu progresso", btnIn: "Conta: {e}", pickT: "Progresso em dois lugares", pickP: "Este dispositivo e sua conta têm progressos diferentes. Qual você mantém?", pickCloud: "Da conta", pickLocal: "Deste dispositivo", games: "{n} partidas jogadas", welcome: "Você entrou. Progresso salvo.", loaded: "Progresso carregado da sua conta.", offline: "Sem internet. Salvaremos quando você voltar.", codeT: "Confira seu e-mail", codeP: "Enviamos um e-mail para {e}. Para entrar neste navegador, toque e segure o link do e-mail, escolha “Copiar” e cole aqui.", code: "Link ou código do e-mail", verify: "Entrar", badCode: "Link ou código errado ou expirado. Use o último e-mail.", other: "Outro e-mail", resend: "Enviar de novo", resent: "Enviamos um novo código.", outOk: "Você saiu. Seu progresso está salvo na conta.", paste: "Colar", busy: "Carregando..." },
    fr: { cancel: "Annuler", title: "Ton compte", pitch: "Sauvegarde ta progression et continue sur n'importe quel appareil.", google: "Continuer avec Google", apple: "Continuer avec Apple", or: "ou par e-mail", email: "toi@exemple.fr", send: "Recevoir un code par e-mail", sent: "C'est fait ! Lien envoyé à {e}. Ouvre-le sur cet appareil.", bad: "Écris une adresse e-mail valide.", err: "Un problème est survenu. Réessaie dans une minute.", privacy: "En te connectant, tu acceptes les [T:Conditions]. Les données que nous gardons : [P:Confidentialité]. Si tu as moins de 16 ans, demande l'accord d'un parent.", inAs: "Connecté en tant que", saved: "Progression sauvegardée", savedAt: "Sauvegardé {t}", now: "à l'instant", saveNow: "Sauvegarder", out: "Se déconnecter", del: "Supprimer le compte", delQ: "Supprimer ton compte et la progression qu'il contient ? La progression sur cet appareil reste.", delOk: "Ton compte a été supprimé.", close: "Fermer", btnOut: "Connecte-toi pour sauvegarder", btnIn: "Compte : {e}", pickT: "Progression à deux endroits", pickP: "Cet appareil et ton compte ont des progressions différentes. Laquelle gardes-tu ?", pickCloud: "Du compte", pickLocal: "De cet appareil", games: "{n} parties jouées", welcome: "Tu es connecté. Progression sauvegardée.", loaded: "Progression chargée depuis ton compte.", offline: "Pas d'internet. Nous sauvegarderons à ton retour.", codeT: "Vérifie tes e-mails", codeP: "Nous avons envoyé un e-mail à {e}. Pour te connecter dans ce navigateur, appuie longuement sur le lien, choisis « Copier » et colle-le ici.", code: "Lien ou code de l'e-mail", verify: "Se connecter", badCode: "Lien ou code faux ou expiré. Utilise le dernier e-mail.", other: "Autre e-mail", resend: "Renvoyer", resent: "Nous t'avons envoyé un nouveau code.", outOk: "Tu es déconnecté. Ta progression est sauvegardée dans ton compte.", paste: "Coller", busy: "Chargement..." },
    de: { cancel: "Abbrechen", title: "Dein Konto", pitch: "Speichere deinen Fortschritt und spiel auf jedem Gerät weiter.", google: "Weiter mit Google", apple: "Weiter mit Apple", or: "oder per E-Mail", email: "du@beispiel.de", send: "Code per E-Mail senden", sent: "Fertig! Wir haben einen Link an {e} geschickt. Öffne ihn auf diesem Gerät.", bad: "Gib eine gültige E-Mail-Adresse ein.", err: "Etwas ist schiefgelaufen. Versuch es in einer Minute erneut.", privacy: "Mit der Anmeldung akzeptierst du die [T:Bedingungen]. Welche Daten wir speichern: [P:Datenschutz]. Wenn du unter 16 bist, frag deine Eltern um Erlaubnis.", inAs: "Angemeldet als", saved: "Fortschritt gespeichert", savedAt: "Gespeichert {t}", now: "gerade eben", saveNow: "Jetzt speichern", out: "Abmelden", del: "Konto löschen", delQ: "Konto und den darin gespeicherten Fortschritt löschen? Der Fortschritt auf diesem Gerät bleibt.", delOk: "Dein Konto wurde gelöscht.", close: "Schließen", btnOut: "Anmelden und Fortschritt speichern", btnIn: "Konto: {e}", pickT: "Fortschritt an zwei Orten", pickP: "Dieses Gerät und dein Konto haben unterschiedlichen Fortschritt. Welchen behältst du?", pickCloud: "Aus dem Konto", pickLocal: "Von diesem Gerät", games: "{n} Spiele gespielt", welcome: "Du bist angemeldet. Fortschritt gespeichert.", loaded: "Fortschritt aus deinem Konto geladen.", offline: "Kein Internet. Wir speichern, sobald du wieder online bist.", codeT: "Prüfe deine E-Mails", codeP: "Wir haben eine E-Mail an {e} geschickt. Um dich in diesem Browser anzumelden, halte den Link in der E-Mail gedrückt, wähle „Kopieren“ und füge ihn hier ein.", code: "Link oder Code aus der E-Mail", verify: "Anmelden", badCode: "Falscher oder abgelaufener Link oder Code. Nimm die neueste E-Mail.", other: "Andere E-Mail", resend: "Erneut senden", resent: "Wir haben dir einen neuen Code geschickt.", outOk: "Du bist abgemeldet. Dein Fortschritt ist im Konto gespeichert.", paste: "Einfügen", busy: "Wird geladen..." },
    it: { cancel: "Annulla", title: "Il tuo account", pitch: "Salva i progressi e continua su qualsiasi dispositivo.", google: "Continua con Google", apple: "Continua con Apple", or: "oppure con l'e-mail", email: "tu@esempio.it", send: "Inviami un codice", sent: "Fatto! Abbiamo inviato un link a {e}. Aprilo su questo dispositivo.", bad: "Scrivi un indirizzo e-mail valido.", err: "Qualcosa è andato storto. Riprova tra un minuto.", privacy: "Accedendo accetti i [T:Termini]. Quali dati conserviamo: [P:Privacy]. Se hai meno di 16 anni, chiedi il permesso a un genitore.", inAs: "Accesso come", saved: "Progressi salvati", savedAt: "Salvato {t}", now: "adesso", saveNow: "Salva ora", out: "Esci", del: "Elimina account", delQ: "Eliminare l'account e i progressi salvati? I progressi su questo dispositivo restano.", delOk: "Il tuo account è stato eliminato.", close: "Chiudi", btnOut: "Accedi e salva i progressi", btnIn: "Account: {e}", pickT: "Progressi in due posti", pickP: "Questo dispositivo e il tuo account hanno progressi diversi. Quali tieni?", pickCloud: "Dall'account", pickLocal: "Da questo dispositivo", games: "{n} partite giocate", welcome: "Accesso effettuato. Progressi salvati.", loaded: "Progressi caricati dal tuo account.", offline: "Niente internet. Salveremo quando tornerai online.", codeT: "Controlla l'e-mail", codeP: "Abbiamo inviato un'e-mail a {e}. Per accedere in questo browser, tieni premuto il link nell'e-mail, scegli «Copia» e incollalo qui.", code: "Link o codice dall'e-mail", verify: "Accedi", badCode: "Link o codice errato o scaduto. Usa l'ultima e-mail.", other: "Altra e-mail", resend: "Invia di nuovo", resent: "Ti abbiamo inviato un nuovo codice.", outOk: "Sei uscito. I progressi sono salvati nell'account.", paste: "Incolla", busy: "Caricamento..." }
  };
  function L() { var c = (window.PL && PL.code) || "en"; return TX[c] || TX.en; }

  // ---------- date locale ----------
  function meta() { try { return JSON.parse(localStorage.getItem(META_KEY)) || {}; } catch (e) { return {}; } }
  function setMeta(m) { try { localStorage.setItem(META_KEY, JSON.stringify(m)); } catch (e) {} }
  function snapshot() {
    var o = {};
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k && k.indexOf("pst_") === 0 && !SKIP[k]) o[k] = localStorage.getItem(k);
    }
    return o;
  }
  function hashOf(o) {
    var s = JSON.stringify(Object.keys(o).sort().map(function (k) { return [k, o[k]]; })), h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return String(h);
  }
  // progres adevărat (pagina principală scrie singură chei goale, de ex. pst_hist = [])
  function hasProgress(o) {
    if (gamesIn(o) > 0) return true;
    for (var k in o) {
      if (/^pst_(w_|wlv_|wday|day$|duels|nu_games|s10_games|pz_games|pc_games|tr_games|sd_games|sc_games|pk_games|bl_games|gf_games|pf_games|sg_games|fo_games|mz_games|xo_games)/.test(k)) return true;
      if (/^pst_(hist|badges)$/.test(k)) { try { if ((JSON.parse(o[k]) || []).length) return true; } catch (e) {} }
    }
    return false;
  }
  // după deconectare: ștergem progresul de pe dispozitiv, păstrăm doar setările dispozitivului
  var KEEP = { pst_lang: 1, pst_langFix: 1, pst_sfx: 1, pst_mus: 1, pst_sfxVol: 1, pst_musVol: 1, pst_vib: 1, pst_uitheme: 1, pst_lite: 1, pst_cb: 1, pst_ts: 1, pst_tex: 1, pst_tur: 1 };
  function clearDevice() {
    var rm = [];
    for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf("pst_") === 0 && !KEEP[k]) rm.push(k); }
    rm.forEach(function (k) { localStorage.removeItem(k); });
  }
  function gamesIn(o) { try { var g = JSON.parse(o.pst_games); return typeof g === "number" ? g : 0; } catch (e) { return 0; } }
  function applyData(d) {
    var rm = [];
    for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf("pst_") === 0 && !SKIP[k] && !(KEEP[k] && !(k in d))) rm.push(k); }   // o setare pe care contul n-o are rămâne cum era aici
    rm.forEach(function (k) { localStorage.removeItem(k); });
    for (var k2 in d) if (k2.indexOf("pst_") === 0 && typeof d[k2] === "string") localStorage.setItem(k2, d[k2]);
  }

  // ---------- Supabase (încărcat la nevoie) ----------
  var sb = null, loading = null, user = null, listeners = [], synced = false, rupt = false;   // rupt = contul e cel știut de aici, dar sesiunea nu s-a putut reînnoi (fără internet)
  function stiut() { try { var a = JSON.parse(localStorage.getItem(AUTH_KEY)); return a && a.user && a.user.id && a.refresh_token ? a.user : null; } catch (e) { return null; } }
  function lib() {
    if (sb) return Promise.resolve(sb);
    if (loading) return loading;
    loading = new Promise(function (res, rej) {
      var s = document.createElement("script");
      s.src = CDN; s.async = true;
      s.onload = function () {
        try {
          sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { storageKey: AUTH_KEY, persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "implicit" } });
          res(sb);
        } catch (e) { rej(e); }
      };
      s.onerror = function () { loading = null; rej(new Error("cdn")); };
      document.head.appendChild(s);
    });
    return loading;
  }
  // amprentă scurtă a unui număr de cont: aceeași mereu, dar din ea nu se poate afla numărul (pentru „online acum”)
  function tag(s) { var a = 5381, b = 52711, i; if (!s) return ""; for (i = 0; i < s.length; i++) { a = (a * 33 ^ s.charCodeAt(i)) >>> 0; b = (b * 31 ^ s.charCodeAt(i)) >>> 0; } return a.toString(36) + b.toString(36); }
  // Butonul „Panou admin” (#admBtn): serverul spune dacă acest cont e administrator (is_admin), întrebat cel mult o dată pe zi.
  // Aici se decide doar dacă desenăm butonul; datele din panou le dă serverul numai administratorului, deci un buton afișat greșit n-ar deschide nimic.
  var ADM = "pastelo_adm", admAsk = "";
  function admCheck() {
    var b = document.getElementById("admBtn"); if (!b) return;
    var id = user ? user.id : signedBefore ? meta().uid || "" : "", c = null;
    try { c = JSON.parse(localStorage.getItem(ADM) || "null"); } catch (e) {}
    var mine = !!(c && id && c.u === tag(id)); b.hidden = !(mine && c.a === 1);
    if (!user || !sb || admAsk === id || (mine && Date.now() - c.t < 864e5)) return;
    admAsk = id;
    // în afara apelului de autentificare, altfel biblioteca Supabase se blochează
    setTimeout(function () {
      sb.rpc("is_admin").then(function (r) {
        if (!r || r.error) return;
        try { localStorage.setItem(ADM, JSON.stringify({ u: tag(id), a: r.data === true ? 1 : 0, t: Date.now() })); } catch (e) {}
        admCheck();
      }, function () {});
    }, 0);
  }
  // ultimul e-mail folosit pe acest dispozitiv: rămâne și după ieșirea din cont, ca să fie gata completat la reconectare
  var LAST = "pastelo_last_email";
  function lastMail() { try { return localStorage.getItem(LAST) || ""; } catch (e) { return ""; } }
  // limba din contul Supabase (user_metadata.lang) ține pasul cu limba aleasă în joc, ca e-mailurile cu cod să vină în limba jucătorului
  function curLang() { try { return String((window.PL && PL.code) || JSON.parse(localStorage.getItem("pst_lang") || '"ro"')).slice(0, 2); } catch (e) { return "ro"; } }
  var langSyncing = false;
  function syncLang() {
    if (!user || !sb || langSyncing) return;
    var l = curLang(), m = user.user_metadata || {};
    if (!l || m.lang === l) return;
    langSyncing = true;
    setTimeout(function () {
      try { sb.auth.updateUser({ data: { lang: l } }).then(function (r) { langSyncing = false; if (r && r.data && r.data.user) user = r.data.user; }, function () { langSyncing = false; }); } catch (e) { langSyncing = false; }
    }, 0);
  }
  addEventListener("storage", function (e) { if (e.key === "pst_lang") syncLang(); });
  function banTxt() {
    var k = curLang();
    return ({ ro: ["Cont suspendat", "Contul tău a fost suspendat pentru încălcarea Termenilor.", "Motiv: ", "Dacă crezi că e o greșeală, scrie-ne la hello@playpastelo.com.", "Am înțeles"],
      en: ["Account suspended", "Your account has been suspended for breaking the Terms.", "Reason: ", "If you think this is a mistake, write to hello@playpastelo.com.", "OK"],
      ru: ["Аккаунт заблокирован", "Ваш аккаунт заблокирован за нарушение Условий.", "Причина: ", "Если это ошибка, напишите на hello@playpastelo.com.", "Понятно"],
      es: ["Cuenta suspendida", "Tu cuenta ha sido suspendida por incumplir los Términos.", "Motivo: ", "Si crees que es un error, escribe a hello@playpastelo.com.", "Entendido"],
      pt: ["Conta suspensa", "Sua conta foi suspensa por violar os Termos.", "Motivo: ", "Se acha que é um erro, escreva para hello@playpastelo.com.", "Entendi"],
      fr: ["Compte suspendu", "Ton compte a été suspendu pour non-respect des Conditions.", "Motif : ", "Si tu penses que c'est une erreur, écris à hello@playpastelo.com.", "Compris"],
      de: ["Konto gesperrt", "Dein Konto wurde wegen Verstoßes gegen die Bedingungen gesperrt.", "Grund: ", "Wenn du denkst, dass das ein Fehler ist, schreib an hello@playpastelo.com.", "Verstanden"],
      it: ["Account sospeso", "Il tuo account è stato sospeso per violazione dei Termini.", "Motivo: ", "Se pensi sia un errore, scrivi a hello@playpastelo.com.", "Ho capito"] })[k] || null;
  }
  function showBan(reason) {
    var t = banTxt() || banTxt.call(null) || ["Account suspended", "Your account has been suspended.", "Reason: ", "hello@playpastelo.com", "OK"];
    ensureCss();
    var m = document.createElement("div"); m.className = "accM on"; m.style.zIndex = 41;
    m.innerHTML = '<div class="card">' + IC_WARN + '<h3></h3><p class="b1"></p><p class="b2" style="font-weight:700"></p><p class="b3" style="font-size:13px"></p><button class="big"></button></div>';
    m.querySelector("h3").textContent = t[0]; m.querySelector(".b1").textContent = t[1];
    m.querySelector(".b2").textContent = reason ? t[2] + reason : ""; m.querySelector(".b3").textContent = t[3];
    m.querySelector("button").textContent = t[4];
    m.querySelector("button").onclick = function () { m.remove(); };
    document.body.appendChild(m);
  }
  var banChecked = null;
  function banCheck() {
    if (!user || !sb || rupt || banChecked === user.id) return;
    banChecked = user.id;
    setTimeout(function () {
      sb.rpc("my_ban").then(function (r) {
        if (r && r.data) {
          var why = r.data.reason || "";
          try { sb.auth.signOut({ scope: "local" }); } catch (e) {}
          user = null; setMeta({}); try { localStorage.removeItem("pastelo_own"); } catch (e) {} emit(); showBan(why);
        }
      }, function () {});
    }, 0);
  }
  function emit() { syncLang(); banCheck(); presUpdate(); sendCc(); if (user && user.email) { try { localStorage.setItem(LAST, user.email); } catch (e) {} } listeners.forEach(function (f) { try { f(user); } catch (e) {} }); admCheck(); }

  function fetchRow() {
    return sb.from("progress").select("data, updated_at").eq("user_id", user.id).maybeSingle()
      .then(function (r) { if (r.error) throw r.error; return r.data; });
  }
  var pushing = false;
  function push(force) {
    if (!sb || !user || pushing) return Promise.resolve(false);
    if (rupt) return Promise.reject(new Error("offline"));
    var snap = snapshot(), h = hashOf(snap), m = meta();
    if (!force && m.uid === user.id && m.hash === h) return Promise.resolve(false);
    pushing = true;
    var at = new Date().toISOString();
    return sb.from("progress").upsert({ user_id: user.id, data: snap, updated_at: at })
      .then(function (r) {
        pushing = false;
        if (r.error) throw r.error;
        setMeta({ uid: user.id, hash: h, at: at, email: user.email });
        emit();
        return true;
      }, function (e) { pushing = false; throw e; });
  }

  // după conectare / la pornire: potrivim progresul de aici cu cel din cont
  function reconcile() {
    var m = meta(), snap = snapshot(), h = hashOf(snap);
    return fetchRow().then(function (row) {
      var cloud = row && row.data;
      var localChanged = m.uid !== user.id || m.hash !== h;
      var cloudNewer = row && (!m.at || m.uid !== user.id || new Date(row.updated_at) > new Date(m.at));
      if (!cloud) return push(true).then(function () { if (m.uid !== user.id) toast(L().welcome); });
      if (!cloudNewer) return localChanged ? push() : null;
      // în cont e ceva mai nou
      if (!IS_HUB) return null; // în jocuri nu suprascriem nimic; rezolvăm pe pagina principală
      if (!localChanged || !hasProgress(snap)) return useCloud(row);
      if (hashOf(cloud) === h) { setMeta({ uid: user.id, hash: h, at: row.updated_at, email: user.email }); return null; }
      return choose(cloud, snap).then(function (which) { return which === "cloud" ? useCloud(row) : push(true); });
    });
  }
  function useCloud(row) {
    applyData(row.data);
    setMeta({ uid: user.id, hash: hashOf(snapshot()), at: row.updated_at, email: user.email });
    try { sessionStorage.setItem("pastelo_acc_msg", "loaded"); } catch (e) {}
    location.reload();
    return new Promise(function () {});
  }

  function start() {
    return lib().then(function () {
      sb.auth.onAuthStateChange(function (ev, session) {
        var was = user && user.id, r0 = rupt;
        /* fără internet, sesiunea expirată (o oră) nu se poate reînnoi, iar biblioteca spune „niciun cont”, deși îl ține minte. Nu e o ieșire din cont: rămâne omul conectat, cu Plus cu tot, și ne legăm când revine internetul. */
        user = session ? session.user : ev === "SIGNED_OUT" ? null : stiut(); rupt = !session && !!user;
        emit();
        if (user && !rupt && (user.id !== was && (ev === "SIGNED_IN" || ev === "INITIAL_SESSION") || r0)) {
          if (r0) setTimeout(function () { if (window.PPAY) PPAY.sync(); }, 0);
          synced = false; reconcile().catch(function () {}).then(function () { synced = true; });
          // linkul de conectare lasă #access_token=... în adresă; îl curățăm
          if (/access_token=|error_description=/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search);
        }
      });
    });
  }

  // salvare automată: la ieșirea din pagină și periodic
  function autosave() { if (user && navigator.onLine !== false) push().catch(function () {}); }
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") autosave(); });
  addEventListener("pagehide", autosave);
  addEventListener("online", function () { if (rupt && sb) setTimeout(function () { sb.auth.getSession().catch(function () {}); }, 800); });
  setInterval(autosave, 30000);

  // ---------- interfață (doar pe pagina principală) ----------
  var css = ".accM{position:fixed;inset:0;background:rgba(40,30,55,.35);display:none;padding:max(16px,env(safe-area-inset-top)) 16px max(16px,env(safe-area-inset-bottom));z-index:30;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}.accM.on{display:flex}.accM .card{width:min(92vw,370px);margin:auto;padding:22px;text-align:center;animation:pop .25s var(--ease-out,ease)}.accM h3{margin:0 0 6px;font-size:22px;font-weight:900}.accM p{color:var(--mut);margin:6px 0;font-size:14px}.accM .accIc{width:64px;height:64px;margin:0 auto 8px;display:block}.accM input{width:100%;font:inherit;font-weight:800;text-align:center;padding:12px;border-radius:var(--r-sm,14px);border:2px solid var(--cell);background:var(--bg);color:var(--ink);user-select:text;margin-top:6px}.accM .big{margin-top:10px;width:100%}.accM .ghost{background:var(--cell);color:var(--ink)}.accM .prov{display:flex;align-items:center;justify-content:center;gap:10px;background:var(--bg);color:var(--ink);border:2px solid var(--cell)}.accM .prov svg{width:20px;height:20px}.accM .or{display:flex;align-items:center;gap:10px;margin:14px 0 4px;color:var(--mut);font-size:13px;font-weight:800}.accM .or:before,.accM .or:after{content:'';flex:1;height:2px;background:var(--cell);border-radius:2px}.accM .msg{min-height:20px;font-weight:800}.accM .msg.ok{color:var(--ink)}.accM .tiny{font-size:12.5px;line-height:1.4}.accM .tiny a{color:inherit}.accM .lnk{background:none;border:0;color:var(--mut);font:inherit;font-size:13px;font-weight:800;text-decoration:underline;margin-top:12px;cursor:pointer;font-variant-numeric:tabular-nums}.accM .big:disabled,.accM .lnk:disabled{opacity:.6;cursor:default}.accM .lnk:disabled{text-decoration:none}.accM .own{display:inline-flex;align-items:center;gap:10px;text-align:left;margin:8px auto 4px;padding:8px 16px 8px 10px;border-radius:16px;background:var(--bg);color:var(--ink)}.accM .own[hidden]{display:none}.accM .own .ownI svg{width:26px;height:26px;display:block}.accM .own b{display:block;font-weight:900;font-size:15px}.accM .own small{display:block;font-weight:700;font-size:12px;color:var(--mut)}.accM .who{font-weight:900;word-break:break-all;color:var(--ink)}.accM .pasteRow{display:flex;gap:8px;align-items:stretch}.accM .pasteRow input{flex:1;min-width:0;font-size:15px}.accM .pasteRow .big{width:auto;margin:6px 0 0;padding:0 14px;font-size:14px}.accM .two{display:grid;gap:8px;margin-top:10px}.accM .two .big{margin:0;display:flex;flex-direction:column;align-items:center;gap:2px}.accM .two small{font-size:12px;opacity:.75;font-weight:800}";
  // pictograme desenate (fără emoji)
  var IC_CLOUD = '<svg class="accIc" viewBox="0 0 64 64" aria-hidden="true"><path d="M18 46h28a10 10 0 0 0 1-19.9A14 14 0 0 0 20 24a11 11 0 0 0-2 22z" fill="var(--p0,#7ec8e3)"/><circle cx="27" cy="35" r="2.6" fill="var(--ink,#3a3047)"/><circle cx="39" cy="35" r="2.6" fill="var(--ink,#3a3047)"/><path d="M29 40q4 3 8 0" stroke="var(--ink,#3a3047)" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M48 14l1.6 3.4L53 19l-3.4 1.6L48 24l-1.6-3.4L43 19l3.4-1.6z" fill="var(--p4,#ffe28a)"/></svg>';
  var IC_G = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 2.9-2.2 5.4-4.7 7.1l7.6 5.9c4.4-4.1 6.9-10.1 6.9-17.5z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>';
  var IC_A = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.4 12.6c0-2.5 2-3.7 2.1-3.8-1.2-1.7-3-1.9-3.6-2-1.5-.2-3 .9-3.8.9s-2-.9-3.3-.9C6.1 6.9 4.5 7.9 3.6 9.5c-1.8 3.2-.5 7.9 1.3 10.5.9 1.3 1.9 2.7 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.3.8c1.4 0 2.3-1.3 3.1-2.6 1-1.5 1.4-2.9 1.4-3-.1 0-2.8-1.1-2.8-4.4zM14 5.1c.7-.9 1.2-2 1-3.1-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.2-.5 2.9-1.4z"/></svg>';

  var box = null, msgTimer = null;
  var IC_WARN = '<svg class="accIc" viewBox="0 0 64 64" aria-hidden="true"><path d="M18 46h28a10 10 0 0 0 1-19.9A14 14 0 0 0 20 24a11 11 0 0 0-2 22z" fill="var(--p3,#ffb2c8)"/><circle cx="27" cy="35" r="2.6" fill="var(--ink,#3a3047)"/><circle cx="39" cy="35" r="2.6" fill="var(--ink,#3a3047)"/><path d="M28.5 42q4.5-3 9 0" stroke="var(--ink,#3a3047)" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M22 28.5l5 2M42 28.5l-5 2" stroke="var(--ink,#3a3047)" stroke-width="2.2" stroke-linecap="round"/></svg>';
  // întrebare cu Da / Nu, desenată în pagină → Promise<true|false>
  function ask(msg, okT, noT, soft) {   // soft = întrebare obișnuită (nor vesel, buton simplu), nu avertisment
    ensureCss();
    return new Promise(function (res) {
      var m = document.createElement("div"); m.className = "accM on"; m.style.zIndex = 40;
      m.innerHTML = '<div class="card">' + (soft ? IC_CLOUD : IC_WARN) + '<p style="color:var(--ink);font-size:16px;font-weight:700;margin:4px 0 16px"></p><button class="big" data-ok' + (soft ? "" : ' style="background:#ff9eae;color:#3d2a33"') + '></button><button class="big" data-no style="margin-top:10px;background:var(--cell);color:var(--ink)"></button></div>';
      m.querySelector("p").textContent = msg; m.querySelector("[data-ok]").textContent = okT; m.querySelector("[data-no]").textContent = noT;
      function done(v) { m.remove(); document.removeEventListener("keydown", key); res(v); }
      function key(e) { if (e.key === "Escape") done(false); }
      m.querySelector("[data-ok]").onclick = function () { done(true); };
      m.querySelector("[data-no]").onclick = function () { done(false); };
      m.addEventListener("click", function (e) { if (e.target === m) done(false); });
      document.addEventListener("keydown", key);
      document.body.appendChild(m); m.querySelector("[data-no]").focus();
    });
  }
  function el(h) { var d = document.createElement("div"); d.innerHTML = h; return d.firstChild; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var cssOn = false;
  function ensureCss() { if (cssOn) return; cssOn = true; var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st); }
  function ensureBox() {
    if (box) return box;
    ensureCss();
    box = el('<div class="accM" role="dialog" aria-modal="true"><div class="card"></div></div>');
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    document.body.appendChild(box);
    return box;
  }
  function close() { if (box) box.classList.remove("on"); }
  function toast(s) {
    var t = document.getElementById("toast");
    if (!t) return;
    t.textContent = s; t.classList.add("on");
    clearTimeout(msgTimer); msgTimer = setTimeout(function () { t.classList.remove("on"); }, 2600);
  }
  function ago(iso) {
    var x = L(); if (!iso) return "";
    var s = (Date.now() - new Date(iso)) / 1000;
    if (s < 60) return x.savedAt.replace("{t}", x.now);
    try { return x.savedAt.replace("{t}", new Intl.RelativeTimeFormat((window.PL && PL.loc) || "en", { numeric: "auto" }).format(-Math.round(s < 3600 ? s / 60 : s < 86400 ? s / 3600 : s / 86400), s < 3600 ? "minute" : s < 86400 ? "hour" : "day")); }
    catch (e) { return x.saved; }
  }

  // codul trimis pe e-mail: îl ținem minte o oră, ca jucătorul să poată reveni la pasul cu codul
  function pending() { try { var p = JSON.parse(localStorage.getItem(PEND_KEY)); return p && Date.now() - p.t < 36e5 ? p : null; } catch (e) { return null; } }
  function setPending(e) { try { if (e) localStorage.setItem(PEND_KEY, JSON.stringify({ e: e, t: Date.now() })); else localStorage.removeItem(PEND_KEY); } catch (er) {} }
  function LIM() {
    var k = (window.PL && PL.code) || "ro"; k = String(k).slice(0, 2);
    return ({ ro: "Am trimis prea multe e-mailuri într-o oră. Încearcă din nou peste aproximativ o oră. Dacă ai deja un e-mail, folosește linkul din cel mai nou.",
      en: "Too many emails sent this hour. Try again in about an hour. If you already have an email, use the link in the newest one.",
      ru: "Слишком много писем за час. Попробуйте примерно через час. Если письмо уже пришло, используйте ссылку из самого нового.",
      es: "Se enviaron demasiados correos en una hora. Inténtalo de nuevo en una hora. Si ya tienes un correo, usa el enlace del más reciente.",
      pt: "Foram enviados e-mails demais nesta hora. Tente de novo em cerca de uma hora. Se já tem um e-mail, use o link do mais recente.",
      fr: "Trop d'e-mails envoyés en une heure. Réessaie dans environ une heure. Si tu as déjà un e-mail, utilise le lien du plus récent.",
      de: "Zu viele E-Mails in dieser Stunde. Versuch es in etwa einer Stunde erneut. Wenn du schon eine E-Mail hast, nutze den Link aus der neuesten.",
      it: "Troppe email inviate in un'ora. Riprova tra circa un'ora. Se hai già un'email, usa il link della più recente." })[k] || "Too many emails sent this hour. Try again in about an hour.";
  }
  // Cloudflare Turnstile: verificare anti-robot înainte de trimiterea codului pe e-mail (de obicei invizibilă)
  var TS_KEY = "0x4AAAAAAG7J7KbfdFYHv2rk", tsLoad = null, tsBox = null, tsId = null, tsTok = null, tsWait = [], tsFail = false;
  function tsFlush(t) { var w = tsWait; tsWait = []; w.forEach(function (f) { f(t); }); }
  function tsScript() {
    if (window.turnstile) return Promise.resolve();
    if (tsLoad) return tsLoad;
    tsLoad = new Promise(function (res, rej) {
      var sc = document.createElement("script");
      sc.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; sc.async = true;
      sc.onload = function () { res(); }; sc.onerror = function () { tsLoad = null; rej(new Error("ts")); };
      document.head.appendChild(sc);
    });
    return tsLoad;
  }
  function tsMount(el) {
    tsBox = el; tsTok = null; tsId = null;
    tsScript().then(function () {
      if (!tsBox || !document.body.contains(tsBox)) return;
      try {
        tsId = turnstile.render(tsBox, {
          sitekey: TS_KEY, appearance: "interaction-only", size: "flexible", language: curLang(),
          theme: document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "auto",
          callback: function (t) { tsTok = t; tsFail = false; tsFlush(t); },
          "expired-callback": function () { tsTok = null; }, "error-callback": function () { tsTok = null; tsFail = true; tsFlush(null); }
        });
      } catch (e) { tsFail = true; tsFlush(null); }
    }).catch(function () { tsFail = true; tsFlush(null); });
  }
  function tsToken() {
    if (tsTok) { var t = tsTok; tsTok = null; return Promise.resolve(t); }
    if (tsFail || !tsBox) return Promise.resolve(null);
    return new Promise(function (res) {
      var done = false, fin = function (t) { if (done) return; done = true; tsTok = null; res(t || null); };
      tsWait.push(fin);
      setTimeout(function () { fin(null); }, 12000);
    });
  }
  function tsReset() { try { if (window.turnstile && tsId != null) turnstile.reset(tsId); } catch (e) {} }
  function sendCode(e) {
    return tsToken().then(function (tok) { return sendCode2(e, tok); }).then(function (r) { tsReset(); return r; }, function (er) { tsReset(); throw er; });
  }
  function sendCode2(e, tok) {
    return sb.auth.signInWithOtp({ email: e, options: { captchaToken: tok || undefined, emailRedirectTo: HUB, shouldCreateUser: true, data: { lang: String((window.PL && PL.code) || (function () { try { return JSON.parse(localStorage.getItem("pst_lang") || "\"ro\""); } catch (e) { return "ro"; } })()).slice(0, 2) } } }).then(function (r) { if (!r.error) return true; var e = r.error; return (e.status === 429 || /rate.?limit|over_email/i.test((e.code || "") + " " + (e.message || ""))) ? "limit" : false; }, function () { return false; });
  }

  // Termeni și Confidențialitate, cu linkuri, sub butoanele de conectare
  function legal(t) {
    return t.replace(/\[([TP]):(.+?)\]/g, function (_, k, w) { return '<a href="' + HUB + (k === "T" ? "termeni/" : "confidentialitate/") + '" target="_blank" rel="noopener">' + w + "</a>"; });
  }

  function render() {
    if (user) setPending(null);
    var x = L(), c = ensureBox().firstChild, h;
    if (user) {
      h = IC_CLOUD + "<h3>" + x.title + "</h3><p>" + x.inAs + '</p><p class="who">' + esc(user.email || "") + '</p><div class="own" id="accOwn" hidden></div><p class="msg ok" id="accMsg">' + esc(ago(meta().at)) + "</p>" +
        '<button class="big" id="accSave">' + x.saveNow + '</button><button class="big ghost" id="accOut">' + x.out + '</button><button class="big ghost" id="accClose">' + x.close + '</button><br><button class="lnk" id="accDel">' + x.del + "</button>";
    } else if (pending()) {
      h = IC_CLOUD + "<h3>" + x.codeT + "</h3><p>" + esc(x.codeP).replace("{e}", '<b class="who">' + esc(pending().e) + "</b>") + "</p>" +
        '<div class="pasteRow"><input id="accCode" type="text" autocomplete="one-time-code" autocapitalize="off" spellcheck="false" placeholder="' + x.code + '">' +
        (navigator.clipboard && navigator.clipboard.readText ? '<button class="big ghost" id="accPaste">' + x.paste + "</button>" : "") + "</div>" +
        '<button class="big" id="accVer">' + x.verify + '</button><p class="msg" id="accMsg"></p>' +
        '<div id="accTs" style="display:flex;justify-content:center;margin:6px 0 0"></div><button class="lnk" id="accRe">' + x.resend + '</button> &nbsp; <button class="lnk" id="accOther">' + x.other + '</button><button class="big ghost" id="accClose">' + x.close + "</button>";
    } else {
      // în browserul din Messenger, Instagram, Facebook… Google nu lasă conectarea: rămâne codul pe e-mail
      var goo = CFG.google && !/FBAN|FBAV|FB_IAB|Messenger|Instagram|musical_ly|Bytedance|Snapchat/i.test(navigator.userAgent || "");
      h = IC_CLOUD + "<h3>" + x.title + "</h3><p>" + x.pitch + "</p>" +
        (goo ? '<button class="big prov" id="accG">' + IC_G + x.google + "</button>" : "") +
        (CFG.apple ? '<button class="big prov" id="accA">' + IC_A + x.apple + "</button>" : "") +
        (goo || CFG.apple ? '<div class="or">' + x.or + "</div>" : "") +
        '<input id="accMail" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="' + x.email + '" value="' + esc(lastMail()) + '">' +
        '<div id="accTs" style="display:flex;justify-content:center;margin:6px 0 0"></div><button class="big" id="accSend">' + x.send + '</button><p class="msg" id="accMsg"></p><p class="tiny">' + legal(x.privacy) + '</p><button class="big ghost" id="accClose">' + x.close + "</button>";
    }
    c.innerHTML = h;
    // newsletter (shared/newsletter.js): bifa la conectare / comutatorul în cont
    try { if (window.PNEWS) PNEWS.mount(c, !!user); } catch (e) {}
    // ce are contul: Pastelo Plus / fără reclame, cumpărat sau primit cadou (shared/pay.js)
    try { if (user && window.PPAY) PPAY.mount(); } catch (e) {}
    var $ = function (id) { return document.getElementById(id); }, say = function (s) { var m = $("accMsg"); if (m) m.textContent = s; };
    $("accClose").onclick = close;
    if (user) {
      $("accSave").onclick = function () { var b = this; b.disabled = true; say(x.busy); push(true).then(function () { say(ago(meta().at)); }, function () { say(navigator.onLine === false ? x.offline : x.err); }).then(function () { b.disabled = false; }); };
      // deconectare: întâi salvăm în cont; apoi dispozitivul revine la un jucător nou (rămân doar setările dispozitivului)
      $("accOut").onclick = function () {
        $("accOut").disabled = true; say(x.busy);
        push(true).then(function () {
          return sb.auth.signOut({ scope: "local" }).catch(function () {});
        }).then(function () {
          try { localStorage.removeItem(AUTH_KEY); localStorage.removeItem(ADM); localStorage.removeItem("pastelo_own"); } catch (e) {}
          setMeta({}); clearDevice(); user = null;
          try { sessionStorage.setItem("pastelo_acc_msg", "outOk"); } catch (e) {}
          location.reload();
        }, function () { $("accOut").disabled = false; say(navigator.onLine === false ? x.offline : x.err); });
      };
      $("accDel").onclick = function () {
        ask(x.delQ + (window.PPAY && PPAY.paid && PPAY.paid() ? " " + (DELP[(window.PL && PL.code) || "en"] || DELP.en) : ""), x.del, x.cancel).then(function (yes) { if (yes) delAcc(); });
      };
      var DELP = {"ro": "Pierzi și ce ai cumpărat.", "en": "You also lose what you bought.", "ru": "Вы потеряете и свои покупки.", "es": "También pierdes lo que has comprado.", "pt": "Você também perde o que comprou.", "fr": "Tu perds aussi ce que tu as acheté.", "de": "Du verlierst auch, was du gekauft hast.", "it": "Perdi anche ciò che hai acquistato."};
      var delAcc = function () {
        sb.rpc("delete_my_account").then(function (r) {
          if (r.error) return sb.from("progress").delete().eq("user_id", user.id);
        }).then(function () { return sb.auth.signOut(); }).then(function () { setMeta({}); try { localStorage.removeItem(LAST); localStorage.removeItem("pastelo_own"); } catch (e) {} user = null; emit(); render(); toast(x.delOk); }, function () { say(x.err); });
      };
    } else if (pending()) {
      var pe = pending().e;
      // se acceptă linkul din e-mail (lipit) sau codul din cifre
      // Enter, butonul și lipirea linkului pot porni toate odată, iar codul e bun o singură dată: verificăm o dată
      var ver = function () {
        var bt = $("accVer"); if (!bt || bt.disabled) return;
        var raw = $("accCode").value.trim(), str = raw, req = null;
        for (var i = 0; i < 3 && /%3D|%26/i.test(str); i++) { try { str = decodeURIComponent(str); } catch (e) { break; } }
        var tk = str.match(/[?&#]token=([A-Za-z0-9_\-]+)/), ty = str.match(/[?&#]type=([a-z_]+)/);
        if (tk) req = { token_hash: tk[1], type: ty && ty[1] === "signup" ? "signup" : "magiclink" };
        else { var code = raw.replace(/\D/g, ""); if (code.length >= 6) req = { email: pe, token: code, type: "email" }; }
        if (!req) { say(x.badCode); return; }
        bt.disabled = true; say(x.busy);
        sb.auth.verifyOtp(req).then(function (r) {
          bt.disabled = false;
          if (r.error) { if (/banned/i.test((r.error.code || "") + " " + (r.error.message || ""))) { close && close(); showBan(""); return; } say(navigator.onLine === false ? x.offline : x.badCode); return; }
          setPending(null);
          user = r.data && r.data.user || user; render();
        }, function () { bt.disabled = false; say(navigator.onLine === false ? x.offline : x.err); });
      };
      $("accVer").onclick = ver;
      $("accCode").onkeydown = function (ev) { if (ev.key === "Enter") ver(); };
      $("accCode").oninput = function () { if (/token=|token%3D/i.test(this.value)) ver(); };
      if ($("accPaste")) $("accPaste").onclick = function () { navigator.clipboard.readText().then(function (t) { $("accCode").value = (t || "").trim(); if ($("accCode").value) ver(); }, function () { $("accCode").focus(); }); };
      tsMount($("accTs"));
      // „Trimite din nou” merge la un minut după ultimul e-mail (serverul îl refuză mai repede); cât mai e de așteptat se vede lângă text
      var re = $("accRe"), cool = function () {
        if (!document.body.contains(re)) return;
        var p = pending(), d = p ? Date.now() - p.t : -1, s = d < 0 ? 0 : Math.ceil(60 - d / 1000);
        re.disabled = s > 0; re.textContent = x.resend + (s > 0 ? " (" + s + ")" : ""); if (s > 0) setTimeout(cool, 1000);
      };
      cool();
      re.onclick = function () {
        re.disabled = true; say(x.busy);
        sendCode(pe).then(function (ok) { if (ok === true) setPending(pe); say(ok === true ? x.resent : ok === "limit" ? LIM() : x.err); cool(); }, function () { say(x.err); cool(); });
      };
      $("accOther").onclick = function () { setPending(null); render(); };
      setTimeout(function () { try { $("accCode").focus(); } catch (e) {} }, 50);
    } else {
      var send = function () {
        var b = $("accSend"); if (!b || b.disabled) return;   // Enter și butonul, sau o apăsare dublă: un singur e-mail
        var e = $("accMail").value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) { say(x.bad); return; }
        b.disabled = true; say(x.busy);
        sendCode(e).then(function (ok) {
          b.disabled = false;
          if (ok !== true) { say(ok === "limit" ? LIM() : navigator.onLine === false ? x.offline : x.err); return; }
          setPending(e); render();
        }, function () { b.disabled = false; say(x.err); });
      };
      $("accSend").onclick = send;
      tsMount($("accTs"));
      $("accMail").onkeydown = function (ev) { if (ev.key === "Enter") send(); };
      // „select_account”: Google arată mereu lista de conturi; altfel intră singur cu ultimul folosit și nu poți alege altul
      if ($("accG")) $("accG").onclick = function () { started(); sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: HUB, queryParams: { prompt: "select_account" } } }); };
      if ($("accA")) $("accA").onclick = function () { started(); sb.auth.signInWithOAuth({ provider: "apple", options: { redirectTo: HUB } }); };
    }
  }
  function open() {
    var b = ensureBox(); b.classList.add("on");
    b.firstChild.innerHTML = "<p>" + L().busy + "</p>";
    start().then(render, function () { b.firstChild.innerHTML = "<p>" + L().err + '</p><button class="big ghost" id="accClose">' + L().close + "</button>"; document.getElementById("accClose").onclick = close; });
  }
  function choose(cloud, local) {
    var x = L();
    return new Promise(function (res) {
      var b = ensureBox(); b.classList.add("on");
      b.firstChild.innerHTML = IC_CLOUD + "<h3>" + x.pickT + "</h3><p>" + x.pickP + '</p><div class="two"><button class="big" id="accPc">' + x.pickCloud + "<small>" + x.games.replace("{n}", gamesIn(cloud)) + '</small></button><button class="big ghost" id="accPl">' + x.pickLocal + "<small>" + x.games.replace("{n}", gamesIn(local)) + "</small></button></div>";
      document.getElementById("accPc").onclick = function () { close(); res("cloud"); };
      document.getElementById("accPl").onclick = function () { close(); res("local"); toast(x.welcome); };
    });
  }

  // ---------- pornire ----------
  var signedBefore = false;
  try { signedBefore = !!localStorage.getItem(AUTH_KEY); } catch (e) {}
  // Un link pus de altcineva (…#access_token=…) te-ar putea conecta pe ascuns în contul lui. Dacă aici nu ai pornit tu o conectare în ultima oră, întrebăm întâi.
  var OA = "pastelo_oauth", begun = 0;
  function started() { try { localStorage.setItem(OA, String(Date.now())); } catch (e) {} }
  try { begun = +localStorage.getItem(OA) || 0; if (begun) localStorage.removeItem(OA); } catch (e) {}
  var LNK = {
    ro: ["Linkul acesta te conectează ca {e}. Continui?", "Da, conectează-mă", "Nu"], en: ["This link signs you in as {e}. Continue?", "Yes, sign me in", "No"],
    ru: ["Эта ссылка выполнит вход как {e}. Продолжить?", "Да, войти", "Нет"], es: ["Este enlace inicia tu sesión como {e}. ¿Continuar?", "Sí, entrar", "No"],
    pt: ["Este link conecta você como {e}. Continuar?", "Sim, entrar", "Não"], fr: ["Ce lien te connecte en tant que {e}. Continuer ?", "Oui, me connecter", "Non"],
    de: ["Dieser Link meldet dich als {e} an. Fortfahren?", "Ja, anmelden", "Nein"], it: ["Questo link ti fa accedere come {e}. Continuare?", "Sì, accedi", "No"]
  };
  function linkMail(h) { try { var p = /access_token=([^&]+)/.exec(h)[1].split(".")[1].replace(/-/g, "+").replace(/_/g, "/"); return String(JSON.parse(decodeURIComponent(escape(atob(p)))).email || "").slice(0, 80) || "?"; } catch (e) { return "?"; } }
  var fromLink = /access_token=|error_description=/.test(location.hash);
  if (/access_token=/.test(location.hash) && !(Date.now() - begun < 36e5) && !pending()) {
    var lh = location.hash, base = location.pathname + location.search; fromLink = false;
    try { history.replaceState(null, "", base); } catch (e) {}   // biblioteca de conectare nu vede cheia din adresă până nu răspunzi
    var askLink = function () {
      var t = LNK[curLang()] || LNK.en;
      ask(t[0].replace("{e}", linkMail(lh)), t[1], t[2], true).then(function (y) { if (!y) return; started(); try { history.replaceState(null, "", base + lh); } catch (e) {} location.reload(); });
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", askLink); else askLink();
  }
  if (signedBefore || fromLink) start().catch(function () {});
  if (IS_HUB) {
    try {
      var msg = sessionStorage.getItem("pastelo_acc_msg");
      if (msg) { sessionStorage.removeItem("pastelo_acc_msg"); addEventListener("load", function () { setTimeout(function () { toast(L()[msg] || ""); }, 400); }); }
    } catch (e) {}
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", admCheck); else admCheck();

  // Cine intră acum prima dată n-a știut termenii vechi, deci anunțul „Termenii s-au schimbat” (index.html, până pe 8 ianuarie) nu e pentru el (v343).
  try { if (!signedBefore && !localStorage.getItem("pastelo_gid") && !Object.keys(localStorage).some(function (k) { return /^pst_(\w+_)?games$|^pst_w_stats_/.test(k); })) localStorage.setItem("pastelo_terms_0108", "1"); } catch (e) {}

  // De unde a venit jucătorul prima dată: linkurile noastre de promovare au „?de=tiktok”, „?de=facebook” etc. Se ține doar prima sursă; dacă omul a mai fost pe site, nu se schimbă nimic.
  try {
    var deQ = (location.search.match(/[?&]de=([a-z0-9-]{2,20})(?:&|$)/) || [])[1];
    if (deQ && !localStorage.getItem("pastelo_gid") && !localStorage.getItem("pastelo_src")) localStorage.setItem("pastelo_src", deQ);
    if (deQ && history.replaceState) history.replaceState(history.state, "", location.pathname + location.search.replace(/([?&])de=[^&]*(&|$)/, function (a, b, c) { return c ? b : ""; }) + location.hash);
  } catch (e) {}

  // Jucători fără cont (invitați): un identificator aleator al dispozitivului și un rezumat al progresului
  // (fără e-mail sau alte date personale), ca să apară în panoul de admin. Se trimite cel mult o dată la 10 minute.
  // Pasul (v341), ca să deosebim oamenii de roboți: 0 = doar s-a deschis pagina, 1 = a atins ceva, 2 = a început un joc (trei atingeri în el), 3 = a terminat un joc.
  var ST = "pastelo_pas", STS = "pastelo_past", nAt = 0, pasT = 0, t0 = Date.now();
  function inJoc() { return !IS_HUB && !!document.querySelector('script[src*="shared/daily.js"]'); }
  function pas() {
    try {
      var v = +localStorage.getItem(ST) || 0; if (nAt) v = Math.max(v, nAt > 2 && inJoc() ? 2 : 1);
      for (var i = 0; v < 3 && i < localStorage.length; i++) { var k = localStorage.key(i); if (/^pst_(\w+_)?games$/.test(k) && +localStorage.getItem(k) > 0) v = 3; else if (/^pst_w_stats_/.test(k)) { var s = JSON.parse(localStorage.getItem(k)); if (s && +s.played > 0) v = 3; } }
      if (v > (+localStorage.getItem(ST) || 0)) localStorage.setItem(ST, String(v)); return v;
    } catch (e) { return 0; }
  }
  function pasNou() { try { return pas() > (+localStorage.getItem(STS) || 0); } catch (e) { return false; } }
  function atins(e) { if (!e.isTrusted) return; nAt++; if (nAt !== 1 && nAt !== 3 || Date.now() - t0 < 4500) return; clearTimeout(pasT); pasT = setTimeout(function () { if (pasNou()) guestPing(); }, 300); }
  addEventListener("pointerdown", atins, true); addEventListener("keydown", atins, true);
  function guestPing(fin) {   // fin = 1: pagina se închide (actualizează progresul, dar nu e o intrare nouă)
    try {
      if (user || signedBefore || !window.fetch) return;
      var now = Date.now(), lastP = +localStorage.getItem("pastelo_gping") || 0;
      if (now - lastP < 10 * 60e3 && !pasNou()) return;
      var gid = getGid();
      var J = function (k, d) { try { var v = localStorage.getItem("pst_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
      var num = function (v) { return typeof v === "number" && isFinite(v) ? v : 0; };
      var ws = function (n) { var o = { played: 0, won: 0 }; ["ro", "en", "ru", "es", "pt", "fr", "de", "it"].forEach(function (l) { var s = J("w_stats_" + l + n, null) || {}; o.played += num(s.played); o.won += num(s.won); }); return o; };   // toate limbile
      var b = J("badges", []), h = J("hist", []);
      var d = {
        nm: String(J("lbName", "") || "").slice(0, 24), lang: String(J("lang", "") || "").slice(0, 5),
        b_best: num(J("best", 0)), b_games: num(J("games", 0)), b_lines: num(J("life", 0)),
        w_level: num(J("w_level", 0)), w_played: num(ws(5).played) + num(ws(6).played) + num(ws(7).played), w_won: num(ws(5).won) + num(ws(6).won) + num(ws(7).won),
        n_games: num(J("nu_games", 0)), n_maxlv: num(J("nu_maxlv", 0)), s_games: num(J("s10_games", 0)), p_games: num(J("pz_games", 0)), d_games: num(J("pc_games", 0)), t_games: num(J("tr_games", 0)), u_games: num(J("sd_games", 0)), k_games: num(J("sc_games", 0)), q_games: num(J("pk_games", 0)), i_games: num(J("bl_games", 0)), g_games: num(J("gf_games", 0)), f_games: num(J("pf_games", 0)), l_games: num(J("sg_games", 0)), o_games: num(J("fo_games", 0)), m_games: num(J("mz_games", 0)),
        badges: Array.isArray(b) ? b.length : 0, days: Array.isArray(h) ? h.length : 0,
        plus: J("plus", false) === true, page: IS_HUB ? "hub" : location.pathname.split("/").filter(Boolean).filter(function (x) { return x !== "index.html"; }).slice(-1)[0] || "",
        app: ((window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true) ? 1 : 0,
        push: localStorage.getItem("pastelo_push") ? 1 : 0, src: localStorage.getItem("pastelo_src") || "", cc: CC, bot: BOT ? 1 : 0, st: pas()
      };
      if (fin === 1) d.fin = 1;
      localStorage.setItem("pastelo_gping", String(now)); localStorage.setItem(STS, String(d.st));
      fetch(SB_URL + "/rest/v1/rpc/guest_ping", { method: "POST", keepalive: true,
        headers: { "Content-Type": "application/json", apikey: SB_KEY },
        body: JSON.stringify({ gid: gid, d: d }) }).catch(function () {});
    } catch (e) {}
  }

  // „Online acum” pentru panoul de admin: fiecare pagină deschisă se anunță pe canalul Realtime „pastelo-online”
  // (tip cont/invitat, o amprentă, pagina, dacă e aplicația instalată și starea duelului).
  function getGid() {
    var gid = localStorage.getItem("pastelo_gid");
    if (!gid || !/^[0-9a-f-]{36}$/.test(gid)) {
      gid = (crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === "x" ? r : (r & 3 | 8)).toString(16); }));
      localStorage.setItem("pastelo_gid", gid);
    }
    return gid;
  }
  // țara din care se intră: o spune Cloudflare la /cdn-cgi/trace (adresa noastră, fără alt serviciu); păstrăm doar codul țării, o dată pe zi
  var CC = "", BOT = /Claude-Agent|HeadlessChrome/i.test(navigator.userAgent);
  function dayS() { return new Date().toISOString().slice(0, 10); }
  function country() {
    try { var o = JSON.parse(localStorage.getItem("pastelo_cc") || "null"); if (o && o.d === dayS() && /^[A-Z][A-Z0-9]$/.test(o.c)) CC = o.c; } catch (e) {}
    if (CC) { sendCc(); return; }
    fetch("/cdn-cgi/trace", { cache: "no-store" }).then(function (r) { return r.ok ? r.text() : ""; }).then(function (t) {
      var m = /^loc=([A-Z][A-Z0-9])\s*$/m.exec(t); if (!m) return; CC = m[1]; try { localStorage.setItem("pastelo_cc", JSON.stringify({ c: CC, d: dayS() })); } catch (e) {} sendCc();
    }).catch(function () {});
  }
  function sendCc() {   // la cont: o dată pe zi sau când se schimbă
    if (!user || !CC || !sb) return; var k = user.id.slice(0, 8) + CC + dayS(); try { if (localStorage.getItem("pastelo_ccs") === k) return; } catch (e) {}
    sb.rpc("set_cc", { c: CC }).then(function (r) { if (!r.error) try { localStorage.setItem("pastelo_ccs", k); } catch (e) {} });
  }
  var pres = null, presT = Date.now(), presOn = false, presW = null, presS = "";
  // Canalul e văzut de toate paginile deschise, așa că pe el nu pleacă nimic personal: nici numele, nici țara, nici numărul contului sau al
  // dispozitivului (cu numărul dispozitivului cineva ar putea juca în locul tău). Doar o amprentă; restul îl știe panoul de admin de la server.
  function presId() { return user ? tag(user.id) : getGid().slice(0, 8); }
  window.__presId = presId;
  function presPayload() {
    var pg = IS_HUB ? "hub" : (location.pathname.split("/").filter(Boolean).filter(function (x) { return x !== "index.html"; }).slice(-1)[0] || "hub");
    var app = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
    // d = starea duelului live (pusă de blocuri/live.js), a = jocul e deschis ca aplicație instalată
    return { k: user ? "acc" : "gst", id: presId(), p: pg, t: presT, a: app ? 1 : 0, b: BOT ? 1 : 0, d: window.__presDuel || null };
  }
  function presStart() {
    if (pres || !window.WebSocket) return;
    lib().then(function () {
      if (pres) return;
      pres = sb.channel("pastelo-online", { config: { presence: { key: Math.random().toString(36).slice(2, 10) } } });
      pres.subscribe(function (st) { presOn = st === "SUBSCRIBED"; presS = ""; if (presOn) presSend(); else if (st === "CLOSED") { pres = null; setTimeout(presStart, 15000); } });
    }).catch(function () {});
  }
  var presU = 0;
  function presSend() {
    clearTimeout(presW); presW = null; if (!presOn) return;
    var p = presPayload(), s = JSON.stringify(p); if (s === presS) return; presS = s; presU = Date.now();
    try { Promise.resolve(pres.track(p)).then(function (r) { if (r !== "ok" && presS === s) presS = ""; }, function () { presS = ""; }); } catch (e) { presS = ""; }
  }
  // schimbările venite una după alta (conectare, nume, scor în duel) pleacă împreună, iar dacă nu s-a schimbat nimic nu pleacă nimic
  function presUpdate() { if (presOn && !presW) presW = setTimeout(presSend, Math.max(300, presU + 10000 - Date.now())); }   // cel mult 5 în 30 s, altfel serverul închide canalul
  window.__presUpdate = presUpdate;
  setTimeout(country, 1200); setTimeout(sendCc, 7000);
  setTimeout(presStart, 2500);
  var gPorn = 0;   // 1 după ce pagina și-a anunțat intrarea; dacă pleacă mai devreme (trimis la meniu, închis repede), plecarea ține loc de intrare
  setTimeout(function () { gPorn = 1; guestPing(); }, 4000);
  addEventListener("pagehide", function () { try { if (Date.now() - (+localStorage.getItem("pastelo_gping") || 0) > 60e3) localStorage.removeItem("pastelo_gping"); } catch (e) {} guestPing(gPorn); });

  // ---------- îndemn la cont ----------
  // Jucătorul fără cont care a jucat destul (timp activ, partide sau zile) primește o mică notificare jos pe ecran.
  // Nu blochează jocul, dispare singură, apare cel mult o dată la 3 zile și de cel mult 3 ori în total.
  var NTX = {
    ro: ["Ți-ai făcut deja un progres frumos", "Fă-ți un cont gratuit ca să nu-l pierzi și să joci pe orice dispozitiv.", "Fă-ți cont", "Mai târziu"],
    en: ["You've made great progress", "Create a free account so you don't lose it and can play on any device.", "Create account", "Later"],
    ru: ["У вас уже хороший прогресс", "Создайте бесплатный аккаунт, чтобы не потерять его и играть на любом устройстве.", "Создать аккаунт", "Позже"],
    es: ["Ya llevas un buen progreso", "Crea una cuenta gratis para no perderlo y jugar en cualquier dispositivo.", "Crear cuenta", "Más tarde"],
    pt: ["Você já tem um ótimo progresso", "Crie uma conta grátis para não perdê-lo e jogar em qualquer dispositivo.", "Criar conta", "Mais tarde"],
    fr: ["Tu as déjà bien progressé", "Crée un compte gratuit pour ne pas perdre ta progression et jouer sur n'importe quel appareil.", "Créer un compte", "Plus tard"],
    de: ["Du hast schon schöne Fortschritte gemacht", "Erstelle ein kostenloses Konto, damit nichts verloren geht und du auf jedem Gerät spielen kannst.", "Konto erstellen", "Später"],
    it: ["Hai già fatto bei progressi", "Crea un account gratuito per non perderli e giocare su qualsiasi dispositivo.", "Crea account", "Più tardi"]
  };
  var NK = "pastelo_nudge", PT = "pastelo_ptime";
  function nst() { try { return JSON.parse(localStorage.getItem(NK)) || { n: 0, t: 0 }; } catch (e) { return { n: 0, t: 0 }; } }
  function nudgeDue() {
    if (user || signedBefore) return false;
    var st = nst(); if (st.n >= 3 || Date.now() - st.t < 3 * 864e5) return false;
    var o = snapshot(); if (!hasProgress(o)) return false;
    var mins = (+localStorage.getItem(PT) || 0) / 60e3, games = gamesIn(o), days = 0;
    try { days = (JSON.parse(o.pst_hist || "[]") || []).length; } catch (e) {}
    var wp = 0; try { for (var k in o) if (/^pst_w_stats/.test(k)) wp += +(JSON.parse(o[k]) || {}).played || 0; } catch (e) {}
    try { wp += +JSON.parse(o.pst_nu_games || "0") || 0; } catch (e) {}
    try { wp += (+JSON.parse(o.pst_s10_games || "0") || 0) + (+JSON.parse(o.pst_pz_games || "0") || 0) + (+JSON.parse(o.pst_pc_games || "0") || 0) + (+JSON.parse(o.pst_tr_games || "0") || 0) + (+JSON.parse(o.pst_sd_games || "0") || 0) + (+JSON.parse(o.pst_sc_games || "0") || 0) + (+JSON.parse(o.pst_xo_games || "0") || 0); } catch (e) {}
    return mins >= 15 || games + wp >= 6 || days >= 2;
  }
  var nudgeEl = null;
  function nudgeShow() {
    if (nudgeEl || window.__tur || window.PSALUT && PSALUT.visible() || !nudgeDue()) return;
    if (document.querySelector(".accM.on")) return;
    var x = NTX[(window.PL && PL.code) || "en"] || NTX.en, st = nst();
    st.n++; st.t = Date.now(); try { localStorage.setItem(NK, JSON.stringify(st)); } catch (e) {}
    if (!document.getElementById("nudgeCss")) {
      var c = document.createElement("style"); c.id = "nudgeCss";
      c.textContent = ".accN{position:fixed;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translate(-50%,140%);width:min(92vw,380px);background:var(--card,#fff);color:var(--ink,#3d3550);border-radius:20px;box-shadow:0 10px 30px rgba(40,30,55,.22);padding:14px 16px 12px;z-index:29;transition:transform .35s cubic-bezier(.2,.9,.3,1.2);font-family:inherit;text-align:left}.accN.on{transform:translate(-50%,0)}.accN b{display:block;font-size:15px;font-weight:900;margin-bottom:2px}.accN p{margin:0;font-size:13px;line-height:1.4;color:var(--mut,#8a8399)}.accN .r{display:flex;gap:8px;margin-top:10px}.accN button{flex:1;font:inherit;font-weight:900;font-size:14px;border:0;border-radius:14px;padding:10px;cursor:pointer;background:var(--cell,#efe9f5);color:var(--ink,#3d3550)}.accN button.y{background:var(--p5,#c9c1f5);color:#3d3550}";
      document.head.appendChild(c);
    }
    nudgeEl = el('<div class="accN" role="status"><b>' + x[0] + "</b><p>" + x[1] + '</p><div class="r"><button class="y" type="button">' + x[2] + '</button><button type="button">' + x[3] + "</button></div></div>");
    document.body.appendChild(nudgeEl);
    var bt = nudgeEl.querySelectorAll("button"), timer;
    function hide() { clearTimeout(timer); if (!nudgeEl) return; var n = nudgeEl; n.classList.remove("on"); setTimeout(function () { n.remove(); }, 400); }
    bt[0].onclick = function () { hide(); open(); };
    bt[1].onclick = hide;
    requestAnimationFrame(function () { requestAnimationFrame(function () { nudgeEl.classList.add("on"); }); });
    timer = setTimeout(hide, 14000);
  }
  // timp activ de joc (doar cât pagina e vizibilă), adunat pe toate paginile
  (function () {
    var last = Date.now();
    function tick() {
      var now = Date.now();
      if (document.visibilityState === "visible" && !user && !signedBefore) {
        var d = Math.min(now - last, 60e3);
        try { localStorage.setItem(PT, String((+localStorage.getItem(PT) || 0) + d)); } catch (e) {}
        // pe pagina principală apare oricând; în jocuri doar după 25 de minute, ca să nu întrerupă des
        if (IS_HUB || (+localStorage.getItem(PT) || 0) >= 25 * 60e3) nudgeShow();
      }
      last = now;
    }
    setInterval(tick, 30e3);
    document.addEventListener("visibilitychange", function () { last = Date.now(); });
    if (IS_HUB) setTimeout(function () { if (document.visibilityState === "visible") nudgeShow(); }, 3500);
  })();
  window.__nudge = nudgeShow;
  window.PACC = { ask: ask, tag: tag,
    gid: function () { return getGid(); }, api: { url: SB_URL, key: SB_KEY },   // pentru shared/names.js
    // clientul Supabase cu sesiunea contului (pentru prieteni: shared/friends.js)
    client: function () { return lib().then(function () { return sb; }); },
    open: open,
    user: function () { return user; },
    synced: function () { return synced; },   // progresul contului a fost potrivit cu cel de aici (shared/cadou.js așteaptă asta)
    // eticheta butonului de cont (fără să încarce biblioteca dacă nu e cazul)
    label: function () { var x = L(), m = meta(), u = user || (signedBefore && m.email ? { email: m.email } : null); return u ? x.btnIn.replace("{e}", u.email || "") : x.btnOut; },
    // butonul de cont din capul profilului: adresa (gol = neconectat) și textele lui
    info: function () { var x = L(), m = meta(), e = user ? user.email || x.title : signedBefore && m.email ? m.email : ""; return { email: e, title: x.title, pitch: x.pitch, go: { ro: "Conectează-te", en: "Sign in", ru: "Войти", es: "Inicia sesión", pt: "Entrar", fr: "Se connecter", de: "Anmelden", it: "Accedi" }[(window.PL && PL.code) || document.documentElement.lang] || "Sign in" }; },
    onChange: function (f) { listeners.push(f); }
  };
})();
