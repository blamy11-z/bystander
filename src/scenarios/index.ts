import { anaphylaxis } from './anaphylaxis';
import { bleeding } from './bleeding';
import { burns } from './burns';
import { choking } from './choking';
import { cpr } from './cpr';
import { opioid } from './opioid';
import { recovery } from './recovery';
import { seizure } from './seizure';
import { stroke } from './stroke';
import { de } from './tr/de';
import { es } from './tr/es';
import { fr } from './tr/fr';
import { pl } from './tr/pl';
import { pt } from './tr/pt';
import { uk } from './tr/uk';
import type { L, LBase, Scenario, ScenarioBase, ScenarioId, Translation } from './types';

export type { L, Scenario, ScenarioId, Step } from './types';

const TR = { es, fr, de, pt, pl, uk } satisfies Record<string, Translation>;
type TrLang = keyof typeof TR;
const TR_LANGS = Object.keys(TR) as TrLang[];

function full(base: LBase, get: (lang: TrLang) => string | undefined): L {
  const out = { ...base } as L;
  for (const lang of TR_LANGS) out[lang] = get(lang) ?? base.en;
  return out;
}

/** Adds the languages from ./tr to a scenario written in English and Russian. */
function build(b: ScenarioBase): Scenario {
  const tr = (lang: TrLang) => TR[lang][b.id];
  const keywords = { ...b.keywords } as Scenario['keywords'];
  for (const lang of TR_LANGS) keywords[lang] = tr(lang).keywords;
  return {
    ...b,
    title: full(b.title, (l) => tr(l).title),
    keywords,
    steps: b.steps.map((st, i) => ({
      ...st,
      text: full(st.text, (l) => tr(l).steps[i]?.text),
      say: st.say && full(st.say, (l) => tr(l).steps[i]?.say),
      timer: st.timer && {
        ...st.timer,
        label: full(st.timer.label, (l) => tr(l).steps[i]?.label),
        done: st.timer.done && full(st.timer.done, (l) => tr(l).steps[i]?.done),
      },
    })),
  };
}

const BASE: Record<ScenarioId, ScenarioBase> = {
  cpr, recovery, choking, bleeding, burns, seizure, stroke, anaphylaxis, opioid,
};

export const SCENARIOS = Object.fromEntries(
  Object.entries(BASE).map(([id, s]) => [id, build(s)]),
) as Record<ScenarioId, Scenario>;

/** The raw translations, for tests: every step of every scenario must be translated. */
export const TRANSLATIONS = TR;

/** In the order shown on the "what happened?" screen: most time-critical first. */
export const SCENARIO_IDS: readonly ScenarioId[] = [
  'cpr', 'choking', 'bleeding', 'recovery', 'stroke', 'anaphylaxis', 'seizure', 'burns', 'opioid',
];
