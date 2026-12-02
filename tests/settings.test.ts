import { beforeEach, describe, expect, it } from 'vitest';
import { getSettings, setSettings } from '../src/settings';

describe('settings', () => {
  beforeEach(() => localStorage.clear());

  it('starts in test mode so no real call can be placed', () => {
    expect(getSettings().testMode).toBe(true);
  });

  it('persists changes across reads', () => {
    setSettings({ testMode: false, country: 'PL' });
    const s = getSettings();
    expect(s.testMode).toBe(false);
    expect(s.country).toBe('PL');
  });

  it('ignores corrupted storage and falls back to defaults', () => {
    localStorage.setItem('bystander.settings', '{not json');
    expect(getSettings().testMode).toBe(true);
  });
});
