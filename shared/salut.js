/* Pastelo – săgeata „Fă-ți cont aici” de sub figurină, pe pagina principală (v327).
   Pentru cine nu are cont și a terminat măcar o partidă (v341): apare la întoarcerea pe pagina principală, cu recordul lui, când nimic altceva nu e deschis. Cel mult de 3 ori, o dată pe vizită; X o închide de tot.
   Butonul deschide direct fereastra de cont. Ținut minte în pastelo_salut. */
(function () {
  "use strict";
  var T = {
    ro: ["Fă-ți cont aici", "E gratuit și fără parolă: scrii e-mailul și primești un cod. Progresul rămâne al tău pe orice telefon.", "Fă-ți cont", "Închide"],
    en: ["Create your account here", "It's free, with no password: enter your email and get a code. Your progress stays yours on any phone.", "Create account", "Close"],
    ru: ["Создайте аккаунт здесь", "Бесплатно и без пароля: введите почту и получите код. Прогресс останется с вами на любом телефоне.", "Создать аккаунт", "Закрыть"],
    es: ["Crea tu cuenta aquí", "Es gratis y sin contraseña: escribe tu correo y recibe un código. Tu progreso te sigue en cualquier teléfono.", "Crear cuenta", "Cerrar"],
    pt: ["Crie sua conta aqui", "É grátis e sem senha: digite seu e-mail e receba um código. Seu progresso fica com você em qualquer celular.", "Criar conta", "Fechar"],
    fr: ["Crée ton compte ici", "C'est gratuit et sans mot de passe : écris ton e-mail et reçois un code. Ta progression te suit sur tous tes téléphones.", "Créer un compte", "Fermer"],
    de: ["Hier Konto erstellen", "Kostenlos und ohne Passwort: E-Mail eingeben, Code erhalten. Dein Fortschritt bleibt dir auf jedem Handy.", "Konto erstellen", "Schließen"],
    it: ["Crea qui il tuo account", "È gratis e senza password: scrivi l'e-mail e ricevi un codice. I tuoi progressi restano con te su ogni telefono.", "Crea account", "Chiudi"]
  };
  // titlul când are deja un record la Blocuri
  var R = { ro: "Ai făcut {n} puncte. Le păstrezi?", en: "You scored {n} points. Keep them?", ru: "Ваш рекорд: {n}. Сохранить его?", es: "Hiciste {n} puntos. ¿Los guardas?", pt: "Você fez {n} pontos. Quer guardá-los?", fr: "Tu as fait {n} points. Tu les gardes ?", de: "Du hast {n} Punkte. Behalten?", it: "Hai fatto {n} punti. Li conservi?" };
  function titlu(x) { var c = (window.PL && PL.code) || "ro", n = 0; try { n = +JSON.parse(localStorage.getItem("pst_best")) || 0; } catch (e) {} return n > 0 && R[c] ? R[c].replace("{n}", n.toLocaleString(c)) : x[0]; }
  var K = "pastelo_salut", b = null, bun = 0, ceas = 0;
  function st() { try { return +localStorage.getItem(K) || 0; } catch (e) { return 9; } }
  function pune(v) { try { localStorage.setItem(K, String(v)); } catch (e) {} }
  function cont() { try { return !!localStorage.getItem("pastelo_sb_auth") || !!(window.PACC && PACC.user()); } catch (e) { return true; } }
  function ocupat() { return !window.PNOU || PNOU() || window.__tur || document.querySelector(".mod.on,.accM.on,#cad,#tur,.accN") || document.visibilityState !== "visible" || window.scrollY > 120; }
  function css() {
    var s = document.createElement("style"); s.id = "salCss";
    s.textContent = "#sal{position:absolute;left:16px;right:16px;max-width:350px;z-index:22;padding:15px 16px 14px;border-radius:22px;background:var(--card,#fff);color:var(--ink,#3d3550);box-shadow:0 12px 34px rgba(40,30,55,.24);text-align:left;opacity:0;transform:scale(.94) translateY(-6px);transform-origin:30px 0;transition:opacity .16s ease-out,transform .24s cubic-bezier(.23,1,.32,1)}#sal.on{opacity:1;transform:none}" +
      "#sal .ar{position:absolute;left:13px;top:-27px;width:34px;height:34px;color:#4fbf96;animation:salA .7s cubic-bezier(.45,0,.55,1) .35s 6 alternate}@keyframes salA{to{transform:translateY(-6px)}}" +
      "#sal b{display:block;font-size:18px;font-weight:900;line-height:1.25;padding-right:36px}#sal p{margin:5px 0 12px;font-size:14.5px;font-weight:600;line-height:1.42;color:var(--mut,#6f6880)}#sal button{font:inherit;border:0;cursor:pointer;transition:transform .14s ease-out}#sal button:active{transform:scale(.97)}#sal .da{width:100%;min-height:48px;border-radius:99px;background:var(--p1,#9de5c8);color:#3d3550;font-size:16px;font-weight:900}#sal .nu{position:absolute;right:5px;top:5px;width:44px;height:44px;display:grid;place-items:center;border-radius:50%;background:none;color:var(--mut,#6f6880)}" +
      "#meBtn.sal .rg::after{content:'';position:absolute;inset:-4px;border-radius:50%;border:3px solid var(--p1,#9de5c8);pointer-events:none}@media(prefers-reduced-motion:reduce){#sal{transition:opacity .16s;transform:none}#sal .ar{animation:none}}";
    document.head.appendChild(s);
  }
  function loc() { var r = document.querySelector("#meBtn .rg"); if (!b || !r) return; r = r.getBoundingClientRect(); var L = Math.max(12, Math.min(r.left, innerWidth - 362)); b.style.left = L + "px"; b.style.right = "auto"; b.style.width = Math.min(350, innerWidth - L - 12) + "px"; b.style.top = r.bottom + scrollY + 28 + "px"; b.querySelector(".ar").style.left = r.left + r.width / 2 - L - 17 + "px"; }
  function gata(v) { clearInterval(ceas); ceas = 0; if (v) pune(v); if (!b) return; var n = b; b = null; n.classList.remove("on"); $("meBtn").classList.remove("sal"); removeEventListener("resize", loc); setTimeout(function () { n.remove(); }, 240); }
  function $(i) { return document.getElementById(i); }
  function arata() {
    var x = T[(window.PL && PL.code) || "ro"] || T.en; css(); pune(st() + 1);
    b = document.createElement("div"); b.id = "sal"; b.setAttribute("role", "status");
    b.innerHTML = '<svg class="ar" viewBox="0 0 34 34" aria-hidden="true"><path d="M17 3.5 29.5 18.5h-7.2V32H11.7V18.5H4.5z" fill="currentColor" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/></svg><b></b><p></p><button type="button" class="da"></button><button type="button" class="nu"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button>';
    b.querySelector("b").textContent = titlu(x); b.querySelector("p").textContent = x[1]; b.querySelector(".da").textContent = x[2]; b.querySelector(".nu").setAttribute("aria-label", x[3]);
    b.querySelector(".da").onclick = function () { gata(); PACC.open(); }; b.querySelector(".nu").onclick = function () { gata(9); };
    document.body.appendChild(b); $("meBtn").classList.add("sal"); loc(); addEventListener("resize", loc); void b.offsetWidth; b.classList.add("on");
    $("meBtn").addEventListener("click", function () { gata(); }, { once: true });
  }
  function start() {
    if (cont() || st() >= 3 || !$("meBtn")) return; try { if (sessionStorage.getItem(K)) return; } catch (e) {}
    ceas = setInterval(function () {
      if (cont()) return gata(); if (b) { if (window.__tur || document.querySelector(".mod.on,.accM.on")) gata(); return; }   // s-a deschis altceva peste
      bun = ocupat() ? 0 : bun + 1; if (bun >= 4 && window.PACC) { try { sessionStorage.setItem(K, "1"); } catch (e) {} arata(); }
    }, 500);
  }
  addEventListener("load", function () { setTimeout(start, 900); });
  window.PSALUT = { visible: function () { return !!b; } };
})();
