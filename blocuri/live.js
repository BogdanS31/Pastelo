/* Pastelo Blocuri – adaptorul pentru Duel live (logica comună e în shared/live.js).
   Partida: 3 minute de Clasic cu aceeași sămânță (primele piese identice; apoi jocul alege piesele după tabla fiecăruia).
   Câștigă scorul mai mare. Jos: timpul, adversarul, scorul și tabla lui în mic. */
(function () {
  function g() { return window.__pG && window.__pG(); }
  window.__liveGame = {
    game: "blocuri", lobby: "pastelo-duel-lobby", room: "pastelo-duel-", rsKey: "pastelo_live_rs",
    ready: function () { return !!(window.__duelUI && window.__pstart && window.__duelEnd); },
    // experiența în Blocuri pentru potrivirea adversarului: partide jucate + recordul
    skill: function () { var g = 0, b = 0; try { g = +JSON.parse(localStorage.getItem("pst_games") || "0") || 0; b = +JSON.parse(localStorage.getItem("pst_best") || "0") || 0; } catch (e) {} return Math.min(600, g * 3) + Math.min(400, Math.round(Math.log10(b + 1) * 70)); },
    get ui() { return window.__duelUI; },
    addButton: function (b) { var zen = document.getElementById("bZen"), row = zen && zen.parentNode; if (row) row.parentNode.insertBefore(b, row.nextSibling); },
    beforeOpen: function () { try { window.__pLe && window.__pLe(); } catch (e) {} },
    start: function (sd) { try { window.__pLe && window.__pLe(); } catch (e) {} window.__duelSeed = "lv" + sd; window.__pstart("cls", 1); },
    lock: function (on) { var x = g(); if (x) x.busy = on; },
    state: function () { var x = g(); if (!x) return null; return { score: x.score, view: (x.grid || []).map(function (v) { return v >= 0 ? String(v % 6) : "."; }).join("") }; },
    stopGame: function () { var x = g(); if (x) { x.over = true; x.busy = true; } },
    onGameScreen: function () { var e = document.getElementById("game"); return !(e && !e.classList.contains("on") && getComputedStyle(e).display === "none"); },
    // revenire în duel: dacă partida e încă pe ecran (după reîncărcare), continuă; altfel pornește din nou cu aceeași sămânță
    resume: function (seed) {
      var x = g(), scr = document.getElementById("game"), onGame = scr && getComputedStyle(scr).display !== "none";
      if (!(x && x.mode === "cls" && !x.over && onGame)) { try { window.__pLe && window.__pLe(); } catch (e) {} window.__duelSeed = "lv" + seed; window.__pstart("cls", 1); x = g(); }
      if (x) { x.duel = "lv" + seed; x.busy = false; }
    },
    // partida s-a terminat singură (nu mai încap piese): duel.js cheamă __duelEnd
    onEnd: function (cb) { var orig = window.__duelEnd; window.__duelEnd = function (score, sd) { if (cb(score, sd)) return; return orig(score, sd); }; },
    home: function () { try { window.__pshow && window.__pshow("menu"); } catch (e) {} },
    miniInit: function (mb) { mb.style.gridTemplateColumns = "repeat(8,5px)"; for (var i = 0; i < 64; i++) mb.appendChild(document.createElement("i")); },
    drawMini: function (mb, s) { var cells = mb.querySelectorAll("i"); for (var i = 0; i < cells.length; i++) { var c = s.charAt(i); cells[i].style.background = c && c !== "." ? "var(--p" + c + ")" : "transparent"; } },
    comeback: function () { return 500; },
    // Botul Pastelo: pune „piese” pe o tablă 8×8 și golește liniile, cu un scor țintă pentru cele 3 minute
    botInit: function (S) { var b = []; for (var i = 0; i < 64; i++) b.push(-1); S.bg = b; S.btarget = 900 + Math.floor(Math.random() * 1300); },
    bot: function (S, DUR, now) {
      S.bnext = now + 1800 + Math.random() * 3200;
      var b = S.bg, empty = []; for (var i = 0; i < 64; i++) if (b[i] < 0) empty.push(i);
      var col = Math.floor(Math.random() * 6), start = empty[Math.floor(Math.random() * empty.length)], put = 0;
      if (start != null) { var q = [start]; while (q.length && put < 3 + Math.floor(Math.random() * 3)) { var c = q.shift(); if (b[c] >= 0) continue; b[c] = col; put++; [c - 1, c + 1, c - 8, c + 8].forEach(function (n) { if (n >= 0 && n < 64 && Math.abs((n % 8) - (c % 8)) <= 1 && b[n] < 0) q.push(n); }); } }
      var cleared = 0;
      for (var r = 0; r < 8; r++) { var full = true; for (var k = 0; k < 8; k++) if (b[r * 8 + k] < 0) full = false; if (full || Math.random() < 0.08) { for (k = 0; k < 8; k++) b[r * 8 + k] = -1; cleared++; } }
      for (var cc = 0; cc < 8; cc++) { var fc = true; for (var rr = 0; rr < 8; rr++) if (b[rr * 8 + cc] < 0) fc = false; if (fc) { for (rr = 0; rr < 8; rr++) b[rr * 8 + cc] = -1; cleared++; } }
      var pace = S.btarget / (DUR / 3.4);
      S.oppS += Math.round(put * 2 + cleared * pace * (0.6 + Math.random() * 0.8));
      S.oppG = b.map(function (v) { return v >= 0 ? String(v) : "."; }).join("");
    }
  };
})();
