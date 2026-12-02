export type ScreenId = 'home' | 'emergency' | 'cpr' | 'training' | 'settings' | 'video' | 'install';
export type Screen = (params: string[]) => { el: HTMLElement; dispose?: () => void };

const screens = new Map<ScreenId, Screen>();
let current: { dispose?: () => void } | null = null;

export function register(id: ScreenId, screen: Screen): void {
  screens.set(id, screen);
}

export function navigate(id: ScreenId, ...params: string[]): void {
  const hash = '#/' + [id, ...params].join('/');
  if (location.hash === hash) render();
  else location.hash = hash;
}

export function parseHash(hash: string): { id: ScreenId; params: string[] } {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  return { id: (parts[0] ?? 'home') as ScreenId, params: parts.slice(1) };
}

export function render(): void {
  const root = document.getElementById('app')!;
  let { id, params } = parseHash(location.hash);
  if (!screens.has(id)) id = 'home';
  current?.dispose?.();
  const next = screens.get(id)!(params);
  current = next;
  root.replaceChildren(next.el);
  root.dataset.screen = id;
  window.scrollTo(0, 0);
}

export function startRouter(): void {
  window.addEventListener('hashchange', render);
  render();
}
