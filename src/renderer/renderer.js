const state = {
  selectedImage: null
};

const selectImageButton = document.getElementById('selectImageButton');
const saveImageButton = document.getElementById('saveImageButton');
const widthInput = document.getElementById('widthInput');
const heightInput = document.getElementById('heightInput');
const fitSelect = document.getElementById('fitSelect');
const formatSelect = document.getElementById('formatSelect');
const suffixInput = document.getElementById('suffixInput');
const iconSizeInput = document.getElementById('iconSizeInput');
const iconFormatSelect = document.getElementById('iconFormatSelect');
const iconSuffixInput = document.getElementById('iconSuffixInput');
const iconSetSizesInput = document.getElementById('iconSetSizesInput');
const iconSetFormatSelect = document.getElementById('iconSetFormatSelect');
const iconSetSuffixInput = document.getElementById('iconSetSuffixInput');
const includeIcoCheckbox = document.getElementById('includeIcoCheckbox');
const previewImage = document.getElementById('previewImage');
const previewPlaceholder = document.getElementById('previewPlaceholder');
const statusText = document.getElementById('statusText');
const saveIconButton = document.getElementById('saveIconButton');
const saveIconSetButton = document.getElementById('saveIconSetButton');
const fileName = document.getElementById('fileName');
const originalDimensions = document.getElementById('originalDimensions');
const originalFormat = document.getElementById('originalFormat');
const originalFileSize = document.getElementById('originalFileSize');

function formatBytes(bytes) {
  if (!bytes) {
    return '-';
  }

  const units = ['B', 'KB', 'MB', 'GB'];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** exponent;

  return `${value.toFixed(value >= 10 || exponent === 0 ? 0 : 1)} ${units[exponent]}`;
}

function setStatus(message) {
  statusText.textContent = message;
}

function updateSelection(image) {
  state.selectedImage = image;

  if (!image) {
    fileName.textContent = 'Ingen vald fil';
    originalDimensions.textContent = '-';
    originalFormat.textContent = '-';
    originalFileSize.textContent = '-';
    previewImage.removeAttribute('src');
    previewImage.style.display = 'none';
    previewPlaceholder.style.display = 'grid';
    saveImageButton.disabled = true;
    saveIconButton.disabled = true;
    saveIconSetButton.disabled = true;
    setStatus('Välj en bild för att börja.');
    return;
  }

  fileName.textContent = image.fileName;
  originalDimensions.textContent = `${image.width} x ${image.height}`;
  originalFormat.textContent = String(image.format || '-').toUpperCase();
  originalFileSize.textContent = formatBytes(image.sizeBytes);
  previewImage.src = `file://${image.filePath.replace(/\\/g, '/')}`;
  previewImage.style.display = 'block';
  previewPlaceholder.style.display = 'none';
  widthInput.value = image.width;
  heightInput.value = image.height;
  saveImageButton.disabled = false;
  saveIconButton.disabled = false;
  saveIconSetButton.disabled = false;
  setStatus('Justerar du storleken kan du exportera direkt till en ny fil.');
}

async function handleOpenImage() {
  try {
    const image = await window.imageResizerApi.openImage();
    if (image) {
      updateSelection(image);
    }
  } catch (error) {
    console.error(error);
    setStatus('Kunde inte läsa bilden.');
  }
}

async function handleSaveImage() {
  if (!state.selectedImage) {
    return;
  }

  const payload = {
    sourcePath: state.selectedImage.filePath,
    targetWidth: widthInput.value,
    targetHeight: heightInput.value,
    fit: fitSelect.value,
    outputFormat: formatSelect.value,
    suffix: suffixInput.value || '-resized'
  };

  try {
    setStatus('Exporterar bild...');
    saveImageButton.disabled = true;

    const result = await window.imageResizerApi.saveImage(payload);
    if (result) {
      setStatus(`Sparad: ${result.width} x ${result.height} (${String(result.format).toUpperCase()})`);
    } else {
      setStatus('Export avbröts.');
    }
  } catch (error) {
    console.error(error);
    setStatus('Export misslyckades.');
  } finally {
    saveImageButton.disabled = false;
  }
}

async function handleSaveIcon() {
  if (!state.selectedImage) {
    return;
  }

  const iconSize = Number(iconSizeInput.value) || 512;
  const payload = {
    sourcePath: state.selectedImage.filePath,
    iconSize,
    outputFormat: iconFormatSelect.value,
    suffix: iconSuffixInput.value || `-icon-${iconSize}`
  };

  try {
    setStatus('Exporterar ikon...');
    saveIconButton.disabled = true;

    const result = await window.imageResizerApi.saveIcon(payload);
    if (result) {
      setStatus(`Ikon sparad: ${result.width} x ${result.height} (${String(result.format).toUpperCase()})`);
    } else {
      setStatus('Ikonexport avbröts.');
    }
  } catch (error) {
    console.error(error);
    setStatus('Ikonexport misslyckades.');
  } finally {
    saveIconButton.disabled = false;
  }
}

async function handleSaveIconSet() {
  if (!state.selectedImage) {
    return;
  }

  const payload = {
    sourcePath: state.selectedImage.filePath,
    iconSizes: iconSetSizesInput.value,
    outputFormat: iconSetFormatSelect.value,
    suffix: iconSetSuffixInput.value || '-icon-set',
    includeIco: includeIcoCheckbox.checked
  };

  try {
    setStatus('Exporterar ikonpaket...');
    saveIconSetButton.disabled = true;

    const result = await window.imageResizerApi.saveIconSet(payload);
    if (result) {
      const icoLabel = result.icoPath ? ' och ICO' : '';
      setStatus(`Ikonpaket klart: ${result.sizes.join(', ')} px (${result.count} filer${icoLabel})`);
    } else {
      setStatus('Ikonpaket avbröts.');
    }
  } catch (error) {
    console.error(error);
    setStatus('Ikonpaket misslyckades. Kontrollera storlekslistan.');
  } finally {
    saveIconSetButton.disabled = false;
  }
}

document.querySelectorAll('.preset-button').forEach((button) => {
  if (button.classList.contains('icon-preset-button')) {
    return;
  }

  button.addEventListener('click', () => {
    widthInput.value = button.dataset.width;
    heightInput.value = button.dataset.height;
  });
});

document.querySelectorAll('.icon-preset-button').forEach((button) => {
  button.addEventListener('click', () => {
    const size = button.dataset.size;
    iconSizeInput.value = size;
    iconSuffixInput.value = `-icon-${size}`;
  });
});

selectImageButton.addEventListener('click', handleOpenImage);
saveImageButton.addEventListener('click', handleSaveImage);
saveIconButton.addEventListener('click', handleSaveIcon);
saveIconSetButton.addEventListener('click', handleSaveIconSet);

updateSelection(null);
