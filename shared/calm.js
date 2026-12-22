/* Pastelo – muzică calmă, de meditație (Web Audio, totul generat, fără fișiere).
   Folosită în Nuanțe și Blocuri. Fără ritm: un fundal cald care respiră încet (acorduri lungi, 16 s fiecare),
   un ton grav care ține, boluri tibetane rare din scara pentatonică și un foșnet moale, ca de vânt sau valuri,
   totul trecut printr-un ecou de sală mare.
   PCALM.create(ac, dest) → { start(), stop(), on }  — dest e nodul de volum al muzicii din joc. */
(function () {
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  // Dmaj9 – Bm11 – Gmaj7(9) – A(sus2): luminos, fără tensiune
  var CH = [[50, 57, 62, 66, 69, 76], [47, 54, 59, 62, 66, 64], [43, 50, 55, 59, 62, 69], [45, 52, 57, 59, 64, 71]];
  var PENTA = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83];
  var BAR = 16;

  function impulse(ac, sec) {
    var len = Math.floor(ac.sampleRate * sec), b = ac.createBuffer(2, len, ac.sampleRate);
    for (var ch = 0; ch < 2; ch++) { var d = b.getChannelData(ch); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    return b;
  }
  function brown(ac, sec) {
    var len = Math.floor(ac.sampleRate * sec), b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0), last = 0;
    for (var i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.2; }
    // capetele se îmbină, ca bucla să nu pocnească
    var f = Math.floor(ac.sampleRate * 0.5); for (var j = 0; j < f; j++) { var k = j / f; d[j] *= k; d[len - 1 - j] *= k; }
    return b;
  }

  // opt (toate opționale): cutoff = cât de „deschis” sună (Hz), bowls = cât de des bolurile (1 = normal, 2 = de 2 ori mai rar),
  // bowlVol = tăria bolurilor, noise = tăria foșnetului
  function create(ac, dest, opt) {
    opt = opt || {};
    var out = ac.createGain(); out.gain.value = 0; out.connect(dest);
    var dry = ac.createGain(); dry.gain.value = 0.55; dry.connect(out);
    var verb = ac.createConvolver(); verb.buffer = impulse(ac, 4.5);
    var wet = ac.createGain(); wet.gain.value = 0.75; verb.connect(wet); wet.connect(out);
    var bus = ac.createBiquadFilter(); bus.type = "lowpass"; bus.frequency.value = opt.cutoff || 2400; bus.Q.value = 0.3;
    bus.connect(dry); bus.connect(verb);
    var timer = null, nextBar = 0, nextBowl = 0, step = 0, noise = null, on = false, first = true;

    function voice(m, t, len, g, type, det) {
      var at = first ? 2.2 : 4.5;   // primul acord se aude mai repede, tot lin
      var o = ac.createOscillator(), a = ac.createGain();
      o.type = type || "sine"; o.frequency.value = hz(m); o.detune.value = det || 0;
      a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(g, t + at);
      a.gain.setValueAtTime(g, t + len - 1); a.gain.linearRampToValueAtTime(0.0001, t + len + 4.5);
      o.connect(a); a.connect(bus); o.start(t); o.stop(t + len + 4.7);
    }
    function bowl(m, t, g) {
      // bol tibetan: parțiale nearmonice care se sting lent; două tonuri apropiate dau „bătaia” caldă
      [[1, 1, 9], [2.71, 0.32, 5], [5.15, 0.12, 3], [1.003, 0.6, 9]].forEach(function (p) {
        var o = ac.createOscillator(), a = ac.createGain();
        o.type = "sine"; o.frequency.value = hz(m) * p[0];
        a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(g * p[1], t + 0.04);
        a.gain.exponentialRampToValueAtTime(0.0001, t + p[2]);
        o.connect(a); a.connect(bus); o.start(t); o.stop(t + p[2] + 0.1);
      });
    }
    function bar(t) {
      var c = CH[step % CH.length];
      voice(c[0] - 12, t, BAR, 0.05, "sine");             // tonul grav
      voice(c[0], t, BAR, 0.035, "sine", 3);
      c.slice(1).forEach(function (m, i) { voice(m, t + i * 0.35, BAR, 0.022, i % 2 ? "triangle" : "sine", i % 2 ? 5 : -5); });
      step++; first = false;
    }
    function startNoise() {
      noise = ac.createBufferSource(); noise.buffer = brown(ac, 8); noise.loop = true;
      var lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 420;
      var nv = opt.noise == null ? 1 : opt.noise; var g = ac.createGain(); g.gain.value = 0.018 * nv;
      var lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 0.012 * nv;
      lfo.connect(lg); lg.connect(g.gain); lfo.start(); noise._lfo = lfo;
      noise.connect(lp); lp.connect(g); g.connect(out); noise.start();
    }
    function sched() {
      if (ac.state !== "running") return;
      var now = ac.currentTime;
      if (nextBar < now) nextBar = now + 0.1;
      while (nextBar < now + 2) { bar(nextBar); nextBar += BAR; }
      if (nextBowl < now) nextBowl = now + 2;
      while (nextBowl < now + 2) {
        bowl(PENTA[Math.floor(Math.random() * (opt.low ? 6 : PENTA.length))], nextBowl, (0.05 + Math.random() * 0.03) * (opt.bowlVol == null ? 1 : opt.bowlVol));
        nextBowl += (5 + Math.random() * 8) * (opt.bowls || 1);
      }
    }
    return {
      start: function () {
        if (on) return; on = true;
        if (!noise) startNoise();
        out.gain.cancelScheduledValues(ac.currentTime); out.gain.setTargetAtTime(1, ac.currentTime, 1.2);
        sched(); timer = setInterval(sched, 500);
      },
      stop: function () {
        if (!on) return; on = false; clearInterval(timer); timer = null;
        out.gain.cancelScheduledValues(ac.currentTime); out.gain.setTargetAtTime(0, ac.currentTime, 0.4);
        nextBar = 0; nextBowl = 0; first = true;
      },
      get on() { return on; },
      // un bol singur, pentru efecte (rând terminat, câștig)
      bowl: function (m, g, at) { bowl(m, at || ac.currentTime, g || 0.1); }
    };
  }
  window.PCALM = { create: create, hz: hz, PENTA: PENTA };
})();
