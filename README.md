# Clear Site Data

Chrome Extension (Manifest V3) that clears cookies, localStorage, and sessionStorage for the current tab's site.

## Install

1. Open `chrome://extensions/`
2. Enable **Developer mode**
3. Click **Load unpacked** and select this directory

## Usage

Click the extension icon to open the popup. Select which data to clear:

- **Cookies** — removes all cookies for the current domain (checked by default)
- **Local Storage** — clears `localStorage`
- **Browser Storage** — clears `sessionStorage`

Click **Clear Selected** to delete the chosen data. Your checkbox preferences are saved between popup opens.
