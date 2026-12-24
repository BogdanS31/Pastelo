/* Pastelo – Puzzle: logica celor trei moduri (fără desen). Totul pornește dintr-un număr, deci același nivel arată la fel la toată lumea.
   PZM.jig(cheie, r, c)  – marginile pieselor pentru Poza zilei;  PZM.forma(nivel) – silueta și piesele;  PZM.fire(nivel) – tabla cu nasturi. */
(function () {
  var hash = window.PZD.hash, rng = window.PZD.rng, N4 = [[0, 1], [1, 0], [0, -1], [-1, 0]];

  // ---------- Poza zilei: marginile ----------
  // Fiecare margine dintre două piese: puncte de curbă în [0..1] pe lungime și înălțimea cuiului; aceeași pentru ambele piese.
  function edge(R) {
    var s = R() < .5 ? -1 : 1, m = .5 + (R() - .5) * .1, k = .92 + R() * .16, x = function (v) { return m + (v - .5) * k; }, y = function (v) { return v * s * k; };
    return [[.25, -.03 * s], [x(.44), y(-.07)], [x(.40), y(.06)], [x(.365), y(.14)], [x(.40), y(.225)], [x(.50), y(.225)], [x(.60), y(.225)], [x(.635), y(.14)], [x(.60), y(.06)], [x(.56), y(-.07)], [.75, -.03 * s], [1, 0]];
  }
  function jig(key, rows, cols) {
    var R = rng(hash("jig" + key + rows)), h = {}, v = {}, r, c;
    for (r = 1; r < rows; r++) for (c = 0; c < cols; c++) h[r + "," + c] = edge(R);
    for (r = 0; r < rows; r++) for (c = 1; c < cols; c++) v[r + "," + c] = edge(R);
    // conturul piesei (r, c), cu colțul de sus-stânga în 0,0; w, hh = mărimea unei căsuțe
    function path(p, r, c, w, hh) {
      function side(hor, rr, cc, rev) {
        var e = (hor ? h : v)[rr + "," + cc], q = [[0, 0]].concat(e || [[1, 0]]); if (rev) q = q.slice().reverse();
        q = q.map(function (t) { return hor ? [(cc - c + t[0]) * w, (rr - r + t[1]) * hh] : [(cc - c + t[1]) * w, (rr - r + t[0]) * hh]; });
        if (!e) { p.lineTo(q[1][0], q[1][1]); return; }
        for (var i = 1; i < 13; i += 3) p.bezierCurveTo(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], q[i + 2][0], q[i + 2][1]);
      }
      p.moveTo(0, 0); side(true, r, c, false); side(false, r, c + 1, false); side(true, r + 1, c, true); side(false, r, c, true); p.closePath(); return p;
    }
    // ordinea pieselor în tavă
    var o = [], i; for (i = 0; i < rows * cols; i++) o.push(i); for (i = o.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = o[i]; o[i] = o[j]; o[j] = t; }
    return { rows: rows, cols: cols, path: path, order: o };
  }

  // ---------- Umple forma ----------
  // siluetele: # = căsuță; f = fața (coloană, rând, mărime) care prinde viață la sfârșit
  var SHAPES = [
    { g: ".##...##./####.####/#########/#########/.#######./..#####../...###.../....#....", f: [4.5, 2.9, 1.5] },
    { g: ".#.....#./.##...##./.#######./#########/#########/#########/#########/.#######./..#####..", f: [4.5, 4.6, 1.7], cat: 1 },
    { g: "....#..../...###.../..#####../.#######./#########/.#######./.#######./.#######./.#######.", f: [4.5, 6.2, 1.5] },
    { g: "..#####../.#######./#########/#########/...###.../...###.../..#####..", f: [4.5, 2.4, 1.5] },
    { g: "..###..../.#####.../######.../.####...#/..#######/..#######/..######./...####..", f: [2.9, 1.5, 1] },
    { g: "...#.../..###../..###../.#####./.#####./.#####./#######/##.#.##/...#...", f: [3.5, 4.2, 1.2] },
    { g: "....###.../..######.#/.#########/##########/.#########/..######.#/....###...", f: [2.6, 3.2, 1.1] },
    { g: "....#..../...###.../..#####../...###.../..#####../.#######./#########/....#..../...###...", f: [4.5, 5.6, 1.3] },
    { g: ".##..##./.##..##./.##..##./.######./########/########/########/.######.", f: [4, 5.2, 1.5] },
    { g: ".######../.########/.######.#/.######.#/.########/.######../..####...", f: [4, 3, 1.5] },
    { g: "#...#...#/##.###.##/#########/#########/#########/#########", f: [4.5, 3.8, 1.5] },
    { g: "..###../.#####./#######/#######/#######/.#####./.#####./..###../..###../...#...", f: [3.5, 3, 1.4] },
    { g: "......#.#./......###./.####..#../######.##./##########/#########./.#######..", f: [2.6, 4.2, 1.2] },
    { g: "....#..../....#..../...###.../#########/.#######./..#####../..#####../.###.###./.#.....#.", f: [4.5, 4.3, 1.3] },
    { g: "...####.../..######../##########/##########/##########/.##....##.", f: [5, 3.4, 1.4] },
    { g: "##.....##/###...###/####.####/.#######./.#######./####.####/###...###", f: [4.5, 3.8, 1.2] },
    { g: "....##../...##.../.######./########/########/########/########/.######./..####..", f: [4, 5, 1.6] },
    { g: "....####../...######./#..#######/#..#######/##.#######/##########/.#########", f: [1.05, 5.2, .75] },
    { g: "...##.../.######./.######./.######./...##.../########/########/.######./.##..##.", f: [4, 2.4, 1.5] },
    { g: "..#####.../.#######../#########./##########/.########./.##...##..", f: [8.5, 3.3, .8] },
    { g: "..####../.######./########/########/########/########/########/#.##.##.", f: [4, 3.2, 1.5] },
    { g: "......###./......####/......###./#....###../##..#####./#########./.#######../..##.##.../..##.##...", f: [7.5, 1.2, .9] },
    { g: "...##..../...##.#../.#.##.#../.#.####../.####..../...##..../...##..../.######../..####...", f: [4, 8, 1.1] },
    { g: "....#..../...##..../..###..../.#####.../....#..../#########/.#######./..#####..", f: [4.5, 6.4, 1.2] }
  ];
  function key(a, b) { return a + "," + b; }
  function comps(set) { var o = [], left = {}, k; for (k in set) left[k] = 1; for (k in left) { if (!left[k]) continue; var q = [k], n = [k]; left[k] = 0; while (q.length) { var p = q.pop().split(","); N4.forEach(function (d) { var x = key(+p[0] + d[0], +p[1] + d[1]); if (left[x]) { left[x] = 0; n.push(x); q.push(x); } }); } o.push(n); } return o; }
  function part(cells, sizes, R, min) {
    var max = Math.max.apply(0, sizes);
    var F = {}, P = [], cnt = cells.length; cells.forEach(function (c) { F[key(c[0], c[1])] = c; });
    function free(c) { var n = 0; N4.forEach(function (d) { if (F[key(c[0] + d[0], c[1] + d[1])]) n++; }); return n; }
    while (cnt) {
      var st = null, best = 99; for (var k in F) { var v = free(F[k]) + R(); if (v < best) { best = v; st = F[k]; } }
      var sz = sizes[Math.floor(R() * sizes.length)], pc = [st]; delete F[key(st[0], st[1])];
      while (pc.length < sz) {
        var e = []; pc.forEach(function (c) { N4.forEach(function (d) { var x = F[key(c[0] + d[0], c[1] + d[1])]; if (x) e.push(x); }); }); if (!e.length) break;
        // preferăm piese adunate: căsuța cu mai mulți vecini în piesă
        var w = e[Math.floor(R() * e.length)], w2 = e[Math.floor(R() * e.length)], t = function (c) { return pc.filter(function (z) { return Math.abs(z[0] - c[0]) + Math.abs(z[1] - c[1]) === 1; }).length; }; if (t(w2) > t(w)) w = w2;
        pc.push(w); delete F[key(w[0], w[1])];
      }
      comps(F).forEach(function (n) { if (n.length < min) n.forEach(function (x) { pc.push(F[x]); delete F[x]; }); });   // rămășițele prea mici intră în piesa de lângă
      if (pc.length < min || pc.length > max + 2) return null; cnt -= pc.length; P.push(pc);
    }
    return P;
  }
  function forma(level) {
    var s = SHAPES[(level - 1) % SHAPES.length], R = rng(hash("forma" + level)), cells = []; s.g.split("/").forEach(function (l, r) { for (var c = 0; c < l.length; c++) if (l[c] === "#") cells.push([r, c]); });
    var sz = level < 4 ? [7, 8, 8] : level < 9 ? [6, 6, 7] : level < 19 ? [5, 5, 6, 6] : level < 40 ? [4, 5, 5, 6] : [4, 4, 5, 5], min = level < 4 ? 5 : 4, P = null, best = 1e9;
    for (var i = 0, ok = 0; i < 4000 && ok < 6; i++) { var q = part(cells, sz, R, i < 2500 ? min : 3); if (!q) continue; ok++; var m = 0; q.forEach(function (p) { var a = p.map(function (c) { return c[0]; }), b = p.map(function (c) { return c[1]; }); m += Math.max.apply(0, a) - Math.min.apply(0, a) + Math.max.apply(0, b) - Math.min.apply(0, b); }); m /= q.length; if (m < best) { best = m; P = q; } }
    var g = s.g.split("/"), COLS = 7, col = [];
    P.forEach(function (p, i) { var used = {}; for (var j = 0; j < i; j++) if (P[j].some(function (a) { return p.some(function (b) { return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1; }); })) used[col[j]] = 1; var o = []; for (var c = 0; c < COLS; c++) if (!used[c]) o.push(c); o.sort(function (a, b) { return col.filter(function (x) { return x === a; }).length - col.filter(function (x) { return x === b; }).length; }); col.push(o.length ? o[0] : i % COLS); });
    var turn = level >= 8, order = P.map(function (_, i) { return i; }); for (i = order.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t; }
    return { w: g[0].length, h: g.length, cells: cells, face: s.f, cat: !!s.cat, turn: turn, order: order,
      pieces: P.map(function (p, i) { var r0 = Math.min.apply(0, p.map(function (c) { return c[0]; })), c0 = Math.min.apply(0, p.map(function (c) { return c[1]; })); return { at: [r0, c0], cells: p.map(function (c) { return [c[0] - r0, c[1] - c0]; }), col: col[i], rot: turn ? Math.floor(R() * 4) : 0 }; }) };
  }
  // piesa rotită de k ori cu un sfert de tură (spre dreapta), adusă în colțul 0,0
  function turned(cells, k) { var c = cells; for (var i = 0; i < (k % 4 + 4) % 4; i++) { var h = Math.max.apply(0, c.map(function (p) { return p[0]; })); c = c.map(function (p) { return [p[1], h - p[0]]; }); } return c; }

  // ---------- Fire ----------
  // o linie care trece prin toate căsuțele, tăiată în bucăți: fiecare bucată e un fir, deci tabla se poate umple mereu
  function size(l) { return l < 6 ? 5 : l < 16 ? 6 : l < 36 ? 7 : l < 71 ? 8 : 9; }
  function fire(level) {
    var n = size(level), R = rng(hash("fire" + level)), P = [], i, j; for (i = 0; i < n; i++) for (j = 0; j < n; j++) P.push([i, i % 2 ? n - 1 - j : j]);
    var pos = {}; function idx() { P.forEach(function (p, i) { pos[p[0] * n + p[1]] = i; }); } idx();
    function mixup(k) { while (k--) { if (R() < .5) { P.reverse(); idx(); } var e = P[P.length - 1], b = P[P.length - 2], o = []; N4.forEach(function (d) { var r = e[0] + d[0], c = e[1] + d[1]; if (r >= 0 && c >= 0 && r < n && c < n && !(r === b[0] && c === b[1])) o.push(r * n + c); }); var q = pos[o[Math.floor(R() * o.length)]]; P = P.slice(0, q + 1).concat(P.slice(q + 1).reverse()); for (var z = q + 1; z < P.length; z++) pos[P[z][0] * n + P[z][1]] = z; } }
    var k = n === 5 ? 5 : n - (level % 3 === 0 ? 1 : 0), best = -1, res = null; mixup(600);
    for (var t = 0; t < 1200; t++) {
      mixup(24); var L = [], left = n * n; for (i = 0; i < k; i++) L.push(3); left -= 3 * k; while (left--) L[Math.floor(R() * k)]++;
      var a = 0, X = L.map(function (l) { var q = P.slice(a, a + l); a += l; return q; }), sc = 0;
      X.forEach(function (q) {
        var S = {}; q.forEach(function (p) { S[p[0] * n + p[1]] = 1; }); var good = true, turns = 0;
        q.forEach(function (p, i) { var c = 0; N4.forEach(function (d) { var r = p[0] + d[0], cc = p[1] + d[1]; if (r >= 0 && cc >= 0 && r < n && cc < n && S[r * n + cc]) c++; }); if (c !== (i === 0 || i === q.length - 1 ? 1 : 2)) good = false; if (i > 1 && (q[i][0] - q[i - 1][0] !== q[i - 1][0] - q[i - 2][0])) turns++; });
        sc += (good ? 1 : 0) - (q.length > n * 1.9 ? .4 : 0) - (q.length === 3 ? .12 : 0) + Math.min(turns, 3) * .03;
      });
      if (sc > best) { best = sc; res = X.map(function (q) { return q.map(function (p) { return p.slice(); }); }); }
    }
    for (i = res.length - 1; i > 0; i--) { j = Math.floor(R() * (i + 1)); var t2 = res[i]; res[i] = res[j]; res[j] = t2; }
    return { n: n, sol: res, q: best / k };
  }
  window.PZM = { API: 1, jig: jig, forma: forma, turned: turned, fire: fire, SHAPES: SHAPES };
})();
