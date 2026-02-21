import type { SiteAdapter } from '../../shared/types';
import { CLAUDE_ORIGIN } from '../../shared/constants';

export const claudeAdapter: SiteAdapter = {
  providerId: 'claude',
  inputSelector: 'div[contenteditable="true"][data-placeholder], textarea[placeholder*="Message"], [contenteditable="true"]',
  sendButtonSelector: 'button[aria-label="Send message"], button[type="submit"], form button',
  messageContainerSelector: '[class*="Message"], [data-role], main [class*="message"]',
  userMessageSelector: '[data-role="user"], [class*="user"]',
  assistantMessageSelector: '[data-role="assistant"], [class*="assistant"]',
  isSupported: () => window.location.origin === CLAUDE_ORIGIN,
};
