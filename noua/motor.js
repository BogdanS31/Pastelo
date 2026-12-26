/* Pastelo – Cifre: motorul: grile, verificare, amestecare și indicii explicate. Scris de noi, fără biblioteci.
   n = 9 (careuri 3 × 3) sau 6 (careuri 3 × 2). O grilă = listă de n*n cifre, 0 = gol. */
(function (g) {
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 1540483477); return (h ^ h >>> 15) >>> 0; }
  function rng(a) { return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function mix(a, R) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function range(k) { var o = []; for (var i = 0; i < k; i++) o.push(i); return o; }
  var BC = []; for (var q = 0; q < 512; q++) BC[q] = (q & 1) + (q ? BC[q >> 1] : 0);
  function digits(m) { var o = []; for (var d = 1; m; d++, m >>= 1) if (m & 1) o.push(d); return o; }

  var GEO = {};
  function geo(n) {
    if (GEO[n]) return GEO[n];
    var bw = 3, bh = n / 3, N = n * n, G = { n: n, N: N, bw: bw, bh: bh, bx: n / bw, by: n / bh, full: (1 << n) - 1, row: [], col: [], box: [], units: [], kind: [], peers: [] }, i, u;
    for (u = 0; u < 3 * n; u++) { G.units.push([]); G.kind.push(u < n ? "r" : u < 2 * n ? "c" : "b"); }
    for (i = 0; i < N; i++) { var r = Math.floor(i / n), c = i % n, b = Math.floor(r / bh) * G.bx + Math.floor(c / bw); G.row.push(r); G.col.push(c); G.box.push(b); G.units[r].push(i); G.units[n + c].push(i); G.units[2 * n + b].push(i); }
    for (i = 0; i < N; i++) { var s = {}; [G.row[i], n + G.col[i], 2 * n + G.box[i]].forEach(function (k) { G.units[k].forEach(function (j) { if (j !== i) s[j] = 1; }); }); G.peers.push(Object.keys(s).map(Number)); }
    return GEO[n] = G;
  }

  // câte soluții are grila (ne oprim la lim); întoarce și soluția găsită
  function solve(v, n, lim, R) {
    var G = geo(n), a = v.slice(), rw = Array(n).fill(0), cl = Array(n).fill(0), bx = Array(n).fill(0), cnt = 0, sol = null, i;
    for (i = 0; i < G.N; i++) if (a[i]) { var m = 1 << a[i] - 1; if ((rw[G.row[i]] | cl[G.col[i]] | bx[G.box[i]]) & m) return { n: 0, sol: null }; rw[G.row[i]] |= m; cl[G.col[i]] |= m; bx[G.box[i]] |= m; }
    (function go() {
      var best = -1, bm = 0, bc = 99;
      for (var i = 0; i < G.N; i++) if (!a[i]) { var m = G.full & ~(rw[G.row[i]] | cl[G.col[i]] | bx[G.box[i]]), c = BC[m]; if (!c) return; if (c < bc) { bc = c; best = i; bm = m; if (c === 1) break; } }
      if (best < 0) { cnt++; if (!sol) sol = a.slice(); return; }
      var ds = digits(bm); if (R) ds = mix(ds, R);
      for (var k = 0; k < ds.length && cnt < lim; k++) { var b = 1 << ds[k] - 1; a[best] = ds[k]; rw[G.row[best]] |= b; cl[G.col[best]] |= b; bx[G.box[best]] |= b; go(); a[best] = 0; rw[G.row[best]] &= ~b; cl[G.col[best]] &= ~b; bx[G.box[best]] &= ~b; }
    })();
    return { n: cnt, sol: sol };
  }

  // ---------- rezolvarea ca un om: pași cu explicație ----------
  function state(v, n) { var G = geo(n), c = []; for (var i = 0; i < G.N; i++) { if (v[i]) { c.push(0); continue; } var m = G.full; G.peers[i].forEach(function (j) { if (v[j]) m &= ~(1 << v[j] - 1); }); c.push(m); } return { v: v.slice(), c: c, n: n }; }
  function put(S, i, d) { var G = geo(S.n), m = 1 << d - 1; S.v[i] = d; S.c[i] = 0; G.peers[i].forEach(function (j) { S.c[j] &= ~m; }); }
  function elim(S, e) { e.forEach(function (x) { S.c[x[0]] &= ~x[1]; }); }

  function singles(S, want) {   // want = căsuța aleasă de jucător, dacă e una
    var G = geo(S.n), o = [], u, i, d;
    for (u = 0; u < G.units.length; u++) {
      var free = G.units[u].filter(function (i) { return !S.v[i]; });
      if (free.length === 1 && BC[S.c[free[0]]] === 1) o.push({ t: "fh", k: 0, cell: free[0], d: digits(S.c[free[0]])[0], u: u });
      for (d = 1; d <= S.n; d++) { var at = free.filter(function (i) { return S.c[i] >> d - 1 & 1; }); if (at.length === 1) o.push({ t: "hs", k: G.kind[u] === "b" ? 1 : 2, cell: at[0], d: d, u: u }); }
    }
    for (i = 0; i < G.N; i++) if (BC[S.c[i]] === 1) o.push({ t: "ns", k: 3, cell: i, d: digits(S.c[i])[0] });
    if (!o.length) return null;
    o.sort(function (a, b) { return (b.cell === want) - (a.cell === want) || a.k - b.k; });
    return o[0];
  }
  function combos(a, k) { var o = []; (function go(s, p) { if (p.length === k) { o.push(p); return; } for (var i = s; i < a.length; i++) go(i + 1, p.concat(a[i])); })(0, []); return o; }

  // următoarea eliminare, de la simplu la greu; tier: 3 = blocaj, 4 = pereche, 5 = triplet, 6 = X și Y
  function reduce(S, max) {
    var G = geo(S.n), n = S.n, u, d, r = null;
    function out(o) { return o.elim.length ? o : null; }
    // blocaj: într-un careu, cifra stă pe un singur rând sau pe o singură coloană (și invers)
    for (u = 0; u < 3 * n; u++) for (d = 1; d <= n; d++) {
      var m = 1 << d - 1, at = G.units[u].filter(function (i) { return S.c[i] & m; }); if (at.length < 2 || at.length > 3) continue;
      var into = G.kind[u] === "b" ? [G.row[at[0]], n + G.col[at[0]]] : [2 * n + G.box[at[0]]];
      for (var k = 0; k < into.length; k++) if (at.every(function (i) { return G.units[into[k]].indexOf(i) >= 0; })) {
        r = out({ t: "lc", tier: 3, u: u, u2: into[k], ds: [d], cells: at, elim: G.units[into[k]].filter(function (i) { return at.indexOf(i) < 0 && S.c[i] & m; }).map(function (i) { return [i, m]; }) }); if (r) return r;
      }
    }
    if (max < 4) return null;
    for (var s = 2; s <= (max >= 5 ? 3 : 2); s++) {
      for (u = 0; u < 3 * n; u++) {
        var free = G.units[u].filter(function (i) { return S.c[i]; }); if (free.length <= s) continue;
        var few = free.filter(function (i) { return BC[S.c[i]] <= s && BC[S.c[i]] > 1; }), cs = combos(few, s), z;
        for (z = 0; z < cs.length; z++) { var un = cs[z].reduce(function (a, i) { return a | S.c[i]; }, 0); if (BC[un] !== s) continue;
          r = out({ t: s === 2 ? "np" : "nt", tier: s + 2, u: u, ds: digits(un), cells: cs[z], elim: free.filter(function (i) { return cs[z].indexOf(i) < 0 && S.c[i] & un; }).map(function (i) { return [i, un]; }) }); if (r) return r; }
      }
      for (u = 0; u < 3 * n; u++) {
        var fr = G.units[u].filter(function (i) { return S.c[i]; }); if (fr.length <= s) continue;
        var ds = []; for (d = 1; d <= n; d++) { var ct = fr.filter(function (i) { return S.c[i] >> d - 1 & 1; }).length; if (ct >= 1 && ct <= s) ds.push(d); }
        var cd = combos(ds, s);
        for (z = 0; z < cd.length; z++) { var mk = cd[z].reduce(function (a, d) { return a | 1 << d - 1; }, 0), w = fr.filter(function (i) { return S.c[i] & mk; }); if (w.length !== s) continue;
          r = out({ t: s === 2 ? "hp" : "ht", tier: s + 2, u: u, ds: cd[z], cells: w, elim: w.filter(function (i) { return S.c[i] & ~mk; }).map(function (i) { return [i, G.full & ~mk]; }) }); if (r) return r; }
      }
    }
    if (max < 6) return null;
    // X: o cifră stă în aceleași două coloane pe două rânduri (sau invers)
    for (d = 1; d <= n; d++) for (var o = 0; o < 2; o++) {
      var M = 1 << d - 1, L = []; for (u = o * n; u < o * n + n; u++) { var p = G.units[u].filter(function (i) { return S.c[i] & M; }); if (p.length === 2) L.push(p); }
      for (var a = 0; a < L.length; a++) for (var b = a + 1; b < L.length; b++) { var A = o ? G.row : G.col; if (A[L[a][0]] !== A[L[b][0]] || A[L[a][1]] !== A[L[b][1]]) continue; var ce = L[a].concat(L[b]), ln = [A[L[a][0]], A[L[a][1]]].map(function (x) { return o ? x : n + x; });
        r = out({ t: "xw", tier: 6, o: o, us: ln, ds: [d], cells: ce, elim: G.units[ln[0]].concat(G.units[ln[1]]).filter(function (i) { return ce.indexOf(i) < 0 && S.c[i] & M; }).map(function (i) { return [i, M]; }) }); if (r) return r; }
    }
    // Y: o căsuță cu două variante și două căsuțe vecine cu ea
    for (var i = 0; i < G.N; i++) if (BC[S.c[i]] === 2) {
      var bi = G.peers[i].filter(function (j) { return BC[S.c[j]] === 2 && BC[S.c[j] & S.c[i]] === 1; });
      for (a = 0; a < bi.length; a++) for (b = a + 1; b < bi.length; b++) { var x = S.c[bi[a]], y = S.c[bi[b]], zc = x & y; if (BC[zc] !== 1 || zc & S.c[i] || (x & S.c[i]) === (y & S.c[i])) continue;
        r = out({ t: "xy", tier: 6, piv: i, ds: digits(S.c[i]).concat(digits(zc)), cells: [i, bi[a], bi[b]], elim: G.peers[bi[a]].filter(function (j) { return j !== i && j !== bi[b] && G.peers[bi[b]].indexOf(j) >= 0 && S.c[j] & zc; }).map(function (j) { return [j, zc]; }) }); if (r) return r; }
    }
    return null;
  }

  // cât de grea e grila: rezolvată doar cu logică, sau null dacă ar trebui ghicit
  function grade(v, n) {
    var S = state(v, n), left = v.filter(function (x) { return !x; }).length, top = 0, red = 0, hard = 0, tight = 0;
    while (left) { var s = singles(S, -1); if (s) { put(S, s.cell, s.d); left--; if (s.k >= 2) hard++; top = Math.max(top, s.k >= 2 ? 2 : 1); continue; } var r = reduce(S, 6); if (!r) return null; elim(S, r.elim); red++; if (r.tier > 4) tight++; top = Math.max(top, r.tier); }
    return { top: top, red: red, hard: hard, tight: tight };
  }

  // indiciul: cea mai simplă căsuță care se poate completa acum, cu pașii de care chiar e nevoie
  function hint(v, n, want) {
    var S = state(v, n), s = singles(S, want); if (s) return { s: s, st: [] };
    var st = [], r; while (!s && (r = reduce(S, 6))) { st.push(r); elim(S, r.elim); s = singles(S, -1); }
    if (!s) return null;
    function works(list) { var T = state(v, n); list.forEach(function (x) { elim(T, x.elim); }); return singles(T, -1); }
    for (var i = st.length - 1; i >= 0; i--) { var sh = st.slice(0, i).concat(st.slice(i + 1)), w = works(sh); if (w && valid(v, n, sh)) { st = sh; s = w; } }
    return { s: s, st: st };
  }
  // pașii rămași trebuie să fie adevărați și fără cei scoși
  function valid(v, n, list) { var T = state(v, n); return list.every(function (x) { var G = geo(n), ok = true; if (x.t === "lc") { var m = 1 << x.ds[0] - 1; ok = G.units[x.u].every(function (i) { return !(T.c[i] & m) || x.cells.indexOf(i) >= 0; }); } else if (x.t === "np" || x.t === "nt") { ok = BC[x.cells.reduce(function (a, i) { return a | T.c[i]; }, 0)] === x.cells.length; } else if (x.t === "hp" || x.t === "ht") { var k = x.ds.reduce(function (a, d) { return a | 1 << d - 1; }, 0); ok = G.units[x.u].every(function (i) { return !(T.c[i] & k) || x.cells.indexOf(i) >= 0; }); } else if (x.t === "xw") { var mm = 1 << x.ds[0] - 1; ok = [0, 2].every(function (q) { var a = x.cells[q], u = x.o ? n + G.col[a] : G.row[a]; return G.units[u].every(function (i) { return !(T.c[i] & mm) || x.cells.indexOf(i) >= 0; }); }); } else if (x.t === "xy") ok = x.cells.every(function (i) { return BC[T.c[i]] === 2; }); elim(T, x.elim); return ok; }); }

  // o grilă nouă dintr-una de bază: schimbăm cifrele între ele, rândurile, coloanele și careurile (greutatea rămâne aceeași)
  function shuffle(b, n, R) {
    var G = geo(n), dg = mix(range(n), R), rows = [], cols = [], tr = n === 9 && R() < .5;
    mix(range(n / G.bh), R).forEach(function (B) { mix(range(G.bh), R).forEach(function (x) { rows.push(B * G.bh + x); }); });
    mix(range(n / G.bw), R).forEach(function (B) { mix(range(G.bw), R).forEach(function (x) { cols.push(B * G.bw + x); }); });
    var o = []; for (var i = 0; i < G.N; i++) { var r = rows[G.row[i]], c = cols[G.col[i]], d = +(tr ? b[c * n + r] : b[r * n + c]); o.push(d ? dg[d - 1] + 1 : 0); }
    return { v: o, sol: solve(o, n, 1).sol };
  }
  g.NOUA = { API: 1, hash: hash, rng: rng, mix: mix, geo: geo, solve: solve, state: state, grade: grade, hint: hint, shuffle: shuffle, digits: digits, count: function (m) { return BC[m]; } };
})(typeof window === "undefined" ? globalThis : window);
