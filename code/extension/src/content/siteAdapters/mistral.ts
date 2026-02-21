import type { SiteAdapter } from '../../shared/types';
import { MISTRAL_ORIGIN } from '../../shared/constants';

export const mistralAdapter: SiteAdapter = {
  providerId: 'mistral',
  inputSelector: 'div[contenteditable="true"], textarea[placeholder*="message"], textarea[placeholder*="Message"], [contenteditable="true"]',
  sendButtonSelector: 'button[aria-label*="Send"], button[type="submit"], button[data-testid*="send"], form button',
  messageContainerSelector: '[class*="message"], [data-role], [class*="Message"]',
  userMessageSelector: '[data-role="user"], [class*="user-message"]',
  assistantMessageSelector: '[data-role="assistant"], [class*="model-message"], [class*="assistant"]',
  isSupported: () => window.location.origin === MISTRAL_ORIGIN,
};
