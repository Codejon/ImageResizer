const { app, BrowserWindow, dialog, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs/promises');
const sharp = require('sharp');
const pngToIco = require('png-to-ico');

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 860,
    minWidth: 980,
    minHeight: 720,
    backgroundColor: '#ebe6dc',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));
}

app.whenReady().then(() => {
  ipcMain.handle('dialog:openImage', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openFile'],
      filters: [
        { name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif', 'tiff', 'avif'] }
      ]
    });

    if (result.canceled || result.filePaths.length === 0) {
      return null;
    }

    const filePath = result.filePaths[0];
    const image = sharp(filePath);
    const metadata = await image.metadata();
    const stats = await fs.stat(filePath);

    return {
      filePath,
      fileName: path.basename(filePath),
      width: metadata.width,
      height: metadata.height,
      format: metadata.format,
      sizeBytes: stats.size
    };
  });

  ipcMain.handle('dialog:saveImage', async (_event, payload) => {
    const {
      sourcePath,
      targetWidth,
      targetHeight,
      fit,
      outputFormat,
      suffix,
      background
    } = payload;

    const parsedPath = path.parse(sourcePath);
    const defaultFileName = `${parsedPath.name}${suffix}.${outputFormat}`;

    const result = await dialog.showSaveDialog({
      defaultPath: path.join(parsedPath.dir, defaultFileName),
      filters: [
        { name: outputFormat.toUpperCase(), extensions: [outputFormat] }
      ]
    });

    if (result.canceled || !result.filePath) {
      return null;
    }

    const transformer = sharp(sourcePath).resize({
      width: Number(targetWidth) || null,
      height: Number(targetHeight) || null,
      fit: fit || 'inside',
      withoutEnlargement: false,
      background: background || { r: 255, g: 255, b: 255, alpha: 0 }
    });

    if (outputFormat === 'jpg') {
      await transformer.jpeg({ quality: 90 }).toFile(result.filePath);
    } else if (outputFormat === 'png') {
      await transformer.png().toFile(result.filePath);
    } else if (outputFormat === 'webp') {
      await transformer.webp({ quality: 90 }).toFile(result.filePath);
    } else if (outputFormat === 'avif') {
      await transformer.avif({ quality: 70 }).toFile(result.filePath);
    } else {
      await transformer.toFile(result.filePath);
    }

    const metadata = await sharp(result.filePath).metadata();

    return {
      filePath: result.filePath,
      width: metadata.width,
      height: metadata.height,
      format: metadata.format
    };
  });

  ipcMain.handle('dialog:saveIcon', async (_event, payload) => {
    const {
      sourcePath,
      iconSize,
      outputFormat,
      suffix
    } = payload;

    const parsedPath = path.parse(sourcePath);
    const defaultFileName = `${parsedPath.name}${suffix}.${outputFormat}`;

    const result = await dialog.showSaveDialog({
      defaultPath: path.join(parsedPath.dir, defaultFileName),
      filters: [
        { name: outputFormat.toUpperCase(), extensions: [outputFormat] }
      ]
    });

    if (result.canceled || !result.filePath) {
      return null;
    }

    const size = Number(iconSize) || 512;
    const transformer = sharp(sourcePath).resize({
      width: size,
      height: size,
      fit: 'contain',
      background: { r: 255, g: 255, b: 255, alpha: 0 },
      withoutEnlargement: false
    });

    if (outputFormat === 'ico') {
      const pngBuffer = await transformer.png().toBuffer();
      const icoBuffer = await pngToIco(pngBuffer);
      await fs.writeFile(result.filePath, icoBuffer);
    } else if (outputFormat === 'jpg') {
      await transformer.flatten({ background: '#ffffff' }).jpeg({ quality: 92 }).toFile(result.filePath);
    } else if (outputFormat === 'png') {
      await transformer.png().toFile(result.filePath);
    } else if (outputFormat === 'webp') {
      await transformer.webp({ quality: 92 }).toFile(result.filePath);
    } else if (outputFormat === 'avif') {
      await transformer.avif({ quality: 75 }).toFile(result.filePath);
    } else {
      await transformer.toFile(result.filePath);
    }

    const metadata = await sharp(result.filePath).metadata();

    return {
      filePath: result.filePath,
      width: metadata.width || size,
      height: metadata.height || size,
      format: outputFormat === 'ico' ? 'ico' : metadata.format
    };
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

