/* Capitolele 9–12 de la Parking (PKN.n din parking/niveluri.js): labirint, bariere, bilete, expert. Căutătorul de drum e cel din gen.js, cu un popas la fiecare bilet;
   bariera e socotită ridicată (se așteaptă), stâlpul ei nu. Rulare: node tools/parking/gen_nou.js, mereu DUPĂ gen.js și gen_tir.js. Nivelurile gata nu se schimbă, au stelele oamenilor. */
const M = require('../../parking/motor.js'), fs = require('fs'), path = require('path'), { W, H } = M, F = path.join(__dirname, '../../parking/niveluri.js');
let S = 1; const R = () => { S = (S * 48271) % 2147483647; return S / 2147483647; }, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), al = a => a[Math.floor(R() * a.length)], da = p => R() < p;
function repede(ob, L, l, m) {
  const h = L / 2 + m, k = l / 2 + m, F = Math.abs, O = ob.map(o => o.r ? [o.x, o.y, (o.r + m) ** 2, o.r + m] : [o.x, o.y, 0, 0, Math.cos(o.a), Math.sin(o.a), o.L / 2, o.l / 2, Math.hypot(o.L, o.l) / 2]), hl = L / 2, kl = l / 2, RZ = Math.hypot(h, k), a0 = M.BORD, a1 = W - M.BORD, a2 = H - M.BORD;
  return (x, y, a) => {
    const c = Math.cos(a), s = Math.sin(a), ex = h * F(c) + k * F(s), ey = h * F(s) + k * F(c); if (x - ex < a0 || y - ey < a0 || x + ex > a1 || y + ey > a2) return true;
    for (const o of O) { const dx = o[0] - x, dy = o[1] - y, u = dx * c + dy * s, v = dy * c - dx * s; if (o[2]) { const p = Math.max(0, F(u) - hl), q = Math.max(0, F(v) - kl); if (p * p + q * q < o[2]) return true; continue; }
      if (dx * dx + dy * dy > (RZ + o[8]) ** 2) continue; const C = F(c * o[4] + s * o[5]), Z = F(s * o[4] - c * o[5]); if (F(u) >= h + o[6] * C + o[7] * Z || F(v) >= k + o[6] * Z + o[7] * C) continue; const p = F(dx * o[4] + dy * o[5]), q = F(dy * o[4] - dx * o[5]); if (p >= o[6] + h * C + k * Z || q >= o[7] + h * Z + k * C) continue; return true; }
    return false; };
}
function solve(n, marg, max = 350000, A0 = null, bilet = null) {
  const st = { ...n.st, ...M.TIP[n.st.tip], ...(A0 || {}) }, t = n.t, D = M.PAS, ST = M.VOL.map(k => k * M.VMAX);
  const key = (p, g) => (((p.x / 7 | 0) * 80 + (p.y / 7 | 0)) * 60 + ((Math.round(M.norm(p.a) / (6 * M.G)) + 60) % 60)) * 2 + (g > 0 ? 1 : 0);
  const heap = [], push = e => { let i = heap.push(e) - 1; while (i) { const q = (i - 1) >> 1; if (heap[q].f <= e.f) break; heap[i] = heap[q]; i = q; } heap[i] = e; };
  const pop = () => { const r = heap[0], e = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1].f < heap[c].f) c++; if (heap[c].f >= e.f) break; heap[i] = heap[c]; i = c; } heap[i] = e; } return r; };
  const h = p => bilet ? Math.max(0, Math.hypot(p.x - bilet.x, p.y - bilet.y) - 45) : Math.hypot(p.x - t.x, p.y - t.y) + M.abatere(p, t) * 25, seen = new Set(); push({ p: st, g: 0, f: h(st), dir: 0, v: 0, par: null }); let it = 0; const c = Math.cos(t.a), s = Math.sin(t.a), lov = repede(n.ob, st.L, st.l, marg), ax = M.TIP[n.st.tip].ax, TG = ST.map(v => Math.tan(v) / ax);
  while (heap.length && it++ < max) {
    const e = pop(); if (e.dir) { const k = key(e.p, e.dir); if (seen.has(k)) continue; seen.add(k); }
    const dx = e.p.x - t.x, dy = e.p.y - t.y;
    if (bilet ? e.par && M.rotund(e.p, { ...bilet, r: 7 }, -2) : M.abatere(e.p, t) < 5 * M.G && Math.abs(dy * c - dx * s) < 4.5 && Math.abs(dx * c + dy * s) < Math.max(5, (t.L - st.L) / 2 - 1) && M.parcat(e.p, t)) {
      let q = e, w = '', man = 0, d = 0, len = 0; const l = []; for (; q; q = q.par) l.push(q); l.reverse(); for (const q of l) if (q.dir) { len += D; w += String.fromCharCode(97 + (q.dir > 0 ? 0 : 5) + ST.indexOf(q.v)); if (q.dir !== d) { man++; d = q.dir; } } return { man, len, it, p: w, A: e.p };
    }
    for (const dir of [1, -1]) for (let vi = 0; vi < 5; vi++) {
      const v = ST[vi]; let { x, y, a } = e.p, ok = true; let rx = x - Math.cos(a) * ax / 2, ry = y - Math.sin(a) * ax / 2; const dd = dir * D / 3, w = dd * TG[vi];
      for (let i = 0; i < 3 && ok; i++) { rx += Math.cos(a + w / 2) * dd; ry += Math.sin(a + w / 2) * dd; a += w; x = rx + Math.cos(a) * ax / 2; y = ry + Math.sin(a) * ax / 2; if (lov(x, y, a)) ok = false; }
      if (!ok) continue; const p = { x, y, a, L: st.L, l: st.l, tip: st.tip }; if (seen.has(key(p, dir))) continue; const g = e.g + D * (dir < 0 ? 1.1 : 1) + (e.dir && e.dir !== dir ? 70 : 0) + Math.abs(v - e.v) * 3; push({ p, g, f: g + 1.15 * h(p), dir, v, par: e }); }
  }
  return null;
}


const at = (a, b, m) => a.r && b.r ? Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r + m : a.r ? M.rotund(b, a, m) : b.r ? M.rotund(a, b, m) : M.drept(a, b, m);
/* labirintul: C × L pătrate, un arbore la întâmplare; pornirea și locul sunt cele mai depărtate capete */
function labirint(g) {
  const C = g.C, L = g.L, cw = (W - 32) / C, ch = (H - 32) / L, N = C * L, X = i => 16 + (i % C + .5) * cw, Y = i => 16 + (Math.floor(i / C) + .5) * ch, vec = i => { const c = i % C, r = Math.floor(i / C); return [c > 0 && i - 1, c < C - 1 && i + 1, r > 0 && i - C, r < L - 1 && i + C].filter(v => v !== false); };
  const leg = new Set(), k = (a, b) => Math.min(a, b) + '-' + Math.max(a, b), vz = new Set([ri(0, N - 1)]), st = [...vz]; while (st.length) { const c = st[st.length - 1], v = vec(c).filter(q => !vz.has(q)); if (!v.length) { st.pop(); continue; } const q = al(v); vz.add(q); leg.add(k(c, q)); st.push(q); }
  for (let z = 0; z < (g.rupt || 0); z++) { const a = ri(0, N - 1); leg.add(k(a, al(vec(a)))); }
  const merg = a => { const d = { [a]: 0 }, p = {}, q = [a]; for (const c of q) for (const v of vec(c)) if (leg.has(k(c, v)) && !(v in d)) { d[v] = d[c] + 1; p[v] = c; q.push(v); } return { d, p }; }, dep = a => { const { d } = merg(a); return +Object.keys(d).reduce((x, y) => d[y] > d[x] ? y : x); };
  const a = dep(0), b = dep(a), { d, p } = merg(a); if (d[b] < g.min) return null; const dr = [b]; while (dr[0] !== a) dr.unshift(p[dr[0]]);
  const spre = (x, y) => y === x + 1 ? 0 : y === x - 1 ? 180 : y > x ? 90 : -90, tip = g.duba ? 1 : 0, T = M.TIP[tip ? 'duba' : 'mica'], u0 = spre(a, dr[1]), u1 = spre(dr[dr.length - 2], b), sp = g.spate && da(.75);
  const n = { k: g.k, x: 1, st: [Math.round(X(a) - Math.cos(u0 * M.G) * 4), Math.round(Y(a) - Math.sin(u0 * M.G) * 4), u0, tip], t: [Math.round(X(b)), Math.round(Y(b)), sp ? u1 + 180 : u1, T.L + g.loc, T.l + g.lat, 1], ob: [], me: [] };
  // zidurile, unite când sunt pe aceeași linie
  for (let r = 1; r < L; r++) for (let c = 0; c < C;) { const z = c; while (c < C && !leg.has(k((r - 1) * C + c, r * C + c))) c++; if (c > z) { const x1 = z ? 16 + z * cw - 6 : 10, x2 = c < C ? 16 + c * cw + 6 : W - 10; n.ob.push(['z', Math.round((x1 + x2) / 2), Math.round(16 + r * ch), Math.round(x2 - x1), 12]); } c = Math.max(c, z + 1); }
  for (let c = 1; c < C; c++) for (let r = 0; r < L;) { const z = r; while (r < L && !leg.has(k(r * C + c - 1, r * C + c))) r++; if (r > z) { const y1 = z ? 16 + z * ch - 6 : 10, y2 = r < L ? 16 + r * ch + 6 : H - 10; n.ob.push(['z', Math.round(16 + c * cw), Math.round((y1 + y2) / 2), 12, Math.round(y2 - y1)]); } r = Math.max(r, z + 1); }
  // barierele: pe trecerile din drum
  const tr = []; for (let i = 1; i < dr.length - 1; i++) tr.push([dr[i - 1], dr[i]]); if (tr.length > 1) tr.shift(); for (let z = 0; z < (g.bar || 0) && tr.length; z++) { const [x, y] = tr.splice(ri(0, tr.length - 1), 1)[0], or = Math.abs(x - y) === 1; n.me.push(['b', Math.round((X(x) + X(y)) / 2), Math.round((Y(x) + Y(y)) / 2), Math.round((or ? ch : cw) - 12), or ? 1 : 0, g.sus, g.jos, +(R() * (g.sus + g.jos)).toFixed(1)]); }
  // biletele: în pătrate din afara drumului scurt, cât se poate
  if (g.bil) { const afara = [...Array(N).keys()].filter(i => !dr.includes(i)), l = []; for (let z = 0; z < g.bil; z++) { const s = afara.length ? afara : dr.slice(2, -1); if (!s.length) return null; const i = s.splice(ri(0, s.length - 1), 1)[0]; l.push([Math.round(X(i)) + ri(-14, 14), Math.round(Y(i)) + ri(-16, 16)]); } n.b = l; }
  for (let z = 0, c = 0; z < (g.con || 0) && c < 40; c++) { const i = al(dr.slice(1, -1).concat(dr)), o = ['c', Math.round(X(i) + al([-1, 1]) * (cw / 2 - 16)), Math.round(Y(i) + al([-1, 1]) * (ch / 2 - 16))]; if (n.ob.some(q => q[0] === 'c' && Math.hypot(q[1] - o[1], q[2] - o[2]) < 40)) continue; n.ob.push(o); z++; }
  return n;
}
/* parcarea plină, cu bilete și, uneori, cu bariere între rânduri */
function plina(g) {
  const y0 = ri(84, 100), i = ri(0, 5), sp = da(.65), n = { k: g.k, x: 1, st: [ri(180, 200), g.josS ? 456 : 84, g.josS ? -90 : 90, 0], t: [312, y0 + i * 62, sp ? 180 : 0, 90 + g.loc, 44 + g.lat, 1], ob: [], me: [], b: [] }, gol = []; let v = 0;
  for (let j = 0; j < 6; j++) if (j !== i) n.ob.push(['m', 312, y0 + j * 62, al([0, 180])]); for (let j = 0; j < 6; j++) { if (v < g.bil && da(.45)) { n.b.push([ri(52, 80), y0 + j * 62]); v++; } else n.ob.push(['m', 68, y0 + j * 62, al([0, 180])]); } if (v < g.bil) return null;
  for (let z = 0; z < g.con; z++) n.ob.push(['c', ri(135, 245), ri(150, 400)]); return n;
}
/* strada: treci pe partea cealaltă printre mașini, cu bilete pe ambele trotuare */
function strada(g) {
  const X5 = [66, 128, 190, 252, 314], i = ri(0, 4), n = { k: g.k, x: 1, s: [205, 335], st: [ri(70, 310), 462, -90, 0], t: [X5[i], 74, da(.7) ? 90 : -90, 90 + g.loc, 44 + g.lat, 1], ob: X5.map((x, j) => j === i ? 0 : ['m', x, 74, -90]).filter(Boolean), me: [['a', 238, ri(58, 78), 1, ri(-60, 200)], ['a', 302, ri(64, 92), -1, ri(180, 420)]], b: [] };
  n.me.push(['a', 238, n.me[0][2], 1, n.me[0][4] + 230]); const p = [[ri(50, 330), ri(385, 415)], [ri(50, 330), ri(165, 180)], [ri(50, 330), ri(400, 490)]]; n.b = p.slice(0, g.bil); if (n.b.some(q => Math.hypot(q[0] - n.st[0], q[1] - n.st[1]) < 75)) return null; for (let z = 0; z < g.con; z++) n.ob.push(['c', ri(40, 340), al([ri(150, 185), ri(360, 480)])]); return n;
}
function buna(n) {
  const N = M.expand(n), A = { ...N.st, ...M.TIP[N.st.tip] }, o = N.ob; if (M.atinge(A, o, 6) || M.atinge({ ...A, x: N.t.x, y: N.t.y, a: N.t.a }, o, 2.5)) return null;
  for (let i = 0; i < o.length; i++) { if (o[i].f === 'm' && M.colt(o[i]).some(([x, y]) => x < 14 || y < 14 || x > W - 14 || y > H - 14)) return null; if (o[i].f !== 'm' && at(o[i], { ...N.t }, 1)) return null; for (let j = 0; j < i; j++) if (!(o[i].f === 'z' && o[j].f === 'z') && !(o[i].f === 'p' || o[j].f === 'p') && at(o[i], o[j], o[i].f === 'z' || o[j].f === 'z' ? 1 : 5)) return null; if (o[i].f === 'c' && o.some(q => q.f === 'p' && at(o[i], q, 4))) return null; }
  for (const b of N.bil) if (o.some(q => at(q, { ...b, r: 17 }, 2)) || at({ ...b, r: 17 }, N.t, 6) || at({ ...b, r: 12 }, A, 14)) return null; for (let i = 0; i < N.bil.length; i++) for (let j = 0; j < i; j++) if (Math.hypot(N.bil[i].x - N.bil[j].x, N.bil[i].y - N.bil[j].y) < 70) return null;
  for (const m of N.mers) if (m.f === 'b') { const br = M.brat({ ...m, r: 0 }); if (at(br, A, 12) || at(br, N.t, 4) || N.bil.some(b => at({ ...b, r: 17 }, br, 6))) return null; } else if (o.some(q => q.f !== 'z' && at(q, { x: W / 2, y: 270, a: 0, L: W, l: 132 }, 3))) return null;
  return N;
}
function drumul(N, marg, max) {   // popas la cel mai apropiat bilet, apoi la următorul, apoi la loc
  let A = null, p = '', ram = N.bil.slice(), it = 0; while (ram.length) { const c = A || N.st; ram.sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y)); let ok = null; for (const b of ram) { const r = solve(N, marg, max, A, b); if (r) { ok = r; break; } } if (!ok) return null; A = { x: ok.A.x, y: ok.A.y, a: ok.A.a }; p += ok.p; it += ok.it; const Z = { ...M.TIP[N.st.tip], ...N.st }, dr = M.drum({ ...N, p }); ram = ram.filter(b => !dr.some(q => M.rotund({ ...Z, ...q }, { ...b, r: 9 }))); }
  const r = solve(N, marg, max, A); if (!r) return null; p += r.p; let man = 0, d = 0; for (const c of p) { const q = c < 'f' ? 1 : -1; if (q !== d) { man++; d = q; } } return { p, man, it: it + r.it, len: p.length * M.PAS };
}
/* PLAN: ce se cere la fiecare nivel. f: l = labirint, p = parcare plină, s = stradă; m = marja, min = cât de lung e drumul, man = câte manevre cel puțin */
const lab = (C, L, min, m, o = {}) => ({ f: 'l', C, L, min, m, loc: 16, lat: 14, man: 1, ...o }), pl = (bil, con, m, o = {}) => ({ f: 'p', bil, con, m, loc: 6, lat: 8, man: 2, ...o }), sr = (bil, con, m, o = {}) => ({ f: 's', bil, con, m, loc: 6, lat: 8, man: 1, ...o }), B = (bar, sus, jos) => ({ bar, sus, jos });
const PLAN = [
  [lab(2, 4, 4, 6), lab(3, 4, 5, 6), lab(3, 4, 6, 6, { con: 1 }), lab(3, 4, 6, 5, { spate: 1 }), lab(3, 4, 7, 5, { con: 2 }), lab(3, 4, 7, 5, { spate: 1, con: 2 }), lab(3, 4, 8, 4, { spate: 1, con: 3, loc: 11 }), lab(3, 5, 7, 4, { loc: 10, lat: 11 }), lab(3, 4, 9, 4, { spate: 1, con: 4, loc: 9, lat: 10 }), lab(3, 5, 9, 3.5, { loc: 8, lat: 10, con: 1 })],
  [lab(2, 4, 4, 6, B(1, 3, 2.2)), lab(3, 4, 5, 6, B(1, 2.8, 2.4)), lab(3, 4, 5, 5, B(2, 2.8, 2.4)), lab(3, 4, 6, 5, { ...B(2, 2.6, 2.4), con: 1 }), lab(3, 4, 6, 5, { ...B(2, 2.6, 2.6), spate: 1 }), lab(3, 4, 7, 5, B(3, 2.6, 2.6)), lab(3, 4, 7, 4.5, { ...B(3, 2.4, 2.6), spate: 1, con: 2 }), lab(3, 5, 7, 4, B(3, 2.6, 2.8)), lab(3, 4, 8, 4, { ...B(4, 2.4, 2.8), spate: 1, con: 2, loc: 10 }), lab(3, 4, 9, 4, { ...B(5, 2.3, 2.8), spate: 1, con: 3, loc: 9 })],
  [pl(1, 0, 5), sr(1, 0, 5), lab(2, 4, 4, 5, { bil: 1, rupt: 1 }), pl(2, 1, 4), lab(3, 4, 5, 5, { bil: 1 }), sr(2, 2, 4), pl(3, 2, 4), lab(3, 4, 5, 4.5, { bil: 2 }), lab(3, 4, 6, 4, { bil: 2, spate: 1, con: 1 }), sr(3, 4, 3.5)],
  [lab(2, 4, 4, 4, { duba: 1, ...B(1, 3, 2.4) }), pl(3, 4, 3, { loc: 4, lat: 6 }), lab(3, 4, 6, 4, { bil: 1, ...B(2, 2.4, 2.6) }), lab(2, 4, 5, 4, { duba: 1, bil: 1, rupt: 1, spate: 1 }), sr(3, 5, 3, { loc: 4, lat: 6 }), lab(3, 4, 6, 3.5, { bil: 2, ...B(2, 2.4, 2.8), con: 2, spate: 1 }), lab(3, 5, 8, 3, { bil: 1, ...B(2, 2.4, 2.8), loc: 7, lat: 9 }), lab(3, 4, 6, 3, { bil: 2, ...B(3, 2.2, 2.8), con: 3, spate: 1, loc: 7, lat: 8 }), lab(2, 4, 6, 3, { duba: 1, bil: 1, rupt: 1, spate: 1, con: 2, ...B(2, 2.4, 3) }), lab(3, 4, 7, 3, { bil: 2, ...B(4, 2.2, 3), con: 4, spate: 1, loc: 6, lat: 8 })]];
const K = [15, 16, 17, 18], doar = process.argv[2], fel = { l: labirint, p: plina, s: strada };
if (doar === undefined) { const cp = require('child_process'); (async () => { const l = PLAN.flatMap((c, i) => c.map((_, j) => i * 10 + j)); const unu = async () => { while (l.length) { const q = l.shift(); await new Promise(ok => cp.spawn(process.execPath, [__filename, q], { stdio: 'inherit' }).on('close', ok)); } }; await Promise.all([unu(), unu()]); gata(); })(); }
else if (doar === 'gata') gata();
else {
  const nr = +doar, g = { ...PLAN[Math.floor(nr / 10)][nr % 10], k: K[Math.floor(nr / 10)], josS: nr % 2 }, f = '/tmp/pkn_' + nr + '.json'; if (!fs.existsSync(f)) {
  S = 7000 + nr * 773; let best = null, bune = 0, c = 0; const t0 = Date.now(); while (bune < 3 && c++ < 6000 && !(best && Date.now() - t0 > 90e3)) { const n = fel[g.f](g); if (!n) continue; if (!n.me.length) delete n.me; if (n.b && !n.b.length) delete n.b; const N = buna(n); if (!N) continue; const r = drumul(N, g.m, 90000); if (!r || r.man < g.man || r.man > 14) continue;
    n.par = r.man; n.p = r.p; const Z = M.expand(n), dr = M.drum(Z), T = M.TIP[Z.st.tip], u = { ...Z.st, ...T, ...dr[dr.length - 1] }; if (!M.parcat(u, Z.t) || dr.some(q => M.atinge({ ...T, ...q }, Z.ob, g.m - .6)) || Z.bil.some(b => !dr.some(q => M.rotund({ ...T, ...q }, { ...b, r: 9 })))) continue;
    bune++; const s = r.man * 60 + r.len * .4; if (!best || s > best.s) best = { s, n }; }
  if (!best) { console.log('NIMIC', nr, c); process.exit(1); } if (nr % 2) best.n.o = 1; fs.writeFileSync(f, JSON.stringify(best.n)); console.log(nr, 'încercări', c, 'manevre', best.n.par, 'pași', best.n.p.length, ((Date.now() - t0) / 1000).toFixed(0) + 's'); } }
function gata() {
  const l = Array.from({ length: 40 }, (_, i) => JSON.parse(fs.readFileSync('/tmp/pkn_' + i + '.json'))); let s = fs.readFileSync(F, 'utf8').replace(/\n\/\* noi \*\/[\s\S]*?\n\/\* gata noi \*\//, ''); const cap = '\nif (typeof module';
  s = s.replace(cap, '\n/* noi */\nPKN.n = [\n' + l.map(n => JSON.stringify(n)).join(',\n') + '];\n/* gata noi */' + cap); fs.writeFileSync(F, s); console.log('scris', l.length);
}
