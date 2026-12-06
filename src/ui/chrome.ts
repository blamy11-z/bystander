import { t } from '../i18n';
import { getSettings } from '../settings';
import { h } from './dom';
import { icon } from './icons';
import { navigate } from './router';

/** Always visible while calls are disabled; tapping it opens Settings. */
export function testModeBanner(): HTMLElement | null {
  if (!getSettings().testMode) return null;
  return h('button', { class: 'test-banner', type: 'button', 'data-testid': 'test-mode-banner', onclick: () => navigate('settings') },
    h('span', { class: 'test-dot', 'aria-hidden': 'true' }),
    h('span', { class: 'test-text' }, t('testMode.banner')),
    h('span', { class: 'test-action' }, t('testMode.turnOn'), icon('chevron', 'icon test-chevron')));
}

export function backBar(title: string): HTMLElement {
  const back = h('button', { class: 'back', type: 'button', 'aria-label': 'Back', onclick: () => navigate('home') });
  back.append(icon('back'));
  return h('div', { class: 'backbar' }, back, h('h2', {}, title));
}
