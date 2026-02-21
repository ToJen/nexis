export interface MemoryFact {
  id: string;
  userId: string;
  text: string;
  type: string;
  category: string;
  sourceType: 'chat_derived' | 'user_entered';
  providerLearnedFrom: string;
  visibility: 'all' | 'private' | 'allowlist';
  confidence: number;
  isTemporary: boolean;
  expiresAt: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface MemorySettings {
  memoryEnabled: boolean;
  incognitoMode: boolean;
  defaultVisibilityForChatDerived: 'all' | 'private';
  updatedAt: string;
}

export interface SiteAdapter {
  providerId: string;
  inputSelector: string;
  sendButtonSelector: string;
  messageContainerSelector: string;
  userMessageSelector: string;
  assistantMessageSelector: string;
  isSupported: () => boolean;
}

export type ProviderId = 'chatgpt' | 'claude' | 'gemini' | 'mistral';
