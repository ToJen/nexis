import { chatgptAdapter } from './chatgpt';
import { claudeAdapter } from './claude';
import { geminiAdapter } from './gemini';
import { mistralAdapter } from './mistral';
import type { SiteAdapter } from '../../shared/types';

const adapters: SiteAdapter[] = [chatgptAdapter, claudeAdapter, geminiAdapter, mistralAdapter];

export function getAdapterForCurrentSite(): SiteAdapter | null {
  return adapters.find(a => a.isSupported()) ?? null;
}

export { chatgptAdapter, claudeAdapter, geminiAdapter, mistralAdapter };
