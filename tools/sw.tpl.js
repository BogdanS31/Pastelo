/* Pastelo – service worker (generat de tools/mksw.py; nu edita sw.js direct).
   - Paginile: întâi de pe internet (mereu cea mai nouă versiune); fără internet, din memorie.
   - Fișierele cu ?v=N în adresă nu se schimbă niciodată: din memorie dacă le avem, altfel de pe internet.
   - version.json și cererile spre alte site-uri (Supabase, Cloudflare) nu trec deloc prin memorie. */
var V = "__V__", CACHE = "pastelo-" + V;
var PRE = __PRE__;

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    // câte unul, ca un fișier lipsă să nu oprească instalarea
    return Promise.all(PRE.map(function (u) { return c.add(new Request(u, { cache: "reload" })).catch(function () {
      return caches.match(u, { ignoreSearch: true }).then(function (o) { return o && c.put(u, o); });   // n-a venit: păstrăm copia din versiunea dinainte
    }).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf("pastelo-") === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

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
  if (/\/(version\.json|sw\.js)$/.test(u.pathname) || u.pathname.indexOf("/admin/") === 0) return;

  // pagini: internet întâi (cu limită de 0,3 s dacă o avem deja; 4 s la actualizare), apoi memorie
  if (req.mode === "navigate") {
    if (Date.now() - (fresh[u.pathname] || 0) < 15000 && !/[?&]v=/.test(u.search)) { e.respondWith(fallback(req).then(function (r) { return r && r.ok ? r : fetch(req); })); return; }
    e.respondWith(new Promise(function (ok) {
      var done = false, t = setTimeout(function () { fallback(req).then(function (r) { if (!done && r && r.ok) { done = true; ok(r); } }); }, /[?&]v=/.test(u.search) ? 4000 : 300);
      // „no-cache”: pagina se verifică mereu la site (răspuns scurt dacă nu s-a schimbat), ca să nu rămână o versiune veche
      fetch(req.url, { cache: "no-cache", credentials: "same-origin", redirect: "manual" }).then(function (r) { clearTimeout(t); if (!done) { done = true; ok(put(req, r)); } else put(req, r); })
        .catch(function () { clearTimeout(t); if (!done) { done = true; ok(fallback(req)); } });
    }));
    return;
  }
  // fișiere: cu versiune în adresă → memorie întâi; altfel (sau la reîmprospătare cerută) → internet întâi
  var versioned = /[?&]v=/.test(u.search) && req.cache !== "reload" && req.cache !== "no-store";
  e.respondWith(
    (versioned ? caches.match(req) : Promise.resolve(null)).then(function (hit) {
      if (hit) return hit;
      // răspuns greșit sau rețea întreruptă: mai încercăm o dată, apoi copia din memorie (altfel pagina rămâne fără stil)
      function get() { return fetch(req).then(function (r) { if (!r.ok && r.status !== 0 && r.status !== 304) throw r; return put(req, r); }); }
      return get().catch(function () { return new Promise(function (w) { setTimeout(w, 350); }).then(get); })
        .catch(function (bad) { return fallback(req).then(function (r) { return r && r.type !== "error" ? r : bad instanceof Response ? bad : Response.error(); }); });
    })
  );
});

// memento zilnic: serverul trimite {t: titlu, b: text, u: adresă}
self.addEventListener("push", function (e) {
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { t: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.t || "Pastelo", {
    body: d.b || "", icon: "/logo/pastelo-icon-192.png?v=3", badge: "/logo/pastelo-badge-96.png?v=3",
    tag: "pastelo-daily", renotify: false, data: { url: d.u || "/" }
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
