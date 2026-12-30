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

  /* ---------- vehiculele din garaj: toate cât mașina (90 × 44), deci jocul rămâne la fel de greu ----------
     1 curse, 2 camionetă, 3 motocicletă cu ataș, 4 tractor, 5 barcă pe roți, 6 camion, 7 aurie, 8 cap de tir, 9 rulotă, 10 înghețată */
  const GEAM = '#6d6a90', ROT = '#4a4458';
  function vehicul(g, o, sv, id, op) {
    const p = pal(), cos = Math.cos(o.a), sin = Math.sin(o.a), lx = sv[0] * cos + sv[1] * sin, ly = sv[1] * cos - sv[0] * sin, h = 45, k = 22;
    const pl = (c, x, y, w, l, r) => { g.fillStyle = c; rr(g, x, y, w, l, r); g.fill(); }, ce = (c, x, y, r) => { g.fillStyle = c; cerc(g, x, y, r); g.fill(); }, li = (c, w, ...q) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); q.forEach((a, i) => i ? g.lineTo(a[0], a[1]) : g.moveTo(a[0], a[1])); g.stroke(); };
    const roata = (x, y, w, l, v) => { g.save(); g.translate(x, y); if (v) g.rotate(o.v || 0); pl(ROT, -w / 2, -l / 2, w, l, Math.min(4, l / 2)); g.restore(); }, inalt = (c, cu, x, y, w, l, r, z = 2.5) => { pl(cu, x + lx * z, y + ly * z, w, l, r); pl(c, x, y, w, l, r); };
    const far = (x, ys) => ys.forEach(y => { g.fillStyle = '#fff3bd'; g.beginPath(); g.ellipse(x, y, 3, 4.5, 0, 0, P2); g.fill(); }), stop = (x, ys) => ys.forEach(y => pl(op.spate ? '#fff' : op.frana ? '#ff4f63' : '#e2707f', x, y - 4, 4, 8, 2)), patru = (x1, x2, w = 17, l = 11, y = k - 4) => { roata(x1, -y, w, l, 1); roata(x1, y, w, l, 1); roata(x2, -y, w, l); roata(x2, y, w, l); };
    g.save(); g.translate(o.x, o.y); g.rotate(o.a);
    if (op.faruri && noapte) { const gr = g.createRadialGradient(h, 0, 4, h, 0, 105); gr.addColorStop(0, 'rgba(255,240,180,.5)'); gr.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(h - 4, -k + 6); g.lineTo(h + 105, -k - 26); g.lineTo(h + 105, k + 26); g.lineTo(h - 4, k - 6); g.fill(); }
    if (id !== 3) pl(p.umbra, -h + lx * 7, -k + ly * 7, 90, 44, 13);
    if (id === 1) {
      patru(27, -28, 20, 12, k - 6); inalt('#8fc6f0', '#5f9fd0', h - 9, -k, 9, 44, 4); inalt('#8fc6f0', '#5f9fd0', -h, -k + 1, 10, 42, 4);
      g.fillStyle = '#5f9fd0'; const c = d => { g.beginPath(); g.moveTo(h - 5, -5 + d); g.quadraticCurveTo(18, -8 + d, 12, -13 + d); g.lineTo(-22, -13 + d); g.lineTo(-38, -7 + d); g.lineTo(-38, 7 + d); g.lineTo(-22, 13 + d); g.lineTo(12, 13 + d); g.quadraticCurveTo(18, 8 + d, h - 5, 5 + d); g.closePath(); g.fill(); }; g.save(); g.translate(lx * 2.5, ly * 2.5); c(0); g.restore(); g.fillStyle = '#a9d5f5'; c(0);
      li('#fff', 4, [h - 9, 0], [14, 0]); li('#fff', 4, [-19, 0], [-36, 0]); g.fillStyle = GEAM; g.beginPath(); g.ellipse(-3, 0, 14, 8, 0, 0, P2); g.fill(); ce('#fff', -4, 0, 6.5); ce('#f58ea0', -4, 0, 4.2); stop(-h, [-12, 12]);
    } else if (id === 2) {
      patru(27, -27); inalt('#a5d9b1', '#74b485', -h, -k + 1, 90, 42, 11); pl('#8a6f5c', -h + 5, -k + 6, 42, 32, 5); for (let i = 0; i < 3; i++) li('#a08670', 1.5, [-h + 8, -8 + i * 8], [-h + 44, -8 + i * 8]);
      [[-34, -9, 0], [-23, -10, 1], [-12, -8, 0], [-29, 2, 1], [-17, 2, 0], [-35, 11, 0], [-23, 12, 0], [-11, 10, 1]].forEach(([x, y, c]) => { ce(c ? '#f6d27a' : '#f58ea0', x, y, 6); ce('rgba(255,255,255,.45)', x + 1.5, y - 1.5, 1.8); }); pl(GEAM, 14, -k + 7, 11, 30, 4); pl('#d0f0d7', 1, -k + 6, 16, 32, 6); far(h - 5, [-13, 13]); stop(-h, [-16, 16]);
    } else if (id === 3) {
      pl(p.umbra, -h + lx * 5, -k + 1 + ly * 5, 88, 17, 8); pl(p.umbra, -24 + lx * 5, -1 + ly * 5, 58, 23, 11); const y = -11; li(ROT, 4, [-14, y], [-14, 12]); li(ROT, 4, [12, y], [12, 8]);
      roata(33, y, 23, 8, 1); roata(-33, y, 23, 9); roata(-7, k - 3, 19, 7); g.save(); g.translate(26, y); g.rotate((o.v || 0) * .8); li(ROT, 3.5, [0, -9], [-3, 0], [0, 9]); ce('#fff3bd', 7, 0, 4.5); g.restore();
      inalt('#f58ea0', '#d9697f', -30, y - 6, 50, 12, 6); pl(ROT, -26, y - 5, 22, 10, 5); ce('#c9b6f0', -6, y, 8.5); ce('#e6dbfc', -7, y - 1, 5.5); pl(GEAM, -1, y - 5, 4, 10, 2);   // cel care conduce: doar casca
      g.save(); g.translate(lx * 2.5, ly * 2.5); g.fillStyle = '#d9697f'; g.beginPath(); g.moveTo(-26, 0); g.lineTo(16, 0); g.quadraticCurveTo(38, 9, 16, 19); g.lineTo(-26, 19); g.quadraticCurveTo(-34, 9, -26, 0); g.fill(); g.restore(); g.fillStyle = '#f8a3b2'; g.beginPath(); g.moveTo(-26, 0); g.lineTo(16, 0); g.quadraticCurveTo(38, 9, 16, 19); g.lineTo(-26, 19); g.quadraticCurveTo(-34, 9, -26, 0); g.fill();
      g.fillStyle = GEAM; g.beginPath(); g.ellipse(-6, 9.5, 13, 7, 0, 0, P2); g.fill(); ce('#ffe28a', -8, 9.5, 6.5); ce('#fff0b8', -4, 9.5, 5); g.fillStyle = '#f29b52'; g.beginPath(); g.ellipse(2.5, 9.5, 3.5, 2.3, 0, 0, P2); g.fill(); for (const s of [-1, 1]) ce(ROT, -2, 9.5 + s * 2.4, .9); stop(-h + 1, [y]);
    } else if (id === 4) {
      roata(31, -k + 6, 17, 9, 1); roata(31, k - 6, 17, 9, 1); for (const s of [-1, 1]) { pl(ROT, -h + 1, s < 0 ? -k : k - 13, 41, 13, 5); for (let i = 0; i < 6; i++) li('#6d6582', 2, [-h + 6 + i * 6.5, s * 11], [-h + 3 + i * 6.5, s * 20]); }
      li(ROT, 5, [31, -14], [31, 14]); inalt('#a5d9b1', '#74b485', -6, -9, 50, 18, 6); li('#74b485', 2, [16, -5], [16, 5]); li('#74b485', 2, [22, -5], [22, 5]); ce('#6d6a90', 8, 0, 3.6); ce('#a9a4c4', 8, 0, 1.6); inalt('#d0f0d7', '#74b485', -36, -11, 34, 22, 7); pl(GEAM, -7, -9, 6, 18, 3); pl('#f6d27a', -29, -5, 14, 10, 4); far(h - 5, [-5, 5]); stop(-h + 8, [-6, 6]);
    } else if (id === 5) {
      patru(20, -27, 16, 10, k - 4); const c = (q, d) => { g.fillStyle = q; g.beginPath(); g.moveTo(-h + d, -k + 5 + d); g.quadraticCurveTo(-h + d, -k + 1 + d, -h + 6 + d, -k + 1 + d); g.lineTo(6, -k + 1 + d); g.quadraticCurveTo(34, -k + 4 + d, h - d * 1.6, 0); g.quadraticCurveTo(34, k - 4 - d, 6, k - 1 - d); g.lineTo(-h + 6 + d, k - 1 - d); g.quadraticCurveTo(-h + d, k - 1 - d, -h + d, k - 5 - d); g.closePath(); g.fill(); };
      g.save(); g.translate(lx * 2.5, ly * 2.5); c('#5f9fd0', 0); g.restore(); c('#8fc6f0', 0); c('#fff', 3.5); c('#e8c49a', 6); for (const y of [-10, -3.5, 3.5, 10]) li('#d4aa7c', 1.4, [-h + 10, y], [y * y > 40 ? 16 : 26, y]); pl('#c89c6c', -32, -k + 8, 8, 28, 3); pl('#c89c6c', -10, -k + 8, 8, 28, 3);
      ce('#fff', 13, 0, 8.5); g.strokeStyle = '#f58ea0'; g.lineWidth = 5; g.setLineDash([6.6, 6.6]); g.beginPath(); g.arc(13, 0, 6.6, 0, P2); g.stroke(); g.setLineDash([]); ce('#e8c49a', 13, 0, 3.6); li('#c89c6c', 3.5, [-23, -11], [6, -14]); li('#c89c6c', 3.5, [-23, 11], [6, 14]); pl('#f6d27a', 4, -17.5, 10, 6, 3); pl('#f6d27a', 4, 11.5, 10, 6, 3); far(h - 9, [0]); stop(-h, [-13, 13]);
    } else if (id === 6) {
      patru(28, -26); inalt('#f6d27a', '#d6a848', 17, -k + 1, 28, 42, 9); pl(GEAM, 31, -k + 6, 8, 32, 3); inalt('#fffaf0', '#d9cfe6', -h, -k, 60, 44, 5, 3.5); for (let i = 1; i < 4; i++) li('#e9e1f1', 2, [-h + i * 15, -k + 4], [-h + i * 15, k - 4]);
      pl('#f8b98f', -31, -10, 32, 20, 4); li('#fff', 3, [-31, 0], [1, 0]); li('#fff', 3, [-15, -10], [-15, 10]); far(h - 3, [-14, 14]); stop(-h, [-16, 16]);
    } else if (id === 7) {
      patru(27, -27); inalt('#ffd76a', '#d9a63a', -h, -k + 1, 90, 42, 14); pl('#ffe9a8', 21, -9, 20, 18, 7); li('#d9a63a', 1.6, [25, -4], [37, -4]); li('#d9a63a', 1.6, [25, 4], [37, 4]); pl(GEAM, 4, -k + 6, 14, 32, 6); pl('rgba(255,255,255,.4)', 13, -k + 9, 3, 12, 1.5); pl(GEAM, -h + 11, -k + 8, 8, 28, 4); inalt('#fff3cf', '#d9a63a', -25, -k + 6, 27, 32, 9, 1.5); pl('#d9a63a', -h + 2, -k + 5, 6, 34, 3); for (const y of [-k + 2.5, k - 2.5]) li('#fff3cf', 2, [-20, y], [18, y]);
      g.fillStyle = '#f0a83a'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 4.4 : 10, u = i * Math.PI / 5; g.lineTo(-11.5 + Math.cos(u) * r, Math.sin(u) * r); } g.closePath(); g.fill(); far(h - 5, [-14, 14]); stop(-h, [-15, 15]);
    } else if (id === 8) {
      patru(29, -30, 18, 11); roata(-12, -k + 4, 18, 11); roata(-12, k - 4, 18, 11); pl('#8d86a5', -h + 2, -9, 50, 18, 4); ce('#4a4458', -22, 0, 8); ce('#a9a4c4', -22, 0, 4); inalt('#c9b6f0', '#9c86d0', 4, -k, 41, 44, 9, 3.5); pl(GEAM, 32, -k + 5, 8, 34, 4); pl('#e6dbfc', 8, -k + 6, 21, 32, 6); for (const y of [-9, 0, 9]) ce('#ffd98a', 26, y, 2.4);
      for (const s of [-1, 1]) { ce('#f3f0f7', 1, s * 15, 3.6); ce(ROT, 1, s * 15, 1.8); } far(h - 3, [-15, 15]); stop(-h + 2, [-6, 6]);
    } else if (id === 9) {
      patru(28, -26); inalt('#fffaf0', '#d9c3a6', -h, -k, 90, 44, 9, 3); pl('#f8b98f', -h + 3, -k + 4, 84, 4, 2); pl('#f8b98f', -h + 3, k - 8, 84, 4, 2); pl(GEAM, 28, -k + 9, 10, 26, 4); inalt('#bfe6ff', '#8fb8d8', -4, -9, 20, 18, 4, 1.5); pl('#5b86b8', -36, -11, 24, 22, 3); li('#8fb8ee', 1.5, [-28, -10], [-28, 10]); li('#8fb8ee', 1.5, [-20, -10], [-20, 10]); li('#8fb8ee', 1.5, [-35, 0], [-13, 0]); far(h - 3, [-14, 14]); stop(-h, [-15, 15]);
    } else if (id === 10) {
      patru(28, -26); inalt('#ffd9e2', '#e8a3b4', -h, -k, 90, 44, 10, 3); pl(GEAM, 27, -k + 7, 11, 30, 4); g.save(); rr(g, -h + 3, -k + 3, 66, 38, 7); g.clip(); for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#fff' : '#ffc3cd'; g.fillRect(-h + 3 + i * 9.6, -k + 3, 9.8, 38); } g.restore();
      g.fillStyle = 'rgba(74,60,110,.16)'; g.beginPath(); g.ellipse(-10 + lx * 3, ly * 3, 27, 12, 0, 0, P2); g.fill(); g.fillStyle = '#e5b070'; g.beginPath(); g.moveTo(-37, 0); g.lineTo(-8, -10); g.lineTo(-8, 10); g.closePath(); g.fill(); li('#c98f50', 1.3, [-25, -4], [-12, 7]); li('#c98f50', 1.3, [-25, 4], [-12, -7]); ce('#a5d9b1', -4, -6, 8); ce('#f58ea0', -4, 6, 8); ce('#fff6d8', 5, 0, 9); ce('#d9536b', 13, -1, 3.6); far(h - 3, [-14, 14]); stop(-h, [-15, 15]);
    }
    g.restore();
  }
  /* o remorcă: lungă de 100, lată de 34; roțile sunt în spate */
  function remorca(g, o, sv, op = {}) {
    const [c, cu, cd] = op.eu ? ['#8fd6c4', '#5fae9b', '#bdeade'] : CUL[o.k || 0], cos = Math.cos(o.a), sin = Math.sin(o.a), lx = sv[0] * cos + sv[1] * sin, ly = sv[1] * cos - sv[0] * sin; g.save(); g.translate(o.x, o.y); g.rotate(o.a);
    g.fillStyle = pal().umbra; rr(g, -50 + lx * 7, -17 + ly * 7, 100, 34, 6); g.fill(); g.fillStyle = ROT; for (const x of [-40, -26]) for (const y of [-19, 11]) { rr(g, x - 6, y, 12, 8, 3); g.fill(); }
    g.fillStyle = cu; rr(g, -50 + lx * 3, -17 + ly * 3, 100, 34, 5); g.fill(); g.fillStyle = c; rr(g, -50, -17, 100, 34, 5); g.fill(); g.strokeStyle = cd === '#ffffff' ? '#ddd5e8' : cd; g.lineWidth = 2; for (let x = -34; x < 44; x += 14) { g.beginPath(); g.moveTo(x, -13); g.lineTo(x, 13); g.stroke(); }
    if (op.eu) { g.fillStyle = '#fff'; rr(g, -26, -11, 52, 22, 7); g.fill(); g.strokeStyle = '#5fae9b'; g.lineWidth = 3.4; g.lineCap = g.lineJoin = 'round'; for (const x of [-10, 2, 14]) { g.beginPath(); g.moveTo(x - 6, -6); g.lineTo(x, 0); g.lineTo(x - 6, 6); g.stroke(); } } g.fillStyle = op.spate ? '#fff' : op.frana ? '#ff4f63' : '#e2707f'; for (const y of [-14, 7]) { rr(g, -50, y, 4, 7, 2); g.fill(); } g.restore();
  }
  function tir(g, o, sv, op = {}) {
    const T = TIP.tir, cos = Math.cos(o.a), sin = Math.sin(o.a), lx = sv[0] * cos + sv[1] * sin, ly = sv[1] * cos - sv[0] * sin, [c, cu, cd] = CUL[o.k || 0], R = PKM.rem({ ...o, tip: 'tir' }); g.save(); g.translate(o.x, o.y); g.rotate(o.a);
    if (op.faruri && noapte) { const gr = g.createRadialGradient(25, 0, 4, 25, 0, 100); gr.addColorStop(0, 'rgba(255,240,180,.5)'); gr.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(22, -12); g.lineTo(120, -38); g.lineTo(120, 38); g.lineTo(22, 12); g.fill(); }
    g.fillStyle = pal().umbra; rr(g, -25 + lx * 6, -17 + ly * 6, 50, 34, 9); g.fill(); g.fillStyle = ROT; for (const [x, y, v] of [[T.ax / 2, -15, 1], [T.ax / 2, 15, 1], [-T.ax / 2, -15, 0], [-T.ax / 2, 15, 0]]) { g.save(); g.translate(x, y); if (v) g.rotate(o.v || 0); rr(g, -7, -4.5, 14, 9, 3); g.fill(); g.restore(); }
    g.fillStyle = '#8d86a5'; rr(g, -25, -8, 30, 16, 4); g.fill(); g.fillStyle = cu; rr(g, -2 + lx * 3, -17 + ly * 3, 27, 34, 8); g.fill(); g.fillStyle = c; rr(g, -2, -17, 27, 34, 8); g.fill(); g.fillStyle = GEAM; rr(g, 14, -13, 7, 26, 3); g.fill(); g.fillStyle = cd; rr(g, 1, -12, 11, 24, 4); g.fill(); g.fillStyle = '#fff3bd'; for (const y of [-12, 12]) { cerc(g, 23, y, 3); g.fill(); } g.restore();
    remorca(g, R, sv, { ...op, eu: 1 });
  }
  /* hala cu rampe, deasupra locurilor pentru tiruri */
  function hala(g, o, sv) {
    const p = pal(), x = o.x - o.L / 2, y = o.y - o.l / 2; g.fillStyle = p.umbra; rr(g, x + sv[0] * 8, y + sv[1] * 8, o.L, o.l, 6); g.fill(); g.fillStyle = p.zidu; rr(g, x + sv[0] * 3, y + sv[1] * 3, o.L, o.l, 6); g.fill(); g.fillStyle = p.zid; rr(g, x, y, o.L, o.l, 6); g.fill();
    g.strokeStyle = p.zidu; g.lineWidth = 1.6; g.globalAlpha = .6; for (let q = 14; q < o.L; q += 14) { g.beginPath(); g.moveTo(x + q, y + 5); g.lineTo(x + q, y + o.l - 5); g.stroke(); } g.globalAlpha = 1; for (let q = 0; q < 4; q++) { g.fillStyle = noapte ? '#ffe9a8' : '#bfe6ff'; rr(g, x + 34 + q * 78, y + 14, 38, 20, 5); g.fill(); }
  }
  function masina(g, o, sv, op = {}) {
    if (o.tip === 'tir') return tir(g, o, sv, op); if (op.veh && o.tip !== 'duba') return vehicul(g, o, sv, op.veh, op);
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
  /* bariera: brațul în dungi, cu beculeț pe stâlp (verde = ridicată, galben = coboară imediat, roz = jos) */
  function bariera(g, m, sv) {
    const b = PKM.brat(m), c = Math.cos(m.a), s = Math.sin(m.a), px = m.x - c * (m.L / 2 - 7), py = m.y - s * (m.L / 2 - 7), z = 5 + m.r * 9; g.save(); g.globalAlpha = 1 - m.r * .45; g.translate(b.x + sv[0] * z, b.y + sv[1] * z); g.rotate(b.a); g.fillStyle = pal().umbra; rr(g, -b.L / 2, -4.5, b.L, 9, 4); g.fill(); g.restore();
    g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.fillStyle = '#c95c72'; rr(g, -b.L / 2, -5, b.L, 10, 4); g.fill(); rr(g, -b.L / 2, -5, b.L, 8.5, 4); g.clip(); g.fillStyle = '#fff'; g.fillRect(-b.L / 2, -5, b.L, 9); g.fillStyle = '#f58ea0'; const l = b.L / 5; for (let i = 0; i < 5; i += 2) g.fillRect(-b.L / 2 + i * l, -5, l, 9); g.restore();
    const cul = m.r > .9 ? (m.sus - m.t < .8 ? '#ffd25e' : '#7fd494') : '#f0708a'; g.save(); g.shadowColor = cul; g.shadowBlur = 7; g.fillStyle = cul; cerc(g, px, py, 4.6); g.fill(); g.restore(); g.fillStyle = 'rgba(255,255,255,.75)'; cerc(g, px - 1.3, py - 1.5, 1.4); g.fill();
  }
  /* biletul de parcare: un tichet cu mijlocul crestat, care se leagănă */
  function bilet(g, b, sv, t) {
    const y = Math.sin(t * 3) * 1.8, h = p => { g.beginPath(); g.moveTo(-15, -10); g.lineTo(15, -10); g.lineTo(15, -4); g.arc(15, 0, 4, -Math.PI / 2, Math.PI / 2, true); g.lineTo(15, 10); g.lineTo(-15, 10); g.lineTo(-15, 4); g.arc(-15, 0, 4, Math.PI / 2, -Math.PI / 2, true); g.closePath(); g.fillStyle = p; g.fill(); };
    g.save(); g.translate(b.x, b.y); g.globalAlpha = noapte ? .2 : .5; g.fillStyle = '#fff3bd'; cerc(g, 0, 0, 23 + y); g.fill(); g.globalAlpha = 1; g.rotate(-.2 + (sv[0] ? -Math.PI / 2 : 0)); g.save(); g.translate(1, 6 - y * .5); h(pal().umbra); g.restore(); g.translate(0, y); g.save(); g.translate(0, 2.4); h('#d6a848'); g.restore(); h('#ffdc83'); g.strokeStyle = '#d6a848'; g.lineWidth = 1.6; g.setLineDash([2.5, 2.5]); g.beginPath(); g.moveTo(6.5, -8); g.lineTo(6.5, 8); g.stroke(); g.setLineDash([]); g.fillStyle = '#8672c0'; g.font = '900 14px Nunito,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('P', -3.5, .8); g.restore();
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
    for (const m of n.mers || []) if (m.f === 'b') { g.save(); g.translate(m.x, m.y); g.rotate(m.a); g.fillStyle = p.str; g.fillRect(-m.L / 2, -13, m.L, 26); g.fillStyle = p.linie; g.globalAlpha = .75; for (let x = -m.L / 2 + 18; x < m.L / 2 - 6; x += 16) { rr(g, x, -12, 9, 3, 1.5); g.fill(); rr(g, x, 9, 9, 3, 1.5); g.fill(); } g.restore(); }
    // dungile dintre locuri
    g.strokeStyle = p.linie; g.lineWidth = 3; g.lineCap = 'round'; g.save(); rr(g, 12, 12, W - 24, H - 24, 17); g.clip(); g.globalAlpha = .85;
    const tr = n.st.tip === 'tir'; for (const o of n.ob.filter(o => o.f === 'm' || o.f === 's' && n.k > 12 && o.y < 145).concat({ x: n.t.x, y: n.t.y, a: n.t.a })) {
      const paralel = n.k === 5 || n.k === 9; g.save(); g.translate(o.x, o.y); g.rotate(o.a);
      if (!paralel) { const k = tr ? 27 : n.st.tip === 'duba' ? 33 : 31, h = tr ? 57 : n.st.tip === 'duba' ? 62 : 50; g.beginPath(); g.moveTo(-h, -k); g.lineTo(h, -k); g.moveTo(-h, k); g.lineTo(h, k); g.stroke(); }
      g.restore();
    }
    g.restore(); g.globalAlpha = 1;
    if (n.garaj) { const t = n.t; g.fillStyle = p.str; rr(g, t.x - 33, t.y - 58, 66, 130, 4); g.fill(); }
  }
  function obiecte(g, n, sv) {
    const p = pal();
    for (const o of n.ob) {
      if (o.f === 'z' && n.k > 14 && Math.min(o.L, o.l) === 12) {   // în labirint, zidurile sunt gard viu
        const x = o.x - o.L / 2, y = o.y - o.l / 2, or = o.L > o.l, lg = Math.max(o.L, o.l), nr = Math.max(2, Math.round((lg - 8) / 10)), q = noapte ? ['#3f6a4c', '#5c9068'] : ['#7cc08b', '#a9dfb0'], z = zar(Math.round(o.x * 5 + o.y)); g.fillStyle = p.umbra; rr(g, x + sv[0] * 6, y + sv[1] * 6, o.L, o.l, 6); g.fill(); g.fillStyle = q[0]; rr(g, x, y, o.L, o.l, 6); g.fill();
        for (let i = 0; i <= nr; i++) { const d = 5 + (lg - 10) * i / nr, a = or ? x + d : o.x, b = or ? o.y : y + d; g.fillStyle = q[1]; cerc(g, a - sv[0] * 1.2, b - sv[1] * 1.2, 4.4); g.fill(); if (z() < .22) { g.fillStyle = z() < .5 ? '#fbd0dc' : '#fff'; cerc(g, a, b, 2.2); g.fill(); } }
      } else if (o.f === 'z') {
        const x = o.x - o.L / 2, y = o.y - o.l / 2, r = Math.min(9, o.L / 2, o.l / 2); g.fillStyle = p.umbra; rr(g, x + sv[0] * 7, y + sv[1] * 7, o.L, o.l, r); g.fill();
        g.fillStyle = p.zidu; rr(g, x + sv[0] * 2.5, y + sv[1] * 2.5, o.L, o.l, r); g.fill(); g.fillStyle = p.zid; rr(g, x, y, o.L, o.l, r); g.fill();
        if (o.L > 18 && o.l > 18) {
          g.save(); g.fillStyle = p.iarba2; rr(g, x + 5, y + 5, o.L - 10, o.l - 10, Math.max(3, r - 4)); g.fill(); g.clip(); const z = zar(Math.round(o.x * 7 + o.y)), nr = o.L * o.l / 520, cf = ['#fbd0dc', '#fff', '#ffe9a8', '#d9cdf8'];
          for (let i = 0; i < nr; i++) { const a = x + 10 + z() * (o.L - 20), b = y + 10 + z() * (o.l - 20), c = cf[z() * 4 | 0]; g.fillStyle = c; for (let j = 0; j < 5; j++) { cerc(g, a + Math.cos(j * 1.257) * 2.7, b + Math.sin(j * 1.257) * 2.7, 1.9); g.fill(); } g.fillStyle = '#f3bd55'; cerc(g, a, b, 1.5); g.fill(); } g.restore();
          if (o.L > 80 && o.l > 80) { const s = o.l > o.L; for (let q = 34; q < (s ? o.l : o.L) - 20; q += 76) tufa(g, { x: s ? o.x + (q % 3 - 1) * 14 : x + q, y: s ? y + q : o.y, r: 21 }, sv); }
        }
      } else if (o.f === 't') tufa(g, o, sv); else if (o.f === 'm') masina(g, o, sv); else if (o.f === 's') remorca(g, o, sv); else if (o.f === 'h') hala(g, o, sv); else if (o.f === 'p') { g.fillStyle = p.umbra; rr(g, o.x - 8 + sv[0] * 6, o.y - 8 + sv[1] * 6, 16, 16, 5); g.fill(); g.fillStyle = '#5e567a'; rr(g, o.x - 8 + sv[0] * 2, o.y - 8 + sv[1] * 2, 16, 16, 5); g.fill(); g.fillStyle = '#8d86a5'; rr(g, o.x - 8, o.y - 8, 16, 16, 5); g.fill(); }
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
  return { bariera, bilet, masina, vehicul, NV: 11, con, rata, fundal, obiecte, loc, pal, cerc, intuneric, CUL, vezi };
})();
