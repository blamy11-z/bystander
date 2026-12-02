import { describe, expect, it } from 'vitest';
import { detectLang, t } from '../src/i18n';
import { en } from '../src/i18n/en';
import { ru } from '../src/i18n/ru';

describe('i18n', () => {
  it('has a non-empty Russian string for every English key', () => {
    for (const key of Object.keys(en) as (keyof typeof en)[]) {
      expect(ru[key], key).toBeTruthy();
    }
  });

  it('picks Russian for ru, uk and be browser languages, English otherwise', () => {
    expect(detectLang('ru-RU')).toBe('ru');
    expect(detectLang('uk')).toBe('ru');
    expect(detectLang('be-BY')).toBe('ru');
    expect(detectLang('pl-PL')).toBe('en');
    expect(detectLang('')).toBe('en');
  });

  it('translates by explicit language', () => {
    expect(t('home.emergency', 'ru')).toBe('Экстренно');
    expect(t('home.emergency', 'en')).toBe('Emergency');
  });
});
