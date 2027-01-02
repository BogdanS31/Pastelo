/* Pastelo – service worker (generat de tools/mksw.py; nu edita sw.js direct).
   - Paginile: întâi de pe internet (mereu cea mai nouă versiune); fără internet, din memorie.
   - Fișierele cu ?v=N în adresă nu se schimbă niciodată: din memorie dacă le avem, altfel de pe internet.
   - version.json și cererile spre alte site-uri (Supabase, Cloudflare) nu trec deloc prin memorie. */
var V = "356", CACHE = "pastelo-" + V;
var PRE = {
"/": "e463392fc29daa35",
"/biliard/": "22f08d95cf11184b",
"/biliard/joc.js": "add1dd26517807a9",
"/biliard/motor.js": "96c0e95374e8be73",
"/biliard/net.js": "c30820932a7771c1",
"/biliard/niveluri.js": "50908bfa9d99c474",
"/biliard/stil.css": "640615d769d6bbb9",
"/biliard/texte.js": "cefbda36f7fb2f5b",
"/blocuri/": "dd3ebe71d02b4a4e",
"/blocuri/aventuri.js": "b292c60fa1d10935",
"/blocuri/duel.js": "02db80bed896653b",
"/blocuri/goal.js": "081cb0b796575698",
"/blocuri/live.js": "41dd344da1752a78",
"/blocuri/tablouri.js": "1974d19f50494b63",
"/cuvinte/": "73b060573da13a41",
"/cuvinte/limbi.js": "a7cabf2128884141",
"/fotbal/": "b003547f24c10e84",
"/fotbal/desen.js": "a920b897bfd94a0d",
"/fotbal/joc.js": "3c43a47351c08055",
"/fotbal/motor.js": "2ffc4aecc37d957e",
"/fotbal/net.js": "ebb1d676a56d1e3f",
"/fotbal/niveluri.js": "7921e4d303698236",
"/fotbal/stil.css": "c81f08fb6b0cf4c3",
"/fotbal/texte.js": "6b80b04438a76831",
"/golf/": "23979ae4a8d99d63",
"/golf/joc.js": "558b408a4a1f1e2f",
"/golf/motor.js": "8ec42e280021d4be",
"/golf/net.js": "c71f85b0c7e33a18",
"/golf/niveluri.js": "97148bdfa11fedb9",
"/golf/stil.css": "5b4bd35c4cda1947",
"/golf/texte.js": "ddc13126d50d2bc7",
"/logo/pastelo-badge-96.png": "59363bfd5a5fc238",
"/logo/pastelo-icon-192.png": "4690aeeef75dcac1",
"/logo/pastelo-icon.svg": "55dce424aec741ac",
"/logo/pastelo-mark.svg": "55dce424aec741ac",
"/manifest.webmanifest": "f7643541332a2cfa",
"/mozaic/": "2a1aa72fc9c640cb",
"/mozaic/desene.js": "c70d9966847f6753",
"/mozaic/joc.js": "561c3be95cedaadb",
"/mozaic/motor.js": "232cacd95480039d",
"/mozaic/stil.css": "0405c766964d92c3",
"/mozaic/texte.js": "294056b793d6221e",
"/noua/": "1151035f3259b228",
"/noua/grile.js": "23d1422335ba5c5c",
"/noua/joc.js": "85b93bbc204a253f",
"/noua/motor.js": "e47a2ba952f025f3",
"/noua/stil.css": "5683eb0ad210bf48",
"/noua/texte.js": "407d71ef9e15a90f",
"/nuante/": "44b98855045a3e7c",
"/nuante/live.js": "4c4e62f5fe538100",
"/og/hub.jpg": "4e90e040a75a8c94",
"/parking/": "d0eea2314a43be81",
"/parking/barci/": "dad2d59bfbda15e8",
"/parking/barci/desen.js": "eb69ba01c5d57f72",
"/parking/barci/joc.js": "b45f7f6dac1d6138",
"/parking/barci/motor.js": "d62f8b8bce975360",
"/parking/barci/niveluri.js": "d5b3e374015404ce",
"/parking/barci/stil.css": "dd428fc1628fdcfb",
"/parking/barci/texte.js": "f7c2f2085d617d14",
"/parking/desen.js": "ed269392602ae5eb",
"/parking/joc.js": "b6d3ea8954fbd150",
"/parking/live.js": "9147458f8ba824df",
"/parking/motor.js": "8e6ee2c7cf0b30f2",
"/parking/niveluri.js": "81d7ba659614566d",
"/parking/stil.css": "d8e943cc5d6dfb77",
"/parking/texte.js": "0983b9587cb23b55",
"/pefir/": "53f8db97e71df39c",
"/pefir/date.js": "7babff5101052d1d",
"/pefir/earcut.js": "f520e5d31fc5a931",
"/pefir/forme.js": "6a16a13f8a888476",
"/pefir/glob.js": "97150be5c9b84cbf",
"/pefir/glob3d.js": "e9dbc22413edddbb",
"/pefir/harta.js": "9c91bbd91a1eedf4",
"/pefir/joc.js": "f19c09abd8c2d80b",
"/pefir/motor.js": "8fa91d3029eb23fc",
"/pefir/stil.css": "bea74e4f95f4bdbd",
"/pefir/texte.js": "834fabd536e61f8a",
"/picaturi/": "6ac042b0f6271a57",
"/picaturi/motor.js": "f8805b51d24c4e8b",
"/picaturi/texte.js": "db1873e107b73c83",
"/puzzle/": "a4ba1732c495d442",
"/puzzle/desene.js": "ad20fee808ba6521",
"/puzzle/motor.js": "66120245e3ac8041",
"/puzzle/texte.js": "3f4ec6dc8da74e67",
"/schite/": "8fa3fa7eecec9963",
"/schite/desene.js": "9bb64b4a3f1336ac",
"/schite/grile.js": "46737761e52cf69b",
"/schite/joc.js": "b8594718af67af36",
"/schite/motor.js": "aaf334a76c460ec4",
"/schite/stil.css": "de749d58996b0bc5",
"/schite/texte.js": "be3cfc0076489e16",
"/shared/account.js": "c2fdc9c1e3d896b4",
"/shared/ads.js": "0b80293532caeacc",
"/shared/btn.css": "e1c37c1fe3771332",
"/shared/cadou.js": "05d83272ba50be26",
"/shared/calm.js": "762f949457b1dd00",
"/shared/daily.js": "f59df6d664bfa636",
"/shared/daytop.js": "1248b1da5506fd36",
"/shared/duelui.js": "8ad357bbc4776bed",
"/shared/end.css": "7c5fbf93fbdc42e5",
"/shared/end.js": "85f8354ccbf213e8",
"/shared/feedback.js": "4bef2303da5ee064",
"/shared/figurine.js": "0a4a686f55f23735",
"/shared/finisaj.css": "d8b1eea6019a2ba2",
"/shared/finisaj.js": "96475803f2625621",
"/shared/fonts.css": "200d5ac9506a433d",
"/shared/fonts/nunito-latin-ext.woff2": "f682eec1df25f15c",
"/shared/fonts/nunito-latin.woff2": "1a48b70f97555c13",
"/shared/friends.js": "cd74c567acc4cd2a",
"/shared/homeart.js": "2708b62987b10c38",
"/shared/i18n/de.js": "67980843a6e80e2d",
"/shared/i18n/es.js": "ebaa283156454e06",
"/shared/i18n/fr.js": "a32ed9d2237604d0",
"/shared/i18n/it.js": "bae2b7ac92cffb8e",
"/shared/i18n/pt.js": "f81fbaa28d1bd350",
"/shared/i18n/ru.js": "6f0be503bc722d09",
"/shared/icons.js": "018d5a894c88b38b",
"/shared/land.css": "45452792f9d88551",
"/shared/lang.js": "cbd7cefadba2ebf8",
"/shared/leave.js": "8ce229ad3b542b68",
"/shared/live.js": "625d21b5bf7b5db5",
"/shared/meniu.css": "81b9ca529a7a6de3",
"/shared/meniu.js": "7163eebdecd75d73",
"/shared/meniu2.css": "260399aa74aeedfe",
"/shared/meniu2.js": "10688b2690906867",
"/shared/mytheme.js": "bb5cc8fd8aa08b80",
"/shared/names.js": "cff124bb11c0a68e",
"/shared/newsletter.js": "9be09e3d62d95064",
"/shared/nozoom.js": "10b563756c2f3549",
"/shared/pastelo.css": "c7e753955a2471aa",
"/shared/pay.js": "fb2228cae99b9793",
"/shared/plus.js": "2107c85958fce66d",
"/shared/plusx.js": "9f78b3a4115eeaef",
"/shared/push.js": "6b5144ee2b9e390b",
"/shared/pwa.js": "35093a4ed3d2339c",
"/shared/salut.js": "e41c8b70efb71d93",
"/shared/share.js": "49010389edff0889",
"/shared/shop.js": "47c6d776a7d3a88c",
"/shared/tur.js": "633520ec980bac42",
"/shared/update.js": "c7da27bb3bcd778c",
"/shared/vehicule.png": "097707c7806db596",
"/shared/vendor/supabase.js": "cd6b2c20154d569a",
"/shared/vorbe.js": "9cc96b904765f367",
"/steaguri/": "3c4dcfea08531e84",
"/steaguri/joc.js": "a0e0270ddc5ec51b",
"/steaguri/motor.js": "44a44d6a3fe5b068",
"/steaguri/stil.css": "ca5492a0f0a5ee5e",
"/steaguri/texte.js": "012e4fe53f7badad",
"/suma10/": "dc86a2fbee13d657",
"/suma10/motor.js": "f446597b9e3f6de8",
"/suma10/texte.js": "5b33841507aebc92",
"/trio/": "054db6729f09ffce",
"/trio/motor.js": "7195763b05c3e7c3",
"/trio/texte.js": "08e5631c5ba69df0",
"/xo/": "a4e21a1615096226",
"/xo/joc.js": "aa59bd1642266d12",
"/xo/motor.js": "7a6eff034415b340",
"/xo/net.js": "82da9a3cb7e0983e",
"/xo/stil.css": "aa3f5a7164e2444f",
"/xo/texte.js": "7f1dc82e1dc79658"
};

// Instalarea cere de pe site cât mai puține fișiere (Cloudflare blochează 10 secunde o adresă care cere prea multe deodată, eroarea 1015):
// 1. ce avem deja la fel (amprenta din PRE), în memoria altei versiuni sau în cea a browserului, se copiază fără internet;
// 2. restul vine pe rând, la GAP ms unul de altul. Limbile (OPT) se iau doar dacă jucătorul le-a folosit deja.
var GAP = 400, OPT = /\/i18n\//;
function print(r) { return r.clone().arrayBuffer().then(function (b) { return crypto.subtle.digest("SHA-256", b); }).then(function (h) { return Array.prototype.map.call(new Uint8Array(h, 0, 8), function (x) { return (x + 256).toString(16).slice(1); }).join(""); }); }
function same(u, list) {   // prima copie cu amprenta potrivită
  return Promise.all(list.map(function (r) { return r && r.ok ? print(r).catch(function () { return ""; }) : ""; })).then(function (h) { var i = h.indexOf(PRE[u]); return i < 0 ? null : list[i]; });
}
function kept(u) {
  return caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf("pastelo-") === 0; }).map(function (k) { return caches.open(k).then(function (c) { return c.matchAll(u, { ignoreSearch: true }); }); })); }).then(function (a) { return [].concat.apply([], a); });
}
function mem(x) { return Promise.resolve().then(function () { return fetch(new Request(x, { cache: "only-if-cached", mode: "same-origin" })); }).catch(function () { return null; }); }
var memOk = null;   // o adresă care nu poate fi în memorie: dacă totuși vine răspuns, browserul nu știe „doar din memorie” și sărim pasul
function seen(u) {   // memoria browserului, fără nicio cerere spre site
  memOk = memOk || mem("/version.json?m=" + Date.now()).then(function (r) { return !(r && r.ok); });
  return memOk.then(function (ok) { return ok ? Promise.all([mem(u + "?v=" + V), mem(u)]) : []; });
}
function wait(ms) { return new Promise(function (w) { setTimeout(w, ms); }); }
function busy(r) { return !!r && (r.status === 429 || r.status >= 500); }
function bring(c, u, n) {
  return fetch(new Request(u, { cache: "reload" })).then(function (r) {
    if (busy(r) && n) return wait(1000 * Math.min(30, (+r.headers.get("Retry-After") || 10) + 1)).then(function () { return bring(c, u, n - 1); });
    if (!r.ok || mixed(V, r)) throw r;
    return c.put(u, r);
  });
}
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    var need = [];
    return Promise.all(Object.keys(PRE).map(function (u) {
      return kept(u).then(function (old) {
        return same(u, old).then(function (r) { return r || seen(u).then(function (l) { return same(u, l); }); }).then(function (r) { if (r) return c.put(u, r.clone()); if (old.length || !OPT.test(u)) need.push(u); });
      }).catch(function () { need.push(u); });
    })).then(function () {
      return Promise.all(Object.keys(LST).map(function (u) { return kept(u).then(function (old) { return Promise.all(old.map(function (r) { return print(r).then(function (h) { return h === LST[u] ? c.put(u, r.clone()) : 0; }); })); }).catch(function () {}); }));
    }).then(function () {
      return need.sort().reduce(function (p, u, i) {
        return p.then(function () { return i ? wait(GAP) : 0; }).then(function () { return bring(c, u, 2); }).catch(function () {
          return caches.match(u, { ignoreSearch: true }).then(function (o) { return o && c.put(u, o); });   // n-a venit: păstrăm copia din versiunea dinainte
        }).catch(function () {});
      }, Promise.resolve());
    });
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf("pastelo-") === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

// Versiuni amestecate: pagina cere fișier.js?v=N, dar pe site e deja versiunea M (antetul X-PV). Nu le lăsăm împreună (o pagină veche cu un fișier nou se strică):
// scriptul e înlocuit cu o reîncărcare a paginii la versiunea nouă, de cel mult 3 ori la rând.
var LST = {
"/cuvinte/liste/de-5.js": "b5f0679eff42c9c0",
"/cuvinte/liste/de-6.js": "8f1485a45e9ea612",
"/cuvinte/liste/de-7.js": "7d659d26ad77ef0d",
"/cuvinte/liste/en-5.js": "40a710cc902fe47e",
"/cuvinte/liste/en-6.js": "69f2e50c70ae1267",
"/cuvinte/liste/en-7.js": "a54c0c272f67d0ba",
"/cuvinte/liste/es-5.js": "b5c714e19b663885",
"/cuvinte/liste/es-6.js": "2e8fadc6a0f58238",
"/cuvinte/liste/es-7.js": "18a65dbd7a42278b",
"/cuvinte/liste/fr-5.js": "c7c894de444efc64",
"/cuvinte/liste/fr-6.js": "5d33dc59f956d9e2",
"/cuvinte/liste/fr-7.js": "8d7e396f3443cb49",
"/cuvinte/liste/it-5.js": "a7c0abcf6b1a1d81",
"/cuvinte/liste/it-6.js": "77e74f4fd29cd8ab",
"/cuvinte/liste/it-7.js": "609d573fdad41aac",
"/cuvinte/liste/pt-5.js": "c29dc87461c3f295",
"/cuvinte/liste/pt-6.js": "c459cf4841c11d61",
"/cuvinte/liste/pt-7.js": "0c92232bf778e600",
"/cuvinte/liste/ro-5.js": "aa9554603b84469f",
"/cuvinte/liste/ro-6.js": "71c2a3d51cee1462",
"/cuvinte/liste/ro-7.js": "fa5d992caf931c33",
"/cuvinte/liste/ru-5.js": "e4b2a8321e58a00a",
"/cuvinte/liste/ru-6.js": "fbea4ad18d32b215",
"/cuvinte/liste/ru-7.js": "9b9cd50d7729c701",
"/pefir/liste/de.js": "d2fab333cdad2c69",
"/pefir/liste/en.js": "305a1474cba30051",
"/pefir/liste/es.js": "092e6a5af5f8c281",
"/pefir/liste/fr.js": "3d296c9d73a24796",
"/pefir/liste/it.js": "8048602b406ba7af",
"/pefir/liste/pt.js": "15015ba1ff679919",
"/pefir/liste/ro.js": "8149eda6d340ec27",
"/pefir/liste/ru.js": "d5efecc8e8cdccf0",
"/steaguri/liste/steaguri.js": "831cce1bcd355661"
};   // listele de cuvinte: nu se cer la instalare, dar cele folosite deja se păstrează la actualizare
function mixed(v, r) { if (r && /\/liste\//.test(r.url || "")) return ""; var p = r && r.headers && r.headers.get("X-PV"); return !!p && /^\d{3,}$/.test(String(v)) && p !== String(v) ? p : ""; }
function again(v) {
  return new Response('(function(){var k="pst_mix",n=0;try{n=+sessionStorage.getItem(k)||0;if(n>=3)return;sessionStorage.setItem(k,n+1)}catch(e){}if(window.__mix)return;window.__mix=1;document.documentElement.style.visibility="hidden";var u=new URL(location.href);u.searchParams.set("v","' + v + '");location.replace(u.href)})();', { headers: { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "no-store" } });
}
// paginile aduse chiar acum (shared/leave.js le cere când ajungi pe buton) se deschid direct din memorie
var fresh = {};
function put(req, res) {
  if (res && res.ok && !res.redirected) fresh[new URL(req.url).pathname] = Date.now();
  if (res && res.ok && res.type === "basic" && !res.redirected) { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, cp); }); }
  return res;
}
function fallback(req) {
  return caches.open(CACHE).then(function (c) {
    return c.match(req, { ignoreSearch: true }).then(function (r) { return r || caches.match(req, { ignoreSearch: true }); }).then(function (r) {   // și în memoria altei versiuni (în timpul actualizării)
      if (r || req.mode !== "navigate") return r || Response.error();
      var p = new URL(req.url).pathname.replace(/index\.html$/, "");
      return c.match(p, { ignoreSearch: true }).then(function (r2) { return r2 || c.match("/"); });
    });
  });
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var u = new URL(req.url);
  if (u.origin !== location.origin) return;
  if (/\/(version\.json|sw\.js)$/.test(u.pathname) || u.pathname.indexOf("/admin/") === 0 || u.pathname.indexOf("/cdn-cgi/") === 0) return;

  // pagini: internet întâi (cu limită de 0,3 s dacă o avem deja; 4 s la actualizare), apoi memorie
  if (req.mode === "navigate") {
    if (Date.now() - (fresh[u.pathname] || 0) < 15000 && !/[?&]v=/.test(u.search)) { e.respondWith(fallback(req).then(function (r) { return r && r.ok ? r : fetch(req); })); return; }
    e.respondWith(new Promise(function (ok) {
      var done = false, t = setTimeout(function () { fallback(req).then(function (r) { if (!done && r && r.ok) { done = true; ok(r); } }); }, /[?&]v=/.test(u.search) ? 4000 : 300);
      // „no-cache”: pagina se verifică mereu la site (răspuns scurt dacă nu s-a schimbat), ca să nu rămână o versiune veche
      fetch(req.url, { cache: "no-cache", credentials: "same-origin", redirect: "manual" }).then(function (r) {
        clearTimeout(t); if (done) { put(req, r); return; }
        if (!busy(r)) { done = true; ok(put(req, r)); return; }
        return fallback(req).then(function (h) { if (!done) { done = true; ok(h && h.ok ? h : r); } });   // site-ul refuză (prea multe cereri) sau are o problemă: jocul din memorie, nu pagina de eroare
      })
        .catch(function () { clearTimeout(t); if (!done) { done = true; ok(fallback(req)); } });
    }));
    return;
  }
  // fișiere: cu versiune în adresă → memorie întâi; altfel (sau la reîmprospătare cerută) → internet întâi
  var versioned = /[?&]v=/.test(u.search) && req.cache !== "reload" && req.cache !== "no-store";
  var ver = u.searchParams.get("v"), own = versioned && (ver === V || u.pathname in LST);
  e.respondWith(
    (versioned ? caches.match(req) : Promise.resolve(null)).then(function (hit) {
      return hit || !own ? hit : caches.open(CACHE).then(function (c) { return c.match(u.pathname); });   // fișierul păstrat la instalare, din aceeași versiune cu pagina
    }).then(function (hit) {
      if (hit) return hit;
      // răspuns greșit sau rețea întreruptă: mai încercăm o dată, apoi copia din memorie (altfel pagina rămâne fără stil)
      function get() { return fetch(req).then(function (r) { if (!r.ok && r.status !== 0 && r.status !== 304) throw r; var p = versioned && (req.destination === "script" || req.destination === "style") && mixed(ver, r); return p ? req.destination === "script" ? again(p) : r : put(req, r); }); }
      return get().catch(function (bad) { if (bad && bad.status === 429) throw bad; return wait(350).then(get); })
        .catch(function (bad) { return fallback(req).then(function (r) { return r && r.type !== "error" ? r : bad instanceof Response ? bad : Response.error(); }); });
    })
  );
});

// memento zilnic: serverul trimite {t: titlu, b: text, u: adresă}
self.addEventListener("push", function (e) {
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { t: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.t || "Pastelo", {
    body: d.b || "", icon: "/logo/pastelo-icon-192.png?v=3", badge: "/logo/pastelo-badge-96.png?v=3",
    tag: "pastelo-daily", renotify: true, data: { url: d.u || "/" }
  }));
});
// la apăsarea pe notificare: deschide Pastelo
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || "/";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) if ("focus" in cs[i]) { cs[i].navigate(url); return cs[i].focus(); }
    return self.clients.openWindow(url);
  }));
});
