/* Pastelo – fără zoom accidental în joc + bare de derulare în culorile temei.
   - telefon: dublu-tap și „ciupit” (iOS Safari ignoră user-scalable=no, deci oprim gesturile din JS);
   - calculator: dublu-click și ciupitul pe trackpad (Ctrl + rotiță) nu mai măresc pagina; Ctrl/Cmd + plus/minus rămân, pentru accesibilitate.
   - textul nu se mai selectează la apăsare lungă (doar câmpurile de scris).
   Textul rămâne lizibil: jocurile au setarea „Mărime text”, iar sistemul (Accesibilitate) funcționează în continuare. */
(function () {
  var st = document.createElement("style");
  st.textContent = "html,body{touch-action:manipulation;-webkit-text-size-adjust:100%;text-size-adjust:100%}" +
    // fără selecție / meniul „Copiază” la apăsare lungă; câmpurile de scris rămân selectabile
    "*{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}" +
    "input,textarea,[contenteditable=true]{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}" +
    // bare de derulare în culorile temei active (--p0 … --p5 se schimbă odată cu tema)
    "::-webkit-scrollbar{width:10px;height:10px;background:transparent}" +
    "::-webkit-scrollbar-track{background:transparent;margin:18px 0}" +
    "::-webkit-scrollbar-thumb{background:linear-gradient(180deg,var(--p0,#7ec8e3),var(--p4,#a6a1e8) 55%,var(--p1,#9de5c8));border-radius:99px;border:3px solid transparent;background-clip:padding-box;min-height:40px}" +
    "::-webkit-scrollbar-thumb:hover{border-width:2px}" +
    "::-webkit-scrollbar-thumb:active{border-width:1px}" +
    "::-webkit-scrollbar-corner{background:transparent}" +
    "::-webkit-scrollbar-button{display:none;width:0;height:0}" +
    // Firefox nu are gradient: folosește culoarea principală a temei
    "@supports not selector(::-webkit-scrollbar){*{scrollbar-width:thin;scrollbar-color:var(--p4,#a6a1e8) transparent}}";
  (document.head || document.documentElement).appendChild(st);

  // dublu-tap pe telefon: oprit de touch-action:manipulation de mai sus (tastarea rapidă rămâne neafectată)
  // ciupit cu două degete pe telefon (Safari)
  ["gesturestart", "gesturechange", "gestureend"].forEach(function (ev) {
    document.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false });
  });
  document.addEventListener("touchmove", function (e) { if (e.touches && e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });
  /* lupa de pe iPhone: apare când atingi și imediat atingi iar și ții (user-select nu o oprește). O oprește doar preventDefault pe a doua atingere, chiar la început.
     Fără ea, browserul nu mai trimite „click”, așa că îl trimitem noi la ridicarea degetului. Evenimentele pointer vin ca înainte. Câmpurile de scris și barele de volum rămân neatinse. */
  (function () {
    var inainte = null, jos = {}, A = { capture: true, passive: false }, LIBER = "input,textarea,select,[contenteditable=true]";
    var dep = function (a, t) { return Math.max(Math.abs(a.x - t.clientX), Math.abs(a.y - t.clientY)); };
    addEventListener("touchstart", function (e) {
      var t = e.changedTouches[0], el = e.target, acum = Date.now(); if (!t || !el || !el.closest) return;
      var o = { x: t.clientX, y: t.clientY, t: acum, el: el, op: false, unul: e.touches.length === 1 };
      if (inainte && acum - inainte.t < 500 && dep(inainte, t) < 60 && e.cancelable && !el.closest(LIBER)) { e.preventDefault(); o.op = true; }
      jos[t.identifier] = o;
    }, A);
    addEventListener("touchmove", function (e) { [].forEach.call(e.changedTouches, function (t) { var o = jos[t.identifier]; if (o && dep(o, t) > 12) o.mers = true; }); }, { capture: true, passive: true });
    addEventListener("touchend", function (e) {
      [].forEach.call(e.changedTouches, function (t) {
        var o = jos[t.identifier]; delete jos[t.identifier]; if (!o) return; inainte = o.mers ? null : { x: t.clientX, y: t.clientY, t: Date.now() };
        if (!o.op || o.mers || !o.unul || !o.el.isConnected) return;
        var sus = document.elementFromPoint(t.clientX, t.clientY), el = o.el; while (el && sus && !el.contains(sus)) el = el.parentElement; if (!el || !sus || el.closest(":disabled")) return;
        el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, composed: true, view: window, detail: 1, clientX: t.clientX, clientY: t.clientY }));
      });
    }, A);
    addEventListener("touchcancel", function (e) { [].forEach.call(e.changedTouches, function (t) { delete jos[t.identifier]; }); inainte = null; }, true);
  })();
  // dublu-click cu mouse-ul/trackpad-ul: nu mai selectează și nu mai mărește
  document.addEventListener("dblclick", function (e) { e.preventDefault(); }, { passive: false });
  // trackpad: ciupitul apare ca rotiță + Ctrl
  window.addEventListener("wheel", function (e) { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
})();
