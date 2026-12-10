# "Kies je fit" als draaitafel-carousel, met GSAP

Besluit Joep, 8 december 2026. Branch `feat/fit-carousel`, afgetakt van `huisstijl/v2027`.

## Waarom

De twee kaarten in "Kies je fit" tonen een leeg vak, omdat de modelfoto's nog niet bestaan. Joep wil een carousel waarin het kledingstuk zelf de show is, in 3D, "simpel en effectief", passend bij een shop met maar een paar stukken. Daarnaast moet GSAP de homepage afwerken. Het moet iets eigens van 7ENO zijn, geen kopie van de referenties.

Referenties (Pinterest, allebei video): ORZR (kleding aan een rek, scroll schuift het volgende stuk naar voren) en Entire Studios (één jas groot in het midden, andere varianten wazig aan de zijkant, prijs en één knop).

## Doelen

- "Kies je fit" toont twee nieuwe producten: de **Fallen Angels tee** en de **sporttas**, elk als draaibaar product uit de Blender-renders.
- Drie eigen momenten: de bliksemwissel, de tee die op scroll naar de rugprint draait, en de productnaam groot achter het product.
- GSAP op de rest van de homepage: intro van de hero en de scroll-onthullingen.

## Niet doen

- Geen live 3D in de browser (geen three.js, geen GLB of USDZ op de site).
- De hoodies komen niet in de carousel. Ze blijven bereikbaar via Shop en `/collections/olympn-sport`.
- Geen productpagina, prijs of koopknop voor de tee en de tas: ze staan nog niet in de shop.
- De betonnen ruimte (idee Joep, 8 december) wordt nu niet gebouwd. De carousel mag er wel niet tegenin werken: de ondergrond van de sectie blijft één token, het podium is een los vlak.

## Wat mislukt zou zijn

- De pagina wordt merkbaar trager of verspringt bij het laden.
- De carousel werkt niet zonder muis, of beweegt bij `prefers-reduced-motion: reduce`.
- Zonder JavaScript of bij een mislukte lading staat er niets: er moet altijd een stilstaand product met naam en knop staan.

## Aanpakken

| | Wat | Afweging |
|---|---|---|
| **A, gekozen** | Draaitafel als carousel: één product groot, slepen draait het via 36 draaibeelden | Past bij twee producten, gebruikt wat er ligt, ziet er precies uit als de renders |
| B | Rek zoals ORZR | Met twee producten hangt er een leeg rek |
| C | Live 3D | 13 MB per model, trager, andere uitstraling dan de renders |

## Ontwerp

**Beelden.** Bron: `C:\Users\joepa\Documents\Persoonlijk\7eno-blender\producten-3d\{tee,tas}\spin\000.webp` tot en met `350.webp` (36 beelden per product, elke 10 graden, 1200 x 1500, vaste achtergrond `#F2F0EA`, `000` is de voorkant). Ze komen in `public/products/fallen-angels-tee/spin/` en `public/products/sporttas/spin/`. De tas heeft een schaduw in het beeld gebakken.

**Opbouw.** De sectie houdt `id="shop"`, de navy grond en de kop "Kies je fit". Daarin een cream podium (`#F2F0EA`, gelijk aan de renders, zodat de rand van het beeld niet zichtbaar is) met de harde zwarte schaduw van de huisstijl. Op het podium het product, erachter de naam groot in Ultra. Onder het podium: naam, "Binnenkort beschikbaar", één knop naar de wachtlijst onderaan de homepage, een teller (01 / 02) en vorige/volgende.

**Draaien.** Slepen (muis en touch) draait het product, met uitloop. Pijltjes links en rechts draaien per stap als het podium focus heeft. Verticaal scrollen op een telefoon blijft werken.

**Bliksemwissel.** Vorige/volgende: het product draait een halve slag weg, de bliksem-7 uit het beeldmerk slaat als flits door het podium, in de flits wisselt het product, het nieuwe draait naar voren. Naam en teller wisselen mee.

**Scroll.** Bij het binnenscrollen draait de tee van voor naar achter en eindigt met de rugprint naar de kijker. Zodra de bezoeker zelf sleept of wisselt, laat de scroll het product met rust.

**Rest van de homepage.** Hero: woordmerk en model komen bij het laden in één korte beweging binnen, zonder de LCP te vertragen (het beeld is er direct, alleen de beweging is extra). De `.reveal`-onthullingen gaan van CSS scroll-tijdlijnen naar GSAP ScrollTrigger, zodat ze in elke browser werken.

**Toegankelijkheid en terugval.** Alles in `gsap.matchMedia()` achter `prefers-reduced-motion: no-preference`. Bij reduce: geen beweging, wisselen is direct, de tee staat op de rugprint of de voorkant stil. Zonder JS: het eerste beeld van elk product, naam en knop. Knoppen zijn echte `<button>`s met een naam, de wissel wordt aangekondigd via een live-regio.

**Prestaties.** GSAP alleen in clientcomponenten. Het eerste beeld van het actieve product laadt gewoon, de overige 35 pas wanneer de sectie in de buurt komt, de tas pas bij de eerste wissel of in rusttijd.

## Aan de bouwer

- Bestandsindeling, namen en de precieze timing van de animaties.
- De vorm van de bliksemflits (uit de bestaande merkbestanden in `public/brand` of `lib/brand`).
- De bestaande tests in `app/page.test.tsx` die de twee hoodiekaarten beschrijven, gaan mee naar de nieuwe opzet.
- `DESIGN.md` hoofdstuk 0 krijgt een punt 10 dat punt 4 vervangt, en de regel "geen bibliotheek" vervalt daar.

## Aanvulling 10 december 2026: engelen en gespiegelde driedeling

Besluit Joep, 10 december 2026, branch `feat/fit-carousel-engelen`. Naar een referentievideo (een donker beeld achter de tekst dat bij een wissel in één doorlopende beweging naar zijn nieuwe plek glijdt en draait, terwijl de tekstregels één voor één wegschuiven en de nieuwe gestaffeld binnenkomen). Overgenomen is de bewegingskwaliteit, niet het uiterlijk.

- **Engelen achter de producten.** De vallende engel bij de Tee, de aartsengel bij de Sporttas, als still (`public/products/engelen/`, verkleind tot 1400 en 1600 px breed, ongeveer 130 kB elk). Geen live 3D. Decoratie: `alt=""`, `aria-hidden`, geen klikken.
- **Gespiegelde driedeling.** Laptop: Tee engel, product, maat en winkelwagen; Sporttas precies andersom. Telefoon: de engel boven en achter het podium, links of rechts; pijlen, naam en knop eronder.
- **Het blok beweegt als geheel.** De engel glijdt achter het podium naar de andere kant en gaat daar over in de andere engel, de regels van het koopblok gaan en komen gestaffeld (uitgewerkt in "Ronde twee" hieronder). Alleen transform en opacity, binnen `gsap.matchMedia()` achter `prefers-reduced-motion: no-preference`. Een klik tijdens een wissel wacht tot de wissel staat.
- **Kopen.** Dit vervangt "geen prijs of koopknop" uit Niet doen, maar alleen met echte data: krijgt een product `buy` (provider, product-id, varianten), dan toont het koopblok prijs, maatkeuze en "In winkelwagen" met de bestaande winkelwagen. Zonder `buy` blijft het "Binnenkort beschikbaar" met de wachtlijstknop. Op 10 december staan beide producten niet in de Printful-winkel, dus geeft de homepage geen `buy` mee.

### Ronde twee, 10 december (na twee reviews)

- De kop "Kies je fit" en het label horen nu bij het blok en bewegen mee met de wissel.
- Het crimson flitsvlak met de bliksem-7 is weg (afwijking van het besluit van 8 december): het dekte het product af. Het product draait nu een halve slag door en wisselt op zijn smalle kant; het is de hele wissel zichtbaar.
- De engelen zijn zo hoog als de sectie (de brede aartsengel 88%), gaan op volle dekking door de rand van de sectie weg en komen van de andere rand binnen. Geen overvloeier meer.
- De grote productnaam achter het podium is weggehaald.
- Eén ease voor alles (`power3.inOut`), wissel ongeveer 2 s.
- Kolommen vanaf 700 px; op een telefoon staat de engel groot en gedimd achter het hele podium.

## Keuzes van Claude, niet van Joep

- GSAP als nieuwe dependency (`gsap`, `@gsap/react`); Joep vroeg om GSAP, de pakketkeuze is van mij.
- De knop gaat naar de bestaande wachtlijst onderaan de homepage (door Joep goedgekeurd als voorstel).
- Productnamen op de site: "Fallen Angels Tee" en "Sporttas". Aanpassen als Joep andere namen wil.
- 10 december: de pijlen staan voortaan onder het podium in plaats van naast het podium; op een telefoon glijdt de engel minstens een derde van de breedte, omdat de twee kanten daar dicht bij elkaar liggen.

### Ronde drie, 10 december (na de tweede beeldmeting)

- **Geen leeg moment meer.** In ronde twee stonden kop en regels van 0,5 tot 0,93 s bijna onzichtbaar terwijl beide engels aan de rand stonden (zichtbaar engeldeel minimaal 0,19 op 1440): de nieuwe engel startte pas op 0,3 s met een inOut-ease. Nu vertrekt de nieuwe engel op 0,15 s met een ease-out, de oude versnelt naar buiten, het product draait in 1,2 s met de wissel op 0,6 s, en de nieuwe kop (0,45 s) en regels (0,6 s) komen binnen terwijl de oude nog weggaan. Partituur in `SWAP`, eases in `SWAP_EASE`.
- **De kop schuift 160 px mee** in plaats van 60 px, zodat het als meebewegen leest en niet als vervagen.
- **Engelen niet meer gedimd.** `brightness()` is weg; de leesbaarheid van kop en label komt van een navy gloed achter de kop (radiaal verloop in de sectiekleur, plus navy schaduw op de letters).
- **Telefoon:** het podium schuift naar een kant en de engel staat in de vrije strook. Sinds de middag van 10 december zijn beide engelen bustes (rechtop, kijkend naar het product), zonder aparte uitsnede voor de telefoon. Sectie op 390 x 844 kleiner dan één scherm.
- **768:** de engel is daar hoogstens 66vw, zodat de vallende engel niet boven en onder wordt afgesneden.

## Aanvulling 10 december 2026, middag: C1 De zaal

Besluit Joep, 10 december 2026: van de drie carrouselvarianten van voorstel C is "C1 De zaal" gekozen. Het prototype (1440 x 900) is in de bestaande component nagebouwd; dit is wat nu geldt.

- **Opbouw.** Geen zichtbare kop meer en geen balk erboven. De grote productnaam in Ultra is de titel, gesplitst om de buste: FALLEN / SPORT in sky achter het hoofd, ANGELS / TAS in cream voor de borst, met de harde obsidiaan schaduw. De buste is groot, koel getint met een CSS-filter op de bestaande stills, met dezelfde schaduw. De cream kaart (4:5) met het draaiende product staat aan de kant waar de buste naar kijkt; een dunne sky lijn loopt van de buste naar de kaart en draagt naam, "Binnenkort beschikbaar", bij de Tee "Naar Gustave Doré, *Paradise Lost*" en de knop "Bekijk product". Een smalle verticale balk met vorige, teller en volgende staat op de buitenste bovenhoek van de kaart. De Sporttas is het exacte spiegelbeeld.
- **De knop.** "Bekijk product" vervangt "Op de wachtlijst". Voor de Tee en de Sporttas bestaat nog geen productpagina (`/shop/[slug]` haalt zijn producten uit de Printful-winkel, en daar staan ze op 10 december niet in), dus de knop gaat voorlopig naar `#wachtlijst`. Zodra een product een pagina heeft, kan de link daarheen.
- **De wissel.** Eén tijdlijn van ongeveer 1,25 s (`HANDOVER` in `motion.ts`): de kaart zwelt tot een cream zaal over de hele sectie, de namen worden navy en de nieuwe duwt de oude eruit, achter de volle zaal wisselen product en buste, de zaal sluit zich aan de gespiegelde kant om het andere product terwijl het verder draait, dan komen de blik en het infoblok terug. Alleen transform, opacity en clip-path, alles gemeten uit de opmaak, dus het werkt op elke breedte. Klikken tijdens de wissel worden opgeteld en lopen daarna; met `prefers-reduced-motion: reduce` wisselt alles direct.
- **Andere schermen.** Het prototype dekte alleen 1440 x 900. Liggend (vanaf 900 px en breder dan 6:5) schaalt die compositie mee met de sectie en hangt aan de randen; op een telefoon en staande tablet staat een eigen kader van 390 x 640: naam, buste en kaart boven, het infoblok eronder, en de balk liggend naast de knop, onder de duim. Ook daar speelt de zaal.
- **Weggehaald.** De zichtbare kop "Kies je fit" met het label "Nieuw · binnenkort" (de sectie heet voor schermlezers nog zo, via een verborgen `h2`), de `head`-prop en het meeschuiven van de kop, de oude engelpositionering (kolommen, uitglijden door de rand), de eases `SWAP_EASE` en de partituur `SWAP`, en de naam in Ultra in het koopblok (die is nu Archivo, op de blik).
