/* Pastelo – Parking. Mașina văzută de sus, volan și două pedale. Ideea noastră: roțile lasă urme de cretă, iar la final drumul tău rămâne desenat (violet înainte, roz înapoi).
   Chei: pst_pk_Z (provocarea începută: loc, timp, atingeri), pst_pk_day { d, t secunde (cu câte 10 pentru fiecare atingere sau indiciu), l atingeri, h indicii, m manevre, p precizia, st stele, tr urma },
   pk_days, pk_games, pk_lv { nr 0–79: stele; 60–79 sunt cele grele; 80–99 tirurile cu remorcă; 100–139 capitolele 9–12; 200–209 bărcile (parking/barci/) }, pk_veh vehiculul ales din garaj (0–10), pk_cap capitolul deschis, pk_dir 0 volan / 1 săgeți / 2 bară, pk_drp true = direcția în dreapta, pk_ghid false = fără punctele din fața mașinii, pk_mas false = fără sunetele mașinii, pk_masVol tăria lor 0–1, pk_help, pst_bk_parking (indicii din premii și cadouri). */
(function () {
  "use strict";
  if (!window.PKM || PKM.API !== 4 || !window.PKTX || !window.PKN || !PKN.m || !window.PKD) {   // pagină și fișiere din versiuni diferite: luăm totul din nou
    try { var nrx = +sessionStorage.getItem("pst_mix") || 0; if (nrx < 3) { sessionStorage.setItem("pst_mix", nrx + 1); fetch("../version.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) { return Promise.all(["motor.js", "niveluri.js", "texte.js", "desen.js", "live.js", "joc.js", "stil.css"].map(function (f) { return fetch(f + "?v=" + j.v, { cache: "reload" }); })).then(function () { var u = new URL(location.href); u.searchParams.set("v", j.v); location.replace(u.href); }); }); } } catch (e) {}
    return;
  }
  try { sessionStorage.removeItem("pst_mix"); } catch (e) {}
  const $ = id => document.getElementById(id), M = PKM, D = PKD, { W, H, VMAX } = M;
  function get(k, d) { try { const v = localStorage.getItem("pst_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem("pst_" + k, JSON.stringify(v)); } catch (e) {} }
  function del(k) { try { localStorage.removeItem("pst_" + k); } catch (e) {} }
  const th = get("uitheme", "auto"); if (th !== "auto") document.documentElement.setAttribute("data-theme", th);
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches || get("lite", false) === true;
  const L = PKTX[(window.PL && PL.code) || "ro"] || PKTX.en; document.title = L.title;
  const f = (s, o) => s.replace(/\{(\w)\}/g, (m, k) => k in o ? o[k] : m), mmss = s => { s = Math.floor(s); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  function dayKey() { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function buzz(p) { if (navigator.vibrate && get("vib", true) !== false) try { navigator.vibrate(p); } catch (e) {} }
  function toast(s) { const t = $("toast"); t.textContent = s; t.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove("on"), 2200); }
  const ic = d => '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + d + "</svg>";
  const IC = { bec: '<path d="M9 17.5h6M10.3 20.5h3.4M12 3.5a5.8 5.8 0 0 0-3.6 10.400c.7.6 1 1.2 1 2h5.200c0-.8.3-1.4 1-2A5.8 5.8 0 0 0 12 3.500z"/>', redo: '<path d="M5 12a7 7 0 1 0 2.2-5.100M7 3v4.400h4.4"/>', ctl: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.3"/><path d="M3.7 11h6M14.3 11h6M12 14.300v6"/>' };
  const star = (on, i) => '<svg class="st5' + (on ? "" : " nu") + '" style="--i:' + i + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l2.4 5 5.4.7-4 3.8 1 5.400L12 16.300l-4.8 2.6 1-5.4-4-3.8 5.4-.7z"/></svg>', stars = n => star(n > 0, 0) + star(n > 1, 1) + star(n > 2, 2);

  // ---------- nivelurile ----------
  const TOT = 80, NT = 20, N2 = TOT + NT, NN = PKN.n.length, NC = (TOT + NN) / 10, eTir = i => i >= TOT && i < N2, lin = i => { if (i >= N2) return PKN.n[i - N2]; if (i >= TOT) return PKN.t[i - TOT]; const v = PKN.m[i]; return typeof v === "number" ? PKN.c[Math.floor(v / 10)][v % 10] : v; };   // PKN.m: cele 80 de niveluri; un număr trimite la o parcare mică din PKN.c (de acolo ia și duelul)
  /* numerele salvate: 0–79 capitolele 1–8, 80–99 tirurile, de la 100 încolo capitolele 9–12 (pe ecran: nivelurile 81–120) */
  const NIV = Array.from({ length: TOT + NN }, (_, i) => i < TOT ? i : i + NT), nrE = i => i >= N2 ? i - NT + 1 : eTir(i) ? i - TOT + 1 : i + 1, numeN = i => f(eTir(i) ? L.tirL : L.lev, { n: nrE(i) }), capDe = i => Math.floor((i >= N2 ? i - NT : i) / 10);
  const lv = () => { const o = get("pk_lv", {}); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; };
  const deschis = i => i % 10 === 0 || !!lv()[i] || !!lv()[i - 1];   // primul din fiecare capitol e mereu deschis
  /* garajul. Cum se câștigă: g = câte niveluri grele, t = câte tiruri, p = Pastelo Plus */
  const VEH = [{ id: 0 }, { id: 1, g: 1 }, { id: 2, g: 3 }, { id: 3, g: 5 }, { id: 4, g: 8 }, { id: 5, g: 11 }, { id: 6, g: 15 }, { id: 7, g: 20 }, { id: 8, t: 10 }, { id: 9, p: 1 }, { id: 10, p: 1 }];
  const grele = () => cate(60, TOT) + cate(N2, N2 + NN), cate = (a, b) => Object.keys(lv()).filter(k => +k >= a && +k < b).length, plus = () => window.PLX ? PLX.plus() : get("plus", false) === true, amV = v => v.p ? plus() : v.t ? cate(TOT, TOT + NT) >= v.t : !v.g || grele() >= v.g;
  const veh = () => { const v = VEH[get("pk_veh", 0) | 0]; return v && amV(v) ? v.id : 0; }; let VA = 0;   // VA = vehiculul de acum, citit la începutul fiecărei parcări
  /* provocarea zilei: luni cea mai ușoară, duminică cea mai grea; 119 parcări, apoi încă o dată, în oglindă. Depinde numai de dată. */
  function aZilei(k) { const p = k.split("-"), z = Math.round(Date.UTC(+p[0], p[1] - 1, +p[2]) / 864e5) - 20815, s = Math.floor(z / 7), w = ((z % 7) + 7) % 7, q = (((s * 5 + w * 3) % 17) + 17) % 17; return M.expand(PKN.z[w * 17 + q], Math.floor(s / 17) % 2 !== 0); }   // 20815 = o zi de luni

  // ---------- sunet: făcut aici; muzica e cea comună (shared/calm.js) ----------
  const SND = (function () {
    let ac = null, sfxG, musG, masG, calm = null, mot = null, aer = null;
    const vol = k => { const v = get(k, 1); return typeof v === "number" ? Math.max(0, Math.min(1, v)) : 1; }, ok = k => get(k, true) !== false;
    function ctx() { if (ac) return ac; const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); const c = ac.createDynamicsCompressor(); c.connect(ac.destination); sfxG = ac.createGain(); sfxG.connect(c); musG = ac.createGain(); musG.gain.value = 0; musG.connect(c); if (window.PCALM) calm = PCALM.create(ac, musG); masG = ac.createGain(); masG.connect(c); mot = motorul(); aer = zgomot(); levels(); return ac; }
    function levels() { if (!ac) return; sfxG.gain.setTargetAtTime(ok("sfx") ? .5 * vol("sfxVol") : 0, ac.currentTime, .02); musG.gain.setTargetAtTime(ok("mus") ? .9 * vol("musVol") : 0, ac.currentTime, .3); masG.gain.setTargetAtTime(ok("pk_mas") ? .62 * vol("pk_masVol") : 0, ac.currentTime, .03); }
    /* mașina: tot ce ține de ea trece prin masG, cu butonul și tăria ei (pk_mas, pk_masVol), separat de sunetele jocului și de muzică.
       MOTOR: f = nota la ralanti, u = cât urcă la viteză, t = de câte ori pe secundă „tușește”, a = cât de tare tușește, w = forma, c = cât de deschis sună, g = tăria.
       Difuzoarele telefoanelor nu redau sub 200 Hz, de aceea contează armonicele, nu nota de bază. */
    const MOTOR = [{ f: 62, u: 95, t: 17, a: .3, w: "sawtooth", c: 620, g: 1 }, { f: 84, u: 190, t: 30, a: .2, w: "sawtooth", c: 1050, g: .9 }, { f: 50, u: 72, t: 13, a: .38, w: "sawtooth", c: 560, g: 1.1 }, { f: 70, u: 130, t: 12, a: .62, w: "square", c: 700, g: .75 }, { f: 40, u: 42, t: 7.5, a: .78, w: "square", c: 480, g: 1.05 }, { f: 56, u: 80, t: 9, a: .55, w: "triangle", c: 760, g: 1.7 },
      { f: 42, u: 52, t: 10, a: .45, w: "sawtooth", c: 500, g: 1.15 }, { f: 66, u: 105, t: 20, a: .16, w: "sawtooth", c: 540, g: .9 }, { f: 40, u: 50, t: 9, a: .45, w: "sawtooth", c: 480, g: 1.2 }, { f: 48, u: 66, t: 11, a: .5, w: "sawtooth", c: 540, g: 1.1 }, { f: 58, u: 84, t: 14, a: .4, w: "triangle", c: 800, g: 1.6 }], DUBA = { f: 47, u: 60, t: 11, a: .42, w: "sawtooth", c: 520, g: 1.1 };
    const felM = () => J && J.tip === "duba" ? DUBA : J && J.tip === "tir" ? MOTOR[8] : MOTOR[VA] || MOTOR[0], greu = () => !!J && (J.tip !== "mica" || VA === 6), masOk = () => ok("pk_mas") && vol("pk_masVol") > 0;
    function zgomot() { const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
    function motorul() {
      const o = ac.createOscillator(), o2 = ac.createOscillator(), g2 = ac.createGain(), l = ac.createBiquadFilter(), h = ac.createBiquadFilter(), tr = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain(), g = ac.createGain(), b = ac.createBufferSource(), r = ac.createBiquadFilter(), rg = ac.createGain();
      o2.type = "square"; g2.gain.value = .3; l.type = "lowpass"; l.Q.value = 1.4; h.type = "highpass"; h.frequency.value = 90; lg.gain.value = 0; g.gain.value = 0; rg.gain.value = 0; r.type = "bandpass"; r.Q.value = .6; b.buffer = zgomot(); b.loop = true;
      o.connect(l); o2.connect(g2); g2.connect(l); l.connect(h); h.connect(tr); lfo.connect(lg); lg.connect(tr.gain); tr.connect(g); g.connect(masG); b.connect(r); r.connect(rg); rg.connect(masG); [o, o2, lfo, b].forEach(x => x.start()); return { o, o2, l, tr, lfo, lg, g, r, rg, pornit: 0, el: 0, fr: false };
    }
    const gataM = () => masOk() && ctx() && ac.state === "running";
    function suier(la, len, f1, f2, q, g, tip) { const t = ac.currentTime + la, b = ac.createBufferSource(), l = ac.createBiquadFilter(), a = ac.createGain(); b.buffer = aer; l.type = tip || "bandpass"; l.Q.value = q; l.frequency.setValueAtTime(f1, t); l.frequency.exponentialRampToValueAtTime(f2, t + len); a.gain.setValueAtTime(.001, t); a.gain.exponentialRampToValueAtTime(g, t + Math.min(.03, len / 4)); a.gain.exponentialRampToValueAtTime(.001, t + len); b.connect(l); l.connect(a); a.connect(masG); b.start(t, Math.random() * .4, len + .05); }
    /* v = viteza (−1 = tăcere), ap = pedala apăsată, fr = frânează, vi = cât sunt întoarse roțile (0–1) */
    function motor(v, ap, fr, vi) {
      if (v < 0 || !masOk()) { if (mot) { const t = ac.currentTime; mot.g.gain.setTargetAtTime(0, t, .06); mot.rg.gain.setTargetAtTime(0, t, .05); mot.fr = false; } return; }
      if (!mot && !ap || !ctx() || ac.state !== "running") return; const t = ac.currentTime, m = mot, F = felM();
      if (!m.pornit) { if (!ap) return; m.pornit = t; for (let i = 0; i < 3; i++) { suier(i * .085, .075, 520, 330, 2.5, .3); tone(47 + i, i * .085, .1, .08, "square", masG); } m.o.type = F.w; m.el = 1; }   // cheia: trei „cârr” scurte, apoi motorul prinde
      if (t < m.pornit + .24) return; const x = Math.min(1, v / 125); m.el += ((ap ? 1 : 0) - m.el) * .06; const n = F.f + F.u * x + F.f * .28 * m.el;
      m.o.frequency.setTargetAtTime(n, t, .05); m.o2.frequency.setTargetAtTime(n / 2, t, .05); m.lfo.frequency.setTargetAtTime(F.t * (1 + 1.5 * x + .3 * m.el), t, .06); const a = F.a * (1 - .5 * x); m.lg.gain.setTargetAtTime(a / 2, t, .08); m.tr.gain.setTargetAtTime(1 - a / 2, t, .08);
      m.l.frequency.setTargetAtTime(F.c * (.62 + .75 * x + .5 * m.el), t, .07); m.g.gain.setTargetAtTime(F.g * (.075 + .06 * x + .085 * m.el), t, .07);
      m.r.frequency.setTargetAtTime(500 + 700 * x, t, .08); m.rg.gain.setTargetAtTime(.05 * x + (vi > .55 && x > .45 ? .07 * (vi - .4) : 0), t, .08);   // cauciucurile pe asfalt; la viraje strânse se aud mai tare
      if (fr && !m.fr && v > 38) { const q = Math.min(1, v / 110); if (greu()) suier(.12, .42, 3800, 1700, .5, .1 + .08 * q, "highpass"); suier(0, .13 + .1 * q, 1900, 1250, 5, .28 * q); } m.fr = !!fr;
    }
    /* parcat: frâna de mână, motorul se stinge, apoi mașina se încuie */
    function incuie() { if (!mot || !mot.pornit || !gataM()) return; const t = ac.currentTime; mot.pornit = 0; mot.o.frequency.setTargetAtTime(28, t, .12); mot.g.gain.setTargetAtTime(0, t, .1); mot.rg.gain.setTargetAtTime(0, t, .04); for (let i = 0; i < 4; i++) suier(.08 + i * .045, .03, 2300 + i * 160, 1800, 3, .22); if (VA !== 3 && VA !== 4 || J.tip !== "mica") { suier(.72, .12, 420, 180, 1.2, .5); tone(88, 1.2, .1, .07, "triangle", masG); tone(93, 1.32, .1, .1, "triangle", masG); } }
    function tone(m, la, g, len, tip, un) { if (un ? !masOk() : !ok("sfx") || vol("sfxVol") === 0) return; if (!ctx()) return; if (ac.state === "suspended") ac.resume(); const t = ac.currentTime + la, o = ac.createOscillator(), a = ac.createGain(); o.type = tip || "sine"; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12); a.gain.setValueAtTime(.001, t); a.gain.exponentialRampToValueAtTime(g, t + .01); a.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(a); a.connect(un || sfxG); o.start(t); o.stop(t + len + .03); }
    return {
      colt: k => tone([66, 69, 71, 74, 78][k], 0, .13, .2), hit: () => { if (gataM()) { suier(0, .16, 900, 240, .8, .7); suier(.03, .22, 3200, 1500, 2, .14); } tone(45, 0, .5, .2, "triangle"); tone(38, .03, .4, .25, "triangle"); }, bord: () => tone(43, 0, .22, .12, "triangle"), bip: () => greu() ? tone(76, 0, .1, .2, "triangle", masG) : tone(81, 0, .07, .1, "triangle", masG), bar: s => { if (gataM()) suier(0, .16, s ? 700 : 1100, s ? 1100 : 700, 3, .07); }, bilet: k => { tone(74 + k * 3, 0, .13, .16); tone(81 + k * 3, .08, .12, .3); }, horn: () => { tone(66, 0, .13, .22, "square", masG); tone(69, .01, .1, .22, "square", masG); }, tic: () => tone(78, 0, .06, .08),
      win: () => [62, 66, 69, 74, 78, 81].forEach((m, i) => tone(m, i * .11, .17, .9)), stea: i => tone(78 + i * 3, .15 + i * .13, .13, .5),
      motor, incuie, nou: () => { if (mot) { mot.pornit = 0; mot.g.gain.setTargetAtTime(0, ac.currentTime, .05); mot.rg.gain.setTargetAtTime(0, ac.currentTime, .05); } }, proba: () => { tone(66, 0, .13, .16, "square", masG); tone(69, .01, .1, .16, "square", masG); },
      levels, music: () => { if (ok("mus") && vol("musVol") > 0 && !document.hidden) { if (!ctx()) return; if (ac.state === "suspended") ac.resume(); if (calm) calm.start(); } else if (calm) calm.stop(); levels(); },
      wake: () => { if (ac && ac.state === "suspended" && !document.hidden) ac.resume(); }, hide: () => { if (!ac) return; if (document.hidden) { if (calm) calm.stop(); ac.suspend(); } else { ac.resume(); SND.music(); } }
    };
  })();
  function firstGesture() { SND.music(); removeEventListener("pointerdown", firstGesture); removeEventListener("keydown", firstGesture); }
  addEventListener("pastelo-audio", () => { if (get("mus", true) !== false) SND.music(); }); addEventListener("pointerdown", firstGesture); addEventListener("keydown", firstGesture); addEventListener("pointerup", () => SND.wake()); document.addEventListener("visibilitychange", () => SND.hide());

  // ---------- pânza: pe ecran lat, parcarea se întoarce cu un sfert ----------
  /* n = nivelul; parcările mari (n.q), cu lat = true, nu încap pe ecran: pânza e fereastra (ox, oy = unde e), iar straturile sunt cât toată parcarea */
  function panza(cv, w, h, lat, dp, n) {
    const W = n && n.W || M.W, H = n && n.H || M.H, mare = !!(lat && n && n.q), rot = lat && !mare && w > h; dp = dp || Math.min(devicePixelRatio || 1, 2.5);
    const s = mare ? Math.max(.6, Math.min(1.5, Math.min(w, h) / 400)) : Math.max(.05, Math.min(w / (rot ? H : W), h / (rot ? W : H))), LA = (rot ? H : W) * s, IN = (rot ? W : H) * s, cw = Math.floor(mare ? Math.min(w, LA) : LA), ch = Math.floor(mare ? Math.min(h, IN) : IN);
    cv.width = cw * dp; cv.height = ch * dp; cv.style.width = cw + "px"; cv.style.height = ch + "px";
    const dl = mare ? Math.min(dp, Math.sqrt(4.2e6 / (LA * IN))) : dp, sw = mare ? Math.round(LA * dl) : cv.width, sh = mare ? Math.round(IN * dl) : cv.height, P = { rot, mare, ox: 0, oy: 0, s: s * dp, w: LA * dp, h: IN * dp };
    const T = g => { if (mare) { g.setTransform(P.s, 0, 0, P.s, -P.ox, -P.oy); g.rot = false; return; } g.setTransform(1, 0, 0, 1, 0, 0); if (rot) { g.translate(cv.width, 0); g.rotate(Math.PI / 2); } g.scale(s * dp, s * dp); g.rot = rot; };
    const strat = () => { const c = document.createElement("canvas"); c.width = sw; c.height = sh; const g = c.getContext("2d"); if (mare) g.setTransform(s * dl, 0, 0, s * dl, 0, 0); else T(g); return { c, g }; };
    const g = cv.getContext("2d"); g.P = P; return Object.assign(P, { g, T, sv: rot ? [1, 0] : [0, 1], fund: strat(), creta: strat(), sus: strat() });
  }
  function pune(g, c) { const P = g.P; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); if (P && P.mare) g.drawImage(c, -P.ox, -P.oy, P.w, P.h); else g.drawImage(c, 0, 0); g.restore(); }
  /* unde se uită camera: puțin în fața mașinii; harta mică arată doar pe unde ai trecut */
  function camera(ms) {
    const c = pz.g.canvas, A = J.A, N = J.n, v = J.vit || 0, k = pz.s, lim = (x, m) => Math.max(0, Math.min(m, x)), tx = lim((A.x + Math.cos(A.a) * v * .5) * k - c.width / 2, pz.w - c.width), ty = lim((A.y + Math.sin(A.a) * v * .5) * k - c.height / 2, pz.h - c.height), u = !pz.ms || RM ? 1 : 1 - Math.exp(-Math.min(.1, (ms - pz.ms) / 1000) * 4.5);
    pz.ms = ms; pz.cx = pz.cx === undefined ? tx : pz.cx + (tx - pz.cx) * u; pz.cy = pz.cy === undefined ? ty : pz.cy + (ty - pz.cy) * u; pz.ox = Math.round(pz.cx); pz.oy = Math.round(pz.cy);
    if (pz.mv && ms - pz.mv < 120) return; pz.mv = ms; const q = J.vz = 92 / Math.max(N.W, N.H), z = q * 2, nou = () => Object.assign(document.createElement("canvas"), { width: Math.ceil(N.W * z), height: Math.ceil(N.H * z) });
    if (!J.vaz) J.vaz = nou(); const g = J.vaz.getContext("2d"); g.beginPath(); if (N.q === "g") g.arc(A.x * z, A.y * z, 150 * z, 0, 7); else g.roundRect(pz.ox / k * z, pz.oy / k * z, c.width / k * z, c.height / k * z, 8); g.fill();
    if (!pz.mic) { pz.mic = nou(); pz.har = nou(); const f = pz.mic.getContext("2d"); f.drawImage(pz.fund.c, 0, 0, pz.mic.width, pz.mic.height); f.drawImage(pz.sus.c, 0, 0, pz.mic.width, pz.mic.height); }
    const f = pz.har.getContext("2d"); f.globalCompositeOperation = "source-over"; f.clearRect(0, 0, pz.har.width, pz.har.height); f.drawImage(J.vaz, 0, 0); f.globalCompositeOperation = "source-in"; f.drawImage(pz.mic, 0, 0);
  }
  const scop = () => { const d = b => Math.hypot(b.x - J.A.x, b.y - J.A.y), l = J.bil.filter(b => !b.luat); return l.length ? l.reduce((a, b) => d(a) < d(b) ? a : b) : J.n.t; };
  /* întunericul din garaj, săgeata spre loc (nu și la „caută locul”) și harta mică; totul în pixeli de ecran */
  function peDeasupra(g, t) {
    const c = g.canvas, k = pz.s, A = J.A, N = J.n, u = Math.max(1, Math.min(c.width, c.height) / 400), X = x => x * k - pz.ox, Y = y => y * k - pz.oy; if (J.faza !== "joc") return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    if (N.q === "g") {
      const z = 5, e = pz.nop || (pz.nop = document.createElement("canvas")), sting = (f, x0, r0, r, tr) => { const q = f.createRadialGradient(x0, 0, r0, x0, 0, r); q.addColorStop(0, "rgba(0,0,0,1)"); tr.forEach(([p, a]) => q.addColorStop(p, "rgba(0,0,0," + a + ")")); f.fillStyle = q; }; e.width = Math.ceil(c.width / z); e.height = Math.ceil(c.height / z);
      const f = e.getContext("2d"); f.fillStyle = "rgba(14,11,26,.88)"; f.fillRect(0, 0, e.width, e.height); f.globalCompositeOperation = "destination-out"; f.setTransform(1 / z, 0, 0, 1 / z, X(A.x) / z, Y(A.y) / z); sting(f, 0, 40 * k, 120 * k, [[1, 0]]); f.fillRect(-120 * k, -120 * k, 240 * k, 240 * k);
      const con = (r, w) => { f.beginPath(); f.moveTo(20 * k, -14 * k); f.lineTo(r, -w); f.lineTo(r, w); f.lineTo(20 * k, 14 * k); f.fill(); }; f.rotate(A.a); sting(f, 30 * k, 10 * k, 330 * k, [[.6, .8], [1, 0]]); con(350 * k, 150 * k); if (J.dir < 0) { f.rotate(Math.PI); sting(f, 30 * k, 10 * k, 200 * k, [[.5, .7], [1, 0]]); con(210 * k, 110 * k); } g.drawImage(e, 0, 0, e.width * z, e.height * z);
    }
    const o = scop(), x = X(o.x), y = Y(o.y), m = 30 * u, afara = (x < m || y < m || x > c.width - m || y > c.height - m) && (!N.caut || o !== N.t);
    if (afara) {
      const px = Math.max(m, Math.min(c.width - m, x)), py = Math.max(m, Math.min(c.height - m, y)), q = RM ? 0 : Math.sin(t * 5) * 1.6 * u; g.save(); g.translate(px, py); g.save(); g.shadowColor = "rgba(60,40,100,.35)"; g.shadowBlur = 8 * u; g.fillStyle = "#fff"; D.cerc(g, 0, 0, 19 * u); g.fill(); g.restore();
      g.fillStyle = o === N.t ? "#8d7cd8" : "#e39a2d"; g.rotate(Math.atan2(y - py, x - px)); g.beginPath(); g.moveTo(11 * u + q, 0); g.lineTo(-5 * u + q, -9 * u); g.lineTo(-u + q, 0); g.lineTo(-5 * u + q, 9 * u); g.fill(); g.restore();
    }
    if (pz.har) {
      const z = J.vz * u, w = N.W * z, h = N.H * z, a = 10 * u, q = 5 * u, sub = (x, y) => y < h + 45 * u && x < w + 45 * u, b = sub(X(A.x), Y(A.y)) || afara && sub(x, y) && !(Y(A.y) < h + 60 * u && X(A.x) > c.width - w - 60 * u) ? c.width - w - a : a, pct = (x, y, r, cul) => { g.fillStyle = cul; D.cerc(g, b + x * z, a + y * z, r * u); g.fill(); };
      g.fillStyle = D.intuneric() ? "rgba(36,31,48,.88)" : "rgba(255,255,255,.88)"; g.beginPath(); g.roundRect(b - q, a - q, w + 2 * q, h + 2 * q, 10 * u); g.fill(); g.drawImage(pz.har, b, a, w, h);
      J.bil.forEach(l => { if (!l.luat) pct(l.x, l.y, 3, "#e39a2d"); }); if (!N.caut) pct(N.t.x, N.t.y, 3.6, "#8d7cd8"); pct(A.x, A.y, 4.4, "#fff"); pct(A.x, A.y, 3.2, "#ef5f7a");
    }
    g.restore();
  }
  const straturi = (p, n) => { D.vezi(); D.tema(n); D.fundal(p.fund.g, n, p.sv); D.obiecte(p.sus.g, n, p.sv); };
  const CURC = ["#f58ea0", "#f8b98f", "#f6d27a", "#a5d9b1", "#8fc6f0", "#c9b6f0"];
  function urma(g, A, B, dir, cul, lat, tip) {   // la tir, urmele sunt ale remorcii
    if (tip === 'tir') { const s = o => { const t = M.TIP.tir, d = t.R.D - 27; return { x: o.x - Math.cos(o.a) * t.ax / 2 - Math.cos(o.c) * d, y: o.y - Math.sin(o.a) * t.ax / 2 - Math.sin(o.c) * d, a: o.c }; }; return urma(g, s(A), s(B), dir, cul, lat, 'remorca'); }   // două dungi de cretă, sub roțile din spate
    const T = M.TIP[tip] || { ax: 54, l: 38 }, ax = T.ax / 2, k = T.l / 2 - 5, q = (o, s) => [o.x - Math.cos(o.a) * ax - Math.sin(o.a) * k * s, o.y - Math.sin(o.a) * ax + Math.cos(o.a) * k * s], z = () => Math.random() * 6 - 3; g.strokeStyle = cul || (dir > 0 ? D.pal().cr1 : D.pal().cr2); g.lineCap = "round";
    for (const s of [-1, 1]) { const a = q(A, s), b = q(B, s); g.globalAlpha = cul ? .95 : .8; g.lineWidth = lat || 5; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); if (!cul) { g.globalAlpha = .3; g.lineWidth = 1.5; g.beginPath(); g.moveTo(a[0] + z(), a[1] + z()); g.lineTo(b[0] + z(), b[1] + z()); g.stroke(); } } g.globalAlpha = 1;
  }
  const drumul = (g, dr, k, tip, w) => { for (let i = 1; i <= k; i++) urma(g, dr[i - 1], dr[i], 1, (dr[i].dir || dr[i].d || 1) > 0 ? "#a897ee" : "#f58ea0", w || 6.5, tip); };   // la final: violet înainte, roz înapoi (ca la indiciu)
  function culori(n, s) { n.ob.forEach((o, j) => { o.k = 1 + (j * 5 + s) % 6; }); n.mers.forEach((m, j) => { m.k = [2, 4, 5][j]; }); n.nr = s; return n; }

  // ---------- starea ----------
  // mod: "zi", "nivel" sau "duel" (DU: sămânța, cele trei parcări, i = câte sunt gata, mașina adversarului). J: n nivelul, A mașina, vit viteza, lov atingeri, h indicii, man manevre, t secunde, dr urma, faza "joc" / "gata" / "pierdut" / "stop"
  let DU = null, mod = "nivel", J = null, pz = null, vol = 0, ped = 0, tasta = 0, taste = false, ultim = 0, folosit = 0, folN = -1, gen = 0;
  const strateg = n => n.q ? n.par + 3 : n.st.tip === "tir" ? n.par + 4 : n.par + (n.par <= 1 || n.x ? 1 : 2), secunde = () => Math.floor(J.t) + 10 * (J.lov + J.h), steleA = () => Math.min(J.h ? 2 : 3, M.stele(J.lov, J.man, J.lim));
  const live = () => J && J.faza === "joc" && !anyMenu() && !(mod === "duel" && (DU.lock || DU.stop));
  function spune(s, mare) { const h = $("hint"); if (h._s === s) return; h._s = s; h.textContent = s || "\u00a0"; h.classList.toggle("mare", !!mare); }
  function begin(m, o) {
    o = o || {}; gen++; mod = m; VA = veh(); SND.nou(); ["winMod", "giveMod", "comMod"].forEach(i => $(i).classList.remove("on")); const d = dayKey(), nr = m === "zi" ? 0 : Math.max(0, Math.min(N2 + NN - 1, o.nr || 0));
    const du = m === "duel" ? Math.min(2, DU.vad ? DU.v : DU.i) : 0, n = culori(m === "zi" ? aZilei(d) : m === "duel" ? parcare(du) : M.expand(lin(nr)), m === "zi" ? 3 : m === "duel" ? du : nr), T = M.TIP[n.st.tip], dn = m === "zi" ? get("pk_day", null) : null; M.lume(n); let v = m === "zi" ? get("pk_Z", null) : null; if (v && (v.d !== d || !v.A)) v = null;
    J = { n, nr, d, l: du, tip: n.st.tip, lim: strateg(n), A: { ...n.st, ...T, k: 0, v: 0 }, vit: 0, lov: 0, h: 0, man: 0, dir: 0, t: 0, stat: 0, nou: 0, faza: "joc", dr: [], mers: n.mers.map(q => q.f === "b" ? { ...q, r: q.t < q.sus ? 1 : 0, sta: 0 } : ({ ...q, x: q.x === undefined ? (q.d > 0 ? q.de : q.la) : q.x, sta: 0 })), pauza: 0, scut: 0, ind: 0, bil: n.bil.map(q => ({ ...q, luat: 0 })), conf: [], fin: 0, c: [], k: 0 };
    if (m === "nivel" && folN !== nr) { folN = nr; folosit = 0; } if (v) { J.lov = v.l; J.h = v.h; J.t = v.t; J.man = v.m; J.dir = v.dir || 0; folosit = v.h; if (!M.atinge({ ...J.A, x: v.A[0], y: v.A[1], a: v.A[2] }, n.ob, -1)) Object.assign(J.A, { x: v.A[0], y: v.A[1], a: v.A[2] }); } else if (m === "zi") folosit = 0;
    J.dr.push({ x: J.A.x, y: J.A.y, a: J.A.a, c: J.A.c, dir: 1 }); vol = 0; ped = 0; tasta = 0; pedale(); arata(); try { if (m === "duel") sessionStorage.removeItem("pst_scr_pk"); else sessionStorage.setItem("pst_scr_pk", JSON.stringify({ m, d, nr })); } catch (e) {} document.body.classList.toggle("duel", m === "duel"); document.body.classList.toggle("vad", m === "duel" && !!DU.vad);
    $("modeT").textContent = m === "zi" ? L.day : numeN(nr); $("menu").classList.remove("on"); $("app").classList.remove("gata"); if (m === "nivel" && !eTir(nr)) set("pk_cap", capDe(nr));
    if (dn && dn.d === d) { const e = M.drum(n).pop(); Object.assign(J.A, { x: e.x, y: e.y, a: e.a }); Object.assign(J, { t: dn.t - 10 * (dn.l + dn.h), lov: dn.l, h: dn.h, man: dn.m, prec: dn.p, ste: dn.st, faza: "stop", fin: 9, dr: (dn.tr || []).map(q => ({ x: q[0], y: q[1], a: q[2], dir: q[3] || 1 })) }); if (J.dr.length) Object.assign(J.A, J.dr[J.dr.length - 1]); masoara(); cifre(); spune(L.won); $("app").classList.add("gata"); showEnd(true, true); return; }
    masoara(); cifre(); spune(m === "duel" ? f(L.dLot, { n: du + 1 }) + (DU.vad ? "" : " " + L.tips[n.k]) : v && v.m ? L.back : m === "nivel" && eTir(nr) ? L.tt[nr - TOT] : n.x && nr < N2 && n.k < 19 ? L.grea : L.tips[n.k]);
  }
  /* cifrele de sus: locul lor e socotit pentru cele mai lungi numere, ca parcarea să nu sară când manevrele trec de 9 (v352) */
  function potriv() { const c = document.querySelector(".cad"), s = c.querySelector("small"), w = c.clientWidth - 6; if (w < 40) return; const z = s.cloneNode(true), t = z.querySelectorAll("span"); s.style.fontSize = ""; c.classList.remove("doi"); t[1].textContent = "88:88"; t[2].textContent = J.n.x ? L.fara : L.tch + " 3/3"; t[3].textContent = L.mov + " 88/" + J.lim; [1, 2, 3].forEach(i => t[i].removeAttribute("id")); z.style.cssText = "position:absolute;visibility:hidden;flex-wrap:nowrap;white-space:nowrap;width:max-content"; c.appendChild(z); const k = w / z.offsetWidth; s.style.minHeight = ""; if (k < .87) { c.classList.add("doi"); z.style.cssText = "position:absolute;visibility:hidden;width:" + w + "px"; s.style.minHeight = z.offsetHeight + "px"; } z.remove(); if (k >= .87 && k < 1) s.style.fontSize = (13.5 * k).toFixed(1) + "px"; }
  function masoara() { if (!J || $("menu").classList.contains("on")) return; const b = $("loc"); if (!b.clientWidth) return; potriv(); if (pz) for (const q of [pz.fund, pz.creta, pz.sus]) q.c.width = q.c.height = 0;   // iPhone-ul ține greu minte pânzele mari
    pz = panza($("cv"), b.clientWidth, b.clientHeight, true, 0, J.n); straturi(pz, J.n); if (J.faza === "joc") for (let i = 1; i < J.dr.length; i++) urma(pz.creta.g, J.dr[i - 1], J.dr[i], J.dr[i].dir, 0, 0, J.tip); }
  function text(e, s) { if (e._s !== s) e.textContent = e._s = s; }
  function cifre() { text($("scT"), mmss(mod === "zi" ? secunde() : J.t)); text($("scL"), J.n.x ? L.fara : L.tch + " " + J.lov + (mod === "zi" ? "" : "/3")); text($("scM"), L.mov + " " + J.man + "/" + J.lim); const h = hintsLeft(), b = $("hintBtn"); text(b.lastChild, "" + h); b.disabled = J.faza !== "joc" || h <= 0 || mod === "duel"; $("redoBtn").disabled = J.faza !== "joc"; }
  function save() { if (!J || mod !== "zi" || J.faza !== "joc" || !J.man) return; set("pk_Z", { d: J.d, A: [J.A.x, J.A.y, J.A.a].map(x => Math.round(x * 1000) / 1000), l: J.lov, h: J.h, t: Math.floor(J.t), m: J.man, dir: J.dir }); }

  // ---------- mersul ----------
  function plus10() { if (mod !== "zi") return; const e = document.createElement("i"); e.className = "p30"; e.textContent = L.plus; $("scT").parentNode.appendChild(e); setTimeout(() => e.remove(), 1300); }
  function lovit(o) {
    J.vit = 0; J.pauza = .25; if (J.scut > 0) return; J.scut = 1; J.lov++; J.zgl = .35; SND.hit(); buzz(40); plus10(); if (mod === "duel") { laStart(); spune(L.dHit); return; }
    if (o && o.f === "c") { o.jos = true; o.ra = J.A.a; o.x += Math.cos(J.A.a) * J.dir * 14; o.y += Math.sin(J.A.a) * J.dir * 14; }
    if (mod !== "zi" && J.lov >= (J.n.x ? 1 : 3)) { J.faza = "pierdut"; J.fin = 0; spune(J.n.x ? L.outG : L.out); } else spune(o && o.f === "r" ? L.duck : L.au); cifre();
  }
  const corp = m => ({ ...m, a: m.d > 0 ? 0 : Math.PI, L: 88, l: 43 }), rate = m => [0, 1, 2].map(i => ({ f: "r", x: m.x - m.d * i * 23, y: m.y, r: i ? 6 : 9 }));
  /* duel: drumul fiecăruia. Eu notez unde sunt la ~55 ms: [ms, x, y, unghi, roți, parcarea, apoi traficul: (x + 1000) × sensul]; pleacă adunat, de 4 ori pe secundă.
     El îl redă cu INTARZ ms în urmă, între două puncte, deci mișcarea e lină chiar dacă mesajele vin neregulat. */
  const INTARZ = 400, r3 = v => Math.round(v * 1e3) / 1e3;
  function noteaza(ms) {
    if (DU.vad || DU.lock || ms - DU.t0 < 55) return; const q = [Math.round(ms), r3(J.A.x), r3(J.A.y), r3(M.norm(J.A.a)), r3(J.A.v || 0), J.l].concat(J.mers.map(m => Math.round((m.x + 1000) * 10) / 10 * m.d)), k = q.slice(1).join();
    if (k === DU.k) { DU.t0 = ms; DU.stat = 1; return; } if (DU.stat && DU.ult) DU.meu.push([Math.round(DU.t0)].concat(DU.ult.slice(1))); DU.stat = 0; DU.t0 = ms; DU.k = k; DU.ult = q; DU.meu.push(q); if (DU.meu.length > 14) DU.meu.splice(0, DU.meu.length - 14);
  }
  function primesc(l) {
    if (!DU) return; l = l.slice(0, 16).filter(q => Array.isArray(q) && q.length >= 6 && q.length < 16 && q.every(v => typeof v === "number" && isFinite(v)) && q[1] > -100 && q[1] < 500 && q[2] > -100 && q[2] < 660 && Math.abs(q[3]) < 7 && [0, 1, 2].includes(q[5])); if (!l.length) return;
    const T = DU.lui, n = l[l.length - 1][0], d = performance.now() - n; if (T.length && n < T[T.length - 1][0] - 2000) { T.length = 0; DU.dif = undefined; }   // și-a reîncărcat pagina: ceasul lui a luat-o de la capăt
    for (const q of l) if (!T.length || q[0] > T[T.length - 1][0]) T.push(q); if (T.length > 120) T.splice(0, T.length - 120);
    if (DU.dif === undefined) DU.dif = DU.difS = d; else DU.dif = d < DU.dif ? d : DU.dif + Math.min(5, (d - DU.dif) * .03);
  }
  function unde(ms) {   // locul lui acum
    const T = DU.lui; if (!T.length) return null; DU.difS += (DU.dif - DU.difS) * .06; const t = ms - DU.difS - INTARZ; while (T.length > 1 && T[1][0] <= t) T.shift();
    const a = T[0], b = T[1], u = b ? Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))) : 0, sar = !b || a[5] !== b[5] || Math.hypot(b[1] - a[1], b[2] - a[2]) > 40, z = i => sar ? a[i] : a[i] + (b[i] - a[i]) * u;
    return { x: z(1), y: z(2), a: sar ? a[3] : a[3] + M.norm(b[3] - a[3]) * u, v: z(4), i: a[5], m: a.slice(6).map((w, i) => { const e = sar ? w : b[6 + i], x = e * w > 0 && Math.abs(e - w) < 40 ? w + (e - w) * u : w; return { x: Math.abs(x) - 1000, d: x < 0 ? -1 : 1 }; }) };
  }
  /* am terminat primul și îl văd pe celălalt, pe parcarea la care e el acum */
  function privesc(dt, ms) {
    ped = tasta = 0; SND.motor(-1); const o = unde(ms) || DU.op; if (!o) return; if (o.i !== DU.v) { DU.v = o.i; begin("duel"); Object.assign(J.A, { k: 1 }); }
    const A = J.A, s = o.m || Math.hypot(o.x - A.x, o.y - A.y) > 130 ? 1 : 1 - Math.pow(.0001, dt); A.x += (o.x - A.x) * s; A.y += (o.y - A.y) * s; A.a += M.norm(o.a - A.a) * s; A.v = o.v || 0; J.c = M.colturi(A, J.n.t);
    if (o.m && o.m.length === J.mers.length) o.m.forEach((q, i) => { J.mers[i].x = q.x; J.mers[i].d = q.d; J.mers[i].sta = 0; }); else misca(dt);
    const u = J.dr[J.dr.length - 1], l = Math.hypot(A.x - u.x, A.y - u.y); if (l > 45) { J.dr = [{ x: A.x, y: A.y, a: A.a, dir: 1 }]; masoara(); } else if (l > 3) { const p = { x: A.x, y: A.y, a: A.a, dir: (A.x - u.x) * Math.cos(A.a) + (A.y - u.y) * Math.sin(A.a) < 0 ? -1 : 1 }; urma(pz.creta.g, u, p, p.dir, 0, 0, J.tip); J.dr.push(p); }
  }
  function misca(dt) {
    J.mers.forEach((m, i) => {
      if (m.f === "b") {   // bariera: ridicată, apoi jos; nu coboară peste mașină
        if (!J.man) return; const c = m.sus + m.jos, sub = M.drept({ ...M.brat({ ...m, r: 0 }), l: 14 }, J.A, 5), v = m.r; let t = (m.t + dt) % c; if (t >= m.sus && m.t < m.sus && sub) t = m.sus - .02; m.t = t; if (t < m.sus) m.r = Math.min(1, m.r + dt * 2.4); else if (!sub || m.r < .3) m.r = Math.max(0, m.r - dt * 1.7);
        if (v === 0 && m.r > 0) SND.bar(1); else if (v === 1 && m.r < 1) SND.bar(0); return;
      }
      const nx = { ...m, x: m.x + m.d * 26 }, st = m.f === "a" ? M.drept(corp(nx), J.A, 3) || J.mers.some((q, j) => j !== i && q.f === "a" && q.y === m.y && (q.x - m.x) * m.d > 0 && (q.x - m.x) * m.d < 112) : [0, 9, 18, 26].some(q => M.rotund(J.A, { x: m.x + m.d * q, y: m.y, r: 9 })) || rate(m).some(q => M.rotund(J.A, q, 3));
      if (st) { m.sta += dt; if (m.f === "a" && m.sta > 1.6) { m.sta = -2.5; SND.horn(); } if (m.f === "r" && m.sta > 3) { m.d *= -1; m.sta = 0; } return; }
      if (m.f === "r") m.sta = 0; m.x += m.d * m.v * dt;
      if (m.f === "a") { const lib = x => !J.mers.some((q, j) => j !== i && q.y === m.y && Math.abs(q.x - x) < 112); const W = J.n.W; if (m.d > 0 && m.x > W + 60) { if (lib(-60)) m.x = -60; else m.x = W + 60; } if (m.d < 0 && m.x < -60) { if (lib(W + 60)) m.x = W + 60; else m.x = -60; } } else if (m.d > 0 ? m.x > m.la : m.x < m.de) { m.x -= m.d * 46; m.d *= -1; }
    });
  }
  const ramB = () => J.bil.filter(b => !b.luat).length;
  function pas(dt) {
    const T = M.TIP[J.tip]; J.scut -= dt; J.pauza -= dt; if (J.zgl > 0) J.zgl -= dt; if (J.ind > 0) J.ind -= dt;
    if (tasta) { vol = Math.max(-1, Math.min(1, vol + tasta * 2.2 * dt)); arata(); } else if (taste) { vol = Math.abs(vol) < 2.6 * dt ? 0 : vol - Math.sign(vol) * 2.6 * dt; if (!vol) taste = false; arata(); }   // săgețile, volanul și bara se întorc singure la mijloc
    J.A.v += Math.max(-4 * dt, Math.min(4 * dt, vol * (T.vm || VMAX) - J.A.v)); misca(dt);
    const usor = J.k >= 2 ? .8 : 1, tinta = J.pauza > 0 ? 0 : ped > 0 ? T.vf * usor * ped : ped < 0 ? T.vs * usor * ped : 0, lin = PD && !PD.f && J.pauza <= 0 && !tinta, fr = !lin && (tinta === 0 || tinta * J.vit < 0), q = (fr ? PD && PD.f ? 200 + 420 * PD.f : 480 : lin || Math.abs(tinta) < Math.abs(J.vit) ? 75 : 95) * dt; J.frana = fr && Math.abs(J.vit) > 1; J.vit += Math.max(-q, Math.min(q, tinta - J.vit));
    if (Math.abs(J.vit) > .5) {
      const dir = Math.sign(J.vit), B = M.pas(J.A, J.vit * dt, J.A.v), o = M.atinge(B, J.n.ob.concat(J.mers.flatMap(m => m.f === "b" ? (m.r > .9 ? [] : [M.brat(m)]) : m.f === "a" ? [corp(m)] : rate(m))), -1), v = Math.abs(J.vit);
      if (M.indoit(B) > M.IND && M.indoit(B) > M.indoit(J.A)) { J.vit = 0; J.pauza = .2; if (ped) spune(L.ind); return; }   // tirul nu se poate îndoi mai mult
      if (J.n.x && o) { if (!J.dir) { J.dir = dir; J.man = 1; } J.scut = 0; lovit(o); return; }   // la nivelurile grele se numără orice atingere, și bordura
      if (o === "bord" && v < 70) { if (v > 12) SND.bord(); J.vit = 0; } else if (o && v < 12) J.vit = 0; else if (o) { if (!J.dir) { J.dir = dir; J.man = 1; } lovit(o); if (J.faza !== "joc") return; }
      else { if (dir !== J.dir) { J.dir = dir; J.man++; if (J.man === 1) spune(""); } J.A = B; const u = J.dr[J.dr.length - 1]; if (Math.hypot(B.x - u.x, B.y - u.y) > 3) { const p = { x: B.x, y: B.y, a: B.a, c: B.c, dir }; urma(pz.creta.g, u, p, dir, 0, 0, J.tip); J.dr.push(p); } }
      if (dir < 0) { J.bip = (J.bip || 0) - dt; if (J.bip <= 0) { SND.bip(); J.bip = .55; } } J.mers1 = true;
    } else if (J.mers1) { J.mers1 = false; save(); }
    if (J.man) J.t += dt; const c = M.colturi(J.A, J.n.t), k = c.filter(Boolean).length; if (k > J.k && J.man) SND.colt(k); J.k = k; J.c = c;
    if (k === 4) { if (ramB()) spune(L.bil); else if (J.n.t.sens && M.abatere(J.A, J.n.t) > 1.5) spune(L.nose); else if (M.parcat(J.A, J.n.t)) { if (Math.abs(J.vit) < 1 && !ped) { J.stat += dt; if (J.stat > .4) castiga(); } else { J.stat = 0; spune(L.stop); } } else spune(L.str); } else J.stat = 0;
    for (const b of J.bil) if (!b.luat && M.rotund(J.A, { ...b, r: 9 })) { b.luat = 1; SND.bilet(J.bil.filter(q => q.luat).length); buzz(12); if (!ramB()) spune(L.bilOk); }
    if (J.faza === "joc") cifre(); SND.motor(Math.abs(J.vit), !!ped, J.frana, Math.abs(vol));
  }
  function rar(dr) { const k = Math.max(1, Math.ceil(dr.length / 90)); return dr.filter((_, i) => i % k === 0 || i === dr.length - 1).map(q => [Math.round(q.x), Math.round(q.y), Math.round(q.a * 100) / 100, q.dir < 0 ? -1 : 1]); }
  function laStart() { Object.assign(J.A, J.n.st, { v: 0 }); J.vit = 0; J.dir = 0; J.k = 0; J.stat = 0; J.pauza = .7; J.dr = [{ x: J.A.x, y: J.A.y, a: J.A.a, dir: 1 }]; vol = 0; arata(); masoara(); }
  function castiga() {
    if (mod === "duel") { J.faza = "gata"; J.fin = 0; J.dr.push({ x: J.A.x, y: J.A.y, a: J.A.a, dir: J.dir }); DU.i++; SND.motor(-1); SND.win(); buzz([15, 50, 25]); spune(L.W[1]); try { sessionStorage.setItem("pst_pk_du", JSON.stringify({ s: DU.seed, i: DU.i })); } catch (e) {} if (DU.i >= 3 && window.__pkDuelEnd) __pkDuelEnd(); return; }
    J.faza = "gata"; J.fin = 0; const vechi = VEH.map(amV); J.dr.push({ x: J.A.x, y: J.A.y, a: J.A.a, c: J.A.c, dir: J.dir }); J.prec = M.precizie(J.A, J.n.t); J.ste = steleA(); SND.motor(-1); SND.incuie(); SND.win(); buzz([15, 50, 25]); spune(L.won); $("app").classList.add("gata"); for (let i = 0; i < 40; i++) J.conf.push({ x: J.A.x, y: J.A.y, u: Math.random() * 6.28, v: 50 + Math.random() * 130, k: i % 6, r: 2.5 + Math.random() * 3 });
    set("pk_games", (get("pk_games", 0) || 0) + 1); const o = lv(), rep = mod === "nivel" && get("pk_ult", -1) === J.nr;
    if (mod === "nivel") { if (J.ste > (o[J.nr] || 0)) { o[J.nr] = J.ste; set("pk_lv", o); } set("pk_ult", J.nr); }
    else { del("pk_Z"); set("pk_day", { d: J.d, t: secunde(), l: J.lov, h: J.h, m: J.man, p: J.prec, st: J.ste, tr: rar(J.dr) }); set("pk_days", (get("pk_days", 0) || 0) + 1); let hh = get("hist", []); if (!Array.isArray(hh)) hh = []; if (hh.indexOf(J.d) < 0) { hh.push(J.d); set("hist", hh.sort().slice(-60)); } }
    J.nou = VEH.findIndex((v, i) => !v.p && !vechi[i] && amV(v));
    PCH.ev({ won: 1, lvl: mod === "nivel" && !rep ? 1 : 0, t: secunde(), h: J.h, l: J.lov, st: rep ? 0 : J.ste, p: J.prec, sp: J.dir < 0 ? 1 : 0 }); cifre();
  }
  function poza(z) { const c = document.createElement("canvas"), p = panza(c, 380 * z, 540 * z, false, 1, J.n), g = p.g; straturi(p, J.n); p.T(g); pune(g, p.fund.c); D.loc(g, J.n, [1, 1, 1, 1], 0); drumul(g, J.dr, J.dr.length - 1, J.tip); J.n.ob.forEach(o => { if (o.f === "c") D.con(g, o, p.sv); }); D.masina(g, { ...J.A, v: 0 }, p.sv, { eu: 1, veh: VA }); pune(g, p.sus.c); J.mers.forEach(m => { if (m.f === "b") D.bariera(g, m, p.sv); }); return c; }
  function showEnd(ok, vechi) {
    J.faza = "stop"; $("winT").textContent = ok ? L.W[J.prec >= 95 ? 2 : J.prec >= 85 ? 1 : 0] : J.n.x ? L.lostG : L.lost; const a = $("winPic"); a.textContent = ""; a.hidden = !ok; if (ok) { const c = poza(.8); c.removeAttribute("style"); a.appendChild(c); a.setAttribute("aria-label", L.won); }
    $("winS").innerHTML = ok ? stars(J.ste) : ""; $("winS").setAttribute("aria-label", (ok ? J.ste : 0) + " " + L.stL); $("winP").textContent = !ok ? (J.n.x ? L.lostH : L.lostP) : J.ste === 3 ? L.n3 : J.lov ? L.nL : J.h ? L.nH : f(L.nM, { n: J.lim });
    [[L.time, mmss(mod === "zi" ? secunde() : J.t)], [L.mov, J.man], [L.prec, ok ? J.prec + "%" : "–"]].forEach((x, k) => { $("w" + (k + 1) + "L").textContent = x[0]; $("w" + (k + 1)).textContent = x[1]; });
    const u = $("againBtn"), r = $("retryBtn"); u.textContent = !ok ? L.tryA : mod === "zi" ? L.toLv : areUrm() ? L.nx : L.menu; u.onclick = () => !ok ? begin("nivel", { nr: J.nr }) : mod === "zi" ? begin("nivel", { nr: urmator() }) : areUrm() ? begin("nivel", { nr: urmL(J.nr) }) : showMenu(); r.hidden = !ok || mod === "zi"; $("shareBtn").style.display = ok ? "" : "none";
    $("pdRes").className = ""; $("pdRes").innerHTML = ""; if (ok && mod === "zi" && window.PDAY) PDAY.result($("pdRes"), { g: "parking", v: "", a: secunde(), b: J.lov + J.h, d: J.d });
    { const n = ok && !vechi && J.nou > 0 ? J.nou : 0, w = $("winV"); w.hidden = !n; if (n) { $("wvC").textContent = ""; $("wvC").appendChild(vehP(n, 74)); $("wvT").textContent = f(L.newV, { v: L.veh[n] }); const b = $("wvB"); b.disabled = false; b.textContent = L.drv; b.onclick = () => { set("pk_veh", n); b.textContent = L.drvd; b.disabled = true; SND.tic(); }; } }
    $("winMod").classList.add("on"); if (ok && !vechi) for (let i = 0; i < J.ste; i++) SND.stea(i); shareP = shareBlob = null; if (ok) try { prepShare(); } catch (e) {}
  }
  const urmL = i => i === TOT - 1 ? N2 : i + 1, areUrm = () => J.nr !== N2 - 1 && J.nr < N2 + NN - 1, urmTir = () => { const o = lv(); for (let i = TOT; i < TOT + NT; i++) if (!o[i] && deschis(i)) return i; for (let i = TOT; i < TOT + NT; i++) if ((o[i] || 0) < 3) return i; return TOT; };
  function vehP(id, w) { const c = document.createElement("canvas"), s = w / 104, z = 2.5; c.width = w * z; c.height = 58 * s * z; c.style.width = w + "px"; c.style.height = 58 * s + "px"; const g = c.getContext("2d"); g.scale(s * z, s * z); D.vezi(); D.masina(g, { tip: "mica", x: 52, y: 27, a: 0, v: 0, k: 0 }, [0, 1], { eu: 1, veh: id }); return c; }
  function urmator() { const o = lv(); for (const i of NIV) if (!o[i] && deschis(i)) return i; for (const i of NIV) if ((o[i] || 0) < 3) return i; return 0; }

  // ---------- indiciul: drumul bun ----------
  const LIB = () => mod === "nivel" ? 1 : 3;   // indicii gratuite: unul la fiecare nivel, trei la provocarea zilei; apoi rezerva din misiuni
  function hintsLeft() { return Math.max(0, LIB() - folosit) + PCH.bank(); }
  function indiciu() { if (!live() || J.ind > 0 || hintsLeft() <= 0) return; if (folosit >= LIB()) { if (!PCH.take()) return; } else folosit++; J.h++; J.ind = J.n.q ? 14 : 7; J.dm = M.drum(J.n); plus10(); SND.tic(); spune(L.hin); cifre(); if (J.man) save(); }
  function redo() { if (!J || J.faza !== "joc") return; if (mod === "duel") { laStart(); return; } if (mod !== "zi") return begin("nivel", { nr: J.nr }); Object.assign(J.A, J.n.st, { v: 0 }); J.vit = 0; J.dr = [{ x: J.A.x, y: J.A.y, a: J.A.a, dir: 1 }]; J.k = 0; vol = 0; arata(); masoara(); spune(L.tips[J.n.k]); save(); }
  function askRedo() { if (!J || J.faza !== "joc" || !J.man) return; if (mod !== "zi") return redo(); $("giveMod").classList.add("on"); }

  // ---------- desenul ----------
  function deseneaza(t, ms) {
    if (!pz) return; const { g, T, sv } = pz; D.tema(J.n); if (pz.mare) camera(ms); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height); T(g); pune(g, pz.fund.c); D.loc(g, J.n, J.faza === "gata" || J.faza === "stop" && J.prec ? [1, 1, 1, 1] : J.c, RM ? 0 : t); if (J.faza !== "stop" || !J.prec) pune(g, pz.creta.c);
    if (J.faza === "gata" || J.faza === "stop" && J.prec) drumul(g, J.dr, Math.min(J.dr.length - 1, RM ? 1e9 : Math.floor(J.dr.length * Math.min(1, J.fin / 1.3))), J.tip);
    if (J.ind > 0 && J.faza === "joc") { const p = J.dm; g.globalAlpha = Math.min(1, J.ind); g.lineWidth = 4; g.lineCap = "round"; g.setLineDash([.1, 9]); for (let i = 1; i < p.length; i++) { g.strokeStyle = p[i].d > 0 ? (D.intuneric() ? "#b9aaff" : "#7a67cf") : "#f0708a"; g.beginPath(); g.moveTo(p[i - 1].x, p[i - 1].y); g.lineTo(p[i].x, p[i].y); g.stroke(); } g.setLineDash([]); const q = p[Math.min(p.length - 1, Math.floor(((J.n.q ? 14 : 7) - J.ind) / (J.n.q ? 12 : 5.5) * p.length))]; g.globalAlpha *= .5; D.masina(g, { ...J.n.st, x: q.x, y: q.y, a: q.a, c: q.c, k: 4 }, sv); g.globalAlpha = 1; }
    if (J.faza === "joc" && !J.n.x && ghid() && !(mod === "duel" && DU.vad)) {   // pe unde trec colțurile mașinii dacă apeși acum pedala
      const d = ped < 0 || !ped && J.dir < 0 ? -1 : 1; let A = J.A; const vm = M.TIP[J.tip].vm || VMAX; g.fillStyle = D.intuneric() ? "#fff" : "#6b5db8"; for (let i = 1; i < 19; i++) { A = M.pas(A, d * 5, vol * vm); if (i % 2) continue; g.globalAlpha = .55 * (1 - i / 20); const c = M.colt(d < 0 ? M.rem(A) : A); for (const q of d > 0 ? [0, 1] : [2, 3]) { D.cerc(g, c[q][0], c[q][1], 1.9); g.fill(); } } g.globalAlpha = 1;
    }
    if (mod === "duel" && !DU.vad && !DU.asc) {
      let z = unde(ms); if (!z && DU.op) { const o = DU.op; z = DU.zi && DU.zi.i === o.i ? DU.zi : (DU.zi = { ...o }); z.x += (o.x - z.x) * .14; z.y += (o.y - z.y) * .14; z.a += M.norm(o.a - z.a) * .14; }   // botul sau o versiune mai veche: doar 4 locuri pe secundă
      if (z && z.i === J.l) { g.globalAlpha = .55; D.masina(g, { tip: J.tip, x: z.x, y: z.y, a: z.a, v: z.v || 0, k: 1 }, sv, { eu: 1, veh: DU.sk }); g.globalAlpha = 1; }
    }
    J.bil.forEach((b, i) => { if (!b.luat) D.bilet(g, b, sv, RM ? 0 : t + i, J.n.k === 24 ? "s" : J.n.k === 25 ? "l" : ""); }); J.n.ob.forEach(o => { if (o.f === "c") D.con(g, o, sv); }); J.mers.forEach(m => { if (m.f === "r") D.rata(g, m, sv, m.sta > 0 || RM ? 0 : t); });
    D.masina(g, J.zgl > 0 && !RM ? { ...J.A, a: J.A.a + Math.sin(J.zgl * 60) * J.zgl * .12 } : J.A, sv, { eu: 1, veh: mod === "duel" && DU.vad ? DU.sk : VA, faruri: 1, frana: J.frana, spate: PD ? PD.s < 0 : ped < 0 }); pune(g, pz.sus.c); J.mers.forEach(m => { if (m.f === "b") D.bariera(g, m, sv); if (m.f === "a") D.masina(g, { ...corp(m), v: 0 }, sv, { faruri: 1, frana: m.sta > 0 }); });
    if (J.faza === "gata" && J.fin < 1.5 && !RM) J.conf.forEach(c => { const e = 1 - (1 - Math.min(1, J.fin / 1.2)) ** 2; g.globalAlpha = Math.max(0, 1 - J.fin / 1.4); g.fillStyle = CURC[c.k]; D.cerc(g, c.x + Math.cos(c.u) * c.v * e, c.y + Math.sin(c.u) * c.v * e, c.r); g.fill(); }); g.globalAlpha = 1;
    if (pz.mare) peDeasupra(g, t);
  }
  function cadru(ms) {
    const dt = Math.min(.05, (ms - ultim) / 1000 || 0); ultim = ms;
    if (J && !$("menu").classList.contains("on")) {
      if (mod === "duel" && DU.vad) privesc(dt, ms); else if (mod === "duel" && (DU.lock || DU.stop)) { ped = 0; tasta = 0; J.vit = 0; SND.motor(-1); } else if (J.faza === "joc") { if (!anyMenu()) { for (let i = 0; i < 2 && J.faza === "joc"; i++) pas(dt / 2); } else { ped = 0; tasta = 0; J.vit = 0; pedale(); SND.motor(-1); } } else if (J.faza !== "stop") { J.fin += dt; SND.motor(-1); if (mod === "duel") { if (J.fin > 1 && DU.i < 3) begin("duel"); } else if (J.faza === "gata" && J.fin > (RM ? .8 : 2)) showEnd(true); else if (J.faza === "pierdut" && J.fin > .9) showEnd(false); }
      if (mod === "duel" && DU) noteaza(ms); deseneaza(ms / 1000, ms);
    }
    requestAnimationFrame(cadru);
  }

  // ---------- comenzile: volan, săgeți sau bară, pe stânga sau pe dreapta ----------
  $("volan").innerHTML = '<svg viewBox="0 0 140 140" aria-hidden="true"><g id="vg"><circle cx="70" cy="74" r="57" fill="none" stroke="#9184bb" stroke-width="17"/><circle cx="70" cy="70" r="57" fill="none" stroke="#c9bff5" stroke-width="17"/><path d="M20 70H120M70 70V122" stroke="#b3a6ea" stroke-width="15"/><circle cx="70" cy="70" r="21" fill="#e6dffc"/><path d="M58 70q12 11 24 0" fill="none" stroke="#7d6fc0" stroke-width="3.5" stroke-linecap="round"/><circle cx="62" cy="62" r="2.6" fill="#7d6fc0"/><circle cx="78" cy="62" r="2.6" fill="#7d6fc0"/><path d="M62 13.500h16" stroke="#f58ea0" stroke-width="15"/></g></svg>';
  function arata() { $("vg").setAttribute("transform", "rotate(" + vol * 200 + " 70 70)"); $("nasture").style.setProperty("--p", vol); const n = Math.round(vol * 100); $("volan").setAttribute("aria-valuenow", n); $("bara").setAttribute("aria-valuenow", n); $("sS").classList.toggle("ap", tasta < 0); $("sD").classList.toggle("ap", tasta > 0); }
  /* proba cu pedale: /parking/?pedale – gaz și frână, cu cât cobori degetul cu atât apeși mai tare; D / R alege sensul. Lăsate, mașina mai rulează puțin. */
  const PD = /[?&]pedale\b/.test(location.search) ? { s: 1, g: 0, f: 0 } : null;
  function pedaleNoi() {
    const T = { ro: ["Gaz", "Frână", "Înainte", "Înapoi"], en: ["Gas", "Brake", "Forward", "Reverse"], ru: ["Газ", "Тормоз", "Вперёд", "Назад"], es: ["Gas", "Freno", "Adelante", "Atrás"], pt: ["Gás", "Freio", "Frente", "Ré"], fr: ["Gaz", "Frein", "Avant", "Arrière"], de: ["Gas", "Bremse", "Vor", "Zurück"], it: ["Gas", "Freno", "Avanti", "Indietro"] }[(window.PL && PL.code) || "ro"] || [], c = document.querySelector(".pedale"); c.classList.add("noi");
    c.innerHTML = '<div class="cut" role="group"><button type="button" data-s="1"><b>D</b>' + T[2] + '</button><button type="button" data-s="-1"><b>R</b>' + T[3] + '</button></div><button type="button" class="pdl fr"><span><i></i><i></i><i></i><i></i></span><em>' + T[1] + '</em></button><button type="button" class="pdl gz"><span><i></i><i></i><i></i><i></i><i></i></span><em>' + T[0] + "</em></button>";
    const cs = [].slice.call(c.querySelectorAll("[data-s]")), sens = () => cs.forEach(b => b.setAttribute("aria-pressed", +b.dataset.s === PD.s)); cs.forEach(b => b.addEventListener("pointerdown", e => { e.preventDefault(); if (PD.s !== +b.dataset.s) { PD.s = +b.dataset.s; buzz(8); SND.tic(); } sens(); aplica(); })); sens();
    const aplica = () => { ped = PD.f ? 0 : PD.g * PD.s; };
    [["fr", "f"], ["gz", "g"]].forEach(([k, v]) => { const b = c.querySelector("." + k); let id = null; const pune = x => { PD[v] = x; b.style.setProperty("--a", x); aplica(); }, cat = e => { const r = b.getBoundingClientRect(); return Math.max(.3, Math.min(1, .3 + .7 * ((e.clientY - r.top) / r.height - .12) / .6)); };
      b.addEventListener("pointerdown", e => { prinde(b, e); if (!live()) return; id = e.pointerId; pune(cat(e)); }); b.addEventListener("pointermove", e => { if (id === e.pointerId) pune(cat(e)); }); ["pointerup", "pointercancel", "lostpointercapture"].forEach(q => b.addEventListener(q, e => { if (id === e.pointerId) { id = null; pune(0); if (casa) { casa = 0; taste = true; } } })); });
    PD.stai = () => { PD.g = PD.f = 0; c.querySelectorAll(".pdl").forEach(b => b.style.setProperty("--a", 0)); };
  }
  function pedale() { if (PD) return; $("pF").classList.toggle("ap", ped > 0); $("pS").classList.toggle("ap", ped < 0); }
  const ghid = () => get("pk_ghid", true) !== false;
  const felul = () => { const v = get("pk_dir", 0); return v === 1 || v === 2 ? v : 0; };
  function comenzi() { const k = felul(), d = get("pk_drp", false) === true; $("volan").hidden = k !== 0; $("sageti").hidden = k !== 1; $("bara").hidden = k !== 2; $("man").classList.toggle("drp", d); [].forEach.call($("cDir").children, (b, i) => b.setAttribute("aria-pressed", i === k)); [].forEach.call($("cSide").children, (b, i) => b.setAttribute("aria-pressed", (i === 1) === d)); $("cGhid").classList.toggle("on", ghid()); $("cGhid").setAttribute("aria-pressed", ghid()); vol = 0; tasta = 0; taste = false; arata(); setTimeout(masoara, 0); }
  const V = $("volan"), B = $("bara"); let tr = null, casa = 0; const ung = e => { const r = V.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
  function prinde(el, e) { try { el.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); }
  function dublu(el, e) { const x = e.timeStamp - (el._ap || -1e4) < 300; el._ap = e.timeStamp; if (x) { vol = 0; arata(); } return x; }
  V.addEventListener("pointerdown", e => { if (tr || !live()) return; prinde(V, e); dublu(V, e); taste = false; casa = 0; tr = { id: e.pointerId, u: ung(e), m: e.pointerType === "mouse" }; });
  V.addEventListener("pointermove", e => { if (!tr || e.pointerId !== tr.id) return; const u = ung(e); let d = u - tr.u; d -= 360 * Math.round(d / 360); tr.u = u; vol = Math.max(-1, Math.min(1, vol + d / 200)); arata(); });
  B.addEventListener("pointerdown", e => { if (tr || !live()) return; prinde(B, e); taste = false; casa = 0; tr = { id: e.pointerId, x: e.clientX, v: dublu(B, e) ? 0 : vol, m: e.pointerType === "mouse" }; const r = B.getBoundingClientRect(), p = (e.clientX - r.left - r.width / 2) / (r.width / 2 - 30); if (Math.abs(p - vol) > .45) { vol = tr.v = Math.max(-1, Math.min(1, p)); arata(); } });
  B.addEventListener("pointermove", e => { if (!tr || e.pointerId !== tr.id) return; vol = Math.max(-1, Math.min(1, tr.v + (e.clientX - tr.x) / (B.clientWidth / 2 - 30))); arata(); });
  const las = e => { if (!tr || e.pointerId !== tr.id) return; const ms = tr.m; tr = null; if (Math.abs(vol) < .07) { vol = 0; arata(); } else if (ms) casa = 1; else taste = true; };   // volanul și bara lăsate din mână se întorc singure la mijloc; cu mouse-ul abia după ce ridici și de pe pedală, că altfel nu le poți folosi pe rând
  [V, B].forEach(x => { x.addEventListener("pointerup", las); x.addEventListener("pointercancel", las); });
  [["pF", 1], ["pS", -1]].forEach(([id, d]) => { const b = $(id), s = () => { if (ped === d) { ped = 0; pedale(); if (casa) { casa = 0; taste = true; } } }; b.addEventListener("pointerdown", e => { prinde(b, e); if (!live()) return; ped = d; pedale(); }); ["pointerup", "pointercancel", "lostpointercapture"].forEach(q => b.addEventListener(q, s)); });
  [["sS", -1], ["sD", 1]].forEach(([id, d]) => { const b = $(id), s = () => { if (tasta === d) { tasta = 0; arata(); } }; b.addEventListener("pointerdown", e => { prinde(b, e); if (!live()) return; tasta = d; taste = true; arata(); }); ["pointerup", "pointercancel", "lostpointercapture"].forEach(q => b.addEventListener(q, s)); });
  const TS = { ArrowUp: 1, KeyW: 1, ArrowDown: -1, KeyS: -1 }, TL = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 };
  addEventListener("keydown", e => { if (!live() || e.ctrlKey || e.metaKey || e.altKey) return; if (TS[e.code]) { ped = TS[e.code]; pedale(); e.preventDefault(); } else if (TL[e.code]) { tasta = TL[e.code]; taste = true; arata(); e.preventDefault(); } else if (e.code === "KeyR") askRedo(); else if (e.code === "KeyH") indiciu(); });
  addEventListener("keyup", e => { if (TS[e.code] && TS[e.code] === ped) { ped = 0; pedale(); } if (TL[e.code] && TL[e.code] === tasta) { tasta = 0; arata(); } });
  const stai = () => { ped = 0; tasta = 0; tr = null; if (PD && PD.stai) PD.stai(); pedale(); }; addEventListener("blur", stai); document.addEventListener("visibilitychange", () => { stai(); if (document.hidden) save(); }); addEventListener("pagehide", save); $("man").addEventListener("contextmenu", e => e.preventDefault()); $("cv").addEventListener("click", () => { if (J && J.faza === "stop") $("winMod").classList.add("on"); });

  // ---------- trimiterea rezultatului ----------
  let shareP = null, shareBlob = null; const here = () => new URL("./", location.href).href.replace(/index\.html$/, "");
  function prepShare() {
    if (!window.PSHARE || !J) return null; const zi = mod === "zi", im = poza(2), t = mmss(secunde()), nr = J.nr, pr = J.prec, hh = 620, w = hh * im.width / im.height;
    shareP = PSHARE.card({ sub: L.name + " · " + (zi ? L.day : numeN(nr)), bodyH: hh + 20, draw: (g, x, y, W0) => { const X = x + (W0 - w) / 2, Y = y + 10, r = 34; g.save(); g.beginPath(); g.moveTo(X + r, Y); g.arcTo(X + w, Y, X + w, Y + hh, r); g.arcTo(X + w, Y + hh, X, Y + hh, r); g.arcTo(X, Y + hh, X, Y, r); g.arcTo(X, Y, X + w, Y, r); g.closePath(); g.clip(); g.drawImage(im, X, Y, w, hh); g.restore(); }, big: zi ? t : pr + "%", unit: zi ? "" : L.prec, q: L.q, link: here() });
    shareP.then(b => { if (shareP) shareBlob = b; }, () => { shareP = null; }); return shareP;
  }
  $("shareBtn").onclick = () => { const x = f(mod === "zi" ? L.inD : eTir(J.nr) ? L.inT : L.inL, { t: mmss(secunde()), n: nrE(J.nr), p: J.prec }) + "\n" + here(); if (window.PSHARE) PSHARE.send({ blob: shareBlob || shareP || prepShare(), text: x, name: "pastelo-parking.png" }); else if (navigator.clipboard) navigator.clipboard.writeText(x).then(() => toast(L.copied)); };

  // ---------- duel live: partea jocului (regulile duelului: parking/live.js și shared/live.js) ----------
  // trei parcări din capitolele fără dube: una ușoară, una cu spatele sau paralelă, una din „Strada” sau „Maestru”
  function parcare(i) { if (!DU) return null; const q = DU.l[Math.min(2, i)]; return M.expand(PKN.c[q[0]][q[1]]); }
  function lista(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } const z = n => { h = Math.imul(h ^ h >>> 15, 2246822507) >>> 0; h = (h ^ h >>> 13) >>> 0; return h % n; }; return [[0, 3 + z(7)], [1 + z(2), z(10)], [4 + z(2), z(10)]]; }
  window.__pkApi = {
    start: (s, din) => { let i = 0; if (din) { if (DU && DU.seed === s && mod === "duel" && !$("menu").classList.contains("on")) { DU.stop = false; return; } try { const o = JSON.parse(sessionStorage.getItem("pst_pk_du") || "null"); if (o && o.s === s && o.i >= 0 && o.i < 3) i = o.i; } catch (e) {} } else try { sessionStorage.removeItem("pst_pk_du"); } catch (e) {} DU = { seed: s, l: lista(String(s)), i, lock: true, stop: false, op: null, zi: null, sk: 0, vad: false, v: 0, asc: false, meu: [], lui: [], t0: 0, k: "", ult: null, stat: 0 }; $("helpMod").classList.remove("on"); begin("duel"); },
    lock: on => { if (DU) DU.lock = !!on; }, stop: () => { if (DU) DU.stop = true; stai(); }, stare: () => mod === "duel" && DU && J ? { i: DU.i, A: J.A, l: J.l } : null,
    vehicul: veh, vehiculLui: k => { if (DU) DU.sk = VEH[k] ? k : 0; }, drumMeu: () => DU ? DU.meu.splice(0) : [], drumLui: primesc, ascunde: on => { if (DU) DU.asc = !!on; },
    priveste: () => { if (!DU) return; DU.vad = true; DU.stop = true; { const u = DU.lui[0] || null; DU.v = u ? u[5] : DU.op ? DU.op.i : 0; } begin("duel"); Object.assign(J.A, { k: 1 }, DU.op ? { x: DU.op.x, y: DU.op.y, a: DU.op.a } : {}); },
    inMenu: () => $("menu").classList.contains("on") || mod !== "duel", meniu: () => showMenu(), parcare, adversar: o => { if (DU) DU.op = o; }
  };

  // ---------- texte și ferestre ----------
  [["h1t", "name"], ["mTitle", "name"], ["mSub", "sub"], ["giveT", "redo"], ["giveY", "redo"], ["giveN", "no"], ["giveP", "redoZ"], ["shareBtn", "share"], ["helpT", "helpT"], ["helpOk", "ok"], ["comT", "ctl"], ["comP", "ctlP"], ["comOk", "ok"], ["cZt", "day"], ["cZp", "dayP"], ["cFt", "lvT"], ["cFp", "lvP"], ["cTt", "tirT"], ["cTp", "tirP"], ["cBt", "barT"], ["cBp", "barP"], ["cGt", "gar"], ["cGp", "garP"]].forEach(x => { $(x[0]).textContent = L[x[1]]; });
  [["mSet", "set"], ["setBtn", "set"], ["mBack", "all"], ["home", "menu"], ["helpBtn", "helpT"], ["homeBtn2", "menu"], ["retryBtn", "again"], ["hintBtn", "hint"], ["redoBtn", "redo"], ["ctlBtn", "ctl"], ["sS", "stg"], ["sD", "drp"]].forEach(x => { $(x[0]).setAttribute("aria-label", L[x[1]]); $(x[0]).title = L[x[1]]; });
  $("volan").setAttribute("aria-label", L.dir[0]); $("bara").setAttribute("aria-label", L.dir[2]); $("cv").setAttribute("aria-label", L.name); $("pF").innerHTML = "<i></i><span></span>"; $("pS").innerHTML = "<i></i><span></span>"; $("pF").lastChild.textContent = L.fw; $("pS").lastChild.textContent = L.bk; $("hintBtn").innerHTML = ic(IC.bec) + "<b></b>"; $("redoBtn").innerHTML = $("retryBtn").innerHTML = ic(IC.redo); $("ctlBtn").innerHTML = ic(IC.ctl);
  const AR = '<path d="M14.5 5.5 8 12l6.5 6.5"/>', DS = ['<svg viewBox="0 0 60 40"><circle cx="30" cy="20" r="14" fill="none" stroke="#b3a6ea" stroke-width="5"/><path d="M17 20h26M30 20v13" stroke="#b3a6ea" stroke-width="4"/><circle cx="30" cy="20" r="5" fill="#8d7cd8"/></svg>', '<svg viewBox="0 0 60 40"><rect x="5" y="8" width="23" height="24" rx="8" fill="#c9bff5"/><rect x="32" y="8" width="23" height="24" rx="8" fill="#c9bff5"/><path d="M19 14l-6 6 6 6M41 14l6 6-6 6" fill="none" stroke="#5a4aa3" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>', '<svg viewBox="0 0 60 40"><rect x="4" y="13" width="52" height="14" rx="7" fill="#dcd4fa"/><circle cx="36" cy="20" r="11" fill="#8d7cd8"/><circle cx="36" cy="20" r="4" fill="#fff" opacity=".7"/></svg>'];
  $("cGhT").textContent = L.ghid; $("cGhP").textContent = L.ghidP; $("cGhid").setAttribute("aria-label", L.ghid); $("cGhid").onclick = () => { set("pk_ghid", !ghid()); SND.tic(); comenzi(); };
  $("sS").innerHTML = ic(AR); $("sD").innerHTML = ic('<g transform="matrix(-1 0 0 1 24 0)">' + AR + "</g>");
  L.dir.forEach((x, i) => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = DS[i] + "<span></span>"; b.lastChild.textContent = x; b.onclick = () => { set("pk_dir", i); SND.tic(); comenzi(); }; $("cDir").appendChild(b); }); L.side.forEach((x, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = x; b.onclick = () => { set("pk_drp", i === 1); SND.tic(); comenzi(); }; $("cSide").appendChild(b); });
  const CAR = '<svg viewBox="0 0 60 58"><g transform="translate(30 29)"><rect x="-20" y="-20" width="40" height="44" rx="7" fill="#cfc3fa" stroke="#8d7cd8" stroke-width="2" stroke-dasharray="5 4"/><path d="M0 14V-12M-7-5l7-7 7 7" fill="none" stroke="#7a67cf" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g></svg>', PCT = '<svg viewBox="0 0 60 58"><rect x="20" y="28" width="20" height="28" rx="7" fill="#f58ea0"/><rect x="23" y="35" width="14" height="6" rx="2" fill="#6d6a90"/><g fill="#6b5db8"><circle cx="21" cy="22" r="2"/><circle cx="39" cy="22" r="2"/><circle cx="23" cy="14" r="1.8"/><circle cx="41" cy="14" r="1.8"/><circle cx="27" cy="7" r="1.5"/><circle cx="45" cy="7" r="1.5"/></g></svg>';
  [DS[0], CAR, PCT, DS[2], ic(IC.bec), star(true, 0)].forEach((x, i) => { const li = document.createElement("li"); li.innerHTML = "<span aria-hidden='true'>" + x + "</span><div></div>"; li.lastChild.textContent = L.h[i]; $("helpL").appendChild(li); });
  document.querySelectorAll(".mod").forEach(m => { if (m.id === "winMod") return; m.addEventListener("click", e => { if (e.target === m || e.target.hasAttribute("data-close")) m.classList.remove("on"); }); });
  const openHelp = () => $("helpMod").classList.add("on"); $("helpBtn").onclick = $("mHelp").onclick = openHelp; $("ctlBtn").onclick = () => $("comMod").classList.add("on"); $("hintBtn").onclick = indiciu; $("redoBtn").onclick = askRedo; $("giveN").onclick = () => $("giveMod").classList.remove("on"); $("giveY").onclick = () => { $("giveMod").classList.remove("on"); redo(); }; $("retryBtn").onclick = () => begin("nivel", { nr: J.nr }); $("winPic").onclick = () => $("winMod").classList.remove("on");
  function anyMenu() { return !!document.querySelector(".psMod.on, .mod.on, .plMod.on, #menu.on, .pdMod, .pchM.on, body.adOn, .accM.on"); }
  if (window.PSHOP) {
    PSHOP.init({ getLang: () => window.PL ? PL.base : "ro", setLang: v => { if (window.PL && PL.set) PL.set(v); else { set("lang", v); location.reload(); } }, toast, audio: true, onAudio: k => { if (k === "mus") SND.music(); else SND.levels(); }, onChange: () => { setTimeout(() => { masoara(); mini(); }, 60); }, dots: ["setBtn", "mSet"], home: "../index.html", onMenu: showMenu, inGame: () => !$("menu").classList.contains("on"), onRestart: askRedo, canRestart: () => !!J && J.faza === "joc" && J.man > 0 });
    $("setBtn").onclick = $("mSet").onclick = () => PSHOP.openSettings();
    PSHOP.sunet({ k: "pk_mas", v: "pk_masVol", nume: L.mas, schimba: SND.levels, proba: SND.proba });   // rând separat, sub muzică
    const vr = $("psVib") && $("psVib").closest(".row"); if (vr) { const er = document.createElement("div"); er.className = "row pkRow"; er.innerHTML = '<span></span><button type="button" class="pkCt"></button>'; er.firstChild.textContent = L.ctl; er.lastChild.setAttribute("aria-label", L.ctl + ": " + L.dir.join(" / ")); er.lastChild.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC.ctl + "</svg>"; vr.insertAdjacentElement("beforebegin", er); er.lastChild.onclick = () => $("comMod").classList.add("on"); }
  }

  // ---------- meniul ----------
  let cap = Math.max(0, Math.min(NC - 1, get("pk_cap", 0) | 0));
  function mini() { const c = $("mini"); if (!$("menu").classList.contains("on")) return; const n = culori(M.expand(PKN.c[1][2]), 2), p = panza(c, 230, 124, true), g = p.g, dr = M.drum(n), e = dr[dr.length - 1]; straturi(p, n); p.T(g); pune(g, p.fund.c); D.loc(g, n, [1, 1, 1, 1], 0); drumul(g, dr, dr.length - 1, n.st.tip, 8); D.masina(g, { ...n.st, x: e.x, y: e.y, a: e.a, k: 0 }, p.sv, { eu: 1, veh: veh() }); pune(g, p.sus.c); }
  function mic(n) { const c = document.createElement("canvas"), p = panza(c, n.q ? 88 : 64.7, 92, false, 2, n), g = p.g; straturi(p, n); p.T(g); pune(g, p.fund.c); D.loc(g, n, [], 0); D.masina(g, { ...n.st, k: 0 }, p.sv, { eu: 1, veh: veh() }); pune(g, p.sus.c); n.bil.forEach(b => D.bilet(g, b, p.sv, 0)); n.mers.forEach(m => { if (m.f === "b") D.bariera(g, m, p.sv); }); return c; }
  const LAC = '<svg viewBox="0 0 24 24" class="lac"><rect x="5" y="11" width="14" height="10" rx="3.5"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/></svg>';
  function butoane(g, de, urm) { const o = lv(); g.textContent = ""; for (let i = de.i; i < de.i + de.n; i++) { const b = document.createElement("button"), k = o[i] || 0; b.type = "button"; b.disabled = !deschis(i); b.innerHTML = "<b>" + nrE(i) + "</b><span>" + (b.disabled ? LAC : stars(k)) + "</span>"; b.setAttribute("aria-label", numeN(i) + ", " + k + " " + L.stL); if (i === urm) b.className = "urm"; b.onclick = () => begin("nivel", { nr: i }); g.appendChild(b); } }
  function tiruri() { const o = lv(), u = urmTir(); let s = 0; for (let i = TOT; i < TOT + NT; i++) s += o[i] || 0; $("cTl").textContent = f(L.stN, { n: s, m: NT * 3 }); $("cTgo").textContent = numeN(u); $("cTgo").onclick = () => begin("nivel", { nr: u }); $("thT").textContent = ""; $("thT").appendChild(mic(culori(M.expand(lin(u)), u))); butoane($("grilT"), { i: TOT, n: NT }, u); }
  /* bărcile: pagină aparte (parking/barci/), cu fizica ei; aici e doar cardul, cu stelele din pk_lv 200–209 */
  const BARCA = '<svg viewBox="0 0 92 92" width="92" height="92"><rect width="92" height="92" fill="#bfe3f3"/><g fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round" opacity=".8"><path d="M8 60q5-4 10 0t10 0M66 74q5-4 10 0t10 0M12 84q5-4 10 0t10 0"/></g><rect y="-2" width="92" height="17" fill="#e3c29a"/><path d="M12 0v15M25 0v15M38 0v15M51 0v15M64 0v15M77 0v15" stroke="#cda878" stroke-width="2"/><rect x="25" y="20" width="42" height="68" rx="9" fill="#fff" fill-opacity=".4" stroke="#8672c0" stroke-width="2.500" stroke-dasharray="7 5"/><rect x="42" y="76" width="8" height="9" rx="2.500" fill="#4a4458"/><path d="M46 25c9 7 13 17 13 28v21q0 4-4 4H37q-4 0-4-4V53c0-11 4-21 13-28z" fill="#f2a7a0"/><path d="M46 30c7 6 10 14 10 24v18q0 3-3 3H39q-3 0-3-3V54c0-10 3-18 10-24z" fill="#fdf8f1"/><path d="M38 51q8-7 16 0l-1 4q-7-5-14 0z" fill="#96cdeb"/><rect x="39" y="57" width="6" height="7" rx="2" fill="#f2a7a0"/><rect x="47" y="57" width="6" height="7" rx="2" fill="#f2a7a0"/><rect x="39" y="67" width="14" height="6" rx="2.500" fill="#f2a7a0"/></svg>', NB = 200;
  function barci() { const o = lv(), du = i => { location.href = "barci/?n=" + (i - NB + 1); }, g = $("grilB"); let s = 0, u = -1; for (let i = NB; i < NB + 10; i++) { s += o[i] || 0; if (u < 0 && !o[i] && deschis(i)) u = i; } for (let i = NB; u < 0 && i < NB + 10; i++) if (o[i] < 3) u = i; if (u < 0) u = NB; $("cBl").textContent = f(L.stN, { n: s, m: 30 }); $("cBgo").textContent = f(L.barL, { n: u - NB + 1 }); $("cBgo").onclick = () => du(u); $("thB").innerHTML = BARCA; g.textContent = "";
    for (let i = NB; i < NB + 10; i++) { const b = document.createElement("button"), k = o[i] || 0; b.type = "button"; b.disabled = !deschis(i); b.innerHTML = "<b>" + (i - NB + 1) + "</b><span>" + (b.disabled ? LAC : stars(k)) + "</span>"; b.setAttribute("aria-label", f(L.barL, { n: i - NB + 1 }) + ", " + k + " " + L.stL); if (i === u) b.className = "urm"; b.onclick = () => du(i); g.appendChild(b); } }
  addEventListener("pageshow", e => { if (e.persisted) barci(); });
  function garaj() {
    const g = $("garG"), ales = veh(); g.textContent = ""; $("cGl").textContent = f(L.garN, { n: VEH.filter(amV).length, m: VEH.length }); $("thG").textContent = ""; $("thG").appendChild(vehP(ales, 84));
    VEH.forEach(v => { const b = document.createElement("button"), am = amV(v), s = am ? (v.id === ales ? L.drvd : "") : v.p ? L.nP : f(v.t ? L.nT : L.nG, v.t ? { a: cate(TOT, TOT + NT), b: v.t } : { a: grele(), b: v.g }); b.type = "button"; b.className = am ? "" : "inc"; b.setAttribute("aria-pressed", v.id === ales); b.appendChild(vehP(v.id, 84)); const t = document.createElement("b"), m = document.createElement("small"); t.textContent = L.veh[v.id]; m.textContent = s; b.appendChild(t); b.appendChild(m); b.onclick = () => { if (amV(v)) { set("pk_veh", v.id); SND.tic(); garaj(); mini(); } else if (v.p && window.PSHOP && PSHOP.openPlus) PSHOP.openPlus(); else toast(m.textContent); }; g.appendChild(b); });
  }
  function capitol() { const o = lv(), g = $("gril"); let s = 0; for (const i of NIV) s += o[i] || 0; $("capT").textContent = (cap + 1) + ". " + L.cap[cap]; $("capI").disabled = cap === 0; $("capU").disabled = cap === NC - 1; $("capT").classList.toggle("greu", !!lin(NIV[cap * 10]).x); $("cFl").textContent = f(L.stN, { n: s, m: NIV.length * 3 }); butoane(g, { i: NIV[cap * 10], n: 10 }, urmator()); }
  $("capI").onclick = () => { if (cap) cap--; set("pk_cap", cap); capitol(); }; $("capU").onclick = () => { if (cap < NC - 1) cap++; set("pk_cap", cap); capitol(); };
  function showMenu() {
    try { sessionStorage.removeItem("pst_scr_pk"); } catch (e) {} save(); stai(); SND.motor(-1); ["giveMod", "winMod", "comMod"].forEach(i => $(i).classList.remove("on")); const d = dayKey(); let o = get("pk_day", null), v = get("pk_Z", null); if (o && o.d !== d) o = null; if (v && v.d !== d) v = null; $("cZl").innerHTML = o ? stars(o.st) + "<span></span>" : ""; if (o) $("cZl").lastChild.textContent = mmss(o.t); $("cZgo").textContent = o ? L.see : v ? L.cont + " · " + mmss(v.t + 10 * (v.l + v.h)) : L.play;
    $("thZ").textContent = ""; $("thZ").appendChild(mic(culori(aZilei(d), 3))); const u = urmator(); cap = Math.max(0, Math.min(NC - 1, get("pk_cap", 0) | 0)); capitol(); $("thF").textContent = ""; $("thF").appendChild(mic(culori(M.expand(lin(u)), u))); $("cFgo").textContent = numeN(u); tiruri(); barci(); garaj(); $("mHelp").textContent = "? " + L.helpT; PCH.paint(); $("menu").classList.add("on"); $("menu").scrollTop = 0; mini();
  }
  document.addEventListener("DOMContentLoaded", () => { if (window.PDAY) PDAY.pill($("cZgo"), () => PDAY.open({ g: "parking", v: "" })); });
  PCH.init({ g: "parking", after: $("cZ"), won: () => { if (J && J.faza === "joc") cifre(); }, go: m => { if (m.k === "day") return begin("zi"); begin("nivel", { nr: urmator() }); } });
  $("cZgo").onclick = () => begin("zi"); $("cFgo").onclick = () => begin("nivel", { nr: urmator() }); $("home").onclick = e => { e.preventDefault(); showMenu(); }; $("homeBtn2").onclick = showMenu;
  addEventListener("resize", () => { masoara(); mini(); }); if (window.ResizeObserver) new ResizeObserver(() => { if (pz && J) { const b = $("loc"), k = b.clientWidth + "x" + b.clientHeight; if (k !== masoara.k) { masoara.k = k; masoara(); } } }).observe($("loc")); matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { masoara(); mini(); });
  if (PD) pedaleNoi(); comenzi(); const qm = (location.search.match(/[?&]m=(day|free)\b/) || [])[1]; let scr = null; try { scr = JSON.parse(sessionStorage.getItem("pst_scr_pk") || "null"); } catch (e) {}
  const inv = /[?&](live|resume)=/.test(location.search); if (inv) showMenu(); else if (qm) begin(qm === "day" ? "zi" : "nivel", { nr: urmator() }); else if (scr && scr.d === dayKey() && /^(zi|nivel)$/.test(scr.m)) begin(scr.m, { nr: scr.nr }); else showMenu();
  requestAnimationFrame(cadru); if (!inv && !get("pk_help", false)) { set("pk_help", true); setTimeout(openHelp, 400); }
  if (/[?&]test\b/.test(location.search)) window.__pk = { J: () => J, begin, aZilei, vol: v => { vol = v; arata(); }, ped: d => { ped = d; pedale(); }, pune: q => { Object.assign(J.A, q); if (!J.man) { J.man = 1; J.dir = q.dir || 1; } }, L, poza };
})();
