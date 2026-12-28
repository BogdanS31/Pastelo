/* Pastelo – ce e nou în Plus: arhiva provocărilor zilei, statistici detaliate, un indiciu în plus.
   PLX.plus() – are Plus?;  PLX.log(tip, zi, valoare) – rezultatele de la provocarea zilei (pst_dlog), pentru statistici;
   PLX.arc(tip, zi, valoare) – rezultatele din arhivă (pst_arc);  PLX.archive({ g, play }) – calendarul arhivei;  PLX.stats() – statisticile.
   tip: "b" = Blocuri (puncte), "n" = Nuanțe ([mutări, secunde, nivel]), "w" = Cuvinte ({ ro5: încercări, … }, 7 = neghicit), "s" = Suma 10 (puncte), "d" = Picături (puncte), "t" = Trio (puncte), "u" = Cifre (secunde), "k" = Schițe (secunde), "q" = Parking (secunde).
   Arhiva începe la 1 decembrie 2026. Ziua de ieri e liberă pentru toți; restul zilelor sunt în Pastelo Plus. */
(function () {
  var TX = {
    ro: { arc: "Arhivă", arcT: "Arhiva provocărilor", arcP: "Joacă provocarea din orice zi trecută. Nu schimbă seria și clasamentul de azi.", free: "Ieri e liber pentru toți. Celelalte zile sunt în Pastelo Plus.", get: "Vezi Pastelo Plus", close: "Închide", prev: "Luna dinainte", next: "Luna următoare", locked: "Ziua asta e în Pastelo Plus", wd: ["L", "Ma", "Mi", "J", "V", "S", "D"], st: "Statistici", stT: "Statisticile tale", bRec: "Record Blocuri", games: "Jocuri", words: "Cuvinte ghicite", streak: "Cea mai lungă serie", duels: "Victorii în duel", lines: "Linii șterse", act: "Zilele jucate", actP: "Mai închis = mai multe provocări terminate în ziua respectivă.", dist: "Cuvinte: din câte încercări", avg: "În medie {a} încercări", prog: "Blocuri: provocarea zilei", progP: "Cea mai bună zi: {d}, cu {s} puncte", nu: "Nuanțe: mutări pe zi", nuP: "Cel mai bun rezultat: {s} mutări", cmp: "Față de ceilalți", cmpP: "În medie, mai bine decât {p}% dintre jucătorii zilei", wait: "Graficul apare după ce termini câteva provocări ale zilei.", lock: "Graficele detaliate sunt în Pastelo Plus", rCp: "6 culori alese de tine, în toate jocurile", ex: "Plus arhiva tuturor provocărilor trecute, statistici detaliate și un indiciu în plus la Cuvinte, Nuanțe, Suma 10, Puzzle și Trio. Seria de zile e protejată o dată pe săptămână, iar la Blocuri poți lua înapoi o mutare pe partidă. Îți poți face și propria temă de culori.", rP: "Serie protejată", rPp: "dacă ratezi o zi, seria nu se pierde (o dată la 7 zile)", rU: "Mutare înapoi", rUp: "o dată pe partidă, la Blocuri: Clasic și Aventură", shT: "Ai ratat o zi, dar seria ta de {n} zile e salvată!", shD: "Zi protejată", unT: "Mutarea a fost luată înapoi.", rA: "Arhiva provocărilor", rAp: "joci orice zi trecută, în toate jocurile", rS: "Statistici detaliate", rSp: "progresul tău, cea mai bună zi, comparația cu ceilalți", rH: "+1 indiciu", rHp: "la fiecare joc de Cuvinte și Nuanțe" },
    en: { arc: "Archive", arcT: "Challenge archive", arcP: "Play the challenge from any past day. It doesn't change your streak or today's leaderboard.", free: "Yesterday is free for everyone. The other days are in Pastelo Plus.", get: "See Pastelo Plus", close: "Close", prev: "Previous month", next: "Next month", locked: "This day is in Pastelo Plus", wd: ["M", "T", "W", "T", "F", "S", "S"], st: "Statistics", stT: "Your statistics", bRec: "Blocks record", games: "Games", words: "Words guessed", streak: "Longest streak", duels: "Duel wins", lines: "Lines cleared", act: "Days played", actP: "Darker = more challenges finished that day.", dist: "Words: number of tries", avg: "{a} tries on average", prog: "Blocks: daily challenge", progP: "Best day: {d}, with {s} points", nu: "Shades: moves per day", nuP: "Best result: {s} moves", cmp: "Compared with others", cmpP: "On average, better than {p}% of the day's players", wait: "The chart appears after you finish a few daily challenges.", lock: "Detailed charts are in Pastelo Plus", rCp: "6 colors picked by you, in every game", ex: "Plus the archive of all past challenges, detailed statistics and one extra hint in Words, Shades, Sum 10, Puzzle and Trio. Your day streak is protected once a week, and in Blocks you can take back one move per game. You can also make your own color theme.", rP: "Protected streak", rPp: "miss a day and your streak stays (once every 7 days)", rU: "Take back a move", rUp: "once per game in Blocks: Classic and Adventure", shT: "You missed a day, but your {n}-day streak is safe!", shD: "Protected day", unT: "Move taken back.", rA: "Challenge archive", rAp: "play any past day, in every game", rS: "Detailed statistics", rSp: "your progress, best day, comparison with others", rH: "+1 hint", rHp: "in every Words and Shades game" },
    ru: { arc: "Архив", arcT: "Архив заданий", arcP: "Играйте в задание любого прошедшего дня. На серию и сегодняшний рейтинг это не влияет.", free: "Вчерашний день открыт для всех. Остальные дни — в Pastelo Plus.", get: "О Pastelo Plus", close: "Закрыть", prev: "Предыдущий месяц", next: "Следующий месяц", locked: "Этот день доступен в Pastelo Plus", wd: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"], st: "Статистика", stT: "Ваша статистика", bRec: "Рекорд в Блоках", games: "Игры", words: "Угадано слов", streak: "Самая длинная серия", duels: "Победы в дуэлях", lines: "Убрано линий", act: "Дни игры", actP: "Чем темнее, тем больше заданий выполнено в этот день.", dist: "Слова: число попыток", avg: "В среднем попыток: {a}", prog: "Блоки: задание дня", progP: "Лучший день: {d}, очки: {s}", nu: "Оттенки: ходы по дням", nuP: "Лучший результат, ходы: {s}", cmp: "По сравнению с другими", cmpP: "В среднем лучше, чем у {p}% игроков дня", wait: "График появится после нескольких заданий дня.", lock: "Подробные графики — в Pastelo Plus", rCp: "6 цветов на ваш выбор во всех играх", ex: "А также архив всех прошлых заданий, подробная статистика и дополнительная подсказка в Словах, Оттенках, Сумме 10, Пазле и Трио. Серия дней защищена раз в неделю, а в «Блоках» можно вернуть один ход за партию. А ещё можно создать свою тему.", rP: "Защита серии", rPp: "пропустили день — серия не сгорит (раз в 7 дней)", rU: "Вернуть ход", rUp: "один раз за партию в «Блоках»: классика и приключение", shT: "Вы пропустили день, но серия спасена! Дней подряд: {n}", shD: "Защищённый день", unT: "Ход возвращён.", rA: "Архив заданий", rAp: "любой прошедший день во всех играх", rS: "Подробная статистика", rSp: "ваш прогресс, лучший день, сравнение с другими", rH: "+1 подсказка", rHp: "в каждой игре «Слова» и «Оттенки»" },
    es: { arc: "Archivo", arcT: "Archivo de retos", arcP: "Juega el reto de cualquier día pasado. No cambia tu racha ni la clasificación de hoy.", free: "El de ayer es gratis para todos. Los demás días están en Pastelo Plus.", get: "Ver Pastelo Plus", close: "Cerrar", prev: "Mes anterior", next: "Mes siguiente", locked: "Este día está en Pastelo Plus", wd: ["L", "M", "X", "J", "V", "S", "D"], st: "Estadísticas", stT: "Tus estadísticas", bRec: "Récord en Bloques", games: "Partidas", words: "Palabras acertadas", streak: "Racha más larga", duels: "Duelos ganados", lines: "Líneas borradas", act: "Días jugados", actP: "Más oscuro = más retos terminados ese día.", dist: "Palabras: número de intentos", avg: "{a} intentos de media", prog: "Bloques: reto del día", progP: "Mejor día: {d}, con {s} puntos", nu: "Tonos: movimientos por día", nuP: "Mejor resultado: {s} movimientos", cmp: "Comparado con los demás", cmpP: "De media, mejor que el {p}% de los jugadores del día", wait: "El gráfico aparece cuando terminas algunos retos del día.", lock: "Los gráficos detallados están en Pastelo Plus", rCp: "6 colores elegidos por ti, en todos los juegos", ex: "Además, el archivo de todos los retos pasados, estadísticas detalladas y una pista más en Palabras, Matices, Suma 10, Puzle y Trío. Tu racha de días está protegida una vez por semana y en Bloques puedes deshacer una jugada por partida. También puedes crear tu propio tema de color.", rP: "Racha protegida", rPp: "si fallas un día, la racha no se pierde (una vez cada 7 días)", rU: "Deshacer jugada", rUp: "una vez por partida en Bloques: Clásico y Aventura", shT: "Fallaste un día, pero tu racha de {n} días está a salvo.", shD: "Día protegido", unT: "Jugada deshecha.", rA: "Archivo de retos", rAp: "juega cualquier día pasado, en todos los juegos", rS: "Estadísticas detalladas", rSp: "tu progreso, tu mejor día y la comparación con los demás", rH: "+1 pista", rHp: "en cada partida de Palabras y Tonos" },
    pt: { arc: "Arquivo", arcT: "Arquivo de desafios", arcP: "Jogue o desafio de qualquer dia passado. Não muda sua sequência nem o ranking de hoje.", free: "O de ontem é grátis para todos. Os outros dias estão no Pastelo Plus.", get: "Ver o Pastelo Plus", close: "Fechar", prev: "Mês anterior", next: "Próximo mês", locked: "Este dia está no Pastelo Plus", wd: ["S", "T", "Q", "Q", "S", "S", "D"], st: "Estatísticas", stT: "Suas estatísticas", bRec: "Recorde em Blocos", games: "Partidas", words: "Palavras acertadas", streak: "Maior sequência", duels: "Duelos vencidos", lines: "Linhas limpas", act: "Dias jogados", actP: "Mais escuro = mais desafios concluídos no dia.", dist: "Palavras: número de tentativas", avg: "{a} tentativas em média", prog: "Blocos: desafio do dia", progP: "Melhor dia: {d}, com {s} pontos", nu: "Tons: movimentos por dia", nuP: "Melhor resultado: {s} movimentos", cmp: "Em comparação com os outros", cmpP: "Em média, melhor que {p}% dos jogadores do dia", wait: "O gráfico aparece depois que você termina alguns desafios do dia.", lock: "Os gráficos detalhados estão no Pastelo Plus", rCp: "6 cores escolhidas por você, em todos os jogos", ex: "E mais: o arquivo de todos os desafios passados, estatísticas detalhadas e uma dica extra em Palavras, Matizes, Soma 10, Quebra-cabeça e Trio. Sua sequência de dias fica protegida uma vez por semana e, em Blocos, você pode desfazer uma jogada por partida. Você também pode criar seu próprio tema de cores.", rP: "Sequência protegida", rPp: "se você perder um dia, a sequência continua (uma vez a cada 7 dias)", rU: "Desfazer jogada", rUp: "uma vez por partida em Blocos: Clássico e Aventura", shT: "Você perdeu um dia, mas sua sequência de {n} dias está salva!", shD: "Dia protegido", unT: "Jogada desfeita.", rA: "Arquivo de desafios", rAp: "jogue qualquer dia passado, em todos os jogos", rS: "Estatísticas detalhadas", rSp: "seu progresso, melhor dia e comparação com os outros", rH: "+1 dica", rHp: "em cada partida de Palavras e Tons" },
    fr: { arc: "Archives", arcT: "Archives des défis", arcP: "Joue le défi de n'importe quel jour passé. Cela ne change ni ta série ni le classement du jour.", free: "Hier est gratuit pour tous. Les autres jours sont dans Pastelo Plus.", get: "Voir Pastelo Plus", close: "Fermer", prev: "Mois précédent", next: "Mois suivant", locked: "Ce jour est dans Pastelo Plus", wd: ["L", "M", "M", "J", "V", "S", "D"], st: "Statistiques", stT: "Tes statistiques", bRec: "Record à Blocs", games: "Parties", words: "Mots trouvés", streak: "Plus longue série", duels: "Duels gagnés", lines: "Lignes effacées", act: "Jours joués", actP: "Plus foncé = plus de défis terminés ce jour-là.", dist: "Mots : nombre d'essais", avg: "{a} essais en moyenne", prog: "Blocs : défi du jour", progP: "Meilleur jour : {d}, avec {s} points", nu: "Nuances : coups par jour", nuP: "Meilleur résultat : {s} coups", cmp: "Par rapport aux autres", cmpP: "En moyenne, mieux que {p} % des joueurs du jour", wait: "Le graphique apparaît après quelques défis du jour terminés.", lock: "Les graphiques détaillés sont dans Pastelo Plus", rCp: "6 couleurs choisies par toi, dans tous les jeux", ex: "Et aussi les archives de tous les défis passés, des statistiques détaillées et un indice de plus dans Mots, Nuances, Somme 10, Puzzle et Trio. Ta série de jours est protégée une fois par semaine et, dans Blocs, tu peux annuler un coup par partie. Tu peux aussi créer ton propre thème.", rP: "Série protégée", rPp: "un jour manqué, et ta série continue (une fois tous les 7 jours)", rU: "Annuler un coup", rUp: "une fois par partie dans Blocs : Classique et Aventure", shT: "Tu as manqué un jour, mais ta série de {n} jours est sauvée !", shD: "Jour protégé", unT: "Coup annulé.", rA: "Archives des défis", rAp: "joue n'importe quel jour passé, dans tous les jeux", rS: "Statistiques détaillées", rSp: "ta progression, ton meilleur jour, la comparaison avec les autres", rH: "+1 indice", rHp: "à chaque partie de Mots et de Nuances" },
    de: { arc: "Archiv", arcT: "Aufgabenarchiv", arcP: "Spiele die Aufgabe eines beliebigen vergangenen Tages. Deine Serie und die heutige Rangliste ändern sich nicht.", free: "Gestern ist für alle frei. Die anderen Tage gibt es mit Pastelo Plus.", get: "Pastelo Plus ansehen", close: "Schließen", prev: "Voriger Monat", next: "Nächster Monat", locked: "Diesen Tag gibt es mit Pastelo Plus", wd: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"], st: "Statistik", stT: "Deine Statistik", bRec: "Rekord in Blöcke", games: "Spiele", words: "Erratene Wörter", streak: "Längste Serie", duels: "Gewonnene Duelle", lines: "Gelöschte Reihen", act: "Gespielte Tage", actP: "Dunkler = mehr Aufgaben an dem Tag geschafft.", dist: "Wörter: Anzahl der Versuche", avg: "Im Schnitt {a} Versuche", prog: "Blöcke: Tagesaufgabe", progP: "Bester Tag: {d} mit {s} Punkten", nu: "Farbtöne: Züge pro Tag", nuP: "Bestes Ergebnis: {s} Züge", cmp: "Im Vergleich zu anderen", cmpP: "Im Schnitt besser als {p} % der Spieler des Tages", wait: "Das Diagramm erscheint, sobald du ein paar Tagesaufgaben geschafft hast.", lock: "Ausführliche Diagramme gibt es mit Pastelo Plus", rCp: "6 Farben deiner Wahl, in allen Spielen", ex: "Dazu das Archiv aller vergangenen Aufgaben, eine ausführliche Statistik und ein zusätzlicher Tipp in Wörter, Farbtöne, Summe 10, Puzzle und Trio. Deine Tagesserie ist einmal pro Woche geschützt, und in Blöcke kannst du pro Partie einen Zug zurücknehmen. Du kannst auch dein eigenes Farbthema erstellen.", rP: "Geschützte Serie", rPp: "einen Tag verpasst? Die Serie bleibt (einmal alle 7 Tage)", rU: "Zug zurücknehmen", rUp: "einmal pro Partie in Blöcke: Klassisch und Abenteuer", shT: "Du hast einen Tag verpasst, aber deine Serie von {n} Tagen ist gerettet!", shD: "Geschützter Tag", unT: "Zug zurückgenommen.", rA: "Aufgabenarchiv", rAp: "jeden vergangenen Tag spielen, in allen Spielen", rS: "Ausführliche Statistik", rSp: "dein Fortschritt, dein bester Tag, der Vergleich mit anderen", rH: "+1 Tipp", rHp: "in jedem Spiel von Wörter und Farbtöne" },
    it: { arc: "Archivio", arcT: "Archivio delle sfide", arcP: "Gioca la sfida di qualsiasi giorno passato. Non cambia la tua serie né la classifica di oggi.", free: "Ieri è gratis per tutti. Gli altri giorni sono in Pastelo Plus.", get: "Scopri Pastelo Plus", close: "Chiudi", prev: "Mese precedente", next: "Mese successivo", locked: "Questo giorno è in Pastelo Plus", wd: ["L", "M", "M", "G", "V", "S", "D"], st: "Statistiche", stT: "Le tue statistiche", bRec: "Record a Blocchi", games: "Partite", words: "Parole indovinate", streak: "Serie più lunga", duels: "Duelli vinti", lines: "Linee eliminate", act: "Giorni giocati", actP: "Più scuro = più sfide finite quel giorno.", dist: "Parole: numero di tentativi", avg: "In media {a} tentativi", prog: "Blocchi: sfida del giorno", progP: "Giorno migliore: {d}, con {s} punti", nu: "Sfumature: mosse al giorno", nuP: "Miglior risultato: {s} mosse", cmp: "Rispetto agli altri", cmpP: "In media, meglio del {p}% dei giocatori del giorno", wait: "Il grafico appare dopo qualche sfida del giorno completata.", lock: "I grafici dettagliati sono in Pastelo Plus", rCp: "6 colori scelti da te, in tutti i giochi", ex: "In più l'archivio di tutte le sfide passate, statistiche dettagliate e un indizio in più in Parole, Sfumature, Somma 10, Puzzle e Trio. La tua serie di giorni è protetta una volta a settimana e in Blocchi puoi annullare una mossa per partita. Puoi anche creare il tuo tema di colori.", rP: "Serie protetta", rPp: "se salti un giorno, la serie resta (una volta ogni 7 giorni)", rU: "Annulla mossa", rUp: "una volta per partita in Blocchi: Classico e Avventura", shT: "Hai saltato un giorno, ma la tua serie di {n} giorni è salva!", shD: "Giorno protetto", unT: "Mossa annullata.", rA: "Archivio delle sfide", rAp: "gioca qualsiasi giorno passato, in tutti i giochi", rS: "Statistiche dettagliate", rSp: "i tuoi progressi, il giorno migliore, il confronto con gli altri", rH: "+1 indizio", rHp: "in ogni partita di Parole e Sfumature" }
  };
  var CX = {"ro": {"t": "Calendarul provocărilor", "p": "Alege o zi, apoi jocul.", "play": "Joacă", "ok": "Gata", "td": "Azi", "n": "Din zilele trecute poți juca Blocuri, Cuvinte, Nuanțe și Suma 10."}, "en": {"t": "Challenge calendar", "p": "Pick a day, then a game.", "play": "Play", "ok": "Done", "td": "Today", "n": "From past days you can play Blocks, Words, Shades and Sum 10."}, "ru": {"t": "Календарь заданий", "p": "Выберите день, потом игру.", "play": "Играть", "ok": "Готово", "td": "Сегодня", "n": "За прошлые дни можно сыграть в Блоки, Слова, Оттенки и Сумму 10."}, "es": {"t": "Calendario de retos", "p": "Elige un día y luego el juego.", "play": "Jugar", "ok": "Hecho", "td": "Hoy", "n": "De los días pasados puedes jugar a Bloques, Palabras, Matices y Suma 10."}, "pt": {"t": "Calendário de desafios", "p": "Escolha um dia e depois o jogo.", "play": "Jogar", "ok": "Feito", "td": "Hoje", "n": "Dos dias passados você pode jogar Blocos, Palavras, Matizes e Soma 10."}, "fr": {"t": "Calendrier des défis", "p": "Choisis un jour, puis un jeu.", "play": "Jouer", "ok": "Fait", "td": "Aujourd'hui", "n": "Pour les jours passés, tu peux jouer à Blocs, Mots, Nuances et Somme 10."}, "de": {"t": "Kalender der Tagesaufgaben", "p": "Wähle einen Tag, dann ein Spiel.", "play": "Spielen", "ok": "Fertig", "td": "Heute", "n": "Von vergangenen Tagen kannst du Blöcke, Wörter, Farbtöne und Summe 10 spielen."}, "it": {"t": "Calendario delle sfide", "p": "Scegli un giorno, poi un gioco.", "play": "Gioca", "ok": "Fatto", "td": "Oggi", "n": "Dei giorni passati puoi giocare a Blocchi, Parole, Sfumature e Somma 10."}};
  function cx() { return CX[(window.PL && PL.code) || "ro"] || CX.en; }
  var START = "2026-12-01", LANGS = ["ro", "en", "ru", "es", "pt", "fr", "de", "it"];
  function T() { return TX[(window.PL && PL.code) || "ro"] || TX.en; }
  function loc() { return (window.PL && PL.loc) || "ro-RO"; }
  function get(k, d) { try { var v = localStorage.getItem("pst_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem("pst_" + k, JSON.stringify(v)); } catch (e) {} }
  function plus() { return get("plus", false) === true || get("free", false) === true; }
  function key(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function today(off) { var d = new Date(); d.setDate(d.getDate() - (off || 0)); return key(d); }
  function f(s, o) { return s.replace(/\{(\w)\}/g, function (_, k) { return o[k]; }); }
  function nf(x) { return Number(x).toLocaleString(loc()); }
  function short(k) { return new Date(k + "T12:00").toLocaleDateString(loc(), { day: "numeric", month: "short" }); }
  function put(store, t, day, v) {
    var o = get(store, {}); if (!o || typeof o !== "object" || Array.isArray(o)) o = {}; var e = o[day] || (o[day] = {});
    if (t === "w") { e.w = e.w || {}; Object.keys(v).forEach(function (k) { if (!(k in e.w)) e.w[k] = v[k]; }); }
    else if (t === "b") e.b = Math.max(e.b || 0, v);
    else if (t === "n") { if (!e.n || v[0] < e.n[0]) e.n = v; }
    else if (t === "s" || t === "d" || t === "t") { if (typeof e[t] !== "number" || v > e[t]) e[t] = v; }
    else e[t] = v;   // pb / pn / pw: procentul față de ceilalți
    var ks = Object.keys(o).sort(); while (ks.length > 400) delete o[ks.shift()];
    set(store, o);
  }

  /* Seria protejată (Plus): dacă a fost ratată exact ziua de ieri, seria continuă. O dată la 7 zile, pentru toate jocurile la un loc.
     Rulează înaintea jocurilor, care citesc apoi pst_day / pst_wday cu ziua de ieri „acoperită”. pst_shield = { d: ultima zi protejată, l: [zilele protejate], n: seria, s: anunțat } */
  function shield() {
    if (!plus()) return;
    var miss = today(1), before = today(2), now = today(0), S = get("shield", null) || {}, act = 0, lost = 0, G = [["day", null], ["wday", null]];
    G.forEach(function (g) {
      var o = g[1] = get(g[0], null); if (!o || typeof o !== "object" || !o.last) return;
      if (o.last === now || o.last === miss) act = Math.max(act, o.streak || 0); else if (o.last === before) lost = Math.max(lost, o.streak || 0);
    });
    // seria de pe pagina principală e cea mai mare dintre jocuri: folosim protecția doar dacă tocmai aceea s-ar pierde
    if (lost < 2 || lost <= act) return;
    if (S.d && S.d !== miss && (new Date(miss + "T12:00") - new Date(S.d + "T12:00")) / 864e5 < 6.5) return;
    G.forEach(function (g) { var o = g[1]; if (o && o.last === before && (o.streak || 0) > 1) { o.last = miss; set(g[0], o); } });
    var L = (S.l || []).filter(function (k) { return k !== miss; }); L.push(miss);
    set("shield", { d: miss, l: L.slice(-12), n: lost, s: 0 });
  }
  try { shield(); } catch (e) {}
  addEventListener("load", function () {
    var S = get("shield", null); if (!S || S.s || S.d !== today(1)) return;
    setTimeout(function () {
      var e = document.getElementById("toast"); if (!e) return;
      S = get("shield", S); S.s = 1; set("shield", S);
      e.textContent = f(T().shT, { n: S.n }); e.classList.add("on"); setTimeout(function () { e.classList.remove("on"); }, 4500);
    }, 1200);
  });

  var css = document.createElement("style");
  css.textContent =
    ".plM{position:fixed;inset:0;z-index:940;background:rgba(40,30,55,.42);display:flex;align-items:center;justify-content:center;padding:14px;animation:plIn .2s}@keyframes plIn{from{opacity:0}}" +
    ".plC{width:min(95vw,410px);max-height:min(92dvh,720px);overflow:auto;background:var(--card,#fff);color:var(--ink);border-radius:26px;padding:20px 16px 16px;box-shadow:0 20px 60px rgba(40,30,60,.3);text-align:center}" +
    ".plC h3{margin:0 0 4px;font-size:21px;font-weight:900}.plC p{margin:0 0 10px;color:var(--mut);font-weight:700;font-size:13.5px;line-height:1.35}" +
    ".plMh{display:flex;align-items:center;gap:8px;margin:6px 0 8px}.plMh b{flex:1;font-size:16px;font-weight:900}.plMh b::first-letter{text-transform:uppercase}.plMh button{width:38px;height:38px;border:0;border-radius:13px;background:var(--cell);color:var(--ink);display:grid;place-items:center}.plMh button:disabled{opacity:.3}" +
    ".plG{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;margin-bottom:12px}.plG small{font-size:11px;font-weight:800;color:var(--mut);padding:2px 0}" +
    ".plG button{position:relative;aspect-ratio:1;border:0;border-radius:12px;background:var(--p2,#c3d9ff);color:#3d3550;font:inherit;font-weight:900;font-size:14.5px;padding:0}.plG button:active{transform:scale(.94)}.plG button.ok{background:var(--p1,#9de5c8)}.plG button.lk{background:var(--cell);color:var(--mut)}.plG button.no{background:none;color:var(--mut);opacity:.45;box-shadow:inset 0 0 0 1.5px var(--cell)}" +
    ".plG button svg{position:absolute;right:-3px;top:-3px;width:16px;height:16px}.plG button.lk svg{width:15px;height:15px;color:var(--mut)}" +
    ".plG2 button{background:var(--cell);color:var(--ink);aspect-ratio:auto;height:42px;display:grid;place-content:center;justify-items:center;line-height:1.05}.plG2 button u{display:block;text-decoration:none;font-size:9.5px;font-weight:900;opacity:.75}.plG2 button.some{background:#ffe9b0;color:#5d4a1e}.plG2 button.full{background:linear-gradient(160deg,#ffc4dd,#c9b1f2);color:#4a3470}.plG2 button.now{box-shadow:inset 0 0 0 2px var(--p4)}.plG2 button.sel{box-shadow:0 0 0 2.5px var(--card),0 0 0 5px var(--p4)}" +
    ".plDy{background:var(--bg);border-radius:18px;padding:12px 10px 10px;text-align:left}.plDy>b{display:block;margin:0 4px 8px;font-size:15.5px;font-weight:900}.plDy>b::first-letter{text-transform:uppercase}.plDy>div{display:grid;gap:6px}.plDy p{margin:4px 4px 0;font-size:12.5px}.plGm{display:flex;align-items:center;gap:11px;width:100%;padding:5px 10px 5px 6px;border:0;border-radius:14px;background:var(--card);color:var(--ink);font:inherit;text-align:left;cursor:pointer}.plGm:active{transform:scale(.985)}.plGm b{flex:1;min-width:0;font-size:15px;font-weight:900}.plGm>span:last-child{display:flex;align-items:center;gap:4px;font-size:13px;font-weight:900;padding:6px 12px;border-radius:99px}.plGm .go{background:var(--p1,#9de5c8);color:#3d3550}.plGm .dn{color:var(--mut)}.plGm .dn svg{width:17px;height:17px}.plGm .ic{flex:none;position:relative;width:36px;height:36px}.plGm .ic>*{position:absolute;left:-14px;top:-14px;width:64px!important;height:64px!important;padding:9px!important;background:none!important;box-shadow:none!important;transform:scale(.58)}.plGm .ic *{animation:none!important}.plGm .words i:not([style*=background]){background:var(--cell)}" +
    ".plB{display:block;width:100%;margin-top:9px;padding:13px;border:0;border-radius:18px;background:var(--cell);color:var(--ink);font:inherit;font-weight:900;font-size:15.5px}.plB.go{background:linear-gradient(90deg,#ffcf6b,#ff9db8);color:#3d3550}" +
    ".plS{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin:10px 0 12px}.plS div{background:var(--bg);border-radius:15px;padding:9px 4px}.plS small{display:block;font-size:11px;font-weight:800;color:var(--mut);line-height:1.2;min-height:26px;display:grid;place-items:center}.plS b{font-size:18px;font-weight:900}" +
    ".plK{background:var(--bg);border-radius:18px;padding:12px 12px 10px;margin-top:9px;text-align:left}.plK h4{margin:0 0 8px;font-size:14.5px;font-weight:900}.plK p{margin:7px 0 0;font-size:12.5px}" +
    ".plH{display:grid;grid-auto-flow:column;grid-template-rows:repeat(7,1fr);gap:3px;justify-content:center}.plH i{width:min(20px,4.6vw);height:min(20px,4.6vw);border-radius:5px;background:var(--cell)}" +
    ".plD div{display:flex;align-items:center;gap:7px;font-size:12px;font-weight:900;margin-top:4px}.plD span{width:12px;color:var(--mut)}.plD i{height:17px;min-width:6px;border-radius:6px;background:var(--p4,#a6a1e8)}" +
    ".plV{display:flex;align-items:flex-end;gap:3px;height:92px}.plV i{flex:1;min-width:3px;border-radius:5px 5px 2px 2px;background:var(--p0,#7ec8e3)}.plV i.mx{background:#ffc94d}" +
    ".plP{height:12px;border-radius:9px;background:var(--cell);overflow:hidden}.plP i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,var(--p0,#7ec8e3),var(--p1,#9de5c8))}" +
    ".plL{position:relative}.plL>.plKs{filter:blur(5px);opacity:.55;pointer-events:none;user-select:none;max-height:330px;overflow:hidden}.plL>.plO{position:absolute;inset:0;display:grid;place-content:center;gap:10px;padding:16px;text-align:center;font-weight:900}" +
    ".plPill{display:flex;align-items:center;justify-content:center;gap:7px;margin:8px auto 0;padding:8px 16px;border:0;border-radius:99px;background:var(--bg);color:var(--ink);font:inherit;font-weight:800;font-size:14px}.plPill svg{width:18px;height:18px}.plRow{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px}.plRow>*{margin:0!important;padding:8px 13px!important}";
  document.head.appendChild(css);
  var CAL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14.5" rx="4" fill="#c3d9ff" fill-opacity=".6"/><path d="M8 3.5v4M16 3.5v4M4 10.5h16"/><path d="M9 15l2.200 2.100L15.400 13"/></svg>'.replace("2.200 2.100L15.400", "2.2 2.1L15.4");
  var OK = '<svg viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="10" fill="#fff"/><circle cx="11" cy="11" r="8.4" fill="#56c596"/><path d="M7 11.3l2.8 2.7 5.4-5.6" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var LK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="var(--card,#fff)"/><path d="M8.500 11V9a3.500 3.500 0 0 1 7 0v2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="6.500" y="11" width="11" height="8" rx="2.500" fill="currentColor"/></svg>'.replace(/\.500/g, ".5");
  var CH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="4" y="12" width="4" height="8" rx="1.5" fill="#9de5c8"/><rect x="10" y="7" width="4" height="13" rx="1.5" fill="#c3d9ff"/><rect x="16" y="4" width="4" height="16" rx="1.5" fill="#ffc9d8"/></svg>';
  function arrow(d) { return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (d < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7") + '"/></svg>'; }

  function modal(label) {
    var m = document.createElement("div"); m.className = "plM"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-label", label);
    m.innerHTML = '<div class="plC"></div>'; var dn = false;
    var under = [].filter.call(document.querySelectorAll(".mod.on"), function (e) { return e.style.visibility !== "hidden"; }); under.forEach(function (e) { e.style.visibility = "hidden"; });   // o singură fereastră pe ecran
    m.close = function () { window.PFIN ? PFIN.out(m) : m.remove(); under.forEach(function (e) { e.style.visibility = ""; }); removeEventListener("keydown", esc); }; function esc(e) { if (e.key === "Escape") m.close(); }
    m.addEventListener("pointerdown", function (e) { dn = e.target === m; }); m.addEventListener("click", function (e) { if (e.target === m && dn) m.close(); });
    addEventListener("keydown", esc); document.body.appendChild(m); return m;
  }
  function goPlus(m) {
    if (m) m.close(); var b = document.getElementById("bAds");
    if (window.PFRIENDS_GAME === "blocuri" && b) b.click(); else if (window.PSHOP && PSHOP.openPlus) PSHOP.openPlus();
  }

  // ---------- arhiva ----------
  // o.g: "b" | "n" | "w" | "s"; o.play(zi)
  var auto = (location.search.match(/[?&]arh=(\d{4}-\d\d-\d\d)(?:&|$)/) || [])[1], autoFn = null;   // venit din calendarul de pe pagina principală: ?arh=<zi> pornește direct ziua aceea
  if (auto) { try { history.replaceState(history.state, "", location.pathname + location.search.replace(/([?&])arh=[^&]*(&|$)/, function (a, b, c) { return c ? b : ""; }) + location.hash); } catch (e) {} addEventListener("load", function () { setTimeout(function () { if (autoFn) autoFn(); auto = null; }, 150); }); }
  function open(k) { return k >= START && k <= today(1) && (plus() || k === today(1)); }
  function played(g, k) {
    var a = (get("arc", {}) || {})[k], b = (get("dlog", {}) || {})[k]; if (g !== "w") return !!((a && a[g]) || (b && b[g]));
    var L = (window.PL && PL.code) || "ro", q = Object.assign({}, a && a.w, b && b.w); return [5, 6, 7].every(function (n) { return (L + n) in q; });
  }
  function archive(o) {
    if (auto) { var ak = auto; auto = null; if (open(ak)) { o.play(ak); return; } }
    var t = T(), m = modal(t.arcT), c = m.firstChild, last = today(1), P = plus(), cur = new Date(last + "T12:00"); cur.setDate(1);
    var sl = window.PSEL && PSEL.get("arc_" + o.g); if (sl && sl.d === last) cur = new Date(sl.m + "-01T12:00");   // luna la care rămăsese
    function go(d) { cur = d; if (window.PSEL) PSEL.set("arc_" + o.g, { d: last, m: key(d).slice(0, 7) }); draw(); }
    function done(k) { return played(o.g, k); }
    function draw() {
      var y = cur.getFullYear(), mo = cur.getMonth(), n = new Date(y, mo + 1, 0).getDate(), off = (new Date(y, mo, 1).getDay() + 6) % 7;
      c.innerHTML = '<h3></h3><p></p><div class="plMh"><button></button><b></b><button></button></div><div class="plG"></div><p class="fr"></p>';
      c.querySelector("h3").textContent = t.arcT; c.querySelector("p").textContent = t.arcP;
      var b = c.querySelectorAll(".plMh button"); b[0].innerHTML = arrow(-1); b[1].innerHTML = arrow(1); b[0].setAttribute("aria-label", t.prev); b[1].setAttribute("aria-label", t.next);
      b[0].disabled = key(new Date(y, mo, 1)) <= START; b[1].disabled = key(new Date(y, mo + 1, 1)) > last;
      b[0].onclick = function () { go(new Date(y, mo - 1, 1)); }; b[1].onclick = function () { go(new Date(y, mo + 1, 1)); };
      c.querySelector(".plMh b").textContent = cur.toLocaleDateString(loc(), { month: "long", year: "numeric" });
      var g = c.querySelector(".plG"); t.wd.forEach(function (w) { var s = document.createElement("small"); s.textContent = w; g.appendChild(s); });
      for (var i = 0; i < off; i++) g.appendChild(document.createElement("span"));
      for (i = 1; i <= n; i++) (function (d) {
        var k = key(new Date(y, mo, d)), e = document.createElement("button"); e.type = "button"; e.textContent = d;
        if (k < START || k > last) { e.className = "no"; e.disabled = true; }
        else if (!P && k !== last) { e.className = "lk"; e.insertAdjacentHTML("beforeend", LK); e.setAttribute("aria-label", d + ", " + t.locked); e.onclick = function () { goPlus(m); }; }
        else { if (done(k)) { e.className = "ok"; e.insertAdjacentHTML("beforeend", OK); } e.onclick = function () { m.close(); o.play(k); }; }
        g.appendChild(e);
      })(i);
      var fr = c.querySelector(".fr"); if (P) fr.remove(); else { fr.textContent = t.free; var q = document.createElement("button"); q.type = "button"; q.className = "plB go"; q.textContent = t.get; q.onclick = function () { goPlus(m); }; c.appendChild(q); }
      var x = document.createElement("button"); x.type = "button"; x.className = "plB"; x.textContent = t.close; x.onclick = m.close; c.appendChild(x);
    }
    draw();
  }

  // ---------- calendarul de pe pagina principală: ziua, apoi jocul ----------
  // o.games = [{ g, name, icon: fn() → element, href, arc, done }]; done = provocarea de azi e gata; o.count(zi) → [câte, din câte]
  function calendar(o) {
    var t = T(), x = cx(), m = modal(x.t), c = m.firstChild, now = today(0), last = today(1), sel = now, cur = new Date(now + "T12:00"); cur.setDate(1);
    function draw() {
      var y = cur.getFullYear(), mo = cur.getMonth(), n = new Date(y, mo + 1, 0).getDate(), off = (new Date(y, mo, 1).getDay() + 6) % 7, ok = sel === now || open(sel);
      c.innerHTML = '<h3></h3><p></p><div class="plMh"><button></button><b></b><button></button></div><div class="plG plG2"></div><div class="plDy"><b></b><div></div></div><button type="button" class="plB"></button>';
      c.querySelector("h3").textContent = x.t; c.querySelector("p").textContent = x.p; var b = c.querySelectorAll(".plMh button"); b[0].innerHTML = arrow(-1); b[1].innerHTML = arrow(1); b[0].setAttribute("aria-label", t.prev); b[1].setAttribute("aria-label", t.next);
      b[0].disabled = key(new Date(y, mo, 1)) <= START; b[1].disabled = key(new Date(y, mo + 1, 1)) > now; b[0].onclick = function () { cur = new Date(y, mo - 1, 1); draw(); }; b[1].onclick = function () { cur = new Date(y, mo + 1, 1); draw(); };
      c.querySelector(".plMh b").textContent = cur.toLocaleDateString(loc(), { month: "long", year: "numeric" });
      var g = c.querySelector(".plG"), i; t.wd.forEach(function (w) { var s = document.createElement("small"); s.textContent = w; g.appendChild(s); }); for (i = 0; i < off; i++) g.appendChild(document.createElement("span"));
      for (i = 1; i <= n; i++) (function (d) {
        var k = key(new Date(y, mo, d)), e = document.createElement("button"), q = o.count(k); e.type = "button"; e.textContent = d;
        if (k < START || k > now) { e.className = "no"; e.disabled = true; } else { e.className = (q[0] >= q[1] ? "full" : q[0] ? "some" : "zero") + (k === now ? " now" : "") + (k === sel ? " sel" : ""); if (q[0]) e.insertAdjacentHTML("beforeend", "<u>" + q[0] + "/" + q[1] + "</u>"); e.onclick = function () { sel = k; draw(); }; if (k === sel) e.setAttribute("aria-current", "date"); }
        g.appendChild(e);
      })(i);
      var D = c.querySelector(".plDy"), box = D.lastChild; D.firstChild.textContent = sel === now ? x.td : new Date(sel + "T12:00").toLocaleDateString(loc(), { weekday: "long", day: "numeric", month: "long" });
      if (ok) {
        o.games.forEach(function (q) {
          if (sel !== now && !q.arc) return; var e = document.createElement("button"), dn = sel === now ? q.done : played(q.g, sel); e.type = "button"; e.className = "plGm"; e.innerHTML = '<span class="ic" aria-hidden="true"></span><b></b><span></span>'; e.firstChild.appendChild(q.icon()); e.children[1].textContent = q.name;
          if (dn) { e.lastChild.innerHTML = OK; e.lastChild.appendChild(document.createTextNode(" " + x.ok)); } else e.lastChild.textContent = x.play; e.lastChild.className = dn ? "dn" : "go"; e.onclick = function () { location.href = q.href + (sel === now ? "?m=day" : "?arh=" + sel); }; box.appendChild(e);
        });
        if (sel !== now) box.insertAdjacentHTML("beforeend", "<p></p>"), box.lastChild.textContent = x.n;
      } else { box.innerHTML = '<p></p><button type="button" class="plB go"></button>'; box.firstChild.textContent = t.free; box.lastChild.textContent = t.get; box.lastChild.onclick = function () { goPlus(m); }; }
      var z = c.lastChild; z.textContent = t.close; z.onclick = m.close;
    }
    draw();
  }

  // ---------- statisticile ----------
  function sum() {
    var o = { won: 0, played: 0, dist: [0, 0, 0, 0, 0, 0] };
    LANGS.forEach(function (l) { [5, 6, 7].forEach(function (n) { var s = get("w_stats_" + l + n, null); if (!s) return; o.won += s.won || 0; o.played += s.played || 0; (s.dist || []).forEach(function (v, i) { o.dist[i] += v || 0; }); }); });
    return o;
  }
  function bars(vals, best) { var mx = Math.max.apply(null, vals.concat(1)); return '<div class="plV">' + vals.map(function (v) { return '<i class="' + (v === best ? "mx" : "") + '" style="height:' + Math.max(5, Math.round(100 * v / mx)) + '%"></i>'; }).join("") + "</div>"; }
  function charts(real) {
    var t = T(), D = real ? get("dlog", {}) || {} : null, h = "", ks, W = real ? sum() : { won: 48, dist: [1, 5, 14, 17, 8, 3] };
    function card(ti, body, p) { return '<div class="plK"><h4>' + ti + "</h4>" + body + (p ? "<p>" + p + "</p>" : "") + "</div>"; }
    // calendarul ultimelor 12 săptămâni
    var dn = real ? get("dayN", {}) || {} : {}, hist = real ? get("hist", []) || [] : [], end = new Date(), wd = (end.getDay() + 6) % 7, cells = "";
    for (var i = 11 * 7 + wd; i >= 0; i--) { var k = today(i), v = real ? Math.max(dn[k] || 0, hist.indexOf(k) >= 0 ? 1 : 0) : (i * 7 % 6); cells += '<i style="' + (v ? "background:var(--p4,#a6a1e8);opacity:" + (0.28 + 0.12 * Math.min(6, v)).toFixed(2) : "") + '"></i>'; }
    h += card(t.act, '<div class="plH">' + cells + "</div>", t.actP);
    var tot = W.dist.reduce(function (a, b) { return a + b; }, 0), mx = Math.max.apply(null, W.dist.concat(1)), av = tot ? W.dist.reduce(function (a, b, j) { return a + b * (j + 1); }, 0) / tot : 0;
    h += card(t.dist, tot ? '<div class="plD">' + W.dist.map(function (v, j) { return "<div><span>" + (j + 1) + '</span><i style="width:' + Math.round(78 * v / mx) + '%"></i>' + (v || "") + "</div>"; }).join("") + "</div>" : "", tot ? f(t.avg, { a: av.toLocaleString(loc(), { maximumFractionDigits: 1 }) }) : t.wait);
    if (real) ks = Object.keys(D).filter(function (k) { return D[k].b; }).sort().slice(-30); else ks = [];
    var B = real ? ks.map(function (k) { return D[k].b; }) : [30, 44, 38, 60, 52, 75, 66, 90, 70, 84], bm = Math.max.apply(null, B.concat(0));
    h += card(t.prog, B.length > 1 ? bars(B, bm) : "", B.length ? (real ? f(t.progP, { d: short(ks[B.indexOf(bm)]), s: nf(bm) }) : "") : t.wait);
    var kn = real ? Object.keys(D).filter(function (k) { return D[k].n; }).sort().slice(-30) : [], Nn = real ? kn.map(function (k) { return D[k].n[0]; }) : [30, 28, 25, 27, 22, 24, 20], nm = Math.min.apply(null, Nn.concat(1e9));
    h += card(t.nu, Nn.length > 1 ? bars(Nn, nm) : "", Nn.length ? f(t.nuP, { s: nf(nm) }) : t.wait);
    var pc = []; if (real) Object.keys(D).forEach(function (k) { ["pb", "pn", "pw", "ps"].forEach(function (q) { if (typeof D[k][q] === "number") pc.push(D[k][q]); }); }); else pc = [72];
    var pa = pc.length ? Math.round(pc.reduce(function (a, b) { return a + b; }, 0) / pc.length) : 0;
    h += card(t.cmp, pc.length ? '<div class="plP"><i style="width:' + pa + '%"></i></div>' : "", pc.length ? f(t.cmpP, { p: pa }) : t.wait);
    return h;
  }
  function stats() {
    var t = T(), m = modal(t.stT), c = m.firstChild, P = plus(), W = sum(), lv = get("live", {}) || {};
    var tiles = [[t.bRec, nf(get("best", 0) || 0)], [t.games, nf((get("games", 0) || 0) + W.played + (get("nu_games", 0) || 0) + (get("s10_games", 0) || 0) + (get("pz_games", 0) || 0) + (get("pc_games", 0) || 0) + (get("tr_games", 0) || 0) + (get("sd_games", 0) || 0) + (get("sc_games", 0) || 0) + (get("pk_games", 0) || 0))], [t.words, nf(W.won)], [t.streak, nf(get("maxStreak", 0) || 0)], [t.duels, nf(lv.w || 0)], [t.lines, nf(get("life", 0) || 0)]];
    c.innerHTML = "<h3></h3><div class=plS>" + tiles.map(function (x) { return "<div><small>" + x[0] + "</small><b>" + x[1] + "</b></div>"; }).join("") + "</div>" + (P ? charts(true) : '<div class="plL"><div class="plKs" aria-hidden="true">' + charts(false) + '</div><div class="plO"><span></span><button type="button" class="plB go"></button></div></div>') + '<button type="button" class="plB cl"></button>';
    c.querySelector("h3").textContent = t.stT; c.querySelector(".cl").textContent = t.close; c.querySelector(".cl").onclick = m.close;
    if (!P) { c.querySelector(".plO span").textContent = t.lock; var g = c.querySelector(".plO .go"); g.textContent = t.get; g.onclick = function () { goPlus(m); }; }
  }
  // butonul „Arhivă”, lângă „Clasamentul zilei”
  function pill(near, fn) {
    if (!near) return; var b = document.createElement("button"); b.type = "button"; b.className = "plPill"; b.innerHTML = CAL + "<span></span>"; b.lastChild.textContent = T().arc; b.onclick = fn; autoFn = fn;
    var r = document.createElement("div"); r.className = "plRow"; near.parentNode.insertBefore(r, near); r.appendChild(near); r.appendChild(b); return b;
  }
  window.PLX = { plus: plus, archive: archive, calendar: calendar, stats: stats, pill: pill, text: T, short: short, cal: CAL, chart: CH, log: function (t, d, v) { put("dlog", t, d, v); }, arc: function (t, d, v) { put("arc", t, d, v); } };
})();
