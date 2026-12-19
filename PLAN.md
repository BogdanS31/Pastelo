# Pastelo — plan (ce a rămas de făcut)

Actualizat: 19 decembrie 2026. Detaliile tehnice sunt în `NOTE.md`.

## 1. Necesar înainte să intre alți jucători

- [ ] **Serviciu de e-mail propriu pentru conturi (SMTP)** — amânat pe 19 dec.
  - Acum e-mailurile pleacă prin serviciul implicit Supabase: doar 2 pe oră și doar către adresele din echipa proiectului. Alți jucători nu se pot conecta.
  - Varianta recomandată: domeniu propriu (~10–15 €/an) + Resend sau Brevo (plan gratuit).
  - Varianta rapidă, temporară: Brevo cu o adresă Gmail verificată (ajunge mai des în Spam).
  - După SMTP: în Supabase → Authentication → Email Templates, la **Magic Link** și **Confirm signup**, subiect `Codul tău Pastelo: {{ .Token }}` și textul cu codul (textul e în conversația din 19 dec). Pe proiectele gratuite noi, textele se pot modifica doar după ce e conectat SMTP-ul propriu.
  - Site-ul are deja pasul cu codul (v48); din v62 căsuța acceptă și linkul din e-mail lipit (verifyOtp cu token_hash), deci merge și fără SMTP propriu.
- [ ] **Pagină de confidențialitate (GDPR)**: ce păstrăm (e-mail + progres), de ce, cât timp, cum se șterge contul (butonul există), vârsta minimă pentru cont (16 ani), contact.

## 2. Conturi — conectări în plus

- [ ] **Google** (recomandat ca variantă principală, un singur buton): configurare în Google Cloud (ecran de consimțământ + client OAuth), apoi activare în Supabase → Authentication → Providers → Google și `CFG.google = true` în `shared/account.js`.
- [ ] **Parolă (opțională)**: după prima conectare cu linkul, jucătorul își poate alege o parolă; apoi intră cu e-mail + parolă, fără să aștepte e-mailuri. Nu are nevoie de configurări în Supabase. (cerut pe 19 dec: „să nu mai fie nevoie de link”; conectarea doar cu e-mailul nu e sigură)
- [ ] **Apple**: cere cont Apple Developer (99 $/an). Codul e pregătit; butonul rămâne ascuns (`CFG.apple`). De făcut când/dacă publicăm în App Store.

## 3. Jocuri și conținut

- [x] **Joc nou: Nuanțe** — demo publicat pe 19 dec (v64).
- [ ] Nuanțe: traducerea textelor din joc în cele 6 limbi (acum ro + en), sunete, partajare ca imagine.
- [ ] Următoarele jocuri posibile: Fire, Pictograme.
- [ ] **Cuvinte în cele 6 limbi noi** (ru, es, pt, fr, de, it) — Blocuri, pagina principală și magazinul sunt deja traduse.

- [ ] Blocuri: comparația cu ceilalți jucători la provocarea zilei (scorurile în Supabase, „mai mult decât X% dintre jucătorii de azi”, clasamentul zilei). Ținta cu stele e gata (v82).

## 4. Mai spre final (înainte de lansarea mare / magazinele de aplicații)

- [ ] **Numele organizației** — nedecis.
  - Verificate și ocupate sau riscante: Plumdrop (personaj Disney), Plaivo (aplicație + firmă), Dailyplay (DailyPlay.ai), DevPlayFun (DevPlay/Devsisters, Dev.Play București), BSdev (mai multe firme), Daily Develop (daily.dev), Jellybloc/Gummybloc, Hueberry, SLBBPlay (sens vulgar în argou).
  - Rămase: **Bogslo Studio** (de verificat amănunțit), Slobo Games, Mochibloc Studio, Pastelix Games, Dailyo Games (apropiat de „Daylo”).
- [ ] **Numele „Pastelo”**: există un joc de gătit „Pastelo” pe Steam (LOBO House Interactive / Team Loom, lansare neanunțată). Pentru site nu e o problemă; de decis înainte de Steam / App Store / Google Play. De verificat mărcile la EUIPO și AGEPI.
- [ ] **Domeniu propriu** pentru site (în loc de bogdans31.github.io) — se leagă de punctul cu e-mailul.
- [ ] **Plăți reale** (Fără reclame, Plus, teme, figurine): acum sunt doar demonstrative. Plata reală cere Stripe sau Lemon Squeezy și verificare pe server; cumpărăturile trebuie ținute în Supabase, nu în progresul pe care îl poate modifica jucătorul.
- [ ] **Aplicații pe telefon** (App Store / Google Play), dacă vrem: atunci intră și Apple obligatoriu.

## 5. Idei pentru mai târziu

- Sub-joc Cuvinte cu diacritice (am hotărât: nu acum).

## Rezolvate recent

- Conturi cu e-mail (link + cod), progres salvat în cont, alegere la conflict, ștergere cont (19 dec, v47–48).
- Baza de date Supabase configurată prin conector: tabel `progress` cu RLS, funcția `delete_my_account` (19 dec).
- Calendarul zilelor salvează direct din jocuri (19 dec, v46).
- „Mută progresul pe alt dispozitiv” — înlocuit de conturi.
