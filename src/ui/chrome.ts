import { t } from '../i18n';
import { getSettings } from '../settings';
import { h } from './dom';
import { navigate } from './router';

export function testModeBanner(): HTMLElement | null {
  if (!getSettings().testMode) return null;
  return h('div', { class: 'test-banner', 'data-testid': 'test-mode-banner', role: 'status' }, t('testMode.banner'));
}

export function backBar(title: string): HTMLElement {
  return h('div', { class: 'backbar' },
    h('button', { class: 'back', type: 'button', 'aria-label': 'Back', onclick: () => navigate('home') }, '‹'),
    h('h2', {}, title),
  );
}
