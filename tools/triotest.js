// node tools/triotest.js – verifică regulile jocului Trio și joacă singur, ca să vedem cât de grele sunt nivelurile.
require("../trio/motor.js"); var P = globalThis.TRM, bad = 0; function ok(c, m) { if (!c) { bad++; if (bad < 20) console.log("GREȘIT:", m); } }
function rnd(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
function B(rows) { return rows.join("").split("").map(Number); }
var g = B(["11213456", "34561234", "56123456", "12345612", "34561234", "56123456", "12345612", "34561234"]); ok(P.can(g, 2, 3), "mutare simplă"); var h = P.swapped(g, 2, 3), r = P.first(h, 2, 3); ok(r.n === 3 && r.pts === 60 && r.by[1] === 3, "trei = 60");
h = g.slice(); h[0] = 1; h[1] = 1; h[2] = 1; h[3] = 1; r = P.wave(h, [2], 1); ok(r.mk.length === 1 && r.mk[0].v === 9 && r.mk[0].i === 2 && h[2] === 9, "patru = săgeată pe rând");
h = g.slice(); [0, 1, 2, 3, 4].forEach(function (i) { h[i] = 2; }); r = P.wave(h, [2], 2); ok(r.mk[0].v === P.RB && r.pts === 400, "cinci = curcubeu, lanț 2");
h = g.slice(); [0, 1, 2, 8, 16].forEach(function (i) { h[i] = 3; }); r = P.wave(h, [0], 1); ok(r.mk[0].v === 27 && r.mk[0].i === 0, "colț = cruce");
h = g.slice(); h[9] = 4 + 8; h[10] = 5 + 16; r = P.first(h, 9, 10); ok(r.n === 15, "săgeată + săgeată = rând și coloană: " + r.n);
h = g.slice(); h[27] = P.RB; h[28] = 2; var c2 = h.filter(function (v) { return v === 2; }).length; r = P.first(h, 27, 28); ok(r.n === c2 + 1 && r.by[2] === c2, "curcubeu = toate de o culoare");
h = g.slice(); h[27] = P.RB; h[28] = P.RB; r = P.first(h, 27, 28); ok(r.n === 64, "două curcubee = toată tabla " + r.n);
h = g.slice(); h[0] = h[1] = h[8] = 6; h[9] = 5; h[10] = 6; ok(P.can(h, 9, 10), "mutare care face pătrat"); h = P.swapped(h, 9, 10); r = P.first(h, 10, 9); ok(r.mk.some(function (m) { return m.v === 14 && m.i === 9; }), "pătrat la o mutare orizontală = săgeată pe rând");
h = g.slice(); h[0] = h[1] = h[8] = h[9] = 4; r = P.wave(h, [], 1); ok(r.n === 4 && r.mk.length === 1 && r.mk[0].i === 8, "pătrat căzut singur = săgeată");
h = g.slice(); h[58] = 4 + 16; ok(P.can(h, 58, 50) && P.can(h, 58, 59) && P.can(h, 58, 57), "piesa specială se mută în orice direcție"); r = P.first(P.swapped(h, 58, 59), 58, 59); ok([3, 11, 19, 27, 35, 43, 51, 59].every(function (i) { return i in r.all; }), "săgeata pornește din locul în care a ajuns");
h = g.slice(); h[58] = 4 + 16; r = P.tap(h, 58); ok(r.n === 8 && r.pts === 160, "atinsă de două ori"); ok(P.tap(g.slice(), 3) === null, "piesa simplă nu pornește");
for (var i = 0; i < 400; i++) { var a = P.start("t" + i, 5 + i % 2); ok(!P.groups(a).length && P.moves(a).length >= 3, "tabla de început"); }
// jucătorul automat: skill = cât de des vede cea mai bună mutare
function need(S) { return S.goals.map(function (x, i) { return Math.max(0, x.n - S.pr[i]); }); }
function count(S, r) { S.goals.forEach(function (x, i) { if (x.t === "c") S.pr[i] += r.by[x.k]; else if (x.t === "s") S.pr[i] += r.mk.length; else S.li.forEach(function (c, j) { if (c >= 0 && c in r.all) { S.li[j] = -1; S.pr[i]++; } }); }); S.b += r.n; S.pts += r.pts; }
function play(L, seed, skill, q, free) {
  var S = { seed: seed, K: L.K, cn: [0, 0, 0, 0, 0, 0, 0, 0], g: P.start(seed, L.K), goals: L.goals, pr: L.goals.map(function () { return 0; }), li: (L.li || []).slice(), mv: L.mv, pts: 0, b: 0, ch: 0, n: 0, bon: {} };
  while (S.mv > 0 && S.n < 900) {
    var m = P.moves(S.g); if (!m.length) { S.g = P.shuffle(S.g, seed + S.n) || P.start(seed + S.n, S.K); continue; } var nd = need(S), b = null;
    m.forEach(function (x) { if (q() > skill) return; var h = P.swapped(S.g, x[0], x[1]), r = P.first(h, x[0], x[1]), v = r.n * .6 + r.mk.reduce(function (a, k) { return a + (k.v === P.RB ? 9 : 4); }, 0) + Math.floor(x[1] / 8) * .15; S.goals.forEach(function (y, i) { if (nd[i]) v += y.t === "c" ? Math.min(nd[i], r.by[y.k]) * 2 : y.t === "s" ? r.mk.length * 6 : S.li.filter(function (c) { return c in r.all; }).length * 2; }); if (!b || v > b.v) b = { v: v, m: x }; });
    var y = b ? b.m : m[Math.floor(q() * m.length)]; S.g = P.swapped(S.g, y[0], y[1]); var r = P.first(S.g, y[0], y[1]), ch = 1; S.mv--; S.n++; while (r) { count(S, r); if (free) S.mv += P.gain(r); P.drop(S.g, S); ok(S.g.every(function (v) { return v > 0; }), "tablă plină"); ch++; r = P.wave(S.g, [], ch); } S.ch = Math.max(S.ch, ch - 1); S.goals.forEach(function (x, i) { if (!S.bon[i] && S.pr[i] >= x.n) { S.bon[i] = 1; S.pts += L.day ? P.BONUS : 0; } });
    if (L.lv && !need(S).some(Boolean)) { S.win = true; S.pts += S.mv * 100; break; }
  } return S;
}
function pc(a, p) { a = a.slice().sort(function (x, y) { return x - y; }); return a[Math.min(a.length - 1, Math.floor(a.length * p))]; }
[.08, .25, 1].forEach(function (sk) {
  var ST = [], A = [], F = [], C = [], q = rnd(7), k; for (k = 0; k < 60; k++) { var L = P.day("2027-01-" + k); L.day = true; var s = play(L, "zi" + k, sk, q); A.push(s.pts); C.push(s.ch); } console.log("iscusință", sk, "| zi: puncte 10/50/90%:", pc(A, .1), pc(A, .5), pc(A, .9), "max", pc(A, 1), "lanț max", pc(C, 1));
  for (k = 0; k < 30; k++) F.push(play({ K: 6, goals: [], mv: P.FREE }, "f" + k, sk, q, true).n); console.log("   liber: mutări 10/50/90%:", pc(F, .1), pc(F, .5), pc(F, .9));
  console.log("   niveluri (câștigate din 20):", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 18, 20, 21, 24, 26, 30, 36, 40, 45, 50, 60].map(function (lv) { var w = 0, L = P.level(lv); L.lv = lv; for (var z = 0; z < 20; z++) { var s = play(L, "n" + lv + "." + z, sk, q); if (s.win) { w++; ST.push(s.pts / L.mv); } } return lv + ":" + w; }).join(" ")); console.log("   puncte pe mutare la câștig 10/50/90%:", Math.round(pc(ST, .1)), Math.round(pc(ST, .5)), Math.round(pc(ST, .9)));
});
console.log([1, 2, 3, 4, 8, 14, 20, 40].map(function (l) { var L = P.level(l); return l + " " + L.mv + "m " + L.goals.map(function (x) { return x.t + (x.k || "") + "×" + x.n; }).join("+"); }).join(" | "));
console.log(bad ? bad + " greșeli" : "regulile sunt corecte");
