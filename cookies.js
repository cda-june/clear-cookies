// Shared cookie deletion logic — used by popup.js and background.js

async function deleteAllCookies(hostname) {
  const domains = new Set([hostname]);
  const parts = hostname.split('.');
  for (let i = 1; i < parts.length - 1; i++) {
    domains.add(parts.slice(i).join('.'));
  }

  const allCookies = [];
  for (const domain of domains) {
    const cookies = await chrome.cookies.getAll({ domain });
    allCookies.push(...cookies);
  }

  const seen = new Set();
  const removals = [];
  for (const cookie of allCookies) {
    const key = cookie.name + '|' + cookie.domain + '|' + cookie.path;
    if (seen.has(key)) continue;
    seen.add(key);
    const protocol = cookie.secure ? 'https://' : 'http://';
    const url = protocol + cookie.domain.replace(/^\./, '') + cookie.path;
    removals.push(chrome.cookies.remove({ url, name: cookie.name, storeId: cookie.storeId }));
  }
  await Promise.all(removals);
  return removals.length;
}
