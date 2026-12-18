/* Pastelo – actualizare automată.
   La deschidere, pagina citește version.json (fără cache). Dacă versiunea de pe site e mai nouă decât cea
   din pagină (data-v), reîmprospătează fișierele din memoria browserului și reîncarcă pagina o singură dată.
   Util mai ales pe telefon (Safari, browserul din Telegram/Instagram), care păstrează pagini vechi. */
(function () {
  var me = document.currentScript, cur = me && me.getAttribute("data-v");
  if (!cur || !window.fetch) return;
  var root = new URL(me.getAttribute("src").replace(/shared\/update\.js.*$/, ""), location.href).href;
  fetch(root + "version.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) {
    var v = String(j && j.v || "");
    if (!v || v === cur) return;
    var key = "pst_upd_" + v;
    try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, "1"); } catch (e) {}
    var urls = [];
    document.querySelectorAll("script[src],link[rel=stylesheet][href]").forEach(function (el) { urls.push(el.src || el.href); });
    Promise.all(urls.map(function (u) { return fetch(u, { cache: "reload" }).catch(function () {}); })).then(function () {
      var u = new URL(location.href); u.searchParams.set("v", v); location.replace(u.href);
    });
  }).catch(function () {});
})();
