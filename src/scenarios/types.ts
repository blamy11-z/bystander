export type L = { en: string; ru: string };

export type ScenarioId =
  | 'cpr' | 'recovery' | 'choking' | 'bleeding' | 'burns'
  | 'seizure' | 'stroke' | 'anaphylaxis' | 'opioid';

export type Step = {
  text: L;
  /** Shorter wording for speech; falls back to `text`. */
  say?: L;
  /** Countdown; `done` is spoken when it ends (default: "Time is up"). */
  timer?: { seconds: number; label: L; done?: L };
  /** call → show the call button; cpr → open the CPR coach; recovery → open the recovery-position guide. */
  action?: 'call' | 'cpr' | 'recovery';
};

export type Scenario = {
  id: ScenarioId;
  title: L;
  keywords: { en: string[]; ru: string[] };
  steps: Step[];
  source: { name: string; url: string };
};

export const SOURCES = {
  bls: {
    name: 'ERC Guidelines 2025 — Adult Basic Life Support',
    url: 'https://www.resuscitationjournal.com/article/S0300-9572(25)00283-7/fulltext',
  },
  firstAid: {
    name: 'ERC Guidelines 2025 — First Aid',
    url: 'https://www.resuscitationjournal.com/article/S0300-9572(25)00264-3/fulltext',
  },
  ifrc: {
    name: 'IFRC International First Aid, Resuscitation and Education Guidelines 2025',
    url: 'https://www.ifrc.org/document/ifrc-international-first-aid-resuscitation-and-education-guidelines-2025',
  },
} as const;
