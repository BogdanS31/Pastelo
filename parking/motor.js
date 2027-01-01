/* Pastelo – Parking: regulile, fără nimic pe ecran. Unghi 0 = spre dreapta, -90 = în sus.
   Nivelurile sunt în niveluri.js, scrise scurt; expand() le desface, iar drum() reface drumul bun (indiciul) din șirul lui de pași. */
(function (rad) {
  const W = 380, H = 540, BORD = 16, G = Math.PI / 180, VMAX = 38 * G;
  const TIP = {
    mica: { L: 90, l: 44, ax: 54, vf: 125, vs: 80 },
    duba: { L: 114, l: 50, ax: 72, vf: 105, vs: 70 },
    /* tirul: capul, prins de remorcă la axa din spate; R = remorca (o = mijlocul ei față de cârlig, D = de la cârlig la roțile ei), vm = cât întorc roțile */
    tir: { L: 50, l: 34, ax: 34, vf: 100, vs: 58, vm: 30 * G, R: { L: 100, l: 34, D: 70, o: -38 } }
  };
  const colt = (o, m = 0) => {
    const c = Math.cos(o.a), s = Math.sin(o.a), h = o.L / 2 + m, k = o.l / 2 + m;
    return [[h, k], [h, -k], [-h, -k], [-h, k]].map(([u, v]) => [o.x + u * c - v * s, o.y + u * s + v * c]);
  };
  const peAxa = (p, x, y) => { let a = 1e9, b = -1e9; for (const q of p) { const d = q[0] * x + q[1] * y; if (d < a) a = d; if (d > b) b = d; } return [a, b]; };
  function drept(A, B, m = 0) {
    const r = (A.L + A.l + B.L + B.l) / 2 + m; if (Math.abs(A.x - B.x) > r || Math.abs(A.y - B.y) > r) return false;
    const p = colt(A, m), q = colt(B);
    for (const t of [A.a, A.a + Math.PI / 2, B.a, B.a + Math.PI / 2]) {
      const x = Math.cos(t), y = Math.sin(t), i = peAxa(p, x, y), j = peAxa(q, x, y);
      if (i[1] <= j[0] || j[1] <= i[0]) return false;
    }
    return true;
  }
  /* colțurile desenate sunt rotunjite; și atingerea ține cont de asta (v352), altfel „lovești” când pe ecran încă se vede loc. raz = cât de rotunjit e colțul fiecăruia */
  const raz = o => o.f === 'z' ? (o.s === 'a' || o.s === 'g' ? 10 : 4) : o.f === 'h' ? 5 : o.f === 's' || o.L === 100 ? 5 : o.tip || o.f === 'm' || o.L === 88 || o.L === 114 ? 11 : o.L === 50 ? 8 : Math.min(3, o.l / 2);
  const laSegm = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1))); return (p[0] - a[0] - x * t) ** 2 + (p[1] - a[1] - y * t) ** 2; };
  function atins(A, B, m = 0) {
    if (!drept(A, B, m)) return false; const ra = Math.min(raz(A), A.l / 2 + m - 1), rb = raz(B), a = { ...A, L: A.L + 2 * m - 2 * ra, l: A.l + 2 * m - 2 * ra }, b = { ...B, L: B.L - 2 * rb, l: B.l - 2 * rb }; if (drept(a, b)) return true;
    const p = colt(a), q = colt(b); let d = 1e9; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) d = Math.min(d, laSegm(p[i], q[j], q[(j + 1) % 4]), laSegm(q[j], p[i], p[(i + 1) % 4])); return d < (ra + rb) ** 2;
  }
  function rotund(A, c, m = 0) {
    const dx = c.x - A.x, dy = c.y - A.y, k = Math.cos(A.a), s = Math.sin(A.a);
    const u = Math.max(0, Math.abs(dx * k + dy * s) - A.L / 2), v = Math.max(0, Math.abs(dy * k - dx * s) - A.l / 2);
    return u * u + v * v < (c.r + m) ** 2;
  }
  /* remorca tirului; pentru celelalte, chiar mașina */
  const rem = A => { const T = A.tip === 'tir' && TIP.tir; return T ? { x: A.x - Math.cos(A.a) * T.ax / 2 + Math.cos(A.c) * T.R.o, y: A.y - Math.sin(A.a) * T.ax / 2 + Math.sin(A.c) * T.R.o, a: A.c, L: T.R.L, l: T.R.l } : A; };
  /* parcările mari (n.w × n.h) sunt cât vor ele, iar imaginea merge după mașină; lume(N) spune cât e parcarea în care se joacă */
  let LW = W, LH = H; const lume = N => { LW = N && N.W || W; LH = N && N.H || H; };
  const inAfara = (A, m = 0) => colt(A, m).some(([x, y]) => x < BORD || y < BORD || x > LW - BORD || y > LH - BORD);
  /* ce atinge mașina: 'bord', un obiect sau null */
  function atinge(A, ob, m = 0) {
    if (A.tip === 'tir') { const { tip, ...cap } = A; return atinge(cap, ob, m) || atinge(rem(A), ob, m); }
    if (inAfara(A, m)) return 'bord';
    for (const o of ob) if (!o.jos && (o.r ? rotund(A, o, m) : atins(A, o, m))) return o;
    return null;
  }
  /* un pas de drum d (negativ = cu spatele), cu roțile din față întoarse la unghiul v */
  function pas(A, d, v) {
    const ax = TIP[A.tip].ax, b = { ...A };
    let rx = A.x - Math.cos(A.a) * ax / 2, ry = A.y - Math.sin(A.a) * ax / 2;
    const da = d / ax * Math.tan(v), mid = A.a + da / 2;
    rx += Math.cos(mid) * d; ry += Math.sin(mid) * d; b.a = A.a + da;
    b.x = rx + Math.cos(b.a) * ax / 2; b.y = ry + Math.sin(b.a) * ax / 2;
    if (A.tip === 'tir') { const D = TIP.tir.R.D; let c = A.c; for (let i = 0; i < 5; i++) c = A.c + d / D * Math.sin(mid - (A.c + c) / 2); b.c = c; }   // remorca trage după cârlig; calculul merge la fel în ambele sensuri
    return b;
  }
  const indoit = A => A.tip === 'tir' ? Math.abs(norm(A.a - A.c)) : 0, IND = 62 * G;   // cât e îndoit tirul și cât are voie
  const norm = a => Math.atan2(Math.sin(a), Math.cos(a));
  function abatere(A, t) { A = rem(A); const d = Math.abs(norm(A.a - t.a)); return t.sens ? d : Math.min(d, Math.PI - d); }
  /* câte colțuri sunt pe loc (0–4) */
  function colturi(A, t, m = 2) {
    A = rem(A);
    const c = Math.cos(t.a), s = Math.sin(t.a);
    return colt(A).map(([x, y]) => { const dx = x - t.x, dy = y - t.y; return Math.abs(dx * c + dy * s) <= t.L / 2 + m && Math.abs(dy * c - dx * s) <= t.l / 2 + m; });
  }
  const parcat = (A, t) => colturi(A, t).every(Boolean) && abatere(A, t) < 9 * G;
  function precizie(A, t) {
    A = rem(A);
    const c = Math.cos(t.a), s = Math.sin(t.a), dx = A.x - t.x, dy = A.y - t.y;
    const u = Math.abs(dx * c + dy * s) / Math.max(8, (t.L - A.L) / 2 + 2), v = Math.abs(dy * c - dx * s) / Math.max(5, (t.l - A.l) / 2 + 2), w = abatere(A, t) / (9 * G);
    return Math.max(50, Math.round(100 - 50 * Math.min(1, u * .2 + v * .4 + w * .4)));
  }
  const stele = (lov, man, par) => !lov && man <= par ? 3 : lov <= 1 ? 2 : 1;
  /* un nivel scris scurt -> obiecte; o = oglindit, același nivel cu stânga și dreapta schimbate între ele */
  function expand(n, o) {
    o = !o !== !n.o;
    const w = n.w || W, X = x => o ? w - x : x, U = a => (o ? 180 - a : a) * G, S = d => o ? -d : d;
    const N = { k: n.k, x: !!n.x, par: n.par, p: n.p, o: !!o, strada: n.s, W: w, H: n.h || H, q: n.q || '', caut: !!n.v, dr: (n.d || []).map(d => ({ l: d[0], p: d[1].map(q => [X(q[0]), q[1]]) })), garaj: !!n.g, st: { x: X(n.st[0]), y: n.st[1], a: U(n.st[2]), tip: ['mica', 'duba', 'tir'][n.st[3] || 0], ...(n.st[3] === 2 ? { c: U(n.st[4]) } : {}) }, t: { x: X(n.t[0]), y: n.t[1], a: U(n.t[2]), L: n.t[3], l: n.t[4], sens: !!n.t[5] } };
    N.ob = n.ob.map(q => q[0] === 'm' ? { f: 'm', x: X(q[1]), y: q[2], a: U(q[3]), L: 88, l: 43 } : q[0] === 's' ? { f: 's', x: X(q[1]), y: q[2], a: U(q[3]), L: 100, l: 34 } : q[0] === 'z' || q[0] === 'h' ? { f: q[0], x: X(q[1]), y: q[2], a: 0, L: q[3], l: q[4], s: q[5] } : { f: q[0], x: X(q[1]), y: q[2], r: q[3] || 7 });
    /* bariera: ['b', x, y, lungimea, 0 culcată / 1 în picioare, cât stă ridicată, cât stă jos, de unde începe]; stâlpul e la capătul din stânga (sau de sus) și e un obiect obișnuit, f: 'p' */
    N.bil = (n.b || []).map(q => ({ x: X(q[0]), y: q[1] }));   // biletele de luat înainte de parcare
    N.mers = (n.me || []).map(q => q[0] === 'b' ? { f: 'b', x: X(q[1]), y: q[2], L: q[3], a: q[4] ? Math.PI / 2 : o ? Math.PI : 0, sus: q[5], jos: q[6], t: q[7], d: 1, r: 0 } : q[0] === 'r' ? { f: 'r', y: q[1], de: o ? w - q[3] : q[2], la: o ? w - q[2] : q[3], v: q[4], d: S(q[5]) } : { f: 'a', y: q[1], v: q[2], d: S(q[3]), x: X(q[4]) });
    for (const m of N.mers) if (m.f === 'b') N.ob.push({ f: 'p', x: m.x - Math.cos(m.a) * (m.L / 2 - 7), y: m.y - Math.sin(m.a) * (m.L / 2 - 7), a: 0, L: 16, l: 16 });
    return N;
  }
  /* brațul barierei; r = cât e ridicat (0 jos, 1 sus): văzut de sus, se scurtează spre stâlp */
  const brat = m => { const L = Math.max(1, (m.L - 16) * (1 - m.r)), k = -m.L / 2 + 15 + L / 2; return { f: 'b', x: m.x + Math.cos(m.a) * k, y: m.y + Math.sin(m.a) * k, a: m.a, L, l: 8 }; };
  const PAS = 9, VOL = [-1, -.5, 0, .5, 1];   // literele a–e = înainte, f–j = înapoi, cu volanul la una din cele cinci poziții
  function drum(N) { let A = { ...N.st, ...TIP[N.st.tip] }; const r = [{ x: A.x, y: A.y, a: A.a, c: A.c, d: 0 }], vm = TIP[N.st.tip].vm || VMAX; for (const c of N.p) { const i = c.charCodeAt(0) - 97, d = i < 5 ? 1 : -1; for (let j = 0; j < 3; j++) A = pas(A, d * PAS / 3, (N.o ? -1 : 1) * VOL[i % 5] * vm); r.push({ x: A.x, y: A.y, a: A.a, c: A.c, d }); } return r; }
  const API = 4;
  const M = { API, lume, expand, brat, drum, PAS, VOL, W, H, BORD, G, VMAX, TIP, colt, drept, rotund, atinge, pas, rem, indoit, IND, norm, abatere, colturi, parcat, precizie, stele };
  if (typeof module !== 'undefined' && module.exports) module.exports = M; else rad.PKM = M;
})(this);
