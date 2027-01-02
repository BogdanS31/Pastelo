/* Pastelo – memento zilnic (notificări).
   - Ora vine automat din fusul orar al dispozitivului (adică din țara jucătorului), la ora de vârf pentru jocurile zilnice:
     seara la 19:00; în Spania 21:00; în Italia, Franța, Portugalia, Grecia 20:00.
   - O singură notificare pe zi, doar dacă jucătorul n-a terminat provocările de azi. Textul e în limba aleasă în joc.
   - Pe fiecare pagină, la ieșire, trimitem pe server doar: ziua terminată, seria și ziua seriei (ca să nu primească degeaba).
   - Pe iPhone merge doar în aplicația instalată (cerință Apple). Regula Pastelo: fără emoji. */
(function () {
  var SB_URL = "https://mauemhmteazflyitiwzg.supabase.co", SB_KEY = "sb_publishable_KUwR9UJUxF6gGnphZAk5vA_hm0ABMyX";
  var KEY = "pastelo_push", OFF = "pastelo_push_off";   // OFF: oprit chiar de jucător
  var me = document.currentScript;
  var ROOT = new URL("../", me ? me.src : location.href).href;
  var ua = navigator.userAgent || "";
  var IOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var STANDALONE = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  var SUPPORTED = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

  var T = {
    ro: { act: "Activat", stop: "Oprește", oth: "E pornit pe alt dispozitiv al tău. Aici îl pornești separat.", lbl: "Memento zilnic", t: "Memento zilnic", p: "O dată pe zi, seara, îți amintim de provocările zilei, dacă nu le-ai terminat. Te mai anunțăm doar când un prieten te provoacă la duel sau când îți răspundem la un mesaj.", on: "Pornește", no: "Nu acum", denied: "Notificările sunt blocate pentru Pastelo. Le poți permite din setările browserului sau ale telefonului.", ios: "Pe iPhone, memento-ul merge doar în aplicația instalată.", iosB: "Instalează aplicația", at: "În fiecare seară la {h}, ora ta.", ok: "Memento pornit.", off: "Memento oprit.", err: "Nu s-a putut porni acum. Încearcă din nou mai târziu." },
    en: { act: "On", stop: "Turn off", oth: "It's on for another device of yours. Turn it on separately here.", lbl: "Daily reminder", t: "Daily reminder", p: "Once a day, in the evening, we remind you about today's challenges if you haven't finished them. Apart from that, we only tell you when a friend challenges you to a duel or when we reply to your message.", on: "Turn on", no: "Not now", denied: "Notifications are blocked for Pastelo. You can allow them in your browser or phone settings.", ios: "On iPhone, the reminder only works in the installed app.", iosB: "Install the app", at: "Every evening at {h}, your time.", ok: "Reminder on.", off: "Reminder off.", err: "Couldn't turn it on right now. Try again later." },
    ru: { act: "Включено", stop: "Отключить", oth: "Включено на другом вашем устройстве. Здесь включается отдельно.", lbl: "Ежедневное напоминание", t: "Ежедневное напоминание", p: "Раз в день, вечером, напомним о заданиях дня, если вы их ещё не выполнили. Кроме этого, сообщим только, если друг вызовет вас на дуэль или если мы ответим на ваше сообщение.", on: "Включить", no: "Не сейчас", denied: "Уведомления для Pastelo заблокированы. Их можно разрешить в настройках браузера или телефона.", ios: "На iPhone напоминание работает только в установленном приложении.", iosB: "Установить приложение", at: "Каждый вечер в {h} по вашему времени.", ok: "Напоминание включено.", off: "Напоминание выключено.", err: "Сейчас не получилось. Попробуйте позже." },
    es: { act: "Activado", stop: "Desactivar", oth: "Está activado en otro dispositivo tuyo. Aquí se activa por separado.", lbl: "Recordatorio diario", t: "Recordatorio diario", p: "Una vez al día, por la tarde, te recordamos los retos de hoy si no los has terminado. Aparte de eso, solo te avisamos cuando un amigo te reta a un duelo o cuando respondemos a tu mensaje.", on: "Activar", no: "Ahora no", denied: "Las notificaciones están bloqueadas para Pastelo. Puedes permitirlas en los ajustes del navegador o del teléfono.", ios: "En iPhone, el recordatorio solo funciona en la app instalada.", iosB: "Instalar la app", at: "Cada tarde a las {h}, tu hora.", ok: "Recordatorio activado.", off: "Recordatorio desactivado.", err: "No se pudo activar ahora. Inténtalo más tarde." },
    pt: { act: "Ativado", stop: "Desativar", oth: "Está ativado em outro dispositivo seu. Aqui você ativa separadamente.", lbl: "Lembrete diário", t: "Lembrete diário", p: "Uma vez por dia, à noite, lembramos você dos desafios de hoje, se ainda não terminou. Fora isso, só avisamos quando um amigo desafia você para um duelo ou quando respondemos à sua mensagem.", on: "Ativar", no: "Agora não", denied: "As notificações estão bloqueadas para o Pastelo. Você pode permiti-las nas configurações do navegador ou do celular.", ios: "No iPhone, o lembrete só funciona no app instalado.", iosB: "Instalar o app", at: "Toda noite às {h}, no seu horário.", ok: "Lembrete ativado.", off: "Lembrete desativado.", err: "Não foi possível ativar agora. Tente mais tarde." },
    fr: { act: "Activé", stop: "Désactiver", oth: "Activé sur un autre de tes appareils. Ici, il s'active séparément.", lbl: "Rappel quotidien", t: "Rappel quotidien", p: "Une fois par jour, le soir, on te rappelle les défis du jour si tu ne les as pas finis. Sinon, on te prévient seulement quand un ami te défie en duel ou quand on répond à ton message.", on: "Activer", no: "Pas maintenant", denied: "Les notifications sont bloquées pour Pastelo. Tu peux les autoriser dans les réglages du navigateur ou du téléphone.", ios: "Sur iPhone, le rappel ne marche que dans l'appli installée.", iosB: "Installer l'appli", at: "Chaque soir à {h}, ton heure.", ok: "Rappel activé.", off: "Rappel désactivé.", err: "Impossible pour l'instant. Réessaie plus tard." },
    de: { act: "Aktiv", stop: "Ausschalten", oth: "Auf einem anderen Gerät von dir aktiv. Hier schaltest du sie separat ein.", lbl: "Tägliche Erinnerung", t: "Tägliche Erinnerung", p: "Einmal am Tag, am Abend, erinnern wir dich an die Aufgaben von heute, falls du noch nicht fertig bist. Sonst melden wir uns nur, wenn dich ein Freund zum Duell fordert oder wenn wir auf deine Nachricht antworten.", on: "Einschalten", no: "Nicht jetzt", denied: "Benachrichtigungen sind für Pastelo blockiert. Du kannst sie in den Browser- oder Handy-Einstellungen erlauben.", ios: "Auf dem iPhone funktioniert die Erinnerung nur in der installierten App.", iosB: "App installieren", at: "Jeden Abend um {h}, deine Zeit.", ok: "Erinnerung an.", off: "Erinnerung aus.", err: "Gerade nicht möglich. Versuch es später noch einmal." },
    it: { act: "Attivo", stop: "Disattiva", oth: "È attivo su un altro tuo dispositivo. Qui si attiva separatamente.", lbl: "Promemoria giornaliero", t: "Promemoria giornaliero", p: "Una volta al giorno, la sera, ti ricordiamo le sfide di oggi, se non le hai finite. Oltre a questo, ti avvisiamo solo quando un amico ti sfida a duello o quando rispondiamo a un tuo messaggio.", on: "Attiva", no: "Non ora", denied: "Le notifiche sono bloccate per Pastelo. Puoi consentirle nelle impostazioni del browser o del telefono.", ios: "Su iPhone il promemoria funziona solo nell'app installata.", iosB: "Installa l'app", at: "Ogni sera alle {h}, ora tua.", ok: "Promemoria attivo.", off: "Promemoria disattivato.", err: "Non è stato possibile ora. Riprova più tardi." }
  };
  function L() { var c = (window.PL && PL.code) || "en"; return T[c] || T.en; }
  function lsGet(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function lsSet(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  // fusul orar → ora de vârf
  function tz() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"; } catch (e) { return "UTC"; } }
  function hourFor(z) {
    if (/^(Europe\/Madrid|Atlantic\/Canary|Africa\/Ceuta)$/.test(z)) return 21;
    if (/^(Europe\/(Rome|Lisbon|Paris|Athens|Vatican|San_Marino|Monaco)|Atlantic\/(Madeira|Azores))$/.test(z)) return 20;
    return 19;
  }
  function hh(h) { var d = new Date(); d.setHours(h, 0, 0, 0); try { return d.toLocaleTimeString((window.PL && PL.loc) || "en-GB", { hour: "2-digit", minute: "2-digit" }); } catch (e) { return h + ":00"; } }

  // starea zilei din datele jocurilor (aceeași regulă ca pe pagina principală, D.tot)
  function dayKey(off) { var d = new Date(Date.now() - (off || 0) * 864e5); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function g(k) { return lsGet("pst_" + k); }
  function status() {
    var today = dayKey(0), y = dayKey(1);
    var day = g("day") || {}, wday = g("wday") || {}, nu = g("nu_day") || {}, s10 = g("s10_day") || {}, pz = g("pz_day") || {}, pc = g("pc_day") || {}, tr = g("tr_day") || {}, sd = g("sd_day") || {}, sc = g("sc_day") || {}, pk = g("pk_day") || {}, bl = g("bl_day") || {}, gf = g("gf_day") || {}, pf = g("pf_day") || {}, sg = g("sg_day") || {}, fo = g("fo_day") || {}, mz = g("mz_day") || {};
    var tasks = (day.last === today ? 1 : 0) + (nu.d === today ? 1 : 0) + (s10.d === today ? 1 : 0) + (pz.d === today ? 1 : 0) + (pc.d === today ? 1 : 0) + (tr.d === today ? 1 : 0) + (sd.d === today ? 1 : 0) + (sc.d === today ? 1 : 0) + (pk.d === today ? 1 : 0) + (bl.d === today ? 1 : 0) + (gf.d === today ? 1 : 0) + (pf.d === today ? 1 : 0) + (sg.d === today ? 1 : 0) + (fo.d === today ? 1 : 0) + (mz.d === today ? 1 : 0);
    [5, 6, 7].forEach(function (n) { if (["ro", "en", "ru", "es", "pt", "fr", "de", "it"].some(function (l) { var s = g("w_" + l + n); return s && s.d === today && s.done; })) tasks++; });
    var bS = (day.last === today || day.last === y) ? (day.streak || 0) : 0, wS = (wday.last === today || wday.last === y) ? (wday.streak || 0) : 0;
    var playedToday = day.last === today || wday.last === today;
    return { dday: tasks >= (today < "2026-12-25" ? 6 : today < "2026-12-27" ? 9 : today < "2026-12-29" ? 11 : today < "2026-12-30" ? 12 : today < "2026-12-31" ? 13 : today < "2027-01-01" ? 14 : today < "2027-01-02" ? 15 : today < "2027-01-03" ? 16 : 18) ? today : null, stk: Math.max(bS, wS), sd: playedToday ? today : y };
  }

  function rpc(fn, body, keepalive) {
    var h = { "Content-Type": "application/json", apikey: SB_KEY };
    try { var a = JSON.parse(localStorage.getItem("pastelo_sb_auth") || "null"); if (a && a.access_token && a.expires_at * 1000 > Date.now()) h.Authorization = "Bearer " + a.access_token; } catch (e) {}
    return fetch(SB_URL + "/rest/v1/rpc/" + fn, { method: "POST", headers: h, body: JSON.stringify(body || {}), keepalive: !!keepalive })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (t) { return t ? JSON.parse(t) : null; });
  }
  function unb64u(s) { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; var r = atob(s), o = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) o[i] = r.charCodeAt(i); return o; }
  function b64u(buf) { var b = new Uint8Array(buf), s = ""; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function gid() { var v = localStorage.getItem("pastelo_gid"); return v && /^[0-9a-f-]{36}$/.test(v) ? v : null; }

  function body(sub) {
    var j = sub.toJSON ? sub.toJSON() : sub, st = status(), z = tz();
    return { ep: j.endpoint, k: j.keys.p256dh, a: j.keys.auth, tzn: z, hr: hourFor(z), lg: (window.PL && PL.code) || "en", g: gid(), dday: st.dday, stk: st.stk, sd: st.sd };
  }
  // trimite starea doar dacă s-a schimbat (sau o dată pe zi)
  var going = "";   // ce e pe drum: la ieșirea din pagină vin două semne (ascuns + pagehide), dar trimitem o dată
  function sync(keepalive) {
    if (!SUPPORTED || lsGet(OFF) || Notification.permission !== "granted") return;
    var s = lsGet(KEY) || {}, had = !!s.ep;
    navigator.serviceWorker.getRegistration(ROOT).then(function (reg) {
      if (!reg) return; return reg.pushManager.getSubscription().then(function (sub) {
        // browserul a pierdut abonarea (se întâmplă la actualizări): o refacem singuri, ca memento-ul să rămână pornit
        if (!sub) { if (!had || keepalive) return; return enable().then(render); }
        var b = body(sub), sig = JSON.stringify([b.ep, b.k, b.tzn, b.lg, b.dday, b.stk, b.sd, dayKey(0)]);
        if (sig === s.sig && sub.endpoint === s.ep) return;
        if (sig === going) return; going = sig;
        return rpc("push_save", b, keepalive).then(function (ok) { going = ""; if (ok) { lsSet(KEY, { ep: sub.endpoint, sig: sig }); if (!had) render(); } }, function () { going = ""; });
      });
    }).catch(function () {});
  }
  function enable() {
    var x = L();
    return Notification.requestPermission().then(function (perm) {
      if (perm !== "granted") throw new Error("denied");
      return navigator.serviceWorker.register(ROOT + "sw.js", { scope: ROOT }).then(function () { return navigator.serviceWorker.ready; });
    }).then(function (reg) {
      return rpc("push_pub").then(function (pub) {
        if (!pub) throw new Error("nokey");
        return reg.pushManager.getSubscription().then(function (old) {
          return old || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: unb64u(pub) });
        });
      });
    }).then(function (sub) {
      return rpc("push_save", body(sub)).then(function (ok) { if (!ok) throw new Error("save"); lsSet(OFF, null); lsSet(KEY, { ep: sub.endpoint, sig: "" }); return true; });
    });
  }
  function disable() {
    var s = lsGet(KEY); lsSet(KEY, null); lsSet(OFF, 1);
    return navigator.serviceWorker.getRegistration(ROOT).then(function (reg) { return reg && reg.pushManager.getSubscription(); })
      .then(function (sub) { var ep = (sub && sub.endpoint) || (s && s.ep); if (sub) sub.unsubscribe(); if (ep) return rpc("push_del", { ep: ep }); })
      .catch(function () {});
  }
  function isOn() { return !!(lsGet(KEY) && SUPPORTED && Notification.permission === "granted"); }

  // ---------- setările de pe pagina principală ----------
  function toast(s) { var t = document.getElementById("toast"); if (!t) return; t.textContent = s; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove("on"); }, 2600); }
  function modal(html) {
    var m = document.getElementById("pushMod");
    if (!m) {
      m = document.createElement("div"); m.className = "mod"; m.id = "pushMod"; m.setAttribute("role", "dialog"); m.innerHTML = '<div class="card"></div>';
      m.addEventListener("click", function (e) { if (e.target === m || e.target.hasAttribute("data-close")) m.classList.remove("on"); });
      document.body.appendChild(m);
    }
    m.firstChild.innerHTML = html; m.classList.add("on"); return m;
  }
  var BELL = '<svg viewBox="0 0 64 64" width="64" height="64" style="display:block;margin:0 auto 8px"><circle cx="32" cy="32" r="28" fill="var(--cell,#efe9f5)"/><path d="M32 15c-7 0-12 5.4-12 12.5V35l-4 6h32l-4-6v-7.5C44 20.4 39 15 32 15z" fill="#ffd36b"/><path d="M27 45a5 5 0 0 0 10 0z" fill="#ffb27a"/><circle cx="44" cy="19" r="5" fill="#f4a7b9"/></svg>';
  function render() {
    var row = document.getElementById("pushRow"); if (!row) return;
    var x = L(), tg = document.getElementById("pushTg"), note = document.getElementById("pushNote");
    document.getElementById("pushL").textContent = x.lbl;
    var iosTab = IOS && !STANDALONE;
    if (!SUPPORTED && !iosTab) { row.hidden = true; note.hidden = true; return; }
    row.hidden = false;
    var on = !iosTab && isOn();
    tg.classList.toggle("on", on); tg.setAttribute("aria-pressed", on ? "true" : "false"); tg.setAttribute("aria-label", x.lbl);
    // odată activat, comutatorul dispare: rămâne „Activat”, iar oprirea e un link mic dedesubt
    var ok = document.getElementById("pushOk");
    if (!ok) { ok = document.createElement("span"); ok.id = "pushOk"; ok.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><b></b>'; tg.insertAdjacentElement("afterend", ok); }
    ok.lastChild.textContent = x.act; ok.hidden = !on; tg.hidden = on;
    note.hidden = false; note.onclick = null; note.classList.remove("lnk");
    if (iosTab) { note.innerHTML = x.ios + " <u>" + x.iosB + "</u>"; note.classList.add("lnk"); note.onclick = function () { if (window.PPWA) PPWA.show(); }; }
    else if (Notification.permission === "denied") note.textContent = x.denied;
    else if (on) {
      note.textContent = x.at.replace("{h}", hh(hourFor(tz()))) + " ";
      var st = document.createElement("button"); st.type = "button"; st.className = "pushOff"; st.textContent = x.stop; st.onclick = onToggle; note.appendChild(st);
    }
    else { note.hidden = true; if (other) { note.hidden = false; note.textContent = x.oth; } }
  }
  // memento-ul e pe dispozitiv: dacă e pornit pe altul din același cont, o spunem aici
  var other = false;
  function askOther() {
    var a = lsGet("pastelo_sb_auth"); if (!SUPPORTED || isOn() || !a || !a.access_token) { other = false; return; }
    rpc("push_other", {}).then(function (v) { other = v === true; render(); }, function () {});
  }
  var offing = false;
  function onToggle() {
    var x = L(); if (offing) return;   // oprirea e în curs: a doua apăsare nu deschide fereastra de pornire
    if (IOS && !STANDALONE) { if (window.PPWA) PPWA.show(); return; }
    if (isOn()) { offing = true; disable().then(function () { offing = false; render(); toast(x.off); }); return; }
    if (Notification.permission === "denied") { render(); return; }
    var m = modal(BELL + "<h3>" + x.t + "</h3><p>" + x.p + '</p><p style="font-weight:800">' + x.at.replace("{h}", hh(hourFor(tz()))) + '</p><button class="big" id="pushGo">' + x.on + '</button><button class="big ghost" data-close>' + x.no + "</button>");
    document.getElementById("pushGo").onclick = function () {
      m.classList.remove("on");
      enable().then(function () { render(); toast(x.ok); }, function (e) { render(); if (String(e && e.message) !== "denied") toast(x.err); });
    };
  }
  function start() {
    var css = document.createElement("style");
    css.textContent = ".tgp{width:50px;height:30px;border-radius:30px;background:var(--cell);position:relative;flex:none;border:0;cursor:pointer;transition:background .2s}.tgp::after{content:'';position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:var(--card,#fff);box-shadow:0 1px 4px var(--sh,rgba(0,0,0,.15));transition:transform .2s}.tgp.on{background:var(--p1)}.tgp.on::after{transform:translateX(20px)}.pushNote{font-size:12px!important;margin:5px 0 8px!important;text-align:left;color:var(--mut)}.pushNote.lnk{cursor:pointer}#pushOk{display:inline-flex;align-items:center;gap:5px;min-height:30px;font-size:14px;color:#2f8a5c}#pushOk b{font-weight:800}:root[data-theme=dark] #pushOk{color:#9de5c8}@media(prefers-color-scheme:dark){:root:not([data-theme=light]) #pushOk{color:#9de5c8}}.pushOff{border:0;background:none;padding:6px 4px;margin:-6px 0;font:inherit;font-weight:800;color:inherit;text-decoration:underline;cursor:pointer}#pushOk[hidden],#pushTg[hidden],#pushRow[hidden],#pushNote[hidden]{display:none!important}";
    document.head.appendChild(css);
    var tg = document.getElementById("pushTg"); if (tg) tg.addEventListener("click", onToggle);
    var sb = document.getElementById("setBtn"); if (sb) sb.addEventListener("click", function () { setTimeout(render, 0); askOther(); });
    render(); setTimeout(sync, 2500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") sync(true); });
  addEventListener("pagehide", function () { sync(true); });
  window.PPUSH = { sync: sync, render: render, on: isOn, status: status };
})();
