/* Pastelo – actualizare automată.
   La deschidere, pagina citește version.json (fără cache). Dacă versiunea de pe site e mai nouă decât cea
   din pagină (data-v), reîncarcă pagina o singură dată, la adresa cu versiunea nouă.
   Util mai ales pe telefon (Safari, browserul din Telegram/Instagram), care păstrează pagini vechi.
   În plus: după o ieșire de peste 3 minute, o intrare nouă într-un joc duce la pagina principală. */
/* Fâșia de jos pe iPhone (Safari 26): bara de jos își ia culoarea de la un element fix lipit de marginea de jos.
   Fără el, Safari colorează golul cu culoarea unui buton din pagină (roz, albastru). Punem o fâșie fixă
   în culoarea fundalului paginii, care se schimbă odată cu tema. */
(function () {
  function bg() {
    var b = document.body, h = document.documentElement, c = "";
    [b, h].some(function (el) { if (!el) return; var v = getComputedStyle(el).backgroundColor; if (v && v !== "transparent" && !/rgba\(.*,\s*0\)$/.test(v)) { c = v; return true; } });
    return c || getComputedStyle(h).getPropertyValue("--bg").trim() || "#fbf7f2";
  }
  function go() {
    var d = document.getElementById("pstBot");
    if (!d) {
      d = document.createElement("div"); d.id = "pstBot"; d.setAttribute("aria-hidden", "true");
      d.style.cssText = "position:fixed;left:0;right:0;bottom:0;height:4px;pointer-events:none;z-index:1";
      document.body.appendChild(d);
    }
    d.style.background = bg();
    // Aplicația de pe ecranul iPhone (iOS 26 și mai nou): sistemul estompează primii ~40 px ai paginii, dacă nu găsește sus un element fix, pe toată lățimea,
    // înalt de peste 10 px și cu fundal plin. Fâșia asta îi dă fundalul, dar nu desenează nimic (background-clip: text), deci pagina arată la fel.
    if (navigator.standalone === true) {
      var u = document.getElementById("pstTop");
      if (!u) { u = document.createElement("div"); u.id = "pstTop"; u.setAttribute("aria-hidden", "true"); u.style.cssText = "position:fixed;left:0;right:0;top:0;height:12px;pointer-events:none;z-index:2147483000;-webkit-background-clip:text;background-clip:text"; document.body.appendChild(u); }
      u.style.backgroundColor = bg();
    }
    var m = document.querySelector('meta[name="theme-color"]');
    if (!m) { m = document.createElement("meta"); m.name = "theme-color"; document.head.appendChild(m); }
    m.content = d.style.background;
  }
  function start() {
    go();
    var t; var f = function () { clearTimeout(t); t = setTimeout(go, 60); };
    new MutationObserver(f).observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
    new MutationObserver(f).observe(document.body, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
    try { matchMedia("(prefers-color-scheme: dark)").addEventListener("change", f); } catch (e) {}
  }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();

(function () {
  var me = document.currentScript, cur = me && me.getAttribute("data-v");
  if (!cur || !window.fetch) return;
  var root = new URL(me.getAttribute("src").replace(/shared\/update\.js.*$/, ""), location.href).href;
  // Revenire după ce jucătorul a ieșit de tot (a închis tab-ul / Telegram / aplicația): pornim de la pagina principală.
  // Rămâne în joc la reîncărcare, la o revenire în mai puțin de 3 minute și pe linkurile cu parametri (ex. ?duel=, ?m=).
  var SEEN = "pastelo_seen", GAP = 3 * 60e3;
  var hubPath = new URL(root).pathname, onHub = location.pathname === hubPath || location.pathname === hubPath + "index.html";
  function seen() { try { localStorage.setItem(SEEN, String(Date.now())); } catch (e) {} }
  function last() { try { return +localStorage.getItem(SEEN) || 0; } catch (e) { return 0; } }
  function special() {
    var q = new URLSearchParams(location.search); q.delete("v");
    var duel = 0; try { duel = +localStorage.getItem("pastelo_duel") || 0; } catch (e) {}
    return !!(q.toString() || location.hash) || Date.now() - duel < 2 * 36e5;   // în duel (setat de blocuri/duel.js): rămâi în joc
  }
  function goHome() { location.replace(root); }
  var nav = (performance.getEntriesByType && performance.getEntriesByType("navigation")[0] || {}).type;
  if (!onHub && nav !== "reload" && !special() && last() && Date.now() - last() > GAP) { goHome(); return; }
  seen();
  // insignele ascunse „Bufniță” (după miezul nopții) și „Matinal” (înainte de 7): se notează când intri într-un joc
  if (!onHub) try { var hr = new Date().getHours(); if (hr < 5) localStorage.setItem("pst_owl", "true"); else if (hr < 7) localStorage.setItem("pst_early", "true"); } catch (e) {}
  setInterval(function () { if (document.visibilityState === "visible") seen(); }, 20000);
  document.addEventListener("visibilitychange", seen);
  addEventListener("pagehide", seen);
  // pagina scoasă din memoria browserului (înapoi / redeschidere): aceeași regulă
  addEventListener("pageshow", function (e) { if (e.persisted && !onHub && !special() && Date.now() - last() > GAP) goHome(); else seen(); });

  fetch(root + "version.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) {
    var v = String(j && j.v || "");
    if (!v || v === cur) return;
    var key = "pst_upd_" + v;
    try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, "1"); } catch (e) {}
    // fișierele au versiunea în adresă, deci pagina nouă le cere singură pe cele noi (nu le mai cerem și aici: prea multe cereri deodată = eroarea 1015)
    var u = new URL(location.href); u.searchParams.set("v", v); location.replace(u.href);
  }).catch(function () {});
})();

// Aplicația instalabilă (PWA): service worker-ul de la rădăcina site-ului (sw.js) păstrează jocurile pentru joc fără internet.
(function () {
  if (!("serviceWorker" in navigator) || !/^https:|^http:\/\/localhost/.test(location.href)) return;
  var me = document.currentScript; if (!me) return;
  var root = new URL(me.getAttribute("src").replace(/shared\/update\.js.*$/, ""), location.href).href;
  addEventListener("load", function () { setTimeout(function () { navigator.serviceWorker.register(root + "sw.js", { scope: root }).catch(function () {}); }, 1500); });
})();
