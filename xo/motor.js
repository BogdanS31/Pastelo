/* Pastelo XO – regulile și adversarul din telefon. Fără ecran, fără ceas, fără rețea.
   O partidă = șirul căsuțelor atinse, în ordine („40812…”). X mută mereu primul, deci din șir se știe tot. */
(function (root) {
  "use strict";
  var LIN = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  // b: 0 gol, 1 = X, 2 = 0. fin: null sau { w: 0 remiză, 1 X, 2 zero; linii: șirurile câștigătoare }
  function stare(m) { var b = [0, 0, 0, 0, 0, 0, 0, 0, 0]; for (var i = 0; i < m.length; i++) b[+m[i]] = i % 2 + 1; return { b: b, rand: m.length % 2 + 1, fin: final(b) }; }
  function final(b) { var l = LIN.filter(function (l) { return b[l[0]] && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]]; }); return l.length ? { w: b[l[0][0]], linii: l } : b.indexOf(0) < 0 ? { w: 0, linii: [] } : null; }
  function poate(m, i) { return i >= 0 && i < 9 && i === (i | 0) && m.indexOf(String(i)) < 0 && !stare(m).fin; }
  // un șir venit de la celălalt telefon e bun doar dacă fiecare mutare din el e permisă
  function valid(m) { if (typeof m !== "string" || !/^[0-8]{0,9}$/.test(m)) return false; for (var i = 0; i < m.length; i++) if (!poate(m.slice(0, i), +m[i])) return false; return true; }
  function libere(b) { var o = []; for (var i = 0; i < 9; i++) if (!b[i]) o.push(i); return o; }
  function gata(b, c) { return libere(b).filter(function (i) { b[i] = c; var f = final(b); b[i] = 0; return f && f.w === c; }); }
  function val(b, c, eu, ad) { var f = final(b); if (f) return f.w === 0 ? 0 : f.w === eu ? 10 - ad : ad - 10; var best = c === eu ? -99 : 99; libere(b).forEach(function (i) { b[i] = c; var v = val(b, 3 - c, eu, ad + 1); b[i] = 0; best = c === eu ? Math.max(best, v) : Math.min(best, v); }); return best; }
  function ai(m, nivel, R) {
    R = R || Math.random; var s = stare(m), b = s.b, c = s.rand, l = libere(b), al = function (a) { return a[Math.floor(R() * a.length)]; }, w = gata(b, c), o = gata(b, 3 - c);
    if (nivel === 0) { if (w.length && R() < .7) return al(w); if (o.length && R() < .4) return al(o); return al(l); }
    if (nivel === 1) { if (w.length) return al(w); if (o.length) return R() < .92 ? al(o) : al(l); if (R() < .45) return al(l); }
    if (m.length === 0) return al([0, 2, 4, 4, 6, 8]);
    var best = -99, a = []; l.forEach(function (i) { b[i] = c; var v = val(b, 3 - c, c, 1); b[i] = 0; if (v > best) { best = v; a = [i]; } else if (v === best) a.push(i); });
    // la egalitate alege locul care îi lasă celuilalt cele mai multe ocazii de greșeală
    if (best === 0) { var bx = -1, ax = []; a.forEach(function (i) { b[i] = c; var k = libere(b).filter(function (j) { b[j] = 3 - c; var v = val(b, c, c, 1); b[j] = 0; return v > 0; }).length; b[i] = 0; if (k > bx) { bx = k; ax = [i]; } else if (k === bx) ax.push(i); }); a = ax; }
    return al(a);
  }
  root.XO = { API: 1, stare: stare, poate: poate, valid: valid, ai: ai, LIN: LIN };
})(typeof window !== "undefined" ? window : global);
if (typeof module !== "undefined") module.exports = global.XO;
