importScripts('cookies.js');

// The "Clear All" button (content.js) is shown only on sites the user picked in the popup.
// Their hostnames live in chrome.storage.local as `buttonHosts`; this keeps the registered
// content script in step with that list.
const BUTTON_SCRIPT_ID = 'clear-all-button';
let syncChain = Promise.resolve();

function syncButtonScript() {
  syncChain = syncChain.then(async () => {
    const { buttonHosts = [] } = await chrome.storage.local.get('buttonHosts');
    const existing = await chrome.scripting.getRegisteredContentScripts({ ids: [BUTTON_SCRIPT_ID] });
    if (existing.length) {
      await chrome.scripting.unregisterContentScripts({ ids: [BUTTON_SCRIPT_ID] });
    }
    if (buttonHosts.length) {
      await chrome.scripting.registerContentScripts([{
        id: BUTTON_SCRIPT_ID,
        matches: buttonHosts.map(host => `*://${host}/*`),
        js: ['content.js'],
        runAt: 'document_idle'
      }]);
    }
  }).catch(err => console.error('Could not update the Clear All button sites:', err));
  return syncChain;
}

chrome.runtime.onInstalled.addListener(syncButtonScript);
chrome.runtime.onStartup.addListener(syncButtonScript);
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.buttonHosts) syncButtonScript();
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action !== 'clearAll') return;

  const tabId = sender.tab.id;
  const hostname = msg.hostname;

  Promise.all([
    deleteAllCookies(hostname),
    chrome.scripting.executeScript({
      target: { tabId },
      func: () => { localStorage.clear(); sessionStorage.clear(); }
    })
  ]).then(() => {
    sendResponse({ ok: true });
    setTimeout(() => chrome.tabs.reload(tabId), 2000);
  });

  return true; // keep message channel open for async response
});
