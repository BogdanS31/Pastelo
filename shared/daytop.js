/* Pastelo – comparația cu ceilalți jucători la provocarea zilei și clasamentul zilei (toate jocurile).
   Server: day_submit (salvează rezultatul și întoarce clasamentul), day_board (doar citește). Numele vin de pe server (shared/names.js),
   deci nimeni nu poate apărea cu numele altcuiva. Fără internet rezultatul se păstrează și se trimite la următoarea deschidere.
   PDAY.result(el, { g, v, a, b }) – caseta de pe ecranul de final;  PDAY.open({ g, v }) – fereastra cu clasamentul;
   PDAY.pill(el, fn) – butonul mic „Clasamentul zilei” din meniu.
   a, b: Blocuri = puncte, mutări · Nuanțe = mutări, secunde (v = nivelul) · Cuvinte = încercări (7 = neghicit), indicii (v = limba + litere) · Suma 10 (v = "p") = puncte, perechi; contează cel mai mare scor al zilei · Puzzle (v = câte piese) = secunde, indicii; contează primul rezultat · Picături = puncte, picături sparte · Trio = puncte, piese sparte; la amândouă contează cel mai mare scor al zilei · Cifre = secunde (cu câte 30 pentru fiecare greșeală sau indiciu), greșeli + indicii; contează primul rezultat (la fel la Schițe; la Parking, câte 10 pentru fiecare atingere sau indiciu) · Biliard, Golf, Fotbal = lovituri, secunde; Pe fir, Steaguri = puncte (cel mult 500), secunde; contează primul rezultat. */
(function () {
  var TX = {
    ro: { lo: "{a} lov. · {t}", dist: "Din câte încercări au ghicit azi", t: "Clasamentul zilei", beat: "Mai bine decât {p}% dintre jucătorii de azi", tie: "La fel de bine sau mai bine decât {p}% dintre jucătorii de azi", first: "Ești pe primul loc azi!", firstT: "Ești pe primul loc azi, la egalitate cu alții!", place: "Locul {r} din {n}", solo: "Ești primul jucător de azi. Revino mai târziu să vezi cum te-ai descurcat!", see: "Vezi clasamentul", today: "Azi", yest: "Ieri", none: "Încă nu e nimeni în clasament.", you: "tu", pl: "Jucător", err: "Clasamentul nu se poate încărca acum. Rezultatul tău se trimite când revine internetul.", load: "Se încarcă…", close: "Închide", n1: "{n} jucător", nn: "{n} jucători", pts: "{a} puncte", mv: "{a} mutări · {t}", lvl: "Nivelul {v}", let: "{v} litere", miss: "neghicit", noname: "Alege-ți un nume în profil ca să apari în clasament cu el." },
    en: { lo: "{a} shots · {t}", dist: "How many tries today's players needed", t: "Today's leaderboard", beat: "Better than {p}% of today's players", tie: "As good as or better than {p}% of today's players", first: "You're in first place today!", firstT: "You're tied for first place today!", place: "Place {r} of {n}", solo: "You're the first player today. Come back later to see how you did!", see: "See the leaderboard", today: "Today", yest: "Yesterday", none: "Nobody is on the leaderboard yet.", you: "you", pl: "Player", err: "The leaderboard can't load right now. Your result will be sent when you're back online.", load: "Loading…", close: "Close", n1: "{n} player", nn: "{n} players", pts: "{a} points", mv: "{a} moves · {t}", lvl: "Level {v}", let: "{v} letters", miss: "not solved", noname: "Choose a name in your profile to show it on the leaderboard." },
    ru: { lo: "{a} уд. · {t}", dist: "С какой попытки угадали сегодня", t: "Рейтинг дня", beat: "Лучше, чем у {p}% игроков сегодня", tie: "Не хуже, чем у {p}% игроков сегодня", first: "Сегодня вы на первом месте!", firstT: "Сегодня вы делите первое место!", place: "Место {r} из {n}", solo: "Сегодня вы первый игрок. Загляните позже, чтобы сравнить результат!", see: "Открыть рейтинг", today: "Сегодня", yest: "Вчера", none: "В рейтинге пока никого нет.", you: "вы", pl: "Игрок", err: "Рейтинг сейчас не загружается. Результат отправится, когда появится интернет.", load: "Загрузка…", close: "Закрыть", n1: "Игроков: {n}", nn: "Игроков: {n}", pts: "Очки: {a}", mv: "Ходы: {a} · {t}", lvl: "Уровень {v}", let: "Букв: {v}", miss: "не угадано", noname: "Выберите имя в профиле, чтобы оно появилось в рейтинге." },
    es: { lo: "{a} tiros · {t}", dist: "En cuántos intentos acertaron hoy", t: "Clasificación del día", beat: "Mejor que el {p}% de los jugadores de hoy", tie: "Igual o mejor que el {p}% de los jugadores de hoy", first: "¡Hoy vas en primer lugar!", firstT: "¡Hoy compartes el primer lugar!", place: "Puesto {r} de {n}", solo: "Eres la primera persona que juega hoy. ¡Vuelve más tarde para comparar!", see: "Ver la clasificación", today: "Hoy", yest: "Ayer", none: "Todavía no hay nadie en la clasificación.", you: "tú", pl: "Jugador", err: "Ahora no se puede cargar la clasificación. Tu resultado se enviará cuando vuelva la conexión.", load: "Cargando…", close: "Cerrar", n1: "{n} jugador", nn: "{n} jugadores", pts: "{a} puntos", mv: "{a} movimientos · {t}", lvl: "Nivel {v}", let: "{v} letras", miss: "sin acertar", noname: "Elige un nombre en tu perfil para aparecer con él en la clasificación." },
    pt: { lo: "{a} tac. · {t}", dist: "Em quantas tentativas acertaram hoje", t: "Ranking do dia", beat: "Melhor que {p}% dos jogadores de hoje", tie: "Igual ou melhor que {p}% dos jogadores de hoje", first: "Você está em primeiro lugar hoje!", firstT: "Você divide o primeiro lugar hoje!", place: "{r}º lugar de {n}", solo: "Você é a primeira pessoa a jogar hoje. Volte mais tarde para comparar!", see: "Ver o ranking", today: "Hoje", yest: "Ontem", none: "Ainda não há ninguém no ranking.", you: "você", pl: "Jogador", err: "Não foi possível carregar o ranking agora. Seu resultado será enviado quando a internet voltar.", load: "Carregando…", close: "Fechar", n1: "{n} jogador", nn: "{n} jogadores", pts: "{a} pontos", mv: "{a} movimentos · {t}", lvl: "Nível {v}", let: "{v} letras", miss: "não acertou", noname: "Escolha um nome no perfil para aparecer com ele no ranking." },
    fr: { lo: "{a} coups · {t}", dist: "En combien d'essais les autres ont trouvé", t: "Classement du jour", beat: "Mieux que {p} % des joueurs du jour", tie: "Aussi bien ou mieux que {p} % des joueurs du jour", first: "Tu es à la première place aujourd'hui !", firstT: "Tu partages la première place aujourd'hui !", place: "Place {r} sur {n}", solo: "Tu ouvres le classement du jour. Reviens plus tard pour comparer !", see: "Voir le classement", today: "Aujourd'hui", yest: "Hier", none: "Il n'y a encore personne au classement.", you: "toi", pl: "Joueur", err: "Le classement ne peut pas se charger. Ton résultat sera envoyé au retour de la connexion.", load: "Chargement…", close: "Fermer", n1: "{n} joueur", nn: "{n} joueurs", pts: "{a} points", mv: "{a} coups · {t}", lvl: "Niveau {v}", let: "{v} lettres", miss: "non trouvé", noname: "Choisis un nom dans ton profil pour l'afficher au classement." },
    de: { lo: "{a} Stöße · {t}", dist: "So viele Versuche wurden heute gebraucht", t: "Tagesrangliste", beat: "Besser als {p} % der heutigen Spieler", tie: "Genauso gut oder besser als {p} % der heutigen Spieler", first: "Du bist heute auf Platz 1!", firstT: "Du teilst dir heute Platz 1!", place: "Platz {r} von {n}", solo: "Du bist heute als Erstes dran. Schau später wieder vorbei und vergleiche!", see: "Rangliste ansehen", today: "Heute", yest: "Gestern", none: "Noch steht niemand in der Rangliste.", you: "du", pl: "Spieler", err: "Die Rangliste lädt gerade nicht. Dein Ergebnis wird gesendet, sobald du wieder online bist.", load: "Wird geladen…", close: "Schließen", n1: "{n} Spieler", nn: "{n} Spieler", pts: "{a} Punkte", mv: "{a} Züge · {t}", lvl: "Level {v}", let: "{v} Buchstaben", miss: "nicht gelöst", noname: "Wähle im Profil einen Namen, um damit in der Rangliste zu erscheinen." },
    it: { lo: "{a} tiri · {t}", dist: "In quanti tentativi hanno indovinato oggi", t: "Classifica del giorno", beat: "Meglio del {p}% dei giocatori di oggi", tie: "Bene quanto o meglio del {p}% dei giocatori di oggi", first: "Oggi sei al primo posto!", firstT: "Oggi sei al primo posto a pari merito!", place: "Posto {r} di {n}", solo: "Sei la prima persona a giocare oggi. Torna più tardi per confrontarti!", see: "Vedi la classifica", today: "Oggi", yest: "Ieri", none: "Non c'è ancora nessuno in classifica.", you: "tu", pl: "Giocatore", err: "Ora la classifica non si carica. Il tuo risultato verrà inviato quando torna la connessione.", load: "Caricamento…", close: "Chiudi", n1: "{n} giocatore", nn: "{n} giocatori", pts: "{a} punti", mv: "{a} mosse · {t}", lvl: "Livello {v}", let: "{v} lettere", miss: "non indovinata", noname: "Scegli un nome nel profilo per comparire con quello in classifica." }
  };
  var Q = "pastelo_dayq";
  function T() { return TX[(window.PL && PL.code) || "ro"] || TX.en; }
  function f(s, o) { return s.replace(/\{(\w)\}/g, function (_, k) { return k in o ? o[k] : ""; }); }
  function nf(x) { return Number(x).toLocaleString((window.PL && PL.loc) || "ro-RO"); }
  function day(off) { var d = new Date(); d.setDate(d.getDate() - (off || 0)); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function mmss(s) { return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  function signed() { try { return !!localStorage.getItem("pastelo_sb_auth"); } catch (e) { return false; } }
  function hasName() { try { return !!String(JSON.parse(localStorage.getItem("pst_lbName") || '""') || "").trim(); } catch (e) { return false; } }

  function rpc(fn, body) {
    if (!window.PACC || !PACC.gid) return Promise.reject();
    body.gd = PACC.gid();
    var p, plain = function () {
      return fetch(PACC.api.url + "/rest/v1/rpc/" + fn, { method: "POST", headers: { "Content-Type": "application/json", apikey: PACC.api.key }, body: JSON.stringify(body) }).then(function (r) { if (!r.ok) throw r.status; return r.json(); });
    };
    if (signed()) p = PACC.client().then(function (sb) { return sb.auth.getSession().then(function (g) { return g.data && g.data.session ? sb.rpc(fn, body).then(function (r) { if (r.error) throw r.error; return r.data; }) : plain(); }); });
    else p = plain();
    return Promise.race([p, new Promise(function (_, no) { setTimeout(no, 9000); })]);
  }
  function queue() { try { return JSON.parse(localStorage.getItem(Q) || "[]"); } catch (e) { return []; } }
  function save(q) { try { q.length ? localStorage.setItem(Q, JSON.stringify(q.slice(-12))) : localStorage.removeItem(Q); } catch (e) {} }
  function key(o) { return o.g + "|" + o.v + "|" + o.d; }
  function submit(o) {
    var b = { g: o.g, v: o.v || "", d: o.d || day(), a: Math.round(o.a), b: Math.round(o.b || 0) };
    return rpc("day_submit", b).then(function (r) { save(queue().filter(function (x) { return key(x) !== key(b); })); return r; }, function (e) {
      var q = queue().filter(function (x) { return key(x) !== key(b) || x.a > b.a && (b.g === "blocuri" || b.g === "suma10" || b.g === "picaturi" || b.g === "trio"); }); delete b.gd;
      if (!q.some(function (x) { return key(x) === key(b); })) q.push(b); save(q); throw e;
    });
  }
  function flush() { var min = day(1); queue().forEach(function (x) { if (x.d < min) save(queue().filter(function (y) { return key(y) !== key(x); })); else submit(x).catch(function () {}); }); }
  setTimeout(flush, 5000); addEventListener("online", function () { setTimeout(flush, 1500); });

  // ---------- desen ----------
  var css = document.createElement("style");
  css.textContent =
    ".pdBox{box-sizing:border-box;width:100%;background:var(--bg);border-radius:20px;padding:12px;margin:12px 0 0;text-align:left}.pdBox>small{display:block;padding:4px;font-weight:800;font-size:13px;color:var(--mut);text-align:center;line-height:1.4}" +
    ".pdTop{display:flex;align-items:center;gap:10px;width:100%;padding:0 2px 10px;border:0;background:none;color:var(--ink);font:inherit;text-align:left;cursor:pointer}.pdTop>svg:first-child{flex:none;box-sizing:border-box;width:38px;height:38px;padding:8px;border-radius:12px;background:var(--card);color:var(--ink)}.pdTop span{flex:1;min-width:0}.pdTop b{display:block;font-size:15.5px;font-weight:900;line-height:1.2}.pdTop small{display:block;margin-top:2px;font-size:13px;font-weight:800;color:var(--mut);line-height:1.3}.pdTop>svg:last-child{flex:none;width:18px;height:18px;fill:none;stroke:var(--mut);stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}.pdTop:last-child{padding-bottom:0}" +
    ".pdRows{display:grid;grid-template-columns:minmax(0,1fr);gap:4px;cursor:pointer}.pdRows .pdR{padding:5px 12px 5px 6px;background:var(--card);border-radius:12px;font-size:14.5px;line-height:1.2}.pdRows .pdR b{width:26px;height:26px;border-radius:9px}.pdRows .pdR.me{background:var(--p1,#9de5c8)}.pdRows hr{width:26px;height:0;margin:2px auto;border:0;border-top:4px dotted var(--mut);opacity:.5}" +
    ".pdBox .pdB{margin:9px 2px 0;font-size:13px;font-weight:800;line-height:1.35;color:var(--mut);text-align:center}" +
    ".pdSee{display:inline-flex;align-items:center;justify-content:center;gap:7px;margin-top:9px;padding:8px 16px;border:0;border-radius:99px;background:var(--card,#fff);color:var(--ink);font:inherit;font-weight:800;font-size:14px;box-shadow:0 2px 8px var(--sh)}.pdSee svg{width:18px;height:18px}" +
    ".pdDist{display:grid;gap:4px;margin:0 2px 12px;padding:12px;border-radius:16px;background:var(--bg)}.pdDist p{margin:0 0 4px;font-size:13px;font-weight:800;color:var(--mut)}.pdDist div{display:flex;align-items:center;gap:7px;font-size:12px;font-weight:900;color:var(--mut)}.pdDist span{width:12px}.pdDist i{height:16px;min-width:6px;border-radius:6px;background:var(--p2,#c3d9ff);transition:width .8s cubic-bezier(.2,.8,.2,1)}.pdDist .me i{background:var(--p1,#9de5c8)}.pdDist .me{color:var(--ink)}" +
    ".pdMod{position:fixed;inset:0;z-index:950;background:rgba(40,30,55,.42);display:flex;align-items:center;justify-content:center;padding:16px;animation:pdIn .2s}@keyframes pdIn{from{opacity:0}}" +
    ".pdCard{width:min(94vw,400px);max-height:min(86dvh,640px);display:flex;flex-direction:column;background:var(--card,#fff);color:var(--ink);border-radius:26px;padding:20px 16px 16px;box-shadow:0 20px 60px rgba(40,30,60,.3)}.pdCard h3{margin:0 0 4px;font-size:21px;font-weight:900;text-align:center;display:flex;gap:8px;align-items:center;justify-content:center}.pdCard h3 svg{width:26px;height:26px}" +
    ".pdCard .sub{text-align:center;font-size:13px;font-weight:800;color:var(--mut);margin:0 0 10px}.pdSeg{display:flex;gap:4px;background:var(--bg);border-radius:14px;padding:4px;margin:0 auto 10px;flex-wrap:wrap;justify-content:center}.pdSeg button{padding:7px 14px;border:0;border-radius:11px;background:none;color:var(--mut);font:inherit;font-size:14px;font-weight:800}.pdSeg button.on{background:var(--card,#fff);color:var(--ink);box-shadow:0 1px 5px var(--sh)}" +
    ".pdL{overflow:auto;flex:1;min-height:120px;display:grid;grid-template-columns:minmax(0,1fr);gap:5px;align-content:start}.pdR{display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:14px;background:var(--bg);font-weight:800;font-size:15px}.pdR b{width:30px;height:30px;border-radius:10px;display:grid;place-items:center;font-size:13px;font-weight:900;background:var(--cell);flex:none}.pdR span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pdR em{font-style:normal;font-size:13.5px;color:var(--mut);flex:none}" +
    ".pdR.r1 b{background:#ffd97a;color:#5a4200}.pdR.r2 b{background:#dfe3ec;color:#3f4556}.pdR.r3 b{background:#f0c3a0;color:#5b3418}.pdR.me{background:var(--p1,#9de5c8);color:#234c3c}.pdR.me em{color:#234c3c}.pdR.me:not(.r1):not(.r2):not(.r3) b{background:rgba(255,255,255,.6);color:#234c3c}.pdE{text-align:center;color:var(--mut);font-weight:700;padding:26px 14px}.pdN{font-size:12.5px;font-weight:700;color:var(--mut);text-align:center;margin:8px 0 0}" +
    ".pdCard .pdX{margin-top:12px;width:100%;padding:13px;border:0;border-radius:99px;background:var(--cell);color:var(--ink);font:inherit;font-weight:900}" +
    ".pdPill{display:flex;margin:10px auto 0;background:var(--bg);box-shadow:none}";
  document.head.appendChild(css);
  var CUP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0z" fill="#ffe08a"/><path d="M7 5.5H4c0 3 1.3 4.8 3.4 5M17 5.5h3c0 3-1.3 4.8-3.4 5M12 14v3M8.5 20h7l-1-3h-5z"/></svg>';
  function val(o, r) { var t = T(); return o.g === "blocuri" || o.g === "suma10" || o.g === "picaturi" || o.g === "trio" ? nf(r.a) : o.g === "pefir" || o.g === "steaguri" ? nf(r.a) + " · " + mmss(r.b) : o.g === "biliard" || o.g === "golf" || o.g === "fotbal" ? f(t.lo, { a: r.a, t: mmss(r.b) }) : o.g === "nuante" ? f(t.mv, { a: r.a, t: mmss(r.b) }) : o.g === "puzzle" || o.g === "noua" || o.g === "schite" || o.g === "mozaic" || o.g === "parking" ? mmss(r.a) : r.a > 6 ? t.miss : r.a + "/6"; }
  function pc(r) { return Math.max(1, Math.min(99, Math.round(100 * (r.low + r.tie) / Math.max(1, r.n - 1)))); }

  function line(o, x, t) {   // un rând din clasament: locul, numele, rezultatul
    var e = document.createElement("div"); e.className = "pdR" + (x.r < 4 ? " r" + x.r : "") + (x.me ? " me" : ""); e.innerHTML = "<b></b><span></span><em></em>";
    e.children[0].textContent = x.r; e.children[1].textContent = (x.n || t.pl) + (x.me ? " (" + t.you + ")" : ""); e.children[2].textContent = val(o, x); return e;
  }
  function dist(r, t) {   // Cuvinte: din câte încercări au ghicit toți, cu bara mea colorată
    var K = r.dist || {}, mx = Math.max.apply(null, Object.keys(K).map(function (k) { return K[k]; }).concat(1)), d = document.createElement("div"), me = (r.top || []).filter(function (x) { return x.me; })[0]; d.className = "pdDist"; d.innerHTML = "<p></p>"; d.firstChild.textContent = t.dist;
    for (var i = 1; i <= 7; i++) { var c = K[i] || 0, w = document.createElement("div"); if (me && i === Math.round(me.a)) w.className = "me"; w.innerHTML = "<span>" + (i > 6 ? "×" : i) + "</span><i style='width:" + 74 * c / mx + "%'></i>" + (c ? Math.round(100 * c / r.n) + "%" : ""); d.appendChild(w); }
    return d;
  }

  function result(el, o) {
    var X = window.PLX, lt = o.g === "puzzle" ? "z" : o.g === "noua" ? "u" : o.g === "schite" ? "k" : o.g === "parking" ? "q" : o.g === "biliard" ? "i" : o.g === "golf" ? "g" : o.g === "fotbal" ? "o" : o.g === "pefir" ? "f" : o.g === "steaguri" ? "l" : o.g === "picaturi" ? "d" : o.g.charAt(0) === "c" ? "w" : o.g.charAt(0), w1 = {}; if (o.g === "cuvinte") w1[o.v] = Math.round(o.a);
    if (X) X.log(lt, o.d || day(), lt === "b" ? Math.round(o.a) : lt === "n" ? [Math.round(o.a), Math.round(o.b || 0), +o.v || 1] : lt === "s" || lt === "d" || lt === "t" || lt === "u" || lt === "k" || lt === "q" || lt === "i" || lt === "g" || lt === "f" || lt === "l" || lt === "o" || lt === "m" ? Math.round(o.a) : lt === "z" ? [Math.round(o.a), +o.v] : w1);   // pentru statistici
    if (!el) return; var t = T(), stamp = el._pd = {};
    el.className = "pdBox"; el.innerHTML = "<small></small>"; el.firstChild.textContent = t.load;
    submit(o).then(function (r) {
      if (el._pd !== stamp) return;
      if (X && r && r.n > 1 && r.rank != null) X.log("p" + lt, o.d || day(), Math.round(100 * r.low / (r.n - 1)));
      if (!r || !r.n || r.rank == null) { el.className = ""; el.innerHTML = ""; return; }
      // antet: „Clasamentul zilei · Locul 9 din 48”, apoi primii trei (sau primii doi și eu); orice apăsare deschide clasamentul întreg
      var go = function () { open(o); }, H = document.createElement("button"), top = r.top || [], my = -1, pct = pc(r); el.innerHTML = "";
      H.type = "button"; H.className = "pdTop"; H.innerHTML = CUP + '<span><b></b><small></small></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>'; H.onclick = go; el.appendChild(H);
      H.querySelector("b").textContent = t.t; H.querySelector("small").textContent = r.n < 2 ? t.solo : r.rank === 1 ? (r.tie ? t.firstT : t.first) : f(t.place, { r: nf(r.rank), n: nf(r.n) });
      top.forEach(function (x, i) { if (x.me) my = i; });
      if (r.n > 1 && top.length && my >= 0) {
        var R = document.createElement("div"), L = my < 3 ? top.slice(0, 3) : [top[0], top[1], my === 3 ? null : 0, top[my]]; R.className = "pdRows"; R.onclick = go;
        L.forEach(function (x) { if (x) R.appendChild(line(o, x, t)); else if (x === 0) R.appendChild(document.createElement("hr")); }); el.appendChild(R);
        if (r.rank > 3 && pct >= 50) { var B = document.createElement("p"); B.className = "pdB"; B.textContent = f(r.tie ? t.tie : t.beat, { p: pct }); el.appendChild(B); }
      }
    }, function () { if (el._pd === stamp) el.firstChild.textContent = t.err; });
  }

  // vars: [[cod, text], …] pentru jocurile cu mai multe variante pe zi (Cuvinte: 5/6/7 litere)
  function open(o) {
    var t = T(), off = 0, v = o.v || "";
    // din meniu: redeschidem ce era ales ultima dată (ziua ține doar până la miezul nopții); de pe ecranul de final, varianta tocmai jucată
    var sl = o.a == null && window.PSEL && PSEL.get("top_" + o.g);
    if (sl) { if (sl.d === day(0)) off = sl.off ? 1 : 0; (o.vars || []).forEach(function (x) { if (x[1] === sl.v) v = x[0]; }); }
    function keep() { var c = (o.vars || []).filter(function (x) { return x[0] === v; })[0]; if (window.PSEL) PSEL.set("top_" + o.g, { off: off, d: day(0), v: c ? c[1] : "" }); }
    var m = document.createElement("div"); m.className = "pdMod"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-label", t.t);
    m.innerHTML = '<div class="pdCard"><h3>' + CUP + '<span></span></h3><p class="sub"></p><div class="pdSeg"></div><div class="pdL"></div><p class="pdN"></p><button type="button" class="pdX"></button></div>';
    var q = function (s) { return m.querySelector(s); }, seg = q(".pdSeg"), L = q(".pdL");
    q("h3 span").textContent = t.t; q(".pdX").textContent = t.close; q(".pdN").textContent = hasName() ? "" : t.noname;
    // o singură fereastră pe ecran: rezultatul de dedesubt se ascunde și revine la închidere
    var under = [].filter.call(document.querySelectorAll(".mod.on"), function (e) { return e.style.visibility !== "hidden"; });
    under.forEach(function (e) { e.style.visibility = "hidden"; });
    function close() { window.PFIN ? PFIN.out(m) : m.remove(); under.forEach(function (e) { e.style.visibility = ""; }); removeEventListener("keydown", esc); } function esc(e) { if (e.key === "Escape") close(); }
    q(".pdX").onclick = close; addEventListener("keydown", esc);
    var dn = false; m.addEventListener("pointerdown", function (e) { dn = e.target === m; }); m.addEventListener("click", function (e) { if (e.target === m && dn) close(); });
    function bt(tx, on, fn) { var b = document.createElement("button"); b.type = "button"; b.textContent = tx; b.className = on ? "on" : ""; b.onclick = fn; seg.appendChild(b); }
    var req = 0, seen = {}, askT = null, first = true;
    function load() {
      seg.innerHTML = ""; bt(t.today, !off, function () { off = 0; keep(); load(); }); bt(t.yest, off === 1, function () { off = 1; keep(); load(); });
      (o.vars || []).forEach(function (x) { bt(x[1], x[0] === v, function () { v = x[0]; keep(); load(); }); });
      L.innerHTML = '<div class="pdE"></div>'; L.firstChild.textContent = t.load; q(".sub").textContent = o.g === "nuante" ? f(t.lvl, { v: v }) : ""; var my = ++req, k = v + "|" + day(off), c = seen[k];
      clearTimeout(askT);
      // fila deja văzută (în ultimul minut) se arată pe loc; la apăsări repezi pe mai multe file cerem doar una, cea la care s-a oprit jucătorul
      if (c && Date.now() - c.t < 60000) { show(c.r); return; }
      askT = setTimeout(function () { ask(my, k); }, first ? 0 : 220); first = false;
    }
    function ask(my, k) {
      rpc("day_board", { g: o.g, v: v, d: day(off) }).then(function (r) {
        seen[k] = { r: r, t: Date.now() }; if (my === req) show(r);
      }, function () { if (my === req) L.firstChild.textContent = t.err; });
    }
    function show(r) {
      var top = (r && r.top) || [];
      q(".sub").textContent = [o.g === "nuante" ? f(t.lvl, { v: v }) : "", r.n ? f(r.n === 1 ? t.n1 : t.nn, { n: nf(r.n) }) : ""].filter(Boolean).join(" · ");
      if (!top.length) { L.firstChild.textContent = t.none; return; }
      L.innerHTML = ""; if (o.g === "cuvinte" && r.dist) L.appendChild(dist(r, t)); top.forEach(function (x) { L.appendChild(line(o, x, t)); });
    }
    document.body.appendChild(m); load(); q(".pdX").focus({ preventScroll: true });
  }
  function pill(after, fn) { if (!after) return; var b = document.createElement("button"); b.type = "button"; b.className = "pdSee pdPill"; b.innerHTML = CUP + "<span></span>"; b.lastChild.textContent = T().t; b.onclick = fn; after.insertAdjacentElement("afterend", b); return b; }
  window.PDAY = { result: result, open: open, pill: pill, submit: submit };
})();
