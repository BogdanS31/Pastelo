# Pastelo – fișă de context

Platformă web de jocuri minimaliste în culori pale, cu o provocare zilnică pentru fiecare joc.
Planul complet: documentul „Platforma Pastelo – plan de început” de pe claude.ai.

## Structura folderului

```
pastelo/
  index.html            pagina principală (lista jocurilor, streak, record, RO/EN)
  shared/pastelo.css    stilul comun: culori, fonturi, colțuri, butoane (.card, .big, .ico, .st)
  shared/fonts.css      fontul Nunito
  shared/fonts/         fișierele fontului (.woff2)
  blocuri/index.html    jocul de blocuri (cod compilat, un singur fișier)
  cuvinte/index.html    jocul de cuvinte (cod lizibil, comentat)
  cuvinte/liste/        listele de cuvinte: ro-5.js … en-7.js
  NOTE.md               această fișă
```

Fiecare joc nou primește folderul lui (de ex. `cuvinte/index.html`) și folosește `../shared/pastelo.css`.

## Stil

- Fundal `#fbf7f2`, text `#4a4458`, text secundar `#726b85`, carduri albe cu umbră moale.
- Piese pastel: `--p0` … `--p6`; gradient curcubeu `--rb` doar pentru accente mici.
- Font Nunito, titluri 800–900. Colțuri rotunjite 12–26px.
- Mod întunecat automat după setarea telefonului.
- Texte în română și engleză; limba se salvează în `pst_lang`.

## Date salvate în browser

Toate cheile au prefixul `pst_` și valori JSON:
- `pst_best`: recordul la Blocuri
- `pst_day`: `{ d, best, last, streak }` pentru provocarea zilei (date în format AAAA-LL-ZZ, ora locală)
- `pst_lang`: `"ro"` sau `"en"`
- `pst_w_ro5` … `pst_w_en7`: jocul de azi la Cuvinte `{ d, guesses, done, won }`
- `pst_w_stats_ro5` …: statistici pe nivel; `pst_wday`: `{ last, streak }` pentru Cuvinte
- Setări comune (butonul cu rotiță de pe pagina principală): `pst_lang`, `pst_uitheme` (`"auto"`/`"light"`/`"dark"`, aplicată în toate paginile), `pst_sfx`, `pst_mus`, `pst_vib`, `pst_lite` (aceleași chei ca în Blocuri), plus `pst_sfxVol` și `pst_musVol` (volum 0–1, implicit 1). În Blocuri volumul se aplică prin `window.__psv` / `window.__pmv`, iar nodurile audio sunt expuse ca `window.__pa`.
- Pagina principală arată streak-ul cel mai lung activ dintre jocuri.
- Pagina principală mai salvează: `pst_hist` (zilele jucate, ultimele 60), `pst_maxStreak`, `pst_badges` (insigne deblocate), `pst_avatar` (culoarea mascotei), `pst_partyDay` (confetti o dată pe zi). Numele jucătorului e `pst_lbName`, același ca în Blocuri.
- XP = jocuri Blocuri ×10 + linii șterse + cuvinte jucate ×10 + câștigate ×20 + cuvinte de 7 litere ×10 + cel mai lung streak ×15. Nivelul următor cere 100, apoi +50 XP la fiecare nivel.

Pagina principală citește aceste valori ca să arate streak-ul și dacă provocarea zilei a fost jucată.

## Stadiu

- [x] Faza 1: pagina principală, stilul comun, Blocuri mutat pe site
- [x] Faza 2: provocarea zilei (aceleași piese pentru toți, din data zilei), partajare text cu emoji, buton „Toate jocurile”
- [x] Faza 3: jocul de cuvinte (5 ușor, 6 mediu, 7 greu; fără diacritice; RO și EN; 6 încercări)

## Cuvinte – cum sunt făcute listele

- Răspunsuri: ~400 de cuvinte pe nivel, dintre cele mai folosite (frecvență din subtitrări, verificate în dicționarul Hunspell ro_RO / lista engleză), fără nume proprii și cuvinte nepotrivite. Ordinea e amestecată fix, deci toată lumea are același cuvânt în aceeași zi.
- Cuvântul zilei = lista[numărul de zile de la 1 dec 2026 % lungimea listei].
- Încercări acceptate: toate formele din dicționar + lista de frecvență (zeci de mii pe nivel).
- Răspunsurile includ și forme de verbe (de ex. „tragi”); se pot curăța manual în fișierele din `liste/`.
- [ ] Faza 4: lansare beta (domeniu, statistici, test cu prieteni)

## Modificări peste codul compilat din Blocuri

Codul jocului e minificat; schimbările noastre sunt puse separat, ușor de găsit:
- un `<style>` și un `<script>` marcate „Pastelo:” la finalul fișierului (legătura „Toate jocurile” și `window.pasteloShareDay`);
- în codul jocului, butonul `#oSh` apelează `pasteloShareDay` când modul e `day`; în celelalte moduri trimite imaginea cu scorul, ca înainte.
- Textul partajat conține un mozaic 4×4 din tabla finală, scorul, streak-ul și linkul site-ului (acum adresa paginii; se schimbă singur pe domeniul real).

## Fără reclame și Pastelo Plus (Blocuri)

- „Fără reclame”, 2,99 €: `pst_noads`. Scoate reclamele între partide (de pus după ce site-ul are jucători care revin). Reclamele opționale pentru rotiri rămân, doar la alegerea jucătorului.
- „Pastelo Plus”, 4,99 €: `pst_plus` + `pst_noads`. Toate temele deblocate, +2 rotiri la începutul fiecărei partide (nu în Provocarea zilei, ca scorurile zilei să fie comparabile) și insigna ✨ Plus pe profil.
- Fără „pay-to-win”: nimic din Plus nu schimbă Provocarea zilei.
- Plata e încă demonstrativă. Pentru plata reală: conturi + verificare pe server + Stripe / Lemon Squeezy.

## Teme

- 5 teme de bază (Ocean gratuită, celelalte se deblochează din linii șterse sau cu Plus).
- 8 teme premium, 0,99 € fiecare sau toate cu Pastelo Plus: Retro, Clasic, Sakura, Toamnă, Iarnă, Bomboane, Arcade, Grădină. Sunt la finalul listei `ce` din cod, cu `prem:!0`, `id` și `name:{ro,en}`.
- Temele cumpărate: `pst_themes` (listă de id-uri). În setări, rândul „Temă” arată doar tema curentă și deschide meniul „Teme” (`#thShop`), cu trei secțiuni: Temele tale, Se deblochează jucând, Mai multe teme (de cumpărat).

## Figurine (accesorii pentru jeleu)

- Definite în `shared/figurine.js` (`window.PFIG`), folosite de Blocuri (mascota `#mas`, rândul „Figurină” din setări, meniul `#figShop`) și de pagina principală (avatarul și alegerea din profil).
- 1 gratuită (Jeleu), 6 la 0,99 € (Pisicuță, Pirat, Vrăjitor, Rege, Bucătar, Astronaut), 8 vin cu temele premium (Domnul Retro, Domnul Clasic, Floare de cireș, Căciulă de toamnă, Fular de iarnă, Fundiță, Ochelari pixel, Grădinar). Pastelo Plus le include pe toate.
- Chei: `pst_fig` (figurina aleasă), `pst_figs` (figurinele cumpărate). Cele cu temă se dețin automat dacă tema e în `pst_themes`; la cumpărarea temei, figurina se aplică singură.
- Accesoriile sunt desenate în coordonatele jeleului (0–40); culoarea jeleului rămâne a temei (în joc) sau a profilului (pe pagina principală).

## Setări și magazin în Cuvinte

- `shared/shop.js` (`window.PSHOP`) adaugă în Cuvinte butonul ⚙ cu: limbă, temă culori, figurină, aspect, vibrații, „Fără reclame”.
- Folosește aceleași chei ca Blocuri (`pst_theme`, `pst_themes`, `pst_plus`, `pst_noads`, `pst_life`, `pst_fig`, `pst_figs`), deci cumpărările sunt comune.
- Lista `THEMES` trebuie ținută în aceeași ordine ca `ce` din Blocuri. Fiecare temă are și `ok`/`near` (culorile literelor).
- Figurina aleasă apare lângă titlul „Cuvinte” (`#psAv`).
- Sunete și muzică în Cuvinte: `SND` în `cuvinte/index.html`, generate cu Web Audio. Folosesc aceleași chei ca Blocuri: `pst_sfx`, `pst_mus`, `pst_sfxVol`, `pst_musVol` (0–1).
  - Sunete: clic de plăcuță la tastare; note de marimbă la întoarcerea literelor (sus = corect, mijloc = în alt loc, surd = lipsă); arpegiu la câștig.
  - Muzică: acorduri liniștite (Fmaj7–Em7–Dm7–Cmaj7) și celestă rară.
- Butoanele Restart și Acasă din setări (`opt.onRestart`, `opt.home`).
  - Restart reia cuvântul zilei de la zero.
  - Statisticile se numără o singură dată pe zi (`S.rec`).

## Cuvinte: meniu și niveluri

- La intrare apare meniul `#menu` cu „Cuvântul zilei” (5/6/7, cu bife pentru azi) și „Niveluri”. Linkul `?m=day` sau `?m=lv` sare direct într-un mod.
- Săgeata ← din joc duce înapoi în meniu.
- Nivelurile fără sfârșit se salvează în `pst_wlv_{lang}`: `{lv, best, used, word, len, guesses, done, won}`.
- Lungimea cuvântului, prin `lenFor(L)`:
  - nivelurile 1–19 au 5 litere;
  - 20–39: 6 litere la fiecare al treilea nivel;
  - 40–59: mai ales 6 litere;
  - 60–79: 7 litere la fiecare al treilea nivel;
  - 80–99: jumătate cu 7 litere;
  - 100+: mai ales 7 litere.
- Greutatea în cadrul unei lungimi: `k/(k+60)`, unde k e numărul de niveluri jucate la lungimea aceea.
  - Cuvintele sunt sortate după raritatea literelor și după literele repetate.
  - Se alege dintr-o fereastră care se mută spre cuvintele rare.
- Încercările: 7 la nivelurile 1–5 și la primele 3 cuvinte dintr-o lungime nouă; în rest, 6.
- La pierdere rămâi la același nivel, cu alt cuvânt. Statisticile zilei nu se schimbă.

## Duel 1v1 la Blocuri (prin link, fără server)

- Codul e în `blocuri/duel.js`. Nu mai există butonul separat din meniu: duelul pornește doar din butonul „⚔️ Provoacă un prieten” de la finalul jocului Clasic.
- Revanșa pornește o partidă Clasică nouă.
- **Jucător nou care primește un link de duel** (fără `tutDone` și fără nicio partidă jucată): vede întâi butonul „🎓 Învață jocul întâi (30 s)”.
  - Butonul pornește tutorialul obișnuit.
  - La final, `To()` apelează `window.__tutEnd`, care arată fereastra „Gata, știi să joci!”, cu butonul „Începe duelul”.
- Cine acceptă un duel are tutorialul marcat ca terminat, prin `__py`, cache-ul `y` din joc.
- Un duel e o partidă clasică cu piese din seed. Se pornește cu `window.__duelSeed = cod`, apoi `__pstart("cls", 1)`.
  - RNG-ul e `or("duel" + seed)`.
  - Regulile sunt fixe (`Ye`), fără asistență și fără rotirile bonus din Plus (`c.rot = Zo`).
  - Duelul nu salvează partida clasică (`sv_cls`) și nu are fantomă.
- La final, `ya()` apelează `window.__duelEnd(score, seed)` în loc de `#over`.
- Linkul arată așa: `blocuri/index.html?duel=<base64url JSON {s, a, as[, b, bs]}>`.
  - `a` / `as` sunt numele și scorul celui care provoacă.
  - `b` / `bs` sunt numele și scorul celui care răspunde.
- Duelurile mele se țin în `pst_duels[seed]`: `{role: host|guest, st, sc, done, a, as}`.
  - Scorul se salvează în fiecare secundă, ca o reîncărcare să nu dea o a doua încercare.
- Funcții expuse din IIFE: `__pstart`, `__pG`, `__pshow`, `__pLe`.
- **Jurnalul pieselor:** fiecare partidă Clasică nouă (fără tutorial și fără reluare) și fiecare duel notează piesele primite în `c.plog = {p: [formă*6+culoare], t: [culori-țintă]}`.
  - Notarea se face prin `Gn` și `__tc` / `__tcr`.
  - `ui()` (refacerea partidelor salvate) oprește temporar jurnalul.
- **Linkul de provocare** conține și jurnalul gazdei:
  - `l` = 2 caractere base36 pe piesă;
  - `u` = culorile-țintă;
  - `r` = regulile (bit 1 = target, bit 2 = mix);
  - `ro` = rotirile de la început.
- **Cel provocat** primește exact aceleași piese și culori-țintă, prin `window.__duelReplay`, apoi `__R`.
  - Primește aceleași reguli și același număr de rotiri.
  - Ajutorul pentru începători nu contează, pentru că se reiau piesele gazdei.
  - După ce se termină jurnalul, piesele sunt aleatoare.
- **Ecranul de final al jocului Clasic** are butonul „⚔️ Provoacă un prieten” (`#oDuel`, prin `window.__duelOver(c)`).
- Linkul cu rezultatul (`b` / `bs`) nu mai conține piesele.

## Bun venit în Plus

- `shared/plus.js` (`window.PPLUS`) se folosește în ambele jocuri.
- La cumpărarea Pastelo Plus, `PPLUS.bought()`:
  - arată fereastra cu tot ce s-a primit, cu confetti și butoanele „Vezi temele” / „Super!”;
  - setează `pst_plusNew = true`.
- Cât timp `plusNew` e true:
  - apare punctul roșu pe butonul de setări (în Blocuri pe `.gb`, în Cuvinte pe `#setBtn` / `#mSet`);
  - apare eticheta „Nou” la Temă.
- Când jucătorul deschide meniul de teme:
  - cele 8 teme premium sunt marcate cu ★;
  - se apelează `PPLUS.seen()`.
- Cu Plus nu mai apar notificări de „temă nouă deblocată jucând” (`Na` iese imediat, iar `pn` golește `thnew`).

## Pictograme: fără emoji în interfață (regulă pentru tot ce urmează)

- Toate pictogramele din interfață sunt desene proprii, în `shared/icons.js`, inclus în toate paginile.
  - Se folosesc cu `PIC("nume")` pentru HTML și cu `PICD("nume")` pentru canvas.
  - Pictograme existente: fire, sun, summit, warn, learn, trophy, sweat, draw, crown, sparkle, noads, palette, jelly, rotate, lock.
  - Insignele de pe pagina principală (`BADGE_ART`), săbiile duelului (`DUEL_ICON`) și figurinele (`PFIG`) sunt tot desene proprii.
- **Orice pictogramă nouă se desenează în `icons.js`; nu se pun emoji în interfață.**
- Emoji rămân doar în textele simple trimise prietenilor (partajare, invitații), unde nu se pot pune desene.
- Simbolurile tipografice (✓ ✗ ⌫ ★ ✦ ×) nu sunt emoji și sunt permise.

## Limbi (8): ro, en, ru, es, pt, fr, de, it

- `shared/lang.js` se încarcă primul în toate paginile.
  - Alege limba: `pst_lang` sau prima limbă potrivită din `navigator.languages`; altfel, engleză.
  - Pentru ru/es/pt/fr/de/it încarcă sincron `shared/i18n/<cod>.js`, care definește `window.PI18N`.
- Ajutorul comun e `window.PL`:
  - `code` = limba curentă; `base` = ro/en, cu care lucrează intern jocurile; `loc` = formatul pentru numere și date;
  - `t(D, secțiune)` = dicționar `{ro, en}` peste care se pune traducerea;
  - `x(en, ro)` = texte scrise direct în cod, căutate în `PI18N.x` după textul englez;
  - `sec(nume)`, `list`, `set(cod)` (schimbă limba și reîncarcă pagina).
- **Secțiuni în PI18N:**
  - `blk` = dicționarul jocului Blocuri (`Xo[cod]`, cu engleza ca rezervă);
  - `hub` = pagina principală;
  - restul: `badges`, `share`, `shop`, `figui`, `plus`, `duel`, `figs`, `themes`, `x`.
- **Sursele traducerilor** sunt în `tools/i18n/<cod>.py`; textele englezești de referință sunt în `tools/i18n/en_all.json`.
  - Fișierele `shared/i18n/*.js` se generează din ele (vezi scriptul din istoric).
  - Verificarea cere aceleași chei și aceleași locuri pentru valori (`{n}`, `{s}`…).
- **Selectorul de limbă:** în setările din Blocuri (`#lSel`) și de pe pagina principală (`#segLang`) e un `select.lsel` ascuns.
  - `lang.js` îl transformă automat într-un buton pastel cu o listă proprie (`.lpBtn`, `.lpPop`): etichete colorate RO, EN…, bifă la limba curentă, taste ↑↓ și Esc.
  - Prima atingere în afara listei închide doar lista.
- **Cuvinte** (v201) are liste și texte proprii în toate cele 8 limbi: `cuvinte/limbi.js` (texte) și `cuvinte/liste/<limbă>-<5|6|7>.js`. Listele noi: frecvențe din wordfreq (CC BY-SA 4.0), verificate cu dicționarele Hunspell, apoi curățate manual. Accentele se scot (ñ în spaniolă și ä ö ü ß în germană rămân litere; ё = е).
- Rusa are pluralul corect pentru „очко/очка/очков” în duel.

## Calendarul zilelor jucate (pst_hist)

- Blocuri (`Ba()`) și Cuvinte (`recordResult`) scriu direct ziua de azi în `pst_hist` când termini o provocare a zilei.
- Pagina principală adaugă și ea ziua de azi, plus zilele deduse din seriile active.
- **Progresul e salvat separat în fiecare browser.** Safari, browserul din Telegram și calculatorul nu își împart datele.

## Limba pentru jucătorii vechi

- Dacă `pst_lang` lipsește, dar există alte date `pst_`, jucătorul primește română: până pe 18 decembrie site-ul era doar în română.
- **Corecție unică** (`pst_langFix`): jucătorii vechi cărora le-a ieșit automat altă limbă pe 18–19 decembrie revin o dată la română.

## Actualizare automată (telefon)

- `shared/update.js` e inclus cu `data-v="N"` în toate cele 3 pagini.
- La deschidere citește `version.json` fără cache. Dacă versiunea de pe site e alta:
  - reîmprospătează scripturile și stilurile cu `cache: "reload"`;
  - reîncarcă pagina cu `?v=N`, o singură dată pe sesiune.
- **La fiecare publicare:** rulează `/home/claude/bump.sh N` (N = următorul număr), care actualizează `version.json` și cele 3 pagini.
- Ultima versiune: vezi `version.json`.

## Blocuri: final după rotire

- `Io` (rotirea) verifică acum dacă mai e vreo mutare posibilă. Dacă ultima rotire lasă jocul fără mutări, apare „Fără mutări”.

## Fără zoom accidental

- `shared/nozoom.js` e inclus în toate cele 3 pagini.
- În `viewport` sunt setate `maximum-scale=1` și `user-scalable=no`.
- `html` și `body` au `touch-action: manipulation`, ca dublu-tap-ul să nu mai mărească pagina.
- Gesturile de ciupit (`gesture*`, `touchmove` cu 2 degete) și `wheel` cu Ctrl (ciupit pe trackpad) sunt blocate.
- Ctrl/Cmd + plus/minus rămân active, pentru accesibilitate.
- Am renunțat la oprirea celui de-al doilea `touchend` (trucul clasic), pentru că pierdea litere la tastarea rapidă în Cuvinte.

## Insigne

- 8 insigne desenate în SVG (medalii pastel, fără emoji), în `index.html` → `BADGE_ART`, plus un lăcăt desenat pentru cele blocate. Toate desenele sunt originale, fără drepturi de autor ale altora.

## Zen

- Fără „Game over”: când nu mai sunt mutări, tabla se golește („Respiră…”) și sesiunea continuă.
- Punctaj în frunze 🍃 (`c.zp`, salvat în `pst_zenPts`): +1 pe bloc așezat, +10 × linii² la ștergere (1 linie 10, 2 linii 40, 3 linii 90), +5 × (streak−1) × linii. Se păstrează peste golirile de tablă; un Zen nou pornește de la 0.

## De reținut

- Clasamentul din Blocuri merge doar în versiunea de pe claude.ai. Pe site-ul propriu va avea nevoie de un backend (mai târziu).

## Conturi (Supabase) — din 19 dec
- `shared/account.js` + `shared/vendor/supabase.js` (supabase-js 2.120.1, păstrat local; licența MIT în `supabase-LICENSE`).
- Proiect: `https://mauemhmteazflyitiwzg.supabase.co`, cheia publică `sb_publishable_...` (e făcută să fie publică; securitatea vine din RLS).
- Tabel `public.progress(user_id, data jsonb, updated_at)` cu RLS: fiecare își vede/scrie doar rândul lui.
- `data` = toate cheile `pst_*` (fără `pst_langFix`). Starea locală a sincronizării: `pastelo_acc`; sesiunea: `pastelo_sb_auth` (fără prefix `pst_`, ca să nu fie sincronizate și să nu încurce detectarea limbii).
- Conectare: cod pe e-mail (verifyOtp), scris în același browser; linkul din e-mail merge și el (implicit flow). Pasul cu codul e ținut minte o oră (`pastelo_acc_pending`). Șabloanele de e-mail din Supabase trebuie să conțină {{ .Token }}. Google/Apple: `CFG` în account.js, pe true după configurare.
- Conflicte: doar pe pagina principală (`data-hub`). În jocuri doar se salvează (la ieșire și la 30 s), și numai dacă în cont nu e ceva mai nou.
- Ștergerea contului cheamă funcția SQL `delete_my_account()`; dacă lipsește, șterge doar progresul.

## Actualizare pe telefon (19 dec, v55)
- Toate fișierele din `shared/` sunt incluse cu `?v=N` (pus de bump.sh), iar `lang.js` dă același `?v=` și traducerilor din `i18n/`.
- Motiv: browserul din Telegram/Safari păstra `nozoom.js` etc. vechi chiar după reîncărcarea făcută de update.js.

## Revenire la pagina principală (19 dec, v57–58)
- `shared/update.js`: dacă jucătorul a lipsit peste 3 minute (`pastelo_seen`), o intrare nouă într-un joc duce la pagina principală.
- Excepții: reîncărcare, adresă cu parametri (`?duel=`, `?m=`), duel în curs (`pastelo_duel`, 2 ore; îl pune `blocuri/duel.js` la joc și la trimiterea provocării, îl șterge la Acasă / Revanșă / Mai târziu / Închide).
- Linkul `?duel=` rămâne în adresă cât ești în duel (înainte era șters imediat).
- Deconectare (v61): întâi `push(true)`; doar dacă reușește → `signOut({scope:"local"})`, șterge `pst_*` în afară de setările dispozitivului (lang, sfx, mus, volume, vib, uitheme, lite) și reîncarcă. La reconectare progresul vine din cont.

## Nuanțe (demo, 19 dec, v64)
- `nuante/index.html`: grilă cu degradeu (colțuri în LCh, fiecare componentă amestecată separat → trecere lină, fără gri), pătrățele fixe cu punct.
- Mutare: tragere peste alt pătrățel sau două atingeri. La început grila rezolvată ~2 s, apoi amestecată.
- Provocarea zilei: aceeași pentru toți (seed `nuante-<zi>`), nivel Mediu 5×7; starea în curs `pst_nu_cur`, rezultatul `pst_nu_day {d,m,t}`, marchează `pst_hist`.
- Joc liber: Ușor 4×6 (coloanele laterale fixe), Mediu 5×7 (colțuri + margini alternante), Greu 6×9 (doar colțurile). `pst_nu_lv`, `pst_nu_games`, `pst_nu_best`.
- Texte: ro + en în pagină; numele jocului din `PI18N.hub.shades`. Cardul de pe pagina principală are eticheta „Nou”; nu intră încă în inelul „0/4”.
- `?test` expune `window.__nu`.
- Provocarea zilei la Nuanțe (din v76): grilă 5×7 separată (nivelul 3 din LEVELS) — coloanele din margini fixe + repere alternante sus/jos (19 pătrățele mobile, față de ~25 înainte); 3 priviri. Partidele salvate în formatul vechi (fără v:2) sunt ignorate.
- Nuanțe, dificultate adaptivă (din v77): provocarea zilei are 8 trepte (TIERS: 4×6 → 6×9, 12 → 50 pătrățele de mutat). Experiența `pst_nu_skill {x, d, td, tt, days, fd, fx}` (se sincronizează cu contul):
  - jucător nou: x=0 → nivelul 1; jucători vechi: x=min(2, .5+jocuri*.3);
  - câștig zilnic: +0.5 de bază; mai mult dacă mutări ≤1,15×pătrățele, fără priviri, joacă ≥4 zile din 7; mai puțin pentru multe mutări, 3 priviri, reclamă (între +0.1 și +1);
  - joc liber: +0.08/0.15/0.25 (Ușor/Mediu/Greu), max +0.5 pe zi;
  - pauză > 7 zile: −0.5 pe săptămână; urcă cel mult o treaptă pe zi; treapta zilei se fixează la prima deschidere din zi.
  - jucător nou: joc liber implicit pe Ușor, memorare 3 s la primele 3 jocuri.
- Insigne (din v78): 22 de insigne, 28 de trepte în total (index.html, BADGES).
  - Pe trepte bronz / argint / aur: streak (7/30/100, pst_maxStreak), games (10/50/200: Blocuri + Cuvinte + Nuanțe), pts (1.000/10.000/100.000). Se salvează ca „id@1..3” în pst_badges; vechile s7 / k1 devin streak@1 / pts@1 (la fel și în pst_pinned).
  - Nuanțe: nuFirst (pst_nu_games), nuEye (pst_nu_eye: zilnica fără priviri și fără reclamă), nuPrec (pst_nu_prec: mutări ≤ pătrățele mobile), nuLv5 / nuLv8 (pst_nu_maxlv).
  - Altele: combo10, duel (pst_duels[..].won, setat în blocuri/duel.js), firstTry (dist[0]), vocab (30 de cuvinte).
  - Ascunse: owl / early (pst_owl / pst_early, setate în shared/update.js la intrarea într-un joc), comeback (pauză ≥ 7 zile în pst_hist), collector (5 figurine).
  - Progresul („12/30”) apare ca bară sub insignă și în fereastra ei. Toate desenele sunt SVG proprii.
- Insigne (v79): afișate pe pagini de câte 8 (2×4), derulare laterală cu scroll-snap, puncte de navigare, tragere cu mouse-ul; „Din prima” are desen nou.
- Insigne (v80): mai fluide la derulare — fundalul animat se oprește cât timp se derulează paginile (bgHold), fiecare insignă pe strat propriu, fără umbre, punctele actualizate o dată pe cadru.
- Calendarul provocărilor (v81): 5 provocări pe zi (Blocuri, Cuvinte 5/6/7, Nuanțe). pst_dayN {zi: câte} — 1 = mugure (verde), 2–4 = flacără (galben), toate = coroană (roz-lila); sub pictogramă „n/5”. Zilele vechi fără număr: doar flacără.
- Blocuri, ținta zilei (v82): `blocuri/goal.js`. În codul compilat s-au adăugat `window.__pbot(zi, {at, max})` (un robot care joacă partida zilei cu aceleași piese; căutare pe 3 piese, câte 8 variante pe nivel) și apelurile `window.__dayOver(c)` (în finalul partidei) / `window.__dayMenu(el)` (în rândul „Azi:” din meniu).
  - Pragurile pentru 1 / 2 / 3 stele = scorul robotului după 25 / 40 / 60 de mutări (rotunjit), în `pst_dGoal {d, v:1, s:[a,b,c]}`. Calibrat după scoruri reale (~5.000 = 2 stele).
  - Stelele câștigate azi: `pst_dayStars {d, n}` (cel mai bun rezultat al zilei), afișate în joc, la final, în meniul Blocuri și pe cardul Blocuri de pe pagina principală.
  - Pasul următor (când sunt jucători): scorurile zilei în Supabase și „ai făcut mai mult decât X% dintre jucători”.
- Blocuri, tragerea pieselor (v83): piesa ridicată pornește din locul ei din tavă și alunecă lin 150 ms spre poziția de deasupra degetului (__tf/__gl în codul compilat; fără efect cu „Mai puține efecte”); se poate ridica altă piesă cât timp o mutare așteaptă în coadă (__q blochează doar aceeași piesă); magnetul preferă căsuța de sub piesă (Ki 0.2 → 0.06).
- Blocuri, „Trimite scorul” (v84): window.pasteloShare(c) în blocuri/index.html (zona lizibilă). Imagine 720×1030 cu tabla de la final, scorul, stelele zilei și „Îmi poți învinge scorul?”, plus mesaj în 8 limbi (la provocarea zilei: „azi toată lumea primește aceleași piese ca mine”) + link. Se pregătește la finalul partidei (window.__preShare, apelat din codul compilat). Telefon: meniul de trimitere cu imagine + text. Calculator: imagine + text în clipboard (ClipboardItem); altfel textul se copiază și imaginea se descarcă.
- Trimiterea rezultatului, în toate jocurile (v85): `shared/share.js` → `PSHARE.send({blob, text, name})` și `PSHARE.card({sub, bodyH, draw, big, unit, stars, q})`.
  - REGULĂ pentru jocurile noi: butonul „Trimite” trimite o IMAGINE cu rezultatul și un MESAJ de provocare cu linkul. Imaginea se pregătește la finalul partidei, pentru iPhone.
  - Telefon: meniul de trimitere cu imagine și text. Calculator: imagine și text împreună în clipboard; altfel textul se copiază și imaginea se descarcă.
  - Mesajele zilei spun că toată lumea are azi aceleași piese / cuvinte / culori.
  - Folosesc: Cuvinte (imaginea ei cu tablele + „Mă poți întrece?” / „Tu îl ghicești?”), Nuanțe (degradeul rezolvat, mutări, timp, nivel). Blocuri are aceeași logică în blocuri/index.html (window.pasteloShare).
- Trimitere pe calculator (v86): clipboard cu imagine + text + HTML (imaginea și mesajul cu link clicabil, pentru Gmail / Outlook / Slack). Linkul e al jocului de unde se trimite (blocuri/, cuvinte/, nuante/), iar adresa e scrisă și pe imagine. Mesajul de după copiere are butonul „Copiază și linkul”, pentru aplicațiile care lipesc doar imaginea (WhatsApp, Telegram, Discord). Blocuri folosește acum și el PSHARE.send.
- Blocuri, Tablouri (v87): blocuri/tablouri.js adaugă 18 tablouri noi desenate din forme (pisică la fereastră, cabană la munte, vulpe, far, sat pe deal, bufniță, moară cu lalele, balenă, iepuraș, căsuță de iarnă, casă pe lac, pinguini, căsuțe pe chei, rațe, panda, castel, grădină cu fluturi, koi). Primele 5 rămân cele vechi. După tabloul 23 se reiau cu altă nuanță (+37° la fiecare tură). Legătura: window.__galArt(i) apelat din xn() în codul compilat.
- Tablouri (v88): galeria arată toate tablourile (5 + __galArtCount). Cele blocate au lacăt, numărul lor și o previzualizare încețoșată și ștearsă (blur 7px, opacitate .32), care se desenează pe rând.
- Nuanțe, meniul de intrare (v89): #menu, ca la Cuvinte. Are o grilă-degradeu animată, cardul Provocarea zilei (nivelul de azi, rezolvate, nivel maxim, stare: Joacă / Continuă / Vezi rezultatul) și cardul Joc liber (Ușor / Mediu / Greu + Începe). Bara Zi / Liber de sus e ascunsă. Casa din joc și butonul de la final duc la meniu. ?m=day / ?m=free sar peste meniu (?test pornește direct ziua). Cât e deschis meniul, timpul stă pe loc.
- Meniurile de intrare (v90): în toate jocurile, stânga sus e căsuța (aceeași pictogramă), care duce la pagina principală. Nu mai există „← Toate jocurile” / „←”. La Blocuri trofeul s-a mutat lângă setări. Și în jocul Cuvinte căsuța duce la meniul jocului, ca la Nuanțe.
- Butonul spre meniul jocului (v91): în setările comune (shared/shop.js), căsuța a devenit săgeata înapoi („Meniul jocului”, opt.onMenu / opt.inGame) și apare mereu în joc, chiar și când „Reîncepe” nu se poate. Blocuri: #mHome are săgeată. În joc, la Cuvinte și Nuanțe, stânga sus e tot săgeata spre meniul jocului. Căsuța rămâne doar în meniurile de intrare, unde duce la pagina principală.
- Setări în joc (v92): rămâne doar „Reîncepe”, un buton mic (54×44), centrat, doar cu pictograma (textul e păstrat pentru cititoarele de ecran), la fel în toate jocurile. Săgeata „Meniul jocului” nu mai apare în setări (#psHome și #mHome sunt ascunse); spre meniu se ajunge din săgeata din joc sau de la final.
- Reîncărcarea paginii (v93): la reîncărcare (performance navigation „reload”) jocul se redeschide unde erai, în același tab. Locul se ține în sessionStorage și se șterge la întoarcerea în meniu sau la finalul partidei:
  - Blocuri: pst_scr_blk {m, lv, d, rc}; partida zilei se salvează acum și ea (sv_day), iar rc = câte valori a dat generatorul zilei, ca piesele să continue la fel (__cnt);
  - Cuvinte: pst_scr_w {m, n, rv, d};
  - Nuanțe: pst_scr_nu {m, d}.
  Intrarea normală (de pe pagina principală sau un tab nou) arată tot meniul.
- Profil, insignele de fixat (v94): toate insignele deblocate, pe pagini de câte 8 (2×4), derulate lateral, cu puncte, ca în secțiunea Insigne (.pinPages / .pinPage / #pinDots).
- Blocuri, săgeata din joc (v95): #gBack în stânga sus (lângă „bonus”; un spațiu gol în dreapta ține scorul centrat). Salvează partida și duce în meniu; la Aventură, în lista de niveluri. Provocarea zilei se poate relua din meniu: sv_day + sv_day_meta {d, rc} → __dayGo() continuă partida de azi cu aceleași piese.
- Trimitere (v96): pe calculator se copiază deodată imaginea, mesajul și linkul. Când revii în pagină (focus / visibilitychange, în cel mult 3 minute), mesajul cu linkul trece singur în clipboard, pentru aplicațiile care lipesc doar imaginea. Pe telefon, mesajul cu linkul intră în clipboard și înainte de meniul de trimitere.
- Profil (v97): paginile cu insigne de fixat se trag și cu mouse-ul (mouseDrag: tragere + oprire pe pagină; o tragere nu selectează insigna). La fel rândul de figurine. Cu degetul mergea deja (derulare nativă).
- Profil (v98): fereastra nu se mai închide la atingerea spațiului gol din jur și nici cu Escape. S-a adăugat butonul „Închide” (data-close), sub „Salvează” și butonul de cont.
- Reîncărcare (v99): la Blocuri, și o partidă abia începută (fără nicio piesă pusă) rămâne deschisă după reîncărcare. Se pornește din nou același mod; la provocarea zilei, cu aceleași piese.
- Previzualizarea linkului (v100): og:title / og:description / og:image (1200×630, JPEG ~55 KB) și twitter:card pe pagina principală și pe fiecare joc. Imaginile sunt în og/ (hub, blocuri, cuvinte, nuante) și au fost desenate pe canvas. Linkurile trimise au ?s=1, ca aplicațiile să nu folosească o previzualizare veche, fără imagine. Imaginea e aceeași pentru toți: o imagine cu scorul fiecăruia ar cere un server (de ex. o funcție Supabase).
- Nuanțe (v101): nivelurile au culori fixe după greutate: Ușor verde #a8e6c4, Mediu galben-portocaliu #ffd69a, Greu roz-roșu #ffa9b4. Se aplică pe segmentul de niveluri (în meniu și în joc), pe eticheta din colț și pe butonul „Începe” (#mFree.l0/1/2).
- Cont (v102): confirmarea ștergerii contului e o fereastră desenată în pagină (PACC.ask(msg, da, nu) → Promise), cu norișor trist și butoanele „Șterge contul” / „Anulează”, în 8 limbi. Nu mai folosim confirm() de la browser. Se închide și cu Escape sau cu o atingere pe spațiul gol (înseamnă Anulează).
- Indicii (v103):
  - Cuvinte: butonul „Indiciu” e deasupra tastaturii, 3 pe cuvânt; apoi reclamă de probă pentru +2. Primul indiciu scoate de pe tastatură până la 6 litere care nu sunt în cuvânt. Următoarele dezvăluie câte o literă la locul ei (banda de lângă buton); ultima literă nu se dă. Se salvează în S.hint {u, b, ex, rv}. Finalul spune câte indicii ai folosit.
  - Nuanțe: butonul „Indiciu” e lângă „Vezi grila”, 3 pe grilă, apoi reclamă pentru +2. Pătrățelul de mutat pulsează, locul lui e încercuit, iar o săgeată galbenă arată direcția, timp de 4 s. Alege întâi perechile care, schimbate, ajung amândouă la locul lor. Se salvează în G.hints / G.hb (și în nu_cur).
- Cuvinte (v104): literele scoase de indiciu nu se mai pot pune, nici de pe tastatura de pe ecran, nici de pe cea fizică. Tasta e tăiată și estompată (.key.dead), iar la apăsare apare „Litera X nu e în cuvânt”.
- Cuvinte (v105): după final, între tablă și tastatură apare un buton cu săgeată (#doneBtn) în locul „Indiciu”. Arată pasul următor din fereastra de final („Nivelul 2”, „Încearcă alt cuvânt”, „Încearcă 6 litere”) sau „Vezi rezultatul”, dacă nu mai e altceva. Te ajută dacă ai închis fereastra de final din greșeală.
- Reclama de probă (v106, Cuvinte și Nuanțe): nu mai are butonul „Primește +2”. După 5 s se închide singură și adaugă bonusul (+2 priviri sau +2 indicii). Butonul gri arată doar numărătoarea („+2 indicii în 3 s”). „Închide” înainte de final nu dă bonusul.
- Nuanțe, săgeata indiciului (v107): o linie albă subțire, ușor curbată (Q bezier), cu umbră discretă. Are un punct la început, un vârf mic rotunjit pe direcția tangentei și puncte aurii care curg spre țintă. Ținta are un chenar alb punctat care „respiră”, iar pătrățelul de mutat un contur alb care pulsează.
- Cuvinte (v108): literele scrise dar netrimise se salvează în stare (S.cur) la fiecare apăsare și revin după reîncărcare. La un cuvânt nou de nivel se golesc și S.cur, și indiciile (st.hint = null). Înainte, indiciile folosite rămâneau de la cuvântul precedent.
- Cuvinte (v109): o literă ștearsă prin atingere lasă un loc gol (spațiu în cur), iar celelalte rămân pe loc. Următoarea literă tastată umple primul loc gol. Cu goluri nu se poate trimite („Prea puține litere”). Golurile rămân și după reîncărcare.
- Cuvinte (v110): indiciile țin minte cuvântul pentru care au fost date (hint.w). La încărcare, fixHint() curăță starea veche: dacă e alt cuvânt, indiciile se resetează, iar literele scoase care sunt în cuvânt se elimină. Cauza: înainte de v108, la niveluri, indiciile rămâneau de la cuvântul precedent.
- Cuvinte (v111): când rămâne o singură literă necunoscută, căsuța ei din bandă arată un buton de reclamă care pulsează. Atingerea ei (sau „Indiciu”) deschide fereastra „Ultima literă”: se arată doar după o reclamă și nu dă +2 indicii (showAd('last')). După ce toate literele sunt știute, butonul de indiciu dispare.
- Cuvinte (v112): tastele scoase de indiciu sunt „goale” (doar contur), cu litera ștearsă și o linie roz (#ff8fa3) pe diagonală. Se văd clar și pe tema întunecată (contur alb transparent).
- Blocuri (v113): reclama pentru +3 rotiri apare doar când ai 0 rotiri (altfel un mesaj explică). Cu Pastelo Plus, butonul „+3 rotiri” e mereu disponibil și dă rotirile direct, fără reclamă.
- Blocuri (v114): buton rotund de reclamă (play) în colțul rotirilor; pulsează la 0 rotiri; cu Plus arată „+”. „Serie” 16px și rotirile 15px.
- Blocuri (v115): butonul play de la rotiri se poate apăsa (zonă de atingere mărită) și deschide fereastra de rotiri.
- Blocuri (v116): rotirea unei piese salvează jocul imediat (și la ieșirea din pagină), ca rotirile folosite să nu revină după ieșire/reintrare.
- Blocuri (v117): și cu Pastelo Plus rotirile în plus se iau doar prin reclamă (fără restricția de 0 rotiri); cercul de la rotiri arată mereu play.
- Toate paginile (v118): fâșie fixă jos (#pstBot, din update.js) în culoarea fundalului + theme-color actualizat cu tema, ca Safari pe iPhone să nu coloreze golul de jos cu culoarea unui buton.
- Blocuri (v119): rând „Aspect” (Automat/Luminos/Întunecat) în setări, salvat în pst_uitheme ca în celelalte jocuri.
- Panou admin (v120): /admin/ — RPC admin_stats() (SECURITY DEFINER, verifică tabelul public.admins). Conturi, activitate, jocuri, topuri, listă conturi. Pagina e noindex; datele vin doar pentru admin.
- Hub (v121): buton „Panou admin” (#admBtn, scut cu grafic) lângă setări, arătat doar când rpc is_admin() întoarce true pentru contul conectat.
- Conturi (v122): la limita de e-mailuri Supabase (429 over_email_send_rate_limit) apare mesaj clar „încearcă peste o oră” în 8 limbi, în loc de „Ceva n-a mers”.
- Hub (v123): verificarea is_admin rulează în afara onAuthStateChange (setTimeout), altfel apelul Supabase se bloca și butonul admin nu apărea.
- Hub (v271): butonul admin se arată după ce spune serverul (`is_admin`, întrebat cel mult o dată pe zi, ținut minte în `pastelo_adm`); în cod nu mai stă niciun e-mail. Datele panoului rămân protejate de is_admin() pe server.
- Conturi (v125): ultimul e-mail folosit e ținut minte (localStorage pastelo_last_email, nu se șterge la ieșire) și completat automat în formularul de conectare; se uită doar la ștergerea contului.
- Invitați (v126): tabel public.guests + rpc guest_ping (anon, max 3KB, 1/min) + admin_guests(); account.js trimite din 10 în 10 min un rezumat anonim (id aleator pastelo_gid, nume ales, scoruri) pentru cine nu are cont. Panoul admin: secțiune Invitați + invitații intră în topuri (Blocuri record, Cuvinte, Nuanțe).
- Admin (v127): panou pe categorii (Prezentare, Topuri, Conturi, Invitați), cartonașe compacte, câte un card pe joc.
- Licențe (v128): ecranul „Credite” din setările Blocuri scos; textul licenței Nunito în shared/fonts/OFL.txt; pagină /licente/ (Pastelo, Nunito OFL, surse liste de cuvinte: FrequencyWords CC BY-SA 4.0, rospell ro_RO, an-array-of-english-words MIT; supabase-js MIT), link mic „Licențe” sub subsolul paginii principale.
- E-mail (v129): Resend legat de Supabase (expeditor hello@playpastelo.com, nume Pastelo). La cererea codului se trimite limba jucătorului în user_metadata (data.lang, se salvează la crearea contului). Șablonul e-mail cu cod în 8 limbi: email-cod-pastelo.html (de pus în Supabase → Authentication → Emails → Magic Link și Confirm signup).
- E-mail (v130): limba contului (user_metadata.lang) se actualizează automat la limba din joc după conectare (updateUser, în afara onAuthStateChange), ca și conturile vechi să primească e-mailul în limba lor. Testat: e-mail Resend primit (cod 8 cifre).
- Confidențialitate (v131): pagină /confidentialitate/ (RO + EN), link lângă „Licențe” pe pagina principală. Necesară pentru Google Auth Platform → Branding. Contact: hello@playpastelo.com (de activat redirecționarea în Cloudflare Email Routing).
- Conturi (v132): conectarea cu Google activată (CFG.google = true). Google Cloud proiect „Pastelo” (pastelo-518415), client OAuth „Pastelo web”, redirect https://mauemhmteazflyitiwzg.supabase.co/auth/v1/callback; Supabase provider Google activat.
- Domeniu (v133): site-ul pe https://playpastelo.com (GitHub Pages custom domain, CNAME în repo, DNS A x4 + www CNAME în Cloudflare, DNS only). Linkurile og: schimbate; HUB din account.js se calculează singur. Atenție: memoria browserului (localStorage) nu trece de pe bogdans31.github.io pe noul domeniu — conturile își recuperează progresul la conectare, invitații o iau de la zero.
- Pagini legale (v269): la conectare apare „Prin conectare accepți Termenii…” (`legal()` în shared/account.js, textul în `privacy`), în 8 limbi. Confidențialitate are și: Prieteni și dueluri, Memento zilnic și notificări, Protecția împotriva abuzurilor. **Regulă:** orice funcție nouă care păstrează date se trece în Confidențialitate în aceeași versiune; orice notificare nouă se trece și în textul de pornire a memento-ului (shared/push.js, `p`).
- Termeni (v134): pagină /termeni/ (RO + EN), link „Termeni · Confidențialitate · Licențe” sub subsolul paginii principale.
- Termeni (v135): termeni completi, 26 de secțiuni cu cuprins (RO + EN): definiții, vârstă, cont, licență, joc corect, clasamente, conținutul utilizatorului, elemente digitale, plăți, retragere 14 zile / conținut digital (art. 16(m) Dir. 2011/83/UE), reclame, terți, PI, disponibilitate, suspendare, garanții, limitare răspundere (12 luni / 50 EUR), despăgubiri, forță majoră, date, comunicări, modificări (15 zile), lege Moldova + protecția consumatorilor UE, dispoziții finale.
- Logo (v136): logo/ (pastelo-icon.svg + PNG 512/192/180/120/48/32, pastelo-mark.svg, pastelo-logo.svg/png cu textul în culori) — 4 pătrățele pastel, cel roz cu față, cel mov înclinat, steluță. Favicon + apple-touch-icon pe toate paginile.
- Confidențialitate (v137): numele și țara scoase la cererea utilizatorului (rămâne „echipa Pastelo” + hello@playpastelo.com). De pus înapoi identitatea completă înainte de plăți reale/reclame (GDPR art. 13).
- Admin (v138, schimbat în v271): categoria „Online” (Supabase Realtime Presence, canal pastelo-online: doar tip, amprentă, pagină; numele, țara și limba le ia panoul de la server; account.js se anunță pe toate paginile). Profil jucător (rpc admin_user) și suspendare/ridicare (rpc admin_set_ban: tabel bans, banned_until=infinity, sesiuni șterse, progres blocat prin RLS cu is_banned()). Jucătorul suspendat vede „Cont suspendat” cu motivul și e deconectat (rpc my_ban).
- Anti-trișare nivel 2 (v139): tabel flags + trigger pe progress (pst_check) și pe guests: record Blocuri >250k sau >120×linii+3000, scor zi >40k, partide > 3+2/min între sincronizări, Nuanțe zi <4 mutări sau <8 s, Cuvinte ≥10 câștigate cu ≥60% din prima, +8 insigne deodată. Un semnal pe tip/zi. Admin: categoria „Suspecți” (admin_flags, admin_resolve_flag); nimic nu se blochează automat.
- Securitate (v140): guest_ping limitat la 30 de invitați noi/oră/adresă IP (tabel rl_ip, req_ip din antetele cererii); CSP în toate paginile (doar scripturi proprii, conexiuni doar către Supabase, fără object/base/form externe), referrer strict, protecție anti-încadrare (frame-busting). Testat: zero încălcări CSP pe toate paginile.
- Turnstile (v141): verificare anti-robot la trimiterea codului pe e-mail (site key 0x4AAAAAAG7J7KbfdFYHv2rk, mod interaction-only, captchaToken la signInWithOtp, reset după fiecare folosire, fără blocare dacă scriptul nu se încarcă). CSP permite challenges.cloudflare.com. De activat în Supabase → Attack Protection cu Secret Key.

## Aventura lunară din Blocuri (v204)

- Pe 24 ale fiecărei luni, o sarcină programată îi propune lui Bogdan aventura lunii următoare; se publică DOAR după ce el o aprobă în acea conversație.
- Numărul aventurii: ianuarie 2027 = 3, februarie 2027 = 4, … (a = 3 + luni trecute din ianuarie 2027). Numele lunii sunt în `TX` din `blocuri/aventuri.js`.
- Unde se scrie: `HAND[a]` în `blocuri/aventuri.js` (exact 15 niveluri, format explicat acolo; desene noi în `PAT`). Fără `HAND[a]` apare aventura automată din `gen(a)`.
- **Toate nivelurile pornesc cu o formă (v280, cerut de Bogdan):** fără pietre: `wp(lv([...]), "casa")` pune forma din `PRE` (litere a–f = culorile 0–5); cu pietre: `lv([S(8)], "noapte")` pune desenul din `PAT` (# = piatră, a–f = culori). Nicio linie plină la început, nicio formă de două ori în aceeași aventură. `gen()` le pune singur.
- Verificare: `tools/advsim.py`. Publicare: `bash tools/bump.sh <versiunea din version.json + 1>`, un rând nou în PLAN.md (`- vN: …`, deasupra ultimei versiuni), commit și push pe main.

## E-mailuri cu noutăți (v205)

- Acord: `newsletter.scope` = `games` (textul vechi, doar jocuri noi) sau `all` (jocuri și aventuri). Nu se trimit aventuri celor cu `games`.
- Trimitere: pg_cron „pastelo-news” (minutul 17 al fiecărei ore) → `news_run()` → funcția Edge `news-send` (sursa: tools/server/news-send.ts) → Resend, de la hello@playpastelo.com. Cheia: secretul Supabase `RESEND_API_KEY` (o pune doar Bogdan).
- Aventura lunii se anunță singură pe 1, după 11:00 (rând `adv-N` în `news_items`). Maximum 60 de e-mailuri pe zi; nimeni nu primește de două ori (`news_sent`).
- Joc nou (doar cu acordul lui Bogdan): insert în `news_items` cu key `game-<nume>`, kind `game`, data `{url:"/suma10/", t:{ro:{s,h,p,b}, en:{…}, …}}`, send_at, until.
- Probă pe adresa adminului: panoul de admin, Notificări, „Trimite-mi o probă”.

## Găzduirea pe Cloudflare (pregătită 23 dec 2026)
- `wrangler.jsonc` rulează `tools/build_site.py`, care face folderul `dist/` (ignorat de git) doar cu fișierele site-ului și scurtează adresele `…/index.html`. Un folder nou de joc se adaugă în `DIRS` din build_site.py, altfel nu apare pe Cloudflare.
- Antetele (cache, securitate) sunt în `tools/cloudflare_headers.txt`. Test local: `npx wrangler dev`.

## Cumpărături pe server (v224)
- Tabele `purchases` + `pay_events`, funcții `pay_apply` (doar service_role), `my_purchases`, `admin_buys`, `admin_gift`; sursa: tools/server/purchases.sql. Edge function `paddle-webhook` (verify_jwt false, verifică semnătura singură); fără secrete răspunde 503 `not_configured`.
- `shared/pay.js`: `CFG.mode` = demo / test / live. Acum **demo**: butoanele activează direct, ca înainte; cadourile din admin se adaugă peste.
- În `live`, ce are jucătorul vine numai de pe server; Plus-ul demo de pe dispozitive dispare la prima deschidere, iar cumpărarea cere cont.
- FĂCUT v228 (sandbox, 2 produse, token, prețuri, CSP); temele și figurinele se vând DOAR prin Plus din v229, nu au preț separat. Pașii: (1) cont sandbox; (2) produse, iar pe fiecare PREȚ custom_data `{"sku":"plus"}` / `noads` / `theme:<id>` / `fig:<id>`; (3) Notifications → URL https://mauemhmteazflyitiwzg.supabase.co/functions/v1/paddle-webhook cu transaction.completed, adjustment.created, adjustment.updated; (4) utilizatorul pune singur secretul în Supabase ca PADDLE_WEBHOOK_SECRET_TEST; (5) în CFG: token client-side + prețuri, mode "test"; (6) CSP: de deschis domeniile Paddle (script/frame/connect/style/img) în cele 4 pagini, altfel paddle.js e blocat; (7) se testează cu ?paytest=1 din contul de administrator (plățile de probă nu dau nimic altor conturi).
- Înainte de live: termeni, rambursări, confidențialitate (păstrăm evidența plății și după ștergerea contului), PADDLE_WEBHOOK_SECRET, sandbox: false.

## Plus, partea a doua (v231)
- Serie protejată: `shield()` din shared/plusx.js rulează înaintea jocurilor; mută `last` din pst_day / pst_wday pe ziua ratată (doar ieri), o dată la 7 zile. `pst_shield` = { d, l, n, s }. Pagina principală sare peste zilele protejate când completează istoricul.
- Mutare înapoi: `__undSave / __undBtn / __undGo` în blocuri/index.html, doar Plus, Clasic + Aventură, o dată pe partidă (`und_<mod>`); după ea partida nu se mai poate trimite ca provocare.
- Culorile tale: shared/mytheme.js, tema cu id `mine`, mereu ultima (index 13). O temă nouă se adaugă ÎNAINTE de ea numai cu migrarea lui pst_theme = 13; altfel jucătorii ar sări pe altă temă.
- `.well-known/apple-developer-merchantid-domain-association`: fișierul Apple Pay de la Paddle (același pentru probă și real). Nu se șterge și nu se modifică.
- v235: pe telefon plata folosește varianta Paddle „express” (inline, în foaia `.pyM` din shared/pay.js): butonul Apple Pay / Google Pay deschide direct meniul lor. Pe calculator rămâne „overlay”. Dacă cadrul nu se încarcă în 15 s, trece singură la overlay. Testat doar cu Paddle simulat + telefonul utilizatorului.

## Reclame (shared/ads.js) – oprite până la aprobarea Google
Toate jocurile cer reclama prin `PADS.reward(...)`. Cât `CFG.on = false` rulează reclama de probă și nu se încarcă nimic de la Google.
Pornire, în ordinea asta: 1) site aprobat în AdSense; 2) cererea H5 Games Ads aprobată; 3) mesajul de acord publicat în AdSense (Privacy & messaging, varianta cu 3 butoane); 4) paragraful nou la confidențialitate, după acordul lui Bogdan; 5) CSP din blocuri/, cuvinte/, nuante/ și tools/cloudflare_headers.txt lărgit cu domeniile Google; 6) `CFG.on = true`.
Limite: 8 reclame pe zi; dacă rețeaua nu are reclamă, recompensa se dă cadou o dată pe zi.

## Suma 10 (v244, regula nouă din v245)
- Fișiere: suma10/index.html (joc), suma10/motor.js (`S10`), suma10/texte.js (8 limbi). Test table: `node tools/suma10test.js`.
- Regula (din v245, clasicul joc pe hârtie „ia zece”): atingi două cifre egale sau cu suma 10 care se văd pe rând, coloană, diagonală sau de la capătul unui rând la începutul următorului; cifrele folosite rămân șterse, un rând folosit tot dispare; „+” (de cel mult 5 ori) scrie cifrele rămase la sfârșit. 9 pe rând. Din v249: „Înapoi” de cel mult 3 ori pe tablă; fără perechi și fără „+” = pierdere (se poate relua aceeași tablă, timpul merge mai departe; pierderea nu se trimite în clasament).
- Tabla se construiește invers, deci se poate goli mereu fără „+”; tabla zilei depinde numai de dată. Luni 36 de cifre, duminică 62. Culorile (din v272): perechile care fac 10 au aceeași culoare doar la jocul liber, Ușor. La Mediu, Greu, tabla zilei și arhivă culorile sunt la întâmplare (`mix`): nu țin de cifră, vecinele nu au niciodată aceeași culoare și rămân la fel când reiei jocul (vin din `seed` și numărul piesei). Poza de distribuire folosește aceleași culori.
- Nu schimba `S10.day`, `S10.make`, `S10.DAYS`, cheia „suma10b-”: ar schimba tablele zilei și arhiva.
- Chei: pst_s10_day {r:2,d,u,t} (u = câte „+”), s10_cur {r:2,m:[[a,b] sau 0],b = pași înapoi folosiți}, s10_games, s10_perf, s10_pd, s10_sun, s10_hard, s10_lv, s10_help. `r: 2` = regula nouă. Jurnal: litera "s" = [câte „+”, secunde].
- Clasament: joc `suma10` în day_submit / day_board (tools/server/day_suma10.sql); a = câte „+”, b = secunde; contează primul rezultat.
- Pagina principală: un joc = un rând. Provocările zilei sunt 6 din 24 dec 2026 (înainte 5: `D.tot(zi)`). La un joc nou se schimbă și pragul din shared/push.js (`dday`).
- Joc nou, lista completă: index.html (rând, stare, total, exp., insigne, Despre), shared/i18n/*.js (hub, badges), daytop.js, plusx.js, push.js, account.js, pwa.js, bump.sh, mksw.py, build_site.py, sitemap.xml, manifest, admin PG, og/<joc>.jpg, funcțiile de pe server.

**Din v251: scor și joc fără sfârșit**
- Un joc = un șir de table. Tabla golită aduce următoarea, mai grea (`S10.step`: 28 + 4·k cifre, cel mult 90; perechi tot mai bine ascunse). Pornire: Ușor k = 0, Mediu 4, Greu 8; provocarea zilei continuă cu `S10.serie(zi, s)`, aceleași table pentru toți.
- „+” pe tablă (`S10.runMax`): tablele 1–3: 5, 4–6: 4, 7–10: 3, 11–15: 2, apoi 1. Fără perechi și fără „+” = jocul s-a terminat. Nu există „Înapoi” (scos în v252). „Joc nou” e doar în meniul jocului (și în Setări → Reîncepe) și întreabă „Te dai bătut?”; scorul jocului încheiat rămâne la record și în clasament.
- Indicii: 3 pe tot jocul, nu pe tablă (4 cu Plus); când se termină, reclama dă +2 și se poate vedea oricând, și fără perechi pe tablă (v252).
- Provocarea zilei din 25 dec 2026 (`HARD` în motor.js) e mai grea: 54–80 de cifre, tabla cu cele mai puține perechi la vedere din 20, „+” 3 / 2 / 2 / 1. Zilele de dinainte (și arhiva lor) au rămas neschimbate.
- Puncte: pereche alăturată 1, depărtată 4, rând golit 10, tablă golită 150 + 50 de fiecare „+” rămas; ×1 / ×2 / ×3 (Ușor / Mediu / Greu), ×3 la provocarea zilei. Timpul nu se mai arată și nu mai contează.
- Salvare la fiecare mutare: `pst_s10_run0/1/2` (joc liber), `pst_s10_runD` (azi), `pst_s10_runA` (arhivă); recorduri `pst_s10_rec`, scorul zilei `pst_s10_top`.
- Clasament: `day_submit` cu g = 'suma10', v = 'p', a = puncte, b = perechi; rămâne cel mai mare scor al zilei (migrarea `day_scores_suma10_points`). Rândurile vechi (v = '') nu se mai citesc.

**Versiuni amestecate (v251).** O pagină veche păstrată pe telefon putea primi `motor.js` nou și tabla se strângea într-un punct. Acum: `_headers` pune `X-PV` pe fiecare fișier, `sw.js` dă paginii fișierele din aceeași versiune sau o reîncarcă la cea nouă, iar Suma 10 verifică `S10.API` la pornire. Dacă schimbi felul în care pagina folosește `motor.js`, crește `API` în ambele fișiere.

## Prea multe cereri deodată (eroarea Cloudflare 1015, v253)
- Regula de limitare din Cloudflare (planul gratuit: numără pe 10 secunde, blochează 10 secunde, pe adresă IP) poate opri un jucător real; pe date mobile mai mulți oameni au aceeași adresă IP.
- O actualizare cerea 100–122 de fișiere în câteva secunde; acum cam 37: `update.js` doar reîncarcă pagina, iar `sw.js` copiază din telefon fișierele neschimbate (amprenta SHA-256 din `PRE`, calculată în `mksw.py` și refăcută de `build_site.py` peste `dist/`) și ia restul pe rând, la 0,4 s.
- Dacă site-ul răspunde 429 sau 5xx și jocul e în memorie, se deschide din memorie, nu pagina de eroare.
- Un vizitator nou nu are nimic în memorie: pentru el contează regula din Cloudflare (trebuie largă, mai ales înainte de reclame). Regula „Prea multe cereri” (Security → Security rules, orice adresă de pe site) era la 100 de cereri / 10 s; recomandat 1000 / 10 s (24 dec 2026, o schimbă utilizatorul din contul lui).

## Nume de joc: cine cedează (v254)
- Browserul din Instagram / Telegram are memoria lui, deci același om apare acolo ca alt invitat decât în Safari sau Chrome. De aceea numele rezervat de un invitat care n-a jucat nimic e liber pentru oricine (`name_free` + `guest_plays`).
- Invitat cu 1–5 jocuri: cedează numele în fața unui cont sau după 3 zile fără nicio intrare. Peste 5 jocuri: îl păstrează (90 de zile de la ultima intrare). Numele unui cont nu se pierde niciodată.
- Fără cont, jocul verifică numele o dată pe zi; dacă l-a luat altcineva, jucătorul primește varianta liberă și un mesaj.

## Puzzle (v256)
- `puzzle/desene.js` – 12 locuri desenate din cod (fără fotografii, nimic de pe internet); `PZD.pic(cheie)` dă mereu același desen, poza zilei are cheia = data. Zile speciale: 24–25 dec. iarna, 31 dec. orașul (în `pic`). Un loc nou = încă un `S.push(...)`, dar atunci se schimbă ordinea zilelor viitoare.
- `puzzle/motor.js` – tăierea pieselor (`jig`), 24 de siluete (`SHAPES`, # = căsuță, f = fața) împărțite în piese (`forma`), table de fire care se pot umple mereu (`fire`). Verificare: `node tools/puzzletest.js`. `PZM.API` se mărește împreună cu verificarea din `index.html` când se schimbă legătura dintre ele.
- `puzzle/index.html` – totul pe un canvas: masa, tava, piesele. Pe telefon piesa stă deasupra degetului; în tavă, tragi în sus ca să iei piesa și în lateral ca să derulezi (sau ții apăsat).
- Provocarea zilei e doar poza (contează orice mărime); din 25 dec. 2026 sunt 7 provocări pe zi. Clasament: g = "puzzle", v = 24 / 48 / 96, a = secunde, b = indicii; contează primul rezultat (migrarea `day_scores_puzzle`).
- Indicii: 3 la fiecare poză (fiecare adaugă 15 secunde), 3 pe zi la niveluri împreună (`pst_pz_hi`); +1 cu Plus, +2 cu reclamă.
- Chei: `pst_pz_n` (câte piese), `pst_pz_D24/48/96`, `pst_pz_F` (poza liberă), `pst_pz_r_forma`, `pst_pz_r_fire` (partide începute), `pst_pz_l_forma`, `pst_pz_l_fire` (nivelul), `pst_pz_day`, `pst_pz_best`, `pst_pz_games`, `pst_pz_big`.

## Meniul principal „Jocul care urmează” (24 dec, v257)
- Sus: un carusel cu un card mare pentru fiecare joc (`#games > a.game[data-k]`). Ordinea o face `paintNext()` din `index.html`: jocurile noi neterminate (cel mai nou primul), restul neterminate, apoi cele gata azi. Când e gata tot, primul e cardul „Zi plină!” (`#fullCard`).
- Sub el: raftul „Toate jocurile” (`#shelf`), făcut automat din carduri, mereu în aceeași ordine; bifă = gata azi, punct roz = nou. Ultimul e jocul „În curând” (textul `drops`).
- Desenele mari: `shared/homeart.js` (`PART.get(folder)`, 360 × 212, partea stângă-sus rămâne liberă pentru etichetă). La Puzzle e chiar poza zilei (`puzzle/desene.js`, încărcat după restul paginii).
- **Joc nou în meniu:** un `<a class="game card" data-k="<folder>">` ca celelalte (icon, nume, stare, buton) + un desen în `homeart.js` + culoarea butonului (`.g-x .cta`). Raftul, punctele și ordinea se fac singure.
- **Pe calculator (de la 960 px, v258)** pagina principală are două coloane: stânga toate jocurile la vedere (primul mare, clasa `lead`, restul în grilă de câte 3, ultimul loc e jocul „În curând”, `.soonT`), dreapta provocările zilei, Plus și insignele. Caruselul, punctele și raftul sunt doar pentru telefon și tabletă. Tot stilul e într-un singur bloc `@media (min-width: 960px)`.
- **Telefonul întors pe lat (v259):** bara și titlul pe un rând, cardurile mai mici și mai multe unul lângă altul (se trag lateral, până la marginile ecranului), iar jos provocările și insignele alături. Blocul `@media (orientation: landscape) and (max-height: 520px)` din `index.html`.

## Puzzle: colecția (24 dec, v261)
- `#col` în `puzzle/index.html`, deschisă din meniul jocului („Colecția mea”) și de pe ecranul de final („Adăugată în colecție”). Trei file: Poze, Umple forma, Fire.
- Pozele se țin în `pst_pz_col` = `[{ k: cheia desenului (ziua sau „f…”), d: ziua primei terminări, r: { piese: cel mai bun timp } }]`. Desenul se reface din cheie, deci nu se salvează nicio imagine. Siluetele și firele nu se salvează separat: ies din nivelul la care a ajuns jucătorul (`pst_pz_l_forma`, `pst_pz_l_fire`).
- „Fă din nou” pornește jocul cu `rep: true`: se salvează în `pst_pz_X`, nu atinge partida începută, nici nivelul, nici clasamentul zilei. **Desenele din `desene.js` nu se mai schimbă pentru aceeași cheie**, altfel se schimbă și pozele din colecții.

## Picături (24 dec, v262)
- Joc cu piese care cad, cu reguli, nume și desene proprii: borcan 8 × 14, piese din 2–3 picături colorate; după ce ating ceva, fiecare picătură curge singură până jos; 5+ unite de aceeași culoare se sparg, 8+ stropesc și vecinii, valurile fac lanț (punctele se înmulțesc), borcan golit = +300.
- `picaturi/motor.js` (PCM: regulile, fără desen; determinist), `picaturi/texte.js` (PCTX, 8 limbi), `picaturi/index.html` (desen pe canvas: plăcuțe pe vecini, ca picăturile să se lipească fără cusătură). Test: `node tools/picaturitest.js` (reguli + un jucător automat care arată cât de greu e).
- Moduri: `zi` (60 de piese, aceleași pentru toți; 4 culori, 5 în weekend; contează cel mai mare scor), `liber` (fără sfârșit, tot mai repede, nivel nou la 40 de picături sparte), `stele` (niveluri: sparge toate picăturile cu stea).
- Borcan plin: în `liber` și `stele`, o singură dată pe joc, reclamă („continua”) care golește partea de sus; cu Plus, fără reclamă. La provocarea zilei nu există a doua șansă.
- Chei: `pst_pc_day` {d, s, b}, `pst_pc_best`, `pst_pc_free` (record liber), `pst_pc_l` (nivelul Stele), `pst_pc_games`, `pst_pc_days`, `pst_pc_burst`, `pst_pc_chain`, `pst_pc_big`, `pst_pc_clean`, `pst_pc_help`; partide începute: `pst_pc_D` / `_F` / `_R`.
- Clasament: `day_submit` cu g = `picaturi`, v = "", a = puncte, b = picături sparte (`tools/server/day_picaturi.sql`). Din 25 dec. ziua plină are 8 provocări (`D.tot`, `shared/push.js`).

## Aspect propriu (24 dec, v266)
- Blocuri: la serie, în spatele scorului pulsează o floare lavandă (`#heart`, doar numele a rămas vechi).
- Cuvinte: litera la locul ei = lavandă, pătrat; în alt loc = piersică, rotundă; aceleași culori în toate temele (`shared/shop.js`, `--ok` / `--near`), în ajutor, pe tastatură și în imaginea de partajat.
- Nuanțe: pătrățelele fixe zâmbesc (înainte aveau un punct).
- Suma 10: sus, cifrele rămase apar ca perechi care fac 10 (1·9, 2·8, 3·7, 4·6, 5·5).
- Regulă: în paginile și fișierele publice nu apar numele altor jocuri. Notele de verificare sunt în `ciorne/originalitate.md` (nu ajunge pe GitHub).

## Trio (24 dec, v265)
- Trei la fel la rând pe o tablă 8 × 8, cu piese, nume, efecte și ecrane proprii (șase forme zâmbitoare: cerc, pătrat, stea, triunghi, hexagon, trifoi). Fără dulciuri, fără hartă de niveluri, fără vieți.
- `trio/motor.js` (TRM: regulile, fără desen; determinist: aceeași cheie = aceeași tablă și aceleași piese care cad pe fiecare coloană), `trio/texte.js` (TRTX, 8 limbi), `trio/index.html` (canvas; fiecare piesă se desenează o dată pe mărime). Test: `node tools/triotest.js` (reguli + un jucător automat pe trei niveluri de iscusință).
- v268: o piesă specială pornește când e mutată în orice direcție (`first` → `wave(…, ex)`) sau atinsă de două ori (`tap`); patru la fel în pătrat (2 × 2) lasă o săgeată, și când cad singure. Stelele zilei din 25 dec.: 3500 / 6500 / 11000 (înainte 3000 / 5500 / 9000). Motorul are API 2.
- Piesa = culoarea 1–6 + 8 × felul (1 săgeată pe rând, 2 săgeată pe coloană, 3 cruce); 32 = curcubeu. Patru la rând → săgeată, colț / T → cruce, cinci la rând → curcubeu. Două speciale alăturate se combină.
- Moduri: `zi` (25 de mutări, 6 culori, 3 scopuri a câte +500, stele la 3000 / 5500 / 9000; se poate relua, contează cel mai mare scor), `liber` (20 de mutări; săgeata dă +1, crucea și curcubeul +2), `nivel` (scop: culori, căsuțe de aprins sau piese speciale; mutările rămase dau câte 100 de puncte).
- 3 indicii pe joc (4 cu Plus), apoi reclamă pentru +2; 1 amestecare pe joc, apoi reclamă +1 (nu la provocarea zilei). Fără mutări la `liber` și `nivel`: o singură dată pe joc, reclamă pentru +5 mutări (cu Plus, fără reclamă).
- Chei: `pst_tr_day` {d, s, b, st}, `pst_tr_best`, `pst_tr_free`, `pst_tr_l` (nivelul), `pst_tr_ls` (stelele pe nivel, câte o cifră), `pst_tr_games`, `pst_tr_days`, `pst_tr_chain`, `pst_tr_rb`, `pst_tr_help`; partide începute: `pst_tr_D` / `_F` / `_R`.
- Clasament: `day_submit` cu g = `trio`, v = "", a = puncte, b = piese sparte (`tools/server/day_trio.sql`). Din 25 dec. ziua plină are 9 provocări (`D.tot`, `shared/push.js`).
- Pagina principală: placa „În curând” a fost scoasă (nu mai e niciun joc anunțat). Pe calculator, când ziua e plină, trofeul ocupă două coloane, ca cele 7 jocuri să umple rândurile.

## Țara jucătorilor în admin (24 dec, v262)
- `shared/account.js` → `country()`: citește `loc` de la `/cdn-cgi/trace` (Cloudflare, pe domeniul nostru), o dată pe zi (`pastelo_cc`). Se trimite doar codul țării: în rezumatul invitaților (`cc`) și, la conturi, cu `set_cc` (tabel `account_cc`; adminul citește cu `admin_cc`). Fără adresă IP, fără oraș. E scris în pagina de confidențialitate, în toate limbile.
- Browserul cu care verifică Claude site-ul are `bot: 1` și apare în admin ca „Claude (verificare)”.
- **Lista de cuvinte (v264):** `cuvinte/liste/*.js` se cere cu versiunea paginii (`script[data-v]`), nu cu un număr fix: `sw.js` compară `?v=` cu antetul `X-PV` și înlocuiește scripturile din altă versiune. Până la v263 adresa avea `?v=200`, așa că, după o actualizare, lista nu mai venea și jocul Cuvinte rămânea blocat. Acum listele sunt scutite de comparație, trec dintr-o versiune în alta (`LST` în `sw.js`), iar dacă tot nu vin, jocul se întoarce în meniu cu un mesaj. **Regulă: niciun fișier al site-ului nu se cere cu un `?v=` scris de mână.** Test: două versiuni pe un server local cu antetul `X-PV` și service worker-ul pornit.

## Apăsări duble și cereri repetate (25 dec, v270)
- Regula: orice buton care trimite ceva pe server sau consumă ceva numărat (indicii, „+” la Suma 10) lucrează o singură dată până vine răspunsul sau se termină animația. Cât așteaptă, butonul e `disabled` sau are un steag (`adding`, `calling`, `offing`, `banning`).
- Indicii: Nuanțe și Suma 10 nu mai dau altul cât cel arătat e pe ecran; Puzzle și Cuvinte așteaptă 0,7 s; Trio avea deja regula.
- Cont: un singur e-mail la Enter + buton; „Trimite din nou” merge la 60 s după ultimul e-mail (numărătoarea vine din `setPending().t`), pentru că serverul îl refuză mai repede, iar jucătorul vedea „încearcă peste o oră”.
- Noutăți pe e-mail (`shared/newsletter.js`): alegerile pleacă pe rând (`line`), iar din mai multe apăsări doar ultima (`want`). Înainte, pornit → oprit repede putea lăsa omul abonat, deși butonul arăta oprit.
- „Online acum”: `presUpdate()` adună schimbările din 300 ms și nu trimite nimic dacă nu s-a schimbat nimic (înainte: un mesaj la fiecare salvare a progresului). Cine ascultă (`shared/live.js`, `admin/`) numără cel mult o dată la 350–400 ms. Lista de prieteni se redesenează doar când se schimbă starea unui prieten, niciodată cât scrii un cod.
- Clasamentul zilei: la file apăsate repede se cere doar ultima (220 ms), iar o filă văzută se ține un minut.
- Nu e nevoie de debounce la redimensionare: o așezare durează sub 10 ms pe un telefon de 4 ori mai lent; salvarea în cont merge deja la 30 s și doar dacă s-a schimbat ceva.

## Securitate (v271, 25 dec 2026)
- **Scripturi semnate.** `tools/build_site.py` pune în regula fiecărei pagini (CSP) amprentele scripturilor ei, în locul lui `'unsafe-inline'`. Un script nou în pagină merge singur la următorul build. Nu folosim atribute `onclick=` și linkuri `javascript:` (ar fi refuzate). În Cloudflare, „Rocket Loader” rămâne oprit: rescrie scripturile, deci paginile n-ar mai porni. Mesajul din consolă despre un script refuzat de la `cdn-cgi/challenge-platform` e scriptul Cloudflare și nu strică nimic.
- **Pozele** se încarcă doar de pe site (și de la Paddle). La pornirea reclamelor, regula trebuie lărgită pentru Google.
- **Ce vine de la alt jucător** (canalele Realtime sunt deschise) trece prin sită: în `shared/live.js` funcțiile `num / nick / okSeed / okCode / okView`; în `shared/friends.js` mesajul e doar un semn, iar invitația se citește de pe server (`look`). Orice text de la alții se pune cu `textContent` sau cu `esc()`.
- **Canalul „online”** nu mai spune numărul dispozitivului, numele, limba sau țara. Contul apare ca amprentă (`PACC.tag`), invitatul cu primele 8 semne. Numărul întreg al dispozitivului (`pastelo_gid`) ține loc de cheie pentru invitați: nu se trimite nicăieri în afară de funcțiile noastre de pe server.
- **Conectare:** un link cu cheie în adresă, dacă nu a fost pornit din același browser, întreabă întâi (`LNK` în account.js).
- **Baza de date:** migrările `securitate_1 … securitate_5` (în Supabase, Database → Migrations). `progress_guard` (doar chei `pst_`, doar text, mărime limitată, ora serverului în `srv_at`), `guest_clean` (câmp numeric nou = merge singur; câmp text nou = se adaugă în funcție), `pay_apply` (o plată reală de 0 nu activează nimic), `api_guard` (limita generală, rulează înaintea fiecărei cereri; oprire: `alter role authenticator reset pgrst.db_pre_request; notify pgrst, 'reload config';`).
- **Jurnalul conectărilor:** tabel `login_log`, completat la 5 minute de `login_sync` (cron „pastelo-conectari”), citit cu `admin_logins`; pagina „Conectări” din admin. Un dispozitiv nou pe contul de administrator trimite notificare.
- Funcție nouă în baza de date: `security definer` cu `set search_path`, `revoke all … from public, anon, authenticated`, apoi drepturi doar cui are nevoie; dacă e pentru admin, prima linie verifică `is_admin()`. Tabel nou: RLS pornit, fără drepturi pentru jucători.
- Funcțiile de pe server care folosesc biblioteca Supabase au versiunea fixată (2.120.1), ca să nu intre pe neașteptate alta la următoarea publicare.
- Adresa de rezervă `…workers.dev` e oprită (`workers_dev: false`), pentru că pe ea nu se aplică limitele domeniului.

## v273
- Cuvinte: cuvântul se trimite singur la ultima literă, după 0,26 s (`auto` în press). Cuvânt necunoscut = rândul tremură, fără încercare pierdută. Tasta Enter a rămas.
- Blocuri, tema întunecată: poza din spatele tablei (`#art`) nu se mai arată în joc, ieșea ca pete gri. Se descoperă în continuare și se vede în Galerie; pe luminos e neschimbată.

## v274: Blocuri se mișcă ușor
- Cât tragi o piesă (`body.drg`), tabla și scorul nu mai „bat” în tensiune: luau din cadre și mutau tabla de sub piesă. Animația butonului din anunțul de temă (`#thnB`) rulează doar când se vede.
- Pe telefon piesa prinde degetul în 90 ms (era 150) și urcă puțin înaintea lui (`__ly`: 15% din drum, cel mult 48 px), deci drumul degetului e mai scurt. Cu mouse-ul e neschimbat.
- Mod ușor automat: dacă două trageri la rând au media sub ~43 de cadre pe secundă (`__sm`), se pornește „lite”. Modul ușor taie acum și conturul neclar, vinieta, umbra soarelui și desenează tabla la 1,5x.
- Măsurare: `cazuri.py` (procesor de 4 ori mai lent): în tensiune, întârzierea a scăzut de la 56 la 45 ms, iar cadrele de la 52 la 57 pe secundă.

## Puzzle: tablouri și provocări (25 dec, v275)
- `puzzle/desene.js` are acum 24 de locuri. Pozele zilei de până la 25 dec. 2026 și cheile „f…” se aleg tot din primele 12 (`OLD`), ca să rămână la fel în colecții; de la 26 dec. și cheile „g…” (poze libere noi) din toate 24. La un loc nou se face la fel: prag nou de dată, fără să se schimbe zilele trecute.
- **Tablouri:** albumul cu cheile `t1`–`t24` (`PZD.album`), același desen pentru toți. Ce e terminat se vede din `pst_pz_col`; partida începută e în `pst_pz_T`. Folosește aceeași pagină ca și colecția (`#col`, `openAlb`).
- **Provocările de azi:** trei pe zi, aceleași pentru toți (`dayCh`): o poză din 24 de piese sub 1:30–2:00, un nivel pe timp la Fire sau Umple forma (`lvS`, după mărimea nivelului) și încă una (fără indicii / 48 de piese / tablou nou / 3 niveluri). Fiecare dă +2 indicii în `pst_pz_bk`, folosite după cele gratuite, la orice puzzle. Starea: `pst_pz_ch`. Pozele pornite din listă au locul lor (`pst_pz_C`), nu ating poza liberă începută.
- Timpi reali la 24 de piese (25 dec.): 51–115 s, la mijloc 80 s.

## Misiunile de azi și reclamele oprite (v276)
- **`shared/daily.js` (`window.PCH`)**: cinci misiuni pe zi în fiecare din cele 7 jocuri (din v277; în v276 erau trei), aceleași pentru toți, alese din dată. Felurile de misiuni ale tuturor jocurilor stau în `POOL`, ca să le poată arăta și pagina principală.
- Jocul cheamă `PCH.init({ g, go, after })` la pornire, `PCH.ev({...})` când se întâmplă ceva și `PCH.paint()` la deschiderea meniului. Nu se trimit evenimente din duel.
- Premii: +2 indicii (`h`), +2 rotiri (`r`, Blocuri), +1 salvare (`s`, Picături). Starea zilei e în `pst_mis_<joc>`, premiile se strâng în `pst_bk_<joc>` (la Puzzle `pst_pz_bk`) și se folosesc abia după ce se termină cele gratuite. Nu merg în duel; la Blocuri și Picături nici în provocarea zilei.
- La Blocuri banca intră și în verificarea „mai există mutări?” (`__fr`), altfel jocul s-ar încheia deși mai ai rotiri.
- **Reclamele de probă sunt oprite**: `CFG.demo: false` în `shared/ads.js`. `PADS.offer()` spune jocurilor dacă au voie să arate butonul de reclamă; când e fals, butoanele arată „0”, iar a doua șansă e gratuită o dată pe joc.
- Când AdSense e aprobat: `CFG.on: true`, lărgit CSP, schimbat textul de confidențialitate, pornit pachetul de 2,99 €.

## Ecranul principal, insignele și tastatura (v277)
- **Cardul „Misiunile de azi”** pe pagina principală: totalul (din 35), trei misiuni nefăcute din jocuri diferite (`PCH.next`) și, la apăsare pe titlu, fereastra cu toate jocurile (`PCH.hub`). O misiune apăsată deschide jocul cu `?mis=<0–4>` și o pornește direct.
- **Cardul zilei e mai mic**: inel de 50 px, zilele arată litera sau pictograma, fără cifre dedesubt.
- **Insignele stau doar în profil** (`#badges` în `#meMod`), cele câștigate întâi. Primele 3 câștigate se pun singure lângă nume (`autoPin`); după prima schimbare făcută de jucător (`pst_pinMan`) alege doar el. A patra insignă pusă o înlocuiește pe cea mai veche.
- **Cuvinte, tastatura**: tasta merge la atingere (`pointerdown`), nu la ridicarea degetului; atingerea între taste merge la cea mai apropiată; cât se întorc literele poți scrie deja cuvântul următor (înainte erau 1,5 s în care apăsările se pierdeau). Tasta „Trimite” a dispărut; Enter merge în continuare pe tastatura calculatorului.
- **Trio, „Cum se joacă”**: punctul 4 spune cum se câștigă mutări la Joc liber.

## Meniul Blocuri și calendarul provocărilor (v278)
- **Meniul Blocuri** are aceleași carduri ca celelalte jocuri: Provocarea zilei (cu Clasamentul zilei și Arhiva), Misiunile de azi, Aventură, Clasic, apoi Tablouri și Zen pe jumătate de rând, Duel live și „Cum se joacă” (`#hlp`, nou). Id-urile butoanelor au rămas (`bDay`, `bAdv`, `bCls`, `bZen`, `bGal`); `#mlb` e ascuns, doar pentru codul vechi. Textele și desenele cardurilor: scriptul „textele și desenele cardurilor din meniu”; `__menuT()` schimbă „Joacă” în „Continuă”.
- **Calendarul** se deschide din cardul zilei de pe pagina principală (`PLX.calendar`): alegi ziua, apoi jocul. Azi: toate jocurile (`?m=day`); zilele trecute: Blocuri, Cuvinte, Nuanțe, Suma 10 (`?arh=<zi>`, cu aceleași reguli ca Arhiva: ieri liber, restul în Plus).
- **Picături**: sub misiuni scrie la ce ajută salvarea, iar când se umple borcanul se vede câte mai ai (`PCH.left()`).

## Puzzle: viteză la piese multe (v279)
- Umbrele pieselor se desenează o singură dată (`shade`), nu la fiecare cadru; doar piesa trasă are umbră calculată pe loc.
- Tot ce stă pe loc (fundal, piesele de pe masă, tava) e o singură imagine (`lay`), refăcută doar când se schimbă `sig()`.
- O piesă pusă la loc se adaugă peste fundal (`addBg`), fără redesenarea întregii table. Piesele care nu se văd încă se pregătesc în pauze (`warm`).
- Măsurat (96 de piese, 22 pe masă, fără placă grafică): plimbarea unei piese 17 → 3 ms pe cadru; test: `sec/t/pzperf.py`.

## v280 – același meniu în toate jocurile, forme la toate nivelurile

- Meniul jocurilor: `shared/meniu.css` (stilul comun: raze, umbre, titlu în degrade, `.pzH` = desen 92 px + titlu + text + etichetă, butonul lat) și `shared/meniu.js` (desenele din Cuvinte, Nuanțe, Suma 10; Trio, Picături și Puzzle desenează pe `#mArt` în `thumbs()`). Blocuri are cardurile lui, scrise direct. Un joc nou: carduri `.card.mCard` + aceste două fișiere, după conținutul paginii.
- Misiunile din meniu: se văd 3 (`SHOW` în shared/daily.js), restul la „Mai multe”; cele neterminate sunt primele.
- Pagina principală: la întoarcerea dintr-un joc rămâne în față cartonașul lui (`sessionStorage pst_lastg`, scris de shared/daily.js; `backCard()`).
- Profil: o figurină cu lacăt apăsată își arată numele și cum se obține (`PFIG.howText`, `#figHow`). Butonul „Plus” apare doar când plata e pornită.

## v281 – misiuni pe trei trepte, cadouri din admin

- Misiuni: 7 pe zi în fiecare joc (`TIER`: 3 ușoare, 2 medii, 2 super grele); premii 2 / 4 / 8 (Picături 1 / 2 / 4). La Nuanțe, misiunile de pe locurile 2, 4, 6 dau priviri la grilă (`m.u = "e"`, rezerva `pst_bk_nu_e`, `PCH.eyes/takeEye`). În română „de” se pune singur după numere (20+, sute rotunde).
- Cadouri: panoul admin → „Cadouri” (tuturor, doar conturilor sau unui singur jucător căutat după nume, e-mail, cod de prieten ori cod de invitat). Serverul: `tools/server/bonuses.sql`. În joc: `shared/cadou.js` (întreabă cel mult o dată la 10 minute; cu cont, doar pe pagina principală, după sincronizare – `PACC.synced()`). Mutările de la Trio: `pst_bm_trio`, cel mult 5 pe partidă, nu la provocarea zilei.
- Antetul paginii principale: figurina într-un inel (`--xp`), nivelul pe inel, insignele sub nume; prietenii și setările în `.duo2`.
- „Duel live” din meniuri e un card (`#bLive`, shared/live.js), cu două table mici în culorile temei.
- Google: `prompt: select_account`, ca să se poată alege alt cont.

## v282 – tutorialul întregii platforme

- `shared/tur.js`, doar pe pagina principală: 15 pași (bun venit, jocul care urmează, cele 7 jocuri, misiuni, provocări, profil, prieteni și duel, setări, final), fiecare luminează locul adevărat din pagină. Textele sunt acolo, în 8 limbi.
- Pornește singur doar la un om nou (fără progres și fără cont); oricând din Setări → „Tutorial” sau cu `?tur`. „Sari peste” întreabă întâi. `pst_tur`: 1 = terminat, 2 = sărit. Un joc nou: numele în `G` și o propoziție în `g7`, la toate limbile.
- Cât e deschis (`window.__tur`), cadourile și invitația la cont așteaptă.

## v283 – misiuni altfel în fiecare zi

- Rândul misiunilor (`turn` în shared/daily.js, de pe 26 decembrie 2026): felurile de ieri și de alaltăieri sunt evitate; e același la toată lumea și nu cere nimic serverului. Înainte, 2–3 din 7 erau la fel ca în ziua dinainte; acum, în medie sub una. Feluri noi: `NEW1` (Cuvinte, Nuanțe, Puzzle). Un fel nou se adaugă în `POOL`, la treapta lui; din ziua aceea lista se poate schimba, deci mai bine publicat aproape de miezul nopții.
- Inelul de experiență din antet: SVG (`xpRing`), linie cu capete rotunde.

## v284 – ferestrele de final

- Toate cele 7 jocuri au aceeași fereastră: desenul partidei, titlul în degrade, cifrele, clasamentul zilei, un buton lat în culoarea jocului, apoi rândul Trimite / reia / acasă. Stilul: `shared/end.css` (culorile pe `pgB`…`pgZ`: `--ac` butonul, `--eg` titlul); așezarea: `shared/end.js` (clasa `eC` pe `.card`, `.eR` = clasamentul și butoanele, coloana din dreapta când telefonul e pe lat). Sfârșitul de duel are același stil, tot din end.css.
- `PDAY.result()` arată primele 3 locuri (sau 2 + locul tău), nu bara cu punct de dinainte. La Cuvinte, graficul încercărilor e în clasamentul întreg.
- `PEND.grid()` desenează tabla mică; Blocuri: `window.__endS` din goal.js. Un joc nou: `.eArt`, `h3`, `.stats`, `#pdRes`, `.eaP.eaN`, `.eaS`, `.eaR` cu `.eaC`, clasa lui în end.css și `end.js` cu `defer` după cadou.js.
- În Duel live, explicația „Culoarea-bonus” nu se mai deschide peste partidă (`Vi`).

## v285 – partea de sus neclară în aplicația de pe iPhone

- De la iOS 26, sistemul estompează primii ~40 px ai unei aplicații web puse pe ecran. Efectul lipsește dacă sus există un element fix, lat cât ecranul, de peste 10 px, cu fundal plin: `#pstTop` din `shared/update.js` (doar când `navigator.standalone`), care nu desenează nimic. Să nu se pună `black-translucent` la bara de stare: atunci efectul rămâne orice ar fi în pagină.

## v287 – cadourile din admin

- Numărul se scrie (0–99) sau se schimbă cu − și +; „Din toate, la fel” îl pune la indicii (în toate cele 5 jocuri), „Vezi grila” (Nuanțe, `pst_bk_nu_e`), rotiri, mutări și salvări. Serverul: coloana `bonuses.e`, limitele 0–99, `admin_bonus_send(..., p_e)`.
- v288: cadoul ajunge în cel mult un minut și pe pagina deja deschisă (înainte: o dată la 10 minute, doar la deschidere, iar minutul se împărțea între conturile de pe același telefon – `pastelo_gift_t2` ține și contul).

## v289 – invitații noi în admin

- Admin, ora exactă (v305): `clock(t)` scrie „azi, 13:12” / „ieri, 22:40” / „24 dec., 09:05”, după ceasul dispozitivului pe care se uită adminul. E la Invitați (rândul = ultima dată; deschis = prima și ultima) și la Conturi (Creat, Activ). Invitatul trimite rezumatul cel mult o dată la 10 minute, deci ultima dată poate fi cu până la 10 minute în urmă.
- Admin → Invitați: „Toți / Noi / Azi / 7 zile”. „Numără de acum” pune un reper (nu șterge nimic); „Noi” și numărul de pe filă arată doar invitații cu `first_seen` după reper. Reperul stă în contul adminului (`user_metadata.adm_from`), cu o copie în `pastelo_adm_from`, deci e același pe telefon și pe calculator.

## v290 – Nouă (sudoku cu un desen ascuns)

- Folderul `noua/`: `motor.js` (NOUA: verificare, amestecare, rezolvare ca un om și indicii explicate; determinist), `grile.js` (300 de grile de bază, făcute de noi: 60 pe nivel, fiecare cu o singură soluție, rezolvabilă fără ghicit; la fiecare joc sunt amestecate din nou), `texte.js` (SDTX, 8 limbi), `joc.js`, `stil.css`. Desenele vin din `puzzle/desene.js` (cele 24 de locuri, tăiate pătrat: `CUT`).
- Numele (din v294: „Cifre”): „Nouă” în meniuri și magazine; „sudoku” doar ca nume al genului, în propoziții.
- Provocarea zilei: grila și desenul depind doar de zi (`build("zi", …)`), greutatea de ziua săptămânii (`WEEK`). Fiecare greșeală sau indiciu adaugă 30 s la ceas; în clasament merg secundele (g = `noua`, a = secunde, b = greșeli + indicii; contează primul rezultat – `tools/server/day_noua.sql`).
- Indicii: 3 la fiecare grilă, apoi rezerva `pst_bk_noua` (misiuni, cadouri). Dacă pe tablă e o cifră greșită, butonul o arată întâi, gratuit. Pastelo Plus nu dă aici un indiciu în plus (Termenii numesc jocurile unde dă).
- Chei: vezi capul fișierului `joc.js`. Misiuni noi în `daily.js`: noe, noen, digs, boxes, mini, hardn. Insigne: sdFirst, sdClean, sdExp, sdAlb. Ziua plină are 10 provocări din 27 decembrie (`D.tot`, `shared/push.js`).
- Pictograma „Setări” din toate jocurile e desenată de noi (două glisoare); cea veche, o rotiță, semăna cu una dintr-un set de pe internet.
- La un joc nou, pe lângă lista din „Joc nou, lista completă”: `shared/cadou.js`, `shared/daily.js` (POOL), `shared/tur.js`, `shared/meniu.js`, `shared/end.css`, `daytop.js` (`val`, `lt`), `/home/claude/bump.sh` și `tools/bump.sh`.

## v291 – telefonul întors pe lat și înapoi

- În aplicația de pe ecranul iPhone, după lat → înalt, iOS reașază pagina sub bara de stare, dar o lasă trasă în sus cu înălțimea barei (`scrollY` sau `visualViewport.offsetTop` ≈ 59–62). Butoanele de sus dispăreau, iar atingerile cădeau alături. `shared/update.js` (toate jocurile și prima pagină) verifică după fiecare întoarcere, revenire în aplicație sau închidere a tastaturii și așază pagina la loc; prima pagină își păstrează locul derulat. Dacă mărimile se schimbă după ultimul `resize`, jocul primește încă unul (`ev.pstSiguranta`).
- Un joc nou e acoperit singur, cât timp `html, body` au `height: 100%; overflow: hidden` și pagina încarcă `shared/update.js`. Proba: `rot.py`.

## v292 – muzica nouă, aceeași în toate jocurile

- `shared/calm.js` e o piesă a noastră, scrisă notă cu notă și cântată din cod: pian moale cu pâslă (clapele se fac la pornire, `clapa()`), corzi (`coardaS()`), clopoțel rar, ecou de sală. Re major, 52 de bătăi pe minut. Trei melodii (`PARTI.A`, `A2`, `B`) și două interludii (`C`, `D`), în ordinea `DRUM`, cu mici abateri, deci nu se repetă la fel. Fără fișiere audio, fără generator de muzică din afară, deci fără licențe.
- Modelul cerut de Bogdan a fost doar ca stare (pian liniștit de relaxare); din piesa aceea nu s-a luat nicio notă și nu se pomenește nicăieri pe site.
- `PCALM.create(ac, dest, { vol, cutoff, offline })`; `offline: secunde` pune tot dinainte, pentru probe (`muz.py`, apoi `an.py`: pocnituri, benzi, LUFS). Ținta: circa −28 LUFS la volum plin.
- Cuvinte folosește acum și el `shared/calm.js`; sunetele lui au urcat un ton (do → re major), ca să se potrivească. Sunetele noi ale jocurilor: din `PCALM.PENTA`.

## v293 – Schițe (nonogram cu desene)

- Folderul `schite/`: `motor.js` (PAT: numerele, rezolvarea linie cu linie, indicii explicate), `desene.js` (PTD: 74 de desene ale noastre, fără nume scrise; numele se iau din `texte.js`), `grile.js` (GRL: 5, 8, 10, 12, 15; scoase din desene cu `tools/schite/gen.py` + `scrie.py`; toate cu o singură soluție, rezolvabile fără ghicit), `texte.js` (SCTX, 8 limbi), `joc.js`, `stil.css`.
- Numele: „Schițe” peste tot; „nonogram” doar ca nume al genului. Nu folosim numele altor jocuri de același fel (unele sunt mărci).
- Provocarea zilei: desenul depinde doar de zi (`dayPic`), mărimea de ziua săptămânii (`WEEK`: duminică 15, luni 8, marți 10, miercuri 12, joi 10, vineri 12, sâmbătă 10). Fiecare greșeală sau indiciu adaugă 30 s; în clasament g = `schite`, a = secunde, b = greșeli + indicii, contează primul rezultat (`tools/server/day_schite.sql`).
- O linie terminată corect își primește culorile și X-urile singură. Verificarea unei greșeli (X pus unde trebuie umplut) e gratuită. 3 indicii la fiecare desen, apoi rezerva `pst_bk_schite`.
- Chei: `pst_sc_*` (capul fișierului `joc.js`); `sc_l` = ultima mărime. Misiuni noi: draws, dre, dren, mini5, lns, cells, lvd, lvdn. Insigne: scFirst, scClean, scExp, scAlb. Ziua plină are 11 provocări din 27 decembrie (`D.tot`, `shared/push.js`).
- Probe: `?test` → `window.__sc`; `sc1.py`, `sc2.py`, `sc4.py`.
- v295, tabla mărită: butonul cu lupă din colțul foii (apare când căsuțele ar fi sub 34 px). `Z` ține mărimea și locul; `.vp` e fereastra cu pătrățele, `.ben` cele două benzi cu numere, `.pan` ce se plimbă. Un deget desenează, două degete măresc și mută, numerele se pot trage, „Mută” e a treia unealtă; la margine tabla vine singură. La indiciu și la final se arată toată tabla, apoi revine. Alegerea rămâne în `pst_sc_zm`.

## v294 – „Nouă” se cheamă „Cifre”

- Ales de Bogdan pe 26 decembrie. RO Cifre, EN Numbers, RU Цифры, ES Cifras, PT Números, FR Chiffres, DE Ziffern, IT Cifre. Doar numele s-a schimbat: folderul, adresa (`/noua/`), cheile (`pst_sd_*`) și numele din baza de date (`noua`) rămân, altfel s-ar pierde progresul, clasamentul și linkurile deja trimise. `playpastelo.com/cifre` duce la joc (`_redirects`).
- În notele de dinainte de v294, „Nouă” = Cifre.

## v296 – finisajele comune: ferestre, apăsare, treceri

- Ales de Bogdan pe 27 decembrie, după un demo cu „acum / după”. Principiile vin din `github.com/emilkowalski/skills` (MIT); codul e al nostru. Culorile, desenele și așezarea nu s-au schimbat.
- `shared/finisaj.css` (ultimul în `<head>`) și `shared/finisaj.js` (ultimul în `<body>`), în pagina principală și în toate jocurile. **Un joc nou le încarcă la fel.**
- Pe telefon ținut drept (sub 600 px), ferestrele `.mod` primesc clasa `sheet`: urcă de jos și se închid și trase în jos. Tragerea închide ca atingerea fundalului, deci **o fereastră nouă trebuie să se închidă la atingerea fundalului**. Rămân în mijloc cele din lista `NO` (finalul, reclama, partida salvată) și cele cu câmp de scris.
- Ferestrele apar și dispar prin tranziții CSS (`@starting-style`, `allow-discrete`), pornite tot de clasa `on`. iPhone-urile mai vechi de iOS 17.5 nu le știu: acolo ferestrele apar pe loc, ca înainte.
- Ferestrele făcute din cod (`.pdMod`, `.plM`) ies cu `PFIN.out(el)`, nu cu `el.remove()`.
- Blocuri: `__drop` ține eliberarea piesei (întoarcere în tavă cu viteza degetului, alunecare în căsuțe 90 ms, rotire pe drum). Golirea unei linii ține 470 ms (era 720). Vecinii nu mai tresar la o piesă pusă fără linie. În modul ușor eliberarea e cea veche.
- Probe: toate ferestrele deschise și trase, în ro, ru și de, noaptea, cu text mare, pe lat și pe calculator; 137 de mutări în Blocuri, cu tabla comparată după fiecare.
- v297: butoanele `.ico` puse într-o capsulă (`.duo2`) nu primesc umbră proprie; altfel par două cercuri suprapuse.
- v298–v299: desenele de pe prima pagină (`shared/homeart.js`): o față stă pe o singură piesă, niciodată peste marginea dintre două; liniile de legătură merg din centru în centru, pe sub piese. „Despre Pastelo” își caută rândurile după folderul jocului: **la un joc nou** se adaugă rândul românesc în listă, descrierea în `d` pentru celelalte 7 limbi și numele în `N`; un joc fără traducere nu se arată în limba respectivă. `og/hub.jpg` are toate cele 9 jocuri (`?v=4`); se reface la un joc nou.
- v301, Suma 10: butonul cu lupă de lângă „Indiciu” face cifrele mai mari (`Z`, `zoomed`, `layout` în `suma10/index.html`; alegerea în `pst_s10_zm`). Tabla rămâne toată la vedere și nu se mișcă, cum a cerut Bogdan (v300 o mărea cu derulare, scos): ia toată lățimea ecranului, spațiile scad la 2 px, cifra crește la .68 din căsuță. Doar pe telefon ținut drept.
- v302: numele jocului din bara de sus stă pe mijlocul ecranului în toate jocurile (regula din coada `shared/finisaj.css`); sub 360 px (Cuvinte: 375) rămâne între butoane, altfel le-ar atinge.
- v303: butonul de cont stă sus în „Profilul tău” (`.accTop`, textele din `PACC.info()`): card colorat cât timp nu ești conectat, rând liniștit cu adresa după conectare. În Setări a rămas cum era.

## v304 – XO (X și 0 clasic)

- Folderul `xo/`: `motor.js` (XO: reguli și adversarul din telefon; „greu” nu pierde niciodată, verificat pe toate partidele posibile), `net.js` (XON: duelul live), `texte.js` (XOTX, 8 limbi), `joc.js`, `stil.css`. Semnele și tabla sunt desenate din cod.
- Numele: „XO” în toate limbile. E numele obișnuit al jocului, deci nu-l putem apăra ca marcă; marca rămâne „Pastelo”. Nu-l folosim singur, ca nume de firmă sau pe haine ori muzică.
- **Fără provocare zilnică, misiuni, insigne sau clasament**: `misG()` din pagina principală îl sare, iar totalul zilei (`D.tot`) nu s-a schimbat. Pe card nu apare niciodată „gata azi”.
- Duelul: canalele Supabase Realtime `pastelo-xo-cauta` și `pastelo-xo-<cod>`, fără tabele. Nu folosește `shared/live.js`, fiindcă acolo cei doi joacă deodată; aici mută pe rând. Fiecare telefon trimite toată starea (runda, șirul mutărilor, scorul), prin prezență și printr-un mesaj rapid; așa se repară singur după o întrerupere. Șirul primit trece prin `XO.valid`. 30 s pe mutare (apoi telefonul pune semnul într-un loc liber), 25 s de așteptat la o deconectare, semnele se schimbă la fiecare rundă. Invitația: `/xo/?live=COD`.
- Conexiunea se deschide abia când cineva apasă „Joacă online”. Rezultatele nu dau puncte și nu se scriu în jurnalul de dueluri.
- Pagina principală are 10 jocuri: pe calculator primul card ține un rând întreg, iar în ziua plină trofeul ține cât două.

## v306 – Parking (parcat mașina)

- Folderul `parking/`: `motor.js` (PKM: mersul mașinii, atingeri, locul de parcare), `niveluri.js` (PKN: `c` = 6 capitole × 10 niveluri, `z` = 119 provocări ale zilei; făcut de `node tools/parking/gen.js`, nu se scrie cu mâna), `desen.js` (PKD: mașini, tufe, conuri, rățuște, asfalt – totul pe canvas), `texte.js` (PKTX, 8 limbi), `joc.js`, `stil.css`.
- Numele: „Parking” (ru „Парковка”), ales de Bogdan. E un cuvânt obișnuit, deci nu-l putem apăra ca marcă; „Car Parking” e cerut ca marcă de altcineva, nu-l folosim ca nume.
- Generatorul conduce mașina cu regulile jocului și păstrează doar parcările care se pot termina cu câțiva pixeli de rezervă; drumul găsit e indiciul (`p`: a–e înainte, f–j înapoi). Dacă se schimbă `TIP`, `VMAX`, `PAS` sau `VOL` din motor, nivelurile trebuie făcute din nou. **Orice schimbare în `PKN.z` schimbă provocarea de azi**: de făcut doar cu o dată viitoare.
- Provocarea zilei depinde numai de dată (`aZilei`): luni ușoară, duminică grea; după 119 zile se repetă în oglindă. Fiecare atingere sau indiciu adaugă 10 s, nu se pierde; în clasament g = `parking`, a = secunde, b = atingeri + indicii, contează primul rezultat (`tools/server/day_parking.sql`). „Ia de la capăt” păstrează timpul și atingerile.
- La niveluri: trei atingeri și o iei de la capăt; o atingere ușoară a bordurii nu se numără. Trei stele = fără atingeri, fără indicii, cel mult `lim` manevre. Primul nivel din fiecare capitol e mereu deschis.
- Direcția: volan, săgeți sau bară, în stânga sau în dreapta (butonul cu volan din joc sau Setări → Comenzi): `pst_pk_dir`, `pst_pk_drp`. Toate se întorc singure la mijloc când le lași (volanul din v333, bara din v340).
- Pe ecran lat parcarea se întoarce cu un sfert (`g.rot`), jocul rămâne același. Ziua plină are 12 provocări din 29 decembrie.
- Probe: `?test` → `window.__pk`.

- v308, nivelurile grele: capitolele 7 și 8 (nr 60–79, `x: 1`): locuri strâmte, alei înguste, dube; fără punctele de ghidaj, iar orice atingere, chiar și de bordură, încheie nivelul. La celelalte, punctele se pot opri din Comenzi (`pst_pk_ghid`). Generatorul le face separat (`face('g', …)`), deci primele 60 și provocările zilei au rămas identice. Au primul nivel deschis din start.
- v309, duel live: `parking/live.js` (adaptor pentru `shared/live.js`, cursă). Trei parcări din sămânța camerei (`lista()` din `joc.js`: capitolele 1; 2–3; 5–6, fără dube), câștigă cine le termină primul; o atingere te întoarce la pornirea parcării. Adversarul e mașina albastră transparentă. Bara `#liveHud` stă sus (`.pgQ`), nu jos, ca să nu acopere volanul. Dacă se schimbă `PKN.c`, jucătorii cu versiuni diferite ar primi parcări diferite până se actualizează. Provocarea directă a unui prieten (`shared/friends.js`, `invite_send`) are încă doar Blocuri și Nuanțe; la Parking se trimite codul sau linkul.
- v310, garaj: 11 vehicule (`VEH` în `joc.js`, desene în `vehicul()` din `desen.js`), toate cu mărimea mașinii (90 × 44), deci nivelurile rămân valabile; la „Duba” rămâne duba. Se câștigă după câte niveluri grele (60–79) sunt terminate: 1, 3, 5, 8, 11, 15, 20; capul de tir la 10 tiruri; rulota și mașina de înghețată sunt în Pastelo Plus. Alegerea: `pst_pk_veh`.
- v310, tiruri cu remorcă: 20 de parcări, nr 80–99 în `pst_pk_lv` (insignele numără doar sub 80). Făcute de `tools/parking/gen_tir.js`, rulat mereu după `gen.js`. Remorca are unghiul ei (`c`), se îndoaie cel mult 62°; locul se judecă după remorcă (`PKM.rem`). `PKM.API` e 2.
- Fără curcubeu în Parking (cerut de el): drumul de la final e violet înainte și roz înapoi.
- v311: cele două vehicule din Plus (rulota, mașina de înghețată) sunt scrise și în descrierea Pastelo Plus: `ex`, `rV`, `rVp` din `shared/plusx.js`, fereastra de bun venit din `plus.js` și `preturi/`.

## v312 – Biliard (opt bile)

- Folderul `biliard/`: `motor.js` (PBM: fizica, regulile, partida ca socoteală curată, gândirea telefonului), `niveluri.js` (făcut de `tools/biliard/gen.js`), `texte.js` (PBTX), `net.js` (PBNET, duelul live), `joc.js`, `stil.css`. Prefixul cheilor: `bl`; clasa paginii: `pgI`.
- Numele: „Biliard” e numele sportului, deci liber. „8 Ball Pool” e marca altei firme: nu-l folosi nicăieri, nici în titluri, etichete sau clipuri.
- **Fizica trebuie să dea același rezultat pe orice telefon**: pas fix de 1/600 s și, în simulare, doar + − × ÷ și `Math.sqrt`. Fără sin, cos, pow, hypot. Direcția loviturii vine ca x, y rotunjite. Dacă se schimbă ceva în fizică, rulează din nou `gen.js` și crește `API` în `motor.js` și `joc.js`.
- Spargerea: când 5 perechi de bile sunt lipite, `gramada()` folosește arcuri și pași de 12 ori mai mici; altfel forța trece prin grămadă fără s-o miște.
- Duelul live: canalele `pastelo-bl-cauta` și `pastelo-bl-<cod>`, după modelul de la XO. Se trimit doar loviturile (`[x, y, v, sx, sy, albaX, albaY, timp, semnul mesei]`), iar celălalt telefon le verifică (`PBM.buna`) și le recalculează. Aranjarea bilelor vine din cod și rundă. 40 s pe lovitură (apoi celălalt primește alba în mână), 25 s de revenit. Invitația: `/biliard/?live=COD`. Rezultatele nu dau puncte și nu se scriu în jurnalul de dueluri.
- Provocarea zilei: `aZilei()`, 12 mese pentru fiecare zi a săptămânii, apoi în oglindă. Scorul: a = lovituri + indicii + albe căzute, b = secunde. Serverul: `tools/server/day_biliard.sql`. Intră la socoteala zilei din 30 decembrie 2026.
- Pagina principală are 12 jocuri: pe calculator primul card ține cât patru (două pe două), iar în ziua plină trofeul ține un rând.

- v313, 100 de lovituri: nr 0–39 sunt cele din v312 (nu se ating, au stelele oamenilor), 40–59 mai grele, 60–99 „în ordine” (`o: 1` în `niveluri.js`): bilele intră în ordinea numerelor, cea care urmează are un cerc mov, iar o bilă băgată prea devreme încheie nivelul (`gresB`). Se adaugă doar la sfârșitul listei `NIV` din `gen.js`. Insigna `blAll` a rămas la 40 de lovituri.
- v313, bila cu care lovești: `BILE` în `joc.js`, 12 înfățișări (4 libere, 4 câștigate la 10, 25, 50 și 75 de lovituri trecute, 4 în Pastelo Plus: Pepene, Planetă, Lună, Buburuză). Doar desen, fizica e aceeași. Alegerea: `pst_bl_bila`, numărul din listă; tot el merge online (`b` în `net.js`), deci se adaugă doar la sfârșit. Când lovește celălalt, se vede bila lui. Textele Plus: `rB`, `rBp`, `ex` în `plusx.js`, `plus.js`, `preturi/`.

## v315 – sunete doar ale jocului, cu buton separat

- `PSHOP.sunet({ k, v, nume, schimba, proba })` din `shared/shop.js` pune în Setări, sub muzică, un rând cu buton și tărie doar pentru sunetele jocului. Cine avea „Sunete” oprite pornește cu el oprit. De folosit și la jocuri noi.
- Parking (`pst_pk_mas`, `pst_pk_masVol`): cheia, motorul (altă voce pentru fiecare vehicul, lista `MOTOR` în ordinea din `VEH`), cauciucurile, frâna, aerul la camion, piuitul la mers înapoi, claxoanele, frâna de mână și încuiatul la final. Motorul pornește la prima pedală, nu la deschiderea nivelului. Difuzoarele telefoanelor nu redau sub 200 Hz, deci contează armonicele.
- Biliard (`pst_bl_bile`, `pst_bl_bileVol`): tac, bilă pe bilă după viteză, mantă, buzunar, foșnetul postavului. La spargere, cel mult 7 pocnete în 50 ms.

## v316 – Golf (mini-golf)

- Folderul `golf/`: `motor.js` (PGM: regulile și mersul mingii, căutarea loviturii pentru indiciu și telefon, `om`/`aplica` pentru duel), `niveluri.js` (PGN, făcut de `tools/golf/gen.js` din `primele.json`, zar și `speciale.js`), `texte.js` (PGTX), `net.js` (PGNET), `joc.js`, `stil.css`. Prefixul cheilor: `gf`; clasa paginii: `pgG`.
- „Golf” e numele sportului, deci liber. Nu folosi numele altor jocuri de golf.
- **Mersul mingii trebuie să fie la fel pe orice telefon**: pas fix de 1/480 s și, în simulare, doar + − × ÷ și `Math.sqrt`. Unghiurile buștenilor vin din tabelul `CS`. Dacă schimbi ceva, crește `API` în `motor.js` și `joc.js` și rulează din nou `gen.js`.
- Harta: 9 × 15 pătrate, un caracter pe pătrat (legenda e în capul lui `motor.js`). 80 de niveluri: 1–18 desenate de mână, 19–60 făcute de generator, 61–80 „speciale” (trambuline, gheață, porți). Gropile vechi nu se schimbă, se adaugă doar la sfârșit.
- Provocarea zilei: trei gropi din `PGN.z`, după ziua săptămânii (`aleZilei`), 42 de zile, apoi în oglindă. a = lovituri + apă + indicii, b = secunde. Serverul: `tools/server/day_golf.sql`. Intră la socoteala zilei din 31 decembrie 2026.
- Duelul live: canalele `pastelo-gf-cauta` și `pastelo-gf-<cod>`. Amândoi joacă deodată aceleași cinci gropi (`traseu`, din cod și rundă), fiecare cu mingea lui, deci nu se așteaptă la rând. Se trimit doar loviturile `[x, y, putere, pasul ceasului, mingeaX, mingeaY, timp]`, iar celălalt telefon le verifică și le recalculează. 75 s pe groapă; cel mult 10 lovituri la o groapă. Online, mingea care stă nu e împinsă de arici.
- Mingile: `BILE` în `joc.js` (4 libere, 4 la 3 / 10 / 20 / 30 de gropi grele trecute, adică nr 41–80, 4 în Pastelo Plus: pisică, panda, broscuță, albină). Alegerea: `pst_gf_bila`; numărul merge și online, deci se adaugă doar la sfârșit.
- Pagina principală are 13 jocuri: pe calculator primul card ține un rând întreg, iar în ziua plină trofeul ține cât două.
- Probe: `?test` → `window.__gf`.

## v317 – meniul scurt în Golf, Biliard și Parking

- Cerut de Bogdan pe 29 decembrie: meniurile jocurilor noi erau prea lungi (cam 2700 px, acum cam 890). `shared/meniu2.js` + `shared/meniu2.css`, pornite de `window.PMENIU` din pagină: `mare` (cardul cu niveluri), `placi` (felurile de joc, două câte două), `foi` (plăcile care deschid o foaie), `rand` (mingea, bila, garajul).
- Fișierul mută bucățile cardurilor, nu le reface: id-urile rămân, deci `joc.js` completează ca înainte. Se încarcă **înainte** de `joc.js`. Misiunile (`mMis`) și duelul (`bLive`) apar mai târziu și sunt mutate când vin.
- Pe o placă, butonul cardului se întinde peste toată placa, iar textul lui („Joacă”, „Continuă”, treapta aleasă) se vede jos. Foile sunt `.mod.foM`, puse în `#menu`; se închid singure când meniul dispare.
- Un joc nou cu mai mult de patru carduri folosește meniul acesta. Celelalte jocuri au rămas cu cel lung din `shared/meniu.css`.
- v318: `tools/bump.sh` nu punea versiunea la fișierele cu cifre în nume (`meniu2`), iar pe site rămânea meniul vechi. Reparat; după o publicare cu fișiere noi, uită-te la pagina de pe site, nu doar la `version.json`.

## v319 – meniul scurt în toate jocurile

- Cerut de Bogdan pe 29 decembrie, împreună cu regula: **la orice schimbare de design se folosesc principiile din `github.com/emilkowalski/skills`** (`/emil`): o singură acțiune mare pe ecran, răspuns la apăsare, foi care urcă de jos, mișcare scurtă sau deloc.
- Toate cele 13 jocuri au `window.PMENIU` + `shared/meniu2.js/.css` (vezi v317). La Golf, Biliard și Parking cardul mare e cel cu niveluri (`toate: true`, grila în foaie); la celelalte e provocarea zilei, cu clasamentul și arhiva ca butoane rotunde lângă „Joacă” (la XO, jocul cu telefonul).
- `suma10` și `nuante` rescriu `className` la `#mFree`, deci plăcile se recunosc după loc (`.mT2 > .mCard`), nu după o clasă.
- Un joc nou folosește din prima acest meniu.
- Prima pagină: punctele de sub carusel (`#ndots`) se ating și se trag cu degetul; zona lor are 44 px înălțime. Cât ții degetul, `scroll-snap` e oprit.

## v320 – „Duel 1v1”

- Cerut de Bogdan pe 29 decembrie: jocul online în doi se cheamă la fel peste tot, „Duel 1v1” (Blocuri, Nuanțe, Parking: `shared/live.js`; Golf, Biliard, XO: `nT` din `texte.js`). Pe prima pagină, cardurile și raftul lor au eticheta `.vsTag` / `.vs`. Un joc nou cu online primește și el eticheta în `.info`.

## v322 – meniul de duel și fereastra Plus, cu mai puțin text

- **Provoacă un prieten** e în meniul de duel al tuturor celor șase jocuri online (`PFRIENDS.duel()` din `shared/friends.js`): lista prietenilor, „Trimite un link” (o cameră cu cod) și „Adaugă prieteni”. Fără cont rămâne linkul. A înlocuit butonul „Creează cameră”.
- Golf, Biliard și XO nu folosesc `shared/live.js`; au aceeași ușă, `window.__live` (host, join, room, stop, code, busy), în `joc.js`. Provocarea scrie în fereastra lor, `#netMod` (`prv`). Codul camerei folosește doar literele din `okCod`.
- Serverul: `tools/server/duel_invites.sql`. Notificarea de pe telefon (`supabase/functions/push-daily`) încă scrie numele jocului nou așa cum e în baza de date („golf”, „biliard”); la următoarea publicare a funcției se adaugă în `INV`.
- Regulile stau sub „Cum merge?” (`PFRIENDS.how`, `.dHow` din `shared/finisaj.css`). Desenul din capul ferestrei e al fiecărui joc: `DUO` din `shared/friends.js`.
- Pastelo Plus: opt daruri cu desen (`PPLUS.shop()`), iar textul întreg sub „Tot ce primești”. Textul legal și prețul au rămas la vedere.
- Parking: mașina mai încetinește doar puțin în loc (`usor` .8, înainte .45). Desenul din meniu arată doar asfaltul, cu colțuri întregi.

## v323 – duelul nu se mai oprește la revanșă (XO, Golf, Biliard)

- **Cauza:** serverul de timp real lasă fiecare client să facă cel mult 5 `track()` în 30 de secunde pe un canal; la al șaselea închide canalul, iar biblioteca nu îl mai deschide. În jurnal apare `ClientPresenceRateLimitReached`. Cele trei `net.js` trimiteau câte un `track()` la fiecare mutare, a mea sau a lui, deci o partidă scurtă plus revanșa ajungeau.
- **Acum:** starea pleacă prin mesaj rapid (`broadcast`), repetat după 0,7 și 2,5 s, apoi la 5 s, fiindcă un mesaj se poate pierde. `track()` se face la intrare și apoi cel mult o dată la 10 s, numărat pe toate canalele jocului (`tUltim`). Dacă serverul închide totuși canalul (`CLOSED`), îl deschidem din nou singuri.
- La fel în `shared/account.js` (câți sunt online): cel mult o dată la 10 s. Un joc online nou **nu** pune `track()` pe fiecare mutare.
- Fereastra de duel nu mai cere numele: se ia din profil (`pst_lbName`). `pst_xo_nume` rămâne doar pentru cine îl scrisese înainte și nu are nume în profil.

## v324 – privești duelul celuilalt; vehiculele se văd

- **Cursele (Parking, Nuanțe)**: cine termină primul a câștigat, dar partida nu se mai oprește. El intră în faza `watch` din `shared/live.js`: în Parking parcarea celuilalt pe tabla mare (`A.watch` → `privesc()` din `joc.js`, bara `#liveBar`), în Nuanțe tabla lui mărită în fereastră (`watchBoard`). Celălalt are `S.late`: joacă mai departe până termină, până la sfârșitul timpului sau până apasă „Rezultat”.
- `S.raceW` („me” / „op”) spune cine a câștigat; scorurile pot fi egale (3/3), deci nu se mai compară ele. Dacă termină deodată, contează timpul (`t` din mesajul `end`), apoi gazda. Victoria se scrie la 1,5 s după sosire, ca să nu se piardă dacă închide pagina.
- `v: 2` din prezență: celălalt știe să joace mai departe. Cu o versiune mai veche, rezultatul apare imediat, ca înainte. Cu botul la fel.
- Blocuri: cine rămâne fără loc vede tabla celuilalt până la final. Golf arăta deja mingea celuilalt cât aștepți.
- Vehiculul din garaj al fiecăruia pleacă în prezență (`sk`), iar adversarul îl vede așa, transparent. La Golf și Biliard mingea și bila celuilalt erau deja trimise (`b`). Un joc nou cu lucruri de ales: `skin()` și `oppSkin()` în adaptor.
- Probă cu două telefoane: `end`, renunțare, reîncărcare, revanșă.

## v325 – Parking: privitul e lin, mașina celui care a terminat dispare

- Înainte se trimitea doar locul de acum, de 4 ori pe secundă, deci mașina celuilalt sărea. Acum mesajul (tot de 4 ori pe secundă) duce și drumul de între timp (`p`, din `A.trail()`): puncte la ~55 ms, cu roțile și traficul. Celălalt le redă cu 400 ms în urmă (`INTARZ`, `unde()` în `parking/joc.js`). Traficul de pe ecranul celui care privește e al celui privit, nu unul propriu.
- `A.oppHide`: mașina adversarului nu se mai desenează după ce a terminat sau cât e deconectat.

## v326 – căutarea nu se mai blochează, „Spune-i ceva”, grupa la Biliard

- **Caută adversar:** o pagină închisă sau un telefon blocat poate rămâne câteva zeci de secunde în prezența camerei de căutare. Perechea se făcea după listă, deci cineva era legat de o pagină moartă și nu se găsea nimeni. Acum contează doar cine s-a auzit de curând (11 s în `net.js`, mesajul `hb` la 3 s în `shared/live.js`), cine nu răspunde în 4 s e sărit, iar în `live.js`, dacă perechea nu apare în cameră în 7 s, căutarea se reia singură (`reia`). Probă: prezență falsă în lista de la început.
- **`shared/vorbe.js` (PVORBE):** la finalul oricărui duel, trei propoziții după joc și trei fețe desenate. Pleacă doar un număr 0–5, niciodată text. Joc nou cu duel: textele în `T`, `PVORBE.pune()` în fereastra de final, `PVORBE.vine()` la primire, `PVORBE.gata()` la partidă nouă.
- **Final de duel mai mic:** clasa `dF` pe `#winMod` (Golf, Biliard), stilul în `shared/end.css`.
- **Biliard:** prima bilă băgată alege grupa, și la spargere (înainte, spargerea nu conta). Alte reguli decât v325, de aceea canalele sunt `pastelo-bl2-…`. Bilele tale au un cerc alb la rândul tău, iar numele grupei stă lângă nume.
- `PFRIENDS.semn()` pune pe butonul „Provoacă un prieten” figurinele prietenilor (cel mult trei) sau doi omuleți.

## v327 – săgeata spre cont și butonul de instalare de sus

- `shared/salut.js` (doar pagina principală): cine nu are cont vede, după tutorial, o săgeată spre figurină și „Fă-ți cont aici”. Cel mult de 3 ori, o dată pe vizită (`pastelo_salut`, 9 = închis cu X). Nu apare peste altă fereastră; îndemnul vechi din `account.js` așteaptă.
- `#instTop`, între prieteni și setări (`shared/pwa.js`): se vede pe telefoane și unde browserul oferă instalarea. Dispare în aplicație, după `appinstalled` și după „Am instalat-o” (`pastelo_installed`). Safari nu spune paginii că aplicația e deja pe ecran, de aceea e nevoie de butonul acela. În Setări rămâne, pentru cine a șters aplicația.
- În browserul din Messenger, Instagram, Facebook, TikTok etc. nu se poate instala: fereastra arată cum deschizi pagina în Safari sau Chrome. Tot acolo Google blochează conectarea, deci rămâne doar codul pe e-mail.

## v329 – Steaguri (ghicești țara după steag)

- Folderul `steaguri/`: `motor.js` (SGM: ce steaguri se dau), `joc.js`, `texte.js` (SGTX), `stil.css`, `liste/steaguri.js` (STEAGURI: cod, greutate 1–3, zonă, desen; făcut de `tools/steaguri/steag.mjs` din flag-icons, MIT; se ia abia la prima deschidere a jocului). Globul, harta, regulile, stilul și numele țărilor sunt cele din `pefir/`: o schimbare acolo se vede în amândouă jocurile. Pagina are clasele `pgF pgV`.
- Moduri: provocarea zilei și jocul liber (cinci steaguri pe glob: două cunoscute, două medii, unul greu; punctele ca la Pe fir), Rapid (numele din patru, trei greșeli), Niveluri pe timp (v330: 40 de niveluri, `SGM.nivel`; la fiecare al treilea alegi steagul după nume; o greșeală ia 3 secunde, steagul revine la coadă; ceasul stă cât se vede răspunsul sau e deschisă o fereastră; stele după timpul rămas), Album (163). Litera din statistici: `l`. Chei `pst_sg_*`.
- Indicii: zona, vecinii, primele două litere. Dintre vecini se numesc întâi țările care au steag în joc; restul intră la „și alții”.
- Steaguri aproape la fel (`GEMENE`: România–Ciad, Indonezia–Monaco, Olanda–Luxemburg): țara geamănă nu e greșeală, iar la Rapid nu apar împreună. Teritoriile disputate și câteva steaguri schimbate de curând sau contestate nu sunt în listă.
- Provocarea zilei folosește doar primele 163 de steaguri (`ZN`): cele noi se adaugă la sfârșit, greutatea celor vechi nu se schimbă. Intră la socoteala zilei din 2 ianuarie 2027. Serverul: `tools/server/day_steaguri.sql`.
- Pagina principală are 15 jocuri: pe calculator primul card ține 2 × 2, iar în ziua plină trofeul ține un rând.
- Probe: `?test` → `window.__sg`.

## v328 – Pe fir (ghicești țara din povești, pe glob)

- Folderul `pefir/`: `harta.js` (contururile țărilor, Natural Earth, făcut de `tools/pefir/glob.mjs`), `forme.js` (forma fiecărei țări pentru timbru, `tools/pefir/forme.mjs`), `date.js` (PFT: țara și greutatea 1–3; PFA: anii), `liste/<limba>.js` (PFPV: cele patru povești ale fiecărei țări, evenimentele, numele țărilor; se încarcă doar limba jucătorului), `motor.js` (PFM, regulile), `glob3d.js` + `earcut.js` (globul pe placa video, WebGL2), `glob.js` (PGLOB: rotire, zoom, nume, fir; fără WebGL2 desenează singur pe pânză), `texte.js` (PFTX), `joc.js`, `stil.css`. Prefixul cheilor: `pf`; clasa paginii: `pgF`; litera pentru statistici: `f`.
- Un drum: cinci țări (două ușoare, două medii, una grea). 100 de puncte din primul indiciu, −20 pentru fiecare indiciu în plus, −10 pentru fiecare greșeală, cel puțin 10; cinci încercări. O greșeală deschide singură indiciul următor. Indiciile din misiuni deschid un indiciu fără să coste.
- Provocarea zilei (`PFM.zi`) depinde numai de dată: fiecare grup are o ordine fixă și se ia pe rând. Folosește doar primele 63 de țări (`ZN`): țările noi se adaugă la sfârșitul lui `PFT`, iar greutatea celor vechi nu se schimbă. a = puncte, b = secunde. Intră la socoteala zilei din 1 ianuarie 2027. Serverul: `tools/server/day_pefir.sql`.
- Poveștile: doar fapte (o parte căutate una câte una în surse, restul scrise din cunoștințe generale; de verificat pe rând), fără războaie, politică sau subiecte care dezbină; răspunsul nu are voie să apară în indiciu (o verifică generatorul listelor). `liste/*.js` au aceeași ordine a evenimentelor ca `PFA`.
- Harta: Crimeea e la Ucraina, cum o recunoaște ONU; Natural Earth o pune altfel, deci rulează mereu scriptul, nu înlocui fișierul de mână. Teritoriile disputate nu sunt niciodată răspuns.
- Numele țărilor se văd pe glob numai dacă încap cu totul în țara lor (`loculNumelui`). Firul e măsurat pe suprafața globului (radiani), nu în pixeli: altfel pare că plutește.
- Pagina principală are 14 jocuri: pe calculator primul card ține cât două, iar în ziua plină trofeul ține cât unul.
- Probe: `?test` → `window.__pf`.

## v331 – Fotbal (nasturi pe stofă)

- Cerut și aprobat de Bogdan pe 29 decembrie 2026. Folderul `fotbal/`: `motor.js` (PFM: mersul nasturilor, regulile, gândirea telefonului, `partida` / `buna` / `aplica` pentru duel), `niveluri.js` (PFN, făcut de `tools/fotbal/gen.js` pe bucăți și `uneste.js`), `desen.js` (PFD: stofa, buzunarele, nasturii, ghemul), `texte.js` (PFTX), `net.js` (PFNET), `joc.js`, `stil.css`. Prefixul cheilor: `fo`; clasa paginii: `pgO` (`pgF` e la Pe fir).
- Numele: „Fotbal” e numele sportului, deci liber. „Fotbal cu nasturi” e și titlul unui joc al altcuiva: îl folosim doar ca descriere a felului de joc, nu ca nume. Ce e al nostru: nasturii cu față (găurile sunt ochii, ața e gura), ghemul care lasă un fir, porțile-buzunar, portarul cu marginea ondulată. Fără steaguri de țări, fără echipe adevărate, fără nume de jucători.
- **Mersul trebuie să fie la fel pe orice telefon**: pas fix de 1/240 s și, în simulare, doar + − × ÷ și `Math.sqrt`. Dacă schimbi ceva, crește `API` în `motor.js` și `joc.js` și refă nivelurile.
- Meciul: 3 goluri; după 40 de mutări câștigă cine conduce, altfel golul de aur. Echipa 0 atacă în sus. Pe ecran lat terenul se culcă; la online oaspetele (echipa 1) îl vede întors, dar calculele rămân în aceleași coordonate (`J.lc`).
- 40 de lovituri: 1–20 ies dintr-o mutare, 21–40 din două. Ai cu două mutări mai mult decât trebuie, apoi o iei de la capăt. Nivelurile se adaugă doar la sfârșit.
- Provocarea zilei: trei lovituri din `PFN.z`, după ziua săptămânii (`aleZilei`), 42 de zile, apoi în oglindă. a = mutări + indicii (cel mult 8 mutări la o lovitură), b = secunde. Serverul: `tools/server/day_fotbal.sql` (aplicat ca `day_scores_fotbal`, tot acolo și provocarea între prieteni). Intră la socoteala zilei din 3 ianuarie 2027. În clasament, litera ei e `o`.
- Duelul live: canalele `pastelo-fo-cauta` și `pastelo-fo-<cod>`, după modelul de la Biliard (pe rând). Se trimit doar mutările `[nasturele, x, y, viteza]`; `[-1, 0, 0, 0]` = i-au trecut cele 30 de secunde. Se vede și încotro ochește celălalt.
- Echipa aleasă: `pst_fo_ec` (0–4), merge și online; dacă amândoi au aceeași echipă, a celuilalt se schimbă doar pe ecranul tău.
- Notificarea de pe telefon la „Provoacă un prieten” scrie „fotbal” până la următoarea publicare a funcției `push-daily` (se adaugă în `INV`).
- Pagina principală are 16 jocuri: pe calculator primul card ține un rând întreg, iar în ziua plină trofeul ține cât două.
- Probe: `?test` → `window.__fo`.

## v332 – pagina principală pe calculator, fără derulare lungă

- Cerut pe 30 decembrie: „prea multe jocuri și pagina e lungă”. De la 960 px: jocul care urmează rămâne mare, sus; toate celelalte sunt plăci mici (desen + nume), fără descriere și fără „Joacă”. Toată placa se apasă, iar descrierea apare la oprirea cu mausul (`title`). La 1440 px pagina a scăzut de la 2155 la circa 1070 px, cu toate jocurile până la 760 px.
- Numărul de plăci pe rând (`--gc`: 5, 4 sau 6) îl alege `paintNext`, ca ultimul rând să fie cât mai plin. Un joc nou nu mai cere schimbări de grilă; regulile vechi pentru „primul card ține 2 × 2 / un rând” nu mai sunt valabile.
- „Nou” apare doar pe cele mai noi trei plăci (clasa `nw3`). Sub 1240 px, „1v1” se ascunde pe plăcile gata azi, ca să nu se suprapună cu „Gata azi”.
- Telefonul, tableta și telefonul pe lat nu s-au schimbat.

## v333 – obstacole la Fotbal și Biliard, Parking 81–120, premii luate cu mâna

- Cerute de Bogdan pe 30 decembrie 2026.
- **Misiunile, în toate jocurile:** premiul nu mai intră singur. Stă în `pst_prem` (`{ joc: [[ziua, misiunea, indicii, priviri]] }`) până apasă omul „Ia” sau „Ia toate premiile”; rămâne și a doua zi („Din zilele trecute”). `PCH.ia(joc, care)`, `PCH.cate(joc)`, `PCH.semn()`. Semnul: pastila `.pchW` jos, în meniul jocului și pe pagina principală (`PCH.laMisiuni`), plus rândul „Misiunile de azi” colorat (`.are`). `PCH.ev()` întoarce tot cât s-a câștigat, dar rezerva (`pst_bk_…`) nu se schimbă atunci.
- **Mai puține indicii la jocurile cu niveluri scurte** (`NOI` în `daily.js`: Parking, Biliard, Golf, Fotbal, Pe fir, Steaguri): misiunile dau 1 / 1 / 2, nu 2 / 4 / 8. La Parking, Biliard, Golf și Fotbal e un singur indiciu gratuit la fiecare nivel (`LIB()`), trei la provocarea zilei. Ce au strâns deja oamenii rămâne al lor.
- **Fotbal:** `API` 2. Corpuri noi în `motor.js`: riglă (`b`), elastic (`e`), suveică (`m`, se plimbă doar cât se mișcă ceva, se întoarce din ce stă pe loc). Șase terenuri simetrice (`TER`), altul după fiecare gol; se pot opri din meniu (`fo_ter`). Online: canalele `pastelo-fo2-…`, terenul îl alege gazda (`t`). Fără obstacole, mersul e identic cu cel vechi.
- **Biliard:** `API` 2. Nivelurile 101–140 (`ob` în `niveluri.js`): cretă (`c`), tac scurt (`t`), tac care se plimbă (`m`). Stau pe listă, `l.ob = M.obst(n.ob)`, și `copie()` le duce mai departe; fără `ob` fizica e identică (verificat pe 149 de lovituri), deci duelul nu s-a schimbat.
- **Parking:** `PKM.API` 3. `PKN.n` = capitolele 9–12 (Labirint, Bariere, Cu bilete, Expert), făcute de `tools/parking/gen_nou.js`, după `gen.js` și `gen_tir.js`. Salvate în `pst_pk_lv` cu numerele 100–139 (80–99 sunt tirurile); pe ecran sunt nivelurile 81–120 (`nrE`, `NIV`). Bariera (`f: "b"` în `mers`) stă pe loc până la prima mișcare și nu coboară peste mașină. Biletele (`bil`): fără ele parcarea nu se încheie. Contează și ele la garaj (`grele()`).
- Volanul lăsat din mână se întoarce singur la mijloc. Cu mouse-ul se întoarce abia după ce ridici și de pe pedală, altfel nu le-ai putea folosi pe rând. La fel face și bara, din v340.

## v334 – Fotbal: lovituri cu obstacole

- Nivelurile 41–60 (dintr-o mutare) și 61–80 (din două), plus `PFN.zo`: 21 de lovituri cu obstacole; din 3 ianuarie 2027 a doua lovitură a provocării zilei e una dintre ele (lungimea lui `zo` nu are voie să fie multiplu de 5).
- `gen.js` se rulează pe bucăți mici, câte un nivel pe rulare (`node tools/fotbal/gen.js o3 1 <sămânța> O3_0`), apoi `uneste.js /tmp`, care verifică rezolvările și adaugă la sfârșit.

## v335 – fără lupa de pe iPhone la dublă atingere

- `shared/nozoom.js` (în toate jocurile și pe pagina principală): a doua atingere apropiată (sub 500 ms, sub 60 px) primește `preventDefault` chiar la `touchstart`; „click”-ul pierdut e trimis de noi la `touchend`, cu `detail: 1`. Dacă un buton pare să nu răspundă la apăsări rapide, aici e primul loc de verificat.
- Paginile de text (termeni, prețuri, confidențialitate) nu încarcă fișierul: acolo textul rămâne selectabil.

## v336 – Parking: parcări mari și diferite, cu imaginea care merge după mașină

- Cerut de Bogdan pe 30 decembrie: „foarte multe niveluri erau aceleași… poți face parcarea mai mare, dar să se vadă doar când treci pe acolo”. Nivelurile 1–80 vin acum din `PKN.m` (`tools/parking/gen_mari.js`, rulat ultimul): un număr trimite la o parcare mică din `PKN.c`, restul sunt parcări mari. `PKN.c` rămâne neschimbat, de acolo ia duelul. Provocarea zilei, tirurile și 81–120 nu s-au schimbat. Stelele rămân legate de număr.
- Locurile (`q`): `m` mall, `n` plajă, `z` zăpadă, `g` garaj subteran întunecat, `o` oraș (și livrări, k 25), `p` port, `f` pădure, `s` poligon, `l` poduri. `v: 1` = „caută locul”: fără săgeată și fără punct pe hartă. Două la rând nu au niciodată același loc.
- Motor (`API` 4): `N.W`, `N.H`; `PKM.lume(N)` spune marginile și se cheamă în `begin`. Zidurile au un fel (`s`): a apă, k container, g curte, l beton, r rulotă. Cercuri noi: `u` umbrelă, `e` brad, `o` om de zăpadă.
- Ecran (`panza` cu `mare`): straturile sunt cât toată parcarea (cel mult 4,2 milioane de pixeli fiecare, golite la schimbarea nivelului, altfel iPhone-ul rămâne fără memorie), pânza e fereastra. `camera()` urmărește mașina și ține minte pe unde ai fost (`J.vaz`), `peDeasupra()` desenează întunericul, săgeata și harta mică.

## v337 – Biliard: liniile lăsate de bile se șterg încet

- Cerut de Bogdan pe 30 decembrie 2026. După ce se opresc bilele, liniile stau 0,4 s și se sting în 1,7 s (`STA`, `STINGE`, `vad()` și `cretaJoc()` în `biliard/joc.js`). Dacă lovitura următoare pleacă mai repede, cele vechi își termină stingerea (`J.crv`), nu dispar brusc.
- `J.cre` rămâne întreg: poza de la final (`poza()`) arată mai departe toate liniile ultimei lovituri.

## v338 – Admin: jucătorii fără cont care revin des

- Cerut de Bogdan pe 31 decembrie 2026. `guests.vis` ține ultimele 60 de intrări (ora serverului); SQL-ul e în `tools/server/guest_visits.sql` și se aplică înaintea paginii. Intrare nouă = după cel puțin 30 de minute de pauză, regula veche de la `visits`.
- La închiderea paginii, `account.js` trimite `fin: 1`: actualizează progresul, dar nu se mai numără ca vizită (înainte, cine juca peste 30 de minute pe aceeași pagină primea o vizită în plus la plecare). v339: `fin` pleacă doar dacă pagina și-a anunțat deja intrarea (`gPorn`); altfel cine revenea după pauză și era trimis la meniu nu se număra deloc.
- Admin → tabul „Revin des” (`drawDes()`; rândul e comun cu Invitați, `gRow()`): cel puțin 2 intrări într-o zi sau 3 zile din ultimele 7; cei fără ore (dinainte) intră de la 3 vizite în total, dacă au fost pe aici în ultimele 7 zile. Roboții nu se numără. Fără coloana `vis` panoul merge ca înainte.

## v340 – Parking: bara se întoarce la mijloc

- Cerut de Bogdan pe 31 decembrie 2026: bara lăsată din mână se întoarce singură la mijloc, ca volanul (`las` și `taste` în `parking/joc.js`). Cu mouse-ul, abia după ce ridici și de pe pedală.

## v341 – omul nou joacă din prima, admin fără roboți

- Hotărât de Bogdan pe 31 decembrie 2026, după cifre: din 163 de intrări fără cont, 140 au dat un singur semn; tutorialul de 24 de ferestre și cererea de cont veneau înaintea jocului.
- `PNOU()` (`index.html`): om nou = fără cont și fără nicio partidă terminată. Vede întâi Blocuri („Începe aici”), butonul duce la `blocuri/index.html?start=1`, iar misiunile (`.misC`) sunt ascunse prin clasa `omNou` de pe `body`. `?start=1` e tratat în `shared/daily.js` (`C.go({ k: "start" })`).
- Tutorialul platformei nu mai pornește singur: Setări → „Tutorial” sau `?tur`. Blocuri își păstrează lecția scurtă din tablă.
- Blocuri întreabă numele abia la deschiderea de după prima partidă terminată (`ba()`), nu înaintea ei.
- Săgeata spre cont (`salut.js`) apare după prima partidă, cu recordul de la Blocuri în titlu.
- `account.js` trimite `st`: 0 deschis, 1 a atins, 2 a început un joc (trei atingeri), 3 a terminat unul. Un pas mai mare pleacă imediat; SQL în `tools/server/guest_pas.sql`. Admin → Invitați: pâlnia și filtrul „Doar oameni” (`gOm`, `gPal`). La cei dinainte de v341 se ghicește din vizite, durată și partide.

## v342 – Biliard cu telefonul: linia după treaptă, telefonul fără grabă

- Cerut de Bogdan pe 31 decembrie 2026. `LIN` în `biliard/joc.js`: la „Ușor” linia de ochire e întreagă, la „Mediu” puțin mai scurtă, la „Greu” scurtă și fără locul de contact dacă bila e departe. Numai în partida cu telefonul; nivelurile, jocul în doi și duelul au rămas la fel.
- Telefonul așteaptă 1,1–1,6 s, întoarce tacul în 1–2,3 s, îl trage înapoi 0,7 s și abia apoi lovește (`telefon()`); înainte totul dura cam 1,5 s.
- v343: anunțul „Termenii s-au schimbat” nu se mai arată celor care intră prima dată (`account.js` pune `pastelo_terms_0108`); ceilalți îl văd ca înainte.

## v344 – trei misiuni pe zi, premii mai mici, punctele de la insigne se trag

- Cerut de Bogdan pe 31 decembrie 2026: „prea multe misiuni, sau prea repede le îndeplinești, și prea multe indicii se oferă”. `shared/daily.js`: `N = 3`, `TIER = [0, 1, 2]` (una ușoară, una medie, una super grea), premii 1 / 1 / 2 în toate jocurile (înainte 2 / 4 / 8 la cele vechi, până la 30 pe zi). Ce au strâns oamenii rămâne al lor.
- `lung()`: misiunile de strâns cer mai mult (la jocurile `NOI` ×2,5 / ×1,8 / ×1,5; la celelalte ×1,6 / ×1,2 / ×1). `SCURT`: felurile care ieșeau dintr-un singur nivel nu mai apar ca „ușoare” la `NOI`.
- Premiile câștigate cu lista de șapte și neluate au trecut la „Din zilele trecute”.
- Prima pagină: `tragePuncte(D, B, lat, pos, mergi)` face punctele de atins și de tras; folosit la carusel (`#ndots`) și la insigne (`#bdDots`). Orice rând nou de puncte să-l folosească tot pe acesta.

## v345 – Biliard: bila căzută, ceas cu telefonul, partida nu se mai pierde

- Cerut de Bogdan pe 31 decembrie 2026.
- **Bila care a intrat** apare mare lângă buzunar două secunde (`intrate()`); cerc verde = bună, roz = alba, neagra înainte de vreme sau a celuilalt. Rândul de bile de sus se schimbă pe loc.
- **Ceasul** (`ceasul()`, `.cs` în căsuța jucătorului): online 40 s, cu telefonul 30 la Mediu și 20 la Greu (`TEL`), fără la Ușor. Cu telefonul stă cât e deschisă o fereastră sau jocul e în fundal. La zero, telefonul ia alba în mână.
- **Partida începută** (Biliard, Golf, Fotbal): `cP(mod, treaptă)`, câte o salvare pentru fiecare treaptă (`pst_bl_Pt0…2`) și una în doi (`pst_bl_P`). Placa din meniu scrie „Continuă · Ușor” (`data-cont` pe butonul mare, citit de `meniu2.js`), iar în foaie e și „Ia de la capăt” (`#cTnou`).
- **Ferestrele care se trag în jos** (`shared/finisaj.js`, `lucru()`): nu se mai mișcă dacă degetul e pe ceva care se trage singur (`touch-action: none`, `role="slider"`, `canvas`).

## v346 – Parking: 20 de tiruri diferite; Biliard: reîncepe din setări

- Cerut de Bogdan pe 1 ianuarie 2027: „la parking cu tirul nivelele tot sunt similare între ele”. `PKN.t` e făcut acum de `tools/parking/gen_tir_mari.js` (locurile desenate cu mâna în `LOCURI`), rulat ultimul; `gen_tir.js` nu se mai rulează. Numerele 80–99 și stelele rămân. Fraza de la început: `L.tt[nr - 80]`.
- Locuri noi (`q`): `r` fermă, `c` carieră, `h` curte asfaltată. Ziduri noi (`s`): `dj` / `ds` hală cu rampe jos / sus, `b` insulă cu pompe, `v` lan, `w` bușteni. Cercuri noi: `i` insula din sensul giratoriu, `q` bolovan.
- Căutătorul pentru tir: mersul înainte de la pornire, intrarea cu spatele de la locul de parcare în afară, apoi refăcută pas cu pas (`urmare()`); remorca împinsă înmulțește orice greșeală.
- Biliard, Golf, Fotbal: „Reîncepe” din setări merge oricând în partida cu telefonul sau în doi, și cât lovește telefonul; butonul are și nume, nu doar săgeată. La Biliard, dacă neagra intră la spargere, scrie că nu pierzi și se pune la loc (`L.negS`). La Comenzi, în setări, e o pictogramă (Biliard și Parking).

- **v347, „Recomandă unui prieten”** (cerut pe 1 ianuarie): card pe prima pagină (`#rcRow`) și buton în setările fiecărui joc, amândouă deschid același panou, `PFEED.recomanda` din `shared/feedback.js`: imaginea care se vede în conversație, butonul telefonului de trimis (`navigator.share`, unde există), WhatsApp, Telegram, Viber (doar pe telefon), Facebook, e-mail, copiază linkul. Pleacă mereu linkul platformei. Pictogramele sunt ale noastre, nu siglele aplicațiilor. Pe lat, panoul stă pe două coloane.
- `og/hub.jpg` are toate cele 16 jocuri (`?v=8`, în `index.html` și în `feedback.js`); se reface cu `tools/og/hub.py` la un joc nou. Aplicațiile de mesaje țin o vreme imaginea veche.

## Bărci în Parking (v348)
- Cerut de Bogdan pe 1 ianuarie 2027, după demo: „e bun, pune-l lângă tir”. Cardul „Bărci” (`#cB`, `barci()` în `parking/joc.js`) deschide `parking/barci/?n=1–10`, pagină aparte cu fizica ei (`motor.js`: metri, kilograme, newtoni; masa apei trase, derapaj, vânt, curent, fără frână). Folosește textele comune din `parking/texte.js` plus `barci/texte.js`.
- Stelele: `pst_pk_lv`, numerele 200–209 (trei lovituri tari = de la capăt). Comenzile și sunetul motorului sunt aceleași chei ca la mașină.
- `node tools/parking/barci_proba.js 1,2,9 0.05` = marinarul automat; arată că un nivel se poate face. De rulat după orice schimbare la `motor.js` sau `niveluri.js` (al doilea număr e zgomotul; robotul se împotmolește des, mai ales la 2, 4 și 7, deci se încearcă de câteva ori; toate cele 10 au fost făcute cel puțin o dată).
- `tools/bump.sh` și `tools/mksw.py` știu de pagina asta; o altă pagină din interiorul unui joc trebuie adăugată la fel.
- „Recomandă unui prieten”: pe iPhone-ul lui Bogdan poza n-a venit după actualizare. Acum e în memoria jocului (`PRE`), se cere din nou dacă lipsește, iar locul ei rămâne la mărimea bună. Panoul se trage în jos: clasele `trage` / `trC`, în `shared/finisaj.js`.

- **v349:** desenul de la Parking de pe prima pagină (`shared/homeart.js`) arată tot ce parchezi: bărci la ponton, mașini, tir cu remorcă (cerut de Bogdan pe 1 ianuarie). Cele trei stau între x 82 și 278, ca să încapă și în decupajele înguste. `og/hub.jpg` e refăcut (`?v=9`). Iconița de la Blocuri nu se mai golește: piesele se micșorează puțin, nu dispar (`blk`).

- **v350:** iconița mică de la Parking trece prin toate cele 14 vehicule (cerut de Bogdan pe 1 ianuarie): `.pkV` în `index.html`, poza `shared/vehicule.png` făcută de `tools/og/vehicule.py` din desenele jocului. La un vehicul nou se reface poza, se schimbă 14 (și `steps`, durata, `107.69%` = 14/13) și `?v=`.

- **v351, Biliard, telefonul câștiga mereu** (Bogdan, 1 ianuarie): măsurat pe partide simulate, câștiga cam 65 din 100 la Ușor, 93 la Mediu, 99 la Greu contra cuiva care bagă 4 lovituri din 10. Acum cam 25 / 47 / 74. Valorile sunt în `GRAD` din `biliard/joc.js`, măsurătoarea în `tools/biliard/robot.js`; de rulat la orice schimbare a telefonului.

- **v352, Plus fără internet** (Bogdan, din avion, 1 ianuarie): după o oră sesiunea expiră, iar fără internet biblioteca Supabase anunță „niciun cont”; `pay.js` credea că omul a ieșit din cont și ștergea `pastelo_own`. Acum `account.js` ține omul conectat cu ce știe de aici (`rupt`), nu trimite nimic cât e rupt și se leagă la `online`. `pastelo_own` se șterge doar la ieșirea din cont, ștergerea contului sau blocare. Proba: o sesiune expirată + cereri tăiate, așteptat 45 s (biblioteca mai încearcă cam jumătate de minut).
- Parking: atingerea ține cont de colțurile rotunjite (`atins` în `motor.js`), plus 1 px îngăduință; cifrele de sus au locul socotit pentru cele mai lungi numere (`potriv`), ca parcarea să nu sară la 10 manevre. Bărci: rândul „Vibrații” ascuns unde telefonul nu poate vibra, ca în rest.
- **Probă ascunsă: `/parking/?pedale`** – pedale de gaz și frână, cu D / R, în loc de Înainte / Înapoi (`pedaleNoi`). De hotărât dacă devine o variantă în „Comenzi”; altfel se scoate.

- **v353, „Animații reduse” pe prima pagină** (Bogdan, 1 ianuarie): până acum oprea doar plutirea literelor. Acum `html.lite` (pusă din `index.html`, regula în `shared/pastelo.css`) oprește și iconițele și tot ce se mișcă singur, iar literele din fundal nu mai fug de deget și nu se mai redesenează. Rămân răspunsurile scurte la apăsare. O animație nouă pe prima pagină trebuie să arate bine și oprită.

- **v354, Suma 10: „zice că nu se poate, dar indiciul arată aceeași pereche”** (Bogdan, 1 ianuarie). Regula era aceeași în ambele locuri; rămânea aleasă o cifră mai veche, iar la nepotrivire se deselectau amândouă, deci o pereche bună se putea respinge la nesfârșit. Acum cifra nouă rămâne aleasă (`tap`), iar degetul alunecat pe o vecină nepotrivită nu mai strică alegerea (`lift`). Probat cu 543 de perechi atinse, o treime cu o cifră uitată aleasă înainte: toate luate.

## Mozaic (colorat pe numere, cu mărgele)

- Cerut, văzut ca demo și botezat de Bogdan pe 2 ianuarie 2027. Folderul `mozaic/`: `motor.js` (MZM: regulile, pumnul, desenul zilei), `desene.js` (MZD: 84 de desene: 16 mici, 51 medii, 17 mari), `texte.js` (MZTX), `joc.js`, `stil.css`. Prefixul cheilor: `mz`; clasa paginii: `pgM`; litera pentru statistici: `m`.
- Mozaic e și numele obișnuit al tehnicii; în magazine sunt multe jocuri cu acest cuvânt în titlu, deci îl scriem „Pastelo Mozaic” unde e nevoie să se deosebească. Nu folosim numele mărcilor de mărgele care se calcă.
- Ce e al nostru: desenele, borcanul care se umple și dă un „pumn” (umple o zonă întreagă, cel mult 60 de mărgele), fierul de călcat din final.
- Desenele se fac în `tools/mozaic/` (ordinea e în capul lui `gen.py`): 12 desenate direct (`mici.py`), restul din desenele de la Schițe și locurile de la Puzzle, trecute în mărgele. `texte.mjs` scrie `texte.js`; numele desenelor vin din `schite/texte.js` și `noua/texte.js`.
- Desenul zilei (`MZM.ziua`) depinde doar de dată: duminica unul mare, în rest medii, pe rând. Folosește primele `ZM` medii și `ZL` mari: **desenele noi se adaugă doar la sfârșit**. a = secunde (un indiciu adaugă 30), b = indicii; o atingere greșită nu costă nimic, doar oprește șirul. Serverul: `tools/server/day_mozaic.sql`. Intră la socoteala zilei din 3 ianuarie 2027.
- Rezultatul se scrie la ultima mărgea, nu după călcat: dacă omul închide în timpul călcatului, nu pierde nimic. Salvarea ține șase căsuțe într-o literă (`MZM.strange`), cel mult 12 desene începute.
- Când căsuțele sunt sub 14 px, atingerea cu degetul apropie, nu pune. Un deget pornit de pe o căsuță cu numărul ales pune; de pe alta, mută plăcuța. Ținut apăsat, ia culoarea.
- Cât sunt reclamele oprite, la indicii terminate nu se oferă o reclamă (celelalte jocuri au codul pregătit; aici se adaugă când pornesc).
- Cadourile: în `shared/cadou.js` lipseau numele pentru Pe fir, Steaguri și Fotbal în fereastra cadoului; sunt puse acum, odată cu Mozaic.
- Pagina principală are 17 jocuri. Probe: `?test` → `window.__mz`.

## Widgetul de pe telefon (ecranul principal): câți au intrat azi, câți sunt online

- Cerut de Bogdan pe 2 ianuarie 2027. Widgetul stă în aplicația Claude de pe iPhone, nu în site; site-ul nu s-a schimbat.
- Cifrele vin de la funcția de server `widget-stats` (`tools/server/widget-stats.ts`, GET, fără cheie, răspuns ținut 20 s). Întoarce doar numere. Ea cheamă `widget_stats()` (`tools/server/widget_stats.sql`, drept doar pentru `service_role`) și ascultă canalul `pastelo-online`.
- „Azi” = ziua Chișinăului: dispozitive fără cont plus conturi cu o urmă în ziua aceea, fără roboți. „Online” = oameni diferiți pe canal, tot fără roboți.
- Dacă se schimbă forma prezenței din `account.js` (`presPayload`: `k`, `id`, `p`, `b`) sau apare un joc nou, se schimbă și funcția (`PG`).

- **v356, Pe fir: „Drum ușor”** (Bogdan, 2 ianuarie: „e foarte greu jocul acum”; continentul ca indiciu). Mod `u`, cheia `pst_pf_U`, recordul `pf_recU`. Patru țări cunoscute și una medie (`TRU`), continentul scris sus (`#zona`) și luminat pe glob (`st.zona`, restul cu `--stins`), globul pornește de acolo. O țară de pe alt continent nu se poate alege și nu costă. Puncte pe jumătate (cel mult 250), nu se socotesc la „din primul indiciu”. Continentele: `CONT` în `pefir/motor.js`; țările de la hotarul Europa–Asia (`CZ`) se luminează cu amândouă.
- Reparat tot acum: Australia era de două ori în `harta.js`, deci nu se colora niciodată (și la Steaguri). `PFM.start` scoate dublura.

- **v357:** v356 a ținut jocul Steaguri închis câteva minute: `PFM.API` a crescut la 2 în `pefir/motor.js`, dar `steaguri/joc.js` cerea 1. Dacă schimbi `API` în `pefir/motor.js`, schimbă-l și în `steaguri/joc.js`, și nu publica până nu trece `proba_pagini.py` întreagă.
