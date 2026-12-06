import { describe, expect, it } from 'vitest';
import { LANGS, suggestLang, t } from '../src/i18n';
import { en } from '../src/i18n/en';

describe('i18n', () => {
  it('has a non-empty string for every key in every language', () => {
    for (const lang of LANGS) {
      for (const key of Object.keys(en) as (keyof typeof en)[]) {
        expect(t(key, lang).trim(), `${lang} ${key}`).not.toBe('');
      }
    }
  });

  it('keeps every {placeholder} of the English text', () => {
    for (const lang of LANGS) {
      for (const key of Object.keys(en) as (keyof typeof en)[]) {
        const vars = en[key].match(/\{\w+\}/g) ?? [];
        for (const v of vars) expect(t(key, lang), `${lang} ${key}`).toContain(v);
      }
    }
  });

  it('starts in English and only suggests another language the app speaks', () => {
    expect(suggestLang(['pl-PL', 'en'])).toBe('pl');
    expect(suggestLang(['uk-UA'])).toBe('uk');
    expect(suggestLang(['be-BY'])).toBe('ru');
    expect(suggestLang(['pt-BR'])).toBe('pt');
    expect(suggestLang(['en-GB', 'de'])).toBeNull();
    expect(suggestLang(['ja-JP'])).toBeNull();
    expect(suggestLang([])).toBeNull();
  });

  it('translates by explicit language', () => {
    expect(t('home.emergency', 'ru')).toBe('Экстренно');
    expect(t('home.emergency', 'en')).toBe('Emergency');
    expect(t('home.emergency', 'pl')).toBe('Nagły wypadek');
  });
});
