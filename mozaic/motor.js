/* Pastelo – Mozaic: regulile, fără nimic pe ecran. Jocul J = { D desenul, w, h, c culoarea fiecărei căsuțe (−1 = nimic), p pus (0/1), rest câte mai sunt din fiecare culoare, tot, pus }. */
window.MZM = (function () {
  "use strict";
  var B = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  // provocarea zilei se alege DOAR din primele ZM desene medii și ZL mari (ordinea din desene.js): cele noi se adaugă la sfârșit, altfel s-ar schimba zilele tuturor
  var ZM = 51, ZL = 17;
  function rng(a) { return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function mix(l, s) { var r = rng(s), i, j, t; l = l.slice(); for (i = l.length - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
  function nou(D, p) { var N = D.w * D.h, J = { D: D, w: D.w, h: D.h, c: [], p: [], rest: D.pal.map(function () { return 0; }), tot: 0, pus: 0 }, i, k; if (!p || p.length !== N) p = null; for (i = 0; i < N; i++) { k = D.d[i] === "." ? -1 : D.d.charCodeAt(i) - 97; J.c.push(k); J.p.push(k >= 0 && p && p[i] ? 1 : 0); if (k >= 0) { J.tot++; if (J.p[i]) J.pus++; else J.rest[k]++; } } return J; }
  function liber(J, i) { return i >= 0 && J.c[i] >= 0 && !J.p[i]; }
  return {
    API: 1, ZM: ZM, ZL: ZL, nou: nou, liber: liber,
    pune: function (J, i) { if (!liber(J, i)) return false; J.p[i] = 1; J.pus++; J.rest[J.c[i]]--; return true; },
    strange: function (p) { var s = "", i, v, k; for (i = 0; i < p.length; i += 6) { v = 0; for (k = 0; k < 6; k++) v = v * 2 + (p[i + k] ? 1 : 0); s += B[v]; } return s; },   // șase căsuțe într-o literă, ca salvarea să fie mică
    desfa: function (s, n) { var p = [], i, v, k; if (typeof s !== "string" || s.length !== Math.ceil(n / 6)) return null; for (i = 0; i < s.length; i++) { v = B.indexOf(s[i]); if (v < 0) return null; for (k = 5; k >= 0; k--) p.push(v >> k & 1); } return p.slice(0, n); },
    // pumnul: căsuțele libere cu același număr, legate de cea atinsă, în ordinea depărtării
    pumn: function (J, i, mx) { var k = J.c[i], v = {}, r = [[i, 0]], q, a, b, x, y, z; v[i] = 1; for (q = 0; q < r.length && r.length < mx; q++) { x = r[q][0] % J.w; y = Math.floor(r[q][0] / J.w); for (b = -1; b < 2; b++) for (a = -1; a < 2; a++) { if (x + a < 0 || x + a >= J.w || y + b < 0 || y + b >= J.h) continue; z = (y + b) * J.w + x + a; if (!v[z] && J.c[z] === k && !J.p[z] && r.length < mx) { v[z] = 1; r.push([z, r[q][1] + 1]); } } } return r; },
    aproape: function (J, k, x, y) { var b = -1, bd = 1e9, i, d; for (i = 0; i < J.c.length; i++) if (J.c[i] === k && !J.p[i]) { d = Math.pow(i % J.w + .5 - x, 2) + Math.pow(Math.floor(i / J.w) + .5 - y, 2); if (d < bd) { bd = d; b = i; } } return b; },
    // desenul zilei: duminica unul mare, în rest medii; fiecare listă merge pe rând, într-o ordine amestecată o dată pentru totdeauna. d = „2027-01-02”
    ziua: function (d, L) { var q = d.split("-"), n = Math.round(Date.UTC(+q[0], q[1] - 1, +q[2]) / 864e5), s = (n + 4) % 7, w = Math.floor((n + 4) / 7), m = s ? 1 : 2, l = mix(L.filter(function (x) { return x.m === m; }).slice(0, m === 1 ? ZM : ZL), 20270102 + m); return l[(m === 2 ? w : w * 6 + s - 1) % l.length]; }
  };
})();
