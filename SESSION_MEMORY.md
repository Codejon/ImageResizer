# Session Memory

Detta dokument samlar beslut och arbetskontext mellan sessioner.

## Produkt

- Produktnamn: `ImageResizer`
- Typ: Fristaende desktop-app for Windows
- Primart syfte: Skala bilder upp eller ned for publicering pa olika webbsidor och kanaler

## Arkitektur

- UI: Electron-renderer med vanlig HTML/CSS/JavaScript
- Desktopskal: Electron main process
- Bildmotor: `sharp`
- Distribution: `electron-builder`

## Beslut

- Ingen webbapp. Applikationen ska vara lokal och korbar pa Windows.
- Starta enkelt utan frontend-ramverk for att minska setup- och underhallsyta.
- Fokus i forsta versionen ar en-bildsflode: valj bild -> ange storlek -> exportera.
- Ikonexport ar ett separat flode i samma vy med standardstorlek 512x512 px.
- Ikonexport stodjer aven `.ico` for Windows-appikoner.
- Ikonpaket kan exporteras i flera storlekar till vald mapp och inkludera en samlad `.ico`.
- Bild kan laddas via filval eller drag-and-drop i preview-ytan.
- GitHub-remote ar `https://github.com/Codejon/ImageResizer`.

## Arbetsregler

- Dokumentera viktiga beslut i `PROJECT_LOG.md`.
- Halla `TODO.md` uppdaterad nar nytt arbete identifieras eller slutfors.
- Uppdatera denna fil om teknikval eller produktomfang andras.
