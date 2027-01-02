/* Pastelo – meniul jocurilor, același peste tot (v280): desenele din capul meniului și din carduri. Stilul: shared/meniu.css.
   Se încarcă în Cuvinte, Nuanțe, Suma 10, Trio, Picături și Puzzle, după conținutul paginii; Blocuri are aceleași carduri scrise direct.
   Cardurile fără desen primesc unul: titlul, textul și eticheta lor se mută lângă el. Id-urile rămân, deci jocurile le completează ca înainte.
   Trio, Picături și Puzzle desenează singure pe <canvas id="mArt">, în thumbs(). */
(function () {
  var B = document.body.classList, $ = function (i) { return document.getElementById(i); }, hero = document.querySelector("#menu .hero");
  if (!hero) return;
  function cells(cols, S, bg, list) { var e = document.createElement("span"); e.className = "thB"; e.setAttribute("aria-hidden", "true"); e.style.cssText = "background:" + bg + ";grid-template-columns:repeat(" + cols + "," + S + "px);grid-auto-rows:" + S + "px"; list.forEach(function (q) { var i = document.createElement("i"); if (q) { i.style.background = q[0]; if (q[1] !== undefined) i.textContent = q[1]; if (q[2]) i.style.cssText += ";" + q[2]; } e.appendChild(i); }); return e; }
  function put(id, th) { var c = $(id); if (!c || c.querySelector(".pzH")) return; var h = c.querySelector("h3"), p = c.querySelector("p"), b = c.querySelector(".badge"), r = document.createElement("div"), d = document.createElement("div"); r.className = "pzH"; c.insertBefore(r, c.firstChild); r.appendChild(th); r.appendChild(d); d.appendChild(h); d.appendChild(p); if (b) d.appendChild(b); }
  function mix(a, b, t) { return a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }); }
  function shades(q, n) { var l = [], r, c; for (r = 0; r < n; r++) for (c = 0; c < n; c++) l.push(["rgb(" + mix(mix(q[0], q[1], c / (n - 1)), mix(q[2], q[3], c / (n - 1)), r / (n - 1)) + ")"]); return l; }

  if (B.contains("pgC")) {
    var K = ["var(--ok)", "var(--near)", "var(--no, #d9d3e3)"], w = document.createElement("div"); w.className = "mWord"; w.setAttribute("aria-hidden", "true");
    [["P", 0, "A", 1, "S", 2, "T", 0], ["E", 1, "L", 0, "O", 0]].forEach(function (r) { var d = document.createElement("div"), i, e; for (i = 0; i < r.length; i += 2) { e = document.createElement("i"); e.textContent = r[i]; e.style.background = K[r[i + 1]]; if (r[i + 1] === 2) e.style.color = "var(--ink)"; d.appendChild(e); } w.appendChild(d); }); hero.insertBefore(w, hero.firstChild);
    var L = function (k, t) { return [K[k], t, k === 2 ? "color:var(--ink)" : ""]; };
    put("mDay", cells(3, 23, "color-mix(in srgb, var(--ok) 34%, var(--card))", [L(2, "M"), L(1, "A"), L(2, "R"), L(0, "S"), L(1, "O"), L(2, "L"), L(0, "S"), L(0, "O"), L(0, "C")]));
    var W = ["var(--card)"], F = L(0, ""); put("mLv", cells(4, 17, "color-mix(in srgb, var(--p4) 36%, var(--card))", [W, W, W, F, W, W, F, F, W, F, F, F, F, F, F, F].map(function (q) { return q === F ? ["var(--p4)"] : ["color-mix(in srgb, var(--card) 62%, transparent)"]; })));
  } else if (B.contains("pgS")) {
    var N = function (v, on) { return ["var(--s" + Math.min(v, 10 - v) + ")", v, on ? "box-shadow:0 0 0 2.5px #f0a04b" : ""]; };
    put("mDay", cells(3, 22, "color-mix(in srgb, #ffcfb3 34%, var(--card))", [N(4), N(7), N(1), N(3, 1), N(5), N(9), N(8), N(7, 1), N(2)])); put("mFree", cells(3, 22, "color-mix(in srgb, #9de5c8 34%, var(--card))", [N(6), N(5, 1), N(5, 1), N(2), N(1), N(8), N(9), N(4), N(3)]));
  } else if (B.contains("pgU") || B.contains("pgK") || B.contains("pgM") || B.contains("pgQ") || B.contains("pgI") || B.contains("pgG")) { /* Cifre și Schițe: desenele sunt în pagină și în joc.js */
  } else if (!B.contains("pgT") && !B.contains("pgD") && !B.contains("pgZ")) {
    var a = shades([[186, 190, 255], [184, 255, 226], [92, 168, 206], [184, 199, 120]], 4), f = shades([[255, 199, 214], [255, 231, 170], [186, 168, 236], [150, 214, 190]], 4), s = f[5]; f[5] = f[10]; f[10] = s;
    put("mDay", cells(4, 16, "color-mix(in srgb, #a9cdf5 34%, var(--card))", a)); put("mFree", cells(4, 16, "color-mix(in srgb, #ffc7d6 34%, var(--card))", f));
  } else { var c = document.createElement("canvas"); c.id = "mArt"; c.className = "mArt"; c.setAttribute("aria-hidden", "true"); hero.insertBefore(c, hero.firstChild); }
})();
