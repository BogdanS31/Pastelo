/* Pastelo – meniul scurt (v317; din v319 în toate jocurile). Stilul: shared/meniu2.css.
   Se încarcă după meniu.js și înaintea codului jocului. Mută bucățile cardurilor, nu le reface: id-urile rămân, deci jocul le completează ca înainte.
   window.PMENIU (scris în pagină, înainte de fișier) = { mare: cardul principal, toate: true dacă grila lui stă într-o foaie („Vezi toate”), placi: [carduri], foi: [plăcile care deschid o foaie],
   rand: cardul arătat ca rând (mingea, garajul), randuri: [butoane gata făcute, puse ca rânduri] }.
   Jocurile își rescriu className la carduri, deci plăcile se recunosc după loc (.mT2 > .mCard), nu după o clasă pusă de aici.
   „bLive” (shared/live.js) și „mMis” (shared/daily.js) apar mai târziu; le mutăm când vin. */
(function () {
  var C = window.PMENIU, $ = function (i) { return document.getElementById(i); }, menu = $("menu"), M; if (!C || !menu) return;
  var IN = menu.querySelector(".in"), LG = (window.PL && PL.code) || "ro", TO = { ro: "Vezi toate", en: "See all", ru: "Все", es: "Ver todos", pt: "Ver todos", fr: "Tout voir", de: "Alle", it: "Vedi tutti" }, ch = '<svg class="sg" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 6l6 6-6 6"/></svg>', deLa = null;
  document.body.classList.add("mS");
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (t === "button") e.type = "button"; if (h) e.innerHTML = h; return e; }
  function sus(m, on) { if (on) { deLa = document.activeElement; m.querySelector(".card").scrollTop = 0; } m.classList.toggle("on", on); if (!on && deLa && deLa.isConnected) { try { deLa.focus({ preventScroll: true }); } catch (e) {} deLa = null; } }
  function foaie(id, card) {   // o foaie goală; titlul și textul se iau din card la deschidere
    var m = el("div", "mod foM"), c = el("div", "card"); m.id = id; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); if (card) { c.appendChild(el("h3", "foT")); c.appendChild(el("p", "foP")); c.appendChild(el("p", "foP foS")); } m.appendChild(c); menu.appendChild(m);
    m.addEventListener("click", function (e) { if (e.target === m) sus(m, false); });
    m.open = function () { if (card) { c.children[0].textContent = card.querySelector("h3").textContent; var l = card.querySelector(".lv, .lvT, .badge"), x = l && !l.hidden && /\d/.test(l.textContent) ? l.textContent : ""; c.children[1].textContent = card === M ? "" : card.querySelector("p").textContent; c.children[2].textContent = x; } sus(m, true); }; return m;
  }
  function muta(card, m) { [].slice.call(card.children).forEach(function (e) { if (!e.classList.contains("pzH")) m.firstChild.appendChild(e); }); }
  function urmareste(e, f) { new MutationObserver(f).observe(e, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["class", "aria-pressed"] }); f(); }

  // cardul mare: nivelul la care ai rămas, cu grila în foaie, sau provocarea zilei, cu clasamentul și arhiva lângă buton
  M = $(C.mare); menu.querySelector(".hero").insertAdjacentElement("afterend", M);
  if (C.toate) { var go = M.querySelector(".big"), fM = foaie("foN", M), r = el("div", "mB"), t = el("button", "toT"); muta(M, fM); t.textContent = TO[LG] || TO.en; t.onclick = fM.open; r.appendChild(go); r.appendChild(t); M.appendChild(r); }
  else IN.classList.add("mI");

  // plăcile
  var P = el("div", "mT2"); M.insertAdjacentElement("afterend", P);
  C.placi.forEach(function (id) {
    var c = $(id), al = c.querySelector(".albR"), th, h = c.querySelector("h3"); P.appendChild(c); if (c.classList.contains("half")) return;
    if (al) { var z = el("div", "pzH"), d = el("div"); al.classList.add("th"); c.insertBefore(z, c.firstChild); z.appendChild(al); [].slice.call(c.querySelectorAll("h3, p, .badge")).forEach(function (e) { d.appendChild(e); }); z.appendChild(d); }   // cardul cu patru tablouri mici: ele devin desenul plăcii
    th = c.querySelector(".th, .thB"); th.classList.add("mic");
    if (C.foi && C.foi.indexOf(id) >= 0) {
      var m = foaie("fo" + id, c), b = el("button", "big"); muta(c, m); c.appendChild(b); b.onclick = m.open;
      var lv = m.querySelector(".lvls"), g = m.querySelector(".big");
      urmareste(m.firstChild, function () { var o = lv && lv.querySelector(".on"), x = o ? (g && g.dataset.cont ? g.textContent + " · " : "") + o.textContent : g ? g.textContent : "";   // partidă începută: „Continuă · Ușor”
         if (b.textContent !== x) b.textContent = x; });
    }
    var bb = c.querySelector(":scope > .big"); if (h.id) bb.setAttribute("aria-labelledby", h.id + " " + (bb.id || (bb.id = id + "bt")));
  });

  // rândurile
  var R = el("div", "mR"); P.insertAdjacentElement("afterend", R);
  function rand(ic, f) { var b = el("button", "", '<span class="ii" aria-hidden="true"></span><span class="tt"><b></b><small hidden></small></span><em hidden></em>' + ch); if (typeof ic === "string") b.firstChild.innerHTML = ic; else { b.firstChild.classList.add("cu0"); b.firstChild.appendChild(ic); } b.onclick = f; return b; }
  if (C.rand) (function () {
    var c = $(C.rand), th = c.querySelector(".th"), m = foaie("foB", c); muta(c, m); th.classList.add("mic"); var b = rand(th, m.open), s = b.querySelector("small"), g = m.querySelector(".garG"); R.appendChild(b); c.hidden = true; c.style.display = "none"; menu.appendChild(c);
    urmareste(g, function () { b.querySelector("b").textContent = c.querySelector("h3").textContent; var a = g.querySelector('[aria-pressed="true"] b'); s.hidden = !a; s.textContent = a ? a.textContent : ""; });
  })();
  (C.randuri || []).forEach(function (id) { R.appendChild($(id)); $(id).insertAdjacentHTML("beforeend", ch); });
  function misiuni(x) {
    var m = foaie("foM"), b = rand('<svg viewBox="0 0 24 24"><path d="M9.5 6.5h10M9.5 12h10M9.5 17.5h10M4 6.5l1.200 1.200L7 5.5M4 12l1.200 1.200L7 11M4 17.5l1.200 1.200 1.800-2.200"/></svg>', m.open), e = b.querySelector("em"); m.firstChild.appendChild(x); R.insertBefore(b, R.firstChild); e.hidden = false;
    urmareste(x, function () { b.querySelector("b").textContent = x.querySelector("h3").textContent; e.textContent = x.querySelector(".pchC").textContent; var a = x.classList.contains("are"), z = b.querySelector("small"); b.classList.toggle("are", a); z.hidden = !a; z.textContent = a ? x.dataset.pr : ""; }); b.classList.add("misR");
  }
  function vine() { var x = $("mMis"), l = $("bLive"); if (x && !x.closest(".foM")) misiuni(x); if (l && l.parentNode !== P) P.insertBefore(l, P.children[1] || null); }
  new MutationObserver(vine).observe(IN, { childList: true, subtree: true }); vine();

  // foaia se închide când pornește jocul, la Escape și când apeși o misiune care te duce în joc
  new MutationObserver(function () { if (!menu.classList.contains("on")) [].forEach.call(menu.querySelectorAll(".foM.on"), function (m) { deLa = null; sus(m, false); }); }).observe(menu, { attributes: true, attributeFilter: ["class"] });
  document.addEventListener("keydown", function (e) { if (e.key !== "Escape") return; var m = menu.querySelector(".foM.on"); if (m) sus(m, false); });
})();
