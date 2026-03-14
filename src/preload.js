const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('imageResizerApi', {
  openImage: () => ipcRenderer.invoke('dialog:openImage'),
  saveImage: (payload) => ipcRenderer.invoke('dialog:saveImage', payload),
  saveIcon: (payload) => ipcRenderer.invoke('dialog:saveIcon', payload),
  saveIconSet: (payload) => ipcRenderer.invoke('dialog:saveIconSet', payload)
});
