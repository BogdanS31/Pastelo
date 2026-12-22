/* Pastelo – ieșire lină dintr-un joc: muzica și sunetele se sting treptat, iar pagina se estompează, în loc să se oprească brusc.
   Se încarcă înaintea oricărui sunet. Toate contextele audio trec printr-un volum general (fără să se schimbe codul jocurilor):
   - la plecarea pe altă pagină Pastelo (căsuța, săgeata, un duel în alt joc): volumul coboară, apoi se deschide pagina;
   - la suspend() (aplicația pusă deoparte): volumul coboară întâi, apoi se oprește; la resume() revine lin.
   Pentru salturile din cod: PLEAVE(url) în loc de location.href = url. */
(function () {
  var OUT = 0.5, all = [];   // secunde de stingere
  var N = window.AudioContext || window.webkitAudioContext;
  function ramp(c, v, sec) {
    var g = c.__pm && c.__pm.gain, t = c.currentTime; if (!g) return;
    try { var now = g.value; g.cancelScheduledValues(t); g.setValueAtTime(now, t); 
      if (v < now) { var q = new Float32Array(32); for (var i = 0; i < 32; i++) q[i] = v + (now - v) * Math.pow(1 - i / 31, 2); g.setValueCurveAtTime(q, t, sec); }   // se stinge rotunjit, fără capăt brusc
      else g.linearRampToValueAtTime(v, t + sec);
    } catch (e) {}
  }
  if (N) try {
    var P = class extends N {
      constructor(o) { super(o); var g = this.createGain(); g.connect(super.destination); this.__pm = g; all.push(this); }
      get destination() { return this.__pm || super.destination; }
      suspend() {
        var c = this; clearTimeout(c.__st); if (c.state !== "running") return super.suspend();
        ramp(c, 0, 0.35);
        return new Promise(function (ok) { c.__st = setTimeout(function () { N.prototype.suspend.call(c).then(ok, ok); }, 380); });
      }
      resume() { clearTimeout(this.__st); if (!leaving) ramp(this, 1, 0.5); return super.resume(); }
    };
    if (window.AudioContext) window.AudioContext = P; else window.webkitAudioContext = P;
  } catch (e) {}

  var leaving = false, veil = null;
  // ---------- pornirea ----------
  // „pastelo-audio” spune jocului să pornească muzica: imediat la intrare (dacă browserul permite sunet fără atingere),
  // altfel la prima atingere / tastă oriunde în pagină. Tot aici reluăm sunetul oprit de sistem (apel, blocarea ecranului).
  function running() { return all.some(function (c) { return c.state === "running"; }); }
  function kick() {
    if (document.hidden || leaving) return;
    all.forEach(function (c) { if (c.state !== "running" && c.state !== "closed") { var p = c.resume(); if (p && p.catch) p.catch(function () {}); } });
    if (!running()) dispatchEvent(new Event("pastelo-audio"));
  }
  ["pointerdown", "touchend", "click", "keydown"].forEach(function (n) { addEventListener(n, kick, { capture: true, passive: true }); });
  function auto() { setTimeout(function () { if (!document.hidden) dispatchEvent(new Event("pastelo-audio")); }, 350); }   // după ce pagina s-a desenat
  if (document.readyState === "complete") auto(); else addEventListener("load", auto);

  // pagina următoare se cere din timp (când ajungi cu mouse-ul pe buton sau îl apeși), iar sw.js o dă apoi imediat din memorie
  var warmed = {};
  function warm(url) {
    var u; try { u = new URL(url, location.href); } catch (e) { return; }
    if (u.origin !== location.origin || !/(\/|\.html)$/.test(u.pathname) || u.pathname === location.pathname || Date.now() - (warmed[u.pathname] || 0) < 12000) return;
    warmed[u.pathname] = Date.now(); try { fetch(u.origin + u.pathname, { cache: "no-cache", priority: "high" }).catch(function () {}); } catch (e) {}
  }
  ["pointerover", "pointerdown", "focusin"].forEach(function (n) { addEventListener(n, function (e) { var a = e.target.closest && e.target.closest("a[href]"); if (a && !a.target) warm(a.href); }, { passive: true }); });

  function leave(url) {
    if (leaving) return; leaving = true; warm(url);
    var loud = running(), still = false;
    try { if (localStorage.getItem("pst_mus") === "false" || localStorage.getItem("pst_musVol") === "0") loud = false; } catch (e) {}
    try { still = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
    all.forEach(function (c) { ramp(c, 0, OUT); });
    var ms = loud ? OUT * 1000 : 90;
    if (!still) {
      veil = document.createElement("div");
      veil.style.cssText = "position:fixed;inset:0;z-index:999;background:var(--bg,#fbf7f2);opacity:0;transition:opacity " + ms * 0.8 + "ms ease-out";   // răspunde imediat la apăsare
      document.body.appendChild(veil); void veil.offsetWidth; veil.style.opacity = "1";
    }
    setTimeout(function () { location.href = url; }, ms);
    // dacă pagina nu se deschide (fără internet), revenim
    setTimeout(back, ms + 6000);
  }
  function back() {
    if (!leaving) return; leaving = false; if (veil) veil.remove(); veil = null;
    all.forEach(function (c) { ramp(c, 1, 0.5); });
  }
  addEventListener("pageshow", function (e) { if (e.persisted) back(); });
  addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest("a[href]"); if (!a || a.target && a.target !== "_self" || a.hasAttribute("download")) return;
    var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (u.origin !== location.origin || u.pathname === location.pathname && u.search === location.search) return;
    e.preventDefault(); leave(u.href);
  });
  window.PLEAVE = leave;
})();
