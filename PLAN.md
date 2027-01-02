# Pastelo — plan (ce a rămas de făcut)

Actualizat: 21 decembrie 2026. Detaliile tehnice sunt în `NOTE.md`.

## 1. Necesar înainte să intre alți jucători

- [x] **Serviciu de e-mail propriu pentru conturi (SMTP)** — făcut pe 21 dec cu Resend (vezi 3c).
  - Acum e-mailurile pleacă prin serviciul implicit Supabase: doar 2 pe oră și doar către adresele din echipa proiectului. Alți jucători nu se pot conecta.
  - Varianta recomandată: domeniu propriu (~10–15 €/an) + Resend sau Brevo (plan gratuit).
  - Varianta rapidă, temporară: Brevo cu o adresă Gmail verificată (ajunge mai des în Spam).
  - După SMTP: în Supabase → Authentication → Email Templates, la **Magic Link** și **Confirm signup**, subiect `Codul tău Pastelo: {{ .Token }}` și textul cu codul (textul e în conversația din 19 dec). Pe proiectele gratuite noi, textele se pot modifica doar după ce e conectat SMTP-ul propriu.
  - Site-ul are deja pasul cu codul (v48); din v62 căsuța acceptă și linkul din e-mail lipit (verifyOtp cu token_hash), deci merge și fără SMTP propriu.
- [x] **Pagină de confidențialitate (GDPR)** (21 dec): ce păstrăm (e-mail + progres), de ce, cât timp, cum se șterge contul (butonul există), vârsta minimă pentru cont (16 ani), contact.

## 2. Conturi — conectări în plus

- [x] **Google** (făcut 21 dec; recomandat ca variantă principală, un singur buton): configurare în Google Cloud (ecran de consimțământ + client OAuth), apoi activare în Supabase → Authentication → Providers → Google și `CFG.google = true` în `shared/account.js`.
- [ ] **Parolă (opțională)**: după prima conectare cu linkul, jucătorul își poate alege o parolă; apoi intră cu e-mail + parolă, fără să aștepte e-mailuri. Nu are nevoie de configurări în Supabase. (cerut pe 19 dec: „să nu mai fie nevoie de link”; conectarea doar cu e-mailul nu e sigură)
- [ ] **Apple**: cere cont Apple Developer (99 $/an). Codul e pregătit; butonul rămâne ascuns (`CFG.apple`). De făcut când/dacă publicăm în App Store.

## 3. Jocuri și conținut

- [x] **Joc nou: Nuanțe** — demo publicat pe 19 dec (v64).
- [ ] Nuanțe: traducerea textelor din joc în cele 6 limbi (acum ro + en), sunete, partajare ca imagine.
- [ ] Următoarele jocuri posibile: Fire, Pictograme.
- [x] **Suma 10** (24 dec, v244) — jocul nou, cu tabla zilei, joc liber pe 3 niveluri, clasament, arhivă, 4 insigne.
- [x] **3 jocuri de adăugat** (toate desenele aprobate de Bogdan pe 24 dec; planșa „Jocuri noi Pastelo”):
  - [x] **1. Puzzle** (v256) — un joc cu trei moduri: Poza zilei (24 / 48 / 96 de piese, clasament pe timp), Umple forma (niveluri), Fire (niveluri). De făcut mai târziu: arhiva pozelor pentru Plus, siluete noi.
  - [x] **2. Picături** (v262) — provocarea zilei cu 60 de piese și clasament, joc liber, niveluri Stele, 4 insigne. De făcut mai târziu: duel pe aceleași piese.
  - [x] **3. Trio** (v265) — trei la fel la rând: provocarea zilei cu 25 de mutări și clasament, joc liber, niveluri cu stele, piese speciale proprii (săgeată, cruce, curcubeu), 4 insigne. De făcut mai târziu: duel pe aceeași tablă.
- [x] (v266) **După toate jocurile:** verificare pe internet și în magazinele de aplicații (App Store, Google Play) că niciun joc nu seamănă prea mult cu altele: nume, logo, culori, piese, ecrane, texte, reguli. Pentru fiecare joc: ce există deja, ce seamănă, ce schimbăm. (cerut de Bogdan pe 24 dec)
- [x] (v201) **Cuvinte în cele 6 limbi noi** (ru, es, pt, fr, de, it) — Blocuri, pagina principală și magazinul sunt deja traduse.

- [x] (v200, în toate jocurile) Blocuri: comparația cu ceilalți jucători la provocarea zilei (scorurile în Supabase, „mai mult decât X% dintre jucătorii de azi”, clasamentul zilei). Ținta cu stele e gata (v82).

## 3b. Panou admin

- [ ] **Ban / unban și profilul complet al unui jucător** — schimbarea în baza de date e pregătită (tabel `bans`, blocare progres prin RLS, `banned_until` în auth, funcțiile `admin_set_ban` și `admin_user`), dar a fost respinsă la aprobare pe 20 dec. Așteaptă acordul.
- [ ] Butonul „Reîncarcă” din panou: semn că se încarcă (rotire + „Actualizat”).
- [ ] Topurile de azi (Blocuri, Nuanțe) să includă și invitații.

## 3c. Hotărâri și idei din 21 decembrie (de parcurs împreună)

**Domeniu și e-mail (în lucru)**
- [x] Domeniul **playpastelo.com** cumpărat pe Cloudflare (21 dec).
- [x] Resend: domeniul verificat, integrarea cu Supabase, expeditor „Pastelo” <hello@playpastelo.com> (21 dec).
- [x] E-mail cu cod (8 cifre) în 8 limbi, după limba contului; testat (21 dec). hello@playpastelo.com redirecționat în Gmail prin Cloudflare Email Routing.
- [x] Conectare cu Google (21 dec, v132) — funcționează. Ecranul Google arată încă domeniul Supabase: verificarea Branding cere site pe domeniul propriu.
- [x] Pagina de confidențialitate /confidentialitate/ (21 dec, v131).
- [x] **Site-ul mutat pe https://playpastelo.com** (21 dec, v133): GitHub Pages + Cloudflare DNS, HTTPS, Search Console confirmat (TXT google-site-verification — nu se șterge), Branding Google verificat și publicat, URL-urile din Supabase.
- Cloudflare mai poate da: redirecționare gratuită contact@domeniu → Gmail, Turnstile (anti-roboți la conectare), Workers pentru plăți reale mai târziu. Trimiterea de e-mailuri prin Cloudflare cere planul Workers Paid (~5 $/lună) — am ales Resend (gratuit: 100/zi, 3.000/lună).

**Numele și marca (verificat în TMview pe 21 dec)**
- Nicio marcă „PASTELO” pentru jocuri/aplicații (clasele 9, 28, 41, 42) nicăieri; la EUIPO nu există „Pastelo”; la AGEPI singura e expirată (EKON-91, vopsele); la OSIM „Pastelo” e pentru paste (clasele 30, 35).
- Atenție: „PASTELOT” (Franța, Marie-France Pastelot, din 2009, clasele 9, 41, 42) — sună aproape la fel în franceză; contează doar pentru o marcă în toată UE.
- [ ] Când proiectul devine serios: marcă „Pastelo” la AGEPI, clasele 9 și 41. Pentru marcă UE: întâi un consilier în proprietate intelectuală.
- Proiecte asemănătoare: Puzzmo, MinCalc, Daypop (are și „Plus”), Inkwell Games. Ce ne deosebește: limba română, stilul pastel unitar, calendarul și seria comune, insigne/teme/figurine, duelul prin link.

**Browser sau aplicație — hotărât: browser acum**
- [ ] Aplicație web instalabilă (PWA): iconiță pe ecranul principal, pe tot ecranul, merge fără internet, buton „Instalează Pastelo” + ghid pentru iPhone.
- [ ] Notificări zilnice „provocarea te așteaptă” — după domeniul propriu.
- [ ] Aplicații în App Store / Google Play mai târziu (Capacitor, din același cod), când sunt sute–mii de jucători zilnici.
  - În aplicație: vibrații adevărate și pe iPhone (Capacitor Haptics) și rândul „Vibrații” din setări afișat din nou (pe site e ascuns unde nu merge: iPhone, calculator – clasa `noVib`).

**Reclame — păstrăm doar reclamele alese de jucător (cu recompensă)**
- [ ] Limită pe zi (5–8 reclame).
- [ ] La provocarea zilei: semn mic de „ajutor” pe rezultat sau o singură reclamă pe zi.
- [ ] Dacă rețeaua nu are reclamă: recompensa se dă oricum, o dată pe zi.
- [ ] Fereastră de acord pentru cookie-uri (GDPR), odată cu pagina de confidențialitate.
- [ ] AdSense (23 dec 2026): cont făcut, ads.txt și meta puse în v241 (fără scripturi Google). Urmează: aprobarea site-ului → cererea H5 Games Ads → fereastra de acord Google → funcția comună de reclamă, doar cu recompensă. Fără anunțuri automate. AppLixir cere 5.000 jucători pe zi.
- [ ] Reclame reale: cerere la Google AdSense H5 Games Ads (beta; ajută domeniul propriu), rezervă AppLixir; o singură funcție de reclamă pentru toate jocurile.
- Așteptări: ~3,6 $ la 1.000 de vizionări (global) — la început banii vin mai mult din Plus.

**Pastelo Plus — să conteze în toate jocurile**
- Acum: Fără reclame 2,99 €; Plus 4,99 € (plată unică: toate temele și figurinele, fără reclame, arhivă, statistici, serie protejată, mutare înapoi, culorile tale, +2 rotiri, +1 indiciu, insigna Plus). Temele și figurinele se vând doar prin Plus (v229).
- [x] (v203; ieri e liber pentru toți) Arhiva provocărilor trecute (orice zi, în toate jocurile) — inclusă în Plus. Prima de făcut.
- [x] (v203, la fiecare joc) Un indiciu în plus pe zi în Cuvinte și Nuanțe pentru Plus. Tot de făcut acum.
- [x] (v203) Statistici detaliate (progres în timp, cea mai bună zi, comparația cu ceilalți).
- [ ] Tablouri și teme noi lunar, incluse în Plus; jocurile noi cu câteva zile mai devreme.
- [ ] Text clar: „fără reclame impuse; vizionezi doar când vrei o recompensă”.
- [ ] **Pachetul „Susținător”** (aprobat de Bogdan ca idee, 23 dec 2026): ~9,99 €, plată unică prin Paddle: tot ce are Plus + insignă „Susținător” + o figurină specială. De făcut la câteva săptămâni după pornirea plăților reale, când vedem câți cumpără Plus.
  - Înlocuiește butonul de donații: Paddle e pentru vânzări, Ko-fi cere PayPal sau Stripe (Stripe nu merge în Moldova), iar donațiile ar trebui lămurite cu Fiscul.
  - Tehnic: SKU nou (`supporter`) în `purchases.sku` (constrângerea și pay_apply), preț în Paddle cu custom_data, include Plus în shared/pay.js; cine are deja Plus să poată trece plătind doar diferența (de hotărât).
- [ ] Mai târziu, cu plăți reale: Plus anual (~9–15 €/an) pentru arhivă, statistici, conținut lunar; prețuri adaptate pe țări (MD/RO mai mici).
- Cumpărăturile trebuie ținute pe server (acum sunt doar pe dispozitiv) — vezi „Plăți reale”.

## 4. Mai spre final (înainte de lansarea mare / magazinele de aplicații)

- [ ] **Numele organizației** — nedecis.
  - Verificate și ocupate sau riscante: Plumdrop (personaj Disney), Plaivo (aplicație + firmă), Dailyplay (DailyPlay.ai), DevPlayFun (DevPlay/Devsisters, Dev.Play București), BSdev (mai multe firme), Daily Develop (daily.dev), Jellybloc/Gummybloc, Hueberry, SLBBPlay (sens vulgar în argou).
  - Rămase: **Bogslo Studio** (de verificat amănunțit), Slobo Games, Mochibloc Studio, Pastelix Games, Dailyo Games (apropiat de „Daylo”).
- [ ] **Numele „Pastelo”**: există un joc de gătit „Pastelo” pe Steam (LOBO House Interactive / Team Loom, lansare neanunțată). Pentru site nu e o problemă; de decis înainte de Steam / App Store / Google Play. De verificat mărcile la EUIPO și AGEPI.
- [x] **Domeniu propriu** pentru site (playpastelo.com, 21 dec) (în loc de bogdans31.github.io) — se leagă de punctul cu e-mailul.
- [ ] **Mutarea găzduirii de pe GitHub Pages pe Cloudflare** (începută 23 dec 2026). Motive: regulile GitHub Pages nu permit găzduirea afacerilor online; repo-ul trebuie să fie public. Cloudflare recomandă acum Workers cu fișiere statice (nu Pages); fișierele statice sunt gratuite și nelimitate.
  - [x] Pregătit și testat local: `wrangler.jsonc`, `tools/build_site.py` (face `dist/` fără PLAN, NOTE, tools, supabase), `tools/cloudflare_headers.txt`, `404.html`.
  - [x] 23 dec: proiectul „pastelo” legat de GitHub, publicat; site-ul live trece prin ruta `playpastelo.com/*` (Fail open → GitHub ca rezervă). DNS neschimbat. Revenire: se șterge ruta (Worker → Domains).
  - [ ] De verificat câteva zile: conturi, Google, cod pe e-mail, notificări, duel, PWA.
  - [ ] Apoi: Custom Domain în loc de rută, redirecționare www → playpastelo.com, oprit GitHub Pages, repo privat dacă vrem. Nu se ating MX, TXT, send, rsend.
- [ ] **Plăți reale** (Fără reclame, Plus, teme, figurine): acum sunt doar demonstrative. Plata reală cere Stripe sau Lemon Squeezy și verificare pe server; cumpărăturile trebuie ținute în Supabase, nu în progresul pe care îl poate modifica jucătorul.
  - **Verificat 23 dec 2026:** Lemon Squeezy se închide (31 mar 2027), Stripe nu acceptă Moldova. Candidat: **Paddle** (vânzător oficial: încasează și plătește TVA-ul); rezervă: Polar.
  - Ordinea: 1) formă legală (întrebat contabil / FISC: antreprenor independent sau SRL; codurile CAEM 58.21, 58.29 și 63.12 sunt pe lista antreprenorilor independenți, dar regimul e doar pentru servicii: de confirmat în scris că vânzarea prin Paddle intră); 2) mutare pe Cloudflare Pages; 3) cont Paddle + aprobarea domeniului; 4) cumpărături în Supabase, date de webhook; 5) termeni; 6) teste; 7) resetarea cumpărăturilor de probă.
  - Termeni de schimbat: secț. 1 și 26 (datele firmei), 10 (Paddle în loc de „Stripe sau Lemon Squeezy”, fără „demonstrative”), 11 (rambursări + buton de retragere UE, obligatoriu din 19 iun 2026), pagină separată de rambursare, confidențialitate (Paddle), bifă de acord înainte de plată, minori.
  - **Textele aprobate de Bogdan (23 dec 2026)**, în documentul „Pastelo: termeni, rambursări și confidențialitate”; se publică odată cu plățile reale:
    - Rambursare 14 zile, fără motiv. Anunț cu 60 de zile înainte dacă se închide serviciul. Plus demonstrativ se oprește, rămâne doar la admin. Indiciul în plus din Plus rămâne și la provocarea zilei (termenii o spun).
    - Pagina /rambursari: link în josul paginii principale (lângă Termeni), în termeni și în fereastra de plată. Paddle cere pagina accesibilă din navigarea site-ului.
    - Sub butonul de cumpărare: „Prin plată accepți Termenii și Rambursările. Dacă ai sub 18 ani, cere acordul unui părinte.” Fără link de rambursare în cont. La „Șterge contul”: „Pierzi și ce ai cumpărat.”
    - **Publicate în v236 (23 dec), în vigoare din 8 ian 2027**; versiunea veche: termeni/2026-12-22/. Anunțul de pe pagina principală dispare singur. Plățile reale NU pornesc înainte de 8 ian.
    - **PLĂȚILE REALE PORNITE pe 23 dec 2026 (v240), la decizia lui Bogdan**, înainte de răspunsul Fiscului. Oprire rapidă: `mode: "test"` în shared/pay.js. Termenii noi se aplică imediat la cumpărături; cine folosea deja site-ul și nu cumpără are versiunea veche până pe 8 ian 2027.
    - Se vinde DOAR Pastelo Plus: „Fără reclame” separat nu face nimic cât timp nu există reclame între partide. Când apar: `ONLY = false` în shared/pay.js și cardul înapoi în tools/legal/preturi.py.
    - Contul Paddle real (23 dec): identitatea verificată, produse, prețuri și token puse în shared/pay.js, OPRITE; pornire: `mode: "live"`. Webhook-ul real merge (test 200, 23 dec). Site aprobat, Apple Pay aprobat. Proba pe contul real, pe 0 lei: `?paylive=COD` (doar admin, v239), trecută pe 23 dec pentru ambele produse. Rămas în Paddle: contul bancar, arhivarea reducerii de probă.
    - Rămas: confirmarea Fiscului (dacă e „nu”: alt vânzător în secț. 1, 26 și confidențialitate), verificare de avocat, contul Paddle real.
    - Am promis că evidența plăților fără cont se șterge la cel mult 5 ani: de pus ștergerea automată în Supabase.
- [ ] **Aplicații pe telefon** (App Store / Google Play), dacă vrem: atunci intră și Apple obligatoriu.
  - **Ce ne trebuie (verificat 25 dec 2026).** Android întâi: cont Google Play personal (25 $ o dată), telefon Android pentru verificarea contului, 12 oameni înscriși la probă 14 zile la rând. iPhone mai târziu: cont Apple (99 $/an), căsuță poștală (în UE se afișează adresa vânzătorului sau o căsuță poștală).
  - Prima versiune Android: fără cumpărături (altfel Google afișează adresa întreagă). Plus luat de pe site merge după conectare; în aplicație fără link spre plata de pe site. Pe iPhone, Plus trebuie să se poată cumpăra și prin Apple.
  - **Termeni la lansarea aplicației:** secțiune nouă, scurtă, „Aplicația din magazine”: acordul e cu noi, nu cu Apple sau Google; noi răspundem de aplicație și de ajutor; ce cumperi în aplicație plătești și ceri înapoi la magazin, ce cumperi pe site rămâne la Paddle. Licența standard Apple se aplică singură dacă nu punem una proprie, deci nu ne trebuie altă licență. De adăugat aplicația și în secț. 1 (ce acoperă termenii) și în Confidențialitate.
- [ ] **Ștergerea automată a datelor vechi** (promisă în Confidențialitate): mesajele „Scrie-ne” și rezultatele duelurilor după 12 luni, plățile fără cont după 5 ani, numărătoarea pe IP după câteva zile (acum se șterge la întâmplare, din `guest_ping`). O funcție pornită o dată pe zi din baza de date. Așteaptă acordul lui Bogdan.

## 5. Idei pentru mai târziu

- Sub-joc Cuvinte cu diacritice (am hotărât: nu acum).

## Rezolvate recent

- Panou admin `/admin/` cu categorii (conturi, invitați, topuri, grafice), buton doar pentru contul de admin, jucătorii fără cont trimit un rezumat anonim (20 dec, v120–127).
- Ultimul e-mail ținut minte la reconectare; mesaj clar la limita de e-mailuri (20 dec, v122, v125).
- Blocuri: reclama pentru rotiri doar la 0 (cu Plus oricând, tot prin reclamă), buton play la rotiri, rotirile se salvează imediat, aspect luminos/întunecat în setări (20 dec, v113–119).

- Conturi cu e-mail (link + cod), progres salvat în cont, alegere la conflict, ștergere cont (19 dec, v47–48).
- Baza de date Supabase configurată prin conector: tabel `progress` cu RLS, funcția `delete_my_account` (19 dec).
- Calendarul zilelor salvează direct din jocuri (19 dec, v46).
- „Mută progresul pe alt dispozitiv” — înlocuit de conturi.

## v142 – SEO (21 dec)
- Titluri și descrieri noi pe cuvinte-cheie: „cuvântul zilei”, „joc cu blocuri online gratuit”, „joc de culori”.
- canonical, date structurate (WebSite, Organization, VideoGame), robots.txt, sitemap.xml.
- Secțiune „Jocuri zilnice gratuite, în browser” pe pagina principală (text vizibil + linkuri).
- Roboții de căutare văd pagina în română (fără să salveze limba); ?lang=xx în adresă alege limba.
- Pași pentru utilizator: trimite sitemap în Search Console, Bing Webmaster Tools, promovare (Reddit r/Romania, grupuri, TikTok).

## v144 – îndemn la cont
- Notificare mică jos pentru jucătorii fără cont: după 15 min de joc, 6 partide sau 2 zile. Max o dată la 3 zile, max 3 ori. În jocuri doar după 25 min. 8 limbi.

## v145 – PWA (aplicație instalabilă)
- manifest.webmanifest (nume, iconițe normale + maskable, scurtături Cuvinte/Blocuri/Nuanțe), iconiță iPhone fără colțuri negre (logo/pastelo-apple-180.png).
- sw.js (generat de tools/mksw.py din tools/sw.tpl.js la fiecare bump): pagini internet-întâi, fișiere cu ?v din memorie, joc fără internet. version.json, admin și Supabase nu trec prin memorie.
- shared/pwa.js pe pagina principală: buton „Instalează aplicația” (setări + jos pe pagină); Android/Chrome → fereastra browserului; iPhone → pași desenați. Prima pornire pe iPhone fără progres → invitație la conectare (memoria aplicației e separată de Safari).
- De făcut: notificări zilnice (push cu chei VAPID + funcție Supabase programată). Pe iPhone merg doar în aplicația instalată (iOS 16.4+).
- De verificat pe iPhone: conectarea cu Google din aplicația instalată (redirecționarea poate ieși în Safari); codul pe e-mail merge sigur.

## v146 – memento zilnic (notificări)
- Setări (pagina principală) → „Memento zilnic”. Ora automată după fusul orar: 19:00; Spania 21:00; Italia/Franța/Portugalia/Grecia 20:00.
- Max 1/zi, doar dacă n-a terminat cele 5 provocări; text cu seria („Nu-ți pierde seria de N zile”), 8 limbi.
- Server: tabele push_subs + push_keys (fără acces public), funcții push_pub/push_save/push_del/push_due/push_mark, funcția Edge push-daily (Web Push scris de noi, WebCrypto, testat cu decriptorul de referință), pg_cron „pastelo-push-daily” la minutul 2 din fiecare oră. Cheile VAPID generate pe server, nu au trecut prin chat.
- iPhone: doar în aplicația instalată.

## v147 – eticheta „Nou”
- Pe orice joc nou: <span class="newTag" data-t="newTag" data-new="<folder>" data-since="AAAA-LL-ZZ">. Dispare după 3 deschideri, 14 zile de la prima vedere sau 45 de zile de la lansare. Regulă de urmat la jocurile viitoare.

## v148 – muzică calmă
- shared/calm.js: muzică de meditație generată (acorduri lungi Dmaj9–Bm11–Gmaj7–Asus2, ton grav, boluri tibetane rare, foșnet de vânt, ecou). Nuanțe: muzică + sunete (atingere, mutare, rând gata = bol, final = cascadă). Blocuri: muzica ritmată înlocuită cu cea calmă (prin volumul de muzică al jocului).
- Reparat în shop.js: butoanele data-close ale jocului nu mai sunt preluate de magazin (eroare în Nuanțe).
- v357: Steaguri pornește din nou (versiunea fișierului comun cu Pe fir)
- v356: Pe fir: drum ușor, cu continentul arătat; Australia se colorează
- v355: Mozaic, joc nou: colorat pe numere cu mărgele, 84 de desene, fier de călcat la final, provocarea zilei, misiuni, 4 insigne, 8 limbi; numele lipsă din fereastra cadourilor
- v354: Suma 10: perechea bună nu mai e respinsă dacă a rămas aleasă altă cifră
- v353: Animații reduse oprește toate animațiile de pe prima pagină
- v352: Plus rămâne și fără internet; Parking: atingeri mai drepte, cifrele nu mai mută parcarea; probă cu pedale
- v351: Biliard: telefonul se poate bate, măsurat pe partide simulate
- v350: Iconița de la Parking trece prin toate vehiculele
- v349: Desenul de la Parking arată mașini, tiruri și bărci; iconița de la Blocuri nu mai rămâne goală
- v348: Parking: bărci, 10 niveluri cu fizică adevărată; panoul de recomandare se trage în jos, poza din el
- v347: Recomandă unui prieten: card pe prima pagină, buton în toate setările, imagine nouă cu toate jocurile
- v346: Parking: 20 de locuri diferite pentru tiruri; Biliard: reîncepe din setări, mesaj când neagra intră la spargere, pictogramă la Comenzi
- v345: Biliard: se vede bila căzută, ceas la Mediu, Greu și online, partida începută se continuă; ferestrele nu se mai mișcă odată cu punctul de efect
- v344: Trei misiuni pe zi în loc de șapte, premii mai mici; punctele de la insigne se trag cu degetul
- v343: Anunțul despre termeni nu se mai arată celor care intră prima dată
- v342: Biliard cu telefonul: linia mai scurtă la Mediu și Greu, telefonul lovește mai încet
- v341: Omul nou intră direct în Blocuri; tutorialul, numele, misiunile și contul vin după prima partidă; Admin: oameni separați de roboți și pașii până la joc
- v340: Parking: bara de direcție se întoarce singură la mijloc
- v339: Admin, „Revin des”: se numără și cine revine după o pauză și e trimis la meniu
- v338: Admin: tabul „Revin des”, cu orele la care intră jucătorii fără cont
- v337: Biliard: liniile lăsate de bile se șterg încet după fiecare lovitură
- v336: Parking: nivelurile 1–80 refăcute, parcări mari și diferite, camera merge după mașină
- v335: Fără lupa de pe iPhone la dublă atingere, în toate jocurile
- v334: Fotbal: 40 de lovituri noi, cu obstacole
- v333: Obstacole la Fotbal și Biliard, Parking 81–120, premiile misiunilor se iau cu mâna, volanul revine singur
- v332: Pagina principală pe calculator: jocul care urmează mare, restul plăci mici; pagina e de două ori mai scurtă
- v331: Fotbal: joc nou (nasturi pe stofă), meciuri cu telefonul, în doi și Duel 1v1 online, 40 de lovituri, provocarea zilei
- v330: Steaguri: 40 de niveluri pe timp; Moldova și România în mijlocul pozei
- v329: Steaguri: joc nou, vezi steagul și găsești țara pe glob, plus Rapid cu patru variante și album
- v328: Pe fir: joc nou, ghicești țara din povești pe un glob 3D, cu provocare zilnică, drum liber, Firul timpului și timbre
- v327: v327: săgeată spre cont pentru cine e nou, buton de instalare lângă prieteni, pași pentru Messenger și Instagram
- v326: v326: căutarea de adversar nu se mai blochează, „Spune-i ceva” la final, grupa de bile de la prima bilă, figurinele prietenilor pe buton
- v325: v325: în duelul din Parking, celălalt se vede lin, iar mașina celui care a terminat dispare
- v324: v324: cine termină primul în duel îl privește pe celălalt; în Parking se vede vehiculul fiecăruia
- v323: v323: duelul din XO, Golf și Biliard nu se mai oprește la revanșă; numele se ia din profil
- v322: v322: Provoacă un prieten la toate duelurile, desen pe fiecare joc, mai puțin text în duel și în Plus, Parking mai vioi
- v321: v321: punctele de pe prima pagină rămân rotunde când tragi de ele
- v320: v320: „Duel 1v1” peste tot și semnul 1v1 pe prima pagină
- v319: v319: meniul scurt în toate jocurile; punctele de pe prima pagină se ating și se trag
- v318: v318: meniul scurt apare și pe site (versiunea fișierelor meniu2)
- v317: v317: meniu scurt la Golf, Biliard și Parking (plăci și foi)
- v316: Golf: joc nou de mini-golf, 80 de gropi, trei gropi pe zi, duel online, mingi de câștigat și patru în Pastelo Plus
- v315: Parking și Biliard: sunete pentru mașini și bile, cu buton și volum separat de muzică
- v314: Prima pagină: textul cardului mare nu mai iese din margine pe calculator
- v313: Biliard: 100 de lovituri (40 „în ordine”), 12 bile cu care lovești, patru în Pastelo Plus
- v312: Biliard: joc nou, opt bile, cu telefonul, în doi, 40 de lovituri, provocarea zilei și duel online
- v311: Pastelo Plus: descrierea spune și de cele două vehicule din Parking
- v310: Parking: garaj cu 11 vehicule, 20 de tiruri cu remorcă, fără curcubeu
- v309: Parking: duel live 1 contra 1, trei parcări, câștigă cine le termină primul
- v308: Parking: 20 de niveluri grele (capitolele Grele și Fără greșeală), fără puncte de ghidaj și fără nicio atingere; punctele se pot opri și la celelalte.
- v307: imaginea de distribuire a paginii principale are toate cele 11 jocuri.
- v306: Parking, joc nou de parcat mașina: volan, săgeți sau bară, 60 de niveluri în șase capitole, provocarea zilei cu clasament, misiuni, 4 insigne, 8 limbi. De făcut mai târziu: remorcă, duel.
- v305: Admin: ora exactă la care a intrat fiecare invitat și fiecare cont; XO: scrie „Tu” când nu ai pus numele
- v304: XO: joc nou, X și 0 clasic, online 1 contra 1, doi pe același telefon sau cu telefonul (28 dec)
- v303: butonul de cont stă sus în profil: card colorat până te conectezi, apoi rând cu adresa (27 dec)
- v302: numele jocului din bara de sus stă pe mijloc în toate jocurile (27 dec)
- v301: Suma 10: butonul cu lupă face cifrele mai mari, iar tabla rămâne toată pe ecran și nu se mai mișcă (27 dec)
- v300: Suma 10: butonul cu lupă mărește cifrele; tabla se mută cu degetul. Licențe: pagina nu se mai mișcă lateral pe telefoane mici (27 dec)
- v299: „Despre Pastelo” tradus pentru toate cele 9 jocuri în 8 limbi; desenele Blocuri și Picături au câte o față pe fiecare piesă; poza pentru linkuri arată 9 jocuri (27 dec).
- v298: desenul Suma 10 de pe pagina principală: linia leagă egal cele două cifre, iar cercul „10” nu mai acoperă altă cifră (27 dec).
- v297: butoanele Prieteni și Setări de pe pagina principală sunt din nou o singură capsulă (27 dec).
- v296: ferestrele urcă de jos pe telefon și se trag în jos ca să le închizi, apăsare la fel peste tot, treceri line între pagini, iar în Blocuri piesa zboară înapoi în tavă (27 dec).
- v295: Schițe: butonul cu lupă mărește tabla; o muți cu două degete, trăgând de numere sau cu „Mută”
- v294: „Nouă” se cheamă acum „Cifre” (EN Numbers), în toate limbile; playpastelo.com/cifre duce la joc
- v293: Schițe (nonogram cu desene): joc nou, 74 de desene ale noastre, provocarea zilei, cinci mărimi, indicii explicate, album, misiuni, insigne, clasament
- v292: Muzică nouă, a noastră, aceeași în toate jocurile: pian moale, corzi, clopoțel rar
- v291: Telefonul întors pe lat și înapoi: pagina revine la loc în toate jocurile (bara de sus nu mai dispare)
- v290: Nouă (sudoku cu un desen ascuns), al optulea joc: provocare zilnică, 5 niveluri, album, misiuni, insigne, clasament; pictograma Setări desenată de noi
- v289: admin: invitații noi (reper „Numără de acum”, filtru Toți / Noi / Azi / 7 zile)
- v288: cadourile din admin ajung în cel mult un minut, și pe pagina deja deschisă; iconița Puzzle redesenată
- v287: admin, cadouri: numărul se scrie până la 99, „Din toate, la fel” și „Vezi grila” la Nuanțe
- v286: admin: fără zoom la dublă apăsare pe telefon
- v285: aplicația de pe iPhone: partea de sus a paginii nu mai e estompată de sistem (iOS 26+)
- v284: ferestrele de final refăcute în toate jocurile (desenul partidei, cifre, primele locuri din clasament), și la duel; pe lat, pe două coloane
- v283: inelul de experiență rotund, misiuni altfel în fiecare zi, feluri noi la Cuvinte, Nuanțe și Puzzle
- v282: tutorial pentru toată platforma, în 8 limbi, cu întrebare la „Sari peste”
- v281: misiuni medii și super grele, cadouri din admin, partea de sus cu profilul, cardul Duel live, priviri la grilă câștigate, alegerea contului Google
- v280: meniul din Blocuri în toate jocurile, 3 misiuni + „Mai multe”, forme la toate nivelurile din Aventură, revenirea la jocul din care ieși, cum se obțin figurinele
- v279: Puzzle: piesele se mișcă ușor și la 96 de piese (umbre și tablă desenate o singură dată)
- v278: Blocuri: meniul arată ca la celelalte jocuri; calendarul provocărilor se deschide din ecranul principal; salvările de la Picături sunt explicate
- v277: Cinci misiuni pe zi în fiecare joc și pe pagina principală; insignele doar în profil; calendar mai mic; tastatura de la Cuvinte răspunde la atingere; Trio spune cum câștigi mutări
- v276: Misiunile de azi în toate jocurile (premii: indicii, rotiri, salvări); reclamele de probă scoase, a doua șansă gratuită
- v275: Blocuri: unele niveluri pornesc cu forme pe tablă; Puzzle: 24 de tablouri de completat, 12 desene noi și trei provocări pe zi care dau indicii
- v274: Blocuri: piesele se trag mai ușor, fără întârziere când tabla e aproape plină; mod ușor automat pe telefoane slabe
- v273: Cuvinte: cuvântul se trimite singur la ultima literă, fără Enter; Blocuri: tabla e curată pe tema întunecată, fără pete gri
- v272: Suma 10: culori la întâmplare la Mediu, Greu, provocarea zilei și arhivă (nu mai arată perechile); la Ușor perechile rămân de aceeași culoare
- v271: securitate: scripturi semnate pe toate paginile, mesajele de la alți jucători trecute prin sită, canalul „online” fără date personale, jurnalul conectărilor în admin, HTTPS obligatoriu, text nou la confidențialitate
- v270: apăsări duble și cereri repetate: un singur indiciu, e-mail, invitație sau cerere la o apăsare dublă; noutățile pe e-mail rămân cum arată butonul; codul de prieten și răspunsul din admin nu se mai șterg când intră cineva pe site; mult mai puține mesaje „online”
- v269: pagini legale: acord la conectare (8 limbi), Confidențialitate completată (prieteni și dueluri, memento, protecție la abuzuri), Termeni: ce se vinde acum și cum vin notificările; textul memento-ului spune exact ce notificări vin
- v268: Trio: piesele speciale pornesc oriunde le muți sau la două atingeri, patru la fel în pătrat lasă o săgeată; Suma 10: cifrele ies clar pe întunecat; Trio, Picături și Puzzle se schimbă și ele când telefonul trece pe întunecat
- v267: termeni, prețuri, licențe și Plus: jocurile noi (Suma 10, Puzzle, Picături, Trio), avantajele Plus pentru ele și precizarea că Pastelo e un proiect independent, în 8 limbi
- v266: aspect propriu: floare la seria din Blocuri, culori și forme noi la Cuvinte, pătrățele care zâmbesc la Nuanțe, perechi care fac 10 la Suma 10; imagini de distribuire noi
- v265: joc nou Trio: trei la fel la rând, provocarea zilei cu 25 de mutări și clasament, joc liber, niveluri cu stele, 4 insigne
- v264: Cuvinte: jocul nu se mai blochează după o actualizare (lista de cuvinte se încarcă mereu; dacă nu vine, te întorci în meniu)
- v263: pagina principală pe telefon: insignele pe un singur rând care se trage lateral, cele câștigate primele
- v262: joc nou Picături: provocarea zilei cu 60 de piese și clasament, joc liber, niveluri Stele, 4 insigne; admin: țara din care intră jucătorii
- v261: Puzzle: colecția cu toate pozele, siluetele și firele terminate, care se pot deschide și reface
- v260: logo-ul de pe pagina principală sare din nou la apăsare și pe calculator (era acoperit de bara de sus)
- v259: pagina principală cu telefonul întors pe lat: mai multe jocuri alături, ziua și insignele pe două coloane
- v258: pagina principală lată pe calculator: toate jocurile la vedere, ziua și insignele în dreapta (telefonul neschimbat)
- v257: meniu principal nou „Jocul care urmează”: un card mare pe rând, raft cu toate jocurile, desene proprii pentru fiecare joc
- v256: joc nou Puzzle: Poza zilei (24 / 48 / 96 de piese, desene proprii, clasament), Umple forma și Fire cu niveluri fără sfârșit, 4 insigne; „Picături – În curând”.
- v255: Blocuri: Aventura 3 „Luna plină” (ianuarie 2027), lucrată de mână și aprobată de Bogdan; 15 niveluri, 4 desene noi din pietre. Apare singură pe 1 ianuarie.
- v254: Numele „e luat”: cine și-a pus numele în Instagram și trece în Safari îl poate folosi; invitații fără jocuri nu mai blochează nume.
- v253: Eroarea 1015 (prea multe cereri): actualizarea cere cam 37 de fișiere în loc de 100–122; dacă site-ul refuză, jocul se deschide din memoria telefonului.
- v252: Suma 10: fără „Înapoi”; „Joc nou” doar în meniu; 3 indicii pe tot jocul; reclama pentru indicii merge și când nu mai sunt perechi; provocarea zilei mai grea din 25 decembrie.
- v251: Suma 10: scor în loc de timp; jocul nu se mai termină când golești tabla (vine alta, mai grea), se salvează la fiecare mutare; clasamentul zilei pe puncte. O pagină veche nu mai poate primi fișiere noi (tabla strânsă într-un punct).
- v250: Suma 10: butonul „Altă tablă” de la pierdere, fără pictograma de trimitere.
- v249: Suma 10: „Înapoi” de cel mult 3 ori pe tablă; fără perechi și fără „+” = pierdere, cu „Încearcă din nou”; jocul liber are cifre colorate la toate nivelurile.
- v248: Suma 10: dacă perechea nu se potrivește, amândouă cifrele se deselectează.
- v247: Suma 10: jocul nu mai arată singur că nu mai sunt perechi; abia dacă apeși pe Indiciu, fără să-l consume.
- v246: Suma 10: cifra se alege în clipa în care pui degetul; merge rapid, cu două degete, puțin pe lângă sau trăgând; nu mai așteaptă animațiile.
- v245: Suma 10 cu regula nouă: perechi egale sau cu suma 10, pe rând, coloană, diagonală; „+” adaugă cifrele rămase; linie subțire de legătură.
- v244: joc nou Suma 10 (tabla zilei, joc liber, clasament, arhivă, 4 insigne); meniul principal pe rânduri; provocările zilei sunt 6; „Puzzle – În curând”.
- v243: linkurile de promovare se pot măsura (?de=…): admin → Invitați → De unde vin; confidențialitatea spune asta în 8 limbi
- v242: reclamele trec printr-o singură funcție (shared/ads.js), oprită până la aprobarea Google; mementoul zilnic alertează chiar dacă cel vechi e încă necitit; marketing trecut în plan
- v241: ads.txt și eticheta AdSense pentru verificarea site-ului (fără scripturi de reclame)
- v240: plățile reale pornite (Paddle), doar Pastelo Plus; termenii noi se aplică la cumpărături; pagina de prețuri actualizată
- v239: probă a plății pe contul Paddle real, pe 0 lei, doar pentru administrator (?paylive=COD)
- v238: pagina de prețuri (/preturi/) în 8 limbi, cu link în josul paginii principale
- v237: IDNO în termeni (secțiunile 1 și 26)
- v236: termeni, confidențialitate și pagina de rambursări pentru plăți prin Paddle (8 limbi), anunț pe pagina principală, acordul de dinainte de plată, avertisment la ștergerea contului
- v235: plata pe telefon: buton Apple Pay / Google Pay direct, în foaia Pastelo (Paddle express)
- v234: reparat: ferestrele lungi (profil, setări) se derulează din nou cu mouse-ul sau degetul pe card
- v233: fișierul Apple Pay pentru confirmarea site-ului (.well-known)
- v232: „Culorile tale”: card lat, primul la Teme, cu buton propriu
- v231: Plus: serie protejată (o dată la 7 zile), mutare înapoi la Blocuri, tema „Culorile tale”
- v230: rând Pastelo Plus pe pagina principală, vizibil doar când plata e pornită (acum: modul de probă)
- v229: temele și figurinele premium vin doar cu Pastelo Plus (fără 0,99 €); reparat: fereastra Figurine din Blocuri nu se deschidea
- v228: plata de probă Paddle conectată (doar cu ?paytest=1); CSP deschis pentru Paddle în pagina principală și jocuri
- v227: ferestrele nu mai alunecă în lateral, textul lung încape în butoane (toate limbile), pagina din spate stă pe loc
- v226: mesajele scurte se rup pe rânduri și încap pe orice ecran (regulă comună în btn.css); în Cuvinte se văd și peste meniuri
- v225: Plus oferit cadou din admin apare în fereastra contului și e anunțat o dată jucătorului
- v224: cumpărăturile se pot ține pe server, legate de cont (tabele, webhook Paddle, shared/pay.js în modul demo); Plus oferit cadou din admin
- v223: Aventura din Blocuri: la final medalie, numele aventurii și ploaie de confetti; „Trimite scorul” din nou simplu când există un pas următor
- v222: bara de experiență se oprește înainte de colțul rotunjit; insignele nu mai acoperă textul pe telefon
- v221: logo nou „P zâmbăreț” peste tot (pictograme, aplicație, notificări, imagini de partajare cu playpastelo.com, e-mailuri); tools/logo.py
- v220: subsol aranjat: buton Suport (deschide feedback), instalare, linkuri legale, copyright; favicon.ico + PNG pentru Google (SVG nu e acceptat acolo)
- v219: E-mailul cu noutăți: ca la memento, „Activat” + link mic „Oprește” (Setări și fereastra contului)
- v218: pagina nu mai poate rămâne fără stil: fișierele care nu ajung se cer din nou, iar service worker-ul are copie de rezervă și din versiunea dinainte
- v217: Blocuri: „Continuă · vezi o reclamă” după „Fără mutări” (o dată pe partidă, Clasic și Aventură; cu Plus fără reclamă; reclamă de probă); © pe pagina principală cu link „Detalii” spre Licențe
- v216: Licențe: notă de copyright © 2026 Pastelo, în 8 limbi
- v215: meniurile țin minte ultima alegere (clasament zi/lungime, arhivă, aventură, Joacă din Cuvinte, feedback) – PSEL în shared/lang.js
- v214: meniul de limbi Pastelo în Termeni, Confidențialitate, Licențe (Licențe are acum și alegere) și toate cele 8 limbi în setările din Cuvinte și Nuanțe; titlul din meniul Blocuri e numele jocului
- v213: Memento zilnic: odată activat, comutatorul dispare și rămâne „Activat” + link mic „Oprește”
- v212: setările rămân salvate: e-mailul cu noutăți (stare ținută minte pe cont, reîncercare, nu arată fals), memento-ul (se reface singur, spune dacă e pornit pe alt dispozitiv), setările dispozitivului nu se pierd la conectare
- v211: admin: „Invitați” mai strâns (o linie de rezumat, un rând pe invitat, detalii la apăsare)
- v210: rândul „Vibrații” ascuns unde nu funcționează (iPhone, calculator); rămâne pe Android
- v209: butoanele mari sunt mai mici, subțiri și plate în toate meniurile și ferestrele (shared/btn.css); acțiunile secundare sunt doar text
- v208: Ecranele de final minimaliste în toate jocurile (shared/end.css): un singur buton plin, „Trimite” ca rând simplu cu pictogramă, reia și acasă ca cercuri mici.
- v207: Intrarea și ieșirea din jocuri mai rapide: muzica se stinge în 0,5 s (era 1,1), răspuns imediat la apăsare, pagina următoare se pregătește când ajungi pe buton, iar pe internet lent se deschide din memorie după 0,3 s; ținta zilei se calculează după pornire.
- v206: Clasamentul zilei se deschide peste rezultat, nu sub el: o singură fereastră pe ecran, iar rezultatul revine la închidere (la fel la statistici și arhivă).
- v205: E-mail când apare ceva nou: aventura lunii se anunță singură pe 1, în 8 limbi, doar celor care au bifat; acord separat pentru jocuri și aventuri, dezabonare cu un clic, probă din admin. Așteaptă cheia RESEND_API_KEY în Supabase.
- v204: Pregătit locul pentru aventurile lunare lucrate de mână și aprobate (HAND în blocuri/aventuri.js), verificarea greutății (tools/advsim.py) și tools/bump.sh.
- v203: Pastelo Plus: arhiva provocărilor din orice zi trecută, în toate jocurile (ieri e liber pentru toți), statistici detaliate în profil, +1 indiciu la Cuvinte și Nuanțe (shared/plusx.js; pst_dlog = rezultatele zilnice, pst_arc = arhiva).
- v202: Termeni, confidențialitate și licențe în toate cele 8 limbi (sursele în tools/legal); la confidențialitate: clasamentul zilei.
- v201: Cuvinte în toate cele 8 limbi (18 liste noi, tastaturi pentru rusă, germană, franceză, spaniolă), setările și magazinul din Cuvinte și Nuanțe traduse complet, „Despre Pastelo” în 8 limbi; statisticile de cuvinte adună toate limbile; e-mailurile folosesc limba exactă a contului.
- v200: Comparația la provocarea zilei în toate cele trei jocuri: „mai bine decât X% dintre jucătorii de azi”, locul, clasamentul zilei (azi / ieri). Server: tabel day_scores, funcții day_submit / day_board; numele vin din player_names; shared/daytop.js.
- v199: Blocuri: Aventura 2 „Zăpada” (15 niveluri, obiective noi: serie, linii duble, amestecuri; pietre în desene) + aventură nouă pe întâi ale fiecărei luni, construită automat (blocuri/aventuri.js), cu numărătoare inversă în meniu și la final.
- v149: Blocuri – muzica mai calmă și mai încetă (filtru 1300 Hz, boluri de ~2x mai rare și mai încete, doar note joase, foșnet mai slab, volum ~0.3), direct spre ieșire, fără întăriri la linii/serii.

## v150 – Duel live (Blocuri)
- blocuri/live.js: buton „Duel live” în meniu. Caută adversar (cameră comună „pastelo-duel-lobby”, primii doi sunt puși împreună; după 25 s: Botul Pastelo, scris clar, sau mai aștepți), Creează cameră (cod de 4 litere + link ?live=COD), Intră cu cod. Camera plină la al treilea.
- 3 minute, numărătoare 3-2-1, aceeași sămânță (primele piese identice), jos: timp, adversarul, scorul și tabla lui în mic, în direct. Ieșirea din joc = renunțare; adversarul câștigă. Revanșă când vor amândoi. Victoriile intră la insigna Duelist.
- Doar Supabase Realtime (broadcast + presence), fără tabele. Testat cu un Realtime simulat între pagini; de testat pe două telefoane.
- Următorul: Nuanțe live (cine aranjează primul aceeași grilă).
- v151: indicator online la Duel live: „N jucători caută adversar acum” (prioritar) sau „N jucători online acum”, cu punct verde care pulsează, pe buton și în fereastră. Nu apare niciodată „0”. Doar privim canalele, fără să ne anunțăm.
- v152: Admin actualizat. Taburi noi: „Dueluri” (camere active în direct cu scor și timp, cine caută adversar, dueluri pe zi, jurnalul duelurilor terminate, KPI aleator/cod/bot) și „Notificări” (abonați memento, trimise azi/total, erori, ore, limbi, fusuri, dispozitive; aplicația instalată). Prezentare: carduri „Duel live” și „Memento zilnic”. Online: etichete „aplicație” și „duel CXMW · 640:720” / „caută duel”. Buton Reîncarcă cu rotire.
  Server: tabel duel_log + duel_log_add (anon, limită pe IP) + admin_duels + admin_push. Prezența include d (stare duel) și a (aplicație); guest_ping trimite app/push.
- v153: Duel live – reconectare: cine iese (închide pagina, pierde netul, reîncarcă, apasă înapoi) are 45 s să revină (fereastră „Ai un duel în desfășurare” cu numărătoare, Revino / Renunță). Adversarul vede „X s-a deconectat · 0:44” în locul numelui; dacă nu revine, duelul se încheie și adversarul câștigă. La revenire primești scorul și tabla celuilalt pe loc. Merge și cu botul.
- v154: „Renunță la duel” trimite pe loc mesajul quit în cameră; adversarul primește imediat „Adversarul a ieșit. Victorie!” (nu mai așteaptă cele 45 s).
- v155: Recompense doar pentru Duel live (contra jucătorilor; botul nu contează, Plus nu le deblochează).
  Statistici în pst_live (p, w, st, bs, cb, re) – se sincronizează cu contul.
  Figurine (tip "duel"): Gladiator (3 victorii), Eroul neînvins (5 victorii la rând), Campion (15 victorii). Apar în magazin la „Doar din Duel live” cu progres (2/5); deblocarea se anunță pe ecranul de rezultat.
  Insigne: Primul duel live, Campion live (trepte 3/15/50), Neînvins (5 la rând), Răsturnare (victorie după −500), Revanșa (câștigi o revanșă). Traduse în 8 limbi.
- v156: Figurinele de duel se obțin doar prin puncte de duel sau insigne de duel. Puncte de duel (pst_live.pts): victorie 30 (20 dacă adversarul abandonează), egal 15, înfrângere 10; botul nu dă puncte. Gladiator = 300 puncte, Campion = 1.500 puncte, Eroul neînvins = insigna Neînvins (5 la rând), Fenix (nou) = insigna Răsturnare. Rezultatul arată „+30 puncte de duel · ai 310”, meniul duelului arată totalul. Cine avea deja dueluri primește punctele calculate din victorii/înfrângeri.
- v157: Figurinele de duel au chenar strălucitor cu lumină care trece: aur (Gladiator, Fenix) și diamant (Eroul neînvins, Campion), în profil și în magazin, și când sunt blocate.
- v163: Nuanțe tradus în toate cele 8 limbi (secțiunea "nu" din shared/i18n). Duel live și la Nuanțe: cursă pe aceeași grilă (mărime medie, fără „Vezi grila” și indicii), câștigă cine o aranjează primul; la 3 minute, cine are mai multe pătrățele la locul lor. Jos: timp, adversarul, „12/25”, grila lui în mic în culorile voastre. Bot, camere cu cod, căutare (canal separat „pastelo-nuduel-lobby”), reconectare 45 s, Renunță, puncte de duel și figurine comune cu Blocuri.
  Cod: logica de duel mutată în shared/live.js (comună); blocuri/live.js și nuante/live.js sunt adaptoare (window.__liveGame); shared/duelui.js = fereastra de duel pentru Nuanțe. Admin: arată jocul (Blocuri / Nuanțe) la camere și în jurnal.
- v164: Nuanțe – Duel live are card propriu în meniu (titlu, descriere, eticheta „1 vs 1”, două grile mici „tu vs adversar”, buton „Intră în duel” cu degradeu din toate culorile temei care curge încet). Se schimbă cu tema și merge și pe întunecat.
- v165: Nuanțe duel – grila are aceeași paletă pentru amândoi (din sămânța camerei), indiferent de temă; restul ecranului rămâne în tema fiecăruia. Mesaj la început: „În duel, grila are aceleași culori pentru amândoi”. Blocuri: fiecare cu tema lui (tema e doar înfățișare).
- v166: Nuanțe duel – grila folosește una dintre cele 14 teme Pastelo (inclusiv cele din magazin), aleasă din sămânța camerei: aceeași pentru amândoi, alta la fiecare duel și revanșă. La început apare sus „Tema duelului: Sakura”, cu cele 6 culori și „aceeași pentru amândoi”. Restul ecranului rămâne în tema fiecăruia; tema nu se deblochează.
- v167: punctele de duel afișate discret: pastilă mică pe fundal deschis, text gri, doar numărul îngroșat, un romb mic în culorile temei (în meniul duelului și pe ecranul de rezultat).
- v168: Blocuri Aventură – la nivel complet nu mai apare brusc fereastra (era după 0,35 s): întâi „Nivel complet!” mare pe tablă, confetti în 6 locuri și jeleul bucuros, apoi fereastra după ~1,9 s. Duelul rămâne cu încheierea rapidă.

## De făcut – Aventura nouă (notat 22 dec)
- [x] (v199) După ce jucătorul termină Aventura (toate nivelurile), trebuie să urmeze o Aventură nouă (alt set de niveluri, alte obiective).
- [x] (v199) Până apare următoarea: pe ecranul „Aventură terminată!” și în meniul Aventurii, un cronometru cu numărătoare inversă până la noua Aventură (zile / ore / minute), ca jucătorul să știe când să revină.
- v198: Blocuri: sunetul pieselor nu se mai taie brusc (note mai lungi, cu stingere rotunjită până la zero); la fel la combinații, nivel câștigat și final de joc.
- v197: Blocuri fără sunet pe dispozitivele la 48 kHz: ecoul era fixat la 44,1 kHz și oprea tot sunetul → se adaptează la rata dispozitivului. Muzica pornește lin imediat la intrarea în meniul jocului (evenimentul „pastelo-audio” din shared/leave.js; unde browserul cere, la prima atingere) și se stinge rotunjit în 1,1 s la ieșire. Sunetul oprit de sistem (apel, blocare) se reia la atingere.
- v196: admin → Server: stare generală, verificare live din browser (site, conturi, date, dueluri live; la 30 s), istoric pe 24 h / 7 / 30 zile, căderi și reveniri, conexiuni, spațiu, tabele, sarcini automate, linkuri de stare la furnizori. Server: server_tick (pg_cron la 5 min) + srv_checks / srv_incidents, admin_server; alertă push doar către admin la 2 eșecuri la rând și la revenire (push-daily, mod „alert”). Dacă pică Supabase cu totul, alerta vine abia la revenire.
- v195: la ieșirea dintr-un joc muzica se stinge treptat (0,6 s) și pagina se estompează (shared/leave.js, PLEAVE(url)); la fel când aplicația e pusă deoparte. Toate sunetele trec printr-un volum general.
- v194: „Căutăm un adversar…” arată un inel cu secundele rămase (25 → 0) și „Mai aștepți cel mult N s”; apoi apare varianta cu botul.
- v193: nu mai poți juca duel împotriva ta (același cont pe două dispozitive sau două file): nu se potrivesc la căutare, iar în aceeași cameră al doilea primește „Ești deja aici de pe alt dispozitiv”. + Figurina reacționează la atingere (PFIG.poke: săritură, clătinat, turtit, forme în jur, sunet; efect propriu la aur / diamant; 5 atingeri = explozie mare).
- v192: figurina specială aleasă strălucește pe conturul ei (aur / diamant, PFIG.glow): în profil, în bara de sus, în meniul și antetul Cuvinte și mascota din Blocuri (acolo fără animație, pentru viteză).
- v191: nume de joc unice (shared/names.js + tabelul player_names, RPC name_claim): contul sau dispozitivul invitatului rezervă numele; fără deosebire de majuscule, diacritice, spații; propune o variantă liberă; nume rezervate (admin, pastelo, moderator…); numele unui invitat inactiv 90 de zile se eliberează; trigger pe progress ca plasă de siguranță.
- v190: tema de culori se alege și din profil (pagina principală): o pastilă mică sub culorile jeleului, care deschide fereastra de teme din shared/shop.js (opt.hub: pagina principală își păstrează culorile). Fereastra de teme tradusă și în ru, es, pt, fr, de, it; lacătul din ea micșorat.
- v189: Blocuri pe lat: inima din spatele scorului mai mică (nu mai urcă peste butoane și nici peste „Record”), „Serie ×N” pe un singur rând, butonul de rotiri nu mai atinge tabla.
- v188: telefonul întors pe lat (shared/land.css, condiția landscape + înălțime sub 520 px): Blocuri = scor stânga, tabla la mijloc, piesele în dreapta; Nuanțe = informații stânga, grila dreapta; Cuvinte = tabla stânga, tastatura dreapta; meniurile pe două coloane, ferestrele se derulează, bara duelului live în stânga-jos. Pe înalt nimic schimbat.
- v187: newsletter (e-mail când apar jocuri noi), doar cu acord: bifă nebifată la conectare (se aplică și la Google), comutator în cont și în Setări (pagina principală); tabel newsletter + RPC newsletter_get/set/unsub; pagina /dezabonare/?t=TOKEN (8 limbi, noindex); admin → Notificări: abonați, limbi, Copiază adresele, CSV cu linkuri de dezabonare. Confidențialitate: secțiune nouă. Trimiterea e-mailurilor: deocamdată manual (ex. Resend Broadcasts), la lansarea unui joc nou.
- v186: jucătorul e anunțat când mesajul lui e rezolvat: la următoarea intrare în joc apare „Problema ta a fost rezolvată!” (mesajul lui + răspunsul din admin, o singură dată) și notificare push dacă are memento-ul pornit. Admin: câmp „Răspuns pentru jucător” la Rezolvat. RPC feedback_mine / feedback_seen, trigger → push-daily (fbdone).
- v185: admin Feedback: căsuța „Rezolvate” (mesajele marcate rezolvate) + numărul de mesaje pe fiecare căsuță.
- v184: butonul de cont din Setări (pagina principală) nu mai poate rămâne gol: textul se reface la fiecare deschidere a setărilor, cu „Contul tău” de rezervă.
- v183: butonul „Scrie-ne: problemă sau idee” în setările tuturor paginilor (shared/feedback.js): Problemă / Idee / Altceva, mesaj, e-mail opțional, se trimit și pagina, limba, versiunea, dispozitivul; max 5/oră. Tabel feedback + RPC feedback_send; Panou admin → Feedback (filtre, Răspunde pe e-mail, Rezolvat). Confidențialitate: secțiune nouă.
- v182: potrivire după experiență la „Caută adversar” (Blocuri și Nuanțe): rating = puncte de duel + experiența în joc; se caută întâi cineva apropiat, marja crește la fiecare 3 s, după ~12 s te potrivește cu oricine e în căutare (apoi botul la 25 s, ca înainte).
- v181: Nuanțe: la schimbarea greutății (Ușor/Mediu/Greu) meniul rămâne pe loc, nu mai sare sus.
- v180: provocarea între prieteni fără cod de cameră: cel care provoacă vede „Provocare trimisă” (pictograma jocului, „Așteptăm pe X…”, Anulează retrage provocarea → prietenul e anunțat); cel provocat vede „Intri în duel cu X”. RPC invite_cancel.
- v179: reintrarea în duel rămâne posibilă până la finalul duelului (nu doar 45 s): fereastra „Ai un duel în desfășurare” stă deschisă până apeși Revino sau Renunță; adversarul joacă mai departe și vede „X s-a deconectat · timp rămas”.
- v178: ferestrele „X te provoacă!” și „Ai un duel în desfășurare” nu se mai închid la atingerea spațiului gol (doar din butoane; data-lock pe #duelMod).
- v177: reintrare în duel de oriunde: pe pagina principală (și în celălalt joc) apare „Ai un duel în desfășurare la Nuanțe/Blocuri” cu numărătoare (45 s), „Revino în duel” (te duce direct înapoi, ?resume=1) sau „Renunță” (adversarul câștigă pe loc). Ieșirea se notează și când pagina se ascunde pe telefon (visibilitychange).
- v176: fereastra „X te provoacă!” are pictograma jocului (Blocuri / Nuanțe, animată) și butonul „Intră în duel” în culorile jocului.
- v175: buton „Refuză” la provocările din lista Prieteni (dispare pe loc, cel care provoacă e anunțat).
- v174: iconița Prieteni direct în HTML-ul paginii principale (apare imediat) + verificare care o pune la loc dacă lipsește; service worker-ul verifică paginile mereu la site (no-cache), ca telefonul să nu rămână cu o versiune veche.
- v173: refuzul provocării: cel care provoacă vede „Ana a refuzat provocarea” (fereastră cu jeleu trist, butoane Prieteni / Închide), camera se închide. Vine pe loc prin canal sau, dacă nu, prin verificare la 4 s (RPC invite_status).
- v172: butoanele de alegere a jocului mai mici (și „Închide”).
- v171: alegerea jocului la „Provoacă” (pagina principală) cu butoane în stilul fiecărui joc (pictogramă + culori + o frază scurtă).
- v170: butonul Prieteni și pe pagina principală (lângă setări; „Provoacă” întreabă jocul, apoi intri în joc ca gazdă). Butonul „Panou admin” mutat în Setări (primul rând), doar pe contul de admin.
- v169: Prieteni (doar cu cont) în Blocuri și Nuanțe: iconiță „Prieteni” în meniu (cu bulină pentru cereri/provocări). Cod de prieten de 6 caractere + link ?friend=COD, adăugare cu cod, cereri (acceptă/refuză), listă cu figurina, online acum / joacă acum / puncte de duel, ștergere (dublă atingere). „Provoacă” → cameră de duel în jocul curent („Așteptăm pe Ana…”) + provocarea ajunge pe loc (canal „pastelo-u-<id>”) sau la deschiderea jocului (10 min) + notificare push dacă are memento-ul pornit. Refuzul anunță pe cel care provoacă.
  Server: friend_codes, friends, duel_invites; my_friend_code, friend_add, friend_respond, friend_remove, friends_list, invite_send, invite_answer, pst_pub; trigger → funcția push-daily (mod „invite”).

## Marketing – următorul pas mare (notat 23 dec, cerut de Bogdan)
- Întrebarea: cum află lumea de Pastelo. De lucrat împreună: public, mesaj, canale, calendar pe săptămâni, cum măsurăm.
- Planul pe 4 săptămâni (RO + MD + internațional), locurile și textele: documentul „Pastelo: plan de marketing pe 4 săptămâni” din Claude.
- Linkuri măsurate (v243): `?de=tiktok`, `?de=instagram`, `?de=youtube`, `?de=facebook`, `?de=reddit-ro`, `?de=dles`, `?de=playlin`, `?de=hn`. Se văd în admin → Invitați → De unde vin.
- De pornit de la ce există deja: provocarea zilei în 8 limbi, rezultatul de trimis prietenilor, duelul live, SEO (v142).

## Când pornim reclamele și „Fără reclame” (2,99 €) – împreună (hotărât 23 dec)
- [ ] Confidențialitate: textul nou „Cookie-uri și reclame”, aprobat de Bogdan (ciorne/reclame/confidentialitate.md, 8 limbi), plus fraza de la început despre reclamele personalizate.
- [ ] De hotărât ce primește cel cu „Fără reclame”: acum reclamele sunt doar la alegere, deci trebuie să ia recompensa fără reclamă, altfel opțiunea nu face nimic. Apoi ultima frază din text se completează.
- [ ] Opțiunea înapoi în vânzare: `ONLY = false` în shared/pay.js și cardul din tools/legal/preturi.py; termenii verificați. Pașii pentru reclame sunt în NOTE.md.
