import { describe, expect, it } from 'vitest';
import { SCENARIOS, SCENARIO_IDS } from '../src/scenarios';

describe('scenarios', () => {
  it('covers all nine emergencies', () => {
    expect([...SCENARIO_IDS].sort()).toEqual(
      ['anaphylaxis', 'bleeding', 'burns', 'choking', 'cpr', 'opioid', 'recovery', 'seizure', 'stroke'],
    );
  });

  it.each(SCENARIO_IDS)('%s is complete in both languages and cites a source', (id) => {
    const s = SCENARIOS[id];
    expect(s.id).toBe(id);
    expect(s.title.en && s.title.ru).toBeTruthy();
    expect(s.steps.length).toBeGreaterThanOrEqual(3);
    for (const step of s.steps) {
      expect(step.text.en.trim()).not.toBe('');
      expect(step.text.ru.trim()).not.toBe('');
      if (step.timer) expect(step.timer.label.en && step.timer.label.ru).toBeTruthy();
    }
    expect(s.source.url.startsWith('https://')).toBe(true);
    expect(s.keywords.en.length).toBeGreaterThanOrEqual(3);
    expect(s.keywords.ru.length).toBeGreaterThanOrEqual(3);
  });

  it('cpr asks to call before starting compressions', () => {
    const actions = SCENARIOS.cpr.steps.map((s) => s.action);
    expect(actions.indexOf('call')).toBeGreaterThanOrEqual(0);
    expect(actions.indexOf('call')).toBeLessThan(actions.indexOf('cpr'));
  });

  it('burns cools for 20 minutes', () => {
    expect(SCENARIOS.burns.steps.some((s) => s.timer?.seconds === 1200)).toBe(true);
  });

  it('seizure tells to call after 5 minutes and times it', () => {
    expect(SCENARIOS.seizure.steps.some((s) => s.timer?.seconds === 300)).toBe(true);
    expect(SCENARIOS.seizure.steps.some((s) => /5 min/.test(s.text.en) && /5 мин/.test(s.text.ru))).toBe(true);
  });

  it('every scenario that can end in cardiac arrest points to CPR', () => {
    for (const id of ['choking', 'seizure', 'anaphylaxis', 'opioid'] as const) {
      expect(SCENARIOS[id].steps.some((s) => s.action === 'cpr'), id).toBe(true);
    }
  });

  it('keywords are lower-case and unique across scenarios', () => {
    const seen = new Map<string, string>();
    for (const id of SCENARIO_IDS) {
      for (const k of [...SCENARIOS[id].keywords.en, ...SCENARIOS[id].keywords.ru]) {
        expect(k).toBe(k.toLowerCase());
        expect(seen.get(k), `"${k}" in ${id} and ${seen.get(k)}`).toBeUndefined();
        seen.set(k, id);
      }
    }
  });
});
