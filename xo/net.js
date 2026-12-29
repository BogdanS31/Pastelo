/* Pastelo XO – duelul live, prin aceleași canale Supabase Realtime ca shared/live.js (fără tabele).
   shared/live.js nu se potrivește aici: acolo cei doi joacă deodată, la timp; aici mută pe rând.
   Fiecare telefon spune mereu tot ce știe despre partidă (runda, șirul mutărilor, scorul), nu doar ultima mutare:
   un mesaj pierdut, o reconectare sau o pagină reîncărcată se repară singure.
   Ce vine de la celălalt e neîncrezător: șirul trece prin XO.valid, iar mutările mele nu le poate face el.
   Canale: pastelo-xo-cauta (cine caută adversar) și pastelo-xo-<cod>. Conexiunea se deschide abia când cineva joacă online. */
(function () {
  "use strict";
  var X = window.XO, LIT = "BCDFGHJKLMNPRSTVXZ", SES = "pst_xo_net", GRATIE = 25;
  var SB_URL = "https://mauemhmteazflyitiwzg.supabase.co", SB_KEY = "sb_publishable_KUwR9UJUxF6gGnphZAk5vA_hm0ABMyX", NEW = "abcdefghijkmnpqrstuvwxyz23456789";
  var amCam = null, ch = null, oprit = null, eu = null, el = null, plecat = 0, cb = {}, tick = 0, cautO = null, cautT = 0, cautL = null, nrc = 0;
  function rid(n, al) { var s = "", a = new Uint32Array(n); crypto.getRandomValues(a); for (var i = 0; i < n; i++) s += al[a[i] % al.length]; return s; }
  function cod() { return rid(4, LIT); }
  function okCod(c) { return typeof c === "string" && /^[BCDFGHJKLMNPRSTVXZ]{4}$/.test(c); }
  // numele meu poate fi gol: la mine scrie „Tu”, la celălalt „Prieten”
  function curat(v) { return (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f<>]/g, "").trim().slice(0, 14) : ""); }
  function nume(v) { return curat(v) || (window.XOL ? XOL.fr : "Pastelo"); }
  // biblioteca vine doar la nevoie; „camera” = un canal în care fiecare își ține starea, plus un mesaj rapid la fiecare schimbare
  function legatura() {
    if (!amCam) amCam = new Promise(function (ok, no) {
      function mk() { try { ok(window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: "pastelo-xo" } })); } catch (e) { no(e); } }
      if (window.supabase && window.supabase.createClient) return mk(); var e = document.createElement("script"); e.src = new URL("../shared/vendor/supabase.js?v=2.120.1", location.href).href; e.onload = mk; e.onerror = no; document.head.appendChild(e);
    }).then(function (sb) { return { join: function (n) { return camera(sb, n); } }; }).catch(function () { amCam = null; return null; });
    return amCam;
  }
  var inchid = {};   // un canal cu același nume se deschide din nou abia după ce s-a închis cel vechi
  var tUltim = 0;   // ultima prezență trimisă, din orice canal al jocului
  function camera(sb, n) {
    return Promise.resolve(inchid[n]).then(function () { return new Promise(function (ok, no) {
      var eu1 = rid(12, NEW), mea = {}, nr = 0, iute = {}, asc = [], gata = false, inchis = false, c = null, pus = false, tP = 0, tR = [], vazuti = "", auz = {};
      function ceilalti() { var st = c ? c.presenceState() : {}, o = []; Object.keys(st).forEach(function (k) { if (k === eu1) return; var m = null; (st[k] || []).forEach(function (q) { if (q && typeof q.s === "number" && (!m || q.s > m.s)) m = q; }); if (!m) return; var i = iute[k]; if (!auz[k]) auz[k] = Date.now(); o.push({ presence: (i && i.s > m.s ? i.d : m.d) || {}, auz: auz[k] }); }); return o; }
      function suna() { var e = { peers: ceilalti() }; asc.slice().forEach(function (f) { f(e); }); }
      // serverul închide canalul celui care face peste 5 track() în 30 s; de aceea starea pleacă mereu prin mesaj rapid, iar prezența doar la intrare și apoi cel mult o dată la 10 s
      function prezent() { if (!gata || !c || !nr) return; var a = pus ? tUltim + 10000 - Date.now() : 0; if (a > 0) { if (!tP) tP = setTimeout(function () { tP = 0; prezent(); }, a); return; } clearTimeout(tP); tP = 0; pus = true; tUltim = Date.now(); c.track({ s: nr, d: mea }); }
      function iuteZi() { if (gata && c && nr) c.send({ type: "broadcast", event: "x", payload: { k: eu1, s: nr, d: mea } }); }
      // un mesaj rapid se poate pierde: îl mai spunem o dată după o clipă și apoi din când în când
      function repeta() { tR.forEach(clearTimeout); tR = [700, 2500].map(function (z) { return setTimeout(iuteZi, z); }); }
      function trimite() { if (!gata) return; prezent(); iuteZi(); repeta(); }
      var bataie = setInterval(iuteZi, 5000);
      function sync() { var v = Object.keys(c ? c.presenceState() : {}).sort().join(); if (v !== vazuti) { vazuti = v; setTimeout(iuteZi, 120); } suna(); }   // cine abia a venit află starea de acum
      function deschide() {
      c = sb.channel("pastelo-" + n, { config: { broadcast: { self: false }, presence: { key: eu1 } } }); var c0 = c; pus = false;
      c.on("presence", { event: "sync" }, function () { if (c === c0) sync(); });
      c.on("broadcast", { event: "x" }, function (m) { var p = m.payload; if (!p || typeof p.k !== "string" || typeof p.s !== "number" || !p.d || typeof p.d !== "object") return; auz[p.k] = Date.now(); if (iute[p.k] && iute[p.k].s >= p.s) return; if (Object.keys(iute).length > 40) iute = {}; iute[p.k] = p; suna(); });
      c.on("broadcast", { event: "v" }, function (m) { if (el && cb.vorba && m.payload) cb.vorba(m.payload.i); });   // vorbele scurte de la final (shared/vorbe.js)
      c.subscribe(function (s) {
        if (c !== c0) return;
        if (s === "SUBSCRIBED") { clearTimeout(t); gata = true; pus = false; trimite(); ok(cam); }   // se cheamă din nou și după fiecare reconectare a bibliotecii
        else if (s === "CLOSED" && gata && !inchis) { c = null; setTimeout(function () { if (!inchis) deschide(); }, 700); }   // serverul a închis canalul: biblioteca nu îl mai deschide singură
        else if (!gata && (s === "CHANNEL_ERROR" || s === "TIMED_OUT")) { clearTimeout(t); cam.leave(); no(); }
      });
      }
      var cam = {
        vorba: function (i) { if (gata && c) c.send({ type: "broadcast", event: "v", payload: { i: i } }); },
        vecini: ceilalti,
        presence: function (p) { for (var k in p) if (p[k] === null) delete mea[k]; else mea[k] = p[k]; nr++; trimite(); return Promise.resolve(); },
        onPeers: function (f) { asc.push(f); setTimeout(function () { if (asc.indexOf(f) >= 0) f({ peers: ceilalti() }); }, 0); return function () { asc = asc.filter(function (q) { return q !== f; }); }; },
        leave: function () { asc = []; if (!inchis) { inchis = true; clearInterval(bataie); clearTimeout(tP); tR.forEach(clearTimeout); inchid[n] = Promise.race([Promise.resolve(c && sb.removeChannel(c)).catch(function () {}), new Promise(function (z) { setTimeout(z, 1500); })]); } return Promise.resolve(); }
      };
      var t = setTimeout(function () { if (!gata) { cam.leave(); no(); } }, 12000);
      deschide();
    }); });
  }
  function tine() { try { eu ? sessionStorage.setItem(SES, JSON.stringify(eu)) : sessionStorage.removeItem(SES); } catch (e) {} }
  function spune() { tine(); if (ch && eu) ch.presence({ x: { v: 1, id: eu.id, rol: eu.rol, n: eu.n, o: eu.o, g: eu.g, m: eu.m, re: eu.re, sc: eu.sc } }).catch(function () {}); }
  // gazda are X în rundele 0, 2, 4…; X începe mereu
  function semn() { return (eu.g % 2 === 0) === (eu.rol === "h") ? 1 : 2; }
  function citeste(p) {
    var x = p && p.presence && p.presence.x; if (!x || typeof x !== "object" || x.v !== 1 || typeof x.id !== "string" || x.id.length > 20 || x.id === eu.id) return null;
    if (x.rol !== "h" && x.rol !== "g") return null; var int = function (v) { return typeof v === "number" && v >= 0 && v < 1e4 && v === Math.floor(v); };
    if (!int(x.g) || !int(x.re) || !X.valid(x.m) || !Array.isArray(x.sc) || x.sc.length !== 3 || !x.sc.every(int)) return null;
    return { id: x.id, rol: x.rol, n: nume(x.n), o: typeof x.o === "string" ? x.o : null, g: x.g, m: x.m, re: x.re, sc: x.sc.slice() };
  }
  function numara() { var f = X.stare(eu.m).fin; if (f) { var h = semn() === 1 ? eu.rol === "h" : eu.rol !== "h"; eu.sc[f.w === 0 ? 2 : f.w === 1 === h ? 0 : 1]++; } }
  function vad(ch2) {
    if (!eu) return; var l = ch2.map(citeste).filter(Boolean), p = null;
    if (eu.o && ch2.some(function (q) { var x = q.presence && q.presence.x; return x && x.id === eu.o && x.pa === 1; })) return cade("plecat");
    if (eu.o) p = l.filter(function (q) { return q.id === eu.o; }).sort(function (a, b) { return b.g - a.g || b.re - a.re || b.m.length - a.m.length; })[0];
    else {
      var alt = l.filter(function (q) { return q.rol !== eu.rol; }), rau = l.filter(function (q) { return q.rol === eu.rol; });
      p = alt.filter(function (q) { return !q.o || q.o === eu.id; }).sort(function (a, b) { return a.id < b.id ? -1 : 1; })[0];
      if (!p && eu.rol === "g" && alt.length) return cade("plin"); if (eu.rol === "h" && rau.length && rau[0].id < eu.id) return cade("plin");
      if (p) { eu.o = p.id; spune(); }
    }
    if (!p) { if (el && !plecat) { plecat = Date.now(); cb.legat && cb.legat(false, GRATIE); } return; }
    if (p.o && p.o !== eu.id) return eu.rol === "g" ? cade("plin") : undefined;
    if (p.o !== eu.id) return;   // încă nu m-a văzut
    var nou = !el, inapoi = plecat > 0; el = p; plecat = 0; eu.on = p.n;
    if (p.g > eu.g) { eu.g = p.g; eu.m = ""; eu.sc = p.sc.slice(); eu.re = Math.max(eu.re, p.g); if (X.stare(p.m).fin) scade(p); spune(); nou = true; }   // el e deja la runda următoare
    if (nou) cb.start && cb.start(); else if (inapoi) cb.legat && cb.legat(true);
    if (p.g === eu.g && p.m.length > eu.m.length && p.m.indexOf(eu.m) === 0) {
      while (p.m.length > eu.m.length) { var i = +p.m[eu.m.length]; if (X.stare(eu.m).rand === semn() && !nou) break; pune(i); }
    }
    if (p.re > eu.g && eu.re > eu.g && X.stare(eu.m).fin) urmatoarea(); else if (p.re > eu.g && X.stare(eu.m).fin) cb.vrea && cb.vrea();
  }
  // scorul lui cuprinde deja runda pe care tocmai o aflu; o scot, fiindcă o număr și eu
  function scade(p) { var f = X.stare(p.m).fin, h = semn() === 1 ? eu.rol === "h" : eu.rol !== "h", k = f.w === 0 ? 2 : f.w === 1 === h ? 0 : 1; if (eu.sc[k] > 0) eu.sc[k]--; }
  function pune(i) { if (!X.poate(eu.m, i)) return false; var c = X.stare(eu.m).rand; eu.m += i; numara(); spune(); cb.mutare && cb.mutare(i, c); return true; }
  function urmatoarea() { eu.g++; eu.m = ""; eu.re = eu.g; spune(); cb.start && cb.start(); }
  function cade(de) { var f = cb.gata; iesi(); f && f(de); }

  function intra(c, rol, n, o, vechi) {
    iesi(true); cb = o || {}; var k = ++nrc; eu = vechi || { id: rid(12, NEW), c: c, rol: rol, n: curat(n), o: null, g: 0, m: "", re: 0, sc: [0, 0, 0] }; el = null; plecat = vechi ? Date.now() : 0;
    return legatura().then(function (r) {
      if (k !== nrc) return false; if (!r) { iesi(); return false; }
      return r.join("xo-" + eu.c.toLowerCase()).then(function (q) {
        if (k !== nrc) { q.leave().catch(function () {}); return false; } ch = q; spune();
        oprit = q.onPeers(function (e) { vad(e.peers); });
        tick = setInterval(function () { if (plecat) { var s = GRATIE - Math.floor((Date.now() - plecat) / 1000); if (s <= 0) return cade("plecat"); cb.legat && cb.legat(false, s); } }, 1000);
        return true;
      }, function () { if (k === nrc) iesi(); return false; });
    });
  }
  function iesi(tacut) { nrc++; clearInterval(tick); if (oprit) oprit(); oprit = null; var q = ch; ch = null; if (q) { q.presence({ x: eu ? { v: 1, id: eu.id, pa: 1 } : null }).catch(function () {}); setTimeout(function () { q.leave().catch(function () {}); }, 300); } /* „pa” = am ieșit cu voia mea; altfel celălalt m-ar aștepta */ if (!tacut) stopCauta(); eu = null; el = null; plecat = 0; cb = {}; tine(); }

  // „Caută adversar”: cei care caută se văd între ei; perechea se face doar când amândoi s-au ales unul pe altul
  // Cineva poate rămâne în listă fără să mai fie acolo (pagină închisă, telefon blocat): cine nu s-a auzit de 11 s nu contează, iar cine nu răspunde în 4 s e sărit o vreme.
  function cauta(n, gasit, rau) {
    stopCauta(); if (cautL) { clearTimeout(cautT); cautL(); cautL = null; } var id = rid(12, NEW), cu = null, cuT = 0, sing = 0, sar = {}, fin = false, k = ++nrc;
    legatura().then(function (r) {
      return k === nrc && r ? r.join("xo-cauta") : null; }).then(function (r) {
      if (!r) { if (k === nrc) rau(); return; } if (k !== nrc) return r.leave(); var zi = function () { r.presence({ cauta: { id: id, cu: cu } }).catch(function () {}); }; zi();
      function alege(peers) {
        if (fin || k !== nrc) return; var t = Date.now(), dupa = {}, l = peers.filter(function (p) { return t - p.auz < 11000; }).map(function (p) { return p.presence && p.presence.cauta; }).filter(function (c) { return c && typeof c === "object" && typeof c.id === "string" && /^[a-z0-9]{12}$/.test(c.id) && c.id !== id; }); l.forEach(function (c) { dupa[c.id] = c; });
        if (cu && dupa[cu] && dupa[cu].cu === id) { fin = true; off(); clearInterval(ceas); cautO = null; cautT = setTimeout(r.leave, 4000); cautL = r.leave; var h = id < cu, a = h ? id + cu : cu + id, z = 7, s = ""; for (var i = 0; i < 4; i++) { for (var j = 0; j < a.length; j++) z = (z * 31 + a.charCodeAt(j) + i) >>> 0; s += LIT[z % LIT.length]; } return gasit(s, h ? "h" : "g"); }
        if (cu && t - cuT > 4000) sar[cu] = t + 9000;
        var spre = l.filter(function (c) { return c.cu === id; }).map(function (c) { return c.id; }).sort();   // cine m-a ales deja: îi răspund lui
        var lib = l.filter(function (c) { return !(c.cu && c.cu !== id && dupa[c.cu] && dupa[c.cu].cu === c.id) && !(sar[c.id] > t); }).map(function (c) { return c.id; }), tot = lib.concat(id).sort(), nou = spre.indexOf(cu) >= 0 ? cu : spre[0] || tot[tot.indexOf(id) ^ 1] || null;
        if (nou || !lib.length) sing = 0; else if (!sing) sing = t; else if (t - sing > 3000) nou = lib.sort()[0];   // număr fără soț: încerc la cineva
        if (nou !== cu) { cu = nou; cuT = t; zi(); }
      }
      var off = r.onPeers(function (e) { alege(e.peers); }), ceas = setInterval(function () { alege(r.vecini()); }, 1000);
      cautO = function () { fin = true; off(); clearInterval(ceas); r.leave(); };
    }, function () { if (k === nrc) rau(); });
  }
  function stopCauta() { if (cautO) { var f = cautO; cautO = null; nrc++; f(); } }

  window.XON = {
    vorba: function (i) { if (ch && el) ch.vorba(i); },
    cod: cod, okCod: okCod, nume: nume, legatura: legatura, intra: intra, iesi: iesi, cauta: cauta, stopCauta: function () { stopCauta(); nrc++; },
    vechi: function () { try { var o = JSON.parse(sessionStorage.getItem(SES) || "null"); return o && okCod(o.c) && o.o && X.valid(o.m) ? o : null; } catch (e) { return null; } },
    muta: function (i) { return !!(eu && el && !plecat && X.stare(eu.m).rand === semn() && pune(i)); },
    inca: function () { if (!eu || !X.stare(eu.m).fin) return; eu.re = eu.g + 1; spune(); if (el && el.re > eu.g) urmatoarea(); },
    st: function () { if (!eu) return null; var h = eu.rol === "h"; return { cod: eu.c, m: eu.m, semn: semn(), g: eu.g, eu: eu.n, el: nume(el ? el.n : eu.on), sc: h ? [eu.sc[0], eu.sc[1], eu.sc[2]] : [eu.sc[1], eu.sc[0], eu.sc[2]], cer: eu.re > eu.g, vrea: !!(el && el.re > eu.g), plecat: plecat > 0 }; }
  };
})();
