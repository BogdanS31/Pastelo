/* Pastelo – Picături: regulile jocului (fără desen). window.PCM
   Borcanul: 8 coloane × 14 rânduri la vedere + 2 rânduri ascunse sus (R = 16, rândul 0 e cel mai de sus). g = tablou de R*N, 0 = gol, 1–5 = culoarea, +8 = picătură cu stea (modul Stele).
   Piesele au 2 sau 3 picături. După ce ating ceva, fiecare picătură curge singură până jos; 5 sau mai multe de aceeași culoare, unite, se sparg; 8 sau mai multe stropesc și vecinii.
   Totul e determinist: aceeași cheie (data) = aceleași piese pentru toată lumea. Nume, piese și reguli proprii. Test: node tools/picaturitest.js */
(function (root) {
  var N = 8, M = 14, H = 2, R = M + H, NEED = 5, SPLASH = 8, DAY = 60;
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = hash(seed); return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // ---------- piesele: { n: latura pătratului de rotire, k: [[r, c, culoare], …] } ----------
  function piece(seed, i, K) {
    var q = rng(seed + "#" + i), t = q(), a = 1 + Math.floor(q() * K), b = 1 + (a - 1 + 1 + Math.floor(q() * (K - 1))) % K, m = q();
    if (t < .42) return { n: 2, k: [[0, 0, a], [1, 0, m < .16 ? a : b]] };
    var c = m < .1 ? [a, a, a] : m < .4 ? [a, a, b] : m < .7 ? [a, b, b] : m < .85 || K < 3 ? [a, b, a] : [a, b, 1 + (b + Math.floor(q() * (K - 2))) % K]; if (c[2] === b && m >= .85) c[2] = a;
    return t < .86 ? { n: 2, k: [[0, 0, c[0]], [1, 0, c[1]], [1, 1, c[2]]] } : { n: 3, k: [[0, 1, c[0]], [1, 1, c[1]], [2, 1, c[2]]] };
  }
  function turned(p) { return { n: p.n, k: p.k.map(function (d) { return [d[1], p.n - 1 - d[0], d[2]]; }) }; }

  // ---------- borcanul ----------
  function empty() { var g = []; for (var i = 0; i < R * N; i++) g.push(0); return g; }
  function fits(g, p, r, c) { return p.k.every(function (d) { var y = r + d[0], x = c + d[1]; return x >= 0 && x < N && y < R && (y < 0 || !g[y * N + x]); }); }
  function spawn(p) { var lo = Math.max.apply(0, p.k.map(function (d) { return d[0]; })); return { r: H - lo, c: p.n === 3 ? 2 : 3 }; }   // picătura de jos intră pe primul rând la vedere
  var KICK = [[0, 0], [0, -1], [0, 1], [-1, 0], [0, -2], [0, 2], [-1, -1], [-1, 1], [-2, 0]];
  function rotate(g, p, r, c) { var t = turned(p); for (var i = 0; i < KICK.length; i++) if (fits(g, t, r + KICK[i][0], c + KICK[i][1])) return { p: t, r: r + KICK[i][0], c: c + KICK[i][1] }; return null; }
  function top(g, c) { for (var r = 0; r < R; r++) if (g[r * N + c]) return r; return R; }   // primul rând ocupat pe coloană (borcanul e mereu așezat)
  // unde ajunge fiecare picătură a piesei: pe coloana ei, una peste alta
  function rest(g, p, c) { var h = {}, o = []; p.k.slice().sort(function (a, b) { return b[0] - a[0]; }).forEach(function (d) { var x = c + d[1]; if (h[x] === undefined) h[x] = top(g, x); h[x]--; o.push([h[x], x, d[2]]); }); return o; }
  function settle(g) { var mv = []; for (var c = 0; c < N; c++) { var w = R - 1; for (var r = R - 1; r >= 0; r--) { var v = g[r * N + c]; if (!v) continue; if (w !== r) { g[w * N + c] = v; g[r * N + c] = 0; mv.push([r, w, c]); } w--; } } return mv; }
  function groups(g, min) {
    var seen = {}, o = []; for (var i = 0; i < R * N; i++) { if (!g[i] || seen[i]) continue; var q = [i], k = [], v = g[i] & 7; seen[i] = 1; while (q.length) { var j = q.pop(), x = j % N; k.push(j); [[1, x < N - 1], [-1, x > 0], [N, j + N < R * N], [-N, j >= N]].forEach(function (d) { var y = j + d[0]; if (d[1] && !seen[y] && (g[y] & 7) === v) { seen[y] = 1; q.push(y); } }); } if (k.length >= (min || 1)) o.push(k); }
    return o;
  }
  // sparge grupurile: { gr: [[celule]], sp: [vecini stropiți], n: câte picături, st: câte stele, pts } sau null; ch = al câtelea val din lanț (1, 2, 3…)
  function pop(g, ch) {
    var gr = groups(g, NEED); if (!gr.length) return null; var all = {}, sp = [], pts = 0, st = 0;
    gr.forEach(function (k) { pts += 10 * k.length + 10 * (k.length - NEED); k.forEach(function (i) { all[i] = 1; }); });
    gr.forEach(function (k) { if (k.length < SPLASH) return; k.forEach(function (i) { var x = i % N; [[1, x < N - 1], [-1, x > 0], [N, i + N < R * N], [-N, i >= N]].forEach(function (d) { var y = i + d[0]; if (d[1] && g[y] && !all[y]) { all[y] = 1; sp.push(y); pts += 5; } }); }); });
    var cells = Object.keys(all), col = {}; cells.forEach(function (i) { if (g[i] & 8) st++; col[i] = g[i]; g[i] = 0; });
    return { gr: gr, sp: sp, col: col, n: cells.length, st: st, pts: pts * ch };
  }
  function over(g) { for (var i = 0; i < H * N; i++) if (g[i]) return true; return false; }
  function clean(g) { return !g.some(function (v) { return v; }); }
  function stars(g) { return g.filter(function (v) { return v & 8; }).length; }
  // a doua șansă: rămâne doar partea de jos a borcanului
  function relief(g, keep) { var o = []; for (var i = 0; i < (R - keep) * N; i++) if (g[i]) { o.push([i, g[i]]); g[i] = 0; } return o; }

  // ---------- Stele: nivelul lv → borcan pe jumătate plin, cu picături cu stea ----------
  function level(lv) {
    var K = lv < 4 ? 3 : lv < 16 ? 4 : 5, h = Math.min(8, 2 + Math.ceil(lv / 3)), want = Math.min(26, 3 + lv), g, a = 0;
    if (lv > 5 && lv % 5 === 0) h = Math.max(3, h - 2);   // din când în când, un nivel mai lejer
    for (;;) {
      var q = rng("stele" + lv + "." + a++); g = empty(); var cells = [];
      for (var c = 0; c < N; c++) { var hh = Math.max(1, Math.min(8, h + Math.floor(q() * 3) - 1)); for (var r = R - 1; r >= R - hh; r--) { g[r * N + c] = 1 + Math.floor(q() * K); cells.push(r * N + c); } }
      if (groups(g, NEED - 1).length) { if (a < 400) continue; groups(g, NEED - 1).forEach(function (k) { k.forEach(function (i, j) { if (j % 2) g[i] = 1 + (g[i] % K); }); }); if (groups(g, NEED).length) continue; }
      for (var i = cells.length - 1; i > 0; i--) { var j = Math.floor(q() * (i + 1)), t = cells[i]; cells[i] = cells[j]; cells[j] = t; }
      cells.slice(0, Math.min(want, cells.length)).forEach(function (i) { g[i] |= 8; }); return { K: K, g: g, n: stars(g) };
    }
  }
  function dayK(d) { var w = new Date(d + "T12:00:00").getDay(); return w === 0 || w === 6 ? 5 : 4; }   // în weekend, 5 culori
  function speed(mode, lv) { return mode === "liber" ? Math.max(95, Math.round(780 * Math.pow(.88, lv - 1))) : mode === "zi" ? 640 : 760; }   // milisecunde pe rând

  root.PCM = { API: 1, N: N, M: M, H: H, R: R, NEED: NEED, SPLASH: SPLASH, DAY: DAY, piece: piece, turned: turned, empty: empty, fits: fits, spawn: spawn, rotate: rotate, top: top, rest: rest, settle: settle, groups: groups, pop: pop, over: over, clean: clean, stars: stars, relief: relief, level: level, dayK: dayK, speed: speed };
})(typeof window !== "undefined" ? window : globalThis);
