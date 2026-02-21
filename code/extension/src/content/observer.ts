import type { SiteAdapter } from '../shared/types';

const STABILITY_MS = 1500;

export function getRecentTurns(
  adapter: SiteAdapter,
  maxTurns = 4
): Array<{ role: 'user' | 'assistant'; text: string }> {
  const turns: Array<{ role: 'user' | 'assistant'; text: string }> = [];
  const userEls = Array.from(document.querySelectorAll(adapter.userMessageSelector));
  const assistantEls = Array.from(document.querySelectorAll(adapter.assistantMessageSelector));

  const all: Array<{ el: Element; role: 'user' | 'assistant' }> = [
    ...userEls.map(el => ({ el, role: 'user' as const })),
    ...assistantEls.map(el => ({ el, role: 'assistant' as const })),
  ];
  all.sort((a, b) => {
    if (a.el === b.el) return 0;
    return a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
  });

  const items = all.slice(-maxTurns * 2);
  for (const { el, role } of items) {
    const text = (el.textContent || '').trim().slice(0, 2000);
    if (text.length > 10) turns.push({ role, text });
  }
  return turns;
}

export function getInputText(adapter: SiteAdapter): string {
  const input = document.querySelector(adapter.inputSelector) as HTMLTextAreaElement | HTMLDivElement;
  if (!input) return '';
  if (input.tagName === 'TEXTAREA') return (input as HTMLTextAreaElement).value?.trim() || '';
  if (input.isContentEditable) return input.textContent?.trim() || '';
  return '';
}

export function observeAssistantResponse(
  adapter: SiteAdapter,
  onComplete: (turns: Array<{ role: 'user' | 'assistant'; text: string }>) => void
): () => void {
  let lastMutation = Date.now();
  let checkTimeoutId: ReturnType<typeof setTimeout>;
  let pollIntervalId: ReturnType<typeof setInterval>;
  let lastCompletedTurns = 0;

  const check = () => {
    const turns = getRecentTurns(adapter);
    const hasAssistant = turns.some(t => t.role === 'assistant');
    const elapsed = Date.now() - lastMutation;
    const isNewResponse = turns.length > lastCompletedTurns;
    if (hasAssistant && elapsed >= STABILITY_MS && isNewResponse) {
      lastCompletedTurns = turns.length;
      onComplete(turns);
    }
  };

  const onMutation = () => {
    lastMutation = Date.now();
    clearTimeout(checkTimeoutId);
    checkTimeoutId = setTimeout(check, 400);
  };

  const observer = new MutationObserver(onMutation);
  observer.observe(document.body, { childList: true, subtree: true, characterData: true });

  // Poll every 2s as fallback (catches when mutations stop but debounce hasn't run)
  pollIntervalId = setInterval(check, 2000);

  return () => {
    observer.disconnect();
    clearTimeout(checkTimeoutId);
    clearInterval(pollIntervalId);
  };
}
