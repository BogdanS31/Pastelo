/* Pastelo – Duel 1v1 comun (Blocuri, Nuanțe, Parking), prin Supabase Realtime (fără tabele: doar mesaje între cei doi).
   Fiecare joc își pune înainte window.__liveGame (adaptorul): numele, canalele, cum pornește partida, starea, mini-tabla, botul.
   - „Caută adversar”: camera comună a jocului; primii doi care așteaptă sunt puși împreună. Dacă nu e nimeni în 25 s: Botul Pastelo.
   - „Creează cameră”: cod de 4 litere + link; „Intră cu cod”. Reconectare în 45 s; „Renunță” dă victoria pe loc adversarului.
   - Blocuri: 3 minute, câștigă scorul mai mare. Nuanțe (cursă, A.race): câștigă cine rezolvă primul grila; la final de timp, cine are mai multe pătrățele la locul lor.
   - Scorurile nu sunt verificate pe server; e un joc între prieteni. Regula Pastelo: fără emoji. */
(function () {
  var SB_URL = "https://mauemhmteazflyitiwzg.supabase.co", SB_KEY = "sb_publishable_KUwR9UJUxF6gGnphZAk5vA_hm0ABMyX";
  var DUR = 180, LOBBY_WAIT = 25, GRACE = 45, RS = "pastelo_live_rs", A = null;
  function get(k, d) { try { var v = localStorage.getItem("pst_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  var TX = {
    ro: { wT: "Ai terminat primul!", wP: "Acum vezi cum joacă {n}.", wB: "Vezi rezultatul", lateT: "{n} a terminat primul. Poți termina și tu.", lateB: "Rezultat", selfT: "Ești deja aici de pe alt dispozitiv", selfP: "Duelul se joacă între doi jucători diferiți. Trimite codul sau linkul unui prieten.", btn: "Duel 1v1", sub: "joacă în direct cu cineva", t: "Duel 1v1", p: "3 minute, în același timp, cu aceleași reguli și aceleași prime piese. Vezi tabla adversarului în direct. Câștigă scorul mai mare.", find: "Caută adversar", make: "Creează cameră", join: "Intră cu cod", close: "Închide", cancel: "Anulează", searching: "Căutăm un adversar…", searchP: "Dacă nu apare nimeni, poți juca imediat cu Botul Pastelo.", waitS: "Mai aștepți cel mult {s} s", none: "Nu e nimeni acum", noneP: "Poți juca cu Botul Pastelo sau mai aștepți puțin.", bot: "Joacă cu Botul Pastelo", wait: "Mai aștept", roomT: "Camera ta", roomP: "Trimite codul sau linkul unui prieten. Duelul începe când intră.", sendLink: "Trimite linkul", waitFr: "Așteptăm prietenul…", codeT: "Intră cu cod", codeP: "Scrie codul de 4 litere primit de la prieten.", enter: "Intră", badCode: "Cod greșit.", full: "Camera e plină.", vs: "{a} vs {b}", ready: "Pregătește-te!", go: "Start!", you: "tu", left: "{n} a ieșit din duel.", doneMe: "Ai terminat cu {s}", doneMeP: "Așteptăm ca {n} să termine…", win: "Ai câștigat!", lose: "Ai pierdut", draw: "Egalitate!", rematch: "Revanșă", rematchW: "Așteptăm răspunsul…", rematchQ: "{n} vrea revanșa!", home: "Acasă", time: "Timpul a expirat", shTxt: "Hai la un duel live pe Pastelo Blocuri! Codul camerei: {c}", offline: "Nu ne putem conecta acum. Verifică internetul.", botName: "Botul Pastelo", player: "Jucător", forfeit: "Adversarul a ieșit. Victorie!", seek1: "1 jucător caută adversar acum", seekN: "{n} jucători caută adversar acum", on1: "1 jucător online acum", onN: "{n} jucători online acum", away: "{n} s-a deconectat · {s}", back: "{n} s-a întors în duel", resT: "Ai un duel în desfășurare", resP: "Cu {n}. Duelul mai durează {s}. Poți reveni oricând până atunci.", resB: "Revino în duel", giveUp: "Renunță la duel", newFig: "Figurină nouă deblocată: {f}!", newFigP: "Doar jucătorii de Duel 1v1 o pot avea.", ptsGot: "+{n} puncte de duel · ai {t}", myPts: "Punctele tale de duel: {t}" },
    en: { wT: "You finished first!", wP: "Now watching {n} play.", wB: "See the result", lateT: "{n} finished first. You can still finish too.", lateB: "Result", selfT: "You're already here on another device", selfP: "A duel is between two different players. Send the code or link to a friend.", btn: "1v1 duel", sub: "play live with someone", t: "1v1 duel", p: "3 minutes, at the same time, same rules and same first pieces. See your opponent's board live. Highest score wins.", find: "Find opponent", make: "Create room", join: "Join with code", close: "Close", cancel: "Cancel", searching: "Looking for an opponent…", searchP: "If nobody shows up, you can play the Pastelo Bot right away.", waitS: "At most {s} s left to wait", none: "Nobody's here right now", noneP: "You can play the Pastelo Bot or wait a bit longer.", bot: "Play the Pastelo Bot", wait: "Keep waiting", roomT: "Your room", roomP: "Send the code or link to a friend. The duel starts when they join.", sendLink: "Send the link", waitFr: "Waiting for your friend…", codeT: "Join with code", codeP: "Enter the 4-letter code your friend sent you.", enter: "Join", badCode: "Wrong code.", full: "The room is full.", vs: "{a} vs {b}", ready: "Get ready!", go: "Go!", you: "you", left: "{n} left the duel.", doneMe: "You finished with {s}", doneMeP: "Waiting for {n} to finish…", win: "You won!", lose: "You lost", draw: "It's a draw!", rematch: "Rematch", rematchW: "Waiting for an answer…", rematchQ: "{n} wants a rematch!", home: "Home", time: "Time's up", shTxt: "Join me for a live duel on Pastelo Blocks! Room code: {c}", offline: "Can't connect right now. Check your internet.", botName: "Pastelo Bot", player: "Player", forfeit: "Your opponent left. Victory!", seek1: "1 player is looking for an opponent", seekN: "{n} players are looking for an opponent", on1: "1 player online now", onN: "{n} players online now", away: "{n} disconnected · {s}", back: "{n} is back in the duel", resT: "You have a duel in progress", resP: "Against {n}. The duel has {s} left. You can come back any time until then.", resB: "Back to the duel", giveUp: "Give up the duel", newFig: "New figurine unlocked: {f}!", newFigP: "Only Live duel players can get it.", ptsGot: "+{n} duel points · you have {t}", myPts: "Your duel points: {t}" },
    ru: { wT: "Вы закончили первым!", wP: "Теперь видно, как играет {n}.", wB: "Показать результат", lateT: "{n} – уже финиш. Вы тоже можете закончить.", lateB: "Итог", selfT: "Вы уже здесь с другого устройства", selfP: "В дуэли участвуют два разных игрока. Отправьте код или ссылку другу.", btn: "Дуэль 1v1", sub: "играй вживую с кем-то", t: "Дуэль 1v1", p: "3 минуты, одновременно, по одним правилам и с одинаковыми первыми фигурами. Поле соперника видно вживую. Побеждает больший счёт.", find: "Найти соперника", make: "Создать комнату", join: "Войти по коду", close: "Закрыть", cancel: "Отмена", searching: "Ищем соперника…", searchP: "Если никто не появится, можно сразу сыграть с Ботом Pastelo.", waitS: "Ждать не больше {s} с", none: "Сейчас никого нет", noneP: "Можно сыграть с ботом Pastelo или подождать ещё.", bot: "Играть с ботом Pastelo", wait: "Подождать", roomT: "Ваша комната", roomP: "Отправьте другу код или ссылку. Дуэль начнётся, когда он войдёт.", sendLink: "Отправить ссылку", waitFr: "Ждём друга…", codeT: "Войти по коду", codeP: "Введите код из 4 букв от друга.", enter: "Войти", badCode: "Неверный код.", full: "Комната заполнена.", vs: "{a} против {b}", ready: "Приготовьтесь!", go: "Старт!", you: "вы", left: "{n} вышел из дуэли.", doneMe: "Ваш счёт: {s}", doneMeP: "Ждём, пока {n} закончит…", win: "Победа!", lose: "Поражение", draw: "Ничья!", rematch: "Реванш", rematchW: "Ждём ответа…", rematchQ: "{n} хочет реванш!", home: "Домой", time: "Время вышло", shTxt: "Давай сыграем живую дуэль в Pastelo! Код комнаты: {c}", offline: "Сейчас не удаётся подключиться. Проверьте интернет.", botName: "Бот Pastelo", player: "Игрок", forfeit: "Соперник вышел. Победа!", seek1: "1 игрок ищет соперника", seekN: "Ищут соперника: {n}", on1: "1 игрок онлайн", onN: "Сейчас онлайн: {n}", away: "{n} отключился · {s}", back: "{n} вернулся в дуэль", resT: "У вас идёт дуэль", resP: "С {n}. До конца дуэли {s}. Можно вернуться в любой момент до этого.", resB: "Вернуться в дуэль", giveUp: "Сдаться", newFig: "Новая фигурка: {f}!", newFigP: "Её можно получить только в живой дуэли.", ptsGot: "+{n} очков дуэли · всего {t}", myPts: "Ваши очки дуэли: {t}" },
    es: { wT: "¡Has terminado primero!", wP: "Ahora ves jugar a {n}.", wB: "Ver el resultado", lateT: "{n} ha terminado primero. Tú también puedes acabar.", lateB: "Resultado", selfT: "Ya estás aquí desde otro dispositivo", selfP: "Un duelo es entre dos jugadores distintos. Envía el código o el enlace a un amigo.", btn: "Duelo 1v1", sub: "juega en directo con alguien", t: "Duelo 1v1", p: "3 minutos, a la vez, con las mismas reglas y las mismas primeras piezas. Ves el tablero del rival en directo. Gana la mayor puntuación.", find: "Buscar rival", make: "Crear sala", join: "Entrar con código", close: "Cerrar", cancel: "Cancelar", searching: "Buscando un rival…", searchP: "Si no aparece nadie, puedes jugar enseguida con el Bot de Pastelo.", waitS: "Esperarás como máximo {s} s", none: "No hay nadie ahora", noneP: "Puedes jugar con el Bot de Pastelo o esperar un poco más.", bot: "Jugar con el Bot", wait: "Seguir esperando", roomT: "Tu sala", roomP: "Envía el código o el enlace a un amigo. El duelo empieza cuando entre.", sendLink: "Enviar el enlace", waitFr: "Esperando a tu amigo…", codeT: "Entrar con código", codeP: "Escribe el código de 4 letras que te envió tu amigo.", enter: "Entrar", badCode: "Código incorrecto.", full: "La sala está llena.", vs: "{a} vs {b}", ready: "¡Prepárate!", go: "¡Ya!", you: "tú", left: "{n} salió del duelo.", doneMe: "Terminaste con {s}", doneMeP: "Esperando a que {n} termine…", win: "¡Ganaste!", lose: "Perdiste", draw: "¡Empate!", rematch: "Revancha", rematchW: "Esperando respuesta…", rematchQ: "¡{n} quiere la revancha!", home: "Inicio", time: "Se acabó el tiempo", shTxt: "¡Juguemos un duelo en vivo en Pastelo Bloques! Código: {c}", offline: "No se puede conectar ahora. Revisa internet.", botName: "Bot de Pastelo", player: "Jugador", forfeit: "Tu rival salió. ¡Victoria!", seek1: "1 jugador busca rival ahora", seekN: "{n} jugadores buscan rival ahora", on1: "1 jugador en línea", onN: "{n} jugadores en línea", away: "{n} se desconectó · {s}", back: "{n} volvió al duelo", resT: "Tienes un duelo en curso", resP: "Contra {n}. Al duelo le quedan {s}. Puedes volver cuando quieras hasta entonces.", resB: "Volver al duelo", giveUp: "Abandonar el duelo", newFig: "¡Nueva figurita: {f}!", newFigP: "Solo los jugadores de duelo en vivo pueden tenerla.", ptsGot: "+{n} puntos de duelo · tienes {t}", myPts: "Tus puntos de duelo: {t}" },
    pt: { wT: "Você terminou primeiro!", wP: "Agora você vê {n} jogar.", wB: "Ver o resultado", lateT: "{n} terminou primeiro. Você também pode terminar.", lateB: "Resultado", selfT: "Você já está aqui em outro dispositivo", selfP: "Um duelo é entre dois jogadores diferentes. Envie o código ou o link para um amigo.", btn: "Duelo 1v1", sub: "jogue ao vivo com alguém", t: "Duelo 1v1", p: "3 minutos, ao mesmo tempo, com as mesmas regras e as mesmas primeiras peças. Veja o tabuleiro do rival ao vivo. Vence a maior pontuação.", find: "Procurar rival", make: "Criar sala", join: "Entrar com código", close: "Fechar", cancel: "Cancelar", searching: "Procurando um rival…", searchP: "Se ninguém aparecer, você pode jogar logo com o Bot do Pastelo.", waitS: "Você espera no máximo {s} s", none: "Ninguém agora", noneP: "Você pode jogar com o Bot do Pastelo ou esperar mais um pouco.", bot: "Jogar com o Bot", wait: "Continuar esperando", roomT: "Sua sala", roomP: "Envie o código ou o link a um amigo. O duelo começa quando ele entrar.", sendLink: "Enviar o link", waitFr: "Esperando seu amigo…", codeT: "Entrar com código", codeP: "Digite o código de 4 letras que seu amigo enviou.", enter: "Entrar", badCode: "Código errado.", full: "A sala está cheia.", vs: "{a} vs {b}", ready: "Prepare-se!", go: "Já!", you: "você", left: "{n} saiu do duelo.", doneMe: "Você terminou com {s}", doneMeP: "Esperando {n} terminar…", win: "Você venceu!", lose: "Você perdeu", draw: "Empate!", rematch: "Revanche", rematchW: "Esperando resposta…", rematchQ: "{n} quer revanche!", home: "Início", time: "O tempo acabou", shTxt: "Vamos jogar um duelo ao vivo no Pastelo Blocos! Código: {c}", offline: "Não foi possível conectar. Verifique a internet.", botName: "Bot do Pastelo", player: "Jogador", forfeit: "O rival saiu. Vitória!", seek1: "1 jogador procura rival agora", seekN: "{n} jogadores procuram rival agora", on1: "1 jogador online agora", onN: "{n} jogadores online agora", away: "{n} desconectou · {s}", back: "{n} voltou ao duelo", resT: "Você tem um duelo em andamento", resP: "Contra {n}. O duelo ainda dura {s}. Você pode voltar a qualquer momento até lá.", resB: "Voltar ao duelo", giveUp: "Desistir do duelo", newFig: "Nova figurinha: {f}!", newFigP: "Só quem joga duelo ao vivo pode ter.", ptsGot: "+{n} pontos de duelo · você tem {t}", myPts: "Seus pontos de duelo: {t}" },
    fr: { wT: "Tu as fini en premier !", wP: "Tu regardes maintenant jouer {n}.", wB: "Voir le résultat", lateT: "{n} a fini en premier. Tu peux finir aussi.", lateB: "Résultat", selfT: "Tu es déjà ici sur un autre appareil", selfP: "Un duel se joue entre deux joueurs différents. Envoie le code ou le lien à un ami.", btn: "Duel 1v1", sub: "joue en direct avec quelqu'un", t: "Duel 1v1", p: "3 minutes, en même temps, mêmes règles et mêmes premières pièces. Tu vois la grille de l'adversaire en direct. Le plus gros score gagne.", find: "Chercher un adversaire", make: "Créer un salon", join: "Rejoindre avec un code", close: "Fermer", cancel: "Annuler", searching: "On cherche un adversaire…", searchP: "Si personne n'arrive, tu peux jouer tout de suite avec le Bot Pastelo.", waitS: "Encore {s} s d'attente au maximum", none: "Personne pour l'instant", noneP: "Tu peux jouer contre le Bot Pastelo ou attendre encore un peu.", bot: "Jouer contre le Bot", wait: "Attendre encore", roomT: "Ton salon", roomP: "Envoie le code ou le lien à un ami. Le duel commence quand il arrive.", sendLink: "Envoyer le lien", waitFr: "On attend ton ami…", codeT: "Rejoindre avec un code", codeP: "Écris le code de 4 lettres reçu de ton ami.", enter: "Rejoindre", badCode: "Code incorrect.", full: "Le salon est plein.", vs: "{a} contre {b}", ready: "Prépare-toi !", go: "Partez !", you: "toi", left: "{n} a quitté le duel.", doneMe: "Tu as fini avec {s}", doneMeP: "On attend que {n} finisse…", win: "Tu as gagné !", lose: "Tu as perdu", draw: "Égalité !", rematch: "Revanche", rematchW: "En attente de réponse…", rematchQ: "{n} veut une revanche !", home: "Accueil", time: "Temps écoulé", shTxt: "Viens faire un duel en direct sur Pastelo Blocs ! Code : {c}", offline: "Connexion impossible. Vérifie internet.", botName: "Bot Pastelo", player: "Joueur", forfeit: "L'adversaire est parti. Victoire !", seek1: "1 joueur cherche un adversaire", seekN: "{n} joueurs cherchent un adversaire", on1: "1 joueur en ligne", onN: "{n} joueurs en ligne", away: "{n} s'est déconnecté · {s}", back: "{n} est revenu dans le duel", resT: "Tu as un duel en cours", resP: "Contre {n}. Le duel dure encore {s}. Tu peux revenir quand tu veux d'ici là.", resB: "Revenir au duel", giveUp: "Abandonner le duel", newFig: "Nouvelle figurine : {f} !", newFigP: "Seuls les joueurs de duel en direct peuvent l'avoir.", ptsGot: "+{n} points de duel · tu en as {t}", myPts: "Tes points de duel : {t}" },
    de: { wT: "Du bist zuerst fertig!", wP: "Jetzt siehst du {n} beim Spielen zu.", wB: "Ergebnis ansehen", lateT: "{n} war zuerst fertig. Du kannst auch noch fertig spielen.", lateB: "Ergebnis", selfT: "Du bist hier schon mit einem anderen Gerät", selfP: "Ein Duell läuft zwischen zwei verschiedenen Spielern. Schick den Code oder Link an einen Freund.", btn: "1v1-Duell", sub: "spiel live gegen jemanden", t: "1v1-Duell", p: "3 Minuten, gleichzeitig, gleiche Regeln und dieselben ersten Teile. Du siehst das Brett des Gegners live. Die höhere Punktzahl gewinnt.", find: "Gegner suchen", make: "Raum erstellen", join: "Mit Code beitreten", close: "Schließen", cancel: "Abbrechen", searching: "Suche einen Gegner…", searchP: "Wenn niemand kommt, kannst du sofort gegen den Pastelo-Bot spielen.", waitS: "Du wartest höchstens noch {s} s", none: "Gerade ist niemand da", noneP: "Du kannst gegen den Pastelo-Bot spielen oder noch etwas warten.", bot: "Gegen den Bot spielen", wait: "Weiter warten", roomT: "Dein Raum", roomP: "Schick den Code oder Link an einen Freund. Das Duell startet, wenn er beitritt.", sendLink: "Link senden", waitFr: "Warte auf deinen Freund…", codeT: "Mit Code beitreten", codeP: "Gib den 4-stelligen Code von deinem Freund ein.", enter: "Beitreten", badCode: "Falscher Code.", full: "Der Raum ist voll.", vs: "{a} gegen {b}", ready: "Mach dich bereit!", go: "Los!", you: "du", left: "{n} hat das Duell verlassen.", doneMe: "Du hast {s} erreicht", doneMeP: "Warte, bis {n} fertig ist…", win: "Gewonnen!", lose: "Verloren", draw: "Unentschieden!", rematch: "Revanche", rematchW: "Warte auf Antwort…", rematchQ: "{n} will eine Revanche!", home: "Start", time: "Zeit abgelaufen", shTxt: "Lass uns ein Live-Duell in Pastelo Blöcke spielen! Code: {c}", offline: "Gerade keine Verbindung. Prüfe dein Internet.", botName: "Pastelo-Bot", player: "Spieler", forfeit: "Dein Gegner ist weg. Sieg!", seek1: "1 Spieler sucht gerade einen Gegner", seekN: "{n} Spieler suchen gerade einen Gegner", on1: "1 Spieler gerade online", onN: "{n} Spieler gerade online", away: "{n} ist getrennt · {s}", back: "{n} ist zurück im Duell", resT: "Du hast ein laufendes Duell", resP: "Gegen {n}. Das Duell dauert noch {s}. Du kannst bis dahin jederzeit zurückkommen.", resB: "Zurück zum Duell", giveUp: "Duell aufgeben", newFig: "Neue Figur freigeschaltet: {f}!", newFigP: "Nur Live-Duell-Spieler können sie bekommen.", ptsGot: "+{n} Duellpunkte · du hast {t}", myPts: "Deine Duellpunkte: {t}" },
    it: { wT: "Hai finito per primo!", wP: "Ora guardi giocare {n}.", wB: "Vedi il risultato", lateT: "{n} ha finito per primo. Puoi finire anche tu.", lateB: "Risultato", selfT: "Sei già qui da un altro dispositivo", selfP: "Un duello è tra due giocatori diversi. Invia il codice o il link a un amico.", btn: "Duello 1v1", sub: "gioca in diretta con qualcuno", t: "Duello 1v1", p: "3 minuti, nello stesso momento, stesse regole e stessi primi pezzi. Vedi il tabellone dell'avversario in diretta. Vince il punteggio più alto.", find: "Cerca avversario", make: "Crea stanza", join: "Entra con codice", close: "Chiudi", cancel: "Annulla", searching: "Cerchiamo un avversario…", searchP: "Se non arriva nessuno, puoi giocare subito con il Bot Pastelo.", waitS: "Aspetti al massimo altri {s} s", none: "Ora non c'è nessuno", noneP: "Puoi giocare contro il Bot Pastelo o aspettare ancora un po'.", bot: "Gioca contro il Bot", wait: "Aspetto ancora", roomT: "La tua stanza", roomP: "Invia il codice o il link a un amico. Il duello inizia quando entra.", sendLink: "Invia il link", waitFr: "Aspettiamo il tuo amico…", codeT: "Entra con codice", codeP: "Scrivi il codice di 4 lettere ricevuto dall'amico.", enter: "Entra", badCode: "Codice errato.", full: "La stanza è piena.", vs: "{a} contro {b}", ready: "Preparati!", go: "Via!", you: "tu", left: "{n} ha lasciato il duello.", doneMe: "Hai finito con {s}", doneMeP: "Aspettiamo che {n} finisca…", win: "Hai vinto!", lose: "Hai perso", draw: "Pareggio!", rematch: "Rivincita", rematchW: "In attesa di risposta…", rematchQ: "{n} vuole la rivincita!", home: "Home", time: "Tempo scaduto", shTxt: "Facciamo un duello dal vivo su Pastelo Blocchi! Codice: {c}", offline: "Impossibile connettersi ora. Controlla internet.", botName: "Bot Pastelo", player: "Giocatore", forfeit: "L'avversario è uscito. Vittoria!", seek1: "1 giocatore cerca un avversario", seekN: "{n} giocatori cercano un avversario", on1: "1 giocatore online ora", onN: "{n} giocatori online ora", away: "{n} si è disconnesso · {s}", back: "{n} è tornato nel duello", resT: "Hai un duello in corso", resP: "Contro {n}. Il duello dura ancora {s}. Puoi tornare quando vuoi fino ad allora.", resB: "Torna al duello", giveUp: "Abbandona il duello", newFig: "Nuova figurina: {f}!", newFigP: "Solo chi gioca ai duelli dal vivo può averla.", ptsGot: "+{n} punti duello · ne hai {t}", myPts: "I tuoi punti duello: {t}" }
  };
  var XC = {};
  function x() {
    var c = (window.PL && PL.code) || "ro"; if (XC[c]) return XC[c];
    var b = TX[c] || TX.en, o = A && A.tx && (A.tx[c] || A.tx.en), r = {}, k;
    for (k in b) r[k] = b[k]; if (o) for (k in o) r[k] = o[k];
    if (A) XC[c] = r; return r;
  }
  function f(s, o) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return o[k] == null ? "" : o[k]; }); }
  function U() { return A.ui; }
  function esc(t) { return U().esc(String(t)); }
  function fmt(n) { return (+n || 0).toLocaleString((window.PL && PL.loc) || "ro-RO"); }
  function fmtS(n) { return A && A.fmtScore ? A.fmtScore(+n || 0) : fmt(n); }
  // Mesajele adversarului vin direct din browserul lui, nu de la serverul nostru, deci pot fi scrise de oricine.
  // Trec prin sita asta: numere adevărate, nume scurt fără semne de cod, sămânță / cod / tablă de forma știută; restul se ignoră.
  function num(v) { return typeof v === "number" && v > 0 && v <= 5e6 ? Math.round(v) : 0; }
  function time(v) { return typeof v === "number" && isFinite(v) ? v : 0; }
  function nick(v) { return typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, 18) : ""; }
  function okSeed(v) { return typeof v === "string" && /^[a-z0-9]{4,16}$/.test(v); }
  function okCode(v) { return typeof v === "string" && /^[A-Z]{4}$/.test(v); }
  function okView(v) { return typeof v === "string" && v.length <= 600 && /^[0-9.,]*$/.test(v); }
  function myName() { return String(get("lbName", "") || "").trim().slice(0, 18) || x().player; }
  // cine sunt, indiferent de dispozitiv: contul sau, fără cont, browserul. Folosit ca să nu poți juca împotriva ta.
  function rawId() {
    try { var a = JSON.parse(localStorage.getItem("pastelo_sb_auth") || "null"); if (a && a.user && a.user.id) return a.user.id; } catch (e) {}
    try { return localStorage.getItem("pastelo_gid") || ""; } catch (e) { return ""; }
  }
  function tag(s) { var a = 5381, b = 52711, i; if (!s) return ""; for (i = 0; i < s.length; i++) { a = (a * 33 ^ s.charCodeAt(i)) >>> 0; b = (b * 31 ^ s.charCodeAt(i)) >>> 0; } return a.toString(36) + b.toString(36); }
  function who() { return tag(rawId()); }
  function mine(p) { var w = who(); return !!(w && p && p.u === w); }
  var myId = (function () { var v = ""; for (var i = 0; i < 12; i++) v += "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random() * 36)]; return v; })();

  // ---------- conexiune ----------
  var sb = null;
  function client() {
    if (sb) return Promise.resolve(sb);
    return new Promise(function (ok, no) {
      function mk() { try { sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: "pastelo-live" } }); ok(sb); } catch (e) { no(e); } }
      if (window.supabase && window.supabase.createClient) return mk();
      var s = document.createElement("script"); s.src = new URL("../shared/vendor/supabase.js?v=2.120.1", location.href).href;
      s.onload = mk; s.onerror = no; document.head.appendChild(s);
    });
  }

  // ---------- stare ----------
  // starea duelului pentru panoul de admin (prin prezența „pastelo-online” din account.js); scorurile, cel mult o dată la 4 s
  var presLast = 0, presT = null;
  function pres(force) {
    var d = null;
    if (lobby) d = { s: "seek", gm: A.game };
    // c = o etichetă a partidei, scoasă din sămânța ei (aceeași la amândoi); codul camerei nu se anunță, altfel ar putea intra oricine peste voi
    else if (S) d = { s: S.phase === "watch" ? "doneMe" : S.phase, c: S.bot ? "BOT" : S.seed ? tag(S.seed).slice(0, 5).toUpperCase() : "", k: S.bot ? "bot" : S.kind, my: S.myS || (A.state() || {}).score || 0, os: S.oppS || 0, e: S.end || 0, gm: A.game };
    window.__presDuel = d;
    var now = Date.now();
    if (!force && now - presLast < 4000) { clearTimeout(presT); presT = setTimeout(function () { pres(true); }, 4000 - (now - presLast)); return; }
    presLast = now; if (window.__presUpdate) window.__presUpdate();
  }
  function logDuel(forfeit) {
    if (!S || S.logged || !(S.bot || S.host || S.oppGone)) return; S.logged = true;
    var h = { "Content-Type": "application/json", apikey: SB_KEY };
    try { var a = JSON.parse(localStorage.getItem("pastelo_sb_auth") || "null"); if (a && a.access_token && a.expires_at * 1000 > Date.now()) h.Authorization = "Bearer " + a.access_token; } catch (e) {}
    var gid = localStorage.getItem("pastelo_gid");
    fetch(SB_URL + "/rest/v1/rpc/duel_log_add", { method: "POST", headers: h, keepalive: true, body: JSON.stringify({
      g: A.game, k: S.bot ? "bot" : S.kind || "match", c: S.bot ? null : S.code, an: myName(), ascore: S.late ? S.lateS : S.myS || 0,
      bn: S.opp ? S.opp.n : x().botName, bscore: S.oppS || 0, ff: !!forfeit, gd: gid && /^[0-9a-f-]{36}$/.test(gid) ? gid : null }) }).catch(function () {});
  }
  var S = null;   // { ch, code, host, opp:{id,n}, seed, phase, t0, end, oppS, oppG, oppDone, myDone, myS, bot, re:{me,op} }
  var lobby = null, lobbyT = null, lobbyM = null;

  function css() {
    if (document.getElementById("liveCss")) return;
    var st = document.createElement("style"); st.id = "liveCss";
    st.textContent =
      "#bLive .dot,#duelMod .ldot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#5cc98a;margin-right:6px;vertical-align:1px;box-shadow:0 0 0 0 rgba(92,201,138,.6);animation:lpulse 1.8s infinite}@keyframes lpulse{70%{box-shadow:0 0 0 7px rgba(92,201,138,0)}100%{box-shadow:0 0 0 0 rgba(92,201,138,0)}}#duelMod .lon{font-size:13px;font-weight:800;color:var(--ink,#3d3550);margin:-2px 0 8px}" +
// intrarea în duel, din meniul jocului: un card ca celelalte, cu două table mici în culorile temei
      "#menu #bLive{display:block;width:100%;max-width:none;margin:0;padding:18px;border:0;border-radius:26px;background:var(--card);color:var(--ink);box-shadow:0 2px 12px var(--sh);font:inherit;text-align:left;cursor:pointer;animation:none}#menu #bLive:active{transform:scale(.985)}#bLive .dR{display:flex;gap:14px;align-items:center}#bLive .dX{flex:1;min-width:0}#bLive .dX b{display:block;font-size:21px;font-weight:900;line-height:1.25;overflow-wrap:anywhere}#bLive small{display:block;margin-top:4px;font-size:14px;font-weight:600;line-height:1.35;color:var(--mut)}#bLive small::first-letter{text-transform:uppercase}#bLive .dG{display:block;margin-top:12px;padding:12px;border-radius:99px;background:var(--p4);color:#3d3550;font-weight:800;font-size:17px;text-align:center}" +
      "#bLive .dT{flex:none;display:flex;align-items:center;justify-content:center;gap:6px;width:92px;height:92px;border-radius:16px;background:color-mix(in srgb,var(--p4) 34%,var(--card))}#bLive .dT span{display:grid;grid-template-columns:repeat(3,9px);gap:2px;padding:3px;border-radius:7px;background:color-mix(in srgb,var(--card) 62%,transparent)}#bLive .dT span:first-child{transform:rotate(-5deg)}#bLive .dT span:last-child{transform:rotate(5deg)}#bLive .dT i{width:9px;height:9px;border-radius:3px}" +
      "#liveHud{position:fixed;left:50%;bottom:max(10px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(94vw,420px);display:none;align-items:center;gap:10px;background:var(--card,#fff);border-radius:20px;box-shadow:0 8px 24px rgba(40,30,55,.18);padding:8px 12px;z-index:25;font-weight:800;color:var(--ink,#3d3550)}" +
      "#liveHud.on{display:flex}#liveHud .tm{font-size:22px;font-weight:900;min-width:58px;text-align:center;font-variant-numeric:tabular-nums}#liveHud .tm.lo{color:#e8687e}" +
      "#liveHud .op{flex:1;min-width:0}#liveHud .op small{display:block;font-size:12px;color:var(--mut,#8a8398);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#liveHud .op b{font-size:20px;font-weight:900}#liveHud .op b.ahead{color:#e8687e}" +
      "#liveHud .mb{display:grid;grid-template-columns:repeat(8,5px);gap:1px;padding:3px;border-radius:7px;background:var(--cell,#efe9f5)}#liveHud .mb i{width:5px;height:5px;border-radius:1.5px;background:transparent}" +
      "#liveHud .lq{display:none;flex:none;min-height:40px;padding:6px 13px;border-radius:14px;background:var(--cell,#efe9f5);color:inherit;font:inherit;font-size:14px;font-weight:900;transition:transform .14s ease-out}#liveHud.late .lq{display:block}#liveHud.late .mb{display:none!important}#liveHud .lq:active,#liveBar button:active{transform:scale(.97)}" +
      "#liveBar{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 14px);width:min(94vw,440px);z-index:26;display:flex;align-items:center;gap:12px;padding:14px 14px 14px 18px;border-radius:24px;background:var(--card,#fff);color:var(--ink,#3d3550);box-shadow:0 10px 30px rgba(40,30,55,.22);transform:translate(-50%,calc(100% + 40px));visibility:hidden;transition:transform .26s cubic-bezier(.23,1,.32,1),visibility 0s .26s}#liveBar.on{transform:translate(-50%,0);visibility:visible;transition:transform .26s cubic-bezier(.23,1,.32,1)}#liveBar div{flex:1;min-width:0}#liveBar b{display:block;font-size:17px;font-weight:900;line-height:1.2}#liveBar small{display:block;font-size:13.5px;font-weight:700;color:var(--mut,#8a8398);line-height:1.3;margin-top:2px;overflow-wrap:anywhere}#liveBar button{flex:none;max-width:46%;min-height:48px;padding:8px 16px;border-radius:17px;background:linear-gradient(90deg,var(--p4),var(--p0));color:#3d3550;font:inherit;font-size:15px;font-weight:900;line-height:1.15;transition:transform .14s ease-out}@media (prefers-reduced-motion:reduce){#liveBar,#liveBar.on{transition:none}}" +
      "#duelMod .lW{display:grid;grid-template-columns:repeat(var(--n),1fr)!important;gap:2px;width:min(58vw,216px);margin:4px auto 6px;padding:6px;border-radius:16px;background:var(--cell,#efe9f5)}#duelMod .lW i{display:block;width:auto!important;height:auto!important;aspect-ratio:1;border-radius:4px}#duelMod .lWs{display:block;font-size:22px;font-weight:900;color:var(--ink,#3d3550);margin-bottom:6px}" +
      "#liveCd{position:fixed;inset:0;display:none;place-items:center;z-index:40;background:rgba(40,30,55,.25);pointer-events:none}#liveCd.on{display:grid}#liveCd b{font-size:96px;font-weight:900;color:#fff;text-shadow:0 6px 20px rgba(40,30,55,.35);animation:lcd .9s ease-out both}@keyframes lcd{from{transform:scale(1.8);opacity:0}30%{opacity:1}to{transform:scale(1)}}" +
      "#duelMod .lcode{font-size:40px;font-weight:900;letter-spacing:8px;margin:6px 0;color:var(--ink,#3d3550)}#duelMod .lin{width:100%;font:inherit;font-size:28px;font-weight:900;letter-spacing:8px;text-transform:uppercase;text-align:center;padding:10px;border-radius:14px;border:2px solid var(--cell);background:var(--bg);color:var(--ink);margin:6px 0}" +
      "#duelMod .lpts{display:inline-flex;align-items:center;gap:6px;font-weight:700;font-size:13px;color:var(--mut,#8a8398)!important;background:var(--bg,#fbf7f2);border-radius:99px;padding:4px 12px 4px 8px;margin:2px 0 8px}#duelMod .lpts:before{content:'';width:9px;height:9px;border-radius:3px;transform:rotate(45deg);background:linear-gradient(135deg,var(--p4),var(--p0))}#duelMod .lpts b{color:var(--ink,#3d3550);font-weight:900}#duelMod .newFig{display:flex;align-items:center;gap:10px;text-align:left;background:var(--bg,#fbf7f2);border-radius:16px;padding:8px 12px;margin:8px 0;animation:dPop .6s cubic-bezier(.3,1.6,.5,1) both}#duelMod .newFig svg{width:48px;height:54px;flex:none;color:var(--p1,#9de5c8)}#duelMod .newFig b{display:block;font-size:14px}#duelMod .newFig small{display:block;font-size:12px;color:var(--mut,#8a8398);font-weight:700}" +
      "#duelMod .skR{position:relative;width:80px;height:80px;margin:4px auto 10px;flex:none}#duelMod .skR svg{width:80px;height:80px;display:block;fill:none;stroke-width:7;stroke-linecap:round}#duelMod .skR circle{stroke:var(--cell,#efe9f5)}#duelMod .skR .a{stroke:var(--p4,#a6a1e8);transition:stroke-dashoffset .26s linear}#duelMod .skR b{position:absolute;inset:0;display:grid;place-items:center;font-size:28px;font-weight:900;color:var(--ink,#3d3550);font-variant-numeric:tabular-nums}#duelMod .skS{color:var(--ink,#3d3550)!important;font-weight:800!important;margin-bottom:0!important}" +
      "#duelMod .spin{width:42px;height:42px;margin:6px auto;border-radius:50%;border:4px solid var(--cell,#efe9f5);border-top-color:var(--p4,#a6a1e8);animation:lsp 1s linear infinite}@keyframes lsp{to{transform:rotate(360deg)}}";
    document.head.appendChild(st);
  }
  function hud() {
    var h = document.getElementById("liveHud");
    if (!h) {
      h = document.createElement("div"); h.id = "liveHud";
      h.innerHTML = '<div class="tm">3:00</div><div class="op"><small></small><b>0</b></div><div class="mb"></div><button type="button" class="lq"></button>';
      h.querySelector(".lq").addEventListener("click", endLate);
      A.miniInit(h.querySelector(".mb"));
      document.body.appendChild(h);
    }
    return h;
  }
  function cd(txt) {
    var c = document.getElementById("liveCd"); if (!c) { c = document.createElement("div"); c.id = "liveCd"; document.body.appendChild(c); }
    if (!txt) { c.classList.remove("on"); return; }
    c.innerHTML = "<b></b>"; c.firstChild.textContent = txt; c.classList.add("on");
  }


  // ---------- cine e online (doar privim, fără să ne anunțăm) ----------
  // „caută adversar” = cei din camera comună de căutare; „online” = cei de pe tot site-ul (canalul folosit și de panoul de admin).
  // Afișăm doar când e cineva în afară de tine: niciodată „0 online”.
  var W = { seek: 0, online: 0 }, wsb = null;
  function watch() {
    if (wsb || !window.WebSocket) return;
    client().then(function () {
      wsb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: "pastelo-live-w" } });
      var lw = wsb.channel(A.lobby, { config: { presence: { key: "w" + myId } } });
      lw.on("presence", { event: "sync" }, function () {
        var st = lw.presenceState(), n = 0;
        Object.keys(st).forEach(function (k) { if (k !== myId && st[k] && st[k][0] && st[k][0].w && !mine(st[k][0])) n++; });
        W.seek = n; paintOnline();
      });
      lw.subscribe();
      var ow = wsb.channel("pastelo-online", { config: { presence: { key: "w" + myId } } });
      var owT = null;
      ow.on("presence", { event: "sync" }, function () { if (!owT) owT = setTimeout(owSync, 350); });   // mulți intră și ies deodată: numărăm o dată, nu la fiecare
      var owSync = function () {
        owT = null; var st = ow.presenceState(), ids = Object.create(null);
        var me0 = window.__presId ? __presId() : rawId();
        W.online = Object.keys(st).filter(function (k) { return !(st[k] || []).some(function (m) { return m && (m.id === me0 || m.id === rawId()); }); }).length; paintOnline();
        // cine e online acum (conturi): pentru lista de prieteni (shared/friends.js)
        Object.keys(st).forEach(function (k) { (st[k] || []).forEach(function (m) { if (m && m.k === "acc" && typeof m.id === "string") ids[m.id] = { p: m.p, d: m.d && typeof m.d === "object" ? m.d : null }; }); });
        window.__pOnline = ids; try { dispatchEvent(new Event("pastelo-online")); } catch (e) {}
      };
      ow.subscribe();
    }, function () {});
  }
  function onlineText() {
    var t = x();
    if (W.seek > 0) return W.seek === 1 ? t.seek1 : f(t.seekN, { n: W.seek });
    if (W.online > 0) return W.online === 1 ? t.on1 : f(t.onN, { n: W.online });
    return "";
  }
  function paintOnline() {
    var b = document.getElementById("bLive"), txt = onlineText();
    if (b) { var sm = b.querySelector("small"); if (txt) { sm.innerHTML = '<span class="dot"></span>'; sm.appendChild(document.createTextNode(txt)); } else sm.textContent = x().sub; }
    var l = document.getElementById("liveOn"); if (l) { if (txt) { l.innerHTML = '<span class="ldot"></span>'; l.appendChild(document.createTextNode(txt)); l.hidden = false; } else l.hidden = true; }
  }

  var PLAY = { ro: "Joacă", en: "Play", ru: "Играть", es: "Jugar", pt: "Jogar", fr: "Jouer", de: "Spielen", it: "Gioca" };
  // cele două table mici: la Blocuri linii aproape gata, la Nuanțe câte un degrade; fiecare jucător cu culorile lui
  function thumb(k) {
    if (A.thumb) return A.thumb(k);
    var o = "", i, c, P = [["...a..aa.aabbab", 0, 1], ["..a.aa.abaabbab", 2, 3]][k];
    for (i = 0; i < 15; i++) { c = A.race ? "color-mix(in srgb,var(--p" + (k ? 2 : 0) + ") " + (100 - Math.floor(i / 3) * 20 - i % 3 * 8) + "%,var(--p" + (k ? 4 : 1) + "))" : { a: "var(--p" + P[1] + ")", b: "var(--p" + P[2] + ")" }[P[0].charAt(i)]; o += "<i" + (c ? ' style="background:' + c + '"' : "") + "></i>"; }
    return "<span>" + o + "</span>";
  }

  // ---------- meniul ----------
  // desenul din capul ferestrei: al jocului (shared/friends.js), altfel cele două săbii
  function semn() { var h = window.PFRIENDS && PFRIENDS.icon(A.game); return h ? '<div class="dIg">' + h + "</div>" : '<div class="dIc">' + U().icon + "</div>"; }
  function openMenu() {
    if (askResume()) return;
    var t = x();
        var lp = window.PFIG && PFIG.live ? +PFIG.live().pts || 0 : 0;
    U().show(semn() + "<h3>" + esc(t.t) + '</h3><p class="lon" id="liveOn" hidden></p>' + (window.PFRIENDS ? PFRIENDS.how(t.p) : "<p>" + esc(t.p) + "</p>") + (lp ? '<p class="lpts">' + esc(f(t.myPts, { t: "\u0001" })).replace("\u0001", "<b>" + fmt(lp) + "</b>") + "</p>" : ""), [
      { t: t.find, cls: "dGo", keep: true, fn: function () { findOpp(); } },
      window.PFRIENDS ? { t: PFRIENDS.label(), keep: true, fn: PFRIENDS.duel } : { t: t.make, keep: true, fn: makeRoom },
      { t: t.join, cls: "ghost", keep: true, fn: joinAsk },
      { t: t.close, cls: "ghost", fn: function () {} }
    ]);
    paintOnline(); if (window.PFRIENDS) PFRIENDS.semn();
  }
  // „Spune-i ceva” (shared/vorbe.js), înaintea butoanelor din fereastră
  function vorbe() {
    var c = document.querySelector("#duelMod .card"); if (!window.PVORBE || !c || !S || S.bot || S.oppGone) return;
    var d = document.createElement("div"); c.insertBefore(d, c.querySelector(".big")); PVORBE.pune(d, A.game, function (i) { send({ k: "em", i: i }); });
  }
  function busy(title, p, btns) { U().show('<div class="spin"></div><h3>' + esc(title) + "</h3><p>" + esc(p || "") + "</p>", btns); }
  // căutarea adversarului: inel care se golește, cu secundele rămase până apare varianta cu botul
  function seeking(until) {
    var t = x(), C = 2 * Math.PI * 34, tot = LOBBY_WAIT * 1000;
    U().show('<div class="skR"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34"/><circle class="a" cx="40" cy="40" r="34" transform="rotate(-90 40 40)" stroke-dasharray="' + C + '"/></svg><b></b></div><h3>' + esc(t.searching) + '</h3><p class="skS"></p><p class="skP">' + esc(t.searchP) + "</p>", [{ t: t.cancel, cls: "ghost", fn: stopAll }]);
    var el = document.querySelector("#duelMod .skR"); if (!el) return;
    var num = el.querySelector("b"), arc = el.querySelector(".a"), tx = document.querySelector("#duelMod .skS"), h;
    function tick() {
      if (!el.isConnected || !document.querySelector("#duelMod.on")) { clearInterval(h); return; }
      var ms = Math.max(0, until - Date.now()), n = Math.ceil(ms / 1000);
      num.textContent = n; tx.textContent = f(t.waitS, { s: n }); arc.style.strokeDashoffset = C * (1 - Math.min(1, ms / tot));
    }
    h = setInterval(tick, 250); tick();
  }
  function offline() { stopAll(); U().show("<h3>" + esc(x().offline) + "</h3>", [{ t: x().close, cls: "ghost", fn: function () {} }]); }
  function code4() { var c = ""; for (var i = 0; i < 4; i++) c += "ABCDEFGHJKLMNPQRSTUVWXYZ"[Math.floor(Math.random() * 24)]; return c; }

  // ---------- potrivire după experiență ----------
  // Fiecare jucător din căutare își anunță un „rating”: punctele de duel + experiența în jocul respectiv.
  // Se caută întâi cineva apropiat; marja crește cu timpul de așteptare, iar după ~12 s ești potrivit cu oricine e acolo.
  function rating() {
    var r = 0;
    try { var L = JSON.parse(localStorage.getItem("pst_live") || "null"); r += Math.min(1500, (L && L.pts) || 0); } catch (e) {}
    try { r += Math.max(0, Math.min(1000, A.skill ? +A.skill() || 0 : 0)); } catch (e) {}
    return Math.round(r);
  }
  var STEP = 3000;   // timpul se socotește în pași de 3 s, ca toți jucătorii din căutare să ajungă la aceeași pereche
  function tol(p, now) { var w = Math.floor((now - p.t) / STEP) * STEP / 1000; return w >= 12 ? Infinity : 150 + w * 60; }
  function pairs(all, now) {
    var used = {}, out = [];
    all.forEach(function (a, i) {
      if (used[a.id]) return;
      var best = null, bd = Infinity;
      for (var j = i + 1; j < all.length; j++) {
        var b = all[j]; if (used[b.id] || a.u && a.u === b.u) continue;   // același cont pe două dispozitive: nu se potrivesc
        var d = Math.abs((a.r || 0) - (b.r || 0));
        if (d <= Math.max(tol(a, now), tol(b, now)) && d < bd) { best = b; bd = d; }
      }
      if (best) { used[a.id] = used[best.id] = 1; out.push([a.id, best.id]); }
    });
    return out;
  }

  // căutare adversar. Cine rămâne în listă fără să mai fie acolo (pagină închisă, telefon blocat) nu contează: fiecare spune „sunt aici” la 3 s (hb), iar cine nu vine în cameră e sărit un minut.
  var sar = {};
  function findOpp(din) {
    var t = x(); stopAll(); if (typeof din !== "number") { din = 0; sar = {}; }
    var until = din || Date.now() + LOBBY_WAIT * 1000, auz = {};
    seeking(until);
    client().then(function () {
      var since = Date.now();
      lobby = sb.channel(A.lobby, { config: { broadcast: { self: false }, presence: { key: myId } } });
      lobby.on("broadcast", { event: "match" }, function (m) {
        var d = m.payload || {}; if (d.b !== myId || !lobby || !okCode(d.code)) return;
        leaveLobby(); enterRoom(d.code, false); reia(d.a, until);
      });
      lobby.on("broadcast", { event: "hb" }, function (m) { var d = m.payload || {}; if (typeof d.id === "string" && d.id.length < 20) auz[d.id] = Date.now(); });
      var L0 = lobby, bat = setInterval(function () { if (lobby !== L0) return clearInterval(bat); try { L0.send({ type: "broadcast", event: "hb", payload: { id: myId } }); } catch (e) {} }, 3000);
      var matched = false;
      function tryMatch() {
        if (!lobby || matched) return;
        var st = lobby.presenceState(), all = [];
        Object.keys(st).forEach(function (k) { var p = st[k] && st[k][0]; if (!p || !p.w) return; var ac = Date.now(); if (k !== myId) { if (!auz[k]) auz[k] = ac; if (p.hb && ac - auz[k] > 9000 || sar[k] > ac) return; } all.push({ id: k, t: time(p.t), r: num(p.r), u: typeof p.u === "string" ? p.u : "" }); });
        all.sort(function (a, b) { return a.t - b.t || (a.id < b.id ? -1 : 1); });
        // cel care a intrat primul din pereche creează camera și îl cheamă pe celălalt
        var pr = pairs(all, Math.floor(Date.now() / STEP) * STEP).filter(function (q) { return q[0] === myId; })[0];
        if (pr) {
          matched = true;
          var code = code4();
          lobby.send({ type: "broadcast", event: "match", payload: { a: myId, b: pr[1], code: code } });
          setTimeout(function () { leaveLobby(); enterRoom(code, true); reia(pr[1], until); }, 300);
        }
      }
      lobby.on("presence", { event: "sync" }, tryMatch);
      lobbyM = setInterval(tryMatch, STEP);
      lobby.subscribe(function (s) {
        if (s === "SUBSCRIBED") { lobby.track({ w: 1, hb: 1, t: since, r: rating(), u: who() }); pres(true); }
        else if (s === "CHANNEL_ERROR" || s === "TIMED_OUT") offline();
      });
      function none() {
        if (!lobby) return;
        U().show(semn() + "<h3>" + esc(t.none) + "</h3><p>" + esc(t.noneP) + "</p>", [
          { t: t.bot, cls: "dGo", fn: function () { leaveLobby(); startBot(); } },
          { t: t.wait, keep: true, fn: function () { seeking(Date.now() + LOBBY_WAIT * 1000); lobbyT = setTimeout(none, LOBBY_WAIT * 1000); } },
          { t: t.cancel, cls: "ghost", fn: stopAll }
        ]);
      }
      lobbyT = setTimeout(none, Math.max(3000, until - Date.now()));
    }, offline);
  }
  // perechea nu a apărut în cameră în 7 s: înapoi la căutare, fără ea
  function reia(id, until) { var me = S; setTimeout(function () { if (!me || S !== me || me.phase !== "wait") return; if (typeof id === "string") sar[id] = Date.now() + 60000; findOpp(Math.max(until, Date.now() + 12000)); }, 7000); }
  function leaveLobby() { clearTimeout(lobbyT); lobbyT = null; clearInterval(lobbyM); lobbyM = null; if (lobby) { try { lobby.untrack(); sb.removeChannel(lobby); } catch (e) {} lobby = null; pres(true); } }

  // camere cu cod
  function makeRoom() { var c = code4(); enterRoom(c, true, true); }
  function joinAsk() {
    var t = x();
    U().show("<h3>" + esc(t.codeT) + "</h3><p>" + esc(t.codeP) + '</p><input class="lin" id="liveIn" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false"><p class="msg" id="liveMsg"></p>', [
      { t: t.enter, cls: "dGo", keep: true, fn: function () {
        var v = (document.getElementById("liveIn").value || "").toUpperCase().replace(/[^A-Z]/g, "");
        if (v.length !== 4) { document.getElementById("liveMsg").textContent = t.badCode; return; }
        enterRoom(v, false, true);
      } },
      { t: t.cancel, cls: "ghost", fn: function () {} }
    ]);
    setTimeout(function () { var i = document.getElementById("liveIn"); if (i) i.focus(); }, 100);
  }
  function roomLink(c) { return new URL("index.html?live=" + c, location.href).href; }
  function showRoom(c) {
    var t = x();
    U().show(semn() + "<h3>" + esc(t.roomT) + '</h3><div class="lcode">' + esc(c) + "</div><p>" + esc(t.roomP) + '</p><div class="spin"></div><p>' + esc(t.waitFr) + "</p>", [
      { t: t.sendLink, cls: "dGo", keep: true, fn: function () { U().share(f(t.shTxt, { c: c }), roomLink(c)); } },
      { t: t.cancel, cls: "ghost", fn: stopAll }
    ]);
  }

  function enterRoom(code, host, byCode) {
    var t = x(); stopRoom();
    S = { code: code, host: host, kind: byCode ? "room" : "match", phase: "wait", oppS: 0, oppG: "", re: {} };
    pres(true);
    if (host && byCode) showRoom(code); else busy(t.searching, "", [{ t: t.cancel, cls: "ghost", fn: stopAll }]);
    U().live();
    client().then(function () {
      var me = S; if (!me) return;
      var ch = sb.channel(A.room + code, { config: { broadcast: { self: false }, presence: { key: myId } } });
      me.ch = ch;
      ch.on("presence", { event: "sync" }, function () { if (S === me) onPresence(); });
      ch.on("broadcast", { event: "m" }, function (m) { if (S === me) onMsg(m.payload || {}); });
      ch.subscribe(function (s) {
        if (s === "SUBSCRIBED") { me.t0 = Date.now(); ch.track({ n: myName(), t: me.t0, u: who(), v: 2, sk: skin() }); }
        else if ((s === "CHANNEL_ERROR" || s === "TIMED_OUT") && S === me && me.phase === "wait") offline();
      });
    }, offline);
  }
  // sk = ce vehicul are jucătorul (doar la jocurile care au așa ceva); v: 2 = știe să joace mai departe după ce celălalt a terminat
  function skin() { try { return A.skin ? A.skin() | 0 : 0; } catch (e) { return 0; } }
  function oppSkin() { if (S && S.opp && A.oppSkin) A.oppSkin(S.opp.sk | 0); }
  function others() {
    var st = S.ch.presenceState(), out = [];
    Object.keys(st).forEach(function (k) { var p = st[k] && st[k][0]; if (k !== myId && p) out.push({ id: k, n: nick(p.n) || x().player, t: time(p.t), u: typeof p.u === "string" ? p.u : "", v: num(p.v), sk: num(p.sk) }); });
    out.sort(function (a, b) { return a.t - b.t; });
    return out;
  }
  function onPresence() {
    var o = others(), t = x();
    if (S.opp && S.phase !== "wait") o.forEach(function (p) { if (p.id === S.opp.id) { S.opp.v = p.v; S.opp.sk = p.sk; oppSkin(); } });
    if (S.phase === "watch") {   // cel pe care îl privesc a plecat: după câteva clipe arătăm rezultatul
      clearTimeout(S.wGone); if (!o.length) { var w = S; w.wGone = setTimeout(function () { if (S === w && w.phase === "watch" && !others().length) { w.oppGone = true; finish(); } }, 7000); }
      return;
    }
    if (S.phase === "wait") {
      // eu, de pe alt dispozitiv, în aceeași cameră: cine a venit al doilea iese, primul așteaptă mai departe
      var me = o.filter(function (p) { return p.u && p.u === who(); });
      if (me.length) {
        var room = S;
        if (me[0].t < room.t0 && !room.selfT) room.selfT = setTimeout(function () {   // 4 s: după o reîncărcare, vechea pagină mai apare câteva clipe
          room.selfT = null;
          if (S !== room || room.phase !== "wait") return;
          if (!others().some(function (p) { return p.u && p.u === who() && p.t < room.t0; })) { onPresence(); return; }
          stopRoom(); U().show("<h3>" + esc(t.selfT) + "</h3><p>" + esc(t.selfP) + "</p>", [{ t: t.close, cls: "ghost", fn: function () {} }]);
        }, 4000);
        if (me[0].t < room.t0) return;
        o = o.filter(function (p) { return me.indexOf(p) < 0; });
      }
      if (!o.length) return;
      // cine a intrat al treilea pleacă
      var st = S.ch.presenceState(), all = Object.keys(st).filter(function (k) { return k === myId || !mine(st[k][0]); }).map(function (k) { return { id: k, t: time(st[k][0].t) }; }).sort(function (a, b) { return a.t - b.t; });
      if (all.length > 2 && all.findIndex(function (p) { return p.id === myId; }) >= 2) { stopRoom(); U().show("<h3>" + esc(t.full) + "</h3>", [{ t: t.close, cls: "ghost", fn: function () {} }]); return; }
      S.opp = o[0];
      // gazda e cine a intrat primul în cameră
      S.host = all[0].id === myId;
      if (S.host) setTimeout(function () { if (S && S.phase === "wait") send({ k: "go", seed: seed(), n: myName() }), begin(S.lastSeed); }, 700);
    } else if (S.phase === "play" || S.phase === "doneMe" || S.phase === "count") {
      if (!o.length && S.opp && !S.oppDone && !S.oppGone && !S.awayAt) { S.awayAt = Date.now(); drawHud(); }
      else if (o.length && S.awayAt) { S.awayAt = 0; U().toast(f(t.back, { n: S.opp.n })); drawHud(); }
    }
  }
  function seed() { var s = ""; for (var i = 0; i < 10; i++) s += "abcdefghijkmnpqrstuvwxyz23456789"[Math.floor(Math.random() * 32)]; S.lastSeed = s; return s; }
  function send(o) { if (S && S.ch) try { S.ch.send({ type: "broadcast", event: "m", payload: o }); } catch (e) {} }
  function onMsg(d) {
    var t = x(); if (!d || typeof d !== "object") return;
    if (d.k === "go") { if (!okSeed(d.seed)) return; if (S.opp && nick(d.n)) S.opp.n = nick(d.n); begin(d.seed); }
    else if (d.k === "quit") {
      // adversarul a apăsat „Renunță”: victorie pe loc
      if (S.phase === "result" || S.oppDone && S.myDone) return;
      S.awayAt = 0; S.oppGone = true;
      if (!S.myDone) { A.stopGame(); var gq = A.state(); S.myDone = true; S.myS = gq ? gq.score : S.myS; }
      cd(""); finish();
    }
    else if (d.k === "hi") {
      if (S.awayAt) { S.awayAt = 0; U().toast(f(t.back, { n: S.opp ? S.opp.n : "" })); }
      var g0 = A.state();
      if (S.myDone) send({ k: "end", s: S.myS || 0, w: S.myW ? 1 : 0 }); else if (g0) send({ k: "st", s: g0.score, g: g0.view });
      drawHud();
    }
    else if (d.k === "st") { if (A.oppTrail && Array.isArray(d.p)) A.oppTrail(d.p); S.oppS = num(d.s); if (okView(d.g)) S.oppG = d.g; drawHud(); }
    else if (d.k === "end" && A.race && d.w && !S.myDone) {
      // adversarul a rezolvat primul: a câștigat, dar eu pot termina (el mă privește)
      if (S.late || S.phase !== "play") return;
      var gw = A.state(); S.oppS = num(d.s); S.oppDone = true; S.raceW = "op"; S.late = true; S.lateS = gw ? gw.score : S.myS || 0; saveRs(false, true); drawHud(); U().toast(f(t.lateT, { n: S.opp ? S.opp.n : "" }));
    }
    else if (d.k === "end" && S.phase === "watch") {
      // am terminat aproape deodată: contează cine a avut nevoie de mai puțin timp; la fel, gazda
      if (d.w && !d.l && time(d.t) && (time(d.t) < S.myT || time(d.t) === S.myT && !S.host)) S.raceW = "op";
      S.oppS = num(d.s); S.oppDone = true; drawHud(); var we = S; setTimeout(function () { if (S === we && we.phase === "watch") finish(); }, 1200);
    }
    else if (d.k === "end") { S.oppS = num(d.s); S.oppDone = true; drawHud(); if (S.phase === "doneMe") finish(); }
    else if (d.k === "em") { if (window.PVORBE && S.opp) PVORBE.vine(d.i, S.opp.n, A.game); }
    else if (d.k === "re") {
      S.re.op = true;
      if (S.late && !S.myDone) U().toast(f(t.rematchQ, { n: S.opp.n }));
      if (S.re.me) { if (S.host) { S.re = {}; send({ k: "go", seed: seed(), n: myName() }); begin(S.lastSeed); } }
      else if (S.phase === "result") U().show(semn() + "<h3>" + esc(f(t.rematchQ, { n: S.opp.n })) + "</h3>", [
        { t: t.rematch, cls: "dGo", keep: true, fn: askRematch }, { t: t.home, cls: "ghost", fn: goHome }]), vorbe();
    }
  }


  // ---------- reconectare: cine iese (închide pagina, pierde netul, apasă înapoi) poate reveni până la finalul duelului ----------
  function mmss(sec) { sec = Math.max(0, Math.ceil(sec)); return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0"); }
  var rsLast = 0;
  function saveRs(left, now0) {
    if (!S || !S.seed || !(S.phase === "play" || S.phase === "count")) return;
    var now = Date.now(); if (!left && !now0 && now - rsLast < 2000) return; rsLast = now;
    try { localStorage.setItem(RS, JSON.stringify({ id: myId, code: S.code, seed: S.seed, end: S.end, host: S.host, kind: S.kind, opp: S.opp, bot: !!S.bot, oppS: S.oppS, bg: S.bg, bt: S.btarget, bt0: S.bt0, t0: S.t0, at: now, left: left ? now : 0, late: S.late ? 1 : 0, lateS: S.lateS || 0 })); } catch (e) {}
  }
  function getRs() {
    try { var r = JSON.parse(localStorage.getItem(RS) || "null"); if (!r) return null; var last = r.left || r.at, now = Date.now();
      // poți reveni până la finalul duelului (sau până apeși „Renunță”); după o oră îl uităm oricum
      if (r.end && r.end > now + 3000 && now - last < 3600e3) { r.until = r.end; return r; } } catch (e) {}
    clearRs(); return null;
  }
  function clearRs() { try { localStorage.removeItem(RS); } catch (e) {} }
  // ieșire temporară: duelul rămâne deschis până la final
  function leaveTemp() {
    if (!S) return;
    if (S.phase === "play" || S.phase === "count") saveRs(true); else clearRs();
    stopRoom();
  }
  var resT = null;
  function askResume() {
    var r = getRs(); if (!r) return false;
    var t = x(), nm = r.opp && r.opp.n || t.botName;
    U().show(semn() + "<h3>" + esc(t.resT) + '</h3><p id="liveRes"></p>', [
      { t: t.resB, cls: "dGo", fn: function () { clearInterval(resT); resume(r); } },
      { t: t.giveUp, cls: "ghost", fn: function () { clearInterval(resT); giveUp(r); } }
    ]);
    var dm = document.getElementById("duelMod"); if (dm) dm.setAttribute("data-lock", "1");   // doar din butoane
    function tick() { var el = document.getElementById("liveRes"), left = (r.until - Date.now()) / 1000; if (!el || left <= 0) { clearInterval(resT); if (left <= 0) { clearRs(); U().hide(); } return; } el.textContent = f(t.resP, { n: nm, s: mmss(left) }); }
    clearInterval(resT); tick(); resT = setInterval(tick, 500);
    return true;
  }
  // „Renunță”: îi spunem adversarului pe loc, ca să primească victoria imediat
  function giveUp(r) {
    clearRs(); paintOnline();
    if (!r || r.bot || !r.code) return;
    client().then(function () {
      var ch = sb.channel(A.room + r.code, { config: { broadcast: { self: false } } }), done = false;
      function bye() { if (done) return; done = true; try { sb.removeChannel(ch); } catch (e) {} }
      ch.subscribe(function (st) {
        if (st !== "SUBSCRIBED") return;
        var m = { type: "broadcast", event: "m", payload: { k: "quit", id: r.id } };
        try { ch.send(m); } catch (e) {}
        setTimeout(function () { try { ch.send(m); } catch (e) {} }, 600);
        setTimeout(bye, 1500);
      });
      setTimeout(bye, 8000);
    }, function () {});
  }
  function resume(r) {
    stopAll();
    myId = r.id;
    S = { code: r.code, host: r.host, kind: r.kind, seed: r.seed, end: r.end, opp: r.opp, phase: "play", oppS: r.oppS || 0, oppG: "", re: {}, bot: r.bot, bg: r.bg, btarget: r.bt, bt0: r.bt0, bnext: 0, t0: r.t0, resumed: true };
    if (r.late) { S.late = true; S.lateS = num(r.lateS); S.oppDone = true; S.raceW = "op"; }
    U().live();
    // jocul: dacă partida e încă pe ecran (după reîncărcare), continuă; altfel pornește din nou cu aceeași sămânță
    A.resume(r.seed); oppSkin();
    var h = hud(); h.classList.add("on"); h.querySelector(".op small").textContent = S.opp ? S.opp.n : x().botName;
    play(true);
    if (S.bot) return;
    client().then(function () {
      var me = S; if (!me) return;
      var ch = sb.channel(A.room + me.code, { config: { broadcast: { self: false }, presence: { key: myId } } });
      me.ch = ch;
      ch.on("presence", { event: "sync" }, function () { if (S === me) onPresence(); });
      ch.on("broadcast", { event: "m" }, function (m) { if (S === me) onMsg(m.payload || {}); });
      ch.subscribe(function (st) { if (st === "SUBSCRIBED") { ch.track({ n: myName(), t: me.t0 || Date.now(), v: 2, sk: skin() }); send({ k: "hi" }); } });
    }, function () {});
  }


  // ---------- statistici Duel 1v1 (pst_live, se sincronizează cu contul): doar dueluri cu alți jucători ----------
  // pts = puncte de duel, p = jucate, w = victorii, st = serie curentă, bs = cea mai lungă serie, cb = câștigate după −500, re = revanșe câștigate
  function liveStats(win, draw) {
    if (!S || S.bot || S.counted) return [];
    S.counted = true;
    var before = window.PFIG ? PFIG.list.filter(function (f) { return f.type === "duel" && PFIG.owned(f.id); }).map(function (f) { return f.id; }) : [];
    var L = window.PFIG && PFIG.live ? PFIG.live() : (get("live", {}) || {});
    // puncte de duel: victorie 30 (20 dacă adversarul a abandonat), egal 15, înfrângere 10 (pentru participare)
    var gain = win ? (S.oppGone && !S.oppDone ? 20 : 30) : draw ? 15 : 10;
    L.pts = (+L.pts || 0) + gain; S.gain = gain; S.ptsTotal = L.pts;
    L.p = (+L.p || 0) + 1;
    if (win) {
      L.w = (+L.w || 0) + 1; L.st = (+L.st || 0) + 1; L.bs = Math.max(+L.bs || 0, L.st);
      if (S.minDiff != null && S.minDiff <= -(A.comeback ? A.comeback() : 500)) L.cb = (+L.cb || 0) + 1;
      if ((S.round || 1) > 1) L.re = (+L.re || 0) + 1;
    } else if (!draw) L.st = 0;
    try { localStorage.setItem("pst_live", JSON.stringify(L)); } catch (e) {}
    if (!window.PFIG) return [];
    return PFIG.list.filter(function (f) { return f.type === "duel" && PFIG.owned(f.id) && before.indexOf(f.id) < 0; });
  }

  // ---------- partida ----------
  function begin(sd) {
    if (!S || S.phase === "play" || S.phase === "count") return;
    var t = x(); if (window.PVORBE) PVORBE.gata();
    S.phase = "count"; S.seed = sd; S.logged = false; S.counted = false; S.minDiff = null; S.round = (S.round || 0) + 1; S.oppS = 0; S.oppG = ""; S.oppDone = false; S.myDone = false; S.oppGone = false; S.myS = 0; S.raceW = ""; S.late = false; S.lateS = 0; S.nf = null; S.gain = 0; clearTimeout(S.wGone); watchBar(false);
    U().hide();
    A.start(sd); oppSkin(); A.lock(true);
    var h = hud(); h.classList.add("on"); h.querySelector(".op small").textContent = S.opp ? S.opp.n : t.botName; drawHud(); h.querySelector(".tm").textContent = "3:00";
    var n = 3; cd(String(n));
    var iv = setInterval(function () {
      n--; if (n > 0) cd(String(n));
      else if (n === 0) cd(t.go);
      else { clearInterval(iv); cd(""); play(); }
    }, 900);
  }
  function play(keepEnd) {
    if (!S) return;
    A.lock(false);
    S.phase = "play"; if (!keepEnd || !S.end) S.end = Date.now() + DUR * 1000; pres(true); saveRs();
    var last = "";
    S.tick = setInterval(function () {
      if (!S) return;
      var left = Math.max(0, Math.ceil((S.end - Date.now()) / 1000)), tm = hud().querySelector(".tm");
      tm.textContent = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0"); tm.classList.toggle("lo", left <= 15);
      var g = A.state();
      if (g && S.phase === "play") {
        var gs = g.view, sig = g.score + "|" + gs;
        var df = g.score - S.oppS; if (S.minDiff == null || df < S.minDiff) S.minDiff = df;
        var tr = !S.bot && A.trail ? A.trail() : null;   // drumul din ultimul sfert de secundă (Parking): celălalt îl vede lin, fără mai multe mesaje
        if (sig !== last || tr && tr.length) { var nou = sig !== last; last = sig; S.myS = g.score; if (S.bot) botStep(); else send({ k: "st", s: g.score, g: gs, p: tr || undefined }); if (nou) pres(); }
        drawHud();
      }
      if (S.bot) botTick();
      if (S.phase === "play") saveRs();
      // adversarul a ieșit: poate reveni oricând până la finalul duelului (sau renunță → tu câștigi pe loc); tu joci mai departe
      if (S.awayAt) drawHud();
      // a ieșit din ecranul de joc (înapoi / acasă) în timpul duelului: poate reveni până la final
      if (S.phase === "watch" && !A.onGameScreen()) return finish();
      if (S.late && S.phase === "play" && !A.onGameScreen()) return endLate();
      if (S.phase === "play" && !A.onGameScreen()) { leaveTemp(); setTimeout(askResume, 300); return; }
      if (left <= 0 && S.phase === "play") timeUp();
    }, 250);
  }
  function gridStr(g) { return (g.grid || []).map(function (v) { return v >= 0 ? String(v % 6) : "."; }).join(""); }
  function drawHud() {
    if (!S) return;
    var h = hud(), b = h.querySelector(".op b"); b.textContent = fmtS(S.oppS);
    var on = h.querySelector(".op small"), nm = S.opp ? S.opp.n : x().botName;
    on.textContent = S.awayAt ? f(x().away, { n: nm, s: mmss(((S.end || Date.now()) - Date.now()) / 1000) }) : nm; on.style.color = S.awayAt ? "#e8687e" : "";
    var g = A.state(); b.classList.toggle("ahead", !!(g && S.oppS > g.score));
    A.drawMini(h.querySelector(".mb"), S.oppG || ""); if (A.oppHide) A.oppHide(!!(S.late || S.awayAt));   // a terminat sau s-a deconectat: nu mai stă în drum
    h.classList.toggle("late", !!S.late); h.querySelector(".lq").textContent = x().lateB;
    var w = document.getElementById("liveW"); if (w) { A.drawMini(w, S.oppG || ""); w.nextSibling.textContent = fmtS(S.oppS); }
  }
  function timeUp() {
    A.stopGame(); var g = A.state();
    U().toast(x().time);
    myEnd(g ? g.score : S.myS);
  }
  function myEnd(score) {
    if (!S || S.myDone) return;
    S.myDone = true; S.myS = score; S.phase = "doneMe"; pres(true);
    S.myW = !!(A.race && (A.state() || {}).solved); S.myT = Math.max(1, DUR * 1000 - (S.end - Date.now()));
    if (!S.bot && A.trail) { var gt = A.state(); send({ k: "st", s: score, g: gt ? gt.view : "", p: A.trail() }); }   // ultima bucată de drum, până în loc
    if (!S.bot) send({ k: "end", s: score, w: S.myW ? 1 : 0, t: S.myT, l: S.late ? 1 : 0 });
    var t = x();
    // cursă (Nuanțe, Parking): cine rezolvă primul câștigă pe loc și îl poate privi pe celălalt
    if (S.myW && !S.raceW) {
      S.raceW = "me";
      if (!S.bot && !S.oppGone && !S.awayAt && S.opp && S.opp.v >= 2) return watchOn();
      S.oppDone = true; return finish();
    }
    if (S.oppDone || S.oppGone) return finish();
    if (!A.race) {   // Blocuri: am terminat înainte de timp, îi vedem tabla în direct
      watchBoard(f(t.doneMe, { s: fmtS(score) }), []);
    } else
    busy(f(t.doneMe, { s: fmtS(score) }), f(t.doneMeP, { n: S.opp ? S.opp.n : t.botName }), []);
    // dacă adversarul nu mai răspunde, nu așteptăm la nesfârșit
    S.wait = setTimeout(function () { if (S && S.phase === "doneMe") { S.oppGone = true; finish(); } }, Math.max(8000, S.end - Date.now() + 8000));
  }
  // ---------- privitul: am terminat primul și îl văd pe celălalt până termină ----------
  // jocul care are A.watch (Parking) îl arată pe tabla mare, cu o bară jos; celelalte, într-o fereastră cu tabla lui mărită
  function watchBoard(title, btns) {
    U().show("<h3>" + esc(title) + "</h3><p>" + esc(f(x().wP, { n: S.opp ? S.opp.n : x().botName })) + '</p><div class="lW" id="liveW" style="--n:' + (A.cols ? A.cols() : 8) + '"></div><b class="lWs"></b>', btns);
    var dm = document.getElementById("duelMod"); if (dm && btns.length) dm.setAttribute("data-lock", "1");
    A.miniInit(document.getElementById("liveW")); drawHud(); hud().classList.remove("on");   // bara de jos ar sta peste butoane
  }
  function watchBar(on) {
    var b = document.getElementById("liveBar"); if (!on) { if (b) b.classList.remove("on"); return; }
    if (!b) { b = document.createElement("div"); b.id = "liveBar"; b.setAttribute("role", "status"); b.innerHTML = "<div><b></b><small></small></div><button type=\"button\"></button>"; b.lastChild.addEventListener("click", function () { if (S && S.phase === "watch") finish(); }); document.body.appendChild(b); void b.offsetWidth; }
    b.querySelector("b").textContent = x().wT; b.querySelector("small").textContent = f(x().wP, { n: S.opp.n }); b.lastChild.textContent = x().wB; b.classList.add("on");
  }
  function watchOn() {
    var me = S, sd = S.seed; S.phase = "watch"; clearRs();
    [900, 2600].forEach(function (z) { setTimeout(function () { if (S === me && me.seed === sd && me.phase === "watch") send({ k: "end", s: me.myS, w: 1, t: me.myT }); }, z); });   // un mesaj se poate pierde
    setTimeout(function () { if (S === me && me.seed === sd && me.raceW === "me" && !me.nf) { me.nf = liveStats(true, false); logDuel(false); } }, 1500);   // victoria se scrie și dacă închid pagina cât privesc
    S.wait = setTimeout(function () { if (S === me && me.phase === "watch") { S.oppGone = true; finish(); } }, Math.max(8000, S.end - Date.now() + 8000));
    if (A.watch) { A.watch(); watchBar(true); } else watchBoard(x().wT, [{ t: x().wB, cls: "dGo", keep: true, fn: function () { if (S && S.phase === "watch") finish(); } }]);
  }
  // celălalt a terminat primul, iar eu nu mai vreau să continui
  function endLate() {
    if (!S || !S.late || S.myDone) return; A.stopGame(); var g = A.state(); S.myDone = true; S.myS = g ? g.score : S.myS;
    if (!S.bot) send({ k: "end", s: S.myS || 0, w: 0, l: 1 }); finish();
  }
  // jocul s-a terminat singur (nu mai încap piese) → duel.js ne trimite aici
  // jocul s-a terminat singur (Blocuri: nu mai încap piese; Nuanțe: grila e rezolvată); adaptorul ne cheamă aici
  function hookEnd() {
    A.onEnd(function (score, sd) {
      if (!S || !(S.phase === "play" || S.phase === "doneMe")) return false;
      if (sd != null && sd !== "lv" + S.seed) return false;
      myEnd(score); return true;
    });
  }
  function finish() {
    if (!S || S.phase === "result") return;
    clearInterval(S.tick); clearTimeout(S.wait); clearTimeout(S.wGone); watchBar(false);
    S.phase = "result"; hud().classList.remove("on"); clearRs(); if (S.raceW) S.oppDone = true;
    logDuel(S.oppGone && !S.oppDone); pres(true);
    var t = x(), a = S.myS || 0, b = S.oppS || 0, forfeit = S.oppGone && !S.oppDone;
    var win = S.raceW ? S.raceW === "me" : forfeit || a > b, draw = !S.raceW && !forfeit && a === b;
    if (win && !S.bot && U().saveDuel) try { U().saveDuel("lv" + S.seed, { role: "live", won: 1, done: 1, sc: a, t: Date.now() }); } catch (e) {}
    var nf = S.nf || liveStats(win, draw);
    var on = S.opp ? S.opp.n : t.botName;
    var html = '<div class="dIc">' + (window.PIC ? PIC(win ? "trophy" : draw ? "draw" : "sweat") : "") + "</div><h3>" + esc(forfeit ? t.forfeit : win ? t.win : draw ? t.draw : t.lose) + "</h3>" +
      '<div class="vs"><div class="pl' + (win ? " w" : "") + '"><small>' + esc(myName()) + " (" + esc(t.you) + ")</small><b>" + esc(fmtS(a)) + "</b>" + (win && window.PIC ? "<i>" + PIC("crown") + "</i>" : "") + "</div>" +
      '<span class="vsT">vs</span><div class="pl' + (!win && !draw ? " w" : "") + '"><small>' + esc(on) + "</small><b>" + esc(fmtS(b)) + "</b>" + (!win && !draw && window.PIC ? "<i>" + PIC("crown") + "</i>" : "") + "</div></div>";
    if (S.gain) html += '<p class="lpts">' + esc(f(t.ptsGot, { n: "\u0001", t: fmt(S.ptsTotal) })).replace("\u0001", "<b>" + (+S.gain || 0) + "</b>") + "</p>";
    nf.forEach(function (fg) { html += '<div class="newFig">' + PFIG.svg(fg.id, "var(--p1,#9de5c8)") + "<div><b>" + esc(f(t.newFig, { f: PFIG.name(fg) })) + "</b><small>" + esc(t.newFigP) + "</small></div></div>"; });
    if (S.re.op && !S.oppGone) html += "<p>" + esc(f(t.rematchQ, { n: on })) + "</p>";
    var btns = [];
    if (S.bot) btns.push({ t: t.rematch, cls: "dGo", fn: function () { startBot(); } });
    else if (!S.oppGone) btns.push({ t: t.rematch, cls: "dGo", keep: true, fn: askRematch });
    btns.push({ t: t.home, cls: "ghost", fn: goHome });
    U().show(html, btns); vorbe();
  }
  function askRematch() {
    var t = x(); if (!S) return;
    S.re.me = true; send({ k: "re" });
    if (S.re.op && S.host) { S.re = {}; send({ k: "go", seed: seed(), n: myName() }); begin(S.lastSeed); return; }
    busy(t.rematchW, "", [{ t: t.home, cls: "ghost", fn: goHome }]); vorbe();
  }
  function goHome() { stopAll(); U().leave(); A.home(); }

  // ---------- Botul Pastelo (când nu e nimeni online; scris clar că e bot) ----------
  function startBot() {
    stopAll();
    S = { bot: true, kind: "bot", opp: { n: x().botName }, phase: "wait", oppS: 0, oppG: "", re: {}, bnext: 0 };
    A.botInit(S, DUR);
    begin(seedBot());
  }
  function seedBot() { var s = ""; for (var i = 0; i < 10; i++) s += "abcdefghijkmnpqrstuvwxyz23456789"[Math.floor(Math.random() * 32)]; return s; }
  function botStep() {}
  function botTick() {
    if (!S || !S.bot || S.phase !== "play" && S.phase !== "doneMe") return;
    var now = Date.now(); if (now < S.bnext) return;
    A.bot(S, DUR, now);
    drawHud();
    // cursă: botul a rezolvat grila înaintea ta
    if (A.race && S.botDone && !S.myDone) { S.oppDone = true; A.stopGame(); var gb = A.state(); S.myDone = true; S.myS = gb ? gb.score : S.myS; finish(); return; }
    if (S.phase === "doneMe" && now > S.end) { S.oppDone = true; finish(); }
  }

  function stopRoom() {
    if (S) { clearInterval(S.tick); clearTimeout(S.wait); clearTimeout(S.wGone); if (S.ch) { try { S.ch.untrack(); sb.removeChannel(S.ch); } catch (e) {} } }
    S = null; watchBar(false); cd(""); var h = document.getElementById("liveHud"); if (h) h.classList.remove("on");
    if (window.__presDuel) pres(true);
  }
  function stopAll() { leaveLobby(); stopRoom(); }

  // ---------- butonul din meniu + linkul ?live=COD ----------
  function init() {
    A = window.__liveGame;
    if (!A || !A.ready()) return setTimeout(init, 200);
    RS = A.rsKey || RS; XC = {};
    css(); hookEnd();
    var t = x();
    if (!document.getElementById("bLive")) {
      var b = document.createElement("button"); b.type = "button"; b.id = "bLive";
      b.innerHTML = '<span class="dR"><span class="dT" aria-hidden="true">' + thumb(0) + thumb(1) + '</span><span class="dX"><b></b><small></small></span></span><span class="dG"></span>';
      b.querySelector("b").textContent = t.btn; b.querySelector("small").textContent = t.sub; b.querySelector(".dG").textContent = PLAY[(window.PL && PL.code) || "ro"] || PLAY.en;
      b.onclick = function () { if (A.beforeOpen) A.beforeOpen(); openMenu(); };
      A.addButton(b);
    }
    var m = /[?&]live=([A-Za-z]{4})/.exec(location.search);
    if (m) {
      var hm = /[?&]host=1/.test(location.search), fw = /[?&]fw=([^&]+)/.exec(location.search), fwN = "";
      try { history.replaceState(null, "", location.pathname); } catch (e) {}
      try { fwN = fw ? nick(decodeURIComponent(fw[1])) : ""; } catch (e) {}
      setTimeout(function () {
        if (hm && window.PFRIENDS_HOST && fwN) window.PFRIENDS_HOST(m[1].toUpperCase(), fwN);
        else if (hm) window.__live.host(m[1].toUpperCase(), "");
        else if (!(window.PFRIENDS_JOIN && window.PFRIENDS_JOIN(m[1].toUpperCase()))) enterRoom(m[1].toUpperCase(), false, true);
      }, 600);
    }
    setTimeout(watch, 2500);
    // ieșirea din joc în timpul duelului (înapoi / acasă) închide camera
    addEventListener("pagehide", function () { if (S && (S.phase === "play" || S.phase === "count")) saveRs(true); stopAll(); });
    // pe telefon pagina poate fi închisă fără „pagehide” (aplicația pusă deoparte, tab închis din listă): notăm ieșirea când pagina se ascunde
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden" && S && (S.phase === "play" || S.phase === "count")) saveRs(true); });
    // revenire după reîncărcare / redeschidere: duelul încă se poate continua
    // ?resume=1: venit de pe altă pagină Pastelo cu „Revino în duel” → reintră direct, fără încă o întrebare
    var rq = /[?&]resume=1/.test(location.search);
    if (rq) { try { history.replaceState(null, "", location.pathname); } catch (e) {} }
    setTimeout(function () { if (S || m) return; if (rq) { var r0 = getRs(); if (r0) { resume(r0); return; } } askResume(); }, 900);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  window.__live = { open: openMenu, stop: stopAll, room: makeRoom,
    // pentru prieteni: gazda unei camere cu un cod ales; intrarea într-o cameră
    // html: fereastra proprie (provocare între prieteni: fără cod de cameră); onCancel: la „Anulează”
    host: function (c, waitText, html, onCancel) {
      stopAll(); enterRoom(c, true, true);
      if (html) { U().show(html + '<div class="spin"></div><p>' + esc(waitText || "") + "</p>", [{ t: x().cancel, cls: "ghost", fn: function () { stopAll(); if (onCancel) onCancel(); } }]); return; }
      if (waitText) { var p = document.querySelector("#duelMod .card p:last-of-type"); if (p) p.textContent = waitText; }
    },
    join: function (c, html) { stopAll(); enterRoom(c, false, true); if (html) U().show(html + '<div class="spin"></div>', [{ t: x().cancel, cls: "ghost", fn: stopAll }]); },
    code: code4, busy: function () { return !!(S || lobby); }, dbg: function () { return S && S.ch ? { me: myId, keys: Object.keys(S.ch.presenceState()), away: S.awayAt } : null; } };
})();
