/* Pastelo – limba.
   1. Limba de pornire: dacă jucătorul nu și-a ales limba (pst_lang lipsește), o luăm din limbile dispozitivului:
      prima pe care o avem. Româna din Moldova (ro-MD, mo) e „ro”. Altfel, engleză.
   2. Pentru limbile noi (ru, es, pt, fr, de, it) încarcă traducerea din shared/i18n/<cod>.js → window.PI18N.
      Codul jocurilor rămâne pe două limbi de bază (ro / en); textele lipsă cad pe engleză.
   3. window.PL = ajutor comun: PL.code, PL.base, PL.loc, PL.t(dicționar, secțiune), PL.x(en, ro), PL.list, PL.set(cod). */
(function () {
  var LIST = [
    { c: "ro", n: "Română" }, { c: "en", n: "English" }, { c: "ru", n: "Русский" }, { c: "es", n: "Español" },
    { c: "pt", n: "Português" }, { c: "fr", n: "Français" }, { c: "de", n: "Deutsch" }, { c: "it", n: "Italiano" }
  ];
  var LOC = { ro: "ro-RO", en: "en-GB", ru: "ru-RU", es: "es-ES", pt: "pt-BR", fr: "fr-FR", de: "de-DE", it: "it-IT" };
  var codes = LIST.map(function (l) { return l.c; });
  var code = null;
  try {
    // corecție unică (19 dec): aseară limba s-a ales automat și pentru jucătorii vechi; ei revin la română
    if (localStorage.getItem("pst_langFix") === null) {
      localStorage.setItem("pst_langFix", "1");
      var hadData = localStorage.getItem("pst_games") !== null || localStorage.getItem("pst_hist") !== null || localStorage.getItem("pst_wday") !== null || localStorage.getItem("pst_day") !== null;
      if (hadData && localStorage.getItem("pst_lang") !== null && localStorage.getItem("pst_lang") !== '"ro"') localStorage.setItem("pst_lang", '"ro"');
    }
    // ?lang=xx în adresă (linkuri pentru fiecare limbă) are prioritate
    var qm = /[?&]lang=([a-z]{2})/.exec(location.search); if (qm && codes.indexOf(qm[1]) >= 0) localStorage.setItem("pst_lang", JSON.stringify(qm[1]));
    // motoarele de căutare (Google, Bing) văd pagina în limba ei de bază, româna, fără să salvăm nimic
    var bot = /bot|crawl|spider|slurp|Google-InspectionTool|Lighthouse|facebookexternalhit/i.test(navigator.userAgent || "");
    var saved = localStorage.getItem("pst_lang");
    if (bot && saved === null && !qm) code = "ro";
    if (saved !== null) { var v = JSON.parse(saved); if (codes.indexOf(v) >= 0) code = v; }
    if (!code) {
      var list = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "en"]);
      code = "en";
      // jucător care juca deja (are progres salvat): până acum jocul era doar în română → rămâne în română
      var old = false;
      for (var k = 0; k < localStorage.length; k++) { var kk = localStorage.key(k); if (kk && kk.indexOf("pst_") === 0 && kk !== "pst_lang" && kk !== "pst_langFix") { old = true; break; } }
      for (var i = 0; !old && i < list.length; i++) {
        var l = String(list[i] || "").toLowerCase().slice(0, 2);
        if (l === "mo") l = "ro";
        if (codes.indexOf(l) >= 0) { code = l; break; }
      }
      if (old) code = "ro";
      localStorage.setItem("pst_lang", JSON.stringify(code));
    }
  } catch (e) { code = code || "en"; }
  document.documentElement.lang = code;

  // jocurile lucrează intern cu ro / en; pentru celelalte limbi, baza e engleza + traducerea
  var base = code === "ro" ? "ro" : "en";
  window.PL = {
    code: code, base: base, loc: LOC[code] || "en-GB", list: LIST,
    // dicționar {ro:{…}, en:{…}} → textele în limba curentă (cu engleza ca rezervă)
    t: function (T, sec) {
      if (T[code]) return T[code];
      var P = window.PI18N, o = {}, k;
      for (k in T.en) o[k] = T.en[k];
      if (P && P[sec]) for (k in P[sec]) o[k] = P[sec][k];
      return o;
    },
    // text scurt scris direct în cod: (engleză, română)
    x: function (en, ro) {
      if (code === "ro") return ro; if (code === "en") return en;
      var P = window.PI18N; return (P && P.x && P.x[en]) || en;
    },
    sec: function (sec) { var P = window.PI18N; return (P && P[sec]) || null; },
    // schimbă limba și reîncarcă pagina (toate textele se reiau în noua limbă)
    set: function (c) {
      if (codes.indexOf(c) < 0 || c === code) return;
      try { localStorage.setItem("pst_lang", JSON.stringify(c)); } catch (e) {}
      location.reload();
    }
  };

  // ---------- meniul de limbi, în stilul Pastelo ----------
  // Orice <select class="lsel"> devine un buton pastel care deschide o listă proprie (nu meniul sistemului).
  // Lista schimbă valoarea select-ului și trimite „change”, deci codul existent al paginii rămâne același.
  var PCOL = ["var(--p0,#7ec8e3)", "var(--p1,#9de5c8)", "var(--p2,#c3d9ff)", "var(--p3,#5fa8d3)", "var(--p4,#a6a1e8)", "var(--p5,#e0f0a8)", "#f6a9bd", "#ffd36b"];
  var CSS =
    ".lpBtn{display:inline-flex;align-items:center;gap:8px;border:0;border-radius:99px;padding:6px 12px 6px 6px;background:var(--cell,#efe9e2);color:var(--ink,#4a4458);font:inherit;font-weight:800;font-size:14px;cursor:pointer;transition:transform .15s}" +
    ".lpBtn:active{transform:scale(.96)}.lpBtn .lpCh{width:10px;height:10px;transition:transform .2s}.lpBtn.open .lpCh{transform:rotate(180deg)}" +
    ".lpTag{display:inline-grid;place-items:center;min-width:30px;height:24px;padding:0 6px;border-radius:8px;font-size:11px;font-weight:900;letter-spacing:.04em;color:#3d3550;box-shadow:inset 0 -2px 0 rgba(0,0,0,.08)}" +
    ".lpPop{position:fixed;z-index:2000;min-width:210px;max-height:min(70vh,420px);overflow:auto;padding:8px;border-radius:20px;background:var(--card,#fff);" +
    "box-shadow:0 14px 40px rgba(40,30,60,.28),0 0 0 1px rgba(0,0,0,.04);transform-origin:top right;animation:lpIn .18s cubic-bezier(.3,1.4,.5,1)}" +
    "@keyframes lpIn{from{opacity:0;transform:scale(.85) translateY(-6px)}}" +
    ".lpPop button{display:flex;align-items:center;gap:10px;width:100%;border:0;background:none;padding:8px 10px;border-radius:14px;font:inherit;font-weight:800;font-size:15px;color:var(--ink,#4a4458);cursor:pointer;text-align:left}" +
    ".lpPop button:hover,.lpPop button:focus-visible{background:var(--bg,#fbf7f2);outline:none}" +
    ".lpPop button.on{background:var(--bg,#fbf7f2)}.lpPop .lpOk{margin-left:auto;width:18px;height:18px;opacity:0}.lpPop button.on .lpOk{opacity:1}" +
    ".lpPop button span.nm{flex:1}";
  function tag(i, c) { return '<span class="lpTag" style="background:' + PCOL[i % PCOL.length] + '">' + c.toUpperCase() + "</span>"; }
  var CHEV = '<svg class="lpCh" viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var OK = '<svg class="lpOk" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="var(--p1,#9de5c8)"/><path d="M6 10.4l2.7 2.6L14.2 7.4" stroke="#3d3550" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var pop = null, popBtn = null;
  function closePop() { if (pop) { pop.remove(); pop = null; } if (popBtn) { popBtn.classList.remove("open"); popBtn.setAttribute("aria-expanded", "false"); popBtn = null; } }
  function enhance(sel) {
    if (sel.dataset.lp) return; sel.dataset.lp = "1";
    if (!sel.options.length) LIST.forEach(function (l) { var o = document.createElement("option"); o.value = l.c; o.textContent = l.n; sel.appendChild(o); });
    var btn = document.createElement("button"); btn.type = "button"; btn.className = "lpBtn";
    btn.setAttribute("aria-haspopup", "listbox"); btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-label", sel.getAttribute("aria-label") || "Language");
    function paint() { var v = sel.value || code, i = codes.indexOf(v), l = LIST[i] || LIST[0]; btn.innerHTML = tag(i, l.c) + "<span></span>" + CHEV; btn.children[1].textContent = l.n; }
    paint(); sel.style.display = "none"; sel.parentNode.insertBefore(btn, sel);
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (pop && popBtn === btn) { closePop(); return; }
      closePop();
      pop = document.createElement("div"); pop.className = "lpPop"; pop.setAttribute("role", "listbox");
      LIST.forEach(function (l, i) {
        var b = document.createElement("button"); b.type = "button"; b.setAttribute("role", "option");
        b.className = l.c === (sel.value || code) ? "on" : ""; b.setAttribute("aria-selected", b.className ? "true" : "false");
        b.innerHTML = tag(i, l.c) + '<span class="nm"></span>' + OK; b.querySelector(".nm").textContent = l.n;
        b.addEventListener("click", function (ev) {
          ev.stopPropagation(); closePop();
          if (sel.value === l.c) return;
          sel.value = l.c; paint(); sel.dispatchEvent(new Event("change", { bubbles: true }));
        });
        pop.appendChild(b);
      });
      document.body.appendChild(pop);
      var r = btn.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
      var left = Math.max(8, Math.min(innerWidth - w - 8, r.right - w)), top = r.bottom + 8;
      if (top + h > innerHeight - 8) top = Math.max(8, r.top - h - 8);
      pop.style.left = left + "px"; pop.style.top = top + "px";
      popBtn = btn; btn.classList.add("open"); btn.setAttribute("aria-expanded", "true");
      var cur = pop.querySelector("button.on") || pop.querySelector("button"); cur && cur.focus({ preventScroll: true });
    });
    sel.addEventListener("change", paint);
  }
  function init() {
    if (!document.getElementById("lpCss")) { var st = document.createElement("style"); st.id = "lpCss"; st.textContent = CSS; document.head.appendChild(st); }
    document.querySelectorAll("select.lsel").forEach(enhance);
  }
  // închidere: atingere în afara listei, Escape, derulare sau redimensionare
  // prima atingere în afara listei închide doar lista (nu și fereastra de dedesubt)
  var eat = false;
  document.addEventListener("pointerdown", function (e) {
    if (pop && !pop.contains(e.target) && !(popBtn && popBtn.contains(e.target))) { closePop(); eat = true; e.stopPropagation(); }
  }, true);
  document.addEventListener("click", function (e) { if (eat) { eat = false; e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener("keydown", function (e) {
    if (!pop) return;
    if (e.key === "Escape") { e.stopPropagation(); closePop(); return; }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      var items = [].slice.call(pop.querySelectorAll("button")), i = items.indexOf(document.activeElement);
      items[(i + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length].focus(); e.preventDefault();
    }
  }, true);
  window.addEventListener("resize", closePop);
  window.PL.pick = enhance;
  // ultima alegere făcută într-un meniu (clasament, arhivă, aventuri…): PSEL.get(nume) / PSEL.set(nume, valoare)
  window.PSEL = {
    all: function () { try { return JSON.parse(localStorage.getItem("pastelo_sel")) || {}; } catch (e) { return {}; } },
    get: function (k) { return this.all()[k]; },
    set: function (k, v) { try { var o = this.all(); o[k] = v; localStorage.setItem("pastelo_sel", JSON.stringify(o)); } catch (e) {} }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();

  if (base !== code) {
    var me = document.currentScript, src = me ? me.getAttribute("src") : "shared/lang.js";
    // încărcat sincron, înainte de jocuri, ca textele să fie gata de la început
    document.write('<script src="' + src.replace(/lang\.js(\?[^"]*)?$/, "i18n/" + code + ".js$1") + '"><\/script>');
  }
})();
