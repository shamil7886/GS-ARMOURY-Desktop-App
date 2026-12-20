# GS ARMOURY Desktop App — Windows x64 build

This project wraps the latest approved GS ARMOURY HTML interface in Electron and redirects the existing branch storage calls to a local SQLite database.

## Included
- Latest Cash Memo automatic numbering and Cash Memo → Sales Book synchronization HTML.
- Existing GS ARMOURY Eagle emblem as the Windows application, installer, uninstaller and shortcut icon.
- SQLite database at the current Windows user's Electron application data folder (`%APPDATA%/GS ARMOURY/data/gs-armoury.sqlite`).
- Separate Hyderabad and Karachi records, using the existing branch-specific storage keys.
- NSIS installer configured to preserve application data when uninstalling/upgrading (the uninstaller does not delete the database).

## Build on Windows 10/11 x64
1. Install Node.js 22 LTS (x64) from the official Node.js website.
2. Extract this project folder to a writable location.
3. Open Command Prompt in this folder.
4. Run `npm install`.
5. Run `npm run dist:win`.
6. The installer will be created in `release/GS-ARMOURY-Setup-1.0.0-x64.exe`.

## Run during development
- `npm start`

## Database
The app uses Node's built-in `node:sqlite` API (available in the pinned Electron 35 runtime) and a small key/value table. Existing app data objects remain JSON-serialized per branch, so the existing interface and record schema are retained while storage is moved out of browser localStorage.

## Important release checks
Before client handover, test on a clean Windows 10 x64 machine:
- create/edit/delete records in both branches;
- restart and confirm data persists;
- Cash Memo number generation and Sales Book linking;
- installer, desktop shortcut, Start Menu shortcut, uninstall/reinstall;
- backup/restore and report export/printing.

The current HTML's backup/restore workflow and end-to-end accounting/inventory posting must be reviewed separately before treating those functions as complete. This build does not claim that Cash Memo automatically updates every ledger/module.


## Version 1.1.0 updates
- Keeps the existing SQLite app_storage/app_meta schema and existing per-user database path. No database migration is performed.
- Adds monthly DSP Sales Report and Monthly Stock Statement exports based on the supplied workbook layouts; report values are read from the active branch existing records.
- Adds Electron native print dialog integration through the isolated preload bridge.
- The supplied template workbooks are retained under `templates/` as reference files; sample template rows are not imported.
