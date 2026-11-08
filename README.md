# Wandel Log

Een lokale wandelregistratie-app met aparte overzichten voor reguliere wandelingen en speedwalks. De app gebruikt gewone HTML, CSS en JavaScript-modules; er is geen buildstap of framework nodig.

## Bestandsindeling

- `index.html` bevat de pagina en de invoer- en overzichtsstructuur.
- `styles.css` bevat kleuren, breedtes, sticky tabelkolommen, scrollgedrag en responsive regels.
- `app.js` start de app nadat de pagina is geladen.
- `js/WalkLogEntry.js` beschrijft één wandeling en normaliseert duur en cadans.
- `js/WalkLogStore.js` bevat de standaarddataset, lokale opslag, sortering en CRUD-bewerkingen.
- `js/WalkLogForm.js` beheert invoer, validatie, bewerken, resetten en automatische snelheidsberekening.
- `js/WalkLogOverview.js` rendert de tabellen, paginering en bewerk-/verwijderacties.
- `js/TabController.js` beheert de Regulier/Speed-tabs.
- `js/WalkLogApp.js` verbindt de onderdelen.

## Waar pas ik iets aan?

- Standaard wandelrecords: `seedDefaultData()` in `js/WalkLogStore.js`.
- Velden of validatie in het invoerformulier: `js/WalkLogForm.js` en de bijbehorende markup in `index.html`.
- Tabelkolommen, datumnotatie of paginering: `js/WalkLogOverview.js`.
- Uiterlijk en vaste kolombreedtes: `styles.css`.
- De recordeigenschappen en automatische normalisatie: `js/WalkLogEntry.js`.

De store gebruikt browseropslag onder de sleutel `walklog-store-v1`. Als die actuele gegevens bevat, worden die geladen; de standaarddataset is bedoeld voor een nieuwe installatie. Aanpassingen aan de standaarddataset overschrijven bestaande logs dus niet.

## Lokaal starten

Open de projectmap in een terminal en start een statische server, bijvoorbeeld:

```powershell
python -m http.server 8000
```

Open daarna `http://localhost:8000`. ES-modules vereisen dat de app via HTTP wordt geopend en werken niet betrouwbaar via `file://`.

Als `python` niet op PATH staat op Windows, gebruik dan het volledige pad naar je Python-installatie, bijvoorbeeld:

```powershell
& "$env:LOCALAPPDATA\Programs\Python\Python314\python.exe" -m http.server 8000
```
