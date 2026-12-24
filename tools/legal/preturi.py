# „Fără reclame” separat nu se vinde încă (vezi ONLY în shared/pay.js). Pagina de prețuri (/preturi/), în 8 limbi, pe cadrul paginii de rambursări. python3 tools/legal/preturi.py
import json,re,html,os
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))+'/'
# titlu, intro, fără reclame, [puncte], [puncte Plus], cum cumperi (titlu, text), rambursare (titlu, text), notă
P={
'ro':['Prețuri','Jocurile Pastelo sunt gratuite. Dacă vrei, poți cumpăra Pastelo Plus. **Plătești o singură dată, fără abonament.** Prețurile includ taxele.','Fără reclame',
 ['Nicio reclamă între partide și nicio întrerupere, pe tot site-ul','Reclamele pentru recompense rămân opționale, doar dacă le alegi tu'],
 ['Tot ce e la „Fără reclame”','Toate temele de culori și tema făcută de tine','Toate cele 14 figurine','Arhiva provocărilor din zilele trecute și statistici detaliate','Un indiciu în plus pe joc la Cuvinte, Nuanțe, Suma 10, Puzzle și Trio','A doua șansă fără reclamă la Picături și Trio','+2 rotiri la începutul partidelor de Blocuri (nu în Provocarea zilei) și o mutare luată înapoi pe partidă','Seria de zile protejată o dată pe săptămână','Insigna Plus pe profil'],
 'Cum cumperi','Îți trebuie un cont Pastelo gratuit. Cumpărătura se activează în cont și merge pe orice dispozitiv. Plata se face prin Paddle, vânzătorul oficial, cu cardul, Apple Pay sau Google Pay.',
 'Dacă te răzgândești','Ai 14 zile de la plată să ceri toți banii înapoi. Vezi [R:Rambursări] și [T:Termeni].',''],
'en':['Pricing','Pastelo games are free. If you like, you can buy Pastelo Plus. **You pay once, with no subscription.** Prices include taxes.','No ads',
 ['No ads between games and no interruptions, across the whole site','Reward ads stay optional, only if you choose them'],
 ['Everything in “No ads”','All colour themes, plus a theme you make yourself','All 14 figurines','The archive of past daily challenges and detailed statistics','One extra hint per game in Words, Shades, Sum 10, Puzzle and Trio','Second chance without an ad in Drops and Trio','+2 rotations at the start of Blocks games (not in the Daily challenge) and one move taken back per game','Your day streak protected once a week','The Plus badge on your profile'],
 'How to buy','You need a free Pastelo account. The purchase is activated in your account and works on any device. Payment is made through Paddle, the official seller, by card, Apple Pay or Google Pay.',
 'If you change your mind','You have 14 days from payment to ask for all your money back. See [R:Refunds] and [T:Terms].',''],
'ru':['Цены','Игры Pastelo бесплатны. По желанию можно купить Pastelo Plus. **Вы платите один раз, без подписки.** Налоги включены в цену.','Без рекламы',
 ['Никакой рекламы между партиями и никаких прерываний на всём сайте','Реклама за награды остаётся по желанию, только если вы её выберете'],
 ['Всё, что входит в «Без рекламы»','Все цветовые темы и ваша собственная тема','Все 14 фигурок','Архив заданий прошлых дней и подробная статистика','Одна дополнительная подсказка за игру в Словах, Оттенках, Сумме 10, Пазле и Трио','Второй шанс без рекламы в Каплях и Трио','+2 поворота в начале каждой партии в Блоках (кроме задания дня) и возврат одного хода за партию','Защита серии дней раз в неделю','Значок Plus в профиле'],
 'Как купить','Нужен бесплатный аккаунт Pastelo. Покупка активируется в аккаунте и работает на любом устройстве. Оплата проходит через Paddle, официального продавца: картой, Apple Pay или Google Pay.',
 'Если вы передумаете','У вас есть 14 дней со дня оплаты, чтобы вернуть все деньги. См. [R:Возврат денег] и [T:Условия].',''],
'es':['Precios','Los juegos de Pastelo son gratis. Si quieres, puedes comprar Pastelo Plus. **Pagas una sola vez, sin suscripción.** Los precios incluyen impuestos.','Sin anuncios',
 ['Ningún anuncio entre partidas y ninguna interrupción, en todo el sitio','Los anuncios con recompensa siguen siendo opcionales, solo si los eliges tú'],
 ['Todo lo de «Sin anuncios»','Todos los temas de color y un tema creado por ti','Las 14 figuritas','El archivo de retos de días pasados y estadísticas detalladas','Una pista más por partida en Palabras, Matices, Suma 10, Puzle y Trío','Segunda oportunidad sin anuncio en Gotas y Trío','+2 giros al empezar las partidas de Bloques (no en el reto del día) y una jugada deshecha por partida','Tu racha de días protegida una vez por semana','La insignia Plus en tu perfil'],
 'Cómo comprar','Necesitas una cuenta gratuita de Pastelo. La compra se activa en tu cuenta y funciona en cualquier dispositivo. El pago se hace a través de Paddle, el vendedor oficial, con tarjeta, Apple Pay o Google Pay.',
 'Si cambias de opinión','Tienes 14 días desde el pago para pedir que te devolvamos todo el dinero. Consulta [R:Reembolsos] y [T:Términos].',''],
'pt':['Preços','Os jogos do Pastelo são grátis. Se quiser, você pode comprar o Pastelo Plus. **Você paga uma única vez, sem assinatura.** Os preços incluem impostos.','Sem anúncios',
 ['Nenhum anúncio entre partidas e nenhuma interrupção, em todo o site','Os anúncios com recompensa continuam opcionais, só se você escolher'],
 ['Tudo de “Sem anúncios”','Todos os temas de cores e um tema criado por você','Todas as 14 figuras','O arquivo de desafios de dias passados e estatísticas detalhadas','Uma dica extra por partida em Palavras, Matizes, Soma 10, Quebra-cabeça e Trio','Segunda chance sem anúncio em Gotas e Trio','+2 giros no início das partidas de Blocos (não no desafio do dia) e uma jogada desfeita por partida','Sua sequência de dias protegida uma vez por semana','A insígnia Plus no seu perfil'],
 'Como comprar','Você precisa de uma conta Pastelo gratuita. A compra é ativada na conta e funciona em qualquer dispositivo. O pagamento é feito pela Paddle, a vendedora oficial, com cartão, Apple Pay ou Google Pay.',
 'Se mudar de ideia','Você tem 14 dias a partir do pagamento para pedir todo o dinheiro de volta. Veja [R:Reembolsos] e [T:Termos].',''],
'fr':['Tarifs','Les jeux Pastelo sont gratuits. Si tu veux, tu peux acheter Pastelo Plus. **Tu paies une seule fois, sans abonnement.** Les prix comprennent les taxes.','Sans publicité',
 ['Aucune publicité entre les parties et aucune interruption, sur tout le site','Les publicités avec récompense restent facultatives, seulement si tu les choisis'],
 ['Tout ce qui est dans « Sans publicité »','Tous les thèmes de couleurs et un thème créé par toi','Les 14 figurines','Les archives des défis des jours passés et des statistiques détaillées','Un indice de plus par partie dans Mots, Nuances, Somme 10, Puzzle et Trio','Seconde chance sans publicité dans Gouttes et Trio','+2 rotations au début des parties de Blocs (pas dans le défi du jour) et un coup annulé par partie','Ta série de jours protégée une fois par semaine','Le badge Plus sur ton profil'],
 'Comment acheter','Il te faut un compte Pastelo gratuit. L\'achat est activé dans ton compte et fonctionne sur tous tes appareils. Le paiement passe par Paddle, le vendeur officiel, par carte, Apple Pay ou Google Pay.',
 'Si tu changes d\'avis','Tu as 14 jours à compter du paiement pour demander le remboursement intégral. Voir [R:Remboursements] et [T:Conditions].',''],
'de':['Preise','Die Spiele von Pastelo sind kostenlos. Wenn du möchtest, kannst du Pastelo Plus kaufen. **Du zahlst einmal, ohne Abo.** Die Preise enthalten Steuern.','Ohne Werbung',
 ['Keine Werbung zwischen den Partien und keine Unterbrechungen, auf der ganzen Seite','Werbung für Belohnungen bleibt freiwillig, nur wenn du sie auswählst'],
 ['Alles aus „Ohne Werbung“','Alle Farbthemen und ein selbst erstelltes Thema','Alle 14 Figuren','Das Archiv vergangener Tagesaufgaben und eine ausführliche Statistik','Ein zusätzlicher Tipp pro Spiel in Wörter, Farbtöne, Summe 10, Puzzle und Trio','Zweite Chance ohne Werbung in Tropfen und Trio','+2 Drehungen zu Beginn jeder Partie in Blöcke (nicht bei der Tagesaufgabe) und ein zurückgenommener Zug pro Partie','Deine Tagesserie einmal pro Woche geschützt','Das Plus-Abzeichen in deinem Profil'],
 'So kaufst du','Du brauchst ein kostenloses Pastelo-Konto. Der Kauf wird im Konto aktiviert und gilt auf jedem Gerät. Die Zahlung läuft über Paddle, den offiziellen Verkäufer, per Karte, Apple Pay oder Google Pay.',
 'Wenn du es dir anders überlegst','Du hast 14 Tage ab der Zahlung, um dein ganzes Geld zurückzuverlangen. Siehe [R:Erstattungen] und [T:Bedingungen].',''],
'it':['Prezzi','I giochi di Pastelo sono gratuiti. Se vuoi, puoi acquistare Pastelo Plus. **Paghi una sola volta, senza abbonamento.** I prezzi includono le imposte.','Senza pubblicità',
 ['Nessuna pubblicità tra le partite e nessuna interruzione, su tutto il sito','Gli annunci con ricompensa restano facoltativi, solo se li scegli tu'],
 ['Tutto ciò che è in «Senza pubblicità»','Tutti i temi di colori e un tema creato da te','Tutte le 14 figurine','L\'archivio delle sfide dei giorni passati e statistiche dettagliate','Un indizio in più per partita in Parole, Sfumature, Somma 10, Puzzle e Trio','Seconda possibilità senza annuncio in Gocce e Trio','+2 rotazioni all\'inizio delle partite di Blocchi (non nella sfida del giorno) e una mossa annullata per partita','La tua serie di giorni protetta una volta a settimana','Il distintivo Plus sul tuo profilo'],
 'Come acquistare','Ti serve un account Pastelo gratuito. L\'acquisto si attiva nell\'account e funziona su qualsiasi dispositivo. Il pagamento avviene tramite Paddle, il venditore ufficiale, con carta, Apple Pay o Google Pay.',
 'Se cambi idea','Hai 14 giorni dal pagamento per chiedere indietro tutto il denaro. Vedi [R:Rimborsi] e [T:Termini].','']}
def f(t):
    t=re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',html.escape(t,quote=False))
    return re.sub(r'\[T:(.+?)\]',r'<a href="../termeni/">\1</a>',re.sub(r'\[R:(.+?)\]',r'<a href="../rambursari/">\1</a>',t))
s=open(R+'rambursari/index.html',encoding='utf8').read(); a=s.index('<div data-l="ro"'); z=s.rindex('</div>\n<script>'); body=''
for l,(t,i,n,x,y,h1,b1,h2,b2,nt) in P.items():
    pr=(lambda v:'€'+v) if l=='en' else (lambda v:v.replace('.',',')+' €')
    c=lambda q,v,li:f'  <div class="card"><h2 class="pr"><span>{html.escape(q,quote=False)}</span><span>{pr(v)}</span></h2><ul>'+''.join(f'<li>{f(k)}</li>' for k in li)+'</ul></div>\n'
    body+=f'<div data-l="{l}"{"" if l=="ro" else " hidden"}>\n  <div class="card"><p>{f(i)}</p></div>\n'+c('Pastelo Plus','4.99',[x[0]]+y[1:])+f'  <div class="card"><h2>{f(h1)}</h2><p>{f(b1)}</p></div>\n  <div class="card"><h2>{f(h2)}</h2><p>{f(b2)}</p></div>\n</div>\n'
hd=s[:a].replace('Rambursări',P['ro'][0]).replace('/rambursari/','/preturi/').replace('</style>','  .pr { display:flex; justify-content:space-between; gap:12px; font-size:18px; } .pr span:last-child { white-space:nowrap; }\n</style>',1)
tl=re.sub(r'var T = \{.*?\}',lambda m:'var T = '+json.dumps({l:P[l][0] for l in P},ensure_ascii=False),s[z:],count=1)
os.makedirs(R+'preturi',exist_ok=True); open(R+'preturi/index.html','w',encoding='utf8').write(hd+body+tl)
