document.getElementById("clearBtn").addEventListener("click", async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const url = new URL(tab.url);

    const clearCookies = document.getElementById("cookies").checked;
    const clearLocal = document.getElementById("localStorage").checked;
    const clearBrowser = document.getElementById("browserStorage").checked;

    if (clearCookies) {
        chrome.cookies.getAll({ domain: url.hostname }, (cookies) => {
            for (const cookie of cookies) {
                const cookieUrl = (cookie.secure ? "https://" : "http://") + cookie.domain + cookie.path;
                chrome.cookies.remove({ url: cookieUrl, name: cookie.name });
            }
        });
    }

    if (clearLocal) {
        chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: () => localStorage.clear()
        });
    }

    if (clearBrowser) {
        chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: () => sessionStorage.clear()
        });
    }

    alert("Selected site data cleared for " + url.hostname);
});

// Get elements
const cookiesCheckbox = document.getElementById('cookies');
const localStorageCheckbox = document.getElementById('localStorage');
const browserStorageCheckbox = document.getElementById('browserStorage');
const clearBtn = document.getElementById('clearBtn');

// Load saved checkbox state when popup opens
document.addEventListener('DOMContentLoaded', () => {
  chrome.storage.local.get(
    ['cookies', 'localStorage', 'browserStorage'],
    (result) => {
      cookiesCheckbox.checked = result.cookies ?? true; // default true
      localStorageCheckbox.checked = result.localStorage ?? false;
      browserStorageCheckbox.checked = result.browserStorage ?? false;
    }
  );
});

// Save state whenever a checkbox changes
[cookiesCheckbox, localStorageCheckbox, browserStorageCheckbox].forEach(cb => {
  cb.addEventListener('change', () => {
    chrome.storage.local.set({
      cookies: cookiesCheckbox.checked,
      localStorage: localStorageCheckbox.checked,
      browserStorage: browserStorageCheckbox.checked
    });
  });
});

