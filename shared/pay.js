/* Pastelo – cumpărături (Plus, fără reclame, teme, figurine), ținute pe server, legate de cont.
   CFG.mode:
     "demo" – ca până acum: butoanele activează direct, fără plată. Cadourile din admin se adaugă peste.
     "test" – plată de probă Paddle, doar în browserele care au deschis o dată pagina cu ?paytest=1 (ieșire: ?paytest=0).
              Serverul acceptă plățile de probă doar pentru contul de administrator.
     "live" – plată reală; tot ce e deblocat vine din my_purchases(), nu din memoria browserului.
   Aici nu stă niciun secret: token-ul Paddle „client-side” e făcut să fie public. */
(function () {
  var CFG = { mode: "live", sandbox: true, token: "test_0c41aaad08183705a30173b1803",
    prices: { plus: "pri_01mag52nf13xn80qbw5zazdgj1", noads: "pri_01mag54absxgxctbpv3ctee918" } };   // prices: { plus: "pri_…", noads: "pri_…", "theme:retro": "pri_…" }
  // contul Paddle real: pornit DOAR prin CFG.mode = "live" (după confirmarea Fiscului, aprobarea Paddle și 8 ianuarie 2027)
  // Proba pe contul real, pe 0 lei: ?paylive=COD (codul unei reduceri de 100% din Paddle; ieșire: ?paylive=0). Merge doar cu contul de administrator
  // și se închide singură dacă totalul nu e zero.
  var LT = null;
  try {
    var ql = new URLSearchParams(location.search).get("paylive");
    if (ql === "0") localStorage.removeItem("pastelo_paylive"); else if (ql && /^[A-Za-z0-9]{4,32}$/.test(ql)) localStorage.setItem("pastelo_paylive", ql);
    LT = CFG.mode === "test" ? localStorage.getItem("pastelo_paylive") : null;
  } catch (e) {}
  if (CFG.mode === "live" || LT) { CFG.sandbox = false; CFG.token = "live_cf00e59bc5fabc341e01e989a38"; CFG.prices = { plus: "pri_01mahrgy225waeby3z831dbaj9", noads: "pri_01mahrmxeyez76vjpq80jzy2qz" }; }
  var OWN = "pastelo_own", FLAG = "pastelo_paytest", AUTH = "pastelo_sb_auth", PADDLE = "https://cdn.paddle.com/paddle/v2/paddle.js";

  var PREM = ["retro", "classic", "sakura", "autumn", "winter", "candy", "arcade", "garden", "mine"];
  // [cont necesar, buton da, buton nu, se pregătește, se confirmă, întârzie, eroare]
  var TX = {
    ro: ["Ca să nu pierzi ce cumperi, ai nevoie de un cont Pastelo. Durează un minut.", "Conectează-mă", "Mai târziu", "Se deschide plata…", "Plata a trecut, se activează…", "Plata a trecut. Activarea durează puțin mai mult; o găsești în cont în câteva minute.", "Plata nu s-a putut deschide. Încearcă din nou."],
    en: ["To keep what you buy, you need a Pastelo account. It takes a minute.", "Sign in", "Later", "Opening checkout…", "Payment received, activating…", "Payment received. Activation is taking a bit longer; it will be in your account in a few minutes.", "Couldn't open checkout. Please try again."],
    ru: ["Чтобы не потерять покупку, нужен аккаунт Pastelo. Это займёт минуту.", "Войти", "Позже", "Открываем оплату…", "Оплата прошла, активируем…", "Оплата прошла. Активация займёт чуть больше времени: покупка появится в аккаунте через несколько минут.", "Не удалось открыть оплату. Попробуйте ещё раз."],
    es: ["Para no perder lo que compras, necesitas una cuenta de Pastelo. Es solo un minuto.", "Iniciar sesión", "Más tarde", "Abriendo el pago…", "Pago recibido, activando…", "Pago recibido. La activación tarda un poco más; estará en tu cuenta en unos minutos.", "No se pudo abrir el pago. Inténtalo de nuevo."],
    pt: ["Para não perder o que você compra, é preciso ter uma conta Pastelo. Leva um minuto.", "Entrar", "Mais tarde", "Abrindo o pagamento…", "Pagamento recebido, ativando…", "Pagamento recebido. A ativação está demorando um pouco mais; estará na sua conta em alguns minutos.", "Não foi possível abrir o pagamento. Tente de novo."],
    fr: ["Pour ne pas perdre tes achats, il te faut un compte Pastelo. Cela prend une minute.", "Me connecter", "Plus tard", "Ouverture du paiement…", "Paiement reçu, activation…", "Paiement reçu. L'activation prend un peu plus de temps ; tu la retrouveras dans ton compte dans quelques minutes.", "Impossible d'ouvrir le paiement. Réessaie."],
    de: ["Damit deine Käufe nicht verloren gehen, brauchst du ein Pastelo-Konto. Das dauert eine Minute.", "Anmelden", "Später", "Zahlung wird geöffnet…", "Zahlung erhalten, wird aktiviert…", "Zahlung erhalten. Die Aktivierung dauert etwas länger; in ein paar Minuten ist alles in deinem Konto.", "Die Zahlung konnte nicht geöffnet werden. Bitte versuch es noch einmal."],
    it: ["Per non perdere i tuoi acquisti ti serve un account Pastelo. Ci vuole un minuto.", "Accedi", "Più tardi", "Apertura del pagamento…", "Pagamento ricevuto, attivazione…", "Pagamento ricevuto. L'attivazione richiede un po' più di tempo; la troverai nel tuo account tra qualche minuto.", "Impossibile aprire il pagamento. Riprova."]
  };
  // [titlul ferestrei de cadou, textul, „Activ”, „Cadou de la Pastelo”, „Fără reclame”]
  var GX = {
    ro: ["Ai primit Pastelo Plus cadou!", "Un cadou de la echipa Pastelo. Iată tot ce ai primit:", "Activ", "Cadou de la Pastelo", "Fără reclame"],
    en: ["You got Pastelo Plus as a gift!", "A gift from the Pastelo team. Here's everything you got:", "Active", "A gift from Pastelo", "No ads"],
    ru: ["Вам подарили Pastelo Plus!", "Подарок от команды Pastelo. Вот всё, что вы получили:", "Активен", "Подарок от Pastelo", "Без рекламы"],
    es: ["¡Te regalamos Pastelo Plus!", "Un regalo del equipo de Pastelo. Esto es todo lo que tienes:", "Activo", "Regalo de Pastelo", "Sin anuncios"],
    pt: ["Você ganhou o Pastelo Plus!", "Um presente da equipe Pastelo. Veja tudo o que você ganhou:", "Ativo", "Presente do Pastelo", "Sem anúncios"],
    fr: ["Pastelo Plus t'est offert !", "Un cadeau de l'équipe Pastelo. Voici tout ce que tu as reçu :", "Actif", "Cadeau de Pastelo", "Sans publicité"],
    de: ["Du hast Pastelo Plus geschenkt bekommen!", "Ein Geschenk vom Pastelo-Team. Das ist alles für dich dabei:", "Aktiv", "Geschenk von Pastelo", "Ohne Werbung"],
    it: ["Hai ricevuto Pastelo Plus in regalo!", "Un regalo dal team di Pastelo. Ecco tutto quello che hai ricevuto:", "Attivo", "Regalo di Pastelo", "Senza pubblicità"]
  };
  function G(i) { return (GX[(window.PL && PL.code) || "en"] || GX.en)[i]; }
  function T(i) { return (TX[(window.PL && PL.code) || "en"] || TX.en)[i]; }
  function raw(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function get(k, d) { var v = raw("pst_" + k); return v === null ? d : v; }
  function toast(s) {
    var t = document.getElementById("toast"); if (!t) return;
    t.textContent = s; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove("on"); }, 4000);
  }

  try {
    var qp = new URLSearchParams(location.search).get("paytest");
    if (qp === "1") localStorage.setItem(FLAG, "1"); else if (qp === "0") localStorage.removeItem(FLAG);
  } catch (e) {}
  function real() { return CFG.mode === "live" || (CFG.mode === "test" && (!!LT || raw(FLAG) === 1)); }
  function localUid() { var a = raw(AUTH); return (a && a.user && a.user.id) || null; }

  function has(list, s) { return list.indexOf(s) >= 0; }
  function pick(list, p) { return list.filter(function (s) { return s.indexOf(p) === 0; }).map(function (s) { return s.slice(p.length); }); }
  // scrie ce are contul în cheile citite de jocuri; old = ce știam înainte (în demo scoatem doar ce a dat serverul și apoi a retras)
  function apply(list, old) {
    var b = JSON.stringify([get("plus", false), get("noads", false), get("themes", []), get("figs", [])]);
    if (real()) {
      put("pst_plus", has(list, "plus")); put("pst_noads", has(list, "plus") || has(list, "noads"));
      put("pst_themes", pick(list, "theme:")); put("pst_figs", pick(list, "fig:"));
      try { localStorage.removeItem("pst_free"); } catch (e) {}
    } else {
      var gone = (old || []).filter(function (s) { return !has(list, s); });
      if (has(list, "plus")) { put("pst_plus", true); put("pst_noads", true); }
      else if (has(gone, "plus")) { put("pst_plus", false); put("pst_plusNew", false); if (!has(list, "noads")) put("pst_noads", false); }
      if (has(list, "noads")) put("pst_noads", true); else if (has(gone, "noads") && !has(list, "plus")) put("pst_noads", false);
      [["themes", "theme:"], ["figs", "fig:"]].forEach(function (x) {
        var add = pick(list, x[1]), rm = pick(gone, x[1]); if (!add.length && !rm.length) return;
        var cur = (get(x[0], []) || []).filter(function (i) { return !has(rm, i); });
        add.forEach(function (i) { if (!has(cur, i)) cur.push(i); }); put("pst_" + x[0], cur);
      });
    }
    var ch = b !== JSON.stringify([get("plus", false), get("noads", false), get("themes", []), get("figs", [])]);
    // tema aleasă nu mai e a lui → tema de bază (temele cu plată sunt de la poziția 5, în ordinea din shop.js)
    var th = PREM[get("theme", 0) - 5];
    if ((ch || real()) && th && !get("plus", false) && !has(get("themes", []) || [], th)) put("pst_theme", 0);
    if (ch) { try { dispatchEvent(new Event("pastelo-own")); } catch (e) {} }
    return ch;
  }

  // la pornire, din ultima stare știută pentru contul conectat (merge și fără internet)
  (function () {
    var o = raw(OWN), u = localUid(), mine = o && (!u || o.uid === u) ? o.skus || [] : [];   // fără sesiune, dar cu OWN = s-a pierdut pe drum (rețea proastă), nu a ieșit omul din cont
    if (real() || mine.length) apply(mine, mine);
  })();

  function sync() {
    var A = window.PACC, u = A && A.user(); if (!u) return Promise.resolve(null);
    return A.client().then(function (sb) { return sb.rpc("my_items"); }).then(function (r) {   // fără sesiune serverul refuză (doar conturile au voie), deci nu poate veni o listă goală din greșeală
      if (!r || r.error || !Array.isArray(r.data)) return null;
      if (!A.user() || A.user().id !== u.id) return null;   // s-a schimbat contul între timp
      var o = raw(OWN), old = o && o.uid === u.id ? o.skus || [] : [];
      var L = r.data.map(function (i) { return i.sku; }), gf = r.data.filter(function (i) { return i.gift; }).map(function (i) { return i.sku; });
      put(OWN, { uid: u.id, skus: L, gifts: gf }); apply(L, old); paintRow();
      if (r.data.some(function (i) { return i.sku === "plus" && i["new"]; })) announce();
      return L;
    }, function () { return null; });
  }
  // cadoul se anunță o singură dată pe cont: fereastra mare pe pagina principală, doar un mesaj scurt în jocuri (nu întrerupem partida)
  var told = false;
  function announce() {
    if (told) return;
    if (document.readyState !== "complete") { addEventListener("load", function () { setTimeout(announce, 600); }, { once: true }); return; }   // fereastra are nevoie de restul paginii
    told = true;
    if (!document.getElementById("meBtn") || !window.PPLUS) { toast(G(0)); return; }
    PPLUS.bought({ title: G(0), sub: G(1), onThemes: window.PSHOP ? function () { PSHOP.openThemes(); } : null });
    // dacă pagina se reîncarcă imediat (progresul vine din cont), cadoul se anunță din nou
    setTimeout(function () { PACC.client().then(function (sb) { sb.rpc("gift_seen").then(function () {}, function () {}); }); }, 2500);
  }
  // rândul „Pastelo Plus · Cadou de la Pastelo” din fereastra contului
  function rowHtml() {
    var o = raw(OWN) || {}, u = localUid(), g = o.uid && (!u || o.uid === u) ? o.gifts || [] : [];
    var p = get("plus", false) === true, n = get("noads", false) === true; if (!p && !n) return "";
    var sp = window.PIC ? PIC(p ? "sparkle" : "noads") : "";
    return '<span class="ownI">' + sp + "</span><span><b>" + (p ? "Pastelo Plus" : G(4)) + "</b><small>" + (has(g, p ? "plus" : "noads") ? G(3) : G(2)) + "</small></span>";
  }
  function paintRow() { var e = document.getElementById("accOwn"); if (e) { e.innerHTML = rowHtml(); e.hidden = !e.innerHTML; } }
  // înapoi în pagină: poate a primit ceva între timp
  var seenAt = Date.now();
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible" && Date.now() - seenAt > 20000) { seenAt = Date.now(); sync(); } });
  var last;
  if (window.PACC) PACC.onChange(function (u) {
    var id = u ? u.id : null; if (id === last) return; last = id;
    // în afara apelului de autentificare, altfel biblioteca Supabase se blochează
    if (id) setTimeout(sync, 0);
    else if (real() && !raw(OWN)) apply([], []);   // la ieșirea din cont, OWN e șters în account.js; dacă mai e aici, sesiunea s-a pierdut singură și păstrăm ce a cumpărat
  });

  var pad = null;
  function paddle() {
    if (pad) return pad;
    pad = new Promise(function (res, rej) {
      var s = document.createElement("script"); s.src = PADDLE; s.async = true;
      s.onload = function () {
        try {
          if (CFG.sandbox) Paddle.Environment.set("sandbox");
          Paddle.Initialize({ token: CFG.token, eventCallback: function (e) { if (e && cb) cb(e); } });
          res(Paddle);
        } catch (e) { rej(e); }
      };
      s.onerror = function () { rej(new Error("paddle")); };
      document.head.appendChild(s);
    });
    pad.catch(function () { pad = null; });
    return pad;
  }
  var cb = null, busy = false;
  // așteaptă confirmarea serverului (mesajul Paddle ajunge de obicei în câteva secunde)
  function wait(sku, done) {
    var end = Date.now() + 90000; toast(T(4));
    (function step() {
      sync().then(function (l) {
        if (l && has(l, sku)) { busy = false; done(); return; }
        if (Date.now() > end) { busy = false; toast(T(5)); return; }
        setTimeout(step, 2500);
      });
    })();
  }
  // Pe telefon: fereastra noastră cu butonul Apple Pay / Google Pay sus (Paddle „express”); la apăsare se deschide direct meniul Apple sau Google.
  // „Alt mod de plată” (card etc.) rămâne dedesubt, în același cadru. Pe calculator rămâne fereastra Paddle obișnuită.
  // Express cere displayMode "inline" și site-ul confirmat la Apple (.well-known). frameTarget = numele clasei, nu id.
  var PX = { ro: ["O singură plată, fără abonament", "Închide"], en: ["One-time payment, no subscription", "Close"], ru: ["Разовая оплата, без подписки", "Закрыть"], es: ["Un solo pago, sin suscripción", "Cerrar"], pt: ["Pagamento único, sem assinatura", "Fechar"], fr: ["Paiement unique, sans abonnement", "Fermer"], de: ["Einmalige Zahlung, kein Abo", "Schließen"], it: ["Pagamento unico, senza abbonamento", "Chiudi"] };
  // acordul de dinainte de plată: în fereastra de cumpărare și în foaia de pe telefon
  var LG = {"ro": "Prin plată accepți [T:Termenii] și [R:Rambursările]. Dacă ai sub 18 ani, cere acordul unui părinte.", "en": "By paying you accept the [T:Terms] and [R:Refunds]. If you are under 18, ask a parent for permission.", "ru": "Оплачивая, вы принимаете [T:Условия] и правила [R:возврата денег]. Если вам нет 18 лет, спросите разрешения у родителей.", "es": "Al pagar aceptas los [T:Términos] y los [R:Reembolsos]. Si tienes menos de 18 años, pide permiso a tus padres.", "pt": "Ao pagar, você aceita os [T:Termos] e os [R:Reembolsos]. Se tiver menos de 18 anos, peça permissão aos seus pais.", "fr": "En payant, tu acceptes les [T:Conditions] et les [R:Remboursements]. Si tu as moins de 18 ans, demande l'accord d'un parent.", "de": "Mit der Zahlung akzeptierst du die [T:Bedingungen] und die [R:Erstattungen]. Wenn du unter 18 bist, frag deine Eltern um Erlaubnis.", "it": "Pagando accetti i [T:Termini] e i [R:Rimborsi]. Se hai meno di 18 anni, chiedi il permesso a un genitore."};
  var ROOT = (function () { var s = document.currentScript && document.currentScript.src; return s ? s.replace(/shared\/pay\.js.*$/, "") : "/"; })();
  function legal() {
    var p = document.createElement("p"), t = LG[(window.PL && PL.code) || "en"] || LG.en;
    p.className = "pyT"; p.style.cssText = "font-size:12.5px;line-height:1.4;font-weight:700;color:var(--mut);margin:0 4px 12px;text-align:center";
    p.innerHTML = t.replace(/\[T:(.+?)\]/, '<a href="' + ROOT + 'termeni/" target="_blank" rel="noopener" style="color:inherit">$1</a>').replace(/\[R:(.+?)\]/, '<a href="' + ROOT + 'rambursari/" target="_blank" rel="noopener" style="color:inherit">$1</a>');
    return p;
  }
  // La plățile reale se vinde doar Pastelo Plus: „Fără reclame” separat nu ar face nimic cât timp site-ul nu are reclame între partide.
  // Când apar reclame reale: ONLY = false (prețul „noads” există deja în Paddle).
  var ONLY = CFG.mode === "live";
  function plusText(s) { if (!ONLY) return s; s = String(s).replace(/^[^:]*:\s*/, ""); return s.charAt(0).toUpperCase() + s.slice(1); }
  function onlyPlus() {
    if (!ONLY) return;
    var q = function (s, f) { document.querySelectorAll(s).forEach(f); };
    q('#psShop h3, #shop h3, [data-ps="noads"], [data-i18n="set.noads"]', function (e) {
      e.removeAttribute("data-ps"); e.removeAttribute("data-i18n"); e.textContent = "Pastelo Plus";
      var b = e.closest("button"), i = b && b.querySelector("i, svg"); if (i && window.PIC) { var w = document.createElement("i"); w.innerHTML = PIC("sparkle"); var g = w.querySelector("svg"); if (i.tagName === "I") { i.removeAttribute("data-ic"); i.innerHTML = w.innerHTML; } else if (g) i.replaceWith(g); }
    });
    q('#opt1, [data-ps="demo"], [data-i18n="shop.demo"], #o2Tag, [data-ps="o2Tag"]', function (e) { e.style.display = "none"; });
    var o = document.getElementById("psBuy1"); o = o && o.closest(".psOpt"); if (o) o.style.display = "none";
    q('#o2P, [data-ps="o2P"]', function (e) { if (e.textContent.indexOf(":") > 0 && !e.dataset.p1) e.textContent = plusText(e.textContent); });
  }
  function legalInShop() {
    onlyPlus();
    if (!real()) return;
    ["psBuy2", "buy2"].forEach(function (id) { var b = document.getElementById(id), o = b && b.closest(".psOpt, .opt"); if (o && !(o.nextElementSibling && o.nextElementSibling.classList.contains("pyT"))) o.parentNode.insertBefore(legal(), o.nextSibling); });
  }
  if (document.readyState === "complete") legalInShop(); else addEventListener("load", legalInShop);
  function phone() { try { return matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 600; } catch (e) { return false; } }
  function sheet(sku, dark, onClose) {
    if (!document.getElementById("pyCss")) {
      var st = document.createElement("style"); st.id = "pyCss";
      st.textContent = ".pyM{position:fixed;inset:0;z-index:950;background:rgba(40,30,55,.45);display:flex;align-items:flex-end;justify-content:center;overflow:hidden}" +
        ".pyC{width:100%;max-width:460px;max-height:92vh;max-height:92dvh;box-sizing:border-box;overflow:hidden auto;overscroll-behavior:contain;background:var(--card,#fff);color:var(--ink);border-radius:26px 26px 0 0;padding:18px 16px calc(12px + env(safe-area-inset-bottom,0px));animation:pyUp .28s cubic-bezier(.2,.9,.3,1)}@keyframes pyUp{from{transform:translateY(60px);opacity:0}}" +
        ".pyH{display:flex;align-items:center;gap:12px;margin:0 4px 14px}.pyH svg{width:34px;height:34px;flex:none}.pyH div{flex:1;min-width:0;text-align:left}.pyH b{display:block;font-size:18px;font-weight:900}.pyH small{display:block;font-size:13px;font-weight:700;color:var(--mut)}.pyH em{font-style:normal;font-weight:900;font-size:19px;white-space:nowrap}" +
        ".pyF{min-height:182px;border-radius:16px;overflow:hidden}.pyX{display:block;margin:6px auto 0;border:0;background:none;color:var(--mut);font:inherit;font-weight:800;font-size:15px;padding:12px 24px;cursor:pointer}@media (prefers-reduced-motion:reduce){.pyC{animation:none}}";
      document.head.appendChild(st);
    }
    var t = PX[(window.PL && PL.code) || "en"] || PX.en, m = document.createElement("div"), n = sku === "plus" ? "Pastelo Plus" : G(4);
    m.className = "pyM"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-label", n);
    m.innerHTML = '<div class="pyC"><div class="pyH">' + (window.PIC ? PIC(sku === "plus" ? "sparkle" : "noads") : "") + '<div><b></b><small></small></div><em></em></div><div class="pyF pastelo-pay"></div><button type="button" class="pyX"></button></div>';
    m.querySelector("b").textContent = n; m.querySelector("small").textContent = t[0]; m.querySelector(".pyX").textContent = t[1];
    m.querySelector(".pyX").onclick = onClose; m.addEventListener("click", function (e) { if (e.target === m) onClose(); });
    m.querySelector(".pyC").insertBefore(legal(), m.querySelector(".pyF"));
    document.body.appendChild(m); document.documentElement.classList.add("lockScroll");
    return {
      // suma exactă, cu taxe, așa cum o calculează Paddle pentru țara cumpărătorului
      price: function (d) {
        var tt = d && d.totals && d.totals.total; if (tt == null || !d.currency_code) return;
        try { m.querySelector("em").textContent = Number(tt).toLocaleString((window.PL && PL.loc) || "en", { style: "currency", currency: d.currency_code, currencyDisplay: "narrowSymbol" }); } catch (e) {}
      },
      close: function () { m.remove(); document.documentElement.classList.remove("lockScroll"); }
    };
  }
  function buy(sku, done) {
    done = done || function () {};
    if (!real()) { done(); return; }
    if (busy) return;
    var A = window.PACC, u = A && A.user();
    // conectat, dar biblioteca de cont încă se încarcă: mai așteptăm puțin
    if (!u && A && localUid() && (buy.n = (buy.n || 0) + 1) < 16) { setTimeout(function () { buy(sku, done); }, 250); return; }
    buy.n = 0;
    if (!u) { if (A) A.ask(T(0), T(1), T(2), true).then(function (y) { if (y) A.open(); }); return; }
    if (!CFG.token || !CFG.prices[sku]) { toast(T(6)); return; }
    busy = true; toast(T(3));
    // are deja produsul (cumpărat pe alt dispozitiv)? atunci nu mai plătește
    sync().then(function (l) {
      if (l && (has(l, sku) || has(l, "plus"))) { busy = false; done(); return; }
      var ok = LT ? A.client().then(function (sb) { return sb.rpc("is_admin"); }).then(function (q) { if (!q || q.data !== true) throw new Error("admin"); }) : Promise.resolve();
      return ok.then(paddle).then(function (P) {
        var paid = false, sh = null, guard = 0;
        function end() { clearTimeout(guard); cb = null; try { P.Checkout.close(); } catch (x) {} if (sh) { sh.close(); sh = null; } }
        cb = function (e) {
          if (sh && e.data) sh.price(e.data);
          if (e.name === "checkout.loaded") clearTimeout(guard);
          if (LT && !paid && e.name === "checkout.loaded" && !(e.data && e.data.totals && Number(e.data.totals.total) === 0)) { paid = true; end(); busy = false; toast("Probă oprită: reducerea de 100% nu s-a aplicat"); return; }
          if (e.name === "checkout.completed") { paid = true; end(); wait(sku, done); }
          else if (e.name === "checkout.closed" && !paid) { if (sh) end(); cb = null; busy = false; }
        };
        var dark = document.documentElement.getAttribute("data-theme") === "dark" || (!document.documentElement.getAttribute("data-theme") && matchMedia("(prefers-color-scheme: dark)").matches);
        // româna nu apare în lista confirmată de limbi Paddle: o lăsăm pe seama browserului
        var c = (window.PL && PL.code) || "en", loc = c === "ro" ? undefined : c === "pt" ? "pt-BR" : c;
        function open(set) {
          if (LT) set.allowDiscountRemoval = false;
          set.theme = dark ? "dark" : "light"; set.locale = loc;
          P.Checkout.open({ items: [{ priceId: CFG.prices[sku], quantity: 1 }], customData: { user_id: u.id }, customer: u.email ? { email: u.email } : undefined, discountCode: LT || undefined, settings: set });
        }
        if (!phone() || LT) { open({ displayMode: "overlay" }); return; }
        sh = sheet(sku, dark, function () { if (paid) return; end(); busy = false; });
        // cadrul nu s-a încărcat: trecem la fereastra Paddle obișnuită
        guard = setTimeout(function () { if (!sh || paid) return; var keep = cb; end(); cb = keep; open({ displayMode: "overlay" }); }, 15000);
        open({ displayMode: "inline", variant: "express", frameTarget: "pastelo-pay", frameInitialHeight: "182", frameStyle: "width:100%;min-width:286px;background-color:transparent;border:none;" });
      });
    }).catch(function () { busy = false; cb = null; toast(T(6)); });
  }

  // are ceva cumpărat (nu primit cadou)? – pentru avertismentul de la „Șterge contul”
  function paid() { var o = raw(OWN) || {}, u = localUid(); return !!u && o.uid === u && (o.skus || []).some(function (s) { return !has(o.gifts || [], s); }); }
  window.PPAY = { plusText: plusText, real: real, paid: paid, buy: buy, sync: sync, mount: function () { paintRow(); sync(); } };
})();
