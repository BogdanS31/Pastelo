/* Pastelo – figurinele mascotei (jeleul).
   Fiecare figurină e un accesoriu desenat peste jeleu, în coordonatele lui (0–40).
   Culoarea jeleului rămâne a temei (în joc) sau a profilului (pe pagina principală);
   urechile de pisică folosesc aceeași culoare prin currentColor.
   Tipuri: free = gratuită, buy = 0,99 €, theme = vine cu o temă din Blocuri. Pastelo Plus le include pe toate. */
(function () {
  var INK = "#4a4458";
  var FIGS = [
    { id: "none", type: "free", ro: "Jeleu", en: "Jelly", acc: "" },

    // de cumpărat, 0,99 €
    { id: "cat", type: "buy", ro: "Pisicuță", en: "Kitty",
      acc: '<path d="M7.5 11.5 8 1.5l7.2 5.2z" fill="currentColor"/><path d="M9.2 9.6l.3-5 3.8 2.8z" fill="#f5b7c3"/>' +
           '<path d="M32.5 11.5 32 1.5l-7.2 5.2z" fill="currentColor"/><path d="M30.8 9.6l-.3-5-3.8 2.8z" fill="#f5b7c3"/>' +
           '<path d="M3.5 24.5h5.2M4 27.8l4.6-1.6M36.5 24.5h-5.2M36 27.8l-4.6-1.6" stroke="' + INK + '" stroke-width=".8" stroke-linecap="round"/>' },
    { id: "pirate", type: "buy", ro: "Pirat", en: "Pirate",
      acc: '<path d="M6.3 13.2C7.3 6.2 13 3.2 20 3.2s12.7 3 13.7 10z" fill="#f4a3a3"/>' +
           '<circle cx="13" cy="8.5" r="1" fill="#fff"/><circle cx="20" cy="6.5" r="1" fill="#fff"/><circle cx="27" cy="8.5" r="1" fill="#fff"/>' +
           '<path d="M33.2 10.5l4.6-2.2-1.4 4.6zM33.4 12l4.2 2.6-4.6.8z" fill="#e58a8a"/>' +
           '<path d="M5 15.5 34.5 12.6" stroke="#2d2838" stroke-width="1"/><ellipse cx="14" cy="19.2" rx="4" ry="4.2" fill="#2d2838"/>' },
    { id: "wizard", type: "buy", ro: "Vrăjitor", en: "Wizard",
      acc: '<path d="M10.5 9 21 -9.5 29.5 9z" fill="#a6a1e8"/><ellipse cx="20" cy="8.8" rx="12.5" ry="2.6" fill="#8f89d9"/>' +
           '<path d="M19 -1.5l.7 1.4 1.5.2-1.1 1 .3 1.5-1.4-.7-1.4.7.3-1.5-1.1-1 1.5-.2z" fill="#ffe28a"/>' +
           '<circle cx="23.5" cy="4" r="1" fill="#ffe28a"/><circle cx="16" cy="5" r=".7" fill="#ffe28a"/>' },
    { id: "king", type: "buy", ro: "Rege", en: "King",
      acc: '<path d="M11 9.5V1l4.6 4.2L20 -1.2l4.4 6.4L29 1v8.5z" fill="#ffd36b" stroke="#e8b04a" stroke-width=".7" stroke-linejoin="round"/>' +
           '<circle cx="20" cy="6" r="1.5" fill="#f4a3a3"/><circle cx="14.5" cy="7" r="1.1" fill="#9cc9ef"/><circle cx="25.5" cy="7" r="1.1" fill="#a8dba8"/>' },
    { id: "chef", type: "buy", ro: "Bucătar", en: "Chef",
      acc: '<path d="M12.5 9.5V5.3C9 5 8.6 .4 12 -.4c1-3.4 5.4-3.6 7-1.3 1.6-2.6 6.2-2.4 7.2.4 3.4.2 4.6 4.6 1.4 6V9.5z" fill="#fff" stroke="#e2dde8" stroke-width=".7"/>' +
           '<rect x="12.5" y="6.4" width="15.1" height="3.1" rx=".8" fill="#f1ede8"/>' },
    { id: "astro", type: "buy", ro: "Astronaut", en: "Astronaut",
      acc: '<path d="M20 1.2V-3.4" stroke="#c9d3e0" stroke-width="1.2"/><circle cx="20" cy="-4.4" r="1.6" fill="#ff9f9f"/>' +
           '<circle cx="20" cy="20" r="19" fill="rgba(210,235,255,.2)" stroke="#c9dff0" stroke-width="1.6"/>' +
           '<path d="M7.5 13.5A14.5 14.5 0 0 1 15 5.5" stroke="#fff" stroke-width="1.8" stroke-linecap="round" fill="none" opacity=".85"/>' },

    // vin cu temele din Blocuri
    { id: "retro", type: "theme", theme: "retro", ro: "Domnul Retro", en: "Mr. Retro",
      acc: '<rect x="13" y="-5.5" width="14" height="10.5" rx="1.5" fill="' + INK + '"/><rect x="13" y="1.4" width="14" height="2.6" fill="#e8b86d"/>' +
           '<ellipse cx="20" cy="5.4" rx="11.2" ry="2.3" fill="' + INK + '"/>' +
           '<circle cx="26" cy="19" r="4.5" fill="rgba(255,255,255,.28)" stroke="#b08a3e" stroke-width="1.2"/>' +
           '<path d="M30 21.6q2.6 4.2 .8 9.4" stroke="#b08a3e" stroke-width=".8" fill="none"/>' },
    { id: "classic", type: "theme", theme: "classic", ro: "Domnul Clasic", en: "Mr. Classic",
      acc: '<path d="M20 23.4c-2.1-1.7-5.2-1.5-6.4.5 1.9.2 3.6 1.2 6.4-.5zM20 23.4c2.1-1.7 5.2-1.5 6.4.5-1.9.2-3.6 1.2-6.4-.5z" fill="' + INK + '"/>' +
           '<path d="M20 33.6l-5.8-3.2v6.4zM20 33.6l5.8-3.2v6.4z" fill="#f4a3a3"/><circle cx="20" cy="33.6" r="1.7" fill="#d97a7a"/>' },
    { id: "sakura", type: "theme", theme: "sakura", ro: "Floare de cireș", en: "Cherry blossom",
      acc: '<g fill="#f7c6d4" stroke="#e58fae" stroke-width=".5"><circle cx="11" cy="4.6" r="2.4"/><circle cx="13.6" cy="6.5" r="2.4"/><circle cx="12.6" cy="9.5" r="2.4"/><circle cx="9.4" cy="9.5" r="2.4"/><circle cx="8.4" cy="6.5" r="2.4"/></g>' +
           '<circle cx="11" cy="7.2" r="1.3" fill="#f9d27e"/><circle cx="16.5" cy="3.6" r="1.3" fill="#f7c6d4" stroke="#e58fae" stroke-width=".4"/>' },
    { id: "autumn", type: "theme", theme: "autumn", ro: "Căciulă de toamnă", en: "Autumn beanie",
      acc: '<path d="M6.3 14C7.3 6.3 13 3 20 3s12.7 3.3 13.7 11z" fill="#e9a46f"/>' +
           '<rect x="5.8" y="11.6" width="28.4" height="4.6" rx="2.2" fill="#c98f6a"/>' +
           '<path d="M9 12v4M12.5 12v4M16 12v4M19.5 12v4M23 12v4M26.5 12v4M30 12v4" stroke="#b37c5a" stroke-width=".7"/>' +
           '<circle cx="20" cy="2.2" r="3.2" fill="#f2c879"/>' },
    { id: "winter", type: "theme", theme: "winter", ro: "Fular de iarnă", en: "Winter scarf",
      acc: '<path d="M7 15.5C7 5.5 33 5.5 33 15.5" stroke="#8ec9ee" stroke-width="1.9" fill="none"/>' +
           '<circle cx="6.4" cy="17.5" r="3.5" fill="#e8b8d8"/><circle cx="33.6" cy="17.5" r="3.5" fill="#e8b8d8"/>' +
           '<path d="M8 30.5q12 6.2 24 0v4.2q-12 6.2-24 0z" fill="#8ec9ee"/><path d="M13 32.6v4.2M18 33.6v4.2M23 33.6v4.2M28 32.6v4.2" stroke="#fff" stroke-width=".9" opacity=".7"/>' +
           '<rect x="24" y="33" width="4.6" height="7.5" rx="1.5" fill="#7fb0dd"/>' },
    { id: "candy", type: "theme", theme: "candy", ro: "Fundiță", en: "Candy bow",
      acc: '<path d="M29 6.2l-6.4-3.8v7.6zM29 6.2l6.4-3.8v7.6z" fill="#ff9ecf"/><circle cx="29" cy="6.2" r="1.9" fill="#ff7fbf"/>' +
           '<circle cx="24.6" cy="5" r=".6" fill="#fff"/><circle cx="33.4" cy="7.4" r=".6" fill="#fff"/><circle cx="25" cy="8" r=".5" fill="#fff"/>' },
    { id: "arcade", type: "theme", theme: "arcade", ro: "Ochelari pixel", en: "Pixel shades",
      acc: '<path d="M8.5 15.5h9.5v2h-1v2.5h-2v1.5H11v-1.5H9.5v-2.5h-1zM22 15.5h9.5v2h-1v2.5h-2v1.5h-4v-1.5H23v-2.5h-1zM18 16h4v1.2h-4z" fill="#2d2838"/>' +
           '<rect x="10" y="17" width="2" height="1.2" fill="#fff"/><rect x="23.5" y="17" width="2" height="1.2" fill="#fff"/>' },
    { id: "garden", type: "theme", theme: "garden", ro: "Grădinar", en: "Gardener",
      acc: '<ellipse cx="20" cy="7.8" rx="15.5" ry="3.1" fill="#f2d6a2"/><path d="M12 7.8C12 1 28 1 28 7.8z" fill="#f2c879"/>' +
           '<rect x="12.2" y="5" width="15.6" height="2.3" fill="#a8d8a0"/>' +
           '<g fill="#f5c6d6"><circle cx="26" cy="4.3" r="1.2"/><circle cx="27.6" cy="5.6" r="1.2"/><circle cx="26" cy="7" r="1.2"/><circle cx="24.4" cy="5.6" r="1.2"/></g><circle cx="26" cy="5.6" r=".9" fill="#f8e29a"/>' }
  ];

  function get(k, d) { try { var v = localStorage.getItem("pst_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem("pst_" + k, JSON.stringify(v)); } catch (e) {} }
  function byId(id) { for (var i = 0; i < FIGS.length; i++) if (FIGS[i].id === id) return FIGS[i]; return FIGS[0]; }
  function plus() { return get("plus", false) === true || get("free", false) === true; }

  function owned(id) {
    var f = byId(id);
    if (f.type === "free" || plus()) return true;
    if ((get("figs", []) || []).indexOf(f.id) >= 0) return true;
    return f.type === "theme" && (get("themes", []) || []).indexOf(f.theme) >= 0;
  }
  function selected() { var id = get("fig", "none"); return owned(id) ? byId(id) : FIGS[0]; }

  // jeleul întreg, ca SVG (pentru previzualizări și pagina principală)
  var FACE = '<ellipse cx="13" cy="10" rx="5" ry="2.8" fill="#fff" opacity=".35"/>' +
    '<ellipse cx="10" cy="25" rx="3" ry="2" fill="#fff" opacity=".3"/><ellipse cx="30" cy="25" rx="3" ry="2" fill="#fff" opacity=".3"/>' +
    '<ellipse cx="14" cy="19" rx="2.6" ry="3.3" fill="' + INK + '"/><ellipse cx="26" cy="19" rx="2.6" ry="3.3" fill="' + INK + '"/>' +
    '<circle cx="15" cy="17.8" r=".9" fill="#fff"/><circle cx="27" cy="17.8" r=".9" fill="#fff"/>' +
    '<path d="M16 26q4 4.5 8 0" stroke="' + INK + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
  function svg(id, color) {
    return '<svg viewBox="-2 -10 44 50" aria-hidden="true" style="overflow:visible;color:' + color + '">' +
      '<path fill="currentColor" d="M20 4c9 0 15 7 15 16 0 9-6 16-15 16S5 29 5 20C5 11 11 4 20 4z"/>' + FACE +
      '<g class="acc">' + byId(id).acc + '</g></svg>';
  }

  // în Blocuri: accesoriul pus pe mascota animată (#mas), în culoarea temei
  function applyGame() {
    var m = document.getElementById("mas"); if (!m) return;
    var old = m.querySelector(".acc"); if (old) old.remove();
    var f = selected(); if (!f.acc) return;
    var g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "acc"); g.setAttribute("style", "color:var(--p0)");
    g.innerHTML = f.acc;
    m.appendChild(g);
  }

  window.PFIG = {
    list: FIGS, byId: byId, owned: owned, selected: selected, svg: svg, applyGame: applyGame,
    choose: function (id) { if (owned(id)) set("fig", id); },
    buy: function (id) { var L = get("figs", []) || []; if (L.indexOf(id) < 0) L.push(id); set("figs", L); set("fig", id); },
    forTheme: function (themeId) { for (var i = 0; i < FIGS.length; i++) if (FIGS[i].theme === themeId) return FIGS[i]; return null; },
    name: function (f, lang) {
      var P = window.PL, T = P && P.sec("figs");
      if (T && T[f.id] && P.code !== "ro" && P.code !== "en") return T[f.id];
      return f[(P ? P.base : lang) === "en" ? "en" : "ro"];
    }
  };
})();
