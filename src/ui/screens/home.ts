import { currentCountry, currentNumber } from '../../emergency/current';
import { countryName } from '../../emergency/numbers';
import { LANGS, LANG_NAME, suggestLang, t, type Key } from '../../i18n';
import { getSettings, setSettings, type Lang } from '../../settings';
import { testModeBanner } from '../chrome';
import { h } from '../dom';
import { brandMark, icon, type IconName } from '../icons';
import { navigate, render, type Screen, type ScreenId } from '../router';
import { cacheVoice } from '../../voice/cache';

function row(ic: IconName, title: string, sub: string, onclick: () => void, quiet = false): HTMLElement {
  return h('button', { class: 'list-row', type: 'button', onclick },
    h('span', { class: `list-icon${quiet ? ' quiet' : ''}` }, icon(ic)),
    h('span', { class: 'list-text' },
      h('span', { class: 'list-title' }, title),
      h('span', { class: 'list-sub' }, sub),
    ),
    icon('chevron', 'icon list-chevron'),
  );
}
const go = (to: ScreenId, ic: IconName, title: Key, sub: string, quiet = false) => row(ic, t(title), sub, () => navigate(to), quiet);

function setLang(lang: Lang): void {
  setSettings({ lang, langOffered: true });
  document.documentElement.lang = lang;
  void cacheVoice(lang);
  render();
}

/** A compact language menu in the corner of the home screen (a real select: native picker, accessible). */
function langPicker(current: Lang): HTMLElement {
  const select = h('select', { class: 'lang-select', 'aria-label': t('settings.language'), 'data-testid': 'lang-select',
    onchange: (e) => setLang((e.target as HTMLSelectElement).value as Lang) },
  ...LANGS.map((l) => h('option', { value: l }, LANG_NAME[l]))) as HTMLSelectElement;
  select.value = current;
  return h('label', { class: 'lang-pill' }, icon('globe'), h('span', { class: 'lang-code', 'aria-hidden': 'true' }, current.toUpperCase()), select);
}

/** Bystander starts in English; if the browser prefers another language it speaks, offer it once. */
function langOffer(): HTMLElement | null {
  const s = getSettings();
  if (s.langOffered || s.lang !== 'en') return null;
  const lang = suggestLang(navigator.languages ?? [navigator.language]);
  if (!lang) return null;
  const dismiss = (): void => { setSettings({ langOffered: true }); render(); };
  return h('aside', { class: 'lang-offer', lang, 'data-testid': 'lang-offer' },
    h('p', {}, t('lang.offer', lang)),
    h('div', { class: 'lang-offer-actions' },
      h('button', { class: 'btn btn-primary btn-small', type: 'button', onclick: () => setLang(lang) }, t('lang.switch', lang)),
      h('button', { class: 'btn btn-small', type: 'button', onclick: dismiss }, t('lang.keep', lang)),
    ),
  );
}

async function share(note: HTMLElement): Promise<void> {
  const url = location.href.split('#')[0];
  const text = t('share.text');
  try {
    if (navigator.share) { await navigator.share({ title: 'Bystander', text, url }); return; }
    await navigator.clipboard.writeText(`${text} ${url}`);
    note.textContent = t('share.copied');
  } catch {
    // The person closed the share sheet: nothing to do.
  }
}

export const homeScreen: Screen = () => {
  const { lang } = getSettings();
  const country = currentCountry();
  const num = currentNumber().number;
  const where = country ? `${countryName(country, lang)}, ${num}` : num;
  const shareNote = h('p', { class: 'share-note', role: 'status', 'aria-live': 'polite' });

  const el = h('main', { class: 'screen home' },
    testModeBanner(),
    h('header', { class: 'brand' },
      brandMark(),
      h('div', { class: 'brand-text' },
        h('h1', {}, t('app.name')),
        h('p', { class: 'muted' }, t('app.tagline')),
      ),
      langPicker(lang),
    ),
    langOffer(),
    h('button', { class: 'btn btn-emergency', type: 'button', onclick: () => navigate('emergency') },
      icon('mic', 'icon emergency-mark'),
      h('span', { class: 'btn-title' }, t('home.emergency')),
      h('span', { class: 'btn-sub' }, t('home.emergencyHint')),
    ),
    h('nav', { class: 'list' },
      go('training', 'pulse', 'home.practice', t('home.practiceSub')),
      go('video', 'play', 'home.video', t('home.videoSub')),
      go('install', 'download', 'home.install', t('home.installSub'), true),
      row('share', t('home.share'), t('home.shareSub'), () => void share(shareNote), true),
      go('settings', 'sliders', 'home.settings', where, true),
    ),
    shareNote,
    h('p', { class: 'disclaimer' }, t('home.disclaimer')),
  );
  return { el };
};
