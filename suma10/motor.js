/* Pastelo – Suma 10: motorul jocului (fără desen), folosit de index.html și de testele din tools/suma10test.js.
   Tabla: tablou g de W*H cifre, 0 = gol, rândul 0 e sus. Un grup = un drum de căsuțe vecine (sus, jos, stânga, dreapta), fiecare o singură dată, cu suma 10.
   S10.make(seed, W, H, p)  → { g, sol }  (tabla se poate goli mereu: sol = grupurile, în ordine, ca indici de celule la momentul lor)
   S10.fall(g, W, H)        → { g, from }  (from[celula nouă] = celula veche)
   S10.groups(g, W, H, max) → toate grupurile posibile acum;   S10.solve(g, W, H, ms) → drumul până la tabla goală sau null */
(function (root) {
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function nb(i, W, H) { var r = Math.floor(i / W), c = i % W, o = []; if (r) o.push(i - W); if (r < H - 1) o.push(i + W); if (c) o.push(i - 1); if (c < W - 1) o.push(i + 1); return o; }
  function fall(g, W, H) {
    var n = new Array(W * H).fill(0), from = new Array(W * H).fill(-1);
    for (var c = 0; c < W; c++) { var w = H - 1; for (var r = H - 1; r >= 0; r--) if (g[r * W + c]) { n[w * W + c] = g[r * W + c]; from[w * W + c] = r * W + c; w--; } }
    return { g: n, from: from };
  }
  // împarte 10 în k cifre
  function split(k, R, easy) {
    if (k === 2) { var a = 1 + Math.floor(R() * 9); return [a, 10 - a]; }
    for (;;) { var o = [], s = 0; for (var i = 0; i < k - 1; i++) { var v = 1 + Math.floor(R() * (easy ? 5 : 7)); o.push(v); s += v; } if (s < 10 && 10 - s < 10) { o.push(10 - s); return o; } }
  }
  // tabla plină se golește „pe hârtie”: la fiecare pas alegem un drum din ce a rămas și îi dăm cifre cu suma 10
  function make(seed, W, H, p) {
    p = p || {}; var R = rng(seed), w2 = p.two === undefined ? .45 : p.two, w3 = p.three === undefined ? .38 : p.three;
    for (var tr = 0; tr < 4000; tr++) {
      var id = []; for (var i = 0; i < W * H; i++) id.push(i + 1);   // numerotăm căsuțele de la început
      var val = new Array(W * H).fill(0), left = W * H, ok = true, sol = [];
      while (left) {
        var cells = []; for (i = 0; i < id.length; i++) if (id[i]) cells.push(i);
        var x = R(), k = left <= 5 ? left : x < w2 ? 2 : x < w2 + w3 ? 3 : 4; if (left - k === 1) k = k > 2 ? k - 1 : k + 1;
        // pornim din locuri cu puțini vecini, ca să nu rămână cifre singure
        var best = null, bs = 1e9;
        for (var q = 0; q < 14; q++) {
          var st = cells[Math.floor(R() * cells.length)], path = [st], used = {}; used[st] = 1;
          while (path.length < k) { var o = nb(path[path.length - 1], W, H).filter(function (z) { return id[z] && !used[z]; }); if (!o.length) break; var z = o[Math.floor(R() * o.length)]; used[z] = 1; path.push(z); }
          if (path.length < k) continue;
          var t = id.slice(); path.forEach(function (z) { t[z] = 0; }); var f = fall(t, W, H).g, lone = 0;
          for (i = 0; i < f.length; i++) if (f[i] && !nb(i, W, H).some(function (z) { return f[z]; })) lone++;
          var sc = lone * 10 + R(); if (sc < bs) { bs = sc; best = { path: path, f: f }; }
        }
        if (!best || bs >= 10) { ok = false; break; }
        var dg = split(k, R, p.easy); best.path.forEach(function (z, j) { val[id[z] - 1] = dg[j]; });
        sol.push(best.path); id = best.f; left -= k;
      }
      if (!ok) continue;
      if (p.no5 !== false) {   // nu prea multe perechi gata la vedere
        var easyP = 0; for (i = 0; i < val.length; i++) { if (i % W < W - 1 && val[i] + val[i + 1] === 10) easyP++; if (i + W < val.length && val[i] + val[i + W] === 10) easyP++; }
        if (easyP > (p.maxPairs || 99) || easyP < (p.minPairs || 2)) continue;
      }
      return { g: val, sol: sol };
    }
    return make(seed + 1, W, H, {});
  }
  function groups(g, W, H, max) {
    var out = [], seen = {}, path = [], used = new Array(W * H).fill(false);
    function go(i, s) {
      s += g[i]; if (s > 10) return; path.push(i); used[i] = true;
      if (s === 10) { var k = path.slice().sort(function (a, b) { return a - b; }).join(); if (!seen[k]) { seen[k] = 1; out.push(path.slice()); } }
      else { var n = nb(i, W, H); for (var j = 0; j < n.length; j++) if (g[n[j]] && !used[n[j]] && !(max && out.length >= max)) go(n[j], s); }
      path.pop(); used[i] = false;
    }
    for (var i = 0; i < g.length; i++) { if (max && out.length >= max) break; if (g[i]) go(i, 0); }
    return out;
  }
  function take(g, W, H, p) { var t = g.slice(); p.forEach(function (i) { t[i] = 0; }); return fall(t, W, H).g; }
  function dead(g, W, H) {
    var n = new Array(10).fill(0), any = 0; for (var i = 0; i < g.length; i++) if (g[i]) { n[g[i]]++; any++; }
    if (!any) return false; if (n[9] > n[1]) return true; var o = n[1] - n[9]; if (n[8] > n[2] + (o >> 1)) return true;
    return false;
  }
  function solve(g, W, H, ms) {
    var t0 = Date.now(), bad = {}, res = null, lim = ms || 400;
    function left(g) { for (var i = 0; i < g.length; i++) if (g[i]) return true; return false; }
    function go(g, d) {
      if (!left(g)) { res = d.slice(); return true; }
      if (Date.now() - t0 > lim) return null;
      var k = g.join(""); if (bad[k]) return false; if (dead(g, W, H)) { bad[k] = 1; return false; }
      var G = groups(g, W, H).map(function (p) {
        var t = take(g, W, H, p), lone = 0, mx = 0; p.forEach(function (i) { mx = Math.max(mx, g[i]); });
        for (var i = 0; i < t.length; i++) if (t[i] && !nb(i, W, H).some(function (z) { return t[z] && t[z] + t[i] <= 10; })) lone++;
        return { p: p, t: t, s: lone * 6 - mx + p.length * 1.5 };
      }).sort(function (a, b) { return a.s - b.s; });
      for (var i = 0; i < G.length; i++) { d.push(G[i].p); var r = go(G[i].t, d); if (r) return true; d.pop(); if (r === null) return null; }
      bad[k] = 1; return false;
    }
    var r = go(g, []); return { ok: r, path: res };   // ok: true = se poate, false = sigur nu se poate, null = n-am apucat să aflăm
  }
  // zilele: luni cea mai mică tablă, duminica cea mai mare (aceeași pentru toți)
  var DAYS = [[6, 7, .30, .42, 5], [4, 5, .60, .30, 9], [5, 5, .55, .33, 8], [5, 6, .50, .35, 8], [5, 6, .42, .38, 7], [6, 6, .40, .38, 7], [6, 6, .34, .40, 6]];
  var LV = [[4, 5, .62, .30, 9], [5, 6, .45, .37, 8], [6, 7, .32, .42, 6]];
  function mk(seed, d) { var b = make(seed, d[0], d[1], { two: d[2], three: d[3], maxPairs: d[4], easy: d[2] > .5 }); b.W = d[0]; b.H = d[1]; b.seed = seed; return b; }
  function day(key) { return mk(hash("suma10-" + key), DAYS[new Date(key + "T12:00").getDay()]); }
  function free(seed, lv) { return mk(seed, LV[lv]); }
  var A = { rng: rng, hash: hash, nb: nb, fall: fall, make: make, groups: groups, take: take, solve: solve, day: day, free: free, DAYS: DAYS, LV: LV };
  if (typeof module !== "undefined" && module.exports) module.exports = A; else root.S10 = A;
})(this);
