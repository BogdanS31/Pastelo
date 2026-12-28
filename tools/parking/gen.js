/* Face nivelurile jocului Parking (parking/niveluri.js): le așază la întâmplare după câteva tipare, apoi un căutător de drum
   conduce mașina cu regulile adevărate ale jocului și păstrează doar ce se poate parca, cu loc de rezervă. Rulare: node tools/parking/gen.js  (câteva minute) */
const M = require('../../parking/motor.js'), fs = require('fs'), path = require('path'), { W, H } = M;
let S = 1; const R = () => { S = (S * 48271) % 2147483647; return S / 2147483647; }, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), al = a => a[Math.floor(R() * a.length)], da = p => R() < p;
const X5 = [66, 128, 190, 252, 314], T = (y, x, r) => ['t', x, y, r];
const VR = { oglinda: n => n };

/* aceeași verificare ca M.atinge, scrisă fără liste, de vreo zece ori mai rapidă (drumul găsit e verificat la sfârșit cu cea adevărată) */
function repede(ob, L, l, m) {
  const h = L / 2 + m, k = l / 2 + m, F = Math.abs, O = ob.map(o => o.r ? [o.x, o.y, (o.r + m) ** 2, o.r + m] : [o.x, o.y, 0, 0, Math.cos(o.a), Math.sin(o.a), o.L / 2, o.l / 2, Math.hypot(o.L, o.l) / 2]), hl = L / 2, kl = l / 2, RZ = Math.hypot(h, k), a0 = M.BORD, a1 = W - M.BORD, a2 = H - M.BORD;
  return (x, y, a) => {
    const c = Math.cos(a), s = Math.sin(a), ex = h * F(c) + k * F(s), ey = h * F(s) + k * F(c); if (x - ex < a0 || y - ey < a0 || x + ex > a1 || y + ey > a2) return true;
    for (const o of O) { const dx = o[0] - x, dy = o[1] - y, u = dx * c + dy * s, v = dy * c - dx * s; if (o[2]) { const p = Math.max(0, F(u) - hl), q = Math.max(0, F(v) - kl); if (p * p + q * q < o[2]) return true; continue; }
      if (dx * dx + dy * dy > (RZ + o[8]) ** 2) continue; const C = F(c * o[4] + s * o[5]), Z = F(s * o[4] - c * o[5]); if (F(u) >= h + o[6] * C + o[7] * Z || F(v) >= k + o[6] * Z + o[7] * C) continue; const p = F(dx * o[4] + dy * o[5]), q = F(dy * o[4] - dx * o[5]); if (p >= o[6] + h * C + k * Z || q >= o[7] + h * Z + k * C) continue; return true; }
    return false; };
}
/* ---------- căutătorul de drum (hybrid A*) ---------- */
function solve(n, marg, max = 350000) {
  const st = { ...n.st, ...M.TIP[n.st.tip] }, t = n.t, D = M.PAS, ST = M.VOL.map(k => k * M.VMAX);
  const key = (p, g) => (((p.x / 7 | 0) * 80 + (p.y / 7 | 0)) * 60 + ((Math.round(M.norm(p.a) / (6 * M.G)) + 60) % 60)) * 2 + (g > 0 ? 1 : 0);
  const heap = [], push = e => { let i = heap.push(e) - 1; while (i) { const q = (i - 1) >> 1; if (heap[q].f <= e.f) break; heap[i] = heap[q]; i = q; } heap[i] = e; };
  const pop = () => { const r = heap[0], e = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1].f < heap[c].f) c++; if (heap[c].f >= e.f) break; heap[i] = heap[c]; i = c; } heap[i] = e; } return r; };
  const h = p => Math.hypot(p.x - t.x, p.y - t.y) + M.abatere(p, t) * 25, seen = new Set(); push({ p: st, g: 0, f: h(st), dir: 0, v: 0, par: null }); let it = 0; const c = Math.cos(t.a), s = Math.sin(t.a), lov = repede(n.ob, st.L, st.l, marg), ax = M.TIP[n.st.tip].ax, TG = ST.map(v => Math.tan(v) / ax);
  while (heap.length && it++ < max) {
    const e = pop(); if (e.dir) { const k = key(e.p, e.dir); if (seen.has(k)) continue; seen.add(k); }
    const dx = e.p.x - t.x, dy = e.p.y - t.y;
    if (M.abatere(e.p, t) < 5 * M.G && Math.abs(dy * c - dx * s) < 4.5 && Math.abs(dx * c + dy * s) < Math.max(5, (t.L - st.L) / 2 - 1) && M.parcat(e.p, t)) {
      let q = e, w = '', man = 0, d = 0, len = 0; const l = []; for (; q; q = q.par) l.push(q); l.reverse(); for (const q of l) if (q.dir) { len += D; w += String.fromCharCode(97 + (q.dir > 0 ? 0 : 5) + ST.indexOf(q.v)); if (q.dir !== d) { man++; d = q.dir; } } return { man, len, it, p: w };
    }
    for (const dir of [1, -1]) for (let vi = 0; vi < 5; vi++) {
      const v = ST[vi]; let { x, y, a } = e.p, ok = true; let rx = x - Math.cos(a) * ax / 2, ry = y - Math.sin(a) * ax / 2; const dd = dir * D / 3, w = dd * TG[vi];
      for (let i = 0; i < 3 && ok; i++) { rx += Math.cos(a + w / 2) * dd; ry += Math.sin(a + w / 2) * dd; a += w; x = rx + Math.cos(a) * ax / 2; y = ry + Math.sin(a) * ax / 2; if (lov(x, y, a)) ok = false; }
      if (!ok) continue; const p = { x, y, a, L: st.L, l: st.l, tip: st.tip }; if (seen.has(key(p, dir))) continue; const g = e.g + D * (dir < 0 ? 1.1 : 1) + (e.dir && e.dir !== dir ? 70 : 0) + Math.abs(v - e.v) * 3; push({ p, g, f: g + 1.15 * h(p), dir, v, par: e }); }
  }
  return null;
}

/* ---------- tiparele ---------- */
const sus = (y, fara, a, p = .08) => X5.map((x, i) => fara.includes(i) || da(p) ? 0 : ['m', x, y, a]).filter(Boolean);
const lat = (x, y0, n, fara, a, pas = 62, p = .08) => Array.from({ length: n }, (_, i) => fara.includes(i) || da(p) ? 0 : ['m', x, y0 + i * pas, a]).filter(Boolean);
function decor(n, k) { for (let i = 0; i < k; i++) n.ob.push(da(.5) ? ['c', ri(50, 330), ri(150, 420)] : ['t', al([38, 342, ri(60, 320)]), ri(150, 500), ri(12, 19)]); return n; }
const SENS = { nu: [0, 0], fata: [1, 0], spate: [1, 1] };
/* locuri drepte pe rândul de sus sau de jos */
function drept(c, sens = 'nu') {
  const jos = sens === 'spate' && da(.5), i = ri(0, 4), y = jos ? 466 : 74, inn = jos ? 90 : -90, [q, sp] = SENS[sens], a = sp ? -inn : inn;
  const st = jos ? al([[ri(60, 320), ri(180, 230), 90], [66, ri(260, 320), 0], [314, ri(260, 320), 180]]) : al([[ri(60, 320), ri(400, 460), -90], [ri(60, 320), ri(420, 460), -90], [66, ri(280, 420), 0], [314, ri(280, 420), 180]]);
  const n = { k: sp ? 4 : 0, st: [...st, 0], t: [X5[i], y, a, 100, 58, q], ob: sus(y, [i], al([-90, 90])) }; if (jos && da(.7)) n.ob.push(...sus(74, [], -90, .25)); else if (!jos && da(.35)) n.ob.push(...sus(480, [0, 1, 2, 3, 4].filter(j => Math.abs(X5[j] - st[0]) < 80), -90, .2).filter(o => Math.abs(st[1] - 480) > 200 || Math.abs(o[1] - st[0]) > 75)); return decor(n, c);
}
/* locuri pe partea dreaptă (oglinda le duce și în stânga) */
function lateral(c, sens = 'nu', tip = 0, vecini = da(.4)) {
  const pas = tip ? 70 : 62, nr = tip ? 5 : 6, y0 = ri(80, 110), i = ri(0, nr - 1), [q, sp] = SENS[sens], ty = y0 + i * pas, x = tip ? 304 : 310;
  const st = al([[ri(70, vecini ? 200 : 170), 455, -90], [ri(70, vecini ? 200 : 170), 80, 90]]); if (vecini) st[0] = ri(165, 200);
  const n = { k: tip ? 7 : sp ? 4 : 1, st: [...st, tip], t: [x, ty, sp ? 180 : 0, tip ? 124 : 100, tip ? 63 : 58, q], ob: lat(tip ? 314 : 312, y0, nr, [i], al([0, 180]), pas) }; if (vecini) n.ob.push(...lat(66, ri(80, 120), 6, [], al([0, 180]), 62, .25)); return decor(n, c);
}
function oblic(c, sens = 'nu') {
  const [q, sp] = SENS[sens], u = al([-45, -45, -55, 45]), y0 = u > 0 ? ri(110, 130) : ri(100, 120), i = ri(0, 3), pas = u === -55 ? 80 : 88, st = u > 0 ? [ri(70, 130), 80, 90] : [ri(70, 130), 460, -90], a = sp ? u + 180 : u;
  const n = { k: sp ? 4 : 2, st: [...st, 0], t: [288, y0 + i * pas, a, 100, 58, q], ob: Array.from({ length: 4 }, (_, j) => j === i || da(.08) ? 0 : ['m', 288, y0 + j * pas, u]).filter(Boolean) }; return decor(n, c);
}
function paralel(L, ins, tip = 0) {
  const ty = ri(200, 330), n = { k: L < 128 ? 9 : 5, st: [ins ? 268 : ri(180, 268), al([460, 465]), -90, tip], t: [334, ty, -90, L + (tip ? 26 : 0), tip ? 58 : 52, da(.5) ? 1 : 0], ob: [] }, g = n.t[3] / 2 + 50;
  for (let y = ty - g; y > 60; y -= 98) n.ob.push(['m', 334, y, al([-90, 90])]); for (let y = ty + g; y < 478; y += 98) n.ob.push(['m', 334, y, al([-90, 90])]);
  if (ins) { const w = ins; n.ob.push(['z', 20 + w / 2, ri(260, 280), w, ri(330, 440)]); } else if (da(.6)) n.ob.push(...lat(66, ri(80, 110), 6, [], 0, 62, .3)); return n;
}
function flori(sens = 'nu', c = 1) {
  const [q, sp] = SENS[sens], i = al([0, 1, 4]), y1 = ri(340, 365), y2 = ri(200, 222), w1 = ri(165, 200), w2 = ri(165, 195), n = { k: 3, st: [ri(50, 120), 465, -90, 0], t: [X5[i], 74, sp ? 90 : -90, 100, 58, q], ob: [...sus(74, [i], -90), ['z', 18 + w1 / 2, y1, w1, 24], ['z', 362 - w2 / 2, y2, w2, 24]] }; return decor(n, c);
}
function intors(c) {
  const u = ri(0, 1), n = { k: 8, st: [ri(118, 132), 440, -90, 0], t: [ri(248, 262), 440, 90, 100, 56, 1], ob: [['z', 190, 425, 14, ri(150, 200)], ['z', 190, ri(80, 104), 340, ri(110, 164)], ['z', 44, 440, 48, 160], ['z', 336, 440, 48, 160]] }; if (u) n.ob.push(['t', 40, 240, 19], ['t', 340, 240, 19]); return decor(n, c);
}
function garaj(c, tip = 0) {
  const n = { k: 11, g: 1, st: [ri(56, 70), 80, 90, tip], t: [312, tip ? 446 : 452, -90, tip ? 124 : 104, tip ? 62 : 56, 1], ob: [['z', tip ? 270 : 272, 450, 14, 148], ['z', tip ? 354 : 352, 450, 14, 148]] }; if (da(.7)) n.ob.push(['z', ri(140, 170), ri(150, 200), 14, ri(150, 220)]); if (da(.7)) n.ob.push(['z', ri(100, 125), 455, ri(150, 208), ri(80, 120)]); return decor(n, c);
}
/* ce se mișcă */
function rate(n, k) { const y = [ri(300, 350), ri(190, 235)]; n.me = []; for (let i = 0; i < k; i++) { const f = da(.5); n.me.push(['r', y[i], ri(36, 50), ri(325, 344), ri(24, 38), f ? 1 : -1]); } n.k = 6; return n; }
function strada(n, k) { const a = 205, m = [['a', 238, ri(52, 74), 1, ri(-60, 200)], ['a', 302, ri(58, 86), -1, ri(180, 420)]]; if (k > 2) m.push(['a', 238, m[0][2], 1, m[0][4] + 230]); n.me = m.slice(0, k); n.s = [a, 335]; n.k = 10; n.ob = n.ob.filter(o => o[2] > 370 || o[2] < 170); return n; }

/* ---------- verificarea și alegerea ---------- */
const bun = n => {
  const N = M.expand(n), s = { ...N.st, ...M.TIP[N.st.tip] }, o = N.ob; if (M.atinge(s, o, 7) || M.atinge({ ...s, x: N.t.x, y: N.t.y, a: N.t.a }, o, 1.5)) return null;
  const at = (a, b, m) => a.r && b.r ? Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r + m : a.r ? M.rotund(b, a, m) : b.r ? M.rotund(a, b, m) : M.drept(a, b, m);
  for (let i = 0; i < o.length; i++) { if (o[i].f === 'm' && M.colt(o[i]).some(([x, y]) => x < 14 || y < 14 || x > W - 14 || y > H - 14)) return null; for (let j = 0; j < i; j++) if (at(o[i], o[j], 5)) return null; if (o[i].f !== 'm' && at(o[i], { ...N.t, r: 0 }, o[i].f === 'z' ? 2 : 6)) return null; }
  for (const m of N.mers) { const b = m.f === 'r' ? { x: W / 2, y: m.y, a: 0, L: W, l: 30 } : { x: W / 2, y: 270, a: 0, L: W, l: 132 }; if (o.some(q => at(q, b, 3)) || M.drept(s, b, 4) || M.drept({ ...N.t }, b, 2)) return null; }
  return N;
};
function fa(tipar, cate, marg, semn, cond = () => true) {
  const out = [], vazut = new Set(); let inc = 0; S = semn; while (out.length < cate && inc++ < cate * 90) {
    const n = tipar(), N = bun(n); if (!N) continue; const cheie = [n.k, n.t[0], Math.round(n.t[1] / 25), n.t[2], n.t[3] >> 3, Math.round(n.st[0] / 40), n.st[2], n.ob.length].join(); if (vazut.has(cheie)) continue; const r = solve(N, marg); if (!r || r.man > (semn > 70 && semn < 90 ? 8 : 6) || !cond(r)) continue; vazut.add(cheie);
    n.p = r.p; { const dr = M.drum({ ...N, p: r.p }); if (!M.parcat({ ...N.st, ...M.TIP[N.st.tip], ...dr[dr.length - 1] }, N.t) || dr.some(q => M.atinge({ ...M.TIP[N.st.tip], ...q }, N.ob, marg - .5))) { console.log('drum greșit'); continue; } } n.par = r.man; n.d = Math.round(r.man * 90 + r.len * .25 + Math.min(120, r.it / 900) + (n.me || []).length * 45 + (n.st[3] ? 60 : 0) + (n.k === 9 ? 60 : 0)); out.push(n);
  } pr(PARTE + ' ' + semn + ': ' + out.length + ' din ' + inc); if (out.length < cate) console.log('PREA PUȚINE', out.length, cate, semn); return out;
}
const lista = (...a) => a.flat().sort((x, y) => x.d - y.d), t0 = Date.now(), pr = s => console.log(s, ((Date.now() - t0) / 1000).toFixed(0) + 's');
const PARTE = process.argv[2], TMP = require('os').tmpdir() + '/pk_', face = (k, f) => { if (PARTE === k) { fs.writeFileSync(TMP + k, JSON.stringify(f())); process.exit(); } };
if (!PARTE) { const cp = require('child_process'), l = ['c', 'z1', 'z2', 'g'].map(k => new Promise(ok => cp.spawn(process.execPath, [__filename, k], { stdio: 'inherit' }).on('close', ok))); Promise.all(l).then(gata); }
face('c', () => [
  lista(fa(() => drept(0), 3, 5, 11, r => r.man === 1), fa(() => lateral(1), 3, 5, 12, r => r.man === 1), fa(() => oblic(1), 2, 5, 13, r => r.man === 1), fa(() => flori(), 2, 5, 14)), 
  lista(fa(() => drept(1, 'spate'), 4, 5, 21, r => r.man <= 2), fa(() => lateral(1, 'spate'), 4, 5, 22, r => r.man <= 3), fa(() => oblic(1, 'spate'), 2, 5, 23)),
  lista(fa(() => paralel(ri(146, 154), 0), 3, 5, 31), fa(() => paralel(ri(136, 144), 120), 3, 4, 32), fa(() => paralel(ri(128, 134), ri(120, 150)), 2, 4, 33), fa(() => paralel(ri(120, 124), ri(140, 175)), 2, 3, 34)),
  lista(fa(() => lateral(0, 'nu', 1, false), 3, 5, 41), fa(() => lateral(1, 'fata', 1, true), 2, 4, 42), fa(() => lateral(1, 'spate', 1), 3, 4, 43), fa(() => paralel(ri(134, 146), 100, 1), 2, 4, 44)), 
  lista(fa(() => rate(drept(0, al(['nu', 'fata'])), 1), 2, 5, 51), fa(() => rate(drept(0, 'spate'), 2), 3, 5, 52), fa(() => strada(drept(0, 'fata'), 2), 2, 5, 53), fa(() => strada(drept(0, 'spate'), 3), 3, 4, 54)),
  lista(fa(() => intors(2), 3, 4, 61), fa(() => garaj(1), 5, 4, 62), fa(() => flori('spate', 2), 2, 4, 64))]);
face('z1', () => lista(fa(() => lateral(2, al(['nu', 'fata'])), 12, 5, 101), fa(() => oblic(2, al(['nu', 'fata', 'spate'])), 16, 5, 102), fa(() => flori(al(['nu', 'fata', 'spate']), 2), 16, 5, 103), fa(() => drept(2, 'spate'), 14, 5, 104), fa(() => lateral(2, 'spate'), 12, 5, 105)));
face('z2', () => lista(fa(() => paralel(ri(124, 146), al([0, 120, 150])), 18, 4, 106), fa(() => rate(drept(0, al(['fata', 'spate'])), 2), 10, 5, 107), fa(() => strada(drept(0, al(['fata', 'spate'])), al([2, 3])), 10, 4, 108), fa(() => intors(2), 8, 4, 109), fa(() => garaj(2), 10, 4, 110)));
/* capitolele grele (7 și 8): locuri strâmte, drumuri înguste, mai multe manevre; în joc nu se văd punctele de ghidaj, iar o singură atingere încheie nivelul */
const stramt = (n, k = 0) => { n.t[3] = Math.min(n.t[3], (n.st[3] ? 119 : 95) - k); n.t[4] = Math.min(n.t[4], (n.st[3] ? 57 : 51)); return n; };
const conuri = (n, k) => { for (let i = 0; i < k; i++) n.ob.push(['c', ri(40, 340), ri(140, 430)]); return n; };
function inchis(c, tip = 0) {   // pornești dintre două mașini și parchezi cu spatele pe partea cealaltă
  const y0 = ri(84, 100), i = ri(1, 4), j = ri(0, 5), sp = da(.7), n = { k: sp ? 4 : 1, st: [71, y0 + i * 62, 0, tip], t: [312, y0 + j * 62, sp ? 180 : 0, 95, 51, 1], ob: [...lat(66, y0, 6, [i], al([0, 180]), 62, 0), ...lat(312, y0, 6, [j], al([0, 180]), 62, 0)] }; return conuri(n, c);
}
function culoar(c) {   // alee îngustă, cu mașini pe ambele părți
  const y0 = ri(84, 100), j = ri(0, 5), sp = da(.6), sus1 = da(.5), n = { k: sp ? 4 : 1, st: [ri(188, 202), sus1 ? 84 : 456, sus1 ? 90 : -90, 0], t: [312, y0 + j * 62, sp ? 180 : 0, 95, 51, 1], ob: [...lat(ri(84, 94), y0, 6, [], 0, 62, .1), ...lat(312, y0, 6, [j], al([0, 180]), 62, 0)] }; return conuri(n, c);
}
function intorsG(c) { const h = ri(178, 196), n = { k: 8, st: [ri(120, 130), 440, -90, 0], t: [ri(250, 260), 440, 90, 96, 51, 1], ob: [['z', 190, 415, 14, 200], ['z', 190, 16 + h / 2, 340, h], ['z', 44, 440, 48, 160], ['z', 336, 440, 48, 160]] }; return conuri(n, c); }
function garajD(c) { const n = { k: 11, g: 1, st: [ri(60, 80), 92, 90, 1], t: [310, 448, -90, 122, 60, 1], ob: [['z', 266, 450, 14, 148], ['z', 354, 450, 14, 148]] }; if (da(.7)) n.ob.push(['z', ri(140, 180), ri(150, 200), 14, ri(130, 200)]); if (da(.8)) n.ob.push(['z', ri(90, 115), 462, ri(130, 180), ri(80, 110)]); return conuri(n, c); }
face('g', () => {
  const G7 = lista(fa(() => paralel(ri(116, 120), ri(150, 175)), 2, 3, 71, r => r.man >= 3), fa(() => inchis(0), 2, 3, 72, r => r.man >= 2), fa(() => culoar(1), 2, 3, 73, r => r.man >= 2), fa(() => intorsG(1), 1, 3, 74, r => r.man >= 3), fa(() => stramt(garaj(3)), 1, 3, 75, r => r.man >= 2), fa(() => garajD(1), 1, 3, 76), fa(() => stramt(strada(drept(0, 'spate'), 3)), 1, 3, 77));
  const G8 = lista(fa(() => paralel(ri(110, 114), ri(165, 185)), 2, 2.4, 81, r => r.man >= 4), fa(() => paralel(ri(108, 112), ri(130, 150), 1), 1, 2.4, 82, r => r.man >= 3), fa(() => inchis(2), 2, 2.4, 83, r => r.man >= 2), fa(() => culoar(3), 1, 2.4, 84, r => r.man >= 2), fa(() => intorsG(3), 1, 2.4, 85, r => r.man >= 3), fa(() => garajD(3), 1, 2.4, 86, r => r.man >= 3), fa(() => stramt(flori('spate', 3)), 1, 2.4, 87, r => r.man >= 3), fa(() => stramt(rate(drept(0, 'spate'), 2)), 1, 2.4, 88)); return [G7, G8]; });
function gata() {
const rd = k => JSON.parse(fs.readFileSync(TMP + k)), CAP = rd('c'), ZI = lista(rd('z1'), rd('z2')).slice(0, 119); CAP[0].sort((x, y) => x.k - y.k || x.d - y.d);   // întâi drept, apoi volanul, apoi oblic
{ const n = CAP[0][0]; n.st[0] = n.t[0]; const r = solve(M.expand(n), 5); n.p = r.p; n.par = r.man; }   // primul nivel: exact în față
CAP.forEach((c, i) => c.forEach((n, j) => { if ((i + j) % 2) n.o = 1; })); ZI.forEach((n, j) => { if (j % 2) n.o = 1; }); rd('g').forEach((c, i) => { c.forEach((n, j) => { n.x = 1; if ((i + j) % 2) n.o = 1; }); CAP.push(c); }); pr('capitole ' + CAP.map(c => c.length) + ' zile ' + ZI.length);
const scrie = l => '[\n' + l.map(n => { const { d, ...q } = n; return JSON.stringify(q); }).join(',\n') + ']';
fs.writeFileSync(path.join(__dirname, '../../parking/niveluri.js'), `/* Făcut de tools/parking/gen.js; nu se scrie cu mâna. PKN.c = opt capitole a câte zece niveluri (x = 1 la cele grele: fără puncte de ghidaj, iar o singură atingere încheie nivelul), PKN.z = provocările zilei, de la ușor la greu.
   st = pornirea [x, y, unghi, dubă], t = locul [x, y, unghi, lungime, lățime, contează direcția], ob = m mașină, z zid, t tufă, c con; me = ce se mișcă; par = manevrele drumului bun, p = drumul bun */
var PKN = { c: [${CAP.map(scrie).join(',\n')}],\nz: ${scrie(ZI)} };\nif (typeof module !== 'undefined' && module.exports) module.exports = PKN;\n`);
CAP.forEach((c, i) => console.log(i + 1, c.map(n => n.k + ':' + n.par + '/' + n.d).join(' '))); console.log('zi', ZI.map(n => n.k + ':' + n.par).join(' '));
}
