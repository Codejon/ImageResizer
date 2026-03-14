# ImageResizer

ImageResizer ar en fristaende Windows-applikation for att skala bilder upp eller ned for olika webbformat. Projektet ar uppsatt med Electron for desktop-granssnitt och `sharp` for snabb och korrekt bildbearbetning.

## Mal

- Ladda in en lokal bildfil
- Lasa in bilder via drag-and-drop direkt i forhandsvisningen
- Ange ny bredd och/eller hojd i pixlar
- Exportera till flera webbvanliga format
- Skapa kvadratiska ikoner i flera storlekar, med standard 512x512
- Exportera ikoner som PNG, ICO, WebP, JPG eller AVIF
- Exportera ikonpaket i flera storlekar i ett steg
- Erbjuda presets for vanliga kanalformat som hero, social och thumbnails
- Kunna paketeras som fristaende Windows-app

## Teknikval

- Electron: desktopskal for Windows
- Sharp: bildskalning och export
- png-to-ico: bygger multi-size `.ico` fran PNG-bufferar
- Enkel HTML/CSS/JavaScript i renderer for snabb start och lag komplexitet
- Electron Builder: paketering till Windows-installation

## Kommandon

```bash
npm install
npm start
npm run build
```

## Projektstruktur

```text
src/
  main.js
  preload.js
  renderer/
    index.html
    renderer.js
    styles.css
```

## GitHub

Projektet ar publicerat pa GitHub:

- Repo: `https://github.com/Codejon/ImageResizer`
- Branch: `main`

## Anvandning

- Klicka pa `Välj bild` for att oppna en fil manuellt.
- Eller dra och slapp en bild direkt i forhandsvisningsytan.
- Anvand resize-, ikon- eller ikonpaket-sektionen beroende pa exporttyp.
