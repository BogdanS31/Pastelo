/* Pastelo – cadourile trimise tuturor din panoul admin (v281): indicii, „Vezi grila” la Nuanțe, rotiri la Blocuri, salvări la Picături, mutări la Trio.
   Se încarcă după shared/daily.js și shared/account.js. Întreabă serverul (rpc bonus_take) cel mult o dată pe minut (la 5 minute dacă pagina stă deschisă degeaba), pentru fiecare cont în parte, doar pe pagina
   principală sau în meniul unui joc, ca să nu oprească o partidă. Serverul dă fiecare cadou o singură dată unui cont sau unui invitat.
   Indiciile, rotirile și salvările intră în aceeași rezervă ca premiile misiunilor (PCH.give); mutările stau în pst_bm_trio. */
(function () {
  var TX = {
    ro: { t: "Un cadou pentru tine!", h: "Indicii", all: "în fiecare joc cu indicii", r: "Rotiri", s: "Salvări", e: "Vezi grila", m: "Mutări", mP: "se adaugă singure la joc liber și la niveluri", ok: "Mulțumesc!", g: ["Blocuri", "Cuvinte", "Nuanțe", "Suma 10", "Trio", "Picături", "Puzzle", "Cifre", "Schițe", "Parking", "Biliard", "Golf", "Pe fir", "Steaguri", "Fotbal", "Mozaic"] },
    en: { t: "A gift for you!", h: "Hints", all: "in every game with hints", r: "Rotations", s: "Rescues", e: "See the grid", m: "Moves", mP: "added by themselves in free play and levels", ok: "Thank you!", g: ["Blocks", "Words", "Shades", "Sum 10", "Trio", "Drops", "Puzzle", "Numbers", "Sketches", "Parking", "Billiards", "Golf", "Story Thread", "Flags", "Football", "Mosaic"] },
    ru: { t: "Подарок для тебя!", h: "Подсказки", all: "в каждой игре с подсказками", r: "Повороты", s: "Спасения", e: "Посмотреть сетку", m: "Ходы", mP: "добавятся сами в свободной игре и на уровнях", ok: "Спасибо!", g: ["Блоки", "Слова", "Оттенки", "Сумма 10", "Трио", "Капли", "Пазл", "Цифры", "Наброски", "Парковка", "Бильярд", "Гольф", "По нити", "Флаги", "Футбол", "Мозаика"] },
    es: { t: "¡Un regalo para ti!", h: "Pistas", all: "en cada juego con pistas", r: "Giros", s: "Rescates", e: "Ver la cuadrícula", m: "Movimientos", mP: "se añaden solos en el juego libre y en los niveles", ok: "¡Gracias!", g: ["Bloques", "Palabras", "Matices", "Suma 10", "Trío", "Gotas", "Puzle", "Cifras", "Bocetos", "Parking", "Billar", "Golf", "El hilo", "Banderas", "Fútbol", "Mosaico"] },
    pt: { t: "Um presente para você!", h: "Dicas", all: "em cada jogo com dicas", r: "Giros", s: "Resgates", e: "Ver a grade", m: "Movimentos", mP: "entram sozinhos no jogo livre e nos níveis", ok: "Obrigado!", g: ["Blocos", "Palavras", "Matizes", "Soma 10", "Trio", "Gotas", "Quebra-cabeça", "Números", "Esboços", "Parking", "Bilhar", "Golfe", "O fio", "Bandeiras", "Futebol", "Mosaico"] },
    fr: { t: "Un cadeau pour toi !", h: "Indices", all: "dans chaque jeu avec indices", r: "Rotations", s: "Sauvetages", e: "Voir la grille", m: "Coups", mP: "ajoutés tout seuls en partie libre et dans les niveaux", ok: "Merci !", g: ["Blocs", "Mots", "Nuances", "Somme 10", "Trio", "Gouttes", "Puzzle", "Chiffres", "Croquis", "Parking", "Billard", "Golf", "Le fil", "Drapeaux", "Football", "Mosaïque"] },
    de: { t: "Ein Geschenk für dich!", h: "Tipps", all: "in jedem Spiel mit Tipps", r: "Drehungen", s: "Rettungen", e: "Gitter ansehen", m: "Züge", mP: "kommen im freien Spiel und in den Leveln von selbst dazu", ok: "Danke!", g: ["Blöcke", "Wörter", "Farbtöne", "Summe 10", "Trio", "Tropfen", "Puzzle", "Ziffern", "Skizzen", "Parking", "Billard", "Golf", "Am Faden", "Flaggen", "Fußball", "Mosaik"] },
    it: { t: "Un regalo per te!", h: "Indizi", all: "in ogni gioco con indizi", r: "Rotazioni", s: "Salvataggi", e: "Vedi la griglia", m: "Mosse", mP: "si aggiungono da sole nel gioco libero e nei livelli", ok: "Grazie!", g: ["Blocchi", "Parole", "Sfumature", "Somma 10", "Trio", "Gocce", "Puzzle", "Cifre", "Schizzi", "Parking", "Biliardo", "Golf", "Il filo", "Bandiere", "Calcio", "Mosaico"] }
  };
  var G = ["blocuri", "cuvinte", "nuante", "suma10", "trio", "picaturi", "puzzle", "noua", "schite", "parking", "biliard", "golf", "pefir", "steaguri", "fotbal", "mozaic"], HINT = ["cuvinte", "nuante", "suma10", "trio", "puzzle", "noua", "schite", "parking", "biliard", "golf", "pefir", "steaguri", "fotbal", "mozaic"], EVERY = 6e4, gol = 0, KT = "pastelo_gift_t2", KL = "pastelo_gifts";
  var BOX = '<svg viewBox="0 0 96 96" width="92" height="92" aria-hidden="true"><path d="M48 30C38 8 18 14 25 25c4 6 15 6 23 5zM48 30c10-22 30-16 23-5-4 6-15 6-23 5z" fill="#ffb2c8" stroke="#ee8aa6" stroke-width="3" stroke-linejoin="round"/><rect x="16" y="42" width="64" height="42" rx="10" fill="#bdb3f2"/><path d="M16 66h64v8a10 10 0 0 1-10 10H26a10 10 0 0 1-10-10z" fill="#a69be6"/><rect x="11" y="29" width="74" height="17" rx="8" fill="#cfc7f8"/><rect x="41" y="29" width="14" height="55" fill="#ffd98a"/><rect x="41" y="29" width="14" height="17" fill="#ffe6ae"/><circle cx="30" cy="61" r="2.800" fill="#4a4458"/><circle cx="66" cy="61" r="2.800" fill="#4a4458"/></svg>';
  function get(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function idle() { var m = document.getElementById("menu"); return m ? m.classList.contains("on") : !!document.getElementById("games"); }

  function take(L) {   // pune cadourile în rezervă și întoarce ce s-a adunat; un cadou luat deja pe acest dispozitiv nu se mai pune o dată (invitat care își face cont)
    var had = get(KL, []) || [], news = L.filter(function (b) { return had.indexOf(b.id) < 0; });
    news.forEach(function (b) {
      if (b.h) (b.hg === "all" ? HINT : [b.hg]).forEach(function (g) { PCH.give(g, b.h); });
      if (b.e) set("pst_bk_nu_e", Math.min(99, (+get("pst_bk_nu_e", 0) || 0) + b.e)); if (b.r) PCH.give("blocuri", b.r); if (b.s) PCH.give("picaturi", b.s);
      if (b.m) set("pst_bm_trio", Math.min(99, (+get("pst_bm_trio", 0) || 0) + b.m)); had.push(b.id);
    });
    set(KL, had.slice(-60)); PCH.paint(); return news;
  }
  function show(L) {
    var x = TX[(window.PL && PL.code) || "ro"] || TX.en, d = document.createElement("div"), rows = [], nm = function (g) { return x.g[G.indexOf(g)]; };
    L.forEach(function (b) { if (b.h) rows.push([b.h, x.h, b.hg === "all" ? x.all : nm(b.hg), "#fff0c9"]); if (b.e) rows.push([b.e, x.e, nm("nuante"), "#dff3d9"]); if (b.r) rows.push([b.r, x.r, nm("blocuri"), "#d5ecfb"]); if (b.s) rows.push([b.s, x.s, nm("picaturi"), "#ffdfe7"]); if (b.m) rows.push([b.m, x.m, nm("trio") + " · " + x.mP, "#e6defa"]); });
    if (!document.getElementById("cadS")) {
      var s = document.createElement("style"); s.id = "cadS"; s.textContent = "#cad{position:fixed;inset:0;z-index:460;display:grid;place-items:center;padding:16px;background:rgba(40,32,58,.5)}#cad>div{box-sizing:border-box;width:min(94vw,360px);max-height:90vh;overflow:auto;background:var(--card);color:var(--ink);border-radius:28px;padding:22px 20px 20px;text-align:center;animation:cadP .45s cubic-bezier(.3,1.4,.5,1)}@keyframes cadP{from{transform:scale(.8);opacity:0}}#cad>div:focus{outline:none}#cad h3{margin:8px 0 4px;font-size:23px;font-weight:900}#cad p{margin:0 0 6px;color:var(--mut);font-weight:700;font-size:15px;line-height:1.4;overflow-wrap:anywhere}#cad ul{list-style:none;margin:14px 0 16px;padding:0;display:grid;gap:8px}#cad li{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:16px;background:var(--bg);text-align:left}#cad li em{flex:none;min-width:46px;padding:8px 6px;border-radius:12px;font-style:normal;font-weight:900;font-size:17px;text-align:center;color:#4a4458;box-sizing:border-box}#cad li b{display:block;font-weight:900;font-size:16px}#cad li small{display:block;font-weight:700;font-size:13px;color:var(--mut);line-height:1.3}#cad button{width:100%;padding:13px;border:0;border-radius:99px;background:var(--p1,#9de5c8);color:#3d3550;font:inherit;font-weight:900;font-size:17px;cursor:pointer}@media(prefers-reduced-motion:reduce){#cad>div{animation:none}}"; document.head.appendChild(s);
    }
    d.id = "cad"; d.innerHTML = '<div tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="cadT">' + BOX + '<h3 id="cadT"></h3><ul></ul><button type="button"></button></div>'; var c = d.firstChild, ul = c.querySelector("ul"); c.querySelector("h3").textContent = x.t; c.querySelector("button").textContent = x.ok;
    L.forEach(function (b) { if (!b.msg) return; var p = document.createElement("p"); p.textContent = b.msg; c.insertBefore(p, ul); });
    rows.slice(0, 8).forEach(function (r) { var li = document.createElement("li"); li.innerHTML = "<em></em><span><b></b><small></small></span>"; li.firstChild.textContent = "+" + r[0]; li.firstChild.style.background = r[3]; li.querySelector("b").textContent = r[1]; li.querySelector("small").textContent = r[2]; ul.appendChild(li); });
    function close() { d.remove(); document.removeEventListener("keydown", esc); } function esc(e) { if (e.key === "Escape") close(); }
    d.addEventListener("click", function (e) { if (e.target === d || e.target.tagName === "BUTTON") close(); }); document.addEventListener("keydown", esc); document.body.appendChild(d); c.focus({ preventScroll: true });
  }
  // cine întreabă: contul sau „g” (invitat); altfel, după schimbarea contului pe același telefon, cadoul ar aștepta minutul celuilalt
  function who() { try { var a = JSON.parse(localStorage.getItem("pastelo_sb_auth") || "null"); return a ? String((a.user && a.user.id) || "c") : "g"; } catch (e) { return "g"; } }
  function ask() {
    if (document.visibilityState !== "visible" || document.getElementById("cad") || !window.PACC || !PACC.gid || !window.PCH || !PCH.give || !idle() || window.__tur || navigator.onLine === false) return;
    var on = who() !== "g";
    // cu cont: doar pe pagina principală și după ce progresul din cont s-a potrivit cu cel de aici, altfel cadoul s-ar putea pierde la sincronizare
    if (on && PACC.synced && (!document.getElementById("games") || !PACC.synced())) return;
    var now = Date.now(), last = get(KT, null), w = who(); if (last && last.w === w && now - last.t < (gol > 5 ? 3e5 : EVERY) && now >= last.t) return; set(KT, { w: w, t: now });
    var body = { gd: PACC.gid() }, plain = function () { return fetch(PACC.api.url + "/rest/v1/rpc/bonus_take", { method: "POST", headers: { "Content-Type": "application/json", apikey: PACC.api.key }, body: JSON.stringify(body) }).then(function (r) { if (!r.ok) throw r.status; return r.json(); }); }, signed = false, p;
    try { signed = !!localStorage.getItem("pastelo_sb_auth"); } catch (e) {}
    p = signed ? PACC.client().then(function (sb) { return sb.auth.getSession().then(function (q) { return q.data && q.data.session ? sb.rpc("bonus_take", body).then(function (r) { if (r.error) throw r.error; return r.data; }) : plain(); }); }) : plain();
    p.then(function (L) { if (!Array.isArray(L) || !L.length) { gol++; return; } gol = 0; L = take(L); if (L.length) show(L); }, function () {});
  }
  addEventListener("load", function () { setTimeout(ask, 2500); setInterval(ask, 6000); });   // rămâne pe pagină sau se conectează acum: cadoul vine singur, fără reîncărcare
  addEventListener("pageshow", function (e) { if (e.persisted) setTimeout(ask, 1200); }); document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") setTimeout(ask, 1200); });
  window.PCADOU = { _take: take, _show: show, _ask: ask };
})();
