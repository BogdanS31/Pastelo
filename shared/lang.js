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
    var saved = localStorage.getItem("pst_lang");
    if (saved !== null) { var v = JSON.parse(saved); if (codes.indexOf(v) >= 0) code = v; }
    if (!code) {
      var list = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "en"]);
      code = "en";
      for (var i = 0; i < list.length; i++) {
        var l = String(list[i] || "").toLowerCase().slice(0, 2);
        if (l === "mo") l = "ro";
        if (codes.indexOf(l) >= 0) { code = l; break; }
      }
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

  if (base !== code) {
    var me = document.currentScript, src = me ? me.getAttribute("src") : "shared/lang.js";
    // încărcat sincron, înainte de jocuri, ca textele să fie gata de la început
    document.write('<script src="' + src.replace(/lang\.js.*$/, "i18n/" + code + ".js") + '"><\/script>');
  }
})();
