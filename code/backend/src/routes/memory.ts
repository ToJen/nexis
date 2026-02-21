import { Router } from 'express';
import type { MemoryStore } from '../services/memoryStore';
import { extractFacts } from '../services/extractor';
import { mergeFacts } from '../services/merge';
import type { ExtractRequest, MergeRequest } from '../types';

const DEMO_USER = 'demo_user';

export function createMemoryRoutes(store: MemoryStore): Router {
  const router = Router();

  router.get('/memory', (req, res) => {
    const provider = (req.query.provider as string) || 'chatgpt';
    const forMount = req.query.forMount === 'true';

    const facts = forMount
      ? store.getFactsForMount(DEMO_USER, provider)
      : store.getAllFacts(DEMO_USER);

    res.json({
      facts,
      summary: { count: facts.length, provider },
    });
  });

  router.get('/memory/mount-bundle', (req, res) => {
    const provider = (req.query.provider as string) || 'chatgpt';
    const facts = store.getFactsForMount(DEMO_USER, provider);
    const factLines = facts.map(f => `• ${f.text}`).join('\n');

    res.json({
      bundle: {
        facts: facts.map(f => f.text),
        formatted: factLines,
        metadata: { count: facts.length, provider },
      },
    });
  });

  router.post('/memory/extract', async (req, res) => {
    const body = req.body as ExtractRequest;
    if (body.settings?.incognitoMode) {
      return res.json({ candidates: [] });
    }

    try {
      const candidates = await extractFacts(body.conversation);
      res.json({ candidates });
    } catch (err) {
      console.error('Extract error:', err);
      res.status(500).json({ error: 'Extraction failed', candidates: [] });
    }
  });

  router.post('/memory/merge', (req, res) => {
    const body = req.body as MergeRequest;
    if (body.userId !== DEMO_USER) {
      return res.status(400).json({ error: 'Invalid userId' });
    }

    const result = mergeFacts(store, body.userId, body.provider, body.candidates, body.defaultVisibility || 'all');
    res.json(result);
  });

  router.patch('/memory/:id', (req, res) => {
    const { id } = req.params;
    const updates = req.body as Record<string, unknown>;

    const fact = store.getFactById(id);
    if (!fact) return res.status(404).json({ error: 'Fact not found' });

    const updated = store.updateFact(id, updates as Partial<typeof fact>);
    res.json(updated);
  });

  router.delete('/memory/:id', (req, res) => {
    const { id } = req.params;
    const ok = store.deleteFact(id);
    if (!ok) return res.status(404).json({ error: 'Fact not found' });
    res.status(204).send();
  });

  router.get('/memory/events', (req, res) => {
    const limit = parseInt(req.query.limit as string) || 10;
    const events = store.getRecentEvents(DEMO_USER, limit);
    res.json({ events });
  });

  return router;
}
