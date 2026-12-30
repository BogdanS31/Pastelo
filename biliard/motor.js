/* Pastelo – Biliard: fizica, regulile și gândirea telefonului; nimic pe ecran. Masa e de 500 × 1000, bila are raza 15.
   Pas fix (1/600 s), iar în simulare se folosesc doar + − × ÷ și radical, care dau același rezultat, bit cu bit, pe orice telefon.
   De asta la jocul online ajunge să trimitem lovitura: amândouă telefoanele o calculează la fel. Nu pune aici sin, cos, pow, hypot sau sort cu Math.random. */
(function (rad) {
  const W = 500, H = 1000, R = 15, DT = 1 / 600, VMAX = 3500, ALUN = 760, ROL = 105, E = .965, EB = .76, MB = .2, H2 = (a, b) => Math.sqrt(a * a + b * b);
  // mantinelele: șase bucăți, cu colțurile tăiate spre buzunare
  const c = 39, d = 34, q = 28, MANT = [
    [[0, c], [0, H / 2 - d], [-q, H / 2 - d + 9], [-q, c - q]], [[0, H / 2 + d], [0, H - c], [-q, H - c + q], [-q, H / 2 + d - 9]],
    [[W, H / 2 - d], [W, c], [W + q, c - q], [W + q, H / 2 - d + 9]], [[W, H - c], [W, H / 2 + d], [W + q, H / 2 + d - 9], [W + q, H - c + q]],
    [[W - c, 0], [c, 0], [c - q, -q], [W - c + q, -q]], [[c, H], [W - c, H], [W - c + q, H + q], [c - q, H + q]]];
  const BUZ = [[-9, -9, 25], [W + 9, -9, 25], [-19, H / 2, 23], [W + 19, H / 2, 23], [-9, H + 9, 25], [W + 9, H + 9, 25]], TINT = [[12, 12], [W - 12, 12], [2, H / 2], [W - 2, H / 2], [12, H - 12], [W - 12, H - 12]];
  const bila = (n, x, y) => ({ n, x, y, vx: 0, vy: 0, wx: 0, wy: 0, wz: 0, jos: false }), copie = l => { const z = l.map(b => ({ ...b })); if (l.ob) z.ob = l.ob.map(o => ({ ...o })); return z; };
  /* obstacolele nivelurilor de la 101 încolo, puse pe listă ca l.ob: c = cub de cretă, t = tac scurt, m = tac care se plimbă (doar cât se mișcă bilele). Sunt bețe: mijlocul x, y și jumătatea lor dx, dy (la cretă 0);
     cel care se plimbă merge cu ax, ay în jurul lui x0, y0; s = unde e (-1…1), d = încotro. Nu împinge bile oprite, se întoarce din ele, așa că totul se oprește mereu */
  const obst = a => a.map(([f, x, y, dx, dy, ax, ay, s, d]) => { const o = { f, x, y, dx: dx || 0, dy: dy || 0, r: f === 'c' ? 23 : 10 }; if (f === 'm') { o.x0 = x; o.y0 = y; o.ax = ax; o.ay = ay; o.s = s; o.d = d; o.x += ax * s; o.y += ay * s; } return o; });
  function fata(o, x, y) { const L = o.dx * o.dx + o.dy * o.dy; let t = L ? ((x - o.x) * o.dx + (y - o.y) * o.dy) / L : 0; t = t < -1 ? -1 : t > 1 ? 1 : t; return [o.x + o.dx * t, o.y + o.dy * t]; }
  function plimba(o, l) { const s0 = o.s; o.s += o.d * 95 * DT / H2(o.ax, o.ay); if (o.s > 1) { o.s = 1; o.d = -1; } else if (o.s < -1) { o.s = -1; o.d = 1; } o.x = o.x0 + o.ax * o.s; o.y = o.y0 + o.ay * o.s; for (const b of l) if (!b.jos && !mic(b)) { const [x, y] = fata(o, b.x, b.y); if (H2(b.x - x, b.y - y) < R + o.r) { o.s = s0; o.d = -o.d; o.x = o.x0 + o.ax * s0; o.y = o.y0 + o.ay * s0; return; } } }
  function lovOb(o, b, ev) { const [px, py] = fata(o, b.x, b.y), m = H2(b.x - px, b.y - py), Q = R + o.r; if (m >= Q || !m) return; const nx = (b.x - px) / m, ny = (b.y - py) / m, vn = b.vx * nx + b.vy * ny; b.x = px + nx * Q; b.y = py + ny * Q; if (vn >= 0) return; const tx = -ny, ty = nx, vt = b.vx * tx + b.vy * ty, al = vt - b.wz * R, mx = MB * (1 + EB) * -vn, dt = -Math.max(-mx, Math.min(mx, al * 2 / 7)), n2 = -EB * vn, t2 = vt + dt; b.vx = nx * n2 + tx * t2; b.vy = ny * n2 + ty * t2; b.wz -= 2.5 * dt / R; b.wx *= .45; b.wy *= .45; ev.push({ k: 'm', n: b.n, v: -vn }); }
  const mic = b => b.vx || b.vy || b.wx || b.wy || b.wz;

  /* din unghi și putere (0–1) în lovitura trimisă: direcția x, y, viteza v, efectul sx (lateral) și sy (sus / jos), fiecare -1…1 */
  const rot = (v, k) => Math.round(v * k) / k, tir = (u, p, sx, sy) => ({ x: rot(Math.cos(u), 1e6), y: rot(Math.sin(u), 1e6), v: rot(90 + (VMAX - 90) * Math.pow(p, 1.65), 10), sx: rot(sx || 0, 100), sy: rot(sy || 0, 100) });
  function loveste(b, s) { const v = s.v; b.vx = s.x * v; b.vy = s.y * v; const k = 2.5 * v / R * .52 * s.sy; b.wx = -s.y * k; b.wy = s.x * k; b.wz = 2.5 * v / R * .42 * s.sx; }
  /* bilele lipite între ele (spargerea) se ating toate deodată: acolo folosim arcuri foarte tari și pași de 12 ori mai mici, altfel forța trece prin grămadă fără s-o miște */
  function gramada(l, ev) {
    let iute = false; for (const b of l) if (!b.jos && b.vx * b.vx + b.vy * b.vy > 9e4) { iute = true; break; } if (!iute) return false;
    const P = [], z = (2 * R + 6) ** 2, z2 = (2 * R + 14) ** 2; let k = 0; for (let i = 0; i < l.length; i++) { const a = l[i]; if (a.jos) continue; for (let j = i + 1; j < l.length; j++) { const b = l[j]; if (b.jos) continue; const d = (b.x - a.x) ** 2 + (b.y - a.y) ** 2; if (d < z2) { P.push([a, b, d < 4 * R * R]); if (d < z) k++; } } } if (k < 5) return false;
    const N = 12, h = DT / N, K = 8e5; for (let n = 0; n < N; n++) { for (const p of P) { const a = p[0], b = p[1], dx = b.x - a.x, dy = b.y - a.y, d = dx * dx + dy * dy; if (d >= 4 * R * R) { p[2] = false; continue; } const m = Math.sqrt(d), nx = dx / m, ny = dy / m, v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny, f = Math.max(0, K * (2 * R - m) + 130 * v) * h; if (!p[2]) { p[2] = true; if (v > 15) ev.push({ k: 'b', a: a.n, b: b.n, v }); } a.vx -= f * nx; a.vy -= f * ny; b.vx += f * nx; b.vy += f * ny; } for (const b of l) if (!b.jos) { b.x += b.vx * h; b.y += b.vy * h; } } return true;
  }
  /* un pas; ev primește ce s-a întâmplat */
  function pas(l, ev) {
    for (const b of l) {
      if (b.jos || !mic(b)) continue; const ux = b.vx - R * b.wy, uy = b.vy + R * b.wx, s = H2(ux, uy);
      if (s > 3.5 * ALUN * DT) { const a = ALUN * DT / s, k = 2.5 / R; b.vx -= a * ux; b.vy -= a * uy; b.wy += k * a * ux; b.wx -= k * a * uy; }
      else { const v = H2(b.vx, b.vy), f = v > ROL * DT ? 1 - ROL * DT / v : 0; b.vx *= f; b.vy *= f; b.wy = b.vx / R; b.wx = -b.vy / R; }
      const z = 9 * DT; b.wz = Math.abs(b.wz) <= z ? 0 : b.wz - Math.sign(b.wz) * z; if (H2(b.vx, b.vy) < 2 && s < 4) b.wz = Math.abs(b.wz) < 3 ? 0 : b.wz;
    }
    if (!gramada(l, ev)) { for (const b of l) if (!b.jos && (b.vx || b.vy)) { b.x += b.vx * DT; b.y += b.vy * DT; }
    for (let i = 0; i < l.length; i++) { const a = l[i]; if (a.jos) continue;
      for (let j = i + 1; j < l.length; j++) { const b = l[j]; if (b.jos) continue; let dx = b.x - a.x, dy = b.y - a.y; if (dx > 30 || dx < -30 || dy > 30 || dy < -30) continue; const dd = dx * dx + dy * dy; if (dd >= 4 * R * R) continue;
        const vx = a.vx - b.vx, vy = a.vy - b.vy, vv = vx * vx + vy * vy, dv = dx * vx + dy * vy; if (dv <= 0) { if (dd < 4 * R * R - .5) { const m = Math.sqrt(dd) || 1, k = (2 * R - m) / m / 2; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k; } continue; }
        const t = Math.min(DT, (-dv + Math.sqrt(Math.max(0, dv * dv + vv * (4 * R * R - dd)))) / vv);   // înapoi exact la clipa atingerii
        a.x -= a.vx * t; a.y -= a.vy * t; b.x -= b.vx * t; b.y -= b.vy * t; dx = b.x - a.x; dy = b.y - a.y; const m = H2(dx, dy), nx = dx / m, ny = dy / m, p = (vx * nx + vy * ny) * (1 + E) / 2;
        if (p > 0) { a.vx -= p * nx; a.vy -= p * ny; b.vx += p * nx; b.vy += p * ny; ev.push({ k: 'b', a: a.n, b: b.n, v: p }); } a.x += a.vx * t; a.y += a.vy * t; b.x += b.vx * t; b.y += b.vy * t; } } }
    if (l.ob) { for (const o of l.ob) if (o.f === 'm') plimba(o, l); for (const b of l) if (!b.jos && (b.vx || b.vy)) for (const o of l.ob) lovOb(o, b, ev); }
    for (const b of l) {
      if (b.jos || !(b.vx || b.vy)) continue; if (b.x > R && b.x < W - R && b.y > R && b.y < H - R) continue;
      let g = false; for (let i = 0; i < 6; i++) { const p = BUZ[i]; if (H2(b.x - p[0], b.y - p[1]) < p[2]) { b.jos = true; b.vx = b.vy = b.wx = b.wy = b.wz = 0; ev.push({ k: 'p', n: b.n, p: i }); g = true; break; } } if (g) continue;
      for (const m of MANT) {
        let bd = 1e9, px = 0, py = 0; for (let i = 0; i < 4; i++) { const [x1, y1] = m[i], [x2, y2] = m[(i + 1) % 4], ex = x2 - x1, ey = y2 - y1, t = Math.max(0, Math.min(1, ((b.x - x1) * ex + (b.y - y1) * ey) / (ex * ex + ey * ey))), qx = x1 + ex * t, qy = y1 + ey * t, dq = H2(b.x - qx, b.y - qy); if (dq < bd) { bd = dq; px = qx; py = qy; } }
        if (bd >= R || !bd) continue; const nx = (b.x - px) / bd, ny = (b.y - py) / bd, vn = b.vx * nx + b.vy * ny; b.x = px + nx * R; b.y = py + ny * R; if (vn >= 0) continue;
        const tx = -ny, ty = nx, vt = b.vx * tx + b.vy * ty, al = vt - b.wz * R, mx = MB * (1 + EB) * -vn, dt = -Math.max(-mx, Math.min(mx, al * 2 / 7)); const n2 = -EB * vn, t2 = vt + dt; b.vx = nx * n2 + tx * t2; b.vy = ny * n2 + ty * t2; b.wz -= 2.5 * dt / R; b.wx *= .45; b.wy *= .45; ev.push({ k: 'm', n: b.n, v: -vn });
      }
      if (b.x < -60 || b.y < -60 || b.x > W + 60 || b.y > H + 60) { b.jos = true; b.vx = b.vy = 0; ev.push({ k: 'p', n: b.n, p: 0 }); }
    }
  }
  const stau = l => l.every(b => b.jos || !mic(b));
  function rezumat(ev) { const r = { prima: null, buz: [], mant: 0 }; for (const e of ev) { if (e.k === 'b' && r.prima === null && (e.a === 0 || e.b === 0)) r.prima = e.a || e.b; else if (e.k === 'p') r.buz.push(e.n); else if (e.k === 'm') r.mant++; } return r; }
  function simuleaza(l, s) { l = copie(l); const ev = [], a = l.find(b => b.n === 0); loveste(a, s.v ? s : tir(s.u, s.p, s.x, s.y)); for (let i = 0; i < 40000 && !stau(l); i++) pas(l, ev); return { l, r: rezumat(ev) }; }

  /* ---------- așezarea și regulile: 1–7 pline, 9–15 dungate, 8 la urmă ---------- */
  function asezare(rnd) {
    const ames = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }, l = [bila(0, W / 2, 745)], p = ames([1, 2, 3, 4, 5, 6, 7]), g = ames([9, 10, 11, 12, 13, 14, 15]), o = Array(15); o[4] = 8; const k = rnd() < .5; o[10] = (k ? p : g).pop(); o[14] = (k ? g : p).pop(); const rest = ames(p.concat(g)); for (let i = 0; i < 15; i++) if (!o[i]) o[i] = rest.pop();
    let i = 0; for (let r = 0; r < 5; r++) for (let s = 0; s <= r; s++) l.push(bila(o[i++], W / 2 + (s - r / 2) * (2 * R + .1) + (rnd() - .5) * .06, 262 - r * (R * 1.7321 + .1) + (rnd() - .5) * .06)); return l;
  }
  const tip = n => n === 8 ? 'n' : n < 8 ? 'p' : 'd', alt = t => t === 'p' ? 'd' : 'p', raman = (l, t) => l.filter(b => !b.jos && b.n && tip(b.n) === t).length;
  const liber = (l, x, y, fara) => x >= R + 1 && y >= R + 1 && x <= W - R - 1 && y <= H - R - 1 && l.every(b => b.jos || b.n === fara || H2(b.x - x, b.y - y) > 2 * R + .5) && (!l.ob || l.ob.every(o => { const q = fata(o, x, y); return H2(q[0] - x, q[1] - y) > R + o.r + .5; }));
  function pePunct(l, n, x, y) { const b = l.find(e => e.n === n); for (let i = 0; i < 400; i++) { const v = y + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 6; if (liber(l, x, v, n)) { Object.assign(b, bila(n, x, v)); return; } } }
  /* S = { rand, grup: [t0, t1], spart } → ce urmează. l = bilele după lovitură, r = rezumatul, inainte = câte din grupa lui erau */
  function arbitru(S, l, r, inainte) {
    const j = S.rand, g = S.grup[j], alb = r.buz.includes(0), opt = r.buz.includes(8), o = { fault: null, castiga: null, rand: j, grup: S.grup.slice(), iar: false, optSus: false };
    if (alb) o.fault = 'alb'; else if (r.prima === null) o.fault = 'nimic'; else if (S.spart) { if (!g && r.prima === 8) o.fault = 'alta'; else if (g && (inainte ? tip(r.prima) !== g : r.prima !== 8)) o.fault = 'alta'; }
    if (opt) { if (!S.spart) o.optSus = true; else { o.castiga = g && !inainte && !o.fault ? j : 1 - j; return o; } }
    const b = r.buz.filter(n => n && n !== 8); if (!g && !o.fault && b.length) { const t = tip(b[0]); o.grup[j] = t; o.grup[1 - j] = alt(t); o.nou = t; }
    const gg = o.grup[j]; o.iar = !o.fault && (gg ? b.some(n => tip(n) === gg) : b.length > 0); o.rand = o.iar ? j : 1 - j; return o;
  }

  /* ---------- o partidă de opt bile, ca o socoteală curată: P = { l, S, mana, fin } ----------
     mana: 'jos' = alba se pune sub linie (la spargere), true = oriunde; fin = cine a câștigat (0 / 1) */
  const zar = s => { s = s % 2147483646 + 1; return () => (s = s * 48271 % 2147483647) / 2147483647; };
  const partida = (rnd, incepe) => ({ l: asezare(rnd), S: { rand: incepe, grup: [null, null], spart: false }, mana: 'jos', fin: null });
  const ale = P => { const g = P.S.grup[P.S.rand]; return g ? raman(P.l, g) : 9; };
  function albaSus(l) { const a = l[0]; Object.assign(a, bila(0, W / 2, 745)); if (!liber(l, W / 2, 745, 0)) pePunct(l, 0, W / 2, 745); }
  function dupa(P, r, inainte) {   // după ce s-au oprit bilele: cine urmează, ce se pune la loc
    const o = arbitru(P.S, P.l, r, inainte); if (o.castiga !== null) { P.fin = o.castiga; return o; }
    if (o.optSus) pePunct(P.l, 8, W / 2, 262); if (P.l[0].jos) albaSus(P.l); P.S = { rand: o.rand, grup: o.grup, spart: true }; P.mana = !!o.fault; return o;
  }
  const poatePune = (P, x, y) => !!P.mana && (P.mana !== 'jos' || y >= 745) && liber(P.l, x, y, 0);
  function timp(P) { P.S = { ...P.S, rand: 1 - P.S.rand }; P.mana = P.S.spart ? true : 'jos'; }   // a trecut timpul: celălalt, cu alba în mână
  /* lovitura ca șir de numere: [x, y, v, sx, sy, albaX, albaY, timp, semnul mesei de dinainte] */
  const semn = P => { let h = P.S.rand + 7; for (const b of P.l) if (b.n || !P.mana) h = (h * 31 + (b.jos ? 1 : Math.round(b.x * 1e4) + Math.round(b.y * 1e4) * 3)) % 1000000007; return h; };
  const nr = (v, a, b) => typeof v === 'number' && v >= a && v <= b;
  function buna(P, s) { return Array.isArray(s) && s.length === 9 && P.fin === null && s[8] === semn(P) && (s[7] === 1 || s[7] === 0 && nr(s[0], -1, 1) && nr(s[1], -1, 1) && Math.abs(s[0] * s[0] + s[1] * s[1] - 1) < 1e-4 && nr(s[2], 90, VMAX) && nr(s[3], -1, 1) && nr(s[4], -1, 1) && nr(s[5], 0, W) && nr(s[6], 0, H) && (s[5] === P.l[0].x && s[6] === P.l[0].y || poatePune(P, s[5], s[6]))); }
  const lovitura = s => ({ x: s[0], y: s[1], v: s[2], sx: s[3], sy: s[4] });
  function aplica(P, s) { if (s[7]) { timp(P); return null; } const k = ale(P); P.l[0].x = s[5]; P.l[0].y = s[6]; const q = simuleaza(P.l, lovitura(s)); P.l = q.l; return dupa(P, q.r, k); }

  /* ---------- gândirea telefonului ---------- */
  function drum(l, x1, y1, x2, y2, fara, m) { const dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy; for (const b of l) { if (b.jos || fara.includes(b.n)) continue; const t = Math.max(0, Math.min(1, ((b.x - x1) * dx + (b.y - y1) * dy) / L)); if (H2(b.x - x1 - dx * t, b.y - y1 - dy * t) < 2 * R + m) return false; } if (l.ob) { const D = Math.sqrt(L), n = Math.ceil(D / 6); for (const o of l.ob) for (let i = 0; i <= n; i++) { const x = x1 + dx * i / n, y = y1 + dy * i / n, q = fata(o, x, y); if (H2(q[0] - x, q[1] - y) < R + o.r + m) return false; } } return true; }
  /* loviturile directe, de la ușoară la grea; bune = numerele permise */
  function directe(l, bune) {
    const a = l.find(b => b.n === 0), o = []; if (a.jos) return o;
    for (const b of l) { if (b.jos || !bune(b.n)) continue; for (let i = 0; i < 6; i++) { const [tx, ty] = TINT[i], dx = tx - b.x, dy = ty - b.y, D = H2(dx, dy), nx = dx / D, ny = dy / D; if (i === 2 || i === 3) { if (Math.abs(nx) < .5) continue; }
      const gx = b.x - nx * 2 * R, gy = b.y - ny * 2 * R, ax = gx - a.x, ay = gy - a.y, A = H2(ax, ay); if (A < 1) continue; const cs = (ax * nx + ay * ny) / A; if (cs < .2) continue; if (!drum(l, b.x, b.y, tx, ty, [0, b.n], -1) || !drum(l, a.x, a.y, gx, gy, [0, b.n], -.5)) continue;
      o.push({ n: b.n, u: Math.atan2(ay, ax), p: Math.min(.95, .2 + Math.sqrt((D / cs / cs + A * .6) / 2600) * .62), g: cs * cs * 1000 / (D + 120) * 700 / (A + 350) * ((i === 2 || i === 3) ? Math.abs(nx) : 1) }); } }
    return o.sort((x, y) => y.g - x.g);
  }
  /* încearcă pe rând lovituri, cu fizica adevărată; note(l, r) spune cât de bună e poziția. Întoarce un „pas” de chemat până dă rezultatul. */
  function gandeste(l, bune, nota, rnd, cate) {
    const C = []; for (const s of directe(l, bune).slice(0, cate || 6)) for (const k of [1, .8, 1.3]) for (const y of [0, -.7, .7]) C.push({ ...s, p: Math.min(1, s.p * k), y, x: 0 });
    let i = 0, best = null, sig = 0; const proba = s => { const q = simuleaza(l, s), n = nota(q.l, q.r, s); if (!best || n > best.nota) best = { ...s, nota: n, r: q.r }; };
    return () => { if (i < C.length) { proba(C[i++]); return null; } if ((!best || best.nota < 40) && sig < 46) { const a = l[0], t = l.filter(b => !b.jos && bune(b.n)); if (!t.length) return best || { u: rnd() * 6.28, p: .4, x: 0, y: 0 }; const b = t[Math.floor(rnd() * t.length)]; proba(sig % 3 ? { u: Math.atan2(b.y - a.y, b.x - a.x) + (rnd() - .5) * .16, p: .25 + rnd() * .45, x: 0, y: 0 } : { u: rnd() * 6.283, p: .35 + rnd() * .4, x: 0, y: 0 }); sig++; return null; } return best; };
  }
  function locAlb(l, bune, rnd, jos) {   // unde așază bila albă când o are în mână
    let best = null; for (const b of l) { if (b.jos || !bune(b.n)) continue; for (const [tx, ty] of TINT) { const D = H2(tx - b.x, ty - b.y), nx = (tx - b.x) / D, ny = (ty - b.y) / D; for (const k of [90, 150, 230]) for (const u of [0, .3, -.3]) { const x = b.x - (nx * Math.cos(u) - ny * Math.sin(u)) * k, y = b.y - (ny * Math.cos(u) + nx * Math.sin(u)) * k; if (jos && y < 745 || !liber(l, x, y, 0)) continue; const z = copie(l); Object.assign(z[0], bila(0, x, y)); const o = directe(z, bune)[0]; if (o && (!best || o.g > best.g)) best = { x, y, g: o.g }; } } }
    if (best) return best; for (let i = 0; i < 300; i++) { const x = 20 + rnd() * 460, y = 20 + rnd() * 960; if (liber(l, x, y, 0)) return { x, y }; } return { x: 250, y: 745 };
  }
  /* pe unde merge bila albă până la prima atingere: { x, y, b } */
  function raza(l, u) {
    const a = l[0], x = Math.cos(u), y = Math.sin(u); let T = 1e9, b = null; for (const o of l) { if (o.jos || !o.n) continue; const dx = o.x - a.x, dy = o.y - a.y, p = dx * x + dy * y, h = dx * dx + dy * dy - p * p; if (p <= 0 || h >= 4 * R * R) continue; const t = p - Math.sqrt(4 * R * R - h); if (t < T) { T = t; b = o; } }
    for (const [p, v, m] of [[a.x, x, W], [a.y, y, H]]) if (v) { const t = ((v > 0 ? m - R : R) - p) / v; if (t < T && t >= 0) { T = t; b = null; } } if (l.ob) for (let t = 0; t < T; t += 2) if (l.ob.some(o => { const q = fata(o, a.x + x * t, a.y + y * t); return H2(q[0] - a.x - x * t, q[1] - a.y - y * t) < R + o.r; })) { T = t; b = null; break; } return { x: a.x + x * T, y: a.y + y * T, b, t: T };
  }
  const API = 2, M = { API, obst, fata, W, H, R, DT, tir, zar, partida, ale, albaSus, dupa, timp, poatePune, semn, buna, lovitura, aplica, MANT, BUZ, TINT, bila, copie, loveste, pas, stau, rezumat, simuleaza, asezare, tip, alt, raman, liber, pePunct, arbitru, directe, gandeste, locAlb, raza };
  if (typeof module !== 'undefined' && module.exports) module.exports = M; else rad.PBM = M;
})(this);
