import { v4 as uuidv4 } from 'uuid';
import type { MemoryFact, MemoryEvent } from '../types';

const DEMO_USER = 'demo_user';

export class MemoryStore {
  private facts: Map<string, MemoryFact> = new Map();
  private events: MemoryEvent[] = [];

  getAllFacts(userId: string = DEMO_USER): MemoryFact[] {
    return Array.from(this.facts.values())
      .filter(f => f.userId === userId && f.status === 'active')
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }

  getFactsForMount(userId: string, provider: string): MemoryFact[] {
    return this.getAllFacts(userId).filter(f => {
      if (f.visibility === 'private') return false;
      if (f.expiresAt && new Date(f.expiresAt) < new Date()) return false;
      if (f.confidence < 0.65) return false;
      if (f.visibility === 'allowlist' && f.allowedProviders?.length) {
        return f.allowedProviders.includes(provider);
      }
      return true;
    });
  }

  getFactById(id: string): MemoryFact | undefined {
    return this.facts.get(id);
  }

  addFact(fact: Omit<MemoryFact, 'id' | 'createdAt' | 'updatedAt'>): MemoryFact {
    const now = new Date().toISOString();
    const full: MemoryFact = {
      ...fact,
      id: uuidv4(),
      createdAt: now,
      updatedAt: now,
    };
    this.facts.set(full.id, full);
    this.addEvent({
      type: 'fact_added',
      factId: full.id,
      message: `Learned: ${full.text}`,
      provider: full.providerLearnedFrom,
    }, full.userId);
    return full;
  }

  updateFact(id: string, updates: Partial<MemoryFact>): MemoryFact | undefined {
    const existing = this.facts.get(id);
    if (!existing) return undefined;

    const updated: MemoryFact = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.facts.set(id, updated);
    return updated;
  }

  deleteFact(id: string): boolean {
    const fact = this.facts.get(id);
    if (!fact) return false;
    this.updateFact(id, { status: 'deleted' });
    return true;
  }

  findByTextAndCategory(text: string, category: string, userId: string): MemoryFact | undefined {
    const normalized = text.toLowerCase().trim();
    return this.getAllFacts(userId).find(
      f => f.text.toLowerCase().trim() === normalized && f.category === category
    );
  }

  getRecentEvents(userId: string = DEMO_USER, limit = 10): MemoryEvent[] {
    return this.events
      .filter(e => e.userId === userId)
      .slice(-limit)
      .reverse();
  }

  private addEvent(
    partial: Omit<MemoryEvent, 'id' | 'userId' | 'createdAt'>,
    userId: string = DEMO_USER
  ): void {
    this.events.push({
      ...partial,
      id: uuidv4(),
      userId,
      createdAt: new Date().toISOString(),
    });
  }
}
