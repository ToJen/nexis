import type { SiteAdapter } from '../../shared/types';
import { GEMINI_ORIGIN } from '../../shared/constants';

export const geminiAdapter: SiteAdapter = {
  providerId: 'gemini',
  inputSelector: 'div[contenteditable="true"][data-placeholder], textarea[placeholder*="message"], [contenteditable="true"]',
  sendButtonSelector: 'button[aria-label*="Send"], button[type="submit"], button[data-tooltip*="send"]',
  messageContainerSelector: '[class*="message"], [data-role], [class*="Message"]',
  userMessageSelector: '[data-role="user"], [class*="user-message"]',
  assistantMessageSelector: '[data-role="model"], [class*="model-message"], [class*="assistant"]',
  isSupported: () => window.location.origin === GEMINI_ORIGIN,
};
