/* Pastelo – Pe fir: regulile, fără nimic pe ecran. PFM.start(limba) se cheamă după ce s-a încărcat liste/<limba>.js. */
(function (r) {
  var H = {}, ord = [], G = Math.PI / 180;
  function start(pv, loc) { HARTA.t.forEach(function (t) { if (t[0] === "AQ") return; H[t[0]] = { c: t[0], n: pv.n[t[0]], a: (pv.a || {})[t[0]] || "", lo: t[2], la: t[3], v: t[6] ? t[6].split(" ") : [] }; ord.push(t[0]); }); M.loc = loc; }
  function rng(s) { var h = 2166136261, i; for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } var a = h >>> 0; return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function amesteca(a, f) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor((f || Math.random)() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  var TR = [1, 1, 2, 2, 3];   // un drum: două ușoare, două medii, una grea
  function dupaGreu(g) { return PFT.filter(function (t) { return t[1] === g; }).map(function (t) { return t[0]; }); }
  function drum(vazute) { var o = []; TR.forEach(function (g) { var l = amesteca(dupaGreu(g).filter(function (c) { return o.indexOf(c) < 0; })); l.sort(function (a, b) { return vazute.indexOf(a) - vazute.indexOf(b); }); o.push(l[0]); }); return o; }
  // provocarea zilei: fiecare grup de țări e amestecat o dată și luat pe rând (10, 15 și 11 zile), deci aceeași țară nu revine mai devreme de zece zile, iar cele cinci împreună abia după 330. Depinde numai de dată.
  // Lista e înghețată la primele ZN țări: cele adăugate mai târziu nu schimbă zilele trecute.
  var ZN = 63;
  function zi(d) { var p = d.split("-"), n = Math.round(Date.UTC(+p[0], p[1] - 1, +p[2]) / 864e5) - 20800, T = PFT.slice(0, ZN), o = []; [1, 2, 3].forEach(function (g) { var l = T.filter(function (t) { return t[1] === g; }).map(function (t) { return t[0]; }), k = g < 3 ? 2 : 1, tur = Math.floor(l.length / k), q = ((n % tur) + tur) % tur, a = amesteca(l, rng("pefir-" + g)); for (var i = 0; i < k; i++) o.push(a[q * k + i]); }); return o; }
  function puncte(platite, gresit) { return Math.max(10, 100 - platite * 20 - gresit * 10); }
  // drumul cel mai scurt pe glob: direcția de plecare (0 = nord, spre est), lungimea în radiani și a câta parte din cele opt direcții
  function spre(a, b) { var f = H[a].la * G, h = H[b].la * G, d = (H[b].lo - H[a].lo) * G, g = Math.atan2(Math.sin(d) * Math.cos(h), Math.cos(f) * Math.sin(h) - Math.sin(f) * Math.cos(h) * Math.cos(d)); return { g: g, d: Math.acos(Math.max(-1, Math.min(1, Math.sin(f) * Math.sin(h) + Math.cos(f) * Math.cos(h) * Math.cos(d)))), k: (Math.round(g / (Math.PI / 4)) + 8) % 8 }; }
  function vecini(a, b) { return H[a].v.indexOf(b) >= 0 || H[b].v.indexOf(a) >= 0; }
  function curat(s) { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss").replace(/[^a-z\u0400-\u04ff ]/g, " ").trim(); }
  function cauta(q) { q = curat(q); var a = [], b = []; ord.forEach(function (c) { var n = curat(H[c].n + (q ? " " + H[c].a : "")); if (!q || n.indexOf(q) === 0) a.push(c); else if ((" " + n).indexOf(" " + q) >= 0) b.push(c); }); var f = function (x, y) { return H[x].n.localeCompare(H[y].n, M.loc); }; return a.sort(f).concat(b.sort(f)); }
  // firul timpului: 11 evenimente (primul e deja pus), întâi departe unul de altul, apoi tot mai aproape
  function sir(vazute) { var l = amesteca(PFA.map(function (_, i) { return i; })), o = []; l.sort(function (a, b) { return vazute.indexOf(a) - vazute.indexOf(b); }); [12, 12, 9, 7, 5, 4, 3, 2, 1, 1, 1].forEach(function (m) { for (var k = m; k >= 1; k--) { var g = l.find(function (i) { return o.indexOf(i) < 0 && o.every(function (j) { return Math.abs(i - j) >= k; }); }); if (g != null) { o.push(g); return; } } }); return o; }
  function loc(asezate, i) { var k = 0; asezate.forEach(function (j) { if (PFA[j] < PFA[i]) k++; }); return k; }
  var M = r.PFM = { API: 1, H: H, ord: ord, start: start, drum: drum, zi: zi, puncte: puncte, spre: spre, vecini: vecini, cauta: cauta, sir: sir, locul: loc, loc: "ro" };
})(typeof window !== "undefined" ? window : global);
