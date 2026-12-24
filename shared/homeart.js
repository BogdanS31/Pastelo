/* Pastelo – desenele mari de pe pagina principală, câte unul pentru fiecare joc (cardul „Urmează”).
   PART.get(folder) → SVG de 360 × 212. La un joc nou se adaugă o funcție în A. Desenul de la Puzzle e chiar poza zilei (puzzle/desene.js, încărcat după restul paginii). */
(function () {
  function n(v) { return Math.round(v * 10) / 10; }
  function dk(c, f) { return "#" + [1, 3, 5].map(function (i) { return ("0" + Math.round(parseInt(c.slice(i, i + 2), 16) * (f || .86)).toString(16)).slice(-2); }).join(""); }
  function box(x, y, s, c, r) { r = r || s * .24; return '<rect x="' + n(x) + '" y="' + n(y + s * .07) + '" width="' + s + '" height="' + s + '" rx="' + n(r) + '" fill="' + dk(c) + '"/><rect x="' + n(x) + '" y="' + n(y) + '" width="' + s + '" height="' + s + '" rx="' + n(r) + '" fill="' + c + '"/><rect x="' + n(x + s * .14) + '" y="' + n(y + s * .12) + '" width="' + n(s * .5) + '" height="' + n(s * .13) + '" rx="' + n(s * .065) + '" fill="#fff" opacity=".45"/>'; }
  function txt(x, y, s, t, c) { return '<text x="' + n(x) + '" y="' + n(y) + '" font-family="Nunito,sans-serif" font-weight="900" font-size="' + s + '" text-anchor="middle" fill="' + (c || "#3d3550") + '">' + t + "</text>"; }
  function face(x, y, s, happy) { return '<g fill="none" stroke="#4a4458" stroke-linecap="round">' + (happy ? '<path d="M' + n(x - s * .6) + " " + n(y) + "q" + n(s * .19) + " " + n(-s * .32) + " " + n(s * .38) + " 0M" + n(x + s * .22) + " " + n(y) + "q" + n(s * .19) + " " + n(-s * .32) + " " + n(s * .38) + ' 0" stroke-width="' + n(s * .14) + '"/>' : '<path d="M' + n(x - s * .42) + " " + n(y - s * .05) + "v" + n(s * .1) + "M" + n(x + s * .42) + " " + n(y - s * .05) + "v" + n(s * .1) + '" stroke-width="' + n(s * .24) + '"/>') + '<path d="M' + n(x - s * .2) + " " + n(y + s * .24) + "q" + n(s * .2) + " " + n(s * .24) + " " + n(s * .4) + ' 0" stroke-width="' + n(s * .13) + '"/></g>'; }
  function dots(c, k) { var o = "", i; for (i = 0; i < (k || 14); i++) o += '<circle cx="' + (i * 97 % 360) + '" cy="' + (i * 61 % 212) + '" r="' + (2 + i % 4) + '" fill="' + c + '" opacity=".5"/>'; return o; }
  function wrap(bg, b, l) { return '<svg viewBox="0 0 360 212" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="360" height="212" fill="' + bg + '"/>' + b + "</svg>"; }
  var A = {
    blocuri: function () {
      var S = 40, C = { a: "#7ec8e3", b: "#9de5c8", c: "#c3d9ff", d: "#5fa8d3", e: "#a6a1e8", f: "#e0f0a8", g: "#ffc9d6", h: "#ffe08a" }, o = "";
      ["g........", "gg.....bb", "eeaa..fbd", "ehhaccffd"].forEach(function (l, r) { l.split("").forEach(function (k, c) { if (C[k]) o += box(c * S + 1, 58 + r * S, 38, C[k]); }); });
      o += '<g fill="none" stroke="#5f8fc9" stroke-width="2.4" stroke-dasharray="6 5" opacity=".65"><rect x="163" y="140" width="34" height="34" rx="9"/><rect x="203" y="140" width="34" height="34" rx="9"/></g>';
      return wrap("#dcebff", dots("#fff", 16) + '<path d="M170 14v22M190 6v26M230 14v22" stroke="#a6c3ee" stroke-width="5" stroke-linecap="round" opacity=".7"/>' + o + '<g transform="translate(0 -4)">' + box(161, 44, 38, C.e) + box(201, 44, 38, C.e) + face(200, 60, 26, true) + "</g>");
    },
    cuvinte: function () {
      var G = "#9de5c8", Y = "#ffe28a", N = "#e3dcef", W = "#fff", o = "", R = [["FLOARE", [N, Y, N, Y, N, Y]], ["PRATII", [G, N, Y, G, N, N]], ["PASTEL", [G, G, G, G, G, G]]];
      R.forEach(function (q, r) { q[0].split("").forEach(function (l, c) { var x = 45 + c * 46, y = 49 + r * 51 - (r === 2 ? [0, 2, 4, 4, 2, 0][c] : 0); o += box(x, y, 42, q[1][c], 11).replace(/<rect[^>]*opacity=".45"\/>/, "") + txt(x + 21, y + 30, 25, l); }); });
      return wrap("#f1e9ff", dots("#fff", 16) + o + '<path d="M318 20q2 9 11 11-9 2-11 11-2-9-11-11 9-2 11-11zM26 150q1.500 7 8.500 8.500-7 1.500-8.500 8.500-1.500-7-8.500-8.500 7-1.500 8.500-8.500z" fill="#ffc94d"/>');
    },
    nuante: function () {
      function mix(a, b, t) { return a.map(function (v, i) { return v + (b[i] - v) * t; }); } var a = [255, 209, 170], b = [246, 158, 199], c = [170, 226, 205], d = [142, 164, 238], o = "", S = 44, sw = { "2,3": [6, 1], "6,1": [2, 3] };
      for (var y = 0; y < 5; y++) for (var x = 0; x < 9; x++) { var q = sw[x + "," + y] || [x, y], v = mix(mix(a, b, q[0] / 8), mix(c, d, q[0] / 8), q[1] / 4), k = "#" + v.map(function (z) { return ("0" + Math.round(z).toString(16)).slice(-2); }).join(""), up = sw[x + "," + y]; if (!up) o += '<rect x="' + (x * S - 17) + '" y="' + (y * S - 3) + '" width="41" height="41" rx="10" fill="' + k + '"/>'; else o += '<rect x="' + (x * S - 17) + '" y="' + (y * S - 3) + '" width="41" height="41" rx="10" fill="#fff" opacity=".55"/>', sw[x + "," + y].k = k; }
      return wrap("#fdeef3", o + '<g transform="rotate(-7 91 149)"><rect x="68" y="132" width="50" height="50" rx="13" fill="#4a4458" opacity=".18"/><rect x="66" y="124" width="50" height="50" rx="13" fill="' + sw["2,3"].k + '" stroke="#fff" stroke-width="4"/>' + face(91, 146, 22) + '</g><g transform="rotate(6 267 61)"><rect x="245" y="44" width="50" height="50" rx="13" fill="#4a4458" opacity=".18"/><rect x="242" y="36" width="50" height="50" rx="13" fill="' + sw["6,1"].k + '" stroke="#fff" stroke-width="4"/>' + face(267, 58, 22, true) + '</g><path d="M130 134q62 -8 102 -52" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 11"/>');
    },
    suma10: function () {
      var S = 44, V = ["6 2 5 9 1 4 8 3 7", "1 8 3 6 7 2 5 9 4", "9 4 7 1 5 8 3 6 2", "2 5 6 8 3 9 1 7 4", "7 3 1 4 6 5 2 8 9"], H = { "3,1": 1, "5,3": 1, "4,2": 2 }, K = { 1: "#c3d9ff", 2: "#c9f0dd", 3: "#ffdcc6", 4: "#dcd8fa", 5: "#fff0bd" }, o = "";
      V.forEach(function (l, y) { l.split(" ").forEach(function (v, x) { if (x === 5 && y === 3) v = "4"; var X = x * S - 17, Y = y * S - 3, h = H[x + "," + y]; if (h === 2) { o += '<rect x="' + X + '" y="' + Y + '" width="41" height="41" rx="11" fill="#fff" opacity=".4"/>' + txt(X + 20.5, Y + 29, 23, v, "#c9bfae"); return; } o += '<rect x="' + X + '" y="' + (Y + 3) + '" width="41" height="41" rx="11" fill="#4a4458" opacity=".07"/><rect x="' + X + '" y="' + Y + '" width="41" height="41" rx="11" fill="' + (h ? "#9de5c8" : "#fff") + '"' + (h ? ' stroke="#57b98a" stroke-width="3"' : "") + "/>" + txt(X + 20.5, Y + 29, 23, v); }); });
      return wrap("#ffe9d9", o + '<path d="M150 77L203 129" stroke="#57b98a" stroke-width="6" stroke-linecap="round"/><g transform="translate(262 62)"><circle r="33" cy="4" fill="#4a4458" opacity=".14"/><circle r="33" fill="#57b98a" stroke="#fff" stroke-width="5"/>' + txt(0, 11, 30, "10", "#fff") + "</g>");
    },
    puzzle: function () { return wrap("#ffe3ea", dots("#fff", 20)); },
    full: function () {
      var c = ["#f7a8bd", "#ffd98a", "#9ddfb8", "#9cc6f5", "#bdb3f2", "#ffc199"], o = "", i, X, Y; for (i = 0; i < 34; i++) X = i * 151 % 349, Y = (i * i * 29 + i * 71) % 203, o += '<rect x="' + X + '" y="' + Y + '" width="' + (7 + i % 5 * 2) + '" height="' + (7 + i % 5 * 2) + '" rx="3" fill="' + c[i % 6] + '" transform="rotate(' + i * 37 % 90 + " " + X + " " + Y + ')" opacity=".85"/>';
      return wrap("#fff1cf", o + '<circle cx="180" cy="106" r="82" fill="#fff" opacity=".75"/><path d="M142 52h76v36a38 38 0 0 1-76 0z" fill="#ffc94d"/><path d="M142 62h-22c0 24 9 36 26 38M218 62h22c0 24-9 36-26 38" fill="none" stroke="#f0b13a" stroke-width="9" stroke-linecap="round"/><path d="M180 124v20M152 162h56l-7-16h-42z" fill="#f0b13a" stroke="#f0b13a" stroke-width="7" stroke-linejoin="round"/><path d="M154 60v26" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>' + face(180, 82, 34, true));
    }
  };
  window.PART = { get: function (k) { return A[k] ? A[k]() : wrap("#eee8fb", dots("#fff", 20)); } };
})();
