/* Pastelo – Mozaic (colorat pe numere, cu mărgele). Regula e cunoscută: fiecare număr are culoarea lui. Ideile noastre: mărgele pe o plăcuță, un borcan care se umple și dă un „pumn” de mărgele,
   iar la final treci tu cu fierul de călcat și mărgelele se topesc în desenul întreg, care ajunge pe panou.
   Chei: pst_mz_Z (provocarea începută), pst_mz_F { desen: partida începută } (cel mult 12), pst_mz_day { d, t, h, k }, mz_days, mz_games, mz_alb [desenele terminate], mz_big (câte mari),
   mz_sir (cele mai multe la rând), mz_l mărimea aleasă, mz_help, pst_bk_mozaic (indicii din premii și cadouri). O partidă = { v: 1, d, k, p: căsuțele puse (MZM.strange), el, h, hb, pm pumni, br borcanul, sr șirul cel mai lung }. */
(function () {
  "use strict";
  const M = window.MZM;
  if (!M || M.API !== 1 || !window.MZTX || !window.MZD) {   // pagină și fișiere din versiuni diferite: luăm totul din nou
    try { const nr = +sessionStorage.getItem("pst_mix") || 0; if (nr < 3) { sessionStorage.setItem("pst_mix", nr + 1); fetch("../version.json?t=" + Date.now(), { cache: "no-store" }).then(r => r.json()).then(j => Promise.all(["motor.js", "desene.js", "texte.js", "joc.js", "stil.css"].map(f => fetch(f + "?v=" + j.v, { cache: "reload" }))).then(() => { const u = new URL(location.href); u.searchParams.set("v", j.v); location.replace(u.href); })); } } catch (e) {}
    return;
  }
  try { sessionStorage.removeItem("pst_mix"); } catch (e) {}
  const $ = id => document.getElementById(id);
  function get(k, d) { try { const v = localStorage.getItem("pst_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem("pst_" + k, JSON.stringify(v)); } catch (e) {} }
  function del(k) { try { localStorage.removeItem("pst_" + k); } catch (e) {} }
  function obj(k) { const o = get(k, {}); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; }
  const th = get("uitheme", "auto"); if (th !== "auto") document.documentElement.setAttribute("data-theme", th);
  const RM = (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) || get("lite", false) === true;
  const L = MZTX[(window.PL && PL.code) || "ro"] || MZTX.en;
  document.title = L.title;
  const f = (s, o) => s.replace(/\{(\w)\}/g, (m, k) => k in o ? o[k] : m);
  function dayKey() { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function mmss(s) { s = Math.floor(s); return s >= 3600 ? Math.floor(s / 3600) + ":" + String(Math.floor(s / 60) % 60).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0") : Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  function buzz(p) { if (navigator.vibrate && get("vib", true) !== false) try { navigator.vibrate(p); } catch (e) {} }
  function toast(s) { const t = $("toast"); t.textContent = s; t.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove("on"), 2200); }
  const DS = {}; MZD.forEach(d => { DS[d.k] = d; });
  const IC = {
    borcan: '<path d="M7.500 3.500h9M8 3.500v2.200C6.300 6.600 5.500 8 5.500 10v8A2.500 2.500 0 0 0 8 20.500h8a2.500 2.500 0 0 0 2.500-2.500v-8c0-2-.8-3.400-2.500-4.300V3.500"/><circle class="p" cx="9.600" cy="16.800" r="1.700"/><circle class="p" cx="14.200" cy="16.800" r="1.700"/><circle class="p" cx="12" cy="13" r="1.700"/>',
    mare: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.400 15.400 20 20M10.500 7.900v5.200M7.900 10.500h5.200"/>', mic: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.400 15.400 20 20M7.900 10.500h5.200"/>',
    bec: '<path d="M9 17.500h6M10.300 20.500h3.400M12 3.500a5.800 5.800 0 0 0-3.600 10.400c.7.600 1 1.200 1 2h5.200c0-.8.3-1.400 1-2A5.800 5.800 0 0 0 12 3.500z"/>', fier: '<path d="M3 17.500h18c0-5-3-8-8-8H8.500M3 17.500c0-3 2-5 5-5h12M8.500 9.500V7h8"/>'
  };
  const ic = k => '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + IC[k] + "</svg>";

  // ---------- desenul unei mărgele ----------
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), memo = {};
  function mix(a, b, t) { const k = a + b + t; if (memo[k]) return memo[k]; const x = rgb(a), y = rgb(b); return memo[k] = "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join(""); }
  const lum = h => { const c = rgb(h); return (c[0] * .3 + c[1] * .59 + c[2] * .11) / 255; };
  // culorile plăcuței se iau din temă (și din temele cumpărate): --card, --bg, --ink
  let TM = null;
  function tema() { const s = getComputedStyle(document.body), h = s.backgroundColor.match(/[\d.]+/g) || [250, 247, 242], n = (h[0] * .3 + h[1] * .59 + h[2] * .11) < 128; return TM = { n, card: getComputedStyle($("loc")).backgroundColor, pl: n ? "#322e42" : "#f7f5fd", gol: n ? "#47425c" : "#e3def1", ink: n ? "#f0ebf8" : "#4a4458" }; }
  function rr(g, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fill(); }
  function bead(g, x, y, s, c, t) {   // t = 0 mărgea întreagă, 1 topită: gaura se închide și marginile se lipesc
    const r = s * (.45 + .055 * t), cx = x + s / 2, cy = y + s / 2, q = s * (.45 - .31 * t);
    g.fillStyle = mix(c, "#3b2f5c", .24 - .1 * t); rr(g, cx - r, cy - r + s * .035 * (1 - t), r * 2, r * 2, q);
    g.fillStyle = c; rr(g, cx - r, cy - r, r * 2, r * 2 - s * .03 * (1 - t), q); if (s < 5) return;
    g.lineCap = "round"; g.globalAlpha = .75 - .45 * t; g.strokeStyle = "#fff"; g.lineWidth = s * .065; g.beginPath(); g.arc(cx, cy, s * .335, Math.PI * 1.06, Math.PI * 1.45); g.stroke(); g.globalAlpha = 1;
    const h = s * .17 * (1 - t) + s * .035 * t; g.fillStyle = mix(c, "#3b2f5c", .42 - .24 * t); g.beginPath(); g.arc(cx, cy, h, 0, 7); g.fill();
    if (t < .6) { g.fillStyle = mix(c, "#3b2f5c", .2); g.beginPath(); g.arc(cx, cy + h * .35, h * .72, 0, 7); g.fill(); }
  }
  const FU = ["#ece7ff", "#e2f3ea", "#ffeedd", "#e1effc", "#ffe8ee"], FN = ["#3d3853", "#37404f", "#4a3f4b", "#3a4550", "#4a3b48"];
  const fundal = (k, zi) => { const i = MZD.indexOf(DS[k]) % 5; return !zi && (TM || tema()).n ? FN[i] : FU[i]; };
  /* un desen întreg pe o pânză pătrată. fel: "gata" topit, "mag" mărgele, altfel gri, cu ce e pus deja (p). zi = mereu pe fond deschis (imaginea de trimis) */
  function tablou(cv, k, fel, lat, p, zi) {
    const D = DS[k], g = cv.getContext("2d"), plin = D.m === 2, u = plin ? lat / Math.min(D.w, D.h) : lat * .84 / Math.max(D.w, D.h), ox = (lat - D.w * u) / 2, oy = (lat - D.h * u) / 2, n = !zi && (TM || tema()).n; cv.width = cv.height = lat;
    g.fillStyle = fundal(k, zi); g.fillRect(0, 0, lat, lat);
    for (let i = 0; i < D.d.length; i++) { if (D.d[i] === ".") continue; const c = D.pal[D.d.charCodeAt(i) - 97], x = ox + i % D.w * u, y = oy + Math.floor(i / D.w) * u; if (y > lat || y < -u) continue;
      if (fel === "gata") bead(g, x, y, u, c, 1); else if (fel === "mag" || p && p[i]) bead(g, x, y, u, c, 0); else { const v = lum(c); g.fillStyle = n ? "rgba(240,235,255," + (.12 + v * .2).toFixed(2) + ")" : "rgba(74,68,110," + (.36 - v * .25).toFixed(2) + ")"; g.beginPath(); g.arc(x + u / 2, y + u / 2, u * .4, 0, 7); g.fill(); } }
  }

  // ---------- starea ----------
  // mod: "zi" sau "liber". G: k desenul, el secundele, h indicii, hb indicii în plus, pm pumni, br borcanul, sr cel mai lung șir, q șirul de acum. fz: pune, gol (între faze), calca, topit, "" (gata)
  let mod = "zi", G = null, J = null, sel = 0, fz = "", gen = 0, arm = false, TP = null, nw = false;
  const album = () => { const a = get("mz_alb", []); return Array.isArray(a) ? a.filter(k => DS[k]) : []; };
  const lvl = () => { const l = get("mz_l", 0); return l === 1 || l === 2 ? l : 0; };
  const dayPic = d => M.ziua(d, MZD).k;
  const JAR = () => J.tot < 250 ? 35 : J.tot < 600 ? 50 : 80;
  function bun(v) { return v && v.v === 1 && DS[v.k] && M.desfa(v.p, DS[v.k].w * DS[v.k].h) ? v : null; }
  function saved(k) { return bun(k === undefined ? get("mz_Z", null) : obj("mz_F")[k]); }
  function pct(v) { const D = DS[v.k], J1 = M.nou(D, M.desfa(v.p, D.w * D.h)); return Math.floor(J1.pus / J1.tot * 100); }
  let tS = 0;
  function save() {
    clearTimeout(tS); tS = 0; if (!G || fz !== "pune" || !J.pus && !G.h) return; const o = { v: 1, d: G.d, k: G.k, p: M.strange(J.p), el: G.el, h: G.h, hb: G.hb, pm: G.pm, br: G.br, sr: G.sr };
    if (mod === "zi") return set("mz_Z", o); const a = obj("mz_F"); delete a[G.k]; a[G.k] = o; const c = Object.keys(a); while (c.length > 12) delete a[c.shift()]; set("mz_F", a);
  }
  const later = () => { if (!tS) tS = setTimeout(save, 400); };
  const live = () => G && fz === "pune" && !$("menu").classList.contains("on");
  let tH = 0; function hint(s, stay) { $("hint").textContent = s || ""; clearTimeout(tH); if (!stay) tH = setTimeout(() => { if (fz === "pune") $("hint").textContent = ""; }, 3600); }
  // la misiuni, mărgelele se adună și pleacă împreună
  let EV = { bd: 0, cul: 0 }, tE = 0; function ev(o) { EV.bd += o.bd || 0; EV.cul += o.cul || 0; if (!tE) tE = setTimeout(evGo, 500); }
  function evGo(x) { clearTimeout(tE); tE = 0; const e = Object.assign({ q: G ? G.q : 0 }, EV, x && x.won ? x : {}); EV = { bd: 0, cul: 0 }; if (e.bd || e.cul || e.won) PCH.ev(e); }

  function begin(m, o) {
    o = o || {}; save(); evGo(); gen++; ["winMod", "giveMod", "albMod", "picMod"].forEach(i => $(i).classList.remove("on")); mod = m; tema();
    const d = dayKey(); let dn = m === "zi" ? get("mz_day", null) : null; if (dn && dn.d !== d) dn = null; const k = m === "zi" ? dayPic(d) : o.k || nextPic(o.lv === undefined ? lvl() : o.lv);
    let v = o.fresh || dn ? null : m === "zi" ? saved() : saved(k); if (v && m === "zi" && (v.d !== d || v.k !== k)) v = null;
    G = { d, k, el: v ? v.el || 0 : 0, h: v ? v.h || 0 : 0, hb: v ? v.hb || 0 : 0, pm: v ? v.pm || 0 : 0, br: v ? v.br || 0 : 0, sr: v ? v.sr || 0 : 0, q: 0 }; J = M.nou(DS[k], v ? M.desfa(v.p, DS[k].w * DS[k].h) : null);
    try { sessionStorage.setItem("pst_scr_mz", JSON.stringify({ m, d, k })); } catch (e) {}
    arm = false; TP = null; md = ""; st = null; deg.clear(); an.clear(); tr.clear(); pu = null; tt = null; sp.clear(); ab = []; fas(0); nw = false; fz = "pune"; sel = Math.max(0, J.rest.findIndex(x => x));
    $("modeT").textContent = m === "zi" ? L.day : L.free; $("unelte").hidden = $("boluri").hidden = false; $("calc").hidden = true; $("fier").classList.remove("on"); $("autoBtn").disabled = false; fit = 1; V.s = 1; bowls(); tools(); prog(); clock(); measure(); V = all(); zbtn(); draw();
    if (dn) { fz = ""; G.el = dn.t; G.h = dn.h; G.sr = dn.sr || 0; J.p.forEach((_, i) => { if (J.c[i] >= 0) J.p[i] = 1; }); J.pus = J.tot; TP = J.c.map(() => 1); $("unelte").hidden = $("boluri").hidden = true; prog(); clock(); hint(L.pics[k], true); draw(); showEnd(); return; }
    if (J.pus === J.tot) { fz = "gol"; setTimeout(() => { if (G && fz === "gol") finish(); }, 200); return; }
    if (fit < 14) { const i = M.aproape(J, sel, J.w / 2, J.h / 2); go(at(i % J.w + .5, Math.floor(i / J.w) + .5, near()), 600, 700); }   // întâi vezi tot, apoi te apropii
    hint(J.pus ? L.sBack : f(L.s0, { n: sel + 1 }), true); setTimeout(() => { if (fz === "pune") hint($("hint").textContent); }, 3000);
  }
  function nextPic(l) {   // un desen pe care nu-l ai; întâi cel deja început la mărimea asta
    const a = album(), F = obj("mz_F"), z = dayPic(dayKey()), c = Object.keys(F).reverse().filter(k => DS[k] && DS[k].m === l && saved(k))[0]; if (c) return c;
    const t = MZD.filter(d => d.m === l && d.k !== z).map(d => d.k), q = t.filter(k => a.indexOf(k) < 0), r = q.length ? q : t, u = get("mz_ult", ""), s = r.length > 1 ? r.filter(k => k !== u) : r; return q.length ? s[0] : s[Math.floor(Math.random() * s.length)];
  }

  // ---------- desenatul ----------
  const cv = $("cv"), X = cv.getContext("2d"), sp = new Map(), an = new Map(), tr = new Map(); let V = { s: 20, x: 0, y: 0 }, W = 0, H = 0, fit = 20, dpr = 1, tt = null, pu = null, ab = [], cere = false, sS = 0;
  const OUT = t => 1 - Math.pow(1 - t, 4), draw = () => { if (!cere) { cere = true; requestAnimationFrame(frame); } };
  function sprite(k, t) { const s = Math.max(2, Math.round(V.s * dpr)); if (s !== sS) { sp.clear(); sS = s; } const q = Math.round(t * 8), h = k * 10 + q; let c = sp.get(h); if (!c) { c = document.createElement("canvas"); c.width = c.height = s + 2; bead(c.getContext("2d"), 1, 1, s, J.D.pal[k], q / 8); sp.set(h, c); } return c; }
  function frame(now) {
    cere = false; if (!J || $("menu").classList.contains("on")) return; let more = false; const g = X, n = TM.n, pal = J.D.pal;
    if (tt) { const t = Math.min(1, (now - tt.t) / tt.d); if (t < 0) more = true; else { const e = OUT(t), s = tt.a.s * Math.pow(tt.b.s / tt.a.s, e), w = tt.b.s === tt.a.s ? e : (s - tt.a.s) / (tt.b.s - tt.a.s); V = { s, x: tt.a.x + (tt.b.x - tt.a.x) * w, y: tt.a.y + (tt.b.y - tt.a.y) * w }; if (t >= 1) { V = tt.b; tt = null; } else more = true; } }
    const s = V.s, P2 = Math.PI * 2; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = TM.card; g.fillRect(0, 0, W, H); g.fillStyle = TM.pl; rr(g, V.x - s * .5, V.y - s * .5, (J.w + 1) * s, (J.h + 1) * s, s * .8);
    const x0 = Math.max(0, Math.floor(-V.x / s)), x1 = Math.min(J.w - 1, Math.floor((W - V.x) / s)), y0 = Math.max(0, Math.floor(-V.y / s)), y1 = Math.min(J.h - 1, Math.floor((H - V.y) / s)), num = s >= 11, fs = (s * .44).toFixed(1); g.textAlign = "center"; g.textBaseline = "middle";
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * J.w + x, k = J.c[i], cx = V.x + (x + .5) * s, cy = V.y + (y + .5) * s;
      if (k < 0) { g.fillStyle = TM.gol; g.beginPath(); g.arc(cx, cy, Math.max(.8, s * .09), 0, P2); g.fill(); continue; }
      if (!J.p[i]) {
        const e = k === sel && fz === "pune", l = lum(pal[k]); let dx = 0; const q = tr.get(i); if (q) { const t = (now - q) / 300; if (t >= 1) tr.delete(i); else { dx = Math.sin(t * 19) * s * .11 * (1 - t); more = true; } }
        g.fillStyle = e ? mix(pal[k], n ? "#322e42" : "#ffffff", n ? .2 : .35) : n ? "rgb(" + [58, 53, 80].map(v => Math.round(v + l * 42)) + ")" : "rgb(" + [196, 190, 216].map(v => Math.round(v + l * (248 - v))) + ")"; g.beginPath(); g.arc(cx + dx, cy, s * .43, 0, P2); g.fill();
        if (e) { g.strokeStyle = TM.ink; g.lineWidth = Math.max(1, s * .055); g.stroke(); }
        if (num) { g.font = (e ? 900 : 700) + " " + fs + "px Nunito, sans-serif"; g.fillStyle = e ? (n ? (l < .6 ? "#fff" : "#2b2440") : "#37304a") : n ? "#c9c1de" : "#5f5875"; g.fillText(k + 1, cx + dx, cy + s * .026); } continue;
      }
      let z = 1, al = 1; const a = an.get(i); if (a !== undefined) { const t = (now - a) / 170; if (t >= 1) an.delete(i); else { more = true; if (t < 0) al = 0; else { z = 1.55 - .55 * OUT(t); al = Math.min(1, t * 3); } } }
      const d = (s + 2 / dpr) * z; if (al < 1) g.globalAlpha = al; g.drawImage(sprite(k, TP ? TP[i] : 0), cx - d / 2, cy - d / 2, d, d); g.globalAlpha = 1;
    }
    if (fz === "calca") {   // hârtia de copt, doar peste ce nu s-a topit
      g.fillStyle = n ? "rgba(235,225,205,.2)" : "rgba(255,248,232,.5)"; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * J.w + x; if (J.c[i] >= 0 && TP[i] >= .97) continue; g.globalAlpha = J.c[i] < 0 ? .8 : 1 - TP[i]; g.fillRect(V.x + x * s, V.y + y * s, s + .5, s + .5); } g.globalAlpha = 1;
      ab = ab.filter(p => now - p.t < 900); ab.forEach(p => { const t = (now - p.t) / 900; g.fillStyle = n ? "rgba(255,255,255," + .16 * (1 - t) + ")" : "rgba(170,160,205," + .24 * (1 - t) + ")"; g.beginPath(); g.arc(p.x + p.v * t * 30, p.y - t * 60, 7 + t * 17, 0, P2); g.fill(); more = true; });
    }
    if (pu) { const t = (now - pu.t) / 1600; if (t >= 1 || J.p[pu.i]) pu = null; else if (t < 0) more = true; else { const u = RM ? .5 : t * 2 % 1; g.strokeStyle = "#8f86e0"; g.globalAlpha = RM ? 1 : 1 - u; g.lineWidth = 3.5; g.beginPath(); g.arc(V.x + (pu.i % J.w + .5) * s, V.y + (Math.floor(pu.i / J.w) + .5) * s, s * (.5 + u * .9), 0, P2); g.stroke(); g.globalAlpha = 1; more = true; } }
    if (more) draw();
  }
  function measure() {
    const e = $("loc"), w = e.clientWidth, h = e.clientHeight; if (w < 60 || h < 60) return; const was = Math.abs(V.s - fit) < .5; W = w; H = h; dpr = Math.min(3, window.devicePixelRatio || 1); if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    if (!J) return; fit = Math.min((W - 14) / (J.w + 1), (H - 14) / (J.h + 1), 44); if (was && !tt) V = all(); else { if (tt) { V = tt.b; tt = null; } V = hold(V); } zbtn(); draw();
  }
  const all = () => ({ s: fit, x: (W - J.w * fit) / 2, y: (H - J.h * fit) / 2 }), SMAX = () => Math.max(48, fit), near = () => Math.max(fit, Math.min(30, W / 11)), at = (x, y, s) => ({ s, x: W / 2 - x * s, y: H / 2 - y * s });
  function hold(v) { const s = Math.max(fit, Math.min(SMAX(), v.s)), m = 40, q = (o, n, Z) => { const w = n * s; return w + m < Z ? (Z - w) / 2 : Math.min(m, Math.max(Z - w - m, o)); }; return { s, x: q(v.x, J.w, W), y: q(v.y, J.h, H) }; }   // plăcuța nu fuge de pe ecran
  function go(v, d, wait) { v = hold(v); if (RM) { V = v; tt = null; } else tt = { a: V, b: v, t: performance.now() + (wait || 0), d: d || 320 }; zbtn(v.s); draw(); }
  function zbtn(s) { const m = (s || V.s) > fit + .5; $("zmBtn").innerHTML = "<span>" + ic(m ? "mic" : "mare") + "<i></i></span>"; $("zmBtn").querySelector("i").textContent = m ? L.zout : L.zin; $("zmBtn").disabled = !m && fit >= near() - .5; }

  // ---------- unelte, culori, ceas ----------
  const baseH = () => 3 + (G.hb || 0) - (G.h || 0), hintsLeft = () => Math.max(0, baseH()) + PCH.bank();   // trei la fiecare desen, apoi cele strânse din misiuni și cadouri
  function tools() {
    if (!G) return; const b = $("fistBtn"), h = hintsLeft(); if (!b.firstChild) { b.innerHTML = '<div class="umpl"></div><span>' + ic("borcan") + "<i></i><b></b></span>"; b.querySelector("i").textContent = L.fist; $("hintBtn").innerHTML = "<span>" + ic("bec") + "<i></i><b></b></span>"; $("hintBtn").querySelector("i").textContent = L.hint; }
    b.style.setProperty("--f", G.pm >= 3 ? 1 : G.br / JAR()); b.querySelector("b").hidden = !G.pm; b.querySelector("b").textContent = G.pm; b.querySelector("b").style.display = G.pm ? "" : "none"; b.setAttribute("aria-pressed", arm); $("hintBtn").querySelector("b").textContent = h; $("hintBtn").disabled = h <= 0;
  }
  function prog() { const p = J.pus / J.tot * 100, e = $("prg"); e.firstChild.style.transform = "translateX(" + (p - 100) + "%)"; e.setAttribute("aria-valuenow", Math.floor(p)); $("scP").textContent = Math.floor(p) + "%"; }
  function clock() { const t = $("scT"), s = mmss(G.el); if (t.firstChild && t.firstChild.nodeType === 3) t.firstChild.nodeValue = s; else t.insertBefore(document.createTextNode(s), t.firstChild); }
  function plus30() { if (mod !== "zi") return; G.el += 30; clock(); const e = document.createElement("i"); e.className = "p30"; e.textContent = "+0:30"; $("scT").appendChild(e); setTimeout(() => e.remove(), 1300); }
  function bowlCv(c, t, col) {
    const Z = 156, g = c.getContext("2d"); c.width = c.height = Z; bead(g, 0, 0, Z, col, 0); g.fillStyle = mix(col, "#ffffff", .22); g.beginPath(); g.arc(Z / 2, Z / 2, Z * .27, 0, 7); g.fill(); const q = lum(col) > .42 ? "#2f2842" : "#ffffff"; g.fillStyle = g.strokeStyle = q;
    if (t === "") { g.lineWidth = 11; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(Z * .39, Z * .51); g.lineTo(Z * .47, Z * .59); g.lineTo(Z * .62, Z * .41); g.stroke(); } else { g.font = "900 " + Z * .33 + "px Nunito, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, Z / 2, Z * .52); }
  }
  function bowls() { $("boluri").innerHTML = J.D.pal.map((c, k) => '<button class="bol" type="button" data-k="' + k + '"><canvas></canvas><small></small></button>').join(""); J.D.pal.forEach((c, k) => bowl(k)); $("boluri").scrollLeft = 0; }
  function bowl(k, nr) { const b = $("boluri").children[k], g = !J.rest[k]; b.lastChild.textContent = g ? "" : J.rest[k]; b.setAttribute("aria-pressed", k === sel && !g); b.setAttribute("aria-label", f(g ? L.bowl0 : L.bowl, { n: k + 1, m: J.rest[k] })); if (!nr) bowlCv(b.firstChild, g ? "" : k + 1, J.D.pal[k]); b.classList.toggle("gata", g); b.disabled = g; }
  function pick(k) { if (!J.rest[k]) return; const o = sel; sel = k; bowl(o, 1); bowl(k, 1); const b = $("boluri"), e = b.children[k]; b.scrollTo({ left: e.offsetLeft - b.offsetLeft - b.clientWidth / 2 + e.offsetWidth / 2, behavior: RM ? "auto" : "smooth" }); draw(); }

  // ---------- mutările ----------
  function put(i, wait, fist) {
    if (!M.pune(J, i)) return; const k = J.c[i]; if (!RM) an.set(i, performance.now() + (wait || 0)); G.q++; G.sr = Math.max(G.sr, G.q);
    if (!fist) { SND.bead(G.q); if (G.pm < 3 && ++G.br >= JAR()) { G.br = 0; G.pm++; hint(L.sJar); SND.jar(); } tools(); }
    bowl(k, 1); prog(); draw(); later(); const gata = !J.rest[k]; ev({ bd: 1, cul: gata ? 1 : 0 }); if (gata) colDone(k);
  }
  function colDone(k) { bowl(k); buzz(12); if (J.pus === J.tot) return finish(); SND.col(); let n = k; do n = (n + 1) % J.D.pal.length; while (!J.rest[n]); if (k === sel) { md = ""; pick(n); hint(f(L.sCol, { n: k + 1, m: n + 1 })); } }
  function wrong(i) { G.q = 0; tr.set(i, performance.now()); SND.no(); hint(f(L.sw, { n: J.c[i] + 1 })); draw(); }
  function fist(i) { arm = false; G.pm--; const r = M.pumn(J, i, 60), k = J.c[i], me = gen; hint(""); r.forEach((c, q) => { if (q % 3 === 0) setTimeout(() => { if (me === gen) SND.bead(c[1]); }, c[1] * 35); }); r.forEach(c => put(c[0], c[1] * 35, 1)); tools(); if (fz === "pune" && J.rest[k]) pick(k); }

  function finish() {   // ultima mărgea: rezultatul se scrie acum; călcatul e doar bucurie
    if (fz !== "pune" && fz !== "gol") return; fz = "gol"; md = ""; clearTimeout(tS); tS = 0; const a = album(), me = gen; nw = a.indexOf(G.k) < 0; if (nw) { a.push(G.k); set("mz_alb", a); }
    set("mz_games", (get("mz_games", 0) || 0) + 1); if (J.D.m === 2) set("mz_big", (get("mz_big", 0) || 0) + 1); if (G.sr > (get("mz_sir", 0) || 0)) set("mz_sir", G.sr);
    if (mod === "zi") { del("mz_Z"); set("mz_day", { d: G.d, t: G.el, h: G.h, k: G.k, sr: G.sr }); set("mz_days", (get("mz_days", 0) || 0) + 1); let hh = get("hist", []); if (!Array.isArray(hh)) hh = []; if (hh.indexOf(G.d) < 0) { hh.push(G.d); set("hist", hh.sort().slice(-60)); } }
    else { const F = obj("mz_F"); delete F[G.k]; set("mz_F", F); }
    evGo({ won: 1, lvl: J.D.m, t: G.el, h: G.h }); SND.win(); buzz([15, 50, 25]); setTimeout(() => { if (me === gen) iron(); }, RM ? 100 : 700);
  }

  // ---------- fierul de călcat ----------
  $("fier").innerHTML = '<path d="M60 4C84 24 98 52 98 84c0 14-6 22-16 24H38c-10-2-16-10-16-24C22 52 36 24 60 4z" fill="#8f86e0"/><path d="M60 13c18 17 30 42 30 69 0 9-4 15-11 17H41c-7-2-11-8-11-17 0-27 12-52 30-69z" fill="#bdb4f7"/><rect x="47" y="40" width="26" height="62" rx="13" fill="#6d63c0"/><rect x="50" y="42" width="20" height="56" rx="10" fill="#ff9fbd"/><rect x="54" y="47" width="5" height="40" rx="2.500" fill="#ffd0de"/><circle cx="60" cy="27" r="5" fill="#ffe08f"/>';
  const fierLa = (x, y) => { $("fier").style.transform = "translate(" + (x - 64) + "px," + (y - 64) + "px)"; }, fas = on => SND.steam(on);
  function iron() { if ($("menu").classList.contains("on")) return; fz = "calca"; arm = false; TP = J.c.map(() => 0); $("unelte").hidden = $("boluri").hidden = true; $("calc").hidden = false; $("calP").style.transform = "translateX(-100%)"; measure(); go(all(), 400); hint(L.sIron, true); fierLa(W / 2, H / 2); $("fier").classList.add("on"); }
  function ironAt(a, b) {
    if (tt) { V = tt.b; tt = null; } fas(1); fierLa(b.x, b.y); const R = Math.max(44, V.s * 2.2), n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 16)); let t = 0;
    for (let q = 1; q <= n; q++) { const x = a.x + (b.x - a.x) * q / n, y = a.y + (b.y - a.y) * q / n; for (let i = 0; i < J.c.length; i++) if (J.c[i] >= 0 && TP[i] < 1) { const u = Math.hypot(V.x + (i % J.w + .5) * V.s - x, V.y + (Math.floor(i / J.w) + .5) * V.s - y) / R; if (u < 1) TP[i] = Math.min(1, TP[i] + .16 * (1.25 - u)); } }
    if (!RM && Math.random() < .4) ab.push({ x: b.x + Math.random() * 60 - 30, y: b.y - 30, v: Math.random() * 2 - 1, t: performance.now() }); for (let i = 0; i < J.c.length; i++) if (J.c[i] >= 0) t += TP[i]; t /= J.tot; $("calP").style.transform = "translateX(" + Math.min(0, t / .93 * 100 - 100) + "%)"; if (t >= .93) melt(); draw();
  }
  function melt() {   // restul se topește singur
    if (fz !== "calca") return; fz = "topit"; md = ""; fas(0); $("fier").classList.remove("on"); const me = gen, t0 = performance.now(), v = TP.slice();
    (function pas(t) { if (me !== gen || fz !== "topit") return; const u = RM ? 1 : Math.max(0, Math.min(1, (t - t0) / 450)); for (let i = 0; i < v.length; i++) TP[i] = v[i] + (1 - v[i]) * u; draw(); if (u < 1) requestAnimationFrame(pas); else { hint(L.pics[G.k], true); SND.done(); confetti(); setTimeout(() => { if (me === gen && !$("menu").classList.contains("on")) { fz = ""; showEnd(true); } }, RM ? 300 : 900); } })(t0);
  }
  $("autoBtn").onclick = function () {
    if (fz !== "calca") return; if (RM) return melt(); const me = gen, t0 = performance.now(), h = J.h * V.s, cale = u => { const r = u * 5, k = Math.min(4, Math.floor(r)), q = r - k; return { x: V.x + J.w * V.s * (k % 2 ? 1 - q : q), y: V.y + h * (.1 + .2 * k) }; }; if (tt) { V = tt.b; tt = null; } let a = cale(0); this.disabled = true; fas(1);
    (function pas(t) { if (me !== gen || fz !== "calca") return; const u = Math.max(0, (t - t0) / 2400), b = cale(Math.min(.999, u)); ironAt(a, b); a = b; if (u < 1) requestAnimationFrame(pas); else melt(); })(t0);
  };
  function confetti() { if (RM || !document.body.animate) return; const o = $("loc"), R = Math.random; for (let q = 0; q < 30; q++) { const e = document.createElement("i"), a = R() * 6.28, r = 80 + R() * 170, x = Math.cos(a) * r, y = Math.sin(a) * r * .8; e.className = "conf"; e.style.borderColor = J.D.pal[q % J.D.pal.length]; e.style.left = W / 2 + "px"; e.style.top = H / 2 + "px"; o.appendChild(e); e.animate([{ transform: "translate(0,0) scale(.5)", opacity: 0 }, { opacity: 1, offset: .1 }, { transform: "translate(" + x + "px," + (y - 30) + "px)", opacity: 1, offset: .55 }, { transform: "translate(" + x * 1.1 + "px," + (y + 110) + "px) scale(.9)", opacity: 0 }], { duration: 1200 + R() * 500, easing: "cubic-bezier(.23,1,.32,1)" }).onfinish = () => e.remove(); } }

  function showEnd(fresh) {
    $("winT").textContent = L.pics[G.k]; tablou($("winPic"), G.k, "gata", 460); $("winPic").setAttribute("aria-label", L.pics[G.k]); $("winP").textContent = mod === "zi" ? L.day : L.free + ", " + L.sz[J.D.m]; $("winN").innerHTML = fresh && nw ? "<i></i>" : ""; if (fresh && nw) $("winN").firstChild.textContent = L.newP;
    [[L.time, mmss(G.el)], [L.row, G.sr], [L.hin, G.h]].forEach((x, k) => { $("w" + (k + 1) + "L").textContent = x[0]; $("w" + (k + 1)).textContent = x[1]; }); $("againBtn").textContent = mod === "zi" ? L.free : L.nextD;
    $("pdRes").className = ""; $("pdRes").innerHTML = ""; if (mod === "zi" && window.PDAY) PDAY.result($("pdRes"), { g: "mozaic", v: "", a: G.el, b: G.h, d: G.d }); $("winMod").classList.add("on"); shB = shP = null; try { prep(); } catch (e) {}
  }
  $("againBtn").onclick = () => begin("liber", mod === "zi" ? {} : { lv: J.D.m });
  function redo() { const el = G.el, h = G.h, hb = G.hb; if (mod === "zi") del("mz_Z"); else { const F = obj("mz_F"); delete F[G.k]; set("mz_F", F); } G = null; const z = mod === "zi"; begin(mod, { fresh: true, k: J.D.k }); if (z) { G.el = el; G.h = h; G.hb = hb; clock(); tools(); } }   // la provocarea zilei timpul și indiciile rămân, ca să fie cinstit
  function askRedo() { if (!live() || !J.pus) return; $("giveP").textContent = L.redoP; $("giveMod").classList.add("on"); }
  $("giveN").onclick = () => $("giveMod").classList.remove("on"); $("giveY").onclick = () => { $("giveMod").classList.remove("on"); redo(); };

  // ---------- trimiterea rezultatului ----------
  let shP = null, shB = null; const here = () => new URL("./", location.href).href.replace(/index\.html$/, "");
  function prep() {   // la provocarea zilei, doar o parte din mărgele: nu stricăm surpriza nimănui
    if (!window.PSHARE || !G) return null; const g0 = G, zi = mod === "zi", im = document.createElement("canvas"); let r = 7; tablou(im, G.k, zi ? "" : "gata", 900, zi ? J.c.map((_, i) => (r = (r * 73 + i * 31 + 11) % 997) % 5 < 2) : null, true);
    const p = shP = PSHARE.card({ sub: L.name + " · " + (zi ? L.day : L.free), bodyH: 580, draw: (g, x, y, w) => { const Z = 560, X = x + (w - Z) / 2, Y = y + 10, r = 34; g.save(); g.beginPath(); g.moveTo(X + r, Y); g.arcTo(X + Z, Y, X + Z, Y + Z, r); g.arcTo(X + Z, Y + Z, X, Y + Z, r); g.arcTo(X, Y + Z, X, Y, r); g.arcTo(X, Y, X + Z, Y, r); g.closePath(); g.clip(); g.drawImage(im, X, Y, Z, Z); g.restore(); }, big: zi ? mmss(g0.el) : L.pics[g0.k], unit: "", q: L.q, link: here() }); p.then(b => { if (shP === p) shB = b; }, () => { if (shP === p) shP = null; }); return p;
  }
  $("shareBtn").onclick = () => { const x = f(mod === "zi" ? L.inviteD : L.inviteF, { t: mmss(G.el) }) + "\n" + here(); if (window.PSHARE) PSHARE.send({ blob: shB || shP || prep(), text: x, name: "pastelo-mozaic.png" }); else if (navigator.clipboard) navigator.clipboard.writeText(x).then(() => toast(L.copied)); };

  // ---------- sunet: note scurte, făcute aici; muzica e cea comună (shared/calm.js) ----------
  const SND = (function () {
    let ac = null, sfxG, musG, calm = null, last = 0, ab = null; const P = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86, 88];
    const vol = k => { const v = get(k, 1); return typeof v === "number" ? Math.max(0, Math.min(1, v)) : 1; }, ok = k => get(k, true) !== false;
    function ctx() { if (ac) return ac; const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); const c = ac.createDynamicsCompressor(); c.connect(ac.destination); sfxG = ac.createGain(); sfxG.connect(c); musG = ac.createGain(); musG.gain.value = 0; musG.connect(c); if (window.PCALM) calm = PCALM.create(ac, musG); levels(); return ac; }
    function levels() { if (!ac) return; sfxG.gain.setTargetAtTime(ok("sfx") ? .5 * vol("sfxVol") : 0, ac.currentTime, .02); musG.gain.setTargetAtTime(ok("mus") ? .9 * vol("musVol") : 0, ac.currentTime, .3); }
    function tone(m, t, g, len, part, tip) { (part || [[1, 1], [3, .12]]).forEach(p => { const o = ac.createOscillator(), a = ac.createGain(); o.type = tip || "sine"; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12) * p[0]; a.gain.setValueAtTime(.001, t); a.gain.exponentialRampToValueAtTime(Math.max(.0011, g * p[1]), t + .006); a.gain.exponentialRampToValueAtTime(.001, t + len / (p[0] > 1 ? 2.5 : 1)); o.connect(a); a.connect(sfxG); o.start(t); o.stop(t + len + .05); }); }
    function sfx(fn) { if (!ok("sfx") || vol("sfxVol") === 0 || !ctx()) return; if (ac.state === "suspended") ac.resume(); fn(ac.currentTime); }
    return {
      bead: q => { const n = performance.now(); if (n - last < 30) return; last = n; sfx(t => { tone(100 + Math.random() * 3, t, .05, .03, [[1, 1]], "triangle"); tone(P[2 + q % 10], t + .004, .085, .16); }); }, tic: () => sfx(t => tone(78, t, .04, .08, [[1, 1]])), no: () => sfx(t => { tone(57, t, .1, .2); tone(54, t + .08, .1, .26); }), pick: k => sfx(t => tone(P[k % 12], t, .09, .25)),
      jar: () => sfx(t => [3, 5, 7, 9].forEach((k, i) => tone(P[k], t + .06 + i * .07, .1, .5))), col: () => sfx(t => [5, 7, 9].forEach((k, i) => tone(P[k], t + .05 + i * .07, .1, .5))), win: () => sfx(t => [2, 3, 5, 7].forEach((k, i) => tone(P[k], t + .08 + i * .1, .11, .7))), done: () => sfx(t => [0, 2, 3, 5, 7, 9].forEach((k, i) => tone(P[k], t + .05 + i * .11, .11, 2.4, [[1, 1], [2.71, .3], [5.15, .1]]))),
      steam: on => { if (!on) { if (ab) { const b = ab; ab = null; b.g.gain.setTargetAtTime(0, ac.currentTime, .08); setTimeout(() => { try { b.s.stop(); } catch (e) {} }, 500); } return; } if (ab || !ok("sfx") || !ctx()) return; const n = ac.sampleRate, b = ac.createBuffer(1, n, n), d = b.getChannelData(0), s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; s.buffer = b; s.loop = true; q.type = "bandpass"; q.frequency.value = 5200; q.Q.value = .6; g.gain.value = 0; g.gain.setTargetAtTime(.07, ac.currentTime, .06); s.connect(q); q.connect(g); g.connect(sfxG); s.start(); ab = { s, g }; },
      levels, music: () => { const want = ok("mus") && vol("musVol") > 0 && !document.hidden; if (want) { if (!ctx()) return; if (ac.state === "suspended") ac.resume(); if (calm) calm.start(); } else if (calm) calm.stop(); levels(); },
      wake: () => { if (ac && ac.state === "suspended" && !document.hidden) ac.resume(); }, hide: () => { if (!ac) return; if (document.hidden) { if (calm) calm.stop(); ac.suspend(); } else { ac.resume(); SND.music(); } }
    };
  })();
  function first() { SND.music(); removeEventListener("pointerdown", first); removeEventListener("keydown", first); }
  addEventListener("pastelo-audio", () => { if (get("mus", true) !== false) SND.music(); }); addEventListener("pointerdown", first); addEventListener("keydown", first); addEventListener("pointerup", () => SND.wake()); document.addEventListener("visibilitychange", () => SND.hide());

  // ---------- degetul: un deget pune (sau mută, dacă pornește din alt loc), două degete măresc; ținut apăsat, ia culoarea ----------
  const deg = new Map(); let md = "", st = null, tL = 0, pin = null;
  const loc = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
  const cell = p => { const x = Math.floor((p.x - V.x) / V.s), y = Math.floor((p.y - V.y) / V.s); return x < 0 || y < 0 || x >= J.w || y >= J.h ? -1 : y * J.w + x; };
  function pinch() { const [a, b] = [...deg.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }
  cv.addEventListener("pointerdown", e => {
    if (!J || e.pointerType === "mouse" && e.button) return; e.preventDefault(); if (e.isPrimary) deg.clear(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} const p = loc(e); deg.set(e.pointerId, p); clearTimeout(tL);
    if (fz === "calca") { md = "calca"; ironAt(p, p); return; } if (fz === "" && TP) { $("winMod").classList.add("on"); return; } if (!live()) return;
    if (deg.size === 2) { md = "pin"; if (tt) { V = tt.b; tt = null; } pin = pinch(); pin.v = V; return; } if (deg.size > 2) return; if (tt) { V = tt.b; tt = null; zbtn(); }
    const i = cell(p); st = { p, i, v: V }; if (arm) { md = "arm"; return; } if (e.pointerType !== "mouse" && V.s < 14 && near() > V.s + 1) { md = "mic"; return; }   // prea mic pentru deget: atingerea apropie
    if (M.liber(J, i) && J.c[i] === sel) { md = "pune"; put(i); return; }
    md = "tap"; if (M.liber(J, i)) tL = setTimeout(() => { if (md === "tap") { md = ""; pick(J.c[i]); SND.pick(J.c[i]); buzz(10); hint(f(L.sPick, { n: J.c[i] + 1 })); } }, 380);
  });
  cv.addEventListener("pointermove", e => {
    if (!deg.has(e.pointerId)) return; const p = loc(e), o = deg.get(e.pointerId); deg.set(e.pointerId, p); if (md === "calca") return ironAt(o, p); if (!live()) return;
    if (md === "pin" && deg.size === 2) { const q = pinch(), s = Math.max(fit, Math.min(SMAX(), pin.v.s * q.d / pin.d)), z = s / pin.v.s; V = hold({ s, x: q.x - (pin.x - pin.v.x) * z, y: q.y - (pin.y - pin.v.y) * z }); zbtn(); draw(); return; }
    if (md === "pune") { const n = Math.max(1, Math.ceil(Math.hypot(p.x - o.x, p.y - o.y) / (V.s * .4))); for (let q = 1; q <= n && md === "pune"; q++) { const i = cell({ x: o.x + (p.x - o.x) * q / n, y: o.y + (p.y - o.y) * q / n }); if (M.liber(J, i) && J.c[i] === sel) put(i); } return; }
    if ((md === "tap" || md === "mic" || md === "arm") && Math.hypot(p.x - st.p.x, p.y - st.p.y) > 8) { clearTimeout(tL); md = "pan"; } if (md === "pan") { V = hold({ s: V.s, x: st.v.x + p.x - st.p.x, y: st.v.y + p.y - st.p.y }); draw(); }
  });
  function up(e) {
    if (!deg.delete(e.pointerId)) return; clearTimeout(tL); const m = md; if (m === "calca") { if (!deg.size) { fas(0); md = ""; } return; } if (deg.size) { md = "gol"; return; } md = ""; if (e.type === "pointercancel" || !live() || !st) return; const i = st.i;
    if (m === "mic") { const s = near(); go({ s, x: W / 2 - (st.p.x - V.x) / V.s * s, y: H / 2 - (st.p.y - V.y) / V.s * s }); } else if (m === "arm") { if (M.liber(J, i)) fist(i); else { arm = false; tools(); hint(L.sOff); } } else if (m === "tap" && M.liber(J, i)) wrong(i);
  }
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); cv.addEventListener("contextmenu", e => e.preventDefault());
  cv.addEventListener("wheel", e => { if (!live()) return; e.preventDefault(); if (tt) { V = tt.b; tt = null; } const p = loc(e), s = Math.max(fit, Math.min(SMAX(), V.s * Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * .004))), z = s / V.s; V = hold({ s, x: p.x - (p.x - V.x) * z, y: p.y - (p.y - V.y) * z }); zbtn(); draw(); }, { passive: false });
  $("boluri").onclick = e => { const b = e.target.closest(".bol"); if (b && live()) { pick(+b.dataset.k); SND.pick(+b.dataset.k); } };
  $("zmBtn").onclick = () => { if (!live()) return; SND.tic(); if ((tt ? tt.b.s : V.s) > fit + .5) return go(all()); const i = M.aproape(J, sel, J.w / 2, J.h / 2); go(at(i % J.w + .5, Math.floor(i / J.w) + .5, near())); };
  $("fistBtn").onclick = () => { if (!live()) return; SND.tic(); if (!G.pm) return hint(f(L.sNeed, { n: JAR() - G.br })); arm = !arm; tools(); hint(arm ? L.sArm : "", arm); };
  $("hintBtn").onclick = () => { if (!live() || hintsLeft() <= 0) return; if (tt) { V = tt.b; tt = null; } const i = M.aproape(J, sel, (W / 2 - V.x) / V.s, (H / 2 - V.y) / V.s); if (i < 0) return; if (baseH() <= 0 && PCH.take()) G.hb++; G.h++; plus30(); tools(); save(); go(at(i % J.w + .5, Math.floor(i / J.w) + .5, Math.max(V.s, near()))); pu = { i, t: performance.now() + 150 }; SND.pick(8); };
  addEventListener("keydown", e => { if (!live() || anyMenu() || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || "")) return; const k = e.key; if (/^[0-9]$/.test(k)) { const n = k === "0" ? 9 : +k - 1; if (n < J.D.pal.length) pick(n); } else if (k === "+" || k === "=" || k === "-") { if ((k === "-") === (V.s > fit + .5)) $("zmBtn").click(); } });

  // ---------- texte ----------
  const T = (i, s) => { $(i).textContent = s; }, A = (i, s) => $(i).setAttribute("aria-label", s);
  T("h1t", L.name); T("mTitle", L.name); T("giveT", L.redo + "?"); T("giveY", L.redo); T("giveN", L.no); T("shareBtn", L.share); A("homeBtn2", L.menu); $("homeBtn2").title = L.menu; T("helpT", L.helpT); T("helpOk", L.ok); T("abX", L.close); T("pzX", L.close); T("pzA", L.againD); T("abT", L.pan); T("autoBtn", L.auto); A("cv", L.board); A("prg", L.beads); A("mSet", L.set); A("setBtn", L.set); A("mBack", L.all); A("home", L.menu); A("helpBtn", L.helpT); A("boluri", L.beads);
  ["<canvas></canvas>", ic("mare"), ic("borcan"), ic("fier"), ic("bec")].forEach((x, i) => { const li = document.createElement("li"); li.innerHTML = "<span aria-hidden='true'>" + x + "</span><div></div>"; li.lastChild.textContent = L.h[i]; $("helpL").appendChild(li); }); bowlCv($("helpL").querySelector("canvas"), 1, "#ffb3c4");
  document.querySelectorAll(".mod").forEach(m => { if (m.id === "winMod") return; m.addEventListener("click", e => { if (e.target === m || e.target.hasAttribute("data-close")) m.classList.remove("on"); }); });
  const openHelp = () => $("helpMod").classList.add("on"); $("helpBtn").onclick = $("mHelp").onclick = openHelp;

  // ---------- setări; ceasul stă cât e deschis un meniu ----------
  const anyMenu = () => !!document.querySelector(".psMod.on, .mod.on, .plMod.on, #menu.on, .pdMod, .pchM.on, body.adOn");
  setInterval(() => { if (!live() || document.hidden || anyMenu()) return; G.el++; clock(); if (G.el % 10 === 0) later(); }, 1000);
  if (window.PSHOP) { PSHOP.init({ getLang: () => window.PL ? PL.base : "ro", setLang: v => { if (window.PL && PL.set) PL.set(v); else { set("lang", v); location.reload(); } }, toast, audio: true, onAudio: k => { if (k === "mus") SND.music(); else SND.levels(); }, onChange: () => look(), dots: ["setBtn", "mSet"], home: "../index.html", onMenu: () => showMenu(), inGame: () => !$("menu").classList.contains("on"), onRestart: askRedo, canRestart: () => !!(G && fz === "pune" && J.pus) }); $("setBtn").onclick = $("mSet").onclick = () => PSHOP.openSettings(); }
  function look() { tema(); draw(); if ($("menu").classList.contains("on")) paintMenu(); }
  new MutationObserver(() => requestAnimationFrame(look)).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "style", "data-pt"] }); matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", look);

  // ---------- meniul jocului ----------
  L.sz.forEach((x, l) => { const b = document.createElement("button"); b.type = "button"; b.textContent = x; b.onclick = () => { set("mz_l", l); paintFree(); }; $("lvls").appendChild(b); });
  function paintFree() { const l = lvl(), F = obj("mz_F"), c = Object.keys(F).reverse().filter(k => DS[k] && DS[k].m === l && saved(k))[0]; T("cFp", L.szP[l]); [].forEach.call($("lvls").children, (b, i) => { b.classList.toggle("on", i === l); b.setAttribute("aria-pressed", i === l); }); T("cFgo", c ? L.cont + " · " + pct(saved(c)) + "%" : L.play); tablou($("thF"), c || nextPic(l), "", 184, c ? M.desfa(saved(c).p, DS[c].w * DS[c].h) : null); }
  function paintMenu() {
    const d = dayKey(), a = album(); let o = get("mz_day", null), v = saved(); if (o && o.d !== d) o = null; const k = dayPic(d); if (v && (v.d !== d || v.k !== k)) v = null;
    tablou($("mini"), "vulpe", "gata", 300); T("mSub", L.sub); T("cZt", L.day); T("cZp", L.dayP); T("cZl", o ? mmss(o.t) : ""); T("cZgo", o ? L.see : v ? L.cont + " · " + pct(v) + "%" : L.play); tablou($("thZ"), k, o ? "gata" : "", 184, v ? M.desfa(v.p, DS[k].w * DS[k].h) : null);
    T("cFt", L.free); T("cFl", ""); paintFree(); T("cAt", L.pan); T("cAp", L.panP); T("cAl", f(L.albN, { n: a.length, m: MZD.length })); T("cAgo", L.panO); tablou($("thA"), a[a.length - 1] || "pisica", a.length ? "gata" : "", 184); T("mHelp", "? " + L.helpT);
  }
  function showMenu() { try { sessionStorage.removeItem("pst_scr_mz"); } catch (e) {} save(); evGo(); fas(0); gen++; if (fz !== "pune") fz = ""; ["giveMod", "winMod", "albMod", "picMod"].forEach(i => $(i).classList.remove("on")); tema(); paintMenu(); PCH.paint(); $("menu").classList.add("on"); $("menu").scrollTop = 0; fz = ""; }
  function hideMenu() { $("menu").classList.remove("on"); }
  let IO = null;
  $("cAgo").onclick = function () {   // panoul: toate desenele, pe mărimi; se desenează numai cele care se văd
    const a = album(), F = obj("mz_F"), g = $("gal"); T("abP", L.panP); g.textContent = ""; if (IO) IO.disconnect(); const pic = e => { const k = e.dataset.k, v = saved(k); tablou(e.firstChild, k, a.indexOf(k) >= 0 ? "gata" : "", 220, v && a.indexOf(k) < 0 ? M.desfa(v.p, DS[k].w * DS[k].h) : null); }; IO = window.IntersectionObserver ? new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { IO.unobserve(x.target); pic(x.target); } }), { root: null, rootMargin: "120px" }) : null;
    L.sz.forEach((t, m) => { const l = MZD.filter(d => d.m === m), h = document.createElement("h4"), q = document.createElement("div"); h.innerHTML = "<b></b><span></span>"; h.firstChild.textContent = t; h.lastChild.textContent = l.filter(d => a.indexOf(d.k) >= 0).length + " / " + l.length; q.className = "gpz"; g.appendChild(h); g.appendChild(q);
      l.forEach(d => { const e = document.createElement("button"), ok = a.indexOf(d.k) >= 0, v = F[d.k] && saved(d.k); e.type = "button"; e.className = "pz"; e.dataset.k = d.k; e.innerHTML = "<canvas></canvas><b></b>"; e.children[1].textContent = ok ? L.pics[d.k] : L.surp; if (v) { const p = document.createElement("div"); p.className = "prg"; p.innerHTML = "<i></i>"; p.firstChild.style.transform = "translateX(" + (pct(v) - 100) + "%)"; e.appendChild(p); } e.onclick = () => { if (!ok || v) { $("albMod").classList.remove("on"); hideMenu(); begin("liber", { k: d.k }); } else { tablou($("pzP"), d.k, "gata", 620); A("pzP", L.pics[d.k]); T("pzT", L.pics[d.k]); $("pzA").onclick = () => { ["picMod", "albMod"].forEach(i => $(i).classList.remove("on")); hideMenu(); begin("liber", { k: d.k, fresh: true }); }; $("picMod").classList.add("on"); } }; q.appendChild(e); if (IO) IO.observe(e); else pic(e); }); });
    $("albMod").classList.add("on");
  };
  document.addEventListener("DOMContentLoaded", () => { if (window.PDAY) PDAY.pill($("cZgo"), () => PDAY.open({ g: "mozaic", v: "" })); });
  PCH.init({ g: "mozaic", after: $("cZ"), won: () => tools(), go: m => { hideMenu(); if (m.k === "day") return begin("zi"); begin("liber", { lv: lvl() }); } });
  $("cZgo").onclick = () => { hideMenu(); begin("zi"); }; $("cFgo").onclick = () => { hideMenu(); begin("liber"); }; $("home").onclick = e => { e.preventDefault(); showMenu(); }; $("homeBtn2").onclick = showMenu;

  addEventListener("resize", measure); if (window.ResizeObserver) new ResizeObserver(measure).observe($("loc")); addEventListener("pagehide", () => { save(); evGo(); }); document.addEventListener("visibilitychange", () => { if (document.hidden) { save(); evGo(); fas(0); } });
  const qm = (location.search.match(/[?&]m=(day|free)\b/) || [])[1]; let scr = null; try { scr = JSON.parse(sessionStorage.getItem("pst_scr_mz") || "null"); } catch (e) {}
  if (qm) begin(qm === "day" ? "zi" : "liber"); else if (scr && scr.d === dayKey() && (scr.m === "zi" || scr.m === "liber" && saved(scr.k))) begin(scr.m, { k: scr.k }); else showMenu();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (J && !$("menu").classList.contains("on")) { bowls(); draw(); } });
  if (!get("mz_help", false)) { set("mz_help", true); setTimeout(openHelp, 400); }
  if (/[?&]test\b/.test(location.search)) window.__mz = { tablou, G: () => G, J: () => J, V: () => V, fit: () => fit, fz: () => fz, sel: () => sel, begin, put, pick, iron, tp: () => TP, L };
})();
