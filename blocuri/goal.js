/* Pastelo – Blocuri: ținta provocării zilei (1, 2 sau 3 stele).
   Toată lumea primește azi aceleași piese. Jocul joacă singur partida zilei, pe ascuns (window.__pbot din codul compilat),
   și notează scorul acestui „jucător bun” după 25, 40 și 60 de mutări. Acestea devin pragurile pentru 1, 2 și 3 stele.
   Pragurile se calculează o dată pe zi și se păstrează în pst_dGoal; stelele câștigate azi, în pst_dayStars { d, n }.
   Legături cu codul compilat: window.__pG() (starea jocului), window.__dayOver(c) (final de partidă), window.__dayMenu(el) (rândul din meniu). */
(function () {
  function get(k, d) { try { var v = localStorage.getItem("pst_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem("pst_" + k, JSON.stringify(v)); } catch (e) {} }
  function dayKey() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  var code = (window.PL && PL.code) || "ro", loc = (window.PL && PL.loc) || "ro-RO";
  function nf(x) { return Math.round(x).toLocaleString(loc); }

  var TX = {
    ro: { goal: "Ținta zilei", s0: "Ținta de azi: {b} puncte. Mai încearcă!", s1: "O stea! A doua la {b} puncte.", s2: "Două stele! A treia la {c} puncte.", s3: "Trei stele! Ai bătut toate țintele de azi." },
    en: { goal: "Today's target", s0: "Today's target: {b} points. Try again!", s1: "One star! The second one is at {b} points.", s2: "Two stars! The third one is at {c} points.", s3: "Three stars! You beat every target today." },
    ru: { goal: "Цель дня", s0: "Цель на сегодня: {b} очков. Попробуйте ещё!", s1: "Одна звезда! Вторая — при {b} очках.", s2: "Две звезды! Третья — при {c} очках.", s3: "Три звезды! Вы прошли все цели дня." },
    es: { goal: "Meta del día", s0: "Meta de hoy: {b} puntos. ¡Inténtalo otra vez!", s1: "¡Una estrella! La segunda, con {b} puntos.", s2: "¡Dos estrellas! La tercera, con {c} puntos.", s3: "¡Tres estrellas! Superaste todas las metas de hoy." },
    pt: { goal: "Meta do dia", s0: "Meta de hoje: {b} pontos. Tente de novo!", s1: "Uma estrela! A segunda vem com {b} pontos.", s2: "Duas estrelas! A terceira vem com {c} pontos.", s3: "Três estrelas! Você bateu todas as metas de hoje." },
    fr: { goal: "Objectif du jour", s0: "Objectif du jour : {b} points. Réessayez !", s1: "Une étoile ! La deuxième à {b} points.", s2: "Deux étoiles ! La troisième à {c} points.", s3: "Trois étoiles ! Tous les objectifs du jour sont battus." },
    de: { goal: "Tagesziel", s0: "Ziel für heute: {b} Punkte. Versuch es noch mal!", s1: "Ein Stern! Der zweite bei {b} Punkten.", s2: "Zwei Sterne! Der dritte bei {c} Punkten.", s3: "Drei Sterne! Du hast alle Ziele von heute geschafft." },
    it: { goal: "Obiettivo del giorno", s0: "Obiettivo di oggi: {b} punti. Riprova!", s1: "Una stella! La seconda a {b} punti.", s2: "Due stelle! La terza a {c} punti.", s3: "Tre stelle! Hai battuto tutti gli obiettivi di oggi." }
  };
  var T = TX[code] || (window.PL && PL.base === "ro" ? TX.ro : TX.en);

  // steaua, desenată pentru Pastelo (fără emoji)
  function star(on, size) {
    return '<svg class="dgStar' + (on ? " on" : "") + '" viewBox="0 0 24 24" width="' + size + '" height="' + size + '" aria-hidden="true"><path d="M12 2.8l2.75 5.6 6.15.9-4.45 4.35 1.05 6.12L12 16.9l-5.5 2.87 1.05-6.12L3.1 9.3l6.15-.9z" fill="' + (on ? "#ffc94d" : "rgba(140,130,160,.28)") + '" stroke="' + (on ? "#e8a92a" : "none") + '" stroke-width="1.2" stroke-linejoin="round"/>' + (on ? '<path d="M10.2 7.6l.9-1.8" stroke="#fff3c4" stroke-width="1.4" stroke-linecap="round"/>' : "") + "</svg>";
  }
  var css = document.createElement("style");
  css.textContent = ".dgRow{display:flex;gap:10px;justify-content:center;align-items:flex-end}" +
    ".dgItem{display:flex;flex-direction:column;align-items:center;gap:1px;font-size:11px;font-weight:800;color:var(--mut);transition:transform .3s}" +
    ".dgItem.on{color:var(--ink)}.dgItem.pop{animation:dgPop .5s ease}" +
    "@keyframes dgPop{0%{transform:scale(1)}40%{transform:scale(1.35)}100%{transform:scale(1)}}" +
    ".dgOver.eArt{display:flex!important;justify-content:center;align-items:flex-end;gap:4px}.eMsg{margin-top:4px}.dgOver svg{animation:dgPop .5s ease both}" +
    ".dgMsg{font-size:14px;font-weight:700;color:var(--mut);margin:0}" +
    ".dgMenu{display:inline-flex;gap:1px;vertical-align:-2px;margin-left:5px}";
  document.head.appendChild(css);

  // pragurile zilei: [1 stea, 2 stele, 3 stele]
  function nice(x) { var st = x < 2000 ? 50 : x < 10000 ? 100 : 500; return Math.max(st, Math.round(x / st) * st); }
  var arcC = {};
  function goals(ad) {
    if (ad && arcC[ad]) return arcC[ad];
    var dk = ad || dayKey(), g = ad ? null : get("dGoal", null);
    if (g && g.d === dk && g.v === 1 && g.s) return g.s;
    if (!window.__pbot) return null;
    var r = window.__pbot(dk, { at: [25, 40, 60], max: 61 }), at = r.at || [];
    var a = at[0], b = at[1], c = at[2];
    if (a == null) a = Math.max(600, r.score * .9);   // zi grea: robotul s-a oprit devreme
    if (b == null) b = a * 2.3;
    if (c == null) c = b * 2.1;
    var s = [nice(a), nice(b), nice(c)];
    if (s[1] <= s[0]) s[1] = nice(s[0] * 1.8); if (s[2] <= s[1]) s[2] = nice(s[1] * 1.8);
    if (ad) arcC[ad] = s; else set("dGoal", { d: dk, v: 1, s: s });
    return s;
  }
  function starsFor(score, s) { return score >= s[2] ? 3 : score >= s[1] ? 2 : score >= s[0] ? 1 : 0; }
  function todayStars() { var t = get("dayStars", null); return t && t.d === dayKey() ? t.n : -1; }

  // în timpul jocului: cele trei stele cu pragurile lor, sub „Provocarea zilei”
  var lastN = -1, lastMode = "";
  function tick() {
    var G = window.__pG && window.__pG();
    if (!G || (G.mode !== "day" && G.mode !== "arc") || G.duel) { lastMode = G ? G.mode : ""; return; }
    var box = document.getElementById("gchips"); if (!box) return;
    var s = goals(G.arc); if (!s) return;
    var n = starsFor(G.score, s), row = box.querySelector(".dgRow");
    if (!row || lastMode !== G.mode + (G.arc || "")) {
      box.innerHTML = '<div class="dgRow">' + s.map(function (v, i) { return '<span class="dgItem' + (n > i ? " on" : "") + '">' + star(n > i, 20) + "<span>" + nf(v) + "</span></span>"; }).join("") + "</div>";
      lastN = n; lastMode = G.mode + (G.arc || ""); return;
    }
    if (n !== lastN) {
      [].forEach.call(row.children, function (it, i) {
        var on = n > i; if (on === it.classList.contains("on")) return;
        it.classList.toggle("on", on); it.firstChild.outerHTML = star(on, 20);
        if (on) { it.classList.remove("pop"); void it.offsetWidth; it.classList.add("pop"); try { navigator.vibrate && navigator.vibrate(20); } catch (e) {} }
      });
      lastN = n;
    }
  }
  setInterval(tick, 250);

  // la final: stelele mari și ce urmează
  window.__dayOver = function (c) {
    if (!c || (c.mode !== "day" && c.mode !== "arc") || c.duel) return;
    if (c.arc && window.PLX) PLX.arc("b", c.arc, c.score);
    var s = goals(c.arc); if (!s) return;
    var n = starsFor(c.score, s), dk = dayKey();
    if (!c.arc && n > todayStars()) set("dayStars", { d: dk, n: n });
    var oS = document.getElementById("oS"); if (!oS) return;
    ["dgOver", "dgTop", "dgSt"].forEach(function (i) { var old = document.getElementById(i); if (old) old.remove(); });
    var w = document.createElement("div"); w.id = "dgOver";
    w.innerHTML = '<p class="dgMsg"></p>'; w.className = "eMsg";
    // stelele sunt desenul de sus, în locul tablei
    var sd = document.createElement("div"), art = document.getElementById("oArt"); sd.id = "dgSt"; sd.className = "dgOver eArt"; sd.innerHTML = [0, 1, 2].map(function (i) { return star(n > i, i === 1 ? 64 : 48).replace("<svg", '<svg style="animation-delay:' + (i * .15) + 's"'); }).join(""); oS.parentNode.insertBefore(sd, oS); if (art) art.hidden = true;
    // 0 stele: prima țintă; 1 stea: pragul pentru a doua; 2 stele: pragul pentru a treia
    w.lastChild.textContent = T["s" + n].replace("{b}", nf(n === 0 ? s[0] : s[1])).replace("{c}", nf(s[2]));
    if (c.arc && window.PLX) w.lastChild.textContent = PLX.text().arc + " · " + PLX.short(c.arc);
    oS.insertAdjacentElement("afterend", w);
    if (window.PDAY && !c.arc && c.score > 0) { var pb = document.createElement("div"); pb.id = "dgTop"; (document.querySelector("#over .eR") || document.getElementById("oSt").parentNode).insertAdjacentElement("afterbegin", pb); PDAY.result(pb, { g: "blocuri", v: "", a: Math.max(c.score, (get("day", {}) || {}).best || 0), b: Math.max(c.moves || 0, Math.ceil(Math.max(c.score, (get("day", {}) || {}).best || 0) / 50000)) }); }
  };
  // fereastra de final: tabla așa cum a rămas, scorul și recordul ca cifre (stilul: shared/end.css). c = partida, p = recordurile, v = textele jocului
  window.__endS = function (c, p, v) {
    var q = function (i) { return document.getElementById(i); }, st = q("oSt"), clean = function (x) { return x.replace(/[·]/g, "").trim(); }; if (!st || !window.PEND) return;
    q("oArt").hidden = false; PEND.grid(q("oArt"), 8, 11, [].slice.call(c.grid).map(function (x) { return x < 0 ? null : "var(--p" + x + ")"; }));
    var L = [[v("game.score"), c.score]]; if (c.mode === "day" && p.day) L.push([clean(v("over.today", { b: "" })), Math.max(c.score, p.day.best || 0)]); L.push([v("stat.record"), Math.max(c.score, p.best || 0)]);
    st.textContent = ""; L.forEach(function (x) { var d = document.createElement("div"), a = document.createElement("small"), b = document.createElement("b"); a.textContent = x[0]; b.textContent = nf(x[1]); d.appendChild(a); d.appendChild(b); st.appendChild(d); });
    q("oS").style.display = "none"; q("oPf").hidden = !(c.score > 0 && c.score >= p.best); q("oPf").textContent = clean(v("over.newRec"));
  };
  // curăță rândul de stele când jocul nu e provocarea zilei
  setInterval(function () { var G = window.__pG && window.__pG(), L = ["dgOver", "dgTop", "dgSt"]; if (G && G.mode !== "day" && G.mode !== "arc") L.forEach(function (i) { var o = document.getElementById(i); if (o) o.remove(); }); }, 1000);

  // în meniu, lângă „Azi: …”: stelele câștigate azi
  window.__dayMenu = function (el) {
    if (!el) return; var old = el.querySelector(".dgMenu"); if (old) old.remove(); var n = todayStars(); if (n < 0) return;
    var sp = document.createElement("span"); sp.className = "dgMenu"; sp.innerHTML = [0, 1, 2].map(function (i) { return star(n > i, 13); }).join("");
    el.appendChild(document.createTextNode(" ")); el.appendChild(sp);
  };
  window.addEventListener("load", function () {
    setTimeout(function () { window.__dayMenu(document.getElementById("dayst")); }, 300);
    // calculul țintei (o dată pe zi) așteaptă un moment liber, ca meniul să nu se blocheze la intrare
    setTimeout(function () { (window.requestIdleCallback || setTimeout)(function () { goals(); }, { timeout: 3000 }); }, 1500);
  });
})();
