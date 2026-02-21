export interface MemoryFact {
  id: string;
  userId: string;
  text: string;
  type: string;
  category: string;
  source?: string;
  sourceType: 'chat_derived' | 'user_entered';
  providerLearnedFrom: string;
  visibility: 'all' | 'private' | 'allowlist';
  allowedProviders?: string[];
  sensitivity?: 'low' | 'high';
  confidence: number;
  isTemporary: boolean;
  expiresAt: string | null;
  status: 'active' | 'superseded' | 'deleted';
  version?: number;
  createdAt: string;
  updatedAt: string;
}

export interface MemorySettings {
  userId: string;
  memoryEnabled: boolean;
  incognitoMode: boolean;
  defaultVisibilityForChatDerived: 'all' | 'private';
  privateByDefault: boolean;
  updatedAt: string;
}

export interface MemoryEvent {
  id: string;
  userId: string;
  type: 'fact_added' | 'fact_updated' | 'fact_deleted';
  factId: string;
  message: string;
  provider: string;
  createdAt: string;
}

export interface ExtractRequest {
  userId: string;
  provider: string;
  conversation: Array<{ role: 'user' | 'assistant'; text: string }>;
  settings: { incognitoMode: boolean };
}

export interface FactCandidate {
  text: string;
  type: string;
  category: string;
  confidence: number;
  sensitivity?: 'low' | 'high';
  isTemporary: boolean;
}

export interface MergeRequest {
  userId: string;
  provider: string;
  candidates: FactCandidate[];
  defaultVisibility: 'all' | 'private';
}

export interface MergeResponse {
  added: MemoryFact[];
  updated: MemoryFact[];
  ignored: string[];
  memoryCount: number;
}
