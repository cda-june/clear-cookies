# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What This Is

"Clear Site Data" — a Chrome Extension (Manifest V3) that clears cookies, localStorage, and sessionStorage for the current tab's site via a popup UI.

## Architecture

No build step:

- **manifest.json** — MV3 manifest. Permissions: `cookies`, `tabs`, `storage`, `scripting`, `activeTab`, plus `<all_urls>` host permission.
- **popup.html** — Popup UI with three checkboxes (Cookies, Local Storage, Browser Storage) and a "Clear Selected" button.
- **popup.js** — Popup logic. On click: clears selected data types for the active tab's domain. Checkbox state is persisted to `chrome.storage.local` between popup opens. Cookies default to checked; others default to unchecked. A second checkbox adds/removes the current hostname in `buttonHosts`.
- **cookies.js** — shared `deleteAllCookies(hostname)`, used by the popup and the service worker.
- **background.js** — service worker. Keeps a dynamically registered content script (`chrome.scripting.registerContentScripts`, id `clear-all-button`) matching the hosts in `buttonHosts`, and handles the `clearAll` message from it.
- **content.js** — injects the floating "Clear All" button on the chosen sites.

Icons in `icons/` (16, 32, 48, 128 px).

## Development

No build tools, bundler, or tests. Load as an unpacked extension:

1. Open `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked" and select this directory
4. After changes, click the reload button on the extension card

## Chrome APIs Used

- `chrome.cookies.getAll` / `chrome.cookies.remove` — cookie deletion by domain
- `chrome.scripting.registerContentScripts` — shows the Clear All button on user-chosen sites
- `chrome.scripting.executeScript` — runs `localStorage.clear()` / `sessionStorage.clear()` in the tab
- `chrome.storage.local` — persists checkbox preferences
- `chrome.tabs.query` — gets the active tab URL
