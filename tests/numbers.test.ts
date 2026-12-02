import { describe, expect, it } from 'vitest';
import { COUNTRIES, detectCountry, emergencyNumber } from '../src/emergency/numbers';

describe('emergencyNumber', () => {
  it.each([
    ['PL', '112'], ['US', '911'], ['GB', '999'], ['AU', '000'], ['IN', '112'],
    ['JP', '119'], ['NZ', '111'], ['CN', '120'], ['BR', '192'], ['CH', '144'],
    ['RU', '112'], ['UA', '103'], ['DE', '112'], ['ZA', '10177'],
  ])('%s → %s', (code, number) => {
    expect(emergencyNumber(code)).toEqual({ number, verified: true });
  });

  it('falls back to 112, marked unverified, when the country is unknown', () => {
    expect(emergencyNumber(null)).toEqual({ number: '112', verified: false });
    expect(emergencyNumber('XX')).toEqual({ number: '112', verified: false });
  });

  it('accepts lower-case codes', () => {
    expect(emergencyNumber('us').number).toBe('911');
  });

  it('has a dialable number and a name for every listed country', () => {
    expect(COUNTRIES.length).toBeGreaterThan(150);
    for (const c of COUNTRIES) {
      expect(c.code).toMatch(/^[A-Z]{2}$/);
      expect(c.number).toMatch(/^\d{2,6}$/);
      expect(c.name.length).toBeGreaterThan(1);
    }
  });
});

describe('detectCountry', () => {
  it('uses the region of the browser language first', () => {
    expect(detectCountry(['pl-PL'], 'Europe/Warsaw')).toBe('PL');
    expect(detectCountry(['en-GB', 'en'], 'America/New_York')).toBe('GB');
  });

  it('falls back to the time zone when the language has no region', () => {
    expect(detectCountry(['en'], 'America/New_York')).toBe('US');
    expect(detectCountry(['ru'], 'Europe/Moscow')).toBe('RU');
    expect(detectCountry(['en'], 'Australia/Sydney')).toBe('AU');
  });

  it('returns null when nothing identifies a country', () => {
    expect(detectCountry(['en'], 'Etc/UTC')).toBeNull();
    expect(detectCountry([], '')).toBeNull();
  });

  it('ignores a language region that is not a known country', () => {
    expect(detectCountry(['es-419'], 'Europe/Madrid')).toBe('ES');
  });
});
