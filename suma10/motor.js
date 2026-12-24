/* Pastelo – Suma 10: motorul jocului (fără desen), folosit de index.html și de testul din tools/suma10test.js.
   Regula clasică „ia zece”, jucată de generații pe foaie: găsești perechi de cifre egale sau cu suma 10 care „se văd” (nicio altă cifră nefolosită între ele):
   pe rând, pe coloană, pe diagonală, sau ultima dintr-un rând cu prima din rândul următor. Un rând folosit tot dispare. „+” scrie la sfârșit cifrele rămase.
   Starea: c = [numărul piesei, …] în ordinea citirii, câte 9 pe rând; val[piesă] = cifra; dead[piesă] = true dacă a fost folosită.
   S10.make(seed, n, p) → { g: cifrele, sol: perechile, în ordine, care golesc tabla fără niciun „+” } */
(function (root) {
  var W = 9;
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function ok(a, b) { return a === b || a + b === 10; }
  // următoarea cifră nefolosită din fiecare direcție „înainte”: în ordinea citirii, stânga-jos, jos, dreapta-jos
  function sees(c, dead, i) {
    var o = [], n = c.length, j = i + 1; while (j < n && dead[c[j]]) j++; if (j < n) o.push(j);
    for (var d = -1; d <= 1; d++) { var x = i % W + d, k = i + W + d; while (x >= 0 && x < W && k < n && dead[c[k]]) { x += d; k += W + d; } if (x >= 0 && x < W && k < n && o.indexOf(k) < 0) o.push(k); }
    return o;
  }
  function linked(c, dead, a, b) { return sees(c, dead, Math.min(a, b)).indexOf(Math.max(a, b)) >= 0; }
  // toate perechile posibile acum (poziții); max = ne oprim după atâtea
  function pairs(c, dead, val, max) {
    var o = []; for (var i = 0; i < c.length; i++) if (!dead[c[i]]) { var s = sees(c, dead, i); for (var k = 0; k < s.length; k++) if (ok(val[c[i]], val[c[s[k]]])) { o.push([i, s[k]]); if (max && o.length >= max) return o; } }
    return o;
  }
  // rândurile folosite tot; clean = tabla fără ele
  function full(c, dead) { var o = []; for (var r = 0; r * W < c.length; r++) { var a = true; for (var i = r * W; i < Math.min(c.length, r * W + W); i++) if (!dead[c[i]]) { a = false; break; } if (a) o.push(r); } return o; }
  function clean(c, dead) { var f = full(c, dead); return f.length ? c.filter(function (_, i) { return f.indexOf(Math.floor(i / W)) < 0; }) : c; }

  // tabla plină se golește „pe hârtie”: la fiecare pas alegem două cifre care se văd și abia atunci le dăm valori, așa că drumul există mereu
  function make(seed, n, p) {
    p = p || {}; var R = rng(seed), hard = p.hard === undefined ? .5 : p.hard;
    for (var tr = 0; tr < 400; tr++) {
      var c = [], dead = {}, val = [0], sol = [], i; for (i = 1; i <= n; i++) { c.push(i); val.push(0); }
      var c0 = c.slice(), nb0 = {}; c0.forEach(function (id, i) { sees(c0, {}, i).forEach(function (j) { (nb0[id] = nb0[id] || []).push(c0[j]); (nb0[c0[j]] = nb0[c0[j]] || []).push(id); }); });
      while (c.length) {
        var al = []; for (i = 0; i < c.length; i++) if (!dead[c[i]]) al.push(i);
        // pornim mai des din cifrele deja izolate; preferăm perechi depărtate la început
        var best = null, bs = -1e9;
        for (var q = 0; q < 10; q++) { var a = al[Math.floor(R() * al.length)], s = sees(c, dead, a); if (!s.length) continue; var b = s[Math.floor(R() * s.length)], far = nb0[c[a]].indexOf(c[b]) < 0 ? 1 : 0, sc = far * 2 * hard + R(); if (sc > bs) { bs = sc; best = [a, b]; } }
        if (!best) { a = al[0]; best = [a, sees(c, dead, a)[0]]; }
        var x = c[best[0]], y = c[best[1]], opt = null, os = 1e9;
        for (var v = 1; v <= 9; v++) for (var m = 0; m < 2; m++) {   // cifrele care fac cele mai puține perechi gata la vedere
          var w = m ? 10 - v : v, bad = 0; nb0[x].forEach(function (z) { if (z !== y && val[z] && ok(val[z], v)) bad++; }); nb0[y].forEach(function (z) { if (z !== x && val[z] && ok(val[z], w)) bad++; });
          var o = bad * hard * 2 + R() * 1.6 + (v === 5 ? .5 : 0); if (o < os) { os = o; opt = [v, w]; }
        }
        val[x] = opt[0]; val[y] = opt[1]; dead[x] = dead[y] = true; sol.push([x, y]); c = clean(c, dead);
      }
      return { g: val.slice(1), sol: sol };
    }
  }
  // drumul știut mai merge? altfel încercăm la întâmplare, un timp scurt, să golim tabla de aici. Întoarce perechile (numere de piese) sau null
  function follow(c, dead, val, sol) {
    var d = Object.assign({}, dead), k = c.slice(), o = [];
    for (var i = 0; i < sol.length; i++) { var a = sol[i][0], b = sol[i][1]; if (d[a] && d[b]) continue; if (d[a] || d[b]) return null; var x = k.indexOf(a), y = k.indexOf(b); if (x < 0 || y < 0 || !linked(k, d, x, y)) return null; d[a] = d[b] = true; o.push([a, b]); k = clean(k, d); }
    return k.length ? null : o;
  }
  function solve(c0, dead0, val, ms, seed) {
    var t0 = Date.now(), R = rng(seed || 7), any = false;
    do {
      var c = c0.slice(), d = Object.assign({}, dead0), o = [];
      for (;;) { if (!c.length) return o; var P = pairs(c, d, val); if (!P.length) break; any = true;
        var q = P[Math.floor(R() * P.length)]; if (P.length > 1 && R() < .5) { var z = P[Math.floor(R() * P.length)]; if (z[1] - z[0] > q[1] - q[0]) q = z; }
        d[c[q[0]]] = d[c[q[1]]] = true; o.push([c[q[0]], c[q[1]]]); c = clean(c, d); }
      if (!any) return null;
    } while (Date.now() - t0 < ms);
    return null;
  }
  // zilele, de duminică (0) la sâmbătă: [câte cifre, cât de bine sunt ascunse perechile]; aceeași tablă pentru toți
  var DAYS = [[62, .9], [36, .3], [36, .6], [44, .4], [44, .7], [54, .5], [54, .8]], LV = [[28, .2], [44, .5], [62, .8]];   // mereu număr par
  function mk(seed, d) { var b = make(seed, d[0], { hard: d[1] }); b.seed = seed; return b; }
  // jocul fără sfârșit: tabla s (1, 2, 3 …) a unei serii pornite de la nivelul lv; fiecare are mai multe cifre și perechi mai bine ascunse. Din când în când scade și numărul de „+”
  function step(k) { return [Math.min(90, 28 + 4 * k), Math.min(.95, .2 + .075 * k)]; }
  function run(seed, lv, s) { return mk(seed, step([0, 4, 8][lv] + s - 1)); }
  function serie(key, s) { if (key >= HARD) return tight(hash("suma10c-" + key + "-" + s), [Math.min(90, def(key)[0] + 4 * (s - 1)), .95]); var n = DAYS[new Date(key + "T12:00").getDay()][0]; return mk(hash("suma10b-" + key + "-" + s), step(Math.round((n - 28) / 4) + s - 1)); }   // continuarea provocării zilei: aceleași table pentru toți
  function runMax(s) { return s < 4 ? 5 : s < 7 ? 4 : s < 11 ? 3 : s < 16 ? 2 : 1; }
  // Din 25 decembrie 2026 provocarea zilei e mai grea: mai multe cifre, tabla cu cele mai puține perechi la vedere din 20 încercate și mai puține „+” (3, apoi 2, apoi 1). Zilele de dinainte rămân cum au fost.
  var HARD = "2026-12-25", DAYS2 = [[80, .95], [54, .7], [54, .85], [62, .8], [62, .9], [72, .85], [72, .95]];
  function def(key) { return (key >= HARD ? DAYS2 : DAYS)[new Date(key + "T12:00").getDay()]; }
  function tight(seed, d) {
    var best = null; for (var i = 0; i < 20; i++) { var b = make((seed + i * 7919) >>> 0, d[0], { hard: d[1] }); b.p = pairs(b.g.map(function (_, j) { return j + 1; }), {}, [0].concat(b.g)).length; if (!best || b.p < best.p) best = b; }
    best.seed = seed; return best;
  }
  function day(key) { return key >= HARD ? tight(hash("suma10c-" + key), def(key)) : mk(hash("suma10b-" + key), def(key)); }
  function dayMax(key, s) { return key >= HARD ? (s === 1 ? 3 : s < 4 ? 2 : 1) : runMax(s); }
  function free(seed, lv) { return mk(seed, LV[lv]); }
  var A = { API: 3, W: W, MAX: 5, rng: rng, hash: hash, ok: ok, sees: sees, linked: linked, pairs: pairs, full: full, clean: clean, make: make, follow: follow, solve: solve, day: day, free: free, step: step, run: run, serie: serie, runMax: runMax, def: def, dayMax: dayMax, DAYS: DAYS, LV: LV };
  if (typeof module !== "undefined" && module.exports) module.exports = A; else root.S10 = A;
})(this);
