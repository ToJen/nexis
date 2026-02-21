const WIDGET_HTML = `
<div id="nexis-widget" class="nexis-widget">
  <div class="nexis-header">
    <span class="nexis-name">Nexis</span>
    <span class="nexis-status-dot" id="nexis-status"></span>
  </div>
  <div class="nexis-controls">
    <label class="nexis-toggle">
      <input type="checkbox" id="nexis-memory-toggle" />
      <span>Memory</span>
    </label>
    <label class="nexis-toggle">
      <input type="checkbox" id="nexis-incognito-toggle" />
      <span>Incognito</span>
    </label>
  </div>
  <div class="nexis-badge" id="nexis-badge">0</div>
  <div class="nexis-actions">
    <button id="nexis-sync-btn" title="Sync memory">Sync</button>
    <button id="nexis-view-btn" title="View memory">View</button>
  </div>
  <div class="nexis-toast" id="nexis-toast"></div>
</div>
`;

const WIDGET_CSS = `
.nexis-widget {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 2147483646;
  background: #1a1a2e;
  color: #eee;
  border-radius: 12px;
  padding: 12px 16px;
  font-family: system-ui, -apple-system, sans-serif;
  font-size: 13px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.4);
  min-width: 180px;
}
.nexis-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}
.nexis-name { font-weight: 600; }
.nexis-status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #4ade80;
}
.nexis-status-dot.error { background: #f87171; }
.nexis-status-dot.loading { background: #fbbf24; animation: pulse 1s infinite; }
@keyframes pulse { 50% { opacity: 0.5; } }
.nexis-controls {
  display: flex;
  gap: 12px;
  margin-bottom: 8px;
}
.nexis-toggle {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}
.nexis-toggle input { cursor: pointer; }
.nexis-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  background: #6366f1;
  color: white;
  border-radius: 10px;
  padding: 2px 8px;
  font-size: 11px;
}
.nexis-actions {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}
.nexis-actions button {
  flex: 1;
  padding: 6px 10px;
  border: none;
  border-radius: 6px;
  background: #6366f1;
  color: white;
  cursor: pointer;
  font-size: 12px;
}
.nexis-actions button:hover { background: #4f46e5; }
.nexis-toast {
  position: absolute;
  bottom: 100%;
  left: 0;
  right: 0;
  margin-bottom: 8px;
  padding: 8px 12px;
  background: #2d2d44;
  border-radius: 8px;
  font-size: 12px;
  max-height: 80px;
  overflow-y: auto;
  display: none;
}
.nexis-toast.visible { display: block; }
`;

export function createWidget(
  onMemoryToggle: (enabled: boolean) => void,
  onIncognitoToggle: (enabled: boolean) => void,
  onSync: () => void,
  onView: () => void,
  initialMemory: boolean,
  initialIncognito: boolean
): HTMLElement {
  const container = document.createElement('div');
  container.innerHTML = WIDGET_HTML;

  const style = document.createElement('style');
  style.textContent = WIDGET_CSS;
  document.head.appendChild(style);

  const widget = container.firstElementChild as HTMLElement;
  document.body.appendChild(widget);

  const memoryToggle = widget.querySelector('#nexis-memory-toggle') as HTMLInputElement;
  const incognitoToggle = widget.querySelector('#nexis-incognito-toggle') as HTMLInputElement;
  const syncBtn = widget.querySelector('#nexis-sync-btn') as HTMLButtonElement;
  const viewBtn = widget.querySelector('#nexis-view-btn') as HTMLButtonElement;

  memoryToggle.checked = initialMemory;
  incognitoToggle.checked = initialIncognito;

  memoryToggle.addEventListener('change', () => onMemoryToggle(memoryToggle.checked));
  incognitoToggle.addEventListener('change', () => onIncognitoToggle(incognitoToggle.checked));
  syncBtn.addEventListener('click', onSync);
  viewBtn.addEventListener('click', onView);

  return widget;
}

export function setStatus(widget: HTMLElement, status: 'ok' | 'error' | 'loading'): void {
  const dot = widget.querySelector('#nexis-status');
  if (!dot) return;
  dot.className = 'nexis-status-dot ' + (status === 'ok' ? '' : status);
}

export function setBadge(widget: HTMLElement, count: number): void {
  const badge = widget.querySelector('#nexis-badge');
  if (badge) badge.textContent = String(count);
}

export function showToast(widget: HTMLElement, message: string): void {
  const toast = widget.querySelector('#nexis-toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('visible');
  setTimeout(() => toast.classList.remove('visible'), 4000);
}
