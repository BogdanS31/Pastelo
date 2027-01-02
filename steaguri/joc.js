/* Pastelo – Steaguri. Vezi steagul și găsești țara pe glob (globul, harta, numele și regulile țărilor sunt cele de la Pe fir, din ../pefir/), sau alegi repede numele din patru.
   Chei: pst_sg_Z și pst_sg_F (jocul zilei și cel liber, începute): { d, l țările, i, p puncte, r [puncte pe steag], ind indicii deschise, fr din ele gratis, vede, gr [greșite], t secunde },
   sg_day { d, a puncte, t secunde, g ghicite, l, r }, sg_days, sg_games, sg_alb { țară: 1 }, sg_rec, sg_recr recordul la Rapid, sg_niv { nr 0–39: stele } nivelurile pe timp, sg_vn și sg_vf steagurile văzute de curând, sg_help, pst_bk_steaguri (indicii din misiuni și cadouri). */
(function () {
  "use strict";
  function innoieste() { try { var n = +sessionStorage.getItem("pst_mix") || 0; if (n < 3) { sessionStorage.setItem("pst_mix", n + 1); fetch("../version.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) { return Promise.all(["../pefir/harta.js", "../pefir/motor.js", "../pefir/earcut.js", "../pefir/glob3d.js", "../pefir/glob.js", "../pefir/stil.css", "motor.js", "texte.js", "joc.js", "stil.css"].map(function (f) { return fetch(f + "?v=" + j.v, { cache: "reload" }); })).then(function () { var u = new URL(location.href); u.searchParams.set("v", j.v); location.replace(u.href); }); }); } } catch (e) {} }
  if (!window.PFM || PFM.API !== 2 || !window.PGLOB || !window.SGM || SGM.API !== 1 || !window.SGTX) return innoieste();   // pagină și fișiere din versiuni diferite: luăm totul din nou
  var $ = function (i) { return document.getElementById(i); }, M = PFM, X = SGM, LG = (window.PL && PL.code) || "ro", LOC = (window.PL && PL.loc) || "ro-RO"; if (!SGTX[LG]) LG = "en"; var L = SGTX[LG];
  function get(k, d) { try { var v = localStorage.getItem("pst_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem("pst_" + k, JSON.stringify(v)); } catch (e) {} }
  function del(k) { try { localStorage.removeItem("pst_" + k); } catch (e) {} }
  var th = get("uitheme", "auto"); if (th !== "auto") document.documentElement.setAttribute("data-theme", th);
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches || get("lite", false) === true, H = M.H, PV, GL, J = null, Q = null, ST = {}, gen = 0, st = { ales: null, bun: null, gr: [], tinta: null };
  function f(s, o) { return s.replace(/\{(\w)\}/g, function (m, k) { return k in o ? o[k] : m; }); }
  function dayKey() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function mmss(s) { s = Math.floor(s); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  function buzz(p) { if (navigator.vibrate && get("vib", true) !== false) try { navigator.vibrate(p); } catch (e) {} }
  function toast(s) { var t = $("toast"); t.textContent = s; t.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(function () { t.classList.remove("on"); }, 2200); }
  function modal(i, on) { $(i).classList.toggle("on", on); }
  function lista(k) { var a = get(k, []); return Array.isArray(a) ? a : []; }
  function album() { var o = get("sg_alb", {}), r = {}; if (o && typeof o === "object") STEAGURI.forEach(function (t) { if (o[t[0]]) r[t[0]] = 1; }); return r; }
  function esc(s) { var d = document.createElement("i"); d.textContent = s; return d.innerHTML.replace(/"/g, "&quot;"); }

  // ---------- sunetele: note din scara comună, ca muzica de fundal să se potrivească ----------
  var SND = (function () {
    var ac, sfxG, musG, calm, P = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86, 88];   // aceleași note ca PCALM.PENTA, cu încă două
    function vol(k) { var v = get(k, 1); return typeof v === "number" ? Math.max(0, Math.min(1, v)) : 1; }
    function ok(k) { return get(k, true) !== false; }
    function ctx() { if (ac) return ac; var A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); var c = ac.createDynamicsCompressor(); c.connect(ac.destination); sfxG = ac.createGain(); sfxG.connect(c); musG = ac.createGain(); musG.gain.value = 0; musG.connect(c); if (window.PCALM) calm = PCALM.create(ac, musG); levels(); return ac; }
    function levels() { if (!ac) return; sfxG.gain.setTargetAtTime(ok("sfx") ? .5 * vol("sfxVol") : 0, ac.currentTime, .02); musG.gain.setTargetAtTime(ok("mus") ? .9 * vol("musVol") : 0, ac.currentTime, .3); }
    function tone(m, t, g, len, part) { (part || [[1, 1], [3, .12]]).forEach(function (p) { var o = ac.createOscillator(), a = ac.createGain(); o.type = "sine"; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12) * p[0]; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g * p[1], t + .008); a.gain.exponentialRampToValueAtTime(.0004, t + len); o.connect(a); a.connect(sfxG); o.start(t); o.stop(t + len + .05); }); }
    function sfx(fn) { if (!ok("sfx") || vol("sfxVol") === 0 || !ctx()) return; if (ac.state === "suspended") ac.resume(); fn(ac.currentTime); }
    return {
      tic: function () { sfx(function (t) { tone(P[7], t, .1, .12); }); }, foaie: function () { sfx(function (t) { tone(P[4], t, .12, .22); tone(P[6], t + .06, .12, .3); }); },
      bun: function () { sfx(function (t) { [4, 6, 8, 10].forEach(function (k, i) { tone(P[k], t + i * .075, .17, .8); }); }); }, rau: function () { sfx(function (t) { tone(P[2] - 12, t, .24, .3); tone(P[0] - 12, t + .11, .24, .42); }); },
      win: function () { sfx(function (t) { [2, 4, 5, 7, 9, 11].forEach(function (k, i) { tone(P[k], t + i * .1, .15, 1.4); }); }); },
      levels: levels, music: function () { var want = ok("mus") && vol("musVol") > 0 && !document.hidden; if (want) { if (!ctx()) return; if (ac.state === "suspended") ac.resume(); levels(); if (calm) calm.start(); } else if (calm) { levels(); calm.stop(); } },
      wake: function () { if (ac && ac.state === "suspended" && !document.hidden) ac.resume(); }, hide: function () { if (!ac) return; if (document.hidden) { if (calm) calm.stop(); ac.suspend && ac.suspend(); } else { ac.resume && ac.resume(); SND.music(); } }
    };
  })();
  function primul() { SND.music(); removeEventListener("pointerdown", primul); removeEventListener("keydown", primul); }
  addEventListener("pastelo-audio", function () { if (get("mus", true) !== false) SND.music(); }); addEventListener("pointerdown", primul); addEventListener("keydown", primul); addEventListener("pointerup", SND.wake); document.addEventListener("visibilitychange", SND.hide);

  // ---------- steagurile ----------
  function sursa(c) { var x = ST[c][3]; return x[0] === "<" ? "data:image/svg+xml," + encodeURIComponent(x.replace("<svg", '<svg width="640" height="480" preserveAspectRatio="none"')) : x; }
  function steag(c, k, alt) { return '<img class="steag' + (k ? " " + k : "") + '" alt="' + esc(alt || "") + '" draggable="false" src="' + sursa(c) + '">'; }
  function gol() { return '<i class="steag gol">?</i>'; }
  // patru indicii: steagul singur, apoi zona, vecinii și primele litere
  function indiciu(c, k) {
    if (!k) return L.who; if (k === 1) return L.zone[X.ZONE.indexOf(ST[c][2])]; if (k === 3) return f(L.ini, { n: H[c].n.slice(0, 2) });
    var v = H[c].v.filter(function (x) { return H[x]; }), a = v.filter(function (x) { return ST[x]; }); if (!a.length) a = v; a = a.slice(0, 4); if (!a.length) return L.alone;
    return f(v.length === 1 ? L.nb1 : L.nb, { n: a.map(function (x) { return H[x].n; }).join(", ") + (a.length < v.length ? " " + L.oth : "") });
  }

  // ---------- jocul pe glob ----------
  function cheia() { return J.m === "z" ? "sg_Z" : "sg_F"; }
  function salveaza() { if (J && !J.gata) set(cheia(), { d: J.d, l: J.l, i: J.i, p: J.p, r: J.r, ind: J.ind, fr: J.fr, vede: J.vede, gr: J.gr, t: Math.floor(J.t)}); }
  function bun(v) { return v && Array.isArray(v.l) && v.l.length === 5 && v.l.every(function (c) { return ST[c] && H[c]; }) && v.i >= 0 && v.i < 5 && v.ind >= 1 && v.ind <= 4 && Array.isArray(v.gr) && v.gr.every(function (c) { return H[c]; }) && Array.isArray(v.r) && Number.isFinite(v.p) && Number.isFinite(v.t); }
  function nou(m, l) { return { m: m, d: dayKey(), l: l, i: 0, p: 0, r: [], ind: 1, fr: 0, vede: 0, gr: [], t: 0 }; }
  function inceputa(m) { var v = get(m === "z" ? "sg_Z" : "sg_F", null); return bun(v) && (m === "f" || v.d === dayKey()) ? v : null; }
  function incepe(m) {
    gen++; Q = null; var v = inceputa(m), o = get("sg_day", null); if (m === "z" && o && o.d === dayKey() && Array.isArray(o.l)) { ecran("tara"); J = { m: "z", d: o.d, l: o.l, r: o.r || [], p: o.a, t: o.t, i: 5, gata: true, gr: [] }; pasi(); st.ales = st.bun = st.tinta = null; st.gr = []; return rezultat(true); }
    J = v || nou(m, m === "z" ? X.zi(dayKey()) : X.joc(lista("sg_vf"))); J.m = m; J.fr = J.fr || 0; ecran("tara"); glob(); intrebare(); try { sessionStorage.setItem("pst_scr_sg", JSON.stringify({ m: m, d: dayKey() })); } catch (e) {}
  }
  function ecran(n) { $("tara").hidden = n !== "tara"; $("rapid").hidden = n !== "rapid"; $("pasi").hidden = n !== "tara"; $("vieti").hidden = n === "tara"; $("menu").classList.remove("on"); ["winMod", "gataMod", "cautaMod"].forEach(function (i) { modal(i, false); }); }
  function glob() { if (!GL) { GL = PGLOB({ cv: $("cv"), cg: $("cg"), host: $("harta"), H: H, st: st, tap: function (c) { if (c) alege(c); else { st.ales = null; buton(); } } }); window.dispatchEvent(new Event("resize")); } GL.marime(); }
  function pasi() { $("pasi").innerHTML = J.l.map(function (_, i) { return '<i class="' + (i < J.i ? (J.r[i] ? "f" : "x") : i === J.i ? "a" : "") + '"></i>'; }).join(""); $("pct").textContent = J.p; }
  function intrebare() { st.ales = st.bun = null; st.gr = J.gr; st.tinta = J.l[J.i]; spune(""); pasi(); poveste(J.vede); buton(); salveaza(); }
  function poveste(k) {
    J.vede = k; var e = $("pov"); var c = J.l[J.i]; e.innerHTML = steag(c, "", L.flag) + "<span></span>"; e.lastChild.textContent = indiciu(c, k); e.classList.remove("nou"); void e.offsetWidth; e.classList.add("nou"); var n = $("nr"); n.textContent = "";
    [0, 1, 2, 3].forEach(function (i) { if (i > J.ind) return; var b = document.createElement("button"); b.type = "button"; if (i < J.ind) { b.textContent = i + 1; b.className = i === k ? "s" : "d"; b.setAttribute("aria-label", L.more + " " + (i + 1)); b.onclick = function () { SND.tic(); poveste(i); }; } else { var g = PCH.bank() > 0; b.className = "alt"; b.innerHTML = "<span></span> <small></small>"; b.firstChild.textContent = L.more; b.lastChild.textContent = g ? L.free : "−20"; b.onclick = function () { if (st.bun) return; SND.foaie(); if (PCH.bank() > 0 && PCH.take()) J.fr++; J.ind++; poveste(i); salveaza(); }; } n.appendChild(b); });
  }
  function alege(c) { if (!J || st.bun) return; if (J.gr.indexOf(c) >= 0) return spune(f(L.tried, { n: H[c].n })); SND.tic(); st.ales = c; spune(""); buton(); }
  function buton() { var b = $("alege"); b.disabled = !st.ales || !!st.bun; b.textContent = st.ales ? f(L.pick, { n: H[st.ales].n }) : L.tap; if (GL) GL.cere(); }
  function spune(t) { $("spune").textContent = ""; if (t) { var s = document.createElement("span"); s.textContent = t; $("spune").appendChild(s); } }
  function ghiceste() {
    var c = J && J.l[J.i], a = st.ales; if (!a || st.bun || !J || J.gata) return;
    if (a === c) { var pl = J.ind - 1 - J.fr, p = M.puncte(Math.max(0, pl), J.gr.length), un = J.ind === 1 && !J.gr.length; J.p += p; J.r.push(p); SND.bun(); buzz([12, 40, 16]); PCH.ev({ ct: 1, un: un ? 1 : 0 }); return gata(c, p, un); }
    if (X.GEMENE[c] === a) { SND.tic(); st.ales = null; buton(); return spune(f(L.twin, { n: H[a].n })); }   // steaguri aproape la fel: nu e greșeală
    SND.rau(); buzz(30); J.gr.push(a); st.ales = null; if (J.gr.length >= 5) { J.r.push(0); return gata(c, 0); }
    if (GL) { GL.firNou(a); GL.zboara(H[a].lo, H[a].la, GL.V.R, 0, 420); } spune(M.vecini(a, c) ? f(L.near, { n: H[a].n }) : f(L.nope, { n: H[a].n, d: L.dir[M.spre(a, c).k] })); if (J.ind < 4) { J.ind++; poveste(J.ind - 1); } buton(); salveaza();
  }
  function gata(c, p, un) {
    var me = gen, i = J.i, alb = album(), nouT = p && !alb[c], l = GL.LC[c], g = $("gataC"), h; st.bun = c; st.ales = null; spune(""); buton(); if (p) { alb[c] = 1; set("sg_alb", alb); }
    if (J.m === "f") { var v = lista("sg_vf").filter(function (x) { return x !== c; }); v.push(c); set("sg_vf", v); }
    J.i++; J.ind = 1; J.fr = 0; J.vede = 0; J.gr = []; pasi(); $("pasi").children[i].className = p ? "f" : "x"; var fin = J.i >= 5; if (fin) termina(); else salveaza();
    g.innerHTML = steag(c, nouT ? "nou" : "", H[c].n) + "<h3></h3><p></p><button class='big' type='button'></button>"; h = g.querySelector("h3"); h.textContent = p ? H[c].n : f(L.was, { n: H[c].n }); if (p) { var b = document.createElement("b"); b.className = "pl"; b.textContent = "+" + p; h.appendChild(b); }
    g.querySelector("p").textContent = !p ? L.left : (un ? L.first + " " : "") + indiciu(c, 1); var bt = g.querySelector("button"); bt.textContent = fin ? L.res : L.nx; bt.onclick = function () { SND.tic(); modal("gataMod", false); if (fin) rezultat(false); else { GL.acasa(); intrebare(); } };
    // țara găsită rămâne la vedere deasupra foii de jos
    var hr = $("harta").getBoundingClientRect(), W = hr.width, Hh = hr.height, sus = innerHeight - g.offsetHeight - hr.top, lb = innerWidth > innerHeight && innerHeight < 560 ? Math.max(70, sus) : Math.max(90, Math.min(Hh, sus)); GL.zboara(l.lon, l.lat, Math.max(Math.min(GL.rbaza(), lb * .8), Math.min(1300, Math.min(W * .6 / l.w, lb * .66 / l.h))), lb / 2 - Hh / 2, 650);
    setTimeout(function () { if (me === gen && !$("menu").classList.contains("on")) { modal("gataMod", true); bt.focus({ preventScroll: true }); } }, RM ? 60 : 640);
  }
  function termina() {
    J.gata = true; var n = J.r.filter(Boolean).length; J.g = n; set("sg_games", (get("sg_games", 0) || 0) + 1); J.nou = J.p > (get("sg_rec", 0) || 0); if (J.nou) set("sg_rec", J.p); del(cheia()); PCH.ev({ won: 1, pts: J.p, h: 0, t: Math.floor(J.t), cur: J.r.every(function (x) { return x === 100; }) ? 1 : 0, tot: n === 5 ? 1 : 0 });
    if (J.m === "z") { set("sg_day", { d: J.d, a: J.p, t: Math.floor(J.t), g: n, l: J.l, r: J.r }); set("sg_days", (get("sg_days", 0) || 0) + 1); var hh = lista("hist"); if (hh.indexOf(J.d) < 0) { hh.push(J.d); set("hist", hh.sort().slice(-60)); } }
  }
  function stat(l) { l.forEach(function (x, k) { $("w" + (k + 1) + "L").textContent = x[0]; $("w" + (k + 1)).textContent = x[1]; }); }
  function rezultat(vechi) {
    var n = J.r.filter(Boolean).length; $("winT").textContent = J.p + " / 500"; $("winPic").innerHTML = J.l.map(function (c, i) { return J.r[i] ? steag(c, "", H[c].n) : gol(); }).join(""); $("winP").textContent = vechi ? "" : J.nou ? L.best : f(L.rec, { n: get("sg_rec", 0) }); $("winS").innerHTML = "";
    stat([[L.pts, J.p], [L.hit, n + "/5"], [L.time, mmss(J.t)]]); $("againBtn").textContent = J.m === "z" ? L.fT : L.redo; $("againBtn").onclick = function () { incepe("f"); }; $("retryBtn").hidden = true; $("shareBtn").style.display = ""; $("pdRes").className = ""; $("pdRes").innerHTML = ""; if (J.m === "z" && window.PDAY) PDAY.result($("pdRes"), { g: "steaguri", v: "", a: J.p, b: Math.max(5, Math.floor(J.t)), d: J.d });
    share = { m: J.m, p: J.p, g: n, l: J.l.filter(function (_, i) { return J.r[i]; }) }; shareP = shareBlob = null; modal("winMod", true); if (!vechi) SND.win(); try { prepShare(); } catch (e) {}
  }
  $("alege").onclick = ghiceste; $("zP").onclick = function () { GL.plus(); }; $("zM").onclick = function () { GL.minus(); };

  // ---------- caută după nume ----------
  function arataLista() { var l = $("lista"), a = M.cauta($("q").value); l.textContent = ""; a.forEach(function (c) { var b = document.createElement("button"); b.type = "button"; b.textContent = H[c].n; b.onclick = function () { $("q").blur(); modal("cautaMod", false); alege(c); var k = GL.LC[c]; GL.zboara(k.lon, k.lat, Math.min(1200, Math.max(GL.rbaza(), GL.latime() * .3 / Math.max(k.w, k.h))), 0, 650); }; l.appendChild(b); }); if (!a.length) { var p = document.createElement("p"); p.textContent = L.none; l.appendChild(p); } }
  $("cautaB").onclick = function () { if (!J || J.gata || st.bun) return; SND.tic(); $("q").value = ""; arataLista(); modal("cautaMod", true); $("lista").scrollTop = 0; $("q").focus({ preventScroll: true }); }; $("q").oninput = arataLista; $("q").onkeydown = function (e) { if (e.key === "Enter") { var b = $("lista").querySelector("button"); if (b && $("q").value.trim()) b.click(); } };

  // ---------- rapid: alegi numele din patru; trei greșeli și gata ----------
  function inima(p) { return '<svg viewBox="0 0 24 24" class="' + (p ? "" : "g") + '" aria-hidden="true"><path d="M12 20.500s-8-4.900-8-10.700A4.600 4.600 0 0 1 12 7a4.600 4.600 0 0 1 8 2.800c0 5.800-8 10.700-8 10.700z" fill="var(--firl)"/></svg>'; }
  function rapid() { gen++; J = null; Q = { l: X.rapid(), i: 0, v: 3, p: 0, o: false, me: gen }; ecran("rapid"); unSteag(); tine({ m: "s", d: dayKey() }); }
  function tine(o) { try { sessionStorage.setItem("pst_scr_sg", JSON.stringify(o)); } catch (e) {} }
  function vieti() { var n = Q.niv; $("vieti").innerHTML = n ? "" : [0, 1, 2].map(function (k) { return inima(k < Q.v); }).join(""); if (n) $("vieti").removeAttribute("aria-label"); else $("vieti").setAttribute("aria-label", L.lives + ": " + Q.v); $("pct").textContent = n ? Q.p + " / " + n.n : Q.p; $("timp").hidden = !n; }
  function unSteag() {
    var c = Q.l[Q.i], b = $("rv"), inv = Q.niv && Q.niv.inv; Q.o = false; vieti(); b.className = inv ? "inv" : ""; b.textContent = ""; $("rs").innerHTML = inv ? "<p></p>" : steag(c, "", L.flag); if (inv) $("rs").firstChild.textContent = f(L.findF, { n: H[c].n });
    X.variante(c).forEach(function (x, k) { var e = document.createElement("button"); e.type = "button"; if (inv) { e.innerHTML = steag(x); e.setAttribute("aria-label", L.flag + " " + (k + 1)); } else e.textContent = H[x].n; e.dataset.c = x; e.onclick = function () { raspuns(e, x, c); }; b.appendChild(e); });
  }
  function raspuns(b, x, c) {
    if (!Q || Q.o) return; Q.o = true; var q = Q, ok = x === c; [].forEach.call($("rv").children, function (e) { e.className = e.dataset.c === c ? "da" : e === b ? "nu" : "st"; });
    if (ok) { Q.p++; var a = album(); a[c] = 1; set("sg_alb", a); SND.bun(); PCH.ev({ tl: 1 }); } else { SND.rau(); buzz(30); if (Q.niv) { Q.g++; Q.l.push(c); Q.t = Math.max(0, Q.t - 3); minus(); } else Q.v--; } vieti(); if (Q.niv) bara();
    if (Q.niv && ok && Q.p >= Q.niv.n) { setTimeout(function () { if (Q === q && q.me === gen) nivelGata(true); }, 500); return; }
    setTimeout(function () { if (Q !== q || q.me !== gen) return; Q.i++; if (Q.niv ? Q.t <= 0 : !Q.v || Q.i >= Q.l.length) return Q.niv ? nivelGata(false) : rapidGata(); unSteag(); }, ok ? (Q.niv ? 380 : 620) : Q.niv ? 1100 : 1500);
  }

  // ---------- niveluri pe timp: ceasul stă cât vezi răspunsul și cât e deschisă o fereastră ----------
  function niv() { var o = get("sg_niv", {}), r = {}; if (o && typeof o === "object") for (var i = 0; i < X.NIV; i++) if (o[i] > 0) r[i] = Math.min(3, o[i]); return r; }
  function urmator(o) { for (var i = 0; i < X.NIV; i++) if (!o[i]) return i; return X.NIV - 1; }
  function deschis(o, i) { return !i || !!o[i - 1] || !!o[i]; }
  var ultT = 0, STEA = function (on, i) { return '<svg class="st5' + (on ? "" : " nu") + '" style="--i:' + i + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l2.400 5 5.400.7-4 3.800 1 5.400L12 16.300l-4.800 2.600 1-5.400-4-3.800 5.400-.7z"/></svg>'; }, stele = function (n) { return STEA(n > 0, 0) + STEA(n > 1, 1) + STEA(n > 2, 2); }, LAC = '<svg class="lac" viewBox="0 0 24 24" aria-hidden="true"><rect x="5.500" y="11" width="13" height="8.500" rx="2.500"/><path d="M8.500 11V8a3.500 3.500 0 0 1 7 0v3"/></svg>';
  function nivelul(i) { gen++; J = null; var v = X.nivel(i), l = X.steaguriNivel(i, lista("sg_vn")); Q = { niv: v, nr: i, l: l, i: 0, p: 0, g: 0, t: v.t, o: false, me: gen, s: 99 }; set("sg_vn", lista("sg_vn").filter(function (c) { return l.indexOf(c) < 0; }).concat(l).slice(-60)); ecran("rapid"); unSteag(); bara(); tine({ m: "n", i: i, d: dayKey() }); $("timp").children[2].textContent = f(L.lev, { n: i + 1 }); ultT = 0; requestAnimationFrame(function k(t) { if (!Q || Q.me !== gen || !Q.niv) return; merge(t); if (Q && Q.niv && !Q.fin) requestAnimationFrame(k); }); }
  function liber() { return !Q.o && !document.hidden && !document.querySelector(".mod.on, .psMod.on, .accM.on, .pdMod, #menu.on"); }
  function merge(t) { var d = ultT ? Math.min(.25, (t - ultT) / 1000) : 0; ultT = t; if (!liber()) return; Q.t -= d; if (Q.t <= 0) { Q.t = 0; Q.o = true; bara(); SND.rau(); buzz([40, 60, 40]); return nivelGata(false); } var s = Math.ceil(Q.t); if (s !== Q.s) { if (s <= 5) SND.tic(); Q.s = s; } bara(); }
  function bara() { var e = $("timp"), k = Q.t / Q.niv.t; e.firstChild.style.transform = "scaleX(" + k.toFixed(4) + ")"; e.className = Q.t <= 5 ? "putin" : ""; var s = Math.ceil(Q.t) + " s"; if (e.children[1].textContent !== s) e.children[1].textContent = s; }
  function minus() { var m = document.createElement("em"); m.textContent = L.pen; $("timp").appendChild(m); setTimeout(function () { m.remove(); }, 900); }
  function nivelGata(ok) {
    Q.fin = true; var q = Q, st = ok ? X.stele(q.t, q.niv.t) : 0, o = niv(), ultim = q.nr >= X.NIV - 1; set("sg_games", (get("sg_games", 0) || 0) + 1); if (ok) { PCH.ev({ lvl: o[q.nr] ? 0 : 1 }); if (st > (o[q.nr] || 0)) { o[q.nr] = st; set("sg_niv", o); } }
    $("winT").textContent = ok ? f(L.lev, { n: q.nr + 1 }) : L.lose; $("winPic").innerHTML = '<svg viewBox="0 30 400 150" aria-hidden="true">' + $("mini").innerHTML.replace(/id="k|#k/g, function (z) { return z + "w"; }) + "</svg>"; $("winP").textContent = ok ? L.lWin : f(L.rem, { n: q.niv.n - q.p }); $("winS").innerHTML = ok ? stele(st) : ""; $("winS").setAttribute("aria-label", st + " " + L.stL);
    stat([[L.hit, q.p + "/" + q.niv.n], [L.left, Math.ceil(q.t) + " s"], [L.err, q.g]]); var a = $("againBtn"), b = $("retryBtn"); a.textContent = ok && !ultim ? L.next : L.redo; a.onclick = function () { nivelul(ok && !ultim ? q.nr + 1 : q.nr); }; b.hidden = !ok || ultim; b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.200-5.100"/><path d="M19.500 4v4.500H15"/></svg>'; b.setAttribute("aria-label", L.redo); b.title = L.redo; b.onclick = function () { nivelul(q.nr); }; $("shareBtn").style.display = "none"; $("pdRes").className = ""; $("pdRes").innerHTML = ""; share = null; modal("winMod", true); if (ok) SND.win();
  }
  function grila() {
    var o = niv(), g = $("gril"), u = urmator(o), s = 0, i; for (i in o) s += o[i]; g.textContent = ""; for (i = 0; i < X.NIV; i++) (function (i) { var b = document.createElement("button"), k = o[i] || 0; b.type = "button"; b.disabled = !deschis(o, i); b.innerHTML = "<b>" + (i + 1) + "</b><span>" + (b.disabled ? LAC : stele(k)) + "</span>"; b.setAttribute("aria-label", f(L.lev, { n: i + 1 }) + ", " + k + " " + L.stL); if (i === u) b.className = "urm"; b.onclick = function () { SND.tic(); nivelul(i); }; g.appendChild(b); })(i);
    $("cLl").textContent = s + " / " + X.NIV * 3 + " " + L.stL; $("cLgo").textContent = f(L.lev, { n: u + 1 }); $("cLgo").onclick = function () { SND.tic(); nivelul(u); };
  }
  function rapidGata() {
    var rec = Q.p > (get("sg_recr", 0) || 0); if (rec) set("sg_recr", Q.p); set("sg_games", (get("sg_games", 0) || 0) + 1); $("winT").textContent = f(L.okN, { n: Q.p }); $("winPic").innerHTML = '<svg viewBox="0 30 400 150" aria-hidden="true">' + $("mini").innerHTML.replace(/id="k|#k/g, function (z) { return z + "w"; }) + "</svg>"; $("winP").textContent = rec ? L.best : f(L.rec, { n: get("sg_recr", 0) || 0 }); $("winS").innerHTML = "";
    stat([[L.hit, Q.p], ["", ""], ["", ""]]); $("againBtn").textContent = L.redo; $("againBtn").onclick = rapid; $("retryBtn").hidden = true; $("shareBtn").style.display = ""; $("pdRes").className = ""; $("pdRes").innerHTML = ""; share = { m: "s", p: Q.p }; shareP = shareBlob = null; modal("winMod", true); SND.win(); try { prepShare(); } catch (e) {}
  }

  // ---------- trimiterea rezultatului: la provocarea zilei nu se vede ce steaguri au fost ----------
  var share = null, shareP = null, shareBlob = null, AFIS = ["JP", "MD", "RO", "BR"]; function here() { return new URL("./", location.href).href.replace(/index\.html$/, ""); }
  function colt(g, x, y, w, h, z) { g.beginPath(); g.moveTo(x + z, y); g.arcTo(x + w, y, x + w, y + h, z); g.arcTo(x + w, y + h, x, y + h, z); g.arcTo(x, y + h, x, y, z); g.arcTo(x, y, x + w, y, z); g.closePath(); }
  function prepShare() {
    if (!window.PSHARE || !share) return null; var s0 = share, l = s0.m === "f" && s0.l.length ? s0.l : AFIS;
    shareP = Promise.all(l.map(function (c) { return new Promise(function (ok, no) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = no; im.src = sursa(c); }); })).then(function (im) { return PSHARE.card({ sub: L.name + " · " + (s0.m === "z" ? L.day : s0.m === "s" ? L.sT : L.fT), bodyH: 400, draw: function (g, x, y, W0) {
      var n = im.length, p = W0 / Math.max(4, n), x0 = x + (W0 - p * n) / 2; g.strokeStyle = "#d9647c"; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y + 40); g.quadraticCurveTo(x + W0 / 2, y + 330, x + W0, y + 40); g.stroke();
      im.forEach(function (m, i) { var cx = x0 + p * (i + .5), t = (cx - x) / W0, cy = y + 40 + 580 * t * (1 - t), w = p * .84, h = w * .72; g.save(); g.translate(cx, cy); g.rotate(Math.atan2(580 * (1 - 2 * t), W0) * .7); g.fillStyle = "rgba(74,68,88,.14)"; colt(g, -w / 2 + 4, 14, w, h, 16); g.fill(); colt(g, -w / 2, 6, w, h, 16); g.save(); g.clip(); g.drawImage(m, -w / 2, 6, w, h); g.restore(); g.strokeStyle = "rgba(74,68,88,.16)"; g.lineWidth = 2; g.stroke(); g.fillStyle = "#f3c98b"; colt(g, -9, -16, 18, 40, 7); g.fill(); g.restore(); });
    }, big: "" + s0.p, unit: s0.m === "s" ? L.hit : L.pts, q: L.q, link: here() }); }); shareP.then(function (b) { if (share === s0) shareBlob = b; }, function () { shareP = null; }); return shareP;
  }
  $("shareBtn").onclick = function () { if (!share) return; var x = f(share.m === "z" ? L.inD : share.m === "s" ? L.inS : L.inF, { n: share.p, g: share.g }) + "\n" + here(); if (window.PSHARE) PSHARE.send({ blob: shareBlob || shareP || prepShare(), text: x, name: "pastelo-steaguri.png" }); else if (navigator.clipboard) navigator.clipboard.writeText(x).then(function () { toast(L.copied); }); };

  // ---------- meniul ----------
  function mini() {   // cinci steaguri prinse cu cârlige pe un fir
    $("mini").innerHTML = '<path d="M-10 40Q200 188 410 40" fill="none" stroke="var(--firl)" stroke-width="4.500" stroke-linecap="round"/>' + AFIS.map(function (c, i) { var u = [13, 5, -5, -13][i]; return '<g transform="translate(' + (62 + i * 92) + " " + (70 + Math.sin((i + .5) / 4 * Math.PI) * 42) + ") rotate(" + u + ')"><rect x="-30" y="6" width="64" height="46" rx="6" fill="#4a4458" opacity=".14"/><clipPath id="k' + c + '"><rect x="-32" y="2" width="64" height="46" rx="6"/></clipPath><image clip-path="url(#k' + c + ')" href="' + sursa(c) + '" x="-32" y="2" width="64" height="48" preserveAspectRatio="none"/><rect x="-32" y="2" width="64" height="46" rx="6" fill="none" stroke="#4a4458" stroke-opacity=".16"/><rect x="-4" y="-7" width="8" height="17" rx="3" fill="#f3c98b" stroke="#c99a5a"/></g>'; }).join("");
  }
  var CEAS = '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M25 6h10M30 6v7M46 14l4 4" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/><circle cx="30" cy="34" r="21" fill="#fff" stroke="#8f86dc" stroke-width="5"/><path d="M30 34V19a15 15 0 0 1 13 22.500z" fill="var(--firl)" opacity=".85"/><circle cx="30" cy="34" r="3.400" fill="#4a4458"/></svg>';
  var GLB = '<circle cx="30" cy="33" r="23" fill="var(--mare2)"/><path d="M11 24c7-9 15-9 20-6 3 4-5 5-5 9s6 3 7 7-7 8-7 13c-6-2-5-8-8-12S7 30 11 24zM38 17c6 2 11 8 12 14-5 1-8-2-11-5s-4-6-1-9zM39 39c5-1 8 1 9 3-2 4-5 6-8 8-2-3-4-8-1-11z" fill="var(--t1)"/>';
  function prap(x, y, a) { return '<path d="M' + x + " " + y + "V" + (y - 26) + '" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/><path d="M' + (x + 1) + " " + (y - 26) + "c6-4 9 3 17 0v13c-8 3-11-4-17 0z" + '" fill="' + a + '"/>'; }
  function poze() {
    $("thZ").innerHTML = '<svg viewBox="0 0 60 60" aria-hidden="true">' + GLB + '<circle cx="29" cy="33" r="4" fill="var(--firl)"/>' + prap(29, 32, "var(--firl)") + "</svg>"; $("thF").innerHTML = '<svg viewBox="0 0 60 60" aria-hidden="true">' + GLB + prap(16, 34, "#f3c14b") + prap(34, 48, "#6d8fe0") + "</svg>";
    $("thL").innerHTML = CEAS; $("thS").innerHTML = '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M13 7h34a4 4 0 0 1 4 4v18a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4V11a4 4 0 0 1 4-4z" fill="#fff" stroke="#d8d0e4" stroke-width="1.500"/><circle cx="30" cy="20" r="7.500" fill="var(--firl)"/><rect x="8" y="38" width="21" height="8" rx="4" fill="#86d9b4"/><rect x="31" y="38" width="21" height="8" rx="4" fill="#cfe3f5"/><rect x="8" y="48.500" width="21" height="8" rx="4" fill="#cfe3f5"/><rect x="31" y="48.500" width="21" height="8" rx="4" fill="#cfe3f5"/></svg>';
  }
  function colectia() {
    var a = album(), g = $("alb"), l = Object.keys(a), n = l.length; g.textContent = ""; $("cBl").textContent = f(L.stN, { n: n, m: STEAGURI.length }); $("thB").innerHTML = n ? steag(l[n - 1]) : gol();
    l.sort(function (x, y) { return H[x].n.localeCompare(H[y].n, LOC); }).forEach(function (c) { var b = document.createElement("div"); b.innerHTML = steag(c) + "<span></span>"; b.lastChild.textContent = H[c].n; g.appendChild(b); }); for (var i = n; i < Math.min(STEAGURI.length, Math.max(8, n + 4)); i++) { var e = document.createElement("div"); e.innerHTML = gol(); g.appendChild(e); }
  }
  function showMenu() {
    salveaza(); gen++; J = Q = null; st.ales = st.bun = st.tinta = null; st.gr = []; try { sessionStorage.removeItem("pst_scr_sg"); } catch (e) {} ["winMod", "gataMod", "cautaMod"].forEach(function (i) { modal(i, false); }); var d = dayKey(), o = get("sg_day", null), r = get("sg_recr", 0) || 0; if (o && o.d !== d) o = null; $("cZl").textContent = o ? L.pts + ": " + o.a : ""; $("cZgo").textContent = o ? L.see : inceputa("z") ? L.cont : L.play; $("cFgo").textContent = inceputa("f") ? L.cont : L.play; $("cSgo").textContent = L.play; $("cFl").textContent = ""; $("cSl").textContent = r ? f(L.rec, { n: r }) : "";
    colectia(); grila(); $("mHelp").textContent = "? " + L.helpT; PCH.paint(); $("menu").classList.add("on"); $("menu").scrollTop = 0;
  }


  // ---------- pornirea ----------
  function hai() {
    PV = window.PFPV; if (!PV || !PV.n || !window.STEAGURI) return innoieste(); STEAGURI.forEach(function (t) { ST[t[0]] = t; }); try { sessionStorage.removeItem("pst_mix"); } catch (e) {} M.start(PV, LOC); document.title = L.title;
    [["mTitle", "name"], ["mSub", "sub"], ["shareBtn", "share"], ["helpT", "helpT"], ["helpOk", "ok"], ["cZt", "day"], ["cZp", "dayP"], ["cLt", "lT"], ["cLp", "lP"], ["cFt", "fT"], ["cFp", "fP"], ["cSt", "sT"], ["cSp", "sP"], ["cBt", "alT"], ["cBp", "alP"]].forEach(function (x) { $(x[0]).textContent = L[x[1]]; }); [["mSet", "set"], ["setBtn", "set"], ["mBack", "all"], ["home", "menu"], ["helpBtn", "helpT"], ["homeBtn2", "menu"], ["cautaB", "find"]].forEach(function (x) { $(x[0]).setAttribute("aria-label", L[x[1]]); $(x[0]).title = L[x[1]]; }); $("cv").setAttribute("aria-label", L.name); $("q").placeholder = L.findP; $("q").setAttribute("aria-label", L.findP); $("cautaMod").setAttribute("aria-label", L.find);
    mini(); poze(); var GX = '<svg viewBox="0 0 60 60" aria-hidden="true">' + GLB + '<path d="M14 30c7-10 15 9 28 0" fill="none" stroke="var(--firl)" stroke-width="3.400" stroke-linecap="round"/><circle cx="14" cy="30" r="4" fill="var(--firl)"/><circle cx="42" cy="30" r="4" fill="var(--firl)"/></svg>'; L.h.forEach(function (x, i) { var li = document.createElement("li"), s = document.createElement("span"), d = document.createElement("div"); s.innerHTML = [steag("JP"), $("thF").innerHTML, GX, '<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="22" fill="#ffe08a"/><path d="M22 24l6-4v21" fill="none" stroke="#a8842a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M36 31h9" stroke="#a8842a" stroke-width="4" stroke-linecap="round"/></svg>', $("thS").innerHTML, CEAS][i]; d.textContent = x; li.append(s, d); $("helpL").appendChild(li); });
    function ajutor() { modal("helpMod", true); } $("helpBtn").onclick = $("mHelp").onclick = ajutor; ["helpMod", "cautaMod"].forEach(function (i) { $(i).addEventListener("click", function (e) { if (e.target === $(i) || e.target.hasAttribute("data-close")) modal(i, false); }); }); $("winMod").addEventListener("click", function (e) { if (e.target === $("winMod")) showMenu(); });
    $("home").onclick = function (e) { e.preventDefault(); showMenu(); }; $("homeBtn2").onclick = showMenu; $("cZgo").onclick = function () { SND.tic(); incepe("z"); }; $("cFgo").onclick = function () { SND.tic(); incepe("f"); }; $("cSgo").onclick = function () { SND.tic(); rapid(); };
    if (window.PSHOP) { PSHOP.init({ getLang: function () { return window.PL ? PL.base : "ro"; }, setLang: function (v) { if (window.PL && PL.set) PL.set(v); else { set("lang", v); location.reload(); } }, toast: toast, audio: true, onAudio: function (k) { if (k === "mus") SND.music(); else SND.levels(); }, onChange: function () { setTimeout(function () { if (GL) GL.culori(); }, 60); }, dots: ["setBtn", "mSet"], home: "../index.html", onMenu: showMenu, inGame: function () { return !$("menu").classList.contains("on"); }, onRestart: function () { if (Q && Q.niv) nivelul(Q.nr); else rapid(); }, canRestart: function () { return !!Q && (Q.i > 0 || !!Q.niv); } }); $("setBtn").onclick = $("mSet").onclick = function () { PSHOP.openSettings(); }; }
    PCH.init({ g: "steaguri", after: $("cZ"), won: function () { if (J && !J.gata && !st.bun) poveste(J.vede); }, go: function (m) { if (m.k === "day") incepe("z"); else if (m.k === "sgr") rapid(); else if (m.k === "lvl") nivelul(urmator(niv())); else incepe("f"); } });
    if (window.PDAY) PDAY.pill($("cZgo"), function () { return PDAY.open({ g: "steaguri", v: "" }); });
    setInterval(function () { if (J && !J.gata && !document.hidden && !$("menu").classList.contains("on") && !document.querySelector(".mod.on, .psMod.on, .accM.on, .pdMod")) { J.t++; if (J.t % 10 === 0) salveaza(); } }, 1000); addEventListener("pagehide", salveaza); document.addEventListener("visibilitychange", function () { if (document.hidden) salveaza(); });
    addEventListener("keydown", function (e) { if (e.key === "Escape") modal("cautaMod", false); else if (e.key === "Enter" && e.target === document.body && !document.querySelector(".mod.on, #menu.on")) ghiceste(); });
    var qm = (location.search.match(/[?&]m=(day|free)\b/) || [])[1], scr = null; try { scr = JSON.parse(sessionStorage.getItem("pst_scr_sg") || "null"); } catch (e) {} if (qm) incepe(qm === "day" ? "z" : "f"); else if (scr && scr.d === dayKey() && /^[zfsn]$/.test(scr.m)) { if (scr.m === "n") { var ni = +scr.i || 0; nivelul(deschis(niv(), ni) && ni < X.NIV ? ni : 0); } else if (scr.m === "s") rapid(); else incepe(scr.m); } else showMenu();
    if (!get("sg_help", false)) { set("sg_help", true); setTimeout(ajutor, 400); } if (/[?&]test\b/.test(location.search)) window.__sg = { J: function () { return J; }, Q: function () { return Q; }, X: X, st: st, GL: function () { return GL; }, M: M, incepe: incepe, rapid: rapid, raspuns: raspuns, nivelul: nivelul, niv: niv, alege: alege, ghiceste: ghiceste, L: L };
  }
  // numele țărilor (doar limba jucătorului) și desenele steagurilor
  var me = document.currentScript, v = me && (me.src.match(/\?v=\d+/) || [""])[0], n = 2; ["../pefir/liste/" + LG + ".js", "liste/steaguri.js"].forEach(function (u) { var e = document.createElement("script"); e.src = u + v; e.onload = function () { if (!--n) hai(); }; e.onerror = innoieste; document.head.appendChild(e); });
})();
