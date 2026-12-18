/* Pastelo – fără zoom accidental în joc.
   - telefon: dublu-tap și „ciupit” (iOS Safari ignoră user-scalable=no, deci oprim gesturile din JS);
   - calculator: dublu-click și ciupitul pe trackpad (Ctrl + rotiță) nu mai măresc pagina; Ctrl/Cmd + plus/minus rămân, pentru accesibilitate.
   Textul rămâne lizibil: jocurile au setarea „Mărime text”, iar sistemul (Accesibilitate) funcționează în continuare. */
(function () {
  var st = document.createElement("style");
  st.textContent = "html,body{touch-action:manipulation;-webkit-text-size-adjust:100%;text-size-adjust:100%}";
  (document.head || document.documentElement).appendChild(st);

  // dublu-tap pe telefon: oprit de touch-action:manipulation de mai sus (tastarea rapidă rămâne neafectată)
  // ciupit cu două degete pe telefon (Safari)
  ["gesturestart", "gesturechange", "gestureend"].forEach(function (ev) {
    document.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false });
  });
  document.addEventListener("touchmove", function (e) { if (e.touches && e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });
  // dublu-click cu mouse-ul/trackpad-ul: nu mai selectează și nu mai mărește
  document.addEventListener("dblclick", function (e) { e.preventDefault(); }, { passive: false });
  // trackpad: ciupitul apare ca rotiță + Ctrl
  window.addEventListener("wheel", function (e) { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
})();
