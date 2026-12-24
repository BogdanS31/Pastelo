// verificare: node tools/suma10test.js  — fiecare tablă se golește cu soluția ei; cât de greu e la întâmplare; cât durează rezolvatorul
var S = require("../suma10/motor.js");
function chk(b) { var g = b.g.slice(); b.sol.forEach(function (p) { var s = p.reduce(function (a, i) { if (!g[i]) throw "gol"; return a + g[i]; }, 0); if (s !== 10) throw "suma " + s; for (var j = 1; j < p.length; j++) if (S.nb(p[j - 1], b.W, b.H).indexOf(p[j]) < 0) throw "vecini"; g = S.take(g, b.W, b.H, p); }); if (g.some(Boolean)) throw "rest"; if (b.g.some(function (v) { return v < 1 || v > 9; })) throw "cifra"; }
function sim(name, mk, N) {
  var clr = 0, runs = 0, tm = [], st = { true: 0, false: 0, null: 0 }, mxt = 0, gr = 0, rest = 0, T0 = Date.now();
  for (var i = 0; i < N; i++) {
    var t = Date.now(), b = mk(i); mxt = Math.max(mxt, Date.now() - t); chk(b); gr += S.groups(b.g, b.W, b.H).length;
    for (var k = 0; k < 40; k++) { var g = b.g; for (;;) { var G = S.groups(g, b.W, b.H); if (!G.length) break; g = S.take(g, b.W, b.H, G[Math.floor(Math.random() * G.length)]); } runs++; var l = g.filter(Boolean).length; rest += l; if (!l) clr++; }
    if (i < 25) { var g2 = b.g; for (var q = 0; q < 3; q++) { var G2 = S.groups(g2, b.W, b.H); if (G2.length) g2 = S.take(g2, b.W, b.H, G2[Math.floor(Math.random() * G2.length)]); } var a = Date.now(), r = S.solve(b.g, b.W, b.H, 1500); tm.push(Date.now() - a); if (r.ok !== true) st.X = (st.X || 0) + 1; r = S.solve(g2, b.W, b.H, 1500); st[r.ok]++; }
  }
  console.log(name, "ok", N, "| la întâmplare golește", (100 * clr / runs).toFixed(1) + "%", "rămân", (rest / runs).toFixed(1), "| grupuri", (gr / N).toFixed(0), "| gen max", mxt, "ms | rezolvator max", Math.max.apply(null, tm), "ms, după 3 mutări oarecare:", JSON.stringify(st));
}
["Ușor", "Mediu", "Greu"].forEach(function (n, l) { sim(n, function (i) { return S.free(i * 7919 + 11, l); }, 150); });
for (var w = 1; w <= 7; w++) (function (w) { sim("Zi " + w % 7, function (i) { var d = new Date(2026, 11, 24 + i); while (d.getDay() !== w % 7) d.setDate(d.getDate() + 1); d.setDate(d.getDate() + i * 7); return S.day(d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0")); }, 60); })(w);
