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
  // dublu-click cu mouse-ul/trackpad-ul: nu mai selectează și nu mai mărește
  document.addEventListener("dblclick", function (e) { e.preventDefault(); }, { passive: false });
  // trackpad: ciupitul apare ca rotiță + Ctrl
  window.addEventListener("wheel", function (e) { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
})();
