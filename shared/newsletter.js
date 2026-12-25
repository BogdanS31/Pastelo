/* Pastelo – e-mail când apare ceva nou: jocuri și aventuri (newsletter), doar cu acordul jucătorului.
   - În fereastra contului: la conectare o bifă (nebifată implicit); în cont, un comutator.
   - Pe pagina principală: un rând în Setări (pentru invitați deschide conectarea).
   - Serverul: newsletter_info / newsletter_set (scope: games = acordul vechi, all = tot) (tabelul newsletter); dezabonare cu un clic: /dezabonare/?t=TOKEN.
   Fără emoji. */
(function () {
  var TX = {
    ro: { act: "Activat", stop: "Oprește", acct: "Pentru contul {e}.", row: "E-mail când apare ceva nou", chk: "Anunță-mă pe e-mail când apare ceva nou (jocuri și aventuri)", note: "Cel mult un e-mail sau două pe lună. Te poți dezabona oricând.", on: "Gata! Îți scriem când apare ceva nou.", off: "Nu mai primești e-mailuri cu noutăți.", err: "Nu s-a putut salva. Verifică internetul.", guest: "Conectează-te ca să primești vești pe e-mail.", old: "Acum te anunțăm doar când apar jocuri noi.", more: "Vreau și aventurile noi" },
    en: { act: "On", stop: "Turn off", acct: "For the account {e}.", row: "Email me about new things", chk: "Email me when something new comes out (games and adventures)", note: "At most one or two emails a month. Unsubscribe any time.", on: "Done! We'll write when something new comes out.", off: "You won't get news emails anymore.", err: "Couldn't save. Check your internet.", guest: "Sign in to get news by email.", old: "Right now we only write about new games.", more: "Tell me about new adventures too" },
    ru: { act: "Включено", stop: "Отключить", acct: "Для аккаунта {e}.", row: "Письма о новинках", chk: "Сообщать по почте о новинках (игры и приключения)", note: "Не больше одного-двух писем в месяц. Отписаться можно в любой момент.", on: "Готово! Напишем, когда появится что-то новое.", off: "Письма о новинках больше не придут.", err: "Не удалось сохранить. Проверьте интернет.", guest: "Войдите, чтобы получать новости по почте.", old: "Сейчас мы пишем только о новых играх.", more: "Сообщать и о новых приключениях" },
    es: { act: "Activado", stop: "Desactivar", acct: "Para la cuenta {e}.", row: "Correo cuando haya novedades", chk: "Avísame por correo cuando haya novedades (juegos y aventuras)", note: "Como mucho uno o dos correos al mes. Puedes darte de baja cuando quieras.", on: "¡Listo! Te escribiremos cuando haya algo nuevo.", off: "Ya no recibirás correos con novedades.", err: "No se pudo guardar. Revisa internet.", guest: "Inicia sesión para recibir novedades por correo.", old: "Ahora solo te avisamos de juegos nuevos.", more: "Avisarme también de las aventuras" },
    pt: { act: "Ativado", stop: "Desativar", acct: "Para a conta {e}.", row: "E-mail quando houver novidades", chk: "Avise-me por e-mail quando houver novidades (jogos e aventuras)", note: "No máximo um ou dois e-mails por mês. Cancele quando quiser.", on: "Pronto! Escreveremos quando houver algo novo.", off: "Você não receberá mais e-mails com novidades.", err: "Não foi possível salvar. Verifique a internet.", guest: "Entre para receber novidades por e-mail.", old: "Por enquanto só avisamos sobre jogos novos.", more: "Avisar também sobre as aventuras" },
    fr: { act: "Activé", stop: "Désactiver", acct: "Pour le compte {e}.", row: "E-mail pour les nouveautés", chk: "Préviens-moi par e-mail des nouveautés (jeux et aventures)", note: "Un ou deux e-mails par mois au maximum. Désinscription à tout moment.", on: "C'est noté ! On t'écrit dès qu'il y a du nouveau.", off: "Tu ne recevras plus d'e-mails de nouveautés.", err: "Enregistrement impossible. Vérifie internet.", guest: "Connecte-toi pour recevoir les nouvelles par e-mail.", old: "Pour l'instant, on t'écrit seulement pour les nouveaux jeux.", more: "Me prévenir aussi pour les aventures" },
    de: { act: "Aktiv", stop: "Ausschalten", acct: "Für das Konto {e}.", row: "E-Mail bei Neuigkeiten", chk: "Per E-Mail über Neues informieren (Spiele und Abenteuer)", note: "Höchstens ein bis zwei E-Mails im Monat. Jederzeit abbestellbar.", on: "Fertig! Wir schreiben dir, wenn es etwas Neues gibt.", off: "Du bekommst keine E-Mails mit Neuigkeiten mehr.", err: "Speichern fehlgeschlagen. Prüfe dein Internet.", guest: "Melde dich an, um Neuigkeiten per E-Mail zu bekommen.", old: "Zurzeit schreiben wir dir nur bei neuen Spielen.", more: "Auch über neue Abenteuer informieren" },
    it: { act: "Attivo", stop: "Disattiva", acct: "Per l'account {e}.", row: "Email quando c'è una novità", chk: "Avvisami via email quando c'è una novità (giochi e avventure)", note: "Al massimo una o due email al mese. Puoi disiscriverti quando vuoi.", on: "Fatto! Ti scriviamo quando c'è qualcosa di nuovo.", off: "Non riceverai più email con le novità.", err: "Impossibile salvare. Controlla internet.", guest: "Accedi per ricevere le novità via email.", old: "Per ora ti scriviamo solo per i giochi nuovi.", more: "Avvisami anche per le avventure" }
  };
  var PEND = "pastelo_news_pending";
  function code() { return String((window.PL && PL.code) || "ro").slice(0, 2); }
  function x() { return TX[code()] || TX.en; }
  function esc(t) { var d = document.createElement("i"); d.textContent = String(t == null ? "" : t); return d.innerHTML; }
  function signed() { try { return !!(window.PACC && PACC.user && PACC.user()); } catch (e) { return false; } }
  function toast(s) { var el = document.getElementById("toast"); if (el) { el.textContent = s; el.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(function () { el.classList.remove("on"); }, 2600); } }

  var all = true;   // false = acordul vechi, doar pentru jocuri noi
  var state = null;   // null = încă necunoscut
  var srv = null, want = 0, busyN = 0, line = Promise.resolve();   // srv = ultima stare confirmată de server; alegerile pleacă pe rând
  // ultima stare știută, pe cont: butonul apare corect de la început, fără să aștepte serverul (serverul rămâne sursa adevărată)
  var CK = "pastelo_news", seq = 0;
  function uid() { try { return PACC.user().id; } catch (e) {} try { return (localStorage.getItem("pastelo_sb_auth") && JSON.parse(localStorage.getItem("pastelo_acc")).uid) || ""; } catch (e) { return ""; } }
  function remember() { try { localStorage.setItem(CK, JSON.stringify({ u: uid(), on: !!state, all: all })); } catch (e) {} }
  function recall() { try { var c = JSON.parse(localStorage.getItem(CK)); if (c && c.u && c.u === uid()) { state = !!c.on; all = !state || !!c.all; paint(); } } catch (e) {} }
  function rpc(fn, args) { return PACC.client().then(function (sb) { return sb.rpc(fn, args || {}); }).then(function (r) { if (r.error) throw r.error; return r.data; }); }
  function load(again) {
    if (!signed()) { state = null; paint(); return Promise.resolve(false); }
    var my = ++seq, u = uid();
    return rpc("newsletter_info").then(function (v) {
      if (my !== seq || busyN || u !== uid()) return state;   // între timp jucătorul a apăsat sau a schimbat contul: răspunsul e vechi
      state = !!(v && v.on); all = !state || !!v.all; srv = [state, all]; remember(); paint(); return state;
    }, function () { if (!again) setTimeout(function () { if (my === seq) load(true); }, 4000); return state; });
  }
  function setOn(v) {
    var t = x(), my = ++want, was = [state, all]; seq++; busyN++; state = !!v; paint();
    var send = function () { return rpc("newsletter_set", { v: !!v, lg: code(), sc: "all" }); };
    // din mai multe apăsări la rând pleacă doar ultima, după ce s-a terminat cea dinainte: trimise deodată, „pornit” putea ajunge pe server după „oprit”
    line = line.then(function () {
      if (my !== want) return;
      return send().catch(function () { return new Promise(function (r) { setTimeout(r, 1200); }).then(function () { return my === want ? send() : null; }); }).then(function (r) {
        if (r !== null) srv = [!!r, true];
        if (my !== want) return; state = !!r; all = true; remember(); paint(); toast(state ? t.on : t.off);
      }, function () { if (my !== want) return; var b = srv || was; state = b[0]; all = b[1]; paint(); toast(t.err); });   // nesalvat: butonul se întoarce, nu arată fals
    }).then(function () { busyN--; });
    return line;
  }

  function css() {
    if (document.getElementById("nwsCss")) return;
    var st = document.createElement("style"); st.id = "nwsCss";
    st.textContent =
      ".nwsTg{width:50px;height:30px;border-radius:30px;background:var(--cell,#efe9f5);position:relative;flex:none;border:0;cursor:pointer;transition:background .2s}.nwsTg::after{content:'';position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:var(--card,#fff);box-shadow:0 1px 4px rgba(0,0,0,.15);transition:transform .2s}.nwsTg.on{background:var(--p1,#9de5c8)}.nwsTg.on::after{transform:translateX(20px)}" +
      ".nwsRow{display:flex;align-items:center;justify-content:space-between;gap:10px;text-align:left;font-weight:800;margin:10px 0 2px}.nwsRow span{font-size:15px;color:var(--ink,#3d3550)}" +
      ".nwsChk{display:flex;align-items:flex-start;gap:10px;text-align:left;margin:10px 2px 4px;cursor:pointer;font-weight:700;font-size:14px;color:var(--ink,#3d3550)}.nwsChk input{position:absolute;opacity:0;pointer-events:none}" +
      ".nwsChk i{flex:none;width:22px;height:22px;border-radius:7px;border:2px solid var(--p4,#a6a1e8);background:var(--card,#fff);display:grid;place-items:center;margin-top:-1px}.nwsChk input:checked+i{background:var(--p4,#a6a1e8)}" +
      ".nwsChk i svg{width:14px;height:14px;opacity:0}.nwsChk input:checked+i svg{opacity:1}.nwsChk input:focus-visible+i{outline:2px solid var(--p0,#7ec8e3);outline-offset:2px}" +
      ".nwsMore{text-align:left;font-size:13px;font-weight:700;color:var(--mut);margin:6px 0 8px}.nwsMore button{display:inline-block;margin:6px 0 0;padding:8px 14px;border:0;border-radius:99px;background:var(--p1,#9de5c8);color:#234c3c;font:inherit;font-weight:900}.nwsMore span{display:block}" +
      ".nwsRow .nwsOk{display:inline-flex;align-items:center;gap:5px;min-height:30px;flex:none;font-size:14px;color:#2f8a5c}.nwsOk svg{width:15px;height:15px}.nwsOk b{font-weight:800}:root[data-theme=dark] .nwsRow .nwsOk{color:#9de5c8}@media(prefers-color-scheme:dark){:root:not([data-theme=light]) .nwsRow .nwsOk{color:#9de5c8}}.nwsRow [hidden]{display:none!important}" +
      ".nwsOff{border:0;background:none;padding:6px 4px;margin:-6px 0;font:inherit;font-weight:800;color:inherit;text-decoration:underline;cursor:pointer}" +
      ".nwsNote{font-size:12px;color:var(--mut,#8a8398);font-weight:600;text-align:left;margin:0 0 8px}";
    document.head.appendChild(st);
  }
  var CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  function paint() {
    [].forEach.call(document.querySelectorAll(".nwsTg"), function (b) { b.classList.toggle("on", !!state); b.setAttribute("aria-pressed", state ? "true" : "false"); });
    // acordul e pe cont, nu pe dispozitiv: spunem pentru care
    var to = document.getElementById("nwsTo"), em = ""; try { em = PACC.user().email || ""; } catch (e) {}
    if (to) { to.hidden = !em; to.textContent = em ? x().acct.replace("{e}", em) : ""; }
    // odată activat (la fel ca la memento): comutatorul dispare, rămâne „Activat”, iar oprirea e un link mic dedesubt
    [].forEach.call(document.querySelectorAll(".nwsRow"), function (r) {
      r.querySelector(".nwsTg").hidden = !!state; var ok = r.querySelector(".nwsOk"); ok.hidden = !state; ok.lastChild.textContent = x().act;
      var n = r.parentNode && r.parentNode.querySelector(".nwsNote"); if (!n) return;
      var b = n.querySelector(".nwsOff"); if (b) b.remove();
      if (state) { b = document.createElement("button"); b.type = "button"; b.className = "nwsOff"; b.textContent = x().stop; b.onclick = function () { setOn(false); }; n.appendChild(document.createTextNode(" ")); n.appendChild(b); }
    });
    // abonat cu acordul vechi (doar jocuri): poate adăuga și aventurile, doar dacă vrea
    [].forEach.call(document.querySelectorAll(".nwsRow"), function (r) {
      var o = r.nextElementSibling; if (o && o.classList.contains("nwsMore")) o.remove(); if (!state || all) return;
      var d = document.createElement("div"); d.className = "nwsMore"; d.innerHTML = "<span></span><button type=button></button>"; d.firstChild.textContent = x().old; d.lastChild.textContent = x().more;
      d.lastChild.onclick = function () { setOn(true); }; r.insertAdjacentElement("afterend", d);
    });
  }
  function toggleBtn(label) {
    var row = document.createElement("div"); row.className = "nwsRow";
    row.innerHTML = "<span></span>" + '<button type="button" class="nwsTg" aria-pressed="false"></button><span class="nwsOk" hidden>' + CHECK.replace("#fff", "currentColor") + "<b></b></span>";
    row.firstChild.textContent = label;
    row.querySelector("button").setAttribute("aria-label", label);
    row.querySelector("button").onclick = function () {
      if (!signed()) { toast(x().guest); try { var m = this.closest(".mod"); if (m) m.classList.remove("on"); } catch (e) {} if (window.PACC) PACC.open(); return; }
      if (state === null) { var b = this; b.disabled = true; load().then(function () { b.disabled = false; setOn(!state); }); return; }
      setOn(!state);
    };
    return row;
  }

  // fereastra contului (shared/account.js o cheamă după fiecare desenare)
  function mount(card, isIn) {
    if (!card) return; css();
    var t = x();
    if (isIn) {
      var save = card.querySelector("#accSave"); if (!save || card.querySelector(".nwsRow")) return;
      var row = toggleBtn(t.chk), note = document.createElement("p");
      note.className = "nwsNote"; note.textContent = t.note;
      save.parentNode.insertBefore(row, save); save.parentNode.insertBefore(note, save);
      paint(); load();
    } else {
      var send = card.querySelector("#accSend"); if (!send || card.querySelector(".nwsChk")) return;
      var lb = document.createElement("label"); lb.className = "nwsChk";
      var pend = false; try { pend = localStorage.getItem(PEND) === "1"; } catch (e) {}
      lb.innerHTML = '<input type="checkbox"' + (pend ? " checked" : "") + "><i>" + CHECK + "</i><span></span>";
      lb.querySelector("span").textContent = t.chk;
      lb.querySelector("input").onchange = function () { try { if (this.checked) localStorage.setItem(PEND, "1"); else localStorage.removeItem(PEND); } catch (e) {} };
      // bifa e înaintea butoanelor Google/Apple, ca să se aplice și conectării prin ele
      var first = card.querySelector("#accG, #accA") || send;
      first.parentNode.insertBefore(lb, first);
    }
  }
  // după conectare: dacă a bifat la conectare, îl abonăm
  var seen = "";
  function afterSign() {
    if (!signed()) { if (uid()) { recall(); return; } state = null; seen = ""; paint(); return; }
    var pend = false; try { pend = localStorage.getItem(PEND) === "1"; } catch (e) {}
    if (seen !== uid()) { seen = uid(); state = srv = null; recall(); if (!pend) load(); }
    if (pend) { try { localStorage.removeItem(PEND); } catch (e) {} setOn(true); }
  }

  // rândul din Setări (pagina principală)
  function hubRow() {
    var m = document.getElementById("setMod"); if (!m) return;
    var card = m.querySelector(".card"); if (!card || card.querySelector(".nwsRow")) return;
    css();
    var anchor = document.getElementById("pushNote") || document.getElementById("pushRow");
    var row = toggleBtn(x().row); row.classList.add("row"); row.style.margin = "0";
    if (anchor) anchor.parentNode.insertBefore(row, anchor.nextSibling); else card.insertBefore(row, card.querySelector(".accBtn"));
    var to = document.createElement("p"); to.id = "nwsTo"; to.className = "nwsNote"; to.style.cssText = "margin:5px 0 8px;overflow-wrap:anywhere"; to.hidden = true; row.insertAdjacentElement("afterend", to);
    paint();
  }

  function start() {
    hubRow();
    var sb = document.getElementById("setBtn"); if (sb) sb.addEventListener("click", function () { hubRow(); afterSign(); if (signed()) load(); });
    if (window.PACC && PACC.onChange) PACC.onChange(afterSign);
    afterSign(); setTimeout(afterSign, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  window.PNEWS = { mount: mount, set: setOn };
})();
