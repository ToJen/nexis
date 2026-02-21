import { STORAGE_KEYS, API_BASE } from '../shared/constants';
import type { MemoryFact } from '../shared/types';

const memoryToggle = document.getElementById('memory-toggle') as HTMLInputElement;
const incognitoToggle = document.getElementById('incognito-toggle') as HTMLInputElement;
const activityFeed = document.getElementById('activity-feed')!;
const factsList = document.getElementById('facts-list')!;
const refreshBtn = document.getElementById('refresh-btn')!;

async function loadSettings(): Promise<void> {
  const data = await chrome.storage.local.get([STORAGE_KEYS.MEMORY_ENABLED, STORAGE_KEYS.INCOGNITO_MODE]);
  memoryToggle.checked = data[STORAGE_KEYS.MEMORY_ENABLED] ?? true;
  incognitoToggle.checked = data[STORAGE_KEYS.INCOGNITO_MODE] ?? false;
}

memoryToggle.addEventListener('change', async () => {
  await chrome.storage.local.set({ [STORAGE_KEYS.MEMORY_ENABLED]: memoryToggle.checked });
});
incognitoToggle.addEventListener('change', async () => {
  await chrome.storage.local.set({ [STORAGE_KEYS.INCOGNITO_MODE]: incognitoToggle.checked });
});

async function fetchFacts(): Promise<MemoryFact[]> {
  const res = await fetch(`${API_BASE}/memory?provider=chatgpt`);
  if (!res.ok) return [];
  const data = await res.json();
  return data.facts || [];
}

async function fetchEvents(): Promise<Array<{ message: string; createdAt: string }>> {
  const res = await fetch(`${API_BASE}/memory/events?limit=5`);
  if (!res.ok) return [];
  const data = await res.json();
  return (data.events || []).map((e: { message: string; createdAt: string }) => ({
    message: e.message,
    createdAt: e.createdAt,
  }));
}

async function deleteFact(id: string): Promise<void> {
  await fetch(`${API_BASE}/memory/${id}`, { method: 'DELETE' });
  await render();
}

async function togglePrivate(fact: MemoryFact): Promise<void> {
  const visibility = fact.visibility === 'private' ? 'all' : 'private';
  await fetch(`${API_BASE}/memory/${fact.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ visibility }),
  });
  await render();
}

function renderActivity(events: Array<{ message: string }>): void {
  activityFeed.innerHTML = events.length
    ? events.map(e => `<div class="activity-item">${e.message}</div>`).join('')
    : '<div class="activity-item">No recent activity</div>';
}

function renderFacts(facts: MemoryFact[]): void {
  factsList.innerHTML = facts.length
    ? facts.slice(0, 10).map(f => `
      <div class="fact-item" data-id="${f.id}">
        <div>
          <div class="fact-text">${escapeHtml(f.text)}</div>
          <div class="fact-meta">${f.category} • ${f.providerLearnedFrom} • ${f.visibility}</div>
        </div>
        <div class="fact-actions">
          <button class="visibility-btn" title="Toggle private">${f.visibility === 'private' ? '🔒' : '🌐'}</button>
          <button class="delete">Delete</button>
        </div>
      </div>
    `).join('')
    : '<div class="activity-item">No facts yet. Chat on ChatGPT or Claude to learn.</div>';

  factsList.querySelectorAll('.delete').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.fact-item');
      if (item) deleteFact(item.getAttribute('data-id')!);
    });
  });
  factsList.querySelectorAll('.visibility-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.fact-item');
      if (item) {
        const fact = facts.find(f => f.id === item.getAttribute('data-id'));
        if (fact) togglePrivate(fact);
      }
    });
  });
}

function escapeHtml(s: string): string {
  const div = document.createElement('div');
  div.textContent = s;
  return div.innerHTML;
}

async function render(): Promise<void> {
  try {
    const [facts, events] = await Promise.all([fetchFacts(), fetchEvents()]);
    renderFacts(facts);
    renderActivity(events);
  } catch {
    activityFeed.innerHTML = '<div class="activity-item">Backend unavailable</div>';
    factsList.innerHTML = '<div class="activity-item">Start backend: npm run dev</div>';
  }
}

refreshBtn.addEventListener('click', render);

loadSettings().then(render);
