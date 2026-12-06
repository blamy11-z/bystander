import type { Lang } from '../i18n/langs';

/** Text in every language. */
export type L = Record<Lang, string>;
/** Text as written in a scenario file (English and Russian); the other languages live in ./tr. */
export type LBase = { en: string; ru: string };

export type ScenarioId =
  | 'cpr' | 'recovery' | 'choking' | 'bleeding' | 'burns'
  | 'seizure' | 'stroke' | 'anaphylaxis' | 'opioid';

type StepOf<T> = {
  text: T;
  /** Shorter wording for speech; falls back to `text`. */
  say?: T;
  /** Countdown; `done` is spoken when it ends (default: "Time is up"). */
  timer?: { seconds: number; label: T; done?: T };
  /** call → show the call button; cpr → open the CPR coach; recovery → open the recovery-position guide. */
  action?: 'call' | 'cpr' | 'recovery';
};

type ScenarioOf<T, K> = {
  id: ScenarioId;
  title: T;
  keywords: K;
  steps: StepOf<T>[];
  source: { name: string; url: string };
};

export type Step = StepOf<L>;
export type Scenario = ScenarioOf<L, Record<Lang, string[]>>;
export type ScenarioBase = ScenarioOf<LBase, { en: string[]; ru: string[] }>;

/** One scenario in one more language, step by step in the same order as the scenario file. */
export type ScenarioTr = {
  title: string;
  keywords: string[];
  steps: { text: string; say?: string; label?: string; done?: string }[];
};
export type Translation = Record<ScenarioId, ScenarioTr>;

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
