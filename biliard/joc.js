/* Pastelo – Biliard (opt bile). Regulile și fizica: motor.js; duelul live: net.js; textele: texte.js. Bilele sunt sfere colorate punct cu punct, deci dungile, numărul și fața se rostogolesc.
   Feluri (J.mod): "z" provocarea zilei, "l" lovituri (niveluri), "t" cu telefonul, "d" doi pe același telefon, "n" online.
   Chei: pst_bl_Z (provocarea începută), pst_bl_day { d, a lovituri (cu câte una pentru fiecare indiciu sau albă căzută), t secunde, h, c albe căzute, st }, bl_days, bl_games, bl_lv { nr: stele }, bl_P (partida începută, „t” sau „d”),
   bl_grad 0–2, bl_win [victorii pe grade], bl_row cele mai multe bile la rând, bl_inc cine sparge, bl_part 0 puterea în stânga, bl_lung false = linie scurtă, bl_help, bl_bila = bila aleasă (numărul din BILE), bl_bile false = fără sunetele bilelor, bl_bileVol tăria lor 0–1, pst_bk_biliard. Numele de la online e cel de la XO (xo_nume). */
(function () {
  "use strict";
  if (!window.PBM || PBM.API !== 2 || !window.PBTX || !window.PBN || !window.PBNET) {   // pagină și fișiere din versiuni diferite: luăm totul din nou
    try { var nrx = +sessionStorage.getItem("pst_mix") || 0; if (nrx < 3) { sessionStorage.setItem("pst_mix", nrx + 1); fetch("../version.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) { return Promise.all(["motor.js", "niveluri.js", "texte.js", "net.js", "joc.js", "stil.css"].map(function (f) { return fetch(f + "?v=" + j.v, { cache: "reload" }); })).then(function () { var u = new URL(location.href); u.searchParams.set("v", j.v); location.replace(u.href); }); }); } } catch (e) {}
    return;
  }
  try { sessionStorage.removeItem("pst_mix"); } catch (e) {}
  const $ = id => document.getElementById(id), M = PBM, N = PBNET, { W, H, R } = M, PI = Math.PI, TIMP = 40, TEL = [0, 30, 20];   // secunde pentru o lovitură: online și cu telefonul (Ușor fără ceas, Mediu, Greu)
  function get(k, d) { try { const v = localStorage.getItem("pst_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem("pst_" + k, JSON.stringify(v)); } catch (e) {} }
  function del(k) { try { localStorage.removeItem("pst_" + k); } catch (e) {} }
  const th = get("uitheme", "auto"); if (th !== "auto") document.documentElement.setAttribute("data-theme", th);
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches || get("lite", false) === true;
  const L = PBTX[(window.PL && PL.code) || "ro"] || PBTX.en; window.PBL = L; document.title = L.title;
  const f = (s, o) => s.replace(/\{(\w)\}/g, (m, k) => k in o ? o[k] : m), mmss = s => { s = Math.floor(s); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  function dayKey() { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function buzz(p) { if (navigator.vibrate && get("vib", true) !== false) try { navigator.vibrate(p); } catch (e) {} }
  function toast(s) { const t = $("toast"); t.textContent = s; t.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove("on"), 2200); }
  const ic = d => '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + d + "</svg>";
  const IC = { bec: '<path d="M9 17.5h6M10.3 20.5h3.4M12 3.5a5.8 5.8 0 0 0-3.6 10.4c.7.6 1 1.2 1 2h5.2c0-.8.3-1.4 1-2A5.8 5.8 0 0 0 12 3.5z"/>', redo: '<path d="M5 12a7 7 0 1 0 2.2-5.1M7 3v4.4h4.4"/>' };
  const star = (on, i) => '<svg class="st5' + (on ? "" : " nu") + '" style="--i:' + i + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l2.4 5 5.4.7-4 3.8 1 5.400L12 16.300l-4.8 2.6 1-5.4-4-3.8 5.4-.7z"/></svg>', stars = n => star(n > 0, 0) + star(n > 1, 1) + star(n > 2, 2);
  const modal = (id, on) => $(id).classList.toggle("on", on), pas01 = () => Math.random();

  // ---------- nivelurile și provocarea zilei ----------
  const TOT = PBN.c.length, lv = () => { const o = get("bl_lv", {}); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; }, deschis = i => i % 10 === 0 || !!lv()[i] || !!lv()[i - 1];
  function urmator() { const o = lv(); for (let i = 0; i < TOT; i++) if (!o[i] && deschis(i)) return i; for (let i = 0; i < TOT; i++) if ((o[i] || 0) < 3) return i; return 0; }
  /* luni cea mai ușoară, duminică cea mai grea; 84 de mese, apoi încă o dată în oglindă. Depinde numai de dată. */
  function aZilei(k) { const p = k.split("-"), z = Math.round(Date.UTC(+p[0], p[1] - 1, +p[2]) / 864e5) - 20815, s = Math.floor(z / 7), w = ((z % 7) + 7) % 7, n = PBN.z[w * 12 + (((s * 5 + w * 3) % 12) + 12) % 12], og = Math.floor(s / 12) % 2 !== 0; return { k: n.k, b: og ? n.b.map(b => [b[0], W - b[1], b[2]]) : n.b }; }   // 20815 = o zi de luni

  // ---------- sunet: făcut aici; muzica e cea comună (shared/calm.js) ----------
  const SND = (function () {
    let ac = null, sfxG, musG, bilG, calm = null, aer = null, fos = null;
    const vol = k => { const v = get(k, 1); return typeof v === "number" ? Math.max(0, Math.min(1, v)) : 1; }, ok = k => get(k, true) !== false;
    function ctx() { if (ac) return ac; const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); const c = ac.createDynamicsCompressor(); c.connect(ac.destination); sfxG = ac.createGain(); sfxG.connect(c); musG = ac.createGain(); musG.gain.value = 0; musG.connect(c); if (window.PCALM) calm = PCALM.create(ac, musG); bilG = ac.createGain(); bilG.connect(c); aer = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = aer.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; { const b = ac.createBufferSource(), l = ac.createBiquadFilter(), a = ac.createGain(); b.buffer = aer; b.loop = true; l.type = "bandpass"; l.Q.value = .5; a.gain.value = 0; b.connect(l); l.connect(a); a.connect(bilG); b.start(); fos = { l, a, g: 0 }; } levels(); return ac; }
    function levels() { if (!ac) return; sfxG.gain.setTargetAtTime(ok("sfx") ? .5 * vol("sfxVol") : 0, ac.currentTime, .02); musG.gain.setTargetAtTime(ok("mus") ? .9 * vol("musVol") : 0, ac.currentTime, .3); bilG.gain.setTargetAtTime(ok("bl_bile") ? .8 * vol("bl_bileVol") : 0, ac.currentTime, .02); }
    /* bilele: toate trec prin bilG, cu butonul și tăria lor (bl_bile, bl_bileVol), separat de sunetele jocului și de muzică */
    const bOk = () => ok("bl_bile") && vol("bl_bileVol") > 0 && !!ctx(), viu = () => { if (ac.state === "suspended") ac.resume(); return ac.currentTime; };
    function pocnet(la, len, f1, f2, q, g, tip) { const t = viu() + la, b = ac.createBufferSource(), l = ac.createBiquadFilter(), a = ac.createGain(); b.buffer = aer; l.type = tip || "bandpass"; l.Q.value = q; l.frequency.setValueAtTime(f1, t); l.frequency.exponentialRampToValueAtTime(f2, t + len); a.gain.setValueAtTime(.001, t); a.gain.exponentialRampToValueAtTime(g, t + Math.min(.004, len / 3)); a.gain.exponentialRampToValueAtTime(.001, t + len); b.connect(l); l.connect(a); a.connect(bilG); b.start(t, Math.random() * .5, len + .05); }
    function ton(f, la, g, len, f2, tip) { const t = viu() + la, o = ac.createOscillator(), a = ac.createGain(); o.type = tip || "sine"; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + len); a.gain.setValueAtTime(.001, t); a.gain.exponentialRampToValueAtTime(g, t + .0025); a.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(a); a.connect(bilG); o.start(t); o.stop(t + len + .02); }
    let nrB = 0, tB = 0;   // la spargere se lovesc zeci de bile deodată: cel mult 7 pocnete în 50 ms
    function bila(v) { if (!bOk()) return; const t = ac.currentTime; if (t - tB > .05) { tB = t; nrB = 0; } if (nrB++ > 6) return; const k = Math.min(1, v / 1500), g = .05 + .62 * Math.pow(k, .8), z = .94 + Math.random() * .12, la = nrB > 1 ? Math.random() * .02 : 0; ton(2350 * z, la, g * .5, .045 + .03 * k); ton(3720 * z, la, g * .3, .03); ton(1180 * z, la, g * .3 * k, .05); pocnet(la, .014, 5200, 3000, .9, g * .9); }
    function mant(v) { if (!bOk()) return; const k = Math.min(1, v / 1700), g = .05 + .5 * k; ton(150, 0, g, .13, 82, "triangle"); pocnet(0, .07, 620, 240, .9, g * .8); }
    /* buzunarul: bila lovește marginea, cade, apoi se rostogolește pe șină și se oprește lângă celelalte */
    function buz(n) { if (!bOk()) return; pocnet(0, .05, 900, 420, 1, .4); ton(190, .03, .5, .16, 88, "triangle"); pocnet(.13, .5, 330, 520, 1.6, .16); const f = 2200 + Math.random() * 250; ton(f, .64, .13, .04); ton(f * 1.58, .64, .07, .03); pocnet(.64, .012, 4200, 2600, .9, .16); }
    function tac(p) { if (!bOk()) return; const g = .16 + .5 * p; pocnet(0, .02, 2600, 1100, .8, g); ton(620, 0, g * .55, .05, 380, "triangle"); ton(1500, 0, g * .3, .025); }
    /* postavul: un foșnet slab cât se rostogolesc bilele; s = suma vitezelor */
    function rost(s) { if (!ac || !fos) return; const g = s > 4 && ok("bl_bile") ? Math.min(.055, .008 + s / 60000) : 0; if (!g && !fos.g) return; fos.g = g; fos.a.gain.setTargetAtTime(g, ac.currentTime, .07); fos.l.frequency.setTargetAtTime(420 + Math.min(900, s / 5), ac.currentTime, .08); }
    function tone(m, la, g, len, tip) { if (!ok("sfx") || vol("sfxVol") === 0 || !ctx()) return; if (ac.state === "suspended") ac.resume(); const t = ac.currentTime + la, o = ac.createOscillator(), a = ac.createGain(); o.type = tip || "sine"; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12); a.gain.setValueAtTime(.001, t); a.gain.exponentialRampToValueAtTime(g, t + .01); a.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(a); a.connect(sfxG); o.start(t); o.stop(t + len + .03); }
    return {
      bila, mant, buz: n => { buz(n); const k = [72, 74, 76, 79, 81][n % 5]; tone(k, .08, .13, .5); tone(k + 7, .16, .08, .5); },
      tac, rau: () => { tone(58, 0, .2, .22, "triangle"); tone(54, .13, .2, .3, "triangle"); }, tic: () => tone(78, 0, .06, .08), sosit: () => { tone(74, 0, .16, .25); tone(81, .12, .16, .4); }, win: () => [62, 66, 69, 74, 78, 81].forEach((m, i) => tone(m, i * .11, .17, .9)), stea: i => tone(78 + i * 3, .15 + i * .13, .13, .5),
      rost, proba: () => { bila(900); setTimeout(() => bila(500), 130); }, levels, music: () => { if (ok("mus") && vol("musVol") > 0 && !document.hidden) { if (!ctx()) return; if (ac.state === "suspended") ac.resume(); if (calm) calm.start(); } else if (calm) calm.stop(); levels(); },
      wake: () => { if (ac && ac.state === "suspended" && !document.hidden) ac.resume(); }, hide: () => { if (!ac) return; if (document.hidden) { if (calm) calm.stop(); ac.suspend(); } else { ac.resume(); SND.music(); } }
    };
  })();
  function firstGesture() { SND.music(); removeEventListener("pointerdown", firstGesture); removeEventListener("keydown", firstGesture); }
  addEventListener("pastelo-audio", () => { if (get("mus", true) !== false) SND.music(); }); addEventListener("pointerdown", firstGesture); addEventListener("keydown", firstGesture); addEventListener("pointerup", () => SND.wake()); document.addEventListener("visibilitychange", () => SND.hide());

  // ---------- bilele ----------
  const CUL = ['#fffaf0', '#f3c456', '#74b3ea', '#f07f95', '#a48ae0', '#f4a06b', '#62b57e', '#b07f6c', '#4b4360'], FATA = 26, rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), CR = CUL.map(rgb);
  /* bila mea („alba”): doar înfățișarea, regulile și fizica rămân aceleași. g = câte lovituri trebuie trecute, p = din Pastelo Plus, l = față deschisă, f = desenul (x, y, z pe sferă, z spre față).
     Numărul din listă e salvat (pst_bl_bila) și trimis online: se adaugă doar la sfârșit. */
  const PCT = (l, c, d) => (x, y, z) => { for (const q of l) if (x * q[0] + y * q[1] + z * q[2] > q[3]) return d; return c; }, pe = l => l.map(q => { const m = Math.hypot(q[0], q[1], q[2]); return [q[0] / m, q[1] / m, q[2] / m, Math.cos(q[3])]; });
  const BILE = [{ c: '#fffaf0' }, { c: '#fbccd8' }, { c: '#c6e1fa' }, { c: '#fbf0a6' }, { c: '#dacff9', g: 10 }, { c: '#fdd9bd', g: 25 },
    { g: 50, f: (a => (x, y, z) => { const v = Math.abs(Math.sin(x * 4.2 + Math.sin(y * 3.6 + z * 2.6) * 1.7)); return v < .13 ? a[1] : v < .24 ? a[2] : a[0]; })(['#f8f4fa', '#b3a9cb', '#ddd6e8'].map(rgb)) },
    { g: 75, l: 1, f: PCT(pe([[.1, -.75, .65, .11], [.75, -.35, .55, .08], [-.72, -.3, .6, .1], [-.55, .6, .58, .08], [.62, .55, .55, .1], [0, .8, .6, .06], [.45, -.7, .55, .05], [0, -1, .1, .13], [.9, -.6, 0, .1], [-.8, -.6, .1, .1], [1, .15, .15, .13], [-1, .2, .3, .1], [.6, .8, .2, .11], [-.5, .9, .1, .14], [0, .6, -1, .13], [.5, -.3, -1, .16], [-.6, .1, -1, .12], [.9, .5, -.6, .1], [-.9, -.4, -.7, .1], [.1, -.9, -.8, .1]]), rgb('#6863a6'), rgb('#fff3c4')) },
    { p: 1, f: (a => (x, y, z) => { const v = Math.sin(Math.atan2(x, z) * 7 + Math.sin(y * 8) * .7); return v > .25 ? a[1] : v > .02 ? a[2] : a[0]; })(['#b5e0a4', '#58a878', '#8fcb8e'].map(rgb)) },
    { p: 1, f: (a => (x, y, z) => { if ((x - .62) ** 2 / .07 + (y - .42) ** 2 / .022 < 1 && z > 0) return a[3]; const v = Math.sin(y * 9 + Math.sin(x * 4 + z * 3) * .55); return v > .45 ? a[1] : v > -.3 ? a[0] : a[2]; })(['#f8d9b6', '#e9a987', '#fdeeda', '#d98672'].map(rgb)) },
    { p: 1, f: PCT(pe([[.78, -.3, .55, .22], [-.6, -.62, .55, .15], [-.8, .35, .5, .2], [.3, .82, .5, .17], [-.25, .85, .5, .09], [.1, -1, .2, .24], [.8, .6, .1, .15], [0, .1, -1, .42], [.8, -.1, -.8, .22], [-.7, -.3, -.8, .26], [-.3, .9, -.7, .24], [.3, -.8, -.8, .2]]), rgb('#dcd8ea'), rgb('#b5aecb')) },
    { p: 1, l: 0, f: (h => (x, y, z) => z < 0 && Math.abs(x) < .05 ? h[1] : h[2](x, y, z))([0, rgb('#4b4360'), PCT(pe([[.68, -.48, .55, .2], [-.68, -.48, .55, .2], [.66, .52, .55, .2], [-.66, .52, .55, .2], [1, 0, .1, .2], [-1, 0, .1, .2], [.75, 0, -.7, .27], [-.75, 0, -.7, .27], [.5, -.8, -.5, .2], [-.5, -.8, -.5, .2], [.45, .8, -.6, .2], [-.45, .8, -.6, .2]]), rgb('#f27f88'), rgb('#4b4360'))]) }];
  const areP = () => window.PLX ? PLX.plus() : get("plus", false) === true, treci = () => Object.keys(lv()).length, amB = i => { const b = BILE[i]; return !!b && (b.p ? areP() : !b.g || treci() >= b.g); }; let bA = 0;
  function bilaA() { const v = get("bl_bila", 0); return bA = Number.isInteger(v) && amB(v) ? v : 0; } window.PBSK = bilaA; bilaA();
  const bilaR = () => J && J.mod === "n" && J.S.rand !== J.eu && N.st() ? N.st().b : bA;   // online, la rândul celuilalt se vede bila lui
  /* ---------- bila: o sferă adevărată, colorată punct cu punct, deci dungile și fața se rostogolesc ---------- */
  const TX = {}; function tex(n, des) {   // cercul alb cu numărul și, pe partea cealaltă, fața
    const ch = des ? 'l' : n; if (TX[ch]) return TX[ch]; const S = 128, f = d => { const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d', { willReadFrequently: true }); g.scale(2, 2); d(g); return g.getImageData(0, 0, S, S).data; };
    return TX[ch] = [f(g => { if (!n) return; g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(32, 32, 30, 0, 7); g.fill(); g.fillStyle = '#4a4458'; g.font = '900 ' + (n > 9 ? 36 : 42) + 'px Nunito,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 32, 35); }),
      f(g => { const c = n >= 8 || des ? '#fffaf0' : '#4a4458'; g.strokeStyle = g.fillStyle = c; g.lineWidth = 5; g.lineCap = 'round'; for (const x of [18, 46]) { g.beginPath(); if (n === 8) { g.moveTo(x - 6, 25); g.quadraticCurveTo(x, 31, x + 6, 25); g.stroke(); } else { g.arc(x, 25, 4.6, 0, 7); g.fill(); } } g.beginPath(); g.moveTo(22, 40); g.quadraticCurveTo(32, 50, 42, 40); g.stroke(); })];
  }
  const ORI = {}, stand = (n, s) => { const a = (s || 0), c = Math.cos(a), t = Math.sin(a), b = .35; return [c, -t * Math.cos(b), t * Math.sin(b), t, c * Math.cos(b), -c * Math.sin(b), 0, Math.sin(b), Math.cos(b)]; };   // rândurile = axele bilei văzute pe ecran
  function roteste(o, wx, wy, wz, dt) { const w = Math.hypot(wx, wy, wz); if (!w) return; const a = w * dt, x = wx / w, y = wy / w, z = wz / w, c = Math.cos(a), s = Math.sin(a), t = 1 - c, m = [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c], r = o.slice(); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = m[i * 3] * r[j] + m[i * 3 + 1] * r[3 + j] + m[i * 3 + 2] * r[6 + j]; }
  function picteaza(c, n, o, S, sk) {   // o: matricea din spațiul bilei în cel al ecranului
    if (c.width !== S) c.width = c.height = S; const g = c.getContext('2d'), im = c._im && c._im.width === S ? c._im : (c._im = g.createImageData(S, S)), D = im.data, r = S / 2 - .5, q = n === 0, bl = q ? BILE[sk === undefined ? bA : sk] || BILE[0] : null, pf = q ? bl.f : null, [T0, T1] = tex(n, q && !!bl.l), k = n > 8 ? n - 8 : n, B = CR[k], A = q && bl.c ? rgb(bl.c) : CR[0], dg = n > 8;
    for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i += 4) { const u = (x + .5 - S / 2) / r, v = (y + .5 - S / 2) / r, d = u * u + v * v; if (d >= 1.12) { D[i + 3] = 0; continue; } const z = Math.sqrt(Math.max(0, 1 - d)), X = o[0] * u + o[3] * v + o[6] * z, Y = o[1] * u + o[4] * v + o[7] * z, Z = o[2] * u + o[5] * v + o[8] * z;   // Z = spre față
      let C = q ? (pf ? pf(X, Y, Z) : A) : dg ? (Math.abs(Y) < .56 ? B : A) : B, a = 0, p = 0, T = T0, l = q ? 0 : .5; if (Z > 0) { l = q ? .6 : .56; T = q || Z < 0 ? T1 : T0; } else { T = T1; l = .6; } const e = X * X + Y * Y; if (l && e < l * l && !(q && Z < 0)) { p = ((Math.min(127, (Y / l + 1) * 64) | 0) * 128 + (Math.min(127, ((Z > 0 ? X : -X) / l + 1) * 64) | 0)) * 4; a = T[p + 3] / 255; }
      const s = .8 + .24 * Math.max(0, -u * .42 - v * .5 + z * .76), h = Math.max(0, -u * .42 - v * .52 + z * .74) ** 26 * 120, b = Math.min(1, (1 - Math.sqrt(d)) * r + .5); for (let j = 0; j < 3; j++) D[i + j] = Math.min(255, (a ? C[j] * (1 - a) + T[p + j] * a : C[j]) * s + h); D[i + 3] = b > 0 ? b * 255 : 0; }
    g.putImageData(im, 0, 0);
  }
  function bilaMica(n, z, sk) { const c = document.createElement('canvas'); picteaza(c, n, stand(n), z || 48, sk); return c; }

  // ---------- masa ----------
  const PAL = { ram: '#e6c9a4', ramu: '#cda97e', post: '#bfe3d5', postu: '#a9d3c3', mant: '#9accba', buz: '#5b5274' }, MG = 46, TW = W + 2 * MG, TH = H + 2 * MG; let pz = null;
  function fundal(g) {
    const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); }; g.fillStyle = PAL.ramu; rr(-MG, -MG, TW, TH, 44); g.fill(); g.fillStyle = PAL.ram; rr(-MG + 3, -MG + 3, TW - 6, TH - 10, 41); g.fill();
    g.fillStyle = PAL.post; rr(-22, -22, W + 44, H + 44, 10); g.fill(); let s = 7; const z = () => (s = s * 16807 % 2147483647) / 2147483647; g.fillStyle = PAL.postu; for (let i = 0; i < 700; i++) { g.globalAlpha = .5; g.fillRect(z() * W, z() * H, 2 + z() * 5, 1.3); } g.globalAlpha = 1;
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2.5; g.setLineDash([10, 9]); g.beginPath(); g.moveTo(4, 745); g.lineTo(W - 4, 745); g.stroke(); g.setLineDash([]); g.fillStyle = 'rgba(255,255,255,.75)'; for (const y of [262, 745]) { g.beginPath(); g.arc(W / 2, y, 5, 0, 7); g.fill(); }
    for (const [x, y, r] of M.BUZ) { g.fillStyle = PAL.ramu; g.beginPath(); g.arc(x, y, r + 8, 0, 7); g.fill(); g.fillStyle = PAL.buz; g.beginPath(); g.arc(x, y, r + 3, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,.16)'; g.beginPath(); g.arc(x, y + 4, r - 3, 0, 7); g.fill(); }
    for (const m of M.MANT) { g.save(); g.shadowColor = 'rgba(60,90,90,.35)'; g.shadowBlur = 8; g.fillStyle = PAL.mant; g.beginPath(); m.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); g.restore(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(...m[0]); g.lineTo(...m[1]); g.stroke(); }
    g.fillStyle = '#fff6e6'; for (const a of [125, 250, 375, 625, 750, 875]) for (const x of [-35, W + 35]) { g.beginPath(); g.arc(x, a, 4, 0, 7); g.fill(); } for (const a of [125, 250, 375]) for (const y of [-35, H + 35]) { g.beginPath(); g.arc(a, y, 4, 0, 7); g.fill(); }
  }
  function panza(cv, w, h, dp) { const rot = w > h, s = Math.min(w / (rot ? TH : TW), h / (rot ? TW : TH)), cw = Math.floor((rot ? TH : TW) * s), ch = Math.floor((rot ? TW : TH) * s); cv.width = cw * dp; cv.height = ch * dp; cv.style.width = cw + 'px'; cv.style.height = ch + 'px'; const T = g => { g.setTransform(1, 0, 0, 1, 0, 0); g.scale(s * dp, s * dp); if (rot) { g.translate(TH, 0); g.rotate(PI / 2); } g.translate(MG, MG); }; const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const f = c.getContext('2d'); T(f); fundal(f); return { cv, w, h, g: cv.getContext('2d'), T, rot, s, dp, f: c, inv: (x, y) => { x /= s; y /= s; return rot ? { x: y - MG, y: TH - x - MG } : { x: x - MG, y: y - MG }; } }; }
  const BC = {}; function deseneazaBila(p, n, x, y, k, al) {   // imaginea stă dreaptă pe ecran și când masa e culcată
    const g = p.g, S = Math.min(72, Math.max(16, Math.round(2 * R * p.s * p.dp) + 2)), o = ORI[n] || (ORI[n] = stand(n, n * .7)), c = BC[n] || (BC[n] = document.createElement('canvas')), sk = n ? 0 : bilaR(); if (c._k !== sk || c._o !== o.join() || c.width !== S || c._r !== p.rot) { const e = p.rot ? [-o[3], -o[4], -o[5], o[0], o[1], o[2], o[6], o[7], o[8]] : o; picteaza(c, n, e, S, sk); c._k = sk; c._o = o.join(); c._r = p.rot; }
    g.save(); g.globalAlpha = al === undefined ? 1 : al; g.translate(x, y); if (p.rot) g.rotate(-PI / 2); g.fillStyle = 'rgba(50,60,80,.22)'; g.beginPath(); g.ellipse(3, 6, R * k, R * k * .95, 0, 0, 7); g.fill(); const d = (R + .8) * k; g.drawImage(c, -d, -d, 2 * d, 2 * d); g.restore();
  }

  /* obstacolele (l.ob): cubul de cretă, tacul scurt și cel mov, care se plimbă pe urma punctată */
  function obstacol(g, o) {
    const L = Math.hypot(o.dx, o.dy), r = o.r, rr = (x, y, w, h, q, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, q); g.fill(); }; g.save();
    if (o.f === 'c') {   // cretă văzută de sus: hârtie mov, cretă albastră, scobitură la mijloc
      g.translate(o.x, o.y); g.rotate(.2); rr(-19, -15, 42, 42, 13, 'rgba(50,60,80,.24)'); rr(-21, -21, 42, 42, 13, '#8672c0'); rr(-21, -22.5, 42, 41, 13, '#cbbcf2'); rr(-15, -16.5, 30, 30, 8, '#6d9bdc'); rr(-15, -17.5, 30, 29, 8, '#93bdf2'); g.fillStyle = '#6d9bdc'; g.beginPath(); g.arc(0, -3, 8.5, 0, 7); g.fill(); g.fillStyle = '#7faae8'; g.beginPath(); g.arc(0, -1.5, 7, 0, 7); g.fill(); g.restore(); return; }
    if (o.f === 'm') { const a = Math.hypot(o.ax, o.ay) || 1, x = o.ax / a, y = o.ay / a; g.lineCap = 'round'; g.beginPath(); g.moveTo(o.x0 - o.ax - x * 3, o.y0 - o.ay - y * 3); g.lineTo(o.x0 + o.ax + x * 3, o.y0 + o.ay + y * 3); g.strokeStyle = 'rgba(50,80,75,.2)'; g.lineWidth = 9; g.stroke(); g.setLineDash([.1, 11]); g.strokeStyle = '#fff'; g.lineWidth = 4.5; g.stroke(); g.setLineDash([]); }
    g.translate(o.x + 2, o.y + 5); const w = Math.atan2(o.dy, o.dx), T = 2 * (L + r); g.rotate(w); rr(-L - r, -r, T, 2 * r, r, 'rgba(50,60,80,.24)'); g.rotate(-w); g.translate(-2, -5); g.rotate(w);
    const [a, b, c] = o.f === 'm' ? ['#8672c0', '#b9a7e6', '#d9cdf6'] : ['#b98550', '#ecca9f', '#f8e2c2']; rr(-L - r, -r, T, 2 * r, r, a); rr(-L - r + 1.8, -r + 1.6, T - 3.6, 2 * r - 4, r - 2, b); rr(-L - 2, -r + 3.6, 2 * L + 4, 3.2, 1.6, c);
    for (const s of [-1, 1]) { rr(s * L - 3 - s * 3, -r + 1.6, 6, 2 * r - 4, 1, s < 0 ? '#fff' : '#f6d27a'); } g.restore();
  }
  const pana = (l, b, dx, dy, D) => { if (l.ob) for (let t = 0; t < D; t += 3) if (l.ob.some(o => { const q = M.fata(o, b.x + dx * t, b.y + dy * t); return Math.hypot(q[0] - b.x - dx * t, q[1] - b.y - dy * t) < R + o.r; })) return t; return D; };   // linia bilei lovite se oprește în obstacol
  const bile0 = n => { const l = n.b.map(b => M.bila(...b)); if (n.ob) l.ob = M.obst(n.ob); return l; };
  function mic(b, w, h, ob) { const c = document.createElement("canvas"), p = panza(c, w, h, 2); p.g.drawImage(p.f, 0, 0); p.T(p.g); if (ob) M.obst(ob).forEach(o => obstacol(p.g, o)); b.forEach(q => { ORI[q[0]] = stand(q[0]); deseneazaBila(p, q[0], q[1], q[2], w > 200 ? 1.25 : 1.9); }); return c; }

  // ---------- partida ----------
  // J: { mod, nr, l bilele, S { rand, grup, spart }, mana, faza: "ochit" / "gand" / "tac" / "mers" / "final", lov lovituri, h indicii, c albe căzute, t secunde, eu locul meu (0 / 1), sir bile la rând }
  let J = null, u = -PI / 2, put = 0, ef = { x: 0, y: 0 }, tras = null, ult = 0, rest = 0, rigla = 0, gen = 0, folosit = 0, folN = "", tRand = 0, coada = [], trimis = 0, uEl = null, pEl = 0, ceas = 0;
  const net1 = () => J && J.mod === "n", solo = () => J.mod === "l" || J.mod === "z", eTel = () => J.mod === "t" && J.S.rand === 1, alba = () => J.l[0], randEu = () => solo() || J.mod === "d" || J.S.rand === J.eu;
  const poate = () => !!J && J.faza === "ochit" && randEu() && !(net1() && (!N.st() || N.st().plecat || coada.length)) && !anyMenu();
  const nume = i => J.mod === "d" ? L.pl + " " + (i + 1) : i === J.eu ? L.you : J.mod === "t" ? L.tel : N.st() ? N.st().el : L.fr, eu = i => J.mod !== "d" && i === J.eu;
  function spune(s) { const h = $("hint"); if (h._s !== s) h.textContent = h._s = s; }
  function porneste(o) {
    bilaA(); gen++; ["winMod", "efMod", "comMod", "helpMod", "netMod", "exMod"].forEach(i => modal(i, false)); $("menu").classList.remove("on"); clearInterval(ceas); coada = []; uEl = null;
    J = Object.assign({ faza: "ochit", mana: false, lov: 0, h: 0, c: 0, t: 0, eu: 0, sir: 0, maxS: 0, cad: [], cre: [], conf: [], gresit: 0 }, o); J.l.forEach(b => { ORI[b.n] = stand(b.n, (b.n * 2.4) % 6 - 3); }); ef = { x: 0, y: 0 }; aEf(); put = 0; aPut(); u = J.S.spart || solo() ? spre() : -PI / 2;
    const k = J.mod + (J.nr || 0); if (folN !== k || J.mod === "z") { folN = k; folosit = J.h; } $("h1t").textContent = J.mod === "l" ? f(L.lev, { n: J.nr + 1 }) : J.mod === "z" ? L.day : L.name; $("juc").hidden = solo(); $("hintBtn").hidden = !solo(); $("redoBtn").hidden = J.mod !== "l"; cifre(); masoara(); tabela(); try { sessionStorage.setItem("pst_scr_bl", JSON.stringify({ m: J.mod, d: dayKey(), nr: J.nr })); } catch (e) {}
  }
  function incepe(mod, nr, nou) {
    if (mod === "z") return ziua(); if (mod === "l") { const n = PBN.c[nr]; porneste({ mod, nr, k: n.k, o: n.o, l: bile0(n), S: { rand: 0, grup: [null, null], spart: true } }); return spune(textNiv()); }
    const v = get(cP(mod, grad()), null); if (!nou && v && v.mod === mod && buna(v)) { porneste({ mod, l: v.l.map(b => Object.assign(M.bila(b[0], b[1], b[2]), { jos: !!b[3] })), S: v.S, mana: v.mana, grad: v.grad || 0, lov: v.lov || 0, t: v.t || 0 }); randul(null); return; }
    const inc = get("bl_inc", 0) === 1 ? 1 : 0, P = M.partida(pas01, inc); set("bl_inc", 1 - inc); porneste({ mod, l: P.l, S: P.S, mana: P.mana, grad: grad() }); save(); randul(null);
  }
  const cP = (m, gr) => "bl_P" + (m === "t" ? "t" + (gr || 0) : "");   // partida începută: câte una pentru fiecare treaptă a telefonului și una în doi, ca să nu se șteargă una pe alta
  { const v = get("bl_P", null); if (v && v.mod === "t") { set(cP("t", v.grad), v); del("bl_P"); } }
  const grad = () => { const v = get("bl_grad", 0); return v === 1 || v === 2 ? v : 0; };
  function buna(v) { return Array.isArray(v.l) && v.l.length === 16 && v.l[0][0] === 0 && !v.l[0][3] && v.l.every(b => Array.isArray(b) && b.slice(0, 3).every(Number.isFinite)) && v.S && (v.S.rand === 0 || v.S.rand === 1) && Array.isArray(v.S.grup); }
  function ziua() {
    const d = dayKey(), n = aZilei(d), o = get("bl_day", null); let v = get("bl_Z", null); if (v && (v.d !== d || !Array.isArray(v.l))) v = null; const b = v ? v.l : n.b, x = { mod: "z", nr: 0, d, k: n.k, l: b.map(q => Object.assign(M.bila(q[0], q[1], q[2]), { jos: !!q[3] })), S: { rand: 0, grup: [null, null], spart: true }, mana: !!(v && v.mana) };
    if (v) Object.assign(x, { lov: v.lov, h: v.h, c: v.c, t: v.t }); porneste(x); if (o && o.d === d) { Object.assign(J, { lov: o.a - o.h - o.c, h: o.h, c: o.c, t: o.t, ste: o.st, faza: "final" }); J.l.forEach(q => { if (q.n) q.jos = true; }); spune(L.done); showEnd(true, true); return; } spune(textNiv());
  }
  function save() {
    if (!J || J.faza !== "ochit" && J.faza !== "gand") return; const l = J.l.map(b => [b.n, b.x, b.y, b.jos ? 1 : 0]);
    if (J.mod === "z") { if (J.lov) set("bl_Z", { d: J.d, l, lov: J.lov, h: J.h, c: J.c, t: Math.floor(J.t), mana: !!J.mana }); } else if (J.mod === "t" || J.mod === "d") set(cP(J.mod, J.grad), { mod: J.mod, l, S: J.S, mana: J.mana, grad: J.grad, lov: J.lov, t: Math.floor(J.t) });
  }
  const mese = () => J.l.filter(b => !b.jos && b.n && b.n !== 8), socot = () => J.lov + J.h + J.c;
  const urmB = l => { const m = l.filter(b => !b.jos && b.n && b.n !== 8); return m.length ? Math.min(...m.map(b => b.n)) : 0; }, gresB = (l, buz) => { const r = l.filter(b => !b.jos && b.n && b.n !== 8).map(b => b.n).sort((a, b) => a - b); for (const n of buz) if (n && n !== 8) { if (n !== r[0]) return r[0]; r.shift(); } return 0; };   // la nivelurile „în ordine”: ce bilă urmează; care a fost sărită
  const textNiv = () => J.o ? f(L.ordS, { n: urmB(J.l), b: J.lov + J.c, c: J.k + 3 }) + (J.l.some(b => b.n === 8 && !b.jos) ? " " + L.neg : "") : f(J.mod === "z" ? L.stZ : L.st, { a: mese().length, b: J.mod === "z" ? socot() : J.lov + J.c, c: J.k + 3 }) + (J.l.some(b => b.n === 8 && !b.jos) ? " " + L.neg : "");
  const spre = () => { const o = J.o ? J.l.find(b => b.n === urmB(J.l)) : mese().sort((a, b) => Math.hypot(a.x - alba().x, a.y - alba().y) - Math.hypot(b.x - alba().x, b.y - alba().y))[0]; return o ? Math.atan2(o.y - alba().y, o.x - alba().x) : -PI / 2; };
  const permise = () => { if (J.o) { const u = urmB(J.l); return n => n === u; } if (solo()) return n => n !== 8; const g = J.S.grup[J.S.rand]; if (!g) return n => n !== 8; return M.raman(J.l, g) ? n => M.tip(n) === g : n => n === 8; };
  function tabela() {
    if (solo()) return; [0, 1].forEach(p => { const i = J.mod === "n" && J.eu === 1 ? 1 - p : p, e = $("j" + p), g = J.S.grup[i], s = e.lastChild; e.classList.toggle("on", J.S.rand === i && J.faza !== "final"); e.firstChild.textContent = nume(i) + (net1() && N.st() ? " · " + N.st().sc[p] : ""); s.textContent = ""; e.classList.toggle("fg", !g); if (!g) { s.appendChild(bilaMica(1, 40)); s.appendChild(bilaMica(9, 40)); s.appendChild(document.createTextNode("?")); s.setAttribute("aria-label", L.nog); return; } s.removeAttribute("aria-label"); e.firstChild.appendChild(document.createElement("i")).textContent = L.grp[g === "p" ? 0 : 1]; for (let n = g === "p" ? 1 : 9, k = 0; k < 7; k++, n++) { const c = bilaMica(n, 40); if (J.l.find(b => b.n === n).jos) c.className = "gol"; s.appendChild(c); } const c = bilaMica(8, 40); if (M.raman(J.l, g)) c.className = "gol"; s.appendChild(c); });
  }
  const LIB = () => J && J.mod === "l" ? 1 : 3;   // indicii gratuite: unul la fiecare nivel, trei la provocarea zilei; apoi rezerva din misiuni
  function hintsLeft() { return Math.max(0, LIB() - folosit) + PCH.bank(); }
  function cifre() { if (!J) return; const h = hintsLeft(), b = $("hintBtn"); b.lastChild.textContent = h; b.disabled = !solo() || J.faza !== "ochit" || h <= 0; $("redoBtn").disabled = !J.lov && !J.c; }
  /* începe rândul cuiva: o = ce a hotărât arbitrul după lovitura de dinainte (null la pornire) */
  function randul(o, cine) {
    const r = J.S.rand, am = eu(r), g = J.S.grup[r], n = nume(r); tabela(); let s;
    if (!J.S.spart) s = (am ? L.brk : f(L.brkN, { n })) + (randEu() ? " " + L.pull : "");
    else if (o && o.fault) s = L.f[{ alb: 0, nimic: 1, alta: 2, timp: 3 }[o.fault]] + " " + (am ? L.hand : f(L.handN, { n }));
    else if (g && !M.raman(J.l, g)) s = am ? L.blk : f(L.blkN, { n });
    else if (o && o.nou) s = eu(cine) ? f(L.gotY, { g: L.grp[o.nou === "p" ? 0 : 1] }) : f(L.gotN, { n: nume(cine), g: L.grp[o.nou === "p" ? 0 : 1] });
    else if (o && o.iar) s = am ? L.more : f(L.moreN, { n }); else s = am ? L.turn : f(L.mv, { n });
    if (o && o.optSus) s = L.negS + (o.fault ? " " + s : "");
    J.text = s; spune(s); tRand = Date.now(); J.rm = J.mod === "t" ? TEL[J.grad || 0] : 0; uEl = null; pEl = 0; if (J.S.spart && !J.mana && randEu()) { const b = permise(), a = alba(), t = J.l.filter(e => !e.jos && b(e.n)).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0]; if (t && !M.directe(J.l, b).length) u = Math.atan2(t.y - a.y, t.x - a.x); }
    if (J.mod === "t" || J.mod === "d") save(); if (eTel()) telefon(); if (net1()) urmeaza();
  }
  /* pornește tacul; s = lovitura din motor.js */
  function trage(s, p) { J.inainte = M.ale({ l: J.l, S: J.S }); J.vechi = M.copie(J.l); J.ev = []; J.iev = 0; J.cre = []; J.t0 = performance.now(); J.pf = p; J.tir = s; u = Math.atan2(s.y, s.x); J.faza = "tac"; J.mana = false; J.lov++; J.ajut = null; tras = null; put = 0; aPut(); cifre(); }
  function lovesc(p) {
    const a = alba(), s = M.tir(u, p, ef.x, ef.y);
    if (net1()) { const v = [s.x, s.y, s.v, s.sx, s.sy, a.x, a.y, 0, M.semn(J)]; if (!N.loveste(v)) return resinc(); }
    trage(s, p);
  }
  function gata() {
    const r = M.rezumat(J.ev), cine = J.S.rand, meu = solo() || eu(cine); ef = { x: 0, y: 0 }; aEf(); J.faza = "ochit"; const bune = r.buz.filter(n => n && n !== 8 && (solo() || !J.S.grup[cine] || M.tip(n) === J.S.grup[cine])).length;
    if (solo()) {
      J.sir = bune ? J.sir + bune : 0; evBile(bune); if (J.vechi.some(b => b.n === 8 && !b.jos) && J.l.find(b => b.n === 8).jos) return pierdut(L.negT, L.negP); const sar = J.o ? gresB(J.vechi, r.buz) : 0; if (sar) return pierdut(L.ordT, f(L.ordP, { n: sar })); const cazut = alba().jos; if (cazut) { J.c++; SND.rau(); }
      if (!mese().length) { if (cazut) M.albaSus(J.l); return castigat(); } if (J.mod === "l" && J.lov + J.c >= J.k + 3) return pierdut(L.outT, f(L.out3, { n: J.k })); if (cazut) { M.albaSus(J.l); J.mana = true; } u = spre(); spune((cazut ? L.scr + " " + L.hand + " " : "") + textNiv()); cifre(); save(); return;
    }
    const P = { l: J.l, S: J.S, mana: false, fin: null }, o = M.dupa(P, r, J.inainte); if (meu) { J.sir = o.fault ? 0 : bune ? J.sir + bune : 0; evBile(bune); if (o.fault) J.gresit++; } if (!o.iar && meu) J.sir = 0;
    if (P.fin !== null) return partidaGata(P.fin, cine, o); J.S = P.S; J.mana = P.mana; if (o.fault) SND.rau(); randul(o, cine);
  }
  function evBile(k) { if (k) PCH.ev({ pot: k, q: J.sir }); if (J.sir > (get("bl_row", 0) || 0)) set("bl_row", J.sir); J.maxS = Math.max(J.maxS, J.sir); }
  function numarJoc() { set("bl_games", (get("bl_games", 0) || 0) + 1); }
  function castigat() {
    numarJoc(); const rep = J.mod === "l" && get("bl_ult", -1) === J.nr, tot = socot(); J.ste = J.h || tot > J.k ? (J.h <= 1 && tot <= J.k + 1 ? 2 : 1) : 3;
    if (J.mod === "l") { const o = lv(); const nt = Object.keys(o).length; if (J.ste > (o[J.nr] || 0)) { o[J.nr] = J.ste; set("bl_lv", o); } const ac = Object.keys(o).length; J.nou = ac > nt ? Math.max(0, BILE.findIndex(b => b.g && b.g > nt && b.g <= ac)) : 0; set("bl_ult", J.nr); }
    else { del("bl_Z"); set("bl_day", { d: J.d, a: tot, t: Math.floor(J.t), h: J.h, c: J.c, st: J.ste }); set("bl_days", (get("bl_days", 0) || 0) + 1); let hh = get("hist", []); if (!Array.isArray(hh)) hh = []; if (hh.indexOf(J.d) < 0) { hh.push(J.d); set("hist", hh.sort().slice(-60)); } }
    PCH.ev({ won: 1, lvl: J.mod === "l" && !rep ? 1 : 0, h: J.h, st: rep ? 0 : J.ste, t: Math.floor(J.t) }); final(true);
  }
  function pierdut(t, p) { J.capT = t; J.capP = p; final(false); }
  function partidaGata(fin, cine, o) {
    J.S.rand = fin; J.fin = fin; const am = J.mod === "d" || fin === J.eu; if (J.mod !== "n") del(cP(J.mod, J.grad)); numarJoc(); J.capT = J.mod === "d" ? f(L.wins, { n: nume(fin) }) : am ? L.win : J.mod === "t" ? L.telW : f(L.wins, { n: nume(fin) }); J.capP = fin === cine ? L.wB : o.fault === "alb" ? L.wC : L.wE;
    if (J.mod === "t" && am) { const w = get("bl_win", [0, 0, 0]); if (Array.isArray(w)) { w[J.grad] = (w[J.grad] || 0) + 1; set("bl_win", w); } } if (J.mod !== "d" && am) PCH.ev({ won: 1, vs: J.mod === "t" ? 1 : 0, h: 0 }); final(am);
  }
  function final(ok) { J.faza = "final"; J.ok = ok; tabela(); cifre(); const g = gen; if (ok) { SND.win(); buzz([15, 50, 25]); if (!RM) { for (let i = 0; i < 46; i++) J.conf.push([W / 2, H / 2, Math.random() * 6.28, 200 + Math.random() * 600, i % 7 + 1, 5 + Math.random() * 7]); J.tc = performance.now(); } } else SND.rau(); setTimeout(() => { if (gen === g) showEnd(ok); }, ok ? 1100 : 750); }
  function poza(w) { const c = document.createElement("canvas"), p = panza(c, w, w * .55, 1), v = pz; p.g.drawImage(p.f, 0, 0); p.T(p.g); creta(p.g); (J.l.ob || []).forEach(o => obstacol(p.g, o)); J.l.forEach(b => { if (!b.jos) deseneazaBila(p, b.n, b.x, b.y, 1.15); }); pz = v; return c; }
  function showEnd(ok, vechi) {
    if (!J) return; const s = solo(), n1 = net1(); $("winT").textContent = s ? (ok ? L.done : J.capT) : J.capT; const a = $("winPic"); a.textContent = ""; const cp = poza(600); cp.removeAttribute("style"); a.appendChild(cp); $("winS").innerHTML = s && ok ? stars(J.ste) : ""; $("winS").setAttribute("aria-label", (J.ste || 0) + " " + L.stL); $("winP").textContent = s ? (ok ? (J.ste === 3 ? f(L.doneP, { n: socot() }) : f(L.out3, { n: J.k })) : J.capP) : J.capP;
    (n1 ? [[L.shots, J.lov], [nume(J.eu), N.st() ? N.st().sc[0] : 0], [nume(1 - J.eu), N.st() ? N.st().sc[1] : 0]] : [[L.shots, s ? socot() : J.lov], [s ? L.hint : L.row, s ? J.h : J.maxS], [L.time, mmss(J.t)]]).forEach((x, k) => { $("w" + (k + 1) + "L").textContent = x[0]; $("w" + (k + 1)).textContent = x[1]; });
    { const n = ok && !vechi && J.nou > 0 ? J.nou : 0, w = $("winV"); w.hidden = !n; if (n) { $("wvC").textContent = ""; $("wvC").appendChild(bilaP(n, 40)); $("wvT").textContent = f(L.newB, { v: L.bal[n] }); const b = $("wvB"); b.disabled = false; b.textContent = L.drv; b.onclick = () => { set("bl_bila", n); bilaA(); b.textContent = L.drvd; b.disabled = true; SND.tic(); }; } }
    $("winMod").classList.toggle("dF", n1); $("vbW").hidden = true; if (n1 && window.PVORBE) PVORBE.pune($("vbW"), "biliard", N.vorba);
    butonFinal(); $("retryBtn").hidden = !(J.mod === "l" && ok); $("shareBtn").style.display = ok ? "" : "none"; $("pdRes").className = ""; $("pdRes").innerHTML = ""; if (ok && J.mod === "z" && window.PDAY) PDAY.result($("pdRes"), { g: "biliard", v: "", a: socot(), b: Math.max(2, Math.floor(J.t)), d: J.d });
    modal("winMod", true); if (s && ok && !vechi) for (let i = 0; i < J.ste; i++) SND.stea(i); shareP = shareBlob = null; if (ok) try { prepShare(); } catch (e) {}
  }
  function butonFinal() {
    const b = $("againBtn"); b.disabled = false; if (net1()) { const s = N.st(); if (!s) return; b.textContent = s.cer ? L.wait : s.vrea ? L.acc : L.again; b.disabled = s.cer; b.onclick = () => { SND.tic(); N.inca(); if (net1() && J.faza === "final") butonFinal(); }; return; }
    const urm = J.mod === "l" && J.ok && J.nr < TOT - 1; b.textContent = J.mod === "z" ? L.toLv : J.mod === "l" ? (urm ? L.nx : J.ok ? L.menu : L.tryA) : L.again; b.onclick = () => J.mod === "z" ? incepe("l", urmator()) : J.mod === "l" ? (urm ? incepe("l", J.nr + 1) : J.ok ? showMenu() : incepe("l", J.nr)) : incepe(J.mod, 0, true);
  }

  // ---------- telefonul: gândește câte puțin pe cadru, apoi întoarce tacul fără grabă, îl trage înapoi și lovește ----------
  /* cât de strâmb ochește, cât de des uită de efect, câte lovituri compară, cât de des pune alba la întâmplare când o are în mână, dacă se gândește și la bila următoare.
     Măsurat cu tools/biliard/robot.js contra unui jucător obișnuit (bagă cam 4 din 10): telefonul câștigă cam 1 din 4 la Ușor, jumătate la Mediu, 3 din 4 la Greu. Până la v350 câștiga 65 / 93 / 99 din 100. */
  const GRAD = [[.08, .5, 2, .5, 0], [.042, .3, 3, .2, 1], [.024, .2, 5, 0, 1]];
  function telefon() {
    const g0 = gen, [sg, prost, cate, orb, poz] = GRAD[J.grad || 0], b = permise(), rnd = Math.random; J.faza = "gand"; const viu = () => gen === g0 && J && J.faza === "gand", start = performance.now();
    if (J.mana && J.S.spart) { let p = M.locAlb(J.l, b, rnd); if (rnd() < orb) for (let i = 0; i < 300; i++) { const x = 20 + rnd() * 460, y = 20 + rnd() * 960; if (M.liber(J.l, x, y, 0)) { p = { x, y }; break; } } Object.assign(alba(), M.bila(0, p.x, p.y)); } J.mana = false; const S = J.S, ram = M.ale({ l: J.l, S });
    const nota = (z, r) => { const o = M.arbitru(S, z, r, ram); return o.castiga === 1 ? 1000 : o.castiga === 0 ? -1000 : o.fault ? -200 : (o.iar ? 100 + poz * Math.min(40, (M.directe(z, b)[0] || { g: 0 }).g * 30) : -poz * Math.min(30, (M.directe(z, e => !b(e) && e !== 8)[0] || { g: 0 }).g * 20)); };
    const gd = S.spart ? M.gandeste(J.l, b, nota, rnd, cate) : () => ({ u: Math.atan2(262 - alba().y, W / 2 - alba().x) + (rnd() - .5) * .02, p: .95 + rnd() * .05, x: 0, y: 0 });
    (function pas() { if (!viu()) return; const t = performance.now(); let h = null; while (!h && performance.now() - t < 9) h = gd(); if (!h) return setTimeout(pas, 8); const tinta = h.u + (rnd() + rnd() + rnd() - 1.5) * sg * (S.spart ? 1 : 0), u0 = u, du = Math.atan2(Math.sin(tinta - u0), Math.cos(tinta - u0)), t1 = Math.max(performance.now(), start + 1100 + rnd() * 500), dur = 1000 + Math.abs(du) * 420, trs = 700; ef = { x: 0, y: rnd() < prost ? 0 : h.y || 0 }; aEf();
      (function intoarce() { if (!viu()) return; if (anyMenu()) return setTimeout(intoarce, 200); const z = performance.now() - t1, k = Math.max(0, Math.min(1, z / dur)), e = k * k * (3 - 2 * k), q = Math.max(0, Math.min(1, (z - dur) / trs)); u = u0 + du * e; pEl = q * q * (3 - 2 * q) * h.p; if (q < 1) return requestAnimationFrame(intoarce); u = tinta; setTimeout(() => { if (viu()) trage(M.tir(u, h.p, ef.x, ef.y), h.p); }, 320); })(); })();
  }

  // ---------- online ----------
  const S = SND; const numeMeu = () => String(get("lbName", "") || get("xo_nume", "") || "").slice(0, 14);   // numele din profil; xo_nume a rămas de când îl cerea fereastra de duel
  function startNet() { const s = N.st(), P = N.partida(); porneste({ mod: "n", l: P.l, S: P.S, mana: P.mana, eu: s.loc, lov: 0 }); if (P.fin !== null) { J.fin = P.fin; J.capT = P.fin === J.eu ? L.win : f(L.wins, { n: nume(P.fin) }); J.capP = ""; J.faza = "final"; J.ok = P.fin === J.eu; showEnd(J.ok, true); } else randul(null); ceas = setInterval(bate, 250); }
  function resinc() { if (!net1() || !N.st()) return; const P = N.partida(); J.l = P.l; J.S = P.S; J.mana = P.mana; J.faza = "ochit"; coada = []; tabela(); }
  function urmeaza() { if (!net1() || J.faza !== "ochit" || !coada.length) return; const s = coada.shift(); if (s[7]) { const c = J.S.rand; M.timp(J); SND.rau(); return randul({ fault: "timp" }, c); } Object.assign(alba(), M.bila(0, s[5], s[6])); const v = s[2]; trage(M.lovitura(s), Math.pow(Math.max(0, (v - 90) / 3410), 1 / 1.65)); }
  function bate() {   // online: 40 de secunde pentru o lovitură; dacă trec, celălalt primește alba în mână
    if (!net1() || !N.st()) return clearInterval(ceas); const st = N.st(); if (st.plecat || J.faza !== "ochit") { tRand = Date.now(); return; } const r = TIMP - Math.floor((Date.now() - tRand) / 1000), am = J.S.rand === J.eu; 
    if (am && r <= 0) { tRand = Date.now(); const s = [0, 0, 0, 0, 0, 0, 0, 1, M.semn(J)]; if (N.loveste(s)) { const c = J.S.rand; M.timp(J); SND.rau(); randul({ fault: "timp" }, c); } else resinc(); } else if (!am && r < -30) { N.iesi(); CB.gata("plecat"); }
    if (am && Date.now() - trimis > 260) { const a = alba(), o = [Math.round(u * 1e3) / 1e3, Math.round(put * 100) / 100, Math.round(a.x), Math.round(a.y)], k = o.join(); if (k !== bate.k) { bate.k = k; trimis = Date.now(); N.ocheste(o); } }
  }
  const CB = {
    start: () => { if (window.PVORBE) PVORBE.gata(); S.sosit(); startNet(); }, vorba: i => { if (window.PVORBE && N.st()) PVORBE.vine(i, N.st().el, "biliard"); }, lovitura: (s, meu) => { if (!net1() || meu) return; coada.push(s); urmeaza(); },
    ochit: o => { if (net1() && J.faza === "ochit" && J.S.rand !== J.eu && !coada.length) { uEl = o[0]; pEl = Math.max(0, Math.min(1, o[1])); if (J.mana && M.poatePune(J, o[2], o[3])) { alba().x = o[2]; alba().y = o[3]; } } },
    vrea: () => { if (net1() && J.faza === "final" && !N.st().cer) { if (J.anunt !== N.st().g) { J.anunt = N.st().g; S.sosit(); toast(f(L.wants, { n: N.st().el })); } butonFinal(); } },
    legat: (da, s) => { if (!net1()) return; if (da) { tRand = Date.now(); spune(f(L.back, { n: N.st().el })); } else if (J.faza !== "mers" && J.faza !== "tac") spune(f(L.lost, { s })); },
    gata: de => { const era = net1(); clearInterval(ceas); gen++; if (era) { J = null; showMenu(); } modal("exMod", false); net("mesaj", de === "plin" ? L.full : de === "plecat" ? L.left : L.drop); }
  };
  var ntm = 0;
  function el(t, cls, txt) { var e = document.createElement(t); if (cls) e.className = cls; if (txt) e.textContent = txt; $("nF").appendChild(e); return e; }
  function bnet(t, cls, f) { var b = el("button", "big " + (cls || ""), t); b.type = "button"; b.addEventListener("click", function () { SND.tic(); f(b); }); return b; }
  function inchide() { clearInterval(ntm); N.stopCauta(); N.iesi(); modal("netMod", false); }
  function asteapta() { var a = el("div", "astept"); [1, 11].forEach(function (n) { a.appendChild(bilaMica(n, 96)); }); }
  // prietenii (shared/friends.js) pornesc duelul prin aceeași ușă ca la jocurile cu shared/live.js
  var nv = "", prv = null;   // fereastra de duel deschisă acum; provocarea către un prieten: { h: ce scrie, w: pe cine așteptăm, x: la „Anulează” }
  window.__live = {
    host: function (c, w, h, f0) { prv = { h: h, w: w, x: f0 }; camera(c, "h"); }, join: function (c, h) { prv = { h: h }; camera(c, "g"); },
    room: function () { prv = null; camera(N.cod(), "h"); }, stop: function () { prv = null; inchide(); }, code: N.cod, open: function () { net("acasa"); },
    busy: function () { return !!N.st() || ($("netMod").classList.contains("on") && /^(leg|caut|camera)$/.test(nv)); }
  };
  function net(ce, x) {
    nv = ce; if (ce === "acasa" || ce === "mesaj" || ce === "caut") prv = null;
    clearInterval(ntm); var fe = $("nF"); fe.innerHTML = ""; modal("netMod", true);
    if (ce === "acasa") {
      if (window.PFRIENDS) el("div", "dIg").innerHTML = PFRIENDS.icon(); el("h3", "", L.nT); if (window.PFRIENDS) el("div").innerHTML = PFRIENDS.how(); el("p", "err", x || ""); 
      bnet(L.find, "", cauta); bnet(window.PFRIENDS ? PFRIENDS.label() : L.room, "", function () { if (!window.PFRIENDS) return camera(N.cod(), "h"); inchide(); PFRIENDS.duel(); }); if (window.PFRIENDS) PFRIENDS.semn();
      var r = el("div", "cu"), c = document.createElement("input"), b = document.createElement("button"), go = function () { var v = c.value.toUpperCase().replace(/[^A-Z]/g, ""); if (!N.okCod(v)) { net("acasa", L.bad); $("nC").value = v; return; } SND.tic(); camera(v, "g"); };
      c.id = "nC"; c.maxLength = 6; c.placeholder = L.cQ; c.autocomplete = "off"; c.setAttribute("autocapitalize", "characters"); c.setAttribute("aria-label", L.cQ); c.spellcheck = false; c.addEventListener("keydown", function (e) { if (e.key === "Enter") go(); }); b.type = "button"; b.className = "big neu"; b.textContent = L.enter; b.addEventListener("click", go); r.appendChild(c); r.appendChild(b);
      bnet(L.close, "ghost", inchide);
    } else if (prv && (ce === "leg" || ce === "camera")) {
      el("div").innerHTML = prv.h; asteapta(); if (prv.w) el("p", "", prv.w); bnet(L.cancel, "ghost", function () { var q = prv; prv = null; inchide(); if (q && q.x) q.x(); });
    } else if (ce === "leg") { el("h3", "", x || L.conn); asteapta(); bnet(L.cancel, "ghost", function () { inchide(); }); }
    else if (ce === "caut") { el("h3", "", L.seek); var t0 = Date.now(), p = el("p", "", L.seekP); asteapta(); var bt = null; ntm = setInterval(function () { if (Date.now() - t0 > 15e3 && !bt) { p.textContent = L.none; bt = bnet(L.bot, "", function () { inchide(); incepe("t"); }); fe.insertBefore(bt, fe.lastChild.previousSibling); } }, 500); bnet(L.cancel, "ghost", function () { N.stopCauta(); net("acasa"); }); }
    else if (ce === "camera") {
      el("h3", "", L.rT); el("p", "", L.rP); var k = el("div", "cod"); k.setAttribute("aria-label", x.split("").join(" ")); x.split("").forEach(function (q) { var e = document.createElement("b"); e.textContent = q; k.appendChild(e); });
      asteapta(); bnet(L.send, "", function () { var u = new URL("index.html?live=" + x, location.href).href.replace("index.html", ""), t = f(L.inv, { k: x }); if (navigator.share && matchMedia("(pointer: coarse)").matches) return void navigator.share({ text: t, url: u }).catch(function () {}); try { navigator.clipboard.writeText(t + "\n" + u).then(function () { toast(L.copied); }, function () { toast(L.nocopy); }); } catch (e) { toast(L.nocopy); } }); bnet(L.cancel, "ghost", function () { N.iesi(); net("acasa"); });
    } else if (ce === "mesaj") { el("h3", "", x[0]); el("p", "", x[1]); bnet(L.nB, "", function () { net("acasa"); }); bnet(L.menu, "ghost", inchide); }
  }
  function camera(c, rol, vechi, gasit) {
    net("leg", vechi ? L.resume : gasit ? L.found : ""); var g = gen;
    N.intra(c, rol, numeMeu(), CB, vechi).then(function (ok) { if (gen !== g || !$("netMod").classList.contains("on") || (J && J.mod === "n")) return; if (!ok) { if (!N.st()) net("acasa", L.off); return; } if (vechi) return; if (rol === "h" && !gasit) return net("camera", c); if (!gasit) net("leg", f(L.look, { k: c })); ntm = setTimeout(function () { if (N.st() && !(J && J.mod === "n")) { N.iesi(); net("acasa", gasit ? L.gone : f(L.nob, { k: c })); } }, 15000); });
  }
  function cauta() { net("caut"); N.cauta(numeMeu(), function (c, rol) { SND.sosit(); camera(c, rol, null, true); }, function () { net("acasa", L.off); }); }
  function invitat() { var m = /[?&]live=([A-Za-z]{4})\b/.exec(location.search); if (!m) return; var c = m[1].toUpperCase(); try { var u = new URL(location.href); u.searchParams.delete("live"); history.replaceState(null, "", u.href); } catch (e) {} var pq = location.search, pg = /[?&]host=1/.test(pq) && /[?&]fw=([^&]+)/.exec(pq);
    if (N.okCod(c) && window.PFRIENDS && (pg || /[?&]jn=/.test(pq))) { try { history.replaceState(null, "", location.pathname); } catch (e) {} setTimeout(function () { var n = ""; if (pg) { try { n = N.nume(decodeURIComponent(pg[1])); } catch (e) {} PFRIENDS_HOST(c, n); } else PFRIENDS_JOIN(c); }, 300); return; }   // provocare pornită de pe altă pagină Pastelo
    if (N.okCod(c) && !N.st()) { net("acasa"); $("nC").value = c; } }


  // ---------- indiciul ----------
  function indiciu() {
    if (!poate() || !solo() || J.ajut || hintsLeft() <= 0) return; const b = permise(), g = M.gandeste(J.l, b, (z, r) => r.buz.includes(0) || r.buz.includes(8) || J.o && gresB(J.l, r.buz) ? -100 : r.buz.length * 100 + Math.min(40, (M.directe(z, b)[0] || { g: 0 }).g * 30), Math.random); let h; while (!(h = g())); if (!(h.nota > 50)) return spune(L.nohin);
    if (folosit >= LIB()) { if (!PCH.take()) return; } else folosit++; J.h++; J.ajut = h; ef = { x: 0, y: h.y || 0 }; aEf(); SND.tic(); spune(f(L.hin, { n: Math.round(h.p * 100) })); cifre(); save();
  }

  // ---------- desenul ----------
  function masoara() { const b = $("loc"); if (!J || !b.clientWidth) return; pz = panza($("cv"), b.clientWidth, b.clientHeight, Math.min(devicePixelRatio || 1, 2.5)); }
  function tac(g, x, y, a, tr) { g.save(); g.translate(x, y); g.rotate(a); const d = -(R + 5 + tr); g.fillStyle = 'rgba(50,40,70,.16)'; g.beginPath(); g.moveTo(d, 5); g.lineTo(d - 430, 11); g.lineTo(d - 430, 22); g.lineTo(d, 10); g.fill(); const p = (c, a0, a1) => { const w = q => 3.4 + (q / 430) * 5.2; g.fillStyle = c; g.beginPath(); g.moveTo(d - a0, -w(a0)); g.lineTo(d - a1, -w(a1)); g.lineTo(d - a1, w(a1)); g.lineTo(d - a0, w(a0)); g.fill(); }; p('#ecca9f', 0, 270); p('#8fc6f0', 0, 6); p('#fff', 6, 15); p('#a08bd6', 270, 430); p('#f6d27a', 278, 284); p('#f6d27a', 290, 293); p('#8672c0', 415, 430); g.restore(); }
  /* liniile de cretă: după ce se opresc bilele stau o clipă, apoi se șterg încet; în poza de la final rămân toate */
  const STA = 400, STINGE = 1700, vad = t0 => { const k = Math.max(0, Math.min(1, (performance.now() - t0 - STA) / STINGE)); return 1 - k * k * (3 - 2 * k); };
  function cretaJoc(g) { if (J.crv) { const a = vad(J.crv.t); if (a > 0) creta(g, J.crv.l, a); else J.crv = null; } const a = J.faza === "mers" || !J.tcre ? 1 : vad(J.tcre); if (a > 0) creta(g, J.cre, a); }
  function creta(g, l, a) { l = l || J.cre; a = a == null ? 1 : a; g.lineCap = "round"; g.lineJoin = "round"; for (const c of l) { if (c.p.length < 2) continue; g.globalAlpha = (c.n ? .75 : .8) * a; g.strokeStyle = c.n ? CUL[c.n > 8 ? c.n - 8 : c.n] : "#fff"; g.lineWidth = c.n ? 4 : 3; g.beginPath(); c.p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); } g.globalAlpha = 1; }
  /* bila care tocmai a căzut: apare mare lângă buzunar, cu numărul spre tine, două secunde; cerc verde = bună, roz = alba, neagra înainte de vreme sau a celuilalt */
  const INT = {}; function intrate(g, p, t) {
    const loc = {}; for (const c of J.cad) { const d = t - c.t - 160; if (d < 0 || d > 2200) continue; const b = M.BUZ[c.p], k = loc[c.p] = (loc[c.p] || 0) + 1, mj = b[1] === H / 2, sx = b[0] < W / 2 ? 1 : -1, sy = b[1] < H / 2 ? 1 : -1, x = b[0] + sx * (mj ? 66 + 64 * (k - 1) : 60 + 64 * ((k - 1) % 3)), y = mj ? b[1] : b[1] + sy * (58 + 64 * Math.floor((k - 1) / 3)), a = Math.min(1, d / 120, (2200 - d) / 260), i = Math.min(1, d / 200), s = RM ? 1 : .7 + .3 * (1 - (1 - i) ** 3), z = c.n ? c.n : "a" + bilaR(), im = INT[z] || (INT[z] = bilaMica(c.n, 128, c.n ? 0 : bilaR()));
      g.save(); g.globalAlpha = a; g.translate(x, y); if (p.rot) g.rotate(-PI / 2); g.scale(s, s); g.fillStyle = "rgba(50,60,80,.2)"; g.beginPath(); g.arc(0, 4, 30, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(0, 0, 30, 0, 7); g.fill(); g.strokeStyle = c.r ? "#f07f95" : "#57b98a"; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 28, 0, 7); g.stroke(); g.drawImage(im, -22, -22, 44, 44); g.restore(); }
  }
  const LIN = [null, [500, 95, 48], [210, 34, 18]];   // cu telefonul: cât se vede din linie (până la bilă, după bilă, alba) la mediu și la greu; la ușor, toată
  function deseneaza(t) {
    const p = pz, g = p.g, l = J.l, a = alba(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, p.cv.width, p.cv.height); g.drawImage(p.f, 0, 0); p.T(g); cretaJoc(g); if (l.ob) for (const o of l.ob) obstacol(g, o);
    for (const c of J.cad) { const k = (t - c.t) / 260; if (k < 1) { const b = M.BUZ[c.p], e = Math.max(0, k); deseneazaBila(p, c.n, c.x + (b[0] - c.x) * e, c.y + (b[1] - c.y) * e, 1 - .45 * e, 1 - e * e); } }
    const och = J.faza === "ochit" || J.faza === "gand", al = J.faza === "gand" || net1() && !randEu(); if (och && !a.jos) {
      if (J.mana) { g.strokeStyle = "#9c86d0"; g.lineWidth = 3; g.setLineDash([8, 7]); g.lineDashOffset = RM ? 0 : -t / 60; g.beginPath(); g.arc(a.x, a.y, R + 10, 0, 7); g.stroke(); g.setLineDash([]); if (J.mana === "jos") { g.globalAlpha = .12; g.fillStyle = "#fff"; g.fillRect(0, 745, W, H - 745); g.globalAlpha = 1; } }
      const h = M.raza(l, u), lg = get("bl_lung", true) !== false, x = Math.cos(u), y = Math.sin(u), lin = J.mod === "t" && LIN[J.grad || 0], dm = Math.hypot(h.x - a.x, h.y - a.y), sc = lin && dm > lin[0], ex = sc ? a.x + x * lin[0] : h.x, ey = sc ? a.y + y * lin[0] : h.y, L1 = Math.min(lg ? 170 : 55, lin ? lin[1] : 999), L2 = Math.min(lg ? 80 : 35, lin ? lin[2] : 999);
      if (sc) { const gr = g.createLinearGradient(a.x, a.y, ex, ey); gr.addColorStop(.55, "#fff"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.strokeStyle = gr; } else g.strokeStyle = "#fff"; g.lineWidth = 3; g.lineCap = "round"; g.setLineDash([.1, 10]); g.beginPath(); g.moveTo(a.x + x * (R + 7), a.y + y * (R + 7)); g.lineTo(ex, ey); g.stroke(); g.setLineDash([]); g.strokeStyle = "#fff"; g.lineWidth = 2.5; if (!sc) { g.beginPath(); g.arc(h.x, h.y, R - 1, 0, 7); g.stroke(); }
      if (h.b && !sc) { const dx = (h.b.x - h.x) / 2 / R, dy = (h.b.y - h.y) / 2 / R, c = x * dx + y * dy, D = pana(l, h.b, dx, dy, L1 * (.25 + .75 * c)), tx = x - dx * c, ty = y - dy * c, s = Math.hypot(tx, ty), rau = !permise()(h.b.n) && J.S.spart; g.strokeStyle = rau ? "#f07f95" : "#fff"; g.lineWidth = 4; g.beginPath(); g.moveTo(h.b.x + dx * R, h.b.y + dy * R); g.lineTo(h.b.x + dx * (R + D), h.b.y + dy * (R + D)); g.stroke(); if (s > .08) { g.globalAlpha = .7; g.lineWidth = 2.5; g.beginPath(); g.moveTo(h.x + tx / s * R, h.y + ty / s * R); g.lineTo(h.x + tx / s * (R + L2 * s), h.y + ty / s * (R + L2 * s)); g.stroke(); g.globalAlpha = 1; } if (rau) { g.lineWidth = 3; g.beginPath(); g.arc(h.b.x, h.b.y, R + 5, 0, 7); g.stroke(); } }
      if (J.ajut) { g.strokeStyle = "#8672c0"; g.lineWidth = 5; g.setLineDash([12, 10]); const q = M.raza(l, J.ajut.u); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(q.x, q.y); g.stroke(); g.setLineDash([]); if (q.b) { g.beginPath(); g.moveTo(q.b.x, q.b.y); g.lineTo(q.b.x + (q.b.x - q.x) * 4, q.b.y + (q.b.y - q.y) * 4); g.stroke(); } }
    }
    if (J.o && och) { const b = l.find(q => q.n === urmB(l)); if (b) { g.strokeStyle = "#8672c0"; g.lineWidth = 4; g.beginPath(); g.arc(b.x, b.y, R + 7 + (RM ? 0 : Math.sin(t / 260) * 1.6), 0, 7); g.stroke(); } }
    if (!solo() && och && J.S.grup[J.S.rand] && (net1() ? randEu() : eu(J.S.rand) || J.mod === "d")) { const m = permise(); g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 3; for (const b of l) if (!b.jos && b.n && m(b.n)) { g.beginPath(); g.arc(b.x, b.y, R + 4, 0, 7); g.stroke(); } }   // bilele mele au un cerc alb
    for (const b of l) if (!b.jos) deseneazaBila(p, b.n, b.x, b.y, 1);
    if (och && !a.jos) tac(g, a.x, a.y, u, (al ? pEl : put) * 130); else if (J.faza === "tac") { const k = Math.min(1, (t - J.t0) / 80); tac(g, a.x, a.y, u, J.pf * 130 * (1 - k * k) - 5 * k); }
    intrate(g, p, t);
    if (J.conf.length) { const k = (t - J.tc) / 1100; if (k < 1) for (const c of J.conf) { const e = 1 - (1 - k) ** 2; g.globalAlpha = 1 - k; g.fillStyle = CUL[c[4]]; g.beginPath(); g.arc(c[0] + Math.cos(c[2]) * c[3] * e, c[1] + Math.sin(c[2]) * c[3] * e, c[5], 0, 7); g.fill(); } g.globalAlpha = 1; }
  }
  /* ceasul din căsuța celui care lovește: online, din tRand; cu telefonul merge doar cât poți ochi (stă cu o fereastră deschisă sau cu jocul în fundal) */
  let csV = "";
  function ceasul(dt) {
    let r = -1, i = 0; if (J.faza === "ochit") { if (net1()) { if (N.st() && !N.st().plecat) { r = Math.max(0, TIMP - Math.floor((Date.now() - tRand) / 1000)); i = J.S.rand === J.eu ? 0 : 1; } } else if (J.rm > 0 && randEu()) { if (!anyMenu()) J.rm -= dt; r = Math.max(0, Math.ceil(J.rm)); } }
    const v = r < 0 ? "" : i + ":" + r; if (v !== csV) { csV = v; [0, 1].forEach(k => { const e = $("j" + k).children[1], on = r >= 0 && k === i; e.hidden = !on; if (on) { e.textContent = r; e.classList.toggle("put0", r <= 10); } }); if (r > 0 && r <= 5 && (!net1() || !i)) SND.tic(); }
    if (r === 0 && !net1()) { const c = J.S.rand; J.rm = 0; tras = null; put = 0; aPut(); modal("efMod", false); M.timp(J); SND.rau(); randul({ fault: "timp" }, c); }
  }
  function cadru(t) {
    const dt = Math.min(.05, (t - ult) / 1000 || 0); ult = t; requestAnimationFrame(cadru); if (!J || !pz || $("menu").classList.contains("on")) return; if (J.faza !== "final" && !anyMenu()) J.t += dt; ceasul(dt); if (!J) return;
    if (uEl !== null && net1() && J.faza === "ochit" && !randEu()) u += Math.atan2(Math.sin(uEl - u), Math.cos(uEl - u)) * Math.min(1, dt * 7);
    if (J.faza === "tac" && t - J.t0 >= 80) { M.loveste(alba(), J.tir); SND.tac(J.pf); buzz(12); J.faza = "mers"; rest = 0; if (J.tcre && vad(J.tcre) > 0) J.crv = { l: J.cre, t: J.tcre }; J.tcre = 0; J.cre = J.l.filter(b => !b.jos).map(b => ({ n: b.n, p: [[b.x, b.y]] })); }
    if (J.faza === "mers") {
      rest += dt; const urma = n => J.cre.find(x => x.n === n); while (rest >= M.DT && !M.stau(J.l)) { rest -= M.DT; M.pas(J.l, J.ev); for (; J.iev < J.ev.length; J.iev++) { const e = J.ev[J.iev], b = J.l.find(x => x.n === (e.k === "b" ? e.a : e.n)), c = urma(b.n); if (e.k === "b") SND.bila(e.v); else { if (e.k === "m") SND.mant(e.v); else { SND.buz(J.cad.length); J.cad.push({ n: e.n, p: e.p, x: b.x, y: b.y, t, r: !e.n || !(J.o ? e.n === urmB(J.vechi.filter(q => q.n === e.n || !J.l.find(z => z.n === q.n).jos)) : permise()(e.n)) }); tabela(); } if (c) c.p.push([b.x, b.y]); } } }
      for (const b of J.l) { if (b.jos) continue; roteste(ORI[b.n], b.wx, b.wy, b.wz, dt); const c = urma(b.n); if (c) { const q = c.p[c.p.length - 1]; if (Math.hypot(q[0] - b.x, q[1] - b.y) > 9) c.p.push([b.x, b.y]); } }
      if (M.stau(J.l) && !J.cad.some(c => t - c.t < 280)) { J.cre = J.cre.filter(c => c.p.length > 2); J.tcre = performance.now(); gata(); }
    }
    SND.rost(J && J.faza === "mers" ? J.l.reduce((s, b) => s + (b.jos ? 0 : Math.hypot(b.vx, b.vy)), 0) : 0); if (!J) return; $("put").classList.toggle("inactiv", !(J.faza === "ochit" && randEu())); deseneaza(t);
  }

  // ---------- comenzile ----------
  function aPut() { $("put").style.setProperty("--p", put); $("pct").textContent = put > .03 ? Math.round(put * 100) : ""; $("put").setAttribute("aria-valuenow", Math.round(put * 100)); }
  function aEf() { ["efp", "bmp"].forEach(i => { $(i).style.setProperty("--x", ef.x); $(i).style.setProperty("--y", ef.y); }); const s = [ef.y > .2 ? L.ef[1] : ef.y < -.2 ? L.ef[2] : "", ef.x < -.2 ? L.ef[3] : ef.x > .2 ? L.ef[4] : ""].filter(Boolean).join(", ") || L.ef[0]; $("efz").textContent = s; $("bm").setAttribute("aria-valuetext", s); $("bm").setAttribute("aria-valuenow", Math.round(ef.y * 100)); }
  function comenzi() { const st = get("bl_part", 1) === 0; $("mij").classList.toggle("stg", st); [].forEach.call($("cSide").children, (b, i) => b.setAttribute("aria-pressed", (i === 0) === st)); const lg = get("bl_lung", true) !== false; $("cGhid").classList.toggle("on", lg); $("cGhid").setAttribute("aria-pressed", lg); }
  const locP = e => { const r = $("cv").getBoundingClientRect(); return pz.inv(e.clientX - r.left, e.clientY - r.top); }, prinde = (el, e) => { try { el.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); }, G = $("loc"), PU = $("put"), F = $("fin"), bm = $("bm");
  G.addEventListener("pointerdown", e => { if (!poate() || tras) return; prinde(G, e); const q = locP(e), a = alba(); tras = J.mana && Math.hypot(q.x - a.x, q.y - a.y) < 48 ? { k: "m", id: e.pointerId, dx: a.x - q.x, dy: a.y - q.y } : { k: "o", id: e.pointerId, a: Math.atan2(q.y - a.y, q.x - a.x), x: e.clientX, y: e.clientY }; });
  G.addEventListener("pointermove", e => {
    if (!tras || tras.id !== e.pointerId || !poate()) return; const q = locP(e), a = alba(); if (tras.k === "m") { const x = Math.max(R + 1, Math.min(W - R - 1, q.x + tras.dx)), y = Math.max(J.mana === "jos" ? 745 : R + 1, Math.min(H - R - 1, q.y + tras.dy)); if (M.liber(J.l, x, y, 0)) { a.x = x; a.y = y; J.ajut = null; } return; } if (tras.k !== "o") return;
    if (Math.hypot(e.clientX - tras.x, e.clientY - tras.y) > 7) tras.mut = 1; if (Math.hypot(q.x - a.x, q.y - a.y) < 26) { tras.a = null; return; } const z = Math.atan2(q.y - a.y, q.x - a.x); if (tras.a !== null) u += Math.atan2(Math.sin(z - tras.a), Math.cos(z - tras.a)); tras.a = z;
  });
  const lasa = e => { if (!tras || tras.id !== e.pointerId || tras.k === "p" || tras.k === "f") return; if (tras.k === "o" && !tras.mut && e.type === "pointerup" && poate()) { const q = locP(e), a = alba(); if (Math.hypot(q.x - a.x, q.y - a.y) > 26) u = Math.atan2(q.y - a.y, q.x - a.x); } tras = null; if (J && J.mod !== "n") save(); }; G.addEventListener("pointerup", lasa); G.addEventListener("pointercancel", lasa);
  PU.addEventListener("pointerdown", e => { if (!poate() || tras) return; prinde(PU, e); tras = { k: "p", id: e.pointerId, y: e.clientY }; }); PU.addEventListener("pointermove", e => { if (!tras || tras.k !== "p" || tras.id !== e.pointerId) return; put = Math.max(0, Math.min(1, (e.clientY - tras.y) / Math.min(300, PU.clientHeight * .62))); aPut(); });
  const slob = e => { if (!tras || tras.k !== "p" || tras.id !== e.pointerId) return; const p = put; tras = null; put = 0; aPut(); if (e.type === "pointerup" && p > .04 && poate()) lovesc(p); }; PU.addEventListener("pointerup", slob); PU.addEventListener("pointercancel", slob);
  F.addEventListener("pointerdown", e => { if (!poate() || tras) return; prinde(F, e); tras = { k: "f", id: e.pointerId, x: e.clientX }; }); F.addEventListener("pointermove", e => { if (!tras || tras.k !== "f" || tras.id !== e.pointerId) return; const d = e.clientX - tras.x; tras.x = e.clientX; u += d * .0011; rigla = (rigla + d) % 10; F.style.setProperty("--d", rigla); }); ["pointerup", "pointercancel"].forEach(n => F.addEventListener(n, e => { if (tras && tras.k === "f" && tras.id === e.pointerId) tras = null; }));
  addEventListener("keydown", e => {
    if (!poate() || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key; if (k === "ArrowLeft" || k === "ArrowRight") u += (k === "ArrowLeft" ? -1 : 1) * (e.shiftKey ? .003 : .02); else if (k === "ArrowDown" || k === "ArrowUp") { put = Math.max(0, Math.min(1, put + (k === "ArrowDown" ? .04 : -.04))); aPut(); } else if ((k === " " || k === "Enter") && put > .04 && (e.target === document.body || e.target === PU || e.target === F)) lovesc(put); else if (k === "h" || k === "H") indiciu(); else return; e.preventDefault();
  });
  let bt = false; const pef = e => { const r = bm.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / (r.width * .32), y = -(e.clientY - r.top - r.height / 2) / (r.height * .32); const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; } if (d < .12) x = y = 0; ef = { x, y }; aEf(); }; bm.addEventListener("pointerdown", e => { prinde(bm, e); bt = true; pef(e); }); bm.addEventListener("pointermove", e => { if (bt) pef(e); }); ["pointerup", "pointercancel"].forEach(n => bm.addEventListener(n, () => { bt = false; }));
  bm.addEventListener("keydown", e => { const d = { ArrowLeft: [-.2, 0], ArrowRight: [.2, 0], ArrowUp: [0, .2], ArrowDown: [0, -.2] }[e.key]; if (!d) return; e.preventDefault(); let x = ef.x + d[0], y = ef.y + d[1]; const q = Math.hypot(x, y); if (q > 1) { x /= q; y /= q; } ef = { x, y }; aEf(); });
  addEventListener("pagehide", save); document.addEventListener("visibilitychange", () => { if (document.hidden) save(); });

  // ---------- trimiterea rezultatului ----------
  let shareP = null, shareBlob = null; const here = () => new URL("./", location.href).href.replace(/index\.html$/, "");
  function prepShare() {
    if (!window.PSHARE || !J) return null; const im = poza(1100), zi = J.mod === "z", nr = J.nr, tot = socot(), s = solo(); shareP = PSHARE.card({ sub: L.name + " · " + (zi ? L.day : s ? f(L.lev, { n: nr + 1 }) : J.capT), bodyH: 640, draw: (g, x, y, W0) => { const w = Math.min(W0 - 20, 940), h = w * im.height / im.width; g.drawImage(im, x + (W0 - w) / 2, y + (640 - h) / 2, w, h); }, big: s ? String(tot) : "8", unit: s ? L.shots : "", q: L.q, link: here() }); shareP.then(b => { if (shareP) shareBlob = b; }, () => { shareP = null; }); return shareP;
  }
  $("shareBtn").onclick = () => { const x = (J.mod === "z" ? f(L.inD, { n: socot() }) : J.mod === "l" ? f(L.inL, { n: J.nr + 1 }) : L.inP) + "\n" + here(); if (window.PSHARE) PSHARE.send({ blob: shareBlob || shareP || prepShare(), text: x, name: "pastelo-biliard.png" }); else if (navigator.clipboard) navigator.clipboard.writeText(x).then(() => toast(L.copied)); };

  // ---------- texte și ferestre ----------
  [["h1t", "name"], ["mTitle", "name"], ["mSub", "sub"], ["shareBtn", "share"], ["helpT", "helpT"], ["helpOk", "ok"], ["comT", "ctl"], ["comOk", "ok"], ["cZt", "day"], ["cZp", "dayP"], ["cNt", "nT"], ["cNp", "nP"], ["cNgo", "nB"], ["cTnou", "redo"], ["cTt", "tT"], ["cTp", "tP"], ["cDt", "dT"], ["cDp", "dP"], ["cFt", "lvT"], ["cFp", "lvP"], ["cGhT", "lung"], ["cBt", "balT"], ["cBp", "balP"], ["efT", "efT"], ["efP", "efP"], ["efO", "ok"], ["efM", "mid"]].forEach(x => { $(x[0]).textContent = L[x[1]]; }); ["exT", "exP", "exN", "exY"].forEach((i, k) => { $(i).textContent = L.ex[k]; });
  [["mSet", "set"], ["setBtn", "set"], ["mBack", "all"], ["home", "menu"], ["helpBtn", "helpT"], ["homeBtn2", "menu"], ["retryBtn", "again"], ["hintBtn", "hint"], ["redoBtn", "redo"], ["efx", "efT"]].forEach(x => { $(x[0]).setAttribute("aria-label", L[x[1]]); $(x[0]).title = L[x[1]]; }); [["put", "pw"], ["fin", "fine"], ["bm", "efT"], ["cv", "name"], ["cGhid", "lung"]].forEach(x => $(x[0]).setAttribute("aria-label", L[x[1]]));
  $("hintBtn").innerHTML = ic(IC.bec) + "<b></b>"; $("redoBtn").innerHTML = $("retryBtn").innerHTML = ic(IC.redo);
  L.side.forEach((x, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = x; b.onclick = () => { set("bl_part", i); SND.tic(); comenzi(); }; $("cSide").appendChild(b); }); $("cGhid").onclick = () => { set("bl_lung", get("bl_lung", true) === false); SND.tic(); comenzi(); };
  L.lv.forEach((x, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = x; b.onclick = () => { set("bl_grad", i); SND.tic(); telP(); }; $("lvls").appendChild(b); });
  const openHelp = () => modal("helpMod", true); $("helpBtn").onclick = $("mHelp").onclick = openHelp; $("hintBtn").onclick = indiciu; $("redoBtn").onclick = () => { if (J && J.mod === "l") incepe("l", J.nr); }; $("retryBtn").onclick = () => incepe("l", J.nr); $("winPic").onclick = () => modal("winMod", false); $("cv").addEventListener("click", () => { if (J && J.faza === "final" && (J.capT !== undefined || J.ste !== undefined)) modal("winMod", true); });
  $("efx").onclick = () => { if (poate()) modal("efMod", true); }; $("efM").onclick = () => { ef = { x: 0, y: 0 }; aEf(); }; $("efO").onclick = () => modal("efMod", false); $("exN").onclick = () => modal("exMod", false); $("exY").onclick = () => { modal("exMod", false); N.iesi(); clearInterval(ceas); gen++; J = null; showMenu(); };
  ["efMod", "comMod", "helpMod", "exMod"].forEach(i => $(i).addEventListener("click", e => { if (e.target === $(i) || e.target.hasAttribute("data-close")) modal(i, false); }));
  function anyMenu() { return !!document.querySelector(".psMod.on, .mod.on, .plMod.on, #menu.on, .pdMod, .pchM.on, body.adOn, .accM.on"); }
  function acasa() { if (net1() && N.st()) return modal("exMod", true); showMenu(); }
  if (window.PSHOP) {
    PSHOP.init({ getLang: () => window.PL ? PL.base : "ro", setLang: v => { if (window.PL && PL.set) PL.set(v); else { set("lang", v); location.reload(); } }, toast, audio: true, onAudio: k => { if (k === "mus") SND.music(); else SND.levels(); }, onChange: () => { setTimeout(() => { masoara(); mini(); }, 60); }, dots: ["setBtn", "mSet"], home: "../index.html", onMenu: acasa, inGame: () => !$("menu").classList.contains("on"), onRestart: () => { if (J.mod === "l") incepe("l", J.nr); else incepe(J.mod, 0, true); }, canRestart: () => !!J && J.faza !== "final" && J.mod !== "z" && J.mod !== "n" && (!solo() || J.faza === "ochit" && J.lov > 0) });
    $("setBtn").onclick = $("mSet").onclick = () => PSHOP.openSettings();
    PSHOP.sunet({ k: "bl_bile", v: "bl_bileVol", nume: L.sun, schimba: SND.levels, proba: SND.proba });
    const vr = $("psVib") && $("psVib").closest(".row"); if (vr) { const er = document.createElement("div"); er.className = "row pkRow"; er.innerHTML = '<span></span><button type="button" class="pkCt"></button>'; er.firstChild.textContent = L.ctl; er.lastChild.setAttribute("aria-label", L.ctl + ": " + L.pw + " / " + L.fine); er.lastChild.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.500" y="3.500" width="5" height="17" rx="2.500"/><path d="M6 7v6"/><rect x="11.500" y="14.500" width="9" height="6" rx="2.200"/><path d="M14.300 14.500v2.600M17.700 14.500v2.600"/><circle cx="16" cy="7.500" r="3.200"/></svg>'; vr.insertAdjacentElement("beforebegin", er); er.lastChild.onclick = () => modal("comMod", true); }
  }

  // ---------- meniul ----------
  function mini() {
    const c = $("mini"); if (!$("menu").classList.contains("on")) return; const p = panza(c, Math.min(300, c.parentNode.clientWidth - 116), 124, 2), g = p.g; c.style.width = p.cv.width / 2 + "px"; c.style.height = p.cv.height / 2 + "px"; g.drawImage(p.f, 0, 0); p.T(g); g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 5; g.setLineDash([.1, 13]); g.lineCap = "round"; g.beginPath(); g.moveTo(330, 690); g.lineTo(263, 497); g.stroke(); g.setLineDash([]);
    const fata = p.rot ? [0, 1, 0, 1, 0, 0, 0, 0, -1] : [-1, 0, 0, 0, 1, 0, 0, 0, -1]; [[0, 330, 690], [1, 160, 560], [9, 120, 330], [3, 330, 300], [8, 250, 470], [12, 390, 480], [6, 230, 170], [2, 90, 780], [13, 400, 850]].forEach(([n, x, y]) => { const v = p.rot ? [0, 1, 0, -1, 0, 0, 0, 0, 1] : stand(n); ORI[n] = n % 2 || !n ? v : p.rot ? [0, 1, 0, 1, 0, 0, 0, 0, -1] : fata; deseneazaBila(p, n, x, y, 1.45); }); tac(g, 330, 690, Math.atan2(-193, -67), 16);
  }
  function pereche(id, a, b) { const e = $(id); e.textContent = ""; e.classList.add("per"); [a, b].forEach(n => { const c = document.createElement("canvas"); picteaza(c, n[0], n[1] ? [-1, 0, 0, 0, 1, 0, 0, 0, -1] : stand(n[0]), 76); c.style.width = c.style.height = "38px"; e.appendChild(c); }); }
  function telP() { [].forEach.call($("lvls").children, (b, i) => { b.classList.toggle("on", i === grad()); b.setAttribute("aria-pressed", i === grad()); }); const vt = get(cP("t", grad()), null), v = get("bl_P", null), w = get("bl_win", [0, 0, 0]), a = vt && buna(vt) && vt.lov, b = v && v.mod === "d" && buna(v) && v.lov; $("cTnou").hidden = !a; $("cTgo").dataset.cont = a ? 1 : ""; $("cTgo").textContent = a ? L.cont : L.play; $("cDgo").textContent = b ? L.cont : L.play; const s = Array.isArray(w) ? w[grad()] || 0 : 0; $("cTl").innerHTML = ""; if (s) { $("cTl").textContent = L.win + " × " + s; } }
  const LAC = '<svg viewBox="0 0 24 24" class="lac"><rect x="5" y="11" width="14" height="10" rx="3.5"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/></svg>';
  let cap = 0; const CAP = 10;
  const bilaP = (i, z) => { const c = document.createElement("canvas"); picteaza(c, 0, stand(0), z * 2, i); c.style.width = c.style.height = z + "px"; return c; };
  function bile() { const g = $("garG"); bilaA(); g.textContent = ""; $("thB").textContent = ""; $("thB").appendChild(bilaP(bA, 38)); BILE.forEach((v, i) => { const b = document.createElement("button"), am = amB(i), t = document.createElement("b"), m = document.createElement("small"); b.type = "button"; b.className = am ? "" : "inc"; b.setAttribute("aria-pressed", i === bA); t.textContent = L.bal[i]; m.textContent = am ? (i === bA ? L.drvd : "") : v.p ? L.nPl : f(L.nG, { a: treci(), b: v.g }); b.append(bilaP(i, 46), t, m); b.onclick = () => { if (amB(i)) { set("bl_bila", i); SND.tic(); bile(); mini(); } else if (v.p && window.PSHOP && PSHOP.openPlus) PSHOP.openPlus(); else toast(m.textContent); }; g.appendChild(b); }); }
  function niveluri(tine) { const o = lv(), g = $("gril"), um = urmator(); let s = 0; if (!tine) cap = Math.floor(um / CAP); for (const k in o) s += o[k] || 0; $("capT").textContent = (cap * CAP + 1) + "–" + (cap * CAP + CAP) + (PBN.c[cap * CAP].o ? " · " + L.ordC : PBN.c[cap * CAP].ob ? " · " + L.obC : ""); $("capI").disabled = !cap; $("capU").disabled = (cap + 1) * CAP >= TOT; g.textContent = ""; for (let i = cap * CAP; i < cap * CAP + CAP; i++) { const b = document.createElement("button"), k = o[i] || 0; b.type = "button"; b.disabled = !deschis(i); b.innerHTML = "<b>" + (i + 1) + "</b><span>" + (b.disabled ? LAC : stars(k)) + "</span>"; b.setAttribute("aria-label", f(L.lev, { n: i + 1 }) + ", " + k + " " + L.stL); if (i === um) b.className = "urm"; b.onclick = () => incepe("l", i); g.appendChild(b); } $("cFl").textContent = f(L.stN, { n: s, m: TOT * 3 }); $("cFgo").textContent = f(L.lev, { n: um + 1 }); $("thF").textContent = ""; $("thF").appendChild(mic(PBN.c[um].b, 44, 88, PBN.c[um].ob)); }
  function showMenu() {
    save(); gen++; clearInterval(ceas); J = null; SND.rost(0); try { sessionStorage.removeItem("pst_scr_bl"); } catch (e) {} ["winMod", "efMod", "comMod"].forEach(i => modal(i, false)); const d = dayKey(); let o = get("bl_day", null), v = get("bl_Z", null); if (o && o.d !== d) o = null; if (v && v.d !== d) v = null; $("cZl").innerHTML = o ? stars(o.st) + "<span></span>" : ""; if (o) $("cZl").lastChild.textContent = L.shots + ": " + o.a; $("cZgo").textContent = o ? L.see : v ? L.cont : L.play;
    $("thZ").textContent = ""; $("thZ").appendChild(mic(aZilei(d).b, 44, 88)); niveluri(); bile(); telP(); pereche("thN", [1, 1], [10, 1]); pereche("thT", [3, 1], [8, 1]); pereche("thD", [2, 0], [12, 0]); $("mHelp").textContent = "? " + L.helpT; PCH.paint(); $("menu").classList.add("on"); $("menu").scrollTop = 0; mini();
  }
  document.addEventListener("DOMContentLoaded", () => { if (window.PDAY) PDAY.pill($("cZgo"), () => PDAY.open({ g: "biliard", v: "" })); });
  PCH.init({ g: "biliard", after: $("cZ"), won: () => { if (J) cifre(); }, go: m => { if (m.k === "day") return incepe("z"); if (m.k === "blw") return incepe("t"); incepe("l", urmator()); } });
  $("capI").onclick = () => { cap--; SND.tic(); niveluri(true); }; $("capU").onclick = () => { cap++; SND.tic(); niveluri(true); };
  $("cZgo").onclick = () => incepe("z"); $("cNgo").onclick = () => { SND.tic(); net("acasa"); }; $("cTgo").onclick = () => incepe("t"); $("cTnou").onclick = () => incepe("t", 0, true); $("cDgo").onclick = () => incepe("d"); $("cFgo").onclick = () => incepe("l", urmator()); $("home").onclick = e => { e.preventDefault(); acasa(); }; $("homeBtn2").onclick = () => { if (net1() && N.st()) { N.iesi(); } showMenu(); };
  addEventListener("resize", () => { masoara(); mini(); }); if (window.ResizeObserver) new ResizeObserver(() => { if (J) { const b = $("loc"), k = b.clientWidth + "x" + b.clientHeight; if (k !== masoara.k) { masoara.k = k; masoara(); } } }).observe($("loc"));
  function hai() {
    comenzi(); [["1", 3], ["2", 11], ["3", 1], ["4", 0], ["5", 0], ["6", 8], ["7", 4]].forEach((x, i) => { const li = document.createElement("li"), c = document.createElement("canvas"); picteaza(c, x[1], i % 2 ? [-1, 0, 0, 0, 1, 0, 0, 0, -1] : stand(x[1]), 80); c.style.width = c.style.height = "40px"; li.innerHTML = "<span aria-hidden='true'></span><div></div>"; li.firstChild.appendChild(c); li.lastChild.textContent = L.h[i]; $("helpL").appendChild(li); });
    const qm = (location.search.match(/[?&]m=(day|free)\b/) || [])[1], inv = /[?&]live=/.test(location.search), ve = N.vechi(); let scr = null; try { scr = JSON.parse(sessionStorage.getItem("pst_scr_bl") || "null"); } catch (e) {}
    showMenu0(ve || inv ? null : qm, scr, ve || inv); requestAnimationFrame(cadru); if (ve) camera(ve.c, ve.rol, ve); else invitat(); if (!ve && !inv && !get("bl_help", false)) { set("bl_help", true); setTimeout(openHelp, 400); }
  }
  function showMenu0(qm, scr, online) { if (!online && qm) return incepe(qm === "day" ? "z" : "l", urmator()); if (!online && scr && scr.d === dayKey() && /^[zltd]$/.test(scr.m)) return incepe(scr.m, Math.min(TOT - 1, scr.nr | 0)); showMenu(); }
  const fo = document.fonts && document.fonts.load ? Promise.race([document.fonts.load("900 40px Nunito", "8"), new Promise(o => setTimeout(o, 1200))]) : Promise.resolve(); fo.then(hai, hai);   // numerele de pe bile se desenează cu fontul nostru
  if (/[?&]test\b/.test(location.search)) window.__bl = { J: () => J, incepe, lovesc: (a, p) => { u = a; lovesc(p); }, aZilei, M, poza, L };
})();
