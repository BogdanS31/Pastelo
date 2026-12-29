/* Pastelo Blocuri – Duel 1v1 prin link (fără server).
   Cum merge:
   1. Jucătorul A termină o partidă Clasică și apasă „Provoacă un prieten” (piesele primite sunt notate în jurnal).
   2. La final primește un link: blocuri/index.html?duel=<cod>, în care sunt codul, numele și scorul lui.
   3. Prietenul B deschide linkul, acceptă și joacă EXACT aceleași piese (aceleași reguli, fără bonusuri Plus).
   4. B vede rezultatul și îl poate trimite înapoi (link cu ambele scoruri) sau poate cere revanșa.
   Fiecare duel se joacă o singură dată: scorul se salvează în pst_duels pe parcurs, deci reîncărcarea paginii nu dă o a doua încercare.
   Scorurile din link nu sunt verificate pe server; e un joc între prieteni. */
(function () {
  function get(k, d) { try { var v = localStorage.getItem("pst_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem("pst_" + k, JSON.stringify(v)); } catch (e) {} }
  function L() { return window.PL ? PL.base : get("lang", "ro") === "en" ? "en" : "ro"; }
  function fmt(n) { return (n || 0).toLocaleString(window.PL ? PL.loc : L() === "en" ? "en-GB" : "ro-RO"); }
  // „2.340 de puncte”, „15 puncte”, „1 punct” (ro) / „2,340 points” (en)
  function pts(n) {
    if (window.PL && PL.code === "ru") { var m10 = n % 10, m100 = n % 100; return fmt(n) + " " + (m10 === 1 && m100 !== 11 ? "очко" : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? "очка" : "очков"); }
    if (window.PL && PL.code !== "ro" && PL.code !== "en") return fmt(n) + " " + (n === 1 && x().point ? x().point : x().pts);
    if (L() === "en") return fmt(n) + (n === 1 ? " point" : " points");
    var r = n % 100; return fmt(n) + (n === 1 ? " punct" : n === 0 || (r >= 1 && r <= 19) ? " puncte" : " de puncte");
  }
  function me() { return (get("lbName", "") || "").trim() || (L() === "en" ? "A friend" : "Un prieten"); }

  var TX = {
    ro: {
      btn: "Duel unu la unu", sub: "provoacă un prieten",
      introT: "Duel unu la unu", introP: "Joci o partidă, apoi trimiți linkul unui prieten. El primește exact aceleași piese, în aceeași ordine. Cine face mai multe puncte câștigă!",
      start: "Începe duelul", close: "Închide", later: "Nu acum", home: "Acasă",
      chT: "{a} te provoacă!", chP: "Joci exact aceleași piese ca {a}. Ai o singură încercare.", toBeat: "Scor de bătut",
      accept: "Accept duelul",
      hostT: "Ai făcut {s}!", hostP: "Acum trimite linkul unui prieten. El joacă exact aceleași piese și vedeți cine e mai bun.",
      sendCh: "Trimite provocarea",
      win: "Ai câștigat!", lose: "Ai pierdut de data asta", draw: "Egalitate!",
      winOf: "{w} câștigă!", sendRes: "Trimite rezultatul", rematch: "Revanșă",
      ownT: "Acesta e duelul tău", ownP: "Ai făcut {s}. Trimite linkul unui prieten ca să joace și el.",
      waitP: "Încă nu știi rezultatul. Când prietenul tău termină, îți poate trimite linkul cu rezultatul.",
      playToo: "Joacă și tu duelul", copied: "Linkul e copiat. Trimite-l prietenului!",
      shCh: "⚔️ Te provoc la un duel la Blocuri pe Pastelo! Am făcut {s}. Primești exact aceleași piese. Mă poți întrece?",
      shRes: "⚔️ Duel la Blocuri pe Pastelo: {b} {bs} – {a} {as}. {w} Revanșă?",
      shResW: "{n} câștigă!", shResD: "Egalitate!", bad: "Linkul de duel nu e valid.",
      learn: "Învață jocul întâi (30 s)", learnP: "E prima ta partidă? Învață jocul în 30 de secunde, apoi începe duelul.",
      readyT: "Gata, știi să joci!", readyP: "Acum e rândul duelului cu {a}. Scor de bătut: {s}.", go: "Începe duelul",
      pts: "puncte", you: "tu", duelTag: "Duel", chBtn: "Provoacă un prieten"
    },
    en: {
      btn: "1v1 Duel", sub: "challenge a friend",
      introT: "1v1 Duel", introP: "Play one game, then send the link to a friend. They get exactly the same pieces, in the same order. Highest score wins!",
      start: "Start the duel", close: "Close", later: "Not now", home: "Home",
      chT: "{a} challenges you!", chP: "You play exactly the same pieces as {a}. You get one try.", toBeat: "Score to beat",
      accept: "Accept the duel",
      hostT: "You scored {s}!", hostP: "Now send the link to a friend. They play exactly the same pieces and you'll see who's better.",
      sendCh: "Send the challenge",
      win: "You won!", lose: "You lost this time", draw: "It's a draw!",
      winOf: "{w} wins!", sendRes: "Send the result", rematch: "Rematch",
      ownT: "This is your duel", ownP: "You scored {s}. Send the link to a friend so they can play too.",
      waitP: "You don't know the result yet. When your friend finishes, they can send you the link with the result.",
      playToo: "Play this duel too", copied: "Link copied. Send it to your friend!",
      shCh: "⚔️ I challenge you to a duel in Blocks on Pastelo! I scored {s}. You get exactly the same pieces. Can you beat me?",
      shRes: "⚔️ Blocks duel on Pastelo: {b} {bs} – {a} {as}. {w} Rematch?",
      shResW: "{n} wins!", shResD: "Draw!", bad: "This duel link is not valid.",
      learn: "Learn the game first (30 s)", learnP: "First time playing? Learn the game in 30 seconds, then start the duel.",
      readyT: "Done, you know how to play!", readyP: "Now it's time for the duel with {a}. Score to beat: {s}.", go: "Start the duel",
      pts: "points", you: "you", duelTag: "Duel", chBtn: "Challenge a friend"
    }
  };
  // semnul duelului, desenat pentru Pastelo: două săbii încrucișate în X, cu lamele din blocuri pastel (ca piesele din joc)
  function sword(cols, ang) {
    var g = "";
    for (var i = 0; i < 5; i++) g += '<rect x="20.6" y="' + (1 + i * 5.6) + '" width="6.8" height="5.2" rx="1.7" fill="' + cols[i] + '"/>';
    g += '<rect x="21.8" y="2" width="2" height="25" rx="1" fill="#fff" opacity=".35"/>';             // luciu pe lamă
    g += '<rect x="15" y="29.4" width="18" height="3.8" rx="1.9" fill="#a6a1e8"/>';                   // gardă
    g += '<rect x="22.3" y="33" width="3.4" height="6.6" rx="1.4" fill="#4a4458"/>';                  // mâner
    g += '<circle cx="24" cy="41.6" r="2.5" fill="#ffd36b"/>';                                        // măr
    // săbiile se încrucișează pe la mijlocul lamelor (punctul 24,16), apoi tot desenul coboară puțin
    return '<g transform="translate(0 5) rotate(' + ang + ' 24 16)">' + g + "</g>";
  }
  var DUEL_ICON = '<svg class="duelIc" viewBox="0 0 48 48" aria-hidden="true">' +
    sword(["#7ec8e3", "#9de5c8", "#c3d9ff", "#e0f0a8", "#9de5c8"], -40) +
    sword(["#f6a9bd", "#ffc285", "#cbb5f2", "#ffe28a", "#f6a9bd"], 40) +
    '<path d="M24 2.5l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1z" fill="#ffd36b"/></svg>';
  function noSwords(t) { return String(t).replace(/^⚔️\s*/, ""); }
  function x() { return window.PL ? PL.t(TX, "duel") : TX[L()]; }
  function f(str, o) { return str.replace(/\{(\w+)\}/g, function (_, k) { return o[k] !== undefined ? o[k] : ""; }); }

  // ---------- link ----------
  function enc(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function dec(t) {
    try { t = t.replace(/-/g, "+").replace(/_/g, "/"); while (t.length % 4) t += "="; var o = JSON.parse(decodeURIComponent(escape(atob(t))));
      if (!o || typeof o.s !== "string" || !/^[a-z0-9]{4,16}$/.test(o.s)) return null;
      o.as = Math.max(0, Math.min(1e9, +o.as || 0)); if (o.b !== undefined) o.bs = Math.max(0, Math.min(1e9, +o.bs || 0));
      o.a = String(o.a || "").slice(0, 24); if (o.b !== undefined) o.b = String(o.b || "").slice(0, 24);
      if (o.l !== undefined && (typeof o.l !== "string" || !/^[0-9a-z]*$/.test(o.l) || o.l.length % 2)) delete o.l;
      if (o.u !== undefined && (typeof o.u !== "string" || !/^[0-5]*$/.test(o.u))) delete o.u;
      o.r = (+o.r || 0) & 3; o.ro = Math.max(0, Math.min(20, +o.ro || 0));
      return o; } catch (e) { return null; }
  }
  function link(o) { return new URL("index.html?duel=" + enc(o), location.href).href; }
  // piesele primite de cel care provoacă, notate în ordine: 2 caractere pe piesă (formă*6 + culoare), 1 caracter pe culoare-țintă
  function packLog(g) {
    var L = g && g.plog; if (!L) return null;
    return { l: L.p.map(function (v) { return v.toString(36).padStart(2, "0"); }).join(""), u: L.t.join(""),
             r: (g.rules && g.rules.target ? 1 : 0) + (g.rules && g.rules.mix ? 2 : 0), ro: g.rot0 || 0 };
  }
  function unpack(o) {
    if (!o.l) return null;
    var p = []; for (var i = 0; i < o.l.length; i += 2) p.push(parseInt(o.l.substr(i, 2), 36));
    return { p: p, t: (o.u || "").split("").map(Number), r: o.r || 0, o: o.ro || 0 };
  }
  function challenge(id, score) { var o = { s: id, a: me(), as: score }, pk = packLog(window.__pG && window.__pG()); if (pk) Object.assign(o, pk); return o; }
  function newSeed() { var a = ""; for (var i = 0; i < 10; i++) a += "abcdefghijkmnpqrstuvwxyz23456789"[Math.floor(Math.random() * 32)]; return a; }

  // ---------- duelurile mele ----------
  function duels() { var d = get("duels", {}); return d && typeof d === "object" ? d : {}; }
  function saveDuel(seed, o) { var d = duels(); d[seed] = Object.assign(d[seed] || {}, o); var k = Object.keys(d); if (k.length > 60) delete d[k[0]]; set("duels", d); }

  // ---------- fereastra ----------
  var CSS =
    "#duelMod .card{width:min(92vw,370px);text-align:center;padding:22px 20px}" +
    "#duelMod h3{margin:4px 0 6px;font-size:24px;font-weight:900}#duelMod p{margin:4px 0 10px;color:var(--mut,#8a8398);font-weight:600}" +
    "#duelMod .dIc{font-size:48px;line-height:1;height:56px;animation:dPop .5s cubic-bezier(.3,1.6,.5,1) both}@keyframes dPop{from{transform:scale(0) rotate(-30deg)}}" +
    "#duelMod .dIc .duelIc{width:64px;height:64px;display:block;margin:0 auto;filter:drop-shadow(0 3px 4px rgba(60,40,90,.18))}" +
    "#oDuel{display:flex;align-items:center;justify-content:center;gap:8px}#oDuel .duelIc{width:26px;height:26px;flex:0 0 auto}" +
    "#duelMod .vs{display:flex;align-items:stretch;gap:8px;margin:12px 0}" +
    "#duelMod .pl{flex:1;background:var(--bg,#fbf7f2);border-radius:18px;padding:7px 8px;border:3px solid transparent;transition:transform .3s}" +
    "#duelMod .pl.w{border-color:var(--p1);transform:scale(1.04)}#duelMod .pl small{display:block;font-weight:800;color:var(--mut,#8a8398);font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    "#duelMod .pl b{display:block;font-size:20px;line-height:1.25;font-weight:900}#duelMod .pl i{font-style:normal;font-size:22px;display:block;height:24px}" +
    "#duelMod .vsT{align-self:center;font-weight:900;color:var(--mut,#8a8398)}" +
    "#duelMod .beat{background:var(--bg,#fbf7f2);border-radius:16px;padding:10px;margin:10px 0}#duelMod .beat small{display:block;color:var(--mut,#8a8398);font-weight:800}#duelMod .beat b{font-size:30px;font-weight:900}" +
    "#oDuel{background:linear-gradient(90deg,var(--p4),var(--p0));color:#3d3550}" +
    "#duelMod .big{margin-top:8px;width:100%}#duelMod .dGo{background:linear-gradient(90deg,var(--p4),var(--p0));color:#3d3550}";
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
      var el = document.createElement("button"); el.className = "big" + (b.cls ? " " + b.cls : ""); el.textContent = b.t; if (b.ic && window.PIC) el.insertAdjacentHTML("afterbegin", PIC(b.ic) + " ");
      el.onclick = function () { if (!b.keep) hide(); if (b.fn) b.fn(); else leave(); }; c.appendChild(el);
    });
    m.classList.add("on");
  }
  function hide() { var m = document.getElementById("duelMod"); if (m) m.classList.remove("on"); }
  // „în duel”: update.js nu te mai trimite la pagina principală la revenire (2 ore)
  function live() { try { localStorage.setItem("pastelo_duel", String(Date.now())); } catch (e) {} }
  function leave() {
    try { localStorage.removeItem("pastelo_duel"); } catch (e) {}
    try { if (/[?&]duel=/.test(location.search)) history.replaceState(null, "", location.pathname + location.search.replace(/([?&])duel=[^&]*&?/, "$1").replace(/[?&]$/, "")); } catch (e) {}
  }
  function esc(t) { var d = document.createElement("i"); d.textContent = t; return d.innerHTML; }
  function toast(t) { var el = document.getElementById("toast"); if (!el) return; el.textContent = t; el.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(function () { el.classList.remove("on"); }, 2600); }

  var sentAt = 0;
  function share(text, url) {
    if (Date.now() - sentAt < 1500) return; sentAt = Date.now();   // apăsare dublă: o singură fereastră de trimis
    live();
    var full = text + "\n" + url;
    if (navigator.share) { navigator.share({ text: full }).catch(function (e) { if (!e || e.name !== "AbortError") copy(full); }); return; }
    copy(full);
  }
  function copy(t) {
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast(x().copied); }, function () { window.prompt("", t); });
  }

  // ---------- pornire ----------
  function play(seed) {
    hide(); live();
    try { window.__pLe && window.__pLe(); } catch (e) {}
    window.__duelSeed = seed;
    window.__pstart("cls", 1);
  }
  // revanșa: o partidă Clasică nouă; la final, butonul „Provoacă un prieten” trimite provocarea înapoi
  function startNew() { leave(); hide(); try { window.__pLe && window.__pLe(); } catch (e) {} window.__pstart("cls", 1); }
  // jucător nou: n-a făcut tutorialul și n-a jucat nicio partidă
  function isNew() { try { var y = window.__py; return y ? !y.get("tutDone", false) && !(y.get("games", 0) > 0) : !get("tutDone", false); } catch (e) { return false; } }
  // tutorialul obișnuit (o partidă Clasică ghidată); la final se revine la duel
  function learn(o) {
    hide(); try { window.__pLe && window.__pLe(); } catch (e) {}
    window.__tutEnd = function () {
      window.__tutEnd = null;
      setTimeout(function () {
        var t = x();
        show('<div class="dIc">' + PIC("learn") + '</div><h3>' + esc(t.readyT) + "</h3><p>" + esc(f(t.readyP, { a: o.a, s: pts(o.as) })) + "</p>", [
          { t: t.go, cls: "dGo", fn: function () { accept(o); } }, { t: t.later, cls: "ghost" }
        ]);
      }, 1400);
    };
    window.__pstart("cls", 1);
  }
  function accept(o) { try { window.__py ? window.__py.set("tutDone", true) : set("tutDone", true); } catch (e) {} saveDuel(o.s, { role: "guest", st: 1, a: o.a, as: o.as, t: Date.now() }); window.__duelReplay = unpack(o); play(o.s); }

  // scorul se salvează pe parcurs: o reîncărcare nu dă o încercare nouă
  setInterval(function () {
    var g = window.__pG && window.__pG(); if (!g || !g.duel || g.over) return;
    var d = duels()[g.duel]; if (d && !d.done && (d.sc || 0) !== g.score) saveDuel(g.duel, { sc: g.score });
  }, 1000);

  // ---------- final de partidă ----------
  window.__duelEnd = function (score, seed) {
    var d = duels()[seed] || {}; saveDuel(seed, { sc: score, done: 1 });
    if (d.role === "guest") return result({ s: seed, a: d.a, as: d.as, b: me(), bs: score }, "b");
    hostDone(seed, score);
  };
  function hostDone(seed, score) {
    var t = x(), o = challenge(seed, score);
    show('<div class="dIc">' + DUEL_ICON + '</div><h3>' + esc(f(t.hostT, { s: pts(score) })) + "</h3><p>" + esc(t.hostP) + "</p>", [
      { t: t.sendCh, cls: "dGo", keep: true, fn: function () { share(f(t.shCh, { s: pts(score) }), link(o)); } },
      { t: t.home, cls: "ghost", fn: home }
    ]);
  }
  // rezultatul, din perspectiva mea: „a” = cel care a provocat, „b” = cel care a răspuns
  function result(o, mine) {
    var t = x(), a = o.as, b = o.bs, myS = mine === "a" ? a : mine === "b" ? b : null, oth = mine === "a" ? b : a;
    var title = mine ? (myS > oth ? t.win : myS < oth ? t.lose : t.draw) : (a === b ? t.draw : f(t.winOf, { w: esc(a > b ? o.a : o.b) }));
    if (mine && myS > oth) saveDuel(o.s, { won: 1 });   // pentru insigna „Duelist”
    var ico = mine ? PIC(myS > oth ? "trophy" : myS < oth ? "sweat" : "draw") : DUEL_ICON;
    var nameA = esc(o.a) + (mine === "a" ? " (" + t.you + ")" : ""), nameB = esc(o.b) + (mine === "b" ? " (" + t.you + ")" : "");
    var html = '<div class="dIc">' + ico + "</div><h3>" + (mine ? esc(title) : title) + "</h3>" +
      '<div class="vs"><div class="pl' + (b > a ? " w" : "") + '"><small>' + nameB + "</small><b>" + fmt(b) + "</b>" + (b > a ? "<i>" + PIC("crown") + "</i>" : "") + "</div>" +
      '<span class="vsT">vs</span><div class="pl' + (a > b ? " w" : "") + '"><small>' + nameA + "</small><b>" + fmt(a) + "</b>" + (a > b ? "<i>" + PIC("crown") + "</i>" : "") + "</div></div>";
    var w = a === b ? t.shResD : f(t.shResW, { n: a > b ? o.a : o.b });
    var btns = [];
    var ro = { s: o.s, a: o.a, as: o.as, b: o.b, bs: o.bs };   // linkul cu rezultatul nu mai are nevoie de piese
    if (mine === "b") btns.push({ t: t.sendRes, cls: "dGo", keep: true, fn: function () { share(f(t.shRes, { a: o.a, as: fmt(a), b: o.b, bs: fmt(b), w: w }), link(ro)); } });
    btns.push({ t: t.rematch, cls: mine === "b" ? "" : "dGo", fn: startNew });
    btns.push({ t: t.home, cls: "ghost", fn: home });
    show(html, btns);
  }
  function home() { leave(); try { window.__pshow && window.__pshow("menu"); } catch (e) {} }

  // ---------- butonul „Provoacă un prieten” de pe ecranul de final al jocului Clasic ----------
  window.__duelOver = function (g) {
    var b = document.getElementById("oDuel"); if (!b) return;
    var ok = g && g.mode === "cls" && !g.duel && g.plog && g.plog.p.length > 0 && g.score > 0;
    b.style.display = ok ? "" : "none"; if (!ok) return;
    var t = x(); b.innerHTML = DUEL_ICON + "<span></span>"; b.lastChild.textContent = noSwords(t.chBtn);
    b.onclick = function () {
      var id = newSeed(), score = g.score;
      saveDuel(id, { role: "host", st: 1, done: 1, sc: score, t: Date.now() });
      share(f(t.shCh, { s: pts(score) }), link(challenge(id, score)));
    };
  };

  // ---------- deschiderea unui link de duel ----------
  function openLink(o) {
    var t = x(), d = duels()[o.s];
    if (o.b !== undefined) {   // link cu rezultat
      var mine = d && d.role === "host" ? "a" : d && d.role === "guest" ? "b" : null;
      return result(o, mine);
    }
    if (d && d.role === "host") {
      return show('<div class="dIc">' + DUEL_ICON + '</div><h3>' + esc(t.ownT) + "</h3><p>" + esc(f(t.ownP, { s: pts(o.as) })) + "</p><p>" + esc(t.waitP) + "</p>", [
        { t: t.sendCh, cls: "dGo", keep: true, fn: function () { share(f(t.shCh, { s: pts(o.as) }), link(o)); } },
        { t: t.close, cls: "ghost" }
      ]);
    }
    if (d && d.role === "guest" && d.st) {   // l-ai jucat deja (sau l-ai început): arată rezultatul
      if (!d.done) saveDuel(o.s, { done: 1 });
      return result({ s: o.s, a: o.a, as: o.as, b: me(), bs: d.sc || 0 }, "b");
    }
    show('<div class="dIc">' + DUEL_ICON + '</div><h3>' + esc(f(t.chT, { a: o.a })) + "</h3><p>" + esc(f(t.chP, { a: o.a })) + "</p>" +
      '<div class="beat"><small>' + esc(t.toBeat) + "</small><b>" + fmt(o.as) + "</b></div>" + (isNew() ? "<p>" + esc(t.learnP) + "</p>" : ""),
      (isNew() ? [{ t: t.learn, ic: "learn", cls: "dGo", fn: function () { learn(o); } }, { t: t.accept, fn: function () { accept(o); } }]
               : [{ t: t.accept, cls: "dGo", fn: function () { accept(o); } }]).concat([{ t: t.later, cls: "ghost" }]));
  }

  function init() {
    ensure();
    var q = new URLSearchParams(location.search).get("duel");
    if (q) {
      live();   // linkul rămâne în adresă cât timp ești în duel: la revenire se redeschide duelul
      var o = dec(q);
      setTimeout(function () { if (o) openLink(o); else { leave(); toast(x().bad); } }, 700);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  // pentru duelul live (live.js): aceeași fereastră și aceleași unelte
  window.__duelUI = { show: show, hide: hide, esc: esc, icon: DUEL_ICON, share: share, live: live, leave: leave, toast: toast, saveDuel: saveDuel };
})();
