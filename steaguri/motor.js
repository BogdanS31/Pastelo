/* Pastelo – Steaguri: ce steaguri se dau, fără nimic pe ecran. Regulile globului (puncte, direcții, vecini, căutare) sunt în ../pefir/motor.js. */
(function (r) {
  // steaguri aproape la fel: dacă atingi țara geamănă, nu e greșeală, iar la Rapid nu apar împreună
  var GEMENE = { RO: "TD", TD: "RO", ID: "MC", MC: "ID", NL: "LU", LU: "NL" }, ZONE = ["EU", "CZ", "AS", "OC", "AF", "NA", "CA", "SA", "ME"];
  function rng(s) { var h = 2166136261, i; for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } var a = h >>> 0; return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function amesteca(a, f) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor((f || Math.random)() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function grup(g, l) { return l.filter(function (t) { return t[1] === g; }).map(function (t) { return t[0]; }); }
  // un joc: două steaguri cunoscute, două mai puțin, unul greu; întâi cele nevăzute de mult
  function joc(vazute) { var o = []; [1, 1, 2, 2, 3].forEach(function (g) { var l = amesteca(grup(g, STEAGURI)).filter(function (c) { return o.indexOf(c) < 0; }); l.sort(function (a, b) { return vazute.indexOf(a) - vazute.indexOf(b); }); o.push(l[0]); }); return o; }
  // provocarea zilei depinde numai de dată. Folosește doar primele ZN steaguri: cele noi se adaugă la sfârșitul listei, iar greutatea celor vechi nu se schimbă
  var ZN = 163;
  function zi(d) { var p = d.split("-"), n = Math.round(Date.UTC(+p[0], p[1] - 1, +p[2]) / 864e5) - 20800, T = STEAGURI.slice(0, ZN), o = []; [1, 2, 3].forEach(function (g) { var l = grup(g, T), k = g < 3 ? 2 : 1, tur = Math.floor(l.length / k), q = ((n % tur) + tur) % tur, a = amesteca(l, rng("steaguri-" + g)); for (var i = 0; i < k; i++) o.push(a[q * k + i]); }); return o; }
  // rapid: opt cunoscute, apoi tot mai grele
  function rapid() { var l = [1, 2, 3].map(function (g) { return amesteca(grup(g, STEAGURI)); }); return l[0].slice(0, 8).concat(amesteca(l[1].concat(l[0].slice(8))), l[2]); }
  // patru variante: țara și trei din aceeași zonă, pe cât se poate la fel de cunoscute
  function variante(c) { var z = STEAGURI.find(function (t) { return t[0] === c; }), l = amesteca(STEAGURI.filter(function (t) { return t[0] !== c && GEMENE[c] !== t[0]; })); l.sort(function (a, b) { return (b[2] === z[2]) - (a[2] === z[2]) || Math.abs(a[1] - z[1]) - Math.abs(b[1] - z[1]); }); return amesteca([c].concat(amesteca(l.slice(0, 8)).slice(0, 3).map(function (t) { return t[0]; }))); }
  // niveluri pe timp: { n câte steaguri, t secunde, w greutățile (1–3) din care se aleg, inv: din nume alegi steagul }. Timpul scade încet de la un nivel la altul
  var NIV = 40;
  function nivel(i) { var d = Math.floor(i / 10), k = i % 10, n = 6 + d * 2 + Math.floor(k / 4), p = [5, 4.2, 3.8, 3.4][d] - k * .09; return { n: n, t: Math.round(n * p), w: [[1], [1, 2], [2], [2, 3]][d], inv: i % 3 === 2 }; }
  function steaguriNivel(i, vazute) { var v = nivel(i), l = amesteca(STEAGURI.filter(function (t) { return v.w.indexOf(t[1]) >= 0; }).map(function (t) { return t[0]; })); l.sort(function (a, b) { return vazute.indexOf(a) - vazute.indexOf(b); }); return amesteca(l.slice(0, v.n)); }
  function stele(ramas, total) { return ramas >= total * .5 ? 3 : ramas >= total * .25 ? 2 : 1; }
  r.SGM = { NIV: NIV, nivel: nivel, steaguriNivel: steaguriNivel, stele: stele,  API: 1, GEMENE: GEMENE, ZONE: ZONE, joc: joc, zi: zi, rapid: rapid, variante: variante };
})(typeof window !== "undefined" ? window : global);
