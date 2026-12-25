/* Pastelo – fereastra de duel și semnul duelului, pentru jocurile fără duel.js (Nuanțe).
   Aceeași înfățișare ca în Blocuri: window.PDUELUI = { show, hide, esc, icon, share, live, leave, toast }. Fără emoji. */
(function () {
  function sword(cols, ang) {
    var g = "";
    for (var i = 0; i < 5; i++) g += '<rect x="20.6" y="' + (1 + i * 5.6) + '" width="6.8" height="5.2" rx="1.7" fill="' + cols[i] + '"/>';
    g += '<rect x="21.8" y="2" width="2" height="25" rx="1" fill="#fff" opacity=".35"/><rect x="15" y="29.4" width="18" height="3.8" rx="1.9" fill="#a6a1e8"/>';
    g += '<rect x="22.3" y="33" width="3.4" height="6.6" rx="1.4" fill="#4a4458"/><circle cx="24" cy="41.6" r="2.5" fill="#ffd36b"/>';
    return '<g transform="translate(0 5) rotate(' + ang + ' 24 16)">' + g + "</g>";
  }
  var ICON = '<svg class="duelIc" viewBox="0 0 48 48" aria-hidden="true">' +
    sword(["#7ec8e3", "#9de5c8", "#c3d9ff", "#e0f0a8", "#9de5c8"], -40) + sword(["#f6a9bd", "#ffc285", "#cbb5f2", "#ffe28a", "#f6a9bd"], 40) +
    '<path d="M24 2.5l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1z" fill="#ffd36b"/></svg>';
  var CSS =
    "#duelMod .card{width:min(92vw,370px);text-align:center;padding:22px 20px}" +
    "#duelMod h3{margin:4px 0 6px;font-size:24px;font-weight:900}#duelMod p{margin:4px 0 10px;color:var(--mut,#8a8398);font-weight:600}" +
    "#duelMod .dIc{line-height:1;height:56px;animation:dPop .5s cubic-bezier(.3,1.6,.5,1) both}@keyframes dPop{from{transform:scale(0) rotate(-30deg)}}" +
    "#duelMod .dIc .duelIc,#duelMod .dIc svg{width:64px;height:64px;display:block;margin:0 auto;filter:drop-shadow(0 3px 4px rgba(60,40,90,.18))}" +
    "#duelMod .vs{display:flex;align-items:stretch;gap:8px;margin:12px 0}" +
    "#duelMod .pl{flex:1;background:var(--bg,#fbf7f2);border-radius:18px;padding:12px 8px;border:3px solid transparent;transition:transform .3s}" +
    "#duelMod .pl.w{border-color:var(--p1);transform:scale(1.04)}#duelMod .pl small{display:block;font-weight:800;color:var(--mut,#8a8398);font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    "#duelMod .pl b{display:block;font-size:26px;font-weight:900}#duelMod .pl i{font-style:normal;display:block;height:24px}#duelMod .pl i svg{width:22px;height:22px}" +
    "#duelMod .vsT{align-self:center;font-weight:900;color:var(--mut,#8a8398)}" +
    "#duelMod .big{margin-top:8px;width:100%;display:block}#duelMod .big.ghost{background:var(--cell)!important;color:var(--ink)}#duelMod .dGo{background:linear-gradient(90deg,var(--p4),var(--p0))!important;color:#3d3550}" +
    "#bLive{width:100%;margin-top:12px}";
  function ensure() {
    if (document.getElementById("duelMod")) return;
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    var m = document.createElement("div"); m.className = "mod"; m.id = "duelMod"; m.innerHTML = '<div class="card"></div>';
    m.addEventListener("click", function (e) { if (e.target === m && !m.hasAttribute("data-lock")) hide(); });  // data-lock: fereastra se închide doar din butoane
    document.body.appendChild(m);
  }
  function show(html, btns) {
    ensure();
    var m = document.getElementById("duelMod"), c = m.querySelector(".card");
    m.removeAttribute("data-lock");
    c.innerHTML = html;
    btns.forEach(function (b) {
      var el = document.createElement("button"); el.className = "big" + (b.cls ? " " + b.cls : ""); el.textContent = b.t;
      el.onclick = function () { if (!b.keep) hide(); if (b.fn) b.fn(); }; c.appendChild(el);
    });
    m.classList.add("on");
  }
  function hide() { var m = document.getElementById("duelMod"); if (m) m.classList.remove("on"); }
  function esc(t) { var d = document.createElement("i"); d.textContent = t; return d.innerHTML; }
  function toast(t) { var el = document.getElementById("toast"); if (!el) return; el.textContent = t; el.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(function () { el.classList.remove("on"); }, 2600); }
  // „în duel”: update.js nu te trimite la pagina principală la revenire
  function live() { try { localStorage.setItem("pastelo_duel", String(Date.now())); } catch (e) {} }
  function leave() {
    try { localStorage.removeItem("pastelo_duel"); } catch (e) {}
    try { if (/[?&]live=/.test(location.search)) history.replaceState(null, "", location.pathname); } catch (e) {}
  }
  var COPIED = { ro: "Linkul a fost copiat. Lipește-l în conversație!", en: "Link copied. Paste it into your chat!", ru: "Ссылка скопирована. Вставьте её в чат!", es: "Enlace copiado. ¡Pégalo en el chat!", pt: "Link copiado. Cole-o na conversa!", fr: "Lien copié. Colle-le dans la discussion !", de: "Link kopiert. Füge ihn im Chat ein!", it: "Link copiato. Incollalo nella chat!" };
  var sentAt = 0;
  function share(text, url) {
    if (Date.now() - sentAt < 1500) return; sentAt = Date.now();   // apăsare dublă: o singură fereastră de trimis
    live();
    var full = text + "\n" + url, c = (window.PL && PL.code) || "ro";
    function copy() { (navigator.clipboard ? navigator.clipboard.writeText(full) : Promise.reject()).then(function () { toast(COPIED[c] || COPIED.en); }, function () { window.prompt("", full); }); }
    if (navigator.share) { navigator.share({ text: full }).catch(function (e) { if (!e || e.name !== "AbortError") copy(); }); return; }
    copy();
  }
  window.PDUELUI = { show: show, hide: hide, esc: esc, icon: ICON, share: share, live: live, leave: leave, toast: toast };
})();
