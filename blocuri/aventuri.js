/* Pastelo – Blocuri: Aventurile (nivelurile) și numărătoarea inversă până la următoarea.
   Se încarcă ÎNAINTEA jocului compilat, care citește nivelurile din window.__ADV.levels.
   - Aventura 1 = cele 12 niveluri vechi; de la 2 încolo, câte 15 niveluri.
   - Aventura 2 („Zăpada”) e scrisă de mână. Următoarele se construiesc singure, din numărul lor (aceleași pentru toată lumea),
     și apar pe întâi ale fiecărei luni, începând cu 1 ianuarie 2027 (ora locală).
   - Nivelurile se numără continuu (pst_lvl): 1–12, 13–27, 28–42… pst_lvl = primul nivel neterminat, deci poate fi cu 1 peste ultimul.
   Obiective: lines, color (c), stones, streak (cea mai lungă serie), multi (2+ linii deodată), mix (amestecuri). pat = desenul din pietre. */
(function () {
  var N1 = 12, N = 15, FIRST = { y: 2027, m: 0 };   // Aventura 3 apare în ianuarie 2027
  function get(k, d) { try { var v = localStorage.getItem("pst_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  // jucătorii care erau la ultimul nivel vechi primesc direct Aventura 2 (o singură dată)
  try { if (localStorage.getItem("pst_adv2") === null) { if (get("lvl", 1) === N1) localStorage.setItem("pst_lvl", "13"); localStorage.setItem("pst_adv2", "1"); } } catch (e) {}

  var L = function (n) { return { t: "lines", n: n }; }, C = function (c, n) { return { t: "color", c: c, n: n }; }, S = function (n) { return { t: "stones", n: n }; },
    K = function (n) { return { t: "streak", n: n }; }, M = function (n) { return { t: "multi", n: n }; }, X = function (n) { return { t: "mix", n: n }; };
  // desene cu pietre, 8 rânduri × 8 coloane: # = piatră, a–f = blocuri colorate (culorile 0–5) care întregesc desenul
  var PAT = {
    fulg: "...e....|.e.e.e..|..e#e...|ee#e#ee.|..e#e...|.e.e.e..|...e....|........",
    colt: "#cc..cc#|c......c|........|...aa...|...aa...|........|c......c|#cc..cc#",
    om: "..ffff..|...##...|...##...|...bb...|..#bb#..|..#bb#..|...##...|........",
    inima: "........|.##.##..|#..#..#.|#.aaa.#.|.#.a.#..|..#.#...|...#....|........",
    diag: "#b......|d#b.....|.d#b....|..d#b...|...d#b..|....d#b.|.....d#.|........",
    scari: "........|........|......##|......ff|...##.ff|...ee.ff|##.ee.ff|cc.ee.ff",
    ochi: "........|.##..##.|.bb..bb.|........|........|a#....#a|..####..|........",
    cruce: "........|...#....|..a#a...|.##c##..|..a#a...|...#....|........|........",
    rama: "........|.##ff##.|.f....f.|........|........|.f....f.|.##ff##.|........",
    val: "........|........|.#...#..|#.#.#.#.|.ee#ee.#|eeee.eee|ee.eeee.|........",
    stea: "..#.....|..c.....|#ccc#...|.ccc....|.c#c....|cc.cc...|#...#...|........",
    luna: "...##...|..#cc#..|.#cccc#.|.#cccc#.|..#cc#..|...##...|........|........",
    secera: "...##...|..#cc...|.#cc....|.#c.....|.#c.....|.#cc....|..#cc...|...##...",
    noapte: "........|..##..f.|.#cc.f#f|.#c...f.|.#cc....|..##....|........|........",
    somn: "...##...|...cc#..|.f..cc#.|f#f..c#.|.f...c#.|....cc#.|...cc#..|...##...",
    lac: "...##...|...##...|...cc...|........|.##bb##.|..bbbb..|#b.##.b#|.bbbbbb.",
    cirese: "....dd..|..dd.d..|.d...d..|.##..##.|#aa#.##.|#aa#....|.##.....|........",
    mar: "..f.....|.df.....|aa.aa...|aaaaa...|a#a#a...|aa#aa...|.a.a....|........",
    gargarita: "........|..fff...|.a#a#a..|.aa#aa..|.a#a#a..|..aaa...|........|........",
    zar: ".eeeee..|.e#e#e..|.eeeee..|.e#e#e..|.eeeee..|........|........|........",
    strugure: "...d....|..dd....|.f#f#f..|..#f#...|..f#f...|...#....|........|........",
    coroana: "#..#..#.|c..c..c.|cc.c.cc.|ccccccc.|c#c#c#c.|........|........|........"
  };
  // forme din blocuri colorate, puse pe tablă la începutul nivelului (a–f = culorile 0–5). Nicio linie nu e plină, dar multe sunt aproape gata
  var PRE = {
    inima: ".aa.aa..|aaaaaaa.|aaaaaaa.|.aaaaa..|..aaa...|...a....|........|........",
    trepte: "........|........|........|........|d.......|cd......|bcd.....|abcd....",
    coloane: ".c....e.|.c....e.|.c....e.|.c....e.|.c....e.|.c....e.|........|........",
    casa: "..a.....|.aaa....|aaaaa...|eeeee...|e.e.e...|eee.e...|........|........",
    pisica: ".f...f..|.ff.ff..|.fffff..|.fbfbf..|.ffaff..|..fff...|........|........",
    curcubeu: "..aaaa..|.abbbba.|.abccba.|.ab..ba.|.ab..ba.|........|........|........",
    barca: "........|...e....|...ee...|...eee..|...e....|bbbbbbb.|.bbbbb..|........",
    copac: "...d....|..ddd...|.ddddd..|..ddd...|.ddddd..|...f....|...f....|........",
    ciuperca: "........|..aaaa..|.aaeaaa.|aaaaaea.|...ee...|...ee...|........|........",
    cadru: ".ffffff.|.f....f.|........|........|........|........|.f....f.|.ffffff.",
    poduri: "........|eeeeeee.|........|........|........|.bbbbbbb|........|........",
    fluture: "........|.bb..bb.|.bbffbb.|..bffb..|.bb..bb.|.b....b.|........|........",
    peste: "........|........|...eeee.|.c.eeaee|.cceeeee|.c.eeeee|...eeee.|........",
    racheta: "...c....|..ccc...|..cec...|..ccc...|..ccc...|.accca..|.a...a..|........",
    floare: "..a.a...|.aacaa..|..ccc...|.aacaa..|..ada...|...d....|..dd....|........",
    steluta: "..c.....|..c.....|ccccc...|.ccc....|.ccc....|cc.cc...|c...c...|........",
    cana: ".e.e....|..e.e...|bbbbbb..|bbbbb.b.|bbbbbb..|bbbbb...|........|........",
    umbrela: "...f....|.fafaf..|fafafaf.|...e....|...e....|...e....|.e.e....|..e.....",
    balon: "..aaa...|.acaca..|.acaca..|..aca...|...a....|..fff...|..fff...|........",
    inghetata: "..aaa...|.aaaaa..|.ccccc..|..fff...|..fff...|...f....|...f....|........",
    cheie: "........|........|.ccc....|.c.ccccc|.ccc.c.c|........|........|........",
    nota: "...eeee.|...e..e.|...e..e.|...e..e.|..ee.ee.|..ee.ee.|........|........",
    rata: "........|...cc...|.aacc...|...cc..c|..ccccc.|..cccc..|...cc...|........"
  };
  function pre(k) { var o = []; (PRE[k] || PAT[k]).split("|").join("").split("").forEach(function (c, i) { if (c !== "." && c !== "#") o.push([i, c.charCodeAt(0) - 97]); }); return o; }
  function wp(l, k) { l.pre = pre(k); return l; }   // nivelul l pornește cu forma k
  function pat(k) { var o = []; PAT[k].split("|").join("").split("").forEach(function (c, i) { if (c === "#") o.push(i); }); return o; }
  function lv(g, p) { var o = { g: g }; if (p) { o.pat = pat(p); o.pre = pre(p); g.forEach(function (x) { if (x.t === "stones") x.n = Math.min(x.n, o.pat.length); }); } return o; }

  // toate nivelurile pornesc cu o formă pe tablă (v280); țintele au rămas aceleași
  var A1 = [wp(lv([L(4)]), "floare"), wp(lv([L(7)]), "trepte"), wp(lv([C(0, 20)]), "inima"), lv([S(3)], "mar"), wp(lv([L(10), C(4, 8)]), "barca"), lv([S(5)], "gargarita"), wp(lv([C(2, 14)]), "coloane"), lv([L(15), S(4)], "zar"),
    wp(lv([C(3, 12), L(8)]), "copac"), lv([S(6), C(5, 10)], "strugure"), wp(lv([L(22)]), "casa"), lv([L(20), S(6), C(0, 15)], "coroana")];
  var A2 = [wp(lv([L(8)]), "cheie"), wp(lv([X(8)]), "curcubeu"), lv([S(4)], "fulg"), wp(lv([K(3)]), "steluta"), wp(lv([L(10), C(2, 10)]), "racheta"), lv([S(4), L(8)], "colt"), wp(lv([M(2)]), "poduri"), wp(lv([X(14), L(10)]), "fluture"), lv([S(10)], "om"),
    wp(lv([K(4), L(12)]), "trepte"), wp(lv([C(0, 14), C(4, 14)]), "ciuperca"), lv([S(12), X(8)], "rama"), wp(lv([M(3), L(16)]), "cadru"), wp(lv([K(4), C(3, 16)]), "nota"), lv([S(12), L(16), M(2)], "inima")];

  // aventurile lunare: aceeași rețetă de greutate, altă ordine, alte culori și alte desene
  function rnd(seed) { var t = seed | 0; return function () { t = t + 1831565813 | 0; var n = Math.imul(t ^ t >>> 15, 1 | t); n = n + Math.imul(n ^ n >>> 7, 61 | n) ^ n; return ((n ^ n >>> 14) >>> 0) / 4294967296; }; }
  function gen(a) {
    var r = rnd(a * 7919 + 17), pk = Object.keys(PAT), i, j, x, out = [];
    for (i = pk.length - 1; i > 0; i--) { j = r() * (i + 1) | 0; x = pk[i]; pk[i] = pk[j]; pk[j] = x; }
    var r2 = rnd(a * 104729 + 5), fk = Object.keys(PRE); for (i = fk.length - 1; i > 0; i--) { j = r2() * (i + 1) | 0; x = fk[i]; fk[i] = fk[j]; fk[j] = x; }
    var pi = 0, col = r() * 6 | 0, kinds = ["mix", "stones", "streak", "color", "multi"];
    for (i = kinds.length - 1; i > 0; i--) { j = r() * (i + 1) | 0; x = kinds[i]; kinds[i] = kinds[j]; kinds[j] = x; }
    function goal(k, d) {
      if (k === "mix") return X(Math.round(7 + 11 * d));
      if (k === "streak") return K(d < .35 ? 3 : 4);
      if (k === "multi") return M(Math.round(1.6 + 1.9 * d));
      if (k === "color") { col = (col + 1 + (r() * 4 | 0)) % 6; return C(col, Math.round(8 + 9 * d)); }
      if (k === "stones") return S(12);
      return L(Math.round(7 + 13 * d));
    }
    for (i = 0; i < N; i++) {
      var d = i / (N - 1), k = i === 0 ? "lines" : kinds[(i - 1) % 5], g = [goal(k, d)], st = k === "stones";
      if (i >= 4 && i % 2 === 0 && k !== "lines") g.push(goal("lines", d));
      else if (i >= 7) { var k2 = kinds[(i + 1) % 5]; if (k2 !== k && !(st && k2 === "stones")) { g.push(goal(k2, d * .8)); st = st || k2 === "stones"; } }
      if (i === N - 1) { g = [S(12), L(16), goal(kinds[a % 5] === "stones" ? "mix" : kinds[a % 5], .4)]; st = true; }
      out.push(lv(g, st ? pk[pi++ % pk.length] : null));
      if (!st) wp(out[i], fk.pop());   // nivelurile fără pietre pornesc cu o formă (cele cu pietre o au în desenul din PAT)
    }
    return out;
  }
  // Aventuri lucrate de mână și aprobate de Bogdan: HAND[numărul aventurii] = 15 niveluri (exact 15), scrise ca A2, de exemplu
  //   HAND[4] = [lv([L(8)]), lv([S(8)], "inima"), wp(lv([K(3)]), "casa"), …];   (fiecare nivel are o formă: la cele cu pietre e desenul din PAT, la celelalte wp(…, forma din PRE))
  // Dacă lipsește o lună, apare aventura construită automat de gen(). Nu se schimbă o aventură deja apărută (jucătorii sunt la mijlocul ei).
  // 3 = ianuarie 2027, 4 = februarie 2027, … Desenele noi se adaugă în PAT. Greutatea se verifică cu tools/advsim.py.
  var HAND = {
    3: [wp(lv([C(5, 16)]), "pisica"), lv([S(8)], "noapte"), wp(lv([L(9)]), "inghetata"), wp(lv([X(9)]), "fluture"), wp(lv([K(3), L(8)]), "cheie"), lv([S(10), C(1, 10)], "secera"), wp(lv([M(2), L(10)]), "nota"), wp(lv([C(3, 14), X(10)]), "curcubeu"),
      lv([S(12), K(3)], "lac"), wp(lv([L(18)]), "casa"), wp(lv([X(13), M(2)]), "rata"), lv([S(10), L(14)], "somn"), wp(lv([K(4), C(0, 14)]), "trepte"), wp(lv([M(3), C(5, 16)]), "cadru"), lv([S(12), X(12), K(4)], "luna")]
  };
  function relDate(a) { return new Date(FIRST.y, FIRST.m + a - 3, 1); }   // a ≥ 3
  var now = new Date(), count = 2; while (relDate(count + 1) <= now) count++;
  var levels = A1.concat(A2), i; for (i = 3; i <= count; i++) levels = levels.concat(HAND[i] || gen(i));

  // ---------- texte ----------
  // numele: Aventura 1, apoi după luna în care apar (2 = decembrie 2026)
  var TX = {
    ro: { n0: "Primii pași", n: ["Luna plină", "Inimioare", "Ghiocei", "Ploaia", "Grădina", "Marea", "Soarele", "Stelele", "Livada", "Frunzele", "Ceața", "Zăpada"], adv: "Aventura {n}", next: "Urmează: {n}", inn: "Aventura nouă în", d: "zile", h: "ore", m: "min", s: "sec", all: "Ai terminat toate aventurile!", go: "Aventura nouă: {n}", nw: "Nouă în {d}", d1: "o zi", dn: "{n} zile", h1: "câteva ore", prev: "Aventura dinainte", nxt: "Aventura următoare", lock: "Termină întâi „{n}”", streak: "Serie", multi: "Duble", mix: "Amestec" },
    en: { n0: "First steps", n: ["Full moon", "Hearts", "Snowdrops", "Rain", "Garden", "Sea", "Sun", "Stars", "Orchard", "Leaves", "Mist", "Snow"], adv: "Adventure {n}", next: "Coming up: {n}", inn: "New adventure in", d: "days", h: "hours", m: "min", s: "sec", all: "You finished every adventure!", go: "New adventure: {n}", nw: "New in {d}", d1: "1 day", dn: "{n} days", h1: "a few hours", prev: "Previous adventure", nxt: "Next adventure", lock: "Finish “{n}” first", streak: "Streak", multi: "Doubles", mix: "Mixes" },
    ru: { n0: "Первые шаги", n: ["Полнолуние", "Сердечки", "Подснежники", "Дождь", "Сад", "Море", "Солнце", "Звёзды", "Урожай", "Листья", "Туман", "Снег"], adv: "Приключение {n}", next: "Скоро: {n}", inn: "Новое приключение через", d: "дн.", h: "ч", m: "мин", s: "сек", all: "Все приключения пройдены!", go: "Новое приключение: {n}", nw: "Новое через {d}", d1: "1 день", dn: "{n} дн.", h1: "несколько часов", prev: "Предыдущее приключение", nxt: "Следующее приключение", lock: "Сначала пройдите «{n}»", streak: "Серия", multi: "Двойные", mix: "Смеси" },
    es: { n0: "Primeros pasos", n: ["Luna llena", "Corazones", "Campanillas", "Lluvia", "Jardín", "Mar", "Sol", "Estrellas", "Huerto", "Hojas", "Niebla", "Nieve"], adv: "Aventura {n}", next: "Próxima: {n}", inn: "Nueva aventura en", d: "días", h: "horas", m: "min", s: "s", all: "¡Has terminado todas las aventuras!", go: "Nueva aventura: {n}", nw: "Nueva en {d}", d1: "1 día", dn: "{n} días", h1: "unas horas", prev: "Aventura anterior", nxt: "Aventura siguiente", lock: "Termina antes «{n}»", streak: "Racha", multi: "Dobles", mix: "Mezclas" },
    pt: { n0: "Primeiros passos", n: ["Lua cheia", "Corações", "Flores", "Chuva", "Jardim", "Mar", "Sol", "Estrelas", "Pomar", "Folhas", "Neblina", "Neve"], adv: "Aventura {n}", next: "A seguir: {n}", inn: "Nova aventura em", d: "dias", h: "horas", m: "min", s: "s", all: "Você terminou todas as aventuras!", go: "Nova aventura: {n}", nw: "Nova em {d}", d1: "1 dia", dn: "{n} dias", h1: "algumas horas", prev: "Aventura anterior", nxt: "Próxima aventura", lock: "Termine “{n}” primeiro", streak: "Sequência", multi: "Duplas", mix: "Misturas" },
    fr: { n0: "Premiers pas", n: ["Pleine lune", "Petits cœurs", "Perce-neige", "Pluie", "Jardin", "Mer", "Soleil", "Étoiles", "Verger", "Feuilles", "Brume", "Neige"], adv: "Aventure {n}", next: "Bientôt : {n}", inn: "Nouvelle aventure dans", d: "jours", h: "heures", m: "min", s: "s", all: "Tu as terminé toutes les aventures !", go: "Nouvelle aventure : {n}", nw: "Nouvelle dans {d}", d1: "1 jour", dn: "{n} jours", h1: "quelques heures", prev: "Aventure précédente", nxt: "Aventure suivante", lock: "Termine d'abord « {n} »", streak: "Série", multi: "Doubles", mix: "Mélanges" },
    de: { n0: "Erste Schritte", n: ["Vollmond", "Herzen", "Schneeglöckchen", "Regen", "Garten", "Meer", "Sonne", "Sterne", "Obstgarten", "Blätter", "Nebel", "Schnee"], adv: "Abenteuer {n}", next: "Demnächst: {n}", inn: "Neues Abenteuer in", d: "Tage", h: "Std.", m: "Min.", s: "Sek.", all: "Du hast alle Abenteuer geschafft!", go: "Neues Abenteuer: {n}", nw: "Neu in {d}", d1: "1 Tag", dn: "{n} Tagen", h1: "wenigen Stunden", prev: "Voriges Abenteuer", nxt: "Nächstes Abenteuer", lock: "Beende zuerst „{n}“", streak: "Serie", multi: "Doppelte", mix: "Mischungen" },
    it: { n0: "Primi passi", n: ["Luna piena", "Cuoricini", "Bucaneve", "Pioggia", "Giardino", "Mare", "Sole", "Stelle", "Frutteto", "Foglie", "Nebbia", "Neve"], adv: "Avventura {n}", next: "In arrivo: {n}", inn: "Nuova avventura tra", d: "giorni", h: "ore", m: "min", s: "sec", all: "Hai finito tutte le avventure!", go: "Nuova avventura: {n}", nw: "Nuova tra {d}", d1: "1 giorno", dn: "{n} giorni", h1: "qualche ora", prev: "Avventura precedente", nxt: "Avventura successiva", lock: "Finisci prima “{n}”", streak: "Serie", multi: "Doppie", mix: "Miscele" }
  };
  function T() { return TX[(window.PL && PL.code) || "ro"] || TX.en; }
  function name(a) { var t = T(); if (a === 1) return t.n0; var m = 11 + a - 2; return t.n[m % 12] + (a >= 14 ? " " + (2026 + Math.floor(m / 12)) : ""); }
  function first(a) { return a === 1 ? 1 : N1 + 1 + (a - 2) * N; }
  function size(a) { return a === 1 ? N1 : N; }
  function advOf(l) { return l <= N1 ? 1 : 2 + Math.floor((l - N1 - 1) / N); }
  function local(l) { return l - first(advOf(l)) + 1; }
  function isLast(l) { var a = advOf(l); return l === first(a) + size(a) - 1; }
  function left() { return Math.max(0, relDate(count + 1) - new Date()); }
  function shortLeft() { var t = T(), d = Math.ceil(left() / 864e5); return left() < 864e5 ? t.h1 : d === 1 ? t.d1 : t.dn.replace("{n}", d); }

  // ---------- desen ----------
  var css = document.createElement("style");
  css.textContent =
    ".lvg .advH{grid-column:1/-1;display:flex;align-items:center;gap:10px;background:var(--card);border-radius:22px;padding:12px 10px;box-shadow:0 2px 12px var(--sh)}" +
    ".advH .mid{flex:1;min-width:0;text-align:center}.advH small{display:block;font-size:12px;font-weight:800;color:var(--mut)}.advH b{display:block;font-size:19px;font-weight:900;color:var(--ink);line-height:1.2}" +
    ".advH .bar{height:8px;border-radius:9px;background:var(--cell);overflow:hidden;margin:8px auto 0;max-width:210px}.advH .bar i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,var(--p1),var(--p0),var(--p4))}" +
    ".advH button{width:42px;height:42px;border-radius:14px;background:var(--cell);color:var(--ink);display:grid;place-items:center;flex:none}.advH button:disabled{opacity:.3}" +
    ".lvg .advC{grid-column:1/-1;background:var(--card);border-radius:22px;padding:16px 12px;text-align:center;box-shadow:0 2px 12px var(--sh)}" +
    ".advC p{margin:0 0 4px;font-weight:900;font-size:17px;color:var(--ink)}.advC small{display:block;font-size:13px;font-weight:700;color:var(--mut);margin-bottom:10px}" +
    ".advT{display:flex;gap:8px;justify-content:center}.advT span{min-width:58px;padding:8px 6px;border-radius:16px;color:#3d3550;font-size:11px;font-weight:800}.advT b{display:block;font-size:22px;font-weight:900;line-height:1.1;font-variant-numeric:tabular-nums}" +
    ".advT span:nth-child(1){background:var(--p0)}.advT span:nth-child(2){background:var(--p1)}.advT span:nth-child(3){background:var(--p2)}.advT span:nth-child(4){background:var(--p4)}" +
    ".lv{position:relative}.lv .dn{position:absolute;top:-4px;right:-4px;width:22px;height:22px}.lv.cur{outline:3px solid var(--ink);outline-offset:-3px}" +
    "#advFin{display:grid;place-items:center;margin:-4px 0 2px}#advFin svg{animation:advPop .6s cubic-bezier(.3,1.6,.5,1) both .1s}@keyframes advPop{from{transform:scale(0) rotate(-25deg)}}#oT+p.advP{margin:4px 0 6px;font-weight:800;color:var(--ink)}" +
    "#oAdv{margin:4px 0 14px;text-align:center}#oAdv small{display:block;font-weight:800;color:var(--mut);font-size:13px;margin-bottom:8px}" +
    ".lv small{display:flex;align-items:center;gap:3px}.gic{width:15px;height:15px;flex:none}";
  document.head.appendChild(css);
  function ar(dir) { return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (dir < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7") + '"/></svg>'; }
  var TICK = '<svg class="dn" viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="10" fill="#fff"/><circle cx="11" cy="11" r="8.4" fill="#7fd6ad"/><path d="M7 11.3l2.8 2.7L15.2 8.4" stroke="#2f5a48" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  // iconițele obiectivelor noi (desenate de noi)
  var GI = {
    streak: '<path d="M8 1.6c.6 2.6 4.4 4.3 4.4 8A4.4 4.4 0 0 1 8 14.2a4.4 4.4 0 0 1-4.4-4.5c0-1.7.9-2.8 1.9-3.8.1 1.1.6 1.8 1.2 2C6.4 5.6 6.8 3.3 8 1.6z" fill="#ff9f7a"/><path d="M8 8.300c.5 1.100 1.900 1.700 1.900 3.300A1.900 1.900 0 0 1 8 13.400a1.900 1.900 0 0 1-1.900-1.800c0-1.200 1.300-1.900 1.900-3.300z" fill="#ffe08a"/>',
    multi: '<rect x="1.500" y="3" width="13" height="4" rx="1.600" fill="var(--p0)"/><rect x="1.500" y="9" width="13" height="4" rx="1.600" fill="var(--p4)"/>',
    mix: '<circle cx="5.800" cy="8" r="4.300" fill="var(--p0)"/><circle cx="10.200" cy="8" r="4.300" fill="var(--p4)" opacity=".85"/>'
  };
  function gicon(k) { var s = document.createElement("i"); s.style.display = "inline-flex"; s.innerHTML = '<svg class="gic" viewBox="0 0 16 16" aria-hidden="true">' + GI[k] + "</svg>"; return s; }

  var timer = null;
  function clock(el) {
    var t = T(); el.className = "advT"; el.innerHTML = "<span><b></b>" + t.d + "</span><span><b></b>" + t.h + "</span><span><b></b>" + t.m + "</span><span><b></b>" + t.s + "</span>";
    var b = el.querySelectorAll("b");
    function tick() {
      if (!el.isConnected) { clearInterval(timer); return; }
      var x = Math.floor(left() / 1000);
      if (x <= 0) { clearInterval(timer); setTimeout(function () { location.reload(); }, 1200); }
      [Math.floor(x / 86400), Math.floor(x / 3600) % 24, Math.floor(x / 60) % 60, x % 60].forEach(function (v, i) { b[i].textContent = i ? String(v).padStart(2, "0") : v; });
    }
    clearInterval(timer); timer = setInterval(tick, 1000); setTimeout(tick, 0);
  }
  var view = 0;
  function paint(el, o) {
    var t = T(), max = levels.length, done = o.lvl > max, cur = Math.min(o.lvl, max);
    if (!view) { var sl = window.PSEL && PSEL.get("adv"); view = sl && sl.l === o.lvl ? sl.v : advOf(cur); }   // aventura la care rămăsese, cât timp nivelul e același
    function keep() { if (window.PSEL) PSEL.set("adv", { v: view, l: o.lvl }); }
    var a = view, f = first(a), n = size(a), k = Math.max(0, Math.min(n, o.lvl - f));
    el.innerHTML = "";
    var h = document.createElement("div"); h.className = "advH";
    h.innerHTML = "<button></button><div class=mid><small></small><b></b><div class=bar><i></i></div></div><button></button>";
    var bs = h.querySelectorAll("button"); bs[0].innerHTML = ar(-1); bs[1].innerHTML = ar(1);
    bs[0].setAttribute("aria-label", t.prev); bs[1].setAttribute("aria-label", t.nxt); bs[0].disabled = a <= 1; bs[1].disabled = a >= count;
    bs[0].onclick = function () { view--; keep(); paint(el, o); }; bs[1].onclick = function () { view++; keep(); paint(el, o); };
    h.querySelector("small").textContent = t.adv.replace("{n}", a) + " · " + k + "/" + n; h.querySelector("b").textContent = name(a);
    h.querySelector("i").style.width = 100 * k / n + "%";
    el.appendChild(h);
    if (done && a === count) { var c = document.createElement("div"); c.className = "advC"; c.innerHTML = "<p></p><small></small><div></div>"; c.querySelector("p").textContent = t.all; c.querySelector("small").textContent = t.next.replace("{n}", name(count + 1)) + " · " + t.inn.toLowerCase(); el.appendChild(c); clock(c.querySelector("div")); }
    if (o.lvl < f) { var w = document.createElement("div"); w.className = "advC"; w.innerHTML = "<small style='margin:0'></small>"; w.firstChild.textContent = t.lock.replace("{n}", name(a - 1)); el.appendChild(w); }
    for (var i = 0; i < n; i++) (function (l) {
      var b = document.createElement("button"), lock = l > o.lvl, s = document.createElement("small");
      b.className = "lv" + (lock ? " lock" : "") + (l === o.lvl ? " cur" : ""); b.style.background = "var(--p" + l % 6 + ")"; b.append(String(local(l)));
      if (lock) s.textContent = o.v("game.locked"); else o.goal(l, s);
      b.appendChild(s); if (l < o.lvl) b.insertAdjacentHTML("beforeend", TICK);
      if (!lock) b.onclick = function () { o.go(l); }; else b.disabled = true;
      el.appendChild(b);
    })(f + i);
    if (!done && a === count) { var z = document.createElement("div"); z.className = "advC"; z.innerHTML = "<small></small><div></div>"; z.querySelector("small").textContent = t.next.replace("{n}", name(count + 1)); el.appendChild(z); clock(z.querySelector("div")); }
  }

  // finalul unei aventuri: medalie cu fulg de confetti, numele aventurii și confetti peste fereastră
  var FT = { ro: "Ai trecut toate cele {k} niveluri din „{n}”!", en: "You cleared all {k} levels of “{n}”!", ru: "Все уровни приключения «{n}» пройдены: {k}!", es: "¡Has superado los {k} niveles de «{n}»!", pt: "Você passou todos os {k} níveis de “{n}”!", fr: "Tu as réussi les {k} niveaux de « {n} » !", de: "Du hast alle {k} Level von „{n}“ geschafft!", it: "Hai superato tutti i {k} livelli di «{n}»!" };
  var CUPS = '<svg viewBox="0 0 96 96" width="92" height="92" aria-hidden="true"><path d="M30 8h14l8 26-12 6zM66 8H52l-8 26 12 6z" fill="#c8b6ec"/><path d="M30 8h7l9 29-6 3z" fill="#a996d8"/><circle cx="48" cy="60" r="29" fill="#efb52e"/><circle cx="48" cy="58" r="29" fill="#ffd66e"/><circle cx="48" cy="58" r="21" fill="#fff0c2"/><circle cx="40" cy="55" r="3.300" fill="#3d3550"/><circle cx="56" cy="55" r="3.300" fill="#3d3550"/><path d="M42 62q6 6 12 0" fill="none" stroke="#3d3550" stroke-width="3" stroke-linecap="round"/><circle cx="34.500" cy="62" r="3" fill="#ff8fa3" opacity=".6"/><circle cx="61.500" cy="62" r="3" fill="#ff8fa3" opacity=".6"/></svg>';
  function finale(a) {
    var h = document.getElementById("oT"); if (!h) return;
    var d = document.createElement("div"); d.id = "advFin"; d.innerHTML = CUPS + "<p></p>";
    d.lastChild.textContent = (FT[(window.PL && PL.code) || "ro"] || FT.en).replace("{k}", size(a)).replace("{n}", name(a));
    h.insertAdjacentElement("beforebegin", d); var m = d.lastChild; m.className = "advP"; h.insertAdjacentElement("afterend", m); d.msg = m;
    var t0 = Date.now(), iv = setInterval(function () {   // confetti pornește când apare fereastra
      var o = document.getElementById("over"); if (!d.isConnected || Date.now() - t0 > 6000) return clearInterval(iv);
      if (o && o.classList.contains("on")) { clearInterval(iv); rain(); }
    }, 100);
  }
  function rain() {
    if (document.body.classList.contains("lite") || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    var c = document.createElement("canvas"), r = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight, g = c.getContext("2d");
    c.width = W * r; c.height = H * r; c.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:400"; document.body.appendChild(c); g.scale(r, r);
    var col = ["#f4a9b8", "#ffd2a8", "#ffe39a", "#a8e0c4", "#a9d6f2", "#c8b6ec"], P = [], t0 = performance.now(), last = t0;
    for (var i = 0; i < 130; i++) { var s = i % 2 ? 1 : -1; P.push({ x: s > 0 ? -10 : W + 10, y: H * (.35 + Math.random() * .3), vx: s * (120 + Math.random() * 420), vy: -(260 + Math.random() * 460), s: 6 + Math.random() * 7, a: Math.random() * 6.28, w: (Math.random() - .5) * 9, c: col[i % 6], d: Math.random() * 900 }); }
    (function f(now) {
      var dt = Math.min(.04, (now - last) / 1000), t = now - t0; last = now; g.clearRect(0, 0, W, H);
      P.forEach(function (p) {
        if (t < p.d) return; p.vy += 620 * dt; p.vy = Math.min(p.vy, 210); p.vx *= 1 - 1.1 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt;
        g.save(); g.globalAlpha = Math.max(0, Math.min(1, (4600 - t) / 900)); g.translate(p.x, p.y); g.rotate(p.a); g.scale(1, .55 + .45 * Math.cos(p.a * 1.7)); g.fillStyle = p.c; g.beginPath(); if (g.roundRect) g.roundRect(-p.s / 2, -p.s / 2, p.s, p.s, p.s * .3); else g.rect(-p.s / 2, -p.s / 2, p.s, p.s); g.fill(); g.restore();
      });
      if (t < 4600) requestAnimationFrame(f); else c.remove();
    })(t0);
  }

  window.__ADV = {
    levels: levels, paint: paint, last: isLast, local: local, gicon: gicon, label: function (k) { return T()[k]; },
    reset: function () { view = 0; },
    // rândul mic de pe butonul din meniu
    menu: function (el, lvl) { if (!el) return; var a = advOf(Math.min(lvl, levels.length)); el.textContent = lvl > levels.length ? T().nw.replace("{d}", shortLeft()) : name(a) + " · " + (lvl - first(a)) + "/" + size(a); },
    // ecranul de final
    over: function (c, win) {
      var b = document.getElementById("oN"), box = document.getElementById("oAdv"), t = T();
      if (box) { box.innerHTML = ""; box.style.display = "none"; }
      var fo = document.getElementById("advFin"); if (fo) { if (fo.msg) fo.msg.remove(); fo.remove(); }
      if (!win || c.mode !== "adv" || !isLast(c.lv)) return;
      view = 0; if (window.PSEL) PSEL.set("adv", null);
      finale(advOf(c.lv));
      if (c.lv < levels.length) { b.textContent = t.go.replace("{n}", name(advOf(c.lv) + 1)); return; }
      if (box) { box.style.display = ""; box.innerHTML = "<small></small><div></div>"; box.firstChild.textContent = t.inn; clock(box.lastChild); }
    },
    // progresul pe obiective, după fiecare mutare
    prog: function (e, n, f, mixes) {
      levels[e.lv - 1].g.forEach(function (w, i) {
        e.prog[i] = w.t === "lines" ? e.prog[i] + n : w.t === "color" ? e.prog[i] + f[w.c || 0] : w.t === "stones" ? e.prog[i] + f[6] :
          w.t === "streak" ? Math.max(e.prog[i], e.streak) : w.t === "multi" ? e.prog[i] + (n >= 2 ? 1 : 0) : w.t === "mix" ? e.prog[i] + mixes : e.prog[i];
      });
    },
    _gen: gen, _name: name
  };
})();
