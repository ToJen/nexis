import type { MemoryFact, FactCandidate, MergeResponse } from '../types';
import type { MemoryStore } from './memoryStore';

export function mergeFacts(
  store: MemoryStore,
  userId: string,
  provider: string,
  candidates: FactCandidate[],
  defaultVisibility: 'all' | 'private' = 'all'
): MergeResponse {
  const added: MemoryFact[] = [];
  const updated: MemoryFact[] = [];
  const ignored: string[] = [];

  for (const c of candidates) {
    const existing = store.findByTextAndCategory(c.text, c.category, userId);
    if (existing) {
      const merged = store.updateFact(existing.id, {
        confidence: Math.min(0.99, existing.confidence + 0.05),
        providerLearnedFrom: provider,
        updatedAt: new Date().toISOString(),
      });
      if (merged) updated.push(merged);
    } else {
      const fact = store.addFact({
        userId,
        text: c.text,
        type: c.type,
        category: c.category,
        sourceType: 'chat_derived',
        providerLearnedFrom: provider,
        visibility: defaultVisibility,
        confidence: c.confidence,
        sensitivity: c.sensitivity || 'low',
        isTemporary: c.isTemporary,
        expiresAt: c.isTemporary ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() : null,
        status: 'active',
      });
      added.push(fact);
    }
  }

  return {
    added,
    updated,
    ignored,
    memoryCount: store.getAllFacts(userId).length,
  };
}
