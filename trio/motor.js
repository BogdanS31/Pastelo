/* Pastelo – Trio: regulile jocului (fără desen). window.TRM
   Tabla: 8 × 8, g[r * 8 + c]. O piesă = culoarea (1–6) + 8 × felul: 0 simplă, 1 săgeată pe rând, 2 săgeată pe coloană, 3 cruce (rând + coloană); curcubeul = 32 (fără culoare).
   Trei la fel la rând dispar; patru (la rând sau în pătrat, 2 × 2) lasă o săgeată, colțul (două rânduri care se întâlnesc) o cruce, cinci un curcubeu.
   O piesă specială pornește când e mutată în orice direcție (first) sau atinsă de două ori (tap). Piesele noi vin pe fiecare coloană într-o ordine fixă (cheia + coloana + a câta),
   deci aceeași cheie (data) = aceeași tablă și aceleași piese pentru toată lumea. Nume, piese și desene proprii. Test: node tools/triotest.js */
(function (root) {
  var N = 8, RB = 32, DAY = 25, FREE = 20;
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = hash(seed); return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function col(v) { return v === RB ? 0 : v & 7; } function kind(v) { return v === RB ? 4 : v >> 3; }
  function next(seed, c, i, K) { return 1 + Math.floor(rng(seed + "|" + c + "|" + i)() * K); }

  // ---------- grupurile de trei sau mai multe ----------
  function runs(g) {
    var o = []; for (var a = 0; a < N; a++) for (var d = 0; d < 2; d++) { var s = 0; for (var b = 1; b <= N; b++) { var p = d ? s * N + a : a * N + s, q = d ? b * N + a : a * N + b, v = col(g[p]); if (b < N && v && col(g[q]) === v) continue; if (v && b - s >= 3) { var k = []; for (var i = s; i < b; i++) k.push(d ? i * N + a : a * N + i); o.push({ v: v, d: d, k: k }); } s = b; } }
    return o;
  }
  function square(g, i) { var v = col(g[i]); return i % N < N - 1 && i < N * (N - 1) && v && col(g[i + 1]) === v && col(g[i + N]) === v && col(g[i + N + 1]) === v; }   // i = colțul din stânga sus
  function squares(g) { var o = []; for (var i = 0; i < N * N; i++) if (square(g, i)) o.push({ v: col(g[i]), d: 2, k: [i, i + 1, i + N, i + N + 1] }); return o; }
  function groups(g) {   // rândurile și pătratele de aceeași culoare care se ating într-o piesă formează un singur grup
    var r = runs(g).concat(squares(g)), o = []; r.forEach(function (x) { var hit = o.filter(function (y) { return y.v === x.v && x.k.some(function (i) { return y.k.indexOf(i) >= 0; }); }), n = { v: x.v, k: x.k.slice(), r: [x] }; hit.forEach(function (y) { y.k.forEach(function (i) { if (n.k.indexOf(i) < 0) n.k.push(i); }); n.r = n.r.concat(y.r); o.splice(o.indexOf(y), 1); }); o.push(n); }); return o;
  }
  function made(q, at) {   // ce piesă specială lasă grupul și unde: { i, v } sau null
    var l = q.r.filter(function (x) { return x.d < 2; }), sq = q.r.filter(function (x) { return x.d === 2; })[0], L = l.reduce(function (a, b) { return !a || b.k.length > a.k.length ? b : a; }, null), both = l.some(function (x) { return x.d === 0; }) && l.some(function (x) { return x.d === 1; }), n = L ? L.k.length : 0, i = (at || []).filter(function (x) { return q.k.indexOf(x) >= 0; })[0];
    if (n < 4 && !both) { if (!sq) return null; if (i === undefined) i = sq.k[2]; var h = at && at.length > 1 ? Math.abs(at[0] - at[1]) === 1 : (Math.floor(i / N) + i % N) % 2 === 0; return { i: i, v: q.v + (h ? 8 : 16) }; }   // pătratul: săgeata arată în direcția mutării
    var v = n >= 5 ? RB : both ? q.v + 24 : q.v + (L.d ? 16 : 8); if (i === undefined) { i = L.k[n >> 1]; if (both && n < 5) q.k.some(function (x) { if (l.filter(function (y) { return y.k.indexOf(x) >= 0; }).length > 1) { i = x; return true; } }); } return { i: i, v: v };
  }

  // ---------- mutările ----------
  function near(a, b) { return Math.abs(a - b) === N || Math.abs(a - b) === 1 && Math.floor(a / N) === Math.floor(b / N); }
  function swapped(g, a, b) { var h = g.slice(); h[a] = g[b]; h[b] = g[a]; return h; }
  function combo(g, a, b) { var x = kind(g[a]), y = kind(g[b]); return x === 4 || y === 4 || x > 0 && y > 0; }   // două piese speciale sau un curcubeu
  function touches(h, i) { var v = col(h[i]); if (!v) return false; var r = Math.floor(i / N), c = i % N; function n(dr, dc) { var k = 0, y = r + dr, x = c + dc; while (y >= 0 && y < N && x >= 0 && x < N && col(h[y * N + x]) === v) { k++; y += dr; x += dc; } return k; } return n(0, 1) + n(0, -1) >= 2 || n(1, 0) + n(-1, 0) >= 2 || [0, 1, N, N + 1].some(function (z) { return i - z >= 0 && (z % N === 0 || c > 0) && square(h, i - z); }); }
  function can(g, a, b) { if (!near(a, b) || !g[a] || !g[b]) return false; if (kind(g[a]) || kind(g[b])) return true; if (g[a] === g[b]) return false; var h = swapped(g, a, b); return touches(h, a) || touches(h, b); }
  function moves(g) { var o = []; for (var i = 0; i < N * N; i++) { if (i % N < N - 1 && can(g, i, i + 1)) o.push([i, i + 1]); if (i + N < N * N && can(g, i, i + N)) o.push([i, i + N]); } return o; }

  // ---------- un val: ce dispare. set = { celula: 1 }; întoarce { all: {celula: valoarea}, fire: [[felul, celula, culoarea]], n, by: [câte din fiecare culoare] } și golește celulele ----------
  function blast(g, set, wide) {
    var q = Object.keys(set).map(Number), all = {}, fire = []; q.forEach(function (i) { all[i] = g[i]; });
    function add(i) { if (!(i in all) && g[i]) { all[i] = g[i]; q.push(i); } }
    while (q.length) {
      var i = q.shift(), k = kind(g[i]), r = Math.floor(i / N), c = i % N, w = wide === i ? 1 : 0, j, z; if (!k) continue;
      if (k === 4) { var cnt = [0, 0, 0, 0, 0, 0, 0]; g.forEach(function (v, x) { if (!(x in all)) cnt[col(v)]++; }); cnt[0] = -1; var m = cnt.indexOf(Math.max.apply(0, cnt)), T = []; if (cnt[m] > 0) g.forEach(function (v, x) { if (col(v) === m) { T.push(x); add(x); } }); fire.push([4, i, m, T]); continue; }
      fire.push([w ? 5 : k, i, col(g[i])]); if (k & 1 || w) for (z = -w; z <= w; z++) if (r + z >= 0 && r + z < N) for (j = 0; j < N; j++) add((r + z) * N + j); if (k & 2 || w) for (z = -w; z <= w; z++) if (c + z >= 0 && c + z < N) for (j = 0; j < N; j++) add(j * N + c + z);
    }
    var by = [0, 0, 0, 0, 0, 0, 0], n = 0; Object.keys(all).forEach(function (i) { by[col(all[i])]++; n++; g[i] = 0; }); return { all: all, fire: fire, n: n, by: by };
  }
  // primul val după o mutare (a → b). g e deja cu piesele schimbate. Întoarce ca blast + { mk: [piese speciale create], pts, gr }
  function first(g, a, b) {
    var x = g[a], y = g[b], kx = kind(x), ky = kind(y), set = {}, r, i, T;
    if (kx === 4 && ky === 4) { for (i = 0; i < N * N; i++) { set[i] = 1; if (kind(g[i])) g[i] = i === a || i === b ? g[i] : col(g[i]) || 1; } g[a] = g[b] = RB; T = g.map(function (_, i) { return i; }); r = blast(g, set); r.fire = [[4, b, 0, T]]; }
    else if (kx === 4 || ky === 4) {
      var rb = kx === 4 ? a : b, ot = kx === 4 ? b : a, v = col(g[ot]), kd = kind(g[ot]); T = []; g.forEach(function (w, i) { if (col(w) === v && i !== rb) { T.push(i); set[i] = 1; if (kd && !kind(w)) g[i] = v + 8 * (kd === 3 ? 3 : 1 + T.length % 2); } });
      g[rb] = 7; set[rb] = 1; r = blast(g, set); r.all[rb] = RB; r.by[7] = 0; r.fire.unshift([4, rb, v, T]);
    } else if (kx && ky) { var big = kx === 3 || ky === 3; if (!big) { g[a] = col(x) + 8; g[b] = col(y) + 16; } set[a] = set[b] = 1; if (big) g[b] = col(y) + 24; if (big && kx !== 3) g[a] = col(x); r = blast(g, set, big ? b : undefined); }
    else return wave(g, [b, a], 1, kx ? a : ky ? b : -1);   // o singură piesă specială: pornește din locul în care a ajuns
    r.mk = []; r.gr = []; r.pts = 20 * r.n + 100; return r;
  }
  function tap(g, i) { if (!kind(g[i])) return null; var s = {}, r; s[i] = 1; r = blast(g, s); r.mk = []; r.gr = []; r.pts = 20 * r.n; return r; }   // piesa specială pornită pe loc
  function wave(g, at, ch, ex) {   // null dacă nu mai e nimic de spart; ex = piesa specială care pornește odată cu valul
    var q = groups(g), on = ex >= 0; if (!q.length && !on) return null; var set = {}, mk = [], pts = 0; q.forEach(function (x) { x.k.forEach(function (i) { set[i] = 1; }); var m = made(x, at); if (m) mk.push(m); pts += x.k.length < 4 ? 60 : x.k.length === 4 ? 120 : 200 + 40 * (x.k.length - 5); });
    var base = Object.keys(set).length, r; if (on) set[ex] = 1; r = blast(g, set); mk.forEach(function (m) { g[m.i] = m.v; }); r.mk = mk; r.gr = q; r.pts = (pts + 20 * (r.n - base)) * ch; return r;
  }
  // cad piesele și vin altele: [[de unde (rând, negativ = de sus), unde (rând), coloana, valoarea]]
  function drop(g, S) {
    var mv = []; for (var c = 0; c < N; c++) { var w = N - 1; for (var r = N - 1; r >= 0; r--) { var v = g[r * N + c]; if (!v) continue; if (w !== r) { g[w * N + c] = v; g[r * N + c] = 0; mv.push([r, w, c, v]); } w--; } for (var k = 1; w >= 0; w--, k++) { v = next(S.seed, c, S.cn[c]++, S.K); g[w * N + c] = v; mv.push([-k, w, c, v]); } } return mv;
  }
  function start(seed, K) {   // tabla de început: fără grupuri gata făcute, cu cel puțin trei mutări
    for (var t = 0; ; t++) { var q = rng(seed + "#" + t), g = []; for (var i = 0; i < N * N; i++) { var v, z = 0; do { v = 1 + Math.floor(q() * K); } while (z++ < 40 && (i % N > 1 && g[i - 1] === v && g[i - 2] === v || i >= 2 * N && g[i - N] === v && g[i - 2 * N] === v || i >= N && i % N && g[i - 1] === v && g[i - N] === v && g[i - N - 1] === v)); g.push(v); } if (!groups(g).length && moves(g).length >= 3) return g; }
  }
  function shuffle(g, seed) {   // amestecă piesele (și cele speciale rămân pe tablă); fără grupuri gata făcute, cu mutări
    for (var t = 0; t < 300; t++) { var q = rng(seed + "~" + t), h = g.slice(); for (var i = h.length - 1; i > 0; i--) { var j = Math.floor(q() * (i + 1)), x = h[i]; h[i] = h[j]; h[j] = x; } if (!groups(h).length && moves(h).length >= 2) return h; } return null;
  }
  function best(g) {   // indiciul: mutarea care sparge cele mai multe piese din primul val
    var b = null; moves(g).forEach(function (m) { var h = swapped(g, m[0], m[1]), r = first(h, m[0], m[1]); if (!r) return; var v = r.n + r.mk.reduce(function (a, k) { return a + (k.v === RB ? 9 : 4); }, 0); if (!b || v > b.v) b = { v: v, m: m }; }); return b && b.m;
  }

  // ---------- scopurile. goals: [{ t: "c" (culoare, k) | "l" (lumini) | "s" (piese speciale făcute), n }] ----------
  var MASK = ["00000000001001000111111001111110001111000001100000000000 00000000", "0000000000111100010000100100001001000010010000100011110000000000", "0001100000011000000110001111111111111111000110000001100000011000", "1100001111000011000000000001100000011000000000001100001111000011", "0000000001111110011111100110011001100110011111100111111000000000", "0001100000111100011111101111111111111111011111100011110000011000", "1111111110000001100000011000000110000001100000011000000111111111", "1010101001010101101010100101010110101010010101011010101001010101", "0011110001111110110110111111111111011011111001110111111000111100"].map(function (s) { return s.replace(/ /g, ""); });
  function level(lv) {
    var q = rng("trio" + lv), K = lv < 6 ? 5 : 6, easy = lv % 5 === 0, hard = Math.min(1, lv / 40), goals = [], mv, li = null, i;
    if (lv % 3 === 0) { var m = MASK[Math.floor(lv / 3 - 1) % MASK.length]; li = []; for (i = 0; i < 64; i++) if (m[i] === "1") li.push(i); goals.push({ t: "l", n: li.length }); mv = Math.round(li.length * (K === 5 ? .5 : .62) + 12 - 2 * hard + ([0, 0, 1, 8, 1, 0, 12, 6, 3][Math.floor(lv / 3 - 1) % MASK.length])); }
    else {
      var nc = lv < 3 ? 1 : lv < 8 ? 2 : 2 + (q() < .55 ? 1 : 0), cs = []; for (i = 1; i <= K; i++) cs.push(i); for (i = K - 1; i > 0; i--) { var j = Math.floor(q() * (i + 1)), t = cs[i]; cs[i] = cs[j]; cs[j] = t; }
      var each = Math.round((nc === 1 ? 14 : nc === 2 ? 14 : 13) + 9 * hard + q() * 4 + (nc === 1 ? lv * 3 : 0)); for (i = 0; i < nc; i++) goals.push({ t: "c", k: cs[i], n: each + Math.floor(q() * 4) });
      if (lv > 6 && lv % 4 === 0) { goals.length = Math.min(goals.length, 2); goals.push({ t: "s", n: 2 + Math.round(2 * hard) }); }
      var tot = 0, mx = 0; goals.forEach(function (x) { if (x.t === "c") { tot += x.n; mx = Math.max(mx, x.n); } }); mv = Math.round(Math.max(mx / 2.05, tot / (K === 5 ? 3.1 : 2.45)) + (K === 5 ? 6.5 : 7.5) - 2.5 * hard);
    }
    if (easy) mv += 3; return { K: K, goals: goals, li: li, mv: mv, st: [mv * 90, mv * 200, mv * 300] };
  }
  function day(d) { var q = rng("zi-trio" + d), cs = [1, 2, 3, 4, 5, 6], g = []; for (var i = 5; i > 0; i--) { var j = Math.floor(q() * (i + 1)), t = cs[i]; cs[i] = cs[j]; cs[j] = t; } for (i = 0; i < 3; i++) g.push({ t: "c", k: cs[i], n: 16 + Math.floor(q() * 7) }); return { K: 6, goals: g, li: null, mv: DAY, st: String(d) < "2026-12-25" ? [3000, 5500, 9000] : [3500, 6500, 11000] }; }
  function gain(r) { var n = 0; (r.mk || []).forEach(function (x) { n += kind(x.v) < 3 ? 1 : 2; }); return n; }   // Joc liber: câte mutări câștigi (4 la rând = 1, colț sau 5 = 2)

  root.TRM = { API: 2, N: N, RB: RB, DAY: DAY, FREE: FREE, BONUS: 500, rng: rng, col: col, kind: kind, next: next, groups: groups, near: near, swapped: swapped, combo: combo, can: can, moves: moves, first: first, tap: tap, wave: wave, drop: drop, start: start, shuffle: shuffle, best: best, level: level, day: day, gain: gain };
})(typeof window !== "undefined" ? window : globalThis);
