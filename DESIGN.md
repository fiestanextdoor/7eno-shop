# DESIGN.md, 7ENO

Stand: 6 december 2026. Branch `huisstijl/v2027`. Dit document legt de ontwerprichting van 7eno.shop vast: de huisstijl, de referenties met hun exacte composities, en per sectie hoe 7ENO dat overneemt. Het is de bron voor het Claude Design-canvas en voor de inbouw in de repo.

Het stuk is op 6 december nagekeken door een tweede ontwerper in de rol van design director bij een grote modeketen. Die aanvullingen zijn verwerkt; hoofdstuk 10 zegt welke en waar de keuze nog bij Joep ligt.

Alle maten zijn gemeten op een desktopscherm van 1440 bij 900 px, tenzij anders vermeld. Posities staan als percentage van de schermbreedte (x) en schermhoogte (y), gemeten vanaf linksboven.

## 0. Gekozen richting (besluit Joep, 6 december 2026)

**De basis is de preview van 1 december**, commit `128b8a6`: https://7eno-shop-6rbzlgueg-fiestanextdoors-projects.vercel.app/. Joep: dit ziet er tot nu toe het beste uit en gaat de goede kant op. De latere ombouw naar het voorbeeld van GAZU (`edfa97d`, vlakke off white hero) is teruggedraaid.

Wat die versie is, gemeten op 1568 bij 765:

- **Hero, één scherm hoog:** een foto van rand tot rand als grond (op 1 december de Tempel van Poseidon bij Sounion; inmiddels vervangen, zie correctie 2). Daarop gecentreerd het woordmerk 7ENO van x 25% tot x 75%, y 35% tot y 60%. Het model staat vrijstaand vóór het woordmerk, x 35% tot x 64%, van y 13% tot y 88%, van bovenaf gefotografeerd, en dekt de E en de N grotendeels af.
- **Header op de hero:** doorzichtig, geen balk. Links op x 20% twee tekstlinks ("Shop de drop", "Het verhaal"), het woordmerk klein in het midden op x 50%, rechts op x 77% en x 79% account en winkelwagen als icoon. Voorbij de hero wordt het de gewone header: aankondigingsbalk in navy, daaronder een off white balk met menu links (Shop, OLYMPN Sport, Over 7ENO), woordmerk in het midden en iconen rechts.
- **Onderin de hero:** de vier beloftes op één rij met een icoon (gratis verzending vanaf €75, 14 dagen retourneren, veilig betalen, op bestelling gemaakt), op een vervaagde strook van de foto.
- **Daarna:** "Kies je fit" op Maritime navy met het label "Editie 02 · OLYMPN Sport", de kop in Ultra en de twee hoodies naast elkaar als packshot met harde schaduw; dan de campagne "Divine Authority." op crimson met het patroon, de mythe en de 7ONE-band.

Correcties van Joep op die versie:

1. **Het woordmerk achter het model was verkeerd.** Het was getypte tekst in Ultra, crimson met een zwarte rand: een andere 7 en een andere kleur dan het logo. Het moet hetzelfde woordmerk zijn als in het midden van de header: het Varsity-woordmerk met de bliksem-7, cream letters, rand en harde schaduw. Verwerkt: de hero gebruikt nu hetzelfde bestand als de header (`WORDMARK.varsity`).
2. **De achtergrond was een beetje vreemd.** De tempelfoto was een toeristisch kiekje (hekpaaltjes, een verbodsbord) en stond van opzij, terwijl het model van bovenaf gefotografeerd is: twee perspectieven in één beeld. Vervangen door een onweerswolk met strijklicht, zonder horizon (`public/brand/hero-wolken.webp`, foto Mila Young, CC0, Wikimedia Commons "Cloudy sky 1 (Unsplash)"). Regel voor een volgende achtergrond: geen horizon en geen gebouwen, zodat het perspectief van het model nergens mee botst; donker bovenin en onderin, zodat de header en de beloftes leesbaar blijven; warm licht, dat past bij cream en bij de Dune-hoodie.
3. **"Op bestelling gemaakt" is geen USP.** De vier beloftes onderin de hero zijn nu: Gratis verzending vanaf €75, 14 dagen retourneren, Betaal met iDEAL, Track & trace bij elke bestelling. Alle vier zijn feiten uit de FAQ. Echte product-USP's (stofgewicht, borduursel, pasvorm) ontbreken nog omdat die gegevens niet in de repo staan; zodra Joep ze aanlevert vervangen ze de zwakste twee.

4. **"Kies je fit" als twee productkaarten** (besluit Joep, 6 december; de opzet naar Superpower Labs met kaarten rond één hoodie is geprobeerd en weer vervangen). Twee kaarten naast elkaar op de navy band, elk één link naar de productpagina:
   - **Foto, staand 4:5:** een modelfoto. Die moet nog gemaakt worden; tot dan staat in het vak de briefing. Oversized: model in Pistachio, van heup tot hoofd, recht van voren, handen in de buidelzak. Relaxed: hetzelfde model in Dune, driekwart gedraaid, één hand aan de capuchon. Zelfde lichtgrijze studio en hetzelfde licht.
   - **Onder de foto:** de naam in Ultra links en de prijs rechts op één regel (zonder prijs: "Binnenkort beschikbaar"), daaronder vier kleurvakjes van 16 px en de kleurnamen.
   - **Hover:** de foto komt 6 px los op een harde zwarte schaduw van 12 px, en de modelfoto wisselt naar de packshot van de hoodie, zonder zoom.
   - **Scroll:** de kaarten komen na elkaar omhoog en de foto wordt van onder naar boven opengetrokken, gekoppeld aan de scrollpositie. Geen bibliotheek; uit bij `prefers-reduced-motion`, en een browser zonder scroll-tijdlijnen toont de kaarten gewoon.
   - **Link:** naar de productpagina van de eerste kleur die in de shop staat; zolang er geen in de shop staat naar `/collections/olympn-sport`.
   - De breedte van het paar volgt de schermhoogte, zodat de sectie op een laptop één scherm blijft. Onder 761 px staan de kaarten onder elkaar.
5. **Brede schermen.** Op een scherm van 2560 px stond de pagina in een kolom van 1600 px met kleine tekst. Vanaf 1920 px groeit nu alles mee: de basisletter loopt van 16 px (1920) naar 20 px (2560) en maximaal 22 px (`styles/globals.css`), de paginabreedte is 88% van het scherm met een marge van 48 px (`--l-max`, `--l-gutter`), het woordmerk in de hero mag tot 2400 px breed en "Kies je fit" tot 66% van het scherm. Onder 1920 px verandert er niets. Onder 1000 px staan de kaarten van "Kies je fit" onder elkaar: fits en kleuren, hoodie, kopen.

6. **Hero op vlak grijs** (verzoek Joep: grijs of zwart proberen). De wolkenfoto is weg; de grond is één vlak grijs `#8C8C8A` (`--c-hero-ground`). Grijs en niet zwart: op zwart verdwijnen de zwarte rand en schaduw van het woordmerk en blijft er een plat cream woord over, op grijs staat het logo er volledig. Dit is ook de grond van de hoofdreferentie (hoofdstuk 3). De cream tekst in de header en de beloftes blijft leesbaar door de donkere verlopen boven en onder.
   Uitgewerkt als studio-achtergrond: één lamp boven het midden (verloop van `#B4B4B1` in het midden via `#8C8C8A` naar `#4A4A49` in de hoeken), het model werpt een zachte schaduw naar rechtsonder over de vloer en over het woordmerk (22 px opzij, 34 px omlaag, 38 px vervaagd, 50% zwart), en onder zijn voeten ligt een donkere vlek op de vloer. Het woordmerk ligt zo plat op de vloer en het model staat erboven.
7. **Woordmerk scherp.** De hero gebruikte het bestand van 720 px breed dat voor de header bedoeld is, opgerekt tot ruim 2000 px. Nu het bronbestand op volle grootte (2400 px, `7eno-wordmark-varsity-xl.png`). Scherper dan dat kan pas met een SVG van het logo.
8. **Cookiemelding** als cream kaart rechtsonder met een zwarte rand van 2 px en een harde schaduw van 8 px, de titel "Cookies" in Ultra crimson, en twee even grote knoppen (Weigeren, Akkoord). Op een telefoon over de volle breedte.

9. **Geen aankondigingsbalk.** De navy balk boven de header ("Gratis verzending vanaf €75 · 14 dagen retourneren") is weg, op alle pagina's. Beide feiten staan al bij de beloftes onderin de hero.

10. **"Kies je fit" als draaitafel** (besluit Joep, 8 december; vervangt punt 4, en daarmee vervalt ook de regel "Geen bibliotheek"). Op de navy band staat één product tegelijk op een cream podium (`#F2F0EA`, gelijk aan de achtergrond van de renders) met de harde zwarte schaduw van 12 px. Twee producten: de Fallen Angels Tee en de Sporttas, elk als 36 draaibeelden uit Blender (`public/products/{fallen-angels-tee,sporttas}/spin/`, elke 10 graden, `000` is de voorkant). Ontwerp en afwegingen: `docs/superpowers/specs/2026-12-08-fit-carousel-gsap-design.md`. Code: `components/ui/FitCarousel`.
   - **Opbouw:** de kop van de sectie ("Nieuw · binnenkort", "Kies je fit") hoort bij het blok en beweegt mee. Het podium staat in het midden. De ondergrond van de sectie blijft één token en het podium een los vlak, zodat de sectie later een andere grond kan krijgen. De grote productnaam achter het podium is op 10 december weggehaald: met de grote engel erachter werd het te druk, en midden achter het podium was hij toch niet leesbaar.
   - **Engelen en gespiegelde driedeling** (besluit Joep, 10 december 2026). Achter elk product staat heel groot een figuur uit de Doré-gravure op de rug van de tee, als still uit Blender met doorzichtige achtergrond: de vallende engel bij de Tee (`public/products/engelen/gevallen.webp`, 1800 x 1871), de aartsengel bij de Sporttas (`aarts.webp`, 2400 x 1522). Vanaf 700 px staan drie kolommen: bij de Tee van links naar rechts engel, podium, koopblok; bij de Sporttas precies gespiegeld (koopblok, podium, engel). De vallende engel is even hoog als de sectie, de aartsengel (breed) 88%; beide lopen over de randen van de sectie, het lichaam mag achter het podium, het gezicht staat ernaast. Op een telefoon (onder 700 px) is het de driedeling in het klein: het podium schuift naar een kant (rechts bij de Tee, links bij de Sporttas) en de engel staat in de vrije strook ernaast, hoofd en romp naast het podium, de rest erachter en over de rand van het scherm; de aartsengel heeft daarvoor een eigen smalle uitsnede (`aarts-smal.webp`, linkervleugel, romp en zwaard). De sectie past daarmee op 390 x 844 in één scherm. Tussen 700 en 1023 px is de engel hoogstens 66% van de schermbreedte, zodat de vallende engel niet boven en onder wordt afgesneden. De engelen staan onder alles (podium, kop, regels) op vol licht, niet gedimd (op 10 december weer weggehaald: grijs dimmen maakte van het gips een vlak taupe zonder lichtpunten). Waar een engel onder de kop loopt, ligt achter kop en label een navy gloed in de kleur van de sectie (radiaal verloop, plus een zachte navy schaduw op de letters); zonder engel erachter zie je die niet. Gemeten: het label haalt overal 4,5:1, de kop 3:1 op op zijn minst 98% van zijn vlak. Decoratie: `alt=""`, `aria-hidden`, `pointer-events: none`.
   - **Koopblok:** de naam in Ultra, dan per product: staat het in de shop (variantdata meegegeven als `buy`), dan prijs, maatkeuze (de bestaande `SizeSelector`) en "In winkelwagen" via de bestaande winkelwagen (`usePurchase`); anders "Binnenkort beschikbaar" en één knop "Op de wachtlijst" naar de 7ONE-band onderaan de homepage (`#wachtlijst`). Een product vrijgeven voor verkoop is `buy` invullen bij `SPIN_PRODUCTS` in `app/page.tsx`; verder houdt niets de verkoop tegen. De koopcode laadt pas als een product `buy` heeft (`next/dynamic`). Zonder JavaScript staat er altijd de wachtlijstknop, nooit een koopknop die niets doet. Op 10 december staan de Tee en de Sporttas niet in de Printful-winkel, dus nu staat overal de wachtlijst. Vorige/volgende met de teller (01 / 02) staan onder het podium, op elke breedte op dezelfde plek, zodat de knop die je net indrukte niet verspringt. De tabvolgorde volgt de DOM en niet de spiegeling: kop, podium, pijlen, dan naam en koopblok, ook als die links van het podium staan. Het label boven de kop is "Nieuw · binnenkort"; de links die hoodies beloven gaan naar `/collections/olympn-sport`, "Shop" in de header naar `/shop`.
   - **Draaien:** slepen met muis of vinger draait het product, met uitloop; de pijltjes links en rechts draaien per 10 graden als het podium focus heeft. Verticaal scrollen op een telefoon blijft werken.
   - **Wissel, het hele blok beweegt mee:** vorige/volgende is één duw van ongeveer twee seconden waarin alles overlapt; er is geen moment zonder engel en zonder tekst. Eén familie van eases (`SWAP_EASE` in `motion.ts`): wat weggaat versnelt (`power2.in`), wat binnenkomt remt af naar zijn plek (`power3.out`), het product draait er doorheen (`power2.inOut`). Dat vervangt de ene `power3.inOut` van ronde twee: met één inOut stonden beide engels halverwege tegelijk aan de rand en was het beeld even leeg. Het blok schuift naar de kant waar de oude engel stond: die engel gaat op volle sterkte door de rand van de sectie het beeld uit, de nieuwe vertrekt bijna tegelijk (0,15 s later) van de andere rand. De kop schuift 160 px mee. De kop en de regels van het koopblok (de naam per woord, dan status of prijs, maten, knop) gaan één voor één weg en de nieuwe komen al binnen (kop vanaf 0,45 s, regels vanaf 0,6 s) terwijl de laatste oude nog weggaan, aan de gespiegelde kant. Het product blijft de hele tijd zichtbaar: het draait in één beweging een halve slag door en wisselt van product op het moment dat het op zijn smalle kant staat. Elk product komt terug op de kant waarop het verlaten werd: de tee na de scroll-draai op de rugprint. De bliksemflits van 8 december is weg: het crimson vlak dekte het product af en brak de beweging (besluit coördinator, ronde twee). Klikken tijdens een wissel worden opgeteld en lopen zodra de wissel staat. Een live-regio meldt het nieuwe product.
   - **Scroll:** bij het binnenscrollen draait de tee van voor naar de rugprint. Zodra de bezoeker sleept, een pijltje gebruikt of wisselt, laat de scroll het product met rust.
   - **Beweging:** GSAP (`gsap`), alles achter `prefers-reduced-motion: no-preference`. GSAP zit niet in het eerste JavaScript van de pagina: het draaien en wisselen laadt pas als de sectie in de buurt komt, de onthullingen bij het scrollen na het laden. De beelden van het actieve product laden als het podium op 100 px van het scherm is, die van het andere product pas als de bezoeker naar vorige/volgende gaat. Bij reduce draait het product alleen als de bezoeker sleept, zonder uitloop, en is wisselen direct; engel, kant en koopblok staan dan meteen goed gespiegeld. Zonder JavaScript staan beide producten stil onder elkaar, met naam en knop. De intro van de hero is CSS vanaf de eerste paint, alleen beweging (geen doorzichtigheid), zodat er niets verspringt; de onthullingen bij het scrollen lopen via GSAP ScrollTrigger, zodat ze in elke browser werken.

**Hoe de rest van dit document zich hiertoe verhoudt:** hoofdstuk 2 (huisstijl) en hoofdstuk 4 (webshops) blijven gelden. Hoofdstuk 3 (UNBORDERED) deelt het kernidee met de gekozen versie: woordmerk groot, model ervoor. Hoofdstuk 6 beschrijft een verdergaande posterversie daarvan en is een studie, geen opdracht; onderdelen eruit worden alleen overgenomen als Joep erom vraagt. Hoofdstuk 8 (fotobriefing) blijft bruikbaar voor de beelden die nog ontbreken.

## 1. Scope (ligt vast)

- Twee producten: de **Oversized hoodie** en de **Relaxed hoodie** van OLYMPN Sport, Editie 02.
- Elk in vier kleuren. Oversized: Rose Red, Pistachio, Mocha, Obsidian. Relaxed: Dune, Olive, Obsidian, Maritime. Samen acht kleurvarianten.
- Bestaande pagina's blijven: home, productpagina, Over 7ENO, FAQ, contact, retourneren, maattabel, voorwaarden, privacy, winkelwagen (zijpaneel), account (zijpaneel), checkout.
- Geen megamenu, geen categoriepagina met filters, geen wishlist, geen zoekfunctie. Twee producten hebben dat niet nodig.
- Taal: Nederlands.
- Copy: alleen bestaande merktekst of feiten (prijs, maat, kleur, levertijd, editie). Geen verzonnen slogans of opvultekst. Plekken waar de referentie een alinea sfeertekst heeft, krijgen bij 7ENO een feit of blijven leeg.
- Foto's die nog niet bestaan staan in het ontwerp als vak met code (F01 en verder), omschrijving en Higgsfield-prompt. Zie hoofdstuk 8.

## 2. Huisstijl 2027 (ligt vast)

Bron: `docs/brand/huisstijl-v2027/huisstijlbord/7ENO_huisstijl_systeem_4K.png` en `styles/tokens.css`.

### Kleur

| Lijn | Rol | Kleuren en verhouding |
|---|---|---|
| Varsity | Het merk. Logo, socials, verpakking, de opvallende drops. | Dark Crimson `#6E1A1F` 60%, Cream `#F1E6D2` 30%, Obsidian `#141414` 10% |
| Maritime | Core lijn, rustige basis van de website. | Maritime `#1F3550` 55%, Off white `#F2F0EA` 30%, Sky `#9DB7D5` 15% |
| Mocha 70s | Retro drop, ongeveer één keer per jaar. Niet in dit ontwerp. | Mocha `#6B4A3A`, Mustard `#D3A345`, Cream `#F3E9D6`, Espresso `#1E1611` |

Per drop: driekwart primair (Varsity), een kwart core (Maritime).

Productkleuren (vakjes): Rose Red `#621926`, Pistachio `#9CAF92`, Mocha `#9E7551`, Obsidian `#0E0B0B`, Dune `#C3B99C`, Olive `#3C3D2E`, Maritime `#071429`.

### Typografie

- **Ultra**, regular, hoofdletters: woordmerk en koppen. Eén gewicht, nooit nep-vet of nep-cursief.
- **Archivo** 400 en 600: tekst, labels, knoppen, prijzen.
- Het logo (woordmerk en bliksem-7) draagt een rand van 7 px en een harde schaduw van 20 px naar rechtsonder. Subkoppen in Ultra hebben geen schaduw.

### Merkelementen

- Bliksem-7 als beeldmerk.
- Olijfkrans (cream, crimson, zwart).
- Patroon van olijfkrans en bliksem-7, toon-op-toon.

### Bestaande merktekst (mag gebruikt worden, niets erbij verzinnen)

- "Divine Authority." en "Betreed de Olympus"
- "Kies je fit", "Shop de drop", "Het verhaal", "De mythe achter 7ENO"
- "Editie 02 · OLYMPN Sport", "Twee hoodies", "Vier kleuren"
- "OLYMPN Sport. Twee hoodies, oversized en relaxed, elk in vier kleuren."
- "De 7 is een Z: je zegt Zeno. Alles aan het merk komt van de Olympus, van het beeldmerk tot het patroon."
- "Zeus, oppergod van de Olympus, regeerde met de bliksemschicht. In ons beeldmerk slaat die bliksem dwars door de 7."
- "In het oude Olympia wonnen atleten geen goud, maar een krans van olijftakken. Die krans loopt door ons patroon."
- "Oversized fit. Valt ruim, met een lage schouder." en "Relaxed fit. Valt iets ruimer dan normaal."
- "Op bestelling gemaakt", "Veilig betalen", "Gratis verzending vanaf €75"
- 7ONE (werknaam ledenprogramma)

## 3. Hoofdreferentie: UNBORDERED (Pinterest)

Bron: https://nl.pinterest.com/pin/1100004277773457072/ ("UNBORDERED | Complete Outerwear Homepage Layout", Anna Bogach / Bogach Design). Een conceptontwerp voor een outerwear-merk, geen bestaande winkel. Volledig in grijstinten.

Waarom dit de richting is: de pagina draait om weinig producten en maakt van elk scherm een poster. Typografie en product liggen over elkaar heen in plaats van naast elkaar. Dat past bij een aanbod van twee hoodies.

De pagina heeft vier schermen. Verhouding van de hele pagina: 942 bij 2214, dus ongeveer 4 schermen hoog.

### 3.1 Scherm 1, hero (licht)

- **Grond:** één vlak middengrijs, geen foto-achtergrond, geen verloop.
- **Navigatie:** geen balk, tekst direct op de grond, y 4%. Logo als tekst op x 1,5%. Vijf links (Shop, Male, Female, About us, Contact) van x 20% tot x 46%. Vier links rechts (Search, Wishlist, Account, Cart(0)) van x 76% tot x 98%. Alles hoofdletters, ongeveer 14 px, geen iconen.
- **Woordmerk:** over de hele breedte, van x 1,5% tot x 98%. Bovenkant op y 30%, onderkant op y 54%, dus de letters zijn een kwart van het scherm hoog. Kleur: donkerder grijs op de grijze grond, toon-op-toon.
- **Model:** vrijstaand (uitgesneden), gecentreerd, van x 20% tot x 78%, het hoofd op y 3% en het lichaam loopt door tot onder de schermrand. Het model staat vóór het woordmerk.
- **De truc:** waar het woordmerk over het model valt, zijn de letters wit in plaats van donkergrijs. Het woord blijft dus leesbaar dwars door het figuur heen en lijkt op de jas gedrukt. Alleen de middelste letters (Ø, R, D) worden wit; de buitenste blijven toon-op-toon.
- **Knop:** wit vlak, zwarte tekst in hoofdletters, x 43% tot x 57%, y 74% tot y 78%. Hoekig, geen rand, geen icoon.
- **Tekstblok onder de knop:** zelfde breedte als de knop, uitgevuld, hoofdletters, ongeveer 11 px, 9 regels.
- **Linksonder:** één liggende miniatuur, x 1,5% tot x 11%, y 84% tot y 94%.
- **Rechtsonder:** zes regels microtekst (x 88% tot x 98%, y 64% tot y 72%) met direct daaronder een vierkante miniatuur (y 74% tot y 94%).
- Verder niets. Driekwart van het scherm is grond of model.

### 3.2 Scherm 2, statement met product (donker)

- **Grond:** bijna zwart, vlak.
- **Kop:** drie regels, gecentreerd, zware schreefloze letter in hoofdletters, lichtgrijs. Regel 1 van x 31% tot x 68%, regel 3 van x 19% tot x 80%. Elke regel ongeveer 12% van de schermhoogte. Regelafstand krap, de regels raken elkaar bijna.
- **Product:** één vrijstaande packshot (jas met capuchon, geen model), gecentreerd, van x 34% tot x 66%. De capuchon begint in regel 2 en dekt daar twee letters af; de jas loopt door tot ver onder de kop. Het product is ongeveer 1,3 scherm hoog en scrolt dus mee de volgende sectie in.
- **Hoeken:** linksboven en rechtsonder een klein kadericoon (vier hoekjes, 40 px). Rechtsboven drie regels microtekst, rechts uitgelijnd. Linksonder twee blokjes microtekst van vier regels, uitgevuld, 10% breed.
- Geen knop in dit scherm.

### 3.3 Scherm 3, de drop (donker, loopt door)

- **Waaier:** zeven staande foto's (verhouding ongeveer 2:3) in twee rijen die elkaar overlappen, licht gekanteld in perspectief alsof ze op een gebogen wand hangen. Achterste rij drie foto's bovenaan, voorste rij drie grotere foto's die de onderkant van de achterste rij afdekken, plus aan beide randen een foto die half uit beeld draait. De waaier beslaat x 19% tot x 81%. Elke foto: model op een vlak lichtgrijs studiovlak, helemaal in beeld.
- **Kop linksonder:** drie regels, links uitgelijnd op x 1,5%, zware letter in grijs (niet wit), tot x 20% breed, onderkant op de onderrand van de waaier.
- **Knop rechtsonder:** wit vlak, x 79% tot x 98%, met daaronder twee regels microtekst van dezelfde breedte.

### 3.4 Scherm 4, manifest (donker)

- **Inforij bovenaan:** links twee kleine vierkante miniaturen naast elkaar (elk 4,5% breed) met een label van één woord ernaast. Op x 59% en x 79% elk drie regels microtekst. Uiterst rechts een vierkant icoonvlak.
- **Manifest:** één doorlopende zin van negen regels, kleine letters, licht gewicht, ongeveer 48 px. Rechts uitgelijnd op x 57%, links rafelig (de regels beginnen tussen x 13% en x 33%). De eerste vijf regels en de laatste drie zijn wit, het midden is grijs: twee tinten in één zin.
- **Miniatuur:** één vierkante productfoto (5,5% breed) direct rechts van de eerste twee regels, op x 59%.
- **Lijstje:** vier regels microtekst in hoofdletters, links uitgelijnd op x 43%, ruim onder het manifest.
- **Onderrij:** vier liggende miniaturen (elk 10% breed): één tegen de linkerrand, twee naast elkaar in het midden (x 49% tot x 70%), één tegen de rechterrand. Veel lege ruimte ertussen.

### 3.5 Wat het ontwerp doet (de principes)

1. **Eén beeldidee per scherm.** Hero: woord door model. Scherm 2: kop door product. Scherm 3: waaier. Scherm 4: zin.
2. **Tekst en beeld overlappen altijd.** Niets staat netjes naast elkaar in twee kolommen.
3. **Twee lettergroottes, niets ertussen.** Reusachtig (12 tot 25% van de schermhoogte) of piepklein (10 tot 14 px). Geen middelgrote koppen.
4. **Vlakke grond.** Geen kaarten, schaduwen, verlopen, afgeronde vlakken of achtergrondfoto's. Het model en het product zijn vrijstaand.
5. **Randen als ankers.** Kleine dingen (miniaturen, microtekst, iconen) staan in de hoeken en tegen de marge van 1,5%. Het midden is van het grote beeld.
6. **Eén knopstijl.** Wit, hoekig, hoofdletters, maximaal één per scherm.
7. **Licht naar donker.** Eén licht scherm, daarna blijft het donker. De overgang is een harde lijn.

### 3.6 Wat 7ENO niet overneemt

- **De alinea's sfeertekst** (onder de knop, in de hoeken). Dat is precies de opvultekst die Joep niet wil. 7ENO zet daar feiten of laat de plek leeg.
- **Grijstinten.** 7ENO gebruikt de huisstijlkleuren.
- **De schreefloze kopletter.** 7ENO gebruikt Ultra. Ultra is breder en zwaarder, dus koppen worden korter.
- **Search, Wishlist, Male, Female.** Buiten scope.

## 4. Bestaande webshops (bekeken in Chrome op 6 december 2026)

### 4.1 Cole Buxton (colebuxton.com)

- **Hero:** twee foto's naast elkaar zonder naad, links 61% breed (model klein en volledig in een lege ruimte), rechts 39% (dezelfde look, strak uitgesneden profiel tot op de schouder). Samen één scherm hoog. Enige tekst: een label in hoofdletters van 13 px met daaronder "Shop now" van 9 px, gecentreerd op x 50%, y 93%.
- **Header:** doorzichtig over de hero. Woordmerk klein in het midden, menu- en zoekicoon links, land, account en tas rechts.
- **Productrij direct onder de hero:** 4,1 tegels in beeld, de vijfde steekt 2% uit de rechterrand om te laten zien dat de rij schuift. Tegels van rand tot rand met een naad van 2 px. Grond `#F6F6F6`. Vlakke packshot, gecentreerd, vult ongeveer 75% van de tegel. Tegelverhouding ongeveer 4:5.
- **Onder de tegel:** naam links en prijs rechts op één regel, hoofdletters, 9 px. Daaronder de kleur in grijs. Geen knop, geen kleurvakjes.
- **Daarna:** één campagnefoto van rand tot rand, een scherm hoog, zonder tekst.
- **Collectiepagina:** titel klein linksboven met het aantal in superscript, filters als losse woorden, vier kolommen.
- **Productpagina:** links de foto's in een raster van twee kolommen (packshot voor, model achter, model voor, detail) op de helft van de breedte, van rand tot rand. Rechts een smalle koopkolom (ongeveer 14% breed, begint op x 55%) die meeloopt bij scrollen: naam, prijs, kleurminiaturen, maten, één zwarte knop over de volle kolombreedte, daaronder details als korte lijstjes. Veel wit rond de kolom.

Les: de rust komt van piepkleine tekst en heel veel foto. Naam en prijs op één regel onder de tegel.

### 4.2 Scuffers (scuffers.com)

- **Hero:** één beeld of video van rand tot rand, een scherm hoog. Kop in dunne kleine letters, gecentreerd, x 27% tot x 73%, op y 50%, dwars over het onderwerp heen. Eén onderstreepte tekstlink "shop now" op y 88%. Geen knop.
- **Header:** doorzichtig, logo midden, drie links linksboven, iconen rechts.
- **Raster:** vijf kolommen, buitenmarge 6 px, naad 2 px. Foto's op het model, verhouding 2:3. Linksboven in de tegel een label "New in", rechtsonder een plusje voor snel toevoegen. Onder de tegel naam links, prijs rechts, daaronder kleurstipjes.
- **Gemengd raster:** tussen de producttegels staat een campagnefoto die twee kolommen en twee rijen beslaat. Product en sfeer in hetzelfde raster.
- **Collectiepagina:** titel met aantal in superscript, één regel omschrijving, filters als pillen.

Les: campagnebeeld hoort in het raster, niet in een eigen sectie. Kop over het onderwerp heen.

### 4.3 Nude Project (nude-project.com)

- **Bovenaan:** een doorlopende tekstband (marquee) van één regel.
- **Hero:** 50/50, twee stillevens op elk een eigen vlakke kleur (warm grijs en olijfgroen). Linksonder (x 1%, y 90%) een klein label, daaronder een grote titel en twee pilknoppen.
- **Daaronder:** vier tegels op het model van rand tot rand zonder naad, verhouding 2:3, de achtergrondkleur loopt van tegel naar tegel door.
- **Categorieblokken:** telkens 50/50 en een scherm hoog. Links het model volledig in beeld, rechts dezelfde look van heel dichtbij (alleen de stof). Bij hoodies: links de voorkant, rechts de rug met de print. Linksonder de categorienaam met één pilknop.

Les: voor- en achterkant naast elkaar als één beeld. Ver weg en dichtbij als paar.

### 4.4 Malelions (malelions.com)

- **Bovenaan:** rode aankondigingsbalk van één regel, daaronder een witte header met het logo links en het menu gecentreerd in hoofdletters.
- **Hero:** laag, 45% van de schermhoogte, met een witte knop op de onderrand. De producten staan dus al op het eerste scherm.
- **Productrij:** 4,1 tegels, grond `#F0F0F0`, packshots, label linksboven, hartje rechtsboven, naam links en prijs rechts.
- **Tussen de rijen:** een zwarte band van rand tot rand met één beeld en één knop.

Les: Nederlandse doelgroep ziet het product binnen één scherm. Rood, wit en zwart werkt.

### 4.5 Represent (eu.representclo.com)

- **Hero:** 50/50 op een donkere grond. Links het model volledig in beeld met de kop in twee woorden die om het figuur heen staan: het model staat in het gat tussen de woorden. Rechts de rug van een hoodie van heel dichtbij, de print vult het vlak.
- **Header:** doorzichtig, woordmerk klein in het midden. Bovenaan een doorlopende tekstband.
- **Onderaan de hero, gecentreerd:** één regel label, één regel tekst, twee tekstlinks naast elkaar.

Les: hetzelfde idee als de pin (woord en figuur delen de ruimte), bewezen in een echte winkel.

### 4.6 Bershka (bershka.com/nl)

- Startscherm: alleen het woordmerk gecentreerd bovenaan en twee staande foto's naast elkaar (elk 19% breed), met onderin elke foto één woord in zware hoofdletters. Verder een wit scherm.

Les: twee keuzes naast elkaar is een volwaardig scherm. Dat is precies de situatie van 7ENO met twee hoodies.

### 4.7 Mobbin (gezocht op 6 december 2026)

- **Superpower Labs** (https://mobbin.com/sites/sections/57a1e1f4-c526-4fcf-be1d-6ec3bbec1753 en https://mobbin.com/sites/sections/2f1c22cc-9959-4bbf-83ef-7f892258a79d). De meest verwante site: één hoodie in twee kleuren. Lichtgrijze vlakke grond. Eén staande foto in het midden (x 34% tot x 66%, y 9% tot y 79%, licht afgeronde hoeken) met de kop in een schrijfmachineletter over twee regels die van links half over de foto loopt. Header: logo midden, rechts alleen twee knoppen tussen blokhaken ("[Join]", "[Buy hoodie]"), geen menu. Rechts van de foto de twee kleuren als kleine packshots, elk in vier hoekjes. Linksonder drie regels over het product, rechtsonder drie regels met cijfers onder elkaar uitgelijnd: "100% biodegradable, 100% organic cotton, 0% toxins".
  Les: de USP's zijn productfeiten met een getal, geen servicebeloftes. En de kleuren staan als packshot al in de hero.
- **Rains** (https://mobbin.com/sites/sections/931e92d8-7b4a-4a76-bed3-f7464c339ffc). Foto van rand tot rand met daaroverheen het woord in één regel over de volle breedte (x 1% tot x 98%), half doorzichtig grijs. Eén regel tekst en één kleine pilknop linksonder het woord.
  Les: een woord over de volle breedte werkt ook óp een foto, mits de foto rustig en donker is.
- **Runway, Physical Matter** (https://mobbin.com/sites/sections/1fcb7257-0639-4121-b5c3-74491b005663). Lichtgrijs vlak met het woord in twee regels als reliëf, toon-op-toon met alleen een schaduw. Linksonder een wit kaartje met plaats, jaartal en twee regels uitleg.
  Les: toon-op-toon met schaduw, hetzelfde idee als het logo van 7ENO.

Bruikbaar voor de gekozen richting (hoofdstuk 0): de beloftes onderin de hero als productfeiten met getal zodra die bekend zijn (stofgewicht, borduursel, editie), en de twee hoodies als kleine packshots in de hero met een sprong naar "Kies je fit".

### 4.8 Wat alle winkels gemeen hebben

- Foto van rand tot rand, naad van 0 tot 2 px, geen kaarten en geen afgeronde hoeken op beeld.
- Header doorzichtig over de hero, woordmerk klein.
- Naam en prijs onder de tegel in 9 tot 12 px, nooit in de foto.
- Knoppen hoekig of pilvormig, één stijl, alleen kleurwissel bij hover.
- Bij hover wisselt de foto (packshot naar model), zonder zoom.
- Vrijwel geen lopende tekst op de home.

## 5. De richting voor 7ENO

**In één zin:** de poster-opbouw van UNBORDERED (woord door model, kop door product, waaier, zin), in de kleuren en letters van Varsity, met de winkelgewoonten van Cole Buxton en Scuffers voor alles wat met kopen te maken heeft.

### Vertaaltabel

| UNBORDERED | 7ENO |
|---|---|
| Middengrijze grond in de hero | Dark Crimson `#6E1A1F` |
| Woordmerk toon-op-toon, wit binnen het figuur | Woordmerk 7ENO donker op crimson (zie 6.2 voor de tint), Cream `#F1E6D2` binnen de hoodie |
| Bijna zwarte grond | Obsidian `#141414` |
| Lichtgrijze kopletter | Ultra in Cream |
| Witte knop | Cream vlak, Obsidian tekst, Archivo 600 hoofdletters; op lichte grond Crimson vlak met Cream tekst |
| Zeven looks in de waaier | De acht kleurvarianten van de twee hoodies |
| Alinea's sfeertekst | Een specificatieblok met feiten, een sectienummer en een strook kleurvakjes (regel 9) |
| Kadericonen in de hoeken | Bliksem-7 en olijfkrans, klein, eenkleurig |
| Manifest in twee grijstinten | De bestaande merkzinnen in Cream met het middendeel in Sky `#9DB7D5`, op Maritime navy |
| Slot blijft donker | Slot gaat naar Maritime Off white `#F2F0EA` voor de koopsectie, de rustige basis |

### Regels

1. Twee lettergroottes: Ultra reusachtig (minimaal 12% van de schermhoogte) of Archivo klein (11 tot 14 px, hoofdletters voor labels). Geen kop daartussen op de home.
2. Marge 1,5% van de schermbreedte (22 px op 1440), op telefoon 16 px. Kleine elementen staan tegen die marge.
3. Model en product altijd vrijstaand op een vlakke kleur. Geen foto-achtergrond achter tekst.
4. Geen afgeronde hoeken op beeld. Knoppen, velden en kleurvakjes houden `--r-ui: 6px`.
5. Eén knop per scherm.
6. Het patroon alleen in de footer, toon-op-toon. Niet achter producten of tekst.
7. De rand en schaduw van het logo alleen op het logo zelf, in de header en de footer. Het grote woordmerk in de hero is plat.
8. Kleurverloop over de pagina: crimson (hero), off white (kopen), obsidian (statement en waaier), navy (mythe), off white (ledenband), crimson (footer). Obsidian is op het huisstijlbord maar 10%, dus het blijft bij één doorlopend donker blok.
9. Textuur zonder opvultekst. De referentie gebruikt blokjes sfeertekst als grijs vlak. 7ENO gebruikt daarvoor drie vaste elementen, en nooit uitgevulde tekst:
   - **Sectienummer** rechtsboven in elk scherm: "01/05" tot en met "05/05", Archivo 600, 11 px.
   - **Specificatieblok:** maximaal zes rijen sleutel en waarde, Archivo 600, 11 px hoofdletters, cijfers op vaste breedte, lijn van 1 px op 30% dekking tussen de rijen, maximaal 18% breed. Inhoud: Editie 02, Pasvorm 2, Kleuren 8, Maten S tot 2XL, Prijs `[PRIJS]`, Levering `[LEVERTIJD]`.
   - **Kleurstrook:** de acht kleuren als vakjes van 10 px met 4 px tussenruimte en een rand van 1 px in `#7C8590`.
   Geen verzonnen coördinaten, tijdstempels of serienummers.
10. Geen scroll-kaping: niets wordt vastgezet of vertraagd tijdens scrollen. Beweging staat uit bij `prefers-reduced-motion`.

## 6. Homepage, sectie voor sectie (studie, niet de gekozen richting; zie hoofdstuk 0)

**Volgorde op de pagina:** 6.1 header, 6.2 hero, 6.5 kies je fit, 6.3 statement, 6.4 waaier, 6.6 mythe, 6.7 ledenband, 6.8 footer. Kopen staat dus direct onder de hero, zoals bij Malelions en Cole Buxton. De nummering hieronder volgt nog de volgorde van de referentie.

### 6.1 Header

- Doorzichtig over de hero, tekst in Cream. Voorbij de hero een vaste balk in Crimson van 56 px met Cream tekst.
- Links op x 1,5%: het logo (woordmerk Varsity met rand en schaduw), 28 px hoog.
- Vanaf x 20%: Shop, OLYMPN Sport, Over 7ENO. Archivo 600, hoofdletters, 13 px, 32 px tussenruimte.
- Rechts tot x 98,5%: Account, Winkelwagen (0). Tekst, geen iconen.
- Geen aankondigingsbalk boven de hero. "Gratis verzending vanaf €75" staat in de hero (zie 6.2).
- Telefoon: logo links, rechts "Menu" en "Winkelwagen (0)" als tekst.

### 6.2 Scherm 1: hero

- **Grond:** Crimson `#6E1A1F`, vlak, 100% van de schermhoogte.
- **Woordmerk:** het platte woordmerk 7ENO met de bliksem-7 als SVG, niet als getypte tekst in Ultra (de 7 van Ultra is niet de bliksem-7). Van x 1,5% tot x 98,5%, bovenkant op y 34%. De letterhoogte is ongeveer 30% van de schermhoogte en nooit meer dan 32% (`min(volle breedte, 32svh)`); op heel brede schermen blijft het woord gecentreerd en vult het de breedte niet meer. De h1 is onzichtbare tekst "7ENO", de SVG krijgt `aria-hidden`.
- **Kleur van het woordmerk buiten het model:** het voorbeeld gebruikt `#571418` (contrast 1,2 op crimson, zoals de referentie toon-op-toon). De design director adviseert Obsidian `#141414` (contrast 1,6) omdat het woord anders op een matig scherm wegvalt. Keuze voor Joep, zie hoofdstuk 10.
- **Model (F01):** vrijstaand, gecentreerd, x 27% tot x 73%, loopt door onder de schermrand. De kin staat op of boven y 24%, zodat het woordmerk op de hoodie valt en niet op het gezicht. Draagt de Oversized hoodie in Obsidian: Cream letters op de donkere hoodie halen een contrast van 15.
- **Inversie:** een tweede laag van hetzelfde woordmerk in Cream, bovenop het model, gemaskeerd met een alfa van alleen de hoodie (niet van het hele figuur, zodat er nooit letters over huid of haar vallen). Alleen de E en de N vallen binnen de hoodie; de 7 en de O blijven buiten het model. Model, masker en beide woordlagen zitten in één container met dezelfde positie, zodat het masker op geen enkele schermbreedte verschuift. De modelfoto is het grootste beeld van de pagina: WebP of AVIF met alfa, `fetchPriority="high"`, en dezelfde URL voor het masker.
- **Olijfkrans:** niet in de hero. Het woordmerk is het beeld.
- **Knop:** "Shop de drop", Cream vlak, Obsidian tekst, x 43% tot x 57%, y 76% tot y 81%. Springt naar 6.5.
- **Onder de knop:** één regel, Archivo 12 px hoofdletters, Cream, gecentreerd: "Editie 02 · OLYMPN Sport".
- **Linksonder (x 1,5%, y 78% tot y 95%):** packshot van de Oversized hoodie (4:5, 10% breed) met eronder naam en prijs in Archivo 600, 11 px. Link naar 6.5.
- **Rechtsonder (x 88,5% tot x 98,5%):** hetzelfde voor de Relaxed hoodie. Zo staat het product met prijs al op het eerste scherm.
- **Rechtsboven onder de header:** sectienummer "01/05". **Linksboven onder de header:** het specificatieblok van regel 9.
- **Telefoon (390 breed):** woordmerk over de volle breedte op y 14% tot y 26%, model daaronder van rand tot rand tot de onderrand, knop over de volle breedte min de marge op y 84%. De miniaturen en de feiten vervallen; de feiten komen als één regel onder de knop.

### 6.3 Scherm 2: statement met product

- **Grond:** Obsidian, harde lijn met de hero.
- **Kop:** "Divine Authority." in Ultra, Cream, twee regels, gecentreerd. De lettergrootte volgt uit regel 2: "Authority." loopt van x 5% tot x 95% (ongeveer 12,4% van de schermbreedte als lettergrootte). Regelhoogte 0,9, letterafstand 0. De punt blijft staan.
- **Product (F04):** vrijstaande packshot van de Oversized hoodie in Mocha, gecentreerd, x 34% tot x 66%. Niet Dune: die ligt te dicht bij de Cream letters (contrast 1,6) en dan vervagen de randen. Regel 1 ("Divine") blijft helemaal vrij. De capuchon begint op de onderlijn van regel 1 en dekt in regel 2 hooguit twee letters af, nooit de eerste of de laatste. De hoodie hangt door tot in 6.4.
- **Linksboven:** bliksem-7 in Cream, 40 px. **Rechtsonder:** olijfkrans in Cream, 40 px.
- **Rechtsboven, rechts uitgelijnd:** "Betreed de Olympus", Archivo 12 px hoofdletters.
- **Linksonder (10% breed):** "Oversized fit. Valt ruim, met een lage schouder." Daaronder `[PRIJS]`.
- Geen knop. De hoodie zelf is een link naar de productpagina.
- **Telefoon:** kop in twee regels over de volle breedte, hoodie 90% breed eronder en half over de tweede regel.

### 6.4 Scherm 3: de waaier, acht kleuren

- **Grond:** Obsidian, zonder scheiding met 6.3.
- **Waaier:** één boog van acht staande kaarten (2:3), één per kleurvariant, x 6% tot x 94%. Elke kaart ongeveer 10,5% breed, de middelste twee 12% groter. De draaiing (`rotateY`) neemt toe met de afstand tot het midden, tot maximaal 18 graden. Eén boog en niet twee rijen, zodat geen van beide hoodies op de achterste rij belandt. Volgorde van links naar rechts: de vier Oversized-kleuren, dan de vier Relaxed-kleuren.
- **Foto's F05a tot en met F05h:** model vanaf de knie, op een vlak in Cream. De hoodie vult minstens de helft van de kaart, anders is de kleur een postzegel.
- **Onder elke kaart, altijd zichtbaar:** naam, kleur en prijs in Archivo 12 px. Niet pas bij hover: op een telefoon bestaat hover niet.
- **Gedrag:** elke kaart is een link naar die hoodie in die kleur. Bij hover komt de kaart 8 px omhoog, zonder schaduw. Met `prefers-reduced-motion` staat de boog vlak en beweegt er niets.
- **Kop linksonder (x 1,5%):** "Twee hoodies / Vier kleuren" in Ultra, Cream op 60% dekking, twee regels, tot x 30%.
- **Knop rechtsonder (x 79% tot x 98,5%):** "Kies je fit", Cream vlak. Daaronder één regel: "Oversized en relaxed, elk in vier kleuren."
- **Telefoon:** de waaier wordt een horizontaal schuivende rij met scroll-snap, zonder perspectief. Elke kaart 72% van de breedte, zodat de volgende voor 28% in beeld steekt (zoals Cole Buxton). Naam, kleur en prijs eronder. Kop erboven, knop eronder.

### 6.5 Scherm 4: kies je fit (hier wordt gekocht)

Dit is de overstap naar de rustige basis en volgt Bershka en Cole Buxton, niet de pin.

- **Grond:** Off white `#F2F0EA`, harde lijn met 6.4.
- **Opzet:** twee helften, elk 50% breed, van rand tot rand, naad van 1 px in `#D5D1C6`. Links Oversized, rechts Relaxed. Samen één scherm hoog.
- **Per helft:**
  - Foto (F06 en F07) bovenin op grond `#E5E2DA`, hoogte `calc(100svh - 300px)` zodat de koopregels ook op een laag scherm (1440 bij 800) in beeld blijven. Hoodie op het model van heup tot hoofd. Bij hover wisselt de foto naar de rug (F06b, F07b), maar alleen als de rug een borduursel of print heeft.
  - Onderin de foto, linksonder, de naam in Ultra, Navy `#1F3550`, 9% van de schermhoogte: "Oversized" en "Relaxed". De naam is een link naar de productpagina. Bij een donkere hoodie (Obsidian, Maritime, Olive) staat de naam in Cream.
  - Daaronder één regel: naam links, prijs rechts. Archivo 13 px hoofdletters. "Oversized hoodie" en `[PRIJS]`.
  - Vier kleurvakjes (24 px, radius 6 px) met de naam van de gekozen kleur ernaast. Kiezen wisselt de foto. Elk vakje heeft een rand van 1 px in `#7C8590` (Pistachio en Dune vallen anders weg op off white) en de gekozen kleur krijgt een ring, niet alleen een kleurverschil. Obsidian en Maritime zijn als vakje niet uit elkaar te houden, dus de kleurnaam staat er altijd bij.
  - Maten S, M, L, XL, 2XL als tekstknoppen op één rij (aanname, nog te controleren in Printful).
  - Eén knop over de volle breedte van de helft min de marge, Crimson vlak, Cream tekst. Er is geen maat vooraf gekozen: de knop zegt "Kies je maat" tot er een maat gekozen is en daarna "Voeg toe aan winkelwagen". Nooit een grijze uitgeschakelde knop. Toevoegen opent de winkelwagen.
  - Tekstlink "Maattabel" rechts onder de knop.
- Een kleur die nog niet te koop is: knop wordt "Binnenkort beschikbaar" met het e-mailveld van de wachtlijst.
- **Telefoon:** de helften onder elkaar, elk een eigen scherm.

Dit vervangt de zwarte band met twee hoodies én het aparte blok "Kies je fit" van nu. De hoodies staan nog maar één keer koopbaar op de pagina.

### 6.6 Scherm 5: de mythe

- **Grond:** Maritime navy `#1F3550`. Cream haalt hier een contrast van 11, Sky ongeveer 5,9. Zo komt de core lijn op de home terug en blijft Obsidian beperkt.
- **Inforij (y 6%):** links twee vierkante miniaturen (F08 borduursel van de bliksem-7, F09 olijftak) met het label "De mythe achter 7ENO". Op x 59%: "Abra Entertainment / Eindhoven". Rechts de bliksem-7, 40 px.
- **Manifest:** de drie bestaande zinnen als één blok in Archivo 400, kleine letters, 44 px, rechts uitgelijnd op x 57%, links rafelig:
  - Cream: "De 7 is een Z: je zegt Zeno. Alles aan het merk komt van de Olympus, van het beeldmerk tot het patroon."
  - Sky: "Zeus, oppergod van de Olympus, regeerde met de bliksemschicht. In ons beeldmerk slaat die bliksem dwars door de 7."
  - Cream: "In het oude Olympia wonnen atleten geen goud, maar een krans van olijftakken. Die krans loopt door ons patroon."
- **Miniatuur** rechts van de eerste regels op x 59%, 5,5% breed: de olijfkrans uit de huisstijl in Cream.
- **Knop:** geen. Tekstlink "Het verhaal" op x 43%, naar Over 7ENO.
- **Onderrij:** vier liggende miniaturen (F02, F03, F08, F09), links, midden twee, rechts.
- **Telefoon:** tekst 26 px, links uitgelijnd, miniaturen in een rij van twee.

### 6.7 Ledenband 7ONE

- **Grond:** Off white. Hoogte naar inhoud, niet een heel scherm.
- Links op x 1,5% "7ONE" in Ultra, Crimson, 12% van de schermhoogte. Rechts op x 60% tot x 98,5% het e-mailveld met één knop "Meld je aan".
- Eén regel feit onder het veld zodra de ledenvoordelen bekend zijn. Tot dan leeg.

### 6.8 Footer

- **Grond:** Crimson met het patroon toon-op-toon.
- Het logo (met rand en schaduw) links, 64 px hoog. Vier kolommen links in Archivo 13 px, Cream: Shop, Hulp, 7ENO, Volg.
- Onderregel: "© 2026 7ENO · Abra Entertainment" links, "Voorwaarden & privacy" rechts.

## 7. Overige pagina's

### 7.1 Productpagina (naar Cole Buxton)

- **Links, 58% breed, van rand tot rand:** foto's in een raster van twee kolommen met een naad van 1 px, grond `#E5E2DA`. Volgorde: packshot voor, model voor, model rug, detail van het borduursel, packshot rug, model in de ruimte. Verhouding 4:5.
- **Rechts, 42%:** koopkolom van maximaal 360 px breed, gecentreerd in die 42%, begint op y 14% en loopt mee (`position: sticky`).
  - Label "Editie 02 · OLYMPN Sport" (12 px).
  - Naam in Ultra, Navy, 40 px.
  - Prijs in Archivo 600, 18 px.
  - Kleurvakjes met kleurnaam.
  - Maten op één rij, tekstlink "Maattabel" rechts erboven.
  - Knop over de volle kolombreedte, Crimson.
  - Drie regels feiten: op bestelling gemaakt, `[LEVERTIJD]`, gratis verzending vanaf €75.
  - Uitklappers: Pasvorm, Materiaal en was, Verzending en retour.
- **Onder de foto's:** de andere hoodie als één brede tegel van rand tot rand ("Ook in deze drop").
- **Telefoon:** foto's als horizontaal schuivende rij van rand tot rand, daaronder de koopkolom, knop blijft onderin beeld staan.

### 7.2 Over 7ENO

- Hero: Obsidian, "Over 7ENO" in Ultra over de volle breedte, olijfkrans (cream) er half achter.
- Daarna de drie mythe-onderdelen elk als 50/50 (beeld links of rechts afwisselend, tekst klein in de andere helft, onderaan uitgelijnd).

### 7.3 Tekstpagina's (FAQ, contact, retourneren, maattabel, voorwaarden, privacy)

- Off white. Titel in Ultra, Navy, links op x 1,5%, letterhoogte 12% van de schermhoogte.
- Inhoud in één kolom van maximaal 68 tekens op x 30%. Vragen in Archivo 600, antwoorden in 400.

### 7.4 Winkelwagen en account

- Zijpaneel van rechts, 420 px, Off white, hoekig. Titel in Ultra 28 px. Eén knop onderin over de volle breedte, Crimson.

## 8. Fotobriefing en Higgsfield-prompts

Alle foto's: geen tekst of logo's in beeld behalve het borduursel op de hoodie, geen andere merken. Vrijstaande beelden op een effen achtergrond zodat ze goed uit te snijden zijn.

| Code | Plek | Formaat | Omschrijving |
|---|---|---|---|
| F01 | Hero, model | Staand 3:4, vrijstaand, minimaal 2400 px hoog | Model van heup tot kruin, gewicht op één been, hoofd iets gebogen, Oversized hoodie Obsidian, capuchon af. Gefotografeerd op crimson, zodat de uitsnede geen grijze rand krijgt |
| F02 | Hero linksonder, mythe onderrij | Liggend 2:1 | Twee opgevouwen hoodies op elkaar, van bovenaf |
| F03 | Hero rechtsonder | Vierkant | Gezicht van dichtbij in capuchon, van onderaf |
| F04 | Statement, product | Staand 3:4, vrijstaand | Oversized hoodie Mocha, packshot, geen model. Printful-mockup (bestaat al: `public/drops/olympn-sport/mocha.webp`) |
| F05a t/m h | Waaier | Staand 2:3 | Model vanaf de knie, per kleurvariant één, cream studiovlak |
| F06, F06b | Kies je fit, Oversized | Staand 4:5 | Model heup tot hoofd, voor en rug |
| F07, F07b | Kies je fit, Relaxed | Staand 4:5 | Model heup tot hoofd, voor en rug |
| F08 | Mythe, bliksem | Vierkant | Het borduursel van de bliksem-7 van heel dichtbij. Echte foto van een sample |
| F09 | Mythe, olijf | Vierkant | Olijftak van dichtbij. Liefst een echte foto |

Regels voor de beelden:

- **Kleur moet kloppen.** Overal waar de kleur van de hoodie ertoe doet (F02, F04, F05, F06, F07) gaat een echt sample of een Printful-mockup vóór een gegenereerd beeld. Een generator raakt Pistachio `#9CAF92` niet precies, en een verkeerde kleur betekent retouren. De acht Printful-mockups staan al in `public/drops/olympn-sport/`.
- **Higgsfield is voor model en sfeer** (F01, F03, F05). Controleer elk beeld tegen het echte product.
- **Eén vaste cast.** Gebruik in Higgsfield één man en één vrouw als vast personage voor F01, F03, F05, F06 en F07. Dan leest het als één shoot en niet als twaalf vreemden.
- **Geen gegenereerde bliksem of bergtop.** Dat zijn de beelden die het snelst als gegenereerd herkend worden. De mythe krijgt het borduursel, een olijftak en de olijfkrans uit de huisstijl.
- **In elke modelprompt:** asymmetrische houding, natuurlijke plooien, echte huid. Geen woorden als perfect, beautiful of clean.

### Prompts (Engels, voor Higgsfield)

**F01**
`Editorial studio photograph, shot on 85mm at f/8, medium-format digital look, no retouching. A 22-year-old man, weight on one leg, shoulders slightly turned, chin at the upper quarter of the frame, head tilted down, wearing a heavyweight matte cotton fleece oversized black hoodie, dropped shoulders, ribbed cuffs and hem, natural creases, slight lint visible, hood down, arms hanging so the torso reads as one broad dark shape. Seamless deep burgundy background (#6E1A1F), hard key light from camera left with a warm red bounce from the right, visible skin pores, flyaway hair. No text, no logos, no symmetry. Vertical 3:4.`

**F02**
`Top-down product photograph of two neatly folded heavyweight hoodies stacked, one black and one sand beige, on a flat cream surface, soft even daylight, visible cotton fleece texture, no text, no logos. Horizontal 2:1.`

**F03**
`Close-up portrait from a low angle, young man wearing a black hood up, face partly in shadow, looking down past the camera, hard side light, plain cream background, no text, no logos. Square 1:1.`

**F04**
Geen prompt: Printful-mockup.

**F05 (herhaal per kleur; vervang de kleur en de pasvorm)**
`Editorial studio photograph, knee-up, the same recurring model, weight on one leg, asymmetric pose, one hand in the hoodie pocket, natural fabric wrinkles, real skin texture, wearing a [oversized / relaxed] heavyweight hoodie in [burgundy red / pistachio green / mocha brown / black / sand beige / dark olive / deep navy], wide dark trousers. Flat cream seamless studio background, hard key light from camera left, the hoodie fills at least half of the frame, no text, no logos. Vertical 2:3.`

**F06 en F07 (voor)**
`Studio fashion photograph, model from hip to top of head, facing camera, wearing a [oversized / relaxed] heavyweight hoodie in [kleur], hood down, arms relaxed. Flat warm light-grey seamless background, soft even light, no text, no logos. Vertical 4:5.`

**F06b en F07b (rug)**
`Studio fashion photograph, model from hip to top of head, seen from behind, wearing a [oversized / relaxed] heavyweight hoodie in [kleur], hood down. Flat warm light-grey seamless background, soft even light, no text, no logos. Vertical 4:5.`

**F08**
Geen prompt: echte foto van het borduursel.

**F09 (alleen als er geen echte foto komt)**
`Macro photograph of an olive branch with leaves and a few olives against a flat cream background, hard directional sunlight, crisp shadows, slightly imperfect leaves, no text. Square 1:1.`

## 9. Open punten

- `[PRIJS]`, `[PASVORM]`, `[LEVERTIJD]` (de levertijd spreekt zichzelf op de huidige site op zes plekken tegen).
- Maten S tot en met 2XL: aanname, controleren in Printful.
- Ledenvoordelen en definitieve naam van 7ONE.
- De inversie in de hero vraagt een modelfoto met schone alfa en een los masker van alleen de hoodie. Tot F01 er is, gebruikt het voorbeeld `public/brand/model-dune.webp` met het masker van het hele figuur.
- Het platte woordmerk met de bliksem-7 bestaat alleen als PNG (`docs/brand/huisstijl-v2027/eenkleur`). Voor de hero is een SVG nodig.

## 10. Review door de design director (6 december 2026)

Oordeel: sterkste sectie is "Kies je fit" (twee producten naast elkaar, direct koopbaar, de logica van Bershka). Zwakste sectie was de waaier in twee rijen met hover-schaduw; die is omgebouwd tot één boog.

Verwerkt in dit document:

- Kopen direct onder de hero, en beide hoodies met prijs als miniatuur in de hero.
- Woordmerk in de hero als SVG met de bliksem-7, masker van alleen de hoodie, maximale letterhoogte.
- "Divine Authority.": regel 1 vrij, hooguit twee letters afgedekt, Mocha in plaats van Dune.
- Waaier: één boog, model vanaf de knie, naam en prijs altijd zichtbaar, geen schaduw.
- Mythe op Maritime navy in plaats van Obsidian.
- Regel 9: sectienummer, specificatieblok en kleurstrook als vervanging van de sfeertekst.
- Foto's: kleurechte beelden uit Printful of van samples, vaste cast, geen gegenereerde bliksem of bergtop.

Vragen aan Joep:

1. Woordmerk in de hero buiten het model: `#571418` (subtiel, zoals de pin) of Obsidian (leesbaarder)?
2. Zijn er fysieke samples van alle acht kleuren om te fotograferen, in elk geval voor het borduursel?
3. Blijft de home de pagina van Editie 02 in Varsity, of valt die tussen drops terug op Maritime?
4. Staat er iets op de rug van de hoodies? Zo niet, dan vervalt de rugfoto bij hover.
5. Cast: één man en één vrouw, of alleen een man?
