/* Pastelo – e-mail când apar jocuri noi (newsletter), doar cu acordul jucătorului.
   - În fereastra contului: la conectare o bifă (nebifată implicit); în cont, un comutator.
   - Pe pagina principală: un rând în Setări (pentru invitați deschide conectarea).
   - Serverul: newsletter_get / newsletter_set (tabelul newsletter); dezabonare cu un clic: /dezabonare/?t=TOKEN.
   Fără emoji. */
(function () {
  var TX = {
    ro: { row: "E-mail când apar jocuri noi", chk: "Anunță-mă pe e-mail când apar jocuri noi", note: "Cel mult câteva e-mailuri pe an. Te poți dezabona oricând.", on: "Gata! Îți scriem când apare un joc nou.", off: "Nu mai primești e-mailuri despre jocuri noi.", err: "Nu s-a putut salva. Verifică internetul.", guest: "Conectează-te ca să primești vești pe e-mail." },
    en: { row: "Email me about new games", chk: "Email me when new games come out", note: "Only a few emails a year. Unsubscribe any time.", on: "Done! We'll write when a new game comes out.", off: "You won't get emails about new games.", err: "Couldn't save. Check your internet.", guest: "Sign in to get news by email." },
    ru: { row: "Письма о новых играх", chk: "Сообщать по почте о новых играх", note: "Лишь несколько писем в год. Отписаться можно в любой момент.", on: "Готово! Напишем, когда выйдет новая игра.", off: "Письма о новых играх больше не придут.", err: "Не удалось сохранить. Проверьте интернет.", guest: "Войдите, чтобы получать новости по почте." },
    es: { row: "Correo cuando haya juegos nuevos", chk: "Avísame por correo cuando haya juegos nuevos", note: "Solo unos pocos correos al año. Puedes darte de baja cuando quieras.", on: "¡Listo! Te escribiremos cuando salga un juego nuevo.", off: "Ya no recibirás correos sobre juegos nuevos.", err: "No se pudo guardar. Revisa internet.", guest: "Inicia sesión para recibir novedades por correo." },
    pt: { row: "E-mail quando houver jogos novos", chk: "Avise-me por e-mail quando houver jogos novos", note: "Só alguns e-mails por ano. Cancele quando quiser.", on: "Pronto! Escreveremos quando sair um jogo novo.", off: "Você não receberá mais e-mails sobre jogos novos.", err: "Não foi possível salvar. Verifique a internet.", guest: "Entre para receber novidades por e-mail." },
    fr: { row: "E-mail pour les nouveaux jeux", chk: "Préviens-moi par e-mail quand un nouveau jeu sort", note: "Quelques e-mails par an seulement. Désinscription à tout moment.", on: "C'est noté ! On t'écrit quand un nouveau jeu sort.", off: "Tu ne recevras plus d'e-mails sur les nouveaux jeux.", err: "Enregistrement impossible. Vérifie internet.", guest: "Connecte-toi pour recevoir les nouvelles par e-mail." },
    de: { row: "E-Mail bei neuen Spielen", chk: "Per E-Mail über neue Spiele informieren", note: "Nur wenige E-Mails im Jahr. Jederzeit abbestellbar.", on: "Fertig! Wir schreiben dir, wenn ein neues Spiel erscheint.", off: "Du bekommst keine E-Mails über neue Spiele mehr.", err: "Speichern fehlgeschlagen. Prüfe dein Internet.", guest: "Melde dich an, um Neuigkeiten per E-Mail zu bekommen." },
    it: { row: "Email quando escono giochi nuovi", chk: "Avvisami via email quando escono giochi nuovi", note: "Solo poche email all'anno. Puoi disiscriverti quando vuoi.", on: "Fatto! Ti scriviamo quando esce un gioco nuovo.", off: "Non riceverai più email sui giochi nuovi.", err: "Impossibile salvare. Controlla internet.", guest: "Accedi per ricevere le novità via email." }
  };
  var PEND = "pastelo_news_pending";
  function code() { return String((window.PL && PL.code) || "ro").slice(0, 2); }
  function x() { return TX[code()] || TX.en; }
  function esc(t) { var d = document.createElement("i"); d.textContent = String(t == null ? "" : t); return d.innerHTML; }
  function signed() { try { return !!(window.PACC && PACC.user && PACC.user()); } catch (e) { return false; } }
  function toast(s) { var el = document.getElementById("toast"); if (el) { el.textContent = s; el.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(function () { el.classList.remove("on"); }, 2600); } }

  var state = null;   // null = încă necunoscut
  function rpc(fn, args) { return PACC.client().then(function (sb) { return sb.rpc(fn, args || {}); }).then(function (r) { if (r.error) throw r.error; return r.data; }); }
  function load() { if (!signed()) { state = null; return Promise.resolve(false); } return rpc("newsletter_get").then(function (v) { state = !!v; paint(); return state; }, function () { return false; }); }
  function setOn(v) {
    var t = x();
    return rpc("newsletter_set", { v: !!v, lg: code() }).then(function (r) { state = !!r; paint(); toast(state ? t.on : t.off); }, function () { paint(); toast(t.err); });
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
      ".nwsNote{font-size:12px;color:var(--mut,#8a8398);font-weight:600;text-align:left;margin:0 0 8px}";
    document.head.appendChild(st);
  }
  var CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  function paint() {
    [].forEach.call(document.querySelectorAll(".nwsTg"), function (b) { b.classList.toggle("on", !!state); b.setAttribute("aria-pressed", state ? "true" : "false"); });
  }
  function toggleBtn(label) {
    var row = document.createElement("div"); row.className = "nwsRow";
    row.innerHTML = "<span></span>" + '<button type="button" class="nwsTg" aria-pressed="false"></button>';
    row.querySelector("span").textContent = label;
    row.querySelector("button").setAttribute("aria-label", label);
    row.querySelector("button").onclick = function () {
      if (!signed()) { toast(x().guest); try { var m = this.closest(".mod"); if (m) m.classList.remove("on"); } catch (e) {} if (window.PACC) PACC.open(); return; }
      var v = !state; state = v; paint(); setOn(v);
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
  function afterSign() {
    if (!signed()) { state = null; paint(); return; }
    var pend = false; try { pend = localStorage.getItem(PEND) === "1"; } catch (e) {}
    if (pend) { try { localStorage.removeItem(PEND); } catch (e) {} setOn(true); } else if (state === null) load();
  }

  // rândul din Setări (pagina principală)
  function hubRow() {
    var m = document.getElementById("setMod"); if (!m) return;
    var card = m.querySelector(".card"); if (!card || card.querySelector(".nwsRow")) return;
    css();
    var anchor = document.getElementById("pushNote") || document.getElementById("pushRow");
    var row = toggleBtn(x().row); row.classList.add("row"); row.style.margin = "0";
    if (anchor) anchor.parentNode.insertBefore(row, anchor.nextSibling); else card.insertBefore(row, card.querySelector(".accBtn"));
    paint();
  }

  function start() {
    hubRow();
    var sb = document.getElementById("setBtn"); if (sb) sb.addEventListener("click", function () { hubRow(); if (signed() && state === null) load(); });
    if (window.PACC && PACC.onChange) PACC.onChange(afterSign);
    setTimeout(afterSign, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  window.PNEWS = { mount: mount, set: setOn };
})();
