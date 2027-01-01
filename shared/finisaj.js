/* Pastelo – finisajele comune (v296), perechea lui finisaj.css.
   Pe telefon, ferestrele de citit și de ales (.mod) primesc clasa „sheet”: urcă de jos și se închid și trase în jos cu degetul.
   Rămân în mijloc: cele cu scris (tastatura ar acoperi foaia), finalul de partidă, reclama și întrebarea despre partida salvată.
   PFIN.out(el): scoate lin o fereastră făcută din cod (clasamentul, arhiva), în loc de el.remove(). */
(function () {
  var NO = /^(winMod|endMod|over|adMod|ad|nm|meMod|lastMod|saveMod)$/, PH = matchMedia("(max-width: 600px) and (orientation: portrait)"), RM = matchMedia("(prefers-reduced-motion: reduce)");
  // degetul e pe ceva care se trage singur (bila de efect, o bară de tărie): fereastra stă pe loc
  function lucru(e, c) { for (; e && e !== c; e = e.parentElement) if (e.matches('input, canvas, [role="slider"]') || getComputedStyle(e).touchAction === "none") return true; return false; }
  function one(m) { if (!NO.test(m.id) && !m.querySelector('input:not([type="range"])')) m.classList.add("sheet"); }
  function all(r) { if (r.nodeType !== 1) return; if (r.classList.contains("mod")) one(r); else [].forEach.call(r.querySelectorAll(".mod"), one); }
  all(document.body); new MutationObserver(function (l) { l.forEach(function (x) { [].forEach.call(x.addedNodes, all); }); }).observe(document.body, { childList: true });

  // tragerea foii: 1:1 cu degetul, cu opoziție în sus; la eliberare contează drumul sau viteza. Se închide ca la atingerea fundalului (merge în orice limbă).
  var d = null;
  document.addEventListener("touchstart", function (e) {
    if (d || e.touches.length > 1 || !PH.matches) return; var m = e.target.closest && e.target.closest(".mod.sheet.on, .trage.on"), c = m && m.querySelector(":scope > .card, :scope > .trC");   // .trage > .trC = foile făcute din cod (recomandă, comenzile bărcii)
    if (c && lucru(e.target, c)) return;
    if (!c || !c.contains(e.target) || e.target.closest("input, select, .tg, .psTg")) return;
    var y = 0; try { y = new DOMMatrix(getComputedStyle(c).transform).m42; } catch (x) {}   // foaia prinsă din drum pleacă de unde se vede
    d = { m: m, c: c, x0: e.touches[0].clientX, y0: e.touches[0].clientY, b: y, y: y, v: 0, ly: e.touches[0].clientY, lt: performance.now(), on: false };
  }, { passive: true });
  document.addEventListener("touchmove", function (e) {
    if (!d) return; var t = e.touches[0], dy = t.clientY - d.y0, n = performance.now();
    if (!d.on) { if (Math.hypot(dy, t.clientX - d.x0) < 8) return; if (dy < 0 || d.c.scrollTop > 0 || Math.abs(t.clientX - d.x0) > dy) { d = null; return; } d.on = true; d.y0 = t.clientY; dy = 0; d.m.classList.add("pull"); }
    if (e.cancelable) e.preventDefault(); d.v = (t.clientY - d.ly) / Math.max(4, n - d.lt); d.ly = t.clientY; d.lt = n; d.y = d.b + dy; if (d.y < 0) d.y *= .18; d.c.style.transform = "translateY(" + d.y + "px)";
  }, { passive: false });
  function up(e) {
    if (!d) return; var q = d; d = null; if (!q.on) return;
    var end = e.type === "touchend", v = end && performance.now() - q.lt < 60 ? q.v : 0, go = end && v > -.2 && (q.y > Math.min(150, q.c.offsetHeight * .4) || v > .5);
    q.m.classList.remove("pull"); void q.c.offsetWidth; q.c.style.transform = "";
    if (go) { q.m.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); q.m.click(); }
    var s = function (x) { if (x.isTrusted) { x.preventDefault(); x.stopPropagation(); } }; document.addEventListener("click", s, true); setTimeout(function () { document.removeEventListener("click", s, true); }, 0);
  }
  document.addEventListener("touchend", up); document.addEventListener("touchcancel", up);

  window.PFIN = { out: function (m) {
    if (m._out || !m.isConnected) return; m._out = 1; m.style.pointerEvents = "none"; var c = m.firstElementChild, k = PH.matches && !RM.matches, ms = k ? 240 : 150;
    if (!c || !m.animate) { m.remove(); return; }
    c.animate(k ? [{ transform: "none" }, { transform: "translateY(102%)" }] : [{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: "cubic-bezier(.32,.72,0,1)", fill: "forwards" });
    m.animate([{ backgroundColor: "rgba(40,30,55,0)" }], { duration: ms, fill: "forwards" }); setTimeout(function () { m.remove(); }, ms);
  } };
})();
