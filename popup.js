const cookiesCheckbox = document.getElementById('cookies');
const localStorageCheckbox = document.getElementById('localStorage');
const browserStorageCheckbox = document.getElementById('browserStorage');
const clearBtn = document.getElementById('clearBtn');
const toast = document.getElementById('toast');
const buttonHereCheckbox = document.getElementById('buttonHere');

// Load saved checkbox state when popup opens
document.addEventListener('DOMContentLoaded', () => {
  chrome.storage.local.get(
    ['cookies', 'localStorage', 'browserStorage'],
    (result) => {
      cookiesCheckbox.checked = result.cookies ?? true;
      localStorageCheckbox.checked = result.localStorage ?? false;
      browserStorageCheckbox.checked = result.browserStorage ?? false;
    }
  );
});

// "Clear All" button on this site: only for http(s) pages
document.addEventListener('DOMContentLoaded', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const url = tab && tab.url ? new URL(tab.url) : null;
  if (!url || !/^https?:$/.test(url.protocol)) {
    buttonHereCheckbox.disabled = true;
    return;
  }
  const host = url.hostname;
  const { buttonHosts = [] } = await chrome.storage.local.get('buttonHosts');
  buttonHereCheckbox.checked = buttonHosts.includes(host);
  buttonHereCheckbox.addEventListener('change', async () => {
    const { buttonHosts: current = [] } = await chrome.storage.local.get('buttonHosts');
    const next = buttonHereCheckbox.checked
      ? [...new Set([...current, host])]
      : current.filter(h => h !== host);
    await chrome.storage.local.set({ buttonHosts: next });
    showToast(buttonHereCheckbox.checked
      ? 'Button added for ' + host + ' (shows after reload)'
      : 'Button removed for ' + host);
  });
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

function showToast(message) {
  toast.textContent = message;
  toast.style.display = 'block';
}

// deleteAllCookies is loaded from cookies.js

clearBtn.addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const url = new URL(tab.url);
  const hostname = url.hostname;

  const doCookies = cookiesCheckbox.checked;
  const doLocal = localStorageCheckbox.checked;
  const doBrowser = browserStorageCheckbox.checked;

  if (!doCookies && !doLocal && !doBrowser) return;

  const tasks = [];

  if (doCookies) {
    tasks.push(deleteAllCookies(hostname));
  }

  if (doLocal || doBrowser) {
    tasks.push(chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: (clearLocal, clearSession) => {
        if (clearLocal) localStorage.clear();
        if (clearSession) sessionStorage.clear();
      },
      args: [doLocal, doBrowser]
    }));
  }

  await Promise.all(tasks);

  showToast('Cleared for ' + hostname);

  setTimeout(() => {
    chrome.tabs.reload(tab.id);
    window.close();
  }, 2000);
});
