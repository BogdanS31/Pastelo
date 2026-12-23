/* Pastelo – „Culorile tale” (Pastelo Plus): tema făcută de jucător, aceeași în toate jocurile.
   E ultima din lista de teme (id "mine"); shop.js și Blocuri țin chiar tabloul din colors(), deci o schimbare se vede peste tot.
   Culorile se aleg dintr-o paletă gata potrivită, ca piesele să se deosebească și textul să se citească mereu. pst_mycol = cele 6 culori. */
(function () {
  var PAL = ["#ff9ecf", "#f5b7c3", "#f4a7bf", "#e58fae", "#ff9f9f", "#ff9f8a", "#ffc285", "#e9a46f", "#f2d6a2", "#ffe28a", "#fff08a", "#c9ec9a",
             "#b5c98e", "#a8d8a0", "#9de5c8", "#8fe3d1", "#7fd3d3", "#7ec8e3", "#9ad8ff", "#5fa8d3", "#b9c9f2", "#a6a1e8", "#d6a3ee", "#c9a3c4"];
  var DEF = ["#ff9f8a", "#ffe28a", "#9de5c8", "#7ec8e3", "#a6a1e8", "#f5b7c3"];
  // [nume, explicație, salvează, la întâmplare, închide, butonul de pe card, culoarea {n}]
  var TX = {
    ro: ["Culorile tale", "Atinge o piesă, apoi alege-i culoarea.", "Salvează", "Surprinde-mă", "Închide", "Alege culorile", "Culoarea {n}"],
    en: ["Your colors", "Tap a block, then pick its color.", "Save", "Surprise me", "Close", "Pick colors", "Color {n}"],
    ru: ["Ваши цвета", "Нажмите на блок и выберите для него цвет.", "Сохранить", "Случайно", "Закрыть", "Выбрать цвета", "Цвет {n}"],
    es: ["Tus colores", "Toca un bloque y elige su color.", "Guardar", "Sorpréndeme", "Cerrar", "Elegir colores", "Color {n}"],
    pt: ["Suas cores", "Toque em um bloco e escolha a cor dele.", "Salvar", "Surpreenda-me", "Fechar", "Escolher cores", "Cor {n}"],
    fr: ["Tes couleurs", "Touche un bloc, puis choisis sa couleur.", "Enregistrer", "Surprends-moi", "Fermer", "Choisir les couleurs", "Couleur {n}"],
    de: ["Deine Farben", "Tippe auf einen Block und wähle seine Farbe.", "Speichern", "Überrasch mich", "Schließen", "Farben wählen", "Farbe {n}"],
    it: ["I tuoi colori", "Tocca un blocco, poi scegli il suo colore.", "Salva", "Sorprendimi", "Chiudi", "Scegli i colori", "Colore {n}"]
  };
  function T() { return TX[(window.PL && PL.code) || "ro"] || TX.en; }
  function good(a) { return Array.isArray(a) && a.length === 6 && a.every(function (c, i) { return PAL.indexOf(c) >= 0 && a.indexOf(c) === i; }); }
  var cols; try { cols = JSON.parse(localStorage.getItem("pst_mycol")); } catch (e) {}
  cols = good(cols) ? cols : DEF.slice();

  var CSS = ".mtM{position:fixed;inset:0;z-index:940;background:rgba(40,30,55,.45);display:grid;place-items:center;padding:14px;grid-template-columns:minmax(0,1fr)}" +
    ".mtC{width:min(100%,370px);max-height:92vh;max-height:92dvh;overflow:hidden auto;overscroll-behavior:contain;box-sizing:border-box;justify-self:center;background:var(--card,#fff);color:var(--ink);border-radius:26px;padding:20px 18px 14px;text-align:center;box-shadow:0 20px 60px rgba(40,30,60,.3)}" +
    ".mtC h3{margin:0 0 4px;font-size:21px;font-weight:900}.mtC p{margin:0 0 14px;color:var(--mut);font-weight:700;font-size:14px}" +
    ".mtB{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin-bottom:16px}.mtB button{aspect-ratio:1;border:0;padding:0;border-radius:26%;box-shadow:inset 0 -4px 0 rgba(0,0,0,.1);cursor:pointer}.mtB button.on{outline:3px solid var(--ink);outline-offset:3px}" +
    ".mtP{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;padding:12px;border-radius:18px;background:var(--bg);margin-bottom:14px}.mtP button{aspect-ratio:1;border:0;padding:0;border-radius:50%;cursor:pointer;position:relative}.mtP button.us{opacity:.35}.mtP button.on{opacity:1;box-shadow:0 0 0 3px var(--card),0 0 0 5.5px var(--ink)}" +
    ".mtA{display:flex;gap:9px}.mtA button{flex:1;min-width:0;border:0;border-radius:99px;padding:12px 10px;font:inherit;font-weight:900;font-size:14.5px;cursor:pointer;color:#3d3550;background:#dff0a9}.mtA .r{background:var(--cell);color:var(--ink)}" +
    ".mtX{border:0;background:none;color:var(--mut);font:inherit;font-weight:800;font-size:15px;padding:13px 20px 6px;cursor:pointer}";

  function edit(done) {
    if (!document.getElementById("mtCss")) { var st = document.createElement("style"); st.id = "mtCss"; st.textContent = CSS; document.head.appendChild(st); }
    var x = T(), c = cols.slice(), at = 0, back = document.activeElement, m = document.createElement("div");
    m.className = "mtM"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-label", x[0]);
    m.innerHTML = '<div class="mtC"><h3></h3><p></p><div class="mtB"></div><div class="mtP"></div><div class="mtA"><button class="r"></button><button class="s"></button></div><button class="mtX"></button></div>';
    var q = function (s) { return m.querySelector(s); };
    q("h3").textContent = x[0]; q("p").textContent = x[1]; q(".r").textContent = x[3]; q(".s").textContent = x[2]; q(".mtX").textContent = x[4];
    function close() { m.remove(); document.removeEventListener("keydown", key, true); try { back && back.focus(); } catch (e) {} }
    function key(e) { if (e.key === "Escape") { e.stopPropagation(); close(); } }
    function dot(box, col, label, cls, fn) { var b = document.createElement("button"); b.type = "button"; b.style.background = col; b.className = cls; b.setAttribute("aria-label", label); b.onclick = fn; box.appendChild(b); }
    function paint() {
      var B = q(".mtB"), P = q(".mtP"); B.innerHTML = P.innerHTML = "";
      c.forEach(function (h, i) { dot(B, h, x[6].replace("{n}", i + 1), i === at ? "on" : "", function () { at = i; paint(); }); });
      PAL.forEach(function (h, i) {
        var u = c.indexOf(h);
        dot(P, h, x[6].replace("{n}", i + 1), u === at ? "on" : u >= 0 ? "us" : "", function () {
          if (u >= 0) c[u] = c[at];   // culoarea e la altă piesă: fac schimb, ca să nu fie două la fel
          c[at] = h; paint();
        });
      });
    }
    paint();
    q(".r").onclick = function () { var a = PAL.slice(); c = c.map(function (_, i) { return a.splice(Math.floor(((i + Math.random()) / 6) * a.length), 1)[0]; }); for (var i = 5; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = c[i]; c[i] = c[j]; c[j] = t; } paint(); };
    q(".s").onclick = function () {
      c.forEach(function (h, i) { cols[i] = h; });
      try { localStorage.setItem("pst_mycol", JSON.stringify(cols)); } catch (e) {}
      close(); done && done();
    };
    q(".mtX").onclick = close; m.addEventListener("click", function (e) { if (e.target === m) close(); });
    document.addEventListener("keydown", key, true);
    document.body.appendChild(m); var card = q(".mtC"); card.tabIndex = -1; card.style.outline = "none"; card.focus({ preventScroll: true });
  }
  window.PMINE = { colors: function () { return cols; }, name: function () { return T()[0]; }, btn: function () { return T()[5]; }, info: function () { return T()[1]; }, edit: edit };
})();
