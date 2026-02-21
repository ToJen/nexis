import { getMountBundle } from './apiClient';
import type { SiteAdapter } from '../shared/types';

const MOUNT_PREFIX = `[Nexis Memory - User-controlled profile. Use only when relevant. Current message overrides memory if conflicts.]

User context:
`;

const MOUNT_SUFFIX = `

---
Original message:`;

export async function buildAugmentedPrompt(
  userMessage: string,
  provider: string
): Promise<string> {
  try {
    const bundle = await getMountBundle(provider);
    if (!bundle.facts?.length) return userMessage;
    const factLines = bundle.facts.map((f: string) => `• ${f}`).join('\n');
    return `${MOUNT_PREFIX}${factLines}${MOUNT_SUFFIX}\n\n${userMessage}`;
  } catch {
    return userMessage;
  }
}

export function injectMemory(
  adapter: SiteAdapter,
  userMessage: string,
  augmentedPrompt: string
): void {
  const input = document.querySelector(adapter.inputSelector) as HTMLTextAreaElement | HTMLDivElement;
  if (!input) return;

  if (input.tagName === 'TEXTAREA') {
    (input as HTMLTextAreaElement).value = augmentedPrompt;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  } else if (input.isContentEditable) {
    input.textContent = augmentedPrompt;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }
}
