'use strict';
const { contextBridge, ipcRenderer } = require('electron');

// Synchronous storage API preserves the existing application's storage workflow,
// while all persistent values are stored in the local SQLite database.
contextBridge.exposeInMainWorld('gsStorage', Object.freeze({
  getItem(key) { return ipcRenderer.sendSync('gs-storage:get', String(key)); },
  setItem(key, value) {
    const ok = ipcRenderer.sendSync('gs-storage:set', String(key), String(value));
    if (!ok) throw new Error('Could not write to the local GS ARMOURY database.');
  },
  removeItem(key) {
    const ok = ipcRenderer.sendSync('gs-storage:remove', String(key));
    if (!ok) throw new Error('Could not update the local GS ARMOURY database.');
  }
}));

contextBridge.exposeInMainWorld('gsPrinter', Object.freeze({ print(html) { return ipcRenderer.invoke('gs-print:html', String(html)); } }));
