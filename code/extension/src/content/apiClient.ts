import type { MemoryFact, MemorySettings } from '../shared/types';

export interface MountBundle {
  facts: string[];
  formatted: string;
  metadata: { count: number; provider: string };
}

export interface ExtractResponse {
  candidates: Array<{
    text: string;
    type: string;
    category: string;
    confidence: number;
    sensitivity?: string;
    isTemporary: boolean;
  }>;
}

export interface MergeResponse {
  added: MemoryFact[];
  updated: MemoryFact[];
  ignored: string[];
  memoryCount: number;
}

async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await chrome.runtime.sendMessage({
    action: 'api',
    method: options?.method || 'GET',
    path,
    body: options?.body as string | undefined,
  });
  if (!response.ok) throw new Error(response.error || 'API error');
  return response.data as T;
}

export async function getMemory(provider: string, forMount = false): Promise<{ facts: MemoryFact[] }> {
  const params = new URLSearchParams({ provider, forMount: String(forMount) });
  const data = await fetchApi<{ facts: MemoryFact[] }>(`/memory?${params}`);
  return data;
}

export async function getMountBundle(provider: string): Promise<MountBundle> {
  const params = new URLSearchParams({ provider });
  const data = await fetchApi<{ bundle: MountBundle }>(`/memory/mount-bundle?${params}`);
  return data.bundle;
}

export async function extractFacts(
  provider: string,
  conversation: Array<{ role: 'user' | 'assistant'; text: string }>,
  incognitoMode: boolean
): Promise<ExtractResponse> {
  return fetchApi<ExtractResponse>('/memory/extract', {
    method: 'POST',
    body: JSON.stringify({
      userId: 'demo_user',
      provider,
      conversation,
      settings: { incognitoMode },
    }),
  });
}

export async function mergeFacts(
  provider: string,
  candidates: ExtractResponse['candidates'],
  defaultVisibility: 'all' | 'private' = 'all'
): Promise<MergeResponse> {
  return fetchApi<MergeResponse>('/memory/merge', {
    method: 'POST',
    body: JSON.stringify({
      userId: 'demo_user',
      provider,
      candidates,
      defaultVisibility,
    }),
  });
}

export async function updateFact(id: string, updates: Partial<MemoryFact>): Promise<MemoryFact> {
  return fetchApi<MemoryFact>(`/memory/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export async function deleteFact(id: string): Promise<void> {
  await fetchApi(`/memory/${id}`, { method: 'DELETE' });
}
