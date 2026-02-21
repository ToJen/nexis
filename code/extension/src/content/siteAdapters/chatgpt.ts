import type { SiteAdapter } from '../../shared/types';
import { CHATGPT_ORIGINS } from '../../shared/constants';

export const chatgptAdapter: SiteAdapter = {
  providerId: 'chatgpt',
  inputSelector: '#prompt-textarea, textarea[data-id="root"], textarea[placeholder*="Message"], textarea',
  sendButtonSelector: 'button[data-testid="send-button"], button[aria-label*="Send"], button[aria-label*="send"], form button[type="submit"], button.absolute',
  messageContainerSelector: '[data-testid="conversation-turn"], [data-message-author-role], main [class*="message"]',
  userMessageSelector: '[data-message-author-role="user"], [data-testid="user-message"], [role="user"]',
  assistantMessageSelector: '[data-message-author-role="assistant"], [data-testid="assistant-message"], [role="assistant"]',
  isSupported: () => CHATGPT_ORIGINS.includes(window.location.origin as typeof CHATGPT_ORIGINS[number]),
};
