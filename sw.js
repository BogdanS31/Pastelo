/* Pastelo – service worker (generat de tools/mksw.py; nu edita sw.js direct).
   - Paginile: întâi de pe internet (mereu cea mai nouă versiune); fără internet, din memorie.
   - Fișierele cu ?v=N în adresă nu se schimbă niciodată: din memorie dacă le avem, altfel de pe internet.
   - version.json și cererile spre alte site-uri (Supabase, Cloudflare) nu trec deloc prin memorie. */
var V = "324", CACHE = "pastelo-" + V;
var PRE = {
"/": "8212cf08958e7339",
"/biliard/": "556289c5a21dc064",
"/biliard/joc.js": "1f50d3c1b7292846",
"/biliard/motor.js": "643770d07a6dc331",
"/biliard/net.js": "9f3d4d65f63c86fa",
"/biliard/niveluri.js": "253e7a23e5607bc6",
"/biliard/stil.css": "7635522250d2c68c",
"/biliard/texte.js": "165ea0cbe94068f8",
"/blocuri/": "d2566e9e8472c959",
"/blocuri/aventuri.js": "b292c60fa1d10935",
"/blocuri/duel.js": "600cfbab87821f17",
"/blocuri/goal.js": "081cb0b796575698",
"/blocuri/live.js": "41dd344da1752a78",
"/blocuri/tablouri.js": "1974d19f50494b63",
"/cuvinte/": "87936c4ce4c21242",
"/cuvinte/limbi.js": "a7cabf2128884141",
"/golf/": "57ede1e2c269741e",
"/golf/joc.js": "8e531bebcf4f5ddd",
"/golf/motor.js": "8ec42e280021d4be",
"/golf/net.js": "f42121b16a7e66a3",
"/golf/niveluri.js": "97148bdfa11fedb9",
"/golf/stil.css": "5b4bd35c4cda1947",
"/golf/texte.js": "ddc13126d50d2bc7",
"/logo/pastelo-badge-96.png": "59363bfd5a5fc238",
"/logo/pastelo-icon-192.png": "4690aeeef75dcac1",
"/logo/pastelo-icon.svg": "55dce424aec741ac",
"/logo/pastelo-mark.svg": "55dce424aec741ac",
"/manifest.webmanifest": "7f580a19fbdefef9",
"/noua/": "3e15646f1675072f",
"/noua/grile.js": "23d1422335ba5c5c",
"/noua/joc.js": "85b93bbc204a253f",
"/noua/motor.js": "e47a2ba952f025f3",
"/noua/stil.css": "5683eb0ad210bf48",
"/noua/texte.js": "407d71ef9e15a90f",
"/nuante/": "a9ceba8d492c2281",
"/nuante/live.js": "4c4e62f5fe538100",
"/parking/": "d9b0a271612db454",
"/parking/desen.js": "2bbbc04e3b4e4f48",
"/parking/joc.js": "8d8b6caf9e12ec26",
"/parking/live.js": "974feb6f45376bb6",
"/parking/motor.js": "d09b4ad295d61528",
"/parking/niveluri.js": "40d2bfeff1601db4",
"/parking/stil.css": "494aec852ca7f2dc",
"/parking/texte.js": "373e62033f382aa1",
"/picaturi/": "d908d4fb6e96ee5c",
"/picaturi/motor.js": "f8805b51d24c4e8b",
"/picaturi/texte.js": "db1873e107b73c83",
"/puzzle/": "dd886d07082dbd44",
"/puzzle/desene.js": "ad20fee808ba6521",
"/puzzle/motor.js": "66120245e3ac8041",
"/puzzle/texte.js": "3f4ec6dc8da74e67",
"/schite/": "9bec49245f60ca63",
"/schite/desene.js": "9bb64b4a3f1336ac",
"/schite/grile.js": "46737761e52cf69b",
"/schite/joc.js": "b8594718af67af36",
"/schite/motor.js": "aaf334a76c460ec4",
"/schite/stil.css": "de749d58996b0bc5",
"/schite/texte.js": "be3cfc0076489e16",
"/shared/account.js": "f3bd32f100b18599",
"/shared/ads.js": "0b80293532caeacc",
"/shared/btn.css": "768232cb7ae04300",
"/shared/cadou.js": "f771a4d1d77bc974",
"/shared/calm.js": "762f949457b1dd00",
"/shared/daily.js": "84869dedd1895069",
"/shared/daytop.js": "ef9e9a7a3f62e62c",
"/shared/duelui.js": "8981c135fe81dcd3",
"/shared/end.css": "6c3103dffba935c8",
"/shared/end.js": "85f8354ccbf213e8",
"/shared/feedback.js": "bdd81a923e728424",
"/shared/figurine.js": "0a4a686f55f23735",
"/shared/finisaj.css": "d8b1eea6019a2ba2",
"/shared/finisaj.js": "7b4860c013a2877f",
"/shared/fonts.css": "200d5ac9506a433d",
"/shared/fonts/nunito-latin-ext.woff2": "f682eec1df25f15c",
"/shared/fonts/nunito-latin.woff2": "1a48b70f97555c13",
"/shared/friends.js": "3d6e60567c220aac",
"/shared/homeart.js": "cf61c442be2caea6",
"/shared/i18n/de.js": "9594a979bdd8e60c",
"/shared/i18n/es.js": "8ed9f168a1b4f19c",
"/shared/i18n/fr.js": "3cfaa0a8a7e68f47",
"/shared/i18n/it.js": "f44032e2c83b9722",
"/shared/i18n/pt.js": "588e999e0c5365e1",
"/shared/i18n/ru.js": "776c78650e6f6b71",
"/shared/icons.js": "018d5a894c88b38b",
"/shared/land.css": "45452792f9d88551",
"/shared/lang.js": "cbd7cefadba2ebf8",
"/shared/leave.js": "8ce229ad3b542b68",
"/shared/live.js": "9a4b7d2a8961b136",
"/shared/meniu.css": "81b9ca529a7a6de3",
"/shared/meniu.js": "b6e619e40a5d69a5",
"/shared/meniu2.css": "5b3f83d224d6c363",
"/shared/meniu2.js": "e06cd34c668eacf2",
"/shared/mytheme.js": "bb5cc8fd8aa08b80",
"/shared/names.js": "cff124bb11c0a68e",
"/shared/newsletter.js": "9be09e3d62d95064",
"/shared/nozoom.js": "7b6dec654ad625ec",
"/shared/pastelo.css": "2442a7712738ed81",
"/shared/pay.js": "bb5f0471243f0baa",
"/shared/plus.js": "2107c85958fce66d",
"/shared/plusx.js": "1196c9e066ffe28c",
"/shared/push.js": "24425a9e56505be2",
"/shared/pwa.js": "cc6849e397340891",
"/shared/share.js": "49010389edff0889",
"/shared/shop.js": "47c6d776a7d3a88c",
"/shared/tur.js": "12d14b2ba8afcd5a",
"/shared/update.js": "c7da27bb3bcd778c",
"/shared/vendor/supabase.js": "cd6b2c20154d569a",
"/suma10/": "a71b2c1f1a7ae748",
"/suma10/motor.js": "f446597b9e3f6de8",
"/suma10/texte.js": "5b33841507aebc92",
"/trio/": "268574ef534975b7",
"/trio/motor.js": "7195763b05c3e7c3",
"/trio/texte.js": "08e5631c5ba69df0",
"/xo/": "5b2632ba78f9668b",
"/xo/joc.js": "abbc77c5ffea58c3",
"/xo/motor.js": "7a6eff034415b340",
"/xo/net.js": "e8ccda126607a349",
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
"/cuvinte/liste/ru-7.js": "9b9cd50d7729c701"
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
