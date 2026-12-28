/* Pastelo – fereastra „Bun venit în Pastelo Plus”, arătată imediat după cumpărare,
   cu tot ce a primit jucătorul. După cumpărare rămâne și notificarea pst_plusNew = true
   (punct roșu la setări și „Nou” la Teme) până când jucătorul deschide meniul de teme.
   Comună pentru Blocuri și Cuvinte. */
(function () {
  function get(k, d) { try { var v = localStorage.getItem("pst_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem("pst_" + k, JSON.stringify(v)); } catch (e) {} }

  var PREM = [["#e8b86d","#d98b6c","#a7c4a0"],["#f4a3a3","#f7e59a","#9cc9ef"],["#f4a7bf","#f9d27e","#a9d3a3"],["#e9a46f","#f2c879","#b5c98e"],
              ["#8ec9ee","#b8e3e0","#c9c0f0"],["#ff9ecf","#ffd36e","#8fe3d1"],["#7ee0f0","#f59fe0","#fff08a"],["#a8d8a0","#f5c6d6","#f8e29a"]];
  var TX = {
    ro: { t: "Bun venit în Pastelo Plus!", p: "Mulțumim! Iată tot ce ai primit:",
          ads: "Fără reclame", adsP: "pe tot site-ul, fără întreruperi",
          th: "Toate cele 13 teme", thP: "inclusiv cele 8 noi: Retro, Clasic, Sakura, Toamnă, Iarnă, Bomboane, Arcade, Grădină",
          fg: "Toate cele 14 figurine", fgP: "accesorii pentru jeleul tău, pe tot site-ul",
          rot: "+2 rotiri", rotP: "la începutul fiecărei partide de Blocuri (nu în Provocarea zilei)",
          bd: "Insigna Plus", bdP: "pe profilul tău de pe pagina principală",
          see: "Vezi temele", ok: "Minunat!" },
    en: { t: "Welcome to Pastelo Plus!", p: "Thank you! Here's everything you got:",
          ads: "No ads", adsP: "across the whole site, no interruptions",
          th: "All 13 themes", thP: "including the 8 new ones: Retro, Classic, Sakura, Autumn, Winter, Candy, Arcade, Garden",
          fg: "All 14 figurines", fgP: "accessories for your jelly, across the site",
          rot: "+2 rotations", rotP: "at the start of every Blocks game (not in the Daily challenge)",
          bd: "The Plus badge", bdP: "on your profile on the home page",
          see: "See themes", ok: "Great!" }
  };

  var CSS =
    "#ppW{position:fixed;inset:0;z-index:60;background:rgba(40,30,55,.45);display:none;place-items:center;padding:18px}" +
    "#ppW.on{display:grid}" +
    "#ppW .ppC{width:min(94vw,380px);max-height:90vh;overflow:hidden auto;overscroll-behavior:contain;touch-action:pan-y;background:var(--card,#fff);color:var(--ink,#4a4458);border-radius:26px;padding:22px 20px 18px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.25);animation:ppIn .45s cubic-bezier(.3,1.5,.5,1) both;position:relative}" +
    "@keyframes ppIn{from{transform:scale(.7) translateY(20px);opacity:0}}" +
    "#ppW .ppStar{font-size:44px;line-height:1;height:52px;animation:ppSpin 1.4s ease both}@keyframes ppSpin{from{transform:rotate(-200deg) scale(0)}}" +
    "#ppW h3{margin:6px 0 4px;font-size:23px;font-weight:900;background:linear-gradient(90deg,#ff9ecf,#b69cff,#7ee0f0);-webkit-background-clip:text;background-clip:text;color:transparent}" +
    "#ppW .ppP{margin:0 0 12px;color:var(--mut,#8a8398);font-weight:700}" +
    "#ppW .ppR{display:flex;gap:12px;align-items:center;text-align:left;padding:10px 12px;border-radius:16px;background:var(--bg,#fbf7f2);margin-top:8px;opacity:0;animation:ppRow .4s ease forwards}" +
    "@keyframes ppRow{from{opacity:0;transform:translateX(-14px)}to{opacity:1;transform:none}}" +
    "#ppW .ppI svg{width:26px;height:26px}#ppW .ppI{flex:0 0 40px;height:40px;border-radius:12px;display:grid;place-items:center;font-size:22px;background:var(--card,#fff)}" +
    "#ppW .ppR b{display:block;font-weight:900;font-size:15px}#ppW .ppR small{display:block;color:var(--mut,#8a8398);font-weight:700;font-size:12px;line-height:1.3}" +
    "#ppW .ppSw{display:flex;gap:3px;margin-top:5px}#ppW .ppSw span{display:flex;border-radius:5px;overflow:hidden}#ppW .ppSw i{width:7px;height:14px}" +
    "#ppW .ppFg{display:flex;margin-top:4px}#ppW .ppFg svg{width:24px;height:24px;margin-right:-4px;overflow:visible}" +
    "#ppW .ppB{display:flex;gap:10px;margin-top:16px}#ppW .ppB button{flex:1;border:0;border-radius:99px;padding:13px;font:inherit;font-weight:900;font-size:15px;cursor:pointer;color:#3d3550}" +
    "#ppW .ppSee{background:var(--cell,#efe9e2);color:var(--ink,#4a4458)!important}#ppW .ppOk{background:linear-gradient(90deg,#ffcf6b,#ff9db8)}" +
    "#ppW .ppCf{position:absolute;inset:0;overflow:hidden;pointer-events:none;border-radius:26px}#ppW .cf{position:absolute;top:-10px;width:8px;height:12px;border-radius:2px;animation:ppCf 1.8s ease-in forwards;pointer-events:none}" +
    "@keyframes ppCf{to{transform:translateY(520px) rotate(540deg);opacity:0}}";

  function lang() { return window.PL ? PL.base : get("lang", "ro") === "en" ? "en" : "ro"; }

  // tot ce aduce Plus, ca rânduri: [pictogramă, titlu, explicație, desen în plus, svg propriu]
  function daruri(x, sw, fg) {
    var rows = [
      ["noads", x.ads, x.adsP, ""], ["palette", x.th, x.thP, '<div class="ppSw">' + sw + "</div>"],
      ["jelly", x.fg, x.fgP, fg ? '<div class="ppFg">' + fg + "</div>" : ""], ["rotate", x.rot, x.rotP, ""], ["sparkle", x.bd, x.bdP, ""]
    ];
    if (window.PLX) { var q = PLX.text(); rows.splice(3, 0, ["shield", q.rP, q.rPp, ""], ["undo", q.rU, q.rUp, ""], ["palette", window.PMINE ? PMINE.name() : "", q.rCp, ""], ["", q.rA, q.rAp, "", PLX.cal], ["", q.rS, q.rSp, "", PLX.chart], ["", q.rH, q.rHp, "", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1.1 2v.2h5v-.2c.1-.8.5-1.5 1.1-2A6 6 0 0 0 12 3z" fill="#ffe28a"/><path d="M10 19.5h4"/></svg>'], ["", q.rV, q.rVp, "", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 16V7.5A1.5 1.5 0 0 1 4.5 6H15l5 5.5V16H3z" fill="#ffd9e2"/><path d="M6 9.5h5.5V12H6z" fill="#bfe6ff"/><circle cx="7.5" cy="17" r="2.2" fill="#fff"/><circle cx="16" cy="17" r="2.2" fill="#fff"/></svg>'], ["", q.rB, q.rBp, "", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5" fill="#c5e8b7"/><path d="M8.4 5c-1.6 4.500-1.600 9.500 0 14M15.600 5c1.600 4.500 1.600 9.500 0 14" stroke="#58a878"/></svg>'], ["", q.rG, q.rGp, "", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5.500 9L6 3.500l5 3M18.500 9L18 3.500l-5 3" fill="#f6c08a"/><circle cx="12" cy="13" r="7.500" fill="#f6c08a"/><path d="M9.500 12.200v.1M14.500 12.200v.1M10.500 15.300q1.500 1.300 3 0"/></svg>']); }
    return rows;
  }
  // fereastra de cumpărare: câteva daruri cu desen și două-trei cuvinte, iar tot textul stă sub „Tot ce primești”
  var ALL = { ro: "Tot ce primești", en: "Everything you get", ru: "Всё, что входит", es: "Todo lo que incluye", pt: "Tudo o que inclui", fr: "Tout ce que tu reçois", de: "Alles, was drin ist", it: "Tutto quello che ricevi" };
  function shop() {
    var P = window.PLX && PLX.text(), x = window.PL ? PL.t(TX, "plus") : TX[lang()], c = (window.PL && PL.code) || "ro"; if (!P) return;
    var R = daruri(x, "", ""), by = function (t) { return R.filter(function (r) { return r[1] === t; })[0]; };
    [].forEach.call(document.querySelectorAll('#o2P, [data-ps="o2P"]'), function (e) {
      var d = e.closest(".pAll"), g;
      if (!d) { d = document.createElement("details"); d.className = "dHow pAll"; d.innerHTML = '<summary><span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg></summary>'; e.parentNode.insertBefore(d, e); d.appendChild(e); g = document.createElement("ul"); g.className = "pGr"; d.parentNode.insertBefore(g, d); }
      d.querySelector("summary span").textContent = ALL[c] || ALL.en; g = d.previousElementSibling; g.textContent = "";
      [x.th, x.fg, P.rV, P.rB, P.rG, P.rA, P.rH, P.rU].forEach(function (t) { var r = by(t); if (!r) return; var l = document.createElement("li"); l.innerHTML = '<span aria-hidden="true">' + (r[4] || (window.PIC ? PIC(r[0]) : "")) + "</span><b></b>"; l.lastChild.textContent = t; g.appendChild(l); });
    });
  }

  function welcome(o) {
    o = o || {};
    var x = window.PL ? PL.t(TX, "plus") : TX[o.lang || lang()];
    if (!document.getElementById("ppW")) {
      var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
      var d = document.createElement("div"); d.id = "ppW"; d.setAttribute("role", "dialog"); document.body.appendChild(d);
      d.addEventListener("click", function (e) { if (e.target === d) d.classList.remove("on"); });
    }
    var w = document.getElementById("ppW");
    var sw = PREM.map(function (c) { return "<span>" + c.map(function (q) { return '<i style="background:' + q + '"></i>'; }).join("") + "</span>"; }).join("");
    var fg = window.PFIG ? PFIG.list.filter(function (f) { return f.id !== "none"; }).slice(0, 9).map(function (f, i) {
      return PFIG.svg(f.id, ["#7ec8e3", "#f4a3a3", "#a6a1e8", "#ffd36b", "#9de5c8"][i % 5]); }).join("") : "";
    var rows = daruri(x, sw, fg);
    var conf = "";
    for (var i = 0; i < 22; i++) conf += '<i class="cf" style="left:' + Math.round(Math.random() * 100) + "%;background:" +
      ["#ff9ecf", "#ffd36e", "#8fe3d1", "#b69cff", "#7ee0f0"][i % 5] + ";animation-delay:" + (Math.random() * .6).toFixed(2) + 's"></i>';
    w.innerHTML = '<div class="ppC"><div class="ppCf">' + conf + '</div><div class="ppStar">' + (window.PIC ? PIC("sparkle") : "") + '</div><h3></h3><p class="ppP"></p>' +
      rows.map(function (r, k) {
        return '<div class="ppR" style="animation-delay:' + (0.25 + k * 0.12) + 's"><span class="ppI">' + (r[4] || (window.PIC ? PIC(r[0]) : "")) + "</span><div><b>" + r[1] + "</b><small>" + r[2] + "</small>" + r[3] + "</div></div>";
      }).join("") +
      '<div class="ppB"><button class="ppSee"></button><button class="ppOk"></button></div></div>';
    w.querySelector("h3").textContent = o.title || x.t; w.querySelector(".ppP").textContent = o.sub || x.p;
    var see = w.querySelector(".ppSee"), ok = w.querySelector(".ppOk");
    see.textContent = x.see; ok.textContent = x.ok;
    see.style.display = o.onThemes ? "" : "none";
    see.onclick = function () { w.classList.remove("on"); o.onThemes && o.onThemes(); };
    ok.onclick = function () { w.classList.remove("on"); };
    w.classList.add("on");
  }

  window.PPLUS = {
    // apelat la cumpărare: arată fereastra și pune notificarea la Teme
    bought: function (o) { set("plusNew", true); welcome(o); },
    welcome: welcome, shop: shop,
    isNew: function () { return get("plusNew", false) === true; },
    seen: function () { set("plusNew", false); }
  };
})();
