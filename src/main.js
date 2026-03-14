const { app, BrowserWindow, dialog, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs/promises');
const sharp = require('sharp');
const pngToIco = require('png-to-ico');

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 920,
    minWidth: 980,
    minHeight: 760,
    backgroundColor: '#ebe6dc',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));
}

async function buildImageInfo(filePath) {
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
}

function createResizeTransformer(sourcePath, width, height, fit = 'contain') {
  return sharp(sourcePath).resize({
    width,
    height,
    fit,
    background: { r: 255, g: 255, b: 255, alpha: 0 },
    withoutEnlargement: false
  });
}

async function writeImageFile(transformer, outputPath, outputFormat, quality = 90) {
  if (outputFormat === 'jpg') {
    await transformer.flatten({ background: '#ffffff' }).jpeg({ quality }).toFile(outputPath);
  } else if (outputFormat === 'png') {
    await transformer.png().toFile(outputPath);
  } else if (outputFormat === 'webp') {
    await transformer.webp({ quality }).toFile(outputPath);
  } else if (outputFormat === 'avif') {
    await transformer.avif({ quality: Math.max(quality - 15, 45) }).toFile(outputPath);
  } else {
    await transformer.toFile(outputPath);
  }
}

function parseIconSizes(rawSizes) {
  const sizes = String(rawSizes || '')
    .split(/[;,\s]+/)
    .map((value) => Number(value.trim()))
    .filter((value) => Number.isInteger(value) && value >= 16);

  return [...new Set(sizes)].sort((a, b) => a - b);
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

    return buildImageInfo(result.filePaths[0]);
  });

  ipcMain.handle('image:openPath', async (_event, payload) => {
    const { filePath } = payload;
    return buildImageInfo(filePath);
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

    await writeImageFile(transformer, result.filePath, outputFormat, 90);

    const metadata = await sharp(result.filePath).metadata();

    return {
      filePath: result.filePath,
      width: metadata.width,
      height: metadata.height,
      format: metadata.format
    };
  });

  ipcMain.handle('dialog:saveIcon', async (_event, payload) => {
    const { sourcePath, iconSize, outputFormat, suffix } = payload;
    const parsedPath = path.parse(sourcePath);
    const defaultFileName = `${parsedPath.name}${suffix}.${outputFormat}`;

    const result = await dialog.showSaveDialog({
      defaultPath: path.join(parsedPath.dir, defaultFileName),
      filters: [{ name: outputFormat.toUpperCase(), extensions: [outputFormat] }]
    });

    if (result.canceled || !result.filePath) {
      return null;
    }

    const size = Number(iconSize) || 512;
    const transformer = createResizeTransformer(sourcePath, size, size, 'contain');

    if (outputFormat === 'ico') {
      const pngBuffer = await transformer.png().toBuffer();
      const icoBuffer = await pngToIco(pngBuffer);
      await fs.writeFile(result.filePath, icoBuffer);
    } else {
      await writeImageFile(transformer, result.filePath, outputFormat, 92);
    }

    const metadata = outputFormat === 'ico'
      ? { width: size, height: size, format: 'ico' }
      : await sharp(result.filePath).metadata();

    return {
      filePath: result.filePath,
      width: metadata.width || size,
      height: metadata.height || size,
      format: outputFormat === 'ico' ? 'ico' : metadata.format
    };
  });

  ipcMain.handle('dialog:saveIconSet', async (_event, payload) => {
    const {
      sourcePath,
      iconSizes,
      outputFormat,
      suffix,
      includeIco
    } = payload;

    const sizes = parseIconSizes(iconSizes);
    if (sizes.length === 0) {
      throw new Error('No valid icon sizes provided.');
    }

    const parsedPath = path.parse(sourcePath);
    const result = await dialog.showOpenDialog({
      defaultPath: parsedPath.dir,
      properties: ['openDirectory', 'createDirectory']
    });

    if (result.canceled || result.filePaths.length === 0) {
      return null;
    }

    const outputDir = result.filePaths[0];
    const exportedFiles = [];
    const icoBuffers = [];

    for (const size of sizes) {
      const filePath = path.join(outputDir, `${parsedPath.name}${suffix}-${size}.${outputFormat}`);
      const transformer = createResizeTransformer(sourcePath, size, size, 'contain');
      await writeImageFile(transformer, filePath, outputFormat, 92);
      exportedFiles.push(filePath);

      if (includeIco && size <= 256) {
        const icoPngBuffer = await createResizeTransformer(sourcePath, size, size, 'contain').png().toBuffer();
        icoBuffers.push(icoPngBuffer);
      }
    }

    let icoPath = null;
    if (includeIco) {
      if (icoBuffers.length === 0) {
        const fallbackSize = Math.min(sizes[0], 256);
        icoBuffers.push(await createResizeTransformer(sourcePath, fallbackSize, fallbackSize, 'contain').png().toBuffer());
      }

      icoPath = path.join(outputDir, `${parsedPath.name}${suffix}.ico`);
      const icoBuffer = await pngToIco(icoBuffers);
      await fs.writeFile(icoPath, icoBuffer);
      exportedFiles.push(icoPath);
    }

    return {
      outputDir,
      exportedFiles,
      count: exportedFiles.length,
      icoPath,
      sizes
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
