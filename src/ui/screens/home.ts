import { t } from '../../i18n';
import { testModeBanner } from '../chrome';
import { h } from '../dom';
import { navigate, type Screen } from '../router';

export const homeScreen: Screen = () => {
  const el = h('main', { class: 'screen home' },
    testModeBanner(),
    h('header', { class: 'brand' },
      h('h1', {}, t('app.name')),
      h('p', { class: 'muted' }, t('app.tagline')),
    ),
    h('button', { class: 'btn btn-emergency', type: 'button', onclick: () => navigate('emergency') },
      h('span', { class: 'btn-title' }, t('home.emergency')),
      h('span', { class: 'btn-sub' }, t('home.emergencyHint')),
    ),
    h('div', { class: 'grid' },
      h('button', { class: 'btn', type: 'button', onclick: () => navigate('training') }, t('home.practice')),
      h('button', { class: 'btn', type: 'button', onclick: () => navigate('video') }, t('home.video')),
      h('button', { class: 'btn', type: 'button', onclick: () => navigate('settings') }, t('home.settings')),
      h('button', { class: 'btn', type: 'button', onclick: () => navigate('install') }, t('home.install')),
    ),
    h('p', { class: 'disclaimer' }, t('home.disclaimer')),
  );
  return { el };
};
