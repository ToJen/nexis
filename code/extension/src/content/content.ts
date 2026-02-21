import { getAdapterForCurrentSite } from './siteAdapters';
import { buildAugmentedPrompt, injectMemory } from './injector';
import { getRecentTurns, getInputText, observeAssistantResponse } from './observer';
import {
  createWidget,
  setStatus,
  setBadge,
  showToast,
} from './widget';
import {
  extractFacts,
  mergeFacts,
  getMemory,
} from './apiClient';
import { STORAGE_KEYS } from '../shared/constants';

let memoryEnabled = true;
let incognitoMode = false;
let widgetEl: HTMLElement | null = null;

async function loadSettings(): Promise<void> {
  const data = await chrome.storage.local.get([STORAGE_KEYS.MEMORY_ENABLED, STORAGE_KEYS.INCOGNITO_MODE]);
  memoryEnabled = data[STORAGE_KEYS.MEMORY_ENABLED] ?? true;
  incognitoMode = data[STORAGE_KEYS.INCOGNITO_MODE] ?? false;
}

async function saveSettings(): Promise<void> {
  await chrome.storage.local.set({
    [STORAGE_KEYS.MEMORY_ENABLED]: memoryEnabled,
    [STORAGE_KEYS.INCOGNITO_MODE]: incognitoMode,
  });
}

async function refreshBadge(): Promise<void> {
  if (!widgetEl) return;
  try {
    const adapter = getAdapterForCurrentSite();
    const { facts } = await getMemory(adapter?.providerId || 'chatgpt');
    setBadge(widgetEl, facts.length);
  } catch {
    setBadge(widgetEl, 0);
  }
}

async function handleSync(): Promise<void> {
  const adapter = getAdapterForCurrentSite();
  if (!adapter) return;
  if (!widgetEl) return;

  setStatus(widgetEl, 'loading');
  try {
    const turns = getRecentTurns(adapter);
    if (turns.length < 2) {
      showToast(widgetEl, 'No conversation to sync');
      return;
    }
    const { candidates } = await extractFacts(adapter.providerId, turns, incognitoMode);
    if (candidates.length === 0) {
      showToast(widgetEl, 'No new facts to learn');
      return;
    }
    if (!incognitoMode) {
      const result = await mergeFacts(adapter.providerId, candidates);
      const learned = result.added.map(f => f.text).join('; ');
      showToast(widgetEl, `Learned: ${learned}`);
      await refreshBadge();
    }
    setStatus(widgetEl, 'ok');
  } catch (err) {
    setStatus(widgetEl, 'error');
    const msg = err instanceof Error ? err.message : 'Sync failed';
    showToast(widgetEl, `Sync failed: ${msg}`);
  }
}

async function handleSend(adapter: ReturnType<typeof getAdapterForCurrentSite>): Promise<boolean> {
  if (!adapter) return false;
  const inputText = getInputText(adapter);
  if (!inputText) return false;

  if (memoryEnabled) {
    try {
      setStatus(widgetEl!, 'loading');
      const augmented = await buildAugmentedPrompt(inputText, adapter.providerId);
      injectMemory(adapter, inputText, augmented);
      setStatus(widgetEl!, 'ok');
    } catch {
      setStatus(widgetEl!, 'error');
    }
  }
  return true;
}

function setupSendIntercept(adapter: ReturnType<typeof getAdapterForCurrentSite>): void {
  if (!adapter) return;

  let isInjecting = false;

  const doInjectAndSend = async () => {
    const inputText = getInputText(adapter);
    if (!inputText) return;
    const sendBtn = document.querySelector(adapter.sendButtonSelector) as HTMLElement;

    if (memoryEnabled) {
      try {
        setStatus(widgetEl!, 'loading');
        const augmented = await buildAugmentedPrompt(inputText, adapter.providerId);
        injectMemory(adapter, inputText, augmented);
        setStatus(widgetEl!, 'ok');
      } catch {
        setStatus(widgetEl!, 'error');
      }
    }
    isInjecting = true;
    setTimeout(() => {
      sendBtn?.click();
      setTimeout(() => { isInjecting = false; }, 100);
    }, 50);
  };

  document.addEventListener(
    'click',
    (e) => {
      if (isInjecting) return;
      const target = e.target as HTMLElement;
      const sendBtn = document.querySelector(adapter.sendButtonSelector);
      if (!sendBtn?.contains(target) && target !== sendBtn) return;
      const inputText = getInputText(adapter);
      if (!inputText) return;

      if (memoryEnabled) {
        e.preventDefault();
        e.stopPropagation();
        doInjectAndSend();
      }
    },
    true
  );

  document.addEventListener(
    'submit',
    (e) => {
      if (isInjecting) return;
      const inputText = getInputText(adapter);
      if (!inputText) return;
      if (memoryEnabled) {
        e.preventDefault();
        doInjectAndSend();
      }
    },
    true
  );
}

function main(): void {
  const adapter = getAdapterForCurrentSite();
  if (!adapter) return;

  loadSettings().then(() => {
    widgetEl = createWidget(
      async (enabled) => {
        memoryEnabled = enabled;
        await saveSettings();
      },
      async (enabled) => {
        incognitoMode = enabled;
        await saveSettings();
      },
      handleSync,
      () => chrome.runtime.sendMessage({ action: 'openPopup' }),
      memoryEnabled,
      incognitoMode
    );

    refreshBadge();
    setupSendIntercept(adapter);

    let stopObserving: (() => void) | null = null;
    stopObserving = observeAssistantResponse(adapter, async (turns) => {
      if (incognitoMode || turns.length < 2) return;
      try {
        const { candidates } = await extractFacts(adapter.providerId, turns, incognitoMode);
        if (candidates.length > 0 && !incognitoMode) {
          await mergeFacts(adapter.providerId, candidates);
          const msg = candidates.map(c => c.text).join('; ');
          showToast(widgetEl!, `Learned: ${msg}`);
          await refreshBadge();
        }
      } catch (err) {
        console.warn('[Nexis] Auto-extract failed:', err);
      }
    });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', main);
} else {
  main();
}
