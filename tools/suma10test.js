// verificare: node tools/suma10test.js — fiecare tablă se golește cu soluția ei; cât de greu e la întâmplare, cu „+” de cel mult 5 ori; cât durează căutarea
var S = require("../suma10/motor.js");
function sim(name, mk, N) {
  var z = 0, w = 0, ad = 0, runs = 0, pr = 0, gen = 0, mx = 0, sv = 0, sm = 0, sn = 0;
  for (var i = 0; i < N; i++) {
    var t = Date.now(), b = mk(i); gen = Math.max(gen, Date.now() - t); var val = [0].concat(b.g), c0 = b.g.map(function (_, i) { return i + 1; });
    if (b.g.some(function (v) { return !(v >= 1 && v <= 9); })) throw "cifra"; var f = S.follow(c0, {}, val, b.sol); if (!f || f.length !== b.g.length / 2) throw "soluție";
    if (b.sol.some(function (p) { return !S.ok(val[p[0]], val[p[1]]); })) throw "pereche";
    pr += S.pairs(c0, {}, val).length;
    for (var k = 0; k < 30; k++) { var c = c0, v = val.slice(), d = {}, a = 0; for (;;) { if (!c.length) break; var P = S.pairs(c, d, v); if (!P.length) { if (a >= S.MAX) break; a++; var al = c.filter(function (x) { return !d[x]; }); c = c.slice(); al.forEach(function (x) { v.push(v[x]); c.push(v.length - 1); }); mx = Math.max(mx, c.length); continue; } var q = P[Math.floor(Math.random() * P.length)]; d[c[q[0]]] = d[c[q[1]]] = true; c = S.clean(c, d); } runs++; if (!c.length) { w++; ad += a; if (!a) z++; } }
    if (i < 30) { var d2 = {}, c2 = c0; for (var m = 0; m < 5; m++) { var P2 = S.pairs(c2, d2, val), q2 = P2[Math.floor(Math.random() * P2.length)]; if (!q2) break; d2[c2[q2[0]]] = d2[c2[q2[1]]] = true; c2 = S.clean(c2, d2); } t = Date.now(); if (S.solve(c2, d2, val, 400, i)) sv++; sm += Date.now() - t; sn++; }
  }
  console.log(name, "ok", N, "| perechi la început", (pr / N).toFixed(1), "| la întâmplare: fără + " + (100 * z / runs).toFixed(1) + "%, cu + " + (100 * w / runs).toFixed(0) + "% (în medie " + (ad / Math.max(1, w)).toFixed(1) + " +)", "| cel mai lung", mx, "| gen max", gen, "ms | după 5 mutări oarecare găsește drum", sv + "/" + sn, "în", (sm / sn).toFixed(0), "ms");
}
["Ușor", "Mediu", "Greu"].forEach(function (n, l) { sim(n, function (i) { return S.free(i * 7919 + 11, l); }, 150); });
for (var w = 1; w <= 7; w++) (function (w) { sim("Zi " + w % 7, function (i) { var d = new Date(2026, 11, 24); while (d.getDay() !== w % 7) d.setDate(d.getDate() + 1); d.setDate(d.getDate() + i * 7); return S.day(d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0")); }, 60); })(w);
