/* Pastelo – Parking: toate desenele, făcute din cod (mașini, conuri, tufe, rățuște, asfalt). */
var PKD = (function () {
  const { W, H, BORD, TIP } = PKM, P2 = Math.PI * 2;
  const CUL = [['#f58ea0', '#d9697f', '#ffc3cd'], ['#8fc6f0', '#5f9fd0', '#c6e4fa'], ['#f6d27a', '#d6a848', '#ffeab5'], ['#a5d9b1', '#74b485', '#d0f0d7'], ['#c9b6f0', '#9c86d0', '#e6dbfc'], ['#f8b98f', '#d98f60', '#ffdcc4'], ['#f3f0f7', '#c4bcd2', '#ffffff']];
  const LUM = { iarba: '#cfe8c4', iarba2: '#bfdeb3', asf: '#d8d2e4', asf2: '#cbc4da', str: '#beb6d0', linie: '#fff', bord: '#f4eefa', bordu: '#b5abc9', umbra: 'rgba(74,60,110,.2)', zid: '#ead9c6', zidu: '#c9b199', cr1: '#fff6c9', cr2: '#bfe6ff' };
  const INT = { iarba: '#35493c', iarba2: '#2d4035', asf: '#4a4358', asf2: '#423b4f', str: '#393245', linie: '#b9aed0', bord: '#75698c', bordu: '#352e42', umbra: 'rgba(0,0,0,.35)', zid: '#8b7768', zidu: '#5e4e44', cr1: '#ffe99a', cr2: '#8fd0fa' };
  let noapte = false;   // după culoarea adevărată a paginii, deci merge și cu temele
  const vezi = () => { const c = (getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g) || [255, 255, 255]).map(Number); noapte = c[0] * .3 + c[1] * .6 + c[2] * .1 < 110; };
  const intuneric = () => noapte;
  const pal = () => intuneric() ? INT : LUM;
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const cerc = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, P2); };
  const zar = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

  function masina(g, o, sv, op = {}) {
    const T = TIP[o.tip] || { L: o.L, l: o.l, ax: 54 }, L = T.L, l = T.l, h = L / 2, k = l / 2, [c, cu, cd] = CUL[o.k || 0], duba = o.tip === 'duba', p = pal();
    const cos = Math.cos(o.a), sin = Math.sin(o.a), lx = (sv[0] * cos + sv[1] * sin), ly = (sv[1] * cos - sv[0] * sin);
    g.save(); g.translate(o.x, o.y); g.rotate(o.a);
    if (op.faruri && intuneric()) { const gr = g.createRadialGradient(h, 0, 4, h, 0, 105); gr.addColorStop(0, 'rgba(255,240,180,.5)'); gr.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(h - 4, -k + 6); g.lineTo(h + 105, -k - 26); g.lineTo(h + 105, k + 26); g.lineTo(h - 4, k - 6); g.fill(); }
    g.fillStyle = p.umbra; rr(g, -h + lx * 7, -k + ly * 7, L, l, 13); g.fill();
    g.fillStyle = '#4a4458';
    for (const [x, y, v] of [[T.ax / 2, -k + 4, 1], [T.ax / 2, k - 4, 1], [-T.ax / 2, -k + 4, 0], [-T.ax / 2, k - 4, 0]]) { g.save(); g.translate(x, y); if (v) g.rotate(o.v || 0); rr(g, -8.5, -5.5, 17, 11, 4); g.fill(); g.restore(); }
    const cor = () => { g.beginPath(); g.moveTo(-h + 10, -k + 1); g.lineTo(h - 17, -k + 1); g.quadraticCurveTo(h, -k + 2, h, -k + 17); g.lineTo(h, k - 17); g.quadraticCurveTo(h, k - 2, h - 17, k - 1); g.lineTo(-h + 10, k - 1); g.quadraticCurveTo(-h, k - 1, -h, k - 11); g.lineTo(-h, -k + 11); g.quadraticCurveTo(-h, -k + 1, -h + 10, -k + 1); g.closePath(); };
    g.save(); g.translate(lx * 2.5, ly * 2.5); g.fillStyle = cu; cor(); g.fill(); g.restore();
    g.fillStyle = c; cor(); g.fill();
    g.strokeStyle = cd; g.lineWidth = 2; g.globalAlpha = .75; g.beginPath(); g.moveTo(h - 8, -k + 12); g.quadraticCurveTo(h - 14, 0, h - 8, k - 12); g.stroke(); g.globalAlpha = 1;
    // geamuri
    const f = duba ? h - 20 : h - 27, s = duba ? -h + 7 : -h + 12;
    g.fillStyle = '#6d6a90'; g.beginPath(); g.moveTo(f, -k + 7); g.quadraticCurveTo(f + 6, 0, f, k - 7); g.lineTo(f - 13, k - 10); g.lineTo(f - 13, -k + 10); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(f - 1, -k + 10); g.lineTo(f + 2, -4); g.lineTo(f - 11, -6); g.lineTo(f - 11, -k + 12); g.fill();
    if (!duba) { g.fillStyle = '#6d6a90'; rr(g, s, -k + 8, 9, l - 16, 4); g.fill(); }
    const a = s + (duba ? 0 : 11), b = f - 15; g.fillStyle = cu; rr(g, a + lx, -k + 7 + ly, b - a, l - 14, 8); g.fill(); g.fillStyle = cd; rr(g, a, -k + 7, b - a, l - 14, 8); g.fill();
    if (duba) { g.strokeStyle = c; g.lineWidth = 3; g.lineCap = 'round'; for (let x = a + 12; x < b - 6; x += 15) { g.beginPath(); g.moveTo(x, -k + 13); g.lineTo(x, k - 13); g.stroke(); } }
    else if (op.eu) { g.strokeStyle = c; g.lineWidth = 5; g.lineCap = 'butt'; g.beginPath(); g.moveTo(a, -4.5); g.lineTo(b, -4.5); g.moveTo(a, 4.5); g.lineTo(b, 4.5); g.stroke(); }
    // faruri, stopuri
    g.fillStyle = '#fff3bd'; for (const y of [-k + 9, k - 9]) { g.beginPath(); g.ellipse(h - 5, y, 3.4, 5, 0, 0, P2); g.fill(); }
    g.fillStyle = op.spate ? '#fff' : op.frana ? '#ff4f63' : '#e2707f'; for (const y of [-k + 5, k - 13]) { rr(g, -h + 1, y, 4, 8, 2); g.fill(); }
    g.restore();
  }
  function tufa(g, o, sv) {
    const p = pal(), n = 7, r = o.r; g.fillStyle = p.umbra; cerc(g, o.x + sv[0] * 6, o.y + sv[1] * 6, r); g.fill();
    const q = intuneric() ? ['#4d7a5b', '#66996f'] : ['#8ccf9a', '#b2e3b6'];
    g.fillStyle = q[0]; for (let i = 0; i < n; i++) { cerc(g, o.x + Math.cos(i / n * P2) * r * .58, o.y + Math.sin(i / n * P2) * r * .58, r * .43); g.fill(); }
    g.fillStyle = q[1]; cerc(g, o.x - sv[0] * r * .15, o.y - sv[1] * r * .15, r * .56); g.fill();
    g.fillStyle = '#fbd0dc'; for (const i of [.6, 2.6, 4.7]) { cerc(g, o.x + Math.cos(i) * r * .5, o.y + Math.sin(i) * r * .5, 2.6); g.fill(); }
  }
  function con(g, o, sv) {
    g.save(); g.translate(o.x, o.y); if (o.jos) { g.rotate(o.ra); g.globalAlpha = .9; }
    g.fillStyle = pal().umbra; rr(g, -9 + sv[0] * 3, -9 + sv[1] * 3, 18, 18, 5); g.fill(); g.fillStyle = '#e98a5c'; rr(g, -9, -9, 18, 18, 5); g.fill();
    if (o.jos) { g.fillStyle = '#f8a97d'; g.beginPath(); g.moveTo(-6, -7); g.lineTo(18, -2); g.lineTo(18, 2); g.lineTo(-6, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(5, -5); g.lineTo(5, 5); g.stroke(); }
    else for (const [r, c] of [[7, '#f8a97d'], [5, '#fff'], [3, '#f8a97d']]) { g.fillStyle = c; cerc(g, 0, 0, r); g.fill(); }
    g.restore();
  }
  function rata(g, o, sv, t) {
    for (let i = 2; i >= 0; i--) {
      const r = i ? 6 : 9.5, x = o.x - o.d * i * 21 - (i ? o.d * 3 : 0), y = o.y + (o.sta ? 0 : Math.sin(t * 9 + i * 1.7) * 1.8);
      g.fillStyle = pal().umbra; cerc(g, x + sv[0] * 4, y + sv[1] * 4, r); g.fill();
      g.fillStyle = '#f29b52'; g.beginPath(); g.ellipse(x + o.d * r * 1.7, y, r * .5, r * .34, 0, 0, P2); g.fill();
      g.fillStyle = i ? '#ffe28a' : '#fffaf0'; g.beginPath(); g.ellipse(x, y, r * 1.25, r, 0, 0, P2); g.fill(); g.beginPath(); g.moveTo(x - o.d * r, y - r * .5); g.lineTo(x - o.d * r * 1.7, y); g.lineTo(x - o.d * r, y + r * .5); g.fill();
      cerc(g, x + o.d * r * .95, y, r * .68); g.fill(); g.fillStyle = '#4a4458'; for (const s of [-1, 1]) { cerc(g, x + o.d * r * 1.15, y + s * r * .34, r * .13 + .4); g.fill(); }
    }
  }
  /* tot ce stă pe loc: se desenează o singură dată */
  function fundal(g, n, sv) {
    const p = pal(), z = zar(n.nr * 97 + 11);
    g.fillStyle = p.iarba; g.fillRect(-40, -40, W + 80, H + 80);
    g.fillStyle = p.bordu; rr(g, 6 + sv[0] * 2, 6 + sv[1] * 2, W - 12, H - 12, 22); g.fill(); g.fillStyle = p.bord; rr(g, 6, 6, W - 12, H - 12, 22); g.fill();
    g.fillStyle = p.asf; rr(g, 12, 12, W - 24, H - 24, 17); g.fill();
    g.fillStyle = p.asf2; for (let i = 0; i < 150; i++) { cerc(g, 18 + z() * (W - 36), 18 + z() * (H - 36), .7 + z() * 1.5); g.fill(); }
    if (n.strada) { const [a, b] = n.strada; g.fillStyle = p.str; g.fillRect(-40, a, W + 80, b - a); g.strokeStyle = p.linie; g.lineWidth = 3.5; g.setLineDash([20, 16]); g.beginPath(); g.moveTo(-40, (a + b) / 2); g.lineTo(W + 40, (a + b) / 2); g.stroke(); g.setLineDash([]); }
    for (const m of n.mers || []) if (m.f === 'r') { g.fillStyle = p.linie; g.globalAlpha = .5; for (let x = m.de - 14; x < m.la + 14; x += 22) { rr(g, x, m.y - 13, 11, 26, 4); g.fill(); } g.globalAlpha = 1; }
    // dungile dintre locuri
    g.strokeStyle = p.linie; g.lineWidth = 3; g.lineCap = 'round'; g.save(); rr(g, 12, 12, W - 24, H - 24, 17); g.clip(); g.globalAlpha = .85;
    for (const o of n.ob.filter(o => o.f === 'm').concat({ x: n.t.x, y: n.t.y, a: n.t.a })) {
      const paralel = n.k === 5 || n.k === 9; g.save(); g.translate(o.x, o.y); g.rotate(o.a);
      if (!paralel) { const k = n.st.tip === 'duba' ? 33 : 31, h = n.st.tip === 'duba' ? 62 : 50; g.beginPath(); g.moveTo(-h, -k); g.lineTo(h, -k); g.moveTo(-h, k); g.lineTo(h, k); g.stroke(); }
      g.restore();
    }
    g.restore(); g.globalAlpha = 1;
    if (n.garaj) { const t = n.t; g.fillStyle = p.str; rr(g, t.x - 33, t.y - 58, 66, 130, 4); g.fill(); }
  }
  function obiecte(g, n, sv) {
    const p = pal();
    for (const o of n.ob) {
      if (o.f === 'z') {
        const x = o.x - o.L / 2, y = o.y - o.l / 2, r = Math.min(9, o.L / 2, o.l / 2); g.fillStyle = p.umbra; rr(g, x + sv[0] * 7, y + sv[1] * 7, o.L, o.l, r); g.fill();
        g.fillStyle = p.zidu; rr(g, x + sv[0] * 2.5, y + sv[1] * 2.5, o.L, o.l, r); g.fill(); g.fillStyle = p.zid; rr(g, x, y, o.L, o.l, r); g.fill();
        if (o.L > 18 && o.l > 18) {
          g.save(); g.fillStyle = p.iarba2; rr(g, x + 5, y + 5, o.L - 10, o.l - 10, Math.max(3, r - 4)); g.fill(); g.clip(); const z = zar(Math.round(o.x * 7 + o.y)), nr = o.L * o.l / 520, cf = ['#fbd0dc', '#fff', '#ffe9a8', '#d9cdf8'];
          for (let i = 0; i < nr; i++) { const a = x + 10 + z() * (o.L - 20), b = y + 10 + z() * (o.l - 20), c = cf[z() * 4 | 0]; g.fillStyle = c; for (let j = 0; j < 5; j++) { cerc(g, a + Math.cos(j * 1.257) * 2.7, b + Math.sin(j * 1.257) * 2.7, 1.9); g.fill(); } g.fillStyle = '#f3bd55'; cerc(g, a, b, 1.5); g.fill(); } g.restore();
          if (o.L > 80 && o.l > 80) { const s = o.l > o.L; for (let q = 34; q < (s ? o.l : o.L) - 20; q += 76) tufa(g, { x: s ? o.x + (q % 3 - 1) * 14 : x + q, y: s ? y + q : o.y, r: 21 }, sv); }
        }
      } else if (o.f === 't') tufa(g, o, sv); else if (o.f === 'm') masina(g, o, sv);
    }
  }
  function loc(g, n, cs, t, gata) {
    const o = n.t, h = o.L / 2 - 4, k = o.l / 2 - 4, nr = cs.filter(Boolean).length; g.save(); g.translate(o.x, o.y); g.rotate(o.a);
    g.globalAlpha = intuneric() ? .4 : .6 + Math.sin(t * 3) * .12; g.fillStyle = nr === 4 ? '#b5e6bf' : '#cfc3fa'; rr(g, -h, -k, h * 2, k * 2, 10); g.fill(); g.globalAlpha = 1;
    g.strokeStyle = nr === 4 ? '#5fae74' : '#8d7cd8'; g.lineWidth = 3; g.setLineDash([9, 8]); g.lineDashOffset = -t * 14; rr(g, -h, -k, h * 2, k * 2, 10); g.stroke(); g.setLineDash([]);
    if (o.sens) { g.lineWidth = 5; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-14, 0); g.lineTo(18, 0); g.moveTo(7, -11); g.lineTo(18, 0); g.lineTo(7, 11); g.stroke(); }
    else { g.rotate(-o.a + (g.rot ? -Math.PI / 2 : 0)); g.fillStyle = g.strokeStyle; g.font = '900 32px Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('P', 0, 2); }
    g.restore();
  }
  return { masina, con, rata, fundal, obiecte, loc, pal, cerc, intuneric, CUL, vezi };
})();
