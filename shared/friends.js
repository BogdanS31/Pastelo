/* Pastelo – prieteni și provocări la duel (Blocuri, Nuanțe).
   - Doar cu cont: fiecare cont are un cod de prieten de 6 caractere (și un link ?friend=COD).
   - Adaugi un prieten cu codul sau linkul lui → el acceptă → vă vedeți în listă (online acum, puncte de duel).
   - „Provoacă”: se creează o cameră de duel în jocul curent și prietenul primește provocarea pe loc
     (canalul lui personal „pastelo-u-<id>”) sau când deschide jocul (provocarea ține 10 minute) + notificare, dacă are memento-ul pornit.
   Pagina își pune înainte window.PFRIENDS_GAME = "blocuri" | "nuante" | "parking" | "fotbal" | "golf" | "biliard" | "xo" | "hub" (pagina principală: alegi jocul la „Provoacă”). Regula Pastelo: fără emoji. */
(function () {
  var GAME = window.PFRIENDS_GAME || "blocuri";
  function get(k, d) { try { var v = localStorage.getItem("pst_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  var TX = {
    ro: { t: "Prieteni", btn: "Prieteni", login: "Prietenii sunt legați de cont, ca să-i păstrezi pe orice dispozitiv.", loginB: "Conectează-te", myCode: "Codul tău de prieten", share: "Trimite linkul", shTxt: "Hai să fim prieteni pe Pastelo și să ne provocăm la dueluri! Codul meu: {c}", add: "Adaugă", addPh: "Codul prietenului", invites: "Provocări", req: "Cereri de prietenie", out: "Trimise", list: "Prietenii tăi", none: "Încă n-ai prieteni aici. Trimite-le codul tău sau scrie codul lor mai sus.", accept: "Acceptă", decline: "Refuză", wait: "așteaptă", challenge: "Provoacă", remove: "Șterge", online: "online acum", inGame: "joacă acum", pts: "{n} puncte de duel", sent: "Cerere trimisă lui {n}.", ok: "{n} e acum prietenul tău!", already: "Sunteți deja prieteni.", self: "Acesta e codul tău.", notfound: "Nu există niciun jucător cu acest cod.", limit: "Prea multe cereri. Încearcă mai târziu.", err: "Nu s-a putut acum. Verifică internetul.", invT: "{n} te provoacă!", invP: "Duel 1v1 la {g}. Intri acum?", invYes: "Intră în duel", invNo: "Nu acum", waitFor: "Așteptăm pe {n}…", declined: "{n} nu poate acum.", g_blocuri: "Blocuri", g_nuante: "Nuanțe", remQ: "Ștergi pe {n} din prieteni?", close: "Închide", friendLink: "Deschide linkul după ce te conectezi, ca să vă împrieteniți.", pick: "La ce joc îl provoci pe {n}?", s_blocuri: "mai multe puncte în 3 minute", s_nuante: "cine aranjează primul grila", decT: "{n} a refuzat provocarea", decP: "Poate altă dată. Poți provoca alt prieten.", rgT: "Ai un duel în desfășurare la {g}", rgP: "Cu {n}. Duelul mai durează {s}. Poți reveni oricând până atunci.", rgB: "Revino în duel", rgNo: "Renunță la duel", bot: "Botul Pastelo", sentT: "Provocare trimisă", sentP: "Ai provocat pe {n} la {g}.", joinT: "Intri în duel cu {n}", joinP: "Duel 1v1 la {g}.", canc: "{n} a anulat provocarea." },
    en: { t: "Friends", btn: "Friends", login: "Friends are tied to your account, so you keep them on any device.", loginB: "Sign in", myCode: "Your friend code", share: "Send the link", shTxt: "Let's be friends on Pastelo and challenge each other to duels! My code: {c}", add: "Add", addPh: "Friend's code", invites: "Challenges", req: "Friend requests", out: "Sent", list: "Your friends", none: "No friends here yet. Send them your code or type theirs above.", accept: "Accept", decline: "Decline", wait: "pending", challenge: "Challenge", remove: "Remove", online: "online now", inGame: "playing now", pts: "{n} duel points", sent: "Request sent to {n}.", ok: "{n} is now your friend!", already: "You're already friends.", self: "That's your own code.", notfound: "No player has this code.", limit: "Too many requests. Try again later.", err: "Couldn't do that now. Check your internet.", invT: "{n} challenges you!", invP: "Live duel in {g}. Join now?", invYes: "Join the duel", invNo: "Not now", waitFor: "Waiting for {n}…", declined: "{n} can't play right now.", g_blocuri: "Blocks", g_nuante: "Shades", remQ: "Remove {n} from your friends?", close: "Close", friendLink: "Open the link after you sign in to become friends.", pick: "Which game do you challenge {n} to?", s_blocuri: "most points in 3 minutes wins", s_nuante: "first to sort the grid wins", decT: "{n} declined your challenge", decP: "Maybe next time. You can challenge another friend.", rgT: "You have a {g} duel in progress", rgP: "Against {n}. The duel has {s} left. You can come back any time until then.", rgB: "Back to the duel", rgNo: "Give up the duel", bot: "Pastelo Bot", sentT: "Challenge sent", sentP: "You challenged {n} to {g}.", joinT: "Joining the duel with {n}", joinP: "Live duel in {g}.", canc: "{n} cancelled the challenge." },
    ru: { t: "Друзья", btn: "Друзья", login: "Друзья привязаны к аккаунту — они сохранятся на любом устройстве.", loginB: "Войти", myCode: "Ваш код друга", share: "Отправить ссылку", shTxt: "Давай дружить в Pastelo и вызывать друг друга на дуэли! Мой код: {c}", add: "Добавить", addPh: "Код друга", invites: "Вызовы", req: "Запросы в друзья", out: "Отправлены", list: "Ваши друзья", none: "Пока нет друзей. Отправьте им свой код или введите их код выше.", accept: "Принять", decline: "Отклонить", wait: "ожидает", challenge: "Вызвать", remove: "Удалить", online: "сейчас онлайн", inGame: "сейчас играет", pts: "{n} очков дуэли", sent: "Запрос отправлен: {n}.", ok: "{n} теперь ваш друг!", already: "Вы уже друзья.", self: "Это ваш собственный код.", notfound: "Игрока с таким кодом нет.", limit: "Слишком много запросов. Попробуйте позже.", err: "Сейчас не получилось. Проверьте интернет.", invT: "{n} вызывает вас!", invP: "Живая дуэль в {g}. Войти сейчас?", invYes: "Войти в дуэль", invNo: "Не сейчас", waitFor: "Ждём {n}…", declined: "{n} сейчас не может.", g_blocuri: "Блоки", g_nuante: "Оттенки", remQ: "Удалить {n} из друзей?", close: "Закрыть", friendLink: "Откройте ссылку после входа, чтобы подружиться.", pick: "В какую игру вызвать {n}?", s_blocuri: "больше очков за 3 минуты", s_nuante: "кто первым соберёт сетку", decT: "{n} отклонил(а) вызов", decP: "Может, в другой раз. Вызовите другого друга.", rgT: "У вас идёт дуэль: {g}", rgP: "С {n}. До конца дуэли {s}. Можно вернуться в любой момент до этого.", rgB: "Вернуться в дуэль", rgNo: "Сдаться", bot: "Бот Pastelo", sentT: "Вызов отправлен", sentP: "Вы вызвали {n}: {g}.", joinT: "Входим в дуэль с {n}", joinP: "Живая дуэль: {g}.", canc: "{n} отменил(а) вызов." },
    es: { t: "Amigos", btn: "Amigos", login: "Los amigos van con tu cuenta, así los tienes en cualquier dispositivo.", loginB: "Iniciar sesión", myCode: "Tu código de amigo", share: "Enviar el enlace", shTxt: "¡Seamos amigos en Pastelo y retémonos a duelos! Mi código: {c}", add: "Añadir", addPh: "Código del amigo", invites: "Retos", req: "Solicitudes de amistad", out: "Enviadas", list: "Tus amigos", none: "Aún no tienes amigos aquí. Envíales tu código o escribe el suyo arriba.", accept: "Aceptar", decline: "Rechazar", wait: "pendiente", challenge: "Retar", remove: "Quitar", online: "en línea", inGame: "jugando ahora", pts: "{n} puntos de duelo", sent: "Solicitud enviada a {n}.", ok: "¡{n} ya es tu amigo!", already: "Ya sois amigos.", self: "Ese es tu propio código.", notfound: "Ningún jugador tiene este código.", limit: "Demasiadas solicitudes. Inténtalo más tarde.", err: "No se pudo ahora. Revisa internet.", invT: "¡{n} te reta!", invP: "Duelo en vivo en {g}. ¿Entras ahora?", invYes: "Entrar al duelo", invNo: "Ahora no", waitFor: "Esperando a {n}…", declined: "{n} no puede ahora.", g_blocuri: "Bloques", g_nuante: "Tonos", remQ: "¿Quitar a {n} de tus amigos?", close: "Cerrar", friendLink: "Abre el enlace después de iniciar sesión para ser amigos.", pick: "¿A qué juego retas a {n}?", s_blocuri: "más puntos en 3 minutos", s_nuante: "quien ordena antes la cuadrícula", decT: "{n} rechazó tu reto", decP: "Quizás en otro momento. Puedes retar a otro amigo.", rgT: "Tienes un duelo de {g} en curso", rgP: "Contra {n}. Al duelo le quedan {s}. Puedes volver cuando quieras hasta entonces.", rgB: "Volver al duelo", rgNo: "Abandonar el duelo", bot: "Bot de Pastelo", sentT: "Reto enviado", sentP: "Retaste a {n} a {g}.", joinT: "Entrando al duelo con {n}", joinP: "Duelo en vivo en {g}.", canc: "{n} canceló el reto." },
    pt: { t: "Amigos", btn: "Amigos", login: "Os amigos ficam na sua conta, assim você os tem em qualquer dispositivo.", loginB: "Entrar", myCode: "Seu código de amigo", share: "Enviar o link", shTxt: "Vamos ser amigos no Pastelo e nos desafiar em duelos! Meu código: {c}", add: "Adicionar", addPh: "Código do amigo", invites: "Desafios", req: "Pedidos de amizade", out: "Enviados", list: "Seus amigos", none: "Ainda sem amigos aqui. Envie seu código ou digite o deles acima.", accept: "Aceitar", decline: "Recusar", wait: "pendente", challenge: "Desafiar", remove: "Remover", online: "online agora", inGame: "jogando agora", pts: "{n} pontos de duelo", sent: "Pedido enviado para {n}.", ok: "{n} agora é seu amigo!", already: "Vocês já são amigos.", self: "Esse é o seu próprio código.", notfound: "Nenhum jogador tem este código.", limit: "Pedidos demais. Tente mais tarde.", err: "Não foi possível agora. Verifique a internet.", invT: "{n} desafia você!", invP: "Duelo ao vivo em {g}. Entrar agora?", invYes: "Entrar no duelo", invNo: "Agora não", waitFor: "Esperando {n}…", declined: "{n} não pode agora.", g_blocuri: "Blocos", g_nuante: "Tons", remQ: "Remover {n} dos amigos?", close: "Fechar", friendLink: "Abra o link depois de entrar para virarem amigos.", pick: "Para qual jogo você desafia {n}?", s_blocuri: "mais pontos em 3 minutos", s_nuante: "quem ordena a grade primeiro", decT: "{n} recusou o desafio", decP: "Fica para outra vez. Você pode desafiar outro amigo.", rgT: "Você tem um duelo de {g} em andamento", rgP: "Contra {n}. O duelo ainda dura {s}. Você pode voltar a qualquer momento até lá.", rgB: "Voltar ao duelo", rgNo: "Desistir do duelo", bot: "Bot do Pastelo", sentT: "Desafio enviado", sentP: "Você desafiou {n} para {g}.", joinT: "Entrando no duelo com {n}", joinP: "Duelo ao vivo em {g}.", canc: "{n} cancelou o desafio." },
    fr: { t: "Amis", btn: "Amis", login: "Les amis sont liés à ton compte, tu les gardes sur tous tes appareils.", loginB: "Se connecter", myCode: "Ton code ami", share: "Envoyer le lien", shTxt: "Soyons amis sur Pastelo et défions-nous en duel ! Mon code : {c}", add: "Ajouter", addPh: "Code de l'ami", invites: "Défis", req: "Demandes d'ami", out: "Envoyées", list: "Tes amis", none: "Pas encore d'amis ici. Envoie-leur ton code ou écris le leur ci-dessus.", accept: "Accepter", decline: "Refuser", wait: "en attente", challenge: "Défier", remove: "Retirer", online: "en ligne", inGame: "joue en ce moment", pts: "{n} points de duel", sent: "Demande envoyée à {n}.", ok: "{n} est maintenant ton ami !", already: "Vous êtes déjà amis.", self: "C'est ton propre code.", notfound: "Aucun joueur n'a ce code.", limit: "Trop de demandes. Réessaie plus tard.", err: "Impossible pour l'instant. Vérifie internet.", invT: "{n} te défie !", invP: "Duel en direct à {g}. Tu viens ?", invYes: "Rejoindre le duel", invNo: "Pas maintenant", waitFor: "On attend {n}…", declined: "{n} ne peut pas maintenant.", g_blocuri: "Blocs", g_nuante: "Nuances", remQ: "Retirer {n} de tes amis ?", close: "Fermer", friendLink: "Ouvre le lien après t'être connecté pour devenir amis.", pick: "À quel jeu défies-tu {n} ?", s_blocuri: "le plus de points en 3 minutes", s_nuante: "le premier à ranger la grille", decT: "{n} a refusé ton défi", decP: "Une autre fois peut-être. Tu peux défier un autre ami.", rgT: "Tu as un duel {g} en cours", rgP: "Contre {n}. Le duel dure encore {s}. Tu peux revenir quand tu veux d'ici là.", rgB: "Revenir au duel", rgNo: "Abandonner le duel", bot: "Bot Pastelo", sentT: "Défi envoyé", sentP: "Tu as défié {n} à {g}.", joinT: "Tu rejoins le duel avec {n}", joinP: "Duel en direct à {g}.", canc: "{n} a annulé le défi." },
    de: { t: "Freunde", btn: "Freunde", login: "Freunde hängen an deinem Konto, so hast du sie auf jedem Gerät.", loginB: "Anmelden", myCode: "Dein Freundescode", share: "Link senden", shTxt: "Lass uns auf Pastelo Freunde werden und uns zu Duellen herausfordern! Mein Code: {c}", add: "Hinzufügen", addPh: "Code des Freundes", invites: "Herausforderungen", req: "Freundschaftsanfragen", out: "Gesendet", list: "Deine Freunde", none: "Noch keine Freunde hier. Schick ihnen deinen Code oder gib ihren oben ein.", accept: "Annehmen", decline: "Ablehnen", wait: "ausstehend", challenge: "Herausfordern", remove: "Entfernen", online: "gerade online", inGame: "spielt gerade", pts: "{n} Duellpunkte", sent: "Anfrage an {n} gesendet.", ok: "{n} ist jetzt dein Freund!", already: "Ihr seid schon Freunde.", self: "Das ist dein eigener Code.", notfound: "Kein Spieler hat diesen Code.", limit: "Zu viele Anfragen. Versuch es später.", err: "Gerade nicht möglich. Prüfe dein Internet.", invT: "{n} fordert dich heraus!", invP: "Live-Duell in {g}. Jetzt beitreten?", invYes: "Zum Duell", invNo: "Nicht jetzt", waitFor: "Warte auf {n}…", declined: "{n} kann gerade nicht.", g_blocuri: "Blöcke", g_nuante: "Farbtöne", remQ: "{n} aus deinen Freunden entfernen?", close: "Schließen", friendLink: "Öffne den Link nach der Anmeldung, um Freunde zu werden.", pick: "Zu welchem Spiel forderst du {n} heraus?", s_blocuri: "die meisten Punkte in 3 Minuten", s_nuante: "wer zuerst das Raster ordnet", decT: "{n} hat die Herausforderung abgelehnt", decP: "Vielleicht ein andermal. Fordere einen anderen Freund heraus.", rgT: "Du hast ein laufendes {g}-Duell", rgP: "Gegen {n}. Das Duell dauert noch {s}. Du kannst bis dahin jederzeit zurückkommen.", rgB: "Zurück zum Duell", rgNo: "Duell aufgeben", bot: "Pastelo-Bot", sentT: "Herausforderung gesendet", sentP: "Du hast {n} zu {g} herausgefordert.", joinT: "Du trittst dem Duell mit {n} bei", joinP: "Live-Duell in {g}.", canc: "{n} hat die Herausforderung zurückgezogen." },
    it: { t: "Amici", btn: "Amici", login: "Gli amici sono legati al tuo account, così li hai su ogni dispositivo.", loginB: "Accedi", myCode: "Il tuo codice amico", share: "Invia il link", shTxt: "Diventiamo amici su Pastelo e sfidiamoci a duello! Il mio codice: {c}", add: "Aggiungi", addPh: "Codice dell'amico", invites: "Sfide", req: "Richieste di amicizia", out: "Inviate", list: "I tuoi amici", none: "Ancora nessun amico qui. Invia il tuo codice o scrivi il loro qui sopra.", accept: "Accetta", decline: "Rifiuta", wait: "in attesa", challenge: "Sfida", remove: "Rimuovi", online: "online ora", inGame: "sta giocando", pts: "{n} punti duello", sent: "Richiesta inviata a {n}.", ok: "{n} ora è tuo amico!", already: "Siete già amici.", self: "Questo è il tuo codice.", notfound: "Nessun giocatore ha questo codice.", limit: "Troppe richieste. Riprova più tardi.", err: "Non è stato possibile ora. Controlla internet.", invT: "{n} ti sfida!", invP: "Duello dal vivo a {g}. Entri ora?", invYes: "Entra nel duello", invNo: "Non ora", waitFor: "Aspettiamo {n}…", declined: "{n} ora non può.", g_blocuri: "Blocchi", g_nuante: "Tonalità", remQ: "Rimuovere {n} dagli amici?", close: "Chiudi", friendLink: "Apri il link dopo aver effettuato l'accesso per diventare amici.", pick: "A quale gioco sfidi {n}?", s_blocuri: "più punti in 3 minuti", s_nuante: "chi ordina prima la griglia", decT: "{n} ha rifiutato la sfida", decP: "Magari un'altra volta. Puoi sfidare un altro amico.", rgT: "Hai un duello a {g} in corso", rgP: "Contro {n}. Il duello dura ancora {s}. Puoi tornare quando vuoi fino ad allora.", rgB: "Torna al duello", rgNo: "Abbandona il duello", bot: "Bot Pastelo", sentT: "Sfida inviata", sentP: "Hai sfidato {n} a {g}.", joinT: "Entri nel duello con {n}", joinP: "Duello dal vivo a {g}.", canc: "{n} ha annullato la sfida." }
  };
  // v322: provocarea din meniul de duel, la toate cele șase jocuri online
  var MORE = {
    ro: {"how": "Cum merge?", "chT": "Provoacă un prieten", "chL": "Trimite un link", "chA": "Adaugă prieteni", "chN": "Trimite-i un link. Intră direct, fără cont.", "g_parking": "Parking", "s_parking": "cine termină primul trei parcări", "g_fotbal": "Fotbal", "s_fotbal": "primul la 3 goluri", "p_fotbal": "Pe rând, cu 30 de secunde pe mutare. Împingi ghemul în buzunarul celuilalt. Câștigă cine dă primul 3 goluri.", "g_golf": "Golf", "s_golf": "cinci gropi, cât mai puține lovituri", "g_biliard": "Biliard", "s_biliard": "opt bile, pe rând", "g_xo": "XO", "s_xo": "trei la rând", "p_golf": "Aceleași cinci gropi pentru amândoi, în același timp. Câștigă cine lovește mai puțin.", "p_biliard": "Pe rând, cu 40 de secunde pe lovitură. Întâi bagi bilele din grupa ta, iar la urmă neagra.", "p_xo": "Pe rând, cu 30 de secunde pe mutare. Câștigă cine pune primul trei la rând."},
    en: {"how": "How does it work?", "chT": "Challenge a friend", "chL": "Send a link", "chA": "Add friends", "chN": "Send a link. They join right away, no account needed.", "g_parking": "Parking", "s_parking": "first to finish three car parks", "g_fotbal": "Football", "s_fotbal": "first to 3 goals", "p_fotbal": "Taking turns, 30 seconds per move. Push the yarn into the other pocket. First to 3 goals wins.", "g_golf": "Golf", "s_golf": "five holes, fewest shots", "g_biliard": "Billiards", "s_biliard": "eight-ball, taking turns", "g_xo": "XO", "s_xo": "three in a row", "p_golf": "The same five holes for both of you, at the same time. Fewest shots wins.", "p_biliard": "Take turns, 40 seconds per shot. Pot your own group first, then the black.", "p_xo": "Take turns, 30 seconds per move. First to get three in a row wins."},
    ru: {"how": "Как это работает?", "chT": "Вызвать друга", "chL": "Отправить ссылку", "chA": "Добавить друзей", "chN": "Отправьте ссылку: друг войдёт сразу, без аккаунта.", "g_parking": "Парковка", "s_parking": "кто первым пройдёт три парковки", "g_fotbal": "Футбол", "s_fotbal": "до трёх голов", "p_fotbal": "По очереди, 30 секунд на ход. Загоните клубок в карман соперника. Побеждает тот, кто первым забьёт 3 гола.", "g_golf": "Гольф", "s_golf": "пять лунок, меньше ударов", "g_biliard": "Бильярд", "s_biliard": "восьмёрка, по очереди", "g_xo": "XO", "s_xo": "три в ряд", "p_golf": "Одни и те же пять лунок для обоих, одновременно. Побеждает тот, у кого меньше ударов.", "p_biliard": "По очереди, 40 секунд на удар. Сначала шары своей группы, в конце чёрный.", "p_xo": "По очереди, 30 секунд на ход. Побеждает тот, кто первым соберёт три в ряд."},
    es: {"how": "¿Cómo funciona?", "chT": "Retar a un amigo", "chL": "Enviar un enlace", "chA": "Añadir amigos", "chN": "Envía un enlace. Entra al momento, sin cuenta.", "g_parking": "Parking", "s_parking": "quien termina antes tres aparcamientos", "g_fotbal": "Fútbol", "s_fotbal": "el primero en marcar 3 goles", "p_fotbal": "Por turnos, con 30 segundos por jugada. Mete el ovillo en el bolsillo del otro. Gana quien marque antes 3 goles.", "g_golf": "Golf", "s_golf": "cinco hoyos, menos golpes", "g_biliard": "Billar", "s_biliard": "bola ocho, por turnos", "g_xo": "XO", "s_xo": "tres en raya", "p_golf": "Los mismos cinco hoyos para los dos, a la vez. Gana quien da menos golpes.", "p_biliard": "Por turnos, 40 segundos por tiro. Primero las bolas de tu grupo y al final la negra.", "p_xo": "Por turnos, 30 segundos por jugada. Gana quien haga antes tres en raya."},
    pt: {"how": "Como funciona?", "chT": "Desafiar um amigo", "chL": "Enviar um link", "chA": "Adicionar amigos", "chN": "Envie um link. Seu amigo entra na hora, sem conta.", "g_parking": "Parking", "s_parking": "quem termina primeiro três vagas", "g_fotbal": "Futebol", "s_fotbal": "quem fizer 3 gols primeiro", "p_fotbal": "Um de cada vez, com 30 segundos por jogada. Coloque o novelo no bolso do outro. Ganha quem fizer 3 gols primeiro.", "g_golf": "Golfe", "s_golf": "cinco buracos, menos tacadas", "g_biliard": "Bilhar", "s_biliard": "bola oito, por turnos", "g_xo": "XO", "s_xo": "três em linha", "p_golf": "Os mesmos cinco buracos para os dois, ao mesmo tempo. Ganha quem der menos tacadas.", "p_biliard": "Por turnos, 40 segundos por tacada. Primeiro as bolas do seu grupo e no fim a preta.", "p_xo": "Por turnos, 30 segundos por jogada. Ganha quem fizer primeiro três em linha."},
    fr: {"how": "Comment ça marche ?", "chT": "Défier un ami", "chL": "Envoyer un lien", "chA": "Ajouter des amis", "chN": "Envoie un lien. Ton ami entre tout de suite, sans compte.", "g_parking": "Parking", "s_parking": "le premier à finir trois parkings", "g_fotbal": "Football", "s_fotbal": "le premier à 3 buts", "p_fotbal": "Chacun son tour, 30 secondes par coup. Pousse la pelote dans la poche de l'autre. Le premier à 3 buts gagne.", "g_golf": "Golf", "s_golf": "cinq trous, le moins de coups", "g_biliard": "Billard", "s_biliard": "jeu de la 8, chacun son tour", "g_xo": "XO", "s_xo": "trois à la suite", "p_golf": "Les cinq mêmes trous pour vous deux, en même temps. Le moins de coups gagne.", "p_biliard": "Chacun son tour, 40 secondes par coup. D'abord les billes de ton groupe, puis la noire.", "p_xo": "Chacun son tour, 30 secondes par coup. Le premier à en aligner trois gagne."},
    de: {"how": "Wie geht das?", "chT": "Freund herausfordern", "chL": "Link senden", "chA": "Freunde hinzufügen", "chN": "Schick einen Link. Dein Freund ist sofort dabei, ohne Konto.", "g_parking": "Parking", "s_parking": "wer zuerst drei Parkplätze schafft", "g_fotbal": "Fußball", "s_fotbal": "wer zuerst 3 Tore hat", "p_fotbal": "Abwechselnd, 30 Sekunden pro Zug. Schieb das Knäuel in die Tasche des anderen. Wer zuerst 3 Tore schießt, gewinnt.", "g_golf": "Golf", "s_golf": "fünf Bahnen, wenigste Schläge", "g_biliard": "Billard", "s_biliard": "Acht-Ball, abwechselnd", "g_xo": "XO", "s_xo": "drei in einer Reihe", "p_golf": "Dieselben fünf Bahnen für euch beide, gleichzeitig. Wer weniger Schläge braucht, gewinnt.", "p_biliard": "Abwechselnd, 40 Sekunden pro Stoß. Erst die Kugeln deiner Gruppe, zuletzt die schwarze.", "p_xo": "Abwechselnd, 30 Sekunden pro Zug. Wer zuerst drei in einer Reihe hat, gewinnt."},
    it: {"how": "Come funziona?", "chT": "Sfida un amico", "chL": "Invia un link", "chA": "Aggiungi amici", "chN": "Invia un link. Entra subito, senza account.", "g_parking": "Parking", "s_parking": "chi finisce prima tre parcheggi", "g_fotbal": "Calcio", "s_fotbal": "chi segna prima 3 gol", "p_fotbal": "A turno, 30 secondi per mossa. Spingi il gomitolo nella tasca dell'altro. Vince chi segna per primo 3 gol.", "g_golf": "Golf", "s_golf": "cinque buche, meno colpi", "g_biliard": "Biliardo", "s_biliard": "palla otto, a turno", "g_xo": "XO", "s_xo": "tre in fila", "p_golf": "Le stesse cinque buche per tutti e due, nello stesso momento. Vince chi fa meno colpi.", "p_biliard": "A turno, 40 secondi per colpo. Prima le bilie del tuo gruppo, alla fine la nera.", "p_xo": "A turno, 30 secondi per mossa. Vince chi ne mette prima tre in fila."}
  };
  Object.keys(MORE).forEach(function (l) { for (var k in MORE[l]) TX[l][k] = MORE[l][k]; });
  // provocare trimisă de pe pagina principală: id-ul ei vine în link (&inv=), citit înainte ca duelul să curețe adresa
  var INV0 = /[?&]inv=(\d+)/.exec(location.search), FW0 = /[?&]fw=([^&]+)/.exec(location.search), FU0 = /[?&]fu=([0-9a-f-]{36})/.exec(location.search), JN0 = /[?&]jn=([^&]+)/.exec(location.search);
  function x() { var c = (window.PL && PL.code) || "ro"; return TX[c] || TX.en; }
  function f(s, o) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return o[k] == null ? "" : o[k]; }); }
  function esc(t) { var d = document.createElement("i"); d.textContent = String(t == null ? "" : t); return d.innerHTML; }
  function go(u) { if (window.PLEAVE) PLEAVE(u); else location.href = u; }
  function UI() { return window.__duelUI || window.PDUELUI; }
  function signed() { try { return !!localStorage.getItem("pastelo_sb_auth"); } catch (e) { return false; } }

  // pictograma „prieteni”: doi jeleuri, desenați (fără emoji)
  var ICON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 19.5v-2.2c0-2.6 2.1-4.6 4.7-4.6h1.6c2.6 0 4.7 2 4.7 4.6v2.2"/><circle cx="9" cy="8" r="3.3"/><path d="M15.6 12.9h.6c2.4 0 4.3 1.9 4.3 4.3v2.3"/><path d="M15 4.9a3.1 3.1 0 0 1 0 6"/></svg>';

  // pictogramele jocurilor pentru alegerea jocului (aceleași forme ca pe pagina principală)
  var IC_B = '<i class="frGi frGb">' + ["#7ec8e3", "#9de5c8", "", "#a6a1e8", "#9de5c8", "#ffb2c8", "", "#ffe28a", "#ffc49a"].map(function (c) { return '<i style="background:' + (c || "transparent") + '"></i>'; }).join("") + "</i>";
  var IC_N = '<i class="frGi frGn">' + ["#f6b8cf", "#f9d3a6", "#b9d9f6", "#c9e9b8"].map(function (c) { return '<i style="background:' + c + '"></i>'; }).join("") + "</i>";
  function sv(h) { return '<i class="frGi frGs1"><svg viewBox="0 0 28 28" aria-hidden="true">' + h + "</svg></i>"; }
  var ICS = { blocuri: IC_B, nuante: IC_N,
    parking: sv('<rect x="3" y="3" width="10" height="22" rx="4" fill="#f58ea0"/><rect x="5" y="8" width="6" height="5" rx="1.6" fill="#fff" opacity=".8"/><rect x="15" y="3" width="10" height="22" rx="4" fill="#8fc6f0"/><rect x="17" y="8" width="6" height="5" rx="1.6" fill="#fff" opacity=".8"/>'),
    fotbal: sv('<rect x="1" y="1" width="26" height="26" rx="7" fill="#b5e4cd"/><circle cx="10.5" cy="17.3" r="8.2" fill="#ef7f97"/><circle cx="10.5" cy="16.5" r="7.7" fill="#ffa9bb"/><circle cx="10.5" cy="16.5" r="5.6" fill="#ffd9e1"/><circle cx="8.5" cy="15.8" r="1.0" fill="#9b3f5a"/><circle cx="12.5" cy="15.8" r="1.0" fill="#9b3f5a"/><path d="M8.9 18.1q1.6 1.6 3.3 0" fill="none" stroke="#9b3f5a" stroke-width="1.0" stroke-linecap="round"/><circle cx="21" cy="9" r="4.2" fill="#ffe08a" stroke="#d99a24" stroke-width="0.4"/><path d="M17.9 8.2q3.2 -3.2 6.3 0M17.4 9.8q3.6 -3.4 7.1 0M18.5 11.6q2.5 -2.9 5.0 0" fill="none" stroke="#eeb23c" stroke-width="0.5" stroke-linecap="round"/>'),
    golf: sv('<rect x="1" y="1" width="26" height="26" rx="7" fill="#c1e6b4"/><circle cx="19" cy="20" r="4" fill="#4b4360"/><path d="M19 20V6l-8 3 8 3" fill="#f58ea0" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/><circle cx="8" cy="20" r="3.4" fill="#fff"/>'),
    biliard: sv('<circle cx="10" cy="17" r="8" fill="#f5c65b"/><circle cx="10" cy="17" r="3.6" fill="#fff"/><circle cx="20" cy="10" r="7" fill="#4b4360"/><circle cx="20" cy="10" r="3" fill="#fff"/>'),
    xo: sv('<path d="M4 6l9 9M13 6l-9 9" stroke="#f58ea0" stroke-width="3.6" stroke-linecap="round"/><circle cx="19.5" cy="18.5" r="5" fill="none" stroke="#7ab8e8" stroke-width="3.6"/>') };
  // desenul meniului de duel, al fiecărui joc: a = jucătorul din stânga, b = cel din dreapta, m = ce stă între ei (96 × 56)
  function cub(l, dx, c) { return l.map(function (q, i) { return '<rect x="' + (dx + q[0] * 13) + '" y="' + (8 + q[1] * 13) + '" width="12" height="12" rx="3.6" fill="' + c[i % c.length] + '"/>'; }).join(""); }
  function auto(x0, c, d, r) { return '<g transform="rotate(' + r + " " + (x0 + 12) + ' 28)"><rect x="' + x0 + '" y="5" width="24" height="46" rx="9" fill="' + d + '"/><rect x="' + (x0 + 1.5) + '" y="5" width="21" height="44" rx="8" fill="' + c + '"/><path d="M' + (x0 + 4) + ' 20q8-5 16 0l-1.5 6h-13z" fill="#4b4360"/><rect x="' + (x0 + 5) + '" y="37" width="14" height="5" rx="2" fill="#4b4360"/><rect x="' + (x0 + 6) + '" y="27.5" width="12" height="8" rx="2.5" fill="#fff" opacity=".45"/><circle cx="' + (x0 + 5.5) + '" cy="8.5" r="2" fill="#fff3c0"/><circle cx="' + (x0 + 18.5) + '" cy="8.5" r="2" fill="#fff3c0"/></g>'; }
  function fata(x0, y0) { return '<circle cx="' + (x0 - 4.5) + '" cy="' + y0 + '" r="1.9" fill="#4b4360"/><circle cx="' + (x0 + 4.5) + '" cy="' + y0 + '" r="1.9" fill="#4b4360"/><path d="M' + (x0 - 3.5) + " " + (y0 + 4) + 'q3.5 3.6 7 0" fill="none" stroke="#4b4360" stroke-width="1.8" stroke-linecap="round"/>'; }
  var DUO = {
    parking: { a: auto(16, "#f58ea0", "#d9697f", 14), b: auto(56, "#8fc6f0", "#5f9fd0", -14) },
    blocuri: { a: cub([[0, 0], [0, 1], [0, 2], [1, 2]], 14, ["#f6a9bd", "#ffc285"]), b: cub([[1, 0], [1, 1], [0, 1], [0, 2]], 56, ["#7ec8e3", "#a6a1e8"]) },
    nuante: { a: cub([[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]], 12, ["#ffd1e0", "#ffc4b0", "#fba9c0", "#ffae8f", "#ee86a6", "#f79274"]), b: cub([[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]], 58, ["#c4f0e2", "#c2e2fb", "#92dcc6", "#97c6f3", "#62c2a8", "#709fe4"]) },
    fotbal: { a: '<circle cx="23" cy="31.8" r="18" fill="#ef7f97"/><circle cx="23" cy="30" r="16.9" fill="#ffa9bb"/><circle cx="23" cy="30" r="12.2" fill="#ffd9e1"/><circle cx="18.7" cy="28.6" r="2.2" fill="#9b3f5a"/><circle cx="27.3" cy="28.6" r="2.2" fill="#9b3f5a"/><path d="M19.4 33.6q3.6 3.6 7.2 0" fill="none" stroke="#9b3f5a" stroke-width="1.6" stroke-linecap="round"/>', b: '<circle cx="86.8" cy="30.0" r="3.2" fill="#5fbf9b"/><circle cx="84.9" cy="36.9" r="3.2" fill="#5fbf9b"/><circle cx="79.9" cy="41.9" r="3.2" fill="#5fbf9b"/><circle cx="73.0" cy="43.8" r="3.2" fill="#5fbf9b"/><circle cx="66.1" cy="41.9" r="3.2" fill="#5fbf9b"/><circle cx="61.1" cy="36.9" r="3.2" fill="#5fbf9b"/><circle cx="59.2" cy="30.0" r="3.2" fill="#5fbf9b"/><circle cx="61.1" cy="23.1" r="3.2" fill="#5fbf9b"/><circle cx="66.1" cy="18.1" r="3.2" fill="#5fbf9b"/><circle cx="73.0" cy="16.2" r="3.2" fill="#5fbf9b"/><circle cx="79.9" cy="18.1" r="3.2" fill="#5fbf9b"/><circle cx="84.9" cy="23.1" r="3.2" fill="#5fbf9b"/><circle cx="73" cy="31.6" r="16" fill="#5fbf9b"/><circle cx="73" cy="30" r="15.0" fill="#9be3c6"/><circle cx="73" cy="30" r="10.9" fill="#d5f6e8"/><circle cx="69.2" cy="28.7" r="1.9" fill="#2d7a5e"/><circle cx="76.8" cy="28.7" r="1.9" fill="#2d7a5e"/><path d="M69.8 33.2q3.2 3.2 6.4 0" fill="none" stroke="#2d7a5e" stroke-width="1.4" stroke-linecap="round"/>', m: '<circle cx="48" cy="38" r="7" fill="#ffe08a" stroke="#d99a24" stroke-width="0.7"/><path d="M42.8 36.6q5.2 -5.2 10.5 0M42.0 39.4q6.0 -5.6 11.9 0M43.8 42.3q4.2 -4.9 8.4 0" fill="none" stroke="#eeb23c" stroke-width="0.9" stroke-linecap="round"/>' },
    golf: { a: '<circle cx="22" cy="36" r="15" fill="#fff" stroke="#ddd5e6" stroke-width="1.5"/>' + fata(22, 34), b: '<circle cx="74" cy="36" r="15" fill="#a9d2f7"/>' + fata(74, 34), m: '<ellipse cx="48" cy="50" rx="9" ry="3.6" fill="#4b4360"/><path d="M48 50V7" stroke="#cfc6dc" stroke-width="2.6" stroke-linecap="round"/><path d="M49 7l14 5.5L49 18z" fill="#f58ea0"/>' },
    biliard: { a: '<circle cx="28" cy="30" r="19" fill="#f0788c"/><circle cx="28" cy="30" r="9.5" fill="#fff"/><path d="M26 26.5l3-2v11" fill="none" stroke="#4b4360" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>', b: '<circle cx="68" cy="30" r="19" fill="#fff"/><path d="M50.5 22.5a19 19 0 0 1 35 0v15a19 19 0 0 1-35 0z" fill="#6aaee6"/><circle cx="68" cy="30" r="9.5" fill="#fff"/><path d="M65 27.2a3.1 3.1 0 1 1 5.4 2L65 35.2h6.2" fill="none" stroke="#4b4360" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' },
    xo: { a: '<path d="M14 14l28 28M42 14L14 42" stroke="#f58ea0" stroke-width="9" stroke-linecap="round"/>', b: '<circle cx="69" cy="28" r="15" fill="none" stroke="#7ab8e8" stroke-width="9"/>' }
  };
  function duo(g) { var d = DUO[g || GAME]; return d ? '<svg class="duo1" viewBox="0 0 96 56" aria-hidden="true">' + (d.m ? '<g class="dm">' + d.m + "</g>" : "") + '<g class="da">' + d.a + '</g><g class="db">' + d.b + "</g></svg>" : ""; }
  function IC(g) { return ICS[g] || IC_B; }
  var sb = null, me = null, chMine = null, DATA = null;
  function client() {
    if (!window.PACC || !PACC.client) return Promise.reject(new Error("no_acc"));
    return PACC.client().then(function (c) { sb = c; return sb.auth.getSession(); }).then(function (r) { var s = r && r.data && r.data.session; me = s ? s.user.id : null; if (!me) throw new Error("not_signed_in"); return sb; });
  }
  function rpc(fn, args) { return client().then(function () { return sb.rpc(fn, args || {}); }).then(function (r) { if (r.error) throw r.error; return r.data; }); }

  // ---------- butonul din meniu ----------
  function css() {
    if (document.getElementById("frCss")) return;
    var st = document.createElement("style"); st.id = "frCss";
    st.textContent =
      "#frBtn{position:relative;color:var(--ink,#3d3550)}#frBtn .frN{position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#ff8fa3;color:#fff;font:900 11px/18px Nunito,sans-serif;display:none}#frBtn .frN.on{display:block}" +
      "#duelMod .fr{text-align:left}#duelMod .fr h4{margin:14px 0 6px;font-size:13px;color:var(--mut,#8a8398);font-weight:800;text-transform:none}" +
      "#duelMod .frCode{display:flex;align-items:center;justify-content:space-between;gap:8px;background:var(--bg,#fbf7f2);border-radius:14px;padding:8px 8px 8px 12px}#duelMod .frCode b{font-size:22px;letter-spacing:4px;font-weight:900;color:var(--ink,#3d3550)}" +
      "#duelMod .frMini{border:0;border-radius:11px;padding:8px 12px;font:800 13px Nunito,sans-serif;background:var(--cell,#efe9f5);color:var(--ink,#3d3550);cursor:pointer;white-space:nowrap}#duelMod .frMini.go{background:linear-gradient(90deg,var(--p4),var(--p0));color:#3d3550}" +
      "#duelMod .frAdd{display:flex;gap:6px;margin-top:8px}#duelMod .frAdd input{flex:1;min-width:0;font:900 16px Nunito,sans-serif;letter-spacing:3px;text-transform:uppercase;border:2px solid var(--cell,#efe9f5);border-radius:12px;padding:8px 10px;background:var(--card,#fff);color:var(--ink,#3d3550)}#duelMod .frAdd input::placeholder{letter-spacing:0;text-transform:none;font-size:14px;font-weight:700}" +
      "#duelMod .frRow{display:flex;align-items:center;gap:10px;padding:8px;border-radius:14px;background:var(--bg,#fbf7f2);margin-bottom:6px}#duelMod .frRow svg.fg{width:34px;height:38px;flex:none}#duelMod .frRow .nm{flex:1;min-width:0}#duelMod .frRow .nm b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--ink,#3d3550)}#duelMod .frRow .nm small{display:block;font-size:12px;color:var(--mut,#8a8398);font-weight:700}" +
      "#duelMod .frRow .on{color:#3fae7a}#duelMod .frRow .on:before{content:'';display:inline-block;width:7px;height:7px;border-radius:50%;background:#5cc98a;margin-right:5px;vertical-align:1px}" +
      "#duelMod .frX{border:0;background:none;color:var(--mut,#8a8398);font:800 12px Nunito,sans-serif;cursor:pointer;padding:4px}#duelMod .big.frSm{padding:10px 14px;min-height:0;font-size:15px;border-radius:14px}#duelMod .frGs{display:grid;gap:8px;margin:12px 0 8px}#duelMod .frG{display:flex;align-items:center;gap:10px;width:100%;border:0;border-radius:16px;padding:8px 12px;text-align:left;cursor:pointer;color:#3d3550;font-family:Nunito,sans-serif;box-shadow:0 4px 0 rgba(61,53,80,.10);transition:transform .15s}#duelMod .frG:active{transform:translateY(2px) scale(.98)}#duelMod .frG b{display:block;font-size:16px;font-weight:900}#duelMod .frG small{display:block;font-size:12px;font-weight:700;opacity:.72}" +
      "#duelMod .frG-blocuri{background:linear-gradient(135deg,#d6f0f8,#e4e0fc)}#duelMod .frG-nuante{background:linear-gradient(90deg,#ffd1e0,#ffe2b8,#d9f2c4,#c9ecf5,#d8d2fb)}" +
      "#duelMod .frGi{flex:none;display:grid;gap:2px;width:38px;height:38px;padding:5px;border-radius:11px;background:rgba(255,255,255,.75)}#duelMod .frGb{grid-template-columns:repeat(3,1fr)}#duelMod .frGn{grid-template-columns:repeat(2,1fr)}#duelMod .frGi i{border-radius:3px}#duelMod .frGn i{border-radius:5px}" +
      "#duelMod .frG:hover .frGb i:nth-child(odd){transform:scale(.85)}#duelMod .frGi i{transition:transform .25s}#duelMod .frG:hover .frGn i:nth-child(1){transform:translate(100%,0)}#duelMod .frG:hover .frGn i:nth-child(2){transform:translate(-100%,0)}" +
      "#duelMod .frInvIc{height:auto;margin-bottom:6px}#duelMod .frInvIc .frGi{width:68px;height:68px;padding:9px;gap:4px;border-radius:18px;margin:0 auto;background:var(--cell,#efe9f5);box-shadow:0 4px 10px rgba(60,40,90,.12)}#duelMod .frInvIc .frGb i{border-radius:5px;animation:frBl 2.6s infinite}#duelMod .frInvIc .frGn i{border-radius:9px}#duelMod .frInvIc .frGn i:nth-child(1){animation:frSa 2.6s infinite}#duelMod .frInvIc .frGn i:nth-child(4){animation:frSb 2.6s infinite}" +
      "#duelMod .frInvIc .frGb i:nth-child(2){animation-delay:.1s}#duelMod .frInvIc .frGb i:nth-child(4){animation-delay:.2s}#duelMod .frInvIc .frGb i:nth-child(5){animation-delay:.3s}#duelMod .frInvIc .frGb i:nth-child(6){animation-delay:.4s}#duelMod .frInvIc .frGb i:nth-child(8){animation-delay:.5s}#duelMod .frInvIc .frGb i:nth-child(9){animation-delay:.6s}" +
      "@keyframes frSp{to{transform:rotate(360deg)}}@keyframes frBl{0%,10%{transform:scale(.4);opacity:.3}25%,75%{transform:scale(1);opacity:1}90%,100%{transform:scale(.4);opacity:.3}}@keyframes frSa{0%,30%{transform:none}50%,80%{transform:translate(calc(100% + 4px),calc(100% + 4px))}}@keyframes frSb{0%,30%{transform:none}50%,80%{transform:translate(calc(-100% - 4px),calc(-100% - 4px))}}" +
      "#duelMod .card .big.frYes-blocuri{background:linear-gradient(135deg,#bfe6f3,#d4cdfb)!important}#duelMod .card .big.frYes-nuante{background:linear-gradient(90deg,#ffd1e0,#ffe2b8,#d9f2c4,#c9ecf5,#d8d2fb)!important}" +
      "#duelMod .frEmpty{color:var(--mut,#8a8398);font-size:13px;font-weight:700;margin:4px 0}#duelMod .frMsg{min-height:18px;font-size:13px;font-weight:800;margin:6px 0 0;color:var(--ink,#3d3550)}" +
      "#duelMod .frGs1{display:block;padding:4px}#duelMod .frGs1 svg{display:block;width:100%;height:100%}#duelMod .frInvIc .frGs1{padding:9px}#duelMod .frInvIc .frGs1 svg{width:100%;height:100%;filter:none}#duelMod .frG-parking{background:#e6e0f4}#duelMod .frG-fotbal{background:#dcf1e6}#duelMod .frG-golf{background:#d9f0ce}#duelMod .frG-biliard{background:#cdebe0}#duelMod .frG-xo{background:#ffe3e8}";
    st.textContent += "#duelMod .big:has(.frS){display:flex!important;align-items:center;justify-content:center;gap:9px}#duelMod .frS{display:inline-flex;align-items:center;flex:none}#duelMod .frS .frP{width:30px;height:24px}#duelMod .frS .fg{width:28px;height:28px;padding:2px;box-sizing:border-box;border-radius:50%;background:#fff;box-shadow:0 0 0 1.5px rgba(61,53,80,.12)}#duelMod .frS .fg+.fg{margin-left:-9px}";
    st.textContent = st.textContent.replace(/#duelMod/g, ":is(#duelMod,#netMod)");   // netMod: fereastra de duel din Golf, Biliard și XO
    document.head.appendChild(st);
  }
  function addButton() {
    if (!/^(hub|blocuri|nuante)$/.test(GAME)) return;   // în celelalte jocuri, prietenii stau în meniul de duel
    var b = document.getElementById("frBtn");
    if (!b) {
      b = document.createElement("button"); b.className = "ico"; b.id = "frBtn"; b.type = "button";
      if (GAME === "hub") {
        var sb2 = document.getElementById("setBtn"); if (!sb2) return;
        sb2.parentNode.insertBefore(b, sb2);
      } else {
        var st = document.getElementById(GAME === "blocuri" ? "mset" : "mSet"); if (!st) return;
        var w = document.createElement("div"); w.style.cssText = "display:flex;gap:8px;align-items:center";
        st.parentNode.insertBefore(w, st); w.appendChild(b); w.appendChild(st);
      }
    }
    // butonul poate fi deja în pagină (pagina principală îl are direct în HTML): îi punem doar pictograma și acțiunea
    if (!b.querySelector("svg")) b.innerHTML = ICON;
    if (!b.querySelector(".frN")) b.insertAdjacentHTML("beforeend", '<span class="frN"></span>');
    b.hidden = false; b.setAttribute("aria-label", x().btn); b.title = x().btn;
    b.onclick = function () { open(); };
  }
  function badge(n) { var e = document.querySelector("#frBtn .frN"); if (!e) return; e.textContent = n > 9 ? "9+" : n; e.classList.toggle("on", n > 0); }

  // ---------- fereastra ----------
  function figSvg(p) { var col = ["#7ec8e3", "#9de5c8", "#a6a1e8", "#ffb2c8", "#ffe28a", "#ffc49a", "#c3d9ff"][+p.a || 0] || "#9de5c8"; return window.PFIG ? PFIG.svg(p.f || "none", col).replace("<svg ", '<svg class="fg" ') : ""; }
  // „online”: canalul comun nu spune numărul contului, ci o amprentă a lui (PACC.tag din shared/account.js)
  function onl(id) { var P = window.__pOnline; return P && (P[id] || (window.PACC && PACC.tag ? P[PACC.tag(id)] : null)) || null; }
  function status(p) {
    var t = x(), o = onl(p.id);
    if (o) return '<small class="on">' + esc(o.d && o.d.s && o.d.s !== "seek" ? t.inGame : t.online) + "</small>";
    return "<small>" + esc(f(t.pts, { n: p.pts || 0 })) + "</small>";
  }
  function open() {
    var t = x(); css();
    if (!signed()) {
      UI().show('<div class="dIc">' + ICON.replace('width="22" height="22"', 'width="56" height="56"') + "</div><h3>" + esc(t.t) + "</h3><p>" + esc(t.login) + "</p>", [
        { t: t.loginB, cls: "dGo", fn: function () { if (window.PACC) PACC.open(); } }, { t: t.close, cls: "ghost" }]);
      return;
    }
    UI().show('<h3>' + esc(t.t) + '</h3><div class="fr" id="frBody"><div class="spin" style="width:34px;height:34px;margin:14px auto;border-radius:50%;border:4px solid var(--cell,#efe9f5);border-top-color:var(--p4,#a6a1e8);animation:lsp 1s linear infinite"></div></div>', [{ t: t.close, cls: "ghost" }]);
    load().then(render, function () { var b = document.getElementById("frBody"); if (b) b.innerHTML = '<p class="frMsg">' + esc(t.err) + "</p>"; });
  }
  function load() {
    return rpc("my_friend_code").then(function () { return rpc("friends_list"); }).then(function (d) {
      DATA = d || {}; badge((DATA.incoming || []).length + (DATA.invites || []).length); listen(); return DATA;
    });
  }
  // starea „online” a prietenilor, așa cum e desenată acum: lista se reface doar când se schimbă
  var onNow = "";
  function onSig() { return DATA ? (DATA.friends || []).concat(DATA.incoming || []).map(status).join("") : ""; }
  function render(why) {
    var b = document.getElementById("frBody"); if (!b || !DATA) return;
    var i0 = document.getElementById("frIn"), m0 = document.getElementById("frMsg"), code0 = i0 ? i0.value : "", msg0 = why === "online" && m0 ? m0.textContent : "";
    var t = x(), h = ""; onNow = onSig();
    h += "<h4>" + esc(t.myCode) + '</h4><div class="frCode"><b>' + esc(DATA.code || "") + '</b><button class="frMini go" data-a="share">' + esc(t.share) + "</button></div>";
    h += '<div class="frAdd"><input id="frIn" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="' + esc(t.addPh) + '"><button class="frMini" data-a="add">' + esc(t.add) + '</button></div><p class="frMsg" id="frMsg"></p>';
    var inv = DATA.invites || [];
    if (inv.length) { h += "<h4>" + esc(t.invites) + "</h4>"; inv.forEach(function (i) { h += '<div class="frRow">' + figSvg(i.p) + '<div class="nm"><b>' + esc(i.p.n) + "</b><small>" + esc(f(t.invP, { g: t["g_" + i.game] || i.game })) + '</small></div><button class="frMini go" data-a="inv" data-i="' + i.id + '">' + esc(t.accept) + '</button><button class="frX" data-a="invno" data-i="' + i.id + '">' + esc(t.decline) + "</button></div>"; }); }
    var inc = DATA.incoming || [];
    if (inc.length) { h += "<h4>" + esc(t.req) + "</h4>"; inc.forEach(function (p) { h += '<div class="frRow">' + figSvg(p) + '<div class="nm"><b>' + esc(p.n) + "</b>" + status(p) + '</div><button class="frMini go" data-a="acc" data-u="' + p.id + '">' + esc(t.accept) + '</button><button class="frX" data-a="dec" data-u="' + p.id + '">' + esc(t.decline) + "</button></div>"; }); }
    var fr = (DATA.friends || []).slice().sort(function (a, b2) { var oa = onl(a.id) ? 1 : 0, ob = onl(b2.id) ? 1 : 0; return ob - oa || (b2.pts || 0) - (a.pts || 0); });
    h += "<h4>" + esc(t.list) + "</h4>";
    if (!fr.length) h += '<p class="frEmpty">' + esc(t.none) + "</p>";
    fr.forEach(function (p) { h += '<div class="frRow">' + figSvg(p) + '<div class="nm"><b>' + esc(p.n) + "</b>" + status(p) + '</div><button class="frMini go" data-a="ch" data-u="' + p.id + '">' + esc(t.challenge) + '</button><button class="frX" data-a="rm" data-u="' + p.id + '" aria-label="' + esc(t.remove) + '">×</button></div>'; });
    var out = DATA.outgoing || [];
    if (out.length) { h += "<h4>" + esc(t.out) + "</h4>"; out.forEach(function (p) { h += '<div class="frRow">' + figSvg(p) + '<div class="nm"><b>' + esc(p.n) + "</b><small>" + esc(t.wait) + "</small></div></div>"; }); }
    b.innerHTML = h;
    b.onclick = onClick;
    var inp = document.getElementById("frIn"); if (inp) { inp.onkeydown = function (e) { if (e.key === "Enter") doAdd(); }; inp.value = code0; }   // codul început rămâne scris
    if (msg0) msg(msg0);
  }
  // o cerere odată: până vine răspunsul, butoanele din rândul apăsat nu mai trimit nimic (o apăsare dublă trimitea de două ori)
  function hold(el, p) {
    var bs = [].slice.call((el.closest(".frRow") || el.parentNode).querySelectorAll("button")), free = function () { bs.forEach(function (q) { q.disabled = false; }); };
    bs.forEach(function (q) { q.disabled = true; }); p.then(free, free);
  }
  function msg(s) { var m = document.getElementById("frMsg"); if (m) m.textContent = s; else UI().toast(s); }
  function byId(id) { var all = [].concat(DATA.friends || [], DATA.incoming || [], DATA.outgoing || []); for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i]; return null; }
  function onClick(e) {
    var el = e.target.closest("[data-a]"); if (!el) return;
    var a = el.getAttribute("data-a"), u = el.getAttribute("data-u"), t = x();
    if (a === "share") UI().share(f(t.shTxt, { c: DATA.code }), new URL((GAME === "hub" ? "" : "../") + "?friend=" + DATA.code, location.href).href);
    else if (a === "add") doAdd();
    else if (a === "acc" || a === "dec") hold(el, rpc("friend_respond", { other: u, ok: a === "acc" }).then(function () { if (a === "acc") UI().toast(f(t.ok, { n: (byId(u) || {}).n || "" })); return load(); }).then(render, function () { msg(t.err); }));
    else if (a === "rm") { if (el.getAttribute("data-c") !== "1") { el.setAttribute("data-c", "1"); el.textContent = t.remove + "?"; el.style.color = "#e8687e"; return; } hold(el, rpc("friend_remove", { other: u }).then(load).then(render, function () { msg(t.err); })); }
    else if (a === "ch") challenge(byId(u));
    else if (a === "inv" || a === "invno") {
      var iv = (DATA.invites || []).filter(function (q) { return String(q.id) === el.getAttribute("data-i"); })[0];
      if (!iv) return;
      if (a === "inv") { hold(el, answerInvite(iv, true)); return; }
      // refuz: dispare din listă pe loc, iar cel care a provocat vede „… a refuzat provocarea”
      DATA.invites = DATA.invites.filter(function (q) { return q !== iv; }); render();
      badge((DATA.incoming || []).length + DATA.invites.length);
      answerInvite(iv, false);
    }
  }
  var adding = false;
  function doAdd() {
    var t = x(), inp = document.getElementById("frIn"), c = (inp && inp.value || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (adding) return;
    if (c.length !== 6) { msg(t.notfound); return; }
    var bt = function () { return document.querySelector("#frBody [data-a=add]"); }, b = bt(); adding = true; if (b) b.disabled = true;
    var done = function () { adding = false; var i = document.getElementById("frIn"), q = bt(); if (i) i.value = ""; if (q) q.disabled = false; };
    addCode(c).then(done, done);
  }
  function addCode(c) {
    var t = x();
    return rpc("friend_add", { c: c }).then(function (r) {
      var n = r && r.p ? r.p.n : "";
      var txt = r.r === "sent" ? f(t.sent, { n: n }) : r.r === "ok" ? f(t.ok, { n: n }) : t[r.r] || t.err;
      msg(txt);
      if (r.r === "sent" || r.r === "ok") { ping(r.p && r.p.id, { k: "req" }); return load().then(function () { render(); msg(txt); }); }
    }, function () { msg(t.err); });
  }

  // ---------- provocări ----------
  // trimite un mesaj pe canalul personal al prietenului (dacă e online îl primește pe loc)
  function ping(uid, payload) {
    if (!uid || !sb) return Promise.resolve();
    return new Promise(function (res) {
      var ch = sb.channel("pastelo-u-" + uid, { config: { broadcast: { self: false } } }), done = false;
      function bye() { if (done) return; done = true; try { sb.removeChannel(ch); } catch (e) {} res(); }
      ch.subscribe(function (st) { if (st !== "SUBSCRIBED") return; payload.from = me; payload.n = myName(); var r; try { r = ch.send({ type: "broadcast", event: "m", payload: payload }); } catch (e) {} Promise.resolve(r).then(function () { setTimeout(bye, 400); }, bye); });
      setTimeout(bye, 4000);
    });
  }
  function myName() { return String(get("lbName", "") || "").trim().slice(0, 18) || "Pastelo"; }
  function code4() { var A = "BCDFGHJKLMNPRSTVXZ", s = "";   /* literele pe care le primesc toate jocurile (vezi okCod din golf/net.js) */ for (var i = 0; i < 4; i++) s += A[Math.floor(Math.random() * A.length)]; return s; }
  var calling = false;   // o singură provocare odată: apăsat de două ori, prietenul primea două invitații
  function challenge(p, g) {
    if (!p || calling) return;
    var t = x();
    if (GAME === "hub" || !window.__live) {
      // pagina principală: alegi jocul, apoi mergi în joc ca gazdă a camerei
      if (!g) {
        var gb = function (g, ic) { return '<button class="frG frG-' + g + '" data-g="' + g + '">' + ic + '<span><b>' + esc(t["g_" + g]) + "</b><small>" + esc(t["s_" + g]) + "</small></span></button>"; };
        UI().show("<h3>" + esc(f(t.pick, { n: p.n })) + '</h3><div class="frGs">' + ["blocuri", "nuante", "parking", "fotbal", "golf", "biliard", "xo"].map(function (q) { return gb(q, IC(q)); }).join("") + "</div>", [{ t: t.close, cls: "ghost frSm" }]);
        [].forEach.call(document.querySelectorAll("#duelMod .frG"), function (el) { el.onclick = function () { el.disabled = true; challenge(p, el.getAttribute("data-g")); }; });
        return;
      }
      var c = code4(); calling = true;
      rpc("invite_send", { other: p.id, g: g, c: c }).then(function (iid) {
        return ping(p.id, { k: "inv", id: iid, game: g, code: c }).then(function () { return iid; });
      }).then(function (iid) {
        calling = false; go(new URL(g + "/index.html?live=" + c + "&host=1&inv=" + iid + "&fu=" + p.id + "&fw=" + encodeURIComponent(p.n), document.baseURI).href);
      }, function () { calling = false; [].forEach.call(document.querySelectorAll("#duelMod .frG"), function (q) { q.disabled = false; }); UI().toast(t.err); });
      return;
    }
    var code = window.__live.code(); calling = true;
    rpc("invite_send", { other: p.id, g: GAME, c: code }).then(function (iid) {
      calling = false; UI().hide();
      hostFriend(code, p.n, iid, p.id);
      ping(p.id, { k: "inv", id: iid, game: GAME, code: code });
    }, function () { calling = false; msg(t.err); });
  }
  // provocarea trimisă: aflăm dacă prietenul a refuzat (pe loc prin canal, altfel verificăm la câteva secunde)
  var W = null;
  var IC_NO = '<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="#ffd1dc"/><circle cx="32" cy="32" r="26" fill="none" stroke="#f3a3b6" stroke-width="3"/><circle cx="24" cy="28" r="3" fill="#4a4458"/><circle cx="40" cy="28" r="3" fill="#4a4458"/><path d="M23 42c5-4 13-4 18 0" fill="none" stroke="#4a4458" stroke-width="3" stroke-linecap="round"/><ellipse cx="18" cy="36" rx="4" ry="2.4" fill="#f6a9bd" opacity=".7"/><ellipse cx="46" cy="36" rx="4" ry="2.4" fill="#f6a9bd" opacity=".7"/></svg>';
  function watchInvite(iid, n) {
    stopWatch(); if (!iid) return;
    W = { id: +iid, n: n, t: setInterval(function () {
      if (!W) return;
      if (window.__live && !window.__live.busy()) { stopWatch(); return; }
      checkInvite();
    }, 4000) };
  }
  function checkInvite() {
    if (!W) return; var id = W.id;
    rpc("invite_status", { iid: id }).then(function (st) {
      if (!W || W.id !== id) return;
      if (st === "declined") declined(W.n);
      else if (st === "accepted" || st === "expired" || !st) stopWatch();
    }, function () {});
  }
  function stopWatch() { if (W) clearInterval(W.t); W = null; }
  function declined(n) {
    var t = x(); stopWatch();
    if (window.__live) window.__live.stop();
    UI().show('<div class="dIc">' + IC_NO + "</div><h3>" + esc(f(t.decT, { n: n || "" })) + "</h3><p>" + esc(t.decP) + "</p>", [
      { t: t.t, cls: "dGo", fn: function () { setTimeout(open, 50); } }, { t: t.close, cls: "ghost" }]);
  }
  // duel live început în alt joc (sau pe altă pagină): de pe pagina principală / celălalt joc poți reveni în el
  var GAMES = { blocuri: { rs: "pastelo_live_rs", room: "pastelo-duel-" }, nuante: { rs: "pastelo_live_rs_nu", room: "pastelo-nuduel-" }, parking: { rs: "pastelo_live_rs_pk", room: "pastelo-pkduel-" } }, rgT = null;
  function otherDuel() {
    var now = Date.now(), best = null;
    Object.keys(GAMES).forEach(function (g) {
      if (g === GAME) return;
      var r = null; try { r = JSON.parse(localStorage.getItem(GAMES[g].rs) || "null"); } catch (e) {}
      if (!r) return;
      var last = r.left || r.at;
      if (r.end && r.end > now + 3000 && now - last < 3600e3) { r.until = r.end; r.game = g; if (!best || r.until > best.until) best = r; }
    });
    return best;
  }
  function mmss(sec) { sec = Math.max(0, Math.ceil(sec)); return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0"); }
  function askOtherDuel() {
    var r = otherDuel(); if (!r) return false;
    var t = x(), nm = r.opp && r.opp.n || t.bot, base = GAME === "hub" ? "" : "../";
    css();
    UI().show('<div class="dIc frInvIc">' + IC(r.game) + "</div><h3>" + esc(f(t.rgT, { g: t["g_" + r.game] })) + '</h3><p id="frRg"></p>', [
      { t: t.rgB, cls: "dGo frYes-" + r.game, fn: function () { clearInterval(rgT); go(new URL(base + r.game + "/index.html?resume=1", location.href).href); } },
      { t: t.rgNo, cls: "ghost", fn: function () { clearInterval(rgT); quitOther(r); } }]);
    lockModal();
    function tick() { var el = document.getElementById("frRg"), left = (r.until - Date.now()) / 1000; if (!el || left <= 0) { clearInterval(rgT); if (left <= 0) UI().hide(); return; } el.textContent = f(t.rgP, { n: nm, s: mmss(left) }); }
    clearInterval(rgT); tick(); rgT = setInterval(tick, 500);
    return true;
  }
  // „Renunță”: adversarul primește victoria pe loc (ca în joc)
  function quitOther(r) {
    try { localStorage.removeItem(GAMES[r.game].rs); } catch (e) {}
    if (r.bot || !r.code || !window.PACC || !PACC.client) return;
    PACC.client().then(function (c) {
      var ch = c.channel(GAMES[r.game].room + r.code, { config: { broadcast: { self: false } } }), done = false;
      function bye() { if (done) return; done = true; try { c.removeChannel(ch); } catch (e) {} }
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
  function gIcon(g) { return '<div class="dIc frInvIc">' + IC(g) + "</div>"; }
  // fereastra celui care provoacă: pictograma jocului, fără cod de cameră; „Anulează” retrage provocarea
  function hostFriend(code, n, iid, uid) {
    var t = x(); css();
    window.__live.host(code, f(t.waitFor, { n: n }), gIcon(GAME) + "<h3>" + esc(t.sentT) + "</h3><p>" + esc(f(t.sentP, { n: n, g: t["g_" + GAME] })) + "</p>", function () {
      stopWatch();
      // întâi pe server, apoi îi dăm de știre: el verifică pe server înainte să închidă fereastra
      var tell = function () { if (uid) ping(uid, { k: "cancel", inv: +iid }); };
      if (iid) rpc("invite_cancel", { iid: +iid }).then(tell, tell); else tell();
    });
    if (iid) watchInvite(iid, n);
  }
  // cel provocat intră: fereastra arată cu cine, nu „căutăm un adversar”
  var JOIN = null;
  function joinFriend(code, n, g) {
    var t = x(); css();
    window.__live.join(code, gIcon(g || GAME) + "<h3>" + esc(f(t.joinT, { n: n })) + "</h3><p>" + esc(f(t.joinP, { g: t["g_" + (g || GAME)] })) + "</p>");
  }
  function lockModal() { var m = document.getElementById("duelMod"); if (m) m.setAttribute("data-lock", "1"); }
  function askInvite(iv) {
    var t = x(), n = iv.p ? iv.p.n : iv.n;
    if (window.__live && window.__live.busy()) return;    // ești deja într-un duel
    css();
    UI().show('<div class="dIc frInvIc">' + IC(iv.game) + "</div><h3>" + esc(f(t.invT, { n: n })) + "</h3><p>" + esc(f(t.invP, { g: t["g_" + iv.game] || iv.game })) + "</p>", [
      { t: t.invYes, cls: "dGo" + (/^(blocuri|nuante)$/.test(iv.game) ? " frYes-" + iv.game : ""), fn: function () { answerInvite(iv, true); } },
      { t: t.invNo, cls: "ghost", fn: function () { answerInvite(iv, false); } }]);
    lockModal();
  }
  function answerInvite(iv, ok) {
    return rpc("invite_answer", { iid: +iv.id, ok: ok }).then(function (r) {
      var from = iv.p ? iv.p.id : iv.from;
      if (!ok) { ping(from, { k: "dec", inv: +iv.id }); load().then(function () { if (document.getElementById("frBody")) render(); }, function () {}); return; }
      if (!r || !r.fresh) { load().catch(function () {}); return; }
      UI().hide();
      var nn = iv.p ? iv.p.n : iv.n || "";
      if (r.game === GAME && window.__live) joinFriend(r.code, nn, r.game);
      else go(new URL((GAME === "hub" ? "" : "../") + r.game + "/index.html?live=" + r.code + "&jn=" + encodeURIComponent(nn), location.href).href);
    }, function () { UI().toast(x().err); });
  }
  // canalul meu: provocări și cereri primite pe loc
  // Mesajul de pe canal e doar un semn „uită-te pe server”: oricine ar ști numele canalului ar putea scrie pe el.
  // Ce arătăm (cine, ce joc, dacă invitația chiar există) vine mereu din lista dată de server; mesajele prea dese se ignoră.
  var nextAt = 0;
  function look(fn) {
    var w = Math.max(0, nextAt - Date.now()); if (w > 4000) return; nextAt = Date.now() + w + 800;
    setTimeout(function () {
      var old = DATA || {};
      load().then(function () { if (document.getElementById("frBody")) render(); fn(old); }, function () {});
    }, w);
  }
  function byNo(L, no) { return (L || []).filter(function (i) { return +i.id === no; })[0]; }
  function listen() {
    if (chMine || !sb || !me) return;
    chMine = sb.channel("pastelo-u-" + me, { config: { broadcast: { self: false } } });
    chMine.on("broadcast", { event: "m" }, function (m) {
      var d = m.payload || {}, t = x();
      if (d.k === "inv") look(function () { var iv = byNo(DATA.invites, +d.id); if (iv) askInvite(iv); });
      else if (d.k === "req") look(function (old) {
        (DATA.incoming || []).forEach(function (p) { if (!(old.incoming || []).some(function (q) { return q.id === p.id; })) UI().toast(t.req + ": " + p.n); });
      });
      else if (d.k === "cancel") look(function (old) {
        var was = byNo(old.invites, +d.inv), m0 = document.getElementById("duelMod"); if (!was || byNo(DATA.invites, +d.inv)) return;
        if (m0 && m0.classList.contains("on") && m0.hasAttribute("data-lock") && !(window.__live && window.__live.busy())) UI().hide();
        UI().toast(f(t.canc, { n: was.p.n }));
      });
      else if (d.k === "dec" && W && +d.inv === W.id) checkInvite();
    });
    chMine.subscribe();
  }

  // ---------- pornire ----------
  var guarded = false, askedOther = false;
  function guard() {
    if (guarded) return; guarded = true;
    // siguranță: dacă butonul lipsește (pagina redesenată, revenire din memoria browserului), îl punem la loc
    [600, 2000, 5000].forEach(function (ms) { setTimeout(function () { css(); addButton(); }, ms); });
    addEventListener("pageshow", function () { css(); addButton(); });
  }
  function init() {
    css(); addButton(); guard();
    if (!askedOther) { askedOther = true; setTimeout(function () { if (!(window.__live && window.__live.busy())) askOtherDuel(); }, 1100); addEventListener("pageshow", function (e) { if (e.persisted) askOtherDuel(); }); }
    if (!(window.__duelUI || window.PDUELUI) || (GAME !== "hub" && !window.__live)) return setTimeout(init, 250);
    css(); addButton();
    // cineva a intrat sau a ieșit de pe site: lista se redesenează doar dacă e vorba de un prieten de-al tău și nu cât scrii un cod
    var onT = null, onPaint = function () {
      onT = null; var m = document.getElementById("duelMod"), i = document.getElementById("frIn");
      if (!(m && m.classList.contains("on") && document.getElementById("frBody") && DATA) || onSig() === onNow) return;
      if (i && document.activeElement === i) { onT = setTimeout(onPaint, 1500); return; }
      render("online");
    };
    addEventListener("pastelo-online", function () { if (!onT) onT = setTimeout(onPaint, 200); });
    // linkul ?friend=COD: adaugă prietenul (după conectare)
    var mm = /[?&]friend=([A-Za-z0-9]{6})/.exec(location.search);
    if (mm) { try { history.replaceState(null, "", location.pathname); localStorage.setItem("pastelo_friend_add", mm[1].toUpperCase()); } catch (e) {} }
    if (!signed()) { if (mm) { setTimeout(function () { UI().show("<h3>" + esc(x().t) + "</h3><p>" + esc(x().login) + "</p>", [{ t: x().loginB, cls: "dGo", fn: function () { if (window.PACC) PACC.open(); } }, { t: x().close, cls: "ghost" }]); }, 900); } return; }
    if (INV0) setTimeout(function () { client().then(function () { listen(); }, function () {}); }, 1200);
    setTimeout(function () {
      var pend = null; try { pend = localStorage.getItem("pastelo_friend_add"); localStorage.removeItem("pastelo_friend_add"); } catch (e) {}
      load().then(function () {
        if (pend) { open(); setTimeout(function () { addCode(pend); }, 400); return; }
        var iv = (DATA.invites || [])[0]; if (iv && !otherDuel()) askInvite(iv);
      }, function () {});
    }, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  // meniul de duel → „Provoacă un prieten”: lista prietenilor (cu cont) și un link pentru oricine
  function duel() {
    var t = x(), link = { t: t.chL, keep: true, fn: function () { UI().hide(); window.__live.room(); } }, bye = { t: t.close, cls: "ghost" }; css();
    if (!signed()) { UI().show('<div class="dIg">' + duo() + "</div><h3>" + esc(t.chT) + "</h3><p>" + esc(t.chN) + "</p>", [{ t: link.t, cls: "dGo", keep: true, fn: link.fn }, { t: t.loginB, cls: "", fn: function () { if (window.PACC) PACC.open(); } }, bye]); return; }
    UI().show('<div class="dIg">' + duo() + "</div><h3>" + esc(t.chT) + '</h3><div class="fr" id="frDuel"><div class="spin" style="width:30px;height:30px;margin:12px auto;border-radius:50%;border:4px solid var(--cell,#efe9f5);border-top-color:var(--p4,#a6a1e8);animation:frSp 1s linear infinite"></div></div>', [link, { t: t.chA, cls: "ghost", keep: true, fn: open }, bye]);
    load().then(function () {
      var b = document.getElementById("frDuel"); if (!b) return;
      var fr = (DATA.friends || []).slice().sort(function (a, c) { return (onl(c.id) ? 1 : 0) - (onl(a.id) ? 1 : 0) || (c.pts || 0) - (a.pts || 0); });
      b.innerHTML = fr.length ? fr.map(function (p) { return '<div class="frRow">' + figSvg(p) + '<div class="nm"><b>' + esc(p.n) + "</b>" + status(p) + '</div><button class="frMini go" type="button" data-u="' + esc(p.id) + '">' + esc(t.challenge) + "</button></div>"; }).join("") : '<p class="frEmpty" style="text-align:center">' + esc(t.chN) + "</p>";
      b.onclick = function (e) { var q = e.target.closest("[data-u]"); if (q) challenge(byId(q.getAttribute("data-u"))); };
    }, function () { var b = document.getElementById("frDuel"); if (b) b.innerHTML = '<p class="frEmpty" style="text-align:center">' + esc(t.chN) + "</p>"; });
  }
  // „Cum merge?”: regulile stau strânse, ca meniul de duel să nu fie plin de text
  function how(p) { return '<details class="dHow"><summary>' + esc(x().how) + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg></summary><p>' + esc(p || x()["p_" + GAME] || "") + "</p></details>"; }
  // butonul „Provoacă un prieten”: figurinele prietenilor (cu cont), altfel doi omuleți
  function semn() {
    css(); var pic = '<svg class="frP" viewBox="0 0 30 24" aria-hidden="true"><circle cx="20.5" cy="8" r="4.2" fill="#7ab8e8"/><path d="M12.5 22q0-8 8-8t8 8z" fill="#7ab8e8"/><circle cx="10" cy="7" r="5" fill="#f58ea0" stroke="#fff" stroke-width="1.6"/><path d="M.8 22.5q0-9.5 9.2-9.5t9.2 9.5z" fill="#f58ea0" stroke="#fff" stroke-width="1.6"/></svg>';
    function pune() {
      [].forEach.call(document.querySelectorAll("#duelMod.on .big, #netMod.on .big"), function (b) {
        var s = b.querySelector(".frS"); if (!s) { if (b.textContent !== x().chT) return; s = document.createElement("span"); s.className = "frS"; s.setAttribute("aria-hidden", "true"); b.insertBefore(s, b.firstChild); }
        var fr = signed() && DATA ? (DATA.friends || []).slice().sort(function (a, c) { return (onl(c.id) ? 1 : 0) - (onl(a.id) ? 1 : 0); }).slice(0, 3).map(figSvg).join("") : ""; s.innerHTML = fr || pic; s.classList.toggle("fig", !!fr);
      });
    }
    pune(); if (signed() && !DATA) load().then(pune, function () {});
  }
  window.PFRIENDS = { open: open, semn: semn, icon: duo, duel: duel, how: how, label: function () { return x().chT; } };
  window.PFRIENDS_WAIT = function (n) { return f(x().waitFor, { n: n }); };
  // apelate de shared/live.js la deschiderea linkului ?live=COD (venit de pe pagina principală)
  window.PFRIENDS_HOST = function (code, n) { hostFriend(code, n, INV0 && INV0[1], FU0 && FU0[1]); };
  window.PFRIENDS_JOIN = function (code) { if (!JN0) return false; var n = ""; try { n = decodeURIComponent(JN0[1]).replace(/[\u0000-\u001f<>]/g, "").slice(0, 18); } catch (e) {} joinFriend(code, n, GAME); return true; };
})();
