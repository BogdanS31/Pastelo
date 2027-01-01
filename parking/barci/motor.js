/* Bărci – fizica, fără nimic pe ecran. Unități adevărate: metri, secunde, kilograme, newtoni. Unghi 0 = spre dreapta, -90° = în sus.
   Barca are trei mișcări: înainte (u), în lateral (v) și rotire (r), socotite față de apă. Nu există frână: o oprești dând înapoi. */
(function (rad) {
  const G = Math.PI / 180, DT = 1 / 60, TIMP = 1.35;   // TIMP: jocul merge puțin mai repede decât ceasul
  /* mu, mv = masa cu apa pe care o trage după ea; Iz = cât de greu se rotește; Xu, Xuu = frânarea apei în față; Yv, Yvv = în lateral (mult mai mare); Nr, Nrr = la rotire;
     F = împingerea; inap = cât din ea cu spatele; lx = de la mijloc la elice; fin = cât ține chila; av = suprafața prinsă de vânt, cv = cât de în față o prinde */
  const TIP = {
    motor: { L: 6, l: 2.4, m: 1100, mu: 1210, mv: 1870, Iz: 5750, Xu: 60, Xuu: 110, Yv: 350, Yvv: 900, Nr: 1000, Nrr: 2500, F: 1100, inap: .6, lx: 2.7, fin: 520, av: 5.5, cv: .35, max: 35 * G, rot: 90 * G, gaz: 2.2 },
    iaht: { L: 9.4, l: 3.1, m: 5200, mu: 5600, mv: 9100, Iz: 63000, Xu: 180, Xuu: 330, Yv: 1300, Yvv: 3000, Nr: 10000, Nrr: 20000, F: 3200, inap: .65, lx: 4.1, fin: 1500, av: 13, cv: .5, max: 38 * G, rot: 60 * G, gaz: 1.3, carma: 430, lateral: .13 }
  };
  const norm = a => Math.atan2(Math.sin(a), Math.cos(a));
  /* coca văzută de sus: șapte colțuri, botul în față */
  const coca = T => [[.5, 0], [.34, .33], [.12, .5], [-.5, .46], [-.5, -.46], [.12, -.5], [.34, -.33]].map(([a, b]) => [a * T.L, b * T.l]);
  const puse = (b, T) => { const c = Math.cos(b.a), s = Math.sin(b.a); return (T.H || (T.H = coca(T))).map(([x, y]) => [b.x + x * c - y * s, b.y + x * s + y * c]); };
  const drept = o => { if (o.H) return o.H; const c = Math.cos(o.a || 0), s = Math.sin(o.a || 0), h = o.L / 2, k = o.l / 2; return o.H = [[h, k], [-h, k], [-h, -k], [h, -k]].map(([x, y]) => [o.x + x * c - y * s, o.y + x * s + y * c]); };
  /* curentul și vântul dintr-un loc, la un moment */
  function curent(N, x, y) { let c = N.cur || [0, 0]; if (N.rau) { const q = N.rau, d = Math.abs((q.or ? y : x) - q.c) / q.l; if (d < 1) { const k = 1 - d * d; c = [q.v[0] * k, q.v[1] * k]; } else c = [0, 0]; } return c; }
  function vant(N, t) { const w = N.vant; if (!w) return [0, 0]; const k = 1 + (w.raf || 0) * (Math.sin(t * .9) * .6 + Math.sin(t * 2.3 + 1) * .4); return [Math.cos(w.a * G) * w.v * k, Math.sin(w.a * G) * w.v * k]; }
  /* un pas. c = { gaz: -1…1, carma: -1…1 } (ce cere omul); b.g, b.d = unde au ajuns cu adevărat maneta și cârma */
  function pas(b, c, N, t, dt) {
    const T = TIP[b.tip], mut = (x, y, v) => x + Math.max(-v, Math.min(v, y - x)); b.g = mut(b.g, c.gaz, T.gaz * dt); b.d = mut(b.d, c.carma * T.max, T.rot * dt);
    const cs = Math.cos(b.a), sn = Math.sin(b.a), cu = curent(N, b.x, b.y), vx = b.vx - cu[0], vy = b.vy - cu[1]; let u = vx * cs + vy * sn, v = -vx * sn + vy * cs; const r = b.r;
    const F = b.g >= 0 ? T.F * b.g * (.4 + .6 * b.g) : T.F * T.inap * b.g * (.4 - .6 * b.g), sd = Math.sin(b.d); let X, Y = 0, M = 0;
    if (T.carma) {   // elice fixă și cârmă: cârma lucrează în jetul elicei (numai înainte) și în apa care curge; cu spatele, elicea trage pupa într-o parte
      X = F; const p = -(F > 0 ? F * .75 * sd : 0) - T.carma * u * Math.abs(u) * sd, e = F < 0 ? F * T.lateral : 0; Y = p + e; M = -(p + e) * T.lx;
    } else { X = F * Math.cos(b.d); const p = -(F * sd + 42 * u * Math.abs(u) * sd); Y = p; M = -p * T.lx; }   // motorul se întoarce cu totul; oprit, ține loc de cârmă, dar slab
    X -= T.Xu * u + T.Xuu * u * Math.abs(u); Y -= T.Yv * v + T.Yvv * v * Math.abs(v); M -= T.Nr * r + T.Nrr * r * Math.abs(r);
    const vp = v - T.lx * .42 * r, f = -T.fin * Math.abs(u) * vp; Y += f; M -= f * T.lx * .42; M += (T.mu - T.mv) * u * v * .6;   // chila ține drumul, apa adăugată vrea să-l strice
    const w = vant(N, t), wx = w[0] - b.vx, wy = w[1] - b.vy, wu = wx * cs + wy * sn, wv = -wx * sn + wy * cs, q = .6 * Math.hypot(wx, wy); X += q * wu * T.av * .35; const fv = q * wv * T.av * .9; Y += fv; M += fv * T.cv;
    u += (X / T.mu + .45 * v * r) * dt; v += (Y / T.mv - T.mu / T.mv * u * r) * dt; b.r = Math.max(-2, Math.min(2, r + M / T.Iz * dt));
    b.vx = u * cs - v * sn + cu[0]; b.vy = u * sn + v * cs + cu[1]; b.x += b.vx * dt; b.y += b.vy * dt; b.a = norm(b.a + b.r * dt); return b;
  }
  /* ciocnirea a două forme cu colțuri: [adâncimea, nx, ny, locul atingerii], normala iese din B spre A */
  function sat(A, B) {
    let m = 1e9, nx = 0, ny = 0; for (const [P, s] of [[B, 1], [A, -1]]) for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; let x = q[1] - p[1], y = p[0] - q[0]; const h = Math.hypot(x, y); x /= h; y /= h; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const k of A) { const d = k[0] * x + k[1] * y; a0 = Math.min(a0, d); a1 = Math.max(a1, d); } for (const k of B) { const d = k[0] * x + k[1] * y; b0 = Math.min(b0, d); b1 = Math.max(b1, d); } const o1 = b1 - a0, o2 = a1 - b0; if (o1 <= 0 || o2 <= 0) return null; const o = Math.min(o1, o2); if (o < m) { m = o; const z = o1 < o2 ? 1 : -1; nx = x * z; ny = y * z; } }
    let px = 0, py = 0, n = 0; const inB = k => { let s = 0; for (let i = 0; i < B.length; i++) { const p = B[i], q = B[(i + 1) % B.length], c = (q[0] - p[0]) * (k[1] - p[1]) - (q[1] - p[1]) * (k[0] - p[0]); if (Math.abs(c) < 1e-9) continue; if (!s) s = Math.sign(c); else if (Math.sign(c) !== s) return false; } return true; }, inA = k => { let s = 0; for (let i = 0; i < A.length; i++) { const p = A[i], q = A[(i + 1) % A.length], c = (q[0] - p[0]) * (k[1] - p[1]) - (q[1] - p[1]) * (k[0] - p[0]); if (Math.abs(c) < 1e-9) continue; if (!s) s = Math.sign(c); else if (Math.sign(c) !== s) return false; } return true; };
    for (const k of A) if (inB(k)) { px += k[0]; py += k[1]; n++; } for (const k of B) if (inA(k)) { px += k[0]; py += k[1]; n++; } if (!n) { const k = A.reduce((a, b) => a[0] * nx + a[1] * ny < b[0] * nx + b[1] * ny ? a : b); px = k[0]; py = k[1]; n = 1; } return [m, nx, ny, px / n, py / n];
  }
  function rotund(A, o) {   // colțuri contra cerc
    let m = 1e9, bx = 0, by = 0, ins = true; for (let i = 0; i < A.length; i++) { const p = A[i], q = A[(i + 1) % A.length], dx = q[0] - p[0], dy = q[1] - p[1], t = Math.max(0, Math.min(1, ((o.x - p[0]) * dx + (o.y - p[1]) * dy) / (dx * dx + dy * dy))), x = p[0] + dx * t, y = p[1] + dy * t, d = Math.hypot(o.x - x, o.y - y); if (dx * (o.y - p[1]) - dy * (o.x - p[0]) < 0) ins = false; if (d < m) { m = d; bx = x; by = y; } }
    if (!ins && m >= o.r) return null; let nx = bx - o.x, ny = by - o.y; const h = Math.hypot(nx, ny) || 1; nx /= h; ny /= h; if (ins) { nx = -nx; ny = -ny; } return [ins ? o.r + m : o.r - m, nx, ny, bx, by];
  }
  /* atingerile: barca e împinsă afară și primește un impuls (cauciucurile de pe margini înghit aproape tot). Întoarce cea mai tare lovitură, în m/s */
  function atinge(b, N, sec) {
    const T = TIP[b.tip]; let tare = 0, cine = null, H = puse(b, T); const raza = T.L / 2 + .2;
    for (const o of N.ob) {
      if (o.r ? Math.hypot(o.x - b.x, o.y - b.y) > raza + o.r : Math.hypot(o.x - b.x, o.y - b.y) > raza + Math.hypot(o.L, o.l) / 2) continue; const k = o.r ? rotund(H, o) : sat(H, drept(o)); if (!k) continue; if (sec) return 1;
      const [d, nx, ny, px, py] = k, rx = px - b.x, ry = py - b.y;
      if (o.f === 'g') { const s = (b.vx - b.r * ry) * nx + (b.vy + b.r * rx) * ny; o.x -= nx * d; o.y -= ny * d; if (s < 0) { o.vx = (o.vx || 0) + nx * s * .9; o.vy = (o.vy || 0) + ny * s * .9; b.vx -= nx * s * .03; b.vy -= ny * s * .03; } o.atins = 1; continue; }   // geamandura se dă la o parte
      b.x += nx * d; b.y += ny * d; const wx = b.vx - b.r * ry, wy = b.vy + b.r * rx, vn = wx * nx + wy * ny; if (vn < 0) { const e = -vn > .8 ? .22 : .05, cn = rx * ny - ry * nx, j = -(1 + e) * vn / (1 / T.m + cn * cn / T.Iz), tx = -ny, ty = nx, vt = wx * tx + wy * ty, ct = rx * ty - ry * tx, jt = Math.max(-.22 * j, Math.min(.22 * j, -vt / (1 / T.m + ct * ct / T.Iz))); b.vx += (j * nx + jt * tx) / T.m; b.vy += (j * ny + jt * ty) / T.m; b.r += (cn * j + ct * jt) / T.Iz; if (-vn > tare) { tare = -vn; cine = [px, py]; } } H = puse(b, T);
    }
    return sec ? 0 : { tare, cine };
  }
  function lume(N, dt, t) { for (const o of N.ob) if (o.f === 'g') { if (o.x0 === undefined) { o.x0 = o.x; o.y0 = o.y; } o.vx = ((o.vx || 0) + (o.x0 - o.x) * 1.6 * dt) * (1 - 1.4 * dt); o.vy = ((o.vy || 0) + (o.y0 - o.y) * 1.6 * dt) * (1 - 1.4 * dt); o.x += o.vx * dt; o.y += o.vy * dt; } else if (o.f === 'v') { const d = o.la - o.de, p = ((t * o.v + (o.t || 0)) % (2 * d) + 2 * d) % (2 * d); o.x = o.de + (p < d ? p : 2 * d - p); o.a = p < d ? 0 : Math.PI; o.H = null; } }
  /* locul: dreptunghiul t (L × l); toate colțurile cocăi înăuntru, direcția bună, aproape oprită */
  function peLoc(b, N) { const t = N.t, T = TIP[b.tip], c = Math.cos(t.a), s = Math.sin(t.a); let n = 0; const H = puse(b, T); for (const [x, y] of H) { const dx = x - t.x, dy = y - t.y; if (Math.abs(dx * c + dy * s) <= t.L / 2 + .1 && Math.abs(dy * c - dx * s) <= t.l / 2 + .1) n++; } const d = Math.abs(norm(b.a - t.a)), ab = t.sens ? d : Math.min(d, Math.PI - d); return { in: n / H.length, ab, v: Math.hypot(b.vx, b.vy), bun: n === H.length && ab < 16 * G }; }
  const nou = N => ({ tip: N.tip || 'motor', x: N.st[0], y: N.st[1], a: N.st[2] * G, vx: 0, vy: 0, r: 0, g: 0, d: 0 });
  const M = { G, DT, TIMP, TIP, norm, coca, puse, curent, vant, pas, atinge, lume, peLoc, nou, LOV: .55 };
  if (typeof module !== 'undefined' && module.exports) module.exports = M; else rad.BM = M;
})(this);
