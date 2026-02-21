import OpenAI from 'openai';
import type { FactCandidate } from '../types';
import { EXTRACTION_SYSTEM_PROMPT } from '../prompts';

const CONFIDENCE_THRESHOLD = 0.65;

export async function extractFacts(
  conversation: Array<{ role: 'user' | 'assistant'; text: string }>
): Promise<FactCandidate[]> {
  const apiKey = process.env.OPENAI_API_KEY || process.env.AZURE_OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY or AZURE_OPENAI_API_KEY required for fact extraction. Set in .env');
  }

  const client = new OpenAI({
    apiKey,
    ...(process.env.AZURE_OPENAI_ENDPOINT && {
      baseURL: `${process.env.AZURE_OPENAI_ENDPOINT}/openai/deployments/${process.env.AZURE_OPENAI_DEPLOYMENT || 'gpt-4o-mini'}`,
      defaultQuery: { 'api-version': '2024-02-15-preview' },
    }),
  });

  const userContent = conversation
    .map(t => `${t.role === 'user' ? 'User' : 'Assistant'}: ${t.text}`)
    .join('\n\n');

  const model = process.env.AZURE_OPENAI_ENDPOINT
    ? process.env.AZURE_OPENAI_DEPLOYMENT || 'gpt-4o-mini'
    : process.env.OPENAI_MODEL || 'gpt-4o-mini';

  const response = await client.chat.completions.create({
    model,
    messages: [
      { role: 'system', content: EXTRACTION_SYSTEM_PROMPT + '\n\nRespond with JSON only: {"facts": [...]}' },
      { role: 'user', content: `Extract durable facts from:\n\n${userContent}` },
    ],
    temperature: 0.2,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) return [];

  try {
    const parsed = JSON.parse(content);
    const facts = Array.isArray(parsed.facts) ? parsed.facts : Array.isArray(parsed) ? parsed : [];
    return facts
      .filter((f: FactCandidate) => f.confidence >= CONFIDENCE_THRESHOLD && f.text)
      .map((f: FactCandidate) => ({
        text: String(f.text).trim(),
        type: f.type || 'preference',
        category: f.category || 'general',
        confidence: f.confidence ?? 0.8,
        sensitivity: f.sensitivity || 'low',
        isTemporary: f.isTemporary ?? false,
      }));
  } catch {
    return [];
  }
}
