import { currentCountry, currentNumber } from '../../emergency/current';
import { countryName } from '../../emergency/numbers';
import { t, type Key } from '../../i18n';
import { getSettings } from '../../settings';
import { testModeBanner } from '../chrome';
import { h } from '../dom';
import { brandMark, icon, type IconName } from '../icons';
import { navigate, type Screen, type ScreenId } from '../router';

function row(to: ScreenId, ic: IconName, title: Key, sub: string, quiet = false): HTMLElement {
  return h('button', { class: 'list-row', type: 'button', onclick: () => navigate(to) },
    h('span', { class: `list-icon${quiet ? ' quiet' : ''}` }, icon(ic)),
    h('span', { class: 'list-text' },
      h('span', { class: 'list-title' }, t(title)),
      h('span', { class: 'list-sub' }, sub),
    ),
    icon('chevron', 'icon list-chevron'),
  );
}

export const homeScreen: Screen = () => {
  const { lang } = getSettings();
  const country = currentCountry();
  const num = currentNumber().number;
  const where = country ? `${countryName(country, lang)}, ${num}` : num;

  const el = h('main', { class: 'screen home' },
    testModeBanner(),
    h('header', { class: 'brand' },
      brandMark(),
      h('div', {},
        h('h1', {}, t('app.name')),
        h('p', { class: 'muted' }, t('app.tagline')),
      ),
    ),
    h('button', { class: 'btn btn-emergency', type: 'button', onclick: () => navigate('emergency') },
      icon('mic', 'icon emergency-mark'),
      h('span', { class: 'btn-title' }, t('home.emergency')),
      h('span', { class: 'btn-sub' }, t('home.emergencyHint')),
    ),
    h('nav', { class: 'list' },
      row('training', 'pulse', 'home.practice', t('home.practiceSub')),
      row('video', 'play', 'home.video', t('home.videoSub')),
      row('install', 'download', 'home.install', t('home.installSub'), true),
      row('settings', 'sliders', 'home.settings', where, true),
    ),
    h('p', { class: 'disclaimer' }, t('home.disclaimer')),
  );
  return { el };
};
