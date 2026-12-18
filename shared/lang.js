/* Pastelo – limba de pornire.
   Dacă jucătorul nu și-a ales încă limba (pst_lang lipsește), o alegem după limbile dispozitivului:
   prima limbă din listă pe care o avem (ro / en). Româna din Moldova (ro-MD, mo) e tot „ro”.
   Orice altă limbă → engleză. Alegerea manuală din setări rămâne neschimbată. */
(function () {
  try {
    if (localStorage.getItem("pst_lang") !== null) return;
    var list = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "en"]);
    var pick = "en";
    for (var i = 0; i < list.length; i++) {
      var l = String(list[i] || "").toLowerCase();
      if (l.indexOf("ro") === 0 || l.indexOf("mo") === 0) { pick = "ro"; break; }
      if (l.indexOf("en") === 0) { pick = "en"; break; }
    }
    localStorage.setItem("pst_lang", JSON.stringify(pick));
    document.documentElement.lang = pick;
  } catch (e) {}
})();
