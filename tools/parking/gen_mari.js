/* Cele 80 de niveluri ale jocului Parking (PKN.m din parking/niveluri.js). Un număr = o parcare mică veche din PKN.c; restul sunt parcări mari (w × h, q = felul locului), mai mari decât ecranul: camera merge după mașină.
   Fiecare loc are alt desen al drumului: mall, plajă, zăpadă, garaj noaptea, oraș, livrări, port, pădure, poligon, poduri. Rulare: node tools/parking/gen_mari.js, DUPĂ gen.js, gen_tir.js și gen_nou.js.
   Stelele oamenilor sunt legate de numărul nivelului: nu schimba ordinea fără motiv. node tools/parking/gen_mari.js 13 = doar nivelul 14, în /tmp/pkm_13.json */
const M = require('../../parking/motor.js'), fs = require('fs'), path = require('path'), G = M.G, F = path.join(__dirname, '../../parking/niveluri.js');
let S = 1; const R = () => { S = (S * 48271) % 2147483647; return S / 2147483647; }, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), al = a => a[Math.floor(R() * a.length)], da = p => R() < p, am = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- căutătorul de drum: ca în gen.js, dar cu harta distanțelor (ocolește zidurile), altfel nu termină pe o parcare mare ---------- */
function repede(N, L, l, m) {
  const ob = N.ob, h = L / 2 + m, k = l / 2 + m, F = Math.abs, B = 90, bx = Math.ceil(N.W / B), cel = Array.from({ length: bx * Math.ceil(N.H / B) }, () => []), hl = L / 2, kl = l / 2, RZ = Math.hypot(h, k), a0 = M.BORD, a1 = N.W - M.BORD, a2 = N.H - M.BORD;
  for (const o of ob) { const e = o.r ? [o.x, o.y, (o.r + m) ** 2] : [o.x, o.y, 0, 0, Math.cos(o.a), Math.sin(o.a), o.L / 2, o.l / 2, Math.hypot(o.L, o.l) / 2], q = o.r ? [o.r, o.r] : [F(e[4]) * e[6] + F(e[5]) * e[7], F(e[5]) * e[6] + F(e[4]) * e[7]], z = RZ + 2; for (let i = Math.max(0, Math.floor((o.x - q[0] - z) / B)); i <= Math.min(bx - 1, Math.floor((o.x + q[0] + z) / B)); i++) for (let j = Math.max(0, Math.floor((o.y - q[1] - z) / B)); j <= Math.min(cel.length / bx - 1, Math.floor((o.y + q[1] + z) / B)); j++) cel[j * bx + i].push(e); }
  return (x, y, a) => {
    const c = Math.cos(a), s = Math.sin(a), ex = h * F(c) + k * F(s), ey = h * F(s) + k * F(c); if (x - ex < a0 || y - ey < a0 || x + ex > a1 || y + ey > a2) return true;
    for (const o of cel[Math.floor(y / B) * bx + Math.floor(x / B)]) { const dx = o[0] - x, dy = o[1] - y, u = dx * c + dy * s, v = dy * c - dx * s; if (o[2]) { const p = Math.max(0, F(u) - hl), q = Math.max(0, F(v) - kl); if (p * p + q * q < o[2]) return true; continue; }
      if (dx * dx + dy * dy > (RZ + o[8]) ** 2) continue; const C = F(c * o[4] + s * o[5]), Z = F(s * o[4] - c * o[5]); if (F(u) >= h + o[6] * C + o[7] * Z || F(v) >= k + o[6] * Z + o[7] * C) continue; const p = F(dx * o[4] + dy * o[5]), q = F(dy * o[4] - dx * o[5]); if (p >= o[6] + h * C + k * Z || q >= o[7] + h * Z + k * C) continue; return true; }
    return false; };
}
function harta(N, x0, y0, lat) {   // cât de departe e fiecare loc de țintă, mergând doar pe unde încape mașina
  const Q = 15, w = Math.ceil(N.W / Q), h = Math.ceil(N.H / Q), d = new Float64Array(w * h).fill(1e9), z = lat / 2 + 1, bl = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const p = { x: (i + .5) * Q, y: (j + .5) * Q, r: z }; if (p.x < 16 + z || p.y < 16 + z || p.x > N.W - 16 - z || p.y > N.H - 16 - z || N.ob.some(o => o.r ? Math.hypot(o.x - p.x, o.y - p.y) < o.r + z : M.rotund(o, p))) bl[j * w + i] = 1; }
  let c = []; const s = Math.min(h - 1, Math.floor(y0 / Q)) * w + Math.min(w - 1, Math.floor(x0 / Q)); d[s] = 0; const g = [[s]]; const V = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  for (let b = 0; b < g.length; b++) for (const q of g[b] || []) { if (Math.floor(d[q] / Q) !== b && d[q] !== 0) continue; const x = q % w, y = Math.floor(q / w); for (const [a, e, l] of V) { const X = x + a, Y = y + e; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const t = Y * w + X, n = d[q] + l * Q * (bl[t] ? 3.5 : 1); if (bl[t] && !bl[q] && d[q] > 60) continue; if (n < d[t] - 1e-9) { d[t] = n; (g[Math.floor(n / Q)] = g[Math.floor(n / Q)] || []).push(t); } } }
  return (x, y) => { const v = d[Math.floor(y / Q) * w + Math.floor(x / Q)]; return v > 9e8 ? 3000 : v; };
}
function solve(N, marg, max, A0, bilet) {
  const T = M.TIP[N.st.tip], st = { ...N.st, ...T, ...(A0 || {}) }, t = N.t, D = M.PAS, ST = M.VOL.map(k => k * M.VMAX), nx = Math.ceil(N.W / 7) + 1;
  const key = (p, g) => (((p.y / 7 | 0) * nx + (p.x / 7 | 0)) * 60 + ((Math.round(M.norm(p.a) / (6 * G)) + 60) % 60)) * 2 + (g > 0 ? 1 : 0), heap = [], push = e => { let i = heap.push(e) - 1; while (i) { const q = (i - 1) >> 1; if (heap[q].f <= e.f) break; heap[i] = heap[q]; i = q; } heap[i] = e; };
  const pop = () => { const r = heap[0], e = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1].f < heap[c].f) c++; if (heap[c].f >= e.f) break; heap[i] = heap[c]; i = c; } heap[i] = e; } return r; };
  const H = harta(N, bilet ? bilet.x : t.x, bilet ? bilet.y : t.y, st.l), h = p => { const d = H(p.x, p.y); return bilet ? Math.max(0, d - 40) : d + M.abatere(p, t) * 25 * Math.max(.2, Math.min(1, 260 / (d + 1))); }, seen = new Set(); push({ p: st, g: 0, f: h(st), dir: 0, v: 0, par: null }); let it = 0; const c = Math.cos(t.a), s = Math.sin(t.a), lov = repede(N, st.L, st.l, marg), ax = T.ax, TG = ST.map(v => Math.tan(v) / ax);
  while (heap.length && it++ < max) {
    const e = pop(); if (e.dir) { const k = key(e.p, e.dir); if (seen.has(k)) continue; seen.add(k); } const dx = e.p.x - t.x, dy = e.p.y - t.y;
    if (bilet ? e.par && M.rotund(e.p, { ...bilet, r: 7 }, -2) : M.abatere(e.p, t) < 5 * G && Math.abs(dy * c - dx * s) < 4.5 && Math.abs(dx * c + dy * s) < Math.max(5, (t.L - st.L) / 2 - 1) && M.parcat(e.p, t)) {
      let q = e, w = ''; const l = []; for (; q; q = q.par) l.push(q); l.reverse(); for (const q of l) if (q.dir) w += String.fromCharCode(97 + (q.dir > 0 ? 0 : 5) + ST.indexOf(q.v)); return { p: w, A: e.p, it }; }
    for (const dir of [1, -1]) for (let vi = 0; vi < 5; vi++) {
      const v = ST[vi]; let { x, y, a } = e.p, ok = true; let rx = x - Math.cos(a) * ax / 2, ry = y - Math.sin(a) * ax / 2; const dd = dir * D / 3, w = dd * TG[vi];
      for (let i = 0; i < 3 && ok; i++) { rx += Math.cos(a + w / 2) * dd; ry += Math.sin(a + w / 2) * dd; a += w; x = rx + Math.cos(a) * ax / 2; y = ry + Math.sin(a) * ax / 2; if (lov(x, y, a)) ok = false; }
      if (!ok) continue; const p = { x, y, a, L: st.L, l: st.l, tip: st.tip }; if (seen.has(key(p, dir))) continue; const g = e.g + D * (dir < 0 ? 1.25 : 1) + (e.dir && e.dir !== dir ? 70 : 0) + Math.abs(v - e.v) * 3; push({ p, g, f: g + 1.25 * h(p), dir, v, par: e }); }
  }
  return null;
}
function drumul(N, marg, max) {
  let A = null, p = '', ram = N.bil.slice(), it = 0; const Z = { ...M.TIP[N.st.tip], ...N.st }; while (ram.length) { const c = A || N.st, hh = harta(N, c.x, c.y, M.TIP[N.st.tip].l); ram.sort((a, b) => hh(a.x, a.y) - hh(b.x, b.y)); const r = solve(N, marg, max, A, ram[0]); if (!r) return null; A = { x: r.A.x, y: r.A.y, a: r.A.a }; p += r.p; it += r.it; const dr = M.drum({ ...N, p }); ram = ram.filter(b => !dr.some(q => M.rotund({ ...Z, ...q }, { ...b, r: 9 }))); }
  const r = solve(N, marg, max, A); if (!r) return null; p += r.p; let man = 0, d = 0; for (const c of p) { const q = c < 'f' ? 1 : -1; if (q !== d) { man++; d = q; } } return { p, man, it: it + r.it };
}

/* ---------- locurile. d = 0–7, cât de greu; întorc nivelul scris scurt (vezi expand în motor.js) ---------- */
const loc = (d, L = 90, l = 44) => [L + [18, 16, 14, 12, 10, 9, 6, 5][d], l + [15, 14, 13, 12, 11, 10, 8, 7][d]];
/* rânduri de mașini pline, cu un singur loc liber. fel: m mall, n plajă, z zăpadă, g garaj */
function randuri(d, fel) {
  const nl = d < 2 ? 2 : d < 5 ? al([2, 3]) : 3, nr = [8, 8, 9, 9, 10, 10, 11, 11][d] - (nl === 3 ? 1 : 0), al1 = d > 5 ? 118 : 128, P = 62, w = 32 + nl * (al1 + 196) + 4, sus = 136, h = sus + nr * P + 136, sp = d > 0 && da(.35 + d * .06), dub = fel !== 'g' && d === 3, ob = [], X = [], li = []; let x = 18;
  for (let i = 0; i < nl; i++) { X.push(x + 49); x += 98; li.push(x + al1 / 2); x += al1; X.push(x + 49); x += 98; }
  const sf = X.slice(1).filter((_, i) => i > 0), c = al(X.slice(nl > 1 ? 1 : 0)), rd = ri(1, nr - 1), prim = X.indexOf(c), dir = prim % 2 ? 0 : 180, gol = [], [L, l] = loc(d);
  X.forEach((q, i) => { for (let r = 0; r < nr; r++) { const y = sus + 31 + r * P; if (q === c && r === rd) continue; const z = zarR(d); if (fel === 'n' && z < .22) ob.push(['u', q + (i % 2 ? 6 : -6), y, 22]); else if (fel === 'z' && z < .12) ob.push(['o', q, y, 15]); else if (fel === 'z' && z < .2) ob.push(['e', q, y, 24]); else if (fel === 'g' && z < .1) ob.push(['z', q, y, 26, 26, 'l']); else ob.push(['m', q, y, al([0, 180])]); } });
  // capetele rândurilor duble: insule verzi sau stâlpi; la greu, un capăt se închide, deci ocolești
  for (let i = 0; i + 1 < nl; i++) { const q = (X[2 * i + 1] + X[2 * i + 2]) / 2; for (const y of [sus - 12, sus + nr * P + 12]) ob.push(['z', q, y, 190, 18, fel === 'g' ? 'l' : fel === 'n' ? 'r' : 'g']); if (d > 3 && i === 0 && da(.7)) { const jos = da(.5), y = jos ? h - 62 : 62; ob.push(['z', q, y, 22, 92, fel === 'g' ? 'l' : fel === 'z' ? 'g' : 'g']); } }
  const st = prim < 2 * Math.ceil(nl / 2) ? [w - 70, h - 62, 180] : [70, h - 62, 0]; const n = { q: fel, w, h, v: 1, k: fel === 'g' ? 23 : 19, st: [...st, 0], t: [c, sus + 31 + rd * P, sp ? dir + 180 : dir, Math.min(L, 104), Math.min(l, 57), sp || da(.5) ? 1 : 0], ob }; if (Math.hypot(n.t[0] - st[0], n.t[1] - st[1]) < [430, 470, 500, 540, 560, 600, 620, 640][d]) return null; if (d > 4) for (const a of li) if (da(.5)) ob.push(['c', a + ri(-45, 45), sus + ri(1, nr - 1) * P]); if (d >= 4 && fel !== 'g') n.me = [['r', al([66, h - 66]), 60, w - 60, ri(26, 36), al([-1, 1])]]; return n;
}
const zarR = () => R();
/* orașul: curți cu case și străzi între ele; locul e o intrare tăiată într-o curte */
function oras(d, livrari) {
  const D = 118, nc = d < 2 ? 2 : al([2, 3]), nr = d < 1 ? 2 : d < 5 ? 3 : 4, bw = nc === 3 ? 170 : 210, bh = [170, 165, 165, 160, 150, 150, 150, 150][d], w = nc * bw + (nc + 1) * D + 24, h = nr * bh + (nr + 1) * D + 24, x0 = i => 12 + D + i * (bw + D), y0 = j => 12 + D + j * (bh + D), duba = livrari || d === 3, T = duba ? M.TIP.duba : M.TIP.mica, [L, l] = loc(d, T.L, T.l), ob = [], ci = ri(0, nc - 1), cj = d < 2 ? 0 : ri(0, nr - 2), sp = da(.25 + d * .08);
  const lat = al(['j', 's', 'd', 'st']), bz = L + 12; for (let i = 0; i < nc; i++) for (let j = 0; j < nr; j++) { const x = x0(i), y = y0(j); if (i !== ci || j !== cj) { ob.push(['z', x + bw / 2, y + bh / 2, bw, bh, 'g']); continue; } }
  const x = x0(ci), y = y0(cj), g = l + 12; let t; const Z = (a, b, c, e) => { if (c - a > 8 && e - b > 8) ob.push(['z', (a + c) / 2, (b + e) / 2, c - a, e - b, 'g']); };
  if (lat === 'j' || lat === 's') { const m = x + bw / 2 + ri(-bw / 5, bw / 5), jos = lat === 'j', a = jos ? y + bh - bz : y, b = jos ? y + bh : y + bz; Z(x, y, m - g / 2, y + bh); Z(m + g / 2, y, x + bw, y + bh); if (bh - bz > 14) jos ? Z(m - g / 2, y, m + g / 2, a) : Z(m - g / 2, b, m + g / 2, y + bh); t = [m, (a + b) / 2, (jos ? -90 : 90) + (sp ? 180 : 0)]; }
  else { const m = y + bh / 2 + ri(-bh / 6, bh / 6), dr = lat === 'd', a = dr ? x + bw - bz : x, b = dr ? x + bw : x + bz; Z(x, y, x + bw, m - g / 2); Z(x, m + g / 2, x + bw, y + bh); dr ? Z(x, m - g / 2, a, m + g / 2) : Z(b, m - g / 2, x + bw, m + g / 2); t = [(a + b) / 2, m, (dr ? 180 : 0) + (sp ? 180 : 0)]; }
  // străzi închise (lucrări): fac drumul mai lung
  const inch = d < 1 ? 0 : d < 4 ? 1 : 2; for (let q = 0; q < inch; q++) { if (da(.5) && nr > 1) { const j = ri(0, nr), i = ri(0, nc - 1), yy = 12 + D / 2 + j * (bh + D), xx = x0(i) + bw / 2; for (const e of [-42, -14, 14, 42]) ob.push(['c', xx, yy + e]); } else { const i = ri(0, nc), j = ri(0, nr - 1), xx = 12 + D / 2 + i * (bw + D), yy = y0(j) + bh / 2; for (const e of [-42, -14, 14, 42]) ob.push(['c', xx + e, yy]); } }
  const dr = []; for (let i = 0; i <= nc; i++) { const X = 12 + D / 2 + i * (bw + D); dr.push([D, [[X, 12 + D / 2], [X, h - 12 - D / 2]]]); } for (let j = 0; j <= nr; j++) { const Y = 12 + D / 2 + j * (bh + D); dr.push([D, [[12 + D / 2, Y], [w - 12 - D / 2, Y]]]); }
  dr.push([g - 8, lat === 'j' ? [[t[0], t[1]], [t[0], t[1] + bz / 2]] : lat === 's' ? [[t[0], t[1]], [t[0], t[1] - bz / 2]] : lat === 'd' ? [[t[0], t[1]], [t[0] + bz / 2, t[1]]] : [[t[0], t[1]], [t[0] - bz / 2, t[1]]]]);
  const n = { q: 'o', w, h, k: livrari ? 25 : 20, d: dr, st: [al([12 + D / 2, w - 12 - D / 2]), h - 86, -90, duba ? 1 : 0], t: [...t, L, l, sp || da(.6) ? 1 : 0], ob };
  if (livrari) { const nb = d < 3 ? 2 : 3; n.b = []; for (let c = 0; n.b.length < nb && c < 60; c++) { const X = 12 + D / 2 + ri(0, nc) * (bw + D), Y = 12 + D / 2 + ri(0, nr) * (bh + D), p = da(.5) ? [X + al([-30, 30]), Y + bh / 2 + D / 2] : [X + bw / 2 + D / 2, Y + al([-30, 30])]; if (p[0] < w - 30 && p[1] < h - 30 && n.b.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > 230) && Math.hypot(p[0] - n.st[0], p[1] - n.st[1]) > 160) n.b.push(p.map(Math.round)); } if (n.b.length < nb) return null; }
  else if (d > 3 && nr > 2) { const Y = 12 + D / 2 + ri(1, nr - 1) * (bh + D); n.me = [['a', Y - 29, ri(48, 66), -1, ri(100, w)], ['a', Y + 29, ri(48, 66), 1, ri(-50, w - 200)]]; }
  return n;
}
/* portul: șiruri de containere cu treceri când la stânga, când la dreapta, iar sus feribotul, între ape */
function port(d) {
  const w = [560, 600, 620, 660, 680, 700, 720, 720][d], nr = [2, 2, 3, 3, 3, 4, 4, 4][d], tr = [124, 118, 112, 106, 102, 98, 92, 88][d], pas = 172, h = 330 + nr * pas + 40, fx = ri(150, w - 150), ob = [], [L, l] = loc(d), fl = 118, sp = d > 0 && da(.3 + d * .07);
  ob.push(['z', (16 + fx - fl / 2) / 2, 118, fx - fl / 2 - 16, 204, 'a'], ['z', (w - 16 + fx + fl / 2) / 2, 118, w - 16 - fx - fl / 2, 204, 'a']); let st = da(.5);
  for (let r = 0; r < nr; r++) { const y = 350 + r * pas, gx = st ? ri(70, 130) + tr / 2 - 40 : w - ri(70, 130) - tr / 2 + 40; st = !st; const plin = (a, b) => { for (let x = a; x < b - 20;) { const q = Math.min(88, b - x); ob.push(['z', Math.round(x + q / 2), y, Math.round(q - 3), 40, 'k']); if (d > 1 && da(.4)) ob.push(['z', Math.round(x + q / 2), y + al([-1, 1]) * 41, Math.round(q - 3), 38, 'k']); x += q; } }; if (gx - tr / 2 > 40) plin(18, gx - tr / 2); if (w - gx - tr / 2 > 40) plin(gx + tr / 2, w - 18); }
  const n = { q: 'p', w, h, k: 21, st: [st ? 80 : w - 80, h - 75, -90, 0], t: [fx, 84, sp ? 90 : -90, L, l, 1], ob, d: [[fl - 14, [[fx, 40], [fx, 240]]]] }; if (d > 2) n.me = [['b', fx, 236, fl, 0, 2.8, 2.4, +(R() * 5).toFixed(1)]]; for (let q = 0; q < d; q++) ob.push(['c', ri(40, w - 40), ri(250, h - 160)]); return n;
}
/* pădurea (f) sau pădurea iarna (z): un drum șerpuit printre copaci */
function padure(d, iarna) {
  const w = [560, 600, 640, 680, 720, 740, 760, 780][d], np = [3, 4, 4, 5, 5, 6, 6, 7][d], pas = [200, 185, 180, 175, 165, 160, 155, 150][d], h = 190 + np * pas + 60, hw = [58, 54, 52, 50, 47, 45, 42, 40][d], ob = [], p = []; let st = da(.5); const X0 = ri(180, w - 180); p.push([X0, h - 60], [X0, h - 150]);
  for (let i = 1; i < np; i++) { p.push([st ? ri(80, 170) : w - ri(80, 170), Math.round(h - 150 - i * pas + ri(-15, 15))]); st = !st; } const fx = ri(140, w - 140); p.push([fx, 200], [fx, 80]);
  // colțurile rotunjite (Chaikin)
  let c = p; for (let k = 0; k < 3; k++) { const q = [c[0]]; for (let i = 0; i < c.length - 1; i++) { const [a, b] = [c[i], c[i + 1]]; q.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } q.push(c[c.length - 1]); c = q; }
  const dist = (x, y) => { let m = 1e9; for (let i = 0; i < c.length - 1; i++) { const [a, b] = [c[i], c[i + 1]], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y)); } return m; };
  const T = [], pune = (x, y, r) => { if (x < r + 14 || y < r + 14 || x > w - r - 14 || y > h - r - 14 || T.some(q => Math.hypot(q[0] - x, q[1] - y) < q[2] + r + 1)) return; T.push([x, y, r]); ob.push([iarna ? da(.12) ? 'o' : 'e' : da(.75) ? 't' : 'e', Math.round(x), Math.round(y), r]); };
  for (let e = 0; e < 5200 && T.length < 260; e++) { const x = R() * w, y = R() * h, q = dist(x, y), r = ri(15, 25); if (q > hw + r && q < hw + r + (e < 3800 ? 16 : 400)) pune(x, y, r); }
  const [L, l] = loc(d), sp = d > 1 && da(.35), n = { q: iarna ? 'z' : 'f', w, h, k: 22, st: [X0, h - 72, -90, 0], t: [fx, 82, sp ? 90 : -90, L, l, sp || da(.5) ? 1 : 0], ob, d: [[Math.round(hw * 2 - 8), c.filter((_, i) => i % 2 === 0 || i === c.length - 1).map(q => q.map(Math.round))]] };
  if (sp) n.d.push([Math.round(hw * 2.6), [[fx, 215], [fx, 216]]]); if (d > 1) { const q = c[Math.floor(c.length * .45)]; n.me = [['r', Math.round(q[1]), Math.round(q[0] - 90), Math.round(q[0] + 90), ri(22, 32), 1]]; } return n;
}
/* poligonul: treci pe la fiecare steguleț, printre conuri, apoi parchezi */
function poligon(d) {
  const w = 620, h = [640, 720, 760, 820, 880, 920, 960, 960][d], nb = [1, 2, 2, 3, 3, 4, 4, 4][d], ob = [], b = [], po = [68, 64, 60, 57, 54, 52, 50, 49][d], [L, l] = loc(d), par = d > 1 && da(.5), sp = da(.5);
  const ben = (h - 330) / nb; for (let i = 0; i < nb; i++) { const x = ri(110, w - 110), y = Math.round(h - 200 - i * ben - ben * .2 * R()), cul = da(.35); b.push([x, y]); const c = cul ? [[0, -po / 2 - 9], [0, po / 2 + 9]] : [[-po / 2 - 9, 0], [po / 2 + 9, 0]]; c.forEach(q => { ob.push(['c', Math.round(x + q[0]), Math.round(y + q[1])]); for (const e of [-1, 1]) ob.push(['c', Math.round(x + q[0] + (cul ? e * 24 : Math.sign(q[0]) * (e > 0 ? 18 : 36))), Math.round(y + q[1] + (cul ? 0 : 0))]); }); }
  const v = [], ca = (x, y) => v.some(q => q[0] === x && q[1] === y) || (v.push([x, y]), 0); for (let i = ob.length - 1; i >= 0; i--) if (ca(ob[i][1], ob[i][2])) ob.splice(i, 1);
  const n = { q: 's', w, h, k: 24, st: [ri(100, w - 100), h - 72, -90, 0], ob, b }; if (par) { const x = ri(200, w - 200), g = [48, 46, 44, 40, 36, 32, 26, 24][d]; n.t = [x, 48, da(.5) ? 0 : 180, 90 + g, 52, 0]; ob.push(['m', x - 90 - g / 2 - 6, 48, 0], ['m', x + 90 + g / 2 + 6, 48, 0]); for (const q of [x - 200 - g / 2, x + 200 + g / 2]) if (q > 65 && q < w - 65) ob.push(['m', Math.round(q), 48, 0]); }
  else { const x = ri(140, w - 140), g = (l + 14) / 2; n.t = [x, 80, sp ? 90 : -90, L, l, 1]; for (const e of [-1, 1]) ob.push(['z', x + e * (g + 8), 82, 14, 124, 'l']); for (const q of [x - g - 90, x - g - 160, x + g + 90, x + g + 160]) if (q > 50 && q < w - 50) ob.push(['m', Math.round(q), 74, 90]); }
  for (let i = 0; i < d + 5; i++) ob.push(['c', ri(40, w - 40), ri(190, h - 160)]); for (let i = 0, c = 0; i < 9 && c < 60; c++) { const q = ['t', al([36, w - 36]) + ri(-6, 6), ri(180, h - 150), ri(13, 18)]; if (ob.some(o => Math.hypot(o[1] - q[1], o[2] - q[2]) < (o[3] || 7) / 1 + 40) || b.some(o => Math.hypot(o[0] - q[1], o[1] - q[2]) < 70)) continue; ob.push(q); i++; } return n;
}
/* podurile: ape de-a latul, cu poduri înguste */
function poduri(d) {
  const w = [480, 520, 560, 600, 620, 640, 660, 660][d], na = [1, 2, 2, 2, 3, 3, 3, 3][d], lp = [92, 84, 78, 74, 70, 69, 67, 68][d], ap = [90, 100, 110, 120, 130, 130, 140, 150][d], uscat = 190, h = 200 + na * (ap + uscat) + 60, ob = [], dr = [], [L, l] = loc(d), px = [], sp = d > 1 && da(.4); let y = 200;
  for (let i = 0; i < na; i++) { let x; do x = ri(80, w - 80); while (px.length && Math.abs(px[px.length - 1] - x) < 130); px.push(x); const c = y + ap / 2; ob.push(['z', (14 + x - lp / 2) / 2, c, x - lp / 2 - 14, ap, 'a'], ['z', (w - 14 + x + lp / 2) / 2, c, w - 14 - x - lp / 2, ap, 'a']); dr.push([lp - 8, [[x, y - 6], [x, y + ap + 6]]]); y += ap + uscat; }
  const sx = ri(90, w - 90), tx = ri(80, w - 80), n = { q: 'l', w, h, k: 26, st: [sx, h - 72, -90, 0], t: [tx, 84, sp ? 90 : -90, L, l, sp || da(.5) ? 1 : 0], ob, d: dr }; if (d > 1) n.me = [['b', px[na - 1], 200 + (na - 1) * (ap + uscat) + ap + 6, lp, 0, 2.8, 2.4, +(R() * 5).toFixed(1)]];
  for (let i = 0, c = 0; i < 6 + d * 2 && c < 200; c++) { const b = ri(0, na), y0 = b ? 200 + (b - 1) * (ap + uscat) + ap : 14, y1 = b ? y0 + uscat : 200, r = ri(14, 21), q = [ri(36, w - 36), ri(y0 + r + 6, y1 - r - 6), r]; if (ob.some(o => o[3] < 40 && Math.hypot(o[1] - q[0], o[2] - q[1]) < o[3] + r + 64) || px.some((x, i) => Math.abs(x - q[0]) < lp / 2 + r + 26)) continue; ob.push([al(['t', 'e']), ...q]); i++; } return n;
}
/* ---------- verificarea ---------- */
const at = (a, b, m) => a.r && b.r ? Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r + m : a.r ? M.rotund(b, a, m) : b.r ? M.rotund(a, b, m) : M.drept(a, b, m);
function buna(n) {
  const N = M.expand(n); M.lume(N); const A = { ...N.st, ...M.TIP[N.st.tip] }, o = N.ob; if (M.atinge(A, o, 6) || M.atinge({ ...A, x: N.t.x, y: N.t.y, a: N.t.a }, o, 2)) return null;
  // conurile puse la întâmplare pot cădea peste ceva: le scoatem
  const m = n.ob.length; n.ob = n.ob.filter((q, i) => q[0] !== 'c' || !n.ob.some((_, j) => j !== i && o[j].f !== 'c' && at(o[i], o[j], 5)) && !at(o[i], N.t, 5) && !at(o[i], A, 12)); const P = n.ob.length === m ? N : M.expand(n);
  for (let i = 0; i < P.ob.length; i++) for (let j = 0; j < i; j++) { const a = P.ob[i], b = P.ob[j]; if ((a.f === 'm' || b.f === 'm') && at(a, b, a.f === 'm' && b.f === 'm' ? 4 : 1)) return null; } for (const b of P.bil) if (P.ob.some(q => at(q, { ...b, r: 15 }, 1)) || at({ ...b, r: 15 }, A, 20)) return null;
  for (const q of P.mers) if (q.f === 'b' && (at(M.brat({ ...q, r: 0 }), A, 12) || at(M.brat({ ...q, r: 0 }), P.t, 4))) return null; return P;
}
const K = { m: d => randuri(d, 'm'), n: d => randuri(d, 'n'), z: d => randuri(d, 'z'), g: d => randuri(d, 'g'), o: d => oras(d), l: d => oras(d, true), p: port, f: d => padure(d), i: d => padure(d, true), s: poligon, a: poduri };
/* ordinea: litera = felul locului, numărul = parcare mică din PKN.c; două la rând nu seamănă niciodată */
const PLAN = [[0, 'a', 4, 'f', 6, 'm', 's', 8, 'o', 'n'], [10, 'i', 'g', 12, 'p', 'o', 15, 'm', 'l', 's'], [22, 'n', 'a', 'o', 26, 'f', 'g', 'm', 13, 'p'], [35, 'l', 'z', 38, 's', 'i', 'p', 32, 'o', 'g'], [44, 'o', 'f', 42, 'm', 'a', 47, 'l', 'n', 'p'], [50, 'g', 'i', 52, 'o', 's', 'a', 55, 'z', 'l'], [60, 'p', 63, 'o', 64, 'g', 'f', 66, 's', 'm'], [70, 'a', 73, 'l', 'g', 75, 'p', 'i', 78, 'o']];
const doar = process.argv[2], N8 = PLAN.flat();
if (doar === undefined) { const cp = require('child_process'); (async () => { const l = N8.map((q, i) => typeof q === 'string' ? i : -1).filter(i => i >= 0), unu = async () => { while (l.length) { const q = l.shift(); await new Promise(ok => cp.spawn(process.execPath, [__filename, q], { stdio: 'inherit' }).on('close', ok)); } }; await Promise.all([unu(), unu()]); gata(); })(); }
else if (doar === 'gata') gata();
else {
  const nr = +doar, f = '/tmp/pkm_' + nr + '.json', d = Math.floor(nr / 10), t0 = Date.now(); if (!fs.existsSync(f)) {
    S = 31000 + nr * 1291; let best = null, bune = 0, c = 0; while (bune < 2 && c++ < 3000 && Date.now() - t0 < (best ? 25e3 : 150e3)) { const n = K[N8[nr]](d); if (!n) continue; if (d > 5) n.x = 1; const N = buna(n); if (!N) continue; const mg = [5, 5, 5, 4.5, 4, 4, 3, 2.5][d], r = drumul(N, mg, 160000); if (!r || r.man > (d < 2 && N8[nr] !== 'l' ? d + 2 : 12)) continue;
      n.par = r.man; n.p = r.p; const Z = M.expand(n), dr = M.drum(Z), T = M.TIP[Z.st.tip], u = { ...Z.st, ...T, ...dr[dr.length - 1] }; if (!M.parcat(u, Z.t) || dr.some(q => M.atinge({ ...T, ...q }, Z.ob, mg - .6)) || Z.bil.some(b => !dr.some(q => M.rotund({ ...T, ...q }, { ...b, r: 9 })))) continue; bune++; const s = r.man * 90 + r.p.length; if (!best || s > best.s) best = { s, n }; }
    if (!best) { console.log('NIMIC', nr, N8[nr], c); process.exit(1); } if (nr % 2) best.n.o = 1; fs.writeFileSync(f, JSON.stringify(best.n)); console.log(nr + 1, N8[nr], 'încercări', c, 'manevre', best.n.par, 'pași', best.n.p.length, best.n.w + '×' + best.n.h, ((Date.now() - t0) / 1000).toFixed(0) + 's'); } }
function gata() {
  const l = N8.map((q, i) => typeof q === 'string' ? fs.readFileSync('/tmp/pkm_' + i + '.json', 'utf8') : String(q)); let s = fs.readFileSync(F, 'utf8').replace(/\n\/\* mari \*\/[\s\S]*?\n\/\* gata mari \*\//, ''); const cap = '\nif (typeof module'; s = s.replace(cap, () => '\n/* mari */\nPKN.m = [\n' + l.join(',\n') + '];\n/* gata mari */' + cap); fs.writeFileSync(F, s); console.log('scris', l.length, Math.round(s.length / 1024) + ' KB');
}
