// See the Electron documentation for details on how to use preload scripts:
// https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts

import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('desktopClipboard', {
  writeText: (text) => ipcRenderer.invoke('clipboard:write-text', String(text)),
});
