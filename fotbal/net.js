/* Pastelo – Fotbal: duelul live, după modelul lui biliard/net.js (aceleași canale Supabase Realtime, fără tabele).
   Fiecare telefon spune mereu tot ce știe despre partidă: runda, toate loviturile, scorul. Un mesaj pierdut, o reconectare sau o pagină reîncărcată se repară singure.
   Se trimit doar mutările [nasturele, x, y, viteza], nu și unde au ajuns nasturii: amândouă telefoanele le calculează la fel (motor.js). Ce vine de la celălalt trece prin PFM.buna. [-1, 0, 0, 0] = i-a trecut timpul.
   Locul 0 = gazda; începe gazda în rundele 0, 2, 4…
   Canale: pastelo-fo2-cauta și pastelo-fo2-<cod> (din v333, de când terenul poate avea obstacole; cine are pagina veche nu se întâlnește cu cine o are pe cea nouă). „t” = terenul, ales de gazdă: 0 liber, 1 cu obstacole. „o” = pe unde ochește celălalt, trimis rar și doar pentru desen. */
(function () {
  "use strict";
  var M = window.PFM, LIT = "BCDFGHJKLMNPRSTVXZ", SES = "pst_fo_net", GRATIE = 25;
  var SB_URL = "https://mauemhmteazflyitiwzg.supabase.co", SB_KEY = "sb_publishable_KUwR9UJUxF6gGnphZAk5vA_hm0ABMyX", NEW = "abcdefghijkmnpqrstuvwxyz23456789";
  var amCam = null, ch = null, oprit = null, eu = null, el = null, plecat = 0, cb = {}, tick = 0, cautO = null, cautT = 0, cautL = null, nrc = 0, PA = null;
  function rid(n, al) { var s = "", a = new Uint32Array(n); crypto.getRandomValues(a); for (var i = 0; i < n; i++) s += al[a[i] % al.length]; return s; }
  function cod() { return rid(4, LIT); }
  function okCod(c) { return typeof c === "string" && /^[BCDFGHJKLMNPRSTVXZ]{4}$/.test(c); }
  // numele meu poate fi gol: la mine scrie „Tu”, la celălalt „Prieten”
  function curat(v) { return (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f<>]/g, "").trim().slice(0, 14) : ""); }
  function nume(v) { return curat(v) || (window.PFL ? PFL.fr : "Pastelo"); }
  // biblioteca vine doar la nevoie; „camera” = un canal în care fiecare își ține starea, plus un mesaj rapid la fiecare schimbare
  function legatura() {
    if (!amCam) amCam = new Promise(function (ok, no) {
      function mk() { try { ok(window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: "pastelo-fo" } })); } catch (e) { no(e); } }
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
      c.on("broadcast", { event: "o" }, function (m) { var p = m.payload; if (p && cb.ochit && el && Array.isArray(p.o) && p.o.length === 4 && p.o.every(function (v) { return typeof v === "number" && isFinite(v) && Math.abs(v) < 100; })) cb.ochit(p.o); });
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
        fulger: function (o) { if (gata && c) c.send({ type: "broadcast", event: "o", payload: { o: o } }); },
        presence: function (p) { for (var k in p) if (p[k] === null) delete mea[k]; else mea[k] = p[k]; nr++; trimite(); return Promise.resolve(); },
        onPeers: function (f) { asc.push(f); setTimeout(function () { if (asc.indexOf(f) >= 0) f({ peers: ceilalti() }); }, 0); return function () { asc = asc.filter(function (q) { return q !== f; }); }; },
        leave: function () { asc = []; if (!inchis) { inchis = true; clearInterval(bataie); clearTimeout(tP); tR.forEach(clearTimeout); inchid[n] = Promise.race([Promise.resolve(c && sb.removeChannel(c)).catch(function () {}), new Promise(function (z) { setTimeout(z, 1500); })]); } return Promise.resolve(); }
      };
      var t = setTimeout(function () { if (!gata) { cam.leave(); no(); } }, 12000);
      deschide();
    }); });
  }
  function tine() { try { eu ? sessionStorage.setItem(SES, JSON.stringify(eu)) : sessionStorage.removeItem(SES); } catch (e) {} }
  function spune() { tine(); if (ch && eu) ch.presence({ x: { v: 1, id: eu.id, t: eu.t, rol: eu.rol, n: eu.n, o: eu.o, g: eu.g, m: eu.m, re: eu.re, sc: eu.sc, b: window.PFSK ? PFSK() : 0 } }).catch(function () {}); }
  // partida, refăcută din lovituri; P se ține minte și se continuă doar cu ce e nou
  function reface(g, m) { var P = M.partida(g % 2, eu.t, g); for (var i = 0; i < m.length; i++) { if (!M.buna(P, m[i])) return null; M.aplica(P, m[i]); } return P; }
  function loc() { return eu.rol === "h" ? 0 : 1; }
  function valid(m) { return Array.isArray(m) && m.length <= 200 && m.every(function (s) { return Array.isArray(s) && s.length === 4 && s.every(function (v) { return typeof v === "number" && isFinite(v); }); }); }
  function incepeCu(a, b) { for (var i = 0; i < b.length; i++) if (JSON.stringify(a[i]) !== JSON.stringify(b[i])) return false; return a.length >= b.length; }
  function citeste(p) {
    var x = p && p.presence && p.presence.x; if (!x || typeof x !== "object" || x.v !== 1 || typeof x.id !== "string" || x.id.length > 20 || x.id === eu.id) return null;
    if (x.rol !== "h" && x.rol !== "g") return null; var int = function (v) { return typeof v === "number" && v >= 0 && v < 1e4 && v === Math.floor(v); };
    if (!int(x.g) || !int(x.re) || !valid(x.m) || !Array.isArray(x.sc) || x.sc.length !== 3 || !x.sc.every(int)) return null;
    return { id: x.id, rol: x.rol, n: nume(x.n), o: typeof x.o === "string" ? x.o : null, g: x.g, m: x.m, re: x.re, sc: x.sc.slice(), b: int(x.b) && x.b < 5 ? x.b : 0, t: x.t === 1 ? 1 : 0 };
  }
  function numara() { if (PA.fin !== null) eu.sc[PA.fin]++; }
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
    if (eu.rol === "g" && p.t !== eu.t) { eu.t = p.t; PA = reface(eu.g, eu.m); if (!PA) return cade("dif"); }   // terenul îl alege gazda
    var nou = !el, inapoi = plecat > 0; el = p; plecat = 0; eu.on = p.n;
    if (p.g > eu.g) { eu.g = p.g; eu.m = []; eu.sc = p.sc.slice(); eu.re = Math.max(eu.re, p.g); PA = reface(p.g, []); var pf = reface(p.g, p.m); if (!pf) return cade("dif"); if (pf.fin !== null && eu.sc[pf.fin] > 0) eu.sc[pf.fin]--; spune(); nou = true; }   // el e deja la runda următoare
    if (nou) cb.start && cb.start(); else if (inapoi) cb.legat && cb.legat(true);
    if (p.g === eu.g && p.m.length > eu.m.length && incepeCu(p.m, eu.m)) {
      while (eu && p.m.length > eu.m.length) { if (PA.rand === loc() && !nou) break; if (!pune(p.m[eu.m.length])) return cade("dif"); }   // nu se potrivește nici după reguli, nici după reguli: versiuni diferite ale jocului
    }
    if (!eu) return;
    if (p.re > eu.g && eu.re > eu.g && PA.fin !== null) urmatoarea(); else if (p.re > eu.g && PA.fin !== null) cb.vrea && cb.vrea();
  }
  function pune(s) { if (!M.buna(PA, s)) return false; var c = PA.rand; M.aplica(PA, s); eu.m.push(s); numara(); spune(); cb.lovitura && cb.lovitura(s, M.copie(PA.L)); return true; }
  function urmatoarea() { eu.g++; eu.m = []; eu.re = eu.g; PA = reface(eu.g, []); spune(); cb.start && cb.start(); }
  function cade(de) { var f = cb.gata; iesi(); f && f(de); }

  function intra(c, rol, n, o, vechi) {
    iesi(true); cb = o || {}; var k = ++nrc; eu = vechi || { id: rid(12, NEW), c: c, rol: rol, n: curat(n), o: null, g: 0, m: [], re: 0, sc: [0, 0, 0], t: window.PFTER ? PFTER() : 0 }; eu.t = eu.t === 1 ? 1 : 0; PA = reface(eu.g, eu.m); if (!PA) { eu.m = []; PA = reface(eu.g, []); } el = null; plecat = vechi ? Date.now() : 0;
    return legatura().then(function (r) {
      if (k !== nrc) return false; if (!r) { iesi(); return false; }
      return r.join("fo2-" + eu.c.toLowerCase()).then(function (q) {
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
      return k === nrc && r ? r.join("fo2-cauta") : null; }).then(function (r) {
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

  window.PFNET = {
    vorba: function (i) { if (ch && el) ch.vorba(i); },
    cod: cod, okCod: okCod, nume: nume, legatura: legatura, intra: intra, iesi: iesi, cauta: cauta, stopCauta: function () { stopCauta(); nrc++; },
    vechi: function () { try { var o = JSON.parse(sessionStorage.getItem(SES) || "null"); return o && okCod(o.c) && o.o && valid(o.m) ? o : null; } catch (e) { return null; } },
    loveste: function (s) { return !!(eu && el && !plecat && PA.fin === null && PA.rand === loc() && pune(s)); },
    ocheste: function (o) { if (ch && el && !plecat) ch.fulger(o); },
partida: function () { return { L: M.copie(PA.L), sc: PA.sc.slice(), rand: PA.rand, nr: PA.nr, fin: PA.fin }; },
    inca: function () { if (!eu || PA.fin === null) return; eu.re = eu.g + 1; spune(); if (el && el.re > eu.g) urmatoarea(); },
    st: function () { if (!eu) return null; var h = loc(); return { cod: eu.c, loc: h, g: eu.g, n: eu.m.length, fin: PA.fin, eu: eu.n, el: nume(el ? el.n : eu.on), b: el ? el.b : 0, sc: [eu.sc[h], eu.sc[1 - h]], t: eu.t, cer: eu.re > eu.g, vrea: !!(el && el.re > eu.g), plecat: plecat > 0 }; }
  };
})();
