// preload.js
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  nextProxy: () => ipcRenderer.send('next-proxy'),
  previousProxy: () => ipcRenderer.send('previous-proxy'),
  disconnectProxy: () => ipcRenderer.send('disconnect-proxy')
});
