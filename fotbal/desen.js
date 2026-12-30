/* Pastelo – Fotbal: desenele. Totul e făcut din cod: stofa, buzunarele, nasturii, ghemul. */
(function () {
  const M = PFM, TAU = Math.PI * 2;
  const ECHIPE = [
    { c: '#ffa9bb', i: '#ef7f97', l: '#ffd9e1', f: '#9b3f5a' }, { c: '#9be3c6', i: '#5fbf9b', l: '#d5f6e8', f: '#2d7a5e' },
    { c: '#c3b7f7', i: '#9382dd', l: '#e6e0ff', f: '#5746a5' }, { c: '#ffc78a', i: '#ee9d4c', l: '#ffe7cb', f: '#97571a' }, { c: '#97cff3', i: '#58a5d8', l: '#d6eefc', f: '#23638f' }];
  const cerc = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
  /* un nasture cu față: găurile sunt ochii, ața e zâmbetul. st: 0 liniștit, 1 mirat, 2 bucuros, 3 trist; ux, uy: unde se uită */
  function nasture(c, x, y, r, E, o) {
    o = o || {}; const p = o.p; c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot);
    c.fillStyle = 'rgba(60,45,80,.2)'; c.beginPath(); c.ellipse(r * .06, r * .16, r * 1.02, r * .98, 0, 0, TAU); c.fill();
    c.fillStyle = E.i; if (p) { c.beginPath(); const N = 12; for (let k = 0; k < N; k++) { const a = k / N * TAU; c.moveTo(Math.cos(a) * r * .84 + r * .17, Math.sin(a) * r * .84); c.arc(Math.cos(a) * r * .84, Math.sin(a) * r * .84, r * .17, 0, TAU); } c.fill(); cerc(c, 0, 0, r * .9); c.fill(); } else { cerc(c, 0, 0, r); c.fill(); }
    let g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, E.l); g.addColorStop(.45, E.c); g.addColorStop(1, E.c); c.fillStyle = g; cerc(c, 0, -r * .03, r * (p ? .86 : .93)); c.fill();
    c.strokeStyle = E.i; c.globalAlpha = .55; c.lineWidth = r * .055; cerc(c, 0, 0, r * .7); c.stroke(); c.globalAlpha = 1;
    g = c.createLinearGradient(0, -r * .7, 0, r * .7); g.addColorStop(0, E.c); g.addColorStop(1, E.l); c.fillStyle = g; cerc(c, 0, 0, r * .67); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = r * .08; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, r * .82, 3.5, 4.35); c.stroke();
    // ochii
    const st = o.st || 0, cl = o.cl, ex = r * .245, ey = -r * .1, er = r * (st === 1 ? .175 : .145);
    c.fillStyle = c.strokeStyle = E.f; c.lineWidth = r * .085;
    for (const s of [-1, 1]) { if (cl) { c.beginPath(); c.moveTo(s * ex - er, ey); c.lineTo(s * ex + er, ey); c.stroke(); } else if (st === 2) { c.beginPath(); c.arc(s * ex, ey + er * .5, er, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); } else { c.fillStyle = E.f; cerc(c, s * ex, ey, er); c.fill(); c.fillStyle = '#fff'; cerc(c, s * ex + (o.ux || 0) * er * .42, ey + (o.uy == null ? -.6 : o.uy) * er * .42, er * .38); c.fill(); } }
    // gura din ață
    c.strokeStyle = E.f; c.lineWidth = r * .08; c.beginPath(); if (st === 1) { c.ellipse(0, r * .26, r * .075, r * .1, 0, 0, TAU); } else if (st === 3) c.arc(0, r * .42, r * .18, Math.PI * 1.2, Math.PI * 1.8); else if (st === 2) { c.arc(0, r * .14, r * .23, .12, Math.PI - .12); c.closePath(); c.fillStyle = '#fff'; c.fill(); } else c.arc(0, r * .1, r * .2, .3, Math.PI - .3); c.stroke();
    c.fillStyle = E.i; c.globalAlpha = .5; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * r * .45, r * .13, r * .09, r * .06, 0, 0, TAU); c.fill(); } c.restore();
  }
  function ghem(c, x, y, r, a) {
    c.save(); c.translate(x, y); c.fillStyle = 'rgba(60,45,80,.22)'; c.beginPath(); c.ellipse(r * .08, r * .22, r, r * .95, 0, 0, TAU); c.fill(); c.rotate(a || 0); c.fillStyle = '#ffe08a'; cerc(c, 0, 0, r); c.fill(); c.save(); cerc(c, 0, 0, r); c.clip(); c.lineWidth = r * .13; c.lineCap = 'round';
    for (const [u, col] of [[.3, '#f2bd4b'], [1.9, '#fff0bd'], [3.6, '#eeb23c']]) { c.save(); c.rotate(u); c.strokeStyle = col; for (let k = -1; k < 3; k++) { c.beginPath(); c.arc(r * .95, 0, r * (.42 + k * .3 + .3), 1.9, 4.4); c.stroke(); } c.restore(); } c.restore(); c.strokeStyle = '#d99a24'; c.lineWidth = r * .1; cerc(c, 0, 0, r * .96); c.stroke(); c.restore();
  }
  function ac(c, x, y, r) { c.save(); c.translate(x, y); c.strokeStyle = 'rgba(60,45,80,.25)'; c.lineCap = 'round'; c.lineWidth = r * .3; c.beginPath(); c.moveTo(0, 0); c.lineTo(r * 1.5, r * 1.7); c.stroke(); const g = c.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r); g.addColorStop(0, '#fff'); g.addColorStop(.35, '#ff9db0'); g.addColorStop(1, '#e56f8a'); c.fillStyle = g; cerc(c, 0, 0, r); c.fill(); c.restore(); }
  /* obstacolele: rigla de croitorie, elasticul, suveica pe șina ei; q = cât tremură elasticul (0–1), t = clipa */
  function bat(c, b, q, t) {
    const L = Math.sqrt(b.dx * b.dx + b.dy * b.dy), r = b.r, n = Math.max(2, Math.round(2 * L / 12)); c.save();
    if (b.f === 'm') { const a = Math.sqrt(b.ax * b.ax + b.ay * b.ay) || 1, ux = b.ax / a, uy = b.ay / a, k = a + Math.abs(b.dx * ux + b.dy * uy) + 4; c.beginPath(); c.moveTo(b.x0 - ux * k, b.y0 - uy * k); c.lineTo(b.x0 + ux * k, b.y0 + uy * k); c.lineCap = 'round'; c.strokeStyle = 'rgba(60,45,80,.2)'; c.lineWidth = 7; c.stroke(); c.setLineDash([1, 9]); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(); c.setLineDash([]); }
    c.translate(b.x, b.y); c.rotate(Math.atan2(b.dy, b.dx)); const cap = (d, w, col) => { c.beginPath(); c.roundRect(-L - w, -w + d, 2 * (L + w), 2 * w, w); c.fillStyle = col; c.fill(); }; cap(4.5, r, 'rgba(60,45,80,.24)');
    if (b.f === 'b') { cap(0, r, '#d6a24b'); cap(-1.2, r - 1.6, '#fbe3a6'); c.strokeStyle = '#a8752c'; c.lineCap = 'round'; for (let i = 0; i <= n; i++) { const x = -L + 2 * L * i / n; c.lineWidth = 1.7; c.beginPath(); c.moveTo(x, -r + 2.4); c.lineTo(x, i % 2 ? -r + 6.5 : -r + 10); c.stroke(); } }
    else if (b.f === 'e') { cap(0, r, '#5b86d6'); cap(-1, r - 1.8, '#a9c8fa'); c.beginPath(); for (let i = 0; i <= n * 4; i++) { const x = -L + 2 * L * i / (n * 4), y = (i % 2 ? 1 : -1) * 2.2 + (q ? Math.sin(t / 22) * q * 7 * (1 - x * x / (L * L)) : 0); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.lineJoin = c.lineCap = 'round'; c.stroke(); for (const s of [-1, 1]) { c.fillStyle = '#5b86d6'; cerc(c, s * L, 0, r + 2.5); c.fill(); c.fillStyle = '#e4eeff'; cerc(c, s * L, -1, r - 2.6); c.fill(); } }
    else { cap(0, r, '#8a6fd0'); cap(-1.2, r - 1.7, '#cdbcf7'); c.fillStyle = '#ff9db0'; c.beginPath(); c.roundRect(-L * .5, -r + 3.2, L, 2 * r - 7.5, 5); c.fill(); c.strokeStyle = '#ffd3dc'; c.lineWidth = 1.6; for (let x = -L * .5 + 5; x < L * .5 - 2; x += 5) { c.beginPath(); c.moveTo(x, -r + 4.5); c.lineTo(x + 1.5, r - 5.5); c.stroke(); } }
    c.restore();
  }
  const cusut = (c, w, cul, l1, l2) => { c.setLineDash([l1 || 13, l2 || 8]); c.lineCap = 'round'; c.save(); c.translate(0, 1.8); c.strokeStyle = 'rgba(50,70,60,.22)'; c.lineWidth = w; c.stroke(); c.restore(); c.strokeStyle = cul; c.lineWidth = w; c.stroke(); c.setLineDash([]); };
  function contur(c) { const { W, H, CR } = M; c.beginPath(); c.moveTo(CR, 0); c.arcTo(W, 0, W, H, CR); c.arcTo(W, H, 0, H, CR); c.arcTo(0, H, 0, 0, CR); c.arcTo(0, 0, W, 0, CR); c.closePath(); }
  /* stofa cu liniile cusute; unitățile sunt cele ale terenului */
  function teren(c, noapte) {
    const { W, H, G, MIJ } = M, a = noapte ? ['#3f6a5c', '#447262'] : ['#a9ddc4', '#b5e4cd'], fir = noapte ? '#cfeadd' : '#fffdf6';
    c.save(); c.translate(0, 7); contur(c); c.fillStyle = noapte ? '#1a2c26' : '#7dbb9f'; c.lineWidth = 16; c.lineJoin = 'round'; c.strokeStyle = c.fillStyle; c.stroke(); c.restore(); contur(c); c.strokeStyle = noapte ? '#35594d' : '#94cfb3'; c.lineWidth = 16; c.stroke();
    c.save(); contur(c); c.clip(); for (let k = 0; k < 8; k++) { c.fillStyle = a[k % 2]; c.fillRect(0, k * H / 8, W, H / 8 + 1); }
    let s = 9; const z = () => (s = s * 16807 % 2147483647) / 2147483647; c.lineCap = 'round'; for (let k = 0; k < 2600; k++) { const x = z() * W, y = z() * H, u = z() * TAU, l = 3 + z() * 7; c.strokeStyle = z() < .5 ? 'rgba(255,255,255,.13)' : 'rgba(30,80,60,.075)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(u) * l, y + Math.sin(u) * l); c.stroke(); } c.restore();
    c.save(); contur(c); c.clip(); c.beginPath(); c.moveTo(14, H / 2); c.lineTo(W - 14, H / 2); cusut(c, 4.5, fir); cerc(c, MIJ, H / 2, 74); cusut(c, 4.5, fir); for (const y of [0, H]) { const q = y ? -1 : 1; c.beginPath(); c.moveTo(MIJ - 135, y + 12 * q); c.lineTo(MIJ - 135, y + 118 * q); c.lineTo(MIJ + 135, y + 118 * q); c.lineTo(MIJ + 135, y + 12 * q); cusut(c, 4.5, fir); } c.restore();
    c.save(); c.translate(MIJ, H / 2); const L = (W - 24) / W, V = (H - 24) / H; c.scale(L, V); c.translate(-MIJ, -H / 2); contur(c); cusut(c, 4, fir); c.restore();
    for (const y of [0, H]) { c.fillStyle = noapte ? '#22342e' : '#6fae92'; c.fillRect(MIJ - G + 4, y ? H - 3 : -26, 2 * G - 8, 29); }
  }
  /* buzunarul: bucata de stofă de deasupra ghemului; q = cât e de umflat */
  function buzunar(c, jos, E, q) {
    const { H, G, MIJ } = M; c.save(); c.translate(MIJ, jos ? H : 0); if (!jos) c.scale(1, -1); c.scale(1 + .05 * q, 1 + .14 * q); const w = G + 13, d = 62;
    const f = () => { c.beginPath(); c.moveTo(-w, 9); c.lineTo(w, 9); c.lineTo(w, d - 17); c.quadraticCurveTo(w, d - 10, w - 9, d - 8); c.lineTo(6, d + 5); c.quadraticCurveTo(0, d + 7, -6, d + 5); c.lineTo(-w + 9, d - 8); c.quadraticCurveTo(-w, d - 10, -w, d - 17); c.closePath(); };
    c.save(); c.translate(0, 4); f(); c.fillStyle = 'rgba(60,45,80,.2)'; c.fill(); c.restore(); f(); const g = c.createLinearGradient(0, 0, 0, d); g.addColorStop(0, E.i); g.addColorStop(.28, E.c); g.addColorStop(1, E.c); c.fillStyle = g; c.fill();
    c.save(); c.scale(.93, .86); c.translate(0, 3); f(); c.setLineDash([9, 6]); c.lineCap = 'round'; c.strokeStyle = E.l; c.lineWidth = 3; c.stroke(); c.restore(); c.fillStyle = E.l; c.beginPath(); c.roundRect(-w - 2, 4, 2 * w + 4, 12, 6); c.fill();
    for (const s of [-1, 1]) { c.fillStyle = '#fff'; cerc(c, s * G, 2, 9); c.fill(); c.fillStyle = E.i; cerc(c, s * G, 2, 5.5); c.fill(); } c.restore();
  }
  window.PFD = { VX: -15, VY: -82, VW: 530, VH: 964, ECHIPE, nasture, ghem, ac, bat, teren, buzunar, cerc };
})();
