import { API_BASE } from '../shared/constants';

chrome.runtime.onInstalled.addListener(() => {
  console.log('Nexis extension installed');
});

chrome.runtime.onMessage.addListener(
  (msg: { action: string; method?: string; path?: string; body?: string }, _sender, sendResponse) => {
    if (msg.action === 'openPopup') {
      chrome.action.openPopup?.();
      sendResponse({ ok: true });
      return true;
    }
    if (msg.action === 'api' && msg.method && msg.path) {
      fetch(`${API_BASE}${msg.path}`, {
        method: msg.method,
        headers: { 'Content-Type': 'application/json' },
        body: msg.body || undefined,
      })
        .then(async (res) => {
          const text = await res.text();
          if (!res.ok) throw new Error(`API ${res.status}: ${text}`);
          sendResponse({ ok: true, data: text ? JSON.parse(text) : {} });
        })
        .catch((err) => {
          sendResponse({ ok: false, error: String(err) });
        });
      return true; // Keep channel open for async response
    }
    sendResponse({ ok: true });
    return true;
  }
);
