/* Pastelo – Golf: regulile și mersul mingii. Pas fix, doar + − × ÷ și Math.sqrt, ca două telefoane să ajungă la același rezultat (duelul live trimite doar loviturile). Dacă se schimbă ceva aici, crește API aici și în joc.js și rulează din nou tools/golf/gen.js.
   Harta: 9 × 15 pătrate de 40. „#” afară, „.” iarbă, „s” nisip, „w” apă, „^v<>” pantă, „a b c d” colțuri tăiate (plin sus-stânga, sus-dreapta, jos-stânga, jos-dreapta),
   „o” ciupercă (te aruncă), „r” piatră, „P” și „Q” vizuini legate, „i” gheață, „j” trambulină (dacă vii destul de repede, zbori peste apă, nisip, pietre și tot ce se mișcă; gardurile te opresc), „T” de unde pornești, „H” gaura. */
var PGM = (function () {
  "use strict";
  const C = 40, NX = 9, NY = 15, R = 10, RG = 16, HZ = 480, DT = 1 / HZ, VMAX = 1000;
  // cercul în 960 de pași, făcut numai din înmulțiri
  const CS = (() => { const c = .9999785830940224, s = .006544937972981586, l = [[1, 0]]; for (let i = 1; i < 960; i++) { const p = l[i - 1]; l.push([p[0] * c - p[1] * s, p[0] * s + p[1] * c]); } return l; })();
  const DES = { a: "db", b: "sb", c: "dt", d: "st" };   // laturile deschise ale colțurilor tăiate: s stânga, d dreapta, t sus, b jos
  function harta(n) {
    const m = n.m, la = (x, y) => (m[y] && m[y][x]) || "#", des = (x, y, l) => { const c = la(x, y); return c === "#" ? false : DES[c] ? DES[c].includes(l) : true; };
    const seg = [], H = { m, la, seg, cer: [], viz: [], mob: (n.mob || []).map(q => ({ ...q })), par: n.p || 3 };
    for (let y = 0; y <= NY; y++) for (let x = 0; x < NX; x++) if (des(x, y - 1, "b") !== des(x, y, "t")) { const u = seg[seg.length - 1]; if (u && u[1] === y * C && u[3] === y * C && u[2] === x * C) u[2] += C; else seg.push([x * C, y * C, x * C + C, y * C]); }
    for (let x = 0; x <= NX; x++) for (let y = 0; y < NY; y++) if (des(x - 1, y, "d") !== des(x, y, "s")) { const u = seg[seg.length - 1]; if (u && u[0] === x * C && u[2] === x * C && u[3] === y * C) u[3] += C; else seg.push([x * C, y * C, x * C, y * C + C]); }
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const c = la(x, y), X = x * C, Y = y * C, mx = X + C / 2, my = Y + C / 2; if (c === "a" || c === "d") seg.push([X, Y + C, X + C, Y]); else if (c === "b" || c === "c") seg.push([X, Y, X + C, Y + C]); else if (c === "o") H.cer.push([mx, my, 15, 1]); else if (c === "r") H.cer.push([mx, my, 17, 0]); else if (c === "T") H.T = [mx, my]; else if (c === "H") H.H = [mx, my]; else if (c === "P" || c === "Q") H.viz.push([mx, my]); }
    H.ap = []; for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) H.ap.push(seg.filter(s => Math.max(s[0], s[2]) >= x * C - 14 && Math.min(s[0], s[2]) <= x * C + C + 14 && Math.max(s[1], s[3]) >= y * C - 14 && Math.min(s[1], s[3]) <= y * C + C + 14));
    return H;
  }
  // unde e un obiect mișcător la pasul k: „arici” merge dus-întors, „lemn” se învârte, „poarta” e un lemn (culcat sau, cu o: 1, în picioare) care glisează dus-întors
  function loc(q, k) { if (q.f === "lemn") { const z = CS[(((k * q.v + (q.u || 0)) % 960) + 960) % 960]; return { x: q.x, y: q.y, c: z[0], s: z[1] }; } const P = q.T, t = (k + (q.u || 0)) % (2 * P), e = t < P ? t / P : 2 - t / P, z = e * e * (3 - 2 * e); return { x: q.x + (q.X - q.x) * z, y: q.y + (q.Y - q.y) * z, c: q.o ? 0 : 1, s: q.o ? 1 : 0, d: t < P ? 1 : -1 }; }
  const minge = H => ({ x: H.T[0], y: H.T[1], vx: 0, vy: 0, jos: false, vp: 0, q: 0, z: 0, zt: 0 });
  function izb(b, px, py, r, e, ev, k, vx, vy) {   // lovește un punct (cerc de rază r) care se mișcă cu vx, vy
    const dx = b.x - px, dy = b.y - py, d2 = dx * dx + dy * dy, m = R + r; if (d2 >= m * m || d2 === 0) return false; const d = Math.sqrt(d2), nx = dx / d, ny = dy / d; b.x = px + nx * m; b.y = py + ny * m;
    const v = (b.vx - vx) * nx + (b.vy - vy) * ny; if (v < 0) { b.vx -= (1 + e) * v * nx; b.vy -= (1 + e) * v * ny; if (k === "ciup") { b.vx += nx * 190; b.vy += ny * 190; } ev.push({ k, v: -v, x: px, y: py }); } return true;
  }
  /* un pas. n = numărul pasului (ceasul lucrurilor care se mișcă). ev primește ce s-a întâmplat */
  function pas(H, b, n, ev) {
    if (b.jos) return; b.x += b.vx * DT; b.y += b.vy * DT; const tx = Math.max(0, Math.min(NX - 1, Math.floor(b.x / C))), ty = Math.max(0, Math.min(NY - 1, Math.floor(b.y / C)));
    for (const s of H.ap[ty * NX + tx]) { const ex = s[2] - s[0], ey = s[3] - s[1], u = Math.max(0, Math.min(1, ((b.x - s[0]) * ex + (b.y - s[1]) * ey) / (ex * ex + ey * ey))); izb(b, s[0] + ex * u, s[1] + ey * u, 0, .74, ev, "lemn", 0, 0); }
    const sus = b.z > 0; if (sus) { b.z--; if (!b.z) ev.push({ k: "jos", x: b.x, y: b.y }); }
    if (!sus) for (const c of H.cer) izb(b, c[0], c[1], c[2], c[3] ? .9 : .7, ev, c[3] ? "ciup" : "piatra", 0, 0);
    if (!sus) for (const q of H.mob) {
      const a = loc(q, n), z = loc(q, n + 1);
      if (q.f === "arici") izb(b, a.x, a.y, 15, .55, ev, "arici", (z.x - a.x) * HZ, (z.y - a.y) * HZ);
      else { const u = Math.max(-q.L, Math.min(q.L, (b.x - a.x) * a.c + (b.y - a.y) * a.s)); izb(b, a.x + a.c * u, a.y + a.s * u, 7, .6, ev, "bara", ((z.c - a.c) * u + z.x - a.x) * HZ, ((z.s - a.s) * u + z.y - a.y) * HZ); }
    }
    const t = H.la(tx, ty), v = Math.sqrt(b.vx * b.vx + b.vy * b.vy), dh = Math.sqrt((b.x - H.H[0]) * (b.x - H.H[0]) + (b.y - H.H[1]) * (b.y - H.H[1]));
    if (sus) return;
    if (t === "j" && v > 260) { b.z = b.zt = 200; ev.push({ k: "sar", v, x: b.x, y: b.y }); return; }
    if (dh < RG && v < 420 && (dh < RG - 6 || v < 200)) { b.jos = true; b.vx = b.vy = 0; ev.push({ k: "gaura", v }); return; }
    if (dh < RG + 3 && dh > 0 && v < 700) { const g = 1500 * DT / dh; b.vx += (H.H[0] - b.x) * g; b.vy += (H.H[1] - b.y) * g; }   // marginea gropii trage puțin
    if (t === "w") { const ux = b.x - tx * C, uy = b.y - ty * C, l = (H.la(tx - 1, ty) === "w" || ux > 7) && (H.la(tx + 1, ty) === "w" || ux < 33) && (H.la(tx, ty - 1) === "w" || uy > 7) && (H.la(tx, ty + 1) === "w" || uy < 33); if (l) { b.apa = true; b.vx = b.vy = 0; ev.push({ k: "apa", v, x: b.x, y: b.y }); return; } }
    if (H.viz.length === 2) { if (b.vp) { if (H.viz.every(p => Math.abs(p[0] - b.x) + Math.abs(p[1] - b.y) > 30)) b.vp = 0; } else for (let i = 0; i < 2; i++) { const p = H.viz[i], q = H.viz[1 - i]; if (v < 760 && (p[0] - b.x) * (p[0] - b.x) + (p[1] - b.y) * (p[1] - b.y) < 121) { ev.push({ k: "viz", x: p[0], y: p[1], X: q[0], Y: q[1] }); b.x = q[0]; b.y = q[1]; b.vp = 1; if (v < 130 && v > 0) { b.vx *= 130 / v; b.vy *= 130 / v; } break; } } }
    let ax = 0, ay = 0; if (t === "^") ay = -330; else if (t === "v") ay = 330; else if (t === "<") ax = -330; else if (t === ">") ax = 330; b.vx += ax * DT; b.vy += ay * DT;
    const w = Math.sqrt(b.vx * b.vx + b.vy * b.vy), fr = ((t === "s" ? 1150 : t === "i" ? 22 : 135) + (t === "s" ? 2.2 : t === "i" ? .08 : .62) * w) * DT; if (w <= fr) b.vx = b.vy = 0; else { b.vx *= 1 - fr / w; b.vy *= 1 - fr / w; }
    b.q = w < 9 ? b.q + 1 : 0;
  }
  const sta = b => b.jos || b.apa || b.q > 70 && !b.z;   // se oprește când a stat nemișcată cât 70 de pași
  const viteza = p => 45 + (VMAX - 45) * p * Math.sqrt(p);
  /* direcția vine ca x, y rotunjite (se poate trimite la fel și online) */
  function tir(u, p) { const x = Math.round(Math.cos(u) * 1e4) / 1e4, y = Math.round(Math.sin(u) * 1e4) / 1e4; return [x, y, Math.round(p * 1000) / 1000]; }
  function loveste(b, s) { const l = Math.sqrt(s[0] * s[0] + s[1] * s[1]) || 1, v = viteza(s[2]); b.px = b.x; b.py = b.y; b.vx = s[0] / l * v; b.vy = s[1] / l * v; b.q = 0; b.z = 0; b.apa = false; }
  const TM = HZ * 14, gata = (b, k) => sta(b) || k >= TM;   // k = pașii de la lovitură; după 14 secunde o oprim oricum
  function simuleaza(H, b0, s, n, ev0) { const b = { ...b0 }, ev = ev0 || []; loveste(b, s); let k = n; while (!gata(b, k - n)) pas(H, b, k++, ev); if (b.apa) { b.x = b.px; b.y = b.py; b.apa = false; b.uda = 1; } b.vx = b.vy = 0; b.q = 0; return { b, ev, n: k }; }
  /* cât de departe e gaura, pe pătrate, ocolind apa: pentru indicii și pentru telefon */
  function distante(H) {
    const d = new Array(NX * NY).fill(99), q = [[Math.floor(H.H[0] / C), Math.floor(H.H[1] / C)]]; d[q[0][1] * NX + q[0][0]] = 0; const pune = (x, y, k) => { if (k < d[y * NX + x]) { d[y * NX + x] = k; q.push([x, y]); } };
    while (q.length) { const [x, y] = q.shift(), k = d[y * NX + x]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = H.la(x + a, y + b); if (c !== "#") pune(x + a, y + b, k + (c === "w" ? 5 : c === "s" ? 1.7 : 1)); } if (H.viz.length === 2) for (let i = 0; i < 2; i++) { const p = H.viz[i], o = H.viz[1 - i]; if (Math.floor(p[0] / C) === x && Math.floor(p[1] / C) === y) pune(Math.floor(o[0] / C), Math.floor(o[1] / C), k + 1); } }
    return b => d[Math.max(0, Math.min(NY - 1, Math.floor(b.y / C))) * NX + Math.max(0, Math.min(NX - 1, Math.floor(b.x / C)))];
  }
  /* cea mai bună din câteva lovituri încercate; se cheamă pe rând, ca să nu țină pagina în loc */
  function gandeste(H, b, n, D, rnd) { let best = null; return cate => { for (let i = 0; i < cate; i++) { const f = best && i % 3 === 0, u = f ? best.u + (rnd() - .5) * .16 : rnd() * 6.283185, p = f ? Math.max(.08, Math.min(1, best.p + (rnd() - .5) * .16)) : .1 + .9 * rnd(), r = simuleaza(H, b, tir(u, p), n), z = r.b.jos ? -1 : r.b.uda ? 90 : D(r.b); if (!best || z < best.z) best = { u, p, z }; } return best; }; }
  /* traseul unui duel: cinci gropi din N.z (două ușoare, două medii, una grea), alese din sămânță; la fel pe amândouă telefoanele */
  const oglinda = n => ({ p: n.p, m: n.m.map(l => l.split("").reverse().map(c => ({ a: "b", b: "a", c: "d", d: "c", "<": ">", ">": "<" })[c] || c).join("")), mob: (n.mob || []).map(q => q.f === "lemn" ? { ...q, x: NX * C - q.x, v: -q.v, u: -(q.u || 0) } : { ...q, x: NX * C - q.x, X: NX * C - q.X }) });
  const zar = s => { let x = s % 2147483646 + 1; return () => (x = x * 16807 % 2147483647) / 2147483647; };
  function traseu(N, s) { const r = zar(s), l = [], g = [0, 0, 1, 1, 2], v = N.z.length / 3; for (let i = 0; i < 40; i++) r(); for (const k of g) { let i; do i = k * v + Math.floor(r() * v); while (l.some(q => q[0] === i)); l.push([i, r() < .5]); } return l.map(q => q[1] ? oglinda(N.z[q[0]]) : N.z[q[0]]); }
  /* ce a jucat un om dintr-un traseu, refăcut din lovituri: s = [x, y, putere, pasul ceasului, mingeaX, mingeaY, 1 dacă i-a trecut timpul] */
  const LMAX = 10, PMAX = HZ * 3600, om = T => ({ T, i: 0, lov: T.map(() => 0), H: harta(T[0]), b: minge(harta(T[0])) });
  function buna(o, s) { if (!Array.isArray(s) || s.length !== 7 || !s.every(v => typeof v === "number" && v === v && v < 1e9 && v > -1e9) || o.i >= o.T.length) return false; if (s[6]) return s[6] === 1; const l = s[0] * s[0] + s[1] * s[1]; return l > .98 && l < 1.02 && s[2] > 0 && s[2] <= 1 && s[3] >= 0 && s[3] <= PMAX && Math.floor(s[3]) === s[3] && Math.abs(s[4] - o.b.x) < .01 && Math.abs(s[5] - o.b.y) < .01; }
  function urm(o) { o.i++; if (o.i < o.T.length) { o.H = harta(o.T[o.i]); o.b = minge(o.H); } }
  function aplica(o, s) { const g = o.i; if (s[6]) { o.lov[g] = LMAX; urm(o); return g; } const r = simuleaza(o.H, o.b, s, s[3]); o.lov[g] += r.b.uda ? 2 : 1; o.b = { ...minge(o.H), x: r.b.x, y: r.b.y }; if (r.b.jos || o.lov[g] >= LMAX) { o.lov[g] = Math.min(LMAX, o.lov[g]); urm(o); } return g; }
  const suma = o => o.lov.reduce((a, b) => a + b, 0);
  return { API: 1, gata, oglinda, traseu, om, buna, aplica, suma, LMAX, distante, gandeste, C, NX, NY, R, RG, HZ, DT, VMAX, harta, loc, minge, pas, sta, viteza, tir, loveste, simuleaza, CS };
})();
if (typeof module !== "undefined") module.exports = PGM;
