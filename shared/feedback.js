/* Pastelo – „Scrie-ne”: jucătorii trimit o problemă, o idee sau altceva.
   Butonul apare singur în setările fiecărei pagini (pagina principală, Blocuri, setările comune Cuvinte/Nuanțe).
   Mesajul ajunge în Supabase (feedback_send: max 5 pe oră de la același jucător) și se citește în Panou admin → Feedback.
   Odată cu mesajul se trimit doar: pagina, limba, versiunea și tipul de dispozitiv (pentru reproducerea problemelor). Fără emoji. */
(function () {
  var TX = {
    ro: { btn: "Scrie-ne: problemă sau idee", t: "Scrie-ne", p: "Ai găsit o greșeală, ai o idee sau o întrebare? Citim fiecare mesaj.", k_bug: "Problemă", k_idea: "Idee", k_other: "Altceva", ph_bug: "Ce s-a întâmplat? Unde? Ce ai apăsat înainte?", ph_idea: "Ce ai vrea să adăugăm sau să schimbăm?", ph_other: "Scrie mesajul tău…", mail: "E-mail pentru răspuns (opțional)", send: "Trimite", cancel: "Anulează", okT: "Mulțumim!", okP: "Am primit mesajul tău. Dacă ai lăsat e-mailul, îți răspundem acolo.", close: "Închide", short: "Scrie câteva cuvinte mai mult.", limit: "Ai trimis deja mai multe mesaje. Încearcă din nou peste o oră.", err: "Nu s-a putut trimite. Verifică internetul și încearcă din nou.", alt: "Sau scrie-ne la", info: "Trimitem și pagina, limba, versiunea jocului și tipul de dispozitiv, ca să putem repara mai ușor.", d_bug: "Problema ta a fost rezolvată!", d_idea: "Mulțumim pentru idee!", d_other: "Ți-am răspuns!", dMsg: "Mesajul tău:", dRep: "Răspunsul nostru:", dOk: "Super!", dThx: "Mulțumim că ne ajuți să facem Pastelo mai bun." },
    en: { btn: "Contact us: problem or idea", t: "Contact us", p: "Found a bug, have an idea or a question? We read every message.", k_bug: "Problem", k_idea: "Idea", k_other: "Other", ph_bug: "What happened? Where? What did you tap before?", ph_idea: "What would you like us to add or change?", ph_other: "Write your message…", mail: "Email for a reply (optional)", send: "Send", cancel: "Cancel", okT: "Thank you!", okP: "We got your message. If you left your email, we'll reply there.", close: "Close", short: "Please write a few more words.", limit: "You've already sent several messages. Try again in an hour.", err: "Couldn't send. Check your internet and try again.", alt: "Or write to", info: "We also send the page, language, game version and device type, so we can fix things faster.", d_bug: "Your problem has been fixed!", d_idea: "Thanks for your idea!", d_other: "We replied!", dMsg: "Your message:", dRep: "Our reply:", dOk: "Great!", dThx: "Thanks for helping us make Pastelo better." },
    ru: { btn: "Написать нам: ошибка или идея", t: "Написать нам", p: "Нашли ошибку, есть идея или вопрос? Мы читаем каждое сообщение.", k_bug: "Ошибка", k_idea: "Идея", k_other: "Другое", ph_bug: "Что случилось? Где? Что вы нажали перед этим?", ph_idea: "Что бы вы хотели добавить или изменить?", ph_other: "Напишите сообщение…", mail: "Эл. почта для ответа (необязательно)", send: "Отправить", cancel: "Отмена", okT: "Спасибо!", okP: "Мы получили сообщение. Если вы оставили почту, ответим туда.", close: "Закрыть", short: "Напишите чуть подробнее.", limit: "Вы уже отправили несколько сообщений. Попробуйте через час.", err: "Не удалось отправить. Проверьте интернет и попробуйте снова.", alt: "Или пишите на", info: "Мы также отправляем страницу, язык, версию игры и тип устройства, чтобы быстрее всё исправить.", d_bug: "Ваша проблема исправлена!", d_idea: "Спасибо за идею!", d_other: "Мы ответили!", dMsg: "Ваше сообщение:", dRep: "Наш ответ:", dOk: "Отлично!", dThx: "Спасибо, что помогаете делать Pastelo лучше." },
    es: { btn: "Escríbenos: problema o idea", t: "Escríbenos", p: "¿Encontraste un error, tienes una idea o una pregunta? Leemos cada mensaje.", k_bug: "Problema", k_idea: "Idea", k_other: "Otro", ph_bug: "¿Qué pasó? ¿Dónde? ¿Qué tocaste antes?", ph_idea: "¿Qué te gustaría que añadiéramos o cambiáramos?", ph_other: "Escribe tu mensaje…", mail: "Correo para responderte (opcional)", send: "Enviar", cancel: "Cancelar", okT: "¡Gracias!", okP: "Recibimos tu mensaje. Si dejaste tu correo, te responderemos allí.", close: "Cerrar", short: "Escribe un poco más.", limit: "Ya enviaste varios mensajes. Inténtalo de nuevo en una hora.", err: "No se pudo enviar. Revisa internet e inténtalo de nuevo.", alt: "O escríbenos a", info: "También enviamos la página, el idioma, la versión y el tipo de dispositivo, para arreglarlo antes.", d_bug: "¡Tu problema está resuelto!", d_idea: "¡Gracias por tu idea!", d_other: "¡Te respondimos!", dMsg: "Tu mensaje:", dRep: "Nuestra respuesta:", dOk: "¡Genial!", dThx: "Gracias por ayudarnos a mejorar Pastelo." },
    pt: { btn: "Fale conosco: problema ou ideia", t: "Fale conosco", p: "Achou um erro, tem uma ideia ou pergunta? Lemos todas as mensagens.", k_bug: "Problema", k_idea: "Ideia", k_other: "Outro", ph_bug: "O que aconteceu? Onde? O que você tocou antes?", ph_idea: "O que gostaria que adicionássemos ou mudássemos?", ph_other: "Escreva sua mensagem…", mail: "E-mail para resposta (opcional)", send: "Enviar", cancel: "Cancelar", okT: "Obrigado!", okP: "Recebemos sua mensagem. Se deixou o e-mail, responderemos por lá.", close: "Fechar", short: "Escreva um pouco mais.", limit: "Você já enviou várias mensagens. Tente de novo em uma hora.", err: "Não foi possível enviar. Verifique a internet e tente de novo.", alt: "Ou escreva para", info: "Também enviamos a página, o idioma, a versão e o tipo de dispositivo, para corrigir mais rápido.", d_bug: "Seu problema foi resolvido!", d_idea: "Obrigado pela ideia!", d_other: "Respondemos!", dMsg: "Sua mensagem:", dRep: "Nossa resposta:", dOk: "Ótimo!", dThx: "Obrigado por nos ajudar a melhorar o Pastelo." },
    fr: { btn: "Écris-nous : problème ou idée", t: "Écris-nous", p: "Un bug, une idée ou une question ? Nous lisons chaque message.", k_bug: "Problème", k_idea: "Idée", k_other: "Autre", ph_bug: "Que s'est-il passé ? Où ? Qu'as-tu touché avant ?", ph_idea: "Qu'aimerais-tu qu'on ajoute ou qu'on change ?", ph_other: "Écris ton message…", mail: "E-mail pour la réponse (facultatif)", send: "Envoyer", cancel: "Annuler", okT: "Merci !", okP: "Nous avons reçu ton message. Si tu as laissé ton e-mail, nous te répondrons.", close: "Fermer", short: "Écris quelques mots de plus.", limit: "Tu as déjà envoyé plusieurs messages. Réessaie dans une heure.", err: "Envoi impossible. Vérifie internet et réessaie.", alt: "Ou écris-nous à", info: "Nous envoyons aussi la page, la langue, la version et le type d'appareil, pour corriger plus vite.", d_bug: "Ton problème est réglé !", d_idea: "Merci pour ton idée !", d_other: "Nous t'avons répondu !", dMsg: "Ton message :", dRep: "Notre réponse :", dOk: "Super !", dThx: "Merci de nous aider à améliorer Pastelo." },
    de: { btn: "Schreib uns: Problem oder Idee", t: "Schreib uns", p: "Einen Fehler gefunden, eine Idee oder Frage? Wir lesen jede Nachricht.", k_bug: "Problem", k_idea: "Idee", k_other: "Sonstiges", ph_bug: "Was ist passiert? Wo? Was hast du vorher getippt?", ph_idea: "Was sollen wir hinzufügen oder ändern?", ph_other: "Schreib deine Nachricht…", mail: "E-Mail für eine Antwort (optional)", send: "Senden", cancel: "Abbrechen", okT: "Danke!", okP: "Wir haben deine Nachricht erhalten. Mit E-Mail antworten wir dir dort.", close: "Schließen", short: "Schreib bitte etwas mehr.", limit: "Du hast schon mehrere Nachrichten gesendet. Versuch es in einer Stunde.", err: "Senden fehlgeschlagen. Prüfe dein Internet und versuch es erneut.", alt: "Oder schreib an", info: "Wir senden auch Seite, Sprache, Spielversion und Gerätetyp mit, damit wir schneller helfen können.", d_bug: "Dein Problem ist behoben!", d_idea: "Danke für deine Idee!", d_other: "Wir haben geantwortet!", dMsg: "Deine Nachricht:", dRep: "Unsere Antwort:", dOk: "Super!", dThx: "Danke, dass du uns hilfst, Pastelo besser zu machen." },
    it: { btn: "Scrivici: problema o idea", t: "Scrivici", p: "Hai trovato un errore, hai un'idea o una domanda? Leggiamo ogni messaggio.", k_bug: "Problema", k_idea: "Idea", k_other: "Altro", ph_bug: "Cosa è successo? Dove? Cosa hai toccato prima?", ph_idea: "Cosa vorresti che aggiungessimo o cambiassimo?", ph_other: "Scrivi il tuo messaggio…", mail: "Email per la risposta (facoltativa)", send: "Invia", cancel: "Annulla", okT: "Grazie!", okP: "Abbiamo ricevuto il messaggio. Se hai lasciato l'email, ti risponderemo lì.", close: "Chiudi", short: "Scrivi qualche parola in più.", limit: "Hai già inviato diversi messaggi. Riprova tra un'ora.", err: "Invio non riuscito. Controlla internet e riprova.", alt: "Oppure scrivi a", info: "Inviamo anche pagina, lingua, versione del gioco e tipo di dispositivo, per risolvere prima.", d_bug: "Il tuo problema è stato risolto!", d_idea: "Grazie per la tua idea!", d_other: "Ti abbiamo risposto!", dMsg: "Il tuo messaggio:", dRep: "La nostra risposta:", dOk: "Ottimo!", dThx: "Grazie per aiutarci a migliorare Pastelo." }
  };
  var MAIL = "hello@playpastelo.com";
  function code() { return String((window.PL && PL.code) || (function () { try { return JSON.parse(localStorage.getItem("pst_lang") || '"ro"'); } catch (e) { return "ro"; } })() || "ro").slice(0, 2); }
  function x() { return TX[code()] || TX.en; }
  function esc(t) { var d = document.createElement("i"); d.textContent = String(t == null ? "" : t); return d.innerHTML; }
  // pictograma: bulă de mesaj cu trei puncte (desenată, fără emoji)
  var ICON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5.5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7.5L7 21v-3.5H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z"/><circle cx="8.5" cy="11.5" r=".6" fill="currentColor"/><circle cx="12" cy="11.5" r=".6" fill="currentColor"/><circle cx="15.5" cy="11.5" r=".6" fill="currentColor"/></svg>';

  function css() {
    if (document.getElementById("fbCss")) return;
    var st = document.createElement("style"); st.id = "fbCss";
    st.textContent =
      ".fbBtn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin:10px 0 4px;padding:10px 12px;border:2px dashed var(--cell,#efe9f5);border-radius:14px;background:none;color:var(--ink,#3d3550);font:800 14px Nunito,sans-serif;cursor:pointer}.fbBtn:active{transform:scale(.98)}.fbBtn.rcBtn{border:0;background:var(--cell,#efe9f5);margin-top:12px;min-height:46px;transition:transform .12s ease-out}.rcBtn+.fbBtn{margin-top:8px}" +
      "#fbMod{position:fixed;inset:0;z-index:300;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(40,30,60,.38);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}#fbMod.on{display:flex}" +
      "#fbMod .fbCard{width:min(94vw,400px);max-height:92vh;overflow-y:auto;background:var(--card,#fff);color:var(--ink,#3d3550);border-radius:26px;padding:20px 18px;box-shadow:0 20px 60px rgba(40,30,60,.25);font-family:Nunito,sans-serif;text-align:left}" +
      "#fbMod h3{margin:0 0 4px;font-size:22px;font-weight:900;text-align:center}#fbMod .fbP{margin:0 0 12px;color:var(--mut,#8a8398);font-size:14px;font-weight:700;text-align:center}" +
      "#fbMod .fbSeg{display:flex;gap:4px;background:var(--cell,#efe9f5);border-radius:14px;padding:4px;margin-bottom:10px}#fbMod .fbSeg button{flex:1;border:0;border-radius:10px;padding:8px 4px;background:none;color:var(--mut,#8a8398);font:800 14px Nunito,sans-serif;cursor:pointer}#fbMod .fbSeg button.on{background:var(--card,#fff);color:var(--ink,#3d3550);box-shadow:0 2px 6px rgba(40,30,60,.1)}" +
      "#fbMod textarea,#fbMod input{width:100%;box-sizing:border-box;border:2px solid var(--cell,#efe9f5);border-radius:14px;padding:10px 12px;background:var(--bg,#fbf7f2);color:var(--ink,#3d3550);font:700 15px Nunito,sans-serif;outline:none}#fbMod textarea{min-height:120px;resize:vertical}#fbMod textarea:focus,#fbMod input:focus{border-color:var(--p4,#a6a1e8)}" +
      "#fbMod label{display:block;margin:10px 0 4px;font-size:13px;font-weight:800;color:var(--mut,#8a8398)}#fbMod .fbN{text-align:right;font-size:12px;color:var(--mut,#8a8398);font-weight:700;margin-top:3px}" +
      "#fbMod .fbMsg{min-height:18px;margin:8px 0 0;font-size:13px;font-weight:800;color:#e8687e;text-align:center}#fbMod .fbInfo{margin:8px 0 0;font-size:12px;color:var(--mut,#8a8398);font-weight:600;text-align:center}#fbMod .fbInfo a{color:inherit;font-weight:800}" +
      "#fbMod .fbGo,#fbMod .fbNo{display:block;width:100%;border:0;border-radius:16px;padding:13px;margin-top:8px;font:900 16px Nunito,sans-serif;cursor:pointer;color:#3d3550}#fbMod .fbGo{background:linear-gradient(90deg,var(--p4,#a6a1e8),var(--p0,#7ec8e3))}#fbMod .fbGo:disabled{opacity:.6}#fbMod .fbNo{background:var(--cell,#efe9f5);color:var(--ink,#3d3550)}" +
      "#fbMod .fbQ{background:var(--bg,#fbf7f2);border-radius:14px;padding:10px 12px;font-weight:700;font-size:14px;white-space:pre-wrap;word-break:break-word;color:var(--ink,#3d3550)}#fbMod .fbR{background:#e7f7ee;color:#24724c}#fbMod .fbOk{text-align:center;padding:6px 0}#fbMod .fbOk svg{width:64px;height:64px;display:block;margin:4px auto 8px}";
    document.head.appendChild(st);
  }

  var kind = "bug";
  function open() {
    css(); closeOthers();
    var t = x(), m = document.getElementById("fbMod");
    kind = (window.PSEL && PSEL.get("fb")) || kind;
    if (!m) { m = document.createElement("div"); m.id = "fbMod"; m.setAttribute("role", "dialog"); m.innerHTML = '<div class="fbCard"></div>'; document.body.appendChild(m); m.addEventListener("click", function (e) { if (e.target === m) hide(); }); }
    var mail = "";
    try { var u = window.PACC && PACC.user && PACC.user(); mail = (u && u.email) || localStorage.getItem("pastelo_last_email") || ""; } catch (e) {}
    var c = m.querySelector(".fbCard");
    c.innerHTML = "<h3>" + esc(t.t) + '</h3><p class="fbP">' + esc(t.p) + '</p><div class="fbSeg">' +
      ["bug", "idea", "other"].map(function (k) { return '<button type="button" data-k="' + k + '"' + (k === kind ? ' class="on"' : "") + ">" + esc(t["k_" + k]) + "</button>"; }).join("") +
      '</div><textarea id="fbT" maxlength="2000"></textarea><div class="fbN" id="fbN">0 / 2000</div><label for="fbE">' + esc(t.mail) + '</label><input id="fbE" type="email" autocomplete="email" maxlength="120" value="' + esc(mail) + '"><p class="fbMsg" id="fbM"></p>' +
      '<button class="fbGo" id="fbGo" type="button">' + esc(t.send) + '</button><button class="fbNo" id="fbNo" type="button">' + esc(t.cancel) + "</button>" +
      '<p class="fbInfo">' + esc(t.info) + "<br>" + esc(t.alt) + ' <a href="mailto:' + MAIL + '">' + MAIL + "</a></p>";
    var ta = c.querySelector("#fbT");
    function ph() { ta.placeholder = t["ph_" + kind]; }
    ph();
    try { var dr = sessionStorage.getItem("pst_fb_draft"); if (dr) ta.value = dr; } catch (e) {}
    function cnt() { c.querySelector("#fbN").textContent = ta.value.length + " / 2000"; try { sessionStorage.setItem("pst_fb_draft", ta.value); } catch (e) {} }
    cnt(); ta.oninput = cnt;
    [].forEach.call(c.querySelectorAll(".fbSeg button"), function (b) { b.onclick = function () { kind = b.getAttribute("data-k"); if (window.PSEL) PSEL.set("fb", kind); [].forEach.call(c.querySelectorAll(".fbSeg button"), function (z) { z.classList.toggle("on", z === b); }); ph(); }; });
    c.querySelector("#fbNo").onclick = hide;
    c.querySelector("#fbGo").onclick = send;
    m.classList.add("on");
    setTimeout(function () { try { ta.focus({ preventScroll: true }); } catch (e) {} }, 120);
  }
  function hide() { var m = document.getElementById("fbMod"); if (m) m.classList.remove("on"); }
  // fereastra de setări din care s-a deschis se închide, ca să nu rămână una peste alta
  function closeOthers() { ["setMod", "psSet", "mod"].forEach(function (id) { var e = document.getElementById(id); if (e && e.classList.contains("on")) e.classList.remove("on"); }); }

  function send() {
    var t = x(), c = document.querySelector("#fbMod .fbCard"), b = c.querySelector("#fbGo"), msg = c.querySelector("#fbM");
    var txt = c.querySelector("#fbT").value.trim(), em = c.querySelector("#fbE").value.trim();
    if (txt.length < 3) { msg.textContent = t.short; return; }
    if (!window.PACC || !PACC.client) { msg.textContent = t.err; return; }
    b.disabled = true; msg.textContent = "";
    var ver = ""; try { var u = document.querySelector('script[src*="update.js"]'); ver = (u && u.getAttribute("data-v")) || ""; } catch (e) {}
    var gid = ""; try { gid = localStorage.getItem("pastelo_gid") || ""; } catch (e) {}
    var dev = (navigator.userAgent || "") + " · " + (screen.width || 0) + "x" + (screen.height || 0) + (matchMedia && matchMedia("(display-mode: standalone)").matches ? " · aplicație" : "");
    PACC.client().then(function (sb) {
      return sb.rpc("feedback_send", { k: kind, m: txt, e: em, pg: location.pathname + (/^#[a-z0-9-]{1,20}$/i.test(location.hash) ? location.hash : ""), lg: code(), v: ver, ua: dev.slice(0, 300), gd: gid || null });
    }).then(function (r) {
      b.disabled = false;
      if (r.error) { msg.textContent = t.err; return; }
      if (r.data === "limit") { msg.textContent = t.limit; return; }
      if (r.data === "bad") { msg.textContent = t.short; return; }
      try { sessionStorage.removeItem("pst_fb_draft"); } catch (e) {}
      c.innerHTML = '<div class="fbOk"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27" fill="#c9f0dc"/><path d="M20 33l8 8 16-18" fill="none" stroke="#3fae7a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg><h3>' + esc(t.okT) + '</h3><p class="fbP">' + esc(t.okP) + '</p><button class="fbGo" type="button" id="fbOkX">' + esc(t.close) + "</button></div>";
      c.querySelector("#fbOkX").onclick = hide;
    }, function () { b.disabled = false; msg.textContent = t.err; });
  }

  // ---------- „Mesajul tău a fost rezolvat” ----------
  // La deschiderea unei pagini: dacă un mesaj trimis de pe acest dispozitiv (sau din cont) a fost marcat rezolvat în admin,
  // jucătorul vede o fereastră cu mesajul lui și, dacă există, răspunsul nostru. Apare o singură dată.
  function gidv() { try { return localStorage.getItem("pastelo_gid") || ""; } catch (e) { return ""; } }
  function busyUI() { return !!document.querySelector(".mod.on, #duelMod.on, .accM.on, #fbMod.on, .psMod.on"); }
  var checked = 0;
  function checkDone(tries) {
    if (checked || !window.PACC || !PACC.client) return;
    var g = gidv(); if (!g && !(PACC.user && PACC.user())) return;
    if (busyUI()) { if ((tries || 0) < 6) setTimeout(function () { checkDone((tries || 0) + 1); }, 5000); return; }
    checked = 1;
    PACC.client().then(function (sb) { return sb.rpc("feedback_mine", { gd: g || null }).then(function (r) { return [sb, r]; }); }).then(function (a) {
      var sb = a[0], list = (a[1] && a[1].data) || [];
      if (!list.length) return;
      if (busyUI()) { checked = 0; setTimeout(function () { checkDone(1); }, 5000); return; }
      showDone(list, function () { sb.rpc("feedback_seen", { ids: list.map(function (f) { return f.id; }), gd: g || null }).then(function () {}, function () {}); });
    }, function () {});
  }
  function showDone(list, onSeen) {
    css();
    var t = x(), f = list[0], m = document.getElementById("fbMod");
    if (!m) { m = document.createElement("div"); m.id = "fbMod"; m.setAttribute("role", "dialog"); m.innerHTML = '<div class="fbCard"></div>'; document.body.appendChild(m); m.addEventListener("click", function (e) { if (e.target === m) hide(); }); }
    var c = m.querySelector(".fbCard"), more = list.length > 1 ? " (+" + (list.length - 1) + ")" : "";
    c.innerHTML = '<div class="fbOk"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27" fill="#c9f0dc"/><path d="M20 33l8 8 16-18" fill="none" stroke="#3fae7a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg><h3>' + esc(t["d_" + f.kind] || t.d_other) + more + "</h3></div>" +
      '<label>' + esc(t.dMsg) + '</label><div class="fbQ">' + esc(f.msg) + "</div>" +
      (f.reply ? '<label>' + esc(t.dRep) + '</label><div class="fbQ fbR">' + esc(f.reply) + "</div>" : "") +
      '<p class="fbP" style="margin-top:12px">' + esc(t.dThx) + '</p><button class="fbGo" type="button" id="fbDoneX">' + esc(t.dOk) + "</button>";
    c.querySelector("#fbDoneX").onclick = hide;
    m.classList.add("on"); onSeen();
  }

  // ---------- „Recomandă unui prieten” ----------
  // un panou cu imaginea care se vede în conversație (og/hub.jpg, toate jocurile), butonul telefonului de trimis și câteva aplicații. Pleacă mereu linkul Pastelo.
  var RT = {
    ro: { b: "Recomandă unui prieten", s: "Trimite-i linkul, joacă gratuit", m: "Hai să jucăm pe Pastelo! E gratuit și merge direct în browser.", t: "Alege unde trimiți", c: "Copiază linkul", k: "Copiat!", e: "E-mail" },
    en: { b: "Recommend to a friend", s: "Send the link, they play free", m: "Come play on Pastelo! It's free and runs right in your browser.", t: "Choose where to send", c: "Copy link", k: "Copied!", e: "Email" },
    ru: { b: "Посоветовать другу", s: "Отправь ссылку, играть можно бесплатно", m: "Давай играть в Pastelo! Бесплатно и прямо в браузере.", t: "Выбрать, куда отправить", c: "Копировать ссылку", k: "Готово!", e: "Почта" },
    es: { b: "Recomendar a un amigo", s: "Envíale el enlace, juega gratis", m: "¡Ven a jugar a Pastelo! Es gratis y va directo en el navegador.", t: "Elegir dónde enviar", c: "Copiar enlace", k: "¡Copiado!", e: "Correo" },
    pt: { b: "Recomendar a um amigo", s: "Envie o link, é grátis para jogar", m: "Venha jogar no Pastelo! É grátis e abre direto no navegador.", t: "Escolher onde enviar", c: "Copiar link", k: "Copiado!", e: "E-mail" },
    fr: { b: "Recommander à un ami", s: "Envoie le lien, c'est gratuit", m: "Viens jouer sur Pastelo ! C'est gratuit, directement dans le navigateur.", t: "Choisir où envoyer", c: "Copier le lien", k: "Copié !", e: "E-mail" },
    de: { b: "Einem Freund empfehlen", s: "Link schicken, kostenlos spielen", m: "Komm, spiel mit auf Pastelo! Kostenlos und direkt im Browser.", t: "App zum Senden wählen", c: "Link kopieren", k: "Kopiert!", e: "E-Mail" },
    it: { b: "Consiglialo a un amico", s: "Manda il link, si gioca gratis", m: "Vieni a giocare su Pastelo! È gratis e si apre nel browser.", t: "Scegli dove inviare", c: "Copia link", k: "Copiato!", e: "Email" }
  };
  var ME = document.currentScript, ROOT = ME ? new URL(ME.getAttribute("src").replace(/shared\/feedback\.js.*$/, ""), location.href).href : "https://playpastelo.com/", VP = ME && (/[?]v=(\d+)/.exec(ME.src) || [])[1] || "8";
  function rt() { return RT[code()] || RT.en; }
  var ICS = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 14.500V4M8.200 7.500L12 3.700l3.800 3.800"/><path d="M7 11H6a2 2 0 0 0-2 2v5.500a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V13a2 2 0 0 0-2-2h-1"/></svg>';
  var CAI = { send: "M12 14.500V4M8.200 7.500L12 3.700l3.800 3.800M7 11H6a2 2 0 0 0-2 2v5.500a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V13a2 2 0 0 0-2-2h-1", wa: "M4 20l1.300-4A8 8 0 1 1 8.300 19zM9 9.500c0 3 2.500 5.500 5.500 5.500l1-1.600-2-1-.9.900c-1-.4-1.900-1.300-2.300-2.300l.9-.9-1-2z", tg: "M21 4L3 11.200l5.500 2.100L18 6.500l-7.300 8.200V20l3-3.400 4 2.900z", vb: "M5 5.500h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-6L8 20.500v-4H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM8 11h8", fb: "M8.500 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 19c0-3 2.300-5 5.500-5s5.500 2 5.500 5M16 11.500a2.500 2.500 0 1 0 0-5M17 14.300c2.300.3 4 2 4 4.700", ml: "M5 6h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zM3.500 7.500L12 13l8.500-5.500", ln: "M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1" };
  function pic(k) { return '<i class="rc_' + k + '"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + CAI[k] + '"/></svg></i>'; }
  function recomanda() {
    css(); var c = document.getElementById("rcCss"); if (!c) { c = document.createElement("style"); c.id = "rcCss"; document.head.appendChild(c); c.textContent =
      "#rcMod{position:fixed;inset:0;z-index:310;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(40,30,60,.42);opacity:0;visibility:hidden;transition:opacity .2s ease-out,visibility 0s .2s}#rcMod.on{opacity:1;visibility:visible;transition:opacity .2s ease-out}" +
      "#rcMod .rcC{outline:0;width:min(100%,420px);max-height:92vh;overflow-y:auto;background:var(--card,#fff);color:var(--ink,#3d3550);border-radius:28px;padding:18px 18px calc(14px + env(safe-area-inset-bottom));font-family:Nunito,sans-serif;text-align:center;transform:translateY(14px) scale(.98);transition:transform .26s cubic-bezier(.23,1,.32,1)}#rcMod.on .rcC{transform:none}" +
      "@media(max-width:600px) and (orientation:portrait){#rcMod{align-items:flex-end;padding:0}#rcMod .rcC{outline:0;width:100%;border-radius:28px 28px 0 0;transform:translateY(100%);overscroll-behavior:contain}}@media(prefers-reduced-motion:reduce){#rcMod .rcC{transition:none;transform:none!important}}" +
      "@media(max-height:520px) and (orientation:landscape){#rcMod{padding:8px 16px}#rcMod .rcC{width:min(100%,700px);display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto auto 1fr auto;column-gap:18px;align-items:start;padding-bottom:6px}#rcMod .rcC h3,#rcMod .rcC .rcX{grid-column:1/3}#rcMod .rcC .rcI,#rcMod .rcC .rcU{grid-column:1}#rcMod .rcC .rcI{grid-row:2/4}#rcMod .rcC .rcU{grid-row:4;margin:6px 0 0}#rcMod .rcC .rcS{grid-column:2;grid-row:2}#rcMod .rcC .rcG{grid-column:2;grid-row:3/5;gap:6px}#rcMod .rcC .rcX{margin-top:4px}}" +
      "#rcMod .rcB{display:none}@media(max-width:600px) and (orientation:portrait){#rcMod .rcB{display:block}}" +
      "#rcMod h3{margin:2px 0 12px;font-size:22px;font-weight:900}#rcMod .rcI{position:relative;width:100%;aspect-ratio:1200/630;border-radius:18px;overflow:hidden;background:var(--cell,#efe9f5);display:grid;place-items:center}#rcMod .rcI b{font-size:40px;font-weight:900;letter-spacing:-1px;color:var(--mut,#8a8398)}#rcMod img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .2s ease-out;pointer-events:none}#rcMod img.da{opacity:1}#rcMod .rcB{width:44px;height:5px;border-radius:3px;background:var(--mut,#8a8398);opacity:.35;margin:-6px auto 12px}#rcMod.pull .rcC{transition:none!important}#rcMod .rcU{margin:10px 0 14px;color:var(--mut,#8a8398);font-size:14px;font-weight:700;line-height:1.35}" +
      "#rcMod .rcG{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px 6px}#rcMod .rcG>*{display:grid;justify-items:center;gap:6px;border:0;background:none;padding:4px 0;color:var(--ink,#3d3550);font:800 13px/1.2 Nunito,sans-serif;text-decoration:none;cursor:pointer;transition:transform .12s ease-out}#rcMod .rcG>*:active{transform:scale(.95)}" +
      "#rcMod .rcG i{width:54px;height:54px;border-radius:18px;display:grid;place-items:center;color:#3d3550}.rc_wa{background:#b7ecc4}.rc_tg{background:#bfe3fb}.rc_vb{background:#d8cdfb}.rc_fb{background:#c9d6fb}.rc_ml{background:#ffe3a8}.rc_ln{background:#ffccd8}" +
      "#rcMod .rcS{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;min-height:50px;margin:0 0 14px;border:0;border-radius:18px;background:var(--p4,#b9aef5);color:#2f2650;font:900 16px Nunito,sans-serif;cursor:pointer;transition:transform .12s ease-out}#rcMod .rcS:active{transform:scale(.98)}#rcMod .rcS i{display:grid}#rcMod .rcX{width:100%;min-height:46px;margin-top:10px;border:0;background:none;color:var(--mut,#8a8398);font:800 15px Nunito,sans-serif;cursor:pointer}"; }
    closeOthers(); var t = rt(), u = ROOT, all = t.m + "\n" + u, E = encodeURIComponent, tel = matchMedia("(pointer: coarse)").matches, m = document.getElementById("rcMod");
    if (!m) { m = document.createElement("div"); m.id = "rcMod"; m.className = "trage"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); document.body.appendChild(m); m.addEventListener("click", function (e) { if (e.target === m) inchide(); }); document.addEventListener("keydown", function (e) { if (e.key === "Escape" && m.classList.contains("on")) { e.stopPropagation(); inchide(); } }, true); }
    var L = [["wa", "WhatsApp", "https://wa.me/?text=" + E(all)], ["tg", "Telegram", "https://t.me/share/url?url=" + E(u) + "&text=" + E(t.m)]].concat(tel ? [["vb", "Viber", "viber://forward?text=" + E(all)]] : []).concat([["fb", "Facebook", "https://www.facebook.com/sharer/sharer.php?u=" + E(u)], ["ml", t.e, "mailto:?subject=Pastelo&body=" + E(all)]]);
    m.innerHTML = '<div class="rcC trC" tabindex="-1"><i class="rcB" aria-hidden="true"></i><h3></h3><div class="rcI"><b>Pastelo</b><img alt="" draggable="false"></div><p class="rcU"></p>' + (navigator.share ? '<button type="button" class="rcS">' + pic("send") + "<span></span></button>" : "") + '<div class="rcG">' + L.map(function (q) { return '<a href="' + esc(q[2]).replace(/"/g, "&quot;") + '"' + (/^https/.test(q[2]) ? ' target="_blank" rel="noopener"' : "") + ">" + pic(q[0]) + "<span>" + esc(q[1]) + "</span></a>"; }).join("") + '<button type="button" class="rcL">' + pic("ln") + "<span></span></button></div>" + '<button type="button" class="rcX"></button></div>';
    m.querySelector("h3").textContent = t.b; m.querySelector(".rcU").textContent = t.m; m.querySelector(".rcL span").textContent = t.c; m.querySelector(".rcX").textContent = x().close || x().cancel;
    var s = m.querySelector(".rcS"); if (s) { s.querySelector("span").textContent = t.t; s.onclick = function () { navigator.share({ title: "Pastelo", text: t.m, url: u }).then(inchide, function () {}); }; }
    m.querySelector(".rcX").onclick = inchide; m.querySelector(".rcL").onclick = function () {
      var sp = this.querySelector("span"), gata = function () { sp.textContent = t.k; setTimeout(function () { sp.textContent = t.c; }, 2200); }, vechi = function () { var a = document.createElement("textarea"); a.value = u; a.style.cssText = "position:fixed;opacity:0"; m.appendChild(a); a.select(); try { document.execCommand("copy"); } catch (e) {} a.remove(); gata(); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(gata, vechi); else vechi();
    };
    poza(m.querySelector("img"), 0);
    void m.offsetWidth; m.classList.add("on"); m.querySelector(".rcC").focus({ preventScroll: true });
  }
  /* poza stă în memoria jocului (tools/mksw.py); dacă totuși nu vine (rețea slabă, prea multe cereri după o actualizare), o cerem din nou, iar până atunci se vede numele */
  function poza(i, n) { i.onload = function () { i.classList.add("da"); }; i.onerror = function () { i.removeAttribute("src"); if (n < 4) setTimeout(function () { if (i.isConnected) poza(i, n + 1); }, [600, 2500, 6000, 12000][n]); }; i.src = ROOT + "og/hub.jpg?v=" + (n ? VP + "&r=" + n : VP); }
  function inchide() { var m = document.getElementById("rcMod"); if (m) m.classList.remove("on"); }
  function buttonR() {
    var b = document.createElement("button"); b.type = "button"; b.className = "fbBtn rcBtn"; b.innerHTML = ICS + "<span></span>"; b.querySelector("span").textContent = rt().b;
    b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); recomanda(); }; return b;
  }
  function acasaR() { var r = document.getElementById("rcRow"); if (!r) return; var t = rt(); if (!r._ok) { r._ok = 1; r.querySelector(".hpI").innerHTML = ICS; r.onclick = recomanda; } r.querySelector("b").textContent = t.b; r.querySelector("small").textContent = t.s; }

  // ---------- butonul din setări ----------
  function button() {
    var b = document.createElement("button"); b.type = "button"; b.className = "fbBtn";
    b.innerHTML = ICON + "<span></span>"; b.querySelector("span").textContent = x().btn;
    b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); open(); };
    return b;
  }
  function inject() {
    css(); acasaR();
    var spots = [
      ["setMod", function (card) { return card.querySelector("[data-close]"); }],              // pagina principală
      ["psSet", function (card) { return card.querySelector("#psSetX"); }],                  // Cuvinte, Nuanțe (setările comune)
      ["mod", function (card) { return card.querySelector("#mClose"); }]                     // Blocuri
    ];
    spots.forEach(function (sp) {
      var m = document.getElementById(sp[0]); if (!m) return;
      var card = m.querySelector(".card"); if (!card) return;
      var old = card.querySelector(".fbBtn:not(.rcBtn)"), oldR = card.querySelector(".rcBtn");
      if (old) { old.querySelector("span").textContent = x().btn; if (oldR) oldR.querySelector("span").textContent = rt().b; return; }
      var before = sp[1](card); if (!before) return;
      before.parentNode.insertBefore(buttonR(), before); before.parentNode.insertBefore(button(), before);
    });
  }
  function start() {
    inject();
    // setările comune (psSet) se construiesc mai târziu; limba se poate schimba din setări
    [500, 1500, 4000].forEach(function (ms) { setTimeout(inject, ms); });
    document.addEventListener("click", function () { setTimeout(inject, 50); }, true);
    setTimeout(checkDone, 3000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  window.PFEED = { open: open, recomanda: recomanda };
})();
