/* Pastelo – Schițe (nonogram): motorul: numerele de pe margini, rezolvarea fără ghicit, indicii cu explicație.
   Căsuțe: 0 = neatinsă, 1 = plină, 2 = goală (X). Liniile: 0…n-1 rânduri, n…2n-1 coloane. */
(function (root) {
  "use strict";
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 1540483477); return (h ^ h >>> 15) >>> 0; }
  function rng(a) { return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function mix(a, R) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var L = {};
  function lines(n) { if (L[n]) return L[n]; var o = [], i, j, a; for (i = 0; i < n; i++) { a = []; for (j = 0; j < n; j++) a.push(i * n + j); o.push(a); } for (i = 0; i < n; i++) { a = []; for (j = 0; j < n; j++) a.push(j * n + i); o.push(a); } return L[n] = o; }
  function runs(a) { var o = [], k = 0; for (var i = 0; i < a.length; i++) if (a[i] === 1) k++; else if (k) { o.push(k); k = 0; } if (k) o.push(k); return o; }
  function clues(s, n) { return lines(n).map(function (l) { return runs(l.map(function (i) { return s[i]; })); }); }

  // tot ce se știe sigur pe o linie: întoarce linia completată sau null, dacă nu se poate așa
  function line(c, k) {
    var n = k.length, m = c.length, f = [], b = [], i, j, s, e, can1 = [], can0 = [], x2 = [0];
    for (i = 0; i < n; i++) { x2.push(x2[i] + (k[i] === 2 ? 1 : 0)); can1.push(0); can0.push(0); }
    function lib(s, e) { return x2[e] === x2[s] && (s === 0 || k[s - 1] !== 1) && (e === n || k[e] !== 1); }
    for (j = 0; j <= m; j++) { f.push([]); for (i = 0; i <= n; i++) f[j].push(i === 0 ? j === 0 : (k[i - 1] !== 1 && f[j][i - 1]) || (j > 0 && i >= c[j - 1] && lib(i - c[j - 1], i) && (i === c[j - 1] ? j === 1 : f[j - 1][i - c[j - 1] - 1]))); }
    for (j = m; j >= 0; j--) { b[j] = []; for (i = n; i >= 0; i--) b[j][i] = i === n ? j === m : (k[i] !== 1 && b[j][i + 1]) || (j < m && i + c[j] <= n && lib(i, i + c[j]) && (i + c[j] === n ? j === m - 1 : b[j + 1][i + c[j] + 1])); }
    if (!f[m][n]) return null;
    for (i = 0; i < n; i++) if (k[i] !== 1) for (j = 0; j <= m; j++) if (f[j][i] && b[j][i + 1]) { can0[i] = 1; break; }
    for (j = 0; j < m; j++) for (s = 0; s + c[j] <= n; s++) { e = s + c[j]; if (lib(s, e) && (s === 0 ? j === 0 : f[j][s - 1]) && (e === n ? j === m - 1 : b[j + 1][e + 1])) for (i = s; i < e; i++) can1[i] = 1; }
    return k.map(function (v, i) { return v || (can1[i] && !can0[i] ? 1 : can0[i] && !can1[i] ? 2 : 0); });
  }

  // rezolvă doar din linii; „ture” = de câte ori trebuie luată tabla la rând
  function solve(cl, n) {
    var v = [], ls = lines(n), i, sch = true, ture = 0; for (i = 0; i < n * n; i++) v.push(0);
    while (sch) { sch = false; ture++; for (var u = 0; u < 2 * n; u++) { var a = ls[u].map(function (i) { return v[i]; }); if (a.indexOf(0) < 0) continue; var r = line(cl[u], a); if (!r) return null; for (i = 0; i < n; i++) if (r[i] !== a[i]) { v[ls[u][i]] = r[i]; sch = true; } } }
    return { v: v, gata: v.indexOf(0) < 0, ture: ture };
  }

  // cel mai simplu pas de făcut acum: { u: linia, t: felul explicației, pl: [căsuțe pline noi], go: [căsuțe goale noi] }
  function hint(v, cl, n) {
    var ls = lines(n), best = null;
    for (var u = 0; u < 2 * n; u++) {
      var l = ls[u], a = l.map(function (i) { return v[i]; }), c = cl[u]; if (a.indexOf(0) < 0) continue; var r = line(c, a); if (!r) continue;
      var pl = [], go = []; r.forEach(function (x, i) { if (!a[i] && x === 1) pl.push(l[i]); if (!a[i] && x === 2) go.push(l[i]); }); if (!pl.length && !go.length) continue;
      var S = c.reduce(function (p, q) { return p + q; }, 0), nevoie = S + Math.max(0, c.length - 1), pus = a.filter(function (x) { return x === 1; }).length, x = a.filter(function (x) { return x === 2; }).length, t, s;
      if (!c.length) { t = "zero"; s = 200; } else if (pus === S) { t = "rest"; s = 180; } else if (!pus && !x && nevoie === n) { t = "exact"; s = 170; } else if (n - x === S) { t = "tot"; s = 165; } else if (!pus && !x) { t = c.length === 1 ? "mijloc" : "mijlocuri"; s = c.length === 1 ? 150 : 120; }
      else { t = pl.length ? "leg" : "loc"; s = 100 - c.length * 8; }
      s += Math.min(12, pl.length * 3 + go.length) + (pl.length ? 10 : 0); if (!best || s > best.s) best = { u: u, t: t, pl: pl, go: go, s: s, c: c, nevoie: nevoie };
    }
    return best;
  }

  // ce numere de pe margine sunt deja așezate (le stingem): din capete, cât timp linia e sigură
  function done(c, a) {
    var o = c.map(function () { return false; }), n = a.length, r = runs(a), i, j, k; if (r.length === c.length && r.every(function (x, i) { return x === c[i]; })) return c.map(function () { return true; });
    for (i = 0, j = 0; i < n && j < c.length;) { if (a[i] === 2) { i++; continue; } if (a[i] !== 1) break; for (k = 0; i + k < n && a[i + k] === 1; k++); if (k !== c[j] || (i + k < n && a[i + k] !== 2)) break; o[j++] = true; i += k; }
    for (i = n - 1, j = c.length - 1; i >= 0 && j >= 0;) { if (a[i] === 2) { i--; continue; } if (a[i] !== 1) break; for (k = 0; i - k >= 0 && a[i - k] === 1; k++); if (k !== c[j] || (i - k >= 0 && a[i - k] !== 2)) break; o[j--] = true; i -= k; }
    return o;
  }
  root.PAT = { API: 1, hash: hash, rng: rng, mix: mix, lines: lines, runs: runs, clues: clues, line: line, solve: solve, hint: hint, done: done };
})(typeof window !== "undefined" ? window : global);
if (typeof module !== "undefined") module.exports = global.PAT;
