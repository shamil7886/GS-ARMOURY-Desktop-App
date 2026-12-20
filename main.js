'use strict';
const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { DatabaseSync } = require('node:sqlite');

let db;
function openDatabase() {
  const dataDir = path.join(app.getPath('userData'), 'data');
  fs.mkdirSync(dataDir, { recursive: true });
  const dbPath = path.join(dataDir, 'gs-armoury.sqlite');
  db = new DatabaseSync(dbPath);
  db.exec(`PRAGMA journal_mode = WAL;
           PRAGMA foreign_keys = ON;
           CREATE TABLE IF NOT EXISTS app_storage (
             storage_key TEXT PRIMARY KEY,
             storage_value TEXT NOT NULL,
             updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
           );
           CREATE TABLE IF NOT EXISTS app_meta (
             meta_key TEXT PRIMARY KEY,
             meta_value TEXT NOT NULL
           );`);
}

ipcMain.on('gs-storage:get', (event, key) => {
  try {
    const row = db.prepare('SELECT storage_value FROM app_storage WHERE storage_key = ?').get(String(key));
    event.returnValue = row ? row.storage_value : null;
  } catch (err) { event.returnValue = null; }
});

ipcMain.on('gs-storage:set', (event, key, value) => {
  try {
    db.prepare(`INSERT INTO app_storage(storage_key, storage_value, updated_at)
                VALUES (?, ?, CURRENT_TIMESTAMP)
                ON CONFLICT(storage_key) DO UPDATE SET
                  storage_value=excluded.storage_value,
                  updated_at=CURRENT_TIMESTAMP`).run(String(key), String(value));
    event.returnValue = true;
  } catch (err) { event.returnValue = false; }
});

ipcMain.on('gs-storage:remove', (event, key) => {
  try {
    db.prepare('DELETE FROM app_storage WHERE storage_key = ?').run(String(key));
    event.returnValue = true;
  } catch (err) { event.returnValue = false; }
});


ipcMain.handle('gs-print:html', async (event, html) => {
  if (typeof html !== 'string' || html.length > 8 * 1024 * 1024) throw new Error('Invalid print document.');
  const parent = BrowserWindow.fromWebContents(event.sender);
  const printWin = new BrowserWindow({
    show: false, width: 1100, height: 850, parent: parent || undefined,
    modal: false, autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  try {
    await printWin.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
    await new Promise((resolve, reject) => {
      printWin.webContents.print({ silent: false, printBackground: true }, (success, failureReason) => {
        if (success) resolve(); else reject(new Error(failureReason || 'Print was cancelled or unavailable.'));
      });
    });
    return { success: true };
  } finally {
    if (!printWin.isDestroyed()) printWin.close();
  }
});

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1024,
    minHeight: 680,
    show: false,
    autoHideMenuBar: true,
    icon: path.join(__dirname, 'app', 'icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true
    }
  });
  win.once('ready-to-show', () => win.show());
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('http://')) shell.openExternal(url);
    return { action: 'deny' };
  });
}

app.whenReady().then(() => {
  // Keep the database in a stable, human-readable per-user folder across app upgrades.
  app.setPath('userData', path.join(app.getPath('appData'), 'GS ARMOURY'));
  openDatabase();
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('before-quit', () => {
  if (db) { try { db.exec('PRAGMA wal_checkpoint(TRUNCATE)'); db.close(); } catch (_) {} }
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
