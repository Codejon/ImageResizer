const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('imageResizerApi', {
  openImage: () => ipcRenderer.invoke('dialog:openImage'),
  getDroppedFilePath: (file) => webUtils.getPathForFile(file),
  openImagePath: (filePath) => ipcRenderer.invoke('image:openPath', { filePath }),
  saveImage: (payload) => ipcRenderer.invoke('dialog:saveImage', payload),
  saveIcon: (payload) => ipcRenderer.invoke('dialog:saveIcon', payload),
  saveIconSet: (payload) => ipcRenderer.invoke('dialog:saveIconSet', payload)
});
