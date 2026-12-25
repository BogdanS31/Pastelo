/* Pastelo – figurinele mascotei (jeleul).
   Fiecare figurină e un accesoriu desenat peste jeleu, în coordonatele lui (0–40).
   Culoarea jeleului rămâne a temei (în joc) sau a profilului (pe pagina principală);
   urechile de pisică folosesc aceeași culoare prin currentColor.
   Tipuri: free = gratuită, buy și theme = doar cu Pastelo Plus (theme = asortată cu o temă),
   duel = doar din Duel live: la un prag de puncte de duel sau la o insignă de duel (need.k / need.n).
   Pastelo Plus le include pe toate, în afară de cele de duel. */
(function () {
  var INK = "#4a4458";
  var FIGS = [
    { id: "none", type: "free", ro: "Jeleu", en: "Jelly", acc: "" },

    // cu Pastelo Plus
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

    // cu Pastelo Plus, asortate cu temele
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
           '<g fill="#f5c6d6"><circle cx="26" cy="4.3" r="1.2"/><circle cx="27.6" cy="5.6" r="1.2"/><circle cx="26" cy="7" r="1.2"/><circle cx="24.4" cy="5.6" r="1.2"/></g><circle cx="26" cy="5.6" r=".9" fill="#f8e29a"/>' },
    // se câștigă doar în Duel live (contra altor jucători), nu se cumpără și nu vin cu Pastelo Plus
    { id: "gladiator", type: "duel", rare: "gold", need: { k: "pts", n: 300 }, ro: "Gladiator", en: "Gladiator",
      acc: '<path d="M18.6 3.6C17.6 -2.6 21.4 -8 27.6 -7.4 24.4 -5.6 23 -1.6 22 3.6z" fill="#f4a3a3"/><path d="M20.2 3.4C19.8 -0.8 22 -4.6 25.4 -5.6" stroke="#e58a8a" stroke-width=".7" fill="none"/><path d="M6.2 15.2C6.6 7 12.4 2.6 20 2.6s13.4 4.4 13.8 12.6h-3.6c-.4-1.6-1.4-2.6-3-2.6H12.8c-1.6 0-2.6 1-3 2.6z" fill="#d3d9e3" stroke="#9aa3b3" stroke-width=".8" stroke-linejoin="round"/><path d="M9 9.2C11.4 6 15.4 4.4 20 4.4" stroke="#fff" stroke-width="1.2" stroke-linecap="round" fill="none" opacity=".8"/><circle cx="11.4" cy="12.4" r=".8" fill="#9aa3b3"/><circle cx="28.6" cy="12.4" r=".8" fill="#9aa3b3"/><circle cx="20" cy="9" r=".8" fill="#9aa3b3"/>' },
    { id: "hero", type: "duel", rare: "diamond", need: { k: "bs", n: 5, badge: "liveSt" }, ro: "Eroul neînvins", en: "Unbeaten hero",
      acc: '<path fill-rule="evenodd" d="M6.2 17.6C8 14 11.6 13.6 14 14.6c2.4 1 3.8 1.6 6 1.6s3.6-.6 6-1.6c2.4-1 6-.6 7.8 3-1 4.6-4.4 6.4-7.8 6.2-2.6-.2-4.2-1.8-6-1.8s-3.4 1.6-6 1.8c-3.4.2-6.8-1.6-7.8-6.2zM14 15.9c-1.9 0-3.3 1.4-3.3 3.1s1.4 3.6 3.3 3.6 3.3-1.9 3.3-3.6-1.4-3.1-3.3-3.1zM26 15.9c-1.9 0-3.3 1.4-3.3 3.1s1.4 3.6 3.3 3.6 3.3-1.9 3.3-3.6-1.4-3.1-3.3-3.1z" fill="#8f7fe0"/><path d="M6.4 17.4 1.2 15.2l3.2 4.4zM33.6 17.4l5.2-2.2-3.2 4.4z" fill="#8f7fe0"/><path d="M21.2 2.4 17.4 8.6h2.8l-1.4 4.6 4-6.6h-2.8z" fill="#ffd36b" stroke="#e8b04a" stroke-width=".4" stroke-linejoin="round"/>' },
    { id: "champion", type: "duel", rare: "diamond", need: { k: "pts", n: 1500 }, ro: "Campion", en: "Champion",
      acc: '<path d="M8.6 20.5A14 14 0 0 1 16 -0.8M31.4 20.5A14 14 0 0 0 24 -0.8" stroke="#d9a62a" stroke-width=".9" fill="none"/><g fill="#f2c03c" stroke="#d9a62a" stroke-width=".4"><ellipse cx="14.8" cy="-0.5" rx="2.9" ry="1.25" transform="rotate(313 14.8 -0.5)"/><ellipse cx="11.8" cy="1.2" rx="2.9" ry="1.25" transform="rotate(299 11.8 1.2)"/><ellipse cx="9.3" cy="3.5" rx="2.9" ry="1.25" transform="rotate(285 9.3 3.5)"/><ellipse cx="7.4" cy="6.4" rx="2.9" ry="1.25" transform="rotate(271 7.4 6.4)"/><ellipse cx="6.3" cy="9.6" rx="2.9" ry="1.25" transform="rotate(257 6.3 9.6)"/><ellipse cx="6.0" cy="13.0" rx="2.9" ry="1.25" transform="rotate(243 6.0 13.0)"/><ellipse cx="25.2" cy="-0.5" rx="2.9" ry="1.25" transform="rotate(407 25.2 -0.5)"/><ellipse cx="28.2" cy="1.2" rx="2.9" ry="1.25" transform="rotate(421 28.2 1.2)"/><ellipse cx="30.7" cy="3.5" rx="2.9" ry="1.25" transform="rotate(435 30.7 3.5)"/><ellipse cx="32.6" cy="6.4" rx="2.9" ry="1.25" transform="rotate(449 32.6 6.4)"/><ellipse cx="33.7" cy="9.6" rx="2.9" ry="1.25" transform="rotate(463 33.7 9.6)"/><ellipse cx="34.0" cy="13.0" rx="2.9" ry="1.25" transform="rotate(477 34.0 13.0)"/></g><path d="M20 -6.2l1.3 2.7 3 .4-2.2 2.1.5 3-2.6-1.4-2.6 1.4.5-3-2.2-2.1 3-.4z" fill="#ffd96b" stroke="#e8b04a" stroke-width=".5"/>' },
    { id: "phoenix", type: "duel", rare: "gold", need: { k: "cb", n: 1, badge: "liveCb" }, ro: "Fenix", en: "Phoenix",
      acc: '<path d="M20 4.2C16.4 1 15.6 -3.6 17.4 -8.2c.6 3 2 4.6 2.6 5.2.2-3.2 1.8-6.4 4.6-8.4-.8 3.4-.2 6.6 1.4 8.6 1-1.6 2.8-2.6 4.6-2.8-1.6 2-2.2 4.6-1.8 7.2-1.6 1.6-5.6 2.6-8.8 2.6z" fill="#ff9f7a"/><path d="M20.4 3.4c-1.6-2-1.8-4.8-.6-7.2.6 1.8 1.6 2.8 2.4 3.2.4-1.8 1.4-3.4 2.8-4.4-.4 2.2 0 4.2 1 5.6.6-.8 1.4-1.2 2.4-1.4-.8 1.4-1 2.8-.8 4.2-1.8.8-5 1.2-7.2 0z" fill="#ffd36b"/><path d="M6.6 22.5 1.4 20.2l2.8 4.4-3.4.4 4.6 2.2zM33.4 22.5l5.2-2.3-2.8 4.4 3.4.4-4.6 2.2z" fill="#ff9f7a"/>' }
  ];

  function get(k, d) { try { var v = localStorage.getItem("pst_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem("pst_" + k, JSON.stringify(v)); } catch (e) {} }
  function byId(id) { for (var i = 0; i < FIGS.length; i++) if (FIGS[i].id === id) return FIGS[i]; return FIGS[0]; }
  function plus() { return get("plus", false) === true || get("free", false) === true; }

  // statisticile din Duel live (blocuri/live.js): pts = puncte de duel, w = victorii, bs = cea mai lungă serie, cb = răsturnări
  function live() {
    var o = get("live", {}); if (!o || typeof o !== "object") o = {};
    if (o.pts == null && o.p) o.pts = (+o.w || 0) * 30 + Math.max(0, (+o.p || 0) - (+o.w || 0)) * 10;   // jucătorii de dinainte de puncte
    return o;
  }
  function owned(id) {
    var f = byId(id);
    if (f.type === "duel") return (+live()[f.need.k] || 0) >= f.need.n || (get("figs", []) || []).indexOf(f.id) >= 0;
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
    var f = selected(); m.setAttribute("data-gl", f.rare || ""); if (!f.acc) return;
    var g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "acc"); g.setAttribute("style", "color:var(--p0)");
    g.innerHTML = f.acc;
    m.appendChild(g);
  }


  var NEED = {
    pts: { ro: "{n} puncte de duel", en: "{n} duel points", ru: "{n} очков дуэли", es: "{n} puntos de duelo", pt: "{n} pontos de duelo", fr: "{n} points de duel", de: "{n} Duellpunkte", it: "{n} punti duello" },
    bs: { ro: "Insigna Neînvins: {n} victorii la rând", en: "Unbeaten badge: {n} wins in a row", ru: "Значок «Непобедимый»: {n} побед подряд", es: "Insignia Invicto: {n} victorias seguidas", pt: "Insígnia Invicto: {n} vitórias seguidas", fr: "Badge Invaincu : {n} victoires d'affilée", de: "Abzeichen Unbesiegt: {n} Siege in Folge", it: "Badge Imbattuto: {n} vittorie di fila" },
    cb: { ro: "Insigna Răsturnare: câștigă după ce ai fost mult în urmă", en: "Turnaround badge: win after trailing far behind", ru: "Значок «Перелом»: победа после большого отставания", es: "Insignia Remontada: gana tras ir muy por detrás", pt: "Insígnia Virada: vença depois de ficar bem para trás", fr: "Badge Retournement : gagne après avoir été largement mené", de: "Abzeichen Wende: Sieg nach großem Rückstand", it: "Badge Rimonta: vinci dopo essere stato molto indietro" }
  };
  function needText(f) {
    if (!f || f.type !== "duel") return "";
    var c = (window.PL && PL.code) || "ro", T = NEED[f.need.k], have = Math.min(+live()[f.need.k] || 0, f.need.n);
    var n = f.need.n.toLocaleString((window.PL && PL.loc) || "ro-RO");
    return (T[c] || T.en).replace("{n}", n) + " (" + have.toLocaleString((window.PL && PL.loc) || "ro-RO") + "/" + n + ")";
  }

  // chenar strălucitor pentru figurinele rare (de duel): aur sau diamant, cu o lumină care trece încet
  (function () {
    if (document.getElementById("figRareCss")) return;
    var st = document.createElement("style"); st.id = "figRareCss";
    st.textContent =
      ".figGold,.figDiamond{position:relative;border:2.5px solid transparent!important;background-origin:border-box!important;background-clip:padding-box,border-box!important;background-size:100% 100%,300% 300%!important;animation:figShine 3.2s linear infinite}" +
      ".figGold{background-image:linear-gradient(var(--bg,#fbf7f2),var(--bg,#fbf7f2)),linear-gradient(120deg,#e8a92a,#ffe27a,#fff8dc,#f2c03c,#ffd35c,#fff3c4,#e8a92a)!important;box-shadow:0 0 0 1px rgba(255,214,90,.35),0 0 12px rgba(242,192,60,.55)}" +
      ".figDiamond{background-image:linear-gradient(var(--bg,#fbf7f2),var(--bg,#fbf7f2)),linear-gradient(120deg,#8fd3f4,#e8f8ff,#ffffff,#b9a7ff,#9fe8ff,#ffffff,#8fd3f4)!important;box-shadow:0 0 0 1px rgba(170,225,255,.45),0 0 14px rgba(140,210,255,.6)}" +
      ".figGold.on,.figDiamond.on{outline:3px solid var(--p4,#a6a1e8);outline-offset:2px}" +
      ".pins .figGold.on,.pins .figDiamond.on{box-shadow:0 0 0 3px var(--p4),0 0 12px rgba(242,192,60,.5)}" +
      "@keyframes figShine{0%{background-position:0 0,0% 50%}100%{background-position:0 0,300% 50%}}" +
      // figurina aleasă: contur strălucitor pe forma ei (PFIG.glow), aur sau diamant
      ".figGlG>svg,#mas[data-gl=gold]{--g1:#ffd24a;--g2:#f0b429}.figGlD>svg,#mas[data-gl=diamond]{--g1:#7fd6ff;--g2:#a08cff}" +
      ".figGlG>svg,.figGlD>svg,#mas[data-gl=gold],#mas[data-gl=diamond]{overflow:visible;filter:drop-shadow(0 0 1px var(--g2)) drop-shadow(0 0 1px var(--g1)) drop-shadow(0 0 4px var(--g1))}" +
      ".figGlG>svg,.figGlD>svg{animation:figGl 2.4s ease-in-out infinite}" +
      "@keyframes figGl{50%{filter:drop-shadow(0 0 1.5px var(--g2)) drop-shadow(0 0 1.5px var(--g1)) drop-shadow(0 0 9px var(--g1))}}" +
      "#mas,#mJel,#psAv,#modAv{cursor:pointer;touch-action:manipulation;pointer-events:auto}" +
      "@media (prefers-reduced-motion:reduce){.figGold,.figDiamond,.figGlG>svg,.figGlD>svg{animation:none}}";
    (document.head || document.documentElement).appendChild(st);
  })();
  // pune / scoate conturul strălucitor pe elementul care conține figurina ; mascota din Blocuri are data-gl
  function glow(el, id) {
    if (!el) return; var f = byId(id), k = f && f.rare; el.setAttribute("data-fig", id);
    el.classList.toggle("figGlG", k === "gold"); el.classList.toggle("figGlD", k === "diamond");
  }
  function rareClass(f) { f = typeof f === "string" ? byId(f) : f; return f && f.rare === "gold" ? "figGold" : f && f.rare === "diamond" ? "figDiamond" : ""; }
  // la apăsarea pe o figurină de duel blocată: „Doar în Duel live · 300 puncte de duel (120/300)”
  var ONLY = { ro: "Doar în Duel live", en: "Live duel only", ru: "Только в живой дуэли", es: "Solo en el duelo en vivo", pt: "Só no duelo ao vivo", fr: "Seulement en duel en direct", de: "Nur im Live-Duell", it: "Solo nel duello dal vivo" };
  function lockText(f) { var c = (window.PL && PL.code) || "ro"; return (ONLY[c] || ONLY.en) + " · " + needText(f); }
  // cum se obține o figurină blocată, în propoziții întregi (profilul de pe pagina principală)
  var HOW = {
    plus: { ro: "Vine cu Pastelo Plus.", en: "Comes with Pastelo Plus.", ru: "Входит в Pastelo Plus.", es: "Viene con Pastelo Plus.", pt: "Vem com o Pastelo Plus.", fr: "Comprise dans Pastelo Plus.", de: "Ist in Pastelo Plus enthalten.", it: "È inclusa in Pastelo Plus." },
    pts: { ro: "Se câștigă în Duel live, când strângi {n} de puncte de duel. Acum ai {h}.", en: "Earned in Live duel, once you collect {n} duel points. You have {h}.", ru: "Даётся в живой дуэли, когда наберёшь {n} очков дуэли. У тебя {h}.", es: "Se gana en el duelo en vivo al juntar {n} puntos de duelo. Tienes {h}.", pt: "Você ganha no duelo ao vivo ao juntar {n} pontos de duelo. Você tem {h}.", fr: "Se gagne en duel en direct, avec {n} points de duel. Tu en as {h}.", de: "Gibt es im Live-Duell, sobald du {n} Duellpunkte hast. Du hast {h}.", it: "Si ottiene nel duello dal vivo con {n} punti duello. Ne hai {h}." },
    bs: { ro: "Se câștigă în Duel live, cu {n} victorii la rând. Cea mai lungă serie a ta: {h}.", en: "Earned in Live duel, with {n} wins in a row. Your longest streak: {h}.", ru: "Даётся в живой дуэли за {n} побед подряд. Твоя лучшая серия: {h}.", es: "Se gana en el duelo en vivo con {n} victorias seguidas. Tu mejor racha: {h}.", pt: "Você ganha no duelo ao vivo com {n} vitórias seguidas. Sua maior sequência: {h}.", fr: "Se gagne en duel en direct, avec {n} victoires d'affilée. Ta plus longue série : {h}.", de: "Gibt es im Live-Duell für {n} Siege in Folge. Deine längste Serie: {h}.", it: "Si ottiene nel duello dal vivo con {n} vittorie di fila. La tua serie più lunga: {h}." },
    cb: { ro: "Se câștigă în Duel live, când învingi după ce ai fost mult în urmă.", en: "Earned in Live duel, when you win after trailing far behind.", ru: "Даётся в живой дуэли за победу после большого отставания.", es: "Se gana en el duelo en vivo si vences tras ir muy por detrás.", pt: "Você ganha no duelo ao vivo ao vencer depois de ficar bem para trás.", fr: "Se gagne en duel en direct, si tu gagnes après avoir été largement mené.", de: "Gibt es im Live-Duell, wenn du nach großem Rückstand gewinnst.", it: "Si ottiene nel duello dal vivo se vinci dopo essere stato molto indietro." }
  };
  function howText(f) {
    if (!f || f.type === "free") return "";
    var c = (window.PL && PL.code) || "ro", l = (window.PL && PL.loc) || "ro-RO", T = HOW[f.type === "duel" ? f.need.k : "plus"], o = T[c] || T.en;
    return f.type === "duel" ? o.replace("{n}", f.need.n.toLocaleString(l)).replace("{h}", Math.min(+live()[f.need.k] || 0, f.need.n).toLocaleString(l)) : o;
  }
  // ---------- atingi figurina → reacționează ----------
  // Sare, se învârte, se turtește sau clatină (pe rând), cu mici forme desenate în jur și un sunet scurt.
  // Figurinele rare au efectul lor: aur (stele și scântei), diamant (fulgere și cristale). 5 atingeri repezi → explozie mare.
  var SH = {
    heart: '<path d="M12 20S4 14.6 4 9.2C4 6.4 6.1 4.5 8.4 4.5c1.6 0 2.9.9 3.6 2.2.7-1.3 2-2.2 3.6-2.2 2.3 0 4.4 1.9 4.4 4.7C20 14.6 12 20 12 20z"/>',
    star: '<path d="M12 3l2.6 5.9 6.4.6-4.8 4.3 1.4 6.3L12 16.8 6.4 20.1l1.4-6.3L3 9.5l6.4-.6z"/>',
    bolt: '<path d="M13.5 2L5 13.5h5.5L9.5 22 19 9.8h-6z"/>',
    gem: '<path d="M7 4h10l4 6-9 11L3 10z"/>',
    dot: '<circle cx="12" cy="12" r="6"/>'
  };
  function kinds(f) {
    if (f.id === "phoenix") return [["star", "dot"], ["#ff8a5c", "#ffb84d", "#ffd86b"]];
    if (f.rare === "gold") return [["star", "dot"], ["#ffd24a", "#f0b429", "#ffe9a3"]];
    if (f.id === "hero") return [["bolt", "gem"], ["#7fd6ff", "#a08cff", "#ffd24a"]];
    if (f.rare === "diamond") return [["gem", "star"], ["#7fd6ff", "#a08cff", "#c9f1ff"]];
    return [["heart", "star"], ["#ffb2c8", "#ffe28a", "#9de5c8", "#a6a1e8"]];
  }
  var actx = null, pk = { n: 0, t: 0, i: 0 };
  function boop(big) {
    try {
      if (get("sfx", true) === false) return; var v = get("sfxVol", 1); v = typeof v === "number" ? v : 1; if (!v) return;
      actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === "suspended") actx.resume();
      var t = actx.currentTime, up = Math.min(pk.n, 5);
      (big ? [523, 659, 784, 1047] : [440 * Math.pow(1.122, up)]).forEach(function (fr, i) {
        var o = actx.createOscillator(), g = actx.createGain(), s = t + i * .07; o.type = "sine";
        o.frequency.setValueAtTime(fr, s); o.frequency.exponentialRampToValueAtTime(fr * 1.5, s + .09);
        g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(.12 * v, s + .015); g.gain.exponentialRampToValueAtTime(.0001, s + .2);
        o.connect(g); g.connect(actx.destination); o.start(s); o.stop(s + .22);
      });
    } catch (e) {}
  }
  var MOVES = [
    [{ transform: "none" }, { transform: "scale(1.15,.8)", offset: .15 }, { transform: "translateY(-55%) scale(.92,1.1)", offset: .45 }, { transform: "scale(1.12,.86)", offset: .75 }, { transform: "none" }],
    [{ transform: "none" }, { transform: "rotate(-16deg)", offset: .2 }, { transform: "rotate(14deg)", offset: .45 }, { transform: "rotate(-9deg)", offset: .7 }, { transform: "none" }],
    [{ transform: "none" }, { transform: "scale(1.35,.6)", offset: .25 }, { transform: "scale(.82,1.25)", offset: .55 }, { transform: "scale(1.08,.94)", offset: .8 }, { transform: "none" }],
    [{ transform: "none" }, { transform: "translateY(-30%) rotate(180deg) scale(1.1)", offset: .5 }, { transform: "rotate(360deg)" }]
  ];
  function poke(el, id) {
    var sv = el.tagName.toLowerCase() === "svg" ? el : el.querySelector("svg"); if (!sv || !sv.animate) return;
    var now = Date.now(), f = byId(id || selected().id), K = kinds(f), still = false;
    try { still = matchMedia("(prefers-reduced-motion: reduce)").matches || get("lite", false) === true; } catch (e) {}
    pk.n = now - pk.t < 900 ? pk.n + 1 : 1; pk.t = now;
    var big = pk.n >= 5; if (big) pk.n = 0;
    boop(big); try { if (get("vib", true) !== false && navigator.vibrate) navigator.vibrate(big ? [12, 40, 18] : 8); } catch (e) {}
    if (pk.a) try { pk.a.cancel(); } catch (e) {}
    pk.a = sv.animate(still ? [{ transform: "none" }, { transform: "scale(1.08)" }, { transform: "none" }] : MOVES[big ? 3 : pk.i++ % 3], { duration: big ? 800 : 560, easing: "ease-out" });
    if (still) return;
    var r = sv.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = Math.max(34, r.width * .8) * (big ? 1.9 : 1), n = big ? 18 : 7;
    for (var i = 0; i < n; i++) (function (i) {
      var d = document.createElement("div"), z = (big ? 12 : 9) + Math.random() * 8, an = Math.PI * 2 * i / n + Math.random() * .5, q = R * (.75 + Math.random() * .5);
      d.style.cssText = "position:fixed;z-index:310;pointer-events:none;left:" + (cx - z / 2) + "px;top:" + (cy - z / 2) + "px;width:" + z + "px;height:" + z + "px";
      d.innerHTML = '<svg viewBox="0 0 24 24" width="100%" height="100%" style="display:block;fill:' + K[1][i % K[1].length] + '">' + SH[K[0][i % K[0].length]] + "</svg>";
      document.body.appendChild(d);
      var x = Math.cos(an) * q, y = Math.sin(an) * q;
      d.animate([{ transform: "translate(0,0) scale(.3)", opacity: 0 }, { transform: "translate(" + x * .6 + "px," + y * .6 + "px) scale(1.1)", opacity: 1, offset: .35 }, { transform: "translate(" + x + "px," + (y + 14) + "px) rotate(" + (Math.random() * 160 - 80) + "deg) scale(.5)", opacity: 0 }], { duration: 650 + Math.random() * 350, easing: "cubic-bezier(.2,.7,.4,1)", fill: "both" }).onfinish = function () { d.remove(); };
    })(i);
  }
  // mascota din Blocuri, jeleul din meniul Cuvinte, figurina din antet și cea mare din profil
  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest("#mas, #mJel, #psAv, #modAv"); if (el) poke(el, el.getAttribute("data-fig"));
  });

  window.PFIG = {
    list: FIGS, byId: byId, owned: owned, needText: needText, lockText: lockText, howText: howText, live: live, rareClass: rareClass, glow: glow, poke: poke, selected: selected, svg: svg, applyGame: applyGame,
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
