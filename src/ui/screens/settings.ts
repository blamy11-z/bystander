import { currentNumber } from '../../emergency/current';
import { COUNTRIES, countryName } from '../../emergency/numbers';
import { t } from '../../i18n';
import { getSettings, setSettings, type Lang } from '../../settings';
import { backBar, testModeBanner } from '../chrome';
import { h } from '../dom';
import { render, type Screen } from '../router';

function rerender(): void {
  document.documentElement.lang = getSettings().lang;
  render();
}

function testModeSection(): HTMLElement {
  const s = getSettings();
  const box = h('section', { class: 'card' }, h('h3', {}, t('settings.testMode')));
  if (!s.testMode) {
    box.append(
      h('p', { class: 'warn' }, t('settings.testModeOffText')),
      h('button', { class: 'btn', type: 'button', onclick: () => { setSettings({ testMode: true }); rerender(); } }, t('settings.backToTest')),
    );
    return box;
  }
  const confirmRow = h('div', { class: 'confirm', hidden: true },
    h('p', {}, t('settings.confirmText')),
    h('div', { class: 'row' },
      h('button', { class: 'btn btn-danger', type: 'button', onclick: () => { setSettings({ testMode: false }); rerender(); } }, t('settings.confirmCalls')),
      h('button', { class: 'btn', type: 'button', onclick: () => { confirmRow.hidden = true; } }, t('settings.cancel')),
    ),
  );
  box.append(
    h('p', { class: 'muted' }, t('settings.testModeOnText')),
    h('button', { class: 'btn', type: 'button', onclick: () => { confirmRow.hidden = false; } }, t('settings.enableCalls')),
    confirmRow,
  );
  return box;
}

export const settingsScreen: Screen = () => {
  const s = getSettings();
  const lang = h('select', { id: 'lang', onchange: (e) => { setSettings({ lang: (e.target as HTMLSelectElement).value as Lang }); rerender(); } },
    h('option', { value: 'en' }, 'English'),
    h('option', { value: 'ru' }, 'Русский'),
  ) as HTMLSelectElement;
  lang.value = s.lang;

  const country = h('select', { id: 'country', onchange: (e) => {
    const v = (e.target as HTMLSelectElement).value;
    setSettings({ country: v || null });
    rerender();
  } }, h('option', { value: '' }, t('settings.countryAuto'))) as HTMLSelectElement;
  const named = COUNTRIES.map((c) => ({ ...c, local: countryName(c.code, s.lang) }))
    .sort((a, b) => a.local.localeCompare(b.local, s.lang));
  for (const c of named) country.append(h('option', { value: c.code }, `${c.local} — ${c.number}`));
  country.value = s.country ?? '';

  const num = currentNumber();
  const el = h('main', { class: 'screen' },
    testModeBanner(),
    backBar(t('settings.title')),
    h('section', { class: 'card' },
      h('label', { for: 'lang' }, t('settings.language')), lang,
      h('label', { for: 'country' }, t('settings.country')), country,
      h('div', { class: 'number-row' },
        h('span', { class: 'muted' }, t('settings.number')),
        h('strong', { 'data-testid': 'emergency-number' }, num.number),
      ),
      num.verified ? null : h('p', { class: 'warn' }, t('settings.numberUnverified')),
    ),
    testModeSection(),
  );
  return { el };
};
