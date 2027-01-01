/* Pastelo – Fotbal (nasturi pe stofă). Regulile, mersul și gândirea telefonului: motor.js; loviturile: niveluri.js (tools/fotbal/gen.js); desenele: desen.js; duelul live: net.js; textele: texte.js.
   Feluri (J.mod): "z" provocarea zilei (trei lovituri), "l" lovituri (niveluri), "t" meci cu telefonul, "d" doi pe același telefon, "n" online. Echipa 0 atacă în sus; J.lc = echipa mea (1 doar la oaspetele de online, care vede terenul întors).
   Chei: pst_fo_Z (provocarea începută), pst_fo_day { d, a mutări (cu câte una pentru fiecare indiciu), t secunde, h, st }, fo_days, fo_games, fo_lv { nr: stele }, fo_P meciul început, fo_grad 0–2, fo_win [victorii pe grade], fo_ace lovituri dintr-o mutare,
   fo_gol goluri date, fo_nas false = fără sunetele nasturilor, fo_nasVol 0–1, fo_help, fo_ter terenul meciurilor (1 cu obstacole, 0 liber), fo_ec echipa aleasă (0–4), pst_bk_fotbal. */
(function () {
  "use strict";
  if (!window.PFM || PFM.API !== 2 || !window.PFTX || !window.PFN || !window.PFD || !window.PFNET) {   // pagină și fișiere din versiuni diferite: luăm totul din nou
    try { var nrx = +sessionStorage.getItem("pst_mix") || 0; if (nrx < 3) { sessionStorage.setItem("pst_mix", nrx + 1); fetch("../version.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) { return Promise.all(["motor.js", "niveluri.js", "texte.js", "desen.js", "net.js", "joc.js", "stil.css"].map(function (f) { return fetch(f + "?v=" + j.v, { cache: "reload" }); })).then(function () { var u = new URL(location.href); u.searchParams.set("v", j.v); location.replace(u.href); }); }); } } catch (e) {}
    return;
  }
  try { sessionStorage.removeItem("pst_mix"); } catch (e) {}
  const $ = id => document.getElementById(id), M = PFM, N = PFNET, D = PFD, PI = Math.PI, TAU = PI * 2, TIMP = 30, MAXL = 8;
  function get(k, d) { try { const v = localStorage.getItem("pst_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem("pst_" + k, JSON.stringify(v)); } catch (e) {} }
  function del(k) { try { localStorage.removeItem("pst_" + k); } catch (e) {} }
  const th = get("uitheme", "auto"); if (th !== "auto") document.documentElement.setAttribute("data-theme", th);
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches || get("lite", false) === true;
  const L = PFTX[(window.PL && PL.code) || "ro"] || PFTX.en; window.PFL = L; document.title = L.title;
  const f = (s, o) => s.replace(/\{(\w)\}/g, (m, k) => k in o ? o[k] : m), mmss = s => { s = Math.floor(s); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  function dayKey() { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function buzz(p) { if (navigator.vibrate && get("vib", true) !== false) try { navigator.vibrate(p); } catch (e) {} }
  function toast(s) { const t = $("toast"); t.textContent = s; t.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove("on"), 2200); }
  const ic = d => '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + d + "</svg>";
  const IC = { bec: '<path d="M9 17.5h6M10.3 20.5h3.4M12 3.5a5.8 5.8 0 0 0-3.6 10.4c.7.6 1 1.2 1 2h5.2c0-.8.3-1.4 1-2A5.8 5.8 0 0 0 12 3.5z"/>', redo: '<path d="M5 12a7 7 0 1 0 2.2-5.1M7 3v4.4h4.4"/>' };
  const star = (on, i) => '<svg class="st5' + (on ? "" : " nu") + '" style="--i:' + i + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l2.4 5 5.4.7-4 3.8 1 5.400L12 16.300l-4.8 2.6 1-5.4-4-3.8 5.4-.7z"/></svg>', stars = n => star(n > 0, 0) + star(n > 1, 1) + star(n > 2, 2);
  const modal = (id, on) => $(id).classList.toggle("on", on);

  // ---------- nivelurile și provocarea zilei ----------
  const TOT = PFN.c.length, CAP = 10, lv = () => { const o = get("fo_lv", {}); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; }, deschis = i => i % CAP === 0 || !!lv()[i] || !!lv()[i - 1];
  function urmator() { const o = lv(); for (let i = 0; i < TOT; i++) if (!o[i] && deschis(i)) return i; for (let i = 0; i < TOT; i++) if ((o[i] || 0) < 3) return i; return 0; }
  /* trei lovituri pe zi: luni ușoare, duminica grele. După ce se termină lista, încă o dată în oglindă. Depinde numai de dată: nu schimba PFN.z și nici rândul de mai jos decât de la o zi viitoare. */
  const oglinda = n => { const o = p => p && [M.W - p[0], p[1]], l = a => a && a.map(o); return { ...n, g: o(n.g), t: l(n.t), c: l(n.c), a: l(n.a), p: o(n.p), o: n.o && n.o.map(b => b[0] === "m" ? [b[0], M.W - b[1], b[2], -b[3], b[4], -b[5], b[6], b[7], b[8]] : [b[0], M.W - b[1], b[2], -b[3], b[4]]), s: n.s.map(q => [q[0], PI - q[1], q[2]]) }; };
  function aleZilei(k) { const p = k.split("-"), z = Math.round(Date.UTC(+p[0], p[1] - 1, +p[2]) / 864e5) - 20815, v = PFN.z.length / 3, w = ((z % 7) + 7) % 7, g = [[0, 0, 1], [0, 0, 1], [0, 1, 1], [0, 1, 1], [0, 1, 2], [1, 1, 2], [1, 2, 2]][w], og = Math.floor(z / v) % 2 !== 0; return g.map((b, i) => { const n = i === 1 && z >= 6 && PFN.zo ? PFN.zo[(z * 5 % PFN.zo.length + PFN.zo.length) % PFN.zo.length] : PFN.z[b * v + (((z * [5, 11, 17][i] + [0, 13, 29][i]) % v) + v) % v]; return og ? oglinda(n) : n; }); }   // din 3 ianuarie 2027 (z = 6), a doua lovitură e cu obstacole
    // 20815 = o zi de luni

  // ---------- sunet: făcut aici; muzica e cea comună (shared/calm.js) ----------
  const SND = (function () {
    let ac = null, sfxG, musG, bilG, calm = null, aer = null;
    const vol = k => { const v = get(k, 1); return typeof v === "number" ? Math.max(0, Math.min(1, v)) : 1; }, ok = k => get(k, true) !== false;
    function ctx() { if (ac) return ac; const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); const c = ac.createDynamicsCompressor(); c.connect(ac.destination); sfxG = ac.createGain(); sfxG.connect(c); musG = ac.createGain(); musG.gain.value = 0; musG.connect(c); if (window.PCALM) calm = PCALM.create(ac, musG); bilG = ac.createGain(); bilG.connect(c); aer = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = aer.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; levels(); return ac; }
    function levels() { if (!ac) return; sfxG.gain.setTargetAtTime(ok("sfx") ? .5 * vol("sfxVol") : 0, ac.currentTime, .02); musG.gain.setTargetAtTime(ok("mus") ? .9 * vol("musVol") : 0, ac.currentTime, .3); bilG.gain.setTargetAtTime(ok("fo_nas") ? .8 * vol("fo_nasVol") : 0, ac.currentTime, .02); }
    /* mingea: tot ce ține de ea trece prin bilG, cu butonul și tăria ei (fo_nas, fo_nasVol), separat de sunetele jocului și de muzică */
    const bOk = () => ok("fo_nas") && vol("fo_nasVol") > 0 && !!ctx(), viu = () => { if (ac.state === "suspended") ac.resume(); return ac.currentTime; };
    function zg(la, len, f1, f2, q, g, tip) { if (!bOk()) return; const t = viu() + la, b = ac.createBufferSource(), l = ac.createBiquadFilter(), a = ac.createGain(); b.buffer = aer; l.type = tip || "bandpass"; l.Q.value = q; l.frequency.setValueAtTime(f1, t); l.frequency.exponentialRampToValueAtTime(f2, t + len); a.gain.setValueAtTime(.001, t); a.gain.exponentialRampToValueAtTime(g, t + Math.min(.02, len / 4)); a.gain.exponentialRampToValueAtTime(.001, t + len); b.connect(l); l.connect(a); a.connect(bilG); b.start(t, Math.random() * .4, len + .05); }
    function ton(f, la, g, len, f2, tip) { if (!bOk()) return; const t = viu() + la, o = ac.createOscillator(), a = ac.createGain(); o.type = tip || "sine"; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + len); a.gain.setValueAtTime(.001, t); a.gain.exponentialRampToValueAtTime(g, t + .004); a.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(a); a.connect(bilG); o.start(t); o.stop(t + len + .02); }
    function tone(m, la, g, len, tip) { if (!ok("sfx") || vol("sfxVol") === 0 || !ctx()) return; if (ac.state === "suspended") ac.resume(); const t = ac.currentTime + la, o = ac.createOscillator(), a = ac.createGain(); o.type = tip || "sine"; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12); a.gain.setValueAtTime(.001, t); a.gain.exponentialRampToValueAtTime(g, t + .01); a.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(a); a.connect(sfxG); o.start(t); o.stop(t + len + .03); }
    return {
      n: v => { ton(1500 + Math.random() * 300, 0, .05 + v * .2, .05, 900, "triangle"); ton(620, 0, .04 + v * .16, .07, 420); }, g: v => { ton(230, 0, .08 + v * .4, .12, 120); zg(0, .07, 700, 300, .8, .05 + v * .3, "lowpass"); }, e: v => { ton(190, 0, .12 + v * .3, .22, 520); ton(380, .03, .05 + v * .12, .2, 760, "triangle"); }, w: v => { ton(150, 0, .05 + v * .25, .1, 90); zg(0, .06, 420, 200, .8, .05 + v * .22, "lowpass"); },
      pleaca: p => { ton(300 + p * 160, 0, .16, .09, 700 + p * 300, "triangle"); zg(0, .09, 1800, 900, .8, .12); }, buzunar: () => { zg(0, .3, 900, 300, .7, .3); }, bravo: () => [0, 4, 7, 12, 16].forEach((m, i) => tone(72 + m, .1 + i * .085, .13, .5, "triangle")),
      rau: () => { tone(58, 0, .2, .22, "triangle"); tone(54, .13, .2, .3, "triangle"); }, tic: () => tone(78, 0, .06, .08), sosit: () => { tone(74, 0, .16, .25); tone(81, .12, .16, .4); }, win: () => [62, 66, 69, 74, 78, 81].forEach((m, i) => tone(m, i * .11, .17, .9)), stea: i => tone(78 + i * 3, .15 + i * .13, .13, .5),
      proba: () => { ton(1600, 0, .25, .05, 900, "triangle"); ton(230, .1, .4, .12, 120); }, levels, music: () => { if (ok("mus") && vol("musVol") > 0 && !document.hidden) { if (!ctx()) return; if (ac.state === "suspended") ac.resume(); if (calm) calm.start(); } else if (calm) calm.stop(); levels(); },
      wake: () => { if (ac && ac.state === "suspended" && !document.hidden) ac.resume(); }, hide: () => { if (!ac) return; if (document.hidden) { if (calm) calm.stop(); ac.suspend(); } else { ac.resume(); SND.music(); } }
    };
  })();
  function firstGesture() { SND.music(); removeEventListener("pointerdown", firstGesture); removeEventListener("keydown", firstGesture); }
  addEventListener("pastelo-audio", () => { if (get("mus", true) !== false) SND.music(); }); addEventListener("pointerdown", firstGesture); addEventListener("keydown", firstGesture); addEventListener("pointerup", () => SND.wake()); document.addEventListener("visibilitychange", () => SND.hide());


  // ---------- partida ----------
  /* terenul meciurilor: cu obstacole (așa e la început) sau liber; online îl alege cine face camera */
  const teren = () => get("fo_ter", 1) === 0 ? 0 : 1; window.PFTER = teren;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), echipaA = () => { const v = get("fo_ec", 0); return Number.isInteger(v) && v >= 0 && v < 5 ? v : 0; }, alta = e => [1, 3, 3, 4, 0][e]; window.PFSK = echipaA;
  /* J: { mod, nr nivelul, T loviturile, i a câta, L corpurile (0 = ghemul), sc [goluri], rand echipa la mutare, n mutări în meci, lov mutări la lovitura asta, tot înainte de ea, h indicii, t secunde, lc echipa mea, E [culorile],
     faza: "joc" / "merge" / "gand" (telefonul) / "gol" / "asez" / "final", sel nasturele ales, coada mutările de la online încă nearătate, dupa cum trebuie să stea nasturii după cea de acum } */
  let J = null, pz = null, tras = null, ult = 0, rest = 0, gen = 0, folosit = 0, folN = "", tRand = 0, trimis = 0, uEl = null, ceas = 0, tStr = 0, tab = null;
  const net1 = () => J && J.mod === "n", solo = () => J.mod === "l" || J.mod === "z", doi = () => J.mod === "d" || J.mod === "t";
  const eRandul = () => J.mod === "n" ? J.rand === J.lc : J.mod === "t" ? J.rand === 0 : true, aCui = () => solo() ? 0 : J.rand;
  const poate = () => !!J && J.faza === "joc" && eRandul() && !anyMenu() && !(net1() && (J.coada.length || !N.st() || N.st().plecat));
  const nume = e => J.mod === "d" ? L.bal[J.ec[e]] : e === J.lc ? L.you : J.mod === "t" ? L.tel : N.st() ? N.st().el : L.fr;
  function spune(s) { const h = $("hint"); if (h._s !== s) h.textContent = h._s = s; }
  const text = (e, s) => { if (e._s !== s) e.textContent = e._s = s; }, striga = s => { const e = $("strig"); e.textContent = s; e.classList.add("on"); clearTimeout(tStr); tStr = setTimeout(() => e.classList.remove("on"), 1050); };
  const grad = () => { const v = get("fo_grad", 0); return v === 1 || v === 2 ? v : 0; }, bunP = v => !!v && Array.isArray(v.L) && v.L.length >= 9 && v.L.length < 16 && v.L.every((b, i) => Array.isArray(b) && (i < 9 ? /^[npg]$/ : /^[abem]$/).test(b[0]) && (!/[bem]/.test(b[0]) || b.length > 5 && b.slice(2).every(Number.isFinite)) && Number.isFinite(b[2]) && Number.isFinite(b[3])) && Array.isArray(v.sc) && v.sc.length === 2 && v.sc.every(x => x >= 0 && x < 3) && (v.rand === 0 || v.rand === 1) && Number.isInteger(v.n);
  function porneste(o) {
    gen++; ["winMod", "helpMod", "netMod", "exMod"].forEach(i => modal(i, false)); $("menu").classList.remove("on"); clearInterval(ceas); $("ceas").hidden = true; $("strig").classList.remove("on"); tras = null; uEl = null;
    const e = echipaA(); J = Object.assign({ nr: 0, i: 0, sc: [0, 0], rand: 0, n: 0, lov: 0, tot: 0, h: 0, t: 0, grad: 0, lc: 0, ec: [e, alta(e)], coada: [], faza: "joc", sel: 1, urma: [], part: [], umf: [0, 0], fete: null, ga: 0 }, o); J.E = J.ec.map(i => D.ECHIPE[i]);
    const k = J.mod + J.nr; if (folN !== k || J.mod === "z") { folN = k; folosit = J.h; } $("juc").hidden = solo(); $("hintBtn").hidden = !solo(); $("redoBtn").hidden = J.mod !== "l"; try { sessionStorage.setItem("pst_scr_fo", JSON.stringify({ m: J.mod, d: dayKey(), nr: J.nr })); } catch (x) {}
  }
  function incepe(mod, nr, nou) {
    if (mod === "z") return ziua(); if (mod === "l") { porneste({ mod, nr, T: [PFN.c[nr]] }); return lovitura(0); }
    const v = get(cP(mod, grad()), null); if (!nou && v && v.mod === mod && bunP(v)) { porneste({ mod, L: v.L.map(b => M.corp(...b)), sc: v.sc.slice(), rand: v.rand, n: v.n, grad: v.grad || 0, t: v.t || 0, ter: v.ter ? 1 : 0, b0: v.b0 | 0 }); if (mod === "d" && Array.isArray(v.ec)) { J.ec = v.ec; J.E = J.ec.map(i => D.ECHIPE[i] || D.ECHIPE[0]); } } else { const ter = teren(), b0 = Math.floor(Math.random() * M.TER.length); porneste({ mod, ter, b0, L: M.start(M.asezare(ter, b0)), grad: grad() }); } titlu(); masoara(); randul();
  }
  function lovitura(i, v) { J.i = i; J.L = v ? v.map(b => M.corp(...b)) : M.masa(J.T[i]); J.lov0 = J.lov; J.faza = "joc"; J.fete = null; J.urma = []; J.ajut = null; if (!v) J.lov = 0; titlu(); masoara(); randul(); }
  const titlu = () => text($("h1t"), J.mod === "l" ? f(L.lev, { n: J.nr + 1 }) : J.mod === "z" ? f(L.hol, { a: J.i + 1, b: J.T.length }) : J.n >= M.LIM ? L.aur : L.name);
  function ziua() {
    const d = dayKey(), o = get("fo_day", null), T = aleZilei(d); let v = get("fo_Z", null); if (v && (v.d !== d || !(v.i >= 0 && v.i < 3) || ![v.l, v.tot, v.h, v.t].every(Number.isFinite))) v = null;
    if (o && o.d === d) { porneste({ mod: "z", T, d, i: 2, h: o.h, t: o.t, L: M.masa(T[2]), tot: o.a - o.h, ste: o.st, faza: "final", ok: true }); titlu(); masoara(); cifre(); spune(L.perf); return showEnd(true, true); }
    porneste({ mod: "z", T, d, tot: v ? v.tot : 0, h: v ? v.h : 0, t: v ? v.t : 0 }); J.lov = v ? v.l : 0; lovitura(v ? v.i : 0, v && v.l && Array.isArray(v.L) && v.L.length === M.masa(T[v.i]).length ? v.L : null); if (v) { J.lov = v.l; randul(); }
  }
  const corpuri = () => J.L.map(b => M.scurt(b));
  const cP = (m, gr) => "fo_P" + (m === "t" ? "t" + (gr || 0) : "");   // partida începută: câte una pentru fiecare treaptă a telefonului și una în doi, ca să nu se șteargă una pe alta
  { const v = get("fo_P", null); if (v && v.mod === "t") { set(cP("t", v.grad), v); del("fo_P"); } }
  function save() { if (!J || (J.faza !== "joc" && J.faza !== "gand")) return; if (J.mod === "z") { if (J.lov || J.i || J.h) set("fo_Z", { d: J.d, i: J.i, l: J.lov, tot: J.tot, h: J.h, t: Math.floor(J.t), L: corpuri() }); } else if (doi() && J.n) set(cP(J.mod, J.grad), { mod: J.mod, L: corpuri(), sc: J.sc, rand: J.rand, n: J.n, grad: J.grad, ec: J.ec, t: Math.floor(J.t), ter: J.ter || 0, b0: J.b0 || 0 }); }
  const socot = () => J.tot + J.lov + J.h, par = () => J.mod === "l" ? J.T[0].k : J.T.reduce((s, n) => s + n.k, 0);
  function tabela() { if (solo()) return; [0, 1].forEach(i => { const e = J.lc ? 1 - i : i, z = $("j" + i), s = z.lastChild; z.classList.toggle("on", J.faza !== "final" && J.rand === e); text(z.firstChild, nume(e) + (net1() && N.st() ? " · " + N.st().sc[i] : "")); if (!s.firstChild || s._k !== J.sc[e] + "," + J.ec[e]) { s._k = J.sc[e] + "," + J.ec[e]; s.textContent = ""; s.setAttribute("aria-label", J.sc[e]); for (let k = 0; k < M.GOLURI; k++) { const c = nasturel(J.ec[e], 17, k < J.sc[e]); s.appendChild(c); } } }); }
  const LIB = () => J && J.mod === "l" ? 1 : 3;   // indicii gratuite: unul la fiecare nivel, trei la provocarea zilei; apoi rezerva din misiuni
  function hintsLeft() { return Math.max(0, LIB() - folosit) + PCH.bank(); }
  function cifre() { if (!J) return; const h = hintsLeft(), b = $("hintBtn"); text(b.lastChild, "" + h); b.disabled = !solo() || J.faza !== "joc" || h <= 0; $("redoBtn").disabled = !J.lov; }
  function alege() { const e = aCui(), g = J.L[0]; let b = -1, d = 1e9; J.L.forEach((n, i) => { if (n.e !== e) return; const x = Math.hypot(n.x - g.x, n.y - g.y) + (n.f === "p" ? 160 : 0) + ((e ? n.y > g.y : n.y < g.y) ? 90 : 0); if (x < d) { d = x; b = i; } }); J.sel = b; }
  function randul() {
    titlu(); alege(); tabela(); cifre(); if (!solo() && J.n >= M.LIM && J.sc[0] === J.sc[1] && !J.aur) { J.aur = 1; striga(L.aur); }
    const l = J.lov; J.text = J.mod === "l" ? (l ? f(L.ram, { n: J.T[0].k + 2 - l }) : J.nr === 0 ? L.first : f(L.st, { a: 0, b: J.T[0].k })) : J.mod === "z" ? (socot() ? f(L.stZ, { a: socot() }) : L.first) : J.n >= M.LIM ? L.aurP : J.mod === "d" ? f(L.mv, { n: nume(J.rand) }) : eRandul() ? (J.n < 2 ? L.first : L.turn) : J.mod === "t" ? L.think : f(L.mv, { n: nume(J.rand) }); spune(J.text); save(); if (J.mod === "t" && J.rand === 1) telefon();
  }
  function pleaca(t, p) { J.faza = "merge"; J.ajut = null; J.fete = null; rest = 0; M.loveste(J.L, t); J.n++; J.lov++; SND.pleaca(p); buzz(10); tabela(); cifre(); }
  function loveste(i, u, p) { const t = M.tir(i, u, p); tras = null; if (net1()) { N.loveste([t.i, t.x, t.y, t.v]); return; } pleaca(t, p); }
  function apoi(ms, fn) { const g = gen; setTimeout(() => { if (gen === g && J) fn(); }, ms); }
  /* totul s-a oprit, fără gol */
  function stat() {
    J.faza = "joc"; if (net1()) { if (J.dupa) J.L = J.dupa; J.dupa = null; return urmNet(); }
    if (J.mod === "l") { if (J.lov >= J.T[0].k + 2) { J.faza = "gol"; return apoi(350, () => gresit(L.failP)); } return randul(); }
    if (J.mod === "z") { if (J.lov >= MAXL) { toast(L.many); return maiDeparte(); } return randul(); }
    if (J.n >= M.LIM && J.sc[0] !== J.sc[1]) { del(cP(J.mod, J.grad)); return partidaGata(J.sc[0] > J.sc[1] ? 0 : 1); } J.rand = 1 - J.rand; randul();
  }
  function maiDeparte() { J.faza = "gol"; if (J.i < 2) { J.tot += J.lov; J.lov = 0; set("fo_Z", { d: J.d, i: J.i + 1, l: 0, tot: J.tot, h: J.h, t: Math.floor(J.t) }); return apoi(900, () => lovitura(J.i + 1)); } apoi(500, castigat); }
  function golul(e, t) {
    const eu = e === J.lc; J.faza = "gol"; J.tg = t; J.umf[e] = 1; J.fete = e === 0 ? [2, 3] : [3, 2]; SND.buzunar(); if (eu || J.mod === "d") SND.bravo(); else SND.rau(); buzz(eu ? [15, 40, 20] : 25); const y = e === 0 ? 6 : M.H - 6;
    if (!RM) for (let k = 0; k < 26; k++) { const u = (e === 0 ? 1 : -1) * (.25 + Math.random() * 2.6), v = 130 + Math.random() * 330; J.part.push({ x: 250 + (Math.random() - .5) * 120, y, vx: Math.cos(u) * v, vy: Math.sin(u) * v, a: Math.random() * 6, w: (Math.random() - .5) * 9, r: 5 + Math.random() * 6, e: D.ECHIPE[k % 5], t0: t, t1: t + 900 + Math.random() * 700 }); }
    if (solo()) { if (!eu) { striga(L.auto); if (J.mod === "l") return apoi(1200, () => gresit(L.auto)); return apoi(1200, () => { if (J.lov >= MAXL) { toast(L.many); return maiDeparte(); } const l = J.lov; lovitura(J.i); J.lov = l; randul(); }); } set("fo_gol", (get("fo_gol", 0) || 0) + 1); const una = J.lov === 1; if (una) set("fo_ace", (get("fo_ace", 0) || 0) + 1); striga(una ? L.ace : L.gol); PCH.ev({ hol: 1, ace: una ? 1 : 0 }); return apoi(1150, J.mod === "z" ? maiDeparte : castigat); }
    striga(L.gol); J.sc[e]++; tabela(); if (eu && J.mod !== "d") { set("fo_gol", (get("fo_gol", 0) || 0) + 1); PCH.ev({ hol: 1, ace: 0 }); }
    apoi(1450, () => { if (net1() ? !J.coada.length && N.partida().fin !== null : Math.max(...J.sc) >= M.GOLURI || J.n >= M.LIM) { if (net1()) return finNet(); del(cP(J.mod, J.grad)); return partidaGata(J.sc[0] > J.sc[1] ? 0 : 1); } J.rand = 1 - e; J.fete = null; J.urma = []; J.L.forEach(b => { b.vx = b.vy = 0; }); const nou = net1() && J.dupa ? M.copie(J.dupa) : M.start(M.asezare(J.ter, J.b0 + J.sc[0] + J.sc[1])); J.L = nou.map((b, i) => i < 9 ? J.L[i] : b); J.asez = { t: performance.now(), a: M.copie(J.L), b: nou }; J.faza = "asez"; });
  }
  function numarJoc() { set("fo_games", (get("fo_games", 0) || 0) + 1); }
  function gresit(x) { J.capT = L.fail; J.motiv = x; final(false, 1); }
  function castigat() {
    numarJoc(); const rep = J.mod === "l" && get("fo_ult", -1) === J.nr, p = par(), tot = socot(); J.ste = tot <= p ? 3 : tot <= p + (J.mod === "l" ? 1 : 2) ? 2 : 1; if (J.mod === "l" && J.h && J.ste === 3) J.ste = 2;
    if (J.mod === "l") { const o = lv(); if (J.ste > (o[J.nr] || 0)) { o[J.nr] = J.ste; set("fo_lv", o); } set("fo_ult", J.nr); }
    else { del("fo_Z"); set("fo_day", { d: J.d, a: tot, t: Math.floor(J.t), h: J.h, st: J.ste }); set("fo_days", (get("fo_days", 0) || 0) + 1); let hh = get("hist", []); if (!Array.isArray(hh)) hh = []; if (hh.indexOf(J.d) < 0) { hh.push(J.d); set("hist", hh.sort().slice(-60)); } }
    PCH.ev({ won: 1, lvl: J.mod === "l" && !rep ? 1 : 0, h: J.h, st: rep ? 0 : J.ste, t: Math.floor(J.t) }); final(true, 1);
  }
  function partidaGata(e) { numarJoc(); const am = J.mod !== "d" && e === J.lc; J.fin = e; J.capT = J.mod === "d" ? f(L.wins, { n: nume(e) }) : am ? L.win : J.mod === "t" ? L.telW : f(L.wins, { n: nume(e) }); if (J.mod === "t" && am) { const w = get("fo_win", [0, 0, 0]); if (Array.isArray(w)) { w[J.grad] = (w[J.grad] || 0) + 1; set("fo_win", w); } } if (am) PCH.ev({ won: 1, vs: J.mod === "t" ? 1 : 0, h: 0 }); final(J.mod === "d" || am); }
  function final(ok, iute) { J.faza = "final"; J.ok = ok; clearInterval(ceas); $("ceas").hidden = true; tabela(); cifre(); if (ok) SND.win(); else SND.rau(); apoi(iute ? 60 : 350, () => showEnd(ok)); }
  /* poza de la final: terenul așa cum a rămas */
  function poza(z) { const c = document.createElement("canvas"), v = pz, w = D.VW * z, h = D.VH * z; c.width = w; c.height = h; const g = c.getContext("2d"); g.fillStyle = "#e9f6ef"; g.fillRect(0, 0, w, h); const b = document.createElement("canvas"); b.width = w; b.height = h; const q = b.getContext("2d"); q.scale(z, z); q.translate(-D.VX, -D.VY); D.teren(q, false); pz = { g, rot: false, s: z, dp: 1, f: b, T: g => { g.setTransform(z, 0, 0, z, 0, 0); if (J.lc) { g.translate(D.VW, D.VH); g.rotate(PI); } g.translate(-D.VX, -D.VY); } }; const p = J.part, u = J.umf; J.part = []; J.umf = [0, 0]; deseneaza(performance.now(), true); J.part = p; J.umf = u; pz = v; return c; }
  function statistici(l) { l.forEach((x, k) => { $("w" + (k + 1) + "L").textContent = x[0]; $("w" + (k + 1)).textContent = x[1]; }); }
  function showEnd(ok, vechi) {
    if (!J) return; const s = solo(), n1 = net1(), l = J.mod === "l", tot = s ? socot() : 0; $("winT").textContent = s && ok ? (l && tot === 1 ? L.ace : J.ste === 3 ? L.perf : L.inH) : J.capT; const a = $("winPic"); a.textContent = ""; a.appendChild(poza(.8)); $("winS").innerHTML = s && ok ? stars(J.ste) : ""; $("winS").setAttribute("aria-label", (J.ste || 0) + " " + L.stL); $("winP").textContent = s ? (ok ? (J.ste === 3 ? "" : f(L.st, { a: tot, b: par() })) : J.motiv || "") : "";
    const mi = J.lc, sc = J.sc[mi] + " – " + J.sc[1 - mi]; statistici(s ? [[L.shots, tot], [L.hint, J.h], [L.time, mmss(J.t)]] : [[L.sc, sc], n1 && N.st() ? [L.nT, N.st().sc.slice(0, 2).join(" – ")] : [L.shots, J.n], [L.time, mmss(J.t)]]);
    $("winV").hidden = true; $("winMod").classList.toggle("dF", n1); $("vbW").hidden = true; if (n1 && window.PVORBE) PVORBE.pune($("vbW"), "fotbal", N.vorba);
    butonFinal(); $("retryBtn").hidden = !l || !ok; $("shareBtn").style.display = ok ? "" : "none"; $("pdRes").className = ""; $("pdRes").innerHTML = ""; if (ok && J.mod === "z" && window.PDAY) PDAY.result($("pdRes"), { g: "fotbal", v: "", a: tot, b: Math.max(2, Math.floor(J.t)), d: J.d });
    modal("winMod", true); if (s && ok && !vechi) for (let i = 0; i < J.ste; i++) SND.stea(i); shareP = shareBlob = null; if (ok) try { prepShare(); } catch (e) {}
  }
  function butonFinal() {
    const b = $("againBtn"); b.disabled = false; if (net1()) { const s = N.st(); if (!s) return; b.textContent = s.cer ? L.wait : s.vrea ? L.acc : L.again; b.disabled = s.cer; b.onclick = () => { SND.tic(); N.inca(); if (net1() && J.faza === "final") butonFinal(); }; return; }
    if (J.mod === "l" && !J.ok) { b.textContent = L.fail; b.onclick = redo; return; }
    const urm = J.mod === "l" && J.nr < TOT - 1; b.textContent = J.mod === "z" ? L.toLv : J.mod === "l" ? (urm ? L.nxH : L.menu) : L.again; b.onclick = () => J.mod === "z" ? incepe("l", urmator()) : J.mod === "l" ? (urm ? incepe("l", J.nr + 1) : showMenu()) : incepe(J.mod, 0, true);
  }

  // ---------- telefonul: încearcă în gând, câte puțin pe cadru ----------
  function telefon() { J.faza = "gand"; const g0 = gen, t0 = performance.now(), g = M.gandeste(J.L, 1, J.grad || 0); (function pas() { if (gen !== g0 || !J || J.faza !== "gand") return; const z = performance.now(); let r; do { r = g.next(); } while (!r.done && performance.now() - z < 7); if (!r.done) return setTimeout(pas, 4); J.sel = r.value[0]; const mai = () => { if (gen !== g0 || !J || J.faza !== "gand") return; if (anyMenu()) return setTimeout(mai, 200); loveste(...r.value); }; setTimeout(mai, Math.max(0, 650 - (performance.now() - t0))); })(); }

  // ---------- online: pe rând; mutările vin prin net.js și se arată una câte una ----------
  const S = SND, numeMeu = () => String(get("lbName", "") || get("xo_nume", "") || "").slice(0, 14);   // numele din profil; xo_nume a rămas de când îl cerea fereastra de duel
  function startNet() { const P = N.partida(), s = N.st(), a = echipaA(), b = s.b === a ? alta(a) : s.b; porneste({ mod: "n", L: P.L, sc: P.sc, rand: P.rand, n: P.nr, lc: s.loc, ec: s.loc ? [b, a] : [a, b] }); titlu(); masoara(); if (P.fin !== null) return finNet(); urmNet(); }
  function urmNet() {
    if (!net1() || !N.st()) return; clearInterval(ceas); $("ceas").hidden = true; uEl = null;
    if (J.coada.length) { const [s, d] = J.coada.shift(); tras = null; if (s[0] < 0) { J.n++; J.L = d; J.rand = 1 - J.rand; striga(L.late); return urmNet(); } J.sel = s[0]; J.dupa = d; J.rand = J.L[s[0]].e; tabela(); return pleaca({ i: s[0], x: s[1], y: s[2], v: s[3] }, cl((s[3] - 150) / 1000, 0, 1)); }
    const P = N.partida(); J.rand = P.rand; J.n = P.nr; J.sc = P.sc; if (P.fin !== null) return finNet(); J.faza = "joc"; randul(); tRand = Date.now(); bate(); ceas = setInterval(bate, 250);
  }
  function finNet() { if (net1() && J.faza !== "final") partidaGata(N.partida().fin); }
  function bate() {   // 30 de secunde pentru o mutare
    if (!net1() || !N.st()) return clearInterval(ceas); if (N.st().plecat) { tRand += 250; return; } const r = Math.max(0, TIMP - Math.floor((Date.now() - tRand) / 1000)), z = $("ceas"); z.hidden = false; text(z, "" + r); z.classList.toggle("putin", r <= 5); if (r <= 0 && J.rand === J.lc && J.faza === "joc") { tras = null; N.loveste([-1, 0, 0, 0]); }
    if (J.rand === J.lc && J.faza === "joc" && Date.now() - trimis > 260) { const o = tras && tras.p ? [J.sel, Math.round(tras.u * 1e3) / 1e3, Math.round(tras.p * 100) / 100, J.n % 90] : [0, 0, 0, J.n % 90], k = o.join(); if (k !== bate.k) { bate.k = k; trimis = Date.now(); N.ocheste(o); } }
  }
  const CB = {
    start: () => { if (window.PVORBE) PVORBE.gata(); S.sosit(); startNet(); }, vorba: i => { if (window.PVORBE && N.st()) PVORBE.vine(i, N.st().el, "fotbal"); }, lovitura: (s, d) => { if (!net1()) return; J.coada.push([s, d]); if (J.faza === "joc") urmNet(); },
    ochit: o => { if (net1() && J.rand !== J.lc && J.faza === "joc" && o[3] === J.n % 90) { const b = J.L[o[0]]; uEl = b && b.e === J.rand && o[2] > 0 ? [o[0], o[1], cl(o[2], 0, 1)] : null; } },
    vrea: () => { if (net1() && J.faza === "final" && !N.st().cer) { if (J.anunt !== N.st().g) { J.anunt = N.st().g; S.sosit(); toast(f(L.wants, { n: N.st().el })); } butonFinal(); } },
    legat: (da, s) => { if (!net1()) return; if (da) spune(f(L.back, { n: N.st().el })); else { tras = null; if (J.faza !== "merge") spune(f(L.lost, { s })); } },
    gata: de => { const era = net1(); clearInterval(ceas); gen++; if (era) { J = null; showMenu(); } modal("exMod", false); net("mesaj", de === "plin" ? L.full : de === "plecat" ? L.left : L.drop); }
  };
  var ntm = 0;
  function el(t, cls, txt) { var e = document.createElement(t); if (cls) e.className = cls; if (txt) e.textContent = txt; $("nF").appendChild(e); return e; }
  function bnet(t, cls, f) { var b = el("button", "big " + (cls || ""), t); b.type = "button"; b.addEventListener("click", function () { SND.tic(); f(b); }); return b; }
  function inchide() { clearInterval(ntm); N.stopCauta(); N.iesi(); modal("netMod", false); }
  function asteapta() { var a = el("div", "astept"); [echipaA(), alta(echipaA())].forEach(function (n) { a.appendChild(nasturel(n, 56)); }); }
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



  // ---------- trimiterea rezultatului ----------
  let shareP = null, shareBlob = null; const here = () => new URL("./", location.href).href.replace(/index\.html$/, "");
  function prepShare() { if (!window.PSHARE || !J) return null; const im = poza(1), s = solo(), tot = s ? socot() : 0; shareP = PSHARE.card({ sub: L.name + " · " + (J.mod === "z" ? L.day : J.mod === "l" ? f(L.lev, { n: J.nr + 1 }) : J.capT), bodyH: 640, draw: (g, x, y, W0) => { const h = 636, w = h * im.width / im.height; g.save(); g.beginPath(); g.roundRect(x + (W0 - w) / 2, y, w, h, 34); g.clip(); g.drawImage(im, x + (W0 - w) / 2, y, w, h); g.restore(); }, big: s ? String(tot) : "", unit: s ? L.shots : "", q: L.q, link: here() }); shareP.then(b => { if (shareP) shareBlob = b; }, () => { shareP = null; }); return shareP; }
  $("shareBtn").onclick = () => { const x = (J.mod === "z" ? f(L.inD, { n: socot() }) : J.mod === "l" ? f(L.inL, { n: J.nr + 1 }) : L.inP) + "\n" + here(); if (window.PSHARE) PSHARE.send({ blob: shareBlob || shareP || prepShare(), text: x, name: "pastelo-fotbal.png" }); else if (navigator.clipboard) navigator.clipboard.writeText(x).then(() => toast(L.copied)); };

  // ---------- texte și ferestre ----------
  [["h1t", "name"], ["mTitle", "name"], ["mSub", "sub"], ["shareBtn", "share"], ["helpT", "helpT"], ["helpOk", "ok"], ["cZt", "day"], ["cZp", "dayP"], ["cNt", "nT"], ["cNp", "nP"], ["cNgo", "nB"], ["cTnou", "redo"], ["cTt", "tT"], ["cTp", "tP"], ["cDt", "dT"], ["cDp", "dP"], ["cFt", "lvT"], ["cFp", "lvP"], ["cBt", "balT"], ["cBp", "balP"], ["cGt", "terT"]].forEach(x => { $(x[0]).textContent = L[x[1]]; }); ["exT", "exP", "exN", "exY"].forEach((i, k) => { $(i).textContent = L.ex[k]; });
  [["mSet", "set"], ["setBtn", "set"], ["mBack", "all"], ["home", "menu"], ["helpBtn", "helpT"], ["homeBtn2", "menu"], ["retryBtn", "again"], ["hintBtn", "hint"], ["redoBtn", "redo"]].forEach(x => { $(x[0]).setAttribute("aria-label", L[x[1]]); $(x[0]).title = L[x[1]]; }); $("cv").setAttribute("aria-label", L.name);
  $("hintBtn").innerHTML = ic(IC.bec) + "<b></b>"; $("redoBtn").innerHTML = $("retryBtn").innerHTML = ic(IC.redo);
  L.lv.forEach((x, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = x; b.onclick = () => { set("fo_grad", i); SND.tic(); telP(); }; $("lvls").appendChild(b); });
  L.ter.forEach((x, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = x; b.onclick = () => { set("fo_ter", 1 - i); SND.tic(); terP(); telP(); }; $("tere").appendChild(b); });
  function terP() { [].forEach.call($("tere").children, (b, i) => { const o = teren() === 1 - i; b.classList.toggle("on", o); b.setAttribute("aria-pressed", o); }); }
  const openHelp = () => modal("helpMod", true), redo = () => { if (J && J.mod === "l") incepe("l", J.nr); }; $("helpBtn").onclick = $("mHelp").onclick = openHelp; $("hintBtn").onclick = indiciu; $("redoBtn").onclick = $("retryBtn").onclick = redo; $("winPic").onclick = () => { if (J && J.faza === "final") modal("winMod", false); }; $("cv").addEventListener("click", () => { if (J && J.faza === "final" && (J.ste !== undefined || J.capT !== undefined) && J.vaz) modal("winMod", true); if (J && J.faza === "final") J.vaz = 1; });
  $("exN").onclick = () => modal("exMod", false); $("exY").onclick = () => { modal("exMod", false); N.iesi(); clearInterval(ceas); gen++; J = null; showMenu(); }; ["helpMod", "exMod"].forEach(i => $(i).addEventListener("click", e => { if (e.target === $(i) || e.target.hasAttribute("data-close")) modal(i, false); }));
  function anyMenu() { return !!document.querySelector(".psMod.on, .mod.on, .plMod.on, #menu.on, .pdMod, .pchM.on, body.adOn, .accM.on"); }
  function acasa() { if (net1() && N.st()) return modal("exMod", true); showMenu(); }
  if (window.PSHOP) {
    PSHOP.init({ getLang: () => window.PL ? PL.base : "ro", setLang: v => { if (window.PL && PL.set) PL.set(v); else { set("lang", v); location.reload(); } }, toast, audio: true, onAudio: k => { if (k === "mus") SND.music(); else SND.levels(); }, onChange: () => { setTimeout(() => { masoara(); mini(); }, 60); }, dots: ["setBtn", "mSet"], home: "../index.html", onMenu: acasa, inGame: () => !$("menu").classList.contains("on"), onRestart: () => J.mod === "t" || J.mod === "d" ? incepe(J.mod, 0, true) : redo(), canRestart: () => !!J && (J.mod === "t" || J.mod === "d") && J.faza !== "final" || !!J && J.mod === "l" && J.faza === "joc" && J.lov > 0 });
    $("setBtn").onclick = $("mSet").onclick = () => PSHOP.openSettings(); PSHOP.sunet({ k: "fo_nas", v: "fo_nasVol", nume: L.sun, schimba: SND.levels, proba: SND.proba });
  }


  // ---------- indiciul: calea știută de la început; după ce s-a mutat ceva, telefonul caută una ----------
  function indiciu() {
    if (!poate() || !solo() || J.ajut || hintsLeft() <= 0) return; let h = null; if (!J.lov || J.lov0 === J.lov && !J.lov) h = J.T[J.i].s[0]; else { const g = M.gandeste(J.L, 0, 2); let r; while (!(r = g.next()).done); h = r.value; }
    if (folosit >= LIB()) { if (!PCH.take()) return; } else folosit++; J.h++; J.ajut = h; J.sel = h[0]; SND.tic(); spune(L.hin); save(); cifre();
  }

  // ---------- ecranul ----------
  const noapte = () => { const t = document.documentElement.getAttribute("data-theme"); return t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches; };
  function raza(b, dx, dy, max) {   // primul lucru atins pe direcția asta
    let x = b.x, y = b.y; for (let k = 0; k < max; k += 4) { x += dx * 4; y += dy * 4; for (const o of J.L) { if (o === b) continue; if (M.bat(o)) { let q = ((x - o.x) * o.dx + (y - o.y) * o.dy) / (o.dx * o.dx + o.dy * o.dy); q = cl(q, -1, 1); if (Math.hypot(x - o.x - o.dx * q, y - o.y - o.dy * q) < o.r + b.r) return { x, y }; continue; } const ex = o.x - x, ey = o.y - y, R = o.r + b.r; if (ex * ex + ey * ey < R * R) return { x, y, o }; }
      if (x < b.r || x > M.W - b.r || y < b.r || y > M.H - b.r) return { x, y }; const cx = x < M.CR ? M.CR : x > M.W - M.CR ? M.W - M.CR : 0, cy = y < M.CR ? M.CR : y > M.H - M.CR ? M.H - M.CR : 0; if (cx && cy && Math.hypot(x - cx, y - cy) > M.CR - b.r) return { x, y }; } return { x, y };
  }
  function fir(g, i, u, p, al) {
    const b = J.L[i]; if (!b) return; const dx = Math.cos(u), dy = Math.sin(u), r = raza(b, dx, dy, 90 + p * 430), cul = J.E[Math.max(0, b.e)]; g.save(); g.globalAlpha = al; g.lineCap = "round"; g.beginPath(); g.moveTo(b.x + dx * (b.r + 5), b.y + dy * (b.r + 5)); g.lineTo(r.x, r.y); g.setLineDash([12, 10]); g.lineWidth = 7; g.strokeStyle = "rgba(60,45,80,.28)"; g.stroke(); g.lineWidth = 4.5; g.strokeStyle = "#fff"; g.stroke(); g.setLineDash([]); g.lineWidth = 3; D.cerc(g, r.x, r.y, b.r - 1.5); g.stroke();
    if (r.o && r.o.f === "g") { const ax = r.o.x - r.x, ay = r.o.y - r.y, m = Math.hypot(ax, ay) || 1; g.beginPath(); g.moveTo(r.o.x + ax / m * 20, r.o.y + ay / m * 20); g.lineTo(r.o.x + ax / m * 78, r.o.y + ay / m * 78); g.setLineDash([3, 10]); g.lineWidth = 6; g.strokeStyle = "#ffd15c"; g.stroke(); g.setLineDash([]); }
    const lg = 16 + p * 62; g.beginPath(); g.moveTo(b.x - dx * b.r, b.y - dy * b.r); g.lineTo(b.x - dx * (b.r + lg), b.y - dy * (b.r + lg)); g.lineWidth = 9 + p * 5; g.strokeStyle = cul.f; g.stroke(); g.lineWidth = 4 + p * 5; g.strokeStyle = p > .8 ? "#ff8fa6" : p > .45 ? "#ffd15c" : "#fff"; g.stroke(); g.restore();
  }
  function deseneaza(t, foto) {
    const p = pz, g = p.g, l = J.L, gh = l[0]; if (!foto) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, p.cv.width, p.cv.height); } p.T(g); g.save(); if (J.lc) { g.translate(M.W, M.H); g.rotate(PI); } g.drawImage(p.f, D.VX, D.VY, D.VW, D.VH); g.restore();
    J.urma = J.urma.filter(q => t - q[2] < 650); if (!foto && J.urma.length > 1) { g.lineCap = "round"; for (let k = 1; k < J.urma.length; k++) { const a = 1 - (t - J.urma[k][2]) / 650; g.strokeStyle = "rgba(255,214,112," + (a * .95).toFixed(2) + ")"; g.lineWidth = 2 + a * 3; g.beginPath(); g.moveTo(J.urma[k - 1][0], J.urma[k - 1][1]); g.lineTo(J.urma[k][0], J.urma[k][1]); g.stroke(); } }
    const ap = J.asez && J.faza === "asez" ? cl((t - J.asez.t) / 420, 0, 1) : 1; for (const b of l) if (M.bat(b)) { g.save(); g.globalAlpha = ap; D.bat(g, b, !foto && !RM && b.tr ? Math.max(0, 1 - (t - b.tr) / 380) : 0, t); g.restore(); }
    const up = (p.rot ? -PI / 2 : 0) + (J.lc ? PI : 0), al = !foto && J.faza === "joc" && eRandul() ? aCui() : -1;
    if (al >= 0) l.forEach((b, i) => { if (b.e !== al) return; const a = i === J.sel; g.save(); g.translate(b.x, b.y); g.rotate(a && !RM ? t / 2600 : 0); D.cerc(g, 0, 0, b.r + (a ? 8 : 5)); g.strokeStyle = "#fff"; g.globalAlpha = a ? 1 : .55; g.lineWidth = a ? 4 : 2.5; g.lineCap = "round"; if (a) g.setLineDash([10, 9.5]); g.stroke(); g.restore(); });
    if (!foto) { if (tras && tras.p > 0) fir(g, J.sel, tras.u, tras.p, 1); else if (J.ajut) fir(g, ...J.ajut, .62 + (RM ? .3 : .28 * Math.sin(t / 260))); else if (uEl) fir(g, ...uEl, .6); }
    D.ghem(g, gh.x, gh.y, gh.r, J.ga);
    l.forEach((b, i) => {
      if (!i || M.bat(b)) return; if (b.f === "a") return D.ac(g, b.x, b.y, b.r); const v = Math.hypot(b.vx, b.vy), dx = gh.x - b.x, dy = gh.y - b.y, m = Math.hypot(dx, dy) || 1; let ux = dx / m, uy = dy / m; if (J.lc) { ux = -ux; uy = -uy; } if (p.rot) [ux, uy] = [-uy, ux];
      const st = J.fete ? J.fete[b.e] : v > 260 ? 1 : 0, sar = J.fete && !foto && J.fete[b.e] === 2 && !RM ? Math.abs(Math.sin((t - J.tg) / 130 + i)) * 7 * Math.max(0, 1 - (t - J.tg) / 1500) : 0; g.save(); g.translate(b.x, b.y); g.rotate(up); D.nasture(g, 0, -sar, b.r, J.E[b.e], { p: b.f === "p", st, cl: !st && !foto && ((t + i * 977) % 4300) < 130, ux, uy }); g.restore();
    });
    for (const j of [0, 1]) D.buzunar(g, j === 1, J.E[1 - j], J.umf[j]);
    J.part = J.part.filter(q => t < q.t1); for (const q of J.part) { const k = (t - q.t0) / 1000; g.save(); g.translate(q.x + q.vx * k, q.y + q.vy * k + 190 * k * k * (p.rot ? 0 : J.lc ? -1 : 1)); g.rotate(q.a + q.w * k); g.globalAlpha = cl((q.t1 - t) / 300, 0, 1); g.fillStyle = q.e.i; D.cerc(g, 0, 0, q.r); g.fill(); g.fillStyle = q.e.l; D.cerc(g, 0, 0, q.r * .7); g.fill(); g.fillStyle = q.e.f; for (const z of [-1, 1]) { D.cerc(g, z * q.r * .25, 0, q.r * .13); g.fill(); } g.restore(); }
  }
  let ev = [], tL = 0;
  function cadru(t) {
    const dt = Math.min(.05, (t - ult) / 1000 || 0); ult = t; requestAnimationFrame(cadru); if (!J || !pz || $("menu").classList.contains("on")) return; if (pz.noapte !== noapte()) masoara(); const pauza = anyMenu() && !net1(); if (!pauza && (J.faza === "joc" || J.faza === "gand" || J.faza === "merge")) J.t += dt;
    for (const j of [0, 1]) J.umf[j] *= Math.pow(.02, dt);
    if (J.faza === "asez") { const k = Math.min(1, (t - J.asez.t) / (RM ? 1 : 420)), q = 1 - Math.pow(1 - Math.max(0, k), 3); J.L.forEach((b, i) => { b.x = J.asez.a[i].x + (J.asez.b[i].x - J.asez.a[i].x) * q; b.y = J.asez.a[i].y + (J.asez.b[i].y - J.asez.a[i].y) * q; }); if (k >= 1) { J.L = J.asez.b; J.faza = "joc"; if (net1()) { if (J.dupa) J.L = J.dupa; J.dupa = null; urmNet(); } else randul(); } }
    else if (J.faza === "merge" && !pauza) {
      rest += dt; ev = []; const g = J.L[0], g0 = gen; let mers = true, go = -1;
      while (rest >= M.DT) { rest -= M.DT; const x = g.x, y = g.y; mers = M.pas(J.L, ev); const d = Math.hypot(g.x - x, g.y - y); J.ga += (g.vx + g.vy >= 0 ? 1 : -1) * d / g.r * .8; if (d > .3) { const u = J.urma[J.urma.length - 1]; if (!u || Math.hypot(u[0] - g.x, u[1] - g.y) > 7) J.urma.push([g.x, g.y, t]); } go = M.gol(J.L); if (go >= 0 || !mers) break; }
      for (const e of ev) if (e.k === "e" && e.v > 60) e.o.tr = t; for (const e of ev) { const v = cl(e.v / 700, 0, 1); if (v > .05 && t - tL > 24) { tL = t; SND[e.k](v); if (e.k === "g" && v > .6) buzz(8); } }
      if (go >= 0) golul(go, t); else if (!mers) { rest = 0; stat(); } if (gen !== g0 || !J) return;
    } else if (J.faza === "gol" && J.fete) { const g = J.L[0], y = g.y < 400 ? -38 : M.H + 38; g.y += (y - g.y) * Math.min(1, dt * 9); g.x += (cl(g.x, 195, 305) - g.x) * Math.min(1, dt * 9); }
    if (J) deseneaza(t);
  }

  // ---------- comenzile: praștia ----------
  /* pânza cât terenul; pe ecran lat terenul se culcă: ataci spre dreapta */
  function masoara() {
    const b = $("loc"), w = b.clientWidth, h = b.clientHeight; if (!J || !w || !h) return; const dp = Math.min(devicePixelRatio || 1, 2.5), rot = w > h * 1.05, W = rot ? D.VH : D.VW, H = rot ? D.VW : D.VH, s = Math.min(w / W, h / H), cv = $("cv"), cw = Math.floor(W * s), ch = Math.floor(H * s), n = noapte(); cv.width = cw * dp; cv.height = ch * dp; cv.style.width = cw + "px"; cv.style.height = ch + "px";
    const F = document.createElement("canvas"); F.width = Math.ceil(D.VW * s * dp); F.height = Math.ceil(D.VH * s * dp); const q = F.getContext("2d"); q.scale(s * dp, s * dp); q.translate(-D.VX, -D.VY); D.teren(q, n);
    pz = { cv, g: cv.getContext("2d"), rot, s, dp, f: F, noapte: n, T: g => { g.setTransform(s * dp, 0, 0, s * dp, 0, 0); if (rot) { g.translate(D.VH, 0); g.rotate(PI / 2); } if (J.lc) { g.translate(D.VW, D.VH); g.rotate(PI); } g.translate(-D.VX, -D.VY); } };
  }
  const laTeren = e => { const r = $("cv").getBoundingClientRect(), x = (e.clientX - r.left) / pz.s, y = (e.clientY - r.top) / pz.s, q = pz.rot ? [y, D.VH - x] : [x, y]; if (J.lc) { q[0] = D.VW - q[0]; q[1] = D.VH - q[1]; } return [q[0] + D.VX, q[1] + D.VY]; };
  const G = $("loc"); G.addEventListener("pointerdown", e => { if (tras || !poate() || e.button) return; e.preventDefault(); const [x, y] = laTeren(e), al = aCui(); let b = -1, d = 58; J.L.forEach((n, i) => { if (n.e !== al) return; const q = Math.hypot(n.x - x, n.y - y); if (q < d) { d = q; b = i; } }); if (b > 0 && b !== J.sel) { J.sel = b; SND.tic(); } if (J.sel < 1) return; try { G.setPointerCapture(e.pointerId); } catch (z) {} tras = { id: e.pointerId, x, y, u: 0, p: 0 }; J.ajut = null; });
  G.addEventListener("pointermove", e => { if (!tras || tras.id !== e.pointerId || !J) return; const [x, y] = laTeren(e), dx = tras.x - x, dy = tras.y - y, d = Math.hypot(dx, dy); tras.p = d < 16 ? 0 : cl((d - 10) / M.PUT, .03, 1); if (tras.p) tras.u = Math.atan2(dy, dx); });
  const sus = e => { if (!tras || tras.id !== e.pointerId) return; const q = tras; tras = null; if (e.type === "pointerup" && q.p > 0 && poate()) loveste(J.sel, q.u, q.p); }; G.addEventListener("pointerup", sus); G.addEventListener("pointercancel", sus);
  /* tastatura: N alege alt nasture, săgețile ochesc și dau puterea, Spațiu trage */
  let tU = null, tP = .7; addEventListener("keydown", e => { if (!poate() || tras || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key; if (k === "n" || k === "N") { const l = J.L.map((n, i) => n.e === aCui() ? i : 0).filter(Boolean); J.sel = l[(l.indexOf(J.sel) + 1) % l.length]; tU = null; J.ajut = null; } else if (/^Arrow/.test(k)) { if (tU === null || !J.ajut) tU = Math.atan2(J.L[0].y - J.L[J.sel].y, J.L[0].x - J.L[J.sel].x); const z = e.shiftKey ? .008 : .04; if (k === "ArrowLeft") tU -= z; else if (k === "ArrowRight") tU += z; else tP = cl(tP + (k === "ArrowUp" ? .05 : -.05), .1, 1); J.ajut = [J.sel, tU, tP]; } else if ((k === " " || k === "Enter") && tU !== null && J.ajut && e.target === document.body) { const u = tU; tU = null; loveste(J.sel, u, tP); } else if (k === "h" || k === "H") indiciu(); else return; e.preventDefault(); });
  addEventListener("pagehide", save); document.addEventListener("visibilitychange", () => { if (document.hidden) save(); });

  // ---------- meniul ----------
  function nasturel(e, z, plin) { const c = document.createElement("canvas"), g = c.getContext("2d"), E = D.ECHIPE[e] || D.ECHIPE[0]; c.width = c.height = z * 2.5; c.style.width = c.style.height = z + "px"; g.scale(z * 2.5 / 40, z * 2.5 / 40); if (plin === false) { g.setLineDash([5, 4.4]); g.lineWidth = 2.6; g.strokeStyle = "#a79bc0"; D.cerc(g, 20, 20, 14.5); g.stroke(); } else D.nasture(g, 20, 19, 17, E, { st: plin ? 2 : 0 }); return c; }
  function mini() {
    const c = $("mini"); if (!$("menu").classList.contains("on")) return; const w = Math.min(300, c.parentNode.clientWidth - 116), h = 118; c.style.width = w + "px"; c.style.height = h + "px"; c.width = w * 2; c.height = h * 2; const g = c.getContext("2d"), k = w / 300, a = echipaA(), E = D.ECHIPE[a], F = D.ECHIPE[alta(a)]; g.scale(2 * k, 2 * k); g.save(); g.beginPath(); g.rect(0, 0, 300, h / k); g.clip(); g.save(); g.translate(-30, -236); g.scale(.72, .72); D.teren(g, noapte()); g.restore(); g.save(); g.translate(150 - 250 * .72, 32); g.scale(.72, .72); D.buzunar(g, false, F, .2); g.restore();
    g.beginPath(); g.moveTo(80, 92); g.bezierCurveTo(112, 56, 156, 104, 178, 66); g.lineCap = "round"; g.lineWidth = 4; g.strokeStyle = "#ffd66f"; g.stroke(); D.nasture(g, 58, 82, 28, E, { st: 2, rot: -.08 }); D.nasture(g, 246, 76, 31, F, { st: 1, p: 1, ux: -.8, uy: -.5 }); D.ghem(g, 180, 62, 14, .9); g.restore();
  }
  function micT(n, w) { const c = document.createElement("canvas"), g = c.getContext("2d"), z = w / D.VW * 2.5; c.width = w * 2.5; c.height = D.VH * z; c.style.width = w + "px"; c.style.height = D.VH * w / D.VW + "px"; const v = J, p = pz, a = echipaA(); g.scale(z, z); g.translate(-D.VX, -D.VY); D.teren(g, noapte()); const E = [D.ECHIPE[a], D.ECHIPE[alta(a)]]; for (const b of M.masa(n)) { if (M.bat(b)) D.bat(g, { ...b, r: b.r * 1.7 }, 0, 0); else if (b.f === "g") D.ghem(g, b.x, b.y, b.r * 2.3, .5); else if (b.f === "a") D.ac(g, b.x, b.y, b.r * 1.8); else D.nasture(g, b.x, Math.max(50, b.y), b.r * 1.9, E[b.e], { p: b.f === "p" }); } D.buzunar(g, false, E[1], 0); D.buzunar(g, true, E[0], 0); J = v; pz = p; return c; }
  function echipe() { const g = $("garG"), a = echipaA(); g.textContent = ""; $("thB").textContent = ""; $("thB").appendChild(nasturel(a, 66)); D.ECHIPE.forEach((_, i) => { const b = document.createElement("button"), t = document.createElement("b"); b.type = "button"; b.setAttribute("aria-pressed", i === a); t.textContent = L.bal[i]; b.append(nasturel(i, 46, i === a ? true : undefined), t); b.onclick = () => { set("fo_ec", i); SND.tic(); echipe(); mini(); perechi(); }; g.appendChild(b); }); }
  function telP() { [].forEach.call($("lvls").children, (b, i) => { b.classList.toggle("on", i === grad()); b.setAttribute("aria-pressed", i === grad()); }); const w = get("fo_win", [0, 0, 0]), a = m => { const v = get(cP(m, grad()), null); return !!v && v.mod === m && bunP(v) && (v.ter ? 1 : 0) === teren(); }; $("cTnou").hidden = !a("t"); $("cTgo").dataset.cont = a("t") ? 1 : ""; $("cTgo").textContent = a("t") ? L.cont : L.play; $("cDgo").textContent = a("d") ? L.cont : L.play; const s = Array.isArray(w) ? w[grad()] || 0 : 0; $("cTl").textContent = s ? L.win + " × " + s : ""; }
  const LAC = '<svg viewBox="0 0 24 24" class="lac"><rect x="5" y="11" width="14" height="10" rx="3.5"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/></svg>'; let cap = 0;
  function niveluri(tine) { const o = lv(), g = $("gril"), um = urmator(); let s = 0; if (!tine) cap = Math.floor(um / CAP); for (const k in o) s += o[k] || 0; $("capT").textContent = (cap * CAP + 1) + "–" + (cap * CAP + CAP); $("capO").textContent = cap > 3 ? L.ter[0] : ""; $("capI").disabled = !cap; $("capU").disabled = (cap + 1) * CAP >= TOT; g.textContent = ""; for (let i = cap * CAP; i < cap * CAP + CAP; i++) { const b = document.createElement("button"), k = o[i] || 0; b.type = "button"; b.disabled = !deschis(i); b.innerHTML = "<b>" + (i + 1) + "</b><span>" + (b.disabled ? LAC : stars(k)) + "</span>"; b.setAttribute("aria-label", f(L.lev, { n: i + 1 }) + ", " + k + " " + L.stL); if (i === um) b.className = "urm"; b.onclick = () => incepe("l", i); g.appendChild(b); } $("cFl").textContent = f(L.stN, { n: s, m: TOT * 3 }); $("cFgo").textContent = f(L.lev, { n: um + 1 }); $("thF").textContent = ""; $("thF").appendChild(micT(PFN.c[um], 47)); }
  function perechi() { const tel = (e, l) => { const t = document.createElement("span"); t.className = "tel"; l.forEach(n => t.appendChild(nasturel(n, 28))); e.appendChild(t); return t; }, z = i => { const e = $(i); e.textContent = ""; e.classList.add("per"); return e; }, a = echipaA(), b = alta(a); let e = z("thN"); tel(e, [a]); tel(e, [b]); e = z("thT"); e.appendChild(nasturel(a, 40)); tel(e, []).innerHTML = '<svg viewBox="0 0 24 24"><circle cx="8" cy="10" r="1.7"/><circle cx="16" cy="10" r="1.7"/><path d="M8.5 14.5c1.6 2.2 5.4 2.2 7 0"/></svg>'; tel(z("thD"), [a, b]); }
  function showMenu() {
    save(); gen++; clearInterval(ceas); J = null; tras = null; $("ceas").hidden = true; try { sessionStorage.removeItem("pst_scr_fo"); } catch (e) {} modal("winMod", false); const d = dayKey(); let o = get("fo_day", null), v = get("fo_Z", null); if (o && o.d !== d) o = null; if (v && v.d !== d) v = null; $("cZl").innerHTML = o ? stars(o.st) + "<span></span>" : ""; if (o) $("cZl").lastChild.textContent = L.shots + ": " + o.a; $("cZgo").textContent = o ? L.see : v ? L.cont : L.play;
    $("thZ").textContent = ""; $("thZ").appendChild(micT(aleZilei(d)[0], 47)); niveluri(); echipe(); terP(); telP(); perechi(); $("mHelp").textContent = "? " + L.helpT; PCH.paint(); $("menu").classList.add("on"); $("menu").scrollTop = 0; mini();
  }
  document.addEventListener("DOMContentLoaded", () => { if (window.PDAY) PDAY.pill($("cZgo"), () => PDAY.open({ g: "fotbal", v: "" })); });
  PCH.init({ g: "fotbal", after: $("cZ"), won: () => { if (J) cifre(); }, go: m => { if (m.k === "day") return incepe("z"); if (m.k === "blw") return incepe("t"); incepe("l", urmator()); } });
  $("capI").onclick = () => { cap--; SND.tic(); niveluri(true); }; $("capU").onclick = () => { cap++; SND.tic(); niveluri(true); };
  $("cZgo").onclick = () => incepe("z"); $("cNgo").onclick = () => { SND.tic(); net("acasa"); }; $("cTgo").onclick = () => { const v = get(cP("t", grad()), null); incepe("t", 0, !(v && (v.ter ? 1 : 0) === teren())); }; $("cTnou").onclick = () => incepe("t", 0, true); $("cDgo").onclick = () => { const v = get("fo_P", null); incepe("d", 0, !(v && v.mod === "d" && (v.ter ? 1 : 0) === teren())); }; $("cFgo").onclick = () => incepe("l", urmator()); $("home").onclick = e => { e.preventDefault(); acasa(); }; $("homeBtn2").onclick = () => { if (net1() && N.st()) N.iesi(); showMenu(); };
  addEventListener("resize", () => { masoara(); mini(); }); if (window.ResizeObserver) new ResizeObserver(() => { if (J) { const b = $("loc"), k = b.clientWidth + "x" + b.clientHeight; if (k !== masoara.k) { masoara.k = k; masoara(); } } }).observe($("loc"));
  /* desenele din „Cum se joacă” */
  function ajutor() {
    const a = echipaA(), E = D.ECHIPE[a], F = D.ECHIPE[alta(a)], P = [g => { g.lineCap = "round"; g.strokeStyle = E.f; g.lineWidth = 6; g.beginPath(); g.moveTo(29, 33); g.lineTo(15, 48); g.stroke(); g.strokeStyle = "#a99fbd"; g.lineWidth = 3; g.setLineDash([4, 5]); g.beginPath(); g.moveTo(36, 23); g.lineTo(51, 8); g.stroke(); g.setLineDash([]); D.nasture(g, 31, 29, 13, E, {}); }, g => { g.save(); g.translate(30 - 250 * .27, 28); g.scale(.27, .27); D.buzunar(g, false, F, .3); g.restore(); D.ghem(g, 30, 42, 8, .4); }, g => D.nasture(g, 30, 29, 19, E, { p: 1 }), g => { for (let i = 0; i < 3; i++) D.nasture(g, 14 + i * 16, 29, 7.5, E, { st: 2 }); }, g => { D.nasture(g, 18, 32, 11, E, { st: 1 }); D.nasture(g, 42, 32, 11, F, { st: 1 }); D.ghem(g, 30, 16, 7, .4); }, g => { g.scale(.62, .62); D.bat(g, M.corp("b", -1, 48, 20, 30, -5), 0, 0); D.bat(g, M.corp("e", -1, 48, 47, 28, 0), 0, 0); D.bat(g, M.corp("m", -1, 48, 74, 17, 0, 16, 0, .3, 1), 0, 0); }];
    P.forEach((d, i) => { const li = document.createElement("li"), c = document.createElement("canvas"), g = c.getContext("2d"); c.width = c.height = 150; c.style.width = c.style.height = "60px"; g.scale(2.5, 2.5); d(g); li.innerHTML = "<span aria-hidden='true'></span><div></div>"; li.firstChild.appendChild(c); li.lastChild.textContent = L.h[i]; $("helpL").appendChild(li); });
  }
  function hai() {
    ajutor(); const qm = (location.search.match(/[?&]m=(day|free)\b/) || [])[1], inv = /[?&]live=/.test(location.search), ve = N.vechi(); let scr = null; try { scr = JSON.parse(sessionStorage.getItem("pst_scr_fo") || "null"); } catch (e) {}
    if (!ve && !inv && qm) incepe(qm === "day" ? "z" : "l", urmator()); else if (!ve && !inv && scr && scr.d === dayKey() && /^[zltd]$/.test(scr.m)) incepe(scr.m, Math.max(0, Math.min(TOT - 1, scr.nr | 0))); else showMenu();
    requestAnimationFrame(cadru); if (ve) camera(ve.c, ve.rol, ve); else invitat(); if (!ve && !inv && !get("fo_help", false)) { set("fo_help", true); setTimeout(openHelp, 400); }
  }
  hai(); if (/[?&]test\b/.test(location.search)) window.__fo = { J: () => J, incepe, loveste, aleZilei, M, N, D, poza, L, poate, set, ecran: (x, y) => { const r = $("cv").getBoundingClientRect(); let a = x - D.VX, b = y - D.VY; if (J.lc) { a = D.VW - a; b = D.VH - b; } if (pz.rot) [a, b] = [D.VH - b, a]; return [r.left + a * pz.s, r.top + b * pz.s]; } };
})();
