/* Pastelo – Fotbal (nasturi pe stofă): regulile și mersul nasturilor; nimic pe ecran.
   Terenul e de 500 × 800, tu ataci în sus. Pas fix, în simulare doar + − × ÷ și radical, ca să iasă la fel pe orice telefon. */
(function (rad) {
  const W = 500, H = 800, CR = 95, G = 72, DT = 1 / 240, MIJ = W / 2, PUT = 150, FRG = 300, DRG = 1, VM = 1000;
  const RAZA = { n: 28, p: 36, g: 15, a: 11, b: 9, e: 8, m: 10 }, MASA = { n: 1, p: 1.7, g: .34, a: 1e9, b: 1e9, e: 1e9, m: 1e9 }, VS = 105;
  // f: felul (n nasture, p portar, g ghem, a ac cu gămălie); e: echipa (0 tu, 1 ceilalți, -1 nimeni)
  // obstacolele: b riglă, e elastic, m suveică (merge doar cât se mișcă ceva). Sunt bețe: mijlocul x, y și jumătatea lor dx, dy; suveica se plimbă cu ax, ay în jurul lui x0, y0; s = unde e acum (-1…1), d = încotro
  const corp = (f, e, x, y, dx, dy, ax, ay, s, d) => { const b = { f, e, x, y, vx: 0, vy: 0, r: RAZA[f], m: MASA[f] }; if (dx !== undefined) { b.dx = dx; b.dy = dy; if (f === 'm') { b.x0 = x; b.y0 = y; b.ax = ax; b.ay = ay; b.s = s || 0; b.d = d || 1; b.x = x + ax * b.s; b.y = y + ay * b.s; } } return b; };
  const scurt = b => b.dx === undefined ? [b.f, b.e, b.x, b.y] : b.f === 'm' ? [b.f, b.e, b.x0, b.y0, b.dx, b.dy, b.ax, b.ay, b.s, b.d] : [b.f, b.e, b.x, b.y, b.dx, b.dy];   // corp(...scurt(b)) = b, oprit
  const bat = b => b.dx !== undefined;
  const STALPI = [[MIJ - G, 0], [MIJ + G, 0], [MIJ - G, H], [MIJ + G, H]].map(([x, y]) => ({ f: 's', e: -1, x, y, vx: 0, vy: 0, r: 7, m: 1e9 }));
  const copie = l => l.map(b => ({ ...b }));
  /* terenurile cu obstacole ale meciurilor: jumătate din ele, cealaltă jumătate e la fel, întoarsă, ca să fie drept pentru amândoi */
  const TER = [[['b', 105, 400, 48, 0]], [['m', 250, 152, 40, 0, 84, 0, 0, 1]], [['e', 152, 400, 0, 46]], [['b', 128, 322, 34, 22], ['a', 250, 175]], [['m', 118, 350, 38, 0, 62, 0, 0, 1], ['b', 250, 160, 36, 0]], [['b', 72, 470, 26, -18], ['e', 178, 160, 30, 14]]];
  const invers = o => o.length === 3 ? [o[0], W - o[1], H - o[2]] : [o[0], W - o[1], H - o[2], o[3], o[4], ...(o[0] === 'm' ? [o[5], o[6], -o[7], -o[8]] : [])];
  const pune = o => corp(o[0], -1, ...o.slice(1)), asezare = (ter, n) => ter ? 1 + n % TER.length : 0;   // n = a câta așezare din meci: se schimbă după fiecare gol
  const start = k => { const j = [['p', 250, 738], ['n', 118, 600], ['n', 382, 600], ['n', 250, 505]]; return [corp('g', -1, MIJ, H / 2), ...j.map(a => corp(a[0], 0, a[1], a[2])), ...j.map(a => corp(a[0], 1, W - a[1], H - a[2])), ...(k ? TER[k - 1].flatMap(o => [pune(o), pune(invers(o))]) : [])]; };
  const rot = (v, k) => Math.round(v * k) / k;
  const tir = (i, u, p) => ({ i, x: rot(Math.cos(u), 1e5), y: rot(Math.sin(u), 1e5), v: rot(150 + VM * Math.pow(p, 1.25), 10) });
  const loveste = (l, t) => { const b = l[t.i], k = b.f === 'p' ? .86 : 1; b.vx = t.x * t.v * k; b.vy = t.y * t.v * k; };

  function perete(b, ev) {
    const g = b.f === 'g', E = g ? .72 : .6; let nx = 0, ny = 0, d = 0;
    if (g && b.x > MIJ - G && b.x < MIJ + G && (b.y < b.r || b.y > H - b.r)) return;
    const cx = b.x < CR ? CR : b.x > W - CR ? W - CR : 0, cy = b.y < CR ? CR : b.y > H - CR ? H - CR : 0;
    if (cx && cy) { const dx = b.x - cx, dy = b.y - cy, m = Math.sqrt(dx * dx + dy * dy); if (m > CR - b.r) { nx = -dx / m; ny = -dy / m; d = m - (CR - b.r); } }
    else if (b.x < b.r) { nx = 1; d = b.r - b.x; } else if (b.x > W - b.r) { nx = -1; d = b.x - W + b.r; }
    else if (b.y < b.r) { ny = 1; d = b.r - b.y; } else if (b.y > H - b.r) { ny = -1; d = b.y - H + b.r; }
    if (d <= 0) return;
    b.x += nx * d; b.y += ny * d; const v = b.vx * nx + b.vy * ny; if (v < 0) { b.vx -= (1 + E) * v * nx; b.vy -= (1 + E) * v * ny; if (ev) ev.push({ k: 'w', v: -v, b }); }
  }
  function ciocnire(a, b, ev) {
    const dx = b.x - a.x, dy = b.y - a.y, R = a.r + b.r; if (dx > R || dx < -R || dy > R || dy < -R) return;
    const dd = dx * dx + dy * dy; if (dd >= R * R || dd === 0) return;
    const m = Math.sqrt(dd), nx = dx / m, ny = dy / m, ia = a.m > 1e8 ? 0 : 1 / a.m, ib = b.m > 1e8 ? 0 : 1 / b.m, s = ia + ib; if (!s) return;
    const o = (R - m) / s; a.x -= nx * o * ia; a.y -= ny * o * ia; b.x += nx * o * ib; b.y += ny * o * ib;
    const v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (v <= 0) return;
    const j = 1.78 * v / s; a.vx -= j * ia * nx; a.vy -= j * ia * ny; b.vx += j * ib * nx; b.vy += j * ib * ny;
    if (ev) ev.push({ k: a.f === 'g' || b.f === 'g' ? 'g' : 'n', v, a, b });
  }
  /* un nasture sau ghemul atinge un băț */
  function lovBat(o, b, ev) {
    const ex = b.x - o.x, ey = b.y - o.y, R = o.r + b.r; let t = (ex * o.dx + ey * o.dy) / (o.dx * o.dx + o.dy * o.dy); t = t < -1 ? -1 : t > 1 ? 1 : t;
    const px = ex - o.dx * t, py = ey - o.dy * t, dd = px * px + py * py; if (dd >= R * R || dd === 0) return false; if (ev === 0) return true;
    const m = Math.sqrt(dd), nx = px / m, ny = py / m, v = b.vx * nx + b.vy * ny, E = o.f === 'e' ? .97 : b.f === 'g' ? .7 : .55; b.x += nx * (R - m); b.y += ny * (R - m);
    if (v < 0) { b.vx -= (1 + E) * v * nx; b.vy -= (1 + E) * v * ny; if (ev) ev.push({ k: o.f === 'e' ? 'e' : 'w', v: -v, b, o }); } return true;
  }
  /* suveica: dacă dă de ceva oprit, se întoarce; nu împinge pe nimeni, așa că totul se oprește mereu */
  function suveica(o, l) {
    const s0 = o.s; o.s += o.d * VS * DT / Math.sqrt(o.ax * o.ax + o.ay * o.ay); if (o.s > 1) { o.s = 1; o.d = -1; } else if (o.s < -1) { o.s = -1; o.d = 1; } o.x = o.x0 + o.ax * o.s; o.y = o.y0 + o.ay * o.s;
    for (const b of l) if (!bat(b) && b.f !== 'a' && !b.vx && !b.vy && lovBat(o, b, 0)) { o.s = s0; o.d = -o.d; o.x = o.x0 + o.ax * s0; o.y = o.y0 + o.ay * s0; return; }
  }
  /* un pas; întoarce true cât se mai mișcă ceva */
  function pas(l, ev) {
    let mers = false;
    for (const b of l) {
      if (!b.vx && !b.vy) continue; const v = Math.sqrt(b.vx * b.vx + b.vy * b.vy), g = b.f === 'g', n = v - ((g ? FRG : 640) + v * (g ? DRG : .35)) * DT;
      if (n <= 4) { b.vx = b.vy = 0; continue; } const k = n / v; b.vx *= k; b.vy *= k; b.x += b.vx * DT; b.y += b.vy * DT; mers = true;
    }
    if (!mers) return false; let nb = l.length; while (bat(l[nb - 1])) { nb--; if (l[nb].f === 'm') suveica(l[nb], l); }   // bețele stau la coada listei
    for (let i = 0; i < nb; i++) { const a = l[i]; for (let j = i + 1; j < nb; j++) { const b = l[j]; if (a.vx || a.vy || b.vx || b.vy) ciocnire(a, b, ev); } }
    for (let i = 0; i < nb; i++) { const b = l[i]; if (b.vx || b.vy) { for (let j = nb; j < l.length; j++) lovBat(l[j], b, ev || null); for (const s of STALPI) ciocnire(s, b, ev); perete(b, ev); } }
    return true;
  }
  /* 0: ai marcat tu (sus), 1: au marcat ceilalți (jos), -1: nimic */
  const gol = l => l[0].y < -l[0].r * .9 ? 0 : l[0].y > H + l[0].r * .9 ? 1 : -1;
  function simuleaza(l0, t) { const l = copie(l0); loveste(l, t); let n = 0, g = -1; while (n++ < 2400 && pas(l)) { g = gol(l); if (g >= 0) break; } return { l, g, n }; }

  /* loviturile care merită încercate: nasturele atinge ghemul prin diferite părți */
  function incercari(l, e, desime) {
    const b = l[0], r = [], ps = desime > 1 ? [.35, .6, .82, 1] : [.5, .95], c = desime > 1 ? 7 : 4;
    l.forEach((n, i) => { if (n.e !== e) return; const dx = b.x - n.x, dy = b.y - n.y, d = Math.sqrt(dx * dx + dy * dy), u = Math.atan2(dy, dx), z = Math.asin(Math.min(.98, (n.r + b.r) / d)) * .94; for (let k = -c; k <= c; k++) for (const p of ps) r.push([i, u + z * k / c, p]); });
    return r;
  }
  /* cât de bine stă echipa e după o lovitură */
  function nota(s, e) { if (s.g >= 0) return s.g === e ? 1000 - s.n * .02 : -1000; const b = s.l[0], y = e ? H - b.y : b.y; let v = (H - y) * .12 - Math.abs(b.x - MIJ) * .05; for (const n of s.l) if (n.f === 'p' && n.e === e) v -= Math.abs(n.x - MIJ) * .06 + Math.abs(n.y - (e ? 62 : 738)) * .05; return v; }
  /* gândirea telefonului, pe bucăți scurte, ca ecranul să nu se oprească: greu = 0, 1, 2 */
  function* gandeste(l, e, greu, zar) {
    zar = zar || Math.random; let c = incercari(l, e, greu ? 2 : 1).map(t => ({ t }));
    for (let i = 0; i < c.length; i++) { c[i].v = nota(simuleaza(l, tir(...c[i].t)), e); if (i % 6 === 5) yield; }
    c.sort((a, b) => b.v - a.v);
    if (greu) { const cap = c.slice(0, greu > 1 ? 9 : 5); for (const x of cap) { const s = simuleaza(l, tir(...x.t)); if (s.g >= 0) continue; const r = incercari(s.l, 1 - e, 1); let q = 0; for (let i = 0; i < r.length; i++) { if (simuleaza(s.l, tir(...r[i])).g === 1 - e) q++; if (i % 6 === 5) yield; } x.v -= q * 14; } cap.sort((a, b) => b.v - a.v); c = cap; }
    const x = greu ? c[0] : c[Math.floor(zar() * zar() * Math.min(9, c.length))], er = [.085, .032, .007][greu], z = (zar() + zar() - 1) * er;
    return [x.t[0], x.t[1] + z, Math.max(.2, Math.min(1, x.t[2] + (zar() - .5) * er * 2))];
  }
  /* o partidă întreagă ca socoteală curată, pentru duelul online: s = [nasturele, x, y, viteza]; [-1,0,0,0] = timpul a trecut, mută celălalt */
  const LIM = 40, GOLURI = 3;
  const partida = (r, ter, b) => ({ L: start(asezare(ter, b || 0)), sc: [0, 0], rand: r, nr: 0, fin: null, ter: ter || 0, b: b || 0 });
  const buna = (P, s) => { if (P.fin !== null || !Array.isArray(s) || s.length !== 4 || !s.every(v => typeof v === 'number' && isFinite(v))) return false; if (s[0] === -1) return true; const b = P.L[s[0]]; return !!b && b.e === P.rand && Math.abs(s[1] * s[1] + s[2] * s[2] - 1) < .001 && s[3] >= 150 && s[3] <= 150 + VM + .1; };
  function aplica(P, s) { let g = -1; if (s[0] >= 0) { const q = simuleaza(P.L, { i: s[0], x: s[1], y: s[2], v: s[3] }); P.L = q.l; g = q.g; } P.nr++; if (g >= 0) { P.sc[g]++; P.L = start(asezare(P.ter, P.b + P.sc[0] + P.sc[1])); P.rand = 1 - g; } else P.rand = 1 - P.rand; if (Math.max(...P.sc) >= GOLURI || (P.nr >= LIM && P.sc[0] !== P.sc[1])) P.fin = P.sc[0] > P.sc[1] ? 0 : 1; return g; }
  /* o lovitură de antrenament din datele ei scurte: [ghem, ai tăi, ceilalți, portar, ace, obstacole] */
  const masa = n => [corp('g', -1, ...n.g), ...n.t.map(p => corp('n', 0, ...p)), ...(n.c || []).map(p => corp('n', 1, ...p)), ...(n.p ? [corp('p', 1, ...n.p)] : []), ...(n.a || []).map(p => corp('a', -1, ...p)), ...(n.o || []).map(pune)];
  rad.PFM = { API: 2, W, H, CR, G, DT, MIJ, PUT, STALPI, RAZA, corp, scurt, bat, TER, asezare, copie, start, tir, loveste, pas, gol, simuleaza, incercari, gandeste, nota, masa, partida, buna, aplica, LIM, GOLURI };
  if (typeof module !== 'undefined') module.exports = rad.PFM;
})(typeof window === 'undefined' ? globalThis : window);
