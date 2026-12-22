/* Pastelo – ieșire lină dintr-un joc: muzica și sunetele se sting treptat, iar pagina se estompează, în loc să se oprească brusc.
   Se încarcă înaintea oricărui sunet. Toate contextele audio trec printr-un volum general (fără să se schimbe codul jocurilor):
   - la plecarea pe altă pagină Pastelo (căsuța, săgeata, un duel în alt joc): volumul coboară, apoi se deschide pagina;
   - la suspend() (aplicația pusă deoparte): volumul coboară întâi, apoi se oprește; la resume() revine lin.
   Pentru salturile din cod: PLEAVE(url) în loc de location.href = url. */
(function () {
  var OUT = 0.6, all = [];   // secunde de stingere
  var N = window.AudioContext || window.webkitAudioContext;
  function ramp(c, v, sec) {
    var g = c.__pm && c.__pm.gain, t = c.currentTime; if (!g) return;
    try { var now = g.value; g.cancelScheduledValues(t); g.setValueAtTime(now, t); g.linearRampToValueAtTime(v, t + sec); } catch (e) {}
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
  function leave(url) {
    if (leaving) return; leaving = true;
    var loud = all.some(function (c) { return c.state === "running"; }), still = false;
    try { still = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
    all.forEach(function (c) { ramp(c, 0, OUT); });
    var ms = loud ? OUT * 1000 + 30 : 180;
    if (!still) {
      veil = document.createElement("div");
      veil.style.cssText = "position:fixed;inset:0;z-index:999;background:var(--bg,#fbf7f2);opacity:0;transition:opacity " + ms * 0.8 + "ms ease-in " + ms * 0.2 + "ms";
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
