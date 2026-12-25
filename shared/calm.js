/* Pastelo – muzica jocurilor. Compusă de noi și cântată pe loc din cod (Web Audio): nicio înregistrare, niciun fișier, nimic luat din altă parte.
   Un pian moale, cu pâslă, care merge rar (52 de bătăi pe minut), corzi calde dedesubt și, din când în când, un clopoțel; totul într-o sală mare.
   Piesa are trei părți (A, B și un interludiu fără melodie), care se tot reașază; nu se repetă la fel.
   Folosită în toate jocurile: PCALM.create(ac, dest, opt) → { start(), stop(), on, bowl() } — dest e nodul de volum al muzicii din joc. */
(function () {
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  var PENTA = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83], T = 60 / 52, BAR = 4 * T;

  // ---------- compoziția (re major) ----------
  // acordurile: b = basul, a = notele desfăcute la mâna stângă, p = corzile
  var AC = {
    I: { b: 38, a: [50, 57, 62, 64, 66], p: [57, 61, 64, 66] }, Vb: { b: 37, a: [49, 57, 61, 64, 69], p: [57, 61, 64, 69] }, vi: { b: 47, a: [47, 54, 57, 62, 66], p: [57, 59, 62, 66] }, IV: { b: 43, a: [43, 50, 57, 59, 62], p: [59, 62, 66, 69] },
    I3: { b: 42, a: [42, 50, 57, 62, 66], p: [57, 62, 64, 66] }, ii: { b: 40, a: [40, 47, 54, 55, 62], p: [55, 59, 62, 66] }, iii: { b: 42, a: [42, 49, 52, 57, 61], p: [57, 61, 64, 66] }, Vs: { b: 45, a: [45, 52, 57, 59, 62], p: [57, 59, 62, 64] }, V: { b: 45, a: [45, 52, 57, 61, 64], p: [57, 61, 64, 69] }
  };
  // melodia: [bătaia, nota, cât ține]
  var PARTI = {
    A: { c: ["I", "Vb", "vi", "IV", "I3", "ii", "IV", "V"], m: [[[0, 78, 1.5], [1.5, 76, .5], [2, 73, 2]], [[1, 71, 1], [2, 73, 1], [3, 76, 1]], [[0, 74, 2.5], [3, 69, 1]], [[0, 71, 1], [1, 69, 3]], [[0, 78, 1], [1, 81, 2], [3, 78, 1]], [[0, 79, 1.5], [1.5, 78, .5], [2, 74, 2]], [[0, 76, 1], [1, 74, 1], [2, 71, 2]], [[0, 73, 1], [1, 76, 3]]] },
    A2: { c: ["I", "Vb", "vi", "IV", "I3", "ii", "IV", "Vs"], m: [[[1, 74, 1], [2, 76, 1], [3, 78, 1]], [[0, 76, 3]], [[0, 74, 1], [1, 73, 1], [2, 69, 2]], [[0, 71, 1.5], [1.5, 74, 2.5]], [[1, 69, 1], [2, 74, 1], [3, 78, 1]], [[0, 79, 2], [2, 76, 2]], [[0, 74, 1.5], [1.5, 71, 2.5]], [[0, 69, 1], [1, 71, 1], [2, 74, 2]]] },
    B: { c: ["IV", "Vb", "iii", "vi", "IV", "I3", "ii", "V"], m: [[[0, 83, 2], [2, 81, 2]], [[0, 78, 1], [1, 76, 3]], [[1, 76, 1], [2, 73, 1], [3, 69, 1]], [[0, 73, 1], [1, 74, 3]], [[0, 78, 2], [2, 79, 1], [3, 81, 1]], [[0, 81, 1.5], [1.5, 78, 2.5]], [[0, 76, 1], [1, 78, 1], [2, 79, 1], [3, 78, 1]], [[0, 76, 2], [2, 73, 2]]] },
    C: { c: ["vi", "IV", "I", "Vb"], m: null }, D: { c: ["IV", "I3", "ii", "Vs"], m: null }
  };
  var DRUM = ["C", "A", "D", "A2", "B", "C", "A", "B", "D", "A2"];
  // mâna stângă: ordinea notelor pe cele opt optimi ale măsurii
  var MERS = [[0, 1, 2, 3, 4, 3, 2, 1], [0, 1, 3, 2, 4, 2, 3, 1], [0, 1, 2, 4, 3, 2, 1, 2], [0, 2, 1, 3, 2, 4, 3, 2]];

  // ---------- instrumentele ----------
  function sala(ac, sec) {   // ecoul: zgomot care se stinge și se întunecă, ca într-o sală de lemn
    var len = Math.floor(ac.sampleRate * sec), b = ac.createBuffer(2, len, ac.sampleRate);
    for (var ch = 0; ch < 2; ch++) { var d = b.getChannelData(ch), y = 0, pre = Math.floor(ac.sampleRate * (.018 + ch * .004)); for (var i = pre; i < len; i++) { var t = i / len, k = .62 * Math.pow(1 - t, 1.6) + .035; y += k * (Math.random() * 2 - 1 - y); d[i] = y * Math.exp(-6.2 * t) * Math.min(1, (i - pre) / 900) / Math.sqrt(k); } }
    return b;
  }
  // o clapă de pian cu pâslă: armonice ușor întinse, fiecare se stinge altfel, două coarde aproape la fel și un pic de lemn la început
  var RATA = 22050, CLAPE = {};
  function clapa(ac, m) {
    if (CLAPE[m]) return CLAPE[m];
    var f = hz(m), dur = Math.max(3.2, Math.min(6.5, 6.5 - (m - 38) * .055)), len = Math.floor(RATA * dur), b = ac.createBuffer(1, len, RATA), d = b.getChannelData(0), N = Math.min(14, Math.floor(6500 / f)), B = .00032, i;
    for (var c = 0; c < 2; c++) for (var n = 1; n <= N; n++) {
      var w = 2 * Math.PI * f * n * Math.sqrt(1 + B * n * n) * (c ? 1.0005 : .99965) / RATA; if (w > 2.6) break;
      var amp = Math.pow(n, -1.55) * Math.exp(-n * f / 2600) * (n === 7 ? .4 : 1) * (c ? .42 : .58), t60 = 7.2 * Math.pow(220 / f, .42) / (1 + .42 * (n - 1)), r1 = Math.exp(-6.9 / (t60 * .42 * RATA)), r2 = Math.exp(-6.9 / (t60 * 1.25 * RATA)), a1 = amp * .68, a2 = amp * .32;
      var fz = c * 1.3 + n * .7, s1 = Math.sin(fz), s0 = Math.sin(fz - w), k = 2 * Math.cos(w), s; for (i = 0; i < len; i++) { d[i] += s1 * (a1 + a2); a1 *= r1; a2 *= r2; s = k * s1 - s0; s0 = s1; s1 = s; }
    }
    var y = 0, z = 0; for (i = 0; i < RATA * .05; i++) { y += .09 * (Math.random() * 2 - 1 - y); z += .2 * (y - z); d[i] += z * .55 * Math.exp(-i / (RATA * .009)); }
    var at = Math.floor(RATA * .007), of = Math.floor(RATA * .35); for (i = 0; i < at; i++) d[i] *= .5 - .5 * Math.cos(Math.PI * i / at); for (i = 0; i < of; i++) d[len - 1 - i] *= i / of;
    return CLAPE[m] = b;
  }
  // corzile: o notă ținută, din trei viori ușor nepotrivite, făcută ca o buclă de 4 secunde fără cusătură (fiecare armonică încape de un număr întreg de ori)
  var CORZI = {};
  function coardaS(ac, m) {
    if (CORZI[m]) return CORZI[m];
    var f = hz(m), len = RATA * 4, b = ac.createBuffer(1, len, RATA), d = b.getChannelData(0), A = [1, .5, .34, .2, .13, .08, .05, .03];
    [.9968, 1, 1.0034].forEach(function (dt, v) { for (var n = 1; n <= A.length; n++) { var q = Math.round(f * n * dt * 4) / 4; if (q > 5000) break; var w = 2 * Math.PI * q / RATA, k = 2 * Math.cos(w), fz = v * 2.1 + n * 1.7, s1 = Math.sin(fz), s0 = Math.sin(fz - w), a = A[n - 1] / 3, s; for (var i = 0; i < len; i++) { d[i] += s1 * a; s = k * s1 - s0; s0 = s1; s1 = s; } } });
    return CORZI[m] = b;
  }
  function baza(m) { return 38 + Math.round((m - 38) / 3) * 3; }   // o clapă din trei; celelalte se trag din ea

  // opt (opționale): vol = cât de tare față de normal, cutoff = cât de deschis sună (Hz)
  function create(ac, dest, opt) {
    opt = opt || {};
    var out = ac.createGain(); out.gain.value = 0; out.connect(dest);
    var gen = ac.createGain(); gen.gain.value = (opt.vol || 1) * 1.35; gen.connect(out);
    var lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = opt.cutoff || 5200; lp.Q.value = .2; lp.connect(gen);
    var verb = ac.createConvolver(), wet = ac.createGain(); wet.gain.value = .62; verb.connect(wet); wet.connect(lp);
    var pian = ac.createGain(); pian.gain.value = .5; pian.connect(lp); var pv = ac.createGain(); pv.gain.value = .55; pian.connect(pv); pv.connect(verb);
    var corzi = ac.createBiquadFilter(); corzi.type = "lowpass"; corzi.frequency.value = 1150; corzi.Q.value = .3; var cg = ac.createGain(); cg.gain.value = .5; corzi.connect(cg); cg.connect(lp); var cv = ac.createGain(); cv.gain.value = .8; corzi.connect(cv); cv.connect(verb);
    var clop = ac.createGain(); clop.gain.value = .5; clop.connect(lp); clop.connect(verb);
    var timer = null, next = 0, coada = [], pas = 0, on = false, gata = false, drum = Math.floor(Math.random() * 3) * 5;

    function pregateste() {   // clapele se fac pe rând, în pauze mici, ca pagina să nu se oprească
      if (gata) return; gata = true; if (!verb.buffer) verb.buffer = sala(ac, 5.2);
      var l = [59, 62, 50, 56, 65, 47, 44, 41, 38, 74, 71, 77, 68, 80, 53, 83], v = [56, 59, 62, 65, 68, 50, 47, 53, 44], i = 0; if (opt.offline) return;
      (function f() { if (i < v.length) coardaS(ac, v[i]); if (i >= l.length) return; clapa(ac, l[i++]); setTimeout(f, 45); })();
    }
    function cant(m, t, v, tine) {
      var k = baza(m), b = CLAPE[k] || clapa(ac, k), s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = Math.pow(2, (m - k) / 12);
      g.gain.setValueAtTime(v, t); if (tine) { g.gain.setValueAtTime(v, t + tine); g.gain.setTargetAtTime(0, t + tine, .5); }
      s.connect(g); if (ac.createStereoPanner) { var p = ac.createStereoPanner(); p.pan.value = Math.max(-.35, Math.min(.35, (m - 62) / 60)); g.connect(p); p.connect(pian); } else g.connect(pian); s.start(t); if (tine) s.stop(t + tine + 3.5);
    }
    function coarda(m, t, len, v) {
      var k = baza(m), b = coardaS(ac, k), o = ac.createBufferSource(), g = ac.createGain(); o.buffer = b; o.loop = true; o.playbackRate.value = Math.pow(2, (m - k) / 12);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 1.9); g.gain.setValueAtTime(v, t + len); g.gain.linearRampToValueAtTime(0, t + len + 3.6); o.connect(g); g.connect(corzi); o.start(t, Math.random() * 3); o.stop(t + len + 3.7);
    }
    function clopotel(m, t, v) { [[1, 1, 4.5], [2.76, .22, 1.8], [5.4, .07, .8]].forEach(function (p) { var o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = hz(m) * p[0]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * p[1], t + .012); g.gain.exponentialRampToValueAtTime(.00002, t + p[2]); o.connect(g); g.connect(clop); o.start(t); o.stop(t + p[2] + .1); }); }
    function R() { return Math.random(); }
    function om(v) { return v * (.88 + R() * .24); }
    // o măsură: corzi, mâna stângă, melodia
    function masura(t) {
      if (!coada.length) { var p = PARTI[DRUM[drum++ % DRUM.length]]; p.c.forEach(function (c, i) { coada.push({ c: AC[c], m: p.m && p.m[i], liber: !p.m, fin: i === p.c.length - 1 }); }); }
      var x = coada.shift(), c = x.c, mers = MERS[Math.floor(R() * MERS.length)], k;
      c.p.forEach(function (m, i) { coarda(m, t + i * .09, BAR - .2, i === 3 ? .011 : .016); }); coarda(c.b < 41 ? c.b + 12 : c.b, t, BAR - .2, .02);
      cant(c.b, t, om(.24), BAR + .1); for (k = c.b === c.a[0] ? 1 : 0; k < 8; k++) if (k < 2 || R() > (x.liber ? .1 : .2)) cant(c.a[mers[k]], t + k * T / 2 + (R() - .5) * .02, om(k % 4 === 0 ? .17 : .125) * (1 + .12 * Math.sin(k / 7 * Math.PI)), BAR - k * T / 2 + .2);
      if (x.m) x.m.forEach(function (n, i) { if (i && x.m.length > 2 && R() < .08) return; cant(n[1], t + n[0] * T + .008 + R() * .018, om(n[2] >= 2 ? .36 : .31), n[2] * T + .9); if (n[2] >= 2 && R() < .3) cant(n[1] - 12, t + n[0] * T + .02, om(.13), n[2] * T + .5); });
      else if (R() < .75) clopotel(PENTA[4 + Math.floor(R() * 6)] + (R() < .3 ? 12 : 0), t + (2 + Math.floor(R() * 4) / 2) * T, .035 + R() * .02);
      if (x.fin && R() < .5) clopotel(PENTA[5 + Math.floor(R() * 4)] + 12, t + 3 * T, .03);
      pas++; return R() < .5 ? BAR : BAR * (x.fin ? 1.05 : 1);   // la sfârșit de frază, o respirație
    }
    function plan(pana) { while (next < pana) next += masura(next); }
    function sched() { if (ac.state !== "running") return; var now = ac.currentTime; if (next < now) next = now + .15; plan(now + 2.2); }
    if (opt.offline) { pregateste(); out.gain.value = 1; next = .1; plan(opt.offline); }
    return {
      start: function () { if (on) return; on = true; pregateste(); out.gain.cancelScheduledValues(ac.currentTime); out.gain.setTargetAtTime(1, ac.currentTime, .9); setTimeout(function () { if (on) sched(); }, 160); timer = setInterval(sched, 500); },
      stop: function () { if (!on) return; on = false; clearInterval(timer); timer = null; out.gain.cancelScheduledValues(ac.currentTime); out.gain.setTargetAtTime(0, ac.currentTime, .4); next = 0; },
      get on() { return on; },
      // un sunet singur, pentru efecte (rând terminat, câștig): bol cald, care se stinge lent
      bowl: function (m, g, at) { var t = at || ac.currentTime; if (!verb.buffer) verb.buffer = sala(ac, 5.2); [[1, 1, 9], [2.71, .32, 5], [5.15, .12, 3], [1.003, .6, 9]].forEach(function (p) { var o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = hz(m) * p[0]; a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime((g || .1) * p[1], t + .04); a.gain.exponentialRampToValueAtTime(.0001, t + p[2]); o.connect(a); a.connect(clop); o.start(t); o.stop(t + p[2] + .1); }); }
    };
  }
  window.PCALM = { create: create, hz: hz, PENTA: PENTA };
})();
