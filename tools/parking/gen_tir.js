/* VECHI: din v346, PKN.t se face cu gen_tir_mari.js; acesta a rămas doar ca amintire, nu-l mai rula. Nivelurile „Tiruri cu remorcă” (PKN.t din parking/niveluri.js). Tirul pleacă de pe locul lui și iese condus la întâmplare; drumul întors pe dos
   e soluția, apoi se verifică de la pornire cu regulile adevărate. Rulare: node tools/parking/gen_tir.js, mereu DUPĂ gen.js (el scrie fișierul de la zero). */
const M = require('../../parking/motor.js'), fs = require('fs'), path = require('path'), { W, H, G } = M, F = path.join(__dirname, '../../parking/niveluri.js');
let S = 7; const R = () => { S = (S * 48271) % 2147483647; return S / 2147483647; }, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), al = a => a[Math.floor(R() * a.length)], da = p => R() < p;
const T = M.TIP.tir, r2 = x => Math.round(x * 100) / 100;
const mers = (A, d, i) => { for (let j = 0; j < 3; j++) A = M.pas(A, d * 3, M.VOL[i] * T.vm); return A; };
/* tirul așezat cu remorca exact pe loc, tot drept */
const peLoc = (x, y, a) => { const c = Math.cos(a), s = Math.sin(a), k = -T.R.o + T.ax / 2; return { ...T, tip: 'tir', x: x + c * k, y: y + s * k, a, c: a }; };
const lit = (d, i) => String.fromCharCode(97 + (d > 0 ? 0 : 5) + i);
function drum(A, etape) {   // etape: [sens, cât, volanul]; întoarce capătul, literele drumului invers și toate pozițiile
  let p = ''; const l = [A]; for (const [d, n, i] of etape) for (let j = 0; j < n; j++) { A = mers(A, d, i); if (M.indoit(A) > 48 * G) return null; p = lit(-d, i) + p; l.push(A); } return { A, p, l };
}
const liber = (l, ob, m) => l.every(q => !M.atinge(q, ob, m)), obj = q => M.expand({ k: 0, st: [0, 0, 0], t: [0, 0, 0, 0, 0], ob: [q], p: '' }).ob[0];
function pune(n, l, cand, marg, intre) { const o = obj(cand), oo = n.ob.map(obj); if (!liber(l, [o], marg)) return false; if (o.f !== 't' && o.f !== 'c' && M.colt(o).some(([x, y]) => x < 14 || y < 14 || x > W - 14 || y > H - 14)) return false;
  const t = { x: n.t[0], y: n.t[1], a: n.t[2] * G, L: n.t[3], l: n.t[4] }, at = (a, b, m) => a.r && b.r ? Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r + m : a.r ? M.rotund(b, a, m) : b.r ? M.rotund(a, b, m) : M.drept(a, b, m); if (at(o, t, o.f === 'z' ? 3 : 5) || oo.some(b => at(o, b, intre))) return false; n.ob.push(cand); return true; }
const X6 = [50, 106, 162, 218, 274, 330];
function nivel(g) {   // g: 0 cu fața, 1 spate drept, 2 spate cu viraj, 3 înainte și apoi înapoi
  const marg = g.m; let n, r;
  if (g.f === 0) {
    const a = -90 * G, t0 = { x: g.drept ? 190 : ri(70, 310), y: ri(108, 140) }, e = []; if (g.drept) e.push([-1, 26, 2]); else { const v = al([1, 3]); e.push([-1, ri(1, 8), 2], [-1, ri(3, 9), v], [-1, ri(1, 5), 2], [-1, ri(3, 12), 4 - v], [-1, ri(0, 6), 2], [-1, ri(0, 7), v], [-1, ri(0, 5), 2]); }
    r = drum(peLoc(t0.x, t0.y, a), e); if (!r) return null; n = { k: 12, t: [t0.x, t0.y, -90, 112, 46, 1], ob: [] };
  } else {
    const x = al(X6), y = 132, a = 90 * G, v = al([0, 1, 3, 4]), e = []; if (g.f === 1) { e.push([1, ri(16, 22), 2]); if (!g.drept) { const w = al([1, 3]), k = ri(3, 7); e.push([1, k, w], [1, k, 4 - w], [1, ri(0, 5), 2]); } }
    else { e.push([1, ri(5, 13), 2], [1, ri(7, 17), v], [1, ri(4, 16), 2]); if (g.f === 3) { e.push([1, ri(0, 6), al([1, 3])], [-1, ri(8, 20), 2]); } }
    r = drum(peLoc(x, y, a), e); if (!r) return null; n = { k: g.f === 1 ? 13 : 14, t: [x, y, 90, 110, 46, 1], ob: [['h', 190, 44, 340, 52]] };
    for (const q of X6) if (q !== x && !(g.f === 1 && g.drept ? false : da(g.gol))) pune(n, r.l, ['s', q, y + ri(-3, 4), al([90, 90, -90])], marg, 5);
  }
  const A = r.A; if (g.f === 0 && !g.drept && Math.abs(A.x - n.t[0]) < 35) return null; if (M.indoit(A) > (g.f === 3 ? 25 : 14) * G || !liber(r.l, n.ob.map(obj), marg) || (g.f === 2 && Math.abs(M.norm(A.a - 90 * G)) < 40 * G)) return null; const dg = u => r2(M.norm(u) / G); n.st = [r2(A.x), r2(A.y), dg(A.a), 2, r2(dg(A.a) - M.norm(A.a - A.c) / G)];
  let z = 0, c = 0; while (z < g.ob && c++ < 260) { const f = al(g.fel), q = f === 'z' ? ['z', ri(60, 320), ri(230, 480), al([14, 60, 100]), al([14, 70, 120])] : f === 's' ? ['s', ri(40, 340), ri(240, 480), al([0, 90, 180, -90])] : f === 'c' ? ['c', ri(34, 346), ri(200, 500)] : ['t', ri(40, 340), ri(220, 500), ri(13, 20)]; const ap = obj(q); if (r.l.every(p => Math.hypot(p.x - ap.x, p.y - ap.y) > 125)) continue; if (pune(n, r.l, q, marg, 8)) z++; }
  if (g.f === 0) for (const s of [-1, 1]) for (const dy of [0, 112]) pune(n, r.l, ['s', n.t[0] + s * 56, n.t[1] + dy, -90], marg, 4);
  n.par = 1; for (let i = 1; i < r.p.length; i++) if ((r.p[i] < 'f') !== (r.p[i - 1] < 'f')) n.par++; n.p = r.p;
  // proba adevărată, de la pornirea rotunjită, și în oglindă
  for (const og of [0, 1]) { const N = M.expand(n, og), d = M.drum(N).map(q => ({ ...T, tip: 'tir', ...q })), u = d[d.length - 1]; if (!M.parcat(u, N.t) || M.precizie(u, N.t) < 85 || d.some(q => M.atinge(q, N.ob, marg - 1) || M.indoit(q) > 52 * G)) return null; }
  return n;
}
const PLAN = [{ f: 0, drept: 1, m: 9, ob: 1, fel: 't' }, { f: 0, m: 8, ob: 2, fel: 'tc' }, { f: 0, m: 8, ob: 3, fel: 'tc' }, { f: 0, m: 7, ob: 4, fel: 'tzs' }, { f: 1, drept: 1, m: 6, ob: 1, fel: 't', gol: 0 }, { f: 1, m: 6, ob: 2, fel: 'tc', gol: .3 }, { f: 1, m: 6, ob: 3, fel: 'tc', gol: .2 }, { f: 2, m: 7, ob: 1, fel: 't', gol: .5 }, { f: 2, m: 7, ob: 2, fel: 'tc', gol: .4 }, { f: 2, m: 6, ob: 3, fel: 'tcz', gol: .3 },
  { f: 0, m: 5, ob: 6, fel: 'zstc' }, { f: 1, m: 5, ob: 5, fel: 'zstc', gol: .1 }, { f: 2, m: 6, ob: 4, fel: 'zstc', gol: .2 }, { f: 2, m: 5, ob: 5, fel: 'zstc', gol: .1 }, { f: 3, m: 6, ob: 2, fel: 'tc', gol: .3 }, { f: 3, m: 6, ob: 3, fel: 'tcz', gol: .2 }, { f: 2, m: 5, ob: 6, fel: 'zstc', gol: 0 }, { f: 3, m: 5, ob: 4, fel: 'zstc', gol: .1 }, { f: 3, m: 4.5, ob: 5, fel: 'zstc', gol: 0 }, { f: 3, m: 4, ob: 7, fel: 'zstc', gol: 0 }].map(g => ({ ...g, fel: [...g.fel] }));
const out = PLAN.map((g, i) => { S = 1000 + i * 77; let n = null, c = 0, best = null; for (let k = 0; k < 4 + (i > 9 ? 4 : 0); k++) { do n = nivel(g); while (!n && c++ < 60000); if (n && (!best || n.ob.length > best.ob.length)) best = n; } if (!best) throw new Error('nivelul ' + (i + 1)); if (i % 2) best.o = 1; console.log(i + 1, 'incercari', c, 'obiecte', best.ob.length, 'par', best.par, 'pasi', best.p.length); return best; });
let s = fs.readFileSync(F, 'utf8').replace(/\n\/\* tiruri \*\/[\s\S]*?\n\/\* gata \*\//, ''); const cap = '\nif (typeof module'; s = s.replace(cap, '\n/* tiruri */\nPKN.t = [\n' + out.map(n => JSON.stringify(n)).join(',\n') + '];\n/* gata */' + cap); fs.writeFileSync(F, s);
