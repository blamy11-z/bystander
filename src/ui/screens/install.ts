import { t, type Key } from '../../i18n';
import { getSettings } from '../../settings';
import { backBar } from '../chrome';
import { h } from '../dom';
import { render, type Screen } from '../router';

type InstallPrompt = Event & { prompt(): Promise<void>; userChoice: Promise<{ outcome: string }> };
let deferred: InstallPrompt | null = null;

/** Chrome/Edge fire this once, early; keep it so the Install button can show the native prompt. */
export function listenForInstallPrompt(): void {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e as InstallPrompt;
  });
  window.addEventListener('appinstalled', () => { deferred = null; });
}

function isStandalone(): boolean {
  return window.matchMedia?.('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
}

function platform(): 'ios' | 'android' | 'desktop' {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1)) return 'ios';
  if (/Android/.test(ua)) return 'android';
  return 'desktop';
}

export const installScreen: Screen = () => {
  const { lang } = getSettings();
  const current = platform();
  const section = (id: 'ios' | 'android' | 'desktop', title: Key, steps: Key[]) =>
    h('section', { class: `card platform${id === current ? ' current' : ''}`, 'data-platform': id },
      h('h3', {}, t(title, lang)),
      h('ol', { class: 'steps' }, ...steps.map((k) => h('li', {}, t(k, lang)))),
    );

  const offline = h('p', { class: 'muted', role: 'status' });
  const sw = navigator.serviceWorker;
  if (sw?.controller) { offline.className = 'ok-note'; offline.textContent = t('install.offlineReady', lang); }
  else if (sw) {
    offline.textContent = t('install.offlinePending', lang);
    void sw.ready.then(() => { offline.className = 'ok-note'; offline.textContent = t('install.offlineReady', lang); });
  }

  const el = h('main', { class: 'screen' },
    backBar(t('install.title', lang)),
    h('p', { class: 'lead' }, t('install.why', lang)),
    isStandalone() ? h('p', { class: 'ok-note' }, t('install.installed', lang)) : null,
    offline,
    deferred && !isStandalone()
      ? h('button', { class: 'btn btn-primary btn-center btn-big', type: 'button', onclick: async () => {
        const p = deferred;
        deferred = null;
        await p?.prompt();
        render();
      } }, t('install.button', lang))
      : null,
    h('div', { class: 'install-list' },
      section('ios', 'install.iphone', ['install.ios1', 'install.ios2', 'install.ios3', 'install.ios4']),
      section('android', 'install.android', ['install.android1', 'install.android2']),
      section('desktop', 'install.desktop', ['install.desktop1']),
    ),
    h('p', { class: 'muted small' }, t('install.storage', lang)),
  );
  return { el };
};
