/* Pastelo – Blocuri: tablourile din modul „Tablouri” (fiecare linie ștearsă dezvăluie o bucată, 64 de bucăți pe tablou).
   Primele 5 tablouri rămân cele desenate în codul compilat (pajiște, munți, oraș la apus, floare, noapte).
   De la al 6-lea încolo vin tablourile de aici: animale, case, peisaje cu case. După ce se termină lista, se reiau cu alte culori.
   Toate sunt desenate din forme simple, în culori pastel (nimic luat de pe internet).
   Legătura cu codul compilat: window.__galArt(index) → canvas 512×512 (sau null = desenul vechi). */
(function () {
  var S = 512;
  function rng(seed) { var t = seed | 0; return function () { t = t + 1831565813 | 0; var n = Math.imul(t ^ t >>> 15, 1 | t); n = n + Math.imul(n ^ n >>> 7, 61 | n) ^ n; return ((n ^ n >>> 14) >>> 0) / 4294967296; }; }

  function kit(g, hue, R) {
    var K = {
      h: function (H, s, l, a) { return "hsla(" + ((H + hue) % 360 + 360) % 360 + "," + s + "%," + l + "%," + (a == null ? 1 : a) + ")"; },
      sky: function (a, b, y0, y1) { var gr = g.createLinearGradient(0, y0 || 0, 0, y1 || S); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, S, S); },
      c: function (x, y, r, col) { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); },
      e: function (x, y, rx, ry, col, rot) { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, 6.2832); g.fill(); },
      p: function (pts, col) { g.fillStyle = col; g.beginPath(); pts.forEach(function (q, i) { i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); g.fill(); },
      r: function (x, y, w, h, col, rad) { g.fillStyle = col; g.beginPath(); if (rad) { g.moveTo(x + rad, y); g.arcTo(x + w, y, x + w, y + h, rad); g.arcTo(x + w, y + h, x, y + h, rad); g.arcTo(x, y + h, x, y, rad); g.arcTo(x, y, x + w, y, rad); } else g.rect(x, y, w, h); g.fill(); },
      wave: function (y, amp, ph, col, freq) { g.fillStyle = col; g.beginPath(); g.moveTo(0, S); for (var x = 0; x <= S; x += 8) g.lineTo(x, y + Math.sin(x / (freq || 75) + ph) * amp); g.lineTo(S, S); g.closePath(); g.fill(); },
      line: function (pts, col, w) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); pts.forEach(function (q, i) { i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.stroke(); },
      cloud: function (x, y, s, col) { col = col || "rgba(255,255,255,.92)"; [[0, 0, 26], [28, -12, 32], [58, 0, 24], [30, 8, 24]].forEach(function (q) { K.c(x + q[0] * s, y + q[1] * s, q[2] * s, col); }); },
      sun: function (x, y, r, col, glow) { K.c(x, y, r * 1.5, glow); K.c(x, y, r, col); },
      stars: function (n, ymax) { for (var i = 0; i < n; i++) K.c(R() * S, R() * (ymax || 300), .8 + R() * 2.2, "rgba(255,255,255," + (.45 + R() * .5) + ")"); },
      // căsuță: x stânga, y bază, lățime, înălțime perete, culori
      house: function (x, y, w, h, wall, roof, o) {
        o = o || {};
        K.r(x, y - h, w, h, wall);
        var ov = w * .1; K.p([[x - ov, y - h], [x + w / 2, y - h - w * (o.steep || .55)], [x + w + ov, y - h]], roof);
        if (o.chimney) K.r(x + w * .68, y - h - w * .5, w * .12, w * .3, roof);
        var dw = w * .22; K.r(x + w / 2 - dw / 2, y - h * .55, dw, h * .55, o.door || "rgba(90,70,90,.55)", 3);
        var ww = w * .18, win = o.win || "rgba(255,248,215,.95)";
        if (w > 60) { K.r(x + w * .12, y - h * .72, ww, ww, win, 3); K.r(x + w * .7, y - h * .72, ww, ww, win, 3); }
      },
      tree: function (x, y, s, leaf, trunk) { K.r(x - 4 * s, y - 30 * s, 8 * s, 30 * s, trunk || "rgba(140,100,90,.9)"); K.c(x, y - 44 * s, 24 * s, leaf); K.c(x - 16 * s, y - 34 * s, 16 * s, leaf); K.c(x + 16 * s, y - 34 * s, 16 * s, leaf); },
      pine: function (x, y, s, col) { for (var i = 0; i < 3; i++) K.p([[x - (26 - i * 6) * s, y - i * 22 * s], [x, y - (40 + i * 22) * s], [x + (26 - i * 6) * s, y - i * 22 * s]], col); K.r(x - 3 * s, y, 6 * s, 10 * s, "rgba(130,95,85,.9)"); },
      flower: function (x, y, s, col) { for (var i = 0; i < 5; i++) { var a = i / 5 * 6.2832; K.c(x + Math.cos(a) * 5 * s, y + Math.sin(a) * 5 * s, 4.2 * s, col); } K.c(x, y, 3.6 * s, "#fff3b0"); },
      eye: function (x, y, r) { K.c(x, y, r, "#3d3550"); K.c(x + r * .35, y - r * .35, r * .35, "#fff"); }
    };
    return K;
  }

  // fiecare tablou: function (g, K, R)
  var ART = [
    // 1. Pisica la fereastră, noaptea
    function (g, K, R) {
      K.sky(K.h(250, 45, 40), K.h(285, 40, 62)); K.stars(40, 280); K.sun(380, 120, 46, K.h(50, 90, 90), K.h(50, 90, 92, .2));
      K.r(0, 330, S, 182, K.h(30, 35, 78)); K.r(0, 318, S, 18, K.h(30, 40, 85));
      K.r(40, 60, 12, 270, K.h(30, 30, 88)); K.r(460, 60, 12, 270, K.h(30, 30, 88)); K.r(40, 60, 432, 12, K.h(30, 30, 88)); K.r(250, 60, 12, 260, K.h(30, 30, 88));
      var c = K.h(28, 70, 72), cd = K.h(28, 60, 62);
      K.e(190, 300, 62, 46, c); K.line([[240, 318], [300, 330], [330, 300], [318, 270]], cd, 14);
      K.c(170, 228, 44, c); K.p([[134, 212], [140, 166], [168, 196]], c); K.p([[206, 212], [200, 166], [172, 196]], c);
      K.p([[143, 205], [146, 180], [160, 198]], K.h(345, 70, 82)); K.p([[197, 205], [194, 180], [180, 198]], K.h(345, 70, 82));
      K.eye(154, 226, 6); K.eye(186, 226, 6); K.p([[166, 240], [174, 240], [170, 246]], K.h(345, 70, 70));
      K.line([[124, 240], [146, 244]], "rgba(255,255,255,.8)", 2); K.line([[216, 240], [194, 244]], "rgba(255,255,255,.8)", 2);
      K.r(330, 290, 70, 32, K.h(345, 55, 78), 8); K.flower(352, 284, 1.3, K.h(340, 70, 80)); K.flower(378, 280, 1.1, K.h(40, 80, 80));
    },
    // 2. Cabană la munte, cu brazi și fum
    function (g, K, R) {
      K.sky(K.h(200, 70, 82), K.h(190, 60, 94));
      K.p([[0, 300], [130, 120], [260, 300]], K.h(220, 25, 70)); K.p([[130, 120], [100, 170], [130, 160], [160, 175]], "#fff");
      K.p([[180, 300], [350, 90], [512, 300]], K.h(225, 28, 64)); K.p([[350, 90], [318, 140], [350, 130], [385, 150]], "#fff");
      K.wave(320, 16, 1, K.h(140, 40, 78)); K.wave(380, 14, 3, K.h(135, 40, 70));
      K.house(190, 420, 140, 80, K.h(25, 45, 70), K.h(5, 45, 62), { chimney: true, steep: .5 });
      for (var i = 0; i < 4; i++) K.c(290 + i * 14, 250 - i * 26, 10 + i * 5, "rgba(255,255,255," + (.75 - i * .15) + ")");
      [40, 95, 400, 460].forEach(function (x, i) { K.pine(x, 440 + (i % 2) * 10, 1.3, K.h(150, 35, 48 + i * 3)); });
      K.wave(450, 8, 0, K.h(120, 40, 82)); for (var j = 0; j < 10; j++) K.flower(30 + j * 50 + R() * 20, 470 + R() * 30, .9, K.h(R() < .5 ? 340 : 50, 80, 80));
    },
    // 3. Vulpea în pădurea de toamnă
    function (g, K, R) {
      K.sky(K.h(35, 85, 86), K.h(20, 80, 90));
      for (var i = 0; i < 7; i++) K.tree(30 + i * 75, 330, 1.4 + R() * .4, K.h(i % 2 ? 25 : 45, 80, 72 + R() * 8));
      K.wave(330, 10, 2, K.h(30, 55, 74)); K.wave(380, 8, 0, K.h(25, 50, 68));
      for (var j = 0; j < 30; j++) K.e(R() * S, 340 + R() * 170, 7, 4, K.h(R() < .5 ? 20 : 40, 80, 70), R() * 3);
      var f = K.h(22, 85, 66), w = "#fffaf3";
      K.line([[320, 380], [380, 360], [410, 320]], f, 28); K.c(412, 314, 14, w);
      K.e(270, 380, 70, 42, f); K.e(270, 395, 40, 22, w);
      K.p([[190, 360], [160, 300], [200, 330]], f); K.p([[230, 352], [240, 292], [252, 340]], f);
      K.c(212, 350, 40, f); K.p([[178, 360], [150, 378], [200, 380]], w); K.p([[246, 360], [262, 378], [220, 380]], w);
      K.eye(196, 344, 5); K.eye(228, 344, 5); K.c(212, 368, 6, "#3d3550");
      K.r(230, 410, 12, 40, f, 6); K.r(300, 410, 12, 40, f, 6);
    },
    // 4. Farul pe stâncă, cu o bărcuță
    function (g, K, R) {
      K.sky(K.h(195, 75, 80), K.h(40, 90, 90)); K.cloud(60, 110, 1, null); K.cloud(300, 70, .8, null);
      K.r(0, 320, S, 192, K.h(205, 65, 70)); for (var i = 0; i < 16; i++) K.r(R() * 460, 330 + i * 11, 30 + R() * 70, 3, "rgba(255,255,255,.55)");
      K.p([[260, 330], [300, 270], [420, 260], [512, 300], [512, 330]], K.h(30, 15, 60));
      K.p([[330, 270], [345, 110], [385, 110], [400, 265]], "#fff");
      [150, 200].forEach(function (y) { K.p([[340 - (y - 110) * .02, y], [390 + (y - 110) * .02, y], [392 + (y - 110) * .025, y + 25], [338 - (y - 110) * .025, y + 25]], K.h(355, 70, 74)); });
      K.r(335, 88, 60, 24, K.h(50, 60, 60)); K.r(342, 70, 46, 22, K.h(50, 95, 82)); K.p([[332, 70], [365, 48], [398, 70]], K.h(355, 70, 70));
      K.p([[400, 80], [512, 50], [512, 110]], "rgba(255,245,190,.45)");
      K.p([[90, 380], [180, 380], [165, 400], [105, 400]], K.h(20, 60, 70)); K.line([[135, 380], [135, 320]], "#6d5a6a", 4); K.p([[138, 324], [175, 370], [138, 370]], "#fff");
    },
    // 5. Satul pe deal
    function (g, K, R) {
      K.sky(K.h(205, 70, 84), K.h(55, 85, 92)); K.sun(90, 100, 40, K.h(45, 95, 80), K.h(45, 95, 85, .35)); K.cloud(320, 90, .9);
      K.wave(260, 30, 1, K.h(125, 40, 74), 110); K.wave(330, 24, 3, K.h(110, 45, 68), 90); K.wave(410, 20, 5, K.h(95, 45, 62), 80);
      var cols = [[30, 60, 80], [200, 40, 80], [340, 50, 84], [60, 70, 82], [160, 35, 80]];
      [[60, 290, 70], [150, 270, 60], [300, 300, 80], [400, 280, 62], [210, 370, 76], [360, 380, 70], [70, 400, 66]].forEach(function (q, i) {
        var c = cols[i % cols.length]; K.house(q[0], q[1], q[2], q[2] * .7, K.h(c[0], c[1], c[2]), K.h(5 + i * 20, 45, 62), { chimney: i % 3 === 0 });
      });
      K.r(240, 210, 30, 60, "#fff"); K.p([[232, 212], [255, 160], [278, 212]], K.h(10, 50, 62)); K.c(255, 232, 7, K.h(45, 80, 70));
      for (var j = 0; j < 6; j++) K.tree(20 + j * 95, 480, .9, K.h(130, 40, 55));
    },
    // 6. Bufnița pe creangă, cu luna
    function (g, K, R) {
      K.sky(K.h(235, 40, 36), K.h(265, 40, 58)); K.stars(50, 380); K.sun(380, 130, 70, K.h(50, 80, 90), K.h(50, 80, 90, .2));
      K.line([[0, 400], [180, 380], [380, 400], [512, 370]], K.h(25, 30, 45), 18); K.e(450, 372, 30, 12, K.h(130, 35, 55), -.4); K.e(90, 386, 26, 10, K.h(130, 35, 55), .3);
      var b = K.h(30, 40, 66), bl = K.h(35, 45, 84);
      K.e(250, 300, 80, 95, b); K.e(250, 330, 52, 60, bl);
      K.p([[180, 230], [190, 170], [225, 215]], b); K.p([[320, 230], [310, 170], [275, 215]], b);
      K.c(218, 255, 34, "#fff"); K.c(282, 255, 34, "#fff"); K.eye(218, 258, 16); K.eye(282, 258, 16);
      K.p([[240, 282], [260, 282], [250, 302]], K.h(40, 90, 66));
      for (var i = 0; i < 3; i++) K.line([[225 + i * 25, 330], [235 + i * 25, 340], [245 + i * 25, 330]], K.h(30, 40, 60), 4);
      K.e(232, 392, 14, 8, K.h(40, 80, 62)); K.e(268, 392, 14, 8, K.h(40, 80, 62));
    },
    // 7. Moara de vânt și lalelele
    function (g, K, R) {
      K.sky(K.h(195, 70, 84), K.h(190, 60, 94)); K.cloud(50, 90, 1); K.cloud(360, 130, .7);
      K.wave(330, 8, 1, K.h(110, 45, 72));
      var rows = [340, 380, 420, 460, 500], cl = [350, 30, 55, 300, 10];
      rows.forEach(function (y, k) { for (var x = -10; x < S; x += 22) { K.r(x + 8, y - 10 + (x % 3), 3, 16, K.h(120, 40, 50)); K.e(x + 9, y - 14 + (x % 3), 8, 10, K.h(cl[k], 75, 74)); } });
      K.p([[300, 340], [318, 160], [382, 160], [400, 340]], K.h(30, 30, 86)); K.p([[310, 165], [350, 110], [390, 165]], K.h(10, 45, 62));
      K.r(338, 290, 24, 50, K.h(20, 35, 55), 10); K.c(350, 215, 12, K.h(200, 50, 80));
      g.save(); g.translate(350, 150); g.rotate(.35);
      for (var i = 0; i < 4; i++) { g.rotate(1.5708); K.r(-9, 0, 18, 120, K.h(40, 30, 92)); for (var j = 15; j < 120; j += 18) K.r(-9, j, 18, 3, K.h(30, 20, 70)); }
      g.restore(); K.c(350, 150, 10, K.h(20, 30, 50));
    },
    // 8. Balena în ocean
    function (g, K, R) {
      K.sky(K.h(195, 75, 86), K.h(200, 70, 78), 0, 220); K.sun(400, 80, 36, K.h(50, 95, 85), K.h(50, 95, 88, .35)); K.cloud(70, 70, .8);
      var gr = g.createLinearGradient(0, 200, 0, S); gr.addColorStop(0, K.h(200, 65, 68)); gr.addColorStop(1, K.h(215, 60, 46)); g.fillStyle = gr; g.fillRect(0, 200, S, 312);
      var w = K.h(210, 45, 62), wb = K.h(205, 40, 88);
      K.e(240, 330, 150, 78, w); K.e(250, 370, 110, 36, wb);
      K.p([[96, 320], [30, 270], [40, 320], [20, 365]], w);
      K.e(190, 405, 34, 12, w, .5); K.eye(330, 316, 9);
      K.line([[300, 356], [340, 352]], K.h(210, 30, 45), 3);
      for (var i = 0; i < 4; i++) K.line([[300, 250], [285 - i * 6 + i * i * 4, 200 - i * 12]], "rgba(255,255,255,.85)", 5);
      K.c(282, 196, 9, "#fff"); K.c(300, 186, 11, "#fff"); K.c(318, 198, 9, "#fff");
      for (var j = 0; j < 22; j++) K.c(R() * S, 230 + R() * 280, 2 + R() * 6, "rgba(255,255,255,.35)");
    },
    // 9. Iepurașul în poiană
    function (g, K, R) {
      K.sky(K.h(330, 70, 90), K.h(55, 85, 92)); K.sun(420, 90, 34, K.h(45, 95, 82), K.h(45, 95, 85, .35));
      K.wave(300, 18, 1, K.h(125, 45, 76)); K.wave(360, 12, 3, K.h(120, 45, 70));
      for (var i = 0; i < 40; i++) K.flower(R() * S, 330 + R() * 180, .8 + R() * .5, K.h([340, 50, 280, 200][i % 4], 75, 82));
      var b = "#fbf6f2", sh = K.h(340, 40, 88);
      K.e(250, 380, 70, 58, b); K.c(312, 410, 20, b);
      K.e(225, 210, 16, 54, b, -.15); K.e(275, 210, 16, 54, b, .15); K.e(225, 214, 8, 40, K.h(345, 70, 85), -.15); K.e(275, 214, 8, 40, K.h(345, 70, 85), .15);
      K.c(250, 290, 52, b); K.eye(230, 284, 7); K.eye(270, 284, 7); K.p([[244, 304], [256, 304], [250, 312]], K.h(345, 70, 72));
      K.c(214, 306, 10, sh); K.c(286, 306, 10, sh);
      K.e(225, 432, 22, 12, b); K.e(282, 432, 22, 12, b);
      K.r(110, 420, 8, 30, K.h(120, 40, 50)); K.e(114, 414, 16, 10, K.h(25, 90, 70));
    },
    // 10. Căsuța de iarnă, cu lumini
    function (g, K, R) {
      K.sky(K.h(225, 45, 42), K.h(260, 35, 66)); K.stars(40, 260); K.c(90, 90, 30, K.h(50, 60, 92));
      K.wave(330, 14, 2, "#f4f6fb"); K.wave(390, 10, 4, "#eaf0f8");
      [30, 80, 430, 480].forEach(function (x, i) { K.pine(x, 400 + (i % 2) * 12, 1.4, K.h(160, 30, 40)); K.p([[x - 20, 358 + (i % 2) * 12], [x, 345 + (i % 2) * 12], [x + 20, 358 + (i % 2) * 12]], "#fff"); });
      K.house(160, 420, 190, 110, K.h(20, 40, 68), K.h(355, 45, 58), { chimney: true, win: K.h(45, 100, 78), steep: .48 });
      K.p([[140, 314], [255, 222], [370, 314], [255, 238]], "#fff");
      for (var i = 0; i < 9; i++) K.c(165 + i * 22, 318, 5, K.h([0, 120, 50, 200][i % 4], 80, 75));
      for (var j = 0; j < 60; j++) K.c(R() * S, R() * S, 1.5 + R() * 2.5, "rgba(255,255,255,.8)");
    },
    // 11. Casa de pe malul lacului, cu reflexia ei
    function (g, K, R) {
      K.sky(K.h(15, 75, 86), K.h(45, 85, 90), 0, 270); K.sun(250, 200, 50, K.h(30, 95, 80), K.h(30, 95, 85, .3));
      K.wave(260, 12, 1, K.h(130, 30, 62), 120);
      K.house(300, 262, 120, 70, K.h(200, 30, 90), K.h(5, 50, 64), { chimney: true });
      K.tree(110, 262, 1.3, K.h(125, 40, 56)); K.tree(450, 262, 1, K.h(135, 40, 52));
      var gr = g.createLinearGradient(0, 262, 0, S); gr.addColorStop(0, K.h(25, 60, 82)); gr.addColorStop(1, K.h(210, 50, 70)); g.fillStyle = gr; g.fillRect(0, 262, S, 250);
      g.save(); g.globalAlpha = .35; g.translate(0, 524); g.scale(1, -1);
      K.house(300, 262, 120, 70, K.h(200, 30, 90), K.h(5, 50, 64), { chimney: true }); K.tree(110, 262, 1.3, K.h(125, 40, 56)); g.restore();
      for (var i = 0; i < 14; i++) K.r(R() * 460, 280 + i * 15, 30 + R() * 60, 2.5, "rgba(255,255,255,.5)");
      K.p([[150, 400], [240, 400], [225, 418], [165, 418]], K.h(20, 55, 62)); K.line([[195, 400], [195, 350]], "#7a6a7a", 3);
    },
    // 12. Pinguinii pe gheață
    function (g, K, R) {
      K.sky(K.h(195, 60, 86), K.h(210, 55, 94)); K.p([[0, 250], [120, 170], [210, 240], [330, 150], [512, 250]], "#f0f6fb");
      K.r(0, 300, S, 212, K.h(205, 55, 72)); K.p([[0, 300], [0, 260], [512, 270], [512, 300]], "#fbfdff");
      [[150, 300, 1.2], [270, 290, 1], [370, 305, .8]].forEach(function (q) {
        var x = q[0], y = q[1], s = q[2], dk = K.h(230, 25, 32);
        K.e(x, y - 70 * s, 44 * s, 70 * s, dk); K.e(x, y - 60 * s, 30 * s, 54 * s, "#fff");
        K.c(x, y - 140 * s, 30 * s, dk); K.e(x - 10 * s, y - 142 * s, 12 * s, 14 * s, "#fff"); K.e(x + 10 * s, y - 142 * s, 12 * s, 14 * s, "#fff");
        K.eye(x - 9 * s, y - 142 * s, 4 * s); K.eye(x + 9 * s, y - 142 * s, 4 * s); K.p([[x - 8 * s, y - 128 * s], [x + 8 * s, y - 128 * s], [x, y - 118 * s]], K.h(35, 95, 65));
        K.e(x - 16 * s, y, 14 * s, 6 * s, K.h(35, 95, 65)); K.e(x + 16 * s, y, 14 * s, 6 * s, K.h(35, 95, 65));
      });
      for (var i = 0; i < 12; i++) K.r(R() * 460, 330 + i * 14, 40 + R() * 60, 3, "rgba(255,255,255,.45)");
      for (var j = 0; j < 30; j++) K.c(R() * S, R() * 260, 1.5 + R() * 2, "rgba(255,255,255,.9)");
    },
    // 13. Căsuțele colorate de pe chei
    function (g, K, R) {
      K.sky(K.h(200, 70, 86), K.h(30, 80, 92)); K.cloud(380, 70, .8);
      var cols = [[10, 70, 78], [45, 85, 78], [200, 55, 76], [140, 40, 74], [330, 55, 82], [25, 75, 72], [260, 45, 80]], x = 0, i = 0;
      while (x < S) {
        var w = 62 + (i % 3) * 8, h = 150 + (i % 4) * 22, c = cols[i % cols.length], top = 330 - h;
        K.r(x, top, w, h, K.h(c[0], c[1], c[2]));
        K.p([[x, top], [x + w / 2, top - 34], [x + w, top]], K.h(c[0], c[1], c[2] - 14));
        for (var yy = top + 22; yy < 300; yy += 40) { K.r(x + 10, yy, 14, 20, "#fff", 3); K.r(x + w - 24, yy, 14, 20, "#fff", 3); }
        x += w + 2; i++;
      }
      K.r(0, 330, S, 12, K.h(30, 20, 70));
      var gr = g.createLinearGradient(0, 342, 0, S); gr.addColorStop(0, K.h(205, 55, 70)); gr.addColorStop(1, K.h(215, 55, 56)); g.fillStyle = gr; g.fillRect(0, 342, S, 170);
      for (var k = 0; k < 16; k++) K.r(R() * 470, 352 + k * 10, 20 + R() * 50, 3, "rgba(255,255,255,.4)");
      K.p([[260, 430], [380, 430], [360, 455], [280, 455]], K.h(5, 60, 70)); K.line([[320, 430], [320, 365]], "#6d5a6a", 4); K.p([[324, 370], [360, 420], [324, 420]], "#fff");
    },
    // 14. Rața cu rățuștele pe lac
    function (g, K, R) {
      K.sky(K.h(190, 70, 86), K.h(80, 60, 90), 0, 240); K.wave(230, 10, 1, K.h(125, 40, 66), 100);
      for (var t = 0; t < 12; t++) { K.r(20 + t * 42, 180 + (t % 3) * 8, 4, 60, K.h(100, 40, 45)); K.e(22 + t * 42, 176 + (t % 3) * 8, 5, 14, K.h(25, 50, 40)); }
      var gr = g.createLinearGradient(0, 235, 0, S); gr.addColorStop(0, K.h(185, 50, 74)); gr.addColorStop(1, K.h(205, 50, 64)); g.fillStyle = gr; g.fillRect(0, 235, S, 277);
      function duck(x, y, s, body) {
        K.e(x, y, 46 * s, 28 * s, body); K.p([[x + 30 * s, y - 10 * s], [x + 60 * s, y - 30 * s], [x + 40 * s, y + 4 * s]], body);
        K.c(x - 30 * s, y - 34 * s, 22 * s, body); K.p([[x - 50 * s, y - 36 * s], [x - 70 * s, y - 30 * s], [x - 50 * s, y - 26 * s]], K.h(30, 95, 62)); K.eye(x - 36 * s, y - 40 * s, 4 * s);
        K.e(x + 6 * s, y - 4 * s, 22 * s, 12 * s, "rgba(255,255,255,.35)", -.3);
      }
      duck(170, 330, 1.4, "#fbf7f0"); duck(310, 380, .7, K.h(50, 90, 78)); duck(380, 400, .7, K.h(50, 90, 78)); duck(440, 420, .7, K.h(50, 90, 78));
      for (var i = 0; i < 14; i++) K.line([[R() * 460, 300 + i * 15], [R() * 460 + 40, 300 + i * 15]], "rgba(255,255,255,.45)", 3);
      K.e(80, 450, 40, 16, K.h(130, 45, 55)); K.flower(80, 440, 1.6, K.h(340, 70, 88));
    },
    // 15. Panda printre bambuși
    function (g, K, R) {
      K.sky(K.h(110, 45, 88), K.h(150, 40, 92));
      for (var i = 0; i < 9; i++) { var x = 20 + i * 58 + R() * 10, c = K.h(110 + R() * 20, 45, 58 + R() * 10); K.r(x, 0, 12, S, c); for (var y = 40; y < S; y += 70) { K.r(x - 2, y, 16, 4, K.h(110, 40, 45)); K.e(x + 22, y - 6, 18, 5, c, -.5); } }
      K.r(0, 420, S, 92, K.h(100, 40, 70));
      var w = "#fbf9f6", d = "#3d3550";
      K.e(256, 380, 100, 80, w); K.e(196, 436, 34, 24, d); K.e(316, 436, 34, 24, d); K.e(170, 360, 22, 40, d, .5); K.e(342, 360, 22, 40, d, -.5);
      K.c(256, 260, 78, w); K.c(196, 196, 26, d); K.c(316, 196, 26, d);
      K.e(226, 256, 20, 26, d, .5); K.e(286, 256, 20, 26, d, -.5); K.c(228, 254, 7, "#fff"); K.c(284, 254, 7, "#fff"); K.c(229, 254, 4, d); K.c(283, 254, 4, d);
      K.e(256, 290, 12, 8, d); K.c(206, 290, 12, K.h(345, 70, 85)); K.c(306, 290, 12, K.h(345, 70, 85));
      K.r(300, 330, 10, 90, K.h(110, 45, 55)); K.e(316, 330, 18, 6, K.h(110, 45, 55), -.5);
    },
    // 16. Castelul pe deal
    function (g, K, R) {
      K.sky(K.h(280, 50, 84), K.h(30, 85, 90)); K.cloud(40, 110, .9); K.cloud(360, 80, .7);
      K.wave(330, 30, 1, K.h(120, 40, 72), 120); K.wave(400, 20, 4, K.h(110, 40, 64));
      var wall = K.h(30, 20, 88), roof = K.h(275, 45, 66);
      K.r(170, 200, 172, 140, wall); for (var i = 0; i < 6; i++) K.r(170 + i * 30, 188, 18, 14, wall);
      [[140, 160, 56, 180], [316, 150, 56, 190], [226, 110, 60, 110]].forEach(function (q) { K.r(q[0], q[1], q[2], q[3], wall); K.p([[q[0] - 8, q[1]], [q[0] + q[2] / 2, q[1] - 70], [q[0] + q[2] + 8, q[1]]], roof); K.r(q[0] + q[2] / 2 - 7, q[1] + 30, 14, 22, K.h(45, 90, 80), 7); });
      K.r(236, 270, 40, 70, K.h(25, 35, 60), 20);
      [[168, 90], [344, 80], [256, 40]].forEach(function (q) { K.line([[q[0], q[1]], [q[0], q[1] - 24]], "#7a6a7a", 3); K.p([[q[0], q[1] - 24], [q[0] + 20, q[1] - 18], [q[0], q[1] - 12]], K.h(350, 70, 75)); });
      for (var j = 0; j < 7; j++) K.tree(30 + j * 75, 470, .8, K.h(135, 40, 55));
    },
    // 17. Grădina cu fluturi și căsuța
    function (g, K, R) {
      K.sky(K.h(185, 60, 88), K.h(60, 80, 92)); K.sun(80, 80, 32, K.h(45, 95, 82), K.h(45, 95, 85, .35));
      K.wave(300, 10, 2, K.h(120, 45, 74));
      K.house(300, 320, 150, 90, K.h(45, 60, 86), K.h(195, 40, 62), { chimney: true });
      for (var x = 0; x < S; x += 22) { K.r(x, 360, 8, 40, "#fff"); K.p([[x, 360], [x + 4, 350], [x + 8, 360]], "#fff"); } K.r(0, 372, S, 6, "#fff");
      for (var i = 0; i < 60; i++) K.flower(R() * S, 400 + R() * 110, .9 + R() * .6, K.h([340, 50, 280, 15, 200][i % 5], 75, 80));
      function fly(x, y, s, c) { K.e(x - 12 * s, y - 8 * s, 14 * s, 10 * s, c, -.4); K.e(x + 12 * s, y - 8 * s, 14 * s, 10 * s, c, .4); K.e(x - 9 * s, y + 8 * s, 9 * s, 7 * s, c, .4); K.e(x + 9 * s, y + 8 * s, 9 * s, 7 * s, c, -.4); K.e(x, y, 3 * s, 14 * s, "#5a4a5a"); }
      fly(120, 220, 1.6, K.h(300, 60, 78)); fly(220, 160, 1.1, K.h(40, 90, 75)); fly(170, 300, 1, K.h(190, 60, 75)); fly(460, 200, 1.2, K.h(345, 70, 80));
      K.tree(70, 370, 1.4, K.h(125, 40, 56));
    },
    // 18. Peștii koi în iaz
    function (g, K, R) {
      var gr = g.createRadialGradient(256, 256, 40, 256, 256, 360); gr.addColorStop(0, K.h(190, 50, 78)); gr.addColorStop(1, K.h(200, 50, 60)); g.fillStyle = gr; g.fillRect(0, 0, S, S);
      for (var i = 0; i < 18; i++) { var x = R() * S, y = R() * S; g.strokeStyle = "rgba(255,255,255,.25)"; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 10 + R() * 30, 0, 6.2832); g.stroke(); }
      function koi(x, y, a, s, c) {
        g.save(); g.translate(x, y); g.rotate(a);
        K.e(0, 0, 60 * s, 22 * s, c); K.p([[-55 * s, 0], [-95 * s, -24 * s], [-85 * s, 0], [-95 * s, 24 * s]], c);
        K.e(-6 * s, -4 * s, 18 * s, 10 * s, "#fff"); K.e(20 * s, 6 * s, 12 * s, 8 * s, "#fff"); K.eye(40 * s, -8 * s, 3.5 * s);
        K.e(4 * s, -22 * s, 16 * s, 6 * s, c, -.6); K.e(4 * s, 22 * s, 16 * s, 6 * s, c, .6); g.restore();
      }
      koi(200, 200, .6, 1.2, K.h(20, 90, 68)); koi(340, 340, -2.4, 1, K.h(40, 90, 70)); koi(150, 380, -.4, .8, K.h(355, 75, 72));
      [[400, 120, 46], [90, 110, 38], [420, 430, 34]].forEach(function (q) { K.c(q[0], q[1], q[2], K.h(120, 45, 56)); K.p([[q[0], q[1]], [q[0] + q[2], q[1] - 10], [q[0] + q[2], q[1] + 10]], K.h(195, 50, 70)); });
      K.flower(400, 110, 2, K.h(340, 60, 88)); K.flower(90, 100, 1.6, "#fff");
    }
  ];

  var cache = {};
  window.__galArt = function (e) {
    if (e < 5) return null;                              // primele 5: desenele vechi
    if (cache[e]) return cache[e];
    var k = e - 5, n = ART.length, round = Math.floor(k / n), hue = round * 37;   // a doua oară, alte culori
    var cv = document.createElement("canvas"); cv.width = cv.height = S;
    var g = cv.getContext("2d"), R = rng(e * 977 + 3);
    try { ART[k % n](g, kit(g, hue, R), R); } catch (err) { return null; }
    return (cache[e] = cv);
  };
  window.__galArtCount = ART.length;
})();
